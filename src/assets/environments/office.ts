import * as THREE from 'three';
import {
  createChair,
  createDesk,
  createLaptop,
  createMug,
  disposeGroup,
} from '../props/officeProps';

export type OfficeEnvironment = {
  root: THREE.Group;
  desk: THREE.Group;
  chair: THREE.Group;
  laptop: THREE.Group;
  mug: THREE.Group;
  dispose: () => void;
};

/**
 * Membangun ruang kantor stylized low-poly ringan dengan lantai tepat di y = 0.
 */
export function createOfficeEnvironment(): OfficeEnvironment {
  const root = new THREE.Group();

  const floorMat = new THREE.MeshLambertMaterial({ color: '#E2D4C0' });
  const rugMat = new THREE.MeshLambertMaterial({ color: '#64748B' });
  const wallMat = new THREE.MeshLambertMaterial({ color: '#F1F5F9' });
  const trimMat = new THREE.MeshLambertMaterial({ color: '#CBD5E1' });
  const skyMat = new THREE.MeshBasicMaterial({ color: '#93C5FD' });
  const potMat = new THREE.MeshLambertMaterial({ color: '#B45309' });
  const plantMat = new THREE.MeshLambertMaterial({ color: '#16A34A' });

  // Lantai (permukaan atas tepat di y = 0), tepi kiri & belakang sejajar dinding
  const floor = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.1, 5.6), floorMat);
  floor.position.set(0.4, -0.05, 0);
  root.add(floor);

  // Karpet hangat tipis di area meja
  const rug = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.015, 2.8), rugMat);
  rug.position.set(0, 0.0075, -0.2);
  root.add(rug);

  // Dinding belakang & kiri (depan & kanan terbuka untuk kamera 9:16)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(10, 4.6, 0.2), wallMat);
  backWall.position.set(0, 2.3, -2.8);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.6, 10), wallMat);
  leftWall.position.set(-4.2, 2.3, 0);
  root.add(backWall, leftWall);

  // List lantai (baseboard)
  const baseboard = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.16, 0.05), trimMat);
  baseboard.position.set(0.4, 0.08, -2.68);
  root.add(baseboard);

  // Jendela siang di dinding belakang
  const windowFrame = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.75, 0.08), trimMat);
  windowFrame.position.set(-0.9, 2.35, -2.69);
  const windowGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 1.5), skyMat);
  windowGlass.position.set(-0.9, 2.35, -2.64);
  const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.55, 0.09), trimMat);
  mullionV.position.set(-0.9, 2.35, -2.64);
  root.add(windowFrame, windowGlass, mullionV);

  // Rak dinding + buku warna-warni di kanan belakang
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.38), new THREE.MeshLambertMaterial({ color: '#A67C52' }));
  shelf.position.set(1.5, 2.2, -2.52);
  root.add(shelf);

  const bookColors = ['#EF4444', '#3B82F6', '#F59E0B', '#10B981'];
  bookColors.forEach((c, i) => {
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.34 + (i % 2) * 0.08, 0.24),
      new THREE.MeshLambertMaterial({ color: c }),
    );
    book.position.set(0.95 + i * 0.14, 2.41 + (i % 2) * 0.04, -2.52);
    root.add(book);
  });

  // Tanaman hias low-poly di sudut kiri
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.42, 8), potMat);
  pot.position.set(-2.35, 0.21, -2.1);
  const leaf1 = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.72, 6), plantMat);
  leaf1.position.set(-2.35, 0.7, -2.1);
  const leaf2 = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.52, 6), plantMat);
  leaf2.position.set(-2.22, 0.62, -2.0);
  leaf2.rotation.z = -0.35;
  root.add(pot, leaf1, leaf2);

  // Properti utama: meja, kursi, laptop, cangkir
  const desk = createDesk();
  desk.position.set(0, 0, -1.05);

  const chair = createChair('#2563EB');
  chair.position.set(0, 0, -1.9); // beri jarak dari tepi belakang meja (-1.525)

  const laptop = createLaptop('#38BDF8');
  laptop.position.set(-0.15, 0.95, -1.02); // pas di atas permukaan meja (y = 0.95)
  // Layar menghadap kamera (+Z) agar glow UI terlihat di frame

  const mug = createMug('#F97316');
  mug.position.set(0.55, 0.95, -0.9); // pas di atas permukaan meja

  root.add(desk, chair, laptop, mug);

  const dispose = () => disposeGroup(root);

  return { root, desk, chair, laptop, mug, dispose };
}