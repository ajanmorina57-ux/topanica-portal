import { getTranslations } from "next-intl/server";
import type { Locale } from "@/lib/models";
import type { DatabaseFailureReason } from "@/lib/db";

export async function DatabaseNotice({ locale, reason }: { locale: Locale; reason: DatabaseFailureReason }) {
  const t = await getTranslations({ locale, namespace: "Database" });
  const message = reason === "not-configured"
    ? t("notConfigured")
    : reason === "connection"
      ? t("connectionFailed")
      : t("queryFailed");

  return (
    <p className="database-notice" role="status">
      <strong>{t("title")}</strong> {message}
    </p>
  );
}
