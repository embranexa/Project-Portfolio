import {
  ACESFilmicToneMapping,
  type Camera,
  DirectionalLight,
  Mesh,
  Object3D,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShadowMaterial,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const calm = matchMedia('(prefers-reduced-motion: reduce)');

export async function loadModel(url: string): Promise<Object3D> {
  return (await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url)).scene;
}

interface Options {
  camera: Camera;
  label: string;
  resize: (width: number, height: number) => void;
  tick?: (seconds: number, delta: number) => void;
  draggable?: boolean;
}

// A transparent scene that only draws while it's on screen. Turns slowly and can be
// dragged, unless draggable is false.
export function createStage(host: HTMLElement, { camera, label, resize, tick, draggable = true }: Options) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = ACESFilmicToneMapping;

  const scene = new Scene();
  scene.environment = new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

  const canvas = renderer.domElement;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', label);

  const controls = new OrbitControls(camera, draggable ? canvas : null);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.enableZoom = false; // keep the page scrollable over the scene
  controls.autoRotateSpeed = 1;
  controls.autoRotate = draggable && !calm.matches;
  controls.addEventListener('start', () => (controls.autoRotate = false));
  if (draggable) canvas.style.touchAction = 'pan-y'; // sideways drags turn it, vertical ones scroll the page

  let last = performance.now();
  const frame = () => {
    const now = performance.now();
    tick?.(now / 1000, Math.min((now - last) / 1000, 0.1));
    last = now;
    if (draggable) controls.update();
    renderer.render(scene, camera);
  };

  const start = () => {
    const fit = () => {
      const { clientWidth: w, clientHeight: h } = host;
      if (!w || !h) return;
      resize(w, h);
      renderer.setSize(w, h);
      frame();
    };
    fit();
    host.append(canvas);
    new ResizeObserver(fit).observe(host);
    new IntersectionObserver((entries) => {
      // Several changes can arrive at once; only the latest counts.
      renderer.setAnimationLoop(entries.at(-1)!.isIntersecting ? frame : null);
    }).observe(host);
  };

  return { renderer, scene, controls, canvas, start };
}

// Light for the workbench scenes, casting shadows over the given half width and depth.
export function sunlight(width: number, depth: number) {
  const sun = new DirectionalLight('#ffffff', 1.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -width, right: width, top: depth, bottom: -depth, near: 1, far: 20 });
  return sun;
}

// An invisible bench top that only shows shadows.
export function layBench({ scene, renderer }: ReturnType<typeof createStage>, sun: DirectionalLight, width: number) {
  scene.environmentIntensity = 0.55;
  renderer.shadowMap.enabled = true;
  const ground = new Mesh(new PlaneGeometry(width, 30), new ShadowMaterial({ opacity: 0.28 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(sun, sun.target, ground);
  return ground;
}
