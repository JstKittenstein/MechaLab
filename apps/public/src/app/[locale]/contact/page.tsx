import { Container } from "@repo/ui";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { ContactChannels } from "@/components/contact-channels";
import { PageIntro } from "@/components/page-intro";
import { pageMetadata } from "@/i18n/metadata";

const brief = ["service", "project", "budget", "deadline", "references"] as const;

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  return pageMetadata((await params).locale, "contact.pageTitle", "contact.lead");
}

export default function Page({ params }: PageProps<"/[locale]/contact">) {
  setRequestLocale(use(params).locale as "id" | "en");
  const t = useTranslations("contact");
  return (
    <>
      <PageIntro title={t("pageTitle")} lead={t("lead")} />
      <Container className="ui-section">
        <h2 className="ui-title mb-8">{t("direct")}</h2>
        <ContactChannels />
        <div className="ui-grid mt-20">
          <div className="col-span-4 md:col-span-12 lg:col-span-4">
            <h2 className="ui-title">{t("prepare")}</h2>
            <p className="ui-muted mt-4">{t("prepareNote")}</p>
          </div>
          <ul className="col-span-4 border-t-2 border-ink md:col-span-12 lg:col-span-7 lg:col-start-6">
            {brief.map((key) => (
              <li key={key} className="border-b border-line py-5">
                <h3 className="text-lg font-bold">{t(`brief.${key}.title`)}</h3>
                <p className="ui-muted">{t(`brief.${key}.body`)}</p>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </>
  );
}
