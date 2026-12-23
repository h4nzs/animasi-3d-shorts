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

/** Mobil low-poly menghadap +X (roda 4, panjang ~3.0, lebar ~1.3, tinggi ~1.4). */
export function createCar(
  color = '#EF4444',
  options: { taxi?: boolean; openTop?: boolean } = {},
): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = lambert(color);
  const darkMat = lambert('#1E293B');
  const glassMat = new THREE.MeshLambertMaterial({ color: '#1E3A5F' });
  const hubMat = lambert('#CBD5E1');

  const wheels: THREE.Mesh[] = [];
  const wheelGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.18, 12);
  const hubGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.19, 8);
  [
    [0.95, 0.66],
    [0.95, -0.66],
    [-0.95, 0.66],
    [-0.95, -0.66],
  ].forEach(([x, z]) => {
    const wheel = new THREE.Mesh(wheelGeo, darkMat);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(x, 0.3, z);
    const hub = new THREE.Mesh(hubGeo, hubMat);
    hub.rotation.x = Math.PI / 2;
    wheel.add(hub);
    wheels.push(wheel);
    g.add(wheel);
  });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.5, 1.3), bodyMat);
  chassis.position.y = 0.62;
  g.add(chassis);

  if (options.openTop) {
    // Kabin terbuka (convertible) agar karakter yang menyetir terlihat jelas.
    const openGlass = new THREE.MeshLambertMaterial({
      color: '#7DD3FC',
      transparent: true,
      opacity: 0.42,
    });
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.46, 1.0), openGlass);
    windshield.position.set(0.58, 1.14, 0);
    windshield.rotation.z = -0.22;
    const dashboard = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 1.02), darkMat);
    dashboard.position.set(0.4, 0.96, 0);
    const wheelColumn = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.05), darkMat);
    wheelColumn.position.set(0.28, 1.26, 0.3);
    wheelColumn.rotation.z = 0.28;
    const steerGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.05, 10);
    const steerWheel = new THREE.Mesh(steerGeo, lambert('#475569'));
    steerWheel.rotation.z = Math.PI / 2 + 0.28;
    steerWheel.position.set(0.24, 1.32, 0.3);
    const seatCushionGeo = new THREE.BoxGeometry(0.48, 0.12, 0.44);
    const seatBackGeo = new THREE.BoxGeometry(0.12, 0.5, 0.44);
    const seatMat = lambert('#1F2937');
    [-0.3, 0.3].forEach((z) => {
      const cushion = new THREE.Mesh(seatCushionGeo, seatMat);
      cushion.position.set(-0.28, 0.97, z);
      const back = new THREE.Mesh(seatBackGeo, seatMat);
      back.position.set(-0.54, 1.2, z);
      back.rotation.z = 0.12;
      g.add(cushion, back);
    });
    g.add(windshield, dashboard, wheelColumn, steerWheel);
  } else {
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.52, 1.14), bodyMat);
    cabin.position.set(-0.15, 1.13, 0);
    const sideWindowGeo = new THREE.BoxGeometry(1.15, 0.28, 0.03);
    const winL = new THREE.Mesh(sideWindowGeo, glassMat);
    winL.position.set(-0.2, 1.15, 0.581);
    const winR = new THREE.Mesh(sideWindowGeo, glassMat);
    winR.position.set(-0.2, 1.15, -0.581);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.28, 0.92), glassMat);
    windshield.position.set(0.63, 1.15, 0);
    const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.28, 0.92), glassMat);
    rearGlass.position.set(-0.93, 1.15, 0);
    g.add(cabin, winL, winR, windshield, rearGlass);
  }

  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.2, 1.32), lambert('#334155'));
  frontBumper.position.set(1.47, 0.46, 0);
  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.2, 1.32), lambert('#334155'));
  rearBumper.position.set(-1.47, 0.46, 0);

  const lightGeo = new THREE.BoxGeometry(0.05, 0.14, 0.26);
  [-0.4, 0.4].forEach((z) => {
    const head = new THREE.Mesh(lightGeo, basic('#FEF9C3'));
    head.position.set(1.455, 0.72, z);
    const tail = new THREE.Mesh(lightGeo, basic('#EF4444'));
    tail.position.set(-1.455, 0.72, z);
    g.add(head, tail);
  });

  g.add(frontBumper, rearBumper);

  if (options.taxi) {
    const sign = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, 0.3), basic('#FACC15'));
    sign.position.set(-0.15, 1.47, 0);
    g.add(sign);
  }

  g.userData.wheels = wheels;
  return g;
}

