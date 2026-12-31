import * as THREE from 'three';
import { disposeObject } from '../props/clip01LootProps';

export type OutpostEnvironment = {
  root: THREE.Group;
  dispose: () => void;
};

/**
 * Outpost gurun low-poly prosedural untuk Clip01Loot.
 * Tanah pasir, jalan beton menuju kota kecil, bukit pasir, barrier, dan gedung latar.
 * Semua geometri/material orisinal dan dibuang lewat dispose().
 */
export function createOutpostEnvironment(): OutpostEnvironment {
  const root = new THREE.Group();
  root.name = 'clip01LootOutpost';

  const sand = new THREE.MeshLambertMaterial({ color: '#D8B47C' });
  const sandDark = new THREE.MeshLambertMaterial({ color: '#C39A5F' });
  const sandLight = new THREE.MeshLambertMaterial({ color: '#E7CB98' });
  const concrete = new THREE.MeshLambertMaterial({ color: '#9CA3AF' });
  const concreteDark = new THREE.MeshLambertMaterial({ color: '#6B7280' });
  const roadMat = new THREE.MeshLambertMaterial({ color: '#8C8F94' });
  const lineMat = new THREE.MeshLambertMaterial({ color: '#E5E7EB' });
  const wallA = new THREE.MeshLambertMaterial({ color: '#B7AE9C' });
  const wallB = new THREE.MeshLambertMaterial({ color: '#9E9482' });
  const roofMat = new THREE.MeshLambertMaterial({ color: '#6B4F3A' });
  const glassMat = new THREE.MeshLambertMaterial({ color: '#2F4A66' });
  const greenMat = new THREE.MeshLambertMaterial({ color: '#6B7A45' });
  const darkMat = new THREE.MeshLambertMaterial({ color: '#374151' });

  const addBox = (
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    root.add(mesh);
    return mesh;
  };

  // Tanah gurun luas
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), sand);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0;
  root.add(ground);

  // Jalan beton dari foreground menuju gedung target (sedikit ke kanan)
  addBox(3.6, 0.06, 34, roadMat, 1.3, 0.03, -10.5, 0, -0.035, 0);
  addBox(0.16, 0.02, 34, lineMat, 1.3, 0.075, -10.5, 0, -0.035, 0);
  // Bahu jalan
  addBox(0.5, 0.09, 34, concrete, -0.72, 0.045, -10.5, 0, -0.035, 0);
  addBox(0.5, 0.09, 34, concreteDark, 3.32, 0.045, -10.5, 0, -0.035, 0);

  // Area outpost (platform pasir padat tempat char & crate)
  const pad = new THREE.Mesh(new THREE.CircleGeometry(5.2, 20), sandLight);
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(-0.4, 0.012, 0.6);
  root.add(pad);

  // Bukit pasir / dune di kejauhan
  const duneGeo = new THREE.SphereGeometry(1, 12, 8);
  const dunes: [number, number, number, number, number][] = [
    [-18, -2, -24, 13, 4.2],
    [17, -1.2, -27, 15, 5.2],
    [-9, -1, -34, 12, 3.6],
    [25, -2, -14, 11, 4.4],
    [-25, -1.5, -12, 10, 3.4],
    [-14, -1.2, -9, 8, 2.2],
    [16, -1.2, -9, 7.5, 2.6],
  ];
  dunes.forEach(([x, y, z, sx, sy], i) => {
    const mesh = new THREE.Mesh(duneGeo, i % 2 === 0 ? sandDark : sandLight);
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sx * 0.7);
    root.add(mesh);
  });

  // Kota kecil di kejauhan (latar)
  const farBuildings: [number, number, number, number, number, number][] = [
    [-9.5, -28, 3.2, 5.4, 2.6, 0],
    [-5.2, -31, 2.6, 7.2, 2.4, 1],
    [-1.2, -34, 3.4, 4.8, 2.8, 0],
    [7.2, -30, 2.8, 6.0, 2.6, 1],
    [11.5, -26, 3.0, 4.4, 2.4, 0],
    [-13.5, -22, 2.6, 3.8, 2.2, 1],
  ];
  farBuildings.forEach(([x, z, w, h, d, alt]) => {
    addBox(w, h, d, alt ? wallB : wallA, x, h / 2, z);
    addBox(w + 0.2, 0.24, d + 0.2, roofMat, x, h + 0.12, z);
    for (let r = 0; r < 2; r++) {
      for (let c = -1; c <= 1; c++) {
        addBox(0.34, 0.42, 0.05, glassMat, x + c * (w * 0.3), 1.1 + r * Math.min(1.5, h * 0.3), z + d / 2 + 0.03);
      }
    }
  });

  // Barrier beton (jersey) di sisi kiri-kanan pad
  const barrierSpots: [number, number, number][] = [
    [-2.9, 0.42, 1.3],
    [-3.35, 0.42, 0.2],
    [-2.55, 0.42, -1.2],
    [3.9, 0.42, 1.6],
    [4.25, 0.42, 0.3],
    [4.6, 0.42, -1.1],
  ];
  barrierSpots.forEach(([x, y, z], i) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.76, 1.32), i % 2 === 0 ? concrete : concreteDark);
    b.position.set(x, y, z);
    b.rotation.y = 0.25 * (i % 3 === 0 ? 1 : -1);
    root.add(b);
  });

  // Tumpukan peti logistik & tong di samping kiri
  addBox(1.0, 0.8, 0.9, greenMat, -3.0, 0.4, -2.2, 0, 0.22, 0);
  addBox(0.9, 0.7, 0.8, darkMat, -3.15, 1.15, -2.25, 0, -0.16, 0);
  addBox(0.95, 0.78, 0.85, greenMat, -3.4, 0.39, -3.18, 0, 0.06, 0);
  const barrelGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.82, 10);
  const barrels: [number, number][] = [
    [3.85, -2.5],
    [4.38, -2.7],
    [4.0, -3.15],
  ];
  barrels.forEach(([x, z], i) => {
    const b = new THREE.Mesh(barrelGeo, i === 1 ? darkMat : concreteDark);
    b.position.set(x, 0.41, z);
    root.add(b);
  });

  // Tiang listrik + kabel tipis
  const poleMat = lambertLocal('#5B4636');
  const poleGeo = new THREE.CylinderGeometry(0.055, 0.075, 5.2, 6);
  const poles: [number, number][] = [
    [-2.5, -5.5],
    [-3.0, -13.5],
    [-3.5, -22],
  ];
  poles.forEach(([x, z]) => {
    const pole = new THREE.Mesh(poleGeo, poleMat);
    pole.position.set(x, 2.6, z);
    root.add(pole);
    addBox(1.15, 0.07, 0.07, poleMat, x, 4.85, z);
  });

  // Semak kering kecil
  const bushGeo = new THREE.IcosahedronGeometry(0.32, 0);
  const bushMat = lambertLocal('#8A8B52');
  const bushes: [number, number, number][] = [
    [-2.2, 0.2, 2.4],
    [4.4, 0.18, 2.5],
    [-4.2, 0.22, -0.8],
    [5.4, 0.2, -0.6],
    [-1.4, 0.16, -3.6],
  ];
  bushes.forEach(([x, y, z], i) => {
    const b = new THREE.Mesh(bushGeo, bushMat);
    b.position.set(x, y, z);
    b.scale.set(1.2, 0.72, 1.0);
    b.rotation.y = i * 0.8;
    root.add(b);
  });

  return {
    root,
    dispose: () => disposeObject(root),
  };
}

function lambertLocal(color: string) {
  return new THREE.MeshLambertMaterial({ color });
}
