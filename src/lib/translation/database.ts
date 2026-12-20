import "server-only";
import { createHash } from "node:crypto";
import { query } from "@/lib/db";
import { configureTranslationCache, configureTranslationRateLimiter, getTranslationProviderConfig, TranslationPausedError, type TranslationCache } from "./index";

export const postgresTranslationCache: TranslationCache = {
  async get(key) {
    const rows = await query<{ translated_content: string }>("SELECT translated_content FROM translation_cache WHERE cache_key=$1", [key]);
    return rows[0]?.translated_content ?? null;
  },
  async set(key, value) {
    await query("INSERT INTO translation_cache (cache_key, translated_content) VALUES ($1,$2) ON CONFLICT (cache_key) DO UPDATE SET translated_content=EXCLUDED.translated_content", [key, value]);
  },
};

configureTranslationCache(postgresTranslationCache);
configureTranslationRateLimiter(async () => {
  // Gemini's confirmed project limit is 15 RPM; the operational safety ceiling is 10 RPM.
  // Keep the reservation in PostgreSQL so concurrent Vercel workers share one clock.
  const configuredInterval = Number(process.env.TRANSLATION_MIN_REQUEST_INTERVAL_MS ?? 6000);
  const intervalMs = Math.max(6000, Number.isFinite(configuredInterval) ? Math.floor(configuredInterval) : 6000);
  const rows = await query<{ next_allowed_at: string }>(
    `INSERT INTO translation_rate_limit(singleton,next_allowed_at) VALUES (1,NOW()+($1::int * INTERVAL '1 millisecond'))
     ON CONFLICT(singleton) DO UPDATE SET next_allowed_at=GREATEST(NOW(),translation_rate_limit.next_allowed_at)+($1::int * INTERVAL '1 millisecond')
     RETURNING next_allowed_at`,
    [intervalMs],
  );
  const wait = new Date(rows[0]?.next_allowed_at ?? Date.now()).getTime() - Date.now();
  if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
});

export async function translateMissingArticles(options: { limit?: number; articleId?: number; targets?: Array<"en" | "de">; dryRun?: boolean; onProgress?: (current: number, total: number, articleId: number) => void } = {}) {
  configureTranslationCache(postgresTranslationCache);
  const limit = Math.max(1, Math.min(100, Math.floor(options.limit ?? 20)));
  const targets = options.targets?.length ? [...new Set(options.targets)] : ["en", "de"] as const;
  const articles = await query<{ id: number; title: string; summary: string; body: string; en_title: string | null; en_summary: string | null; en_body: string | null; de_title: string | null; de_summary: string | null; de_body: string | null }>(
    `SELECT a.id, a.title, a.summary, a.body FROM articles a
     LEFT JOIN article_translations t ON t.article_id=a.id AND t.locale='en'
     LEFT JOIN article_translations d ON d.article_id=a.id AND d.locale='de'
     WHERE (t.article_id IS NULL OR btrim(t.title)='' OR btrim(t.summary)='' OR btrim(t.body)='' OR d.article_id IS NULL OR btrim(d.title)='' OR btrim(d.summary)='' OR btrim(d.body)='') AND ($1::int IS NULL OR a.id=$1)
     ORDER BY a.created_at ASC LIMIT $2`, [options.articleId ?? null, limit],
  );
  let queued = 0; let skipped = 0; let estimatedInputTokens = 0;
  let current = 0;
  for (const article of articles) {
    for (const locale of targets) {
      const existing = await query<{ complete: boolean }>("SELECT (btrim(title)<>'' AND btrim(summary)<>'' AND btrim(body)<>'') AS complete FROM article_translations WHERE article_id=$1 AND locale=$2", [article.id, locale]);
      if (existing[0]?.complete) { skipped++; continue; }
      estimatedInputTokens += Math.ceil((article.title.length + article.summary.length + article.body.length) / 4);
      current++;
      if (options.dryRun) continue;
      const sourcePayload = { title: article.title, summary: article.summary, body: article.body };
      const sourceHash = createHash("sha256").update(JSON.stringify(sourcePayload)).digest("hex");
      const jobKey = createHash("sha256").update(`${article.id}:${locale}:${sourceHash}`).digest("hex");
      const inserted = await query<{ job_key: string }>(`INSERT INTO translation_jobs (job_key,article_id,locale,source_hash,source_payload) VALUES ($1,$2,$3,$4,$5::jsonb) ON CONFLICT (article_id,locale,source_hash) DO NOTHING RETURNING job_key`, [jobKey, article.id, locale, sourceHash, JSON.stringify(sourcePayload)]);
      queued += inserted.length;
      options.onProgress?.(current, articles.length * targets.length, article.id);
    }
  }
  if (options.dryRun) return { checked: articles.length, requested: current, queued: 0, skipped, estimatedInputTokens, dryRun: true, errors: [] as Array<{ articleId: number; locale: string; message: string }> };
  const queueLimit = Number(process.env.TRANSLATION_QUEUE_BATCH_LIMIT ?? limit);
  const processed = await processTranslationQueue({ limit: Number.isFinite(queueLimit) ? queueLimit : limit });
  return { checked: articles.length, requested: current, queued, skipped, estimatedInputTokens, dryRun: false, ...processed };
}

