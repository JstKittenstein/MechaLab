"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type Shot = { src: string; alt: string };

/** Large mouse screens only; touch, small or short windows and reduced motion swipe natively. */
const pinQuery = "(min-width: 64rem) and (min-height: 40rem) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

export function ScreenshotGallery({ title, shots }: { title: string; shots: readonly Shot[] }) {
  const section = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const [distance, setDistance] = useState(0);

  useEffect(() => {
    const media = window.matchMedia(pinQuery);
    const measure = () => {
      const v = viewport.current, t = track.current;
      setDistance(media.matches && v && t ? Math.max(0, t.scrollWidth - v.clientWidth) : 0);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(viewport.current!);
    observer.observe(track.current!);
    media.addEventListener("change", measure);
    return () => { observer.disconnect(); media.removeEventListener("change", measure); };
  }, []);

  useEffect(() => {
    const t = track.current!;
    if (!distance) { t.style.transform = ""; return; }
    viewport.current!.scrollLeft = 0;
    let frame = 0;
    // Vertical scroll drives the track one pixel for one pixel; the page itself is never hijacked.
    const update = () => {
      frame = 0;
      const progress = Math.min(distance, Math.max(0, -section.current!.getBoundingClientRect().top));
      t.style.transform = `translate3d(${-progress}px,0,0)`;
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, [distance]);

  return (
    <section ref={section} aria-label={title} className="ui-dark" style={distance ? { height: `calc(100vh + ${distance}px)` } : undefined}>
      <div className={`flex flex-col justify-center gap-8 py-12 ${distance ? "sticky top-0 h-screen overflow-hidden pt-[var(--header)]" : ""}`}>
        <h2 className="ui-title ui-container">{title}</h2>
        <div
          ref={viewport}
          tabIndex={distance ? undefined : 0}
          role={distance ? undefined : "group"}
          aria-label={distance ? undefined : title}
          className={distance ? "overflow-hidden" : "snap-x snap-mandatory scroll-px-[var(--gutter)] overflow-x-auto overscroll-x-contain pb-4"}
        >
          {/* Fixed 16:9 frames: no pixel sizes to type; other shapes are letterboxed. */}
          <ul ref={track} className="flex w-max gap-5 px-[var(--gutter)]">
            {shots.map((shot) => (
              <li key={shot.src} className="relative aspect-video w-[85vw] shrink-0 snap-start border border-[var(--rule)] lg:h-[60vh] lg:w-auto">
                <Image src={shot.src} alt={shot.alt} fill sizes="(min-width: 64rem) 70vw, 85vw" className="object-contain" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
