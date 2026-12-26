import { Container } from "@repo/ui";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { ContactCta } from "@/components/contact-cta";
import { MapCollage } from "@/components/map-collage";
import { PageIntro } from "@/components/page-intro";
import { ProjectPreview } from "@/components/project-preview";
import { hasRealProjects, projects } from "@/content/projects";
import { pageMetadata } from "@/i18n/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/work">): Promise<Metadata> {
  return pageMetadata((await params).locale, "work.title", hasRealProjects ? "work.leadReal" : "work.lead");
}

/** Section order on the page. Projects are placed by their `category`. */
const sections = ["map", "system", "game"] as const;

export default function Page({ params }: PageProps<"/[locale]/work">) {
  setRequestLocale(use(params).locale as "id" | "en");
  const t = useTranslations("work");
  return (
    <>
      <PageIntro title={t("title")} lead={t(hasRealProjects ? "leadReal" : "lead")} />
      <div className="ui-dark">
        {sections.map((category) => {
          // The map card shows the cover of every map and game.
          const list = projects.filter((p) => p.category === category || (category === "map" && p.category === "game"));
          return (
            <section key={category} id={category} aria-labelledby={`${category}-title`} className="border-t-2 border-[var(--rule)]">
              <Container className="ui-section">
                <h2 id={`${category}-title`} className="ui-title">{t(`sections.${category}.title`)}</h2>
                <p className="ui-lead ui-muted mt-4">{t(`sections.${category}.lead`)}</p>
                {list.length === 0 ? (
                  <p className="ui-muted mt-10 border border-[var(--rule)] p-6">{t("none")}</p>
                ) : category === "map" ? (
                  <MapCollage maps={list} />
                ) : (
                  <ul className="ui-grid mt-10">
                    {list.map((p) => <ProjectPreview key={p.slug} project={p} className="col-span-4 md:col-span-6" />)}
                  </ul>
                )}
              </Container>
            </section>
          );
        })}
      </div>
      <ContactCta />
    </>
  );
}
