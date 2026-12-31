import {
  BoxGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  Group,
  type Material,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  type Object3D,
  OrthographicCamera,
  TubeGeometry,
  Vector3,
} from 'three';
import { accent } from './parts';
import { calm, createStage, layBench, loadModel, sunlight } from './stage';

// Everything here uses the CAD model's own frame, in metres: x to the right,
// y from the front edge to the back, z up from the table.
type P = [x: number, y: number, z: number];

const paint = (color: string, roughness = 0.55, metalness = 0) => new MeshStandardMaterial({ color, roughness, metalness });
const colors = {
  panel: new MeshStandardMaterial({ color: '#86aec2', roughness: 0.15, transparent: true, opacity: 0.5 }),
  rail: accent,
  body: paint('#2a2f33'), key: paint('#454c51'), box: paint('#363d42', 0.4), glass: paint('#0e1113', 0.12),
  board: paint('#1d7a48'), socket: paint('#e6dfca'), red: paint('#c8281e'), steel: paint('#c3cace', 0.3, 0.7),
  hinge: paint('#f0a27c'), pad: paint('#d8cfb4', 0.95), grip: paint('#24292c', 0.7),
};

function block(size: P, at: P, material: Material) {
  const mesh = new Mesh(new BoxGeometry(...size), material);
  mesh.position.set(...at);
  return mesh;
}

function group(...children: Object3D[]) {
  const g = new Group();
  g.add(...children);
  return g;
}

function keyboard() {
  const g = group(block([0.285, 0.12, 0.012], [0, 0, -0.0025], colors.body));
  const pitch = 0.0184;
  // Key widths per row, front to back, in units of one key. Each row adds up to 15.
  const rows = [
    [1, 1, 1, 1, 6, 1, 1, 1, 1, 1], [2, ...Array(10).fill(1), 1, 1, 1], [1.75, ...Array(11).fill(1), 2.25],
    [1.5, ...Array(12).fill(1), 1.5], [...Array(13).fill(1), 2], Array(15).fill(1),
  ];
  rows.forEach((row, r) => {
    let x = -7.5;
    for (const width of row) {
      g.add(block([width * pitch - 0.0026, 0.0142, 0.005], [(x + width / 2) * pitch, -0.05 + r * 0.0168, 0.006], colors.key));
      x += width;
    }
  });
  return g;
}

const touchscreen = () =>
  group(block([0.06, 0.0934, 0.0016], [0, 0, -0.001], colors.board), block([0.057, 0.085, 0.005], [0, 0, 0.003], colors.glass));

const displayDriver = () =>
  group(
    block([0.075, 0.057, 0.0016], [0, 0, -0.004], colors.board),
    block([0.03, 0.006, 0.005], [0.005, 0.022, 0], colors.socket),
    block([0.006, 0.022, 0.006], [-0.032, -0.008, 0], colors.socket),
    block([0.006, 0.014, 0.006], [0.031, 0.006, 0], colors.red),
    block([0.012, 0.012, 0.002], [-0.004, -0.006, -0.002], colors.body),
  );

function handle() {
  const x = 0.05125;
  const points: P[] = [
    [-x, -0.004, 0.012], [-x, -0.022, 0.012], [-x + 0.004, -0.044, 0.012], [-x + 0.02, -0.055, 0.012],
    [x - 0.02, -0.055, 0.012], [x - 0.004, -0.044, 0.012], [x, -0.022, 0.012], [x, -0.004, 0.012],
  ];
  const path = new CatmullRomCurve3(points.map((p) => new Vector3(...p)), false, 'centripetal');
  return group(
    new Mesh(new TubeGeometry(path, 96, 0.0065, 16), colors.grip),
    block([0.044, 0.0015, 0.023], [-x, -0.0014, 0.012], colors.steel),
    block([0.044, 0.0015, 0.023], [x, -0.0014, 0.012], colors.steel),
  );
}

// Holes in the panel, from the CAD's drill map. The lap joints take the longer screws.
const SCREWS: [x: number, y: number, length: number][] = [
  [-0.145, 0.00636, 0.008], [-0.08, 0.00636, 0.008], [-0.00875, 0.00636, 0.016], [0.00875, 0.00636, 0.016],
  [0.08, 0.00636, 0.008], [0.145, 0.00636, 0.008], [0.16764, 0.01236, 0.008], [-0.16764, 0.1387, 0.008],
  [0.16764, 0.15, 0.008], [-0.16764, 0.199, 0.008], [-0.16764, 0.21764, 0.008], [0.16764, 0.21764, 0.008],
  [0.02625, 0.22314, 0.016], [0.04375, 0.22314, 0.016],
];

