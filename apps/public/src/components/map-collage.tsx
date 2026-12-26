import Image from "next/image";
import { useLocale } from "next-intl";
import { ProjectDrawing } from "@/components/project-preview";
import type { Project } from "@/content/projects";
import { Link } from "@/i18n/navigation";

/** One card for every map, made of each project's cover photo. */
export function MapCollage({ maps }: { maps: readonly Project[] }) {
  const locale = useLocale() as "id" | "en";
  const covers = maps.filter((map) => map.thumbnail);

  return (
    <div className="ui-reveal ui-frame ui-dark mt-10">
      {covers.length ? (
        <ul className="grid grid-cols-2 gap-2 p-2 md:grid-cols-3">
          {covers.map((map) => (
            <li key={map.slug}>
              <Link href={`/work/${map.slug}`} className="block">
                <span className="relative block aspect-video">
                  <Image src={map.thumbnail!} alt="" fill sizes="(min-width: 48rem) 33vw, 50vw" className="object-cover" />
                </span>
                <span className="block px-1 py-2 font-semibold">{map.text[locale].title}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="ui-blueprint p-6">
          <ProjectDrawing project={maps[0]!} className="ui-art h-56 w-full md:h-80" />
        </div>
      )}
    </div>
  );
}
