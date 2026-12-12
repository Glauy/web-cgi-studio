import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { SceneContext, SceneExperience, SceneFactory } from '../../shared/types/experience';
import { createPetalGeometry } from '../../sources/procedural/createPetalGeometry';
import { createBeam } from '../../rendering/beams/createBeam';
import { createStarField } from '../../rendering/particles/createStarField';
import { mulberry32 } from '../../shared/utils/random';
import { disposeObject3D } from '../../shared/utils/dispose';

interface PetalRecord { group: THREE.Group; baseAngle: number; phase: number; initialScale: number }

function addVeins(parent: THREE.Group, length: number, color: number, opacity: number, count = 2): void {
  const geometries: THREE.BufferGeometry[] = [];
  const center: THREE.Vector3[] = [];
  for (let i = 0; i <= 8; i += 1) {
    const u = i / 8;
    center.push(new THREE.Vector3(0, length * u, 0.065 + Math.sin(Math.PI * u) * 0.43 - u * 0.22));
  }
  geometries.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(center), 24, 0.0065, 3, false));
  for (let side = 0; side < count; side += 1) {
    const u = 0.28 + side * 0.22;
    for (const sign of [-1, 1]) {
      const w = Math.sin(Math.PI * u) * (0.13 + 0.34 * u);
      const z = 0.05 + Math.sin(Math.PI * u) * 0.42 - u * 0.22;
      const points = [
        new THREE.Vector3(0, length * (u - 0.06), z),
        new THREE.Vector3(sign * w * 0.48, length * (u + 0.04), z + 0.045),
        new THREE.Vector3(sign * w * 0.95, length * (u + 0.13), z + 0.025),
      ];
      geometries.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 12, 0.004, 3, false));
    }
  }
  const merged = mergeGeometries(geometries, false);
  geometries.forEach((geometry) => geometry.dispose());
  if (merged) {
    parent.add(new THREE.Mesh(merged, new THREE.MeshBasicMaterial({
      color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false,
    })));
  }
}

