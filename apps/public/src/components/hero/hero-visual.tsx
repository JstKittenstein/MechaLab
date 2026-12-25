"use client";

import { useEffect, useRef, useState } from "react";
import { layerColor, layers, type Layer } from "./geometry";
import { IsoAssembly } from "./iso";
import type { AssemblyScene } from "./scene";

type Props = { legend: string; labels: Record<Layer, string> };

export function HeroVisual({ legend, labels }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<AssemblyScene | null>(null);
  const [live, setLive] = useState(false);
  const [pinned, setPinned] = useState<Layer | null>(null);
  const [hovered, setHovered] = useState<Layer | null>(null);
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

  return (
    <div className="flex flex-col gap-3">
      <div ref={host} className="relative h-[20rem] sm:h-[28rem] lg:h-[36rem]">
        {!live && <IsoAssembly focus={focus ?? undefined} className="absolute inset-0 h-full w-full" />}
      </div>
      <div role="group" aria-label={legend} className="flex flex-wrap gap-x-5">
        {layers.map((layer) => (
          <button
            key={layer}
            type="button"
            aria-pressed={pinned === layer}
            onClick={() => setPinned(pinned === layer ? null : layer)}
            onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(layer)}
            onPointerLeave={() => setHovered(null)}
            className="ui-navlink gap-2 aria-pressed:underline"
          >
            <span className="ui-swatch size-3.5 border border-ink" style={{ background: layerColor[layer] }} />
            {labels[layer]}
          </button>
        ))}
      </div>
    </div>
  );
}
