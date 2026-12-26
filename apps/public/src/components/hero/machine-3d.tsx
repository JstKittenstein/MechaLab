"use client";

import { useEffect, useRef, useState } from "react";
import type { Layer } from "./geometry";
import { MachineFallback } from "./machine-fallback";
import type { AssemblyScene } from "./scene";

/** Exploded 3D model for content sections. Holds a WebGL context only while near the screen. */
export function Machine3D({ focus, solo = false, scrub, className = "" }: { focus?: Layer; solo?: boolean; scrub?: () => number; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    let scene: AssemblyScene | null = null;
    let near = false, gone = false;
    const stop = () => {
      scene?.dispose();
      scene = null;
      setLive(false);
    };
    const io = new IntersectionObserver(([entry]) => {
      near = !!entry?.isIntersecting;
      if (!near) return stop();
      import("./scene")
        .then(({ createScene }) => {
          if (gone || !near || scene) return;
          scene = createScene(el, stop, { focus, solo, scrub });
          scene.setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
          setLive(true);
        })
        .catch(stop); // No WebGL: the drawing stays.
    }, { rootMargin: "100px" });
    io.observe(el);
    return () => {
      gone = true;
      io.disconnect();
      scene?.dispose();
    };
  }, [focus, solo, scrub]);

  return (
    <div ref={host} aria-hidden="true" className={`relative ${className}`}>
      {!live && <MachineFallback focus={focus} className="absolute inset-0 h-full w-full" />}
    </div>
  );
}
