import * as THREE from 'three';
import {
  disposeGroup,
  createBed,
  createCardboardBox,
  createCoffeeMachine,
  createFloorLamp,
  createNeonSign,
  createSofa,
  createWallClock,
  createPizzaBox,
} from '../props/extraProps';

const lambert = (color: string) => new THREE.MeshLambertMaterial({ color });
const basic = (color: string) => new THREE.MeshBasicMaterial({ color });

function box(
  w: number,
  h: number,
  d: number,
  color: string,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material = lambert(color),
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
}

export type ExtraEnvironment = {
  root: THREE.Group;
  dispose: () => void;
};

/** Kamar tidur hangat: kayu, lampu lantai, tempat tidur, sofa kecil, string light. */
export function createCozyRoomEnvironment(): ExtraEnvironment {
  const root = new THREE.Group();

  root.add(box(8, 0.1, 6, '#8B5E3C', 0, -0.05, 0)); // lantai kayu
  root.add(box(8, 4.4, 0.2, '#F3E0CC', 0, 2.2, -2.6)); // dinding belakang
  root.add(box(0.2, 4.4, 6, '#EAD2B8', -3.4, 2.2, 0)); // dinding kiri

  // Karpet bulat-ish
  const rug = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.02, 20), lambert('#C08457'));
  rug.position.set(-0.2, 0.012, -0.2);
  root.add(rug);

  // Jendela malam dengan bingkai
  root.add(box(1.9, 1.5, 0.06, '#78350F', -1.35, 2.2, -2.48));
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(1.68, 1.28), basic('#1E293B'));
  sky.position.set(-1.35, 2.2, -2.44);
  root.add(sky);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), basic('#FEF3C7'));
  moon.position.set(-1.0, 2.5, -2.43);
  root.add(moon);
  root.add(box(0.06, 1.3, 0.05, '#78350F', -1.35, 2.2, -2.43));

  // Tempat tidur di kanan belakang
  const bed = createBed();
  bed.position.set(1.55, 0, -1.55);
  bed.rotation.y = -0.12;
  root.add(bed);

  // Sofa kecil di kiri depan
  const sofa = createSofa('#7C3AED');
  sofa.position.set(-1.75, 0, 0.85);
  sofa.rotation.y = 1.25;
  sofa.scale.setScalar(0.82);
  root.add(sofa);

  // Lampu lantai
  const lamp = createFloorLamp('#FBCFE8', '#FDE68A');
  lamp.position.set(1.05, 0, 0.55);
  root.add(lamp);

  // Meja samping + piza + jam
  root.add(box(0.9, 0.06, 0.6, '#A16207', 0.5, 0.56, -1.5));
  root.add(box(0.08, 0.56, 0.08, '#78350F', 0.1, 0.28, -1.5));
  root.add(box(0.08, 0.56, 0.08, '#78350F', 0.9, 0.28, -1.5));
  const pizza = createPizzaBox();
  pizza.position.set(0.5, 0.59, -1.5);
  pizza.scale.setScalar(0.85);
  root.add(pizza);

  const clock = createWallClock();
  clock.position.set(0.5, 2.6, -2.45);
  root.add(clock);

  // Poster abstrak
  const poster1 = box(0.75, 1.0, 0.04, '#FDE68A', 0.4, 1.75, -2.48);
  const poster2 = box(0.55, 0.75, 0.04, '#FDA4AF', 0.75, 2.35, -2.47);
  root.add(poster1, poster2);

  // String light di dinding belakang
  const bulbColors = ['#FDE68A', '#FCA5A5', '#BFDBFE', '#BBF7D0'];
  for (let i = 0; i < 8; i++) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), basic(bulbColors[i % 4]));
    bulb.position.set(-2.9 + i * 0.78, 3.15 - Math.abs(i - 3.5) * 0.08, -2.45);
    root.add(bulb);
  }

  return { root, dispose: () => disposeGroup(root) };
}

