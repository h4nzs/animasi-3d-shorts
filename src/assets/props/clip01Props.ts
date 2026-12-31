import * as THREE from 'three';

const lambert = (color: string, opts: THREE.MeshLambertMaterialParameters = {}) =>
  new THREE.MeshLambertMaterial({ color, ...opts });
const basic = (color: string, opts: THREE.MeshBasicMaterialParameters = {}) =>
  new THREE.MeshBasicMaterial({ color, ...opts });

function disposeGroup(root: THREE.Object3D) {
  const geos = new Set<THREE.BufferGeometry>();
  const mats = new Set<THREE.Material>();
  root.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      geos.add(o.geometry);
      const material = o.material as THREE.Material | THREE.Material[];
      if (Array.isArray(material)) material.forEach((m) => mats.add(m));
      else mats.add(material);
    }
  });
  geos.forEach((g) => g.dispose());
  mats.forEach((m) => m.dispose());
}

function box(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  rx = 0,
  ry = 0,
  rz = 0,
) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  parent.add(mesh);
  return mesh;
}

function createWingGeometry(points: [number, number][], thickness: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) shape.lineTo(points[i][0], points[i][1]);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
  geo.rotateX(Math.PI / 2);
  geo.translate(0, thickness / 2, 0);
  geo.computeVertexNormals();
  return geo;
}

export type FighterJetOptions = {
  body?: string;
  accent?: string;
  glass?: string;
};

export type FighterJet = {
  group: THREE.Group;
  flames: THREE.Mesh[];
  dispose: () => void;
};

/**
 * Jet tempur low-poly orisinal, hidung menghadap -Z (kamera di +Z melihat ekor).
 * Origin di tengah badan; ekor +Z, sayap di ±X.
 */
