import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { processTranslationQueue, translateMissingArticles } from "@/lib/translation/database";
import { TranslationPausedError, translateContent } from "@/lib/translation";

export const runtime = "nodejs";

const requestSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("queue"), articleId: z.number().int().positive().optional(), locale: z.enum(["en", "de"]).optional(), limit: z.number().int().min(1).max(33).optional() }),
  z.object({ action: z.literal("preview"), articleId: z.number().int().positive(), locale: z.enum(["en", "de"]) }),
  z.object({ action: z.literal("process"), limit: z.number().int().min(1).max(20).optional() }),
  z.object({ action: z.literal("retry-failed") }),
]);

export async function GET() {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); }
  try {
    const coverage = await query<{ locale: string; total: number; missing: number; incomplete: number; complete: number }>(
      `SELECT l.locale,count(*)::int AS total,
       count(*) FILTER (WHERE t.article_id IS NULL)::int AS missing,
       count(*) FILTER (WHERE t.article_id IS NOT NULL AND (btrim(t.title)='' OR btrim(t.summary)='' OR btrim(t.body)=''))::int AS incomplete,
       count(*) FILTER (WHERE t.article_id IS NOT NULL AND btrim(t.title)<>'' AND btrim(t.summary)<>'' AND btrim(t.body)<> '')::int AS complete
       FROM articles a CROSS JOIN (VALUES ('en'::text),('de'::text)) l(locale)
       LEFT JOIN article_translations t ON t.article_id=a.id AND t.locale=l.locale GROUP BY l.locale ORDER BY l.locale`,
    );
    const jobs = await query<{ status: string; count: number }>("SELECT status,count(*)::int AS count FROM translation_jobs GROUP BY status");
    const outdated = await query<{ locale: string; count: number }>(
      `SELECT t.locale,count(*)::int AS count FROM articles a
       JOIN article_translations t ON t.article_id=a.id AND btrim(t.title)<>'' AND btrim(t.summary)<>'' AND btrim(t.body)<>''
       JOIN LATERAL (SELECT source_payload FROM translation_jobs j WHERE j.article_id=a.id AND j.locale=t.locale AND j.status='completed' ORDER BY j.updated_at DESC LIMIT 1) latest ON TRUE
       WHERE latest.source_payload IS DISTINCT FROM jsonb_build_object('title',a.title,'summary',a.summary,'body',a.body)
       GROUP BY t.locale`,
    );
    const recent = await query<{ article_id: number; locale: string; status: string; attempts: number; last_error: string | null; updated_at: string }>(
      "SELECT article_id,locale,status,attempts,last_error,updated_at FROM translation_jobs ORDER BY updated_at DESC LIMIT 20",
    );
    return NextResponse.json({ coverage, outdated: Object.fromEntries(outdated.map((row) => [row.locale, Number(row.count)])), queue: Object.fromEntries(jobs.map((row) => [row.status, Number(row.count)])), recent });
  } catch {
    return NextResponse.json({ error: "Translation database setup is incomplete. Apply the documented translation migrations." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); }
  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid translation request." }, { status: 400 });
  try {
    if (parsed.data.action === "queue") {
      const { articleId, locale, limit } = parsed.data;
      const result = await translateMissingArticles({ articleId, limit, targets: locale ? [locale] : undefined });
      return NextResponse.json(result, { status: 202 });
    }
    if (parsed.data.action === "process") {
      return NextResponse.json(await processTranslationQueue({ limit: parsed.data.limit }));
    }
    if (parsed.data.action === "retry-failed") {
      const rows = await query<{ job_key: string }>("UPDATE translation_jobs SET status='queued',attempts=0,available_at=NOW(),last_error=NULL,updated_at=NOW() WHERE status='failed' RETURNING job_key");
      return NextResponse.json({ requeued: rows.length });
    }
    const article = (await query<{ title: string; summary: string; body: string }>("SELECT title,summary,body FROM articles WHERE id=$1", [parsed.data.articleId]))[0];
    if (!article) return NextResponse.json({ error: "Article not found." }, { status: 404 });
    const result = await Promise.all([
      translateContent({ content: article.title, sourceLanguage: "sq", targetLanguage: parsed.data.locale }),
      translateContent({ content: article.summary, sourceLanguage: "sq", targetLanguage: parsed.data.locale }),
      translateContent({ content: article.body, sourceLanguage: "sq", targetLanguage: parsed.data.locale }),
    ]);
    return NextResponse.json({ translation: { title: result[0], summary: result[1], body: result[2] } });
  } catch (error) {
    if (error instanceof TranslationPausedError) return NextResponse.json({ error: error.message, paused: true }, { status: 503 });
    console.error("Admin translation operation failed");
    return NextResponse.json({ error: "Translation request failed. Check queue status and server configuration." }, { status: 503 });
  }
}
