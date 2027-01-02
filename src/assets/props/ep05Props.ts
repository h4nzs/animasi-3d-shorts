import * as THREE from 'three';
import {createTextTexture, disposeEp02Group} from './ep02Props';

const lambert = (color: string, extra: Partial<THREE.MeshLambertMaterialParameters> = {}) =>
  new THREE.MeshLambertMaterial({color, ...extra});

// Canvas teks 512px lebarnya: kecilkan font agar teks panjang tidak terpotong.
const fitFontSize = (text: string, base: number, maxWidth = 452): number => {
  const ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) return base;
  ctx.font = `900 ${base}px system-ui, sans-serif`;
  const w = ctx.measureText(text).width;
  return w > maxWidth ? Math.floor((base * maxWidth) / w) : base;
};

/**
 * Bundel uang kertas generik (tanpa desain uang asli). Origin di alas (y = 0).
 * `currency` memilih warna & label: 'usd' hijau, 'idr' merah.
 */
export function createCashBundle(currency: 'usd' | 'idr' = 'usd'): THREE.Group {
  const g = new THREE.Group();
  g.name = `cashBundle-${currency}`;
  const usd = currency === 'usd';
  const paper = lambert(usd ? '#4F8F6B' : '#B4534B');
  const paperDark = lambert(usd ? '#3B7154' : '#8F3F3A');
  const band = lambert(usd ? '#F1F5F9' : '#FDE68A');
  const labelTex = createTextTexture({
    width: 1.0,
    height: 0.42,
    background: usd ? '#2F6B4A' : '#8E3630',
    lines: [{text: usd ? 'USD' : 'IDR', size: 104, color: usd ? '#DCFCE7' : '#FFE4E6', weight: 900, y: 0.52}],
  });
  const labelMat = new THREE.MeshBasicMaterial({map: labelTex});

  for (let i = 0; i < 4; i++) {
    const bill = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.024, 0.24), i % 2 ? paperDark : paper);
    bill.position.y = 0.022 + i * 0.026;
    bill.rotation.y = i === 2 ? 0.035 : i === 3 ? -0.025 : 0;
    g.add(bill);
  }
  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.115, 0.252), band);
  strap.position.y = 0.058;
  g.add(strap);
  const label = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.084), labelMat);
  label.position.set(0, 0.058, 0.127);
  g.add(label);
  return g;
}

/** Karung kopi goni berdiri. Origin di alas (y = 0), tinggi ±0.72. */
export function createCoffeeSack(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'coffeeSack';
  const burlap = lambert('#B08962');
  const burlapDark = lambert('#8F6A49');
  const tie = lambert('#5B3A24');
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.54, 0.44), burlap);
  body.position.y = 0.27;
  g.add(body);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.06, 0.48), burlapDark);
  base.position.y = 0.03;
  g.add(base);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.16, 8), burlap);
  neck.position.y = 0.61;
  g.add(neck);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.215, 0.045, 8), tie);
  rope.position.y = 0.58;
  g.add(rope);
  const tagTex = createTextTexture({
    width: 1.0,
    height: 0.6,
    background: '#F5E6C8',
    border: '#5B3A24',
    lines: [
      {text: 'KOPI', size: 118, color: '#5B3A24', weight: 900, y: 0.42},
      {text: 'EXPORT', size: 50, color: '#8F6A49', weight: 800, y: 0.8},
    ],
  });
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.2), new THREE.MeshBasicMaterial({map: tagTex}));
  tag.position.set(0, 0.33, 0.222);
  g.add(tag);
  return g;
}

/** Papan harga berdiri dengan teks canvas. Origin di alas (y = 0). */
export function createPriceStand(text: string, accent = '#FDE68A'): THREE.Group {
  const g = new THREE.Group();
  g.name = 'priceStand';
  const wood = lambert('#4B2E1B');
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.56, 0.055), wood);
  post.position.y = 0.28;
  g.add(post);
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.055, 0.24), wood);
  foot.position.y = 0.028;
  g.add(foot);
  const tex = createTextTexture({
    width: 1.5,
    height: 0.72,
    background: '#16181D',
    border: accent,
    lines: [{text, size: fitFontSize(text, 84), color: '#FFFFFF', weight: 900, y: 0.53}],
  });
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(0.66, 0.32, 0.035),
    [wood, wood, wood, wood, new THREE.MeshBasicMaterial({map: tex}), wood],
  );
  board.position.y = 0.7;
  g.add(board);
  return g;
}

/** Label harga kecil menghadap kamera (untuk ditempel di box/karung). Origin tengah. */
export function createPriceLabel(text: string, accent = '#FDE68A'): THREE.Group {
  const g = new THREE.Group();
  const tex = createTextTexture({
    width: 1.5,
    height: 0.55,
    background: '#16181D',
    border: accent,
    lines: [{text, size: fitFontSize(text, 92), color: '#FFFFFF', weight: 900, y: 0.53}],
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.176), new THREE.MeshBasicMaterial({map: tex}));
  g.add(mesh);
  return g;
}

export {disposeEp02Group};
