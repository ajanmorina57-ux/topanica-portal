import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { searchPublicContent } from "@/lib/db/content";
import { getLocalizedPath, buildPageMetadata } from "@/lib/seo";
import type { Locale } from "@/lib/models";
import { databaseResult } from "@/lib/db";
import { DatabaseNotice } from "@/components/DatabaseNotice";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "Search" });
  return { ...(await buildPageMetadata({ locale, route: "/kerko", title: t("metaTitle"), description: t("metaDescription") })), robots: { index: false, follow: true } };
}

type SearchType = "article" | "history" | "gallery";
const TYPE_KEYS: Record<SearchType, "article" | "history" | "gallery"> = { article: "article", history: "history", gallery: "gallery" };

export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const [{ locale }, queryParams] = await Promise.all([params, searchParams]);
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Search" });
  const rawQuery = Array.isArray(queryParams.q) ? queryParams.q[0] : queryParams.q;
  const query = typeof rawQuery === "string" ? rawQuery.trim().slice(0, 120) : "";
  const searchResult = query.length >= 2
    ? await databaseResult(searchPublicContent(locale as Locale, query))
    : { data: [], error: null } as const;
  const results = searchResult.data ?? [];

  return (
    <article className="public-page search-page wrap">
      <header className="page-intro">
        <p className="section-kicker">{t("kicker")}</p>
        <h1>{t("title")}</h1>
        <p>{t("description")}</p>
      </header>
      <form className="site-search-form" action={getLocalizedPath(locale as Locale, "/kerko")} method="get" role="search">
        <label htmlFor="site-search">{t("label")}</label>
        <div className="site-search-controls">
          <input id="site-search" name="q" type="search" minLength={2} maxLength={120} defaultValue={query} placeholder={t("placeholder")} />
          <button className="button button-dark" type="submit">{t("submit")}</button>
        </div>
      </form>
      {searchResult.error && <DatabaseNotice locale={locale} reason={searchResult.error} />}
      {query.length < 2 ? <p className="search-feedback" role="status">{t("noQuery")}</p> : (
        searchResult.error ? null :
        <section className="search-results" aria-labelledby="search-results-heading">
          <div className="section-heading"><h2 id="search-results-heading">{t("resultsTitle")}</h2><p>{t("resultCount", { count: results.length })}</p></div>
          {results.length ? <ol>
            {results.map((result, index) => {
              const href = result.type === "article"
                ? { pathname: "/lajme/[slug]" as const, params: { slug: result.href.split("/").at(-1) ?? "" } }
                : result.type === "history" ? "/historia" as const : "/galeria" as const;
              return <li key={`${result.type}-${result.title}-${index}`} lang={result.contentLocale}>
                <p className="section-kicker">{t(TYPE_KEYS[result.type as SearchType])}</p>
                <h3><Link href={href}>{result.title}</Link></h3>
                {result.contentLocale !== locale && <p className="search-original-language">{t("originalLanguageBadge")}</p>}
                {result.excerpt && <p>{result.excerpt}</p>}
              </li>;
            })}
          </ol> : <p className="search-feedback" role="status">{t("noResults")}</p>}
        </section>
      )}
    </article>
  );
}
