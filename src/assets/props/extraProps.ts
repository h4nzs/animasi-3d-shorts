import * as THREE from 'three';
import { disposeGroup } from './officeProps';

const lambert = (color: string) => new THREE.MeshLambertMaterial({ color });
const basic = (color: string) => new THREE.MeshBasicMaterial({ color });

/** Tombol merah panik di atas kotak kecil (tinggi total ~0.72, alas di y = 0). */
export function createRedButton(): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.2, 0.55), lambert('#334155'));
  base.position.y = 0.1;
  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.46), lambert('#FACC15'));
  trim.position.y = 0.23;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.1, 12), lambert('#1E293B'));
  stem.position.y = 0.3;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), lambert('#EF4444'));
  dome.position.y = 0.34;
  const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 8), basic('#FCA5A5'));
  glow.position.y = 0.53;
  g.add(base, trim, stem, dome, glow);
  return g;
}

/** Kotak pizza miring dengan pita merah (alas di y = 0). */
export function createPizzaBox(): THREE.Group {
  const g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.12, 0.62), lambert('#D9A86C'));
  box.position.y = 0.06;
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.63, 0.025, 0.63), lambert('#E7BE8A'));
  lid.position.y = 0.13;
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.012, 0.64), lambert('#DC2626'));
  stripe.position.y = 0.145;
  const logo = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.01, 0.16), basic('#F97316'));
  logo.position.set(0.14, 0.15, 0.1);
  g.add(box, lid, stripe, logo);
  return g;
}

/** Ponsel berdiri dengan layar notifikasi (alas di y = 0, tinggi ~0.8). */
export function createPhone(): THREE.Group {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.78, 0.05), lambert('#0F172A'));
  frame.position.y = 0.39;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.66), basic('#38BDF8'));
  screen.position.set(0, 0.39, 0.027);
  const notif1 = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.09), basic('#FFFFFF'));
  notif1.position.set(0, 0.58, 0.029);
  const notif2 = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.07), basic('#FDE68A'));
  notif2.position.set(-0.02, 0.45, 0.029);
  const notif3 = new THREE.Mesh(new THREE.PlaneGeometry(0.23, 0.06), basic('#BBF7D0'));
  notif3.position.set(0.01, 0.3, 0.029);
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.04, 0.2), lambert('#1E293B'));
  stand.position.y = 0.02;
  g.add(stand, frame, screen, notif1, notif2, notif3);
  return g;
}

/** Jam dinding bulat; origin di tengah, jarum menunjukkan ~10:10. */
export function createWallClock(): THREE.Group {
  const g = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.06, 20), lambert('#1E293B'));
  rim.rotation.x = Math.PI / 2;
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.065, 20), basic('#F8FAFC'));
  face.rotation.x = Math.PI / 2;
  const hour = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.2, 0.02), lambert('#0F172A'));
  hour.position.set(-0.04, 0.07, 0.045);
  hour.rotation.z = 0.5;
  const minute = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.27, 0.02), lambert('#EF4444'));
  minute.position.set(0.06, 0.09, 0.05);
  minute.rotation.z = -0.55;
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.03, 8), basic('#F59E0B'));
  pin.rotation.x = Math.PI / 2;
  pin.position.z = 0.06;
  g.add(rim, face, hour, minute, pin);
  return g;
}

/** Lampu lantai hangat (alas di y = 0, tinggi ~1.9). */
export function createFloorLamp(shadeColor = '#FBCFE8', glowColor = '#FDE68A'): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.08, 12), lambert('#334155'));
  base.position.y = 0.04;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.55, 8), lambert('#475569'));
  pole.position.y = 0.82;
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.36, 0.42, 12, 1, true), lambert(shadeColor));
  shade.position.y = 1.72;
  shade.material.side = THREE.DoubleSide;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), basic(glowColor));
  bulb.position.y = 1.64;
  g.add(base, pole, shade, bulb);
  return g;
}

