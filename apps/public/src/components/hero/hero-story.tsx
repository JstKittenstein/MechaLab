"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { layers, type Layer } from "./geometry";
import { MachineFallback } from "./machine-fallback";
import type { AssemblyScene } from "./scene";

type Copy = { title: string; body: string };
type Props = {
  intro: ReactNode; stages: Record<Layer, Copy>; final: Copy;
  labels: Record<Layer, string>; nav: string; pause: string; play: string;
};

/** Progress at which each stage is centred; scene.ts uses the same stops. */
const STOPS = [0, 0.25, 0.5, 0.75, 0.95];

export function HeroStory({ intro, stages, final, labels, nav, pause, play }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const scene = useRef<AssemblyScene | null>(null);
  const [live, setLive] = useState(false);
  const [playing, setPlaying] = useState(true);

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
  }, [live]);

  useEffect(() => { scene.current?.setPlaying(playing); }, [playing]);

  const jump = (stage: number) => {
    const el = track.current, view = el?.firstElementChild as HTMLElement | null;
    if (!el || !view) return;
    const start = el.getBoundingClientRect().top + window.scrollY - parseFloat(getComputedStyle(view).top);
    window.scrollTo({ top: start + STOPS[stage]! * (el.offsetHeight - view.offsetHeight) });
  };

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
            <div ref={host} className="absolute inset-0" />
            <div role="group" aria-label={nav} className="absolute inset-x-2 bottom-2 flex flex-wrap justify-end gap-px">
              {layers.map((l, i) => (
                <button key={l} type="button" onClick={() => jump(i + 1)} className="min-h-11 bg-coal px-3 text-sm font-semibold">{labels[l]}</button>
              ))}
              <button type="button" onClick={() => setPlaying(!playing)} className="min-h-11 bg-coal px-3 text-sm font-semibold">{playing ? pause : play}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
