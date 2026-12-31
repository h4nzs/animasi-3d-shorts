import * as THREE from 'three';

const lambert = (color: string, opts: THREE.MeshLambertMaterialParameters = {}) =>
  new THREE.MeshLambertMaterial({ color, ...opts });
const basic = (color: string, opts: THREE.MeshBasicMaterialParameters = {}) =>
  new THREE.MeshBasicMaterial({ color, ...opts });

export function disposeObject(root: THREE.Object3D) {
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

export type ClipProp = {
  group: THREE.Group;
  dispose: () => void;
};

/** Senapan serbu low-poly original; laras mengarah +Z (depan karakter). */
export function createRifle(): ClipProp {
  const group = new THREE.Group();
  const black = lambert('#111827');
  const gunmetal = lambert('#64748B');
  const tan = lambert('#A16207');
  const grey = lambert('#64748B');

  // Receiver + handguard
  box(group, 0.08, 0.1, 0.42, gunmetal, 0, 0, 0.02);
  box(group, 0.07, 0.08, 0.3, black, 0, 0.01, 0.36);
  box(group, 0.075, 0.02, 0.24, grey, 0, 0.06, 0.33);
  // Barrel + muzzle
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.32, 6), black);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.01, 0.64);
  group.add(barrel);
  box(group, 0.035, 0.035, 0.07, black, 0, 0.01, 0.82);
  // Stock
  box(group, 0.065, 0.11, 0.3, black, 0, -0.01, -0.3);
  box(group, 0.07, 0.15, 0.05, tan, 0, -0.03, -0.46);
  // Pistol grip + magazine
  box(group, 0.06, 0.16, 0.06, tan, 0, -0.12, -0.08, 0.28, 0, 0);
  box(group, 0.05, 0.21, 0.095, black, 0, -0.13, 0.1, -0.14, 0, 0);
  // Sight
  box(group, 0.03, 0.045, 0.13, grey, 0, 0.075, 0.02);
  box(group, 0.04, 0.03, 0.03, grey, 0, 0.06, 0.3);

  return { group, dispose: () => disposeObject(group) };
}

export type WeaponCrate = ClipProp & { lid: THREE.Mesh };

/** Peti senjata militer terbuka; origin di dasar (y=0). */
export function createWeaponCrate(): WeaponCrate {
  const group = new THREE.Group();
  const olive = lambert('#4D5A32');
  const oliveDark = lambert('#2F3A1E');
  const oliveLight = lambert('#6B7A45');
  const metal = lambert('#1F2937');
  const inside = lambert('#111827');
  const yellow = lambert('#EAB308');

  // Badan peti
  box(group, 1.16, 0.44, 0.66, olive, 0, 0.22, 0);
  box(group, 1.06, 0.06, 0.56, inside, 0, 0.43, 0);
  // Rangka besi
  for (const x of [-0.5, 0.5]) {
    box(group, 0.08, 0.46, 0.7, metal, x, 0.22, 0);
  }
  for (const z of [-0.31, 0.31]) {
    box(group, 1.16, 0.06, 0.04, oliveLight, 0, 0.06, z);
    box(group, 1.16, 0.06, 0.04, oliveLight, 0, 0.38, z);
  }
  box(group, 0.24, 0.02, 0.5, yellow, 0.28, 0.455, 0);
  box(group, 0.08, 0.03, 0.03, metal, 0.42, 0.28, 0.335);
  // Engsel + tutup terbuka ke belakang
  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.08, 0.66), oliveDark);
  lid.position.set(0, 0.82, -0.36);
  lid.rotation.x = -1.12;
  group.add(lid);
  box(lid, 1.0, 0.05, 0.56, olive, 0, -0.055, 0);
  box(lid, 0.2, 0.04, 0.06, metal, -0.38, -0.06, 0.24);
  box(lid, 0.2, 0.04, 0.06, metal, 0.38, -0.06, 0.24);

  // Isi peti: kotak amunisi + mag cadangan
  box(group, 0.3, 0.14, 0.2, oliveLight, -0.3, 0.52, 0.08);
  box(group, 0.14, 0.1, 0.22, metal, -0.05, 0.5, -0.12, 0, 0.3, 0);
  box(group, 0.14, 0.1, 0.22, metal, 0.08, 0.5, -0.14, 0, -0.18, 0);

  return { group, lid, dispose: () => disposeObject(group) };
}

