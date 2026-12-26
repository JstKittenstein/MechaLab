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
  /** Still being built. */
  unfinished?: boolean;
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
    slug: "kampunks",
    category: "game",
    layers: ["world"],
    featured: true,
    mapUrl: "https://www.roblox.com/share?code=0606af8e26c30f4faa9cfb0309652f51&type=ExperienceDetails&stamp=1798279703894",
    text: {
      id: { title: "Kampunks", summary: "Moshing dan social space bernuansa gang sempit Indonesia.", body: "Kampunks membawa suasana kampung kota kelas menengah ke bawah: tembok kusam penuh coretan, angkot merah, gerobak mie ayam, dan warung tenda biru. Pemain bisa moshing di depan panggung band, nongkrong di saung, atau duduk santai di bangku plastik sambil ditemani ayam dan kambing.", features: ["Panggung band untuk moshing", "Warung tenda biru", "Saung dan spot nongkrong", "Gang, angkot, dan jajanan kaki lima"] },
      en: { title: "Kampunks", summary: "A mosh pit and social space set in an Indonesian back street.", body: "Kampunks recreates a working-class Indonesian neighbourhood: stained, graffiti-covered walls, red angkot minivans, a chicken noodle cart and a blue-tarp food stall. Players can mosh by the band stage, hang out in the wooden pavilion or sit on plastic stools among the chickens and goats.", features: ["Band stage for moshing", "Blue-tarp food stall", "Pavilion and hangout spots", "Alleys, angkot and street food carts"] },
    },
    gallery: [
      { file: "gang-angkot.jpg", alt: { id: "Gerbang Gang Angkot dan tangga", en: "Gang Angkot gate and stairs" } },
      { file: "street.jpg", alt: { id: "Jalan depan gang dengan gerobak mie ayam", en: "Street with a chicken noodle cart" } },
      { file: "mosh-stage.jpg", alt: { id: "Panggung band penuh coretan", en: "Graffiti-covered band stage" } },
      { file: "tenda-biru.jpg", alt: { id: "Warung tenda biru di atas tangga", en: "Blue-tarp food stall above the stairs" } },
      { file: "saung.jpg", alt: { id: "Saung dan motor di malam hari", en: "Wooden pavilion and motorbike at night" } },
      { file: "kebun-pisang.jpg", alt: { id: "Kebun pisang dan api unggun", en: "Banana patch and campfire" } },
      { file: "angkot.jpg", alt: { id: "Angkot merah parkir di seberang jalan", en: "Red minivans parked across the street" } },
      { file: "back-alley.jpg", alt: { id: "Sudut kumuh dengan sofa bekas", en: "Run-down corner with an old sofa" } },
    ],
  },
  {
    slug: "syndicate-mart",
    category: "game",
    layers: ["world"],
    featured: true,
    mapUrl: "https://www.roblox.com/share?code=4aaa7c49515e6f44be1ff875f0454c26&type=ExperienceDetails&stamp=1798279745733",
    text: {
      id: { title: "Syndicate Mart", summary: "Club cyberpunk yang tersembunyi di balik minimarket.", body: "Dari luar, Syndicate Mart terlihat seperti minimarket neon. Di dalamnya, rak camilan mengantar pemain ke ruang club dengan lampu pink dan cyan, panggung besar, dan dinding berisi teks neon. Konsepnya cyberpunk dan terinspirasi dari salah satu club di dunia nyata.", features: ["Fasad dan interior minimarket", "Panggung dan dance floor", "Tata lampu neon pink dan cyan", "Dinding teks neon"] },
      en: { title: "Syndicate Mart", summary: "A cyberpunk club hidden behind a mini market.", body: "From outside, Syndicate Mart looks like a neon convenience store. Inside, the snack shelves lead players to a pink and cyan club with a large stage and walls of glowing text. The cyberpunk concept is inspired by a real-life club.", features: ["Mini market front and interior", "Stage and dance floor", "Pink and cyan neon lighting", "Neon text walls"] },
    },
    gallery: [
      { file: "neon-wall.jpg", alt: { id: "Dinding teks neon", en: "Neon text wall" } },
      { file: "stage.jpg", alt: { id: "Panggung utama dengan lampu neon", en: "Main stage with neon lighting" } },
      { file: "mart.jpg", alt: { id: "Area minimarket bercahaya neon", en: "Neon-lit mini market" } },
      { file: "exterior.jpg", alt: { id: "Tampak luar Syndicate Mart", en: "Syndicate Mart exterior" } },
      { file: "stage-side.jpg", alt: { id: "Panggung dari samping", en: "Stage from the side" } },
      { file: "neon-portal.jpg", alt: { id: "Teks neon dalam bingkai bundar", en: "Neon text in a round frame" } },
    ],
  },
  {
    slug: "nivora-gallery",
    category: "game",
    layers: ["world"],
    unfinished: true,
    mapUrl: "https://www.roblox.com/share?code=ca9c2be608f5b34d98c004401cd23b8a&type=ExperienceDetails&stamp=1798279768510",
    text: {
      id: { title: "Nivora Gallery", summary: "Map studio foto penuh warna dengan suasana pastel yang imut.", body: "Nivora Gallery adalah map untuk foto-foto: deretan bangunan warna-warni berisi studio, kedai es krim, kafe, dan kedai ramen, ditambah pohon sakura berlentera pink dan jalan berlampu dengan latar gunung. Tiap sudutnya dirancang sebagai spot foto. Map ini masih dikerjakan.", features: ["Studio foto", "Kedai es krim, kafe, dan ramen", "Spot pohon sakura", "Jalan berlampu berlatar gunung"] },
      en: { title: "Nivora Gallery", summary: "A colourful photo studio map with a cute pastel mood.", body: "Nivora Gallery is made for taking pictures: a row of colourful buildings with a studio, ice cream shop, café and ramen stall, plus a cherry blossom tree ringed with pink lanterns and a lamp-lit street below a mountain. Each corner is meant to be a photo spot. The map is still in progress.", features: ["Photo studio", "Ice cream, café and ramen shops", "Cherry blossom spot", "Lamp-lit street with a mountain view"] },
    },
    gallery: [
      { file: "ice-cream.jpg", alt: { id: "Toko es krim dan studio foto", en: "Ice cream shop and photo studio" } },
      { file: "shops.jpg", alt: { id: "Deretan toko dan pohon sakura", en: "Shopfronts and a cherry blossom tree" } },
      { file: "street.jpg", alt: { id: "Jalan utama berlatar gunung", en: "Main street with a mountain backdrop" } },
      { file: "back-lot.jpg", alt: { id: "Sudut belakang dengan api unggun", en: "Back lot with a fire" } },
    ],
  },
  {
    slug: "rosia-bar",
    category: "game",
    layers: ["world"],
    unfinished: true,
    mapUrl: "https://www.roblox.com/share?code=e83500c575c37a489cb57c78a41505b7&type=ExperienceDetails&stamp=1798279788624",
    text: {
      id: { title: "Rosia Bar", summary: "Club elegan bernuansa maroon dan emas.", body: "Rosia Bar mengambil gaya Eropa klasik yang dekat dengan arsitektur Renaisans Italia: fasad simetris, jendela lengkung bertirai merah, pilar batu, kubah, dan lantai kotak-kotak. Di dalamnya ada meja DJ, lampu gantung, sofa melengkung, dan lantai mezanin untuk memandang ke aula. Map ini masih dikerjakan.", features: ["Meja DJ", "Aula dengan lampu gantung", "Mezanin dengan sofa", "Fasad bergaya klasik berkubah"] },
      en: { title: "Rosia Bar", summary: "An elegant maroon and gold club.", body: "Rosia Bar takes a classic European look close to Italian Renaissance architecture: a symmetrical facade, arched windows with red drapes, stone pilasters, a dome and chequered floors. Inside are a DJ booth, a chandelier, curved sofas and a mezzanine overlooking the hall. The map is still in progress.", features: ["DJ booth", "Chandelier hall", "Mezzanine seating", "Classical domed facade"] },
    },
    gallery: [
      { file: "exterior.jpg", alt: { id: "Tampak depan Rosia Bar", en: "Rosia Bar facade" } },
      { file: "main-hall.jpg", alt: { id: "Aula utama dengan lampu gantung", en: "Main hall with a chandelier" } },
      { file: "dj-booth.jpg", alt: { id: "Meja DJ", en: "DJ booth" } },
      { file: "mezzanine.jpg", alt: { id: "Lantai atas dengan sofa", en: "Upper floor with sofas" } },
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
