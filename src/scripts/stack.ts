import {
  BoxGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  InstancedMesh,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  OrthographicCamera,
  Raycaster,
  SphereGeometry,
  Vector2,
  Vector3,
} from 'three';
import { peaks } from '../data/peaks';
import { INSOLE_ZONES, accent, applyTheme, fitted, footstep, ink, insoleSole, plateMaterial, rod } from './parts';
import { calm, createStage, loadModel } from './stage';

const WIDTH = 3.6;
const DEPTH = 2.3;
const GAP = 0.78; // between layers
const SPREAD = 0.46; // extra room around the active layer

const plate = () => new Mesh(new BoxGeometry(WIDTH, 0.05, DEPTH), plateMaterial);

type Tick = (seconds: number) => void;
interface Built {
  object: Object3D;
  tick?: Tick;
}

// The 16 zones of the step sensor's insole, lit by a footstep rolling heel to toe.
function insole(): Built {
  const object = new Group();
  object.add(insoleSole(plateMaterial));
  const pads = INSOLE_ZONES.map(([x, z]) => {
    const material = new MeshStandardMaterial({ roughness: 0.4 });
    const pad = new Mesh(new CylinderGeometry(0.15, 0.15, 0.07, 28), material);
    pad.position.set(x, 0.06, z);
    pad.scale.set(1.15, 1, 0.95);
    object.add(pad);
    return { pad, x, material };
  });
  const tick: Tick = (t) => {
    for (const { pad, x, material } of pads) {
      const pressure = footstep(x, t);
      material.color.lerpColors(ink.color, accent.color, pressure);
      pad.position.y = 0.065 - pressure * 0.025;
    }
  };
  return { object, tick };
}

// The 21 points a hand tracking model finds, joined up as it draws them.
function hand(): Built {
  const object = new Group();
  object.add(plate());
  const flat: [number, number][] = [
    [-1.35, 0], [-1.0, 0.36], [-0.62, 0.62], [-0.3, 0.8], [0.0, 0.94],
    [0.05, 0.36], [0.6, 0.46], [0.95, 0.51], [1.25, 0.55],
    [0.12, 0.06], [0.74, 0.1], [1.12, 0.12], [1.46, 0.13],
    [0.06, -0.24], [0.62, -0.28], [0.98, -0.3], [1.28, -0.31],
    [-0.06, -0.52], [0.36, -0.62], [0.63, -0.67], [0.88, -0.71],
  ];
  const points = flat.map(([x, z]) => new Vector3(x, 0.12, z));
  const bones: [number, number][] = [[0, 1], [0, 5], [0, 17], [5, 9], [9, 13], [13, 17]];
  for (const base of [1, 5, 9, 13, 17]) for (let i = 0; i < 3; i++) bones.push([base + i, base + i + 1]);
  for (const [a, b] of bones) object.add(rod(points[a], points[b], 0.022, ink));
  const joint = new SphereGeometry(0.065, 20, 14);
  for (const point of points) {
    const mesh = new Mesh(joint, accent);
    mesh.position.copy(point);
    object.add(mesh);
  }
  return { object };
}

function bars(): Built {
  const object = new Group();
  object.add(plate());
  const columns = peaks[0].length;
  const mesh = new InstancedMesh(new BoxGeometry(0.07, 1, 0.28), ink, peaks.length * columns);
  const matrix = new Object3D();
  peaks.forEach((row, r) =>
    row.forEach((value, c) => {
      const height = 0.02 + value * 0.42;
      matrix.position.set(((c + 0.5) / columns - 0.5) * (WIDTH - 0.3), 0.025 + height / 2, (r - 1.5) * 0.5);
      matrix.scale.set(1, height, 1);
      matrix.updateMatrix();
      mesh.setMatrixAt(r * columns + c, matrix.matrix);
    }),
  );
  object.add(mesh);
  return { object };
}

