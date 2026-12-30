import * as THREE from 'three';
import { createTextTexture } from './ep02Props';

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

function rod(
  parent: THREE.Object3D,
  a: THREE.Vector3,
  b: THREE.Vector3,
  radius: number,
  mat: THREE.Material,
) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 7), mat);
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  parent.add(mesh);
  return mesh;
}

/** Peta kertas lipat (1024x720) dengan rute, pin, legenda, dan kompas. */
function createMapTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const W = canvas.width;
    const H = canvas.height;
    ctx.fillStyle = '#F3E7CC';
    ctx.fillRect(0, 0, W, H);

    // Blok kota
    const blocks = [
      [64, 70, 190, 130, '#E9D9B4'],
      [284, 56, 170, 144, '#EADCB9'],
      [486, 66, 210, 118, '#E5D3AC'],
      [728, 58, 220, 148, '#E9D9B4'],
      [66, 236, 168, 140, '#EADCB9'],
      [478, 224, 210, 152, '#E5D3AC'],
      [728, 240, 220, 128, '#E9D9B4'],
      [64, 424, 196, 152, '#E6D5AF'],
      [300, 420, 154, 156, '#EADCB9'],
      [492, 430, 190, 138, '#E9D9B4'],
      [736, 412, 210, 166, '#E5D3AC'],
      [64, 612, 390, 72, '#EADCB9'],
      [492, 612, 200, 72, '#E5D3AC'],
      [730, 612, 218, 72, '#EADCB9'],
    ];
    blocks.forEach(([x, y, w, h, color]) => {
      ctx.fillStyle = color as string;
      ctx.fillRect(x as number, y as number, w as number, h as number);
      ctx.strokeStyle = 'rgba(120,90,50,.22)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x as number, y as number, w as number, h as number);
    });

    // Taman
    ctx.fillStyle = '#BFD8A6';
    ctx.fillRect(486, 224, 210, 152);
    ctx.fillStyle = '#8FBF7A';
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.arc(510 + (i % 3) * 66, 250 + Math.floor(i / 3) * 40, 13, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#3F6B3A';
    ctx.font = '700 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PARK', 592, 338);

    // Sungai
    ctx.strokeStyle = '#8EC5E8';
    ctx.lineWidth = 44;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(1010, 380);
    ctx.bezierCurveTo(900, 340, 860, 560, 700, 600);
    ctx.bezierCurveTo(620, 620, 600, 700, 620, 740);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.35)';
    ctx.lineWidth = 6;
    ctx.setLineDash([18, 22]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Jalan
    ctx.strokeStyle = '#C9B48D';
    ctx.lineWidth = 24;
    [
      [0, 210, W, 210],
      [0, 398, W, 398],
      [0, 592, W, 592],
      [272, 0, 272, 592],
      [466, 0, 466, 592],
      [712, 0, 712, H],
    ].forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });
    ctx.strokeStyle = '#F8F1DC';
    ctx.lineWidth = 4;
    ctx.setLineDash([16, 16]);
    [
      [0, 210, W, 210],
      [0, 398, W, 398],
      [272, 0, 272, 592],
      [466, 0, 466, 592],
    ].forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Label tempat
    ctx.fillStyle = '#5B4630';
    ctx.font = '800 26px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('OLD TOWN', 78, 118);
    ctx.fillText('CAFE', 300, 112);
    ctx.fillText('LIBRARY', 752, 96);
    ctx.textAlign = 'center';
    ctx.font = '700 20px system-ui, sans-serif';
    ctx.fillStyle = '#6B5338';
    ctx.fillText('MARKET', 152, 470);
    ctx.fillText('STATION', 594, 470);
    ctx.fillText('RIVERSIDE', 852, 468);

    // Rute putus-putus merah dari kafe ke perpustakaan
    const route: [number, number][] = [
      [300, 142],
      [360, 210],
      [466, 260],
      [480, 398],
      [620, 420],
      [712, 350],
      [760, 200],
      [812, 111],
    ];
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 10;
    ctx.setLineDash([20, 14]);
    ctx.beginPath();
    route.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // Pin start (hijau) & tujuan (merah)
    const pin = (x: number, y: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y - 16, 17, Math.PI, 0);
      ctx.lineTo(x, y + 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(x, y - 16, 6, 0, Math.PI * 2);
      ctx.fill();
    };
    pin(300, 142, '#16A34A');
    pin(812, 111, '#DC2626');

    // Kompas
    const cx = 940;
    const cy = 80;
    ctx.fillStyle = '#F8F1DC';
    ctx.strokeStyle = '#5B4630';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 32);
    ctx.lineTo(cx + 10, cy + 2);
    ctx.lineTo(cx - 10, cy + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5B4630';
    ctx.font = '800 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('N', cx, cy + 28);

    // Legenda
    ctx.fillStyle = 'rgba(248,241,220,.88)';
    ctx.fillRect(40, 610, 330, 76);
    ctx.strokeStyle = '#8B7355';
    ctx.lineWidth = 3;
    ctx.strokeRect(40, 610, 330, 76);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(58, 632, 44, 6);
    ctx.fillStyle = '#5B4630';
    ctx.font = '700 20px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('ROUTE  ~  12 MIN', 118, 642);
    ctx.font = '600 16px system-ui, sans-serif';
    ctx.fillStyle = '#7A6144';
    ctx.fillText('your route, not mine.', 58, 668);

    // Lipatan
    ctx.strokeStyle = 'rgba(80,60,35,.18)';
    ctx.lineWidth = 3;
    [W / 3, (W * 2) / 3].forEach((x) => {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(0, H / 2);
    ctx.lineTo(W, H / 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 1;
  return tex;
}

/** Peta kertas lipat di meja; origin di tengah alas y = 0, bidang map di atas (+Y), ukuran ~1.0 x 0.7. */
export function createRouteMap(): THREE.Group {
  const g = new THREE.Group();
  const base = box(g, 1.0, 0.018, 0.7, '#E6D5B0', 0, 0.009, 0);
  base.name = 'routeMapPaper';

  const map = new THREE.Mesh(
    new THREE.PlaneGeometry(0.96, 0.66),
    new THREE.MeshLambertMaterial({ map: createMapTexture() }),
  );
  map.rotation.x = -Math.PI / 2;
  map.position.y = 0.02;
  g.add(map);

  // Pin 3D kecil di start & tujuan agar terlihat dari sudut miring.
  const pinMat = basic('#DC2626');
  const startMat = basic('#16A34A');
  const addPin = (x: number, z: number, mat: THREE.Material) => {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.11, 6), mat);
    stem.position.set(x, 0.075, z);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), mat);
    head.position.set(x, 0.145, z);
    g.add(stem, head);
  };
  addPin(-0.2, 0.14, startMat);
  addPin(0.28, 0.17, pinMat);
  return g;
}

