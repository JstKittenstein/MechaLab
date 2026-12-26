import { dimColor, type Layer } from "./geometry";
import { layers, parts, rig, type Part } from "./machine";

const COS = Math.cos(Math.PI / 6);
type P = [number, number, number];
const project = ([x, y, z]: P) => `${((x - z) * COS * 10).toFixed(2)},${(((x + z) / 2 - y) * 10).toFixed(2)}`;

function faces(k: Part) {
  const { pivot, exploded } = rig[k.layer];
  const s0 = exploded.scale;
  const place = ([x, y, z]: P): P => [pivot[0] + (x - pivot[0]) * s0, exploded.position[1] + y * s0, pivot[2] + (z - pivot[2]) * s0];
  const [cx, cz] = [k.x + k.w / 2, k.z + k.d / 2];
  // Same vertex angles as the CylinderGeometry used in scene.ts.
  const r = k.sides === 4 ? Math.SQRT1_2 : 0.5;
  const ring = (s: number, h: number): P[] => Array.from({ length: k.sides }, (_, i) => {
    const a = ((i + 0.5) / k.sides) * Math.PI * 2;
    return place([cx + Math.sin(a) * r * k.w * s, h, cz + Math.cos(a) * r * k.d * s]);
  });
  const low = ring(1, k.y), high = ring(k.taper, k.y + k.h);
  const sides = low.flatMap((a, i) => {
    const j = (i + 1) % k.sides;
    const nx = Math.sin(((i + 1) / k.sides) * Math.PI * 2);
    const nz = Math.cos(((i + 1) / k.sides) * Math.PI * 2);
    return nx + nz > 0.01 ? [{ points: [a, low[j]!, high[j]!, high[i]!], shade: nx > nz ? 0.16 : 0.32 }] : [];
  });
  return k.taper ? [...sides, { points: high, shade: 0 }] : sides;
}

/** Static exploded view for reduced motion, data saver or missing WebGL. */
export function MachineFallback({ focus, className }: { focus?: Layer; className?: string }) {
  const sorted = [...parts].sort(
    (a, b) => layers.indexOf(a.layer) - layers.indexOf(b.layer) || a.y - b.y || a.x + a.z - (b.x + b.z),
  );
  return (
    <svg viewBox="-62 -138 124 202" className={className} aria-hidden="true" focusable="false">
      {sorted.map((k, i) => (
        <g key={i} stroke="#101216" strokeWidth="0.4" strokeLinejoin="round">
          {faces(k).map((f, n) => {
            const points = f.points.map(project).join(" ");
            return (
              <g key={n}>
                <polygon points={points} fill={!focus || focus === k.layer ? k.color : dimColor} />
                <polygon points={points} fill="#101216" fillOpacity={f.shade} />
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}
