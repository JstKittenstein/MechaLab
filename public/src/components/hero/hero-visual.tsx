"use client";

import { useEffect, useRef, useState } from "react";
import { layerColor, layers, type Layer } from "./geometry";
import { MachineFallback } from "./machine-fallback";
import type { AssemblyScene } from "./scene";

type Props = { legend: string; pause: string; play: string; labels: Record<Layer, string> };

export function HeroVisual({ legend, pause, play, labels }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<AssemblyScene | null>(null);
  const [live, setLive] = useState(false);
  const [pinned, setPinned] = useState<Layer | null>(null);
  const [hovered, setHovered] = useState<Layer | null>(null);
  const [playing, setPlaying] = useState(true);
  const focus = hovered ?? pinned;

  useEffect(() => {
    // Static drawing stays for reduced motion, data saver, or missing WebGL.
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    const fallBack = () => {
      scene.current?.dispose();
      scene.current = null;
      setLive(false);
    };
    // Load three.js after the text and buttons are on screen.
    const timer = window.setTimeout(() => {
      import("./scene")
        .then(({ createScene }) => {
          if (cancelled || !host.current) return;
          scene.current = createScene(host.current, fallBack);
          setLive(true);
        })
        .catch(() => setLive(false));
    }, 200);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => { scene.current?.setFocus(focus); }, [focus, live]);
  useEffect(() => { scene.current?.setPlaying(playing); }, [playing, live]);

  return (
    <div className="relative flex h-full flex-col">
      {/* Flat accent behind the model */}
      <div aria-hidden="true" className="absolute inset-x-[12%] top-[14%] aspect-square rounded-full border-[clamp(1.5rem,4vw,3.5rem)] border-cobalt/35" />
      <div ref={host} className="relative h-[22rem] sm:h-[32rem] lg:h-auto lg:min-h-[34rem] lg:flex-1">
        {!live && <MachineFallback focus={focus ?? undefined} className="absolute inset-0 h-full w-full" />}
      </div>
      <div className="relative flex flex-wrap items-stretch gap-px">
        <div role="group" aria-label={legend} className="flex flex-1 flex-wrap gap-px">
          {layers.map((layer) => (
            <button
              key={layer}
              type="button"
              aria-pressed={pinned === layer}
              onClick={() => setPinned(pinned === layer ? null : layer)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(layer)}
              onPointerLeave={() => setHovered(null)}
              className="flex min-h-12 flex-1 items-center gap-2 bg-coal px-3 text-sm font-semibold whitespace-nowrap aria-pressed:bg-paper aria-pressed:text-ink"
            >
              <span className="ui-swatch size-3 shrink-0" style={{ background: layerColor[layer] }} />
              {labels[layer]}
            </button>
          ))}
        </div>
        {live && (
          <button type="button" onClick={() => setPlaying(!playing)} className="min-h-12 bg-coal px-4 text-sm font-semibold">
            {playing ? pause : play}
          </button>
        )}
      </div>
    </div>
  );
}
