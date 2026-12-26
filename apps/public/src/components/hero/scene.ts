import {
  AmbientLight, BoxGeometry, CylinderGeometry, DirectionalLight, EdgesGeometry, Group, LineBasicMaterial,
  LineSegments, Mesh, MeshLambertMaterial, OrthographicCamera, Scene, WebGLRenderer, type BufferGeometry,
} from "three";
import { dimColor, type Layer } from "./geometry";
import { layers, parts, rig } from "./machine";

export type AssemblyScene = {
  setProgress: (progress: number) => void;
  setPlaying: (playing: boolean) => void;
  dispose: () => void;
};

/** Scroll keyframes: core, world, systems, interface, final assembly. */
const STOPS = [0, 0.25, 0.5, 0.75, 0.95];
const KEYS = {
  worldS: [1, 1.12, 1, 1, 1],
  sysY: [3.2, 6.6, 6.6, 6, -0.35], sysS: [1, 0.85, 1, 0.75, 1], sysH: [1, 1, 1, 1, 0.15],
  uiY: [5.6, 11.6, 12.5, 11, 3.7], uiS: [1, 0.85, 0.7, 1.05, 1],
  camY: [4, 1.8, 7.2, 11, 2], zoom: [1.1, 1.45, 1.45, 1.45, 1.3], turn: [0, -0.2, 0.2, -0.15, 0],
};
const sample = (values: number[], p: number) => {
  let i = 0;
  while (i < STOPS.length - 2 && p > STOPS[i + 1]!) i++;
  const t = Math.min(1, Math.max(0, (p - STOPS[i]!) / (STOPS[i + 1]! - STOPS[i]!)));
  return values[i]! + (values[i + 1]! - values[i]!) * t * t * (3 - 2 * t);
};

