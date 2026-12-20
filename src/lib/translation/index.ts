import "server-only";
import { createHash } from "node:crypto";
import type { Locale } from "@/lib/models";
import { ALBANIAN_EDITORIAL_GUIDE, APPROVED_TRANSLATION_MEMORY, TRANSLATION_GLOSSARY } from "./knowledge";

export type TranslationInput = { content: string; sourceLanguage: Locale; targetLanguage: Locale; context?: string };
export type TranslationCache = { get(key: string): Promise<string | null>; set(key: string, value: string): Promise<void> };
const memoryCache = new Map<string, string>();
const inFlight = new Map<string, Promise<string>>();
const GLOSSARY_VERSION = "topanica-glossary-v3";
const PROMPT_VERSION = "translation-only-v3";
let persistentCache: TranslationCache | undefined;
let rateLimiter: (() => Promise<void>) | undefined;
export function configureTranslationCache(cache?: TranslationCache) { persistentCache = cache; }
export function configureTranslationRateLimiter(limiter?: () => Promise<void>) { rateLimiter = limiter; }
export function getTranslationProviderConfig() {
  const provider = process.env.TRANSLATION_PROVIDER ?? "openai-compatible";
  const endpoint = process.env.TRANSLATION_API_URL ?? "https://api.openai.com/v1/chat/completions";
  const model = process.env.TRANSLATION_MODEL ?? "gpt-4o-mini";
  return {
    provider,
    endpoint,
    model,
    configured: Boolean(process.env.TRANSLATION_API_KEY ?? process.env.OPENAI_API_KEY),
    freeOnly: process.env.TRANSLATION_FREE_ONLY !== "false",
    freeTierConfirmed: process.env.TRANSLATION_FREE_TIER_CONFIRMED === "true",
  };
}

