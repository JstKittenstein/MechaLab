/** Hero-only model. Drives both the WebGL scene and its SVG fallback. */
import { blocks, layerColor, layers, type Layer } from "./geometry";

export type Part = {
  layer: Layer; x: number; y: number; z: number; w: number; h: number; d: number; color: string;
  sides: number; /** top size relative to base (0 = point) */ taper: number;
  /** turntable: centre x, centre z, radians per second */ spin?: readonly [number, number, number];
};

type Vec3 = readonly [number, number, number];
export type Pose = { position: Vec3; rotation: Vec3; scale: number };
/** Per layer transforms. y in part data is local to its layer. */
export const rig: Record<Layer, { pivot: Vec3; home: Pose; exploded: Pose }> = {
  world: { pivot: [3, 0, 3], home: { position: [0, 0, 0], rotation: [0, 0, 0], scale: 1 }, exploded: { position: [0, 0, 0], rotation: [0, 0, 0], scale: 1 } },
  systems: { pivot: [3, 0, 3], home: { position: [0, 3.2, 0], rotation: [0, 0, 0], scale: 1 }, exploded: { position: [0, 6.6, 0], rotation: [0, 0, 0], scale: 0.85 } },
  interface: { pivot: [3, 0, 3], home: { position: [0, 5.6, 0], rotation: [0, 0, 0], scale: 1 }, exploded: { position: [0, 11.6, 0], rotation: [0, 0, 0], scale: 0.85 } },
};

const ink = "#1b1e26", white = layerColor.world, blue = layerColor.systems, yellow = layerColor.interface, steel = "#8d93a3";

const p = (layer: Layer, x: number, y: number, z: number, w: number, h: number, d: number, color: string, extra: Partial<Part> = {}): Part =>
  ({ layer, x, y, z, w, h, d, color, sides: 4, taper: 1, ...extra });

const house = (x: number, y: number, z: number) => [
  p("world", x, y, z, 0.8, 0.55, 0.8, white),
  p("world", x - 0.05, y + 0.55, z - 0.05, 0.9, 0.5, 0.9, blue, { taper: 0 }),
];
const pine = (x: number, y: number, z: number) => [
  p("world", x + 0.4, y, z + 0.4, 0.2, 0.3, 0.2, ink, { sides: 6 }),
  p("world", x + 0.1, y + 0.3, z + 0.1, 0.8, 0.9, 0.8, steel, { sides: 7, taper: 0 }),
];

const world: Part[] = [
  // Reuse the stepped terrain; the old tower and trees sit higher than the tiles and are skipped.
  ...blocks.filter((k) => k.layer === "world" && k.y === 0).map((k) => p("world", k.x, 0, k.z, k.w, k.h, k.d, k.color)),
  // Watchtower
  p("world", 0.2, 1.35, 0.2, 1, 0.45, 1, white, { sides: 8 }),
  p("world", 0.1, 1.8, 0.1, 1.2, 0.15, 1.2, ink, { sides: 8 }),
  p("world", 0.2, 1.95, 0.2, 1, 0.5, 1, yellow, { sides: 8, taper: 0 }),
  ...house(2.1, 1.05, 0.1), ...house(0.1, 1.05, 2.1),
  ...pine(3, 0.75, 4), ...pine(1, 0.75, 4.8), ...pine(4.8, 0.75, 1),
  // Bridge over the water, and a loose modular tile being placed
  p("world", 3.9, 0.75, 2, 2.1, 0.12, 0.5, ink),
  p("world", 6.5, 0.6, 4, 0.9, 0.45, 0.9, white), p("world", 6.7, 1.05, 4.2, 0.5, 0.12, 0.5, yellow),
];

const gear = (cx: number, cz: number, r: number, teeth: number, speed: number, color: string): Part[] => {
  const spin = [cx, cz, speed] as const;
  return [
    p("systems", cx - r, 0.35, cz - r, r * 2, 0.3, r * 2, color, { sides: 20, spin }),
    ...Array.from({ length: teeth }, (_, i) => {
      const a = (i / teeth) * Math.PI * 2;
      return p("systems", cx + Math.cos(a) * r - 0.11, 0.35, cz + Math.sin(a) * r - 0.11, 0.22, 0.3, 0.22, color, { spin });
    }),
    p("systems", cx - 0.18, 0.65, cz - 0.18, 0.36, 0.25, 0.36, ink, { sides: 8, spin }),
  ];
};

