"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Filing-drawer stack: each new card slides over, the ones behind shrink, recede and darken. */
export function ArchiveStack({ children }: { children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = list.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = [...el.children] as HTMLElement[];
    let frame = 0;
    const update = () => {
      frame = 0;
      const header = parseFloat(getComputedStyle(el).getPropertyValue("--header")) * 16 || 64;
      cards.forEach((card, i) => {
        card.style.position = "sticky";
        // Cards taller than the screen scroll until their bottom shows, then stick.
        card.style.top = `${Math.min(header + 12 + i * 28, window.innerHeight - card.offsetHeight)}px`;
      });
      const rects = cards.map((card) => card.getBoundingClientRect());
      cards.forEach((card, i) => {
        const own = rects[i]!;
        // 1 per later card that has fully slid over this one.
        const depth = rects.slice(i + 1).reduce((sum, r) => sum + Math.min(1, Math.max(0, (own.bottom - r.top) / (own.height - 28))), 0);
        const inner = card.firstElementChild as HTMLElement;
        inner.style.transformOrigin = "50% 0";
        inner.style.transform = `scale(${1 - depth * 0.08})`;
        inner.style.filter = depth > 0.01 ? `brightness(${1 - depth * 0.25})` : "";
        inner.style.boxShadow = "0 -20px 45px rgb(0 0 0 / 0.35)";
      });
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, []);

  return <ul ref={list} className="grid gap-16">{children}</ul>;
}
