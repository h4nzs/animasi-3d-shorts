import * as THREE from 'three';
import {
  createGravestone,
  createParkBench,
  createTextTexture,
  createTransferSlip,
  disposeEp02Group,
} from '../props/ep02Props';

type Env = {root: THREE.Group; dispose: () => void};

const lambert = (color: string) => new THREE.MeshLambertMaterial({color});
const basic = (color: string) => new THREE.MeshBasicMaterial({color});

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

function cyl(
  parent: THREE.Object3D,
  rTop: number,
  rBottom: number,
  h: number,
  seg: number,
  color: string,
  x: number,
  y: number,
  z: number,
  mat?: THREE.Material,
) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, h, seg), mat ?? lambert(color));
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function blob(
  parent: THREE.Object3D,
  radius: number,
  color: string,
  x: number,
  y: number,
  z: number,
  sx = 1,
  sy = 1,
  sz = 1,
) {
  const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(radius, 1), lambert(color));
  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  parent.add(mesh);
  return mesh;
}

function envFromRoot(root: THREE.Group): Env {
  return {root, dispose: () => disposeEp02Group(root)};
}

/* ------------------------------------------------------------------ */
/* KELAS KULIAH                                                        */
/* ------------------------------------------------------------------ */

export const CLASSROOM_FRONT_DESK_Z = 0.68;
export const CLASSROOM_SEAT_Z = 0.27;
export const CLASSROOM_BACK_DESK_Z = -1.0;
export const CLASSROOM_BACK_SEAT_Z = -1.41;
export const CLASSROOM_SEAT_X = 0.42;

function makeChair(parent: THREE.Object3D, x: number, z: number) {
  const seat = lambert('#7C5C3E');
  const metal = lambert('#475569');
  box(parent, 0.52, 0.06, 0.5, '#7C5C3E', x, 0.37, z, seat);
  box(parent, 0.52, 0.5, 0.06, '#8B6A47', x, 0.66, z - 0.24);
  [-0.21, 0.21].forEach((dx) => {
    [-0.2, 0.2].forEach((dz) => {
      box(parent, 0.05, 0.35, 0.05, '#475569', x + dx, 0.175, z + dz, metal);
    });
  });
}

function makeDesk(parent: THREE.Object3D, x: number, z: number, w = 1.95) {
  const top = lambert('#D2A56B');
  const panel = lambert('#C08E59');
  const metal = lambert('#475569');
  box(parent, w, 0.07, 0.62, '#D2A56B', x, 0.74, z, top);
  box(parent, w - 0.1, 0.66, 0.04, '#C08E59', x, 0.37, z + 0.29, panel);
  [-w / 2 + 0.08, w / 2 - 0.08].forEach((dx) => {
    [-0.22, 0.22].forEach((dz) => {
      box(parent, 0.06, 0.705, 0.06, '#475569', x + dx, 0.3525, z + dz, metal);
    });
  });
}

function makeBookStack(parent: THREE.Object3D, x: number, y: number, z: number, rot = 0) {
  const g = new THREE.Group();
  box(g, 0.3, 0.045, 0.22, '#2563EB', 0, 0.0225, 0);
  box(g, 0.27, 0.04, 0.2, '#F59E0B', 0.02, 0.065, 0.005);
  box(g, 0.24, 0.035, 0.18, '#DC2626', -0.015, 0.1025, -0.005);
  g.position.set(x, y, z);
  g.rotation.y = rot;
  parent.add(g);
}

