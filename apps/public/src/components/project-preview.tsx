import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Arrow } from "@/components/brand";
import { IsoAssembly } from "@/components/hero/iso";
import { GameActions } from "@/components/game-actions";
import type { Project } from "@/content/projects";
import { Link } from "@/i18n/navigation";

export function ProjectPreview({ project, className = "", heading: Heading = "h3", wide = false }:
  { project: Project; className?: string; heading?: "h2" | "h3"; wide?: boolean }) {
  const t = useTranslations("work");
  const locale = useLocale() as "id" | "en";
  const text = project.text[locale];
  const height = wide ? "h-64 md:h-[32rem]" : "h-56 md:h-80";

  const card = (
    <>
      <div className={project.thumbnail ? "overflow-hidden border-b border-[var(--rule)]" : "ui-blueprint border-b border-[var(--rule)] p-6"}>
        {project.thumbnail ? (
          <div className={`relative ${height}`}>
            <Image src={project.thumbnail} alt="" fill sizes="(min-width: 48rem) 60vw, 100vw" className="ui-art object-cover" />
          </div>
        ) : (
          <ProjectDrawing project={project} className={`ui-art w-full ${height}`} />
        )}
      </div>
      <div className="flex flex-1 items-end justify-between gap-4 p-6">
        <div>
          <p className="ui-muted text-sm font-semibold">{t(`category.${project.category}`)}</p>
          <Heading className="ui-heading">{text.title}</Heading>
          <p className="ui-muted mt-2">{text.summary}</p>
          {project.unfinished && <p className="mt-3 w-fit bg-signal px-2 py-1 text-sm font-bold text-ink">{t("unfinished")}</p>}
          {project.sample && <p className="mt-3 w-fit bg-signal px-2 py-1 text-sm font-bold text-ink">{t("sample")}</p>}
        </div>
        <Arrow />
      </div>
    </>
  );

  return (
    <li className={`ui-reveal ${className}`}>
      {project.category === "game" ? (
        <div className="ui-frame ui-dark">
          {card}
          <GameActions slug={project.slug} title={text.title} mapUrl={project.mapUrl} />
        </div>
      ) : (
        <Link href={`/work/${project.slug}`} className="ui-frame ui-dark">{card}</Link>
      )}
    </li>
  );
}

export function ProjectDrawing({ project, className }: { project: Project; className?: string }) {
  return (
    <IsoAssembly
      className={className}
      spread={0.7}
      focus={project.layers.length === 1 ? project.layers[0] : undefined}
    />
  );
}