/** Papan investigasi/bukti di dinding: peta, pin, benang merah, sticky note. Origin di tengah bawah, menghadap +Z. */
export function createMapBoard(): THREE.Group {
  const g = new THREE.Group();
  box(g, 1.56, 1.12, 0.07, '#7C4A2D', 0, 0.56, 0);
  const cork = box(g, 1.46, 1.02, 0.05, '#C89B6A', 0, 0.56, 0.035);
  cork.name = 'mapBoardCork';

  // Judul papan
  const headerTex = createTextTexture({
    width: 512,
    height: 96,
    background: '#F8F1DC',
    lines: [{ text: 'CASE MAP', size: 54, color: '#3F2A20', weight: 900, y: 0.55 }],
    border: '#8B5A2B',
  });
  const header = new THREE.Mesh(
    new THREE.PlaneGeometry(0.7, 0.13),
    new THREE.MeshBasicMaterial({ map: headerTex }),
  );
  header.position.set(0, 1.01, 0.066);
  g.add(header);

  // Peta kertas
  const map = new THREE.Mesh(
    new THREE.PlaneGeometry(0.86, 0.6),
    new THREE.MeshLambertMaterial({ map: createMapTexture() }),
  );
  map.position.set(-0.22, 0.58, 0.065);
  map.rotation.z = 0.025;
  g.add(map);

  // Sticky note berwarna
  const notes: [number, number, number, string, number][] = [
    [0.34, 0.82, 0.17, '#FDE68A', -0.05],
    [0.35, 0.6, 0.16, '#FBCFE8', 0.06],
    [0.34, 0.39, 0.15, '#BFDBFE', -0.03],
  ];
  notes.forEach(([x, y, s, color, rot]) => {
    const n = new THREE.Mesh(new THREE.PlaneGeometry(s, s), basic(color));
    n.position.set(x, y, 0.067);
    n.rotation.z = rot;
    g.add(n);
    const line = new THREE.Mesh(new THREE.PlaneGeometry(s * 0.68, 0.018), basic('#57534E'));
    line.position.set(x, y + s * 0.18, 0.069);
    line.rotation.z = rot;
    g.add(line);
  });

  // Pin & benang merah penghubung
  const pinPositions: [number, number, number][] = [
    [-0.5, 0.74, 0],
    [-0.2, 0.52, 1],
    [0.06, 0.66, 2],
    [0.33, 0.82, 0],
  ];
  const pinColors = ['#DC2626', '#2563EB', '#16A34A', '#DC2626'];
  const points: THREE.Vector3[] = [];
  pinPositions.forEach(([x, y], i) => {
    const p = new THREE.Vector3(x, y, 0.1);
    points.push(p);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), basic(pinColors[i]));
    head.position.copy(p);
    g.add(head);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.05, 6), lambert('#94A3B8'));
    stem.rotation.x = Math.PI / 2;
    stem.position.set(x, y, 0.08);
    g.add(stem);
  });
  const stringGeo = new THREE.BufferGeometry().setFromPoints(points);
  const stringLine = new THREE.Line(stringGeo, new THREE.LineBasicMaterial({ color: '#DC2626' }));
  g.add(stringLine);

  return g;
}

