import type { Layer } from "@/components/hero/geometry";

export type Project = {
  slug: string;
  /** Key under `work.items` in @repo/i18n. */
  key: "games" | "worlds" | "systems";
  layers: readonly Layer[];
  /** true = layout placeholder, not real work. Shown with a label and kept out of search. */
  sample: boolean;
};

export const projects: readonly Project[] = [
  { slug: "sample-game-experience", key: "games", layers: ["world", "systems", "interface"], sample: true },
  { slug: "sample-world", key: "worlds", layers: ["world"], sample: true },
  { slug: "sample-system", key: "systems", layers: ["systems"], sample: true },
];
