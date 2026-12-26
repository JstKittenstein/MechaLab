import { useTranslations } from "next-intl";
import { IsoAssembly } from "@/components/hero/iso";
import { PageIntro } from "@/components/page-intro";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("notFound");
  return (
    <PageIntro title={t("title")} lead={t("lead")} art={<IsoAssembly spread={1.6} className="h-72 w-full md:h-96" />}>
      <Link href="/" className="ui-button ui-button-signal mt-8">{t("home")}</Link>
    </PageIntro>
  );
}
