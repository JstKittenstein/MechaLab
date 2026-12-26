import { Container, Section } from "@repo/ui";
import type { Metadata } from "next";
import { useMessages, useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { use } from "react";
import { Arrow } from "@/components/brand";
import { ContactCta } from "@/components/contact-cta";
import { IsoAssembly } from "@/components/hero/iso";
import { PageIntro } from "@/components/page-intro";
import { services } from "@/content/services";
import { pageMetadata } from "@/i18n/metadata";
import { Link } from "@/i18n/navigation";

export const generateStaticParams = () => services.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/[locale]/services/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const service = services.find((s) => s.slug === slug);
  if (!service) notFound();
  return pageMetadata(locale, `services.${service.layer}.title`, `services.${service.layer}.body`);
}

export default function Page({ params }: PageProps<"/[locale]/services/[slug]">) {
  const { locale, slug } = use(params);
  setRequestLocale(locale as "id" | "en");
  const t = useTranslations("services");
  const messages = useMessages() as unknown as typeof import("@repo/i18n").messages.en;
  const service = services.find((s) => s.slug === slug);
  if (!service) notFound();
  const { layer } = service;
  const { capabilities, deliverables } = messages.services[layer];

  return (
    <>
      <PageIntro
        title={t(`${layer}.title`)}
        lead={t(`${layer}.body`)}
        art={<IsoAssembly focus={layer} spread={0.9} className="h-72 w-full md:h-[30rem]" />}
      >
        <Link href={{ pathname: "/contact", query: { service: slug } }} className="ui-button ui-button-signal mt-8">{t("cta")}<Arrow /></Link>
      </PageIntro>
      <Section>
        <Container className="ui-grid">
          {([["capabilities", capabilities], ["deliverables", deliverables]] as const).map(([name, items]) => (
            <div key={name} className={`col-span-4 ${name === "capabilities" ? "md:col-span-7" : "bg-sheet p-6 md:col-span-4 md:col-start-9 md:mt-20"}`}>
              <h2 className="ui-title">{t(name)}</h2>
              <ul className="mt-5 border-t-2 border-ink">
                {items.map((item) => <li key={item} className="border-b border-line py-5 text-lg font-semibold">{item}</li>)}
              </ul>
            </div>
          ))}
          <p className="ui-muted col-span-4 md:col-span-12">{t("scopeNote")}</p>
        </Container>
      </Section>
      <nav aria-label={t("others")} className="border-t border-line">
        <Container className="py-10">
          <h2 className="ui-heading">{t("others")}</h2>
          <ul className="mt-3 flex flex-wrap gap-x-8">
            {services.filter((s) => s !== service).map((s) => (
              <li key={s.slug}><Link href={`/services/${s.slug}`} className="ui-navlink ui-heading underline">{t(`${s.layer}.title`)}</Link></li>
            ))}
          </ul>
        </Container>
      </nav>
      <ContactCta />
    </>
  );
}
