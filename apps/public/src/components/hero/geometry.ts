/** One model drives both the SVG fallback and the WebGL scene, so they always match. */
export const layers = ["world", "systems", "interface"] as const;
export type Layer = (typeof layers)[number];

export type Block = { layer: Layer; x: number; y: number; z: number; w: number; h: number; d: number };

const b = (layer: Layer, x: number, y: number, z: number, w: number, h: number, d: number): Block =>
  ({ layer, x, y, z, w, h, d });

export const blocks: readonly Block[] = [
  // World: ground and terrain
  b("world", 0, 0, 0, 6, 0.5, 6),
  b("world", 0, 0.5, 0, 2, 1.5, 1),
  b("world", 0, 0.5, 1, 1, 0.75, 2),
  b("world", 4.5, 0.5, 4.5, 1.5, 0.5, 1.5),
  // Systems: the mechanism that runs the game
  b("systems", 2, 2.5, 1.5, 2, 1, 2),
  b("systems", 4, 2.75, 2, 1.5, 0.5, 0.5),
  b("systems", 2.5, 2.75, 3.5, 0.5, 0.5, 2),
  b("systems", 0.5, 2.5, 3.5, 1, 1.5, 1),
  // Interface: what the player touches
  b("interface", 0.5, 5, 0.5, 2.5, 0.25, 0.75),
  b("interface", 4, 5, 1, 1.5, 0.25, 1.5),
  b("interface", 1, 5, 4.25, 3.5, 0.25, 1),
];

export const layerColor: Record<Layer, string> = {
  world: "#f6f7f4",
  systems: "#2436d9",
  interface: "#f5c518",
};

/** Extra height per layer when the assembly is pulled apart (0 = assembled, 1 = apart). */
export const lift = (layer: Layer, spread: number) => layers.indexOf(layer) * spread * 1.6;
