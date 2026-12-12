import type * as THREE from 'three';

export type SceneId = 'tiger' | 'flower' | 'tree';

export interface SceneControls {
  motion: number;
  energy: number;
}

export interface SceneExperience {
  update: (delta: number, elapsed: number) => void;
  setControls: (controls: SceneControls) => void;
  dispose: () => void;
}

export interface SceneContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  reducedMotion: boolean;
}

export interface SceneFactory {
  (context: SceneContext): Promise<SceneExperience> | SceneExperience;
}
