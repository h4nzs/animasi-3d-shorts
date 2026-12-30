import * as THREE from 'three';
import {createTextTexture} from './ep02Props';

function lambert(color: string, extra: Partial<THREE.MeshLambertMaterialParameters> = {}) {
  return new THREE.MeshLambertMaterial({color, ...extra});
}

function basic(color: string, extra: Partial<THREE.MeshBasicMaterialParameters> = {}) {
  return new THREE.MeshBasicMaterial({color, ...extra});
}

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

/** Teropong low-poly; origin di sela dua lensa, lensa menghadap +Z. */
export function createBinoculars(): THREE.Group {
  const g = new THREE.Group();
  const dark = lambert('#1F2937');
  const mid = lambert('#4B5563');
  const glass = basic('#7DD3FC');
  const rim = lambert('#0F172A');

  [-0.095, 0.095].forEach((x) => {
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.26, 10), dark);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(x, 0, 0);
    g.add(barrel);

    const frontRing = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.04, 10), rim);
    frontRing.rotation.x = Math.PI / 2;
    frontRing.position.set(x, 0, 0.13);
    g.add(frontRing);

    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.062, 12), glass);
    lens.position.set(x, 0, 0.152);
    g.add(lens);

    const eyecup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.05, 10), mid);
    eyecup.rotation.x = Math.PI / 2;
    eyecup.position.set(x, 0, -0.15);
    g.add(eyecup);
  });

  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.055, 0.08), mid);
  bridge.position.set(0, 0.01, 0.02);
  g.add(bridge);

  return g;
}

/** Merpati low-poly; origin di kaki (y = 0), paruh menghadap +Z. userData: {head, body}. */
export function createPigeon(): THREE.Group {
  const g = new THREE.Group();
  const bodyGroup = new THREE.Group();
  g.add(bodyGroup);

  const bodyMat = lambert('#94A3B8');
  const bellyMat = lambert('#C7D2DE');
  const neckMat = lambert('#6EE7B7');
  const wingMat = lambert('#64748B');
  const tailMat = lambert('#526071');
  const orange = lambert('#F59E0B');

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), bodyMat);
  body.scale.set(1.0, 0.86, 1.28);
  body.position.set(0, 0.21, 0);
  bodyGroup.add(body);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), bellyMat);
  belly.scale.set(0.9, 0.9, 1.1);
  belly.position.set(0, 0.15, 0.05);
  bodyGroup.add(belly);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.1, 0.12, 8), neckMat);
  neck.position.set(0, 0.31, 0.14);
  neck.rotation.x = 0.4;
  bodyGroup.add(neck);

  [-0.16, 0.16].forEach((x) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.15, 0.24), wingMat);
    wing.position.set(x, 0.22, -0.02);
    wing.rotation.z = x > 0 ? -0.18 : 0.18;
    bodyGroup.add(wing);
  });

  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.04, 0.2), tailMat);
  tail.position.set(0, 0.17, -0.22);
  tail.rotation.x = 0.28;
  bodyGroup.add(tail);

  [-0.06, 0.06].forEach((x) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.08, 6), orange);
    leg.position.set(x, 0.04, 0.02);
    g.add(leg);
  });

  const head = new THREE.Group();
  head.position.set(0, 0.35, 0.17);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), lambert('#A8B3C2'));
  skull.position.set(0, 0.04, 0.04);
  head.add(skull);

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.105, 6), orange);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.025, 0.16);
  head.add(beak);

  [-0.058, 0.058].forEach((x) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.017, 6, 5), basic('#0F172A'));
    eye.position.set(x, 0.065, 0.09);
    head.add(eye);
  });

  bodyGroup.add(head);
  g.userData = {head, body: bodyGroup};
  return g;
}

