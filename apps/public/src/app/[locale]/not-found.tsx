import { useTranslations } from "next-intl";
import { PageIntro } from "@/components/page-intro";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("notFound");
  return (
    <PageIntro title={t("title")} lead={t("lead")}>
      <Link href="/" className="ui-button ui-button-primary mt-8">{t("home")}</Link>
    </PageIntro>
  );
}
