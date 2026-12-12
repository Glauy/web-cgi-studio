import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { SceneId } from '../../shared/types/experience';

export function createOrbitControls(camera: THREE.PerspectiveCamera, canvas: HTMLCanvasElement, sceneId: SceneId): OrbitControls {
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.045;
  controls.enablePan = false;
  controls.minDistance = sceneId === 'tree' ? 8 : 6;
  controls.maxDistance = sceneId === 'tree' ? 25 : 20;
  controls.maxPolarAngle = Math.PI * 0.78;
  controls.minPolarAngle = Math.PI * 0.22;
  return controls;
}