/** Roadster open-top low-poly menghadap +X (gaya Miata/RX7, panjang ~3.25, lebar ~1.3).
 *  Kabin terbuka dengan interior terlihat: lantai gelap, terowongan tengah, shifter,
 *  dasbor + gauge, setir miring, jok bucket, roll bar, dan windshield berbingkai. */
export function createRoadster(color = '#EF4444'): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = lambert(color);
  const darkMat = lambert('#1E293B');
  const cabinMat = lambert('#111827');
  const trimMat = lambert('#1F2937');
  const seatMat = lambert('#B98B5E');
  const seatAccentMat = lambert('#E7D3A8');
  const metalMat = lambert('#CBD5E1');
  const stripeMat = lambert('#F8FAFC');

  const addBox = (
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    rz = 0,
  ) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    if (rz) mesh.rotation.z = rz;
    g.add(mesh);
    return mesh;
  };

  const addProfile = (pts: [number, number][], depth: number, mat: THREE.Material) => {
    const shape = new THREE.Shape();
    shape.moveTo(pts[0][0], pts[0][1]);
    pts.slice(1).forEach(([px, py]) => shape.lineTo(px, py));
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: false,
      steps: 1,
      curveSegments: 1,
    });
    geo.translate(0, 0, -depth / 2);
    const mesh = new THREE.Mesh(geo, mat);
    g.add(mesh);
    return mesh;
  };

  // --- Roda (menyentuh y = 0) ---
  const wheels: THREE.Mesh[] = [];
  const wheelGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.2, 12);
  const hubGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.21, 8);
  const capGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.22, 8);
  [
    [1.0, 0.67],
    [1.0, -0.67],
    [-1.0, 0.67],
    [-1.0, -0.67],
  ].forEach(([x, z]) => {
    const wheel = new THREE.Mesh(wheelGeo, cabinMat);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(x, 0.3, z);
    const hub = new THREE.Mesh(hubGeo, metalMat);
    hub.rotation.x = Math.PI / 2;
    const cap = new THREE.Mesh(capGeo, darkMat);
    cap.rotation.x = Math.PI / 2;
    wheel.add(hub, cap);
    wheels.push(wheel);
    g.add(wheel);
  });

  // --- Bodi bawah & kabin ---
  addBox(2.82, 0.1, 1.16, cabinMat, -0.02, 0.28, 0); // lantai bawah
  addBox(1.34, 0.05, 1.1, cabinMat, -0.03, 0.35, 0); // lantai kabin gelap

  // Clip depan landai (kap mesin wedge) dan dek belakang.
  addProfile(
    [
      [0.66, 0.32],
      [1.54, 0.32],
      [1.64, 0.45],
      [1.56, 0.56],
      [1.28, 0.69],
      [0.88, 0.79],
      [0.66, 0.81],
    ],
    1.3,
    bodyMat,
  );
  addProfile(
    [
      [-1.58, 0.32],
      [-0.72, 0.32],
      [-0.72, 0.81],
      [-0.78, 0.84],
      [-1.36, 0.83],
      [-1.58, 0.72],
    ],
    1.3,
    bodyMat,
  );

  // Panel pintu kiri/kanan (tepi atas = beltline ~0.80) dan ambang samping.
  [-0.625, 0.625].forEach((z) => {
    addBox(1.38, 0.46, 0.12, bodyMat, -0.03, 0.57, z);
    addBox(0.16, 0.035, 0.03, trimMat, -0.26, 0.68, Math.sign(z) * 0.695); // handle pintu
    addBox(1.42, 0.06, 0.07, trimMat, -0.03, 0.34, Math.sign(z) * 0.665); // side skirt
    addBox(0.92, 0.26, 0.025, seatMat, -0.08, 0.58, Math.sign(z) * 0.558); // kartu pintu kulit
  });

  // Terowongan tengah + konsol + shifter + rem tangan.
  addBox(1.3, 0.24, 0.18, trimMat, -0.05, 0.48, 0);
  addBox(0.34, 0.06, 0.2, seatMat, -0.4, 0.61, 0);
  const shifter = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.11, 6), metalMat);
  shifter.position.set(0.1, 0.64, 0);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), basic('#F8FAFC'));
  knob.position.set(0.1, 0.705, 0);
  const brake = addBox(0.17, 0.035, 0.045, darkMat, -0.16, 0.62, 0.05);
  brake.rotation.z = 0.22;
  g.add(shifter, knob);

  // Jok bucket (dua sisi) dengan panel tengah lebih terang.
  [-0.33, 0.33].forEach((z) => {
    addBox(0.54, 0.13, 0.45, seatMat, -0.38, 0.49, z);
    addBox(0.36, 0.015, 0.22, seatAccentMat, -0.36, 0.562, z);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.68, 0.45), seatMat);
    back.position.set(-0.66, 0.8, z);
    back.rotation.z = 0.15;
    const insert = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.46, 0.24), seatAccentMat);
    insert.position.set(-0.583, 0.811, z);
    insert.rotation.z = 0.15;
    g.add(back, insert);
  });

  // Dasbor, binnacle gauge, layar tengah, dan trim bodi.
  addBox(0.22, 0.2, 1.18, trimMat, 0.53, 0.86, 0);
  addBox(0.26, 0.04, 1.2, darkMat, 0.51, 0.965, 0);
  addBox(0.03, 0.05, 1.14, bodyMat, 0.422, 0.9, 0);
  addBox(0.2, 0.16, 0.42, darkMat, 0.47, 0.97, 0.33); // binnacle pengemudi
  const gaugeRimGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.03, 10);
  const gaugeFaceGeo = new THREE.CylinderGeometry(0.058, 0.058, 0.034, 10);
  [0.24, 0.42].forEach((z, i) => {
    const rim = new THREE.Mesh(gaugeRimGeo, darkMat);
    rim.rotation.z = Math.PI / 2;
    rim.position.set(0.36, 0.975, z);
    const face = new THREE.Mesh(gaugeFaceGeo, basic(i === 0 ? '#E0F2FE' : '#FDE68A'));
    face.rotation.z = Math.PI / 2;
    face.position.set(0.354, 0.975, z);
    g.add(rim, face);
  });
  addBox(0.02, 0.11, 0.24, basic('#38BDF8'), 0.409, 0.88, -0.28); // layar konsol tengah
  addBox(0.03, 0.12, 0.06, darkMat, 0.41, 0.88, -0.06); // ventilasi

  // Kolom setir + setir miring (torus + 3 spoke + hub).
  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.28, 6), darkMat);
  column.position.set(0.365, 1.0, 0.33);
  column.rotation.z = 1.08;
  g.add(column);
  const wheelTilt = new THREE.Group();
  wheelTilt.position.set(0.245, 1.065, 0.33);
  wheelTilt.rotation.z = -0.28;
  const wheelFace = new THREE.Group();
  wheelFace.rotation.y = Math.PI / 2;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.026, 6, 16), lambert('#0F172A'));
  const spokeH = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.026, 0.03), metalMat);
  const spokeV = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.11, 0.03), metalMat);
  spokeV.position.y = -0.06;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.06, 8), metalMat);
  hub.rotation.x = Math.PI / 2;
  wheelFace.add(rim, spokeH, spokeV, hub);
  wheelTilt.add(wheelFace);
  g.add(wheelTilt);

  // Windshield berbingkai + kaca transparan.
  const glassMat = new THREE.MeshLambertMaterial({
    color: '#7DD3FC',
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.52, 1.04), glassMat);
  windshield.position.set(0.51, 0.985, 0);
  windshield.rotation.z = 0.8;
  g.add(windshield);
  [-0.54, 0.54].forEach((z) => addBox(0.055, 0.55, 0.06, trimMat, 0.51, 0.985, z, 0.8));
  addBox(0.07, 0.055, 1.15, trimMat, 0.323, 1.168, 0);
  addBox(0.06, 0.05, 1.15, trimMat, 0.695, 0.805, 0);

  // Spion samping.
  [-0.74, 0.74].forEach((z) => {
    addBox(0.04, 0.03, 0.08, trimMat, 0.52, 0.875, Math.sign(z) * 0.67);
    addBox(0.15, 0.075, 0.06, bodyMat, 0.5, 0.91, z);
    addBox(0.015, 0.05, 0.045, basic('#93C5FD'), 0.42, 0.91, z);
  });

  // Roll bar di belakang jok.
  const postGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.34, 8);
  [-0.47, 0.47].forEach((z) => {
    const post = new THREE.Mesh(postGeo, metalMat);
    post.position.set(-0.79, 0.97, z);
    g.add(post);
  });
  const hoop = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.08, 8), metalMat);
  hoop.rotation.x = Math.PI / 2;
  hoop.position.set(-0.79, 1.14, 0);
  const harness = addBox(0.04, 0.04, 1.0, trimMat, -0.75, 0.92, 0);
  g.add(hoop, harness);

  // Strip putih twin di kap dan dek belakang.
  [-0.13, 0.13].forEach((z) => {
    addBox(0.5, 0.012, 0.12, stripeMat, 1.12, 0.748, z, -0.29);
    addBox(0.62, 0.012, 0.12, stripeMat, -1.08, 0.862, z, 0.015);
  });

  // Pop-up headlight + lensa depan.
  [-0.4, 0.4].forEach((z) => {
    addBox(0.34, 0.055, 0.3, bodyMat, 1.24, 0.715, z);
    addBox(0.035, 0.075, 0.24, basic('#FEF9C3'), 1.415, 0.72, z);
  });

  // Bumper, intake, splitter, lampu belakang, knalpot.
  addBox(0.14, 0.06, 1.32, trimMat, 1.62, 0.33, 0);
  addBox(0.035, 0.14, 0.62, cabinMat, 1.655, 0.45, 0);
  [-0.5, 0.5].forEach((z) => {
    addBox(0.035, 0.1, 0.2, cabinMat, 1.64, 0.45, z);
    addBox(0.02, 0.055, 0.1, basic('#FEF9C3'), 1.665, 0.45, z);
  });
  addBox(0.1, 0.14, 1.3, trimMat, -1.58, 0.4, 0);
  addBox(0.045, 0.16, 1.14, cabinMat, -1.6, 0.66, 0);
  [-0.38, 0.38].forEach((z) => addBox(0.035, 0.1, 0.3, basic('#EF4444'), -1.635, 0.67, z));
  addBox(0.035, 0.035, 0.28, basic('#EF4444'), -1.635, 0.67, 0);
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.18, 8), metalMat);
  exhaust.rotation.z = Math.PI / 2;
  exhaust.position.set(-1.61, 0.29, 0.42);
  g.add(exhaust);

  g.userData.wheels = wheels;
  return g;
}

