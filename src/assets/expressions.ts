import * as THREE from 'three';

const PX = 1 / 16;

// Layering Z pas di antara headBase (4.0 * PX) dan headHat (4.45 * PX)
const Z_WHITE = 4.03 * PX;
const Z_PUPIL = 4.05 * PX;
const Z_SHINE = 4.065 * PX;
const Z_LID = 4.085 * PX;
const Z_BROW = 4.10 * PX;
const Z_MOUTH = 4.05 * PX;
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

export type FaceConfig = {
  /** Warna pupil karakter (default cokelat gelap). */
  pupilColor?: string;
  /** Warna kulit wajah untuk kelopak mata kedip (samakan dengan skin). */
  skinColor?: string;
  /** Warna alis. */
  browColor?: string;
  /** Warna putih mata. */
  eyeWhiteColor?: string;
  /** Warna mulut. */
  mouthColor?: string;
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
  leftBrow: THREE.Mesh;
  rightBrow: THREE.Mesh;
  mouth: THREE.Mesh;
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
  };
  dispose: () => void;
};

function makePlane(wPx: number, hPx: number, mat: THREE.Material): THREE.Mesh {
  return new THREE.Mesh(new THREE.PlaneGeometry(wPx * PX, hPx * PX), mat);
}

/**
 * Membangun rig ekspresi wajah yang sepenuhnya bisa disesuaikan per karakter.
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

  // Batas aman gerak pupil agar selalu tetap di dalam bola mata
  const maxLookX = Math.max(0.05, (eyeWidth - pupilWidth) / 2);
  const maxLookY = Math.max(0.03, (eyeHeight - pupilHeight) / 2);

  const root = new THREE.Group();

  const whiteMat = new THREE.MeshBasicMaterial({
    color: config.eyeWhiteColor ?? '#FFFFFF',
  });
  const pupilMat = new THREE.MeshBasicMaterial({
    color: config.pupilColor ?? '#2B1D14',
  });
  const shineMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
  const lidMat = new THREE.MeshBasicMaterial({
    color: config.skinColor ?? '#F2C9A0',
  });
  const browMat = new THREE.MeshBasicMaterial({
    color: config.browColor ?? '#1E1A18',
  });
  const mouthMat = new THREE.MeshBasicMaterial({
    color: config.mouthColor ?? '#3A1F24',
  });
  const blushMat = new THREE.MeshBasicMaterial({
    color: config.blushColor ?? '#FF6B9E',
    transparent: true,
    opacity: 0,
  });
  const sweatMat = new THREE.MeshBasicMaterial({
    color: '#7DD3FC',
    transparent: true,
    opacity: 0.9,
  });

  function buildEye(sideSign: -1 | 1) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(sideSign * eyeSpacing * PX, eyeY * PX, 0);

    const white = makePlane(eyeWidth, eyeHeight, whiteMat);
    white.position.z = Z_WHITE;

    const pupilGroup = new THREE.Group();
    pupilGroup.position.z = Z_PUPIL;
    const pupil = makePlane(pupilWidth, pupilHeight, pupilMat);
    pupilGroup.add(pupil);

    if (showShine) {
      const shineSize = Math.max(0.22, Math.min(pupilWidth, pupilHeight) * 0.34);
      const shine = makePlane(shineSize, shineSize, shineMat);
      shine.position.set(
        -pupilWidth * 0.2 * PX,
        pupilHeight * 0.2 * PX,
        Z_SHINE - Z_PUPIL,
      );
      pupilGroup.add(shine);
    }

    // Kelopak atas (pivot di tepi atas mata agar menutup rapi ke bawah)
    const lidW = eyeWidth + 0.12;
    const lidH = eyeHeight + 0.1;
    const lid = makePlane(lidW, lidH, lidMat);
    lid.geometry.translate(0, (-lidH / 2) * PX, 0);
    lid.position.set(0, (lidH / 2) * PX, Z_LID);
    lid.scale.y = 0;

    eyeGroup.add(white, pupilGroup, lid);
    return { eyeGroup, pupilGroup, lid };
  }

  const right = buildEye(-1);
  const left = buildEye(1);

  // Alis mengikuti lebar dan posisi mata
  const browW = Math.max(1.4, Math.min(eyeWidth + 0.2, 3.2));
  const rightBrow = makePlane(browW, 0.38, browMat);
  rightBrow.position.set(-eyeSpacing * PX, baseBrowY * PX, Z_BROW);
  rightBrow.visible = showBrows;

  const leftBrow = makePlane(browW, 0.38, browMat);
  leftBrow.position.set(eyeSpacing * PX, baseBrowY * PX, Z_BROW);
  leftBrow.visible = showBrows;

  // Mulut
  const mouth = makePlane(mouthWidth, 0.48, mouthMat);
  mouth.position.set(0, mouthY * PX, Z_MOUTH);

  // Pipi memerah (blush) otomatis di bawah mata
  const blushY = Math.max(0.85, eyeY - eyeHeight / 2 - 0.35);
  const rightBlush = makePlane(1.45, 0.62, blushMat);
  rightBlush.position.set(-Math.min(2.9, eyeSpacing + 0.65) * PX, blushY * PX, Z_FX);

  const leftBlush = makePlane(1.45, 0.62, blushMat);
  leftBlush.position.set(Math.min(2.9, eyeSpacing + 0.65) * PX, blushY * PX, Z_FX);

  // Tetes keringat dingin
  const sweat = makePlane(0.55, 1.0, sweatMat);
  sweat.position.set(3.3 * PX, 5.45 * PX, Z_FX);
  sweat.visible = false;

  // Air mata: dua tetes bergantian tepat di bawah tiap mata.
  const tears = new THREE.Group();
  tears.visible = false;
  const tearDropX = Math.min(2.9, eyeSpacing + 0.05);
  const tearStart = Math.max(0.25, eyeY - eyeHeight / 2 - 0.1);
  const tearSpan = Math.max(0.18, Math.min(0.42, tearStart - mouthY - 0.15));
  const tearMatBase = new THREE.MeshBasicMaterial({ color: '#67E8F9', transparent: true, opacity: 0.98 });
  for (let side = 0; side < 2; side++) {
    for (let k = 0; k < 2; k++) {
      const mat = tearMatBase.clone();
      const drop = makePlane(0.52, 0.72, mat);
      drop.position.set((side === 0 ? -1 : 1) * tearDropX * PX, tearStart * PX, Z_FX + 0.01 * PX);
      drop.name = `tear${side}_${k}`;
      tears.add(drop);
    }
  }
  tearMatBase.dispose();

  root.add(
    right.eyeGroup,
    left.eyeGroup,
    rightBrow,
    leftBrow,
    mouth,
    rightBlush,
    leftBlush,
    sweat,
    tears,
  );

  const dispose = () => {
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
      }
    });
    whiteMat.dispose();
    pupilMat.dispose();
    shineMat.dispose();
    lidMat.dispose();
    browMat.dispose();
    mouthMat.dispose();
    blushMat.dispose();
    sweatMat.dispose();
    tears.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.Material) {
        obj.material.dispose();
      }
    });
  };

  return {
    root,
    leftEye: left.eyeGroup,
    rightEye: right.eyeGroup,
    leftPupil: left.pupilGroup,
    rightPupil: right.pupilGroup,
    leftLid: left.lid,
    rightLid: right.lid,
    leftBrow,
    rightBrow,
    mouth,
    leftBlush,
    rightBlush,
    sweat,
    tears,
    meta: { baseBrowY, maxLookX, maxLookY, tearStart, tearSpan },
    dispose,
  };
}

/**
 * Mengubah parameter ekspresi wajah berdasarkan preset + override manual.
 */