export function createCampusClassroomEnvironment(): Env {
  const root = new THREE.Group();
  root.name = 'campusClassroom';

  box(root, 7.2, 0.1, 7.2, '#B98B5E', 0, -0.05, 0.4);
  for (let i = -6; i <= 6; i++) {
    box(root, 7.1, 0.012, 0.025, '#A97A4E', 0, 0.006, 0.4 + i * 0.52);
  }
  box(root, 7.2, 4.6, 0.18, '#F2E4CF', 0, 2.3, -3.05);
  box(root, 0.18, 4.6, 7.2, '#EAD7BD', -3.55, 2.3, 0.4);
  box(root, 0.18, 4.6, 7.2, '#E6D2B7', 3.55, 2.3, 0.4);
  box(root, 7.2, 0.12, 7.2, '#F8F0E3', 0, 4.56, 0.4);
  box(root, 7.0, 1.05, 0.06, '#C9A77C', 0, 0.6, -2.93);

  // Papan tulis + kapur.
  box(root, 3.36, 1.46, 0.08, '#6B4A2F', 0.2, 2.56, -2.94);
  const boardTex = createTextTexture({
    width: 3.14,
    height: 1.26,
    background: '#2F5D50',
    lines: [
      {text: 'LIT 204', size: 66, color: '#F0FDF4', weight: 800, y: 0.34},
      {text: 'THE MODERN NOVEL', size: 21, color: '#BBF7D0', weight: 700, y: 0.61},
      {text: 'welcome, new student', size: 19, color: '#FEF9C3', weight: 600, y: 0.82, font: 'Georgia, serif'},
    ],
  });
  const board = new THREE.Mesh(
    new THREE.PlaneGeometry(3.14, 1.26),
    new THREE.MeshBasicMaterial({map: boardTex}),
  );
  board.position.set(0.2, 2.56, -2.895);
  root.add(board);
  box(root, 2.8, 0.06, 0.16, '#5B3A24', 0.2, 1.8, -2.86);
  box(root, 0.17, 0.035, 0.035, '#F8FAFC', -0.55, 1.847, -2.86);
  box(root, 0.13, 0.035, 0.035, '#F472B6', -0.32, 1.847, -2.87);

  // Jam dinding.
  const clockFrame = cyl(root, 0.25, 0.25, 0.06, 20, '#3F3F46', -2.0, 3.25, -2.95);
  clockFrame.rotation.x = Math.PI / 2;
  const clockFace = cyl(root, 0.21, 0.21, 0.065, 20, '#F8FAFC', -2.0, 3.25, -2.94);
  clockFace.rotation.x = Math.PI / 2;
  const handHour = box(root, 0.035, 0.13, 0.02, '#111827', -1.99, 3.3, -2.9);
  handHour.rotation.z = -0.5;
  const handMin = box(root, 0.028, 0.17, 0.02, '#111827', -2.04, 3.22, -2.9);
  handMin.rotation.z = 1.0;

  // Jendela sore di kanan papan tulis.
  box(root, 1.32, 1.78, 0.08, '#8B5E3C', 2.36, 2.55, -2.94);
  box(root, 1.1, 0.76, 0.03, '#FDBA74', 2.36, 2.94, -2.895, basic('#FDBA74'));
  box(root, 1.1, 0.76, 0.03, '#FDE68A', 2.36, 2.16, -2.895, basic('#FDE68A'));
  box(root, 0.06, 1.56, 0.05, '#8B5E3C', 2.36, 2.55, -2.88);
  box(root, 1.1, 0.06, 0.05, '#8B5E3C', 2.36, 2.55, -2.88);
  box(root, 1.45, 0.07, 0.2, '#7A5236', 2.36, 1.65, -2.86);
  cyl(root, 0.16, 0.16, 0.03, 14, '#FEF3C7', 2.66, 2.86, -2.87, basic('#FEF08A')).rotation.x = Math.PI / 2;

  // Poster & peta di dinding kiri.
  box(root, 0.72, 0.95, 0.03, '#1D4ED8', -3.44, 2.65, -0.8, basic('#1D4ED8'));
  box(root, 0.6, 0.82, 0.035, '#FEF3C7', -3.43, 2.65, -0.8, basic('#FEF3C7'));
  box(root, 0.46, 0.1, 0.04, '#1D4ED8', -3.42, 2.85, -0.8, basic('#1D4ED8'));
  box(root, 0.46, 0.34, 0.04, '#93C5FD', -3.42, 2.55, -0.8, basic('#93C5FD'));
  box(root, 0.8, 0.06, 0.06, '#64748B', -3.42, 1.95, 0.8);
  box(root, 0.6, 0.4, 0.03, '#0F766E', -3.44, 2.25, 0.8, basic('#0F766E'));

  // Lampu gantung.
  box(root, 0.03, 0.4, 0.03, '#334155', 0, 4.32, 1.1);
  box(root, 1.5, 0.1, 0.34, '#FEF3C7', 0, 4.1, 1.1, basic('#FFF7D6'));

  // Meja dosen.
  box(root, 1.15, 0.07, 0.66, '#8B5E3C', -2.1, 0.94, -1.55);
  box(root, 1.0, 0.86, 0.54, '#7A5236', -2.1, 0.45, -1.57);
  makeBookStack(root, -2.3, 0.975, -1.55, 0.2);
  box(root, 0.3, 0.04, 0.22, '#F8FAFC', -1.85, 0.995, -1.5);
  makeChair(root, -2.1, -2.15);

  // Baris depan: meja Kairo & Kasya.
  makeDesk(root, 0, CLASSROOM_FRONT_DESK_Z);
  makeChair(root, -CLASSROOM_SEAT_X, CLASSROOM_SEAT_Z);
  makeChair(root, CLASSROOM_SEAT_X, CLASSROOM_SEAT_Z);
  makeBookStack(root, 0.02, 0.776, CLASSROOM_FRONT_DESK_Z + 0.16, -0.12);
  const slip = createTransferSlip();
  slip.position.set(0.54, 0.782, CLASSROOM_FRONT_DESK_Z + 0.04);
  slip.rotation.y = -0.18;
  root.add(slip);

  // Baris belakang: meja helper + satu meja kosong di kanan.
  makeDesk(root, 0, CLASSROOM_BACK_DESK_Z);
  makeChair(root, -CLASSROOM_SEAT_X, CLASSROOM_BACK_SEAT_Z);
  makeChair(root, CLASSROOM_SEAT_X, CLASSROOM_BACK_SEAT_Z);
  makeBookStack(root, -0.5, 0.776, CLASSROOM_BACK_DESK_Z + 0.05, 0.1);
  makeDesk(root, 2.42, CLASSROOM_BACK_DESK_Z, 1.6);
  makeChair(root, 2.2, CLASSROOM_BACK_SEAT_Z);
  makeChair(root, 2.72, CLASSROOM_BACK_SEAT_Z);
  makeDesk(root, 2.42, CLASSROOM_FRONT_DESK_Z, 1.6);
  makeChair(root, 2.42, CLASSROOM_SEAT_Z);

  return envFromRoot(root);
}