function screws() {
  const g = new Group();
  for (const [x, y, length] of SCREWS) {
    const head = new Mesh(new CylinderGeometry(0.0022, 0.0029, 0.0018, 20), colors.steel);
    const shank = new Mesh(new CylinderGeometry(0.0015, 0.0015, length, 12), colors.steel);
    head.position.set(x, y, -0.0009);
    shank.position.set(x, y, length / 2);
    head.rotation.x = shank.rotation.x = Math.PI / 2;
    g.add(head, shank);
  }
  return g;
}

const LIFT = 0.075;
const RAISE = 0.05; // the last step lifts everything to show the screws underneath

// How far each part moves in steps 1 to 3.
const MOVES: Record<string, [P?, P?, P?]> = {
  keyboard: [[0, 0, LIFT]], touchscreen: [[0, 0, LIFT]],
  hub2: [[0, 0, LIFT]], edp_driver: [[0, 0, LIFT]], mst_hub: [[0, 0, LIFT]],
  kb_velcro: [[0, 0, 0.02]],
  wall_front_L: [, [-0.022, -0.05, 0]], wall_front_R: [, [0.022, -0.05, 0]],
  wall_rear_L: [, [-0.022, 0.085, 0]], wall_rear_R: [, [0.022, 0.085, 0]],
  wall_left: [, [-0.05, 0, 0]], wall_right: [, [0.05, 0, 0]],
  port_cap: [, [-0.05, 0, 0], [0.004, 0, 0.035]],
  hinge_L: [, [-0.022, 0.085, 0], [0, 0.035, 0]], hinge_R: [, [0.022, 0.085, 0], [0, 0.035, 0]],
  handle: [, [0, -0.05, 0], [0, -0.035, 0]],
  screws: [, , [0, 0, -0.024]],
};

// `lift` is how far the label floats above its part, in pixels; negative hangs below.
const LABELS: { step: number; part: string; text: string; lift: number; at?: P }[] = [
  { step: 1, part: 'keyboard', text: 'Keyboard', lift: 0 },
  { step: 1, part: 'touchscreen', text: 'Touchscreen', lift: -60 },
  { step: 1, part: 'hub2', text: 'USB hub', lift: 38 },
  { step: 1, part: 'edp_driver', text: 'Display driver', lift: 62 },
  { step: 1, part: 'mst_hub', text: 'DisplayPort hub', lift: 38 },
  { step: 2, part: 'wall_front_L', text: 'Lap joint', lift: -34, at: [0.004, 0.006, 0.012] },
  { step: 2, part: 'wall_rear_L', text: 'Lap joint', lift: 34, at: [0.045, 0.228, 0.014] },
  { step: 2, part: 'wall_left', text: 'Inputs', lift: 40, at: [-0.172, 0.17, 0.02] },
  { step: 2, part: 'base_plate', text: 'Polycarbonate panel', lift: -62, at: [0.12, 0.012, 0.002] },
  { step: 3, part: 'port_cap', text: 'Input clamp', lift: 36 },
  { step: 3, part: 'hinge_L', text: 'Hinge', lift: 28 },
  { step: 3, part: 'hinge_R', text: 'Hinge', lift: 28 },
  { step: 3, part: 'handle', text: 'Handle', lift: -30, at: [0, -0.06, 0.012] },
  { step: 3, part: 'screws', text: 'M3 screws', lift: -48, at: [0.08, 0.00636, 0] },
];