export class TranslationPausedError extends Error {
  constructor(message = "Translation paused: free-tier eligibility has not been confirmed for this Gemini project.", readonly retryAfterMs = 24 * 60 * 60 * 1000) {
    super(message);
    this.name = "TranslationPausedError";
  }
}
export async function testTranslationProviderConnection() {
  const config = getTranslationProviderConfig();
  const apiKey = process.env.TRANSLATION_API_KEY ?? process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("Missing TRANSLATION_API_KEY (or OPENAI_API_KEY)");
  if (config.freeOnly && (!config.freeTierConfirmed || config.provider.toLowerCase() !== "gemini" || config.model !== "gemini-3.5-flash-lite" || !config.endpoint.startsWith("https://generativelanguage.googleapis.com/v1beta/openai/"))) {
    throw new TranslationPausedError("Provider test paused: confirm this project's Gemini free tier and select gemini-3.5-flash-lite before sending a request.");
  }
  try { await rateLimiter?.(); } catch { throw new TranslationPausedError("Translation paused because the shared provider rate limiter is unavailable."); }
  const response = await fetch(config.endpoint, { method: "POST", headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" }, body: JSON.stringify({ model: config.model, temperature: 0, max_tokens: 32, messages: [{ role: "user", content: "Translate exactly: Përshëndetje." }] }), signal: AbortSignal.timeout(15_000) });
  if (!response.ok) throw new Error(`Translation provider connection failed (${response.status})`);
  const data = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
  if (!data.choices?.[0]?.message?.content?.trim()) throw new Error("Provider connection succeeded but returned no translation text");
  return { provider: config.provider, model: config.model, endpoint: config.endpoint, ok: true };
}
const languages: Record<Locale, string> = { sq: "Albanian", en: "English", de: "German" };

function completeness(source: string, output: string) {
  if (!output.trim()) return false;
  const tokens = (value: string) => [...value.matchAll(/⟦T(\d+)⟧/g)].map((m) => m[0]).sort();
  const sourceTokens = tokens(source);
  const outputTokens = tokens(output);
  if (sourceTokens.length !== outputTokens.length || sourceTokens.some((token, index) => token !== outputTokens[index])) return false;
  const paragraphBreaks = (value: string) => (value.match(/\n\s*\n/g) ?? []).length;
  return paragraphBreaks(source) === paragraphBreaks(output);
}
function protectMarkup(input: string) {
  const saved: string[] = [];
  const content = input.replace(/```[\s\S]*?```|`[^`]*`|https?:\/\/[^\s)]+|<[^>]+>|!?\[[^\]]*\]\([^)]*\)|\[[^\]]+\]:\s*\S+|\b\d+(?:[.,]\d+)*(?:%|\s?(?:km|m|kg|euro|€|\$))?\b/gi, (match) => {
    const token = `⟦T${saved.length}⟧`; saved.push(match); return token;
  });
  return { content, restore: (value: string) => saved.reduce((text, item, i) => text.replaceAll(`⟦T${i}⟧`, item), value) };
}

export async function translateContent(input: TranslationInput): Promise<string> {
  const { content, sourceLanguage, targetLanguage, context } = input;
  if (!(sourceLanguage in languages) || !(targetLanguage in languages) || sourceLanguage === targetLanguage) {
    if (sourceLanguage === targetLanguage) return content;
    throw new Error("Unsupported translation language");
  }
  const config = getTranslationProviderConfig();
  const hash = createHash("sha256").update(JSON.stringify([
    createHash("sha256").update(content).digest("hex"), sourceLanguage, targetLanguage,
    config.provider, config.model, GLOSSARY_VERSION, PROMPT_VERSION, context ?? "",
  ])).digest("hex");
  const pending = inFlight.get(hash);
  if (pending) return pending;
  const translation = translateUncached(input, hash);
  inFlight.set(hash, translation);
  try { return await translation; } finally { inFlight.delete(hash); }
}

async function translateUncached(input: TranslationInput, hash: string): Promise<string> {
  const { content, sourceLanguage, targetLanguage, context } = input;
  let cached = memoryCache.get(hash) ?? null;
  if (!cached && persistentCache) {
    try { cached = await persistentCache.get(hash); }
    catch { console.error("Translation cache read failed; cache table or database may be unavailable."); }
  }
  if (cached) return cached;
  const exact = APPROVED_TRANSLATION_MEMORY.find((entry) => entry.source === content && entry.sourceLanguage === sourceLanguage && entry.targetLanguage === targetLanguage);
  if (exact) {
    memoryCache.set(hash, exact.translation);
    try { await persistentCache?.set(hash, exact.translation); } catch { console.error("Translation cache write failed."); }
    return exact.translation;
  }
  const apiKey = process.env.TRANSLATION_API_KEY ?? process.env.OPENAI_API_KEY;
  const { endpoint, model, provider, freeOnly, freeTierConfirmed } = getTranslationProviderConfig();
  if (!apiKey) throw new Error("Translation provider is not configured");
  if (freeOnly && (!freeTierConfirmed || provider.toLowerCase() !== "gemini" || model !== "gemini-3.5-flash-lite" || !endpoint.startsWith("https://generativelanguage.googleapis.com/v1beta/openai/"))) {
    throw new TranslationPausedError();
  }
  const protectedContent = protectMarkup(content);
  const glossary = Object.entries(TRANSLATION_GLOSSARY[targetLanguage]).filter(([term]) => content.includes(term)).map(([from, to]) => `${from} → ${to}`).join("\n");
  const prompt = `Translate from ${languages[sourceLanguage]} to ${languages[targetLanguage]}. Return only translated content. Preserve meaning, all facts, names, dates, numbers, quotations, tone, paragraphs and structure; do not summarize, add, omit, or write an article. Preserve every ⟦Tn⟧ token exactly. ${ALBANIAN_EDITORIAL_GUIDE}\nGlossary:\n${glossary || "(none)"}\nApproved contextual guidance: ${context || "(none)"}\n\nSOURCE:\n${protectedContent.content}`;
  let issue: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      try { await rateLimiter?.(); } catch { throw new TranslationPausedError("Translation paused because the shared provider rate limiter is unavailable."); }
      const response = await fetch(endpoint, { method: "POST", headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" }, body: JSON.stringify({ model, temperature: 0, messages: [{ role: "user", content: prompt }] }), signal: AbortSignal.timeout(45_000) });
      if (!response.ok) {
        if (response.status === 429) {
          const retryAfter = Number(response.headers.get("retry-after"));
          const waitMs = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 24 * 60 * 60 * 1000;
          throw new TranslationPausedError("Free Gemini quota is exhausted or rate-limited; translation was deferred until the retry window.", waitMs);
        }
        if (response.status === 403 && freeOnly) throw new TranslationPausedError("Gemini rejected this request for the configured project; free-tier eligibility/quota must be checked in AI Studio.");
        throw new Error(`Translation provider returned ${response.status}`);
      }
      const data = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
      const translated = data.choices?.[0]?.message?.content?.trim() ?? "";
      if (!completeness(protectedContent.content, translated)) throw new Error("Translation failed completeness validation");
      let finalText = translated;
      if (targetLanguage === "sq" && process.env.TRANSLATION_ALBANIAN_REFINEMENT !== "false") {
        const refinementPrompt = `Linguistically refine the draft Albanian translation using the source only to verify meaning. This is a translation review, not a rewrite. Do not add, remove, summarize, or infer facts. Correct Albanian grammar, natural Kosovar journalistic phrasing, ë/ç, agreement, contextual terminology and proper names. Preserve all placeholders exactly and preserve paragraph structure. Return only the corrected Albanian translation.\nSOURCE (${languages[sourceLanguage]}):\n${protectedContent.content}\n\nDRAFT SQ:\n${translated}`;
        try { await rateLimiter?.(); } catch { throw new TranslationPausedError("Translation paused because the shared provider rate limiter is unavailable."); }
        const refinedResponse = await fetch(endpoint, { method: "POST", headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" }, body: JSON.stringify({ model, temperature: 0, messages: [{ role: "user", content: refinementPrompt }] }), signal: AbortSignal.timeout(45_000) });
        if (!refinedResponse.ok) {
          if (refinedResponse.status === 429) throw new TranslationPausedError("Free Gemini quota is exhausted during Albanian refinement.");
          throw new Error(`Translation refinement provider returned ${refinedResponse.status}`);
        }
        const refinedData = await refinedResponse.json() as { choices?: Array<{ message?: { content?: string } }> };
        const refined = refinedData.choices?.[0]?.message?.content?.trim() ?? "";
        if (!completeness(protectedContent.content, refined)) throw new Error("Albanian refinement failed completeness validation");
        finalText = refined;
      }
      const result = protectedContent.restore(finalText);
      memoryCache.set(hash, result);
      try { await persistentCache?.set(hash, result); } catch { console.error("Translation cache write failed."); }
      return result;
    } catch (error) {
      if (error instanceof TranslationPausedError) throw error;
      issue = error;
      if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 300 * (2 ** attempt)));
    }
  }
  throw issue instanceof Error ? issue : new Error("Translation failed");
}
