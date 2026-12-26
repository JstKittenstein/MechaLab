import { Container, Section } from "@repo/ui";
import type { Metadata } from "next";
import { hasLocale, useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { use } from "react";
import { Arrow } from "@/components/brand";
import { ContactCta } from "@/components/contact-cta";
import { PageIntro } from "@/components/page-intro";
import { ProjectDrawing } from "@/components/project-preview";
import { ScreenshotGallery } from "@/components/screenshot-gallery";
import { checkProjects } from "@/content/check-projects";
import { projects } from "@/content/projects";
import { services } from "@/content/services";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";

export const generateStaticParams = () => {
  checkProjects();
  return projects.map(({ slug }) => ({ slug }));
};
// Only slugs listed in the data file exist.
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/[locale]/work/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();
  if (!hasLocale(routing.locales, locale)) notFound();
  const { title, summary } = project.text[locale];
  const meta = { title: `${title} | MechaLab`, description: summary };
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
  const lang = locale as "id" | "en";
  const text = project.text[lang];

  return (
    <>
      <PageIntro title={text.title} lead={text.summary}>
        {project.sample && <p className="mt-6 w-fit bg-signal px-4 py-2 font-bold text-ink">{t("work.sampleNote")}</p>}
        {project.mapUrl && (
          <a href={project.mapUrl} target="_blank" rel="noopener noreferrer" className="ui-button ui-button-signal mt-8">
            {t(project.category === "game" ? "work.play" : "work.visit")}<span className="sr-only">{t("work.newTab")}</span><Arrow />
          </a>
        )}
      </PageIntro>
      {project.gallery.length > 0 ? (
        <ScreenshotGallery title={t("work.gallery")} shots={project.gallery.map((g, n) => ({ src: g.src, alt: g.alt?.[lang] ?? t("work.shot", { title: text.title, number: n + 1 }) }))} />
      ) : (
        <figure className="ui-dark ui-blueprint">
          <div className="ui-container py-12">
            <ProjectDrawing project={project} className="h-80 w-full md:h-[36rem]" />
            <figcaption className="ui-muted text-center">{t("work.drawing")} {t("work.noShots")}</figcaption>
          </div>
        </figure>
      )}
      <Section>
        <Container className="ui-grid">
          <dl className="col-span-4 self-start border-t-4 border-cobalt bg-sheet p-6 md:col-span-4">
            <dt className="ui-muted">{t("work.type")}</dt>
            <dd className="font-semibold">{t(`work.category.${project.category}`)}</dd>
            <dt className="ui-muted mt-5">{t("work.status")}</dt>
            <dd className="font-semibold">{project.sample ? t("work.sample") : project.unfinished ? t("work.unfinished") : t("work.published")}</dd>
            <dt className="ui-muted mt-5">{t("work.scope")}</dt>
            {services.filter((s) => project.layers.includes(s.layer)).map((s) => (
              <dd key={s.slug}>
                <Link href={`/services/${s.slug}`} className="ui-navlink underline">{t(`services.${s.layer}.title`)}</Link>
              </dd>
            ))}
          </dl>
          <div className="col-span-4 md:col-span-7 md:col-start-6">
            <h2 className="ui-title">{t("work.about")}</h2>
            <p className="ui-lead mt-4 whitespace-pre-line">{text.body}</p>
            {text.features && text.features.length > 0 && (
              <>
                <h2 className="ui-heading mt-12">{t("work.features")}</h2>
                <ul className="mt-4 border-t-2 border-ink">
                  {text.features.map((f) => <li key={f} className="border-b border-line py-4 font-semibold">{f}</li>)}
                </ul>
              </>
            )}
          </div>
        </Container>
      </Section>
      {projects.length > 1 && (
        <nav aria-label={t("work.pager")} className="border-t border-line">
          <Container className="grid gap-6 py-10 sm:grid-cols-2">
            {([["previous", previous], ["next", next]] as const).map(([direction, p]) => (
              <Link key={direction} href={`/work/${p.slug}`} className={`group block border-2 border-ink p-6 hover:bg-ink hover:text-paper ${direction === "next" ? "sm:text-right" : ""}`}>
                <span className="block text-sm">{t(`work.${direction}`)}</span>
                <span className="ui-heading underline-offset-4 group-hover:underline">{p.text[lang].title}</span>
              </Link>
            ))}
          </Container>
        </nav>
      )}
      <ContactCta />
    </>
  );
}