/** Arahkan kepala merpati: mode 'idle' menengok, 'peck' mematuk cepat, 'look' menatap ke -Z. */
export function posePigeon(pigeon: THREE.Group, frame: number, mode: 'idle' | 'peck' | 'fly' = 'idle') {
  const head = pigeon.userData.head as THREE.Group | undefined;
  const body = pigeon.userData.body as THREE.Group | undefined;
  if (!head || !body) return;
  if (mode === 'peck') {
    const cycle = (frame % 22) / 22;
    const dive = Math.max(0, Math.sin(cycle * Math.PI * 2)) ** 2;
    head.rotation.x = 0.15 + dive * 0.75;
    head.rotation.y = Math.sin(frame * 0.07) * 0.12;
    body.position.y = -dive * 0.035;
    pigeon.rotation.z = 0;
  } else if (mode === 'fly') {
    const wing = Math.sin(frame * 0.9);
    pigeon.position.y += 0;
    body.rotation.x = -0.15;
    head.rotation.x = -0.1;
    body.position.y = Math.abs(wing) * 0.05;
  } else {
    head.rotation.x = 0.12 + Math.sin(frame * 0.09) * 0.1;
    head.rotation.y = Math.sin(frame * 0.055) * 0.45;
    head.rotation.z = Math.sin(frame * 0.04) * 0.12;
    body.position.y = 0;
    body.rotation.x = 0;
  }
}

/** Payung; origin di gagang (y = 0), tongkat naik ke kanopi di y ~1.25. */
export function createUmbrella(color = '#F472B6', panelColor = '#FBCFE8'): THREE.Group {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.36, 8), lambert('#475569'));
  shaft.position.y = 0.66;
  g.add(shaft);

  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.18, 8), lambert('#7C3AED'));
  grip.position.y = -0.05;
  g.add(grip);

  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.022, 6, 12, Math.PI), lambert('#7C3AED'));
  hook.position.set(-0.065, -0.14, 0);
  hook.rotation.set(Math.PI / 2, 0, Math.PI);
  g.add(hook);

  const canopyMat = basic(color, {side: THREE.DoubleSide});
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.64, 0.3, 8, 1, true), canopyMat);
  canopy.position.y = 1.24;
  g.add(canopy);

  // Panel aksen tipis di salah satu sisi agar siluet payung terbaca.
  const panelMat = basic(panelColor, {side: THREE.DoubleSide});
  for (let i = 0; i < 8; i += 2) {
    const a = (i / 8) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.02, 0.64), panelMat);
    rib.position.set(Math.sin(a) * 0.32, 1.11, Math.cos(a) * 0.32);
    rib.rotation.y = a;
    rib.rotation.x = 0.42;
    g.add(rib);
  }

  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), lambert('#FDE68A'));
  tip.position.y = 1.42;
  g.add(tip);

  return g;
}

/** Sandwich tanpa kulit roti; origin di alas, bisa dipegang atau diletakkan. */
export function createCrustlessSandwich(): THREE.Group {
  const g = new THREE.Group();
  const bread = lambert('#FEF3C7');
  const breadSide = lambert('#FDE68A');
  const lettuce = lambert('#86EFAC');
  const turkey = lambert('#FCA5A5');
  const cheese = lambert('#FACC15');

  const bottom = box(g, 0.34, 0.035, 0.26, '#FEF3C7', 0, 0.018, 0, bread);
  bottom.rotation.y = 0.05;
  const lettuceLayer = box(g, 0.35, 0.025, 0.27, '#86EFAC', 0, 0.05, 0, lettuce);
  lettuceLayer.rotation.y = -0.04;
  const turkeyLayer = box(g, 0.33, 0.035, 0.25, '#FCA5A5', 0, 0.08, 0, turkey);
  turkeyLayer.rotation.y = 0.03;
  const cheeseLayer = box(g, 0.32, 0.018, 0.24, '#FACC15', 0.005, 0.106, -0.005, cheese);
  cheeseLayer.rotation.y = -0.06;
  const top = box(g, 0.34, 0.04, 0.26, '#FDE68A', 0, 0.137, 0, breadSide);
  top.rotation.y = -0.03;

  return g;
}

