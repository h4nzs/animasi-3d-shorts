import * as THREE from 'three';

export type SkyEnvironment = {
  root: THREE.Group;
  dispose: () => void;
};

/**
 * Langit cerah prosedural untuk Clip01: awan low-poly deterministik + matahari.
 * Tanpa tekstur eksternal; semua geometri/material dibuang lewat dispose().
 */
export function createSkyEnvironment(): SkyEnvironment {
  const root = new THREE.Group();
  root.name = 'clip01Sky';

  const cloudGeo = new THREE.IcosahedronGeometry(1, 1);
  const cloudWhite = new THREE.MeshLambertMaterial({
    color: '#FFFFFF',
    emissive: '#BAE6FD',
    emissiveIntensity: 0.25,
  });
  const cloudShade = new THREE.MeshLambertMaterial({
    color: '#E0F2FE',
    emissive: '#93C5FD',
    emissiveIntensity: 0.18,
  });

  // [x, y, z, scale] deterministik; mayoritas jauh di belakang jalur jet.
  const cloudSpecs: [number, number, number, number][] = [
    [-7.5, 4.6, -14, 1.5],
    [-3.6, 2.4, -12, 1.1],
    [0.8, 5.2, -16, 1.7],
    [4.8, 3.4, -13, 1.25],
    [8.4, 1.8, -15, 1.35],
    [-5.4, 0.2, -10, 0.9],
    [2.6, 0.1, -11, 0.95],
    [6.6, -2.2, -12, 1.2],
    [-2.4, -2.8, -13, 1.15],
    [-9.2, -1.2, -17, 1.55],
    [1.2, 3.2, -25, 2.3],
    [-2.8, 6.2, -26, 2.1],
    [7.8, 5.4, -24, 2.0],
    [-6.6, -4.2, -22, 1.9],
  ];

  cloudSpecs.forEach(([x, y, z, scale], idx) => {
    const cloud = new THREE.Group();
    const puffs: [number, number, number, number, number][] = [
      [0, 0, 0, 1.0, 1.45],
      [0.9, 0.12, 0.1, 0.72, 1.1],
      [-0.85, 0.08, -0.05, 0.68, 1.05],
      [0.25, 0.5, -0.1, 0.62, 0.95],
      [-0.3, -0.28, 0.08, 0.62, 0.85],
    ];
    puffs.forEach(([px, py, pz, s, sx], pIdx) => {
      const mesh = new THREE.Mesh(cloudGeo, (idx + pIdx) % 3 === 0 ? cloudShade : cloudWhite);
      mesh.position.set(px * 1.15, py * 0.75, pz);
      mesh.scale.set(s * sx, s * 0.72, s * sx * 0.72);
      mesh.rotation.y = px * 0.5;
      cloud.add(mesh);
    });
    cloud.position.set(x, y, z);
    cloud.scale.setScalar(scale);
    cloud.rotation.y = idx * 0.67;
    root.add(cloud);
  });

  // Matahari hangat di kejauhan.
  const sunMat = new THREE.MeshBasicMaterial({ color: '#FEF9C3' });
  const sun = new THREE.Mesh(new THREE.SphereGeometry(1.55, 12, 8), sunMat);
  sun.position.set(-12, 8.5, -34);
  root.add(sun);
  const haloMat = new THREE.MeshBasicMaterial({
    color: '#FDE68A',
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  const halo = new THREE.Mesh(new THREE.SphereGeometry(2.36, 12, 8), haloMat);
  halo.position.copy(sun.position);
  halo.position.z -= 1;
  root.add(halo);

  const dispose = () => {
    const geos = new Set<THREE.BufferGeometry>();
    const mats = new Set<THREE.Material>();
    root.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        geos.add(o.geometry);
        const material = o.material as THREE.Material | THREE.Material[];
        if (Array.isArray(material)) material.forEach((m) => mats.add(m));
        else mats.add(material);
      }
    });
    geos.forEach((g) => g.dispose());
    mats.forEach((m) => m.dispose());
  };

  return { root, dispose };
}