/* ------------------------------------------------------------------ */
/* TAMAN KAMPUS                                                        */
/* ------------------------------------------------------------------ */

export const PARK_BENCH_POS = {x: 0, y: 0, z: 0.2};
export const PARK_SEAT_Z = 0.2;
export const PARK_KENZ_X = 0.34;
export const PARK_KAIRO_X = -0.34;

function addTree(
  parent: THREE.Object3D,
  x: number,
  z: number,
  scale: number,
  leaves: [string, string, string],
  trunkColor = '#6B4A2F',
) {
  const g = new THREE.Group();
  const trunk = cyl(g, 0.14, 0.22, 1.9, 8, trunkColor, 0, 0.95, 0);
  trunk.castShadow = false;
  blob(g, 0.82, leaves[0], 0, 2.25, 0, 1.05, 0.92, 1.0);
  blob(g, 0.58, leaves[1], 0.58, 1.9, 0.08, 1, 0.9, 1);
  blob(g, 0.6, leaves[1], -0.58, 1.95, -0.05, 1, 0.9, 1);
  blob(g, 0.55, leaves[2], 0.18, 2.78, -0.1, 1, 0.88, 1);
  blob(g, 0.45, leaves[2], -0.34, 2.5, 0.35, 1, 0.9, 1);
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);
  parent.add(g);
}

function addLampPost(parent: THREE.Object3D, x: number, z: number, flip = 1) {
  cyl(parent, 0.055, 0.075, 3.0, 8, '#2F3B33', x, 1.5, z);
  box(parent, 0.56, 0.06, 0.06, '#2F3B33', x + 0.26 * flip, 2.95, z);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), basic('#FEF3C7'));
  lamp.position.set(x + 0.5 * flip, 2.86, z);
  parent.add(lamp);
  box(parent, 0.34, 0.07, 0.34, '#2F3B33', x, 3.02, z);
  box(parent, 0.3, 0.07, 0.3, '#1F2937', x, 0.035, z);
}

function addFlower(parent: THREE.Object3D, x: number, z: number, color: string) {
  box(parent, 0.025, 0.22, 0.025, '#3F6212', x, 0.11, z);
  const bloom = new THREE.Mesh(new THREE.IcosahedronGeometry(0.055, 0), basic(color));
  bloom.position.set(x, 0.24, z);
  parent.add(bloom);
}

