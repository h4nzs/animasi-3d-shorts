import * as THREE from 'three';
import { disposeGroup } from '../props/extraProps';

export type ExtraEnvironment = {
  root: THREE.Group;
  dispose: () => void;
};

const lambert = (color: string) => new THREE.MeshLambertMaterial({ color });
const basic = (color: string, opacity = 1) =>
  new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity });

function box(
  w: number,
  h: number,
  d: number,
  color: string,
  x: number,
  y: number,
  z: number,
  mat?: THREE.Material,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat ?? lambert(color));
  m.position.set(x, y, z);
  return m;
}

function plane(
  w: number,
  h: number,
  color: string,
  x: number,
  y: number,
  z: number,
  mat?: THREE.Material,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat ?? basic(color));
  m.position.set(x, y, z);
  return m;
}

function lowSphere(
  r: number,
  color: string,
  x: number,
  y: number,
  z: number,
  sx = 1,
  sy = 1,
  sz = 1,
  mat?: THREE.Material,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 7, 5), mat ?? basic(color));
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  return m;
}

/**
 * Atap gedung tinggi: permukaan atap di y = 0, tepi depan z = -1.25 (ke arah kamera).
 * Kenz duduk di tepi menghadap +Z (kaki menggantung di depan fasad).
 * mode 'rain' = sore mendung basah, mode 'sunset' = kenangan senja hangat.
 */
