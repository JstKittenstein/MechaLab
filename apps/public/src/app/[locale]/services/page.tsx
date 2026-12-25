import { Container } from "@repo/ui";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { ContactCta } from "@/components/contact-cta";
import { PageIntro } from "@/components/page-intro";
import { ServiceList } from "@/components/service-list";
import { pageMetadata } from "@/i18n/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/services">): Promise<Metadata> {
  return pageMetadata((await params).locale, "services.title", "services.lead");
}

export default function Page({ params }: PageProps<"/[locale]/services">) {
  setRequestLocale(use(params).locale as "id" | "en");
  const t = useTranslations("services");
  return (
    <>
      <PageIntro title={t("title")} lead={t("lead")} />
      <Container className="pb-24"><ServiceList heading="h2" /></Container>
      <ContactCta />
    </>
  );
}
