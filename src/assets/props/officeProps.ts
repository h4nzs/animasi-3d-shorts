import * as THREE from 'three';

function disposeGroup(group: THREE.Group) {
  const mats = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      const list = Array.isArray(obj.material) ? obj.material : [obj.material];
      list.forEach((m) => {
        mats.add(m);
        // material.dispose() tidak membuang texture map (canvas texture dll).
        Object.values(m).forEach((v) => {
          if (v instanceof THREE.Texture) textures.add(v);
        });
      });
    }
  });
  mats.forEach((m) => m.dispose());
  textures.forEach((t) => t.dispose());
}

/** Meja kerja (tinggi permukaan atas tepat di y = 0.95). */
export function createDesk(): THREE.Group {
  const g = new THREE.Group();

  const topMat = new THREE.MeshLambertMaterial({ color: '#C69C6D' });
  const legMat = new THREE.MeshLambertMaterial({ color: '#334155' });
  const handleMat = new THREE.MeshBasicMaterial({ color: '#CBD5E1' });

  // Papan meja atas (tebal 0.08 -> pusat di y = 0.91 -> atas tepat di y = 0.95)
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 0.95), topMat);
  top.position.set(0, 0.91, 0);
  g.add(top);

  // Kaki meja (tinggi 0.87)
  const legGeo = new THREE.BoxGeometry(0.08, 0.87, 0.08);
  const legOffsets: [number, number][] = [
    [-0.95, -0.38],
    [0.95, -0.38],
    [-0.95, 0.38],
    [0.95, 0.38],
  ];
  for (const [lx, lz] of legOffsets) {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(lx, 0.435, lz);
    g.add(leg);
  }

  // Laci kecil di sisi kanan
  const drawer = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.36, 0.78), legMat);
  drawer.position.set(0.66, 0.68, 0);
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.03), handleMat);
  handle.position.set(0.66, 0.72, 0.41);
  g.add(drawer, handle);

  return g;
}

/** Kursi kerja low-poly (tinggi dudukan di y = 0.40, cocok dengan pose duduk). */
export function createChair(color = '#2563EB'): THREE.Group {
  const g = new THREE.Group();

  const fabricMat = new THREE.MeshLambertMaterial({ color });
  const frameMat = new THREE.MeshLambertMaterial({ color: '#1E293B' });

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.1, 0.64), fabricMat);
  seat.position.set(0, 0.35, 0);

  const back = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.64, 0.09), fabricMat);
  back.position.set(0, 0.72, -0.28);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 8), frameMat);
  pole.position.set(0, 0.2, 0);

  // Palang kaki silang sederhana
  const base1 = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.06, 0.08), frameMat);
  base1.position.set(0, 0.05, 0);
  const base2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.66), frameMat);
  base2.position.set(0, 0.05, 0);

  g.add(seat, back, pole, base1, base2);
  return g;
}

/** Laptop stylized dengan layar menyala ringan (alas tepat di y = 0). */
export function createLaptop(screenColor = '#38BDF8'): THREE.Group {
  const g = new THREE.Group();

  const bodyMat = new THREE.MeshLambertMaterial({ color: '#94A3B8' });
  const keyMat = new THREE.MeshBasicMaterial({ color: '#1E293B' });
  const screenMat = new THREE.MeshBasicMaterial({ color: '#0F172A' });
  const glowMat = new THREE.MeshBasicMaterial({ color: screenColor });

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.035, 0.42), bodyMat);
  base.position.set(0, 0.0175, 0);

  const keys = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.01, 0.28), keyMat);
  keys.position.set(0, 0.036, -0.02);

  // Pivot layar di engsel belakang
  const lid = new THREE.Group();
  lid.position.set(0, 0.035, -0.2);
  lid.rotation.x = -0.3;

  const lidShell = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.03), bodyMat);
  lidShell.position.set(0, 0.21, 0);

  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.34), screenMat);
  screen.position.set(0, 0.21, 0.017);

  // Garis-garis UI/kode sederhana di layar agar terlihat hidup
  const line1 = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.035), glowMat);
  line1.position.set(-0.08, 0.29, 0.019);
  const line2 = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.03), glowMat);
  line2.position.set(-0.04, 0.22, 0.019);
  const line3 = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.03), glowMat);
  line3.position.set(-0.12, 0.15, 0.019);

  lid.add(lidShell, screen, line1, line2, line3);
  g.add(base, keys, lid);
  return g;
}

/** Cangkir kopi kecil (alas di y = 0, cocok di meja maupun di tangan karakter). */
export function createMug(color = '#F97316'): THREE.Group {
  const g = new THREE.Group();

  const cupMat = new THREE.MeshLambertMaterial({ color });
  const coffeeMat = new THREE.MeshBasicMaterial({ color: '#3E2723' });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.078, 0.18, 10), cupMat);
  body.position.set(0, 0.09, 0);

  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.01, 10), coffeeMat);
  liquid.position.set(0, 0.176, 0);

  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.015, 6, 10), cupMat);
  handle.position.set(0.09, 0.095, 0);

  g.add(body, liquid, handle);
  return g;
}

export { disposeGroup };