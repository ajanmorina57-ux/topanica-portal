import test from "node:test";
import assert from "node:assert/strict";
import { configureTranslationCache, translateContent, TranslationPausedError } from "../src/lib/translation/index";

const saved = {
  key: process.env.TRANSLATION_API_KEY,
  provider: process.env.TRANSLATION_PROVIDER,
  endpoint: process.env.TRANSLATION_API_URL,
  model: process.env.TRANSLATION_MODEL,
  confirmation: process.env.TRANSLATION_FREE_TIER_CONFIRMED,
  freeOnly: process.env.TRANSLATION_FREE_ONLY,
};
function configure(confirmed: boolean) {
  process.env.TRANSLATION_API_KEY = "test-key";
  process.env.TRANSLATION_PROVIDER = "gemini";
  process.env.TRANSLATION_API_URL = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
  process.env.TRANSLATION_MODEL = "gemini-3.5-flash-lite";
  process.env.TRANSLATION_FREE_ONLY = "true";
  process.env.TRANSLATION_FREE_TIER_CONFIRMED = String(confirmed);
  configureTranslationCache(undefined);
}
test.after(() => {
  for (const [key, value] of Object.entries({ TRANSLATION_API_KEY: saved.key, TRANSLATION_PROVIDER: saved.provider, TRANSLATION_API_URL: saved.endpoint, TRANSLATION_MODEL: saved.model, TRANSLATION_FREE_TIER_CONFIRMED: saved.confirmation, TRANSLATION_FREE_ONLY: saved.freeOnly })) {
    if (value === undefined) delete process.env[key]; else process.env[key] = value;
  }
  configureTranslationCache(undefined);
});

test("free-only mode blocks unconfirmed Gemini requests before network access", async () => {
  configure(false);
  const originalFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => { calls++; return new Response(); };
  try {
    await assert.rejects(translateContent({ content: "Unique gate fixture 918273.", sourceLanguage: "sq", targetLanguage: "en" }), TranslationPausedError);
    assert.equal(calls, 0);
  } finally { globalThis.fetch = originalFetch; }
});

test("translation preserves numeric tokens and paragraph structure", async () => {
  configure(true);
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (_input, init) => {
    const body = JSON.parse(String(init?.body)) as { messages: Array<{ content: string }> };
    const token = body.messages[0].content.match(/⟦T\d+⟧/)?.[0];
    return Response.json({ choices: [{ message: { content: `Translated paragraph ${token}.\n\nSecond paragraph.` } }] });
  };
  try {
    const result = await translateContent({ content: "Unique facts fixture 2026.\n\nSecond paragraph.", sourceLanguage: "sq", targetLanguage: "en" });
    assert.equal(result, "Translated paragraph 2026.\n\nSecond paragraph.");
  } finally { globalThis.fetch = originalFetch; }
});

test("quota errors stop retries so the persistent worker can defer the job", async () => {
  configure(true);
  const originalFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => { calls++; return new Response("quota", { status: 429, headers: { "retry-after": "60" } }); };
  try {
    await assert.rejects(translateContent({ content: "Unique quota fixture 818181.", sourceLanguage: "sq", targetLanguage: "de" }), TranslationPausedError);
    assert.equal(calls, 1);
  } finally { globalThis.fetch = originalFetch; }
});
