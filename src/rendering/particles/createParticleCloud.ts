import * as THREE from 'three';
import { mulberry32 } from '../../shared/utils/random';

const vertexShader = /* glsl */ `
  attribute vec3 aColor;
  attribute vec3 aDirection;
  attribute float aSeed;
  uniform float uTime;
  uniform float uEnergy;
  uniform float uScatter;
  uniform float uMotion;
  uniform float uPointSize;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    float wave = sin(uTime * 0.78 + aSeed * 11.0) * 0.035 * uMotion;
    p += aDirection * (uScatter * (0.45 + aSeed * 1.6));
    p += vec3(sin(uTime * 0.42 + aSeed * 17.0), cos(uTime * 0.55 + aSeed * 9.0), sin(uTime * 0.37 + aSeed * 19.0)) * wave;
    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = uPointSize * (0.65 + aSeed * 0.7) * (1.0 / max(0.45, -mvPosition.z * 0.12));
    vColor = aColor * (0.82 + 0.32 * sin(uTime * 1.5 + aSeed * 22.0)) * uEnergy;
    vAlpha = 0.58 + 0.34 * sin(uTime * 0.8 + aSeed * 14.0);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float core = 1.0 - smoothstep(0.02, 0.34, d);
    float halo = exp(-d * 10.0) * 0.38;
    gl_FragColor = vec4(vColor * (0.75 + core * 1.8 + halo), (core * 0.82 + halo) * vAlpha);
  }
`;

export function createParticleCloud(
  positions: Float32Array,
  colors: Float32Array,
  options: { size?: number; seed?: number; energy?: number; motion?: number } = {},
): { points: THREE.Points; update: (time: number, energy: number, motion: number, scatter: number) => void } {
  const count = positions.length / 3;
  const directions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const random = mulberry32(options.seed ?? 21);
  for (let i = 0; i < count; i += 1) {
    const theta = random() * Math.PI * 2;
    const z = random() * 2 - 1;
    const r = Math.sqrt(1 - z * z);
    directions[i * 3] = Math.cos(theta) * r;
    directions[i * 3 + 1] = z;
    directions[i * 3 + 2] = Math.sin(theta) * r;
    seeds[i] = random();
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('aDirection', new THREE.BufferAttribute(directions, 3));
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uEnergy: { value: options.energy ?? 0.8 },
      uScatter: { value: 0 },
      uMotion: { value: options.motion ?? 0.6 },
      uPointSize: { value: options.size ?? 3.5 },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  return {
    points,
    update: (time, energy, motion, scatter) => {
      material.uniforms.uTime.value = time;
      material.uniforms.uEnergy.value = energy;
      material.uniforms.uMotion.value = motion;
      material.uniforms.uScatter.value = scatter;
    },
  };
}