export async function getTranslationQueueStats() {
  const rows = await query<{ status: string; count: number }>("SELECT status,count(*)::int AS count FROM translation_jobs GROUP BY status");
  return Object.fromEntries(rows.map((row) => [row.status, Number(row.count)]));
}

export async function processTranslationQueue(options: { limit?: number } = {}) {
  const { translateContent } = await import("./index");
  const config = getTranslationProviderConfig();
  if (config.freeOnly && (!config.freeTierConfirmed || config.provider.toLowerCase() !== "gemini" || config.model !== "gemini-3.5-flash-lite")) {
    return { processed: 0, deferred: true, errors: [{ message: "Free-tier eligibility is not confirmed or the approved free model is not configured." }] };
  }
  const limit = Math.max(1, Math.min(3, Math.floor(options.limit ?? Number(process.env.TRANSLATION_QUEUE_BATCH_LIMIT ?? 3))));
  const claimed = await query<{ job_key: string; article_id: number; locale: "en" | "de"; attempts: number; source_payload: { title: string; summary: string; body: string } }>(
    `WITH ready AS (
       SELECT job_key FROM translation_jobs
       WHERE (status='queued' AND available_at<=NOW()) OR (status='processing' AND locked_at < NOW()-INTERVAL '15 minutes')
       ORDER BY available_at,created_at FOR UPDATE SKIP LOCKED LIMIT $1
     )
     UPDATE translation_jobs j SET status='processing',locked_at=NOW(),attempts=j.attempts+1,updated_at=NOW()
     FROM ready WHERE j.job_key=ready.job_key
     RETURNING j.job_key,j.article_id,j.locale,j.attempts,j.source_payload`, [limit],
  );
  let processed = 0;
  const errors: Array<{ articleId: number; locale: string; message: string }> = [];
  for (const job of claimed) {
    const target = job.locale;
    const source = job.source_payload;
    try {
      const exists = await query<{ complete: boolean }>("SELECT (btrim(title)<>'' AND btrim(summary)<>'' AND btrim(body)<>'') AS complete FROM article_translations WHERE article_id=$1 AND locale=$2", [job.article_id, target]);
      if (exists[0]?.complete) {
        await query("UPDATE translation_jobs SET status='completed',locked_at=NULL,updated_at=NOW() WHERE job_key=$1", [job.job_key]);
        processed++;
        continue;
      }
      const title = await translateContent({ content: source.title, sourceLanguage: "sq", targetLanguage: target });
      const summary = await translateContent({ content: source.summary, sourceLanguage: "sq", targetLanguage: target });
      const body = await translateContent({ content: source.body, sourceLanguage: "sq", targetLanguage: target });
      const inserted = await query<{ article_id: number }>(
        `INSERT INTO article_translations (article_id,locale,title,summary,body,updated_at)
         SELECT a.id,$2,$3,$4,$5,NOW() FROM articles a
         WHERE a.id=$1 AND a.title=$6 AND a.summary=$7 AND a.body=$8
         ON CONFLICT (article_id,locale) DO UPDATE SET
           title=CASE WHEN btrim(article_translations.title)='' THEN EXCLUDED.title ELSE article_translations.title END,
           summary=CASE WHEN btrim(article_translations.summary)='' THEN EXCLUDED.summary ELSE article_translations.summary END,
           body=CASE WHEN btrim(article_translations.body)='' THEN EXCLUDED.body ELSE article_translations.body END,
           updated_at=NOW()
         WHERE btrim(article_translations.title)='' OR btrim(article_translations.summary)='' OR btrim(article_translations.body)=''
         RETURNING article_id`,
        [job.article_id, target, title, summary, body, source.title, source.summary, source.body],
      );
      await query("UPDATE translation_jobs SET status='completed',locked_at=NULL,last_error=$2,updated_at=NOW() WHERE job_key=$1", [job.job_key, inserted.length ? null : "Source changed or translation already exists; no write performed."]);
      processed++;
    } catch (error) {
      const quota = error instanceof TranslationPausedError;
      const retry = quota || job.attempts < 5;
      const message = quota ? error.message : "Translation request failed; retry scheduled.";
      const delayMinutes = quota ? Math.ceil(error.retryAfterMs / 60_000) : Math.min(60, 2 ** job.attempts);
      await query(
        `UPDATE translation_jobs SET status=$2,locked_at=NULL,available_at=NOW()+($3::int * INTERVAL '1 minute'),last_error=$4,updated_at=NOW() WHERE job_key=$1`,
        [job.job_key, retry ? "queued" : "failed", delayMinutes, message],
      );
      errors.push({ articleId: job.article_id, locale: target, message });
      if (quota) {
        const remaining = claimed.slice(claimed.indexOf(job) + 1).map((item) => item.job_key);
        for (const key of remaining) await query("UPDATE translation_jobs SET status='queued',locked_at=NULL,available_at=NOW()+($3::int * INTERVAL '1 minute'),last_error=$2,updated_at=NOW() WHERE job_key=$1", [key, "Paused while free quota is exhausted.", delayMinutes]);
        break;
      }
    }
  }
  return { processed, deferred: false, errors };
}