// The cyberdeck base coming apart. `progress` runs from 0 to 3 as the page scrolls.
export async function mountExploded(host: HTMLElement, progress: () => number) {
  const model = await loadModel('/models/chassis.glb');
  const root = model.getObjectByName('lower_chassis')!;

  const recolor = (names: string[], material: Material) =>
    names.forEach((name) => root.getObjectByName(name)!.traverse((o) => o instanceof Mesh && (o.material = material)));
  recolor(['wall_front_L', 'wall_front_R', 'wall_rear_L', 'wall_rear_R', 'wall_left', 'wall_right'], colors.rail);
  recolor(['hinge_L', 'hinge_R', 'port_cap'], colors.hinge);
  recolor(['hub2', 'mst_hub'], colors.box);
  recolor(['base_plate'], colors.panel);
  recolor(['kb_velcro'], colors.pad);

  // The CAD only has plain blocks for bought parts, so swap in recognizable ones.
  const swap = (name: string, part: Object3D, at?: P) => {
    const old = root.getObjectByName(name);
    if (at) part.position.set(...at);
    else if (old) part.position.copy(old.position);
    old?.removeFromParent();
    part.name = name;
    root.add(part);
  };
  swap('keyboard', keyboard());
  swap('touchscreen', touchscreen());
  swap('edp_driver', displayDriver());
  swap('handle', handle(), [0, 0, 0]);
  swap('screws', screws());

  root.traverse((o) => {
    if (o instanceof Mesh) {
      o.receiveShadow = true;
      o.castShadow = o.material !== colors.panel;
    }
  });

  const parts = Object.entries(MOVES).map(([name, moves]) => {
    const object = root.getObjectByName(name)!;
    return { object, home: object.position.clone(), moves: moves.map((m) => m && new Vector3(...m)) };
  });

  const labels = LABELS.map(({ step, part, text, lift, at }) => {
    const object = root.getObjectByName(part)!;
    const element = document.createElement('span');
    element.className = 'label';
    element.textContent = text;
    element.style.setProperty('--line', `${Math.abs(lift)}px`);
    element.classList.toggle('below', lift < 0);
    element.ariaHidden = 'true'; // the canvas description covers these
    host.append(element);
    // Where the label sits, relative to the part's own position.
    const offset = at ? new Vector3(...at).sub(object.position) : new Vector3();
    return { step, object, element, offset, lift };
  });

  const SCALE = 17;
  const holder = new Group();
  holder.scale.setScalar(SCALE);
  model.position.z = 0.115; // centered front to back
  holder.add(model);

  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 80);
  let at = progress();
  let width = 1;
  let height = 1;
  const point = new Vector3();

  const sun = sunlight(6.5, 6.5);
  sun.position.set(-3, 9, 3.5);

  const stage = createStage(host, {
    camera,
    draggable: false,
    label: 'The cyberdeck base coming apart: electronics and keyboard lift out, the printed rails separate from a clear panel, then the hinges, handle and screws come away.',
    resize(w, h) {
      width = w;
      height = h;
    },
    tick(_, delta) {
      at = calm.matches ? progress() : MathUtils.damp(at, progress(), 6, delta);
      const stepped = (i: number) => MathUtils.clamp(at - i, 0, 1);

      for (const { object, home, moves } of parts) {
        object.position.copy(home);
        moves.forEach((move, i) => move && object.position.addScaledVector(move, stepped(i)));
      }
      holder.position.y = stepped(2) * RAISE * SCALE;

      // Turn a little and zoom out as the parts spread.
      const turn = MathUtils.lerp(0.45, 0.2, at / 3);
      const spread = Math.min(at, 2) / 2;
      const middle = MathUtils.lerp(0.1, 0.55, spread);
      camera.position.set(Math.sin(turn) * 9, 8.5 + middle, Math.cos(turn) * 9);
      camera.lookAt(0, middle, 0);
      const across = Math.max(MathUtils.lerp(7.8, 9.4, spread), (MathUtils.lerp(5.6, 8.2, spread) * width) / height);
      camera.right = across / 2;
      camera.left = -camera.right;
      camera.top = (camera.right * height) / width;
      camera.bottom = -camera.top;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      holder.updateMatrixWorld();

      for (const { step, object, element, offset, lift } of labels) {
        const on = Math.abs(at - step) < 0.15;
        element.classList.toggle('on', on);
        if (!on) continue;
        point.copy(object.position).add(offset);
        root.localToWorld(point).project(camera);
        element.style.transform = `translate(${((point.x + 1) / 2) * width}px, ${((1 - point.y) / 2) * height - lift}px) translate(-50%, -50%)`;
      }
    },
  });

  layBench(stage, sun, 40);
  stage.scene.add(holder);
  stage.start();
}