export function createCampusParkEnvironment(): Env {
  const root = new THREE.Group();
  root.name = 'campusPark';

  box(root, 20, 0.1, 20, '#6C9A58', 0, -0.05, 0);
  box(root, 20, 0.022, 1.3, '#D9C7A6', 0, 0.006, 1.5);
  box(root, 1.1, 0.024, 12, '#CDBB98', -3.1, 0.007, -2.0);
  box(root, 0.2, 0.012, 0.2, '#BFAE8C', -0.3, 0.02, 1.25);
  box(root, 0.16, 0.012, 0.16, '#BFAE8C', 0.25, 0.02, 1.7);
  box(root, 0.18, 0.012, 0.18, '#BFAE8C', -0.5, 0.02, 1.82);

  // Gedung kampus jauh.
  box(root, 9.2, 3.4, 0.5, '#E2C7A6', 0, 1.6, -5.8);
  box(root, 9.6, 0.26, 0.8, '#9A5B3F', 0, 3.4, -5.7);
  box(root, 1.1, 1.6, 0.1, '#7A5236', 0, 0.8, -5.52);
  for (let i = -3; i <= 3; i++) {
    box(root, 0.55, 0.62, 0.06, '#FDE68A', i * 1.05, 2.45, -5.53, basic('#FDE68A'));
    if (Math.abs(i) > 0) box(root, 0.55, 0.62, 0.06, '#FCD34D', i * 1.05, 1.35, -5.53, basic('#FCD34D'));
  }
  box(root, 0.9, 0.28, 0.06, '#FEF3C7', 0, 2.95, -5.52, basic('#FEF3C7'));

  // Pohon-pohon rimbun bernuansa senja.
  addTree(root, -2.4, -2.0, 1.18, ['#7FA650', '#93B05A', '#E0A84C']);
  addTree(root, 2.35, -2.3, 1.05, ['#86A94E', '#A7B85A', '#D98C3F']);
  addTree(root, 0.55, -4.2, 1.35, ['#6F9A4F', '#84A956', '#D9A441']);
  addTree(root, -4.7, -3.4, 1.3, ['#7FA650', '#9BB45E', '#E0A84C']);
  addTree(root, 4.55, -3.6, 1.25, ['#6F9A4F', '#93B05A', '#D98C3F']);

  // Semak dan bunga di belakang bangku.
  [
    [-2.9, -1.1, 0.42, '#5F8A4A'],
    [-1.85, -1.15, 0.32, '#6E9A54'],
    [1.9, -1.15, 0.34, '#6E9A54'],
    [2.85, -1.05, 0.4, '#5F8A4A'],
    [-0.95, -1.45, 0.3, '#557F43'],
    [1.0, -1.45, 0.3, '#557F43'],
  ].forEach(([x, z, r, c]) => {
    blob(root, r as number, c as string, x as number, (r as number) * 0.62, z as number, 1, 0.72, 1);
  });
  [
    [-2.05, -0.25, '#FDE047'],
    [-1.8, 0.05, '#F9A8D4'],
    [1.75, -0.2, '#FDE047'],
    [2.0, 0.12, '#FB7185'],
    [-2.45, 0.45, '#F8FAFC'],
    [2.5, 0.5, '#FDE047'],
    [1.25, -0.9, '#F9A8D4'],
    [-1.25, -0.9, '#FDE047'],
  ].forEach(([x, z, c]) => addFlower(root, x as number, z as number, c as string));

  // Danau kecil di kiri jauh.
  const pond = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.018, 24), lambert('#7DD3FC'));
  pond.scale.z = 0.55;
  pond.position.set(-4.2, 0.012, 1.4);
  root.add(pond);
  const pondEdge = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.014, 24), lambert('#A8A29E'));
  pondEdge.scale.z = 0.55;
  pondEdge.position.set(-4.2, 0.008, 1.4);
  root.add(pondEdge);

  // Bangku taman.
  const bench = createParkBench();
  bench.position.set(PARK_BENCH_POS.x, PARK_BENCH_POS.y, PARK_BENCH_POS.z);
  root.add(bench);

  addLampPost(root, -2.95, -0.55, 1);
  addLampPost(root, 3.3, 0.5, -1);

  // Daun jatuh di sekitar bangku & jalur.
  const leafColors = ['#F59E0B', '#FBBF24', '#EA580C', '#FDE68A'];
  const leafSpots: [number, number, number][] = [
    [-1.2, 0.35, 0.2],
    [1.05, 0.05, -0.4],
    [1.35, 0.75, 0.7],
    [-0.75, 1.0, 0.1],
    [0.55, 1.25, -0.2],
    [-1.65, 0.7, 0.9],
    [1.85, 0.3, 0.3],
    [-0.25, 0.92, 1.2],
    [0.9, 1.9, -0.5],
    [-1.4, 1.75, 0.6],
    [1.75, 1.5, 1.1],
    [-2.3, 0.95, -0.8],
    [0.15, -0.25, 0.5],
    [2.4, -0.35, -0.3],
  ];
  leafSpots.forEach(([x, z, rot], i) => {
    const leaf = box(root, 0.13, 0.012, 0.075, leafColors[i % leafColors.length], x, 0.022 + (i % 3) * 0.003, z);
    leaf.rotation.y = rot;
  });
  const can = {
    x: 0.68,
    y: 0.4,
    z: PARK_BENCH_POS.z + 0.04,
  };
  // Kaleng minuman opsional ditambahkan oleh scene saat dibutuhkan.

  void can;
  return envFromRoot(root);
}

