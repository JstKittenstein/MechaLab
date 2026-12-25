import {
  AmbientLight, BoxGeometry, DirectionalLight, EdgesGeometry, Group, LineBasicMaterial,
  LineSegments, Mesh, MeshLambertMaterial, OrthographicCamera, Scene, WebGLRenderer,
} from "three";
import { blocks, layerColor, lift, type Layer } from "./geometry";

export type AssemblyScene = {
  setFocus: (layer: Layer | null) => void;
  dispose: () => void;
};

/** Renders only while something is still moving; idle and off-screen cost nothing. */
export function createScene(host: HTMLElement, onLost: () => void): AssemblyScene {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.domElement.setAttribute("aria-hidden", "true");
  Object.assign(renderer.domElement.style, { position: "absolute", inset: "0", width: "100%", height: "100%" });
  host.appendChild(renderer.domElement);
  // GPU reset or memory pressure: hand back to the static drawing.
  const lost = () => onLost();
  renderer.domElement.addEventListener("webglcontextlost", lost);

  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  camera.position.set(40, 44, 40); // true isometric, same projection as the SVG
  camera.lookAt(0, 4, 0);
  scene.add(new AmbientLight(0xffffff, 1.8));
  const sun = new DirectionalLight(0xffffff, 1.8);
  sun.position.set(6, 9, 2.5);
  scene.add(sun);

  const root = new Group();
  scene.add(root);
  const edge = new LineBasicMaterial({ color: "#12151a" });
  const geometries: { dispose: () => void }[] = [];
  const parts = blocks.map((k, i) => {
    const box = new BoxGeometry(k.w, k.h, k.d);
    const lines = new EdgesGeometry(box);
    const material = new MeshLambertMaterial({
      color: layerColor[k.layer], polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
    });
    geometries.push(box, lines, material);
    const mesh = new Mesh(box, material);
    mesh.add(new LineSegments(lines, edge));
    mesh.position.set(k.x + k.w / 2 - 3, 0, k.z + k.d / 2 - 3);
    root.add(mesh);
    // `drop` is the one-off assembly on load: later blocks start higher.
    return { k, mesh, material, drop: 3 + i * 0.5 };
  });

  let spread = 0.15, turn = 0, targetTurn = 0, frame = 0, visible = true;
  let focus: Layer | null = null;

  const scrollSpread = () => {
    const rect = host.getBoundingClientRect();
    return 0.15 + Math.min(1, Math.max(0, (80 - rect.top) / rect.height)) * 0.85;
  };

  const draw = () => {
    frame = 0;
    if (!visible) return;
    const target = focus ? 0.8 : scrollSpread();
    spread += (target - spread) * 0.1;
    turn += (targetTurn - turn) * 0.08;
    root.rotation.y = turn;
    let moving = Math.abs(target - spread) > 0.002 || Math.abs(targetTurn - turn) > 0.001;
    for (const part of parts) {
      part.drop *= 0.9;
      if (part.drop > 0.005) moving = true;
      else part.drop = 0;
      part.mesh.position.y = part.k.y + part.k.h / 2 + lift(part.k.layer, spread) + part.drop;
      part.material.color.set(!focus || focus === part.k.layer ? layerColor[part.k.layer] : "#d5d8d2");
    }
    renderer.render(scene, camera);
    if (moving) invalidate();
  };
  const invalidate = () => { if (!frame) frame = requestAnimationFrame(draw); };

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    // Keep the whole assembly (about 11 wide, 15 tall) inside any aspect ratio.
    const halfH = Math.max(7.8, 5.8 / (w / h));
    const halfW = halfH * (w / h);
    Object.assign(camera, { left: -halfW, right: halfW, top: halfH, bottom: -halfH });
    camera.updateProjectionMatrix();
    invalidate();
  };

  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    targetTurn = (e.clientX / window.innerWidth - 0.5) * 0.5;
    invalidate();
  };

  const ro = new ResizeObserver(resize);
  ro.observe(host);
  const io = new IntersectionObserver(([entry]) => { visible = !!entry?.isIntersecting; invalidate(); });
  io.observe(host);
  window.addEventListener("scroll", invalidate, { passive: true });
  window.addEventListener("pointermove", onPointer, { passive: true });
  resize();

  return {
    setFocus: (layer) => { focus = layer; invalidate(); },
    dispose: () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", invalidate);
      window.removeEventListener("pointermove", onPointer);
      geometries.forEach((g) => g.dispose());
      edge.dispose();
      renderer.domElement.removeEventListener("webglcontextlost", lost);
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
