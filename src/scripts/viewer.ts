import { Box3, PerspectiveCamera, Sphere } from 'three';
import { createStage, loadModel } from './stage';

export async function mountViewer(host: HTMLElement, url: string, label: string) {
  const model = await loadModel(url);

  // Center the model and scale it to a radius of 1, whatever its units are.
  const { center, radius } = new Box3().setFromObject(model).getBoundingSphere(new Sphere());
  model.scale.multiplyScalar(1 / radius);
  model.position.sub(center).divideScalar(radius);

  const camera = new PerspectiveCamera(30, 1, 0.01, 50);
  camera.position.set(0.95, 1.95, 2.1);

  const stage = createStage(host, {
    camera,
    label,
    resize(width, height) {
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    },
  });
  stage.scene.add(model);
  stage.controls.target.y = -0.1;
  stage.start();
}
