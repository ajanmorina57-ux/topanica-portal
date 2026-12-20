"use client";

import { useEffect, useState } from "react";

type Coverage = { locale: string; total: number; missing: number; incomplete: number; complete: number };
type Queue = Record<string, number>;
type ArticleOption = { id: number; title: string };
type Preview = { title: string; summary: string; body: string };
type RecentJob = { article_id: number; locale: string; status: string; attempts: number; last_error: string | null };

export function AdminTranslationManager({ articles }: { articles: ArticleOption[] }) {
  const [coverage, setCoverage] = useState<Coverage[]>([]);
  const [queue, setQueue] = useState<Queue>({});
  const [outdated, setOutdated] = useState<Record<string, number>>({});
  const [recent, setRecent] = useState<RecentJob[]>([]);
  const [articleId, setArticleId] = useState(articles[0]?.id ?? 0);
  const [locale, setLocale] = useState<"en" | "de">("en");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState<Preview | null>(null);

  async function refresh() {
    const response = await fetch("/api/admin/translations", { cache: "no-store" });
    const data = await response.json() as { coverage?: Coverage[]; queue?: Queue; outdated?: Record<string, number>; recent?: RecentJob[]; error?: string };
    if (!response.ok) throw new Error(data.error || "Nuk u lexua gjendja e përkthimeve.");
    setCoverage(data.coverage ?? []);
    setQueue(data.queue ?? {});
    setOutdated(data.outdated ?? {});
    setRecent(data.recent ?? []);
  }
  useEffect(() => { void refresh().catch((error: unknown) => setMessage(error instanceof Error ? error.message : "Gabim.")); }, []);

  async function act(action: "queue" | "process" | "preview" | "retry-failed", bulk = false) {
    setBusy(true); setMessage(""); setPreview(null);
    try {
      const body = action === "queue" ? (bulk ? { action, limit: 33 } : { action, articleId, locale })
        : action === "preview" ? { action, articleId, locale }
          : { action, limit: 3 };
      const response = await fetch("/api/admin/translations", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const data = await response.json() as { error?: string; queued?: number; processed?: number; requeued?: number; translation?: Preview; deferred?: boolean };
      if (!response.ok && response.status !== 202) throw new Error(data.error || "Veprimi dështoi.");
      if (data.translation) setPreview(data.translation);
      setMessage(data.error ?? (action === "queue" ? `${data.queued ?? 0} përkthime u vendosën në radhë.` : action === "process" ? `${data.processed ?? 0} u përpunuan${data.deferred ? "; radha pret konfirmimin e Free Tier." : ""}` : action === "retry-failed" ? `${data.requeued ?? 0} dështime u vendosën sërish në radhë.` : "Parapamja është gati; asgjë nuk u ruajt."));
      await refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Veprimi dështoi."); }
    finally { setBusy(false); }
  }

  return (
    <section className="admin-section admin-tab-content" aria-labelledby="translation-manager-title">
      <div className="admin-section-heading"><div><p className="section-kicker">Përkthimi · SQ / EN / DE</p><h2 id="translation-manager-title">Përkthimet dhe radha</h2></div><p>Parapamja nuk ruhet. Ndryshimet redaktohen në formularin e artikullit.</p></div>
      <div className="admin-rows" aria-label="Mbulimi i përkthimeve">
        {coverage.map((row) => <div className="admin-row" key={row.locale}><strong>{row.locale.toUpperCase()}</strong><span>{row.complete} të plota · {row.missing} mungojnë · {row.incomplete} jo të plota / gjithsej {row.total}</span></div>)}
        {Object.entries(queue).map(([status, count]) => <div className="admin-row" key={status}><strong>Radha · {status}</strong><span>{count}</span></div>)}
        <div className="admin-row"><strong>Përkthime të vjetruara të gjeneruara</strong><span>EN {outdated.en ?? 0} · DE {outdated.de ?? 0}</span></div>
      </div>
      <div className="admin-form">
        <label>Artikulli<select value={articleId} onChange={(event) => setArticleId(Number(event.target.value))}>{articles.map((article) => <option value={article.id} key={article.id}>{article.title}</option>)}</select></label>
        <label>Gjuha<select value={locale} onChange={(event) => setLocale(event.target.value as "en" | "de")}><option value="en">English</option><option value="de">Deutsch</option></select></label>
        <div className="admin-row-actions">
          <button type="button" className="button button-dark" disabled={busy || !articleId} onClick={() => void act("preview")}>Parashiko</button>
          <button type="button" className="button button-dark" disabled={busy || !articleId} onClick={() => void act("queue")}>Vendos artikullin në radhë</button>
          <button type="button" className="button button-dark" disabled={busy} onClick={() => void act("queue", true)}>Radho deri në 33 artikuj</button>
          <button type="button" className="button button-dark" disabled={busy} onClick={() => void act("process")}>Përpuno 3 punë</button>
          <button type="button" className="button button-dark" disabled={busy} onClick={() => void act("retry-failed")}>Riprovo dështimet</button>
        </div>
      </div>
      {message && <p className="admin-result" role="status">{message}</p>}
      {!!recent.length && <div className="admin-rows" aria-label="Punët e fundit në radhën e përkthimeve">{recent.map((job, index) => <div className="admin-row" key={`${job.article_id}-${job.locale}-${index}`}><strong>Artikulli {job.article_id} · {job.locale.toUpperCase()} · {job.status}</strong><span>{job.attempts} tentativa{job.last_error ? ` · ${job.last_error}` : ""}</span></div>)}</div>}
      {preview && <article className="admin-form-block" aria-label="Parapamja e përkthimit"><h3>Parapamja · {locale.toUpperCase()}</h3><h4>{preview.title}</h4><p>{preview.summary}</p><pre style={{ whiteSpace: "pre-wrap" }}>{preview.body}</pre><p>Parapamja nuk e ndryshon përkthimin e ruajtur. Për korrigjime manuale, hapni redaktorin e artikullit.</p></article>}
    </section>
  );
}
