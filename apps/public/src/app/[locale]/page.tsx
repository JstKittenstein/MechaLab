import { ButtonLink, Container, Section } from "@repo/ui";
import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { ContactCta } from "@/components/contact-cta";
import { HeroVisual } from "@/components/hero/hero-visual";
import { ProjectPreview } from "@/components/project-preview";
import { ServiceList } from "@/components/service-list";
import { projects } from "@/content/projects";
import { Link } from "@/i18n/navigation";

const workSpans = ["md:col-span-7", "md:col-span-5 md:mt-24", "md:col-span-8 md:col-start-3"];

export default function Page({ params }: PageProps<"/[locale]">) {
  const { locale } = use(params);
  setRequestLocale(locale as "id" | "en");
  const t = useTranslations();

  return (
    <>
        <div className="overflow-hidden">
          <Container className="ui-grid items-center py-10 lg:min-h-[calc(100svh-4rem)]">
            <div className="col-span-4 md:col-span-12 lg:col-span-7">
              <h1 className="ui-display">{t("hero.title")}</h1>
              <p className="ui-lead ui-muted mt-8">{t("hero.lead")}</p>
              <div className="mt-8 flex flex-wrap items-center gap-6">
                <Link href="/contact" className="ui-button ui-button-primary">{t("nav.cta")}</Link>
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
            <h2 id="studio-title" className="ui-reveal ui-title col-span-4 md:col-span-6">{t("studio.title")}</h2>
            <div className="col-span-4 md:col-span-5 md:col-start-8">
              <p className="ui-lead">{t("studio.lead")}</p>
              <p className="ui-muted mt-5">{t("studio.body")}</p>
              <Link href="/about" className="ui-button ui-button-quiet mt-5">{t("studio.more")}</Link>
            </div>
          </Container>
        </Section>

        <Section id="services" aria-labelledby="services-title">
          <Container>
            <h2 id="services-title" className="ui-reveal ui-title max-w-[16ch]">{t("services.title")}</h2>
            <div className="mt-14"><ServiceList /></div>
          </Container>
        </Section>

        <Section id="work" aria-labelledby="work-title" className="bg-ink text-paper">
          <Container>
            <h2 id="work-title" className="ui-reveal ui-title">{t("work.title")}</h2>
            <p className="ui-lead mt-5 text-line">{t("work.lead")}</p>
            <ul className="ui-grid mt-14">
              {projects.map((project, i) => (
                <ProjectPreview key={project.slug} project={project} className={`col-span-4 ${workSpans[i % workSpans.length]}`} />
              ))}
            </ul>
            <Link href="/work" className="ui-button ui-button-secondary mt-10">{t("work.all")}</Link>
          </Container>
        </Section>

        <ContactCta />
    </>
  );
}
