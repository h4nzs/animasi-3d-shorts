import * as THREE from 'three';

const lambert = (color: string) => new THREE.MeshLambertMaterial({ color });
const basic = (color: string) => new THREE.MeshBasicMaterial({ color });

/** Dispose geometri, material, dan semua texture map (CanvasTexture tidak dibuang oleh material.dispose). */
export function disposeEp02Group(root: THREE.Object3D) {
  const mats = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      const list = Array.isArray(obj.material) ? obj.material : [obj.material];
      list.forEach((m) => {
        mats.add(m);
        Object.values(m).forEach((v) => {
          if (v instanceof THREE.Texture) textures.add(v);
        });
      });
    }
  });
  mats.forEach((m) => m.dispose());
  textures.forEach((t) => t.dispose());
}

type TextSheetOptions = {
  width: number;
  height: number;
  background: string;
  lines: { text: string; size: number; color: string; weight?: number; y: number; font?: string }[];
  border?: string;
};

export function createTextTexture(opts: TextSheetOptions): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = Math.round((512 * opts.height) / opts.width);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const { width: w, height: h } = canvas;
    ctx.fillStyle = opts.background;
    ctx.fillRect(0, 0, w, h);
    if (opts.border) {
      ctx.strokeStyle = opts.border;
      ctx.lineWidth = 18;
      ctx.strokeRect(12, 12, w - 24, h - 24);
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    opts.lines.forEach((line) => {
      ctx.fillStyle = line.color;
      ctx.font = `${line.weight ?? 800} ${line.size}px ${line.font ?? 'system-ui, sans-serif'}`;
      ctx.fillText(line.text, w / 2, line.y * h);
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 1;
  return tex;
}

function textSheet(opts: TextSheetOptions): THREE.Group {
  const g = new THREE.Group();
  const tex = createTextTexture(opts);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(opts.width, opts.height),
    new THREE.MeshBasicMaterial({ map: tex }),
  );
  mesh.rotation.x = -Math.PI / 2;
  g.add(mesh);
  return g;
}

/** Lembar nilai A+ di atas meja (origin di permukaan meja, menghadap ke atas). */
export function createGradePaper(): THREE.Group {
  return textSheet({
    width: 0.36,
    height: 0.46,
    background: '#FFFDF7',
    border: '#D1D5DB',
    lines: [
      { text: 'A+', size: 150, color: '#DC2626', weight: 900, y: 0.42 },
      { text: '99 / 100', size: 46, color: '#374151', weight: 700, y: 0.74 },
      { text: 'EXCELLENT', size: 30, color: '#6B7280', weight: 700, y: 0.89 },
    ],
  });
}

/** Slip mahasiswa pindahan di meja kelas. */
export function createTransferSlip(): THREE.Group {
  return textSheet({
    width: 0.42,
    height: 0.29,
    background: '#FEF9E7',
    border: '#F59E0B',
    lines: [
      { text: 'TRANSFER STUDENT', size: 30, color: '#B45309', weight: 800, y: 0.2 },
      { text: 'KASYA', size: 80, color: '#1F2937', weight: 900, y: 0.53 },
      { text: 'WELCOME TO CAMPUS', size: 25, color: '#6B7280', weight: 700, y: 0.83 },
    ],
  });
}

/** Botol obat resep kecil (origin alas y = 0, tinggi 0.17). */
export function createPillBottle(accent = '#F97316'): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.125, 10), lambert(accent));
  body.position.y = 0.0625;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.042, 10), lambert('#F8FAFC'));
  cap.position.y = 0.146;
  const labelTex = createTextTexture({
    width: 0.3,
    height: 0.2,
    background: '#FEFCE8',
    lines: [
      {text: 'Rx', size: 112, color: '#B45309', weight: 900, y: 0.34},
      {text: 'DAILY', size: 58, color: '#475569', weight: 800, y: 0.76},
    ],
  });
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(0.115, 0.08),
    new THREE.MeshBasicMaterial({map: labelTex}),
  );
  label.position.set(0, 0.062, 0.063);
  g.add(body, cap, label);
  return g;
}

/** Kaleng minuman di bangku (alas y = 0, tinggi 0.24). */
export function createDrinkCan(color = '#F97316'): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.072, 0.2, 12), lambert(color));
  body.position.y = 0.1;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.077, 0.077, 0.06, 12), basic('#FEF3C7'));
  band.position.y = 0.11;
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.022, 12), lambert('#CBD5E1'));
  lid.position.y = 0.211;
  const tab = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.012, 0.028), basic('#94A3B8'));
  tab.position.set(0.012, 0.228, 0);
  g.add(body, band, lid, tab);
  return g;
}