/** Three layers of a game as one machine. Off-screen and hidden tabs cost nothing. */
export function createScene(
  host: HTMLElement,
  onLost: () => void,
  /** A fixed exploded view instead of the scroll story. */
  /** solo shows only the focused layer, assembled piece by piece as it scrolls into view. */
  /** scrub (0 to 1) lets scrolling pull the solo layer apart, enlarge it and put it back. */
  view?: { focus?: Layer; solo?: boolean; scrub?: () => number },
): AssemblyScene {
  const light = window.matchMedia("(max-width: 1023px), (pointer: coarse)").matches;
  const renderer = new WebGLRenderer({ antialias: !light, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, light ? 1.25 : 1.5));
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%" });
  host.appendChild(canvas);
  const lost = () => onLost();
  canvas.addEventListener("webglcontextlost", lost);

  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  camera.position.set(40, 37.4, 40);
  camera.lookAt(0, 4, 0);
  scene.add(new AmbientLight(0xffffff, 1.5));
  const sun = new DirectionalLight(0xffffff, 2.1);
  sun.position.set(3, 9, 6);
  scene.add(sun);
  const rim = new DirectionalLight(0x6d7dff, 1.4);
  rim.position.set(-8, 3, -2);
  scene.add(rim);

  const root = new Group();
  scene.add(root);
  // anchor (rig pose) > pivot (free for animation) > content (offset by the pivot point)
  const rigs = layers.map((layer) => {
    const anchor = new Group(), pivot = new Group(), content = new Group();
    const [px, py, pz] = rig[layer].pivot;
    content.position.set(-px, -py, -pz);
    pivot.add(content);
    anchor.add(pivot);
    root.add(anchor);
    return { layer, anchor, pivot, content };
  });
  const resources: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(r: T) => (resources.push(r), r);
  const edge = keep(new LineBasicMaterial({ color: "#101216" }));
  const box = keep(new BoxGeometry(1, 1, 1));
  const boxEdges = keep(new EdgesGeometry(box));
  const materials: { layer: Layer; color: string; material: MeshLambertMaterial }[] = [];

  const paint = (layer: Layer, color: string) => {
    const material = keep(new MeshLambertMaterial({ color, flatShading: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
    materials.push({ layer, color, material });
    return material;
  };
  const add = (layer: Layer, color: string, geometry: BufferGeometry, edges: BufferGeometry, parent: Group) => {
    const mesh = new Mesh(geometry, paint(layer, color));
    mesh.add(new LineSegments(edges, edge));
    parent.add(mesh);
    return mesh;
  };

  const shapes = new Map<string, [BufferGeometry, BufferGeometry]>();
  const shape = (sides: number, taper: number) => {
    const key = `${sides}:${taper}`;
    let found = shapes.get(key);
    if (!found) {
      const r = sides === 4 ? Math.SQRT1_2 : 0.5;
      const geometry = keep(new CylinderGeometry(r * taper, r, 1, sides, 1, false, Math.PI / sides));
      found = [geometry, keep(new EdgesGeometry(geometry, 20))];
      shapes.set(key, found);
    }
    return found;
  };

  const spinners = new Map<string, { group: Group; speed: number }>();
  parts.forEach((k) => {
    let parent = rigs[layers.indexOf(k.layer)]!.content;
    let ox = 0, oz = 0;
    if (k.spin) {
      const [cx, cz, speed] = k.spin;
      let spinner = spinners.get(`${cx}:${cz}`);
      if (!spinner) {
        spinner = { group: new Group(), speed };
        spinner.group.position.set(cx, 0, cz);
        parent.add(spinner.group);
        spinners.set(`${cx}:${cz}`, spinner);
      }
      parent = spinner.group;
      ox = cx;
      oz = cz;
    }
    const mesh = add(k.layer, k.color, ...shape(k.sides, k.taper), parent);
    mesh.scale.set(k.w, k.h, k.d);
    mesh.position.set(k.x + k.w / 2 - ox, k.y + k.h / 2, k.z + k.d / 2 - oz);
  });

  // Data pulses: input travels from interface to systems to world.
  const pulses = [[0.5, 5.5], [5.5, 0.5], [5.5, 5.5]].map(([x, z], i) => {
    const rail = add("systems", "#6d7dff", box, boxEdges, root);
    rail.scale.set(0.04, 11.5, 0.04);
    rail.position.set(x! - 3, 6, z! - 3);
    const dot = add("interface", "#ffc61a", box, boxEdges, root);
    dot.scale.setScalar(0.28);
    dot.position.set(x! - 3, 0, z! - 3);
    return { rail, dot, offset: i / 3 };
  });

  let progress = 0, target = 0, turn = 0, pointer = 0, frame = 0, visible = true, playing = true;
  let time = 0, last = 0;

  // Each piece of the solo layer remembers where it lands.
  const solo = view?.solo ? view.focus : undefined;
  const pieces = solo ? rigs[layers.indexOf(solo)]!.content.children.map((piece) => ({ piece, y: piece.position.y })) : [];
  const assemble = () => {
    const viewport = window.innerHeight;
    const built = playing ? Math.min(1, Math.max(0, (viewport - host.getBoundingClientRect().top) / (viewport * 0.7))) : 1;
    pieces.forEach(({ piece, y }, i) => {
      const t = Math.min(1, Math.max(0, (built - (i / pieces.length) * 0.7) / 0.3));
      piece.visible = t > 0;
      piece.position.y = y + (1 - t) ** 3 * 5;
    });
    return built;
  };

  const draw = (now: number) => {
    frame = 0;
    if (!visible) return;
    // Mobile renders at about 30 fps.
    if (light && last && now - last < 30) return invalidate();
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    if (playing) time += dt;
    const ease = 1 - Math.exp(-dt * 9);
    progress += (target - progress) * ease;
    turn += (pointer - turn) * ease * 0.5;
    const still = { worldS: 1, sysY: 6.6, sysS: 0.85, sysH: 1, uiY: 11.6, uiS: 0.85, camY: 6.4, zoom: 1.15, turn: Math.sin(time * 0.35) * 0.35 };
    const at = (key: keyof typeof KEYS) => (view ? still[key] : sample(KEYS[key], progress));
    root.rotation.y = turn + at("turn") + Math.sin(time * 0.25) * 0.05;
    const [sysY, sysS, uiY, uiS] = [at("sysY"), at("sysS"), at("uiY"), at("uiS")];
    const active = view ? view.focus : progress > 0.12 && progress < 0.86 ? layers[Math.min(2, Math.max(0, Math.round(progress * 4) - 1))] : null;
    rigs.forEach(({ anchor, layer }) => {
      const [px, , pz] = rig[layer].pivot;
      const y = layer === "world" ? 0 : layer === "systems" ? sysY : uiY;
      const scale = layer === "world" ? at("worldS") : layer === "systems" ? sysS : uiS;
      anchor.position.set(px - 3, y, pz - 3);
      anchor.scale.set(scale, scale * (layer === "systems" ? at("sysH") : 1), scale);
    });
    spinners.forEach(({ group, speed }) => { group.rotation.y = time * speed + progress * 6; });
    const linked = view !== undefined || progress < 0.85;
    pulses.forEach(({ rail, dot, offset }) => {
      rail.visible = dot.visible = linked;
      rail.scale.y = uiY;
      rail.position.y = uiY / 2;
      dot.position.y = uiY * (1 - ((time * 0.28 + offset) % 1));
    });
    materials.forEach((m) => m.material.color.set(!active || active === m.layer ? m.color : dimColor));
    camera.position.y = at("camY") + 33.4;
    camera.zoom = at("zoom");
    camera.updateProjectionMatrix();
    if (solo) {
      const scrub = view?.scrub?.();
      // With scrub the model starts whole; otherwise it assembles as it enters the screen.
      const built = scrub === undefined ? assemble() : 1;
      const p = scrub ?? 0;
      const apart = Math.sin(Math.PI * Math.min(1, Math.max(0, (p - 0.18) / 0.67))) ** 0.6 || 0;
      if (scrub !== undefined) pieces.forEach(({ piece, y }, i) => { piece.position.y = y + apart * (y * 1.5 + (i % 4) * 0.3); });
      rigs.forEach(({ anchor, layer }) => {
        anchor.visible = layer === solo;
        anchor.position.y = 0;
        anchor.scale.setScalar(1);
      });
      pulses.forEach(({ rail, dot }) => { rail.visible = dot.visible = false; });
      root.rotation.y = (1 - built) * -1.2 + Math.sin(time * 0.4) * 0.15 + turn + p * 2.4 - (scrub === undefined ? 0 : 1.2);
      camera.position.y = 34.6 + apart * 1.5;
      camera.zoom = Math.min(2, camera.right / 4.8) * (1 - apart * 0.12);
      camera.updateProjectionMatrix();
    }
    renderer.render(scene, camera);
    if (playing || Math.abs(target - progress) > 0.001 || Math.abs(pointer - turn) > 0.001) invalidate();
    else last = 0;
  };
  const invalidate = () => { if (!frame) frame = requestAnimationFrame(draw); };

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    const halfH = Math.max(8.8, 6.2 / (w / h));
    Object.assign(camera, { left: -halfH * (w / h), right: halfH * (w / h), top: halfH, bottom: -halfH });
    camera.updateProjectionMatrix();
    invalidate();
  };
  const onPointer = (e: PointerEvent) => {
    if (light || e.pointerType !== "mouse" || !playing) return;
    pointer = (e.clientX / window.innerWidth - 0.5) * 0.3;
    invalidate();
  };

  const ro = new ResizeObserver(resize);
  ro.observe(host);
  const io = new IntersectionObserver(([entry]) => { visible = !!entry?.isIntersecting; last = 0; invalidate(); });
  io.observe(host);
  window.addEventListener("pointermove", onPointer, { passive: true });
  resize();

  return {
    setProgress: (value) => { target = value; invalidate(); },
    setPlaying: (value) => { playing = value; invalidate(); },
    dispose: () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      resources.forEach((r) => r.dispose());
      canvas.removeEventListener("webglcontextlost", lost);
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
