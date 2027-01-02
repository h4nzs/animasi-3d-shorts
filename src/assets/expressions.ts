import * as THREE from 'three';

const PX = 1 / 16;

// Layering Z pas di antara headBase (4.0 * PX) dan headHat (4.45 * PX)
const Z_WHITE = 4.03 * PX;
const Z_IRIS = 4.046 * PX;
const Z_SHINE = 4.062 * PX;
const Z_LID = 4.075 * PX;
const Z_LASH = 4.48 * PX;
const Z_BROW = 4.10 * PX;
const Z_MOUTH = 4.05 * PX;
const Z_MOUTH_CAVITY = 4.066 * PX;
const Z_MOUTH_TONGUE = 4.076 * PX;
const Z_MOUTH_TEETH = 4.082 * PX;
// Efek komedi di depan headHat agar tidak tertutup poni
const Z_FX = 4.50 * PX;

export type FacePreset =
  | 'neutral'
  | 'happy'
  | 'talk'
  | 'shock'
  | 'angry'
  | 'sad'
  | 'smug'
  | 'blush';

export type MouthVariant = 'flat' | 'soft' | 'smile' | 'frown' | 'stern' | 'smirk' | 'shy';

export type FaceConfig = {
  /** Warna pupil/iris karakter (default cokelat gelap). */
  pupilColor?: string;
  /** Warna iris jika ingin berbeda dari pupilColor. */
  irisColor?: string;
  /** Warna kulit wajah untuk kelopak mata kedip (samakan dengan skin). */
  skinColor?: string;
  /** Warna alis. */
  browColor?: string;
  /** Warna garis bulu mata atas (default mengikuti browColor). */
  lashColor?: string;
  /** Warna putih mata. */
  eyeWhiteColor?: string;
  /** Warna mulut (juga dipakai bibir bila lipColor tidak diisi). */
  mouthColor?: string;
  /** Warna bibir; default mengikuti mouthColor. */
  lipColor?: string;
  /** Warna pipi memerah (blush). */
  blushColor?: string;

  // --- Pengaturan Posisi & Ukuran (dalam piksel wajah 8x8) ---
  /** Tinggi tengah mata dari dagu (0 = dagu, 8 = puncak kepala). Default 3.65 */
  eyeY?: number;
  /** Jarak horizontal pusat mata dari garis tengah wajah. Default 1.85 */
  eyeSpacing?: number;
  /** Lebar satu mata dalam px. Default 1.9; standar skin 64x64 = 2x2 (mata besar dibuat lewat preset shock). */
  eyeWidth?: number;
  /** Tinggi satu mata dalam px. Default 1.85; standar skin 64x64 = 2x2. */
  eyeHeight?: number;
  /** Lebar pupil dalam px (kosongkan untuk otomatis ~55% eyeWidth). */
  pupilWidth?: number;
  /** Tinggi pupil dalam px (kosongkan untuk otomatis ~68% eyeHeight). */
  pupilHeight?: number;
  /** Tampilkan titik kilau putih (shine) di pupil. Default true. */
  showShine?: boolean;
  /** Tinggi alis dari dagu (kosongkan untuk otomatis tepat di atas mata). */
  browY?: number;
  /** Tinggi mulut dari dagu. Default 1.55 */
  mouthY?: number;
  /** Lebar default mulut dalam px. Default 2.0 */
  mouthWidth?: number;
  /** Tampilkan alis. Default true. */
  showBrows?: boolean;

  // --- Detail gaya blocky (opsional) ---
  /** Bulu mata lentik bertangga di sudut luar (untuk karakter perempuan). */
  lashes?: boolean;
  /** Panjang bulu mata relatif (default 1). */
  lashLength?: number;
  /** Kelopak atas menutup sebagian mata (0..0.45); 0.24 = tatapan cool half-lidded. */
  baseLidCover?: number;
  /** Tebal alis dalam px (default 0.34). */
  browThickness?: number;
  /** Lengkung alis (0 datar .. 1 melengkung; default 0.35). */
  browArch?: number;
  /** Lengkung senyum mulut tertutup (0 datar .. 1 manis; default 0.25). */
  mouthCurve?: number;
  /** Warna highlight mata (default putih). */
  eyeHighlightColor?: string;
};

