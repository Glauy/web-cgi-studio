import type { SceneFactory, SceneId } from '../../shared/types/experience';
import { createTigerScene } from '../../compositions/tiger';
import { createFlowerScene } from '../../compositions/flower';
import { createTreeScene } from '../../compositions/tree';

export const sceneFactories: Record<SceneId, SceneFactory> = {
  tiger: createTigerScene,
  flower: createFlowerScene,
  tree: createTreeScene,
};