/** Gang kota malam: lorong sempit, neon di dalam frame, skyline + jendela menyala, lampu jalan, genangan. */
export function createNightStreetEnvironment(
  options: { includePizza?: boolean } = {},
): ExtraEnvironment {
  const root = new THREE.Group();

  // Aspal memanjang sampai kaki skyline; lorong dibuka di ujung belakang (tanpa dinding belakang).
  root.add(box(7, 0.1, 11, '#1F2937', 0, -0.05, -1.5));
  root.add(box(0.4, 5.5, 7.6, '#1B2434', -2.7, 2.75, 0)); // dinding kiri
  const rightWall = box(0.4, 5.5, 7.6, '#222B3A', 2.8, 2.75, 0); // dinding kanan
  root.add(rightWall);

  // Genangan tipis + pantulan neon datar (tanpa lighting, hemat).
  const puddle = new THREE.Mesh(
    new THREE.CircleGeometry(1.25, 18),
    new THREE.MeshBasicMaterial({ color: '#312E81', transparent: true, opacity: 0.55 }),
  );
  puddle.rotation.x = -Math.PI / 2;
  puddle.scale.set(1.6, 0.7, 1);
  puddle.position.set(0.2, 0.005, 0.75);
  root.add(puddle);

  const reflection = (color: string, x: number, z: number, w: number, d: number, opacity: number) => {
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity }),
    );
    plane.rotation.x = -Math.PI / 2;
    plane.position.set(x, 0.01, z);
    root.add(plane);
  };
  reflection('#F472B6', 1.05, -2.6, 0.55, 2.2, 0.12);
  reflection('#22D3EE', 0.15, -2.9, 0.45, 1.8, 0.1);
  reflection('#A3E635', -1.15, -2.7, 0.5, 2.0, 0.1);

  // Papan neon menghadap kamera, di depan skyline agar terbaca di frame 9:16.
  const neon1 = createNeonSign('#F472B6', '#22D3EE');
  neon1.position.set(1.35, 2.75, -4.35);
  neon1.scale.setScalar(0.95);
  root.add(neon1);

  const neon2 = createNeonSign('#A3E635', '#FACC15');
  neon2.position.set(-1.45, 2.95, -4.35);
  neon2.scale.setScalar(0.95);
  root.add(neon2);

  // Lampu jalan: tiang + kepala lampu + kerucut cahaya
  const poleMat = lambert('#0F172A');
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 3.6, 8), poleMat);
  pole.position.set(-1.9, 1.8, 0.9);
  const arm = box(1.0, 0.08, 0.08, '#0F172A', -1.45, 3.55, 0.9, poleMat);
  const head = box(0.5, 0.14, 0.26, '#1F2937', -1.0, 3.48, 0.9, poleMat);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.2), basic('#FEF9C3'));
  glow.rotation.x = Math.PI / 2;
  glow.position.set(-1.0, 3.4, 0.9);
  const cone = new THREE.Mesh(
    new THREE.ConeGeometry(1.4, 3.4, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: '#FEF9C3', transparent: true, opacity: 0.07, side: THREE.DoubleSide }),
  );
  cone.position.set(-1.0, 1.7, 0.9);
  root.add(pole, arm, head, glow, cone);

  // Skyline jauh: warna lebih terang dari langit (#0B1120) + jendela menyala deterministik.
  const skyline = [
    [-2.85, 3.1, 1.35, '#1E293B'],
    [-1.55, 4.5, 1.25, '#1E3A5F'],
    [-0.3, 3.7, 1.2, '#1E293B'],
    [0.95, 5.0, 1.35, '#273449'],
    [2.25, 3.4, 1.55, '#1E3A5F'],
  ] as const;
  const litColors = ['#FDE68A', '#93C5FD', '#FCA5A5'] as const;

  skyline.forEach(([x, h, w, c], bi) => {
    const zCenter = -5.8;
    const frontZ = zCenter + 0.26;
    root.add(box(w, h, 0.5, c, x, h / 2, zCenter));

    const rows = Math.max(3, Math.floor((h - 0.9) / 0.58));
    for (let r = 0; r < rows; r++) {
      for (let k = 0; k < 2; k++) {
        const lit = (bi + r * 2 + k) % 3 !== 0;
        const win = new THREE.Mesh(
          new THREE.PlaneGeometry(0.14, 0.2),
          basic(lit ? litColors[(bi + r + k) % 3] : '#334155'),
        );
        win.position.set(x - w * 0.22 + k * w * 0.44, 0.55 + r * 0.58, frontZ);
        root.add(win);
      }
    }
  });

  // Kardus & piza di pinggir jalan
  const crateMat = lambert('#7C2D12');
  root.add(box(0.6, 0.5, 0.6, '#7C2D12', 1.55, 0.25, -1.9, crateMat));
  if (options.includePizza !== false) {
    const pizza = createPizzaBox();
    pizza.position.set(1.55, 0.5, -1.9);
    pizza.rotation.y = 0.4;
    root.add(pizza);
  }
  const cardboard = createCardboardBox();
  cardboard.position.set(-1.2, 0, -2.6);
  cardboard.rotation.y = -0.3;
  root.add(cardboard);

  return { root, dispose: () => disposeGroup(root) };
}