/** Tas kertas cokelat; origin di alas. */
export function createPaperBag(): THREE.Group {
  const g = new THREE.Group();
  box(g, 0.36, 0.44, 0.22, '#C68B59', 0, 0.22, 0, lambert('#C68B59'));
  box(g, 0.37, 0.06, 0.23, '#A9713F', 0, 0.43, 0, lambert('#A9713F'));
  // Bukaan gelap di atas.
  box(g, 0.3, 0.02, 0.16, '#7C4A2D', 0, 0.455, 0, lambert('#7C4A2D'));
  // Lipatan samping.
  box(g, 0.02, 0.36, 0.015, '#A9713F', 0.181, 0.22, 0.02, lambert('#A9713F'));
  box(g, 0.02, 0.36, 0.015, '#A9713F', -0.181, 0.22, 0.02, lambert('#A9713F'));
  // Sandwich menonjol sedikit.
  const sandwich = createCrustlessSandwich();
  sandwich.position.set(0, 0.44, 0);
  sandwich.rotation.y = 0.35;
  sandwich.scale.setScalar(0.82);
  g.add(sandwich);
  return g;
}

/** Remah kulit roti di tanah untuk merpati. */
export function createCrustPile(): THREE.Group {
  const g = new THREE.Group();
  const mat = lambert('#C98B4E');
  const matDark = lambert('#A86A36');
  const pieces: [number, number, number, number, number, number][] = [
    [0.0, 0.025, 0.0, 0.16, 0.035, 0.07],
    [0.13, 0.02, 0.06, 0.12, 0.03, 0.08],
    [-0.1, 0.022, 0.07, 0.11, 0.03, 0.06],
    [0.05, 0.05, -0.04, 0.14, 0.03, 0.05],
    [-0.04, 0.02, -0.1, 0.1, 0.028, 0.07],
  ];
  pieces.forEach(([x, y, z, w, h, d], i) => {
    const m = box(g, w, h, d, '#C98B4E', x, y, z, i % 2 ? matDark : mat);
    m.rotation.y = i * 0.6 + 0.2;
    m.rotation.z = (i % 2 ? 0.05 : -0.04);
  });
  return g;
}

/** Kotak kentang goreng merah; origin di alas. fries = jumlah stik kentang. */
export function createFryBox(fries = 6): THREE.Group {
  const g = new THREE.Group();
  box(g, 0.28, 0.3, 0.16, '#EF4444', 0, 0.15, 0, lambert('#EF4444'));
  box(g, 0.29, 0.08, 0.17, '#FDE047', 0, 0.16, 0, lambert('#FDE047'));
  box(g, 0.2, 0.03, 0.1, '#991B1B', 0, 0.305, 0, lambert('#991B1B'));
  const fryMat = lambert('#FDE047');
  for (let i = 0; i < fries; i++) {
    const t = fries === 1 ? 0.5 : i / (fries - 1);
    const stick = box(g, 0.035, 0.2 + (i % 3) * 0.035, 0.035, '#FDE047', -0.09 + t * 0.18, 0.37, (i % 2 ? 0.02 : -0.02), fryMat);
    stick.rotation.z = (i - (fries - 1) / 2) * 0.09;
  }
  return g;
}

