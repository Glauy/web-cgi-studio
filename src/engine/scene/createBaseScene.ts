import * as THREE from 'three';

export function createBaseScene(): THREE.Scene {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060910);
  scene.fog = new THREE.FogExp2(0x060910, 0.018);
  return scene;
}