// Nodes and wires, with signals running along them.
function nodes(): Built {
  const object = new Group();
  object.add(plate());
  const at: [number, number][] = [[-1.4, -0.65], [-1.4, 0.6], [-0.45, 0], [0.5, -0.65], [0.5, 0.6], [1.4, 0]];
  const wires = [[0, 2], [1, 2], [2, 3], [2, 4], [3, 5], [4, 5]];
  const points = at.map(([x, z]) => new Vector3(x, 0.12, z));
  const box = new BoxGeometry(0.52, 0.18, 0.36);
  for (const point of points) {
    const mesh = new Mesh(box, ink);
    mesh.position.copy(point);
    object.add(mesh);
  }
  const signals = wires.map(([a, b]) => {
    object.add(rod(points[a], points[b], 0.018, ink));
    const signal = new Mesh(new SphereGeometry(0.055, 16, 12), accent);
    object.add(signal);
    return { signal, a: points[a], b: points[b], offset: a * 0.31 };
  });
  const tick: Tick = (t) => {
    for (const { signal, a, b, offset } of signals) {
      signal.position.lerpVectors(a, b, calm.matches ? 0.5 : (t * 0.45 + offset) % 1);
    }
  };
  return { object, tick };
}

export async function mountStack(host: HTMLElement, ids: string[], onPick: (id: string) => void) {
  const [chassis, hub, pod] = await Promise.all(
    ['chassis', 'unit_hub', 'unit_pod'].map((name) => loadModel(`/models/${name}.glb`)),
  );
  applyTheme();

  const built: Record<string, Built> = {
    people: insole(),
    ai: hand(),
    data: bars(),
    software: nodes(),
    embedded: { object: fitted(pod, 2.5) },
    electrical: { object: fitted(hub, 2.8) },
    mechanical: { object: fitted(chassis, WIDTH) },
  };

  const hitGeometry = new BoxGeometry(WIDTH, 0.5, DEPTH);
  const hitMaterial = new MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true });
  const middle = (ids.length - 1) / 2;
  let active = 0;
  const targetY = (i: number) => (middle - i) * GAP + Math.sign(active - i) * SPREAD;

  const layers = ids.map((id, i) => {
    const group = new Group();
    group.add(built[id].object);
    // Marks the active layer: four bars around its edge.
    const frame = new Group();
    for (const side of [-1, 1]) {
      const long = new Mesh(new BoxGeometry(WIDTH + 0.24, 0.05, 0.05), accent);
      long.position.z = (side * (DEPTH + 0.19)) / 2;
      const short = new Mesh(new BoxGeometry(0.05, 0.05, DEPTH + 0.24), accent);
      short.position.x = (side * (WIDTH + 0.19)) / 2;
      frame.add(long, short);
    }
    group.add(frame);
    const hit = new Mesh(hitGeometry, hitMaterial);
    hit.userData.id = id;
    group.add(hit);
    group.position.y = targetY(i);
    return { group, frame, hit, tick: built[id].tick };
  });

  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 60);
  camera.position.set(9, 8.2, 12);

  const stage = createStage(host, {
    camera,
    label: 'Seven stacked layers, from a mechanical chassis at the bottom to a pressure-sensing insole at the top. Drag to turn.',
    resize(width, height) {
      const view = Math.max(7.4, (4.7 * height) / width);
      camera.top = view / 2;
      camera.bottom = -view / 2;
      camera.right = (view / 2) * (width / height);
      camera.left = -camera.right;
      camera.updateProjectionMatrix();
    },
    tick(seconds, delta) {
      layers.forEach(({ group, frame, tick }, i) => {
        const y = targetY(i);
        group.position.y = calm.matches ? y : MathUtils.damp(group.position.y, y, 7, delta);
        frame.visible = i === active;
        tick?.(seconds);
      });
    },
  });
  const sun = new DirectionalLight(new Color('#ffffff'), 1.6);
  sun.position.set(4, 9, 6);
  stage.scene.add(sun, ...layers.map((l) => l.group));
  stage.controls.autoRotateSpeed = 0.7;
  stage.controls.minPolarAngle = 0.75;
  stage.controls.maxPolarAngle = 1.3;

  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const pick = (event: PointerEvent) => {
    const box = stage.canvas.getBoundingClientRect();
    pointer.set(
      ((event.clientX - box.left) / box.width) * 2 - 1,
      1 - ((event.clientY - box.top) / box.height) * 2,
    );
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(layers.map((l) => l.hit))[0];
    if (hit) onPick(hit.object.userData.id);
  };
  // Hover with a mouse, tap with a finger. Dragging only turns the stack.
  stage.canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !e.buttons) pick(e);
  });
  let down = { x: 0, y: 0 };
  stage.canvas.addEventListener('pointerdown', (e) => (down = { x: e.clientX, y: e.clientY }));
  stage.canvas.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) pick(e);
  });

  stage.start();
  return (id: string) => {
    active = ids.indexOf(id);
  };
}
