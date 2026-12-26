"use client";

import { useTranslations, useMessages } from "next-intl";
import { useCallback, useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { Arrow } from "@/components/brand";
import type { Layer } from "@/components/hero/geometry";
import { Machine3D } from "@/components/hero/machine-3d";
import { services } from "@/content/services";
import { Link } from "@/i18n/navigation";

/** Pinned scrolling needs a tall enough screen and motion allowed. Phones stack it top and bottom. */
const query = "(min-height: 32rem) and (prefers-reduced-motion: no-preference)";
const wide = "(min-width: 64rem)";
const subscribe = (change: () => void) => {
  const media = window.matchMedia(query);
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
};

const tone: Record<Layer, { card: string; accent: string }> = {
  world: { card: "bg-sheet text-ink", accent: "text-paper" },
  systems: { card: "bg-cobalt text-white", accent: "text-[#8d9bff]" },
  interface: { card: "bg-signal text-ink", accent: "text-signal" },
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => clamp(v) * clamp(v) * (3 - 2 * clamp(v));
/** In screen heights: a card sliding in from the right, then its story. Must match .ui-story. */
const ENTER = 0.7, STORY = 3.2;
/** Share of the story spent zooming in and out; the panels split what is left. */
const IN = 0.18, OUT = 0.15, PANELS = 3;

export function ServiceStory({ heading, fallback }: { heading: "h2" | "h3"; fallback: ReactNode }) {
  const live = useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
  if (!live) return fallback;
  return (
    <ul>
      {services.map(({ slug, layer }) => <Story key={slug} slug={slug} layer={layer} heading={heading} />)}
    </ul>
  );
}

function Story({ slug, layer, heading: Heading }: { slug: string; layer: Layer; heading: "h2" | "h3" }) {
  const t = useTranslations("services");
  const messages = useMessages() as unknown as typeof import("@repo/i18n").messages.en;
  const { capabilities, deliverables } = messages.services[layer];
  const track = useRef<HTMLLIElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const model = useRef<HTMLDivElement>(null);
  const overview = useRef<HTMLAnchorElement>(null);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const progress = useRef(0);
  const scrub = useCallback(() => progress.current, []);

  useEffect(() => {
    let frame = 0;
    const show = (el: HTMLElement, o: number) => {
      el.style.opacity = o.toFixed(3);
      el.style.pointerEvents = o > 0.5 ? "auto" : "none";
      el.inert = o === 0;
    };
    // Written straight to the DOM: no React render per scroll.
    const update = () => {
      frame = 0;
      const li = track.current!, pin = view.current!;
      const vh = pin.offsetHeight;
      const { top } = li.getBoundingClientRect();
      // The first card slides in while approaching; later ones slide over the pinned card before them.
      const enter = smooth(li.previousElementSibling ? -top / (ENTER * vh) : 1 - top / (0.8 * vh));
      const p = clamp((-top - ENTER * vh) / (STORY * vh));
      // How far the next card has slid over this one.
      const covered = li.nextElementSibling ? clamp((-top - (ENTER + STORY) * vh) / (ENTER * vh)) : 0;
      pin.style.translate = `${((1 - enter) * 100).toFixed(2)}% 0`;
      pin.style.visibility = enter > 0 ? "visible" : "hidden";
      pin.style.scale = String(1 - covered * 0.06);
      pin.style.filter = covered ? `brightness(${1 - covered * 0.3})` : "";
      progress.current = p;
      const zoom = smooth(p / IN) * (1 - smooth((p - (1 - OUT)) / OUT));
      // As a card, the model is sized and centred to sit inside the dark window.
      const host = model.current!, box = card.current!;
      let small: number, x = 0, y = 0;
      if (window.matchMedia(wide).matches) {
        const left = 0.56 * pin.offsetWidth, right = box.offsetLeft + box.offsetWidth - 40;
        small = Math.min(1, (right - left) / host.offsetWidth);
        x = (left + right) / 2 - (host.offsetLeft + host.offsetWidth / 2);
      } else {
        // Narrow screens: the window is the lower part of the card.
        const upper = 0.56 * vh, lower = box.offsetTop + box.offsetHeight - 16;
        small = Math.min(1, (lower - upper) / host.offsetHeight);
        y = (upper + lower) / 2 - (host.offsetTop + host.offsetHeight / 2);
      }
      host.style.scale = String(small + (1.05 - small) * zoom);
      host.style.translate = `${x * (1 - zoom)}px ${y * (1 - zoom)}px`;
      pin.style.setProperty("--z", zoom.toFixed(4));
      show(overview.current!, clamp(1 - zoom * 2.5));
      const span = (1 - IN - OUT) / PANELS;
      panels.current.forEach((panel, i) => {
        if (!panel) return;
        const offset = (p - IN - span * (i + 0.5)) / span;
        const o = clamp((0.55 - Math.abs(offset)) / 0.2);
        show(panel, o);
        panel.style.transform = `translateY(${(-offset * 40).toFixed(1)}px)`;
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

  const list = (title: string, items: readonly string[]) => (
    <>
      <p className="ui-heading">{title}</p>
      <ul className="mt-6 border-t border-[var(--rule)]">
        {items.map((c) => <li key={c} className="ui-lead border-b border-[var(--rule)] py-3">{c}</li>)}
      </ul>
    </>
  );
  const content = [
    <>
      <p className={`ui-title ${tone[layer].accent}`}>{t(`${layer}.title`)}</p>
      <p className="ui-lead mt-6">{t(`${layer}.body`)}</p>
    </>,
    list(t("capabilities"), capabilities),
    <>
      {list(t("deliverables"), deliverables)}
      <Link href={{ pathname: "/contact", query: { service: slug } }} className="ui-button ui-button-signal mt-8">{t("cta")}<Arrow /></Link>
    </>,
  ];

  return (
    <li ref={track} className="ui-story">
      <div ref={view} className="ui-story-view">
        <div ref={card} className={`ui-story-card border-2 border-ink ${tone[layer].card}`} />
        {/* The model sits inside the window, so its clip also keeps the model in the box. */}
        <div className="ui-story-screen ui-dark ui-blueprint">
          <div ref={model} className="ui-story-model">
            <Machine3D focus={layer} solo scrub={scrub} className="h-full w-full" />
          </div>
        </div>
        <Link ref={overview} href={`/services/${slug}`} className={`ui-story-overview ${layer === "systems" ? "text-white" : "text-ink"}`}>
          <Heading className="ui-title">{t(`${layer}.title`)}</Heading>
          <p className="ui-lead mt-5">{t(`${layer}.body`)}</p>
          <ul className="mt-6 border-t border-current/40">
            {capabilities.map((c) => <li key={c} className="border-b border-current/40 py-2 font-semibold">{c}</li>)}
          </ul>
          <span className="mt-6 flex justify-end"><Arrow /></span>
        </Link>
        {content.map((node, i) => (
          <div key={i} ref={(el) => { panels.current[i] = el; }} className="ui-story-panel text-paper [--rule:#343945]" style={{ opacity: 0 }}>
            <div>{node}</div>
          </div>
        ))}
      </div>
    </li>
  );
}
