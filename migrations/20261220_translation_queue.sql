-- Non-destructive persistent queue for article translations. Re-runnable; existing article/translation rows are untouched.
CREATE TABLE IF NOT EXISTS translation_jobs (
  job_key TEXT PRIMARY KEY,
  article_id INTEGER NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  locale TEXT NOT NULL CHECK (locale IN ('en','de')),
  source_hash TEXT NOT NULL,
  source_payload JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','processing','completed','failed')),
  attempts INTEGER NOT NULL DEFAULT 0,
  available_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  locked_at TIMESTAMPTZ,
  last_error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(article_id, locale, source_hash)
);
CREATE INDEX IF NOT EXISTS translation_jobs_ready_idx ON translation_jobs(status, available_at, created_at);

-- Shared reservation clock keeps concurrent Vercel workers below the configured RPM target.
CREATE TABLE IF NOT EXISTS translation_rate_limit (
  singleton SMALLINT PRIMARY KEY CHECK (singleton=1),
  next_allowed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
