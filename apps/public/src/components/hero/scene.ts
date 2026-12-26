import {
  AmbientLight, BoxGeometry, CylinderGeometry, DirectionalLight, EdgesGeometry, Group, LineBasicMaterial,
  LineSegments, Mesh, MeshLambertMaterial, OrthographicCamera, Scene, WebGLRenderer, type BufferGeometry,
} from "three";
import { blocks, dimColor, layers, lift, type Layer } from "./geometry";

export type AssemblyScene = {
  setFocus: (layer: Layer | null) => void;
  setPlaying: (playing: boolean) => void;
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
  camera.position.set(40, 39, 40);
  camera.lookAt(0, 5.6, 0);
  scene.add(new AmbientLight(0xffffff, 1.5));
  const sun = new DirectionalLight(0xffffff, 2.1);
  sun.position.set(3, 9, 6);
  scene.add(sun);
  const rim = new DirectionalLight(0x6d7dff, 1.4);
  rim.position.set(-8, 3, -2);
  scene.add(rim);

  const root = new Group();
  scene.add(root);
  const groups = layers.map(() => {
    const g = new Group();
    g.position.set(-3, 0, -3);
    const pivot = new Group();
    pivot.add(g);
    root.add(pivot);
    return g;
  });

  const resources: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(r: T) => (resources.push(r), r);
  const edge = keep(new LineBasicMaterial({ color: "#101216" }));
  const box = keep(new BoxGeometry(1, 1, 1));
  const boxEdges = keep(new EdgesGeometry(box));
  const materials: { layer: Layer; color: string; material: MeshLambertMaterial }[] = [];

  const add = (layer: Layer, color: string, geometry: BufferGeometry, edges: BufferGeometry, parent = groups[layers.indexOf(layer)]!) => {
    const material = keep(new MeshLambertMaterial({ color, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
    materials.push({ layer, color, material });
    const mesh = new Mesh(geometry, material);
    mesh.add(new LineSegments(edges, edge));
    parent.add(mesh);
    return mesh;
  };

  blocks.forEach((k) => {
    const mesh = add(k.layer, k.color, box, boxEdges);
    mesh.scale.set(k.w, k.h, k.d);
    mesh.position.set(k.x + k.w / 2, k.y + k.h / 2, k.z + k.d / 2);
  });

  // Gears on the systems board.
  const gear = (radius: number, teeth: number, x: number, z: number, color: string) => {
    const g = new Group();
    g.position.set(x, 3.75, z);
    groups[1]!.add(g);
    const disc = keep(new CylinderGeometry(radius, radius, 0.28, 24));
    add("systems", color, disc, keep(new EdgesGeometry(disc, 30)), g);
    for (let i = 0; i < teeth; i++) {
      const a = (i / teeth) * Math.PI * 2;
      const tooth = add("systems", color, box, boxEdges, g);
      tooth.scale.set(0.26, 0.28, 0.2);
      tooth.position.set(Math.cos(a) * radius, 0, Math.sin(a) * radius);
      tooth.rotation.y = -a;
    }
    const hub = add("systems", "#101216", box, boxEdges, g);
    hub.scale.set(0.25, 0.4, 0.25);
    return g;
  };
  const gears = [gear(0.75, 12, 2.9, 3, "#f6f4ef"), gear(0.45, 8, 3.95, 3, "#ffc61a")];

  // Data pulses: input travels from interface to systems to world.
  const pulses = [[0.5, 5.5], [5.5, 0.5], [5.5, 5.5]].map(([x, z], i) => {
    const rail = add("systems", "#6d7dff", box, boxEdges, root);
    rail.scale.set(0.04, 9, 0.04);
    rail.position.set(x! - 3, 5, z! - 3);
    const dot = add("interface", "#ffc61a", box, boxEdges, root);
    dot.scale.setScalar(0.28);
    dot.position.set(x! - 3, 0, z! - 3);
    return { dot, offset: i / 3 };
  });

  let spread = 0.6, turn = 0, targetTurn = 0, frame = 0, visible = true, playing = true;
  let time = 0, last = 0, intro = 1;
  let focus: Layer | null = null;

  const targetSpread = () => {
    if (focus) return 0.95;
    const rect = host.getBoundingClientRect();
    return 0.6 + Math.min(1, Math.max(0, (80 - rect.top) / rect.height)) * 0.4;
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
    groups.forEach((g, i) => {
      g.position.y = lift(layers[i]!, spread) + Math.sin(time * 1.1 + i * 2) * 0.09 + intro * (2 + i * 4);
    });
    gears[0]!.rotation.y = time * 0.6;
    gears[1]!.rotation.y = -time * 0.9;
    pulses.forEach(({ dot, offset }) => {
      dot.position.y = 9 - ((time * 0.28 + offset) % 1) * 8;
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
    const halfH = Math.max(7.6, 5.2 / (w / h));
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
