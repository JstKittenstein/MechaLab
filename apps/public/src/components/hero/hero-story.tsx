"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { layers, type Layer } from "./geometry";
import { MachineFallback } from "./machine-fallback";
import type { AssemblyScene } from "./scene";

type Copy = { title: string; body: string };
type Props = {
  intro: ReactNode; stages: Record<Layer, Copy>; final: Copy;
  labels: Record<Layer, string>; caption: string;
};

/** Progress at which each stage is centred; scene.ts uses the same stops. */
const STOPS = [0, 0.25, 0.5, 0.75, 0.95];

export function HeroStory({ intro, stages, final, labels, caption }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const scene = useRef<AssemblyScene | null>(null);
  const [live, setLive] = useState(false);
  const badge = useRef<HTMLParagraphElement>(null);

  // Static page stays for reduced motion, data saver, or missing WebGL.
  useEffect(() => {
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setLive(!saveData && !motion.matches && !!document.createElement("canvas").getContext("webgl2"));
    update();
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!live) return;
    let cancelled = false, frame = 0;
    const els = panels.current;
    const update = () => {
      frame = 0;
      const el = track.current, view = el?.firstElementChild as HTMLElement | null;
      if (!el || !view) return;
      const range = el.offsetHeight - view.offsetHeight;
      const top = parseFloat(getComputedStyle(view).top) || 0;
      const p = Math.min(1, Math.max(0, (top - el.getBoundingClientRect().top) / range));
      // Text is written straight to the DOM: no React render per scroll.
      els.forEach((panel, i) => {
        if (!panel) return;
        const offset = (p - STOPS[i]!) / 0.25;
        const o = i === 4 && offset > 0 ? 1 : Math.min(1, Math.max(0, (0.65 - Math.abs(offset)) / 0.3));
        panel.style.opacity = String(o);
        panel.style.transform = `translateY(${(-offset * 40).toFixed(1)}px)`;
        panel.style.pointerEvents = o > 0.5 ? "auto" : "none";
        panel.inert = o === 0;
      });
      // The layer whose stage is nearest; none on the opening and closing stages.
      const layer = layers[STOPS.findIndex((stop) => Math.abs(p - stop) <= 0.125) - 1];
      if (badge.current) {
        const next = layer ? `${caption}: ${labels[layer]}` : "";
        if (badge.current.textContent !== next) badge.current.textContent = next;
        badge.current.style.visibility = next ? "visible" : "hidden";
      }
      // On the opening stage the fade ends above the headline, then drops as the text makes room.
      host.current?.style.setProperty("--lift", `${(7 * Math.max(0, 1 - p / 0.2)).toFixed(2)}rem`);
      scene.current?.setProgress(p);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    import("./scene")
      .then(({ createScene }) => {
        if (cancelled || !host.current) return;
        scene.current = createScene(host.current, () => setLive(false));
        update();
      })
      .catch(() => setLive(false));
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      scene.current?.dispose();
      scene.current = null;
      els.forEach((panel) => { if (panel) { panel.removeAttribute("style"); panel.inert = false; } });
    };
  }, [live, caption, labels]);

  const text = [
    intro,
    ...[...layers.map((l) => stages[l]), final].map((c) => (
      <div key={c.title}>
        <h2 className="ui-title max-w-[14ch]">{c.title}</h2>
        <p className="ui-lead ui-muted mt-5 max-w-[30em]">{c.body}</p>
      </div>
    )),
  ];

  return (
    <div ref={track} className={live ? "relative h-[500svh]" : "relative"}>
      <div className={live ? "sticky top-[var(--header)] flex h-[calc(100svh-var(--header))] flex-col-reverse overflow-hidden lg:flex-row" : ""}>
        <div className={live ? "relative z-10 grid shrink-0 content-center px-5 pb-4 lg:w-1/2 lg:pl-12" : "px-5 py-10 lg:px-12"}>
          {text.map((node, i) => (
            <div key={i} ref={(el) => { panels.current[i] = el; }}
              className={live ? `self-center [grid-area:1/1] ${i ? "opacity-0" : ""}` : "mb-16"}>
              {node}
              {!live && <MachineFallback focus={i > 0 && i < 4 ? layers[i - 1] : undefined} className="mt-6 h-96 w-full" />}
            </div>
          ))}
        </div>
        {live && (
          <div className="relative min-h-0 flex-1">
            {/* Phones: the canvas runs on behind the top of the text and fades out, so the model never ends in a hard edge. */}
            <div ref={host} className="absolute inset-0 max-lg:-bottom-28 max-lg:[mask-image:linear-gradient(to_bottom,transparent,black_2.5rem,black_calc(100%_-_6rem_-_var(--lift,7rem)),transparent_calc(100%_-_var(--lift,7rem)))]" />
            {/* Says which layer is on screen; filled while scrolling, hidden on the opening and closing stages. */}
            <p ref={badge} aria-live="polite" className="absolute right-2 top-2 bg-coal lg:bottom-2 lg:top-auto px-3 py-2 text-sm font-semibold" style={{ visibility: "hidden" }} />
          </div>
        )}
      </div>
    </div>
  );
}