/** Kafe kecil hangat: counter, mesin kopi, rak, lampu gantung, meja-stool. */
export function createCafeEnvironment(): ExtraEnvironment {
  const root = new THREE.Group();

  root.add(box(8, 0.1, 7, '#D6B48C', 0, -0.05, 0)); // lantai
  root.add(box(8, 4.6, 0.2, '#3F2A20', 0, 2.3, -2.9)); // dinding belakang
  root.add(box(0.2, 4.6, 7, '#4B3124', -3.4, 2.3, 0)); // dinding kiri

  // Kulit dinding bawah (wainscot)
  root.add(box(8, 1.0, 0.08, '#5B3A29', 0, 0.5, -2.79));

  // Counter kayu
  root.add(box(3.6, 0.95, 0.85, '#7C4A2D', 0.6, 0.475, -1.95));
  root.add(box(3.7, 0.08, 0.95, '#D9A066', 0.6, 0.99, -1.95));
  // Panel depan counter
  root.add(box(3.3, 0.62, 0.04, '#A1623D', 0.6, 0.48, -1.5));

  // Mesin kopi + cangkir di counter
  const machine = createCoffeeMachine();
  machine.position.set(1.55, 1.03, -1.95);
  machine.rotation.y = 0.05;
  root.add(machine);

  const cupMat = lambert('#F8FAFC');
  for (let i = 0; i < 3; i++) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.14, 10), cupMat);
    cup.position.set(-0.15 + i * 0.26, 1.1, -1.7);
    root.add(cup);
  }

  // Rak dinding + gelas/toples
  root.add(box(2.6, 0.07, 0.34, '#8B5A2B', 0.9, 2.25, -2.62));
  root.add(box(2.6, 0.07, 0.34, '#8B5A2B', 0.9, 2.85, -2.62));
  const jarColors = ['#FBBF24', '#F87171', '#34D399', '#A78BFA', '#F97316', '#60A5FA'];
  for (let i = 0; i < 6; i++) {
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.3, 10), lambert(jarColors[i]));
    jar.position.set(-0.2 + i * 0.42, 2.44, -2.6);
    root.add(jar);
  }
  for (let i = 0; i < 4; i++) {
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.16), lambert(i % 2 ? '#92400E' : '#F59E0B'));
    bag.position.set(0.1 + i * 0.42, 3.06, -2.6);
    root.add(bag);
  }

  // Papan menu kapur
  root.add(box(1.5, 1.05, 0.06, '#14532D', -1.55, 2.65, -2.76));
  const chalkLine = basic('#F8FAFC');
  [0.25, 0.05, -0.15, -0.35].forEach((dy, i) => {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(0.95 - i * 0.12, 0.05), chalkLine);
    line.position.set(-1.62, 2.65 + dy, -2.72);
    root.add(line);
  });

  // Lampu gantung (3) dengan bohlam hangat
  [-1.1, 0.4, 1.8].forEach((x) => {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.1, 6), lambert('#1E293B'));
    cord.position.set(x, 3.75, -1.9);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.3, 12, 1, true), lambert('#F59E0B'));
    shade.material.side = THREE.DoubleSide;
    shade.position.set(x, 3.12, -1.9);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), basic('#FEF3C7'));
    bulb.position.set(x, 3.02, -1.9);
    root.add(cord, shade, bulb);
  });

  // Meja bundar + 2 stool di kanan depan
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.07, 16), lambert('#D9A066'));
  tableTop.position.set(1.45, 0.86, 0.55);
  const tablePole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.82, 8), lambert('#1E293B'));
  tablePole.position.set(1.45, 0.42, 0.55);
  const tableBase = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.05, 12), lambert('#1E293B'));
  tableBase.position.set(1.45, 0.03, 0.55);
  root.add(tableTop, tablePole, tableBase);

  [[0.65, 0.55], [2.25, 0.55]].forEach(([x, z]) => {
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.09, 12), lambert('#B45309'));
    seat.position.set(x, 0.58, z);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.55, 8), lambert('#1E293B'));
    leg.position.set(x, 0.29, z);
    root.add(seat, leg);
  });

  // Tanaman pot di kiri depan
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.42, 8), lambert('#B45309'));
  pot.position.set(-2.3, 0.21, 1.2);
  const leaf1 = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.85, 6), lambert('#16A34A'));
  leaf1.position.set(-2.3, 0.8, 1.2);
  const leaf2 = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.6, 6), lambert('#22C55E'));
  leaf2.position.set(-2.14, 0.7, 1.26);
  leaf2.rotation.z = -0.3;
  root.add(pot, leaf1, leaf2);

  // Karpet kecil
  root.add(box(3.0, 0.015, 1.8, '#7F1D1D', 0.5, 0.008, 0.4));

  return { root, dispose: () => disposeGroup(root) };
}