export const createFlowerScene: SceneFactory = ({ scene, camera }: SceneContext): SceneExperience => {
  const root = new THREE.Group();
  root.name = 'vesper-bloom-procedural-flower';
  scene.add(root);
  root.add(createStarField(850, 17, 37));
  root.add(new THREE.AmbientLight(0x8096b6, 1.15));
  const keyLight = new THREE.PointLight(0x74ded3, 27, 13, 2);
  keyLight.position.set(-2.5, 1.2, 4.2);
  root.add(keyLight);
  const rimLight = new THREE.PointLight(0xb18cff, 19, 11, 2);
  rimLight.position.set(3.0, -1.5, 1.8);
  root.add(rimLight);

  const backHalo = new THREE.Group();
  backHalo.position.z = -0.9;
  root.add(backHalo);
  [3.15, 3.55, 4.05].forEach((radius, ringIndex) => {
    const points: THREE.Vector3[] = [];
    for (let i = 0; i <= 100; i += 1) {
      const angle = (i / 100) * Math.PI * 2;
      points.push(new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.92, 0));
    }
    backHalo.add(createBeam(points, { color: ringIndex === 1 ? 0x4a8f9d : 0x8a70bc, radius: 0.005, opacity: 0.15, segments: 120, radialSegments: 3 }));
  });

  const petals: PetalRecord[] = [];
  const ringConfigs = [
    { count: 9, length: 2.7, scale: 1.0, z: 0.0, color: 0x5cdbcf, hue: 0.0 },
    { count: 11, length: 2.25, scale: 0.88, z: 0.15, color: 0x9a83e8, hue: 0.8 },
    { count: 13, length: 1.78, scale: 0.76, z: 0.3, color: 0xd99ac2, hue: 1.5 },
  ];

  ringConfigs.forEach((config, ringIndex) => {
    for (let i = 0; i < config.count; i += 1) {
      const baseAngle = (i / config.count) * Math.PI * 2 + ringIndex * 0.19;
      const petalGroup = new THREE.Group();
      petalGroup.position.z = config.z;
      petalGroup.rotation.z = baseAngle;
      petalGroup.rotation.x = (ringIndex - 1) * 0.045;
      const geometry = createPetalGeometry(config.length, config.hue + i * 0.13);
      const material = new THREE.MeshPhysicalMaterial({
        color: config.color,
        vertexColors: true,
        emissive: config.color,
        emissiveIntensity: 0.32,
        roughness: 0.25,
        metalness: 0.18,
        clearcoat: 1,
        clearcoatRoughness: 0.2,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      });
      const petal = new THREE.Mesh(geometry, material);
      petalGroup.add(petal);
      addVeins(petalGroup, config.length, ringIndex === 0 ? 0x8ef0df : 0xd4b4ff, 0.33, 2);
      root.add(petalGroup);
      petals.push({ group: petalGroup, baseAngle, phase: i * 0.63 + ringIndex, initialScale: config.scale });
    }
  });

  // A slender stem and two translucent leaves keep the sculpture botanically grounded.
  root.add(createBeam([
    new THREE.Vector3(0, -0.22, -0.34),
    new THREE.Vector3(0.06, -1.25, -0.32),
    new THREE.Vector3(-0.04, -2.45, -0.28),
    new THREE.Vector3(0.08, -4.05, -0.38),
  ], { color: 0x4bba9e, radius: 0.025, opacity: 0.72, segments: 64, radialSegments: 5 }));
  const leafMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x8fb9a4, vertexColors: true, emissive: 0x174d48, emissiveIntensity: 0.48,
    roughness: 0.31, metalness: 0.08, clearcoat: 0.8, side: THREE.DoubleSide,
    transparent: true, opacity: 0.74, depthWrite: false,
  });
  [
    { x: 0.02, y: -1.45, angle: -1.08, scale: 0.72 },
    { x: -0.02, y: -2.4, angle: 1.18, scale: 0.62 },
  ].forEach((leaf, index) => {
    const leafGroup = new THREE.Group();
    leafGroup.position.set(leaf.x, leaf.y, -0.25 - index * 0.04);
    leafGroup.rotation.z = leaf.angle;
    leafGroup.scale.set(leaf.scale, leaf.scale, leaf.scale);
    leafGroup.add(new THREE.Mesh(createPetalGeometry(1.7, index * 0.7), leafMaterial.clone()));
    addVeins(leafGroup, 1.7, 0x78d1ad, 0.28, 1);
    root.add(leafGroup);
  });

  // Central receptacle and a restrained crown of luminous stamens.
  const center = new THREE.Mesh(
    new THREE.SphereGeometry(0.48, 36, 24),
    new THREE.MeshPhysicalMaterial({ color: 0xb97c68, emissive: 0x8c4c37, emissiveIntensity: 0.95, roughness: 0.28, metalness: 0.24, clearcoat: 1 }),
  );
  center.position.z = 0.53;
  center.scale.set(1, 0.93, 0.46);
  root.add(center);

  const random = mulberry32(78);
  const stamenGroup = new THREE.Group();
  stamenGroup.position.z = 0.56;
  root.add(stamenGroup);
  const stamenGeometries: THREE.BufferGeometry[] = [];
  const stamenBeads = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
    38,
  );
  const beadTransform = new THREE.Object3D();
  for (let i = 0; i < 38; i += 1) {
    const angle = random() * Math.PI * 2;
    const length = 0.45 + random() * 0.78;
    const start = new THREE.Vector3(Math.cos(angle) * 0.16, Math.sin(angle) * 0.16, 0);
    const end = new THREE.Vector3(Math.cos(angle) * length, Math.sin(angle) * length, 0.24 + random() * 0.18);
    const mid = start.clone().lerp(end, 0.56).add(new THREE.Vector3(0, 0, 0.12));
    const filament = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([start, mid, end]), 16, 0.008, 4, false);
    const filamentColor = new THREE.Color(i % 3 === 0 ? 0xffc477 : 0x80e7d9);
    const filamentColors = new Float32Array(filament.getAttribute('position').count * 3);
    for (let vertex = 0; vertex < filament.getAttribute('position').count; vertex += 1) {
      filamentColors[vertex * 3] = filamentColor.r;
      filamentColors[vertex * 3 + 1] = filamentColor.g;
      filamentColors[vertex * 3 + 2] = filamentColor.b;
    }
    filament.setAttribute('color', new THREE.BufferAttribute(filamentColors, 3));
    stamenGeometries.push(filament);

    beadTransform.position.copy(end);
    beadTransform.scale.setScalar(0.035 + random() * 0.018);
    beadTransform.updateMatrix();
    stamenBeads.setMatrixAt(i, beadTransform.matrix);
    stamenBeads.setColorAt(i, new THREE.Color(i % 3 === 0 ? 0xffd08a : 0x9af4e8));
  }
  const mergedStamens = mergeGeometries(stamenGeometries, false);
  stamenGeometries.forEach((geometry) => geometry.dispose());
  if (mergedStamens) {
    stamenGroup.add(new THREE.Mesh(mergedStamens, new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending, depthWrite: false })));
  }
  stamenBeads.instanceMatrix.needsUpdate = true;
  if (stamenBeads.instanceColor) stamenBeads.instanceColor.needsUpdate = true;
  stamenGroup.add(stamenBeads);

  // A drifting pollen cloud around the flower's center.
  const pollenCount = 760;
  const pollenPositions = new Float32Array(pollenCount * 3);
  const pollenColors = new Float32Array(pollenCount * 3);
  for (let i = 0; i < pollenCount; i += 1) {
    const angle = random() * Math.PI * 2;
    const radius = 0.7 + Math.pow(random(), 0.7) * 3.3;
    pollenPositions[i * 3] = Math.cos(angle) * radius;
    pollenPositions[i * 3 + 1] = Math.sin(angle) * radius * 0.9;
    pollenPositions[i * 3 + 2] = -0.1 + random() * 1.7;
    pollenColors[i * 3] = 0.47 + random() * 0.43;
    pollenColors[i * 3 + 1] = 0.55 + random() * 0.39;
    pollenColors[i * 3 + 2] = 0.68 + random() * 0.3;
  }
  const pollenGeometry = new THREE.BufferGeometry();
  pollenGeometry.setAttribute('position', new THREE.BufferAttribute(pollenPositions, 3));
  pollenGeometry.setAttribute('color', new THREE.BufferAttribute(pollenColors, 3));
  const pollenMaterial = new THREE.PointsMaterial({ size: 0.025, vertexColors: true, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
  const pollen = new THREE.Points(pollenGeometry, pollenMaterial);
  root.add(pollen);

  camera.lookAt(0, 0, 0);
  let motion = 0.62;
  let energy = 0.78;
  return {
    update: (_delta, elapsed) => {
      const openT = THREE.MathUtils.clamp(elapsed / 4.2, 0, 1);
      const open = 1 - Math.pow(1 - openT, 3);
      petals.forEach(({ group, baseAngle, phase, initialScale }) => {
        const breath = 1 + Math.sin(elapsed * 0.62 + phase) * 0.018 * motion;
        group.scale.set(initialScale, initialScale * (0.16 + open * 0.84) * breath, initialScale);
        group.rotation.z = baseAngle + Math.sin(elapsed * 0.33 + phase) * 0.012 * motion;
        group.rotation.x = Math.sin(elapsed * 0.38 + phase) * 0.018 * motion;
      });
      root.rotation.z = Math.sin(elapsed * 0.11) * 0.025 * motion;
      root.rotation.y = Math.sin(elapsed * 0.16) * 0.035 * motion;
      backHalo.rotation.z = -elapsed * 0.012 * motion;
      stamenGroup.rotation.z = Math.sin(elapsed * 0.45) * 0.025 * motion;
      pollen.rotation.z = elapsed * 0.008 * motion;
      pollenMaterial.opacity = 0.42 + Math.sin(elapsed * 0.78) * 0.1 * energy;
      center.material.emissiveIntensity = 0.65 + (0.35 + Math.sin(elapsed * 1.4) * 0.12) * energy;
    },
    setControls: (next) => { motion = next.motion; energy = next.energy; },
    dispose: () => disposeObject3D(root),
  };
};
