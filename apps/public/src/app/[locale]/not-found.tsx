import { useTranslations } from "next-intl";
import { IsoAssembly } from "@/components/hero/iso";
import { PageIntro } from "@/components/page-intro";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("notFound");
  return (
    <PageIntro title={t("title")} lead={t("lead")}>
      <Link href="/" className="ui-button ui-button-primary mt-8">{t("home")}</Link>
      <IsoAssembly spread={1} className="mt-10 h-56 w-full md:h-72" />
    </PageIntro>
  );
}
