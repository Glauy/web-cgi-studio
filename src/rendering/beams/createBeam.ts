import * as THREE from 'three';

export function createBeam(
  points: THREE.Vector3[],
  options: { color?: number; radius?: number; opacity?: number; segments?: number; radialSegments?: number } = {},
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points);
  const geometry = new THREE.TubeGeometry(
    curve,
    options.segments ?? Math.max(24, points.length * 8),
    options.radius ?? 0.012,
    options.radialSegments ?? 5,
    false,
  );
  const material = new THREE.MeshBasicMaterial({
    color: options.color ?? 0x79e8e2,
    transparent: true,
    opacity: options.opacity ?? 0.8,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  return new THREE.Mesh(geometry, material);
}

export function createGlowPoint(position: THREE.Vector3, color: number, radius = 0.035): THREE.Mesh {
  const geometry = new THREE.SphereGeometry(radius, 10, 8);
  const material = new THREE.MeshBasicMaterial({ color, transparent: true, blending: THREE.AdditiveBlending });
  const point = new THREE.Mesh(geometry, material);
  point.position.copy(position);
  return point;
}
