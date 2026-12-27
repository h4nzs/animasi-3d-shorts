import type { CharacterId } from '../assets/characters';

export type DemoActorSpec = {
  id: CharacterId;
  x: number;
  z: number;
  rotY: number;
};

export type DemoEasing = 'inOutCubic' | 'outCubic' | 'linear';

export type DemoShot = {
  id: string;
  durationInFrames: number;
  /** Karakter yang disorot pada shot ini. Kosongkan untuk shot penutup semua karakter. */
  zoomTarget?: CharacterId;
  /** Kamera awal shot relatif terhadap frame lokal shot (boleh sama dengan shot sebelumnya untuk gerak kontinu). */
  cameraFrom: DemoCameraKey;
  /** Kamera akhir shot. */
  cameraTo: DemoCameraKey;
  /** Rentang frame lokal saat kamera bergerak dari cameraFrom ke cameraTo. */
  moveStart: number;
  moveEnd: number;
  easing: DemoEasing;
};

export type DemoCameraKey = {
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
};

/** Penempatan aktor demo kantor (lantai y = 0, 1 karakter = 2.0 unit). */
export const DEMO_OFFICE_ACTORS: DemoActorSpec[] = [
  // Rian: duduk di meja, mengetik dengan wajah kelelahan
  { id: 'char4', x: -1.05, z: -2.36, rotY: -0.15 },
  // Kenz: duduk menyender santai di kursi, menghadap Kairo
  { id: 'char1', x: 0.1, z: -0.55, rotY: 1.25 },
  // Kairo: berdiri terkejut menatap Kenz
  { id: 'char3', x: 1.7, z: -0.55, rotY: -1.35 },
  // Kasya: berdiri di antara Kenz dan Kairo, menghadap kamera
  { id: 'char2', x: 0.8, z: 0.7, rotY: -0.08 },
];

/** Kamera wide yang menampilkan keempat karakter (full body) di dalam ruangan. */
export const DEMO_WIDE_CAMERA: DemoCameraKey = {
  position: [0.1, 1.5, 9.0],
  lookAt: [0.1, 1.0, -0.5],
  fov: 42,
};

/**
 * Kamera per karakter untuk rasio 9:16:
 * - subjek mengisi ~60-75% tinggi frame,
 * - garis mata di sekitar sepertiga atas (eye-level atau sedikit low-angle),
 * - kamera berada di depan arah hadap karakter, bukan selalu dari +Z.
 */
export const DEMO_ZOOM_CAMERAS: Record<'char1' | 'char2' | 'char3' | 'char4', DemoCameraKey> = {
  // Rian: medium shot duduk di meja; mata di ~sepertiga atas, laptop tetap masuk frame.
  char4: {
    position: [-0.9, 1.29, 0.6],
    lookAt: [-1.15, 1.0, -2.15],
    fov: 38,
  },
  // Kenz: medium shot duduk menyender, menghadap kanan ke Kairo.
  char1: {
    position: [2.79, 1.42, 0.9],
    lookAt: [0.0, 1.0, -0.6],
    fov: 38,
  },
  // Kairo: full body berdiri, sedikit low-angle agar kagetnya terasa lebih besar.
  char3: {
    position: [-1.47, 0.95, 1.35],
    lookAt: [1.7, 1.3, -0.55],
    fov: 38,
  },
  // Kasya: medium shot dari lutut ke atas, eye-level, blush & lirikan terbaca jelas.
  char2: {
    position: [0.8, 1.55, 3.6],
    lookAt: [0.8, 1.38, 0.7],
    fov: 36,
  },
};

/** Geser kamera mendekat ke lookAt sebesar `ratio` (0.04 = 4% lebih dekat). */
function pushIn(camera: DemoCameraKey, ratio: number): DemoCameraKey {
  const [lx, ly, lz] = camera.lookAt;
  const k = 1 - ratio;
  return {
    ...camera,
    position: [
      lx + (camera.position[0] - lx) * k,
      ly + (camera.position[1] - ly) * k,
      lz + (camera.position[2] - lz) * k,
    ],
  };
}

const KASYA_END_CAMERA = pushIn(DEMO_ZOOM_CAMERAS.char2, 0.04);

/**
 * Struktur transisi kamera demo kantor (5 shot x 120f = 600f / 20 dtk):
 * 1. Rian  : establishing WIDE singkat -> push-in ke Rian (satu-satunya zoom dari wide).
 * 2. Kenz  : HARD CUT langsung ke framing Kenz + dorongan pelan 4,5% (tanpa reset ke wide).
 * 3. Kairo : HARD CUT langsung ke framing Kairo + dorongan pelan 4,5%.
 * 4. Kasya : HARD CUT langsung ke framing Kasya + dorongan pelan 4%.
 * 5. Semua : lanjut mulus dari kamera akhir Kasya -> pullback ke WIDE, tahan di wide.
 */
export const DEMO_OFFICE_SHOTS: DemoShot[] = [
  {
    id: 'rian',
    durationInFrames: 120,
    zoomTarget: 'char4',
    cameraFrom: DEMO_WIDE_CAMERA,
    cameraTo: DEMO_ZOOM_CAMERAS.char4,
    moveStart: 12,
    moveEnd: 80,
    easing: 'inOutCubic',
  },
  {
    id: 'kenz',
    durationInFrames: 120,
    zoomTarget: 'char1',
    cameraFrom: DEMO_ZOOM_CAMERAS.char1,
    cameraTo: pushIn(DEMO_ZOOM_CAMERAS.char1, 0.045),
    moveStart: 0,
    moveEnd: 120,
    easing: 'linear',
  },
  {
    id: 'kairo',
    durationInFrames: 120,
    zoomTarget: 'char3',
    cameraFrom: DEMO_ZOOM_CAMERAS.char3,
    cameraTo: pushIn(DEMO_ZOOM_CAMERAS.char3, 0.045),
    moveStart: 0,
    moveEnd: 120,
    easing: 'linear',
  },
  {
    id: 'kasya',
    durationInFrames: 120,
    zoomTarget: 'char2',
    cameraFrom: DEMO_ZOOM_CAMERAS.char2,
    cameraTo: KASYA_END_CAMERA,
    moveStart: 0,
    moveEnd: 120,
    easing: 'linear',
  },
  {
    id: 'semua',
    durationInFrames: 120,
    cameraFrom: KASYA_END_CAMERA,
    cameraTo: DEMO_WIDE_CAMERA,
    moveStart: 0,
    moveEnd: 100,
    easing: 'inOutCubic',
  },
];

export function getDemoDuration(shots: DemoShot[]): number {
  return shots.reduce((sum, s) => sum + s.durationInFrames, 0);
}

export function getActiveDemoShot(shots: DemoShot[], frame: number) {
  let cursor = 0;
  for (const shot of shots) {
    const end = cursor + shot.durationInFrames;
    if (frame >= cursor && frame < end) {
      return { shot, startFrame: cursor, endFrame: end };
    }
    cursor = end;
  }
  const last = shots[shots.length - 1];
  const lastStart = Math.max(0, getDemoDuration(shots) - last.durationInFrames);
  return { shot: last, startFrame: lastStart, endFrame: lastStart + last.durationInFrames };
}
