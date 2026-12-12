import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { SceneContext, SceneExperience, SceneFactory } from '../../shared/types/experience';
import { createBeam } from '../../rendering/beams/createBeam';
import { createStarField } from '../../rendering/particles/createStarField';
import { mulberry32 } from '../../shared/utils/random';
import { disposeObject3D } from '../../shared/utils/dispose';

interface FlowRoute { curve: THREE.CatmullRomCurve3; phase: number; speed: number; color: THREE.Color }

function addBranch(
  geometryList: THREE.BufferGeometry[],
  start: THREE.Vector3,
  angle: number,
  length: number,
  radius: number,
  depth: number,
  random: () => number,
  routes: FlowRoute[],
  tips: THREE.Vector3[],
): void {
  const points: THREE.Vector3[] = [];
  const sway = (random() - 0.5) * 0.16;
  for (let i = 0; i <= 7; i += 1) {
    const t = i / 7;
    const bend = Math.sin(t * Math.PI) * sway;
    points.push(new THREE.Vector3(
      start.x + Math.sin(angle) * length * t + bend,
      start.y + Math.cos(angle) * length * t - t * t * length * 0.055,
      start.z + Math.sin(t * Math.PI * 1.2 + angle) * 0.16 * t,
    ));
  }
  const curve = new THREE.CatmullRomCurve3(points);
  const hue = THREE.MathUtils.clamp((start.y + 3.6) / 7.2, 0, 1);
  const branchColor = new THREE.Color(0xdaa56c).lerp(new THREE.Color(0x55cfc0), hue * 0.84);
  const geometry = new THREE.TubeGeometry(curve, 14, radius, 5, false);
  const branchColors = new Float32Array(geometry.getAttribute('position').count * 3);
  const opacityFactor = 0.72 - depth * 0.075;
  for (let vertex = 0; vertex < geometry.getAttribute('position').count; vertex += 1) {
    branchColors[vertex * 3] = branchColor.r * opacityFactor;
    branchColors[vertex * 3 + 1] = branchColor.g * opacityFactor;
    branchColors[vertex * 3 + 2] = branchColor.b * opacityFactor;
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(branchColors, 3));
  geometryList.push(geometry);
  routes.push({ curve, phase: random() * Math.PI * 2, speed: 0.07 + random() * 0.08, color: branchColor.clone() });

  const end = points[points.length - 1];
  if (depth <= 0 || length < 0.36) {
    tips.push(end.clone());
    return;
  }
  const childStart = points[5];
  const spread = 0.36 + random() * 0.22;
  const contraction = 0.69 + random() * 0.09;
  addBranch(geometryList, childStart, angle - spread, length * contraction, radius * 0.66, depth - 1, random, routes, tips);
  addBranch(geometryList, childStart, angle + spread, length * contraction, radius * 0.66, depth - 1, random, routes, tips);
}

