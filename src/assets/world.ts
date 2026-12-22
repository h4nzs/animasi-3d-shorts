import * as THREE from 'three';

/** PRNG deterministik sederhana (pengganti Math.random). */
function createRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type RGB = [number, number, number];

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

/**
 * Membuat THREE.DataTexture 16x16 tajam (NearestFilter, tanpa mipmap).
 */
function makePixelTexture(
  painter: (x: number, y: number, rng: () => number) => RGB,
  seed: number,
): THREE.DataTexture {
  const size = 16;
  const data = new Uint8Array(size * size * 4);
  const rng = createRng(seed);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Origin baris DataTexture dari bawah ke atas, balik y agar intuitif (y=0 atas)
      const [r, g, b] = painter(x, size - 1 - y, rng);
      const idx = (y * size + x) * 4;
      data[idx] = clampByte(r);
      data[idx + 1] = clampByte(g);
      data[idx + 2] = clampByte(b);
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function jitter(base: RGB, rng: () => number, amount: number): RGB {
  const delta = (rng() * 2 - 1) * amount;
  return [base[0] + delta, base[1] + delta, base[2] + delta];
}

function createVoxelTextures() {
  const grassTop = makePixelTexture((_x, _y, rng) => {
    const r = rng();
    if (r < 0.2) return [72, 148, 56];
    if (r > 0.8) return [110, 186, 74];
    return jitter([90, 168, 62], rng, 14);
  }, 101);

  const dirt = makePixelTexture((_x, _y, rng) => {
    const r = rng();
    if (r < 0.14) return [102, 71, 46];
    if (r > 0.88) return [146, 108, 72];
    return jitter([126, 89, 57], rng, 14);
  }, 202);

  const grassSide = makePixelTexture((x, y, rng) => {
    // Fringe rumput bergerigi di bagian atas (y=0..4)
    const fringe = 3 + ((x * 7) % 3);
    if (y < fringe) {
      return jitter([92, 169, 64], rng, 16);
    }
    return jitter([126, 89, 57], rng, 14);
  }, 303);

  const stone = makePixelTexture((x, y, rng) => {
    // Sedikit garis retak horizontal tipis
    const stripe = (y === 5 || y === 11) && (x % 5 !== 0) ? -14 : 0;
    const base: RGB = [132 + stripe, 134 + stripe, 138 + stripe];
    return jitter(base, rng, 18);
  }, 404);

  const logSide = makePixelTexture((x, _y, rng) => {
    // Alur kulit kayu vertikal
    const ridge = x % 3 === 0 ? -18 : x % 3 === 1 ? 8 : 0;
    return jitter([110 + ridge, 78 + ridge * 0.7, 48 + ridge * 0.5], rng, 12);
  }, 505);

  const logTop = makePixelTexture((x, y, rng) => {
    const dist = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
    if (dist > 6.5) return jitter([98, 68, 42], rng, 10);
    if (Math.floor(dist) % 2 === 0) return jitter([176, 140, 92], rng, 10);
    return jitter([148, 114, 72], rng, 10);
  }, 606);

  const leaves = makePixelTexture((_x, _y, rng) => {
    const r = rng();
    if (r < 0.22) return [46, 112, 44];
    if (r > 0.8) return [86, 158, 62];
    return jitter([64, 136, 52], rng, 14);
  }, 707);

  return { grassTop, dirt, grassSide, stone, logSide, logTop, leaves };
}

export type VoxelWorld = {
  root: THREE.Group;
  clouds: THREE.Group;
  dispose: () => void;
};

export type WorldOptions = {
  /** Radius lantai rumput (default 6 -> ukuran 13x13 blok). */
  radius?: number;
  /** Menampilkan pohon balok di latar belakang. */
  withTrees?: boolean;
  /** Menampilkan awan kotak yang melayang pelan. */
  withClouds?: boolean;
};

function addTree(
  parent: THREE.Group,
  x: number,
  z: number,
  height: number,
  boxGeo: THREE.BoxGeometry,
  logMat: THREE.Material[],
  leavesMat: THREE.Material,
) {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);

  // Batang (mulai di atas rumput y = 0.5)
  for (let i = 0; i < height; i++) {
    const trunk = new THREE.Mesh(boxGeo, logMat);
    trunk.position.set(0, i + 0.5, 0);
    tree.add(trunk);
  }

  // Tajuk daun berlapis sederhana
  const topY = height;
  const leafLayers: { y: number; r: number }[] = [
    { y: topY - 1, r: 2 },
    { y: topY, r: 2 },
    { y: topY + 1, r: 1 },
  ];

  for (const layer of leafLayers) {
    for (let dx = -layer.r; dx <= layer.r; dx++) {
      for (let dz = -layer.r; dz <= layer.r; dz++) {
        // Pangkas sudut luar agar bentuk tajuk lebih alami
        if (Math.abs(dx) === layer.r && Math.abs(dz) === layer.r && layer.r >= 2) {
          continue;
        }
        const leaf = new THREE.Mesh(boxGeo, leavesMat);
        leaf.position.set(dx, layer.y + 0.5, dz);
        tree.add(leaf);
      }
    }
  }

  // Puncak daun paling atas
  const cap = new THREE.Mesh(boxGeo, leavesMat);
  cap.position.set(0, topY + 2.5, 0);
  tree.add(cap);

  parent.add(tree);
}

