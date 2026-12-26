"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useRef } from "react";

type Shot = { src: string; alt: string };

/** A plain sideways strip: swipe, trackpad or buttons. Page scrolling is left alone. */
export function ScreenshotGallery({ title, shots }: { title: string; shots: readonly Shot[] }) {
  const t = useTranslations("work");
  const track = useRef<HTMLUListElement>(null);
  const move = (direction: 1 | -1) => {
    const el = track.current!;
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <section aria-label={title} className="ui-dark">
      <div className="flex flex-col gap-8 py-12">
        <h2 className="ui-title ui-container">{title}</h2>
        {/* Fixed 16:9 frames: no pixel sizes to type; other shapes are letterboxed. */}
        <ul ref={track} tabIndex={0} aria-label={title} className="flex snap-x snap-mandatory scroll-px-[var(--gutter)] gap-5 overflow-x-auto overscroll-x-contain px-[var(--gutter)] pb-4">
          {shots.map((shot) => (
            <li key={shot.src} className="relative aspect-video w-[85vw] shrink-0 snap-start border border-[var(--rule)] lg:w-[60vw]">
              <Image src={shot.src} alt={shot.alt} fill sizes="(min-width: 64rem) 60vw, 85vw" className="object-contain" />
            </li>
          ))}
        </ul>
        <div className="ui-container flex gap-4">
          <button type="button" onClick={() => move(-1)} className="ui-button ui-button-secondary">← {t("previous")}</button>
          <button type="button" onClick={() => move(1)} className="ui-button ui-button-secondary">{t("next")} →</button>
        </div>
      </div>
    </section>
  );
}