export const createTreeScene: SceneFactory = ({ scene, camera }: SceneContext): SceneExperience => {
  const root = new THREE.Group();
  root.name = 'roots-of-memory-procedural-tree';
  scene.add(root);
  root.add(createStarField(1350, 21, 103));
  const random = mulberry32(405);
  const routes: FlowRoute[] = [];
  const tips: THREE.Vector3[] = [];
  const branchGeometries: THREE.BufferGeometry[] = [];

  // Main trunk — a gently bent luminous spine.
  const trunkPoints = [
    new THREE.Vector3(0, -4.2, 0),
    new THREE.Vector3(-0.12, -2.9, 0.04),
    new THREE.Vector3(0.18, -1.4, 0),
    new THREE.Vector3(0.02, 0.1, 0.08),
    new THREE.Vector3(-0.08, 1.6, 0.03),
    new THREE.Vector3(0.12, 3.1, 0),
    new THREE.Vector3(0.0, 4.25, -0.02),
  ];
  const trunkCurve = new THREE.CatmullRomCurve3(trunkPoints);
  root.add(new THREE.Mesh(
    new THREE.TubeGeometry(trunkCurve, 90, 0.085, 9, false),
    new THREE.MeshBasicMaterial({ color: 0xd7b078, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }),
  ));
  routes.push({ curve: trunkCurve, phase: 0.1, speed: 0.11, color: new THREE.Color(0xffc67e) });

  // Root system: shallow, branching filaments spread across the forest floor.
  for (let i = 0; i < 9; i += 1) {
    const angle = (i / 9) * Math.PI * 2 + (random() - 0.5) * 0.24;
    const endX = Math.cos(angle) * (2.9 + random() * 1.1);
    const endZ = Math.sin(angle) * 0.55;
    const points = [
      new THREE.Vector3(0, -3.65, 0.06),
      new THREE.Vector3(Math.cos(angle) * 0.65, -4.0, 0.08),
      new THREE.Vector3(endX * 0.65, -4.38 + random() * 0.18, endZ * 0.7),
      new THREE.Vector3(endX, -4.46 + random() * 0.2, endZ),
    ];
    const curve = new THREE.CatmullRomCurve3(points);
    root.add(createBeam(points, { color: 0xdba66c, radius: 0.012 + random() * 0.012, opacity: 0.58, segments: 48, radialSegments: 4 }));
    routes.push({ curve, phase: random() * Math.PI * 2, speed: 0.13, color: new THREE.Color(0xf1b776) });
    const rootFork = points[2];
    const fork = [rootFork, rootFork.clone().add(new THREE.Vector3(Math.cos(angle + 0.32) * 0.56, -0.12, 0.04)), rootFork.clone().add(new THREE.Vector3(Math.cos(angle + 0.44) * 0.9, -0.18, 0.02))];
    root.add(createBeam(fork, { color: 0x8d9d8f, radius: 0.006, opacity: 0.33, segments: 24, radialSegments: 3 }));
  }

  // Primary limbs leave the trunk at distinct heights; recursive forks create the crown.
  const branchLevels = [-0.55, 0.15, 0.95, 1.72, 2.45, 3.05];
  branchLevels.forEach((height, index) => {
    const pairAngle = 0.48 + index * 0.035;
    const length = 2.35 - index * 0.12;
    const start = new THREE.Vector3(height < 0 ? -0.02 : 0.04, height, 0.02);
    addBranch(branchGeometries, start, -pairAngle, length, 0.044 - index * 0.002, 3, random, routes, tips);
    addBranch(branchGeometries, start, pairAngle, length * (0.88 + random() * 0.12), 0.042 - index * 0.002, 3, random, routes, tips);
  });
  addBranch(branchGeometries, new THREE.Vector3(0.02, 2.9, 0), -0.06, 1.6, 0.038, 3, random, routes, tips);
  if (branchGeometries.length > 0) {
    const mergedBranches = mergeGeometries(branchGeometries, false);
    branchGeometries.forEach((geometry) => geometry.dispose());
    if (mergedBranches) {
      root.add(new THREE.Mesh(mergedBranches, new THREE.MeshBasicMaterial({
        color: 0xffffff, vertexColors: true, transparent: true, opacity: 0.96,
        blending: THREE.AdditiveBlending, depthWrite: false,
      })));
    }
  }

  // Light foliage: a loose canopy, not a solid green sphere.
  const leafCount = 2150;
  const leafPositions = new Float32Array(leafCount * 3);
  const leafColors = new Float32Array(leafCount * 3);
  for (let i = 0; i < leafCount; i += 1) {
    const angle = random() * Math.PI * 2;
    const radial = Math.sqrt(random());
    const x = Math.cos(angle) * radial * 3.65;
    const y = 1.0 + Math.sin(angle) * radial * 2.85 + (random() - 0.5) * 0.6;
    const z = (random() - 0.5) * 1.35;
    leafPositions[i * 3] = x;
    leafPositions[i * 3 + 1] = y;
    leafPositions[i * 3 + 2] = z;
    const c = new THREE.Color(0x2c9f9d).lerp(new THREE.Color(0xc0dba5), random() * 0.7);
    leafColors[i * 3] = c.r;
    leafColors[i * 3 + 1] = c.g;
    leafColors[i * 3 + 2] = c.b;
  }
  const leafGeometry = new THREE.BufferGeometry();
  leafGeometry.setAttribute('position', new THREE.BufferAttribute(leafPositions, 3));
  leafGeometry.setAttribute('color', new THREE.BufferAttribute(leafColors, 3));
  const leafMaterial = new THREE.PointsMaterial({ size: 0.033, vertexColors: true, transparent: true, opacity: 0.58, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
  const leaves = new THREE.Points(leafGeometry, leafMaterial);
  root.add(leaves);

  // Endpoint sparks are instanced to keep the crown's draw-call count low.
  const tipInstances = tips.filter((_tip, index) => index % 2 === 0);
  const tipGlow = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
    tipInstances.length,
  );
  const tipTransform = new THREE.Object3D();
  tipInstances.forEach((tip, index) => {
    tipTransform.position.copy(tip);
    tipTransform.scale.setScalar(0.018 + random() * 0.023);
    tipTransform.updateMatrix();
    tipGlow.setMatrixAt(index, tipTransform.matrix);
    tipGlow.setColorAt(index, new THREE.Color(index % 3 === 0 ? 0x9ff3de : 0xe5c58b));
  });
  tipGlow.instanceMatrix.needsUpdate = true;
  if (tipGlow.instanceColor) tipGlow.instanceColor.needsUpdate = true;
  root.add(tipGlow);

  // Moving packets of light travel along the vascular network.
  const flowCount = 86;
  const flowPositions = new Float32Array(flowCount * 3);
  const flowColors = new Float32Array(flowCount * 3);
  const flowAssignments = Array.from({ length: flowCount }, (_, index) => ({
    route: routes[Math.floor(random() * routes.length)],
    phase: random(),
    speed: 0.035 + random() * 0.075,
    index,
  }));
  const flowGeometry = new THREE.BufferGeometry();
  flowGeometry.setAttribute('position', new THREE.BufferAttribute(flowPositions, 3));
  flowGeometry.setAttribute('color', new THREE.BufferAttribute(flowColors, 3));
  const flowMaterial = new THREE.PointsMaterial({ size: 0.055, vertexColors: true, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
  const flowPoints = new THREE.Points(flowGeometry, flowMaterial);
  flowPoints.frustumCulled = false; // Flowing points move through the full network after the first frame.
  root.add(flowPoints);

  // A low, diffuse ground glow anchors the roots in space.
  const groundGlow = new THREE.Mesh(
    new THREE.CircleGeometry(4.7, 80),
    new THREE.MeshBasicMaterial({ color: 0x123e43, transparent: true, opacity: 0.19, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  groundGlow.rotation.x = -Math.PI / 2;
  groundGlow.position.set(0, -4.62, 0);
  root.add(groundGlow);

  const heartLight = new THREE.PointLight(0x8fe5c9, 3.2, 9, 2);
  heartLight.position.set(0, 0.5, 1.1);
  root.add(heartLight);
  camera.lookAt(0, 0, 0);

  let motion = 0.62;
  let energy = 0.78;
  return {
    update: (_delta, elapsed) => {
      root.rotation.y = Math.sin(elapsed * 0.12) * 0.025 * motion;
      root.rotation.z = Math.sin(elapsed * 0.09) * 0.012 * motion;
      leaves.rotation.y = Math.sin(elapsed * 0.21) * 0.035 * motion;
      leaves.rotation.z = Math.sin(elapsed * 0.27) * 0.012 * motion;
      leafMaterial.opacity = 0.42 + energy * 0.2 + Math.sin(elapsed * 0.8) * 0.04;
      heartLight.intensity = 2.4 + Math.sin(elapsed * 1.1) * 0.8 * energy;
      for (const assignment of flowAssignments) {
        const { route, phase, speed, index } = assignment;
        const t = (phase + elapsed * speed * motion) % 1;
        const point = route.curve.getPointAt(t);
        flowPositions[index * 3] = point.x;
        flowPositions[index * 3 + 1] = point.y;
        flowPositions[index * 3 + 2] = point.z + 0.025;
        flowColors[index * 3] = route.color.r;
        flowColors[index * 3 + 1] = route.color.g;
        flowColors[index * 3 + 2] = route.color.b;
      }
      (flowGeometry.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
      (flowGeometry.getAttribute('color') as THREE.BufferAttribute).needsUpdate = true;
    },
    setControls: (next) => { motion = next.motion; energy = next.energy; },
    dispose: () => disposeObject3D(root),
  };
};
