// Pieces shared by the 3D scenes.
import {
  Box3,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  type Material,
  Mesh,
  MeshStandardMaterial,
  type Object3D,
  Quaternion,
  Shape,
  Vector2,
  Vector3,
} from 'three';
import { calm } from './stage';

export const ink = new MeshStandardMaterial({ roughness: 0.5 });
export const plateMaterial = new MeshStandardMaterial({ roughness: 0.25, transparent: true, opacity: 0.5 });
export const accent = new MeshStandardMaterial({ color: '#e2500f', roughness: 0.45 });

const scheme = matchMedia('(prefers-color-scheme: dark)');

function recolor() {
  const dark = scheme.matches;
  ink.color.set(dark ? '#d9dee0' : '#24282b');
  plateMaterial.color.set(dark ? '#596269' : '#f7fafb');
}

export function applyTheme() {
  recolor();
  scheme.addEventListener('change', recolor);
}

export function rod(a: Vector3, b: Vector3, radius: number, material: Material) {
  const mesh = new Mesh(new CylinderGeometry(radius, radius, a.distanceTo(b), 8), material);
  mesh.position.lerpVectors(a, b, 0.5);
  mesh.quaternion.copy(
    new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), b.clone().sub(a).normalize()),
  );
  return mesh;
}

// A real model, centered on its layer and scaled to a given width.
export function fitted(model: Object3D, width: number) {
  const box = new Box3().setFromObject(model);
  const size = box.getSize(new Vector3());
  const center = box.getCenter(new Vector3());
  const scale = width / Math.max(size.x, size.z);
  const group = new Group();
  model.position.sub(center);
  group.add(model);
  group.scale.setScalar(scale);
  if (size.z > size.x) group.rotation.y = Math.PI / 2;
  return group;
}

// Pressure zones of the step sensor's insole, heel at -x and toes at +x.
export const INSOLE_ZONES: [x: number, z: number][] = [
  [-1.4, -0.24], [-1.4, 0.24], [-1.0, -0.3], [-1.0, 0.22], [-0.5, 0.3], [-0.1, 0.36],
  [0.3, 0.46], [0.36, 0.02], [0.72, 0.5], [0.76, 0.08], [0.76, -0.36], [1.12, 0.42],
  [1.16, 0.04], [1.16, -0.38], [1.5, -0.12], [1.5, -0.52],
];

export function insoleSole(material: Material) {
  const outline = new Shape();
  outline.moveTo(-1.78, 0);
  outline.splineThru(
    [
      [-1.62, 0.44], [-1.1, 0.52], [-0.4, 0.62], [0.3, 0.76], [0.85, 0.78], [1.3, 0.6], [1.62, 0.22],
      [1.8, -0.3], [1.62, -0.74], [1.2, -0.7], [0.7, -0.62], [0.1, -0.34], [-0.6, -0.26], [-1.2, -0.54],
      [-1.62, -0.42], [-1.78, 0],
    ].map(([x, y]) => new Vector2(x, y)),
  );
  const sole = new Mesh(new ExtrudeGeometry(outline, { depth: 0.05, bevelEnabled: false }), material);
  sole.rotation.x = Math.PI / 2; // lies flat, with the shape's y along z
  sole.position.y = 0.05;
  return sole;
}

// Pressure from 0 to 1 at a point along the foot, as a step rolls from heel to toe.
export function footstep(x: number, seconds: number) {
  const front = calm.matches ? 0.9 : ((seconds * 0.9) % 2.4) * 2 - 2.2;
  return Math.exp(-(((x - front) / 0.55) ** 2));
}