export function createRooftopEnvironment(mode: 'rain' | 'sunset' = 'rain'): ExtraEnvironment {
  const root = new THREE.Group();
  const rain = mode === 'rain';
  const c = rain
    ? {
        roof: '#3D4658',
        edge: '#242B39',
        facade: '#252D3C',
        facadeTrim: '#1B2230',
        winOff: '#151D2A',
        winLit: ['#FBBF24', '#FCD34D', '#FDE68A'],
        skyline: ['#1E2A3C', '#26364A', '#2F4157', '#1A2636'],
        tank: '#4B5568',
        ac: '#5B6678',
        hut: '#343E52',
        hud: '#2A3345',
        cloud: ['#6C7C92', '#8292A6', '#58687E'],
        puddle: '#22314A',
        parapet: '#323B4D',
      }
    : {
        roof: '#B58468',
        edge: '#70463F',
        facade: '#7B4F47',
        facadeTrim: '#5E3A3C',
        winOff: '#4A2F3C',
        winLit: ['#FDE68A', '#FCA5A5', '#FDBA74'],
        skyline: ['#6D4C6B', '#855A6F', '#9A6472', '#5C425F'],
        tank: '#B76E5E',
        ac: '#D9A38B',
        hut: '#9A6257',
        hud: '#84544D',
        cloud: ['#F7B9A0', '#FED7AA', '#FBCFE8'],
        puddle: '#F6C3B4',
        parapet: '#9C6A5C',
      };

  // --- Lantai atap (top y = 0, z dari -5.05 sampai -1.25) ---
  root.add(box(7.6, 0.3, 3.8, c.roof, 0, -0.15, -3.15));
  root.add(box(7.7, 0.1, 0.18, c.edge, 0, -0.07, -1.29));
  // Parapet belakang & samping rendah.
  root.add(box(7.6, 0.38, 0.24, c.parapet, 0, 0.19, -5.02));
  root.add(box(0.24, 0.32, 3.6, c.parapet, -3.68, 0.16, -3.18));
  root.add(box(0.24, 0.32, 3.6, c.parapet, 3.68, 0.16, -3.18));

  // Nat lantai & garis beton.
  const grooveMat = basic(rain ? '#2E3748' : '#9C6C5A', 0.8);
  for (let i = -3; i <= 3; i++) {
    root.add(box(0.018, 0.004, 3.76, '#000000', i * 1.05, 0.003, -3.15, grooveMat));
  }
  [-2.1, -3.0, -3.9].forEach((z) => root.add(box(7.5, 0.004, 0.018, '#000000', 0, 0.003, z, grooveMat)));

  // --- Fasad gedung di bawah tepi atap (menunjukkan ketinggian) ---
  root.add(box(7.6, 5.6, 0.26, c.facade, 0, -3.1, -1.38));
  root.add(box(7.76, 0.16, 0.34, c.facadeTrim, 0, -0.36, -1.37));
  root.add(box(7.76, 0.16, 0.34, c.facadeTrim, 0, -1.62, -1.37));
  // Jendela fasad (di depan z = -1.245).
  const cols = [-2.85, -1.5, 0, 1.5, 2.85];
  const rows = [-1.02, -2.18, -3.34, -4.5];
  cols.forEach((x, ci) => {
    rows.forEach((y, ri) => {
      const lit = rain ? (ci * 3 + ri * 5) % 4 === 0 : (ci + ri * 2) % 3 !== 0;
      root.add(
        box(
          0.72,
          0.78,
          0.04,
          '#000000',
          x,
          y,
          -1.24,
          basic(lit ? c.winLit[(ci + ri) % 3] : c.winOff, lit ? 0.92 : 0.85),
        ),
      );
      root.add(box(0.82, 0.06, 0.06, c.facadeTrim, x, y - 0.44, -1.22));
    });
  });

  // --- Skyline jauh di bawah (z -10..-19) ---
  const skyline: Array<[number, number, number, number, number]> = [
    // [x, width, depth, topY, colorIdx]
    [-6.4, 1.8, 1.6, -0.7, 1],
    [-4.6, 1.5, 1.4, -2.0, 0],
    [-2.9, 1.7, 1.5, -0.9, 2],
    [-1.2, 1.6, 1.5, -2.6, 3],
    [0.4, 1.8, 1.6, -1.5, 1],
    [2.1, 1.5, 1.4, -0.3, 2],
    [3.8, 1.9, 1.7, -1.9, 0],
    [5.7, 1.6, 1.5, -0.8, 3],
    [-5.6, 1.4, 1.3, 0.9, 2],
    [5.0, 1.5, 1.4, 0.6, 1],
    [-8.6, 2.0, 1.8, -1.2, 0],
    [8.4, 2.0, 1.8, -1.4, 2],
  ];
  skyline.forEach(([x, w, d, top, ci], bi) => {
    const z = -11.5 - (bi % 4) * 1.9;
    const h = 3.4 + (bi % 3) * 0.7;
    const cy = top - h / 2;
    root.add(box(w, h, d, c.skyline[ci], x, cy, z, lambert(c.skyline[ci])));
    const frontZ = z + d / 2 + 0.01;
    const winRows = Math.max(4, Math.floor(h / 0.62));
    for (let r = 0; r < winRows; r++) {
      for (let k = 0; k < 3; k++) {
        const lit = rain ? (bi + r * 3 + k * 5) % 5 === 0 : (bi * 2 + r + k * 3) % 4 !== 0;
        if (!lit) continue;
        const col = rain ? c.winLit[(bi + r + k) % 3] : c.winLit[(bi + r) % 3];
        const win = plane(0.16, 0.24, col, x - w * 0.28 + k * w * 0.28, cy - h / 2 + 0.45 + r * 0.58, frontZ);
        root.add(win);
      }
    }
  });

  // --- Perlengkapan atap ---
  // Rumah tangga tangga (kiri belakang).
  root.add(box(1.8, 1.75, 1.7, c.hut, -2.55, 0.875, -3.95));
  root.add(box(1.95, 0.14, 1.85, c.edge, -2.55, 1.8, -3.95));
  root.add(box(0.62, 1.22, 0.05, c.edge, -2.55, 0.62, -3.08));
  root.add(box(0.5, 1.08, 0.04, c.facadeTrim, -2.55, 0.55, -3.05));
  // Tandon air (kanan belakang).
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 1.25, 10), lambert(c.tank));
  tank.position.set(2.55, 1.05, -4.1);
  root.add(tank);
  const tankCap = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.28, 10), lambert(c.tank));
  tankCap.position.set(2.55, 1.8, -4.1);
  root.add(tankCap);
  root.add(box(0.08, 0.45, 0.08, c.edge, 2.15, 0.22, -4.1));
  root.add(box(0.08, 0.45, 0.08, c.edge, 2.95, 0.22, -4.1));
  root.add(box(0.08, 0.45, 0.08, c.edge, 2.55, 0.22, -3.7));
  root.add(box(0.08, 0.45, 0.08, c.edge, 2.55, 0.22, -4.5));
  // Unit AC & pipa.
  root.add(box(0.9, 0.5, 0.6, c.ac, 1.55, 0.25, -2.65));
  root.add(box(0.72, 0.08, 0.08, c.edge, 1.55, 0.38, -2.34));
  root.add(box(0.7, 0.42, 0.5, c.ac, 2.85, 0.21, -2.0));
  root.add(box(0.5, 0.36, 0.46, c.ac, -0.95, 0.18, -4.55));
  // Antena.
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 2.5, 6), lambert(c.edge));
  mast.position.set(-3.25, 1.55, -4.3);
  root.add(mast);
  root.add(box(0.9, 0.04, 0.04, c.edge, -3.25, 2.35, -4.3));
  root.add(box(0.6, 0.04, 0.04, c.edge, -3.25, 2.05, -4.3));
  // Kabel menjuntai di lantai.
  const cableMat = basic(rain ? '#1B2230' : '#5E3A3C');
  root.add(box(2.4, 0.022, 0.026, '#000000', -1.2, 0.012, -3.0, cableMat));
  root.add(box(0.03, 0.022, 1.4, '#000000', 0.0, 0.012, -3.7, cableMat));

  // Genangan air.
  const puddles: Array<[number, number, number, number]> = [
    [-1.35, -2.35, 1.5, 0.8],
    [1.15, -3.15, 1.2, 0.65],
    [0.25, -4.1, 0.95, 0.45],
    [-2.45, -2.55, 0.85, 0.5],
  ];
  puddles.forEach(([x, z, sx, sz], i) => {
    const p = new THREE.Mesh(
      new THREE.CircleGeometry(0.55, 16),
      basic(c.puddle, rain ? 0.55 : 0.48),
    );
    p.rotation.x = -Math.PI / 2;
    p.scale.set(sx, sz, 1);
    p.position.set(x, 0.006, z);
    root.add(p);
    if (rain) {
      // Cincin riak hujan (dianimasikan oleh scene lewat group 'rainRings').
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.1, 0.13, 14),
        new THREE.MeshBasicMaterial({ color: '#C7D2FE', transparent: true, opacity: 0.5, side: THREE.DoubleSide }),
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(x + (i === 0 ? -0.35 : i === 1 ? 0.2 : 0.05), 0.012, z + (i === 0 ? 0.1 : 0.02));
      ring.name = `rainRing${i}`;
      root.add(ring);
    }
  });

  // Lampu string senja (hanya mode sunset) di sepanjang parapet belakang.
  if (!rain) {
    root.add(box(6.9, 0.025, 0.025, '#5E3A3C', 0, 1.05, -4.86));
    for (let i = 0; i < 9; i++) {
      const bx = -3.2 + i * 0.8;
      const bulb = lowSphere(0.075, '#FEF3C7', bx, 0.97 - (i % 2) * 0.04, -4.86);
      root.add(bulb);
    }
  }

  // --- Awan rendah / tinggi (z -8..-15) ---
  const clouds = new THREE.Group();
  clouds.name = 'clouds';
  const cloudDefs: Array<[number, number, number, number, number]> = [
    // [x, y, z, scale, colorIdx]
    [-4.6, 5.6, -12.5, 1.5, 0],
    [-1.0, 6.5, -15.0, 1.9, 1],
    [3.8, 5.2, -13.2, 1.4, 2],
    [6.6, 6.4, -15.5, 1.6, 0],
    [-7.2, 7.0, -15.8, 1.7, 2],
    [0.8, 4.4, -10.8, 0.85, 1],
  ];
  cloudDefs.forEach(([cx, cy, cz, s, ci], i) => {
    const mat = basic(c.cloud[ci], rain ? 0.88 : 0.72);
    const g = new THREE.Group();
    g.add(lowSphere(0.85, '#000000', 0, 0, 0, 1.3, 0.55, 0.7, mat));
    g.add(lowSphere(0.62, '#000000', 0.78, 0.1, 0.05, 1.2, 0.6, 0.7, mat));
    g.add(lowSphere(0.55, '#000000', -0.72, -0.05, 0.02, 1.15, 0.55, 0.65, mat));
    g.add(lowSphere(0.42, '#000000', 0.2, 0.34, -0.05, 1.1, 0.6, 0.7, mat));
    g.position.set(cx, cy, cz);
    g.scale.setScalar(s);
    g.rotation.y = i * 0.35;
    clouds.add(g);
  });
  root.add(clouds);

  return { root, dispose: () => disposeGroup(root) };
}

