import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { VillageMap } from "@/components/VillageMap";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "Map" });
  return buildPageMetadata({ locale, route: "/harta", title: t("metaTitle"), description: t("metaDescription") });
}

export default async function MapPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Map" });

  return (
    <article className="public-page map-page wrap">
      <header className="page-intro">
        <p className="section-kicker">{t("kicker")}</p>
        <h1>{t("title")}</h1>
        <p>{t("description")}</p>
      </header>
      <div className="village-map-layout">
        <figure className="village-map-figure">
          <VillageMap label={t("frameTitle")} centerLabel={t("centerTitle")} fallbackText={t("centerText")} tileErrorText={t("tileError")} />
          <figcaption>{t("attribution")}</figcaption>
        </figure>
        <aside className="village-map-notes">
          <section>
            <p className="section-kicker">{t("centerTitle")}</p>
            <p>{t("centerText")}</p>
            <a className="text-link" href="https://www.openstreetmap.org/?mlat=42.52944&mlon=21.62639#map=15/42.52944/21.62639" target="_blank" rel="noreferrer">
              {t("openMap")} <span aria-hidden="true">↗</span>
            </a>
          </section>
          <section className="map-directory-entry">
            <p className="section-kicker">{t("directoryTitle")}</p>
            <h2>{t("gradecTitle")}</h2>
            <p>{t("gradecText")}</p>
            <a href="https://dtk.rks-gov.net/Objekti?heritageId=3904" target="_blank" rel="noreferrer">{t("sourceLabel")} ↗</a>
          </section>
          <Link className="text-link" href="/statistikat">{t("statisticsLink")} <span aria-hidden="true">↗</span></Link>
        </aside>
      </div>
    </article>
  );
}
