"use client";

import type { PointerEvent, ReactNode } from "react";

/** Leans its content toward the mouse. Touch and reduced motion stay flat. */
export function Tilt({ children }: { children: ReactNode }) {
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    e.currentTarget.style.transform = `perspective(1200px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg)`;
  };
  return (
    <div onPointerMove={move} onPointerLeave={(e) => { e.currentTarget.style.transform = ""; }} className="transition-transform duration-200 ease-out">
      {children}
    </div>
  );
}
