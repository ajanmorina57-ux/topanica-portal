# Topanica translation engine status

Updated 2026-12-20 after live provider, database, six-direction fixture, and backfill verification.

## Architecture and safeguards

- Server-side `translateContent` remains the reusable entry point. It protects numbers, URLs, markup, Markdown links and paragraph structure with placeholders; rejects missing/altered placeholders and paragraph breaks; retries transient failures; and caches only validated results.
- PostgreSQL caching keys include content hash, languages, provider, model, glossary version and prompt version. The terminology/prompt revisions from this run use v3 keys, so older cached outputs are not reused.
- The persistent job queue uses uniqueness on article/locale/source hash, `SKIP LOCKED` claims, stale-claim recovery, bounded retries and deferred quota retries. Article writes check the source snapshot and use conflict-safe inserts. Complete existing translations are preserved.
- Free-only mode remains enabled. Calls require Gemini, `gemini-3.5-flash-lite`, the Gemini OpenAI-compatible endpoint, and `TRANSLATION_FREE_TIER_CONFIRMED=true`. There is no paid-provider/model fallback.
- A PostgreSQL-backed shared limiter now enforces a minimum of 6,000 ms between calls (10 RPM), including calls from concurrent Vercel functions. Provider connection tests also use this limiter.
- The cron translation step remains isolated from news fetching failures. The existing fetch and publication logic was not modified for this operational run.

## Provider and project verification

- The configured key successfully called `gemini-3.5-flash-lite` through `https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`; the provider connection test returned a translation. The key itself was not printed or logged.
- The operator confirmed this Google AI Studio project's free-tier eligibility and limits (15 RPM, 250,000 TPM, 500 RPD). `TRANSLATION_FREE_TIER_CONFIRMED=true` and `TRANSLATION_MIN_REQUEST_INTERVAL_MS=6000` are set in server-side `.env.local`; the file remains ignored by Git.
- Google’s model response does not return the owning project ID, so the server-side API check confirms that the key is active and accepted, but cannot independently match its project ID to the AI Studio project shown by the operator. No billing was enabled. The 10 RPM limiter is below the confirmed project limit.
- All verified jobs completed within the operator-confirmed free quota. The estimated direct API charge is **$0** under that free-tier allocation. The worker does not record exact per-request token usage; a previous dry run estimated 9,374 source-content tokens for 42 jobs, excluding prompts and outputs.

## Migrations and database

- Applied `migrations/20261214_translation_cache.sql` and `migrations/20261220_translation_queue.sql` to the configured PostgreSQL database after inspecting them. They add only `translation_cache`, `translation_jobs`, `translation_rate_limit`, and an index; they do not update or delete existing article or translation rows.
- Verified PostgreSQL connectivity and confirmed all three translation tables exist after migration.
- `.env.local` is excluded by `.gitignore`. Provider credentials remain server-side.

## Coverage and backfill

Read-only coverage after the backfill:

| Content | Locale | Total | Complete | Incomplete |
| --- | --- | ---: | ---: | ---: |
| Articles | sq source | 35 | 35 | 0 |
| Article translations | en | 35 | 35 | 0 |
| Article translations | de | 35 | 35 | 0 |

- The dry run detected 21 missing articles in each target locale: 42 jobs total, 9,374 estimated source-content tokens, no database writes.
- Processed all 42 jobs with the shared limiter. Final queue state: `completed=42`, no queued, processing, or failed jobs. All 35 articles now have complete English and German titles, summaries and bodies. No pre-existing completed translation was overwritten.
- One transient provider failure was retried by the persistent queue and completed. No quota exhaustion response occurred.

## Live fixture quality evaluation

Used the original fictional fixtures in `docs/translation-quality-fixtures.md`; no copyrighted articles were used. All six directions returned valid translated content after one transient 503 in English → German, which succeeded on a later request:

| Direction | Result | Review notes |
| --- | --- | --- |
| sq → en | Pass | Meaning, names, date and paragraph break preserved; natural newsroom English. |
| sq → de | Pass | Meaning, figures and quotation preserved; idiomatic German. |
| en → sq | Pass after terminology correction | Original output used awkward “Këshilli i Komunitetit Fiktiv”; revised glossary/prompt produced “Këshilli fiktiv i Komunitetit të Topanicës”. Dates, sums and quote attribution were retained. |
| en → de | Pass | Meaning and quote retained; German number/currency styling is not fully localized, though the numeric value is preserved. |
| de → sq | Pass after terminology correction | Original used an awkward fare phrase and “planifikuesja e trafikut”; revised output uses “bileta për një udhëtim” and “planifikuesja e transportit”. Names, amounts and paragraph structure remain. |
| de → en | Pass | Meaning, names, schedule and fare preserved; natural English. |

Fixture checks and provider response validation verify placeholder and paragraph completeness. These checks do not prove semantic equivalence for every sentence. The review was a human-readable sample review, not native-speaker certification. Albanian outputs should still receive fluent editorial review before publication.

## Commands and deployment configuration

Required server-side Vercel environment values:

```dotenv
TRANSLATION_FREE_ONLY=true
TRANSLATION_FREE_TIER_CONFIRMED=true
TRANSLATION_PROVIDER=gemini
TRANSLATION_API_KEY=<server-side Gemini key>
TRANSLATION_API_URL=https://generativelanguage.googleapis.com/v1beta/openai/chat/completions
TRANSLATION_MODEL=gemini-3.5-flash-lite
TRANSLATION_MIN_REQUEST_INTERVAL_MS=6000
TRANSLATION_ALBANIAN_REFINEMENT=true
TRANSLATION_QUEUE_BATCH_LIMIT=3
DATABASE_URL=<existing PostgreSQL URL>
CRON_SECRET=<existing Vercel cron secret>
```

The two migrations are already applied to the configured database. For a different deployment database, apply them in this order before enabling queue processing:

```sh
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f migrations/20261214_translation_cache.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f migrations/20261220_translation_queue.sql
```

Then configure the Vercel environment variables and deploy the application. The current environment was not deployed to Vercel. Do not copy `.env.local` into Git or client-side variables. The scheduled job continues to use the existing daily cron route.

Operational commands:

```sh
npm run translate:test-provider
npm run translate:missing -- --dry-run --limit 100 --target en,de
npm run translate:missing -- --limit 100 --target en,de
```

The last command processes at most the configured queue batch (3 jobs by default) per invocation; the persistent queue resumes remaining work on later invocations. Do not repeatedly invoke it beyond the free quota.

## Verification results

- Provider connection: passed against the configured key/model/endpoint.
- PostgreSQL connection and post-migration table checks: passed.
- Read-only post-backfill coverage: 35/35 articles complete in both English and German.
- Live translations: all six directions passed after one retried 503.
- `npm run lint`: passed.
- `npx tsc --noEmit`: passed after the successful Next build generated `.next/types`.
- `npm run test:translation`: passed, 3 tests (free-only gate, number/paragraph preservation, quota deferral).
- `npm run build`: passed. Next.js still reports the existing multiple-lockfile workspace-root warning.
- No production deployment was initiated.

## Remaining limitations

- The server cannot independently read the project ID associated with a Gemini key; confirm the configured key is listed under the same AI Studio project whose free tier was verified.
- Gemini does not expose a reliable free-quota preflight. If Google changes or exhausts quota, 429/403 responses pause and defer queue work; no paid fallback is permitted.
- Albanian is improved with contextual glossary guidance and approved examples, but automated structural checks cannot guarantee native-speaker quality. Review generated Albanian before publication.
- Existing translations created outside the queue have no source-version metadata, so outdated legacy translations cannot all be detected automatically.