/** Motor/scooter low-poly menghadap +X (roda 2, panjang ~1.7). Opsi box untuk kotak antar. */
export function createMotorcycle(
  color = '#22C55E',
  options: { deliveryBox?: boolean } = {},
): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = lambert(color);
  const darkMat = lambert('#1E293B');
  const metalMat = lambert('#94A3B8');

  const wheels: THREE.Mesh[] = [];
  const wheelGeo = new THREE.CylinderGeometry(0.27, 0.27, 0.12, 12);
  const hubGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.13, 8);
  [-0.62, 0.62].forEach((x) => {
    const wheel = new THREE.Mesh(wheelGeo, darkMat);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(x, 0.27, 0);
    const hub = new THREE.Mesh(hubGeo, metalMat);
    hub.rotation.x = Math.PI / 2;
    wheel.add(hub);
    wheels.push(wheel);
    g.add(wheel);
  });

  const floorboard = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.08, 0.42), darkMat);
  floorboard.position.set(0.08, 0.36, 0);
  const rearBody = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.42, 0.46), bodyMat);
  rearBody.position.set(-0.38, 0.56, 0);
  const frontShield = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.66, 0.48), bodyMat);
  frontShield.position.set(0.5, 0.76, 0);
  frontShield.rotation.z = -0.18;
  const frontFender = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.08, 0.34), bodyMat);
  frontFender.position.set(0.62, 0.53, 0);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.1, 0.44), darkMat);
  seat.position.set(-0.26, 0.81, 0);
  const handlebar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.64), lambert('#334155'));
  handlebar.position.set(0.48, 1.1, 0);
  const stem = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.34, 0.07), darkMat);
  stem.position.set(0.49, 0.94, 0);
  const headlight = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.16, 0.2), basic('#FEF9C3'));
  headlight.position.set(0.6, 0.9, 0);
  const taillight = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.1, 0.18), basic('#EF4444'));
  taillight.position.set(-0.81, 0.65, 0);
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.55, 8), metalMat);
  exhaust.rotation.z = Math.PI / 2;
  exhaust.position.set(-0.5, 0.28, -0.24);
  const mirrorStalkGeo = new THREE.BoxGeometry(0.03, 0.2, 0.03);
  [-0.28, 0.28].forEach((z) => {
    const stalk = new THREE.Mesh(mirrorStalkGeo, darkMat);
    stalk.position.set(0.48, 1.22, z);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.09, 0.12), darkMat);
    mirror.position.set(0.48, 1.34, z);
    g.add(stalk, mirror);
  });

  g.add(floorboard, rearBody, frontShield, frontFender, seat, handlebar, stem, headlight, taillight, exhaust);

  if (options.deliveryBox) {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.48, 0.5), lambert('#F97316'));
    box.position.set(-0.68, 1.1, 0);
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.06, 0.52), lambert('#FDE68A'));
    strap.position.set(-0.68, 1.12, 0);
    g.add(box, strap);
  }

  g.userData.wheels = wheels;
  return g;
}

export { disposeGroup };
