import { NextResponse } from "next/server";
import { runScraper } from "@/lib/scraper";
import { translateMissingArticles } from "@/lib/translation/database";

export const runtime = "nodejs";
export const maxDuration = 60;
async function handleScrape(request: Request) {
  const expected = process.env.CRON_SECRET;
  const authorizedCron = !!expected && request.headers.get("authorization") === `Bearer ${expected}`;
  if (!authorizedCron) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const scrape = await runScraper();
    // Translation runs after ingestion and never changes the scraper's result or publication state.
    let translation = null;
    if (process.env.TRANSLATION_API_KEY || process.env.OPENAI_API_KEY) {
      try { translation = await translateMissingArticles({ limit: Number(process.env.TRANSLATION_BATCH_LIMIT ?? 3) }); }
      catch (error) { console.error("Scheduled translation failed"); translation = { error: error instanceof Error ? error.message : "Translation failed" }; }
    }
    return NextResponse.json({ ...scrape, translation });
  }
  catch (error) {
    console.error("Scraper failed:", error);
    return NextResponse.json({
      checked: 0,
      inserted: 0,
      skipped: 0,
      errors: 1,
    }, { status: 502 });
  }
}
export async function GET(request: Request) { return handleScrape(request); }
export async function POST(request: Request) { return handleScrape(request); }
