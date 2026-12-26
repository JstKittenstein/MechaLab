import { Container } from "@repo/ui";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { IsoAssembly } from "@/components/hero/iso";
import { InquiryForm } from "@/components/inquiry-form";
import { PageIntro } from "@/components/page-intro";
import { contactEmail, socialLinks } from "@/config/site";
import { pageMetadata } from "@/i18n/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  return pageMetadata((await params).locale, "contact.pageTitle", "contact.lead");
}

export default function Page({ params }: PageProps<"/[locale]/contact">) {
  setRequestLocale(use(params).locale as "id" | "en");
  const t = useTranslations("contact");
  return (
    <>
      <PageIntro title={t("pageTitle")} lead={t("lead")} />
      <Container className="ui-grid ui-section">
        <div className="col-span-4 border-t-8 border-cobalt bg-sheet p-6 md:col-span-12 md:p-10 lg:col-span-7"><InquiryForm /></div>
        <aside className="ui-dark ui-blueprint col-span-4 self-start p-8 md:col-span-12 lg:col-span-4 lg:col-start-9">
          <h2 className="ui-heading">{t("direct")}</h2>
          <IsoAssembly focus="interface" spread={0.9} className="my-6 h-48 w-full" />
          {!contactEmail && socialLinks.length === 0 ? (
            <p className="ui-muted mt-4">{t("pending")}</p>
          ) : (
            <ul className="mt-4">
              {contactEmail && <li><a className="ui-navlink underline" href={`mailto:${contactEmail}`}>{contactEmail}</a></li>}
              {socialLinks.map((l) => <li key={l.href}><a className="ui-navlink underline" href={l.href} rel="noreferrer">{l.label}</a></li>)}
            </ul>
          )}
        </aside>
      </Container>
    </>
  );
}
