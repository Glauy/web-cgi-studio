import { createBloomComposer } from '../../postprocessing/composers/createBloomComposer';
import type { SceneControls, SceneExperience, SceneFactory, SceneId } from '../../shared/types/experience';
import { createBaseScene } from '../scene/createBaseScene';
import { createRenderer } from '../renderer/createRenderer';
import { createCamera } from '../camera/createCamera';
import { createOrbitControls } from '../controls/createOrbitControls';

export interface RuntimeHandle {
  dispose: () => void;
  setControls: (controls: SceneControls) => void;
  setPaused: (paused: boolean) => void;
  setAutoRotate: (enabled: boolean) => void;
}

export async function createRuntime(
  host: HTMLElement,
  sceneId: SceneId,
  factory: SceneFactory,
  onStats?: (fps: number) => void,
): Promise<RuntimeHandle> {
  const scene = createBaseScene();
  const camera = createCamera(host, sceneId);
  const renderer = createRenderer(host);
  const controls = createOrbitControls(camera, renderer.domElement, sceneId);
  const composer = createBloomComposer(renderer, scene, camera, host.clientWidth, host.clientHeight, sceneId);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let experience: SceneExperience;
  try {
    experience = await factory({ scene, camera, renderer, reducedMotion });
  } catch (error) {
    controls.dispose();
    composer.dispose();
    renderer.dispose();
    renderer.domElement.remove();
    throw error;
  }

  let disposed = false;
  let paused = false;
  let lastTime = performance.now();
  let elapsed = 0;
  let fpsWindowStart = lastTime;
  let frameCount = 0;

  const resizeObserver = new ResizeObserver(() => {
    if (disposed) return;
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    composer.setSize(width, height);
  });
  resizeObserver.observe(host);

  const tick = (now: number) => {
    if (disposed) return;
    requestAnimationFrame(tick);
    const delta = Math.min((now - lastTime) / 1000, 0.04);
    lastTime = now;
    if (!paused) {
      elapsed += delta;
      experience.update(reducedMotion ? 0.001 : delta, elapsed);
    }
    controls.update();
    composer.render();
    frameCount += 1;
    if (now - fpsWindowStart >= 650) {
      onStats?.(Math.round((frameCount * 1000) / (now - fpsWindowStart)));
      frameCount = 0;
      fpsWindowStart = now;
    }
  };
  requestAnimationFrame(tick);

  return {
    dispose: () => {
      if (disposed) return;
      disposed = true;
      resizeObserver.disconnect();
      experience.dispose();
      controls.dispose();
      composer.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
    setControls: (next) => experience.setControls(next),
    setPaused: (next) => { paused = next; },
    setAutoRotate: (enabled) => {
      controls.autoRotate = enabled;
      controls.autoRotateSpeed = 0.42;
    },
  };
}
