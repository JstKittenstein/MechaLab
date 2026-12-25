import { Container, Section } from "@repo/ui";
import type { Metadata } from "next";
import { useMessages, useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { ContactCta } from "@/components/contact-cta";
import { IsoAssembly } from "@/components/hero/iso";
import { PageIntro } from "@/components/page-intro";
import { ServiceList } from "@/components/service-list";
import { pageMetadata } from "@/i18n/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/about">): Promise<Metadata> {
  return pageMetadata((await params).locale, "about.title", "about.lead");
}

export default function Page({ params }: PageProps<"/[locale]/about">) {
  setRequestLocale(use(params).locale as "id" | "en");
  const t = useTranslations("about");
  const { about } = useMessages() as unknown as typeof import("@repo/i18n").messages.en;

  return (
    <>
      <PageIntro title={t("title")} lead={t("lead")} />
      <div className="border-y border-line bg-sheet">
        <Container className="ui-grid ui-section items-center">
          <div className="col-span-4 md:col-span-7">
            <h2 className="ui-title">{t("developerTitle")}</h2>
            <p className="ui-lead mt-6">{t("developer")}</p>
            <p className="ui-muted mt-4">{t("developerNote")}</p>
          </div>
          <IsoAssembly spread={0.6} className="col-span-4 h-72 w-full md:col-span-5" />
        </Container>
      </div>
      <Section>
        <Container>
          <h2 className="ui-title">{t("philosophyTitle")}</h2>
          <ul className="ui-grid mt-12">
            {about.principles.map((p) => (
              <li key={p.title} className="ui-reveal col-span-4 border-t-2 border-ink pt-5">
                <h3 className="ui-heading">{p.title}</h3>
                <p className="ui-muted mt-3">{p.body}</p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>
      <Section className="bg-ink text-paper">
        <Container className="ui-grid">
          <h2 className="ui-title col-span-4 md:col-span-4">{t("approachTitle")}</h2>
          <ol className="col-span-4 list-decimal pl-6 md:col-span-7 md:col-start-6">
            {about.steps.map((s) => (
              <li key={s.title} className="ui-reveal border-b border-slate py-5 pl-3">
                <h3 className="ui-heading">{s.title}</h3>
                <p className="mt-2 text-line">{s.body}</p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>
      <Section>
        <Container>
          <h2 className="ui-title mb-12">{t("skillsTitle")}</h2>
          <ServiceList />
        </Container>
      </Section>
      <ContactCta />
    </>
  );
}
