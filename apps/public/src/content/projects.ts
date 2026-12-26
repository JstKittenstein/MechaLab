import type { Layer } from "@/components/hero/geometry";

/*
 * THE portfolio data file. Guide: md/ADD_A_PROJECT.md
 * Images go in apps/public/public/projects/<slug>/ and are listed here by file name only.
 */

type Locale = "id" | "en";
export type ProjectText = { title: string; summary: string; body: string; features?: readonly string[] };
type Shot = string | { file: string; alt: Record<Locale, string> };

type Entry = {
  slug: string;
  category: "game" | "map" | "system";
  layers: readonly Layer[];
  text: Record<Locale, ProjectText>;
  /** File name. Without it the first gallery image is used, then a drawing. */
  thumbnail?: string;
  gallery?: readonly Shot[];
  /** Real Roblox link. Leave it out until you have it. */
  mapUrl?: `https://www.roblox.com/${string}`;
  /** Featured projects appear on the homepage. */
  featured?: boolean;
  /** Lower numbers come first; entries without one keep their order in this file, after numbered ones. */
  order?: number;
  /** true = placeholder, not real work. Samples disappear once one real project exists. */
  sample?: boolean;
};

const entries: readonly Entry[] = [
  {
    slug: "sample-game-experience",
    category: "game",
    layers: ["world", "systems", "interface"],
    sample: true,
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
    text: {
      id: { title: "Contoh sistem", summary: "Tempat sistem permainan akan ditampilkan.", body: "Entri asli akan menjelaskan masalahnya, cara kerja sistem, dan cara pengujiannya.", features: [] },
      en: { title: "System sample", summary: "Where a gameplay system will be presented.", body: "A real entry will explain the problem, how the system behaves and how it was tested.", features: [] },
    },
  },
];

const path = (slug: string, file: string) => `/projects/${slug}/${file}`;

const resolve = ({ thumbnail, gallery = [], sample = false, ...entry }: Entry) => {
  const shots = gallery.map((shot) => {
    const { file, alt } = typeof shot === "string" ? { file: shot, alt: undefined } : shot;
    return { src: path(entry.slug, file), alt };
  });
  return { ...entry, sample, gallery: shots, thumbnail: thumbnail ? path(entry.slug, thumbnail) : shots[0]?.src };
};

export type Project = ReturnType<typeof resolve>;

const real = entries.filter((e) => !e.sample);
const rank = (e: Entry) => e.order ?? Number.MAX_SAFE_INTEGER;

export const projects: readonly Project[] = [...(real.length ? real : entries)].sort((a, b) => rank(a) - rank(b)).map(resolve);
export const hasRealProjects = real.length > 0;

const featured = projects.filter((p) => p.featured);
/** Homepage selection: featured projects, or the first three when none is marked. */
export const featuredProjects = (featured.length ? featured : projects).slice(0, 3);

/** Every entry, hidden samples included, for the build-time check. */
export const allEntries = entries;
