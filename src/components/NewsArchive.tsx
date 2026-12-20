"use client";

import { useMemo, useState } from "react";
import NextLink from "next/link";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Article, Locale } from "@/lib/models";
import { CATEGORIES, formatDate, isValidArticleCover } from "@/lib/site";

type ArticleItem = Article & { translation_missing?: boolean };

export function NewsArchive({ articles, isAdmin = false }: { articles: ArticleItem[]; isAdmin?: boolean }) {
  const locale = useLocale() as Locale;
  const tCat = useTranslations("Categories");
  const tNews = useTranslations("News");
  const [filter, setFilter] = useState<string>("all");
  const [failedImages, setFailedImages] = useState<Set<number>>(() => new Set());
  const filtered = useMemo(
    () => (filter === "all" ? articles : articles.filter((a) => a.category === filter)),
    [articles, filter],
  );

  const filters = useMemo(
    () =>
      [
        ["all", tNews("filterAll")],
        ...CATEGORIES.map((category) => [category, tCat(category)] as const),
      ] as const,
    [tCat, tNews],
  );

  const featuredArticle = filter === "all" ? filtered[0] : null;
  const featuredCoverAvailable = featuredArticle ? !failedImages.has(featuredArticle.id) : false;
  const remainingArticles = featuredArticle ? filtered.slice(1) : filtered;

  return (
    <>
      <div className="filter-row" aria-label={tNews("filterAria")}>
        {filters.map(([value, label]) => (
          <button
            type="button"
            key={value}
            aria-pressed={filter === value}
            className={filter === value ? "filter-button active" : "filter-button"}
            onClick={() => setFilter(value)}
          >
            {label}
            {filter === value && <span className="filter-indicator" aria-hidden="true" />}
          </button>
        ))}
      </div>

      {filtered.length ? (
        <>
          {featuredArticle && (() => {
            const rawCover = featuredArticle.cover_url || featuredArticle.image_url;
            const cover = isValidArticleCover(rawCover) ? rawCover : null;
            const href = { pathname: "/lajme/[slug]", params: { slug: featuredArticle.slug } } as const;
            const publishedAt = featuredArticle.published_at ?? featuredArticle.created_at;

            return (
              <article className={`featured-story${cover && featuredCoverAvailable ? " has-cover" : ""}`} lang={featuredArticle.translation_missing ? "sq" : undefined}>
                {cover && featuredCoverAvailable && (
                  <Link href={href} className="featured-story-image" tabIndex={-1} aria-hidden="true">
                    <Image
                      src={cover}
                      alt=""
                      width={1200}
                      height={780}
                      sizes="(max-width: 800px) 100vw, 58vw"
                      priority
                      onError={() => setFailedImages((current) => new Set(current).add(featuredArticle.id))}
                      unoptimized={cover.startsWith("http") || cover.startsWith("/api/")}
                    />
                  </Link>
                )}
                <div className="featured-story-copy">
                  <div className="article-meta featured-story-meta">
                    <span>{tCat(featuredArticle.category)}</span>
                    <time dateTime={publishedAt}>{formatDate(publishedAt, locale)}</time>
                    {featuredArticle.translation_missing && (
                      <span className="translation-missing-pill">{tNews("originalLanguageBadge")}</span>
                    )}
                  </div>
                  <h2><Link href={href}>{featuredArticle.title}</Link></h2>
                  <p>{featuredArticle.summary}</p>
                  <Link className="text-link" href={href} aria-label={tNews("readArticleAria", { title: featuredArticle.title })}>
                    {tNews("readArticleAria", { title: featuredArticle.title })} <span aria-hidden="true">↗</span>
                  </Link>
                </div>
              </article>
            );
          })()}
          <div className="article-list">
          {remainingArticles.map((article) => {
            const rawCover = article.cover_url || article.image_url;
            const cover = isValidArticleCover(rawCover) ? rawCover : null;
            const articleHref = { pathname: "/lajme/[slug]", params: { slug: article.slug } } as const;

            return (
              <article key={article.id} className="article-row">
                <div className="article-meta">
                  <span>{tCat(article.category)}</span>
                  <time dateTime={article.published_at ?? article.created_at}>
                    {formatDate(article.published_at ?? article.created_at, locale)}
                  </time>
                {article.translation_missing && (
                    <span className="translation-missing-pill">{tNews("originalLanguageBadge")}</span>
                  )}
                </div>
                <div className="article-copy" lang={article.translation_missing ? "sq" : undefined}>
                  <h2>
                    <Link href={articleHref}>{article.title}</Link>
                  </h2>
                  <p>{article.summary}</p>
                </div>
                <div className="article-row-end">
                  {cover && !failedImages.has(article.id) && (
                    <Link
                      href={articleHref}
                      className="article-thumbnail-frame"
                      tabIndex={-1}
                      aria-hidden="true"
                    >
                      <Image
                        src={cover}
                        alt=""
                        width={256}
                        height={144}
                        sizes="128px"
                        className="article-thumbnail-img"
                        onError={() => setFailedImages((current) => new Set(current).add(article.id))}
                        unoptimized={cover.startsWith("http") || cover.startsWith("/api/")}
                      />
                    </Link>
                  )}
                  {isAdmin && (
                    <NextLink
                      className="news-admin-edit-link"
                      href={`/admin?tab=news&status=${article.status}&edit=${article.id}#article-form`}
                    >
                      {tNews("editShort")}
                    </NextLink>
                  )}
                  <Link
                    className="row-arrow"
                    aria-label={tNews("readArticleAria", { title: article.title })}
                    href={articleHref}
                  >
                    ↗
                  </Link>
                </div>
              </article>
            );
          })}
          </div>
        </>
      ) : (
        <p className="empty-note">{tNews("emptyCategory")}</p>
      )}
    </>
  );
}
