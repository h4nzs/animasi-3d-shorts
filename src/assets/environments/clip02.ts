import * as THREE from 'three';
import { disposeObject } from '../props/clip01LootProps';

export type FpsMapEnvironment = {
  root: THREE.Group;
  dispose: () => void;
};

/**
 * Peta FPS low-poly orisinal untuk Clip02 ("Skirmish Yard"):
 * courtyard (z 9..-5) -> gang sempit (z -5..-22) -> kompleks gudang (z -22..-40).
 * Semua geometri/material prosedural orisinal dan dibuang lewat dispose().
 */
export function createFpsMapEnvironment(): FpsMapEnvironment {
  const root = new THREE.Group();
  root.name = 'clip02FpsMap';

  const sand = new THREE.MeshLambertMaterial({ color: '#D7BE96' });
  const sandDark = new THREE.MeshLambertMaterial({ color: '#C2A377' });
  const concrete = new THREE.MeshLambertMaterial({ color: '#A8A29E' });
  const concreteDark = new THREE.MeshLambertMaterial({ color: '#78716C' });
  const asphalt = new THREE.MeshLambertMaterial({ color: '#57534E' });
  const alley = new THREE.MeshLambertMaterial({ color: '#8A7F72' });
  const wallCream = new THREE.MeshLambertMaterial({ color: '#E7D8B8' });
  const wallSand = new THREE.MeshLambertMaterial({ color: '#D9B98A' });
  const wallOchre = new THREE.MeshLambertMaterial({ color: '#C99A5B' });
  const wallGrey = new THREE.MeshLambertMaterial({ color: '#B8B2A7' });
  const roofMat = new THREE.MeshLambertMaterial({ color: '#8B5E3C' });
  const roofDark = new THREE.MeshLambertMaterial({ color: '#57402E' });
  const wood = new THREE.MeshLambertMaterial({ color: '#A4713F' });
  const metalBlue = new THREE.MeshLambertMaterial({ color: '#3B6E8F' });
  const metalRed = new THREE.MeshLambertMaterial({ color: '#B4452F' });
  const metalGreen = new THREE.MeshLambertMaterial({ color: '#5E7A4A' });
  const glass = new THREE.MeshLambertMaterial({ color: '#2D4A63' });
  const door = new THREE.MeshLambertMaterial({ color: '#6B4226' });
  const leaf = new THREE.MeshLambertMaterial({ color: '#4D7C3A' });
  const leafDark = new THREE.MeshLambertMaterial({ color: '#3A6230' });
  const trunk = new THREE.MeshLambertMaterial({ color: '#8A6A45' });
  const stripe = new THREE.MeshLambertMaterial({ color: '#EAB308' });
  const white = new THREE.MeshLambertMaterial({ color: '#F1F5F9' });

  const addBox = (
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    ry = 0,
  ) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.y = ry;
    root.add(mesh);
    return mesh;
  };

  const addCyl = (
    rTop: number,
    rBot: number,
    h: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    seg = 8,
  ) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), mat);
    mesh.position.set(x, y, z);
    root.add(mesh);
    return mesh;
  };

  const building = (
    w: number,
    h: number,
    d: number,
    x: number,
    z: number,
    mat: THREE.Material,
    roof: THREE.Material = roofMat,
    windowRows = 2,
  ) => {
    addBox(w, h, d, mat, x, h / 2, z);
    addBox(w + 0.35, 0.28, d + 0.35, roof, x, h + 0.12, z);
    // Jendela pseudo-deterministik pada dua sisi menghadap gang/jalan.
    const cols = Math.max(1, Math.floor(Math.min(w, d) / 1.6));
    for (let r = 0; r < windowRows; r++) {
      for (let c = 0; c < cols; c++) {
        const off = (c - (cols - 1) / 2) * 1.35;
        const y = 1.75 + r * 2.0;
        if (y > h - 0.9) continue;
        if (w >= d) {
          addBox(0.72, 0.82, 0.06, glass, x + off, y, z + d / 2 + 0.04);
          addBox(0.72, 0.82, 0.06, glass, x + off, y, z - d / 2 - 0.04);
        } else {
          addBox(0.06, 0.82, 0.72, glass, x + w / 2 + 0.04, y, z + off);
          addBox(0.06, 0.82, 0.72, glass, x - w / 2 - 0.04, y, z + off);
        }
      }
    }
  };

  const crate = (x: number, y: number, z: number, s = 0.8, ry = 0) => {
    const g = addBox(s, s, s, wood, x, y + s / 2, z, ry);
    addBox(s * 1.04, 0.09, s * 1.04, wood, x, y + s * 0.78, z, ry);
    addBox(s * 1.04, 0.09, s * 1.04, wood, x, y + s * 0.2, z, ry);
    return g;
  };

  const barrel = (x: number, z: number, mat: THREE.Material, y = 0) => {
    addCyl(0.3, 0.3, 0.85, mat, x, y + 0.425, z, 10);
    addCyl(0.32, 0.32, 0.07, concreteDark, x, y + 0.68, z, 10);
    addCyl(0.32, 0.32, 0.07, concreteDark, x, y + 0.2, z, 10);
  };

  const palm = (x: number, z: number, scale = 1, seed = 0) => {
    addCyl(0.16 * scale, 0.24 * scale, 3.4 * scale, trunk, x, 1.7 * scale, z, 7).rotation.z = 0.06 + seed * 0.02;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + seed * 0.7;
      const frond = addBox(0.55 * scale, 0.08, 1.7 * scale, i % 2 ? leaf : leafDark, x + Math.sin(a) * 0.75 * scale, 3.55 * scale, z + Math.cos(a) * 0.75 * scale);
      frond.rotation.set(0.38 * Math.cos(a), a, -0.38 * Math.sin(a));
    }
  };

  // ---- Tanah & zona ----
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 220), sand);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, -14);
  root.add(ground);

  // Courtyard plaza (z 9..-5)
  addBox(16, 0.06, 14.5, asphalt, 0, 0.03, 2.0);
  addBox(16.6, 0.08, 0.25, concrete, 0, 0.06, 9.1);
  addBox(16.6, 0.08, 0.25, concrete, 0, 0.06, -5.1);
  for (let z = 7; z > -4; z -= 2.4) addBox(0.16, 0.02, 1.1, white, 0, 0.065, z);
  addBox(7.4, 0.07, 2.4, concrete, -0.2, 0.035, 3.2);

  // Low barriers di ujung courtyard (celah di tengah)
  for (const [bx, bz, bw] of [
    [-5.2, -4.2, 3.0],
    [5.4, -4.2, 3.0],
    [-1.9, -3.4, 1.4],
  ] as [number, number, number][]) {
    addBox(bw, 0.85, 0.34, concrete, bx, 0.46, bz);
    addBox(bw, 0.12, 0.42, concreteDark, bx, 0.92, bz);
  }
  // Traffic barrier merah-putih
  addBox(1.5, 0.34, 0.24, white, 2.1, 0.62, -3.7);
  addBox(1.5, 0.15, 0.26, metalRed, 2.1, 0.62, -3.7);

  // Gang (z -5..-22)
  addBox(4.2, 0.05, 17.4, alley, 0, 0.028, -13.5);
  addBox(0.18, 0.03, 17.0, concreteDark, -1.75, 0.06, -13.5);
  addBox(0.18, 0.03, 17.0, concreteDark, 1.75, 0.06, -13.5);

  // Kompleks gudang (z -22..-40)
  addBox(16, 0.06, 19, concrete, 0, 0.03, -31.0);
  addBox(16, 0.03, 0.2, stripe, 0, 0.065, -22.0);
  addBox(16, 0.03, 0.2, stripe, 0, 0.065, -40.0);

  // ---- Bangunan sisi courtyard ----
  building(5.2, 6.4, 6.0, -9.8, 5.2, wallCream, roofMat, 2);
  building(5.2, 5.2, 5.4, -9.6, -1.2, wallSand, roofDark, 2);
  building(5.2, 7.2, 6.2, 9.8, 5.0, wallOchre, roofMat, 3);
  building(5.4, 5.6, 5.6, 10.0, -1.4, wallGrey, roofDark, 2);
  // Bangunan latar courtyard (pintu masuk gang di tengah)
  building(4.6, 6.8, 3.2, -4.65, -7.4, wallCream, roofMat, 2);
  building(4.6, 6.0, 3.2, 4.65, -7.4, wallSand, roofDark, 2);
  addBox(1.2, 6.8, 3.2, wallCream, -2.9, 3.4, -7.4);
  addBox(1.2, 6.8, 3.2, wallSand, 2.9, 3.4, -7.4);
  // Gerbang gang
  addBox(4.4, 0.7, 1.1, concrete, 0, 5.9, -6.1);
  addBox(0.75, 5.8, 1.1, concrete, -2.15, 2.9, -6.1);
  addBox(0.75, 5.8, 1.1, concrete, 2.15, 2.9, -6.1);
  addBox(0.34, 0.34, 0.1, stripe, 0, 5.9, -5.5);

  // ---- Bangunan gang kiri & kanan ----
  const alleyLeft: [number, number, number, string][] = [
    [-8.5, 6.2, 4.0, 'cream'],
    [-12.6, 7.4, 4.2, 'sand'],
    [-17.0, 5.8, 4.4, 'ochre'],
  ];
  const alleyRight: [number, number, number, string][] = [
    [-8.4, 7.0, 4.1, 'sand'],
    [-12.8, 6.0, 4.3, 'grey'],
    [-17.1, 7.6, 4.2, 'cream'],
  ];
  const wallFor = (n: string) =>
    n === 'cream' ? wallCream : n === 'sand' ? wallSand : n === 'ochre' ? wallOchre : wallGrey;
  for (const [z, h, d, m] of alleyLeft) {
    building(4.4, h, d, -4.55, z, wallFor(m), roofMat, 2);
    // Pintu + kanopi
    addBox(0.08, 1.8, 1.0, door, -2.3, 0.95, z + 0.5);
    addBox(0.7, 0.1, 1.4, metalRed, -2.0, 2.2, z + 0.5);
  }
  for (const [z, h, d, m] of alleyRight) {
    building(4.4, h, d, 4.55, z, wallFor(m), roofDark, 2);
    addBox(0.08, 1.8, 1.0, door, 2.3, 0.95, z - 0.4);
    addBox(0.7, 0.1, 1.4, metalBlue, 2.0, 2.2, z - 0.4);
  }
  // Pagar penghubung gang ke gudang
  addBox(5.4, 2.6, 0.5, concrete, -5.6, 1.3, -21.4);
  addBox(5.4, 2.6, 0.5, concrete, 5.6, 1.3, -21.4);
  addBox(5.6, 0.6, 0.7, concreteDark, -5.6, 2.85, -21.4);
  addBox(5.6, 0.6, 0.7, concreteDark, 5.6, 2.85, -21.4);

  // ---- Kompleks gudang ----
  // Dinding perimeter
  addBox(16.6, 3.2, 0.5, wallGrey, 0, 1.6, -40.2);
  addBox(0.5, 3.2, 18.4, wallGrey, -8.1, 1.6, -31.0);
  addBox(0.5, 3.2, 18.4, wallGrey, 8.1, 1.6, -31.0);
  // Atap parsial + pilar
  addBox(16.4, 0.35, 7.2, roofDark, 0, 4.3, -36.6);
  for (const x of [-7.6, -3.8, 0, 3.8, 7.6]) {
    addBox(0.36, 4.2, 0.36, concreteDark, x, 2.1, -33.2);
  }
  // Gudang belakang (pintu besar)
  addBox(10.4, 5.0, 0.5, wallCream, 0, 2.5, -39.9);
  addBox(3.0, 3.4, 0.16, door, 0, 1.7, -39.6);
  addBox(0.12, 3.4, 0.2, concreteDark, 0, 1.7, -39.5);
  // Pintu samping kiri
  addBox(0.5, 2.8, 1.6, door, -7.85, 1.4, -27.0);

  // Container laut (lorong & gudang)
  const container = (x: number, z: number, mat: THREE.Material, ry = 0, stack = 1) => {
    for (let i = 0; i < stack; i++) {
      addBox(2.5, 2.5, 5.6, mat, x, 1.25 + i * 2.5, z, ry);
      const rib = addBox(2.56, 2.4, 0.12, concreteDark, x, 1.25 + i * 2.5, z, ry);
      rib.scale.x = 0.6;
    }
  };
  container(4.6, -26.3, metalRed);
  container(-4.9, -25.8, metalBlue, 0.04);
  container(5.2, -32.0, metalGreen, 0);
  container(-5.0, -35.8, metalRed, 0.02, 2);
  container(0.2, -38.4, metalBlue, 0);

  // Watchtower courtyard
  for (const [x, z] of [
    [-3.4, 6.8],
    [-2.2, 6.8],
    [-3.4, 5.6],
    [-2.2, 5.6],
  ] as [number, number][]) {
    addBox(0.16, 3.2, 0.16, wood, x, 1.6, z);
  }
  addBox(2.0, 0.22, 2.0, wood, -2.8, 3.25, 6.2);
  addBox(2.0, 0.9, 0.12, wood, -2.8, 3.8, 7.1);
  addBox(0.12, 0.9, 2.0, wood, -3.7, 3.8, 6.2);
  addBox(2.2, 0.18, 2.2, roofMat, -2.8, 4.5, 6.2);
  for (let i = 0; i < 5; i++) addBox(0.12, 0.06, 0.28, wood, -3.7 + i * 0.02, 0.34 + i * 0.62, 7.4 - i * 0.02);

  // Crates & barrels
  crate(-1.4, 0, 1.2, 0.85, 0.2);
  crate(-1.2, 0.85, 1.2, 0.62, -0.15);
  crate(3.6, 0, 0.4, 0.9, 0.1);
  crate(-4.6, 0, 2.4, 0.8, 0.35);
  crate(-4.4, 0.8, 2.4, 0.58, 0.05);
  // crates gang
  crate(1.25, 0, -11.6, 0.72, 0.2);
  crate(1.3, 0.72, -11.6, 0.5, -0.1);
  crate(-1.3, 0, -15.4, 0.75, 0.1);
  crate(-1.35, 0.75, -15.4, 0.52, 0.3);
  crate(1.2, 0, -18.6, 0.7, -0.2);
  // crates gudang
  crate(-6.8, 0, -29.2, 0.9, 0.1);
  crate(-6.7, 0.9, -29.2, 0.6, -0.2);
  crate(1.6, 0, -29.4, 0.85, 0.25);
  crate(2.4, 0, -24.4, 0.8, 0.05);
  crate(-2.6, 0, -31.4, 0.9, 0.15);
  crate(-2.55, 0.9, -31.4, 0.6, 0.35);

  barrel(2.5, 2.6, metalBlue);
  barrel(2.95, 2.35, metalBlue);
  barrel(-1.9, -8.8, metalRed);
  barrel(1.7, -14.2, metalGreen);
  barrel(-1.8, -19.6, metalRed);
  barrel(6.4, -28.8, metalBlue);
  barrel(6.75, -28.3, metalGreen);
  barrel(-6.9, -33.2, metalRed);

  // Tiang lampu & bendera target
  addCyl(0.07, 0.09, 4.0, concreteDark, 1.2, 2.0, 5.6, 6);
  addBox(0.5, 0.14, 0.3, stripe, 1.2, 4.0, 5.5);
  addCyl(0.06, 0.08, 3.4, concreteDark, -1.8, 1.7, -10.6, 6);
  addBox(0.46, 0.12, 0.26, stripe, -1.8, 3.4, -10.6);
  addCyl(0.06, 0.08, 3.2, concreteDark, 1.9, 1.6, -24.8, 6);
  addBox(0.46, 0.12, 0.26, stripe, 1.9, 3.2, -24.8);

  // Palem
  palm(-6.6, 7.4, 1.05, 1);
  palm(6.9, 7.0, 0.95, 2);
  palm(-6.4, -5.8, 1.0, 3);
  palm(6.4, -20.0, 0.9, 4);
  palm(-9.6, -22.8, 1.1, 5);

  // Bukit & skyline jauh
  const hillGeo = new THREE.SphereGeometry(1, 12, 8);
  const hillMat = new THREE.MeshLambertMaterial({ color: '#C9A97A' });
  const hills: [number, number, number, number, number][] = [
    [-30, -2, -58, 22, 7],
    [28, -2, -62, 26, 8],
    [0, -2, -72, 30, 9],
    [-44, -2, -30, 20, 6],
    [46, -2, -34, 22, 7],
  ];
  for (const [x, y, z, sx, sy] of hills) {
    const h = new THREE.Mesh(hillGeo, hillMat);
    h.position.set(x, y, z);
    h.scale.set(sx, sy, 14);
    root.add(h);
  }
  // Skyline blok jauh
  const farMat = new THREE.MeshLambertMaterial({ color: '#B9A789' });
  const far: [number, number, number, number][] = [
    [-12, 8, -50, 4],
    [-7, 11, -54, 4.6],
    [-1.5, 7, -52, 3.6],
    [4.5, 10, -55, 4.4],
    [10.5, 8, -50, 4.2],
    [16, 12, -56, 5],
    [-19, 10, -53, 4.6],
  ];
  for (const [x, h, z, w] of far) addBox(w, h, 4, farMat, x, h / 2, z);

  return {
    root,
    dispose: () => disposeObject(root),
  };
}
