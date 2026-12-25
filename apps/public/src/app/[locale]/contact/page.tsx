import { Container } from "@repo/ui";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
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
      <Container className="ui-grid pb-24">
        <div className="col-span-4 md:col-span-7"><InquiryForm /></div>
        <aside className="col-span-4 md:col-span-4 md:col-start-9">
          <h2 className="ui-heading">{t("direct")}</h2>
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