/** Dunia mimpi pastel: pulau awan melayang, matahari raksasa, planet bercincin, pelangi, kristal. */
export function createDreamEnvironment(): ExtraEnvironment {
  const root = new THREE.Group();

  // Pulau utama (top y = 0).
  const top = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 1.72, 0.16, 12), lambert('#EDE9FE'));
  top.position.y = -0.08;
  root.add(top);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.15, 0.55, 12), lambert('#C4B5FD'));
  base.position.y = -0.43;
  root.add(base);
  const under = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.65, 10), lambert('#A78BFA'));
  under.rotation.x = Math.PI;
  under.position.y = -1.5;
  root.add(under);
  // Rumbai rumput awan pastel.
  const tuftMat = lambert('#F5D0FE');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = 1.82;
    const tuft = lowSphere(0.16, '#FBCFE8', Math.cos(a) * r, 0.04, Math.sin(a) * r, 1, 1.5, 1, tuftMat);
    root.add(tuft);
  }

  // Awan empuk di sekitar pulau.
  const cloudDefs: Array<[number, number, number, number, string]> = [
    [-2.4, -0.35, -1.6, 0.8, '#FFF1F2'],
    [2.5, -0.6, -1.2, 0.7, '#FBCFE8'],
    [-2.8, 1.5, -4.4, 1.0, '#EDE9FE'],
    [2.9, 2.0, -5.2, 1.1, '#FFF1F2'],
    [-0.4, -1.6, -2.5, 0.55, '#FDE68A'],
    [4.4, 4.2, -8.0, 1.5, '#FBCFE8'],
    [-4.8, 4.7, -8.6, 1.6, '#EDE9FE'],
    [0.2, 5.2, -10.5, 1.8, '#FFF1F2'],
  ];
  cloudDefs.forEach(([x, y, z, s, color], i) => {
    const mat = basic(color, 0.92);
    const g = new THREE.Group();
    g.add(lowSphere(0.8, '#000000', 0, 0, 0, 1.35, 0.6, 0.75, mat));
    g.add(lowSphere(0.62, '#000000', 0.7, 0.08, 0.05, 1.2, 0.65, 0.7, mat));
    g.add(lowSphere(0.5, '#000000', -0.68, -0.04, 0.0, 1.1, 0.55, 0.7, mat));
    g.add(lowSphere(0.4, '#000000', 0.05, 0.34, -0.04, 1.1, 0.6, 0.7, mat));
    g.position.set(x, y, z);
    g.scale.setScalar(s);
    g.rotation.y = i * 0.4;
    root.add(g);
  });

  // Matahari raksasa + halo.
  const halo = new THREE.Mesh(new THREE.CircleGeometry(2.75, 28), basic('#FBCFE8', 0.48));
  halo.position.set(-1.35, 2.55, -11.9);
  root.add(halo);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(2.0, 28), basic('#FDE68A'));
  sun.position.set(-1.35, 2.55, -11.7);
  root.add(sun);
  const sunInner = new THREE.Mesh(new THREE.CircleGeometry(1.55, 24), basic('#FEF3C7', 0.8));
  sunInner.position.set(-1.35, 2.55, -11.6);
  root.add(sunInner);

  // Pelangi pastel (tiga busur).
  const rainbow: Array<[number, string]> = [
    [4.4, '#FCA5A5'],
    [4.1, '#FDE68A'],
    [3.8, '#A5F3FC'],
  ];
  rainbow.forEach(([radius, color]) => {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(radius, 0.13, 5, 28, Math.PI),
      basic(color, 0.5),
    );
    arc.position.set(0.4, -0.4, -12.8);
    root.add(arc);
  });

  // Planet bercincin di kanan atas.
  const planet = lowSphere(0.72, '#A5B4FC', 3.35, 3.5, -10.5, 1, 1, 1, lambert('#A5B4FC'));
  root.add(planet);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.075, 5, 26), basic('#FDE68A', 0.85));
  ring.position.copy(planet.position);
  ring.rotation.set(1.15, 0.2, 0.35);
  root.add(ring);

  // Tangga awan melayang naik ke kanan belakang.
  const stepColors = ['#FBCFE8', '#E9D5FF', '#BAE6FD', '#FDE68A'];
  for (let i = 0; i < 4; i++) {
    const step = box(0.95 - i * 0.08, 0.16, 0.55, stepColors[i], 2.15 + i * 0.72, 0.35 + i * 0.42, -1.1 - i * 0.45, lambert(stepColors[i]));
    step.rotation.y = -0.35;
    root.add(step);
  }

  // Kristal & bintang melayang (dianimasikan lewat group 'floaters').
  const floaters = new THREE.Group();
  floaters.name = 'floaters';
  const floatDefs: Array<[number, number, number, number, string, number]> = [
    [-2.0, 1.6, -0.8, 0.22, '#F9A8D4', 0],
    [1.75, 2.2, -1.6, 0.2, '#A5F3FC', 1],
    [2.2, 0.8, 0.6, 0.14, '#FDE68A', 2],
    [-1.5, 2.7, -2.6, 0.18, '#C4B5FD', 3],
    [0.9, 3.3, -3.2, 0.16, '#FBCFE8', 0],
    [-2.9, 2.9, -3.6, 0.2, '#FDE68A', 1],
    [-0.7, 1.1, 1.6, 0.12, '#F9A8D4', 2],
    [3.1, 1.6, -2.8, 0.2, '#A5F3FC', 3],
  ];
  floatDefs.forEach(([x, y, z, r, color, kind], i) => {
    const mat = basic(color, 0.95);
    const geo = kind === 0 ? new THREE.OctahedronGeometry(r, 0) : kind === 1 ? new THREE.TetrahedronGeometry(r, 0) : new THREE.IcosahedronGeometry(r, 0);
    const gem = new THREE.Mesh(geo, mat);
    gem.position.set(x, y, z);
    gem.name = `floater${i}`;
    floaters.add(gem);
  });
  // Bintang kecil datar di langit.
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const sx = Math.cos(a * 1.7) * (4.2 + (i % 3) * 0.9);
    const sy = 3.2 + (i % 5) * 0.62;
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), basic('#FFFFFF', 0.85));
    star.position.set(sx, sy, -9.5 - (i % 3));
    floaters.add(star);
  }
  root.add(floaters);

  // Balok cahaya lembut dari matahari (plane tipis, tanpa blur).
  const rayMat = new THREE.MeshBasicMaterial({ color: '#FDE68A', transparent: true, opacity: 0.1, side: THREE.DoubleSide });
  for (let i = 0; i < 4; i++) {
    const ray = new THREE.Mesh(new THREE.PlaneGeometry(0.55 + i * 0.18, 10), rayMat);
    ray.position.set(-1.5 + i * 1.15, 3.4, -9.5);
    ray.rotation.z = -0.22 + i * 0.05;
    root.add(ray);
  }

  return { root, dispose: () => disposeGroup(root) };
}

