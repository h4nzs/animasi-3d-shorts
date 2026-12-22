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
export function createNightStreetEnvironment(): ExtraEnvironment {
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
  const pizza = createPizzaBox();
  pizza.position.set(1.55, 0.5, -1.9);
  pizza.rotation.y = 0.4;
  root.add(pizza);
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