/** Papan marquee bioskop/teater menghadap +Z; origin di tengah papan. */
export function createMarqueeSign(text = 'THEATER'): THREE.Group {
  const g = new THREE.Group();
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.86, 0.14), lambert('#7F1D1D'));
  g.add(board);
  const tex = createTextTexture({
    width: 2.3,
    height: 0.66,
    background: '#FEF3C7',
    border: '#B45309',
    lines: [
      { text, size: 150, color: '#991B1B', weight: 900, y: 0.36 },
      { text: 'NOW SHOWING', size: 44, color: '#78350F', weight: 800, y: 0.77 },
    ],
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.26, 0.64), new THREE.MeshBasicMaterial({ map: tex }));
  face.position.z = 0.075;
  g.add(face);
  for (let i = 0; i < 13; i++) {
    const x = -1.14 + i * 0.19;
    [0.46, -0.46].forEach((y) => {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 5), basic('#FDE047'));
      bulb.position.set(x, y, 0.085);
      g.add(bulb);
    });
  }
  for (let i = 0; i < 4; i++) {
    [-1.27, 1.27].forEach((x) => {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 5), basic('#FDE047'));
      bulb.position.set(x, 0.34 - i * 0.23, 0.085);
      g.add(bulb);
    });
  }
  return g;
}

/** Bangku taman kayu menghadap +Z (permukaan dudukan y = 0.40, lebar 1.5). */
export function createParkBench(): THREE.Group {
  const g = new THREE.Group();
  const wood = lambert('#B0713A');
  const woodDark = lambert('#8C5628');
  const metal = lambert('#334155');
  [0, 1, 2].forEach((i) => {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 0.14), wood);
    slat.position.set(0, 0.37, -0.16 + i * 0.17);
    g.add(slat);
  });
  [0, 1, 2].forEach((i) => {
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 0.055), woodDark);
    back.position.set(0, 0.61 + i * 0.17, -0.27 - i * 0.012);
    g.add(back);
  });
  [-0.64, 0.64].forEach((x) => {
    const legFront = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.37, 0.07), metal);
    legFront.position.set(x, 0.185, 0.18);
    const legBack = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.92, 0.07), metal);
    legBack.position.set(x, 0.46, -0.26);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.5), metal);
    arm.position.set(x, 0.56, -0.04);
    const armPost = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.06), metal);
    armPost.position.set(x, 0.46, 0.2);
    g.add(legFront, legBack, arm, armPost);
  });
  return g;
}

/** Batu nisan dengan nama terukir; origin alas y = 0, menghadap +Z. */
export function createGravestone(name: string, accent = '#FDE68A'): THREE.Group {
  const g = new THREE.Group();
  const stone = lambert('#9CA3AF');
  const stoneDark = lambert('#6B7280');
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.18, 0.42), stoneDark);
  base.position.set(0, 0.09, 0);
  g.add(base);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.24), stone);
  plinth.position.set(0, 0.24, 0);
  g.add(plinth);
  const slab = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.02, 0.15), stone);
  slab.position.set(0, 0.81, 0);
  g.add(slab);
  // Lengkungan setengah lingkaran di puncak slab (bidang XY, tebal 0.15 di Z).
  const archShape = new THREE.Shape();
  archShape.absarc(0, 0, 0.39, 0, Math.PI, false);
  archShape.lineTo(-0.39, 0);
  archShape.lineTo(0.39, 0);
  const archGeo = new THREE.ExtrudeGeometry(archShape, {depth: 0.15, bevelEnabled: false, curveSegments: 20});
  archGeo.translate(0, 0, -0.075);
  const arch = new THREE.Mesh(archGeo, stone);
  arch.position.set(0, 1.32, 0);
  g.add(arch);

  const tex = createTextTexture({
    width: 0.68,
    height: 0.94,
    background: '#A8AFB7',
    border: '#7B838D',
    lines: [
      { text: name, size: 92, color: '#F8FAFC', weight: 900, y: 0.3, font: 'Georgia, serif' },
      { text: 'BELOVED FRIEND', size: 28, color: '#E5E7EB', weight: 700, y: 0.56 },
      { text: '2004 — 2026', size: 30, color: '#E5E7EB', weight: 600, y: 0.73, font: 'Georgia, serif' },
      { text: 'ALWAYS IN OUR HEARTS', size: 21, color: '#D1D5DB', weight: 600, y: 0.87 },
    ],
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.92), new THREE.MeshBasicMaterial({ map: tex }));
  face.position.set(0, 0.9, 0.077);
  g.add(face);

  // Karangan bunga kecil di kaki nisan.
  const stemMat = lambert('#3F6212');
  const petalColors = [accent, '#F9A8D4', '#FDE68A', '#FCA5A5'];
  for (let i = 0; i < 5; i++) {
    const x = -0.26 + i * 0.13;
    const stem = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.2 + (i % 2) * 0.06, 0.025), stemMat);
    stem.position.set(x, 0.1 + (i % 2) * 0.03, 0.3 + (i % 2) * 0.04);
    stem.rotation.z = (i - 2) * 0.08;
    const bloom = new THREE.Mesh(new THREE.IcosahedronGeometry(0.055, 0), basic(petalColors[i % petalColors.length]));
    bloom.position.set(x - (i - 2) * 0.012, 0.23 + (i % 2) * 0.07, 0.3 + (i % 2) * 0.04);
    g.add(stem, bloom);
  }
  return g;
}