export type Building = ClipProp & { glow: THREE.MeshBasicMaterial };

/** Gedung target: versi utuh dan versi runtuh/terbakar. Origin di dasar. */
export function createBuilding(options: { ruined?: boolean } = {}): Building {
  const ruined = Boolean(options.ruined);
  const group = new THREE.Group();

  if (!ruined) {
    const wall = lambert('#B9B2A4');
    const wallDark = lambert('#8A8377');
    const concrete = lambert('#D6CFC2');
    const glass = lambert('#1E3A5F');
    const glassLit = basic('#93C5FD');
    const roof = lambert('#6B7280');

    box(group, 2.7, 6.6, 2.2, wall, 0, 3.3, 0);
    box(group, 2.86, 0.34, 2.36, concrete, 0, 6.6, 0);
    box(group, 2.9, 0.22, 2.4, wallDark, 0, 0.12, 0);
    // Sayap samping lebih rendah
    box(group, 1.1, 3.2, 1.8, wallDark, -1.72, 1.6, 0.1);
    box(group, 1.22, 0.2, 1.92, concrete, -1.72, 3.2, 0.1);
    // Jendela kiri-kanan (pola grid)
    for (let row = 0; row < 5; row++) {
      const y = 1.25 + row * 1.06;
      for (const x of [-0.75, 0, 0.75]) {
        box(group, 0.46, 0.62, 0.06, (row + (x > 0 ? 1 : 0)) % 4 === 0 ? glassLit : glass, x, y, 1.115);
      }
      // jendela sayap
      box(group, 0.5, 0.55, 0.06, row % 2 === 0 ? glass : glassLit, -1.72, 0.85 + row * 0.55, 1.015);
    }
    // Pintu masuk
    box(group, 0.62, 1.15, 0.08, lambert('#3F3A34'), 0, 0.58, 1.12);
    box(group, 0.74, 0.1, 0.14, roof, 0, 1.2, 1.14);
    // Label gedung
    box(group, 1.4, 0.36, 0.06, lambert('#1D4ED8'), 0, 5.82, 1.13);
    // Atap: tangki + antena
    box(group, 0.7, 0.42, 0.7, roof, 0.65, 6.98, -0.2);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.4, 6), roof);
    mast.position.set(-0.75, 7.45, -0.35);
    group.add(mast);
    box(group, 0.5, 0.05, 0.05, roof, -0.75, 7.9, -0.35);
    const glow = basic('#93C5FD');
    return { group, glow, dispose: () => disposeObject(group) };
  }

  // Versi runtuh: badan hangus, puing, jendela/sisa api menyala oranye.
  const charred = lambert('#2B2927');
  const ash = lambert('#44403C');
  const charredLight = lambert('#57534E');
  const rebar = lambert('#1C1917');
  const glow = basic('#FB923C');
  const glowHot = basic('#FDE047');

  box(group, 2.7, 4.3, 2.2, charred, 0, 2.15, 0);
  box(group, 2.3, 0.9, 1.9, ash, -0.1, 4.7, 0.05, 0.06, 0.2, -0.08);
  box(group, 1.2, 0.7, 1.5, charredLight, 0.9, 5.1, -0.1, 0.15, -0.3, 0.22);
  box(group, 1.0, 2.4, 1.7, charredLight, -1.72, 1.2, 0.1, 0, 0, 0.06);
  // Tepi patah bergerigi
  const jagged: [number, number, number, number, number][] = [
    [-0.95, 5.0, 0.9, 0.55, 0.5],
    [-0.25, 5.35, -0.8, 0.7, -0.35],
    [0.35, 5.55, 0.7, 0.5, 0.45],
    [1.05, 5.25, -0.6, 0.6, -0.5],
    [1.2, 4.65, 0.95, 0.5, 0.3],
  ];
  jagged.forEach(([x, y, z, s, rz]) => {
    box(group, s, s * 0.9, 0.55, charred, x, y, z, 0.2, s, rz);
  });
  // Puing di sekitar kaki gedung
  const debris: [number, number, number, number, number, number][] = [
    [-1.9, 0.28, 1.5, 0.8, 0.5, 0.55],
    [-1.1, 0.22, 1.95, 0.65, 0.42, 0.5],
    [0.3, 0.3, 1.85, 0.9, 0.58, 0.6],
    [1.45, 0.24, 1.7, 0.72, 0.48, 0.6],
    [2.0, 0.18, 0.9, 0.55, 0.36, 0.5],
    [-2.2, 0.2, 0.4, 0.6, 0.4, 0.6],
    [0.85, 0.16, 2.2, 0.5, 0.32, 0.44],
  ];
  debris.forEach(([x, y, z, w, h, d]) => {
    box(group, w, h, d, ash, x, y, z, 0.18, x, 0.12 * x);
  });
  // Balok besi menjulang
  box(group, 0.09, 1.9, 0.09, rebar, -1.15, 5.6, 0.85, 0.42, 0.2, 0.28);
  box(group, 0.08, 1.5, 0.08, rebar, 0.7, 5.8, -0.3, -0.35, 0.1, -0.45);
  box(group, 0.1, 2.2, 0.1, rebar, 0.15, 5.0, 1.0, 0.55, 0, 0.12);
  // Klaster jendela / api menyala
  const glows: [number, number, number, number][] = [
    [-0.7, 1.5, 1.115, 0.46],
    [0.05, 2.35, 1.115, 0.5],
    [0.78, 1.35, 1.115, 0.44],
    [-0.7, 3.15, 1.115, 0.42],
    [0.72, 3.55, 1.115, 0.36],
    [-1.72, 1.0, 1.015, 0.42],
    [0.3, 4.6, 0.75, 0.55],
  ];
  glows.forEach(([x, y, z, s], i) => {
    box(group, s, s * 0.9, 0.06, i % 3 === 0 ? glowHot : glow, x, y, z);
  });
  box(group, 0.7, 0.6, 0.08, glowHot, 0, 0.5, 1.12);
  // Puing membara di dasar
  box(group, 0.28, 0.2, 0.3, glow, -1.5, 0.58, 1.42, 0.2, 0.4, 0);
  box(group, 0.24, 0.16, 0.26, glowHot, 0.5, 0.52, 1.62, 0.1, 0.6, 0.2);

  return { group, glow, dispose: () => disposeObject(group) };
}

