import * as THREE from 'three';
import { disposeEp02Group } from '../props/ep02Props';

type Env = { root: THREE.Group; dispose: () => void };

const lambert = (color: string) => new THREE.MeshLambertMaterial({ color });
const basic = (color: string) => new THREE.MeshBasicMaterial({ color });

function box(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  color: string,
  x: number,
  y: number,
  z: number,
  mat?: THREE.Material,
) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat ?? lambert(color));
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

/**
 * Perpustakaan tua hangat: rak buku tinggi di dinding belakang, tangga geser, meja baca
 * dengan lampu hijau, globe, kartu katalog, jendela lengkung malam, dan karpet.
 * Lantai y = 0, area tengah-kiri (x -0.8..0.6, z 0.2..1.2) dibiarkan kosong untuk karakter.
 */
export function createLibraryEnvironment(): Env {
  const root = new THREE.Group();

  // Lantai papan kayu & dinding
  box(root, 10, 0.1, 9, '#5B3A26', 0, -0.05, 0);
  for (let i = -4; i <= 4; i++) {
    box(root, 10, 0.004, 0.025, '#4A2E1E', 0, 0.003, i * 0.72);
  }
  box(root, 10, 5.2, 0.2, '#3E2A1E', 0, 2.6, -3.15); // dinding belakang
  box(root, 0.2, 5.2, 9, '#33231A', -3.65, 2.6, 0); // dinding kiri
  box(root, 0.2, 5.2, 9, '#33231A', 3.65, 2.6, 0); // dinding kanan
  box(root, 10, 0.18, 0.14, '#2A1B12', 0, 0.09, -3.02); // plinth

  // Karpet baca
  const rug = box(root, 3.4, 0.016, 2.2, '#7F1D1D', -0.1, 0.01, 0.35);
  box(rug, 2.9, 0.005, 1.7, '#991B1B', 0, 0.01, 0);
  box(rug, 2.4, 0.006, 1.2, '#B45309', 0, 0.012, 0);

  // Rak buku dinding belakang
  const shelfColors = ['#6B3F23', '#7C4A2D', '#5C341C'];
  const bookPalette = [
    '#7F1D1D',
    '#B45309',
    '#1D4ED8',
    '#166534',
    '#6D28D9',
    '#9F1239',
    '#0F766E',
    '#A16207',
    '#334155',
    '#BE123C',
  ];
  const bookMats = new Map<string, THREE.MeshLambertMaterial>();
  const bookMat = (color: string) => {
    let m = bookMats.get(color);
    if (!m) {
      m = lambert(color);
      bookMats.set(color, m);
    }
    return m;
  };

  const shelfUnits: [number, number][] = [
    [-2.75, 1.35],
    [-1.35, 1.35],
    [0.05, 1.35],
    [1.45, 1.35],
    [2.85, 1.25],
  ];
  shelfUnits.forEach(([cx, width], ui) => {
    const h = 3.35;
    const wood = lambert(shelfColors[ui % shelfColors.length]);
    box(root, width, h, 0.42, shelfColors[ui % shelfColors.length], cx, h / 2, -2.82, wood);
    box(root, width - 0.12, h - 0.22, 0.05, '#3A2416', cx, h / 2, -2.59, lambert('#3A2416'));
    // Frame rak
    box(root, width + 0.06, 0.12, 0.48, '#4B2E1B', cx, h + 0.06, -2.8);
    const levels = 5;
    for (let l = 0; l < levels; l++) {
      const shelfY = 0.32 + l * 0.63;
      box(root, width - 0.08, 0.045, 0.36, '#8B5A2B', cx, shelfY, -2.58);
      // Buku berjajar dengan tinggi/tebal bervariasi (deterministik)
      let bx = cx - width / 2 + 0.14;
      const end = cx + width / 2 - 0.12;
      let bi = 0;
      while (bx < end) {
        const seed = (ui * 31 + l * 17 + bi * 13) % 23;
        const bw = 0.045 + ((seed % 4) * 0.014);
        const bh = 0.34 + ((seed % 5) * 0.035);
        const color = bookPalette[(ui * 7 + l * 5 + bi * 3) % bookPalette.length];
        const book = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.25), bookMat(color));
        book.position.set(bx + bw / 2, shelfY + bh / 2 + 0.022, -2.54);
        if (bi % 9 === 8) {
          book.rotation.z = 0.22;
          book.position.x += 0.05;
        }
        root.add(book);
        bx += bw + 0.012;
        bi++;
      }
    }
  });

  // Tangga geser di rak kanan
  const ladderMat = lambert('#A16207');
  const railA = box(root, 0.06, 3.1, 0.06, '#A16207', 1.0, 1.55, -2.34, ladderMat);
  railA.rotation.z = 0.12;
  const railB = box(root, 0.06, 3.1, 0.06, '#A16207', 0.58, 1.55, -2.34, ladderMat);
  railB.rotation.z = 0.12;
  for (let r = 0; r < 7; r++) {
    box(root, 0.42, 0.04, 0.07, '#8B5A2B', 0.79, 0.42 + r * 0.4, -2.33);
  }

  // Jendela lengkung malam di celah rak tengah (?), dibuat di dinding kanan agar terlihat
  box(root, 0.08, 2.4, 1.7, '#2A1B12', 3.54, 2.75, 0.4);
  box(root, 0.05, 2.15, 1.46, '#0B1220', 3.48, 2.75, 0.4, basic('#0B1220'));
  const moon = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16), basic('#FEF3C7'));
  moon.rotation.y = -Math.PI / 2;
  moon.position.set(3.44, 3.15, 0.78);
  root.add(moon);
  box(root, 0.06, 2.2, 0.06, '#5B3A26', 3.45, 2.75, 0.4);
  box(root, 0.06, 0.06, 1.5, '#5B3A26', 3.45, 2.75, 0.4);

  // Meja baca di kanan depan + 2 kursi + lampu hijau
  const tableX = 1.9;
  const tableZ = 0.75;
  box(root, 2.1, 0.09, 1.0, '#7C4A2D', tableX, 0.91, tableZ);
  box(root, 2.0, 0.72, 0.12, '#5C341C', tableX, 0.46, tableZ - 0.36);
  [
    [tableX - 0.85, tableZ - 0.34],
    [tableX + 0.85, tableZ - 0.34],
    [tableX - 0.85, tableZ + 0.34],
    [tableX + 0.85, tableZ + 0.34],
  ].forEach(([lx, lz]) => box(root, 0.1, 0.88, 0.1, '#4B2E1B', lx, 0.44, lz));

  // Lampu bankir hijau di meja
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.05, 10), lambert('#B45309'));
  lampBase.position.set(tableX - 0.5, 0.98, tableZ + 0.15);
  const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.3, 6), lambert('#A16207'));
  lampStem.position.set(tableX - 0.5, 1.15, tableZ + 0.15);
  const lampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.17, 0.13, 10, 1, true),
    new THREE.MeshLambertMaterial({ color: '#15803D', side: THREE.DoubleSide }),
  );
  lampShade.position.set(tableX - 0.5, 1.34, tableZ + 0.15);
  const lampGlow = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), basic('#FEF9C3'));
  lampGlow.position.set(tableX - 0.5, 1.27, tableZ + 0.15);
  root.add(lampBase, lampStem, lampShade, lampGlow);

  // Tumpukan buku & buku terbuka di meja
  box(root, 0.34, 0.06, 0.26, '#991B1B', tableX + 0.2, 0.985, tableZ - 0.1);
  box(root, 0.3, 0.05, 0.23, '#1D4ED8', tableX + 0.22, 1.04, tableZ - 0.08);
  box(root, 0.32, 0.05, 0.24, '#A16207', tableX + 0.18, 1.09, tableZ - 0.09);
  box(root, 0.5, 0.025, 0.34, '#F8F1DC', tableX + 0.55, 0.97, tableZ + 0.16);
  box(root, 0.02, 0.03, 0.34, '#92400E', tableX + 0.55, 0.975, tableZ + 0.16);

  // Kursi kayu menghadap meja (2)
  const addChair = (x: number, z: number, rotY: number) => {
    const c = new THREE.Group();
    box(c, 0.46, 0.07, 0.44, '#8B5A2B', 0, 0.48, 0);
    box(c, 0.46, 0.62, 0.07, '#6B3F23', 0, 0.82, -0.2);
    [
      [-0.18, -0.16],
      [0.18, -0.16],
      [-0.18, 0.16],
      [0.18, 0.16],
    ].forEach(([lx, lz]) => box(c, 0.05, 0.46, 0.05, '#4B2E1B', lx, 0.23, lz));
    c.position.set(x, 0, z);
    c.rotation.y = rotY;
    root.add(c);
  };
  addChair(tableX - 0.35, tableZ + 0.62, Math.PI);
  addChair(tableX + 0.5, tableZ - 0.62, 0);

  // Globe di sudut kiri belakang
  const globeStand = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.06, 10), lambert('#4B2E1B'));
  globeStand.position.set(-2.35, 0.03, -1.65);
  const globePole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 6), lambert('#A16207'));
  globePole.position.set(-2.35, 0.3, -1.65);
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), lambert('#3B82C4'));
  globe.position.set(-2.35, 0.72, -1.65);
  globe.rotation.z = 0.35;
  root.add(globeStand, globePole, globe);
  // Daratan globe sederhana
  [
    [0.08, 0.08, 0.14, 0.09],
    [-0.1, -0.04, 0.1, 0.12],
    [0.04, -0.12, 0.09, 0.07],
  ].forEach(([gx, gy, sx, sy], i) => {
    const land = new THREE.Mesh(new THREE.SphereGeometry(0.14, 7, 6), lambert('#86C06C'));
    land.scale.set(sx * 5, sy * 5, 0.4);
    land.position.set(-2.35 + gx, 0.72 + gy, -1.65 + 0.19);
    land.rotation.z = i * 0.4;
    root.add(land);
  });

  // Kartu katalog di kiri depan
  box(root, 0.62, 1.0, 0.44, '#6B3F23', -2.55, 0.5, -0.55);
  for (let d = 0; d < 3; d++) {
    for (let r = 0; r < 4; r++) {
      box(root, 0.52, 0.17, 0.02, '#D6B48C', -2.55, 0.2 + r * 0.22, -0.32 - d * 0.005);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 5), basic('#FDE68A'));
      knob.position.set(-2.55, 0.2 + r * 0.22, -0.3);
      root.add(knob);
    }
  }

  // Lampu gantung bola hangat
  [-1.6, 0.1, 1.8].forEach((x) => {
    const z = x > 1 ? 0.7 : x < -1 ? -0.6 : -1.2;
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.5, 6), lambert('#1E293B'));
    cord.position.set(x, 4.2, z);
    const shade = new THREE.Mesh(
      new THREE.ConeGeometry(0.26, 0.24, 10, 1, true),
      new THREE.MeshLambertMaterial({ color: '#B45309', side: THREE.DoubleSide }),
    );
    shade.position.set(x, 3.5, z);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), basic('#FEF3C7'));
    bulb.position.set(x, 3.4, z);
    root.add(cord, shade, bulb);
  });

  // Tanaman pot di sudut kiri
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.42, 8), lambert('#7C4A2D'));
  pot.position.set(-3.0, 0.21, 0.9);
  const leafA = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.95, 6), lambert('#15803D'));
  leafA.position.set(-3.0, 0.86, 0.9);
  const leafB = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.62, 6), lambert('#22C55E'));
  leafB.position.set(-2.85, 0.72, 0.98);
  leafB.rotation.z = -0.32;
  root.add(pot, leafA, leafB);

  return { root, dispose: () => disposeEp02Group(root) };
}
