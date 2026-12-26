"use client";

import Image from "next/image";
import { useLocale } from "next-intl";
import { useEffect, useState } from "react";
import { ProjectDrawing } from "@/components/project-preview";
import type { Project } from "@/content/projects";
import { Link } from "@/i18n/navigation";

/** One card for every map: one full cover at a time, changing by itself. */
export function MapCollage({ maps }: { maps: readonly Project[] }) {
  const locale = useLocale() as "id" | "en";
  const covers = maps.filter((map) => map.thumbnail);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    // Holds still while pointed at or focused, and for people who turned motion off.
    if (paused || covers.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % covers.length), 2500);
    return () => clearInterval(timer);
  }, [paused, covers.length]);

  const current = covers[index % Math.max(1, covers.length)];

  return (
    <div
      className="ui-reveal ui-frame ui-dark mt-10"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {current ? (
        <Link href={`/work/${current.slug}`} className="block">
          <span className="relative block aspect-video overflow-hidden">
            {covers.map((map) => (
              <Image
                key={map.slug}
                src={map.thumbnail!}
                alt=""
                fill
                sizes="(min-width: 80rem) 80rem, 100vw"
                className={`object-cover transition-opacity duration-500 ${map === current ? "opacity-100" : "opacity-0"}`}
              />
            ))}
          </span>
          <span className="ui-heading block p-6">{current.text[locale].title}</span>
        </Link>
      ) : (
        <div className="ui-blueprint p-6">
          <ProjectDrawing project={maps[0]!} className="ui-art h-56 w-full md:h-80" />
        </div>
      )}
    </div>
  );
}