export type BurnSmoke = ClipProp;

/** Kolom asap hitam persisten setelah gedung meledak. */
export function createBurnSmoke(): BurnSmoke {
  const group = new THREE.Group();
  const mats = [
    lambert('#1F2937', { transparent: true, opacity: 0.7, depthWrite: false }),
    lambert('#374151', { transparent: true, opacity: 0.55, depthWrite: false }),
    lambert('#4B5563', { transparent: true, opacity: 0.42, depthWrite: false }),
  ];
  const geo = new THREE.IcosahedronGeometry(1, 1);
  const puffs: THREE.Mesh[] = [];
  for (let i = 0; i < 14; i++) {
    const mesh = new THREE.Mesh(geo, mats[i % 3]);
    mesh.userData.phase = i / 14;
    mesh.userData.side = (i % 5) * 0.22 - 0.44;
    group.add(mesh);
    puffs.push(mesh);
  }
  group.userData = { mats, puffs };
  group.visible = false;
  return { group, dispose: () => disposeObject(group) };
}

/** t = detik sejak impact (0..bebas); setiap gumpalan naik lalu memudar. */
export function updateBurnSmoke(group: THREE.Group, t: number) {
  const { mats, puffs } = group.userData as { mats: THREE.MeshLambertMaterial[]; puffs: THREE.Mesh[] };
  const baseOpacity = [0.56, 0.42, 0.3];
  mats.forEach((m, i) => {
    m.opacity = baseOpacity[i] * Math.min(1, t / 0.5);
  });
  puffs.forEach((mesh, i) => {
    const phase = mesh.userData.phase as number;
    const side = mesh.userData.side as number;
    const age = (phase + t * 0.16) % 1;
    const rise = age * 8.6;
    mesh.position.set(
      side * (0.7 + age * 2.1) + Math.sin(age * 5 + i) * 0.25,
      2.4 + rise,
      -0.2 + Math.cos(i * 1.7) * 0.5 + age * 0.8,
    );
    const s = 0.46 + age * 1.18 + (i % 3) * 0.1;
    mesh.scale.set(s, s * 0.86, s);
    mesh.rotation.set(age * 1.8 + i, i * 0.9, age * 1.2);
  });
}
