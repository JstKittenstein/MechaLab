/** One model drives both the SVG fallback and the WebGL scene, so they always match. */
export const layers = ["world", "systems", "interface"] as const;
export type Layer = (typeof layers)[number];

export type Block = { layer: Layer; x: number; y: number; z: number; w: number; h: number; d: number; color: string };

export const layerColor: Record<Layer, string> = {
  world: "#f6f4ef",
  systems: "#2b42e0",
  interface: "#ffc61a",
};
export const dimColor = "#5b606c";

const b = (layer: Layer, x: number, y: number, z: number, w: number, h: number, d: number, color = layerColor[layer]): Block =>
  ({ layer, x, y, z, w, h, d, color });

const stone = "#c8c4ba", grass = "#9aa08f", dark = "#2a2f3a", white = "#f6f4ef", blue = "#2b42e0", yellow = "#ffc61a";

/** Stepped terrain: a height per tile. */
const heights = [
  [3, 3, 2, 1, 1, 1],
  [3, 2, 2, 1, 1, 1],
  [2, 2, 1, 1, 0, 0],
  [1, 1, 1, 1, 0, 0],
  [1, 1, 1, 2, 1, 1],
  [1, 1, 1, 1, 1, 1],
];
const terrain = heights.flatMap((row, z) =>
  row.map((n, x) => b("world", x, 0, z, 1, 0.45 + n * 0.3, 1, n === 0 ? blue : n > 2 ? white : n > 1 ? stone : grass)));
const tree = (x: number, y: number, z: number) => [
  b("world", x + 0.38, y, z + 0.38, 0.24, 0.5, 0.24, dark),
  b("world", x + 0.15, y + 0.5, z + 0.15, 0.7, 0.55, 0.7, white),
];

export const blocks: readonly Block[] = [
  ...terrain,
  // World: a tower, trees and a spawn marker
  b("world", 0.15, 1.35, 0.15, 0.9, 1.2, 0.9, white), b("world", 0.3, 2.55, 0.3, 0.6, 0.2, 0.6, yellow),
  ...tree(2, 1.05, 0), ...tree(0, 1.05, 2), ...tree(3, 1.05, 4),
  b("world", 4.25, 0.75, 4.25, 0.5, 0.15, 0.5, yellow),
  // Systems: a board with modules and buses
  b("systems", 0.25, 3.4, 0.25, 5.5, 0.18, 5.5, dark),
  b("systems", 0.7, 3.58, 0.7, 1.6, 0.8, 1.6), b("systems", 1.05, 4.38, 1.05, 0.9, 0.3, 0.9, white),
  b("systems", 3.6, 3.58, 1, 1.4, 0.45, 1.4), b("systems", 1, 3.58, 3.7, 1.2, 0.55, 1.2),
  b("systems", 3.7, 3.58, 3.6, 1.4, 1, 1.4), b("systems", 2.3, 3.58, 1.4, 1.3, 0.12, 0.2, yellow),
  b("systems", 1.4, 3.58, 2.3, 0.2, 0.12, 1.4, yellow), b("systems", 4.2, 3.58, 2.4, 0.2, 0.12, 1.2, yellow),
  // Interface: HUD panels floating above
  b("interface", 0.2, 6.2, 0.2, 2.8, 0.16, 0.8), b("interface", 0.4, 6.36, 0.45, 1.8, 0.1, 0.3, dark),
  b("interface", 4.2, 6.2, 0.4, 1.6, 0.16, 2.2, white), b("interface", 4.45, 6.36, 0.65, 1.1, 0.1, 0.35, blue),
  b("interface", 4.45, 6.36, 1.25, 1.1, 0.1, 0.35, stone), b("interface", 4.45, 6.36, 1.85, 1.1, 0.1, 0.35, stone),
  ...[0, 1, 2, 3].map((i) => b("interface", 0.6 + i * 0.95, 6.2, 4.8, 0.75, 0.3, 0.75, i === 1 ? white : undefined)),
  b("interface", 2.6, 6.2, 2.6, 0.8, 0.08, 0.14, white), b("interface", 2.93, 6.2, 2.27, 0.14, 0.08, 0.8, white),
];

/** Extra height per layer when the assembly is pulled apart (0 = assembled, 1 = apart). */
export const lift = (layer: Layer, spread: number) => layers.indexOf(layer) * spread * 1.6;