/** Sepeda low-poly menghadap +X; roda menyentuh y = 0, userData.wheels untuk diputar manual. */
export function createBicycle(color = '#0EA5E9'): THREE.Group {
  const g = new THREE.Group();
  const frameMat = lambert(color);
  const darkMat = lambert('#1F2937');
  const metalMat = lambert('#CBD5E1');
  const tireMat = lambert('#111827');

  const wheels: THREE.Mesh[] = [];
  const wheelGeo = new THREE.TorusGeometry(0.3, 0.035, 8, 18);
  const spokeGeo = new THREE.BoxGeometry(0.56, 0.016, 0.016);
  [-0.55, 0.55].forEach((x) => {
    const wheel = new THREE.Mesh(wheelGeo, tireMat);
    wheel.position.set(x, 0.335, 0);
    wheel.add(new THREE.Mesh(spokeGeo, metalMat));
    const spoke2 = new THREE.Mesh(spokeGeo, metalMat);
    spoke2.rotation.z = Math.PI / 2;
    wheel.add(spoke2);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 8), metalMat);
    hub.rotation.x = Math.PI / 2;
    wheel.add(hub);
    wheels.push(wheel);
    g.add(wheel);
  });

  const rearHub = new THREE.Vector3(-0.55, 0.335, 0);
  const frontHub = new THREE.Vector3(0.55, 0.335, 0);
  const crank = new THREE.Vector3(-0.08, 0.34, 0);
  const seatTop = new THREE.Vector3(-0.24, 0.86, 0);
  const headTop = new THREE.Vector3(0.38, 0.88, 0);
  const headLow = new THREE.Vector3(0.44, 0.58, 0);

  rod(g, rearHub, crank, 0.022, frameMat);
  rod(g, crank, seatTop, 0.024, frameMat);
  rod(g, seatTop, headTop, 0.024, frameMat);
  rod(g, crank, headLow, 0.026, frameMat);
  rod(g, headTop, headLow, 0.024, frameMat);
  rod(g, rearHub, seatTop, 0.018, frameMat);
  rod(g, headLow, frontHub, 0.02, metalMat);
  rod(g, seatTop, new THREE.Vector3(-0.28, 0.97, 0), 0.018, metalMat);
  rod(g, headTop, new THREE.Vector3(0.34, 1.03, 0), 0.018, metalMat);

  // Setang
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.44, 6), darkMat);
  bar.rotation.x = Math.PI / 2;
  bar.position.set(0.34, 1.03, 0);
  g.add(bar);
  [-0.22, 0.22].forEach((z) => {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.11, 6), darkMat);
    grip.rotation.x = Math.PI / 2;
    grip.position.set(0.34, 1.03, z);
    g.add(grip);
  });

  // Saddle
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.16), darkMat);
  saddle.position.set(-0.28, 0.99, 0);
  saddle.rotation.z = -0.05;
  g.add(saddle);

  // Pedal & engkol
  const crankArm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.03), metalMat);
  crankArm.position.set(-0.08, 0.34, 0.05);
  crankArm.rotation.x = 0.4;
  const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.12), darkMat);
  pedal.position.set(-0.08, 0.25, 0.13);
  g.add(crankArm, pedal);

  // Keranjang depan kecil
  const basket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.3), lambert('#D9A066'));
  basket.position.set(0.6, 0.86, 0);
  g.add(basket);

  g.userData.wheels = wheels;
  return g;
}

