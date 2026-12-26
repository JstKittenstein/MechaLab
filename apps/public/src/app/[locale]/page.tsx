import { ButtonLink, Container, Section } from "@repo/ui";
import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { Arrow } from "@/components/brand";
import { ContactCta } from "@/components/contact-cta";
import { HeroStory } from "@/components/hero/hero-story";
import { Machine3D } from "@/components/hero/machine-3d";
import { ProjectPreview } from "@/components/project-preview";
import { ServiceList } from "@/components/service-list";
import { featuredProjects, hasRealProjects } from "@/content/projects";
import { Link } from "@/i18n/navigation";

const workSpans = ["md:col-span-12", "md:col-span-7", "md:col-span-5 md:mt-24"];

export default function Page({ params }: PageProps<"/[locale]">) {
  const { locale } = use(params);
  setRequestLocale(locale as "id" | "en");
  const t = useTranslations();

  return (
    <>
      <div className="ui-dark ui-blueprint">
        <HeroStory
          intro={
            <div>
              <h1 className="ui-mega !text-[clamp(2.25rem,5vw,5.25rem)]">{t("hero.title")}</h1>
              <p className="ui-lead ui-muted mt-5 border-l-4 border-signal pl-5 lg:max-w-[28em]">{t("hero.lead")}</p>
              <div className="mt-5 flex flex-wrap items-center gap-6">
                <Link href="/contact" className="ui-button ui-button-primary">{t("nav.cta")}<Arrow /></Link>
                <ButtonLink href="#services" variant="quiet">{t("hero.secondary")}</ButtonLink>
              </div>
            </div>
          }
          stages={{ world: { title: t("story.world.title"), body: t("story.world.body") }, systems: { title: t("story.systems.title"), body: t("story.systems.body") }, interface: { title: t("story.interface.title"), body: t("story.interface.body") } }}
          final={{ title: t("story.final.title"), body: t("story.final.body") }}
          labels={{ world: t("layers.world"), systems: t("layers.systems"), interface: t("layers.interface") }}
          nav={t("hero.legend")}
          pause={t("hero.pause")}
          play={t("hero.play")}
        />
      </div>

      <Section id="studio" aria-labelledby="studio-title" className="bg-sheet">
        <Container className="ui-grid">
          <h2 id="studio-title" className="ui-reveal ui-display col-span-4 md:col-span-10">{t("studio.title")}</h2>
          <Machine3D className="ui-reveal col-span-4 h-80 w-full md:col-span-5 md:h-[28rem]" />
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
            <p className="ui-lead ui-muted col-span-4 md:col-span-4">{t(hasRealProjects ? "work.leadReal" : "work.lead")}</p>
          </div>
          <ul className="ui-grid mt-14">
            {featuredProjects.map((project, i) => (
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