export function createFighterJet(options: FighterJetOptions = {}): FighterJet {
  const body = options.body ?? '#DC2626';
  const accent = options.accent ?? '#F8FAFC';
  const glass = options.glass ?? '#38BDF8';

  const group = new THREE.Group();
  const bodyMat = lambert(body);
  const accentMat = lambert(accent);
  const darkMat = lambert('#1E293B');
  const metalMat = lambert('#94A3B8');
  const glassMat = lambert(glass, { transparent: true, opacity: 0.88 });
  const flameOuterMat = basic('#FB923C');
  const flameCoreMat = basic('#FEF08A');

  // Badan utama
  box(group, 0.42, 0.34, 2.1, bodyMat, 0, 0, 0.18);

  // Hidung kerucut (mengarah -Z)
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.92, 4), bodyMat);
  nose.rotation.set(-Math.PI / 2, Math.PI / 4, 0);
  nose.position.set(0, 0, -1.33);
  group.add(nose);

  const noseTip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.32, 4), accentMat);
  noseTip.rotation.set(-Math.PI / 2, Math.PI / 4, 0);
  noseTip.position.set(0, 0, -1.83);
  group.add(noseTip);

  // Kanopi kokpit + kepala pilot kecil
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), glassMat);
  canopy.scale.set(0.86, 0.82, 1.7);
  canopy.position.set(0, 0.21, -0.5);
  group.add(canopy);
  const pilotHead = new THREE.Mesh(new THREE.SphereGeometry(0.075, 7, 5), lambert('#F5C6AE'));
  pilotHead.position.set(0, 0.27, -0.5);
  group.add(pilotHead);
  const pilotHelmet = new THREE.Mesh(new THREE.SphereGeometry(0.082, 7, 4), accentMat);
  pilotHelmet.scale.set(1, 0.72, 1);
  pilotHelmet.position.set(0, 0.31, -0.53);
  group.add(pilotHelmet);

  // Sayap utama swept + wingtip aksen
  const wingPts: [number, number][] = [
    [0.16, -0.46],
    [1.38, 0.18],
    [1.38, 0.44],
    [0.16, 0.64],
  ];
  const rightWing = new THREE.Mesh(createWingGeometry(wingPts, 0.065), bodyMat);
  rightWing.position.y = -0.02;
  const leftWing = new THREE.Mesh(
    createWingGeometry(wingPts.map(([x, z]) => [-x, z]), 0.065),
    bodyMat,
  );
  leftWing.position.y = -0.02;
  group.add(rightWing, leftWing);
  box(group, 0.09, 0.1, 0.5, accentMat, 1.36, -0.02, 0.34);
  box(group, 0.09, 0.1, 0.5, accentMat, -1.36, -0.02, 0.34);

  // Sayap ekor horizontal + ekor vertikal ganda
  const tailPts: [number, number][] = [
    [0.14, 0.74],
    [0.64, 0.9],
    [0.64, 1.04],
    [0.14, 1.12],
  ];
  const tailR = new THREE.Mesh(createWingGeometry(tailPts, 0.055), accentMat);
  tailR.position.y = 0.02;
  const tailL = new THREE.Mesh(
    createWingGeometry(tailPts.map(([x, z]) => [-x, z]), 0.055),
    accentMat,
  );
  tailL.position.y = 0.02;
  group.add(tailR, tailL);
  box(group, 0.06, 0.4, 0.42, accentMat, 0.3, 0.32, 0.84, -0.28, 0, 0.15);
  box(group, 0.06, 0.4, 0.42, accentMat, -0.3, 0.32, 0.84, -0.28, 0, -0.15);

  // Intake samping + nozzle mesin
  box(group, 0.16, 0.2, 0.72, darkMat, 0.27, -0.09, 0.12);
  box(group, 0.16, 0.2, 0.72, darkMat, -0.27, -0.09, 0.12);
  const nozzleGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.3, 8);
  const nozzleL = new THREE.Mesh(nozzleGeo, darkMat);
  nozzleL.rotation.x = Math.PI / 2;
  nozzleL.position.set(0.16, 0, 1.28);
  const nozzleR = new THREE.Mesh(nozzleGeo, darkMat);
  nozzleR.rotation.x = Math.PI / 2;
  nozzleR.position.set(-0.16, 0, 1.28);
  group.add(nozzleL, nozzleR);

  // Rudal di bawah sayap
  const missileGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.72, 6);
  const missileL = new THREE.Mesh(missileGeo, metalMat);
  missileL.rotation.x = Math.PI / 2;
  missileL.position.set(0.92, -0.13, 0.12);
  const missileR = new THREE.Mesh(missileGeo, metalMat);
  missileR.rotation.x = Math.PI / 2;
  missileR.position.set(-0.92, -0.13, 0.12);
  group.add(missileL, missileR);

  // Lidah api mesin (cone menjulur ke +Z)
  const flames: THREE.Mesh[] = [];
  for (const x of [0.16, -0.16]) {
    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.62, 6), flameOuterMat);
    outer.rotation.x = Math.PI / 2;
    outer.position.set(x, 0, 1.7);
    const core = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.42, 6), flameCoreMat);
    core.rotation.x = Math.PI / 2;
    core.position.set(x, 0, 1.62);
    group.add(outer, core);
    flames.push(outer, core);
  }

  return {
    group,
    flames,
    dispose: () => disposeGroup(group),
  };
}

/** Atur nyala api mesin jet (intensity 0 = mati). */
export function setJetFlames(flames: THREE.Mesh[], intensity: number, frame: number) {
  flames.forEach((flame, i) => {
    flame.visible = intensity > 0.01;
    if (flame.visible) {
      const flicker = 0.88 + 0.12 * Math.sin(frame * 1.9 + i * 1.7);
      const s = intensity * flicker;
      flame.scale.set(0.9 * s, s, 0.9 * s);
    }
  });
}

export type Explosion = {
  group: THREE.Group;
  dispose: () => void;
};

/**
 * Ledakan low-poly deterministik: bola api, percikan, dan awan asap.
 * Animasi diatur lewat updateExplosion(group, progress 0..1).
 */
