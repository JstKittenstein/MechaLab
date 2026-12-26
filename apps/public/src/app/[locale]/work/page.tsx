import { Container } from "@repo/ui";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { ContactCta } from "@/components/contact-cta";
import { PageIntro } from "@/components/page-intro";
import { ProjectPreview } from "@/components/project-preview";
import { hasRealProjects, projects } from "@/content/projects";
import { pageMetadata } from "@/i18n/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/work">): Promise<Metadata> {
  return pageMetadata((await params).locale, "work.title", hasRealProjects ? "work.leadReal" : "work.lead");
}

export default function Page({ params }: PageProps<"/[locale]/work">) {
  setRequestLocale(use(params).locale as "id" | "en");
  const t = useTranslations("work");
  return (
    <>
      <PageIntro title={t("title")} lead={t(hasRealProjects ? "leadReal" : "lead")} />
      <div className="ui-dark">
      <Container className="ui-section">
        {projects.length === 0 ? (
          <p className="ui-lead">{t("none")}</p>
        ) : (
          <ul className="ui-grid">
            {projects.map((p, i) => (
              <ProjectPreview key={p.slug} project={p} heading="h2" wide={i === 0} className={`col-span-4 ${["md:col-span-12", "md:col-span-7", "md:col-span-5 md:mt-24"][i % 3]}`} />
            ))}
          </ul>
        )}
      </Container>
      </div>
      <ContactCta />
    </>
  );
}
