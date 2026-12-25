import type { Layer } from "@/components/hero/geometry";

/** Slugs are shared by both locales. Text lives in @repo/i18n under `services.<layer>`. */
export const services: readonly { slug: string; layer: Layer }[] = [
  { slug: "world-building", layer: "world" },
  { slug: "gameplay-systems", layer: "systems" },
  { slug: "game-interface", layer: "interface" },
];
