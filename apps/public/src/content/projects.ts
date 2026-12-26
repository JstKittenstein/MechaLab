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
    slug: "golden-monks",
    category: "game",
    layers: ["world"],
    featured: true,
    mapUrl: "https://www.roblox.com/share?code=21687464e0eeb34c9ad238048c7f96c2&type=ExperienceDetails&stamp=1798278030301",
    text: {
      id: { title: "Golden Monks", summary: "Lounge, bar, dan social space mewah bernuansa emas.", body: "Golden Monks adalah tempat nongkrong di atas air dengan bangunan kaca melengkung dan garis cahaya keemasan, berlatar langit senja merah. Pemain masuk lewat lobi berkarpet merah, lalu bisa duduk di booth melingkar, mampir ke bar bermeja marmer, atau kumpul dekat meja DJ di bawah lampu gantung cincin. Di luar ada taman, teras, dan area parkir valet.", features: ["Lounge dengan booth melingkar", "Bar bermeja marmer", "Meja DJ", "Lobi resepsionis", "Taman dan parkir valet"] },
      en: { title: "Golden Monks", summary: "An elegant golden lounge, bar and social space.", body: "Golden Monks is a waterside hangout: a curved glass building lined with warm gold light under a deep red evening sky. Players arrive through a red-carpet lobby, then settle into curved booths, stop by the marble bar or gather near the DJ deck beneath ringed chandeliers. Outside there is a garden, a terrace and valet parking.", features: ["Lounge with curved booths", "Marble bar", "DJ deck", "Reception lobby", "Garden and valet parking"] },
    },
    gallery: [
      { file: "exterior.jpg", alt: { id: "Bangunan Golden Monks di atas air", en: "Golden Monks building over the water" } },
      { file: "entrance-sign.jpg", alt: { id: "Papan nama dan tangga masuk", en: "Entrance sign and stairs" } },
      { file: "glass-lounge.jpg", alt: { id: "Lounge dua lantai berdinding kaca", en: "Two-floor glass-walled lounge" } },
      { file: "lounge-booths.jpg", alt: { id: "Booth melingkar dan meja DJ", en: "Curved booths and DJ deck" } },
      { file: "bar.jpg", alt: { id: "Area bar dengan meja marmer", en: "Bar with a marble counter" } },
      { file: "reception.jpg", alt: { id: "Lobi resepsionis", en: "Reception lobby" } },
      { file: "valet-garden.jpg", alt: { id: "Parkir valet dan taman", en: "Valet parking and garden" } },
      { file: "front-view.jpg", alt: { id: "Tampak depan", en: "Front view" } },
    ],
  },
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
