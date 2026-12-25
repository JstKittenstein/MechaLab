import { useTranslations } from "next-intl";
import { IsoAssembly } from "@/components/hero/iso";
import type { Project } from "@/content/projects";
import { Link } from "@/i18n/navigation";

export function ProjectPreview({ project, className = "", heading: Heading = "h3" }:
  { project: Project; className?: string; heading?: "h2" | "h3" }) {
  const t = useTranslations("work");
  return (
    <li className={`ui-reveal ${className}`}>
      <Link href={`/work/${project.slug}`} className="group flex h-full flex-col ui-card border border-dashed border-slate p-6">
        <ProjectDrawing project={project} className="h-48 w-full md:h-64" />
        <Heading className="ui-heading mt-6 underline-offset-4 group-hover:underline">{t(`items.${project.key}.title`)}</Heading>
        {project.sample && <p className="mt-2 w-fit border-l-4 border-signal pl-3">{t("sample")}</p>}
      </Link>
    </li>
  );
}

export function ProjectDrawing({ project, className }: { project: Project; className?: string }) {
  return (
    <IsoAssembly
      className={className}
      spread={0.6}
      focus={project.layers.length === 1 ? project.layers[0] : undefined}
    />
  );
}