const systems: Part[] = [
  p("systems", 0, 0, 0, 6, 0.22, 6, ink),
  ...gear(2.4, 2.6, 0.85, 12, 0.6, blue), ...gear(3.9, 2.6, 0.5, 8, -1, yellow),
  // Logic chip with pins
  p("systems", 3.9, 0.22, 0.5, 1.5, 0.45, 1.3, blue), p("systems", 4.2, 0.67, 0.75, 0.9, 0.12, 0.8, white),
  ...[0, 1, 2, 3].map((i) => p("systems", 4 + i * 0.36, 0.22, 1.8, 0.14, 0.14, 0.35, steel)),
  // Power cells
  ...[0, 1, 2].flatMap((i) => [
    p("systems", 0.4 + i * 0.75, 0.22, 4.6, 0.6, 1, 0.6, white, { sides: 12 }),
    p("systems", 0.55 + i * 0.75, 1.22, 4.75, 0.3, 0.18, 0.3, yellow, { sides: 12 }),
  ]),
  // Lever switch, piston and buses
  p("systems", 4.1, 0.22, 4.3, 1.3, 0.25, 1, steel), p("systems", 4.65, 0.47, 4.7, 0.18, 0.8, 0.18, white),
  p("systems", 4.54, 1.27, 4.59, 0.4, 0.3, 0.4, yellow, { sides: 8 }),
  p("systems", 0.4, 0.22, 0.5, 0.8, 0.5, 0.8, blue, { sides: 6 }), p("systems", 0.62, 0.72, 0.72, 0.36, 0.8, 0.36, steel, { sides: 8 }),
  p("systems", 1.2, 0.22, 0.85, 2.7, 0.1, 0.14, yellow), p("systems", 3, 0.22, 4.9, 1.1, 0.1, 0.14, yellow),
];

const ui = (x: number, y: number, z: number, w: number, d: number, color: string, h = 0.1) => p("interface", x, y, z, w, h, d, color);

const hud: Part[] = [
  // Health and energy bars
  ui(0, 0, 0, 3, 1.2, ink, 0.14), ui(0.2, 0.14, 0.2, 2.6, 0.3, yellow), ui(0.2, 0.14, 0.7, 1.7, 0.3, blue),
  // Menu panel
  ui(4, 0, 0, 2, 2.9, white, 0.14), ui(4.2, 0.14, 0.2, 1.6, 0.35, ink),
  ...[0, 1, 2].map((i) => ui(4.2, 0.14, 0.8 + i * 0.65, 1.6, 0.45, i === 0 ? blue : steel)),
  // Minimap
  p("interface", 0, 0, 2, 1.9, 0.16, 1.9, blue, { sides: 24 }), p("interface", 0.25, 0.16, 2.25, 1.4, 0.06, 1.4, ink, { sides: 24 }),
  p("interface", 0.75, 0.22, 2.75, 0.4, 0.3, 0.4, yellow, { taper: 0 }),
  // Crosshair
  ui(2.45, 0, 2.95, 0.4, 0.14, white), ui(3.15, 0, 2.95, 0.4, 0.14, white), ui(2.93, 0, 2.47, 0.14, 0.4, white), ui(2.93, 0, 3.17, 0.14, 0.4, white),
  // Hotbar
  ...[0, 1, 2, 3, 4].flatMap((i) => [
    ui(0.3 + i * 1.1, 0, 5, 0.9, 0.9, i === 1 ? yellow : ink, 0.14),
    ui(0.55 + i * 1.1, 0.14, 5.25, 0.4, 0.4, i === 1 ? ink : white, 0.12),
  ]),
];

export const parts: readonly Part[] = [...world, ...systems, ...hud];
export { layers };
