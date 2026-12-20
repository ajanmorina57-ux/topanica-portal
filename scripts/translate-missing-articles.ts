import { translateMissingArticles } from "../src/lib/translation/database";

const args = process.argv.slice(2);
const value = (flag: string) => { const index = args.indexOf(flag); return index < 0 ? undefined : args[index + 1]; };
const limitValue = value("--limit");
const idValue = value("--id");
const targetValue = value("--target");
const dryRun = args.includes("--dry-run");
const limit = limitValue ? Number(limitValue) : 20;
const articleId = idValue ? Number(idValue) : undefined;
const targets = targetValue ? targetValue.split(",").map((item) => item.trim()) : undefined;
if (!Number.isInteger(limit) || limit < 1 || limit > 100 || (articleId !== undefined && (!Number.isInteger(articleId) || articleId < 1)) || targets?.some((target) => target !== "en" && target !== "de")) {
  throw new Error("Usage: npm run translate:missing -- [--dry-run] [--limit 1..100] [--target en|de|en,de] [--id positive-article-id]");
}
void (async () => {
  const result = await translateMissingArticles({ limit, articleId, targets: targets as Array<"en" | "de"> | undefined, dryRun, onProgress: (current, total, id) => console.log(`Progress ${current}/${total}: article ${id}`) });
  console.log(JSON.stringify(result, null, 2));
  if (result.errors.length) process.exitCode = 1;
})().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Translation backfill failed");
  process.exitCode = 1;
});