/** Tas punggung berdiri; origin di alas y = 0, menghadap +Z, tinggi ~0.56. */
export function createBackpack(color = '#B45309'): THREE.Group {
  const g = new THREE.Group();
  const mainMat = lambert(color);
  const darkMat = lambert('#92400E');
  const strapMat = lambert('#78350F');
  const buckleMat = basic('#FDE68A');

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.24), mainMat);
  body.position.set(0, 0.28, 0);
  const flap = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.2, 0.26), darkMat);
  flap.position.set(0, 0.48, 0.01);
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.08), darkMat);
  pocket.position.set(0, 0.22, 0.14);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 6, 10, Math.PI), strapMat);
  handle.position.set(0, 0.56, 0);
  g.add(body, flap, pocket, handle);

  [-0.13, 0.13].forEach((x) => {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.03), strapMat);
    strap.position.set(x, 0.28, -0.135);
    g.add(strap);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.02), buckleMat);
    buckle.position.set(x, 0.4, -0.155);
    g.add(buckle);
  });
  const frontBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.02), buckleMat);
  frontBuckle.position.set(0, 0.36, 0.145);
  g.add(frontBuckle);
  return g;
}

/** Buket bunga; origin di alas y = 0, tinggi ~0.68, cocok untuk romantis/cemetery. */
export function createBouquet(colors: string[] = ['#F472B6', '#FDE68A', '#F87171', '#FFFFFF']): THREE.Group {
  const g = new THREE.Group();
  const stemMat = lambert('#15803D');
  const wrapMat = lambert('#E7D3B3');
  const ribbonMat = lambert('#DC2626');

  // Batang
  [-0.05, -0.02, 0.02, 0.05].forEach((x, i) => {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.48, 6), stemMat);
    stem.position.set(x, 0.26, (i % 2 ? 0.02 : -0.02));
    stem.rotation.z = x * 1.4;
    g.add(stem);
  });

  // Pembungkus kertas
  const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.09, 0.34, 10, 1, true), wrapMat);
  wrap.material.side = THREE.DoubleSide;
  wrap.position.set(0, 0.27, 0);
  g.add(wrap);
  const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.024, 6, 12), ribbonMat);
  ribbon.rotation.x = Math.PI / 2;
  ribbon.position.set(0, 0.31, 0);
  g.add(ribbon);

  // Bunga
  const flowerPositions: [number, number, number][] = [
    [0, 0.56, 0],
    [-0.13, 0.52, 0.03],
    [0.13, 0.52, 0.03],
    [-0.07, 0.47, -0.08],
    [0.07, 0.47, -0.08],
  ];
  flowerPositions.forEach(([x, y, z], i) => {
    const petalMat = lambert(colors[i % colors.length]);
    const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), petalMat);
    bloom.position.set(x, y, z);
    bloom.scale.set(1, 0.72, 1);
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 5), basic('#FDE047'));
    center.position.set(x, y + 0.055, z);
    g.add(bloom, center);
  });
  return g;
}

/** Kotak kado kecil dengan pita; origin di alas y = 0, ukuran ~0.36 x 0.34 x 0.32. */
export function createGiftBox(color = '#EF4444', ribbon = '#FDE68A'): THREE.Group {
  const g = new THREE.Group();
  const boxMat = lambert(color);
  const ribbonMat = lambert(ribbon);
  box(g, 0.36, 0.26, 0.32, color, 0, 0.13, 0, boxMat);
  box(g, 0.39, 0.06, 0.35, color, 0, 0.29, 0, boxMat);
  box(g, 0.07, 0.33, 0.36, ribbon, 0, 0.165, 0, ribbonMat);
  box(g, 0.4, 0.33, 0.07, ribbon, 0, 0.165, 0, ribbonMat);
  [-0.06, 0.06].forEach((x) => {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.022, 6, 10), ribbonMat);
    loop.position.set(x, 0.37, 0);
    loop.rotation.y = Math.PI / 2;
    loop.rotation.z = x > 0 ? 0.45 : -0.45;
    g.add(loop);
  });
  return g;
}
