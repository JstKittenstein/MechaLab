import { ButtonLink, Container, Section } from "@repo/ui";
import { useMessages, useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { Arrow } from "@/components/brand";
import { ContactCta } from "@/components/contact-cta";
import { HeroVisual } from "@/components/hero/hero-visual";
import { IsoAssembly } from "@/components/hero/iso";
import { ProjectPreview } from "@/components/project-preview";
import { ServiceList } from "@/components/service-list";
import { projects } from "@/content/projects";
import { services } from "@/content/services";
import { Link } from "@/i18n/navigation";

const workSpans = ["md:col-span-12", "md:col-span-7", "md:col-span-5 md:mt-24"];

export default function Page({ params }: PageProps<"/[locale]">) {
  const { locale } = use(params);
  setRequestLocale(locale as "id" | "en");
  const t = useTranslations();

  const messages = useMessages() as unknown as typeof import("@repo/i18n").messages.en;
  const capabilities = services.flatMap(({ layer }) => messages.services[layer].capabilities.map((c) => ({ c, layer })));

  return (
    <>
      <div className="ui-dark ui-blueprint overflow-hidden">
        <Container className="ui-grid items-center pt-10 pb-8 lg:min-h-[calc(100svh-var(--header))] lg:py-8">
          {/* Type on the left, the machine on the right, reaching under the headline's ragged edge. */}
          <div className="relative z-10 col-span-4 md:col-span-12 lg:col-span-7">
            <h1 className="ui-mega lg:text-[clamp(3rem,5.3vw,5.75rem)]">{t("hero.title")}</h1>
            <p className="ui-lead ui-muted mt-8 border-l-4 border-signal pl-5 lg:max-w-[28em]">{t("hero.lead")}</p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Link href="/contact" className="ui-button ui-button-primary">{t("nav.cta")}<Arrow /></Link>
              <ButtonLink href="#services" variant="quiet">{t("hero.secondary")}</ButtonLink>
            </div>
          </div>
          <div className="col-span-4 self-stretch md:col-span-12 lg:col-span-5">
            <HeroVisual
              legend={t("hero.legend")}
              pause={t("hero.pause")}
              play={t("hero.play")}
              labels={{ world: t("layers.world"), systems: t("layers.systems"), interface: t("layers.interface") }}
            />
          </div>
        </Container>
      </div>

      {/* Capability band: slides with the scroll, and is repeated on the service pages for reading. */}
      <div aria-hidden="true" className="overflow-hidden border-y-2 border-ink bg-signal py-4 text-ink">
        <div className="ui-band">
          {capabilities.map(({ c }) => <span key={c} className="text-2xl font-extrabold uppercase [font-stretch:118%]">{c} /</span>)}
        </div>
      </div>

      <Section id="studio" aria-labelledby="studio-title" className="bg-sheet">
        <Container className="ui-grid">
          <h2 id="studio-title" className="ui-reveal ui-display col-span-4 md:col-span-10">{t("studio.title")}</h2>
          <IsoAssembly spread={1.2} className="ui-reveal col-span-4 h-80 w-full md:col-span-5 md:h-[28rem]" />
          <div className="col-span-4 self-end md:col-span-5 md:col-start-8">
            <p className="ui-heading">{t("studio.lead")}</p>
            <p className="ui-muted mt-5">{t("studio.body")}</p>
            <Link href="/about" className="ui-button ui-button-quiet mt-5">{t("studio.more")}<Arrow /></Link>
          </div>
        </Container>
      </Section>

      <Section id="services" aria-labelledby="services-title">
        <Container>
          <h2 id="services-title" className="ui-reveal ui-title mb-14 max-w-[16ch]">{t("services.title")}</h2>
          <ServiceList />
        </Container>
      </Section>

      <Section id="work" aria-labelledby="work-title" className="ui-dark">
        <Container>
          <div className="ui-grid items-end">
            <h2 id="work-title" className="ui-reveal ui-display col-span-4 uppercase md:col-span-8">{t("work.title")}</h2>
            <p className="ui-lead ui-muted col-span-4 md:col-span-4">{t("work.lead")}</p>
          </div>
          <ul className="ui-grid mt-14">
            {projects.map((project, i) => (
              <ProjectPreview key={project.slug} project={project} wide={i === 0} className={`col-span-4 ${workSpans[i % workSpans.length]}`} />
            ))}
          </ul>
          <Link href="/work" className="ui-button ui-button-secondary mt-12">{t("work.all")}<Arrow /></Link>
        </Container>
      </Section>

      <ContactCta />
    </>
  );
}