export type FaceOverrides = {
  /** Arah lirik horizontal (-1 kiri .. 1 kanan). */
  lookX?: number;
  /** Arah lirik vertikal (-1 bawah .. 1 atas). */
  lookY?: number;
  /** Skala mata putih (contoh: 1.35 saat kaget, 0.7 saat menyipit). */
  eyeScaleX?: number;
  eyeScaleY?: number;
  /** Skala pupil (contoh: 0.45 saat syok ekstrem, 1.3 saat terpesona). */
  pupilScale?: number;
  /** Bukaan kelopak mata (0 = terbuka penuh, 1 = tertutup/kedip). */
  blink?: number;
  /** Kemiringan alis dalam radian. */
  browTilt?: number;
  /** Geser tinggi alis dalam satuan piksel skin. */
  browY?: number;
  /** Skala lebar mulut (default 1). */
  mouthScaleX?: number;
  /** Skala tinggi mulut (default 1). */
  mouthScaleY?: number;
  /** Opacity pipi memerah (0..1). */
  blush?: number;
  /** Tampilkan tetes keringat dingin. */
  sweat?: boolean;
  /** Tampilkan air mata menetes di pipi (untuk ekspresi datar sedih). */
  tears?: boolean;
  /** Gerakkan mulut bicara di atas preset ekspresi apa pun. */
  talk?: boolean;
  /** Aktifkan kedip otomatis berbasis frame. */
  autoBlink?: boolean;
  /** Offset detik agar tiap karakter berkedip di waktu berbeda. */
  blinkOffset?: number;
};

export type FaceRig = {
  root: THREE.Group;
  leftEye: THREE.Group;
  rightEye: THREE.Group;
  leftPupil: THREE.Group;
  rightPupil: THREE.Group;
  leftLid: THREE.Mesh;
  rightLid: THREE.Mesh;
  leftLash: THREE.Mesh;
  rightLash: THREE.Mesh;
  leftBrow: THREE.Mesh;
  rightBrow: THREE.Mesh;
  mouth: THREE.Group;
  leftBlush: THREE.Mesh;
  rightBlush: THREE.Mesh;
  sweat: THREE.Mesh;
  /** Empat tetes air mata (dua per pipi) yang jatuh berulang. */
  tears: THREE.Group;
  /** Metadata internal agar pupil & alis presisi mengikuti ukuran mata. */
  meta: {
    baseBrowY: number;
    maxLookX: number;
    maxLookY: number;
    tearStart: number;
    tearSpan: number;
    baseLidCover: number;
    lidTopY: number;
    lidHeight: number;
    lashHeight: number;
    mouthCurve: number;
  };
  dispose: () => void;
};

