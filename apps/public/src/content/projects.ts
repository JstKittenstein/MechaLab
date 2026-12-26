import type { Layer } from "@/components/hero/geometry";

/*
 * Adding a project
 * 1. Put its images in apps/public/public/projects/<slug>/
 * 2. Add an entry below, in both languages, with `sample: false`.
 *    thumbnail: { src: "/projects/<slug>/cover.webp", width: 1600, height: 1000 }
 *    gallery:   [{ src: "/projects/<slug>/01.webp", width: 1920, height: 1080, alt: { id: "...", en: "..." } }]
 *    mapUrl:    the real https://www.roblox.com/... link (map projects only; leave it out until you have it)
 * Without a thumbnail or gallery, the page shows an illustrative drawing and says so.
 */

type Locale = "id" | "en";
export type Picture = { src: `/projects/${string}`; width: number; height: number };
export type ProjectText = { title: string; summary: string; body: string; features: readonly string[] };

export type Project = {
  slug: string;
  category: "game" | "map" | "system";
  layers: readonly Layer[];
  /** true = layout placeholder, not real work. Shown with a label and kept out of search. */
  sample: boolean;
  text: Record<Locale, ProjectText>;
  thumbnail?: Picture;
  gallery: readonly (Picture & { alt: Record<Locale, string> })[];
  mapUrl?: `https://www.roblox.com/${string}`;
};

export const projects: readonly Project[] = [
  {
    slug: "sample-game-experience",
    category: "game",
    layers: ["world", "systems", "interface"],
    sample: true,
    gallery: [],
    text: {
      id: { title: "Contoh pengalaman game", summary: "Tempat sebuah game utuh akan ditampilkan.", body: "Entri asli akan menjelaskan idenya, alur pemain, apa yang dibangun, dan apa yang dipelajari.", features: [] },
      en: { title: "Game experience sample", summary: "Where a complete game will be presented.", body: "A real entry will explain the idea, the player loop, what was built and what was learned.", features: [] },
    },
  },
  {
    slug: "sample-world",
    category: "map",
    layers: ["world"],
    sample: true,
    gallery: [],
    text: {
      id: { title: "Contoh dunia", summary: "Tempat peta atau lingkungan akan ditampilkan.", body: "Entri asli akan menampilkan tata letak, suasana, dan cara pemain bergerak di dalamnya.", features: [] },
      en: { title: "World sample", summary: "Where a map or environment will be presented.", body: "A real entry will show the layout, the atmosphere and how players move through it.", features: [] },
    },
  },
  {
    slug: "sample-system",
    category: "system",
    layers: ["systems"],
    sample: true,
    gallery: [],
    text: {
      id: { title: "Contoh sistem", summary: "Tempat sistem permainan akan ditampilkan.", body: "Entri asli akan menjelaskan masalahnya, cara kerja sistem, dan cara pengujiannya.", features: [] },
      en: { title: "System sample", summary: "Where a gameplay system will be presented.", body: "A real entry will explain the problem, how the system behaves and how it was tested.", features: [] },
    },
  },
];
