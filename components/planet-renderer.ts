import {
  ACESFilmicToneMapping, DirectionalLight, HemisphereLight, Mesh,
  OrthographicCamera, Scene, WebGLRenderer, type MeshStandardMaterial,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export async function mountPlanet(host: HTMLDivElement, signal: AbortSignal) {
  const response = await fetch("/models/dusk-planet.glb", { signal });
  if (!response.ok) throw new Error("Could not load planet");
  const model = await new GLTFLoader().parseAsync(await response.arrayBuffer(), "");
  function releaseModel() {
    model.scene.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      object.geometry.dispose();
      const materials: MeshStandardMaterial[] = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of materials) {
        material.map?.dispose();
        material.dispose();
      }
    });
  }
  if (signal.aborted) { releaseModel(); return; }

  const canvas = document.createElement("canvas");
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "3D ringed planet. Drag or use the arrow keys to rotate.");
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!context) { releaseModel(); return; }
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio * 2, 3));
  renderer.toneMapping = ACESFilmicToneMapping;
  const scene = new Scene();
  scene.add(model.scene, new HemisphereLight(0xbcc9ee, 0x393451, 0.85));
  const sun = new DirectionalLight(0xd4d5f3, 1.65);
  sun.position.set(-3, 4, 3);
  const rim = new DirectionalLight(0x92a6e2, 0.9);
  rim.position.set(3, 2, -3);
  scene.add(sun, rim);

  const camera = new OrthographicCamera(-2.2, 2.2, 1.45, -1.45, 0.1, 20);
  let longitude = 0;
  let latitude = 0.38;
  function draw() {
    camera.position.set(7 * Math.sin(longitude) * Math.cos(latitude), 7 * Math.sin(latitude), 7 * Math.cos(longitude) * Math.cos(latitude));
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }
  function resize() {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.top = 2.2 * height / width;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    draw();
  }
  function turn(dx: number, dy: number) {
    longitude -= dx;
    latitude = Math.max(-1.35, Math.min(1.35, latitude + dy));
    draw();
  }

  let previous = { x: 0, y: 0 };
  canvas.onpointerdown = (event) => {
    if (event.button !== 0 || !event.isPrimary) return;
    canvas.setPointerCapture(event.pointerId);
    previous = { x: event.clientX, y: event.clientY };
  };
  canvas.onpointermove = (event) => {
    if (!canvas.hasPointerCapture(event.pointerId)) return;
    turn((event.clientX - previous.x) * 0.016, (event.clientY - previous.y) * 0.012);
    previous = { x: event.clientX, y: event.clientY };
  };
  canvas.onkeydown = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const turns: Record<string, [number, number]> = {
      ArrowLeft: [-0.18, 0], ArrowRight: [0.18, 0], ArrowUp: [0, 0.13], ArrowDown: [0, -0.13],
    };
    if (!Object.hasOwn(turns, event.key)) return;
    event.preventDefault();
    turn(...turns[event.key]);
  };

  let disposed = false;
  function dispose() {
    if (disposed) return;
    disposed = true;
    observer.disconnect();
    canvas.remove();
    delete host.dataset.ready;
    renderer.dispose();
    renderer.forceContextLoss();
    releaseModel();
  }
  const observer = new ResizeObserver(resize);
  canvas.addEventListener("webglcontextlost", dispose, { once: true, signal });
  signal.addEventListener("abort", dispose, { once: true });
  resize();
  host.append(canvas);
  host.dataset.ready = "true";
  observer.observe(host);
}
