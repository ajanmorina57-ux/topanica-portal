import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "Statistics" });
  return buildPageMetadata({ locale, route: "/statistikat", title: t("metaTitle"), description: t("metaDescription") });
}

export default async function StatisticsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Statistics" });
  return (
    <article className="public-page statistics-page wrap">
      <header className="page-intro">
        <p className="section-kicker">{t("kicker")}</p>
        <h1>{t("title")}</h1>
        <p>{t("description")}</p>
      </header>
      <section className="population-panel" aria-labelledby="population-heading">
        <div className="population-copy">
          <h2 id="population-heading">{t("populationTitle")}</h2>
          <p>{t("populationContext")}</p>
        </div>
        <div className="population-figures">
          <div className="population-item">
            <div className="population-item-heading"><span>{t("year2011")}</span><strong>2,061</strong></div>
            <div className="population-bar" aria-hidden="true"><span style={{ width: "100%" }} /></div>
            <p>{t("source2011")} <a href="https://askdata.rks-gov.net/pxweb/sq/ASKdata/ASKdata__Census%20population__6_Sipas%20vendbanimeve__10%20Popullsia%20e%20komun%C3%ABs%20s%C3%AB%20Kamenic%C3%ABs%20sipas%20vendbanimit/PopSex10.px/" target="_blank" rel="noreferrer">{t("askTableLink")} ↗</a></p>
          </div>
          <div className="population-item">
            <div className="population-item-heading"><span>{t("year2024")}</span><strong>1,286</strong></div>
            <div className="population-bar" aria-hidden="true"><span style={{ width: "62.4%" }} /></div>
            <p>{t("source2024")} <a href="https://askdata.rks-gov.net/pxweb/sq/ASKdata/ASKdata__Census%20population__6_Sipas%20vendbanimeve__10%20Popullsia%20e%20komun%C3%ABs%20s%C3%AB%20Kamenic%C3%ABs%20sipas%20vendbanimit/PopSex10.px/" target="_blank" rel="noreferrer">{t("askTableLink")} ↗</a></p>
          </div>
        </div>
      </section>
      <p className="population-note">{t("note")}</p>
    </article>
  );
}
