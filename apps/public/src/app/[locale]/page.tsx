import { ButtonLink, Container, Section } from "@repo/ui";
import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { layers } from "@/components/hero/geometry";
import { HeroVisual } from "@/components/hero/hero-visual";
import { IsoAssembly } from "@/components/hero/iso";
import { SiteHeader } from "@/components/site-header";
import { contactHref, sectionIds } from "@/config/site";

const workSlots = [
  { key: "games", span: "md:col-span-7", height: "min-h-80" },
  { key: "worlds", span: "md:col-span-5 md:mt-24", height: "min-h-64" },
  { key: "systems", span: "md:col-span-8 md:col-start-3", height: "min-h-56" },
] as const;

export default function Page({ params }: PageProps<"/[locale]">) {
  const { locale } = use(params);
  setRequestLocale(locale as "id" | "en");
  const t = useTranslations();

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-sheet focus:p-3">
        {t("nav.skip")}
      </a>
      <SiteHeader />
      <main id="main">
        <div id="top" className="overflow-hidden">
          <Container className="ui-grid items-center py-10 lg:min-h-[calc(100svh-4rem)]">
            <div className="col-span-4 md:col-span-12 lg:col-span-7">
              <h1 className="ui-display">{t("hero.title")}</h1>
              <p className="ui-lead ui-muted mt-8">{t("hero.lead")}</p>
              <div className="mt-8 flex flex-wrap items-center gap-6">
                <ButtonLink href="#contact">{t("nav.cta")}</ButtonLink>
                <ButtonLink href="#services" variant="quiet">{t("hero.secondary")}</ButtonLink>
              </div>
            </div>
            <div className="col-span-4 md:col-span-8 md:col-start-3 lg:col-span-5 lg:col-start-8">
              <HeroVisual
                legend={t("hero.legend")}
                labels={{ world: t("layers.world"), systems: t("layers.systems"), interface: t("layers.interface") }}
              />
            </div>
          </Container>
        </div>

        <Section id="studio" aria-labelledby="studio-title" className="border-t border-line bg-sheet">
          <Container className="ui-grid">
            <h2 id="studio-title" className="ui-title col-span-4 md:col-span-6">{t("studio.title")}</h2>
            <div className="col-span-4 md:col-span-5 md:col-start-8">
              <p className="ui-lead">{t("studio.lead")}</p>
              <p className="ui-muted mt-5">{t("studio.body")}</p>
            </div>
          </Container>
        </Section>

        <Section id="services" aria-labelledby="services-title">
          <Container>
            <h2 id="services-title" className="ui-title max-w-[16ch]">{t("services.title")}</h2>
            <ul className="mt-14 border-t-2 border-ink">
              {layers.map((layer) => (
                <li key={layer} className="ui-grid items-center border-b border-line py-8">
                  <IsoAssembly focus={layer} spread={0.7} className="col-span-1 h-28 w-full md:col-span-2 md:h-40" />
                  <h3 className="ui-heading col-span-3 md:col-span-4">{t(`services.${layer}.title`)}</h3>
                  <p className="ui-muted col-span-4 md:col-span-5 md:col-start-8">{t(`services.${layer}.body`)}</p>
                </li>
              ))}
            </ul>
          </Container>
        </Section>

        <Section id="work" aria-labelledby="work-title" className="bg-ink text-paper">
          <Container>
            <h2 id="work-title" className="ui-title">{t("work.title")}</h2>
            <p className="ui-lead mt-5 text-line">{t("work.lead")}</p>
            <ul className="ui-grid mt-14">
              {workSlots.map(({ key, span, height }) => (
                <li key={key} className={`col-span-4 flex flex-col justify-end border border-dashed border-slate p-6 ${span} ${height}`}>
                  <h3 className="ui-heading">{t(`work.${key}`)}</h3>
                  <p className="mt-2 text-line">{t("work.empty")}</p>
                </li>
              ))}
            </ul>
          </Container>
        </Section>

        <Section id="contact" aria-labelledby="contact-title" className="bg-cobalt text-white">
          <Container>
            <h2 id="contact-title" className="ui-display max-w-[14ch]">{t("contact.title")}</h2>
            <p className="ui-lead mt-8">{t("contact.lead")}</p>
            {contactHref ? (
              <ButtonLink href={contactHref} variant="secondary" className="mt-8">{t("contact.action")}</ButtonLink>
            ) : (
              <p className="mt-8 inline-block border-l-4 border-signal pl-4 font-semibold">{t("contact.pending")}</p>
            )}
          </Container>
        </Section>
      </main>

      <footer className="ui-footer">
        <Container className="flex flex-col gap-8 py-12 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="ui-title">MechaLab</p>
            <p className="mt-3 text-line">{t("footer.line")}</p>
          </div>
          <nav aria-label={t("footer.label")}>
            <ul className="flex flex-wrap gap-x-7">
              {sectionIds.map((id) => (
                <li key={id}><a href={`#${id}`} className="ui-navlink">{t(`nav.${id}`)}</a></li>
              ))}
              <li><a href="#top" className="ui-navlink">{t("footer.top")}</a></li>
            </ul>
          </nav>
        </Container>
        <Container className="pb-8 text-sm text-line">
          <p>{t("footer.trademark")}</p>
        </Container>
      </footer>
    </>
  );
}