/* ------------------------------------------------------------------ */
/* PEMAKAMAN                                                           */
/* ------------------------------------------------------------------ */

export const CEMETERY_HERO_POS = {x: 0, y: 0, z: 0.15};
export const CEMETERY_KNEEL_Z = 0.98;

function addSmallGrave(
  parent: THREE.Object3D,
  x: number,
  z: number,
  scale: number,
  color: string,
  rot: number,
  cross = false,
) {
  const g = new THREE.Group();
  const stone = lambert(color);
  const dark = lambert('#5B6470');
  box(g, 0.74, 0.14, 0.32, '#5B6470', 0, 0.07, 0, dark);
  if (cross) {
    box(g, 0.16, 1.0, 0.12, color, 0, 0.64, 0, stone);
    box(g, 0.52, 0.15, 0.12, color, 0, 0.82, 0, stone);
  } else {
    box(g, 0.52, 0.7, 0.13, color, 0, 0.49, 0, stone);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.13, 14, 1, false, 0, Math.PI), stone);
    cap.rotation.x = Math.PI / 2;
    cap.rotation.z = Math.PI / 2;
    cap.position.set(0, 0.84, 0);
    g.add(cap);
  }
  g.position.set(x, 0, z);
  g.rotation.y = rot;
  g.rotation.z = (x % 0.2) * 0.08;
  g.scale.setScalar(scale);
  parent.add(g);
}

