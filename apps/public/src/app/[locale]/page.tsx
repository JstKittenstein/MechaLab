import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";

export default function Page({ params }: PageProps<"/[locale]">) {
  const { locale } = use(params);
  setRequestLocale(locale as "id" | "en");
  const t = useTranslations("home");
  return (
    <main className="p-6">
      <h1 className="text-2xl">{t("title")}</h1>
      <p>{t("status")}</p>
    </main>
  );
}
