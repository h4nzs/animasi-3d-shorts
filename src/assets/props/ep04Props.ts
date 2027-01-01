import * as THREE from 'three';
import {disposeEp02Group} from './ep02Props';

const lambert = (color: string, extra: Partial<THREE.MeshLambertMaterialParameters> = {}) =>
  new THREE.MeshLambertMaterial({color, ...extra});

/**
 * Meja samping rendah untuk menaruh neraca di perpustakaan.
 * Origin di lantai (y = 0), permukaan atas di y = 0.86.
 */
export function createScalePedestal(): THREE.Group {
  const g = new THREE.Group();
  const wood = lambert('#6B3F23');
  const woodDark = lambert('#4B2E1B');

  const top = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.08, 0.72), wood);
  top.position.set(0, 0.82, 0);
  g.add(top);
  const apron = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.12, 0.58), woodDark);
  apron.position.set(0, 0.72, 0);
  g.add(apron);

  [
    [-0.46, -0.27],
    [0.46, -0.27],
    [-0.46, 0.27],
    [0.46, 0.27],
  ].forEach(([x, z]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.8, 0.09), woodDark);
    leg.position.set(x, 0.4, z);
    g.add(leg);
  });

  return g;
}

/**
 * Neraca dua loyang low-poly. Origin di alas (y = 0), tinggi total ±1.1 unit.
 * `beam` dan `panL`/`panR` diberi nama untuk diatur lewat `setBalanceScaleTilt`.
 */
export function createBalanceScale(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'balanceScale';

  const brass = lambert('#D4A017', {emissive: '#3B2A05', emissiveIntensity: 0.35});
  const brassDark = lambert('#A16207');
  const wood = lambert('#3E2A1E');

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.08, 16), wood);
  base.position.set(0, 0.04, 0);
  g.add(base);
  const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.05, 16), brassDark);
  baseRing.position.set(0, 0.105, 0);
  g.add(baseRing);

  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.88, 10), brass);
  pillar.position.set(0, 0.56, 0);
  g.add(pillar);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), brassDark);
  knob.position.set(0, 0.56, 0);
  g.add(knob);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.06, 10), brassDark);
  collar.position.set(0, 0.96, 0);
  g.add(collar);

  const beam = new THREE.Group();
  beam.name = 'beam';
  beam.position.set(0, 1.0, 0);
  g.add(beam);

  const beamBar = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.05, 0.05), brass);
  beam.add(beamBar);
  const pivot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), brass);
  beam.add(pivot);

  const tipL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), brassDark);
  tipL.position.set(-0.54, 0, 0);
  const tipR = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), brassDark);
  tipR.position.set(0.54, 0, 0);
  beam.add(tipL, tipR);

  const makePan = (name: string, x: number) => {
    const pan = new THREE.Group();
    pan.name = name;
    pan.position.set(x, 0, 0);
    beam.add(pan);

    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.14, 0.04, 16), brass);
    dish.position.set(0, -0.38, 0);
    pan.add(dish);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.015, 6, 18), brassDark);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, -0.36, 0);
    pan.add(rim);

    // Tiga rantai tipis dari ujung lengan ke tepi loyang.
    const top = new THREE.Vector3(0, 0, 0);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
      const bottom = new THREE.Vector3(Math.cos(a) * 0.19, -0.36, Math.sin(a) * 0.19);
      const dir = new THREE.Vector3().subVectors(bottom, top);
      const len = dir.length();
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, len, 5), brassDark);
      rod.position.copy(top).addScaledVector(dir, 0.5);
      rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      pan.add(rod);
    }
    return pan;
  };

  makePan('panL', -0.54);
  makePan('panR', 0.54);

  setBalanceScaleTilt(g, 0);
  return g;
}

/**
 * Miringkan neraca secara deterministik. `tilt` dalam radian (>0: loyang kiri turun).
 * Loyang di-counter-rotate agar tetap horizontal seperti fisika sederhana.
 */
export function setBalanceScaleTilt(scale: THREE.Object3D, tilt: number) {
  const beam = scale.getObjectByName('beam');
  const panL = scale.getObjectByName('panL');
  const panR = scale.getObjectByName('panR');
  if (beam) beam.rotation.z = tilt;
  if (panL) panL.rotation.z = -tilt;
  if (panR) panR.rotation.z = -tilt;
}

export function disposeEp04Group(root: THREE.Object3D) {
  disposeEp02Group(root);
}
