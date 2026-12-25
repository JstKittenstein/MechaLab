import { Container, Section } from "@repo/ui";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { use } from "react";
import { ContactCta } from "@/components/contact-cta";
import { PageIntro } from "@/components/page-intro";
import { ProjectDrawing } from "@/components/project-preview";
import { projects } from "@/content/projects";
import { services } from "@/content/services";
import { pageMetadata } from "@/i18n/metadata";
import { Link } from "@/i18n/navigation";

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/[locale]/work/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();
  const meta = await pageMetadata(locale, `work.items.${project.key}.title`, `work.items.${project.key}.summary`);
  return project.sample ? { ...meta, robots: { index: false } } : meta;
}

export default function Page({ params }: PageProps<"/[locale]/work/[slug]">) {
  const { locale, slug } = use(params);
  setRequestLocale(locale as "id" | "en");
  const t = useTranslations();
  const index = projects.findIndex((p) => p.slug === slug);
  const project = projects[index];
  if (!project) notFound();
  const previous = projects[(index - 1 + projects.length) % projects.length]!;
  const next = projects[(index + 1) % projects.length]!;

  return (
    <>
      <PageIntro title={t(`work.items.${project.key}.title`)} lead={t(`work.items.${project.key}.summary`)}>
        {project.sample && <p className="mt-6 border-l-4 border-signal pl-4 font-semibold">{t("work.sampleNote")}</p>}
      </PageIntro>
      <div className="border-y border-line bg-sheet">
        <figure className="ui-container py-10">
          <ProjectDrawing project={project} className="h-80 w-full md:h-[30rem]" />
          <figcaption className="ui-muted text-center">{t("work.drawing")}</figcaption>
        </figure>
      </div>
      <Section>
        <Container className="ui-grid">
          <dl className="col-span-4 md:col-span-4">
            <dt className="ui-muted">{t("work.status")}</dt>
            <dd className="font-semibold">{project.sample ? t("work.sample") : t("work.published")}</dd>
            <dt className="ui-muted mt-5">{t("work.scope")}</dt>
            {services.filter((s) => project.layers.includes(s.layer)).map((s) => (
              <dd key={s.slug}>
                <Link href={`/services/${s.slug}`} className="ui-navlink underline">{t(`services.${s.layer}.title`)}</Link>
              </dd>
            ))}
          </dl>
          <div className="col-span-4 md:col-span-7 md:col-start-6">
            <h2 className="ui-heading">{t("work.about")}</h2>
            <p className="ui-lead mt-4">{t(`work.items.${project.key}.body`)}</p>
          </div>
        </Container>
      </Section>
      <nav aria-label={t("work.pager")} className="border-t border-line">
        <Container className="grid gap-6 py-10 sm:grid-cols-2">
          {([["previous", previous], ["next", next]] as const).map(([direction, p]) => (
            <Link key={direction} href={`/work/${p.slug}`} className={`group block ${direction === "next" ? "sm:text-right" : ""}`}>
              <span className="ui-muted block">{t(`work.${direction}`)}</span>
              <span className="ui-heading underline-offset-4 group-hover:underline">{t(`work.items.${p.key}.title`)}</span>
            </Link>
          ))}
        </Container>
      </nav>
      <ContactCta />
    </>
  );
}
