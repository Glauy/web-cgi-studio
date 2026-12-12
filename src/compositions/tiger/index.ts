import * as THREE from 'three';
import type { SceneContext, SceneExperience, SceneFactory } from '../../shared/types/experience';
import { sampleImageToPoints } from '../../sources/image/sampleSvgToPoints';
import { createParticleCloud } from '../../rendering/particles/createParticleCloud';
import { createStarField } from '../../rendering/particles/createStarField';
import { createBeam } from '../../rendering/beams/createBeam';
import { disposeObject3D } from '../../shared/utils/dispose';
import { mulberry32 } from '../../shared/utils/random';

const tigerSource = '/assets/images/tiger-engraving.svg';

export const createTigerScene: SceneFactory = async ({ scene, camera }: SceneContext): Promise<SceneExperience> => {
  const sampled = await sampleImageToPoints(tigerSource, { width: 520, height: 520, step: 2, threshold: 30, scale: 7.9 });
  const group = new THREE.Group();
  group.name = 'the-awakening-image-driven-tiger';
  scene.add(group);
  group.add(createStarField(1050, 18, 12));
  const cloud = createParticleCloud(sampled.positions, sampled.colors, { size: 3.25, seed: 17 });
  group.add(cloud.points);

  const haloGroup = new THREE.Group();
  haloGroup.position.z = -0.72;
  group.add(haloGroup);
  const ringColors = [0x4ddbd3, 0xb18cff, 0xf0b96b];
  [4.0, 4.42, 4.86].forEach((radius, index) => {
    const points: THREE.Vector3[] = [];
    for (let i = 0; i <= 120; i += 1) {
      const angle = (i / 120) * Math.PI * 2;
      const wobble = 1 + Math.sin(angle * 5 + index) * 0.012;
      points.push(new THREE.Vector3(Math.cos(angle) * radius * wobble, Math.sin(angle) * radius * 0.78 * wobble, 0));
    }
    haloGroup.add(createBeam(points, {
      color: ringColors[index], radius: index === 0 ? 0.009 : 0.006,
      opacity: index === 0 ? 0.42 : 0.2, segments: 160, radialSegments: 4,
    }));
  });

  // A small number of directional energy filaments frame the portrait rather than clutter it.
  const filamentPaths = [
    [new THREE.Vector3(-4.8, -1.8, -0.25), new THREE.Vector3(-3.7, -0.75, -0.08), new THREE.Vector3(-3.5, 0.55, -0.06), new THREE.Vector3(-4.1, 1.65, -0.25)],
    [new THREE.Vector3(4.8, -1.8, -0.25), new THREE.Vector3(3.7, -0.75, -0.08), new THREE.Vector3(3.5, 0.55, -0.06), new THREE.Vector3(4.1, 1.65, -0.25)],
    [new THREE.Vector3(-3.7, 2.65, -0.4), new THREE.Vector3(-2.0, 3.15, -0.25), new THREE.Vector3(0, 3.25, -0.2), new THREE.Vector3(2.0, 3.15, -0.25), new THREE.Vector3(3.7, 2.65, -0.4)],
  ];
  filamentPaths.forEach((path, index) => group.add(createBeam(path, {
    color: index === 1 ? 0x8ee9e2 : 0xe8bc76,
    radius: 0.008,
    opacity: 0.42,
    segments: 72,
  })));

  const centerGlow = new THREE.Mesh(
    new THREE.CircleGeometry(1.9, 64),
    new THREE.MeshBasicMaterial({ color: 0x173e4d, transparent: true, opacity: 0.11, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  centerGlow.position.z = -1.05;
  group.add(centerGlow);

  const ambientRandom = mulberry32(81);
  const ambientPositions = new Float32Array(1150 * 3);
  const ambientColors = new Float32Array(1150 * 3);
  for (let i = 0; i < 1150; i += 1) {
    const angle = ambientRandom() * Math.PI * 2;
    const radius = 3.7 + ambientRandom() * 3.2;
    ambientPositions[i * 3] = Math.cos(angle) * radius;
    ambientPositions[i * 3 + 1] = Math.sin(angle) * radius * 0.85;
    ambientPositions[i * 3 + 2] = -0.2 + ambientRandom() * 1.4;
    const warm = ambientRandom() > 0.78;
    ambientColors[i * 3] = warm ? 1 : 0.35;
    ambientColors[i * 3 + 1] = warm ? 0.68 : 0.82;
    ambientColors[i * 3 + 2] = warm ? 0.36 : 0.88;
  }
  const ambientCloud = createParticleCloud(ambientPositions, ambientColors, { size: 1.65, seed: 81 });
  group.add(ambientCloud.points);

  camera.lookAt(0, 0, 0);
  let motion = 0.62;
  let energy = 0.78;
  return {
    update: (delta, elapsed) => {
      const breathe = 0.5 + 0.5 * Math.sin(elapsed * 0.42);
      group.rotation.y = Math.sin(elapsed * 0.16) * 0.035 * motion;
      group.rotation.x = Math.sin(elapsed * 0.19) * 0.012 * motion;
      haloGroup.rotation.z = elapsed * 0.018 * motion;
      cloud.update(elapsed, energy, motion, 0.025 + breathe * 0.11 * motion);
      ambientCloud.update(elapsed * 0.72, energy * 0.72, motion, 0.06 + breathe * 0.12);
      centerGlow.material.opacity = 0.07 + breathe * 0.075 * energy;
      void delta;
    },
    setControls: (next) => { motion = next.motion; energy = next.energy; },
    dispose: () => disposeObject3D(group),
  };
};