/** Tinggi permukaan jalan relatif terhadap trotoar (trotoar di y = 0). */
export const SIDEWALK_ROAD_Y = -0.13;

/** Trotoar kota sore: jalan 2 arah, zebra cross, toko-toko berawning, pohon, lampu, halte, bangku, hidran. */
export function createSidewalkEnvironment(): ExtraEnvironment {
  const root = new THREE.Group();

  const roadMat = lambert('#3B4252');
  const curbMat = lambert('#E5E7EB');
  const grooveMat = basic('#B6AFA2');
  const whiteMat = basic('#F8FAFC');
  const yellowMat = basic('#FDE047');

  // Trotoar dekat (z -0.3..2.4) & jauh (z -4.2..-2.9), keduanya top y = 0.
  root.add(box(20, 0.14, 2.7, '#D8D3C8', 0, -0.07, 1.05));
  root.add(box(20, 0.14, 1.3, '#CFCAC0', 0, -0.07, -3.55));
  // Jalan (z -2.9..-0.55), top y = SIDEWALK_ROAD_Y.
  root.add(box(20, 0.1, 2.35, '#3B4252', 0, SIDEWALK_ROAD_Y - 0.05, -1.725, roadMat));
  // Kanstin / curb.
  root.add(box(20, 0.16, 0.25, '#E5E7EB', 0, -0.06, -0.425, curbMat));
  root.add(box(20, 0.16, 0.2, '#D9DDE3', 0, -0.06, -2.98, curbMat));

  // Nat ubin trotoar dekat.
  for (let i = -10; i <= 10; i++) {
    root.add(box(0.02, 0.004, 2.66, '#B6AFA2', i, 0.003, 1.05, grooveMat));
  }
  [0.42, 1.32, 2.18].forEach((z) => root.add(box(20, 0.004, 0.02, '#B6AFA2', 0, 0.003, z, grooveMat)));

  // Marka putus-putus tengah jalan.
  for (let i = -8; i <= 8; i++) {
    root.add(box(0.72, 0.008, 0.08, '#FDE047', i * 1.35, SIDEWALK_ROAD_Y + 0.005, -1.725, yellowMat));
  }
  // Zebra cross di kanan.
  for (let i = 0; i < 6; i++) {
    root.add(box(0.32, 0.008, 2.15, '#F8FAFC', 2.0 + i * 0.5, SIDEWALK_ROAD_Y + 0.006, -1.725, whiteMat));
  }

  // Gedung toko di belakang trotoar jauh (fasad depan z = -4.4).
  const buildings = [
    [-4.3, 2.5, 4.7, '#E9D3B8', '#EF4444', '#78350F'],
    [-1.65, 2.7, 6.3, '#CFE0E8', '#0EA5E9', '#0F172A'],
    [1.15, 2.5, 4.3, '#F4C7B0', '#F59E0B', '#1E293B'],
    [3.9, 2.9, 5.5, '#D8C4E0', '#10B981', '#312E81'],
    [-7.0, 2.6, 4.0, '#E5D4A8', '#F97316', '#3B2A1A'],
    [6.8, 2.7, 5.0, '#C9D8C4', '#EF4444', '#1F2937'],
  ] as const;

  buildings.forEach(([x, w, h, color, awning, frame], bi) => {
    const zCenter = -5.3;
    const front = -4.4;
    root.add(box(w, h, 1.8, color, x, h / 2, zCenter, lambert(color)));
    root.add(box(w + 0.14, 0.22, 1.94, '#94A3B8', x, h + 0.11, zCenter));
    root.add(box(w * 0.88, 0.12, 0.5, '#64748B', x, h + 0.26, zCenter));

    // Atap: unit AC + tandon.
    root.add(box(0.55, 0.32, 0.45, '#CBD5E1', x + w * 0.24, h + 0.42, zCenter + 0.3));
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.62, 10), lambert('#94A3B8'));
    tank.position.set(x - w * 0.26, h + 0.62, zCenter - 0.25);
    root.add(tank);

    // Jendela lantai atas.
    const cols = w > 2.5 ? 3 : 2;
    const rows = Math.max(1, Math.floor((h - 2.7) / 0.78));
    const lit = ['#93C5FD', '#BAE6FD', '#60A5FA'];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const wx = x - w * 0.32 + (c * w * 0.64) / (cols - 1);
        const wy = 2.75 + r * 0.78;
        const glass = basic((bi + r + c) % 4 === 0 ? '#FEF3C7' : lit[(bi + c) % 3]);
        root.add(box(0.46, 0.54, 0.05, '#334155', wx, wy, front + 0.02));
        root.add(box(0.38, 0.46, 0.06, '#38BDF8', wx, wy, front + 0.04, glass));
      }
    }

    // Toko lantai dasar: etalase, pintu, awning.
    root.add(box(w * 0.74, 1.5, 0.07, '#475569', x - w * 0.08, 1.15, front + 0.02, lambert(frame)));
    root.add(box(w * 0.66, 1.34, 0.08, '#1E3A5F', x - w * 0.08, 1.15, front + 0.05));
    root.add(box(w * 0.12, 1.28, 0.09, '#94A3B8', x + w * 0.16, 1.15, front + 0.05));
    const awningMesh = box(w * 0.86, 0.16, 0.62, awning, x, 2.12, front + 0.34, lambert(awning));
    awningMesh.rotation.x = 0.18;
    root.add(awningMesh);
    // papan nama toko polos (tanpa teks).
    root.add(box(w * 0.62, 0.28, 0.08, '#F8FAFC', x, 2.52, front + 0.05, basic('#F8FAFC')));
  });

  // Pohon low-poly.
  const addTree = (x: number, z: number, sc = 1, parent: THREE.Object3D = root) => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1 * sc, 0.15 * sc, 1.55 * sc, 7), lambert('#7C4A2D'));
    trunk.position.set(x, 0.775 * sc, z);
    parent.add(trunk);
    const leafColors = ['#4ADE80', '#22C55E', '#16A34A'];
    const blobs: [number, number, number, number][] = [
      [0, 1.95, 0, 0.78],
      [0.38, 1.6, 0.1, 0.56],
      [-0.34, 1.68, -0.08, 0.52],
      [0.05, 2.4, -0.05, 0.5],
    ];
    blobs.forEach(([bx, by, bz, r], i) => {
      const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(r * sc, 0), lambert(leafColors[i % 3]));
      leaf.position.set(x + bx * sc, by * sc, z + bz * sc);
      parent.add(leaf);
    });
  };
  // Pohon trotoar dekat dikelompokkan agar bisa disembunyikan saat shot kendaraan (tidak menutupi mobil).
  const fgTrees = new THREE.Group();
  fgTrees.name = 'foregroundTrees';
  root.add(fgTrees);
  addTree(-2.85, 1.85, 1.05, fgTrees);
  addTree(2.95, 1.9, 0.95, fgTrees);
  addTree(-2.9, -3.6, 1.0);

  // Lampu jalan.
  const addLamp = (x: number, z: number, flip = 1, parent: THREE.Object3D = root) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 4.0, 8), lambert('#334155'));
    pole.position.set(x, 2.0, z);
    parent.add(pole);
    parent.add(box(1.0, 0.07, 0.07, '#334155', x + 0.45 * flip, 3.96, z));
    parent.add(box(0.42, 0.12, 0.24, '#1F2937', x + 0.9 * flip, 3.9, z));
    parent.add(box(0.32, 0.04, 0.18, '#FEF9C3', x + 0.9 * flip, 3.83, z, basic('#FEF9C3')));
  };
  addLamp(-3.3, -0.05, 1, fgTrees);
  addLamp(3.35, -2.95, -1);

  // Bangku + tempat sampah di trotoar jauh.
  const bench = new THREE.Group();
  const woodMat = lambert('#A16207');
  const metalMat = lambert('#334155');
  [0, 1, 2].forEach((i) => {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.06, 0.13), woodMat);
    slat.position.set(0, 0.48, -0.14 + i * 0.15);
    bench.add(slat);
  });
  [0, 1].forEach((i) => {
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.15, 0.06), woodMat);
    back.position.set(0, 0.72 + i * 0.18, -0.25);
    bench.add(back);
  });
  [-0.52, 0.52].forEach((x) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.42), metalMat);
    leg.position.set(x, 0.24, -0.03);
    bench.add(leg);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 0.08), metalMat);
    arm.position.set(x, 0.62, -0.24);
    bench.add(arm);
  });
  bench.position.set(-1.9, 0, -3.45);
  root.add(bench);

  const binBody = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.58, 10), lambert('#475569'));
  binBody.position.set(-0.9, 0.29, -3.5);
  const binLid = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.07, 10), lambert('#0F172A'));
  binLid.position.set(-0.9, 0.62, -3.5);
  root.add(binBody, binLid);

  // Tanda halte bus + papan jadwal.
  const busPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.5, 8), lambert('#64748B'));
  busPole.position.set(1.35, 1.25, -3.25);
  root.add(busPole);
  root.add(box(0.64, 0.46, 0.08, '#0EA5E9', 1.35, 2.35, -3.25, lambert('#0EA5E9')));
  root.add(box(0.46, 0.1, 0.09, '#F8FAFC', 1.35, 2.43, -3.24, basic('#F8FAFC')));
  root.add(box(0.3, 0.08, 0.09, '#FDE68A', 1.28, 2.26, -3.24, basic('#FDE68A')));
  root.add(box(0.52, 0.7, 0.06, '#E2E8F0', 1.35, 1.35, -3.22, basic('#E2E8F0')));
  root.add(box(0.4, 0.05, 0.07, '#64748B', 1.35, 1.58, -3.21));
  root.add(box(0.4, 0.05, 0.07, '#64748B', 1.35, 1.42, -3.21));

  // Lampu lalu lintas di ujung kanan.
  const tlPole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 3.0, 8), lambert('#1F2937'));
  tlPole.position.set(3.05, 1.5, -2.95);
  root.add(tlPole);
  root.add(box(0.24, 0.72, 0.2, '#111827', 3.05, 2.6, -2.92));
  [
    ['#7F1D1D', 2.82],
    ['#78350F', 2.6],
    ['#4ADE80', 2.38],
  ].forEach(([c, y]) => root.add(box(0.15, 0.15, 0.06, c as string, 3.05, y as number, -2.8, basic(c as string))));

  // Hidran kebakaran dekat kanstin.
  const hydrant = new THREE.Group();
  const hBody = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.48, 10), lambert('#DC2626'));
  hBody.position.y = 0.24;
  const hCap = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), lambert('#DC2626'));
  hCap.position.y = 0.5;
  const hArm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.36, 8), lambert('#B91C1C'));
  hArm.rotation.z = Math.PI / 2;
  hArm.position.y = 0.34;
  hydrant.add(hBody, hCap, hArm);
  hydrant.position.set(-2.6, 0, -3.95);
  root.add(hydrant);

  // Pohon kecil / planter di dekat fasad.
  const planterMat = lambert('#78716C');
  [-2.55, 0.1, 2.55].forEach((x) => {
    root.add(box(0.42, 0.32, 0.42, '#78716C', x, 0.16, -4.12, planterMat));
    const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 0), lambert('#4D7C0F'));
    bush.position.set(x, 0.5, -4.12);
    root.add(bush);
  });

  // Awan rendah.
  const cloudMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.9 });
  const addCloud = (x: number, y: number, z: number, s: number) => {
    [
      [0, 0, 0, 1.0],
      [0.9, 0.1, 0, 0.72],
      [-0.85, -0.05, 0, 0.68],
      [0.3, 0.35, 0, 0.6],
    ].forEach(([cx, cy, cz, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r * s, 8, 6), cloudMat);
      puff.position.set(x + cx * s, y + cy * s, z + cz * s);
      root.add(puff);
    });
  };
  addCloud(-2.4, 7.3, -10.5, 1.0);
  addCloud(2.7, 8.0, -11.5, 1.25);
  addCloud(0.2, 6.8, -12.5, 0.8);

  return { root, dispose: () => disposeGroup(root) };
}


