import * as THREE from 'three';
import type { ArmStyle } from './characters';
import { createFaceRig, type FaceConfig, type FaceRig } from './expressions';

const PX = 1 / 16; // 16px = 1 blok
const TEX = 64;

type Rect = [x: number, y: number, w: number, h: number];
type BoxFaces = {
  left: Rect;   // +X (kiri karakter)
  right: Rect;  // -X (kanan karakter)
  top: Rect;    // +Y
  bottom: Rect; // -Y
  front: Rect;  // +Z
  back: Rect;   // -Z
};

function applyBoxUV(geo: THREE.BoxGeometry, faces: BoxFaces) {
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  const order: Rect[] = [
    faces.left,
    faces.right,
    faces.top,
    faces.bottom,
    faces.front,
    faces.back,
  ];

  order.forEach(([x, y, w, h], faceIdx) => {
    const u0 = x / TEX;
    const u1 = (x + w) / TEX;
    const v1 = 1 - y / TEX;
    const v0 = 1 - (y + h) / TEX;
    const offset = faceIdx * 4;

    uv.setXY(offset + 0, u0, v1);
    uv.setXY(offset + 1, u1, v1);
    uv.setXY(offset + 2, u0, v0);
    uv.setXY(offset + 3, u1, v0);
  });

  uv.needsUpdate = true;
}

function makePart(
  wPx: number,
  hPx: number,
  dPx: number,
  faces: BoxFaces,
  material: THREE.Material,
  inflatePx = 0,
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(
    (wPx + inflatePx * 2) * PX,
    (hPx + inflatePx * 2) * PX,
    (dPx + inflatePx * 2) * PX,
  );
  applyBoxUV(geo, faces);
  return new THREE.Mesh(geo, material);
}

/**
 * Memecah UV anggota tubuh tinggi 12px menjadi 2 bagian (6px atas + 6px bawah)
 * dengan penutup sambungan 1px agar tidak bolong saat ditekuk.
 */
function splitVerticalFaces(full: BoxFaces): { upper: BoxFaces; lower: BoxFaces } {
  const upper: BoxFaces = {
    right: [full.right[0], full.right[1], full.right[2], 6],
    front: [full.front[0], full.front[1], full.front[2], 6],
    left: [full.left[0], full.left[1], full.left[2], 6],
    back: [full.back[0], full.back[1], full.back[2], 6],
    top: full.top,
    bottom: [full.front[0], full.front[1] + 5, full.front[2], 1],
  };

  const lower: BoxFaces = {
    right: [full.right[0], full.right[1] + 6, full.right[2], 6],
    front: [full.front[0], full.front[1] + 6, full.front[2], 6],
    left: [full.left[0], full.left[1] + 6, full.left[2], 6],
    back: [full.back[0], full.back[1] + 6, full.back[2], 6],
    top: [full.front[0], full.front[1] + 6, full.front[2], 1],
    bottom: full.bottom,
  };

  return { upper, lower };
}

export function prepareSkinTexture(tex: THREE.Texture): THREE.Texture {
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Deteksi piksel opaque pada layer kedua (koordinat grid 64x64, termasuk skin HD 128). */
type LayerSampler = (gridX: number, gridY: number) => boolean;

function createLayerSampler(texture: THREE.Texture): LayerSampler | null {
  const image = texture.image as CanvasImageSource & { width?: number; height?: number; naturalWidth?: number; naturalHeight?: number } | undefined;
  if (!image) return null;
  const width = image.naturalWidth ?? image.width;
  const height = image.naturalHeight ?? image.height;
  if (!width || !height) return null;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(image, 0, 0, width, height);
    const data = ctx.getImageData(0, 0, width, height).data;
    const sx = width / 64;
    const sy = height / 64;
    return (gx, gy) => {
      const px = Math.min(width - 1, Math.max(0, Math.floor((gx + 0.5) * sx)));
      const py = Math.min(height - 1, Math.max(0, Math.floor((gy + 0.5) * sy)));
      return data[(py * width + px) * 4 + 3] >= 128;
    };
  } catch {
    return null;
  }
}

// Satu vertex sudut (0/1 uv) untuk tiap face BoxGeometry; dipakai untuk memetakan
// sub-rectangle piksel layer kedua ke koordinat lokal yang identik dengan UV box lama.
const BOX_FACE_POS_CORNERS: [number, number, number][][] = [
  [[0.5, 0.5, 0.5], [0.5, 0.5, -0.5], [0.5, -0.5, 0.5], [0.5, -0.5, -0.5]],
  [[-0.5, 0.5, -0.5], [-0.5, 0.5, 0.5], [-0.5, -0.5, -0.5], [-0.5, -0.5, 0.5]],
  [[-0.5, 0.5, -0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, 0.5], [0.5, 0.5, 0.5]],
  [[-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [-0.5, -0.5, -0.5], [0.5, -0.5, -0.5]],
  [[-0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, -0.5, 0.5], [0.5, -0.5, 0.5]],
  [[0.5, 0.5, -0.5], [-0.5, 0.5, -0.5], [0.5, -0.5, -0.5], [-0.5, -0.5, -0.5]],
];
const BOX_FACE_NORMALS: [number, number, number][] = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
];

/** Titik di permukaan box lokal (dalam px) untuk uv 0..1 pada face tertentu. */
function facePointPx(
  face: number,
  u: number,
  v: number,
  dimsPx: [number, number, number],
): [number, number, number] {
  const p = BOX_FACE_POS_CORNERS[face];
  // corner 0: (u0,v1), 1: (u1,v1), 2: (u0,v0), 3: (u1,v0)
  return [
    (p[0][0] * (1 - u) * v + p[1][0] * u * v + p[2][0] * (1 - u) * (1 - v) + p[3][0] * u * (1 - v)) * dimsPx[0],
    (p[0][1] * (1 - u) * v + p[1][1] * u * v + p[2][1] * (1 - u) * (1 - v) + p[3][1] * u * (1 - v)) * dimsPx[1],
    (p[0][2] * (1 - u) * v + p[1][2] * u * v + p[2][2] * (1 - u) * (1 - v) + p[3][2] * u * (1 - v)) * dimsPx[2],
  ];
}

/**
 * Membangun layer kedua 3D: setiap piksel opaque diekstrusi keluar setebal `thicknessPx`
 * (gaya mod 3D Skin Layers). Semua piksel digabung ke satu BufferGeometry per part
 * agar hemat draw call; dinding samping hanya dibuat di tepi yang menghadap piksel kosong.
 * Mengembalikan null bila part tidak punya piksel opaque.
 */
