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
      <PageIntro title={t("title")} lead={t("lead")} art={<IsoAssembly spread={1.1} className="h-72 w-full md:h-[28rem]" />} />
      <div className="bg-sheet">
        <Container className="ui-grid ui-section">
          <h2 className="ui-title col-span-4 md:col-span-5">{t("developerTitle")}</h2>
          <div className="col-span-4 md:col-span-6 md:col-start-7">
            <p className="ui-heading">{t("developer")}</p>
            <p className="ui-muted mt-6 border-l-4 border-signal pl-4">{t("developerNote")}</p>
          </div>
        </Container>
      </div>
      <Section>
        <Container>
          <h2 className="ui-title">{t("philosophyTitle")}</h2>
          <ul className="mt-12 grid gap-5">
            {about.principles.map((p, i) => (
              <li key={p.title} className={`ui-reveal min-w-0 border-2 border-ink p-5 sm:p-8 md:w-2/3 ${["bg-sheet", "bg-cobalt text-white md:ml-auto", "bg-signal md:ml-[16%]"][i % 3]}`}>
                <h3 className="ui-title">{p.title}</h3>
                <p className="ui-lead mt-4">{p.body}</p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>
      <Section className="ui-dark ui-blueprint">
        <Container className="ui-grid">
          <h2 className="ui-title col-span-4 md:col-span-4">{t("approachTitle")}</h2>
          <ol className="col-span-4 list-decimal pl-8 marker:text-2xl marker:font-black marker:text-signal md:col-span-7 md:col-start-6">
            {about.steps.map((s) => (
              <li key={s.title} className="ui-reveal border-b border-[var(--rule)] py-8 pl-3">
                <h3 className="ui-heading">{s.title}</h3>
                <p className="mt-2 ui-muted">{s.body}</p>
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
