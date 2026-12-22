import type { CharacterId } from '../assets/characters';

export type DemoActorSpec = {
  id: CharacterId;
  x: number;
  z: number;
  rotY: number;
};

export type DemoShot = {
  id: string;
  durationInFrames: number;
  /** Karakter yang di-zoom pada shot ini. Kosongkan untuk shot penutup semua karakter. */
  zoomTarget?: CharacterId;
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

export const DEMO_OFFICE_SHOTS: DemoShot[] = [
  { id: 'rian', durationInFrames: 120, zoomTarget: 'char4' },
  { id: 'kenz', durationInFrames: 120, zoomTarget: 'char1' },
  { id: 'kairo', durationInFrames: 120, zoomTarget: 'char3' },
  { id: 'kasya', durationInFrames: 120, zoomTarget: 'char2' },
  { id: 'semua', durationInFrames: 120 },
];

/** Kamera wide yang menampilkan keempat karakter (full body) di dalam ruangan. */
export const DEMO_WIDE_CAMERA: DemoCameraKey = {
  position: [0.1, 1.5, 9.0],
  lookAt: [0.1, 1.0, -0.5],
  fov: 42,
};

/** Kamera awal shot penutup (sedikit lebih dekat) yang lalu menarik ke wide. */
export const DEMO_FINAL_START_CAMERA: DemoCameraKey = {
  position: [-0.1, 1.5, 6.6],
  lookAt: [-0.1, 1.05, -0.5],
  fov: 42,
};

/** Kamera zoom per karakter, dipilih agar wajah dan pose masing-masing terlihat jelas. */
export const DEMO_ZOOM_CAMERAS: Record<CharacterId, DemoCameraKey> = {
  char4: {
    position: [-0.85, 1.4, 1.6],
    lookAt: [-1.2, 1.0, -2.2],
    fov: 38,
  },
  char1: {
    position: [3.44, 1.4, 1.25],
    lookAt: [0.1, 0.9, -0.55],
    fov: 42,
  },
  char3: {
    position: [-1.36, 1.45, 1.28],
    lookAt: [1.7, 1.1, -0.55],
    fov: 40,
  },
  char2: {
    position: [0.8, 1.5, 4.9],
    lookAt: [0.8, 1.05, 0.7],
    fov: 38,
  },
};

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