export function createExplosion(): Explosion {
  const group = new THREE.Group();
  const fireMats = [
    basic('#FB923C', { transparent: true, opacity: 1, depthWrite: false }),
    basic('#F97316', { transparent: true, opacity: 1, depthWrite: false }),
    basic('#FDE047', { transparent: true, opacity: 1, depthWrite: false }),
  ];
  const smokeMat = lambert('#1E293B', { transparent: true, opacity: 0.85, depthWrite: false });
  const smokeMatLight = lambert('#475569', { transparent: true, opacity: 0.72, depthWrite: false });
  const sparkMat = basic('#FDE047', { transparent: true, opacity: 1, depthWrite: false });

  const fireMeshes: THREE.Mesh[] = [];
  const fireSpheres: [number, number, number, number, number][] = [
    [0, 0, 0, 0.82, 1],
    [0.55, 0.15, 0.1, 0.6, 0],
    [-0.5, 0.25, -0.15, 0.56, 0],
    [0.15, 0.55, -0.2, 0.5, 2],
    [-0.2, -0.35, 0.2, 0.48, 2],
    [0.32, 0.1, -0.42, 0.42, 1],
  ];
  for (const [x, y, z, r, matIdx] of fireSpheres) {
    const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), fireMats[matIdx]);
    mesh.position.set(x, y, z);
    mesh.userData.base = new THREE.Vector3(x, y, z);
    group.add(mesh);
    fireMeshes.push(mesh);
  }

  const smokeMeshes: THREE.Mesh[] = [];
  for (let i = 0; i < 14; i++) {
    const angle = i * 2.399963;
    const radius = 0.35 + (i % 5) * 0.18;
    const dir = new THREE.Vector3(
      Math.cos(angle) * radius,
      0.18 + ((i * 7) % 5) * 0.13,
      Math.sin(angle) * radius,
    );
    const mesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.42 + (i % 3) * 0.1, 0),
      i % 3 === 0 ? smokeMatLight : smokeMat,
    );
    mesh.userData.dir = dir;
    mesh.userData.seed = i;
    mesh.position.set(0, 0, 0);
    group.add(mesh);
    smokeMeshes.push(mesh);
  }

  const sparkMeshes: THREE.Mesh[] = [];
  for (let i = 0; i < 18; i++) {
    const angle = i * 1.71;
    const elev = -0.7 + (i % 7) * 0.24;
    const dir = new THREE.Vector3(Math.cos(angle), elev, Math.sin(angle) * 0.8).normalize();
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.34), sparkMat);
    mesh.userData.dir = dir;
    mesh.userData.seed = i;
    group.add(mesh);
    sparkMeshes.push(mesh);
  }

  group.userData = { fireMats, fireMeshes, smokeMeshes, sparkMeshes };
  return { group, dispose: () => disposeGroup(group) };
}