/** Tinggi permukaan kanvas ring tinju (kaki karakter di lantai ring). */
export const BOXING_GYM_FLOOR_Y = 0.35;

/**
 * Gym tinju malam: ring kanvas low-poly (tiang sudut merah/biru, 3 tali,
 * logo lingkaran di kanvas), lampu gantung, heavy bag, loker, dan siluet penonton.
 */
export function createBoxingGymEnvironment(): ExtraEnvironment {
  const root = new THREE.Group();

  // Lantai arena + dinding gudang gelap.
  root.add(box(26, 0.12, 22, '#111827', 0, -0.06, -1.5));
  root.add(box(26, 8, 0.3, '#1E293B', 0, 4, -6.6));
  root.add(box(0.3, 8, 16, '#172033', -8, 4, -1));
  root.add(box(0.3, 8, 16, '#172033', 8, 4, -1));

  // Panel dinding belakang + neon strip.
  const panelColors = ['#243244', '#1F2C3D', '#2A3A4F', '#1D2939'];
  for (let i = 0; i < 9; i++) {
    root.add(box(1.25, 2.6, 0.08, panelColors[i % 4], -6 + i * 1.5, 2.1, -6.42));
  }
  root.add(box(7.2, 0.08, 0.08, '#22D3EE', 0, 4.55, -6.34, basic('#22D3EE')));
  root.add(box(2.2, 0.08, 0.08, '#F472B6', -4.7, 4.55, -6.34, basic('#F472B6')));
  root.add(box(2.2, 0.08, 0.08, '#F472B6', 4.7, 4.55, -6.34, basic('#F472B6')));

  // Loker di kiri belakang.
  const lockerColors = ['#334155', '#3B4C63', '#334155'];
  for (let i = 0; i < 3; i++) {
    const lx = -5.0 + i * 0.62;
    root.add(box(0.56, 2.1, 0.46, lockerColors[i], lx, 1.05, -6.05));
    root.add(box(0.36, 0.08, 0.03, '#94A3B8', lx, 1.75, -5.8, basic('#94A3B8')));
    root.add(box(0.36, 0.08, 0.03, '#94A3B8', lx, 1.55, -5.8, basic('#94A3B8')));
    root.add(box(0.06, 0.16, 0.04, '#CBD5E1', lx + 0.18, 1.2, -5.8, basic('#CBD5E1')));
  }

  // Platform ring + kanvas (permukaan atas y = 0.35).
  root.add(box(6.7, 0.32, 5.9, '#0F172A', 0, 0.16, 0));
  root.add(box(6.4, 0.04, 5.6, '#D7DCE5', 0, 0.33, 0));

  // Logo ring di kanvas: dua lingkaran konsentris datar.
  const ringOuter = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.035, 6, 28),
    basic('#2563EB'),
  );
  ringOuter.rotation.x = -Math.PI / 2;
  ringOuter.position.set(0, 0.354, 0);
  const ringInner = new THREE.Mesh(
    new THREE.TorusGeometry(0.45, 0.03, 6, 22),
    basic('#EF4444'),
  );
  ringInner.rotation.x = -Math.PI / 2;
  ringInner.position.set(0, 0.355, 0);
  root.add(ringOuter, ringInner);

  // Tiang sudut + bantalan sudut.
  const corners: [number, number, string][] = [
    [-3.0, -2.65, '#EF4444'],
    [3.0, -2.65, '#3B82F6'],
    [-3.0, 2.65, '#F8FAFC'],
    [3.0, 2.65, '#1E293B'],
  ];
  corners.forEach(([x, z, color]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.3, 8), lambert('#94A3B8'));
    post.position.set(x, 0.35 + 0.65, z);
    root.add(post);
    root.add(box(0.2, 0.95, 0.2, color, x, 0.35 + 0.55, z));
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), basic('#FDE68A'));
    cap.position.set(x, 0.35 + 1.32, z);
    root.add(cap);
  });

  // 3 tali per sisi: merah, putih, biru.
  const ropeRows: [number, string][] = [
    [0.62, '#EF4444'],
    [0.96, '#F8FAFC'],
    [1.3, '#3B82F6'],
  ];
  ropeRows.forEach(([y, color]) => {
    root.add(box(5.95, 0.04, 0.04, color, 0, y, 2.65, basic(color)));
    root.add(box(5.95, 0.04, 0.04, color, 0, y, -2.65, basic(color)));
    root.add(box(0.04, 0.04, 5.3, color, -3.0, y, 0, basic(color)));
    root.add(box(0.04, 0.04, 5.3, color, 3.0, y, 0, basic(color)));
  });

  // Tangga naik ring di kanan depan.
  [
    [0.0, 0.08],
    [0.16, 0.17],
    [0.32, 0.27],
  ].forEach(([y, z]) => {
    root.add(box(0.9, 0.1, 0.26, '#475569', 3.45, y, 0.7 + z));
  });

  // Heavy bag menggantung di kanan belakang.
  const bagGround = box(1.05, 0.04, 0.9, '#1E293B', 4.9, 0.02, -1.4);
  root.add(bagGround);
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.1, 6), lambert('#64748B'));
  chain.position.set(4.9, 4.75, -1.4);
  root.add(chain);
  const bag = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.25, 1.05, 12), lambert('#B91C1C'));
  bag.position.set(4.9, 2.7, -1.4);
  root.add(bag);
  root.add(box(0.5, 0.08, 0.5, '#7F1D1D', 4.9, 3.2, -1.4));
  root.add(box(0.5, 0.08, 0.5, '#7F1D1D', 4.9, 2.22, -1.4));
  root.add(box(0.16, 0.34, 0.16, '#F8FAFC', 4.9, 2.85, -1.15, basic('#F8FAFC')));

  // Bangku + ember + botol air di kiri luar ring.
  root.add(box(1.3, 0.08, 0.42, '#7C4A22', -4.7, 0.46, 0.5));
  root.add(box(0.08, 0.44, 0.38, '#4A2C14', -5.2, 0.22, 0.5));
  root.add(box(0.08, 0.44, 0.38, '#4A2C14', -4.2, 0.22, 0.5));
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.38, 10), lambert('#38BDF8'));
  bucket.position.set(-4.2, 0.19, -0.35);
  root.add(bucket);
  const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.26, 8), lambert('#F97316'));
  bottle.position.set(-5.0, 0.63, 0.4);
  root.add(bottle);

  // Lampu gantung di atas ring.
  const lamps: [number, number, number][] = [
    [-1.7, 4.35, 0.1],
    [1.7, 4.35, 0.1],
    [0, 4.7, -2.0],
  ];
  lamps.forEach(([x, y, z]) => {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.4, 6), lambert('#0F172A'));
    cord.position.set(x, y + 1.2, z);
    root.add(cord);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.46, 0.34, 12), lambert('#0F172A'));
    shade.position.set(x, y + 0.05, z);
    root.add(shade);
    root.add(box(0.32, 0.07, 0.32, '#FEF3C7', x, y - 0.12, z, basic('#FEF3C7')));
  });

  // Siluet penonton di belakang ring.
  const crowd = [
    [-3.4, -4.2, '#1F2937', true],
    [-2.3, -4.5, '#243244', false],
    [-1.1, -4.0, '#111827', false],
    [0.1, -4.4, '#1F2937', false],
    [1.3, -4.1, '#243244', false],
    [2.5, -4.4, '#111827', true],
    [3.6, -4.0, '#1F2937', false],
  ] as [number, number, string, boolean][];
  crowd.forEach(([x, z, color, raised]) => {
    const person = new THREE.Group();
    const body = box(0.5, 0.82, 0.32, color, 0, 0.72, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 8, 6), lambert('#2A211C'));
    head.position.set(0, 1.3, 0);
    person.add(body, head);
    if (raised) {
      const arm = box(0.13, 0.72, 0.13, color, 0.34, 1.25, 0);
      arm.rotation.z = -0.32;
      person.add(arm);
    }
    person.position.set(x, 0, z);
    root.add(person);
  });

  return { root, dispose: () => disposeGroup(root) };
}