function createExtrudedLayerGeometry(
  dimsPx: [number, number, number],
  faces: BoxFaces,
  isOpaque: LayerSampler,
  thicknessPx: number,
): THREE.BufferGeometry | null {
  const faceRects: { index: number; rect: Rect }[] = [
    { index: 0, rect: faces.left },
    { index: 1, rect: faces.right },
    { index: 2, rect: faces.top },
    { index: 3, rect: faces.bottom },
    { index: 4, rect: faces.front },
    { index: 5, rect: faces.back },
  ];
  const positions: number[] = [];
  const uvs: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];

  const pushVertex = (pos: [number, number, number], uv: [number, number], normal: [number, number, number]) => {
    positions.push(pos[0] * PX, pos[1] * PX, pos[2] * PX);
    uvs.push(uv[0], uv[1]);
    normals.push(normal[0], normal[1], normal[2]);
    return positions.length / 3 - 1;
  };

  for (const { index, rect } of faceRects) {
    const [rx, ry, rw, rh] = rect;
    const opaque: boolean[][] = [];
    let count = 0;
    for (let j = 0; j < rh; j++) {
      opaque.push([]);
      for (let i = 0; i < rw; i++) {
        const isOn = isOpaque(rx + i, ry + j);
        opaque[j].push(isOn);
        if (isOn) count++;
      }
    }
    if (count === 0) continue;

    const normal = BOX_FACE_NORMALS[index];
    for (let j = 0; j < rh; j++) {
      for (let i = 0; i < rw; i++) {
        if (!opaque[j][i]) continue;
        const uMin = (rx + i) / 64;
        const uMax = (rx + i + 1) / 64;
        const vTop = 1 - (ry + j) / 64;
        const vBottom = 1 - (ry + j + 1) / 64;
        const uMid = (uMin + uMax) / 2;
        const vMid = (vTop + vBottom) / 2;

        // Posisi dihitung dari fraksi lokal face (0..1), sedangkan UV dari atlas 64x64.
        const lu0 = i / rw;
        const lu1 = (i + 1) / rw;
        const lvTop = 1 - j / rh;
        const lvBottom = 1 - (j + 1) / rh;
        const luMid = (lu0 + lu1) / 2;
        const lvMid = (lvTop + lvBottom) / 2;
        const localCorners: [number, number, number][] = [
          facePointPx(index, lu0, lvTop, dimsPx),
          facePointPx(index, lu1, lvTop, dimsPx),
          facePointPx(index, lu0, lvBottom, dimsPx),
          facePointPx(index, lu1, lvBottom, dimsPx),
        ];
        const uvsCorners: [number, number][] = [
          [uMin, vTop],
          [uMax, vTop],
          [uMin, vBottom],
          [uMax, vBottom],
        ];
        const outerCorners = localCorners.map(([x, y, z]) => [
          x + normal[0] * thicknessPx,
          y + normal[1] * thicknessPx,
          z + normal[2] * thicknessPx,
        ] as [number, number, number]);

        // Sisi luar (menghadap kamera) memakai tekstur piksel asli.
        const baseIndex = positions.length / 3;
        for (let k = 0; k < 4; k++) {
          pushVertex(outerCorners[k], uvsCorners[k], normal);
        }
        indices.push(baseIndex, baseIndex + 2, baseIndex + 1, baseIndex + 2, baseIndex + 3, baseIndex + 1);

        // Dinding ekstrusi hanya di tepi tanpa tetangga opaque pada face yang sama.
        const center = facePointPx(index, luMid, lvMid, dimsPx);
        const wallUv: [number, number] = [uMid, vMid];
        const addWall = (edgeA: number, edgeB: number, probe: [number, number, number]) => {
          const dx = probe[0] - center[0];
          const dy = probe[1] - center[1];
          const dz = probe[2] - center[2];
          const len = Math.hypot(dx, dy, dz) || 1;
          const wallNormal: [number, number, number] = [dx / len, dy / len, dz / len];
          const i0 = pushVertex(outerCorners[edgeA], wallUv, wallNormal);
          const i1 = pushVertex(outerCorners[edgeB], wallUv, wallNormal);
          const i2 = pushVertex(localCorners[edgeA], wallUv, wallNormal);
          const i3 = pushVertex(localCorners[edgeB], wallUv, wallNormal);
          indices.push(i0, i1, i2, i1, i3, i2);
        };

        if (j === 0 || !opaque[j - 1][i]) addWall(0, 1, facePointPx(index, luMid, lvTop, dimsPx));
        if (j === rh - 1 || !opaque[j + 1][i]) addWall(2, 3, facePointPx(index, luMid, lvBottom, dimsPx));
        if (i === 0 || !opaque[j][i - 1]) addWall(0, 2, facePointPx(index, lu0, lvMid, dimsPx));
        if (i === rw - 1 || !opaque[j][i + 1]) addWall(1, 3, facePointPx(index, lu1, lvMid, dimsPx));
      }
    }
  }

  if (positions.length === 0) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setIndex(indices);
  return geo;
}

export type HeroRig = {
  root: THREE.Group;
  body: THREE.Group;
  waist: THREE.Group; // sendi pinggang (torso + tangan + kepala)
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftElbow: THREE.Group;
  rightElbow: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftKnee: THREE.Group;
  rightKnee: THREE.Group;
  face?: FaceRig;
  dispose: () => void;
};

/**
 * Membangun rig karakter Minecraft ber-sendi penuh (pinggang, siku, lutut)
 * beserta seluruh layer kedua skin (64x64 / 128x128).
 * Layer kedua diekstrusi 3D per piksel opaque (gaya mod 3D Skin Layers) setebal
 * `layerThicknessPx` (default 0.75 px = 0.047 unit); fallback ke layer datar bila
 * piksel gambar tidak bisa dibaca.
 */