/** Papan neon abstrak (dua tabung warna) menghadap +Z; origin di tengah. */
export function createNeonSign(color = '#F472B6', color2 = '#22D3EE'): THREE.Group {
  const g = new THREE.Group();
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.0, 0.08), lambert('#111827'));
  const tubeH = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.09, 0.05), basic(color));
  tubeH.position.set(0, 0.22, 0.06);
  const tubeV1 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.55, 0.05), basic(color2));
  tubeV1.position.set(-0.42, -0.1, 0.06);
  const tubeV2 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.4, 0.05), basic(color2));
  tubeV2.position.set(0, -0.15, 0.06);
  const tubeV3 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.55, 0.05), basic(color));
  tubeV3.position.set(0.42, -0.1, 0.06);
  g.add(board, tubeH, tubeV1, tubeV2, tubeV3);
  return g;
}

/** Kardus polos dengan lakban (alas di y = 0, tinggi 0.7). */
export function createCardboardBox(): THREE.Group {
  const g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.7, 0.7), lambert('#B98B5E'));
  box.position.y = 0.35;
  const tape = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.02, 0.12), lambert('#E7D3A8'));
  tape.position.y = 0.705;
  const label = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.16), basic('#F8FAFC'));
  label.position.set(0.14, 0.38, 0.355);
  g.add(box, tape, label);
  return g;
}

/** Mesin kopi sederhana di atas meja (alas di y = 0, tinggi ~0.62). */
export function createCoffeeMachine(): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.4), lambert('#1F2937'));
  body.position.y = 0.25;
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.46), lambert('#9CA3AF'));
  top.position.y = 0.54;
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.12), basic('#34D399'));
  panel.position.set(0, 0.38, 0.205);
  const spout = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.1), lambert('#6B7280'));
  spout.position.set(0, 0.16, 0.24);
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.26), lambert('#4B5563'));
  tray.position.set(0, 0.015, 0.3);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.13, 10), basic('#FDE68A'));
  cup.position.set(0, 0.095, 0.3);
  g.add(body, top, panel, spout, tray, cup);
  return g;
}

/** Tempat tidur single (alas di y = 0, ukuran ~1.6 x 1.1). */
export function createBed(): THREE.Group {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.28, 2.1), lambert('#92400E'));
  frame.position.y = 0.2;
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.22, 2.0), lambert('#F8FAFC'));
  mattress.position.y = 0.44;
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.08, 1.25), lambert('#60A5FA'));
  blanket.position.set(0, 0.58, 0.35);
  const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.14, 0.42), lambert('#FDE68A'));
  pillow.position.set(0, 0.62, -0.72);
  const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.9, 0.12), lambert('#78350F'));
  headboard.position.set(0, 0.55, -1.08);
  g.add(frame, mattress, blanket, pillow, headboard);
  return g;
}

/** Sofa 2 dudukan (alas di y = 0, menghadap +Z, lebar 1.7). */
export function createSofa(color = '#F97316'): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.36, 0.8), lambert(color));
  base.position.y = 0.26;
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.6, 0.2), lambert(color));
  back.position.set(0, 0.72, -0.32);
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.52, 0.82), lambert(color));
  armL.position.set(-0.86, 0.44, 0);
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.52, 0.82), lambert(color));
  armR.position.set(0.86, 0.44, 0);
  const cushionL = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.12, 0.62), lambert('#FDE68A'));
  cushionL.position.set(-0.4, 0.5, 0.04);
  const cushionR = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.12, 0.62), lambert('#FDE68A'));
  cushionR.position.set(0.4, 0.5, 0.04);
  const legGeo = new THREE.BoxGeometry(0.08, 0.12, 0.08);
  const legMat = lambert('#451A03');
  [-0.72, 0.72].forEach((x) => {
    [-0.28, 0.28].forEach((z) => {
      const leg = new THREE.Mesh(legGeo, legMat);
      leg.position.set(x, 0.06, z);
      g.add(leg);
    });
  });
  g.add(base, back, armL, armR, cushionL, cushionR);
  return g;
}

export { disposeGroup };
