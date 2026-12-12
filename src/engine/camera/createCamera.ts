import * as THREE from 'three';
import type { SceneId } from '../../shared/types/experience';

const CAMERA_DISTANCE: Record<SceneId, number> = {
  tiger: 13.2,
  flower: 11.8,
  tree: 15.2,
};

export function createCamera(host: HTMLElement, sceneId: SceneId): THREE.PerspectiveCamera {
  const camera = new THREE.PerspectiveCamera(38, Math.max(1, host.clientWidth) / Math.max(1, host.clientHeight), 0.1, 100);
  camera.position.set(0, 0.12, CAMERA_DISTANCE[sceneId]);
  camera.lookAt(0, 0, 0);
  return camera;
}
