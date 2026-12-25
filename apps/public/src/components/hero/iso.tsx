import { blocks, layerColor, layers, lift, type Layer } from "./geometry";

const COS = Math.cos(Math.PI / 6);
const point = (x: number, y: number, z: number) =>
  `${(((x - z) * COS) * 10).toFixed(2)},${(((x + z) / 2 - y) * 10).toFixed(2)}`;

const shade = { top: 0, right: 0.16, left: 0.32 } as const;

/** Static isometric drawing of the assembly. Decorative: meaning is carried by text. */
export function IsoAssembly({ spread = 0.35, focus, className }:
  { spread?: number; focus?: Layer; className?: string }) {
  const sorted = [...blocks].sort(
    (a, b) => layers.indexOf(a.layer) - layers.indexOf(b.layer) || a.x + a.z + a.y - (b.x + b.z + b.y),
  );
  return (
    <svg viewBox="-56 -88 112 152" className={className} aria-hidden="true" focusable="false">
      {sorted.map((k, i) => {
        const y = k.y + lift(k.layer, spread);
        const [x1, y1, z1] = [k.x + k.w, y + k.h, k.z + k.d];
        const faces = {
          top: [point(k.x, y1, k.z), point(x1, y1, k.z), point(x1, y1, z1), point(k.x, y1, z1)],
          right: [point(x1, y1, k.z), point(x1, y1, z1), point(x1, y, z1), point(x1, y, k.z)],
          left: [point(k.x, y1, z1), point(x1, y1, z1), point(x1, y, z1), point(k.x, y, z1)],
        };
        const fill = !focus || focus === k.layer ? layerColor[k.layer] : "#d5d8d2";
        return (
          <g key={i} stroke="#12151a" strokeWidth="0.45" strokeLinejoin="round">
            {(Object.keys(faces) as (keyof typeof faces)[]).map((f) => (
              <g key={f}>
                <polygon points={faces[f].join(" ")} fill={fill} />
                <polygon points={faces[f].join(" ")} fill="#12151a" fillOpacity={shade[f]} />
              </g>
            ))}
          </g>
        );
      })}
    </svg>
  );
}
