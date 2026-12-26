import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Arrow } from "@/components/brand";
import { ProjectDrawing } from "@/components/project-preview";
import type { Project } from "@/content/projects";

/** One card for every map: all their screenshots, mixed together. */
export function MapCollage({ maps }: { maps: readonly Project[] }) {
  const t = useTranslations("work");
  const locale = useLocale() as "id" | "en";
  const perMap = maps.map((map) => {
    const images = map.gallery.length ? map.gallery : map.thumbnail ? [{ src: map.thumbnail, alt: undefined }] : [];
    return images.map((shot, n) => ({
      src: shot.src,
      alt: shot.alt?.[locale] ?? t("shot", { title: map.text[locale].title, number: n + 1 }),
    }));
  });
  // Take one from each map in turn, so different maps sit next to each other.
  const longest = Math.max(0, ...perMap.map((list) => list.length));
  const shots = Array.from({ length: longest }, (_, i) => perMap.flatMap((list) => list[i] ?? [])).flat();
  const sample = maps.every((map) => map.sample);

  return (
    <div className="ui-reveal ui-frame ui-dark mt-10">
      {shots.length ? (
        <ul className="grid grid-cols-2 gap-2 p-2 md:grid-cols-3">
          {shots.map((shot) => (
            <li key={shot.src}>
              <a href={shot.src} target="_blank" rel="noopener noreferrer" className="relative block aspect-video">
                <Image src={shot.src} alt={shot.alt} fill sizes="(min-width: 48rem) 33vw, 50vw" className="object-cover" />
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <div className="ui-blueprint p-6">
          <ProjectDrawing project={maps[0]!} className="ui-art h-56 w-full md:h-80" />
        </div>
      )}
      {maps.map((map) => map.mapUrl && (
        <a key={map.slug} href={map.mapUrl} target="_blank" rel="noopener noreferrer" className="ui-button ui-button-signal m-4">
          {t("visit")}: {map.text[locale].title}<span className="sr-only">{t("newTab")}</span><Arrow />
        </a>
      ))}
      {sample && <p className="m-6 w-fit bg-signal px-2 py-1 text-sm font-bold text-ink">{t("sample")}</p>}
    </div>
  );
}