export function updateExplosion(group: THREE.Group, progress: number) {
  const visible = progress >= 0 && progress <= 1;
  group.visible = visible;
  if (!visible) return;

  const p = Math.max(0, Math.min(1, progress));
  const { fireMats, fireMeshes, smokeMeshes, sparkMeshes } = group.userData as {
    fireMats: THREE.MeshBasicMaterial[];
    fireMeshes: THREE.Mesh[];
    smokeMeshes: THREE.Mesh[];
    sparkMeshes: THREE.Mesh[];
  };

  const fireP = Math.min(1, p / 0.4);
  const fireOpacity = p < 0.06 ? p / 0.06 : Math.max(0, 1 - (p - 0.06) / 0.24);
  fireMats.forEach((m) => {
    m.opacity = fireOpacity;
  });
  fireMeshes.forEach((mesh, i) => {
    mesh.visible = fireOpacity > 0.02;
    const base = mesh.userData.base as THREE.Vector3;
    const grow = 0.5 + 1.45 * Math.pow(fireP, 0.55);
    mesh.scale.setScalar(grow * (1 + 0.08 * Math.sin(i * 2.1 + p * 9)));
    mesh.position.set(base.x * (0.6 + fireP), base.y + fireP * 0.55, base.z * (0.6 + fireP));
    mesh.rotation.set(p * 0.8 * (i + 1), p * 1.2, p * 0.4);
  });

  smokeMeshes.forEach((mesh, i) => {
    const dir = mesh.userData.dir as THREE.Vector3;
    const seed = mesh.userData.seed as number;
    const spread = Math.pow(p, 0.55) * 3.0;
    mesh.position.set(
      dir.x * spread,
      dir.y * spread * 0.8 + p * 0.9,
      dir.z * spread * 0.65,
    );
    const grow = 0.45 + 1.6 * Math.pow(p, 0.5);
    mesh.scale.setScalar(grow + 0.08 * Math.sin(seed * 1.3 + p * 4));
    mesh.rotation.set(p * 0.5 + seed, p * 0.7, seed * 0.4);
    mesh.visible = p > 0.09 && p < 0.99;
  });

  const sparkP = Math.min(1, p / 0.5);
  const sparkOpacity = p < 0.5 ? 1 - p / 0.5 : 0;
  sparkMeshes.forEach((mesh) => {
    const dir = mesh.userData.dir as THREE.Vector3;
    const seed = mesh.userData.seed as number;
    mesh.position.set(
      dir.x * sparkP * 5.2,
      dir.y * sparkP * 4.2 + sparkP * 0.3,
      dir.z * sparkP * 4.2,
    );
    mesh.rotation.set(seed + p * 8, seed * 0.7 + p * 6, p * 5);
    mesh.visible = sparkOpacity > 0.02;
    mesh.scale.setScalar(0.7 + 0.8 * sparkP * (1 - sparkP * 0.5));
  });
  sparkMeshes.forEach((mesh) => {
    (mesh.material as THREE.MeshBasicMaterial).opacity = sparkOpacity;
  });
  smokeMeshes.forEach((mesh) => {
    (mesh.material as THREE.MeshLambertMaterial).opacity = Math.max(0, (1 - p) * 0.78);
  });
}

export type CockpitFrame = {
  group: THREE.Group;
  dispose: () => void;
};

/** Kokpit jet untuk close-up pilot (karakter duduk di [0,-0.15,0.05]). */
export function createCockpitFrame(bodyColor = '#DC2626', accentColor = '#F8FAFC'): CockpitFrame {
  const group = new THREE.Group();
  const dark = lambert('#1E293B');
  const mid = lambert('#475569');
  const light = lambert('#94A3B8');
  const bodyMat = lambert(bodyColor);
  const accentMat = lambert(accentColor);
  const screenBlue = basic('#38BDF8');
  const screenOrange = basic('#FB923C');
  const screenGreen = basic('#4ADE80');

  // Dasbor depan di bawah dada pilot
  box(group, 2.3, 0.44, 0.62, mid, 0, 0.68, 0.55);
  box(group, 1.96, 0.08, 0.32, dark, 0, 0.92, 0.36);
  // Layar instrumen menghadap kamera (+Z)
  const addScreen = (x: number, color: THREE.Material, w = 0.34) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.17), color);
    mesh.position.set(x, 0.68, 0.865);
    group.add(mesh);
  };
  addScreen(-0.55, screenBlue);
  addScreen(-0.14, screenGreen, 0.24);
  addScreen(0.28, screenOrange, 0.4);
  addScreen(0.66, screenBlue, 0.2);

  // Konsol samping + sandaran kursi
  box(group, 0.14, 0.42, 1.1, mid, 1.02, 0.64, 0.15);
  box(group, 0.14, 0.42, 1.1, mid, -1.02, 0.64, 0.15);
  box(group, 0.82, 1.22, 0.16, dark, 0, 1.0, -0.48);
  box(group, 0.92, 0.14, 0.28, light, 0, 1.6, -0.5);

  // Pangkal sayap yang terlihat di kiri-kanan frame
  box(group, 1.35, 0.075, 0.72, bodyMat, 1.62, 0.22, 0.35);
  box(group, 1.35, 0.075, 0.72, bodyMat, -1.62, 0.22, 0.35);
  box(group, 0.1, 0.11, 0.55, accentMat, 2.26, 0.22, 0.35);
  box(group, 0.1, 0.11, 0.55, accentMat, -2.26, 0.22, 0.35);

  return { group, dispose: () => disposeGroup(group) };
}