/** Papan bukti delusi di dinding; origin di tengah papan, menghadap +Z. */
export function createShrineBoard(): THREE.Group {
  const g = new THREE.Group();

  box(g, 1.56, 1.06, 0.07, '#7C4A2D', 0, 0, 0, lambert('#7C4A2D'));
  box(g, 1.44, 0.94, 0.03, '#D9A066', 0, 0, 0.045, lambert('#D9A066'));

  const makeCard = (
    w: number,
    h: number,
    bg: string,
    border: string,
    lines: {text: string; size: number; color: string; weight?: number; y: number}[][],
    x: number,
    y: number,
    rotZ: number,
  ) => {
    lines.forEach((sheetLines, idx) => {
      const tex = createTextTexture({
        width: w,
        height: h,
        background: bg,
        border,
        lines: sheetLines,
      });
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(w * 0.94, h * 0.94),
        basic('#FFFFFF', {map: tex}),
      );
      mesh.position.set(x + idx * 0.025, y + idx * 0.02, 0.068 + idx * 0.006);
      mesh.rotation.z = rotZ + idx * 0.07;
      g.add(mesh);
    });
  };

  // Judul papan.
  makeCard(
    0.62,
    0.15,
    '#FEF9C3',
    '#CA8A04',
    [[{text: 'THE SIGNS', size: 78, color: '#78350F', weight: 900, y: 0.54}]],
    0.0,
    0.38,
    -0.025,
  );

  // Kartu utama.
  makeCard(
    0.46,
    0.22,
    '#FBCFE8',
    '#DB2777',
    [[{text: '2:14 AM', size: 92, color: '#831843', weight: 900, y: 0.54}]],
    -0.44,
    0.18,
    0.045,
  );
  makeCard(
    0.46,
    0.22,
    '#DCFCE7',
    '#16A34A',
    [[{text: 'BISCUIT', size: 86, color: '#14532D', weight: 900, y: 0.54}]],
    0.38,
    0.17,
    -0.05,
  );
  makeCard(
    0.44,
    0.22,
    '#FEF3C7',
    '#D97706',
    [[{text: 'LAST FRY', size: 76, color: '#78350F', weight: 900, y: 0.54}]],
    -0.46,
    -0.1,
    -0.035,
  );
  makeCard(
    0.48,
    0.24,
    '#FFFFFF',
    '#7C3AED',
    [
      [{text: 'EVIDENCE', size: 58, color: '#6D28D9', weight: 900, y: 0.34}],
      [{text: 'CHART', size: 88, color: '#312E81', weight: 900, y: 0.64}],
    ],
    0.36,
    -0.11,
    0.04,
  );

  // Strip nomor tanda di bawah.
  const nums = ['#9', '#23', '#31', '#40', '#46'];
  nums.forEach((n, i) => {
    makeCard(
      0.21,
      0.12,
      '#FFF7ED',
      '#EA580C',
      [[{text: `SIGN ${n}`, size: 68, color: '#9A3412', weight: 900, y: 0.54}]],
      -0.48 + i * 0.24,
      -0.34,
      (i % 2 ? 0.05 : -0.045),
    );
  });

  // Benang merah dan pin.
  const pts: [number, number, number][] = [
    [-0.46, 0.2, 0.078],
    [0.36, 0.19, 0.078],
    [0.34, -0.08, 0.078],
    [-0.44, -0.07, 0.078],
    [0.0, 0.33, 0.078],
  ];
  const yarnMat = new THREE.LineBasicMaterial({color: '#DC2626'});
  const pairs: [number, number][] = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
    [4, 0],
    [4, 1],
  ];
  pairs.forEach(([a, b]) => {
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(...pts[a]),
      new THREE.Vector3(...pts[b]),
    ]);
    g.add(new THREE.Line(geo, yarnMat));
  });
  pts.forEach(([x, y, z]) => {
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 5), basic('#EF4444'));
    pin.position.set(x, y, z + 0.008);
    g.add(pin);
  });

  return g;
}

/** Jaket yang disampirkan di bahu; origin di pinggang (waist-local), mengikuti rig.waist. */
export function createJacket(color = '#1E3A8A'): THREE.Group {
  const g = new THREE.Group();
  const main = lambert(color);
  const dark = lambert('#172554');
  const trim = lambert('#F8FAFC');

  // Punggung.
  box(g, 0.6, 0.66, 0.08, color, 0, 0.4, -0.165, main);
  // Bahu kiri-kanan.
  box(g, 0.22, 0.13, 0.34, color, 0.34, 0.69, 0, main);
  box(g, 0.22, 0.13, 0.34, color, -0.34, 0.69, 0, main);
  // Lengan menggantung.
  box(g, 0.18, 0.44, 0.22, color, 0.41, 0.42, -0.02, main);
  box(g, 0.18, 0.44, 0.22, color, -0.41, 0.42, -0.02, main);
  box(g, 0.19, 0.08, 0.23, '#172554', 0.41, 0.18, -0.02, dark);
  box(g, 0.19, 0.08, 0.23, '#172554', -0.41, 0.18, -0.02, dark);
  // Panel depan terbuka.
  box(g, 0.18, 0.56, 0.05, color, 0.21, 0.4, 0.15, main);
  box(g, 0.18, 0.56, 0.05, color, -0.21, 0.4, 0.15, main);
  // Kerah.
  box(g, 0.2, 0.07, 0.06, '#F8FAFC', 0.14, 0.7, 0.15, trim);
  box(g, 0.2, 0.07, 0.06, '#F8FAFC', -0.14, 0.7, 0.15, trim);
  return g;
}
