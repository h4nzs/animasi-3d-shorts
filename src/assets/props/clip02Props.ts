import * as THREE from 'three';
import { disposeObject } from './clip01LootProps';

export type ClipProp = {
  group: THREE.Group;
  dispose: () => void;
};

/** Kilatan moncong senapan (bintang kuning-oranye) untuk ditempel di ujung laras. */
export function createMuzzleFlash(): ClipProp {
  const group = new THREE.Group();
  const coreMat = new THREE.MeshBasicMaterial({ color: '#FEF9C3' });
  const outerMat = new THREE.MeshBasicMaterial({ color: '#FB923C' });
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 5), coreMat);
  group.add(center);
  for (let i = 0; i < 4; i++) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.34, 5), outerMat);
    spike.position.z = 0.16;
    spike.rotation.x = Math.PI / 2;
    spike.rotation.z = (i / 4) * Math.PI * 2;
    spike.translateY(0.1);
    spike.rotation.z = (i / 4) * Math.PI * 2;
    group.add(spike);
  }
  group.visible = false;
  return { group, dispose: () => disposeObject(group) };
}

/** Jejak peluru: kotak tipis memanjang searah +Z lokal; diarahkan dengan lookAt + scale.z. */
export function createTracer(): ClipProp {
  const group = new THREE.Group();
  const geo = new THREE.BoxGeometry(0.035, 0.035, 1);
  geo.translate(0, 0, 0.5);
  const mat = new THREE.MeshBasicMaterial({ color: '#FEF08A', transparent: true, opacity: 0.85 });
  group.add(new THREE.Mesh(geo, mat));
  group.visible = false;
  return {
    group,
    dispose: () => {
      geo.dispose();
      mat.dispose();
      disposeObject(group);
    },
  };
}

/** Percikan hit kecil (bola oranye) untuk momen peluru mengenai sasaran. */
export function createHitSpark(): ClipProp {
  const group = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: '#F97316' });
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 5), mat);
  group.add(core);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const shard = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.3), mat);
    shard.position.set(Math.cos(a) * 0.14, Math.sin(a) * 0.1, 0);
    shard.rotation.z = a;
    group.add(shard);
  }
  group.visible = false;
  return { group, dispose: () => disposeObject(group) };
}