type Rect = { x: number; y: number; w: number; h: number };

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function shade(hex: string, amount: number): string {
  const m = /^#?([0-9a-fA-F]{6})$/.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const ch = (c: number) =>
    Math.round(amount >= 0 ? c + (255 - c) * amount : c * (1 + amount));
  const to = (c: number) => clamp(ch(c), 0, 255).toString(16).padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`;
}

/** Gabungkan banyak quad persegi (koordinat px wajah) menjadi satu BufferGeometry blocky. */
function makeBlockGeometry(rects: Rect[], zPx: number, pivotY = 0): THREE.BufferGeometry {
  const pos = new Float32Array(rects.length * 4 * 3);
  const normals = new Float32Array(rects.length * 4 * 3);
  const indices: number[] = [];
  const z = zPx;
  rects.forEach((r, i) => {
    const x0 = (r.x - r.w / 2) * PX;
    const x1 = (r.x + r.w / 2) * PX;
    const y0 = (r.y - r.h / 2 - pivotY) * PX;
    const y1 = (r.y + r.h / 2 - pivotY) * PX;
    const o = i * 12;
    pos.set([x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z], o);
    normals.set([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], o);
    const b = i * 4;
    indices.push(b, b + 1, b + 2, b, b + 2, b + 3);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setIndex(indices);
  return geo;
}

function blockMesh(rects: Rect[], mat: THREE.Material, zPx: number): THREE.Mesh {
  return new THREE.Mesh(makeBlockGeometry(rects, zPx), mat);
}

/** Blocky teardrop (dipakai untuk keringat & air mata), sekitar ±0.2 x ±0.38 px. */
function dropRects(scale = 1): Rect[] {
  const s = scale;
  return [
    { x: 0, y: 0.30 * s, w: 0.13 * s, h: 0.18 * s },
    { x: 0, y: 0.18 * s, w: 0.23 * s, h: 0.16 * s },
    { x: 0, y: 0.03 * s, w: 0.35 * s, h: 0.24 * s },
    { x: 0, y: -0.14 * s, w: 0.41 * s, h: 0.24 * s },
    { x: 0, y: -0.30 * s, w: 0.27 * s, h: 0.16 * s },
  ];
}

function closedMouthRects(variant: MouthVariant, W: number): Rect[] {
  const h = 0.2;
  switch (variant) {
    case 'flat':
      return [
        { x: 0, y: 0.01, w: W * 0.7, h },
        { x: -W * 0.39, y: 0.0, w: W * 0.12, h: h * 0.8 },
        { x: W * 0.39, y: 0.0, w: W * 0.12, h: h * 0.8 },
      ];
    case 'smile':
      return [
        { x: 0, y: -0.1, w: W * 0.32, h: h * 1.05 },
        { x: -W * 0.2, y: -0.05, w: W * 0.2, h },
        { x: W * 0.2, y: -0.05, w: W * 0.2, h },
        { x: -W * 0.36, y: 0.03, w: W * 0.14, h: h * 0.92 },
        { x: W * 0.36, y: 0.03, w: W * 0.14, h: h * 0.92 },
        { x: -W * 0.455, y: 0.12, w: W * 0.09, h: h * 0.8 },
        { x: W * 0.455, y: 0.12, w: W * 0.09, h: h * 0.8 },
      ];
    case 'frown':
      return [
        { x: 0, y: 0.08, w: W * 0.34, h },
        { x: -W * 0.25, y: 0.025, w: W * 0.2, h: h * 0.95 },
        { x: W * 0.25, y: 0.025, w: W * 0.2, h: h * 0.95 },
        { x: -W * 0.41, y: -0.07, w: W * 0.13, h: h * 0.85 },
        { x: W * 0.41, y: -0.07, w: W * 0.13, h: h * 0.85 },
      ];
    case 'stern':
      return [
        { x: 0, y: 0, w: W * 0.56, h: h * 1.12 },
        { x: -W * 0.36, y: -0.025, w: W * 0.16, h: h * 0.82 },
        { x: W * 0.36, y: -0.025, w: W * 0.16, h: h * 0.82 },
      ];
    case 'smirk':
      return [
        { x: 0, y: -0.04, w: W * 0.34, h },
        { x: -W * 0.26, y: -0.055, w: W * 0.18, h: h * 0.9 },
        { x: W * 0.26, y: 0.0, w: W * 0.18, h },
        { x: -W * 0.42, y: -0.08, w: W * 0.12, h: h * 0.82 },
        { x: W * 0.42, y: 0.08, w: W * 0.14, h: h * 0.96 },
        { x: W * 0.485, y: 0.16, w: W * 0.065, h: h * 0.78 },
      ];
    case 'shy':
      return [
        { x: 0, y: -0.04, w: W * 0.3, h },
        { x: -W * 0.18, y: -0.005, w: W * 0.17, h: h * 0.94 },
        { x: W * 0.18, y: -0.005, w: W * 0.17, h: h * 0.94 },
        { x: -W * 0.32, y: 0.06, w: W * 0.1, h: h * 0.82 },
        { x: W * 0.32, y: 0.06, w: W * 0.1, h: h * 0.82 },
      ];
    case 'soft':
    default:
      return [
        { x: 0, y: -0.045, w: W * 0.38, h },
        { x: -W * 0.21, y: -0.01, w: W * 0.2, h: h * 0.94 },
        { x: W * 0.21, y: -0.01, w: W * 0.2, h: h * 0.94 },
        { x: -W * 0.37, y: 0.05, w: W * 0.12, h: h * 0.84 },
        { x: W * 0.37, y: 0.05, w: W * 0.12, h: h * 0.84 },
      ];
  }
}

function buildBrowGeometry(
  sideSign: number,
  browW: number,
  thickness: number,
  arch: number,
): THREE.BufferGeometry {
  const rects: Rect[] = [];
  const unit = browW / 5;
  for (let i = 0; i < 5; i++) {
    const t = (i + 0.5) / 5;
    const outerT = sideSign > 0 ? i / 4 : 1 - i / 4;
    const x = -browW / 2 + (i + 0.5) * unit;
    const y = Math.sin(Math.PI * t) * 0.3 * arch;
    const h = thickness * (1 - 0.38 * outerT);
    rects.push({ x, y, w: unit + 0.035, h });
  }
  return makeBlockGeometry(rects, Z_BROW);
}

function createEye(
  sideSign: number,
  cfg: {
    eyeSpacing: number;
    eyeY: number;
    eyeW: number;
    eyeH: number;
    pupilW: number;
    pupilH: number;
    showShine: boolean;
    lashes: boolean;
    lashLength: number;
    irisColor: string;
    lashColor: string;
    eyeWhiteColor: string;
    highlightColor: string;
    skinColor: string;
    lidCover: number;
  },
) {
  const {
    eyeSpacing,
    eyeY,
    eyeW,
    eyeH,
    pupilW,
    pupilH,
    showShine,
    lashes,
    lashLength,
    irisColor,
    lashColor,
    eyeWhiteColor,
    highlightColor,
    skinColor,
  } = cfg;

  const eye = new THREE.Group();
  eye.position.set(sideSign * eyeSpacing * PX, eyeY * PX, 0);

  const whiteMat = new THREE.MeshBasicMaterial({ color: eyeWhiteColor });
  const sclera = blockMesh([{ x: 0, y: 0, w: eyeW, h: eyeH }], whiteMat, Z_WHITE);
  eye.add(sclera);

  const pupil = new THREE.Group();
  pupil.position.z = Z_IRIS;
  eye.add(pupil);

  const rimMat = new THREE.MeshBasicMaterial({ color: shade(irisColor, -0.45) });
  const irisMat = new THREE.MeshBasicMaterial({ color: shade(irisColor, 0.06) });
  const irisTopMat = new THREE.MeshBasicMaterial({ color: shade(irisColor, 0.26) });
  const irisBottomMat = new THREE.MeshBasicMaterial({ color: shade(irisColor, -0.24) });
  const coreMat = new THREE.MeshBasicMaterial({ color: shade(irisColor, -0.58) });

  pupil.add(blockMesh([{ x: 0, y: 0, w: pupilW, h: pupilH }], rimMat, 0));
  const innerW = pupilW * 0.82;
  const innerH = pupilH * 0.86;
  pupil.add(blockMesh([{ x: 0, y: 0, w: innerW, h: innerH }], irisMat, 0.004 * PX));
  pupil.add(
    blockMesh(
      [{ x: 0, y: innerH * 0.3, w: innerW, h: innerH * 0.26 }],
      irisTopMat,
      0.008 * PX,
    ),
  );
  pupil.add(
    blockMesh(
      [{ x: 0, y: -innerH * 0.34, w: innerW, h: innerH * 0.18 }],
      irisBottomMat,
      0.008 * PX,
    ),
  );
  pupil.add(
    blockMesh(
      [{ x: 0, y: 0, w: pupilW * 0.4, h: pupilH * 0.4 }],
      coreMat,
      0.012 * PX,
    ),
  );
  if (showShine) {
    const shineMat = new THREE.MeshBasicMaterial({ color: highlightColor });
    const big = Math.max(0.14, Math.min(pupilW * 0.34, pupilH * 0.3));
    pupil.add(
      blockMesh(
        [{ x: -pupilW * 0.19, y: pupilH * 0.2, w: big, h: big }],
        shineMat,
        Z_SHINE - Z_IRIS,
      ),
    );
    const small = big * 0.46;
    pupil.add(
      blockMesh(
        [{ x: pupilW * 0.2, y: -pupilH * 0.1, w: small, h: small }],
        shineMat,
        Z_SHINE - Z_IRIS + 0.002 * PX,
      ),
    );
  }

  // Kelopak atas (shutter kulit, pivot di atas mata).
  const lidH = eyeH + 0.14;
  const lidTopY = eyeH / 2 + 0.07;
  const lidMat = new THREE.MeshBasicMaterial({ color: skinColor });
  const lid = blockMesh([{ x: 0, y: -lidH / 2, w: eyeW + 0.18, h: lidH }], lidMat, Z_LID);
  lid.position.y = lidTopY * PX;
  eye.add(lid);

  // Garis bulu mata atas + bulu lentik bertangga di sudut luar.
  const lashH = clamp(eyeH * 0.095, 0.12, 0.22);
  const lashRects: Rect[] = [{ x: 0, y: 0, w: eyeW + 0.24, h: lashH }];
  if (lashes) {
    const L = lashLength;
    const outerX = eyeW / 2;
    // Wing bertangga keluar-atas dari ujung lash line + 1 tick bulu mata bawah di sudut luar.
    lashRects.push(
      { x: sideSign * (outerX + 0.07 * L), y: 0.015 * L, w: 0.3 * L, h: 0.16 * L },
      { x: sideSign * (outerX + 0.22 * L), y: 0.1 * L, w: 0.2 * L, h: 0.13 * L },
      { x: sideSign * (outerX + 0.34 * L), y: 0.19 * L, w: 0.14 * L, h: 0.11 * L },
      { x: sideSign * (outerX + 0.03 * L), y: -eyeH + 0.03, w: 0.14 * L, h: 0.1 * L },
    );
  }
  const lashMat = new THREE.MeshBasicMaterial({ color: lashColor });
  const lash = blockMesh(lashRects, lashMat, Z_LASH);
  eye.add(lash);

  return { eye, pupil, lid, lash, lidTopY, lidH, lashH };
}

/**
 * Membangun rig ekspresi wajah blocky yang detail (sclera + iris berlapis +
 * highlight, kelopak & bulu mata lentik, alis melengkung, mulut ekspresif).
 */
export function createFaceRig(config: FaceConfig = {}): FaceRig {
  const eyeY = config.eyeY ?? 3.65;
  const eyeSpacing = config.eyeSpacing ?? 1.85;
  const eyeWidth = config.eyeWidth ?? 1.9;
  const eyeHeight = config.eyeHeight ?? 1.85;
  const pupilWidth = config.pupilWidth ?? eyeWidth * 0.55;
  const pupilHeight = config.pupilHeight ?? eyeHeight * 0.68;
  const showShine = config.showShine ?? true;
  const showBrows = config.showBrows ?? true;
  const baseBrowY = config.browY ?? Math.min(7.35, eyeY + eyeHeight / 2 + 0.55);
  const mouthY = config.mouthY ?? 1.55;
  const mouthWidth = config.mouthWidth ?? 2.0;

  const skinColor = config.skinColor ?? '#F2C9A0';
  const browColor = config.browColor ?? '#1E1A18';
  const lashColor = config.lashColor ?? shade(browColor, -0.3);
  const eyeWhiteColor = config.eyeWhiteColor ?? '#FFFFFF';
  const mouthColor = config.mouthColor ?? '#3A1F24';
  const lipColor = config.lipColor ?? mouthColor;
  const blushColor = config.blushColor ?? '#FF6B9E';
  const irisColor = config.irisColor ?? config.pupilColor ?? '#2B1D14';
  const highlightColor = config.eyeHighlightColor ?? '#FFFFFF';
  const lashes = config.lashes ?? false;
  const lashLength = config.lashLength ?? 1;
  const baseLidCover = clamp(config.baseLidCover ?? 0, 0, 0.45);
  const browThickness = config.browThickness ?? 0.34;
  const browArch = config.browArch ?? 0.35;
  const mouthCurve = clamp(config.mouthCurve ?? 0.25, 0, 1);

  const root = new THREE.Group();
  root.name = 'faceRigBlocky';

  const maxLookX = Math.max(0.04, eyeWidth / 2 - pupilWidth / 2 - 0.06);
  const maxLookY = Math.max(0.04, eyeHeight / 2 - pupilHeight / 2 - 0.06);

  const eyeCfg = {
    eyeSpacing,
    eyeY,
    eyeW: eyeWidth,
    eyeH: eyeHeight,
    pupilW: pupilWidth,
    pupilH: pupilHeight,
    showShine,
    lashes,
    lashLength,
    irisColor,
    lashColor,
    eyeWhiteColor,
    highlightColor,
    skinColor,
    lidCover: baseLidCover,
  };
  const right = createEye(-1, eyeCfg);
  const left = createEye(1, eyeCfg);
  root.add(right.eye, left.eye);

  // Alis blocky melengkung (5 segmen bertangga).
  const browW = Math.max(1.35, Math.min(eyeWidth + 0.15, 3.0));
  const browMat = new THREE.MeshBasicMaterial({ color: browColor });
  const rightBrow = new THREE.Mesh(
    buildBrowGeometry(-1, browW, browThickness, browArch),
    browMat,
  );
  const leftBrow = new THREE.Mesh(
    buildBrowGeometry(1, browW, browThickness, browArch),
    browMat,
  );
  rightBrow.position.set(-eyeSpacing * PX, baseBrowY * PX, 0);
  leftBrow.position.set(eyeSpacing * PX, baseBrowY * PX, 0);
  rightBrow.visible = showBrows;
  leftBrow.visible = showBrows;
  root.add(rightBrow, leftBrow);

  // Mulut: group di mouthY, berisi varian mulut tertutup + mulut terbuka.
  const mouth = new THREE.Group();
  mouth.position.set(0, mouthY * PX, 0);
  root.add(mouth);

  const lipMat = new THREE.MeshBasicMaterial({ color: lipColor });
  const variants: MouthVariant[] = ['flat', 'soft', 'smile', 'frown', 'stern', 'smirk', 'shy'];
  const closedMouth: Record<MouthVariant, THREE.Mesh> = {} as Record<MouthVariant, THREE.Mesh>;
  variants.forEach((variant) => {
    const m = blockMesh(closedMouthRects(variant, mouthWidth), lipMat, Z_MOUTH);
    m.visible = false;
    mouth.add(m);
    closedMouth[variant] = m;
  });

  const W = mouthWidth;
  const H = W * 0.54;
  const openMouth = new THREE.Group();
  mouth.add(openMouth);

  const outerLipMat = new THREE.MeshBasicMaterial({ color: lipColor });
  const outerRects: Rect[] = [
    { x: 0, y: -0.4 * H, w: 0.46 * W, h: 0.16 * H },
    { x: 0, y: -0.26 * H, w: 0.78 * W, h: 0.16 * H },
    { x: 0, y: -0.08 * H, w: 0.94 * W, h: 0.2 * H },
    { x: 0, y: 0.14 * H, w: 0.86 * W, h: 0.2 * H },
    { x: 0, y: 0.35 * H, w: 0.58 * W, h: 0.16 * H },
  ];
  openMouth.add(blockMesh(outerRects, outerLipMat, Z_MOUTH));

  const cavityMat = new THREE.MeshBasicMaterial({ color: shade(lipColor, -0.58) });
  const cavityRects: Rect[] = [
    { x: 0, y: -0.36 * H, w: 0.34 * W, h: 0.14 * H },
    { x: 0, y: -0.24 * H, w: 0.62 * W, h: 0.16 * H },
    { x: 0, y: -0.07 * H, w: 0.8 * W, h: 0.22 * H },
    { x: 0, y: 0.13 * H, w: 0.72 * W, h: 0.18 * H },
    { x: 0, y: 0.3 * H, w: 0.44 * W, h: 0.14 * H },
  ];
  openMouth.add(blockMesh(cavityRects, cavityMat, Z_MOUTH_CAVITY));

  const tongueMat = new THREE.MeshBasicMaterial({ color: '#E879A6' });
  const tongue = blockMesh(
    [
      { x: -0.11 * W, y: -0.31 * H, w: 0.2 * W, h: 0.17 * H },
      { x: 0.11 * W, y: -0.31 * H, w: 0.2 * W, h: 0.17 * H },
    ],
    tongueMat,
    Z_MOUTH_TONGUE,
  );
  openMouth.add(tongue);

  const teethMat = new THREE.MeshBasicMaterial({ color: '#FFFDF7' });
  const teeth = blockMesh(
    [
      { x: -0.12 * W, y: 0.245 * H, w: 0.22 * W, h: 0.17 * H },
      { x: 0.12 * W, y: 0.245 * H, w: 0.22 * W, h: 0.17 * H },
    ],
    teethMat,
    Z_MOUTH_TEETH,
  );
  openMouth.add(teeth);
  openMouth.visible = false;

  // Blush blocky bertangga.
  const blushGeo = makeBlockGeometry(
    [
      { x: 0, y: 0.2, w: 0.92, h: 0.22 },
      { x: 0, y: 0, w: 1.36, h: 0.24 },
      { x: 0, y: -0.2, w: 0.86, h: 0.22 },
    ],
    Z_FX,
  );
  const makeBlush = () => {
    const mat = new THREE.MeshBasicMaterial({
      color: blushColor,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    return new THREE.Mesh(blushGeo, mat);
  };
  const leftBlush = makeBlush();
  const rightBlush = makeBlush();
  const blushX = Math.min(2.9, eyeSpacing + 0.65) * PX;
  const blushY = Math.max(0.85, eyeY - eyeHeight / 2 - 0.35) * PX;
  leftBlush.position.set(blushX, blushY, 0);
  rightBlush.position.set(-blushX, blushY, 0);
  leftBlush.visible = false;
  rightBlush.visible = false;
  root.add(leftBlush, rightBlush);

  // Tetes keringat blocky.
  const sweatMat = new THREE.MeshBasicMaterial({
    color: '#7DD3FC',
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });
  const sweat = blockMesh(dropRects(0.95), sweatMat, Z_FX + 0.01 * PX);
  sweat.position.set(3.3 * PX, 5.45 * PX, 0);
  sweat.visible = false;
  root.add(sweat);

  // Empat tetes air mata (dua per pipi), masing-masing material sendiri untuk opacity.
  const tears = new THREE.Group();
  tears.visible = false;
  root.add(tears);
  const tearStart = Math.max(0.25, eyeY - eyeHeight / 2 - 0.1);
  const tearSpan = Math.max(0.18, Math.min(0.42, tearStart - mouthY - 0.15));
  const tearX = Math.min(2.9, eyeSpacing + eyeWidth * 0.18) * PX;
  for (let k = 0; k < 4; k++) {
    const side = k < 2 ? -1 : 1;
    const mat = new THREE.MeshBasicMaterial({
      color: '#67E8F9',
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const drop = blockMesh(dropRects(0.9), mat, Z_FX + 0.02 * PX);
    drop.position.set(side * tearX, tearStart * PX, 0);
    tears.add(drop);
  }

  const dispose = () => {
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh) {
        if (mesh.geometry) geometries.add(mesh.geometry);
        const mat = mesh.material;
        if (Array.isArray(mat)) mat.forEach((m) => materials.add(m));
        else if (mat) materials.add(mat);
      }
    });
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
  };

  return {
    root,
    leftEye: left.eye,
    rightEye: right.eye,
    leftPupil: left.pupil,
    rightPupil: right.pupil,
    leftLid: left.lid,
    rightLid: right.lid,
    leftLash: left.lash,
    rightLash: right.lash,
    leftBrow,
    rightBrow,
    mouth,
    leftBlush,
    rightBlush,
    sweat,
    tears,
    meta: {
      baseBrowY,
      maxLookX,
      maxLookY,
      tearStart,
      tearSpan,
      baseLidCover,
      lidTopY: left.lidTopY,
      lidHeight: left.lidH,
      lashHeight: left.lashH,
      mouthCurve,
    },
    dispose,
  };
}

export function applyFaceExpression(
  face: FaceRig,
  frame: number,
  fps: number,
  preset: FacePreset = 'neutral',
  overrides: FaceOverrides = {},
): void {
  const t = frame / fps;

  let lookX = 0;
  let lookY = 0;
  let eyeScaleX = 1;
  let eyeScaleY = 1;
  let pupilScale = 1;
  let baseBlink = 0;
  let browTilt = 0;
  let browY = 0;
  let mouthScaleX = 0.8;
  let mouthScaleY = 0.38;
  let blush = 0;
  let sweat = false;
  let mouthVariant: MouthVariant = 'flat';
  let allowTongue = true;
  const mouthCurve = face.meta.mouthCurve;

  const applyClosedVariant = () => {
    if (preset === 'neutral') mouthVariant = mouthCurve >= 0.35 ? 'soft' : 'flat';
    else if (preset === 'happy') mouthVariant = 'smile';
    else if (preset === 'talk') mouthVariant = 'soft';
    else if (preset === 'shock') mouthVariant = 'soft';
    else if (preset === 'angry') mouthVariant = 'stern';
    else if (preset === 'sad') mouthVariant = 'frown';
    else if (preset === 'smug') mouthVariant = 'smirk';
    else if (preset === 'blush') mouthVariant = 'shy';
  };

  if (preset === 'happy') {
    eyeScaleY = 0.88;
    pupilScale = 1.18;
    browY = 0.25;
    mouthScaleX = 1.2;
    mouthScaleY = 1.25;
    blush = 0.35;
  } else if (preset === 'talk') {
    const flap = Math.abs(Math.sin(t * 11.5));
    browY = 0.1 + flap * 0.12;
    mouthScaleX = 0.8 + flap * 0.3;
    mouthScaleY = 0.35 + flap * 1.15;
  } else if (preset === 'shock') {
    eyeScaleX = 1.3;
    eyeScaleY = 1.55;
    pupilScale = 0.58;
    browY = 0.55;
    mouthScaleX = 0.65;
    mouthScaleY = 2.0;
    sweat = true;
    allowTongue = false;
  } else if (preset === 'angry') {
    eyeScaleY = 0.78;
    pupilScale = 0.82;
    browTilt = -0.34;
    browY = -0.25;
    mouthScaleX = 0.9;
    mouthScaleY = 0.55;
    allowTongue = false;
  } else if (preset === 'sad') {
    lookY = -0.25;
    eyeScaleY = 0.85;
    browTilt = 0.3;
    browY = 0.05;
    mouthScaleX = 0.75;
    mouthScaleY = 0.45;
    allowTongue = false;
  } else if (preset === 'smug') {
    baseBlink = 0.36;
    lookX = 0.4;
    browTilt = -0.14;
    mouthScaleX = 0.95;
    mouthScaleY = 0.42;
  } else if (preset === 'blush') {
    pupilScale = 1.2;
    lookX = Math.sin(t * 1.8) * 0.25;
    browY = 0.18;
    mouthScaleX = 0.55;
    mouthScaleY = 0.55;
    blush = 0.82;
  }
  applyClosedVariant();

  if (overrides.talk) {
    const flap = Math.abs(Math.sin(t * 11.5));
    if (overrides.mouthScaleX === undefined) mouthScaleX = 0.8 + flap * 0.3;
    if (overrides.mouthScaleY === undefined) mouthScaleY = 0.35 + flap * 1.15;
  }

  lookX = overrides.lookX ?? lookX;
  lookY = overrides.lookY ?? lookY;
  eyeScaleX = overrides.eyeScaleX ?? eyeScaleX;
  eyeScaleY = overrides.eyeScaleY ?? eyeScaleY;
  pupilScale = overrides.pupilScale ?? pupilScale;
  browTilt = overrides.browTilt ?? browTilt;
  browY = overrides.browY ?? browY;
  mouthScaleX = overrides.mouthScaleX ?? mouthScaleX;
  mouthScaleY = overrides.mouthScaleY ?? mouthScaleY;
  blush = overrides.blush ?? blush;
  sweat = overrides.sweat ?? sweat;

  // Auto-blink periodik 3.4 dtk, pulse 0.14 dtk.
  const shouldAutoBlink = overrides.autoBlink ?? preset !== 'shock';
  let autoBlinkAmount = 0;
  if (shouldAutoBlink) {
    const offset = overrides.blinkOffset ?? 0.6;
    const period = 3.4;
    const cycle = (((t + offset) % period) + period) % period;
    if (cycle < 0.14) autoBlinkAmount = Math.sin((cycle / 0.14) * Math.PI);
  }
  const finalBlink = clamp(
    overrides.blink ?? Math.max(baseBlink, autoBlinkAmount),
    0,
    1,
  );

  // Mata: skala, pupil look, kelopak + garis bulu mata.
  face.rightEye.scale.set(eyeScaleX, eyeScaleY, 1);
  face.leftEye.scale.set(eyeScaleX, eyeScaleY, 1);
  face.rightPupil.scale.set(pupilScale, pupilScale, 1);
  face.leftPupil.scale.set(pupilScale, pupilScale, 1);
  const lookPX = lookX * face.meta.maxLookX * PX;
  const lookPY = lookY * face.meta.maxLookY * PX;
  face.rightPupil.position.set(lookPX, lookPY, Z_IRIS);
  face.leftPupil.position.set(lookPX, lookPY, Z_IRIS);

  // Saat kaget/terkejut, kelopak half-lidded (mis. Kenz) ikut terangkat.
  const baseLid = preset === 'shock' ? face.meta.baseLidCover * 0.15 : face.meta.baseLidCover;
  const cover = clamp(baseLid + (1 - baseLid) * finalBlink, 0, 1);
  face.rightLid.scale.y = cover;
  face.leftLid.scale.y = cover;
  // Lash line & outer lashes ikut turun bersama kelopak.
  const boundary = face.meta.lidTopY - face.meta.lidHeight * cover - face.meta.lashHeight * 0.35;
  face.rightLash.position.y = boundary * PX;
  face.leftLash.position.y = boundary * PX;

  // Alis.
  face.rightBrow.position.y = (face.meta.baseBrowY + browY) * PX;
  face.leftBrow.position.y = (face.meta.baseBrowY + browY) * PX;
  face.rightBrow.rotation.z = -browTilt;
  face.leftBrow.rotation.z = browTilt;

  // Mulut: tertutup (varian blocky) atau terbuka (bibir+bibir dalam+gigi/lidah).
  // Ambang buka: mouthScaleY <= ~0.9 = bibir tertutup, >= ~1.0 mulai terbuka.
  const openness = clamp((mouthScaleY - 0.92) / 0.58, 0, 1.15);
  const isOpen = openness > 0.1;
  face.mouth.scale.set(mouthScaleX, 1, 1);

  const openMouth = face.mouth.children.find((c) => c instanceof THREE.Group) as
    | THREE.Group
    | undefined;
  // Varian tertutup adalah 7 mesh pertama; openMouth group terakhir; gunakan urutan tetap.
  const closedMeshes = face.mouth.children.filter(
    (c): c is THREE.Mesh => c instanceof THREE.Mesh,
  );
  closedMeshes.forEach((m, i) => {
    const visible = !isOpen && i === variantsOrder.indexOf(mouthVariant);
    m.visible = visible;
    if (visible) {
      const closedScaleY = clamp(0.7 + mouthScaleY * 0.55, 0.78, 1.08);
      m.scale.set(1, closedScaleY, 1);
    }
  });
  if (openMouth) {
    openMouth.visible = isOpen;
    if (isOpen) {
      openMouth.scale.set(1, openness, 1);
      const tongueMesh = openMouth.children[2] as THREE.Mesh | undefined;
      const teethMesh = openMouth.children[3] as THREE.Mesh | undefined;
      if (teethMesh) teethMesh.visible = preset !== 'shock' && preset !== 'sad';
      if (tongueMesh) {
        tongueMesh.visible =
          allowTongue && preset !== 'shock' && preset !== 'sad' && openness > 0.22;
      }
    }
  }

  // Blush blocky (opacity).
  const finalBlush = clamp(blush, 0, 1);
  [face.leftBlush, face.rightBlush].forEach((mesh) => {
    const mat = mesh.material as THREE.MeshBasicMaterial;
    mat.opacity = finalBlush;
    mesh.visible = finalBlush > 0.01;
  });

  // Keringat turun berulang.
  face.sweat.visible = sweat;
  if (sweat) {
    face.sweat.position.y = (5.55 - (t * 1.4) % 0.65) * PX;
  }

  // Air mata menetes bergantian.
  const showTears = overrides.tears ?? false;
  face.tears.visible = showTears;
  if (showTears) {
    face.tears.children.forEach((child, k) => {
      const drop = child as THREE.Mesh;
      const side = k < 2 ? -1 : 1;
      const phase =
        (((t * 0.52 + k * 0.5 + side * 0.24) % 1) + 1) % 1;
      drop.position.y = (face.meta.tearStart - phase * face.meta.tearSpan) * PX;
      drop.scale.y = 1 + phase * 0.2;
      const mat = drop.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.sin(Math.min(1, phase * 1.12) * Math.PI) * 0.95;
    });
  }
}

const variantsOrder: MouthVariant[] = [
  'flat',
  'soft',
  'smile',
  'frown',
  'stern',
  'smirk',
  'shy',
];