export function createSkinRig(
  texture: THREE.Texture,
  armStyle: ArmStyle = 'classic',
  faceConfig?: FaceConfig,
  options: { layerThicknessPx?: number } = {},
): HeroRig {
  const tex = prepareSkinTexture(texture);
  const baseMat = new THREE.MeshLambertMaterial({ map: tex });
  const layerMat = new THREE.MeshLambertMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.5,
    side: THREE.DoubleSide,
  });
  const layerSampler = createLayerSampler(texture);
  const layerThicknessPx = options.layerThicknessPx ?? 0.75;

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  // Layer kedua part: kembalikan mesh ekstrusi, null bila tak ada piksel opaque,
  // atau box datar lama bila gambar tekstur tidak bisa dibaca.
  function makeLayerPart(
    wPx: number,
    hPx: number,
    dPx: number,
    faces: BoxFaces,
    fallbackInflatePx: number,
  ): THREE.Mesh | null {
    if (!layerSampler) return makePart(wPx, hPx, dPx, faces, layerMat, fallbackInflatePx);
    const geo = createExtrudedLayerGeometry([wPx, hPx, dPx], faces, layerSampler, layerThicknessPx);
    return geo ? new THREE.Mesh(geo, layerMat) : null;
  }

  // Helper membuat kaki/lengan 2-segmen + layer kedua
  function buildBendingLimb(
    wPx: number,
    baseFaces: BoxFaces,
    layerFaces: BoxFaces,
    jointOffsetY: number, // jarak pusat segmen atas dari pivot atas (dalam px)
  ) {
    const outer = new THREE.Group(); // bahu atau pinggul
    const joint = new THREE.Group(); // siku atau lutut
    joint.position.set(0, -6 * PX, 0);

    const baseSplit = splitVerticalFaces(baseFaces);
    const layerSplit = splitVerticalFaces(layerFaces);

    const upperBase = makePart(wPx, 6, 4, baseSplit.upper, baseMat);
    const upperLayer = makeLayerPart(wPx, 6, 4, layerSplit.upper, 0.25);
    upperBase.position.y = jointOffsetY * PX;
    if (upperLayer) upperLayer.position.y = jointOffsetY * PX;

    const lowerBase = makePart(wPx, 6, 4, baseSplit.lower, baseMat);
    const lowerLayer = makeLayerPart(wPx, 6, 4, layerSplit.lower, 0.25);
    lowerBase.position.y = -3 * PX;
    if (lowerLayer) lowerLayer.position.y = -3 * PX;

    joint.add(lowerBase);
    if (lowerLayer) joint.add(lowerLayer);
    outer.add(upperBase, joint);
    if (upperLayer) outer.add(upperLayer);
    return { outer, joint };
  }

  // --- Kaki Kanan (pinggul y = 12px) ---
  const rLeg = buildBendingLimb(
    4,
    {
      right: [0, 20, 4, 12], front: [4, 20, 4, 12], left: [8, 20, 4, 12], back: [12, 20, 4, 12],
      top: [4, 16, 4, 4], bottom: [8, 16, 4, 4],
    },
    {
      right: [0, 36, 4, 12], front: [4, 36, 4, 12], left: [8, 36, 4, 12], back: [12, 36, 4, 12],
      top: [4, 32, 4, 4], bottom: [8, 32, 4, 4],
    },
    -3,
  );
  rLeg.outer.position.set(-2 * PX, 12 * PX, 0);

  // --- Kaki Kiri (pinggul y = 12px) ---
  const lLeg = buildBendingLimb(
    4,
    {
      right: [16, 52, 4, 12], front: [20, 52, 4, 12], left: [24, 52, 4, 12], back: [28, 52, 4, 12],
      top: [20, 48, 4, 4], bottom: [24, 48, 4, 4],
    },
    {
      right: [0, 52, 4, 12], front: [4, 52, 4, 12], left: [8, 52, 4, 12], back: [12, 52, 4, 12],
      top: [4, 48, 4, 4], bottom: [8, 48, 4, 4],
    },
    -3,
  );
  lLeg.outer.position.set(2 * PX, 12 * PX, 0);

  // --- Pinggang / Waist (pivot y = 12px) ---
  const waist = new THREE.Group();
  waist.position.set(0, 12 * PX, 0);

  // Torso (posisi relatif terhadap pinggang y=12 -> pusat di +6px)
  const torsoBase = makePart(
    8, 12, 4,
    {
      right: [16, 20, 4, 12], front: [20, 20, 8, 12], left: [28, 20, 4, 12], back: [32, 20, 8, 12],
      top: [20, 16, 8, 4], bottom: [28, 16, 8, 4],
    },
    baseMat,
  );
  const torsoLayer = makeLayerPart(
    8, 12, 4,
    {
      right: [16, 36, 4, 12], front: [20, 36, 8, 12], left: [28, 36, 4, 12], back: [32, 36, 8, 12],
      top: [20, 32, 8, 4], bottom: [28, 32, 8, 4],
    },
    0.25,
  );
  torsoBase.position.y = 6 * PX;
  if (torsoLayer) torsoLayer.position.y = 6 * PX;

  // --- Lengan (relatif terhadap pinggang y=12 -> bahu di y = 11px) ---
  const armW = armStyle === 'slim' ? 3 : 4;
  const armPivotX = armStyle === 'slim' ? 5.5 * PX : 6 * PX;

  const rArm = buildBendingLimb(
    armW,
    armStyle === 'slim'
      ? {
          right: [40, 20, 4, 12], front: [44, 20, 3, 12], left: [47, 20, 4, 12], back: [51, 20, 3, 12],
          top: [44, 16, 3, 4], bottom: [47, 16, 3, 4],
        }
      : {
          right: [40, 20, 4, 12], front: [44, 20, 4, 12], left: [48, 20, 4, 12], back: [52, 20, 4, 12],
          top: [44, 16, 4, 4], bottom: [48, 16, 4, 4],
        },
    armStyle === 'slim'
      ? {
          right: [40, 36, 4, 12], front: [44, 36, 3, 12], left: [47, 36, 4, 12], back: [51, 36, 3, 12],
          top: [44, 32, 3, 4], bottom: [47, 32, 3, 4],
        }
      : {
          right: [40, 36, 4, 12], front: [44, 36, 4, 12], left: [48, 36, 4, 12], back: [52, 36, 4, 12],
          top: [44, 32, 4, 4], bottom: [48, 32, 4, 4],
        },
    -3,
  );
  rArm.outer.position.set(-armPivotX, 11 * PX, 0);

  const lArm = buildBendingLimb(
    armW,
    armStyle === 'slim'
      ? {
          right: [32, 52, 4, 12], front: [36, 52, 3, 12], left: [39, 52, 4, 12], back: [43, 52, 3, 12],
          top: [36, 48, 3, 4], bottom: [39, 48, 3, 4],
        }
      : {
          right: [32, 52, 4, 12], front: [36, 52, 4, 12], left: [40, 52, 4, 12], back: [44, 52, 4, 12],
          top: [36, 48, 4, 4], bottom: [40, 48, 4, 4],
        },
    armStyle === 'slim'
      ? {
          right: [48, 52, 4, 12], front: [52, 52, 3, 12], left: [55, 52, 4, 12], back: [59, 52, 3, 12],
          top: [52, 48, 3, 4], bottom: [55, 48, 3, 4],
        }
      : {
          right: [48, 52, 4, 12], front: [52, 52, 4, 12], left: [56, 52, 4, 12], back: [60, 52, 4, 12],
          top: [52, 48, 4, 4], bottom: [56, 48, 4, 4],
        },
    -3,
  );
  lArm.outer.position.set(armPivotX, 11 * PX, 0);

  // --- Kepala (relatif terhadap pinggang y=12 -> leher di y = 12px) ---
  const head = new THREE.Group();
  head.position.set(0, 12 * PX, 0);
  const headBase = makePart(
    8, 8, 8,
    {
      right: [0, 8, 8, 8], front: [8, 8, 8, 8], left: [16, 8, 8, 8], back: [24, 8, 8, 8],
      top: [8, 0, 8, 8], bottom: [16, 0, 8, 8],
    },
    baseMat,
  );
  headBase.position.y = 4 * PX;

  const headHat = makeLayerPart(
    8, 8, 8,
    {
      right: [32, 8, 8, 8], front: [40, 8, 8, 8], left: [48, 8, 8, 8], back: [56, 8, 8, 8],
      top: [40, 0, 8, 8], bottom: [48, 0, 8, 8],
    },
    0.45,
  );
  if (headHat) headHat.position.y = 4 * PX;
  head.add(headBase);
  if (headHat) head.add(headHat);

  const face = faceConfig ? createFaceRig(faceConfig) : undefined;
  if (face) {
    head.add(face.root);
  }

  waist.add(torsoBase, rArm.outer, lArm.outer, head);
  if (torsoLayer) waist.add(torsoLayer);
  body.add(rLeg.outer, lLeg.outer, waist);

  const dispose = () => {
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
      }
    });
    baseMat.dispose();
    layerMat.dispose();
    face?.dispose();
  };

  return {
    root,
    body,
    waist,
    head,
    leftArm: lArm.outer,
    rightArm: rArm.outer,
    leftElbow: lArm.joint,
    rightElbow: rArm.joint,
    leftLeg: lLeg.outer,
    rightLeg: rLeg.outer,
    leftKnee: lLeg.joint,
    rightKnee: rLeg.joint,
    face,
    dispose,
  };
}

export type HeroPose =
  | 'idle'
  | 'walk'
  | 'run'
  | 'talk'
  | 'shock'
  | 'wave'
  | 'sit'
  | 'type'
  | 'sitLean'
  | 'shy'
  | 'startled'
  | 'slump'
  | 'facepalm'
  | 'think'
  | 'point'
  | 'cheer'
  | 'panic'
  | 'walkPhone'
  | 'ride'
  | 'drive'
  | 'guard'
  | 'jab'
  | 'cross'
  | 'hook'
  | 'kick'
  | 'block'
  | 'hit'
  | 'ko'
  | 'sitEdge'
  | 'leanWall'
  | 'lookUp'
  | 'kneelGrieve'
  | 'kneelRise'
  | 'kneelWipe'
  | 'confront'
  | 'peek'
  | 'holdUmbrella'
  | 'holdUmbrellaIdle'
  | 'holdPhone'
  | 'coverMouth'
  | 'binoculars'
  | 'eatSandwich'
  | 'offer';

/**
 * Pose hidup dengan tekukan siku, lutut, dan pinggang.
 * Aturan arah tekuk: siku <= 0 (ke depan), lutut >= 0 (ke belakang).
 */