/**
 * Membangun dunia voxel 16x16 ringan dengan permukaan rumput tepat di y = 0.
 */
export function createVoxelWorld(options: WorldOptions = {}): VoxelWorld {
  const radius = options.radius ?? 6;
  const withTrees = options.withTrees ?? true;
  const withClouds = options.withClouds ?? true;

  const root = new THREE.Group();
  const clouds = new THREE.Group();
  root.add(clouds);

  const tex = createVoxelTextures();
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);

  // Urutan material BoxGeometry: [+X, -X, +Y (atas), -Y (bawah), +Z, -Z]
  const grassSideMat = new THREE.MeshLambertMaterial({ map: tex.grassSide });
  const grassTopMat = new THREE.MeshLambertMaterial({ map: tex.grassTop });
  const dirtMat = new THREE.MeshLambertMaterial({ map: tex.dirt });
  const stoneMat = new THREE.MeshLambertMaterial({ map: tex.stone });
  const logSideMat = new THREE.MeshLambertMaterial({ map: tex.logSide });
  const logTopMat = new THREE.MeshLambertMaterial({ map: tex.logTop });
  const leavesMat = new THREE.MeshLambertMaterial({ map: tex.leaves });
  const cloudMat = new THREE.MeshBasicMaterial({ color: '#F7FAFF' });

  const grassMats = [grassSideMat, grassSideMat, grassTopMat, dirtMat, grassSideMat, grassSideMat];
  const logMats = [logSideMat, logSideMat, logTopMat, logTopMat, logSideMat, logSideMat];

  const side = radius * 2 + 1;
  const floorCount = side * side;
  const dummy = new THREE.Object3D();

  // Lapisan 1: Rumput (permukaan atas tepat di y = 0 -> pusat blok di y = -0.5)
  const grassMesh = new THREE.InstancedMesh(boxGeo, grassMats, floorCount);
  // Lapisan 2: Tanah di bawah rumput (pusat di y = -1.5)
  const dirtMesh = new THREE.InstancedMesh(boxGeo, dirtMat, floorCount);
  // Lapisan 3: Batu paling bawah (pusat di y = -2.5)
  const stoneMesh = new THREE.InstancedMesh(boxGeo, stoneMat, floorCount);

  let idx = 0;
  for (let x = -radius; x <= radius; x++) {
    for (let z = -radius; z <= radius; z++) {
      dummy.position.set(x, -0.5, z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      grassMesh.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(x, -1.5, z);
      dummy.updateMatrix();
      dirtMesh.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(x, -2.5, z);
      dummy.updateMatrix();
      stoneMesh.setMatrixAt(idx, dummy.matrix);

      idx++;
    }
  }
  grassMesh.instanceMatrix.needsUpdate = true;
  dirtMesh.instanceMatrix.needsUpdate = true;
  stoneMesh.instanceMatrix.needsUpdate = true;
  root.add(grassMesh, dirtMesh, stoneMesh);

  // Beberapa gundukan batu hiasan di latar belakang
  const rockCoords: [number, number, number][] = [
    [-4, 0.5, -3],
    [-3, 0.5, -4],
    [4, 0.5, -2],
    [4, 1.5, -3],
  ];
  const rockMesh = new THREE.InstancedMesh(boxGeo, stoneMat, rockCoords.length);
  rockCoords.forEach(([rx, ry, rz], i) => {
    dummy.position.set(rx, ry, rz);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    rockMesh.setMatrixAt(i, dummy.matrix);
  });
  rockMesh.instanceMatrix.needsUpdate = true;
  root.add(rockMesh);

  // Pohon balok di latar belakang (jauh dari pusat panggung karakter)
  if (withTrees) {
    addTree(root, -4, -4, 4, boxGeo, logMats, leavesMat);
    addTree(root, 4, -4, 5, boxGeo, logMats, leavesMat);
  }

  // Awan kotak datar melayang (Ringan: MeshBasicMaterial)
  if (withClouds) {
    const cloudDefs = [
      { x: -3.5, y: 7.2, z: -7.5, w: 3.6, d: 2.0 },
      { x: 2.8, y: 8.1, z: -8.5, w: 4.4, d: 2.2 },
      { x: -0.2, y: 9.0, z: -10.0, w: 3.0, d: 1.8 },
    ];
    const cloudMesh = new THREE.InstancedMesh(boxGeo, cloudMat, cloudDefs.length);
    cloudDefs.forEach((c, i) => {
      dummy.position.set(c.x, c.y, c.z);
      dummy.scale.set(c.w, 0.55, c.d);
      dummy.updateMatrix();
      cloudMesh.setMatrixAt(i, dummy.matrix);
    });
    cloudMesh.instanceMatrix.needsUpdate = true;
    clouds.add(cloudMesh);
  }

  const dispose = () => {
    boxGeo.dispose();
    Object.values(tex).forEach((t) => t.dispose());
    grassSideMat.dispose();
    grassTopMat.dispose();
    dirtMat.dispose();
    stoneMat.dispose();
    logSideMat.dispose();
    logTopMat.dispose();
    leavesMat.dispose();
    cloudMat.dispose();
  };

  return { root, clouds, dispose };
}

/**
 * Menggerakkan awan pelan secara deterministik berbasis frame.
 */
export function animateClouds(world: VoxelWorld, frame: number, fps: number, speed = 0.25) {
  const t = frame / fps;
  world.clouds.position.x = Math.sin(t * speed) * 0.9;
}