export function createCemeteryEnvironment(): Env {
  const root = new THREE.Group();
  root.name = 'cemetery';

  box(root, 22, 0.1, 22, '#4C5B4E', 0, -0.05, 0);
  // Petak tanah gelap & rumput liar.
  [
    [-2.2, 0.6, 1.4, 0.9, '#435145'],
    [2.3, -0.6, 1.6, 1.1, '#435145'],
    [-3.6, -2.4, 1.2, 1.5, '#445246'],
    [3.5, 0.9, 1.3, 0.8, '#445246'],
    [0.9, -2.2, 1.0, 0.8, '#425043'],
  ].forEach(([x, z, w, d, c]) => {
    box(root, w as number, 0.012, d as number, c as string, x as number, 0.004, z as number);
  });
  box(root, 1.55, 0.024, 8.8, '#8A867C', 0, 0.006, -0.7);
  box(root, 0.07, 0.012, 3.2, '#767268', -0.3, 0.02, 0.4);
  box(root, 0.05, 0.012, 2.0, '#767268', 0.32, 0.02, 1.15);
  box(root, 2.2, 0.02, 0.9, '#8A867C', 0, 0.008, 0.55);

  // Kabut tipis di sela nisan.
  const mistMat = new THREE.MeshBasicMaterial({color: '#D1D5DB', transparent: true, opacity: 0.1, depthWrite: false});
  [
    [0, 0.55, -2.2, 10, 1.1],
    [0, 0.5, -3.6, 11, 1.3],
    [0, 0.45, -0.8, 5, 0.55],
  ].forEach(([x, y, z, w, h]) => {
    const mist = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mistMat);
    mist.position.set(x, y, z);
    root.add(mist);
  });

  // Pagar besi belakang.
  const fenceMat = lambert('#1F2937');
  for (let i = -14; i <= 14; i++) {
    box(root, 0.055, 1.7, 0.055, '#1F2937', i * 0.38, 0.85, -5.2, fenceMat);
  }
  box(root, 11, 0.07, 0.07, '#1F2937', 0, 0.38, -5.2, fenceMat);
  box(root, 11, 0.07, 0.07, '#1F2937', 0, 1.55, -5.2, fenceMat);
  [-5.32, -2.66, 0, 2.66, 5.32].forEach((x) => {
    box(root, 0.4, 2.05, 0.4, '#6B7280', x, 1.025, -5.2);
    box(root, 0.52, 0.13, 0.52, '#565E68', x, 2.1, -5.2);
  });

  // Pepohonan gelap.
  addTree(root, -3.3, -2.6, 1.3, ['#4B6B57', '#41604E', '#587862'], '#4A3B31');
  addTree(root, 3.25, -3.0, 1.18, ['#476453', '#3F5B4A', '#55725D'], '#4A3B31');
  addTree(root, 5.2, 0.2, 1.15, ['#4B6B57', '#41604E', '#587862'], '#4A3B31');
  addTree(root, -5.3, 0.4, 1.2, ['#476453', '#3F5B4A', '#55725D'], '#4A3B31');

  // Semak & rumput tinggi.
  [
    [-1.75, -0.05, 0.36, '#3F5748'],
    [1.8, -0.1, 0.34, '#3F5748'],
    [-2.7, -1.4, 0.42, '#3B5244'],
    [2.75, -1.5, 0.44, '#3B5244'],
    [-0.95, 1.45, 0.24, '#42594A'],
    [0.95, 1.5, 0.22, '#42594A'],
    [0.5, -1.35, 0.3, '#3F5748'],
    [-0.55, -1.35, 0.28, '#3F5748'],
  ].forEach(([x, z, r, c]) => {
    blob(root, r as number, c as string, x as number, (r as number) * 0.62, z as number, 1, 0.75, 1);
  });

  // Nisan-nisan lain (kiri & kanan, tidak menutupi nisan utama).
  const graves: [number, number, number, string, number, boolean][] = [
    [-1.65, -0.45, 0.95, '#7C8389', 0.12, false],
    [-2.65, -0.15, 0.9, '#8D949B', -0.18, true],
    [-2.25, -1.55, 0.92, '#6E767D', 0.08, false],
    [-3.45, -1.0, 0.86, '#7C8389', -0.1, false],
    [-1.55, -2.55, 0.9, '#8D949B', 0.2, false],
    [-3.5, -2.7, 0.92, '#6E767D', 0.05, true],
    [-4.25, -0.3, 0.84, '#7C8389', -0.15, false],
    [1.62, -0.55, 0.95, '#8D949B', -0.12, false],
    [2.55, -0.22, 0.88, '#7C8389', 0.16, true],
    [2.1, -1.65, 0.92, '#6E767D', -0.08, false],
    [3.3, -1.1, 0.86, '#8D949B', 0.1, false],
    [1.58, -2.65, 0.9, '#7C8389', -0.18, false],
    [3.5, -2.85, 0.92, '#6E767D', 0.06, true],
    [4.25, -0.45, 0.84, '#8D949B', 0.14, false],
    [-0.95, -3.55, 0.86, '#6E767D', 0.1, false],
    [0.95, -3.6, 0.88, '#7C8389', -0.1, true],
  ];
  graves.forEach(([x, z, s, c, r, cross]) => addSmallGrave(root, x, z, s, c, r, cross));

  // Bunga kecil liar dekat beberapa nisan.
  [
    [-1.5, 0.08, '#FDE68A'],
    [1.48, -0.02, '#F9A8D4'],
    [-2.42, 0.52, '#F8FAFC'],
    [2.42, 0.42, '#FDE68A'],
    [1.9, -1.0, '#F9A8D4'],
    [-1.95, -1.05, '#F8FAFC'],
  ].forEach(([x, z, c]) => addFlower(root, x as number, z as number, c as string));

  // Nisan utama KASYA.
  const hero = createGravestone('KASYA', '#FDE68A');
  hero.position.set(CEMETERY_HERO_POS.x, CEMETERY_HERO_POS.y, CEMETERY_HERO_POS.z);
  root.add(hero);

  // Bangku kenangan di sisi kiri jauh.
  const bench = createParkBench();
  bench.position.set(-3.9, 0, -1.9);
  bench.rotation.y = 0.55;
  root.add(bench);

  return envFromRoot(root);
}