/** Lorong horor terbengkalai: lantai kotak-kotak gelap, pintu tua, jendela pucat, bola lampu mati-hidup, sosok bayangan. */
export function createHorrorHallEnvironment(): ExtraEnvironment {
  const root = new THREE.Group();

  // Lantai kotak-kotak (top y = 0, z -8.9..3.1).
  const floorA = lambert('#141E1D');
  const floorB = lambert('#1D2A27');
  for (let r = 0; r < 12; r++) {
    for (let cidx = 0; cidx < 2; cidx++) {
      const tile = box(2.4, 0.04, 1.0, '#000000', cidx === 0 ? -1.2 : 1.2, -0.02, 3.0 - r * 1.0 - 0.5, (r + cidx) % 2 === 0 ? floorA : floorB);
      root.add(tile);
    }
  }
  // Dinding kiri/kanan/belakang + langit-langit.
  root.add(box(0.25, 4.2, 12.2, '#1C2928', -2.48, 2.1, -2.9));
  root.add(box(0.25, 4.2, 12.2, '#1C2928', 2.48, 2.1, -2.9));
  root.add(box(4.7, 4.2, 0.25, '#182422', 0, 2.1, -8.98));
  root.add(box(4.8, 0.18, 12.2, '#0B1211', 0, 4.15, -2.9));
  // Wainscot bawah + rel kayu.
  root.add(box(0.05, 1.0, 11.9, '#121C1A', -2.34, 0.5, -2.9));
  root.add(box(0.05, 1.0, 11.9, '#121C1A', 2.34, 0.5, -2.9));
  root.add(box(0.07, 0.09, 11.9, '#2A3A35', -2.33, 1.04, -2.9));
  root.add(box(0.07, 0.09, 11.9, '#2A3A35', 2.33, 1.04, -2.9));
  // Wallpaper garis vertikal.
  for (let i = 0; i < 16; i++) {
    const z = 2.6 - i * 0.74;
    root.add(box(0.03, 2.9, 0.07, '#243531', -2.345, 2.6, z));
    root.add(box(0.03, 2.9, 0.07, '#243531', 2.345, 2.6, z));
  }

  // Pintu-pintu tua di dinding samping.
  const addDoor = (side: -1 | 1, z: number) => {
    const xFrame = side * 2.32;
    const xPanel = side * 2.27;
    root.add(box(0.12, 2.35, 1.14, '#33251F', xFrame, 1.175, z));
    root.add(box(0.06, 2.14, 0.88, '#241915', xPanel, 1.07, z));
    root.add(box(0.035, 0.72, 0.58, '#1A1210', side * 2.235, 1.55, z));
    root.add(box(0.035, 0.62, 0.58, '#1A1210', side * 2.235, 0.58, z));
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), lambert('#B45309'));
    knob.position.set(side * 2.21, 1.05, z + 0.3);
    root.add(knob);
  };
  addDoor(-1, -1.4);
  addDoor(-1, -5.2);
  addDoor(1, -3.2);
  addDoor(1, -6.8);

  // Bingkai foto tua di dinding.
  const addFrame = (side: -1 | 1, z: number, y: number, w: number, h: number, color: string) => {
    root.add(box(0.04, h + 0.12, w + 0.12, '#3A2A22', side * 2.33, y, z));
    root.add(box(0.045, h, w, color, side * 2.315, y, z));
  };
  addFrame(-1, -3.3, 2.3, 0.85, 0.65, '#25302E');
  addFrame(-1, -3.9, 2.15, 0.5, 0.6, '#1E2726');
  addFrame(1, -1.2, 2.35, 1.0, 0.7, '#263230');
  addFrame(1, -5.1, 2.25, 0.6, 0.75, '#1D2725');
  addFrame(1, -5.8, 2.3, 0.5, 0.45, '#25302E');

  // Jendela besar di ujung lorong (sumber cahaya pucat).
  root.add(box(2.25, 2.9, 0.12, '#0D1615', 0, 2.35, -8.84));
  const glassMat = new THREE.MeshBasicMaterial({ color: '#7DD3FC', transparent: true, opacity: 0.28 });
  const glass = plane(1.85, 2.5, '#7DD3FC', 0, 2.35, -8.76, glassMat);
  root.add(glass);
  for (let i = -1; i <= 1; i++) {
    root.add(box(0.07, 2.52, 0.05, '#0D1615', i * 0.62, 2.35, -8.74));
  }
  for (let i = -1; i <= 1; i++) {
    root.add(box(1.87, 0.07, 0.05, '#0D1615', 0, 2.35 + i * 0.64, -8.74));
  }
  // Sill.
  root.add(box(2.4, 0.14, 0.35, '#2A3A35', 0, 0.96, -8.7));

  // Kursi kayu tua di kiri lorong.
  const chair = new THREE.Group();
  chair.add(box(0.52, 0.08, 0.52, '#3B2A22', 0, 0.48, 0));
  chair.add(box(0.52, 0.62, 0.08, '#3B2A22', 0, 0.82, -0.24));
  [[-0.21, -0.21], [0.21, -0.21], [-0.21, 0.21], [0.21, 0.21]].forEach(([x, z]) => {
    chair.add(box(0.07, 0.46, 0.07, '#2A1C17', x, 0.23, z));
  });
  chair.position.set(-1.72, 0, 1.0);
  chair.rotation.y = 0.65;
  root.add(chair);

  // Bola lampu gantung (dianimasikan lewat group 'bulbs').
  const bulbs = new THREE.Group();
  bulbs.name = 'bulbs';
  const bulbPos: Array<[number, number, number]> = [
    [0, 3.45, -1.4],
    [0, 3.55, -5.4],
  ];
  bulbPos.forEach(([x, y, z]) => {
    bulbs.add(box(0.03, 0.65, 0.03, '#0A0F0E', x, y + 0.45, z));
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.2, 10, 1, true), lambert('#26322F'));
    shade.position.set(x, y + 0.15, z);
    bulbs.add(shade);
    bulbs.add(lowSphere(0.075, '#FEF3C7', x, y - 0.02, z));
  });
  root.add(bulbs);

  // Sosok bayangan di ujung lorong (awal: tersembunyi; digerakkan scene lewat nama 'apparition').
  const apparition = new THREE.Group();
  apparition.name = 'apparition';
  const ghostMat = basic('#060B0B');
  const gBody = box(0.46, 0.96, 0.22, '#000000', 0, 1.22, 0, ghostMat);
  const gHead = box(0.34, 0.36, 0.3, '#000000', 0, 1.86, 0.02, ghostMat);
  const gLegL = box(0.14, 0.82, 0.16, '#000000', -0.12, 0.41, 0, ghostMat);
  const gLegR = box(0.14, 0.82, 0.16, '#000000', 0.12, 0.41, 0, ghostMat);
  const gArmL = box(0.09, 1.0, 0.12, '#000000', -0.31, 1.05, 0, ghostMat);
  const gArmR = box(0.09, 1.0, 0.12, '#000000', 0.31, 1.05, 0, ghostMat);
  const eyeMat = basic('#E0F2FE');
  const eyeL = plane(0.06, 0.035, '#E0F2FE', -0.075, 1.88, 0.18, eyeMat);
  const eyeR = plane(0.06, 0.035, '#E0F2FE', 0.075, 1.88, 0.18, eyeMat);
  apparition.add(gBody, gHead, gLegL, gLegR, gArmL, gArmR, eyeL, eyeR);
  apparition.position.set(0.35, 0, -6.2);
  apparition.visible = false;
  root.add(apparition);

  return { root, dispose: () => disposeGroup(root) };
}

export type MoodEnvironment = 'rooftopRain' | 'rooftopSunset' | 'nightStreet' | 'dream' | 'horrorHall';
