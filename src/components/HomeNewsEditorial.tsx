import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Article, Locale } from "@/lib/models";
import { ArticleList } from "@/components/ArticleList";
import { ArticleResponsiveImage } from "@/components/ArticleResponsiveImage";
import { formatDate, isValidArticleCover } from "@/lib/site";

type ArticleItem = Article & { translation_missing?: boolean };

export async function HomeNewsEditorial({ articles, locale }: { articles: ArticleItem[]; locale: Locale }) {
  const [tCat, tNews] = await Promise.all([
    getTranslations({ locale, namespace: "Categories" }),
    getTranslations({ locale, namespace: "News" }),
  ]);
  const featured = articles[0];

  if (!featured) return <ArticleList articles={[]} />;

  const cover = isValidArticleCover(featured.cover_url || featured.image_url)
    ? featured.cover_url || featured.image_url
    : null;
  const href = { pathname: "/lajme/[slug]", params: { slug: featured.slug } } as const;
  const publishedAt = featured.published_at ?? featured.created_at;

  return (
    <div className={`home-news-editorial${articles.length > 1 ? " has-secondary" : ""}`}>
      <article
        className={`home-news-feature${cover ? " has-image" : ""}`}
        lang={featured.translation_missing ? "sq" : undefined}
      >
        {cover && (
          <Link className="home-news-feature-image" href={href} tabIndex={-1} aria-hidden="true">
            <ArticleResponsiveImage src={cover} alt="" width={1400} height={940} sizes="(max-width: 800px) 100vw, 56vw" />
          </Link>
        )}
        <div className="home-news-feature-copy">
          <div className="article-meta home-news-meta">
            <span>{tCat(featured.category)}</span>
            <time dateTime={publishedAt}>{formatDate(publishedAt, locale)}</time>
            {featured.translation_missing && (
              <span className="translation-missing-pill">{tNews("originalLanguageBadge")}</span>
            )}
          </div>
          <h3><Link href={href}>{featured.title}</Link></h3>
          <p>{featured.summary}</p>
          <Link className="text-link" href={href} aria-label={tNews("readArticleAria", { title: featured.title })}>
            {tNews("readMore")} <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </article>
      {articles.length > 1 && (
        <div className="home-news-secondary">
          <p className="home-news-secondary-label">{tNews("moreStories")}</p>
          <ArticleList articles={articles.slice(1, 4)} />
        </div>
      )}
    </div>
  );
}
