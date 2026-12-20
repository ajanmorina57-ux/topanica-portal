import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "Events" });
  return buildPageMetadata({ locale, route: "/ngjarjet", title: t("metaTitle"), description: t("metaDescription") });
}

export default async function EventsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Events" });
  return (
    <article className="public-page events-page wrap">
      <header className="page-intro">
        <p className="section-kicker">{t("kicker")}</p>
        <h1>{t("title")}</h1>
        <p>{t("description")}</p>
      </header>
      <section className="editorial-empty-state">
        <div><p className="section-kicker">{t("kicker")}</p><h2>{t("emptyTitle")}</h2></div>
        <div>
          <p>{t("emptyBody")}</p>
          <p className="muted-copy">{t("sourceNote")}</p>
          <Link className="button button-dark" href="/kontribuo">{t("contribute")} <span aria-hidden="true">↗</span></Link>
        </div>
      </section>
    </article>
  );
}
