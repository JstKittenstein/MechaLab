import {
  AmbientLight, BoxGeometry, CylinderGeometry, DirectionalLight, EdgesGeometry, Group, LineBasicMaterial,
  LineSegments, Mesh, MeshLambertMaterial, OrthographicCamera, Scene, WebGLRenderer, type BufferGeometry,
} from "three";
import { dimColor, type Layer } from "./geometry";
import { layers, parts, rig, type Pose } from "./machine";

export type AssemblyScene = {
  setFocus: (layer: Layer | null) => void;
  setPlaying: (playing: boolean) => void;
  /** 0 = assembled, 1 = exploded. null returns control to the default behaviour. */
  setExplode: (progress: number | null) => void;
  /** The layer's pivot group, free for independent animation on top of the rig. */
  getLayer: (layer: Layer) => Group;
  dispose: () => void;
};

/** Three layers of a game as one machine. Off-screen and hidden tabs cost nothing. */
export function createScene(host: HTMLElement, onLost: () => void): AssemblyScene {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%" });
  host.appendChild(canvas);
  const lost = () => onLost();
  canvas.addEventListener("webglcontextlost", lost);

  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  camera.position.set(40, 39.8, 40);
  camera.lookAt(0, 6.4, 0);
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
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const pose = (anchor: Group, layer: Layer, t: number) => {
    const { pivot, home, exploded }: { pivot: readonly [number, number, number]; home: Pose; exploded: Pose } = rig[layer];
    const mix = (key: "position" | "rotation", i: 0 | 1 | 2) => lerp(home[key][i], exploded[key][i], t);
    // Centre the 6x6 footprint on the origin.
    anchor.position.set(pivot[0] - 3 + mix("position", 0), pivot[1] + mix("position", 1), pivot[2] - 3 + mix("position", 2));
    anchor.rotation.set(mix("rotation", 0), mix("rotation", 1), mix("rotation", 2));
    anchor.scale.setScalar(lerp(home.scale, exploded.scale, t));
  };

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
    return { dot, offset: i / 3 };
  });

  let explode: number | null = null;
  let spread = 1, turn = 0, targetTurn = 0, frame = 0, visible = true, playing = true;
  let time = 0, last = 0, intro = 1;
  let focus: Layer | null = null;

  const targetSpread = () => {
    if (explode !== null) return explode;
    if (focus) return 1;
    const rect = host.getBoundingClientRect();
    return 0.75 + Math.min(1, Math.max(0, (80 - rect.top) / rect.height)) * 0.25;
  };

  const draw = (now: number) => {
    frame = 0;
    if (!visible) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    if (playing) time += dt;
    const target = targetSpread();
    spread += (target - spread) * 0.08;
    turn += (targetTurn - turn) * 0.06;
    intro *= 0.93;
    root.rotation.y = turn + Math.sin(time * 0.25) * 0.09;
    rigs.forEach(({ anchor, layer }, i) => {
      pose(anchor, layer, spread);
      anchor.position.y += Math.sin(time * 1.1 + i * 2) * 0.07 + intro * i * 3;
    });
    spinners.forEach(({ group, speed }) => { group.rotation.y = time * speed; });
    pulses.forEach(({ dot, offset }) => {
      dot.position.y = 12 - ((time * 0.28 + offset) % 1) * 11.5;
    });
    materials.forEach((m) => m.material.color.set(!focus || focus === m.layer ? m.color : dimColor));
    renderer.render(scene, camera);
    const settling = intro > 0.002 || Math.abs(target - spread) > 0.002 || Math.abs(targetTurn - turn) > 0.001;
    if (playing || settling) invalidate();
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
    if (e.pointerType !== "mouse" || !playing) return;
    targetTurn = (e.clientX / window.innerWidth - 0.5) * 0.7;
    invalidate();
  };

  const ro = new ResizeObserver(resize);
  ro.observe(host);
  const io = new IntersectionObserver(([entry]) => { visible = !!entry?.isIntersecting; last = 0; invalidate(); });
  io.observe(host);
  window.addEventListener("scroll", invalidate, { passive: true });
  window.addEventListener("pointermove", onPointer, { passive: true });
  resize();

  return {
    setFocus: (layer) => { focus = layer; invalidate(); },
    setPlaying: (value) => { playing = value; invalidate(); },
    setExplode: (progress) => { explode = progress === null ? null : Math.min(1, Math.max(0, progress)); invalidate(); },
    getLayer: (layer) => rigs[layers.indexOf(layer)]!.pivot,
    dispose: () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", invalidate);
      window.removeEventListener("pointermove", onPointer);
      resources.forEach((r) => r.dispose());
      canvas.removeEventListener("webglcontextlost", lost);
      renderer.dispose();
      canvas.remove();
    },
  };
}