export function applyFaceExpression(
  face: FaceRig,
  frame: number,
  fps: number,
  preset: FacePreset = 'neutral',
  overrides: FaceOverrides = {},
) {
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

  if (preset === 'happy') {
    eyeScaleY = 0.88;
    pupilScale = 1.18;
    browY = 0.25;
    mouthScaleX = 1.15;
    mouthScaleY = 0.9;
    blush = 0.35;
  } else if (preset === 'talk') {
    const flap = Math.abs(Math.sin(t * 11.5));
    browY = 0.1 + flap * 0.12;
    mouthScaleX = 0.8 + flap * 0.3;
    mouthScaleY = 0.35 + flap * 1.15;
  } else if (preset === 'shock') {
    // Mata dasar 2x2 (standar skin 64x64) diperbesar ~1.5x1.9 -> sekitar 3x4 px saat kaget.
    eyeScaleX = 1.5;
    eyeScaleY = 1.9;
    pupilScale = 0.45;
    browY = 0.55;
    mouthScaleX = 0.65;
    mouthScaleY = 2.0;
    sweat = true;
  } else if (preset === 'angry') {
    eyeScaleY = 0.78;
    pupilScale = 0.82;
    browTilt = -0.34;
    browY = -0.25;
    mouthScaleX = 0.9;
    mouthScaleY = 0.55;
  } else if (preset === 'sad') {
    lookY = -0.25;
    eyeScaleY = 0.85;
    browTilt = 0.3;
    browY = 0.05;
    mouthScaleX = 0.75;
    mouthScaleY = 0.45;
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

  lookX = Math.max(-1, Math.min(1, overrides.lookX ?? lookX));
  lookY = Math.max(-1, Math.min(1, overrides.lookY ?? lookY));
  eyeScaleX = overrides.eyeScaleX ?? eyeScaleX;
  eyeScaleY = overrides.eyeScaleY ?? eyeScaleY;
  pupilScale = overrides.pupilScale ?? pupilScale;
  browTilt = overrides.browTilt ?? browTilt;
  browY = overrides.browY ?? browY;
  mouthScaleX = overrides.mouthScaleX ?? mouthScaleX;
  mouthScaleY = overrides.mouthScaleY ?? mouthScaleY;
  blush = overrides.blush ?? blush;
  sweat = overrides.sweat ?? sweat;

  if (overrides.talk) {
    const flap = Math.abs(Math.sin(t * 11.5));
    mouthScaleX = overrides.mouthScaleX ?? 0.8 + flap * 0.3;
    mouthScaleY = overrides.mouthScaleY ?? 0.35 + flap * 1.15;
  }

  let autoBlinkAmount = 0;
  const shouldAutoBlink = overrides.autoBlink ?? preset !== 'shock';
  if (shouldAutoBlink) {
    const period = 3.4;
    const cycle = (t + (overrides.blinkOffset ?? 0)) % period;
    if (cycle < 0.14) {
      autoBlinkAmount = Math.sin((cycle / 0.14) * Math.PI);
    }
  }

  const finalBlink = Math.max(0, Math.min(1, overrides.blink ?? Math.max(baseBlink, autoBlinkAmount)));

  face.rightEye.scale.set(eyeScaleX, eyeScaleY, 1);
  face.leftEye.scale.set(eyeScaleX, eyeScaleY, 1);

  // Offset pupil otomatis mengikuti ukuran mata masing-masing karakter
  const pxOffset = lookX * face.meta.maxLookX * PX;
  const pyOffset = lookY * face.meta.maxLookY * PX;
  face.rightPupil.position.set(pxOffset, pyOffset, Z_PUPIL);
  face.leftPupil.position.set(pxOffset, pyOffset, Z_PUPIL);
  face.rightPupil.scale.set(pupilScale, pupilScale, 1);
  face.leftPupil.scale.set(pupilScale, pupilScale, 1);

  face.rightLid.scale.y = finalBlink;
  face.leftLid.scale.y = finalBlink;

  face.rightBrow.position.y = (face.meta.baseBrowY + browY) * PX;
  face.leftBrow.position.y = (face.meta.baseBrowY + browY) * PX;
  face.rightBrow.rotation.z = -browTilt;
  face.leftBrow.rotation.z = browTilt;

  face.mouth.scale.set(mouthScaleX, mouthScaleY, 1);

  const blushMat = face.leftBlush.material as THREE.MeshBasicMaterial;
  blushMat.opacity = Math.max(0, Math.min(1, blush));
  face.leftBlush.visible = blush > 0.01;
  face.rightBlush.visible = blush > 0.01;

  face.sweat.visible = sweat;
  if (sweat) {
    face.sweat.position.y = (5.55 - ((t * 1.4) % 0.65)) * PX;
  }

  const showTears = overrides.tears ?? false;
  face.tears.visible = showTears;
  if (showTears) {
    const { tearStart: startY, tearSpan } = face.meta;
    face.tears.children.forEach((child, i) => {
      const drop = child as THREE.Mesh;
      const side = i < 2 ? 0 : 1;
      const k = i % 2;
      const phase = (((t * 0.52 + k * 0.5 + side * 0.24) % 1) + 1) % 1;
      drop.position.y = (startY - phase * tearSpan) * PX;
      drop.scale.y = 1 + phase * 0.2;
      const mat = drop.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.sin(Math.min(1, phase * 1.12) * Math.PI) * 0.95;
      mat.transparent = true;
    });
  }
}