export function applyHeroPose(
  rig: HeroRig,
  frame: number,
  fps: number,
  pose: HeroPose = 'idle',
  phaseOffset = 0,
) {
  const t = frame / fps + phaseOffset;

  // Reset seluruh sendi ke netral
  rig.body.position.y = 0;
  rig.waist.rotation.set(0, 0, 0);
  rig.head.rotation.set(0, 0, 0);
  rig.leftArm.rotation.set(0, 0, 0.06);
  rig.rightArm.rotation.set(0, 0, -0.06);
  rig.leftElbow.rotation.set(-0.1, 0, 0);
  rig.rightElbow.rotation.set(-0.1, 0, 0);
  rig.leftLeg.rotation.set(0, 0, 0);
  rig.rightLeg.rotation.set(0, 0, 0);
  rig.leftKnee.rotation.set(0.03, 0, 0);
  rig.rightKnee.rotation.set(0.03, 0, 0);

  if (pose === 'idle') {
    const breath = Math.sin(t * 2.5);
    rig.body.position.y = breath * 0.025;
    rig.waist.rotation.x = 0.03 + breath * 0.02;
    rig.head.rotation.y = Math.sin(t * 1.2) * 0.08;
    rig.leftElbow.rotation.x = -0.18 - breath * 0.04;
    rig.rightElbow.rotation.x = -0.18 - breath * 0.04;
  } else if (pose === 'walk') {
    const s = Math.sin(t * 8.0);
    const c = Math.cos(t * 8.0);
    rig.body.position.y = Math.abs(s) * 0.055;
    rig.waist.rotation.x = 0.08;
    rig.waist.rotation.y = s * 0.1;
    // Kaki + tekukan lutut otomatis saat kaki diangkat
    rig.leftLeg.rotation.x = s * 0.55;
    rig.rightLeg.rotation.x = -s * 0.55;
    rig.leftKnee.rotation.x = Math.max(0, c) * 0.65;
    rig.rightKnee.rotation.x = Math.max(0, -c) * 0.65;
    // Lengan + tekukan siku
    rig.leftArm.rotation.x = -s * 0.45;
    rig.rightArm.rotation.x = s * 0.45;
    rig.leftElbow.rotation.x = -0.25 - Math.max(0, -s) * 0.4;
    rig.rightElbow.rotation.x = -0.25 - Math.max(0, s) * 0.4;
  } else if (pose === 'run') {
    const s = Math.sin(t * 13.0);
    const c = Math.cos(t * 13.0);
    rig.body.position.y = Math.abs(s) * 0.1;
    rig.waist.rotation.x = 0.28; // condong ke depan saat lari
    rig.waist.rotation.y = s * 0.16;
    rig.head.rotation.x = -0.2;
    rig.leftLeg.rotation.x = s * 0.85;
    rig.rightLeg.rotation.x = -s * 0.85;
    rig.leftKnee.rotation.x = 0.2 + Math.max(0, c) * 1.1;
    rig.rightKnee.rotation.x = 0.2 + Math.max(0, -c) * 1.1;
    rig.leftArm.rotation.x = -s * 0.85;
    rig.rightArm.rotation.x = s * 0.85;
    rig.leftElbow.rotation.x = -1.15;
    rig.rightElbow.rotation.x = -1.15;
  } else if (pose === 'walkPhone') {
    // Jalan santai sambil menatap ponsel di tangan kanan
    const s = Math.sin(t * 8.0);
    const c = Math.cos(t * 8.0);
    rig.body.position.y = Math.abs(s) * 0.045;
    rig.waist.rotation.x = 0.1;
    rig.waist.rotation.y = s * 0.07;
    rig.head.rotation.x = 0.3;
    rig.head.rotation.z = Math.sin(t * 1.5) * 0.03;
    rig.leftLeg.rotation.x = s * 0.45;
    rig.rightLeg.rotation.x = -s * 0.45;
    rig.leftKnee.rotation.x = Math.max(0, c) * 0.55;
    rig.rightKnee.rotation.x = Math.max(0, -c) * 0.55;
    rig.leftArm.rotation.x = -s * 0.3;
    rig.leftElbow.rotation.x = -0.3;
    rig.rightArm.rotation.set(-0.85, 0, 0.28);
    rig.rightElbow.rotation.x = -1.35 + Math.sin(t * 1.5) * 0.03;
  } else if (pose === 'ride') {
    // Duduk di atas motor/scooter: condong sedikit ke depan, tangan ke stang
    const bob = Math.sin(t * 10.0) * 0.008;
    rig.body.position.y = -0.12 + bob;
    rig.waist.rotation.x = 0.18;
    rig.waist.rotation.z = Math.sin(t * 2.5) * 0.025;
    rig.head.rotation.x = -0.06 + Math.sin(t * 1.8) * 0.018;
    rig.leftLeg.rotation.x = -1.3;
    rig.rightLeg.rotation.x = -1.3;
    rig.leftKnee.rotation.x = 1.3;
    rig.rightKnee.rotation.x = 1.3;
    rig.leftArm.rotation.set(-0.85, 0, 0.1);
    rig.rightArm.rotation.set(-0.85, 0, -0.1);
    rig.leftElbow.rotation.x = -0.35;
    rig.rightElbow.rotation.x = -0.35;
  } else if (pose === 'drive') {
    // Duduk menyetir di mobil terbuka: badan sedikit condong, tangan ke setir.
    const vib = Math.sin(t * 9.0) * 0.006;
    rig.body.position.y = -0.12 + vib;
    rig.waist.rotation.x = 0.12;
    rig.waist.rotation.z = Math.sin(t * 2.2) * 0.02;
    rig.head.rotation.x = -0.04 + Math.sin(t * 2.0) * 0.012;
    rig.head.rotation.y = Math.sin(t * 1.4) * 0.05;
    rig.leftLeg.rotation.x = -1.3;
    rig.rightLeg.rotation.x = -1.3;
    rig.leftKnee.rotation.x = 1.3;
    rig.rightKnee.rotation.x = 1.3;
    rig.leftArm.rotation.set(-1.08, 0, -0.32);
    rig.rightArm.rotation.set(-1.08, 0, 0.32);
    rig.leftElbow.rotation.x = -0.25;
    rig.rightElbow.rotation.x = -0.25;
  } else if (pose === 'talk') {
    const g = Math.sin(t * 6.5);
    rig.waist.rotation.x = 0.05 + Math.abs(g) * 0.04;
    rig.waist.rotation.y = Math.sin(t * 3.2) * 0.08;
    rig.head.rotation.z = Math.sin(t * 4.5) * 0.06;
    rig.rightArm.rotation.x = -0.65 + g * 0.22;
    rig.rightElbow.rotation.x = -0.85 - Math.abs(g) * 0.35;
    rig.leftArm.rotation.x = -0.2;
    rig.leftElbow.rotation.x = -0.45;
  } else if (pose === 'shock') {
    rig.body.position.y = Math.abs(Math.sin(t * 11.0)) * 0.06;
    rig.waist.rotation.x = -0.18; // condong ke belakang kaget
    rig.head.rotation.x = -0.12;
    rig.leftArm.rotation.set(-2.0, 0, 0.35);
    rig.rightArm.rotation.set(-2.0, 0, -0.35);
    rig.leftElbow.rotation.x = -0.65;
    rig.rightElbow.rotation.x = -0.65;
    rig.leftKnee.rotation.x = 0.25;
    rig.rightKnee.rotation.x = 0.25;
  } else if (pose === 'wave') {
    rig.waist.rotation.z = -0.06;
    rig.head.rotation.z = 0.08;
    rig.rightArm.rotation.set(-0.2, 0, -2.25);
    rig.rightElbow.rotation.set(-0.35, 0, Math.sin(t * 11.0) * 0.35);
    rig.leftElbow.rotation.x = -0.2;
  } else if (pose === 'sit') {
    rig.body.position.y = -0.36;
    rig.waist.rotation.x = 0.08;
    rig.leftLeg.rotation.x = -1.45;
    rig.rightLeg.rotation.x = -1.45;
    rig.leftKnee.rotation.x = 1.45;
    rig.rightKnee.rotation.x = 1.45;
    rig.leftElbow.rotation.x = -0.55;
    rig.rightElbow.rotation.x = -0.55;
  } else if (pose === 'type') {
    // Duduk membungkuk lelah: tangan kanan mengetik, tangan kiri menopang dagu
    const tap = Math.sin(t * 12.0);
    const breath = Math.sin(t * 1.6);
    rig.body.position.y = -0.36;
    rig.waist.rotation.x = 0.28 + breath * 0.025;
    rig.waist.rotation.z = -0.04;
    rig.head.rotation.x = 0.2 + Math.sin(t * 1.6 + 0.5) * 0.035;
    rig.head.rotation.z = -0.1;
    rig.leftLeg.rotation.x = -1.45;
    rig.rightLeg.rotation.x = -1.45;
    rig.leftKnee.rotation.x = 1.45;
    rig.rightKnee.rotation.x = 1.45;
    // Tangan kiri (sisi +X) menopang pipi
    rig.leftArm.rotation.set(-1.0, 0, 0.06);
    rig.leftElbow.rotation.x = -1.95 + Math.sin(t * 1.3) * 0.04;
    // Tangan kanan (sisi -X) mengetik di laptop
    rig.rightArm.rotation.set(-1.05, 0, 0.16);
    rig.rightElbow.rotation.x = -0.75 + tap * 0.16;
  } else if (pose === 'sitLean') {
    // Duduk menyender santai ke kursi
    rig.body.position.y = -0.36;
    rig.waist.rotation.x = -0.34;
    rig.head.rotation.x = 0.12 + Math.sin(t * 1.4) * 0.03;
    rig.head.rotation.y = Math.sin(t * 0.6) * 0.06;
    rig.leftLeg.rotation.x = -1.45;
    rig.rightLeg.rotation.x = -1.52;
    rig.leftKnee.rotation.x = 1.25;
    rig.rightKnee.rotation.x = 1.32;
    rig.leftArm.rotation.set(-0.25, 0, 0.1);
    rig.rightArm.rotation.set(-0.25, 0, -0.1);
    rig.leftElbow.rotation.x = -0.75;
    rig.rightElbow.rotation.x = -0.75;
  } else if (pose === 'shy') {
    // Berdiri malu-malu: goyang halus, tangan dikatupkan di depan
    const sway = Math.sin(t * 2.2);
    rig.body.position.y = Math.sin(t * 3.0) * 0.012;
    rig.waist.rotation.x = 0.06;
    rig.waist.rotation.z = sway * 0.035;
    rig.head.rotation.x = 0.1;
    rig.head.rotation.z = -sway * 0.05;
    rig.leftArm.rotation.set(-0.3, 0, -0.24);
    rig.rightArm.rotation.set(-0.3, 0, 0.24);
    rig.leftElbow.rotation.x = -1.15;
    rig.rightElbow.rotation.x = -1.15;
  } else if (pose === 'startled') {
    // Berdiri kaget: badan sedikit mundur, kedua tangan terangkat dekat pipi
    const jitter = Math.sin(t * 9.0) * 0.012;
    rig.body.position.y = Math.abs(Math.sin(t * 5.0)) * 0.02;
    rig.waist.rotation.x = -0.14;
    rig.waist.rotation.z = jitter;
    rig.head.rotation.x = -0.1;
    rig.leftArm.rotation.set(-0.55, 0, 0.5 + jitter);
    rig.rightArm.rotation.set(-0.55, 0, -0.5 - jitter);
    rig.leftElbow.rotation.x = -2.05;
    rig.rightElbow.rotation.x = -2.05;
    rig.leftLeg.rotation.x = -0.12;
    rig.rightLeg.rotation.x = 0.08;
    rig.leftKnee.rotation.x = 0.2;
    rig.rightKnee.rotation.x = 0.2;
  } else if (pose === 'slump') {
    // Duduk ambruk: dahi/kepala terkulai ke meja, napas pelan
    const breath = Math.sin(t * 1.2);
    rig.body.position.y = -0.36;
    rig.waist.rotation.x = 0.95 + breath * 0.02;
    rig.waist.rotation.z = -0.05;
    rig.head.rotation.x = 0.25;
    rig.head.rotation.z = -0.08;
    rig.leftLeg.rotation.x = -1.45;
    rig.rightLeg.rotation.x = -1.45;
    rig.leftKnee.rotation.x = 1.45;
    rig.rightKnee.rotation.x = 1.45;
    rig.leftArm.rotation.set(-1.05, 0, 0.12);
    rig.rightArm.rotation.set(-1.05, 0, -0.12);
    rig.leftElbow.rotation.x = -0.25;
    rig.rightElbow.rotation.x = -0.25;
  } else if (pose === 'facepalm') {
    // Duduk menutup dahi dengan tangan kanan, kepala menunduk pelan
    const sigh = Math.sin(t * 1.5);
    rig.body.position.y = -0.36;
    rig.waist.rotation.x = 0.22;
    rig.waist.rotation.z = 0.03;
    rig.head.rotation.x = 0.26 + sigh * 0.02;
    rig.head.rotation.z = -0.08;
    rig.leftLeg.rotation.x = -1.45;
    rig.rightLeg.rotation.x = -1.45;
    rig.leftKnee.rotation.x = 1.45;
    rig.rightKnee.rotation.x = 1.45;
    rig.leftArm.rotation.set(-0.35, 0, 0.1);
    rig.leftElbow.rotation.x = -0.9;
    rig.rightArm.rotation.set(-2.0, 0, 0.6);
    rig.rightElbow.rotation.x = -1.5;
  } else if (pose === 'think') {
    // Berdiri berpikir: tangan kanan ke dagu, tangan kiri melipat di depan
    const sway = Math.sin(t * 1.4);
    rig.body.position.y = Math.sin(t * 2.4) * 0.012;
    rig.waist.rotation.x = 0.05;
    rig.waist.rotation.z = sway * 0.025;
    rig.head.rotation.x = 0.08;
    rig.head.rotation.z = sway * 0.05;
    rig.rightArm.rotation.set(-0.95, 0, 0.7);
    rig.rightElbow.rotation.x = -1.75;
    rig.leftArm.rotation.set(-0.35, 0, -0.32);
    rig.leftElbow.rotation.x = -1.35;
  } else if (pose === 'point') {
    // Berdiri menunjuk ke depan dengan tangan kanan
    const jab = Math.sin(t * 5.0) * 0.04;
    rig.body.position.y = Math.abs(Math.sin(t * 2.5)) * 0.012;
    rig.waist.rotation.x = 0.08;
    rig.head.rotation.x = 0.05;
    rig.head.rotation.y = -0.25;
    rig.rightArm.rotation.set(-1.1 - jab, 0, -0.8);
    rig.rightElbow.rotation.x = -0.1;
    rig.leftArm.rotation.set(-0.15, 0, 0.16);
    rig.leftElbow.rotation.x = -0.55;
    rig.leftLeg.rotation.x = -0.08;
    rig.rightLeg.rotation.x = 0.08;
  } else if (pose === 'cheer') {
    // Berdiri merayakan: kedua tangan ke atas sambil memantul
    const bounce = Math.abs(Math.sin(t * 6.0));
    rig.body.position.y = bounce * 0.085;
    rig.waist.rotation.x = -0.08;
    rig.head.rotation.x = -0.12;
    rig.head.rotation.z = Math.sin(t * 3.0) * 0.06;
    rig.leftArm.rotation.set(-2.7, 0, 0.25);
    rig.rightArm.rotation.set(-2.7, 0, -0.25);
    rig.leftElbow.rotation.x = -0.25;
    rig.rightElbow.rotation.x = -0.25;
    rig.leftKnee.rotation.x = 0.28 * bounce;
    rig.rightKnee.rotation.x = 0.28 * bounce;
    rig.leftLeg.rotation.x = -0.12 * bounce;
    rig.rightLeg.rotation.x = -0.12 * bounce;
  } else if (pose === 'panic') {
    // Berdiri panik: tangan mengibas cepat, badan bergoyang, kaki jalan di tempat
    const j = Math.sin(t * 14.0);
    const step = Math.sin(t * 12.0);
    rig.body.position.y = Math.abs(Math.sin(t * 12.0)) * 0.04;
    rig.waist.rotation.x = 0.12;
    rig.waist.rotation.z = j * 0.06;
    rig.head.rotation.x = -0.05;
    rig.head.rotation.y = j * 0.15;
    rig.leftArm.rotation.set(-0.9, 0, 0.55 + j * 0.2);
    rig.rightArm.rotation.set(-0.9, 0, -0.55 + j * 0.2);
    rig.leftElbow.rotation.x = -1.9;
    rig.rightElbow.rotation.x = -1.9;
    rig.leftLeg.rotation.x = step * 0.2;
    rig.rightLeg.rotation.x = -step * 0.2;
    rig.leftKnee.rotation.x = Math.max(0, Math.cos(t * 12.0)) * 0.35;
    rig.rightKnee.rotation.x = Math.max(0, -Math.cos(t * 12.0)) * 0.35;
  } else if (pose === 'guard') {
    // Kuda-kuda tinju: kaki kiri depan, lutut tekuk, kedua kepalan di depan dagu.
    const b = Math.sin(t * 5.2);
    rig.body.position.y = -0.07 + b * 0.018;
    rig.waist.rotation.x = 0.12;
    rig.waist.rotation.y = Math.sin(t * 2.6) * 0.08;
    rig.waist.rotation.z = Math.sin(t * 2.6) * 0.03;
    rig.head.rotation.x = 0.05;
    rig.leftArm.rotation.set(-0.95, 0, -0.32);
    rig.rightArm.rotation.set(-0.95, 0, 0.32);
    rig.leftElbow.rotation.x = -2.05;
    rig.rightElbow.rotation.x = -2.05;
    rig.leftLeg.rotation.x = -0.22;
    rig.rightLeg.rotation.x = 0.18;
    rig.leftKnee.rotation.x = 0.42;
    rig.rightKnee.rotation.x = 0.36;
  } else if (pose === 'jab') {
    // Jab kiri cepat (puncak ~0,16 dtk lalu kembali ke guard).
    const p = Math.sin(Math.min(1, t / 0.34) * Math.PI);
    rig.body.position.y = -0.07 + 0.03 * p;
    rig.waist.rotation.x = 0.12 + 0.16 * p;
    rig.waist.rotation.y = -0.3 * p;
    rig.head.rotation.x = 0.05;
    rig.leftArm.rotation.set(-0.95 - 0.55 * p, 0, -0.32 + 0.26 * p);
    rig.leftElbow.rotation.x = -2.05 + 1.97 * p;
    rig.rightArm.rotation.set(-0.95, 0, 0.32);
    rig.rightElbow.rotation.x = -2.05;
    rig.leftLeg.rotation.x = -0.22;
    rig.rightLeg.rotation.x = 0.18;
    rig.leftKnee.rotation.x = 0.42;
    rig.rightKnee.rotation.x = 0.36;
  } else if (pose === 'cross') {
    // Cross kanan: pinggang memutar, bahu kanan maju, lengan kanan lurus.
    const p = Math.sin(Math.min(1, t / 0.36) * Math.PI);
    rig.body.position.y = -0.07 + 0.035 * p;
    rig.waist.rotation.x = 0.12 + 0.2 * p;
    rig.waist.rotation.y = 0.38 * p;
    rig.waist.rotation.z = -0.06 * p;
    rig.head.rotation.x = 0.05;
    rig.rightArm.rotation.set(-0.95 - 0.55 * p, 0, 0.32 - 0.28 * p);
    rig.rightElbow.rotation.x = -2.05 + 1.97 * p;
    rig.leftArm.rotation.set(-0.95, 0, -0.32);
    rig.leftElbow.rotation.x = -2.05;
    rig.leftLeg.rotation.x = -0.22;
    rig.rightLeg.rotation.x = 0.18 + 0.28 * p;
    rig.leftKnee.rotation.x = 0.42;
    rig.rightKnee.rotation.x = 0.36 + 0.12 * p;
  } else if (pose === 'hook') {
    // Hook kanan melingkar: lengan kanan terbuka ke samping lalu pinggang memutar.
    const p = Math.sin(Math.min(1, t / 0.42) * Math.PI);
    rig.body.position.y = -0.07 + 0.02 * p;
    rig.waist.rotation.x = 0.12 + 0.12 * p;
    rig.waist.rotation.y = -0.55 + 1.05 * p;
    rig.waist.rotation.z = -0.05 * p;
    rig.head.rotation.x = 0.05;
    rig.head.rotation.y = 0.3 - 0.6 * p;
    // Lengan kanan terangkat horizontal ke samping, lalu pinggang memutar melingkar.
    rig.rightArm.rotation.set(-0.25, 0, -1.38 - 0.12 * p);
    rig.rightElbow.rotation.x = -1.35 + 1.2 * p;
    rig.leftArm.rotation.set(-0.95, 0, -0.32);
    rig.leftElbow.rotation.x = -2.05;
    rig.leftLeg.rotation.x = -0.22;
    rig.rightLeg.rotation.x = 0.18;
    rig.leftKnee.rotation.x = 0.42;
    rig.rightKnee.rotation.x = 0.36;
  } else if (pose === 'kick') {
    // Tendangan depan kanan: kaki kanan lurus ke depan, badan condong ke belakang.
    const p = Math.sin(Math.min(1, t / 0.46) * Math.PI);
    rig.body.position.y = -0.05 + 0.05 * p;
    rig.waist.rotation.x = 0.05 - 0.38 * p;
    rig.waist.rotation.y = -0.15 * p;
    rig.head.rotation.x = 0.05;
    rig.rightLeg.rotation.x = 0.18 - 1.95 * p;
    rig.rightKnee.rotation.x = 0.36 - 0.3 * p;
    rig.leftLeg.rotation.x = -0.22 - 0.05 * p;
    rig.leftKnee.rotation.x = 0.42 + 0.1 * p;
    // Lengan kiri ditarik ke belakang, lengan kanan menjaga dagu agar tendangan terbaca jelas.
    rig.leftArm.rotation.set(0.45, 0, -0.25);
    rig.leftElbow.rotation.x = -0.5;
    rig.rightArm.rotation.set(-0.75, 0, 0.45);
    rig.rightElbow.rotation.x = -1.8;
  } else if (pose === 'block') {
    // Tangkisan: badan merunduk, dua lengan menutup wajah.
    const b = Math.sin(t * 6.0) * 0.012;
    rig.body.position.y = -0.11 + b;
    rig.waist.rotation.x = 0.2;
    rig.head.rotation.x = 0.16;
    rig.leftArm.rotation.set(-1.25, 0, -0.45);
    rig.rightArm.rotation.set(-1.25, 0, 0.45);
    rig.leftElbow.rotation.x = -2.3;
    rig.rightElbow.rotation.x = -2.3;
    rig.leftLeg.rotation.x = -0.28;
    rig.rightLeg.rotation.x = 0.22;
    rig.leftKnee.rotation.x = 0.52;
    rig.rightKnee.rotation.x = 0.46;
  } else if (pose === 'hit') {
    // Kena pukulan: badan tersentak ke belakang lalu bergetar.
    const k = Math.min(1, t / 0.1);
    const wob = Math.sin(t * 26) * 0.04 * (1 - Math.min(1, t / 0.5));
    rig.body.position.y = -0.04 + wob * 0.4;
    rig.waist.rotation.x = 0.12 - 0.5 * k + wob;
    rig.waist.rotation.z = 0.12 * k;
    rig.head.rotation.x = -0.38 * k;
    rig.head.rotation.z = 0.22 * k;
    rig.leftArm.rotation.set(-1.1 - 0.3 * k, 0, -0.55 - 0.5 * k);
    rig.rightArm.rotation.set(-1.1 - 0.3 * k, 0, 0.55 + 0.5 * k);
    rig.leftElbow.rotation.x = -1.8 + 0.7 * k;
    rig.rightElbow.rotation.x = -1.8 + 0.7 * k;
    rig.leftLeg.rotation.x = -0.1 + 0.35 * k;
    rig.rightLeg.rotation.x = 0.25 + 0.3 * k;
    rig.leftKnee.rotation.x = 0.4;
    rig.rightKnee.rotation.x = 0.4;
  } else if (pose === 'ko') {
    // Tergeletak telentang (root diputar -π/2 oleh scene): tangan dan kaki terkulai.
    const breath = Math.sin(t * 1.5) * 0.01;
    rig.body.position.y = breath;
    rig.waist.rotation.z = 0.05;
    rig.head.rotation.x = 0.05;
    rig.head.rotation.z = 0.15;
    rig.leftArm.rotation.set(-0.15, 0, 1.35);
    rig.rightArm.rotation.set(-0.2, 0, -1.3);
    rig.leftElbow.rotation.x = -0.35;
    rig.rightElbow.rotation.x = -0.5;
    rig.leftLeg.rotation.x = -0.25;
    rig.rightLeg.rotation.x = 0.22;
    rig.leftKnee.rotation.x = 0.5;
    rig.rightKnee.rotation.x = 0.25;
  } else if (pose === 'sitEdge') {
    // Duduk di tepi atap/undakan setinggi y = 0 (root di y = 0): pinggul rendah,
    // kedua kaki menggantung dan berayun pelan, tangan bertumpu di sisi badan.
    const swing = Math.sin(t * 1.45);
    const breath = Math.sin(t * 1.5);
    const sway = Math.sin(t * 0.7);
    rig.body.position.y = -0.67 + breath * 0.008;
    rig.waist.rotation.x = 0.11 + breath * 0.015;
    rig.waist.rotation.y = Math.sin(t * 0.45) * 0.04;
    rig.waist.rotation.z = 0.03 + sway * 0.012;
    rig.head.rotation.x = 0.19 + Math.sin(t * 0.8) * 0.02 - (swing > 0.92 ? 0.08 : 0);
    rig.head.rotation.y = Math.sin(t * 0.4) * 0.09;
    rig.head.rotation.z = 0.04 * sway;
    rig.leftLeg.rotation.x = -1.42;
    rig.rightLeg.rotation.x = -1.42;
    rig.leftKnee.rotation.x = 1.12 + swing * 0.16;
    rig.rightKnee.rotation.x = 1.12 - swing * 0.16;
    rig.leftArm.rotation.set(0.14, 0, 0.3);
    rig.rightArm.rotation.set(0.14, 0, -0.3);
    rig.leftElbow.rotation.x = -0.18;
    rig.rightElbow.rotation.x = -0.18;
  } else if (pose === 'leanWall') {
    // Bersandar di dinding (punggung ke arah -Z lokal), tangan longgar di samping,
    // kepala menunduk pelan, napas berat.
    const breath = Math.sin(t * 1.25);
    const sway = Math.sin(t * 0.55);
    rig.body.position.y = -0.05 + breath * 0.012;
    rig.waist.rotation.x = -0.14 + breath * 0.012;
    rig.waist.rotation.y = sway * 0.04;
    rig.waist.rotation.z = 0.05;
    rig.head.rotation.x = 0.25 + Math.sin(t * 0.7) * 0.03;
    rig.head.rotation.y = sway * 0.07;
    rig.head.rotation.z = -0.04;
    rig.leftLeg.rotation.x = -0.17;
    rig.rightLeg.rotation.x = 0.12;
    rig.leftKnee.rotation.x = 0.25 + Math.max(0, breath) * 0.02;
    rig.rightKnee.rotation.x = 0.12;
    rig.leftArm.rotation.set(-0.05, 0, 0.14);
    rig.rightArm.rotation.set(-0.12, 0, -0.1);
    rig.leftElbow.rotation.x = -0.35;
    rig.rightElbow.rotation.x = -0.45;
  } else if (pose === 'lookUp') {
    // Berdiri terpesona menatap langit: badan rileks, satu tangan setengah terangkat.
    const breath = Math.sin(t * 1.8);
    const sway = Math.sin(t * 0.8);
    rig.body.position.y = breath * 0.02;
    rig.waist.rotation.x = -0.06;
    rig.waist.rotation.y = sway * 0.05;
    rig.waist.rotation.z = 0.02 * sway;
    rig.head.rotation.x = -0.34 + Math.sin(t * 1.1) * 0.025;
    rig.head.rotation.y = Math.sin(t * 0.6) * 0.1;
    rig.head.rotation.z = 0.05 + sway * 0.02;
    rig.leftArm.rotation.set(0.16, 0, 0.24);
    rig.leftElbow.rotation.x = -0.32;
    rig.rightArm.rotation.set(-0.82, 0, -0.4);
    rig.rightElbow.rotation.x = -0.55 + Math.sin(t * 1.3) * 0.05;
    rig.leftLeg.rotation.x = -0.05;
    rig.rightLeg.rotation.x = 0.08;
    rig.leftKnee.rotation.x = 0.14;
    rig.rightKnee.rotation.x = 0.08;
  } else if (pose === 'kneelGrieve') {
    // Berlutut di tanah (lutut menapak y = 0, betis ke belakang), badan condong,
    // kepala menunduk, kedua tangan bertumpu di paha; sedikit bergetar saat menangis.
    const breath = Math.sin(t * 1.5);
    const tremble = Math.sin(t * 7.2) * (0.5 + 0.5 * Math.sin(t * 0.9)) * 0.012;
    rig.body.position.y = -0.37 + breath * 0.008;
    rig.waist.rotation.x = 0.3 + breath * 0.025;
    rig.waist.rotation.z = tremble * 0.6;
    rig.head.rotation.x = 0.34 + Math.sin(t * 0.8) * 0.04 + tremble * 1.5;
    rig.head.rotation.z = Math.sin(t * 0.5) * 0.05;
    rig.leftLeg.rotation.x = -0.08;
    rig.rightLeg.rotation.x = -0.08;
    rig.leftKnee.rotation.x = 1.62;
    rig.rightKnee.rotation.x = 1.62;
    rig.leftArm.rotation.set(-0.32, 0, -0.14);
    rig.rightArm.rotation.set(-0.32, 0, 0.14);
    rig.leftElbow.rotation.x = -0.72 + breath * 0.04;
    rig.rightElbow.rotation.x = -0.72 + breath * 0.04;
  } else if (pose === 'kneelRise') {
    // Transisi berdiri dari berlutut: satu lutut masih menapak, badan condong ke depan.
    const breath = Math.sin(t * 2.2);
    rig.body.position.y = -0.25 + breath * 0.008;
    rig.waist.rotation.x = 0.42;
    rig.head.rotation.x = 0.02;
    rig.leftLeg.rotation.x = -0.9;
    rig.rightLeg.rotation.x = 0.3;
    rig.leftKnee.rotation.x = 1.5;
    rig.rightKnee.rotation.x = 0.55;
    rig.leftArm.rotation.set(-0.65, 0, -0.22);
    rig.leftElbow.rotation.x = -1.1;
    rig.rightArm.rotation.set(-0.5, 0, 0.22);
    rig.rightElbow.rotation.x = -0.85;
  } else if (pose === 'kneelWipe') {
    // Berlutut, lengan kanan mengusap air mata; kepala sedikit terangkat.
    const breath = Math.sin(t * 1.7);
    const wipe = Math.sin(t * 3.6);
    rig.body.position.y = -0.37 + breath * 0.008;
    rig.waist.rotation.x = 0.22 + breath * 0.02;
    rig.waist.rotation.z = Math.sin(t * 0.6) * 0.025;
    rig.head.rotation.x = 0.16 + Math.sin(t * 1.1) * 0.03;
    rig.head.rotation.z = -0.06;
    rig.leftLeg.rotation.x = -0.08;
    rig.rightLeg.rotation.x = -0.08;
    rig.leftKnee.rotation.x = 1.62;
    rig.rightKnee.rotation.x = 1.62;
    rig.leftArm.rotation.set(-0.32, 0, -0.14);
    rig.leftElbow.rotation.x = -0.72 + breath * 0.04;
    rig.rightArm.rotation.set(-1.95, 0, 0.22 + wipe * 0.16);
    rig.rightElbow.rotation.x = -1.85;
  } else if (pose === 'confront') {
    // Berdiri membungkuk ke depan, kedua tangan mencengkeram (marah, menahan tangis).
    const tremble = Math.sin(t * 9.0) * 0.018;
    rig.body.position.y = Math.abs(Math.sin(t * 4.5)) * 0.012;
    rig.waist.rotation.x = 0.32 + tremble * 0.3;
    rig.waist.rotation.z = tremble;
    rig.head.rotation.x = -0.06 + Math.sin(t * 2.0) * 0.02;
    rig.head.rotation.y = Math.sin(t * 3.0) * 0.03;
    rig.leftArm.rotation.set(-1.48, 0, -0.18);
    rig.rightArm.rotation.set(-1.48, 0, 0.18);
    rig.leftElbow.rotation.x = -1.02 + tremble * 1.5;
    rig.rightElbow.rotation.x = -1.02 - tremble * 1.5;
    rig.leftLeg.rotation.x = -0.12;
    rig.rightLeg.rotation.x = 0.14;
    rig.leftKnee.rotation.x = 0.28;
    rig.rightKnee.rotation.x = 0.22;
  } else if (pose === 'peek') {
    // Mengintip dari balik pohon: badan agak membungkuk, kepala miring, tangan menapak.
    const sway = Math.sin(t * 1.8);
    rig.body.position.y = -0.04 + Math.sin(t * 3.0) * 0.012;
    rig.waist.rotation.x = 0.24;
    rig.waist.rotation.y = 0.3;
    rig.head.rotation.x = 0.02;
    rig.head.rotation.y = -0.32;
    rig.head.rotation.z = 0.16 + sway * 0.05;
    rig.leftArm.rotation.set(-1.1, 0, 0.35);
    rig.leftElbow.rotation.x = -1.25;
    rig.rightArm.rotation.set(-0.55, 0, -0.22);
    rig.rightElbow.rotation.x = -0.8;
    rig.leftLeg.rotation.x = -0.18;
    rig.rightLeg.rotation.x = 0.16;
    rig.leftKnee.rotation.x = 0.32;
    rig.rightKnee.rotation.x = 0.26;
  } else if (pose === 'holdUmbrella') {
    // Jalan santai sambil memegang payung di tangan kiri (sisi +X), condong ke diri sendiri.
    const s = Math.sin(t * 8.0);
    const c = Math.cos(t * 8.0);
    rig.body.position.y = Math.abs(s) * 0.045;
    rig.waist.rotation.x = 0.07;
    rig.waist.rotation.y = s * 0.07;
    rig.head.rotation.x = 0.04;
    rig.head.rotation.z = Math.sin(t * 1.5) * 0.03;
    rig.leftLeg.rotation.x = s * 0.45;
    rig.rightLeg.rotation.x = -s * 0.45;
    rig.leftKnee.rotation.x = Math.max(0, c) * 0.55;
    rig.rightKnee.rotation.x = Math.max(0, -c) * 0.55;
    rig.leftArm.rotation.set(-0.55, 0, 0.2);
    rig.leftElbow.rotation.x = -1.45;
    rig.rightArm.rotation.x = -s * 0.32;
    rig.rightElbow.rotation.x = -0.3;
  } else if (pose === 'holdUmbrellaIdle') {
    // Diam berdiri memegang payung di tangan kiri (sisi +X).
    const breath = Math.sin(t * 2.0);
    rig.body.position.y = breath * 0.012;
    rig.waist.rotation.x = 0.03 + breath * 0.01;
    rig.head.rotation.x = 0.04;
    rig.head.rotation.z = Math.sin(t * 1.2) * 0.025;
    rig.leftArm.rotation.set(-0.55, 0, 0.2);
    rig.leftElbow.rotation.x = -1.45;
    rig.rightArm.rotation.x = 0.04;
    rig.rightElbow.rotation.x = -0.25;
  } else if (pose === 'holdPhone') {
    // Duduk memegang ponsel dua tangan di depan dada, menunduk menatap layar.
    const breath = Math.sin(t * 2.2);
    rig.body.position.y = -0.36;
    rig.waist.rotation.x = 0.14 + breath * 0.01;
    rig.head.rotation.x = 0.28 + breath * 0.015;
    rig.leftLeg.rotation.x = -1.45;
    rig.rightLeg.rotation.x = -1.45;
    rig.leftKnee.rotation.x = 1.45;
    rig.rightKnee.rotation.x = 1.45;
    rig.leftArm.rotation.set(-0.3, 0, -0.55);
    rig.rightArm.rotation.set(-0.3, 0, 0.55);
    rig.leftElbow.rotation.x = -1.5;
    rig.rightElbow.rotation.x = -1.5;
  } else if (pose === 'coverMouth') {
    // Berdiri terharu: kedua tangan terangkat menutup mulut.
    const jitter = Math.sin(t * 4.5) * 0.008;
    rig.body.position.y = jitter;
    rig.waist.rotation.x = -0.04 + jitter * 0.3;
    rig.head.rotation.x = -0.04;
    rig.head.rotation.z = Math.sin(t * 2.0) * 0.025;
    rig.leftArm.rotation.set(-1.02, 0, -0.38);
    rig.rightArm.rotation.set(-1.02, 0, 0.38);
    rig.leftElbow.rotation.x = -1.95;
    rig.rightElbow.rotation.x = -1.95;
    rig.leftLeg.rotation.x = -0.06;
    rig.rightLeg.rotation.x = 0.06;
    rig.leftKnee.rotation.x = 0.12;
    rig.rightKnee.rotation.x = 0.12;
  } else if (pose === 'binoculars') {
    // Berdiri mengangkat teropong ke mata, kepala sedikit mendongak.
    const breath = Math.sin(t * 2.4);
    rig.body.position.y = breath * 0.02;
    rig.waist.rotation.x = -0.03 + breath * 0.015;
    rig.head.rotation.x = -0.16;
    rig.leftArm.rotation.set(-1.32, 0, -0.44);
    rig.rightArm.rotation.set(-1.32, 0, 0.44);
    rig.leftElbow.rotation.x = -1.92;
    rig.rightElbow.rotation.x = -1.92;
  } else if (pose === 'eatSandwich') {
    // Berdiri menggigit sandwich di tangan kanan.
    const bite = Math.sin(t * 4.5);
    rig.body.position.y = Math.sin(t * 2.5) * 0.015;
    rig.waist.rotation.x = 0.04;
    rig.head.rotation.x = 0.06 + bite * 0.02;
    rig.rightArm.rotation.set(-0.86 - bite * 0.03, 0, 0.52);
    rig.rightElbow.rotation.x = -2.02;
    rig.leftArm.rotation.set(-0.18, 0, 0.08);
    rig.leftElbow.rotation.x = -0.4;
  } else if (pose === 'offer') {
    // Menyodorkan sesuatu ke depan dengan tangan kanan, ekspresi tetap tenang.
    const breath = Math.sin(t * 2.2);
    rig.body.position.y = breath * 0.012;
    rig.waist.rotation.x = 0.03;
    rig.rightArm.rotation.set(-1.25, 0, 0.35);
    rig.rightElbow.rotation.x = -0.35;
    rig.leftArm.rotation.set(-0.05, 0, 0.08);
    rig.leftElbow.rotation.x = -0.4;
  }
}