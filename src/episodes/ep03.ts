import type {CharacterId} from '../assets/characters';
import type {FaceOverrides, FacePreset} from '../assets/expressions';
import type {HeroPose} from '../assets/hero';

export type Vec3 = [number, number, number];
export type StoryEnv = 'cafe' | 'park' | 'city' | 'room' | 'rooftop';
export type StorySpeaker = 'noelle' | 'kenz';
export type StoryActorKey = 'noelle' | 'kenz';

export const STORY_CHARACTER: Record<StoryActorKey, CharacterId> = {
  noelle: 'char8',
  kenz: 'char1',
};

export const STORY_PHASE: Record<StoryActorKey, number> = {
  noelle: 0.2,
  kenz: 0.37,
};

export type BeatHead = {
  x?: number;
  y?: number;
  z?: number;
  nod?: number;
  nodFreq?: number;
  nodOffset?: number;
  sway?: number;
  swayFreq?: number;
};

export type StoryBeat = {
  from: number;
  pose: HeroPose;
  face: FacePreset;
  faceOverrides?: FaceOverrides;
  head?: BeatHead;
  pos?: Vec3;
  rotY?: number;
  move?: {to: Vec3; frames: number; rotYTo?: number};
};

export type StoryActor = {
  key: StoryActorKey;
  home: Vec3;
  rotY: number;
  from?: number;
  to?: number;
  beats: StoryBeat[];
};

export type StoryCamera = {
  from: Vec3;
  to: Vec3;
  lookFrom: Vec3;
  lookTo: Vec3;
  fovFrom: number;
  fovTo: number;
  ease?: 'out' | 'inOut' | 'linear';
};

export type StoryShot = {
  id: string;
  job: number;
  frames: number;
  env: StoryEnv;
  camera: StoryCamera;
  actors: StoryActor[];
};

export type StorySfx = {
  frame: number;
  audio: string;
  volume: number;
};

export type StoryAmbientSegment = {
  env: StoryEnv;
  start: number;
  frames: number;
  audio: string;
};

export type StoryCaption = {
  start: number;
  end: number;
  text: string;
  speaker?: StorySpeaker;
  emphasis?: boolean;
};

export type StoryOverlay =
  | {kind: 'tag'; start: number; end: number; label: string}
  | {kind: 'endcard'; start: number; end: number; eyebrow: string; title: string; lines: string[]};

export type StoryJob = {
  id: string;
  audio: string;
  durationInFrames: number;
};

export const EP03_JOBS: StoryJob[] = [
  {id: 'vo', audio: 'voiceover-ep03.m4a', durationInFrames: 4510},
];

export const EP03_JOB_STARTS: number[] = [0];

export const EP03_TAIL_FRAMES = 135;
export const EP03_DURATION = 4645;

const ROOF_N: Vec3 = [-0.22, 0, -2.9];
const ROOF_K: Vec3 = [0.36, 0, -2.9];
const CAFE_N: Vec3 = [0.65, 0.18, 0.55];
const CAFE_K: Vec3 = [2.25, 0.18, 0.55];
const PARK_N: Vec3 = [-0.32, 0, 0.2];
const PARK_K: Vec3 = [0.72, 0, 0.55];
const CITY_N: Vec3 = [-0.55, 0, 0.95];
const CITY_K: Vec3 = [0.15, 0, 0.85];
const ROOM_N: Vec3 = [0.78, 0.16, -1.15];

const S = (id: string, frames: number, env: StoryEnv, camera: StoryShot['camera'], actors: StoryActor[]): StoryShot => ({
  id,
  job: 1,
  frames,
  env,
  camera,
  actors,
});

export const EP03_SHOTS: StoryShot[] = [
  // ---------- HOOK + CAFE (Job 1) ----------
  S(
    'S01',
    195,
    'rooftop',
    {
      from: [0.28, 1.4, 1.65],
      to: [0.2, 1.32, 1.22],
      lookFrom: [0.03, 1.12, -2.9],
      lookTo: [0.03, 1.15, -2.9],
      fovFrom: 43,
      fovTo: 41,
      ease: 'out',
    },
    [
      {
        key: 'noelle',
        home: ROOF_N,
        rotY: 0.15,
        beats: [
          {from: 0, pose: 'shy', face: 'blush', faceOverrides: {lookX: 0.35}, head: {x: 0.05, y: -0.22, nod: 0.02, nodFreq: 0.5}},
          {from: 100, pose: 'shy', face: 'sad', faceOverrides: {lookX: 0.35}, head: {x: 0.02, y: -0.15}},
        ],
      },
      {
        key: 'kenz',
        home: ROOF_K,
        rotY: -0.2,
        beats: [
          {from: 0, pose: 'binoculars', face: 'neutral', head: {x: -0.04}},
          {from: 155, pose: 'binoculars', face: 'smug', head: {x: -0.04}},
        ],
      },
    ],
  ),
  S(
    'S02',
    123,
    'rooftop',
    {
      from: [-0.08, 1.66, -0.05],
      to: [-0.04, 1.62, -0.3],
      lookFrom: [-0.2, 1.62, -2.9],
      lookTo: [-0.2, 1.62, -2.9],
      fovFrom: 36,
      fovTo: 34,
      ease: 'out',
    },
    [
      {
        key: 'noelle',
        home: ROOF_N,
        rotY: 0.25,
        beats: [
          {from: 0, pose: 'shy', face: 'happy', faceOverrides: {lookX: -0.15, blush: 0.9}, head: {y: 0.05}},
          {from: 58, pose: 'shy', face: 'smug', faceOverrides: {lookX: -0.1, blush: 0.7}, head: {y: 0.08}},
        ],
      },
    ],
  ),
  S(
    'S03',
    30,
    'rooftop',
    {
      from: [-0.05, 1.62, 0.3],
      to: [-0.05, 1.62, 0.1],
      lookFrom: [-0.2, 1.6, -2.9],
      lookTo: [-0.2, 1.6, -2.9],
      fovFrom: 36,
      fovTo: 35,
      ease: 'linear',
    },
    [
      {
        key: 'noelle',
        home: ROOF_N,
        rotY: 0.25,
        beats: [{from: 0, pose: 'point', face: 'smug', faceOverrides: {lookX: -0.1, blush: 0.7}}],
      },
    ],
  ),
  S(
    'S04',
    101,
    'cafe',
    {
      from: [1.45, 1.42, 6.5],
      to: [1.45, 1.32, 5.85],
      lookFrom: [1.45, 1.02, 0.55],
      lookTo: [1.45, 1.02, 0.55],
      fovFrom: 43,
      fovTo: 40,
      ease: 'out',
    },
    [
      {
        key: 'noelle',
        home: CAFE_N,
        rotY: 1.05,
        beats: [
          {from: 0, pose: 'sit', face: 'neutral', faceOverrides: {lookX: -0.3}},
          {from: 34, pose: 'sit', face: 'blush', faceOverrides: {lookX: -0.3, blush: 0.8}, head: {x: 0.04}},
          {from: 70, pose: 'sit', face: 'happy', faceOverrides: {lookX: -0.25, blush: 0.8}, head: {nod: 0.03, nodFreq: 0.6}},
        ],
      },
      {
        key: 'kenz',
        home: CAFE_K,
        rotY: -1.05,
        beats: [
          {from: 0, pose: 'sit', face: 'neutral', head: {x: 0.04}},
          {from: 18, pose: 'sit', face: 'neutral', faceOverrides: {lookX: 0.2}},
          {from: 70, pose: 'sit', face: 'neutral'},
        ],
      },
    ],
  ),
  S(
    'S05',
    83,
    'cafe',
    {
      from: [1.0, 1.46, 3.9],
      to: [0.85, 1.42, 3.35],
      lookFrom: [0.72, 1.32, 0.55],
      lookTo: [0.72, 1.32, 0.55],
      fovFrom: 36,
      fovTo: 33,
      ease: 'out',
    },
    [
      {
        key: 'noelle',
        home: CAFE_N,
        rotY: 1.05,
        beats: [
          {from: 0, pose: 'sit', face: 'blush', faceOverrides: {blush: 0.9}, head: {y: 0.06}},
          {from: 35, pose: 'sit', face: 'happy', faceOverrides: {blush: 0.9}, head: {nod: 0.03, nodFreq: 0.6}},
        ],
      },
    ],
  ),
  S(
    'S06',
    147,
    'cafe',
    {
      from: [1.72, 1.42, 4.1],
      to: [1.78, 1.38, 3.65],
      lookFrom: [1.75, 1.35, 0.55],
      lookTo: [1.78, 1.38, 0.55],
      fovFrom: 38,
      fovTo: 35,
      ease: 'out',
    },
    [
      {
        key: 'noelle',
        home: CAFE_N,
        rotY: 1.05,
        beats: [
          {from: 0, pose: 'sit', face: 'shock', faceOverrides: {blush: 0.5}},
          {from: 36, pose: 'sit', face: 'smug', faceOverrides: {blush: 0.6}},
          {from: 96, pose: 'sit', face: 'happy', faceOverrides: {blush: 0.6}, head: {y: 0.08}},
        ],
      },
      {
        key: 'kenz',
        home: CAFE_K,
        rotY: -1.05,
        beats: [
          {from: 0, pose: 'sit', face: 'neutral'},
          {from: 30, pose: 'sit', face: 'neutral', faceOverrides: {lookX: 0.15}, head: {nod: 0.04, nodFreq: 0.8}},
          {from: 100, pose: 'sit', face: 'neutral', faceOverrides: {lookX: -0.2}, head: {y: -0.12}},
        ],
      },
    ],
  ),
  // ---------- PARK + RAIN (Job 2) ----------
  S(
    'S07',
    146,
    'park',
    {
      from: [0.2, 1.45, 6.2],
      to: [0.15, 1.35, 5.7],
      lookFrom: [0.06, 1.14, 0.22],
      lookTo: [0.08, 1.15, 0.22],
      fovFrom: 41,
      fovTo: 38,
      ease: 'out',
    },
    [
      {
        key: 'noelle',
        home: PARK_N,
        rotY: 0.12,
        beats: [
          {from: 0, pose: 'sit', face: 'happy', faceOverrides: {blush: 0.4}, head: {x: 0.03}},
          {from: 62, pose: 'sit', face: 'happy', faceOverrides: {blush: 0.6}, head: {nod: 0.02, nodFreq: 0.5}},
        ],
      },
      {
        key: 'kenz',
        home: PARK_K,
        rotY: -0.3,
        beats: [
          {from: 0, pose: 'idle', face: 'neutral'},
          {from: 62, pose: 'idle', face: 'neutral', faceOverrides: {lookX: 0.3}},
        ],
      },
    ],
  ),
  S(
    'S08',
    65,
    'park',
    {
      from: [0.5, 1.64, 3.9],
      to: [0.56, 1.62, 3.5],
      lookFrom: [0.7, 1.58, 0.55],
      lookTo: [0.7, 1.58, 0.55],
      fovFrom: 36,
      fovTo: 34,
      ease: 'out',
    },
    [
      {
        key: 'kenz',
        home: PARK_K,
        rotY: -0.25,
        beats: [{from: 0, pose: 'idle', face: 'neutral', head: {x: 0.04, y: -0.08}}],
      },
    ],
  ),
  S(
    'S09',
    270,
    'park',
    {
      from: [0.22, 1.5, 6.4],
      to: [0.18, 1.44, 5.8],
      lookFrom: [0.14, 1.15, 0.25],
      lookTo: [0.14, 1.16, 0.25],
      fovFrom: 41,
      fovTo: 37,
      ease: 'out',
    },
    [
      {
        key: 'noelle',
        home: PARK_N,
        rotY: 0.1,
        beats: [
          {from: 0, pose: 'sit', face: 'blush', faceOverrides: {blush: 0.7, lookX: -0.2}},
          {from: 100, pose: 'sit', face: 'happy', faceOverrides: {blush: 0.8, lookX: -0.15}, head: {y: 0.12}},
          {from: 200, pose: 'sit', face: 'blush', faceOverrides: {blush: 0.95, lookX: -0.2}, head: {nod: 0.03, nodFreq: 0.7}},
        ],
      },
      {
        key: 'kenz',
        home: PARK_K,
        rotY: -0.3,
        beats: [
          {from: 0, pose: 'idle', face: 'neutral'},
          {from: 117, pose: 'think', face: 'neutral', head: {x: 0.05}},
          {from: 195, pose: 'idle', face: 'neutral', head: {y: -0.1}},
        ],
      },
    ],
  ),
  S(
    'S10',
    112,
    'park',
    {
      from: [0.48, 1.45, 5.0],
      to: [0.36, 1.4, 4.65],
      lookFrom: [0.26, 1.26, 0.35],
      lookTo: [0.26, 1.28, 0.35],
      fovFrom: 39,
      fovTo: 37,
      ease: 'out',
    },
    [
      {
        key: 'noelle',
        home: PARK_N,
        rotY: 0.25,
        beats: [
          {from: 0, pose: 'sit', face: 'smug', faceOverrides: {blush: 0.5, lookX: -0.15}},
          {from: 55, pose: 'sit', face: 'blush', faceOverrides: {blush: 0.8, lookX: -0.1}, head: {y: 0.1}},
        ],
      },
      {
        key: 'kenz',
        home: [0.7, 0, 0.45],
        rotY: -0.45,
        beats: [
          {from: 0, pose: 'confront', face: 'neutral'},
          {from: 15, pose: 'confront', face: 'neutral', head: {nod: 0.03, nodFreq: 0.6}},
          {from: 42, pose: 'idle', face: 'neutral', head: {y: 0.1}},
        ],
      },
    ],
  ),
  S(
    'S11',
    140,
    'city',
    {
      from: [2.25, 1.55, 6.0],
      to: [1.95, 1.5, 5.4],
      lookFrom: [0.05, 1.2, 0.82],
      lookTo: [0.55, 1.2, 0.82],
      fovFrom: 42,
      fovTo: 40,
      ease: 'out',
    },
    [
      {
        key: 'noelle',
        home: [-2.0, 0, 0.95],
        rotY: 1.57,
        beats: [
          {from: 0, pose: 'holdUmbrella', face: 'happy', move: {to: [-0.55, 0, 0.95], frames: 140}},
        ],
      },
      {
        key: 'kenz',
        home: [-1.45, 0, 0.72],
        rotY: 1.55,
        beats: [{from: 0, pose: 'walk', face: 'neutral', move: {to: [0.05, 0, 0.72], frames: 140}}],
      },
    ],
  ),
  S(
    'S12',
    53,
    'city',
    {
      from: [0.25, 1.58, 3.8],
      to: [0.2, 1.55, 3.4],
      lookFrom: [0.0, 1.52, 0.74],
      lookTo: [0.0, 1.52, 0.74],
      fovFrom: 36,
      fovTo: 34,
      ease: 'out',
    },
    [
      {
        key: 'kenz',
        home: [0.0, 0, 0.74],
        rotY: -0.65,
        beats: [{from: 0, pose: 'idle', face: 'neutral', head: {x: 0.03, y: -0.05}}],
      },
    ],
  ),
  S(
    'S13',
    68,
    'city',
    {
      from: [-0.45, 1.62, 3.9],
      to: [-0.5, 1.6, 3.5],
      lookFrom: [-0.55, 1.65, 0.95],
      lookTo: [-0.55, 1.65, 0.95],
      fovFrom: 38,
      fovTo: 36,
      ease: 'out',
    },
    [
      {
        key: 'noelle',
        home: CITY_N,
        rotY: 0.45,
        beats: [{from: 0, pose: 'holdUmbrellaIdle', face: 'blush', faceOverrides: {blush: 0.8, lookX: -0.15}, head: {y: 0.08}}],
      },
    ],
  ),
  S(
    'S14',
    167,
    'city',
    {
      from: [0.95, 1.5, 5.6],
      to: [0.75, 1.44, 5.15],
      lookFrom: [0.14, 1.3, 0.85],
      lookTo: [0.12, 1.3, 0.85],
      fovFrom: 41,
      fovTo: 38,
      ease: 'out',
    },
    [
      {
        key: 'noelle',
        home: CITY_N,
        rotY: 1.05,
        beats: [
          {from: 0, pose: 'holdUmbrellaIdle', face: 'happy', faceOverrides: {blush: 0.6}},
          {from: 105, pose: 'holdUmbrellaIdle', face: 'smug', faceOverrides: {blush: 0.7}, head: {y: 0.1}},
        ],
      },
      {
        key: 'kenz',
        home: CITY_K,
        rotY: -1.0,
        beats: [
          {from: 0, pose: 'idle', face: 'neutral'},
          {from: 33, pose: 'idle', face: 'neutral', faceOverrides: {browTilt: -0.2, lookX: -0.1}, head: {y: 0.12}},
          {from: 100, pose: 'idle', face: 'neutral', head: {y: -0.12}},
        ],
      },
    ],
  ),
  // ---------- COZY ROOM MONTAGE (Job 3) ----------
  S(
    'S15',
    144,
    'room',
    {
      from: [-0.2, 1.66, 3.6],
      to: [0.08, 1.55, 3.0],
      lookFrom: [0.35, 1.2, -1.3],
      lookTo: [0.3, 1.22, -1.3],
      fovFrom: 42,
      fovTo: 39,
      ease: 'out',
    },
    [
      {
        key: 'noelle',
        home: ROOM_N,
        rotY: 0.22,
        beats: [
          {from: 0, pose: 'sit', face: 'neutral', faceOverrides: {lookX: 0.2}},
          {from: 70, pose: 'sit', face: 'happy', faceOverrides: {lookX: 0.25, lookY: -0.2}, head: {y: 0.1}},
        ],
      },
    ],
  ),
  S(
    'S16',
    87,
    'room',
    {
      from: [0.85, 1.5, 1.55],
      to: [0.82, 1.42, 1.15],
      lookFrom: [0.78, 1.24, -1.15],
      lookTo: [0.78, 1.24, -1.15],
      fovFrom: 38,
      fovTo: 34,
      ease: 'out',
    },
    [
      {
        key: 'noelle',
        home: ROOM_N,
        rotY: 0.22,
        beats: [
          {from: 0, pose: 'holdPhone', face: 'shock', faceOverrides: {lookY: -0.45, blush: 0.5}},
          {from: 22, pose: 'holdPhone', face: 'happy', faceOverrides: {lookY: -0.4, blush: 0.9}, head: {nod: 0.03, nodFreq: 0.7}},
        ],
      },
    ],
  ),
  S(
    'S17',
    93,
    'room',
    {
      from: [0.22, 1.5, 1.95],
      to: [0.28, 1.46, 1.55],
      lookFrom: [0.72, 1.38, -1.15],
      lookTo: [0.74, 1.42, -1.15],
      fovFrom: 39,
      fovTo: 36,
      ease: 'out',
    },
    [
      {
        key: 'noelle',
        home: ROOM_N,
        rotY: 0.12,
        beats: [
          {from: 0, pose: 'sit', face: 'happy', faceOverrides: {lookX: -0.45, blush: 0.35}, head: {y: -0.15, sway: 0.18, swayFreq: 0.35}},
          {from: 40, pose: 'sit', face: 'smug', faceOverrides: {lookX: -0.45, blush: 0.45}, head: {y: -0.22, sway: 0.22, swayFreq: 0.3}},
        ],
      },
    ],
  ),
  S(
    'S18',
    96,
    'room',
    {
      from: [1.1, 1.45, 1.45],
      to: [0.95, 1.4, 1.15],
      lookFrom: [0.84, 1.3, -1.15],
      lookTo: [0.84, 1.32, -1.15],
      fovFrom: 36,
      fovTo: 34,
      ease: 'out',
    },
    [
      {
        key: 'noelle',
        home: ROOM_N,
        rotY: 0.22,
        beats: [
          {from: 0, pose: 'sit', face: 'neutral', faceOverrides: {lookY: -0.35, lookX: 0.25}},
          {from: 26, pose: 'sit', face: 'happy', faceOverrides: {lookY: -0.35, lookX: 0.25}, head: {y: 0.1}},
          {from: 50, pose: 'sit', face: 'smug', faceOverrides: {lookY: -0.3, lookX: 0.25}},
        ],
      },
    ],
  ),
  S(
    'S19',
    95,
    'room',
    {
      from: [0.32, 1.2, 1.6],
      to: [0.36, 1.08, 1.2],
      lookFrom: [0.86, 0.88, -1.1],
      lookTo: [0.82, 0.84, -1.1],
      fovFrom: 38,
      fovTo: 35,
      ease: 'out',
    },
    [
      {
        key: 'noelle',
        home: ROOM_N,
        rotY: 0.22,
        beats: [
          {from: 0, pose: 'sit', face: 'happy', faceOverrides: {lookY: -0.4, lookX: 0.35, blush: 0.5}, head: {x: 0.1}},
          {from: 50, pose: 'sit', face: 'smug', faceOverrides: {lookY: -0.4, lookX: 0.35, blush: 0.6}},
        ],
      },
    ],
  ),
  S(
    'S20',
    97,
    'room',
    {
      from: [0.25, 1.6, 2.5],
      to: [0.32, 1.72, 1.7],
      lookFrom: [0.15, 1.55, -1.6],
      lookTo: [0.08, 1.86, -2.4],
      fovFrom: 43,
      fovTo: 40,
      ease: 'out',
    },
    [
      {
        key: 'noelle',
        home: ROOM_N,
        rotY: 0.22,
        beats: [
          {from: 0, pose: 'sit', face: 'happy', faceOverrides: {lookX: 0.25, lookY: -0.25}},
          {from: 45, pose: 'sit', face: 'smug', faceOverrides: {lookX: 0.25, lookY: -0.25}, head: {y: 0.06}},
        ],
      },
    ],
  ),
  S(
    'S21',
    74,
    'room',
    {
      from: [-0.1, 1.55, 1.9],
      to: [-0.05, 1.62, 1.5],
      lookFrom: [0.65, 1.45, -1.15],
      lookTo: [0.65, 1.48, -1.15],
      fovFrom: 40,
      fovTo: 37,
      ease: 'inOut',
    },
    [
      {
        key: 'noelle',
        home: ROOM_N,
        rotY: 0.22,
        beats: [
          {from: 0, pose: 'sit', face: 'happy', faceOverrides: {lookX: -0.2, lookY: 0.25}, head: {x: -0.08}},
          {from: 32, pose: 'sit', face: 'smug', faceOverrides: {lookX: -0.25, lookY: 0.3}, head: {x: -0.22, y: 0.05}},
        ],
      },
    ],
  ),
  // ---------- ROOFTOP CONFESSION (Job 4) ----------
  S(
    'S22',
    139,
    'rooftop',
    {
      from: [0.82, 1.45, 1.45],
      to: [0.58, 1.36, 0.72],
      lookFrom: [0.06, 1.18, -2.9],
      lookTo: [0.06, 1.2, -2.9],
      fovFrom: 42,
      fovTo: 39,
      ease: 'out',
    },
    [
      {
        key: 'noelle',
        home: ROOF_N,
        rotY: 0.15,
        beats: [
          {from: 0, pose: 'shy', face: 'blush', faceOverrides: {blush: 0.8, lookX: 0.25}},
          {from: 55, pose: 'shy', face: 'blush', faceOverrides: {blush: 0.85, lookX: 0.25}, head: {x: 0.06, nod: 0.02, nodFreq: 0.5}},
          {from: 100, pose: 'shy', face: 'happy', faceOverrides: {blush: 0.7, lookX: 0.3}, head: {y: 0.1}},
        ],
      },
      {
        key: 'kenz',
        home: ROOF_K,
        rotY: -0.2,
        beats: [{from: 0, pose: 'binoculars', face: 'neutral', head: {x: -0.04}}],
      },
    ],
  ),
  S(
    'S23',
    176,
    'rooftop',
    {
      from: [-0.08, 1.65, 0.15],
      to: [-0.02, 1.62, -0.15],
      lookFrom: [-0.2, 1.6, -2.9],
      lookTo: [-0.12, 1.6, -2.9],
      fovFrom: 36,
      fovTo: 34,
      ease: 'out',
    },
    [
      {
        key: 'noelle',
        home: ROOF_N,
        rotY: 0.28,
        beats: [
          {from: 0, pose: 'shy', face: 'blush', faceOverrides: {blush: 0.9, lookX: -0.15}},
          {from: 25, pose: 'shy', face: 'blush', faceOverrides: {blush: 0.85, lookX: -0.15}, head: {nod: 0.03, nodFreq: 0.7}},
          {from: 116, pose: 'shy', face: 'happy', faceOverrides: {blush: 0.8, lookX: -0.15}},
        ],
      },
      {
        key: 'kenz',
        home: ROOF_K,
        rotY: -0.2,
        beats: [
          {from: 0, pose: 'binoculars', face: 'neutral', head: {x: -0.04}},
          {from: 120, pose: 'binoculars', face: 'neutral', head: {x: -0.04}},
          {from: 164, pose: 'binoculars', face: 'neutral', head: {x: -0.04}},
        ],
      },
    ],
  ),
  S(
    'S24',
    133,
    'rooftop',
    {
      from: [-0.1, 1.67, 0.25],
      to: [-0.06, 1.65, -0.1],
      lookFrom: [-0.2, 1.63, -2.9],
      lookTo: [-0.2, 1.63, -2.9],
      fovFrom: 36,
      fovTo: 34,
      ease: 'out',
    },
    [
      {
        key: 'noelle',
        home: ROOF_N,
        rotY: 0.22,
        beats: [
          {from: 0, pose: 'shy', face: 'blush', faceOverrides: {blush: 0.9, lookX: -0.1}},
          {from: 52, pose: 'shy', face: 'happy', faceOverrides: {blush: 0.95, lookX: -0.08}, head: {nod: 0.025, nodFreq: 0.6}},
        ],
      },
    ],
  ),
  S(
    'S25',
    156,
    'rooftop',
    {
      from: [0.45, 1.66, 0.35],
      to: [0.38, 1.6, -0.05],
      lookFrom: [0.34, 1.58, -2.9],
      lookTo: [0.34, 1.58, -2.9],
      fovFrom: 37,
      fovTo: 35,
      ease: 'out',
    },
    [
      {
        key: 'kenz',
        home: ROOF_K,
        rotY: -0.2,
        beats: [
          {from: 0, pose: 'binoculars', face: 'neutral', head: {x: -0.04}},
          {from: 16, pose: 'idle', face: 'neutral'},
          {from: 45, pose: 'idle', face: 'neutral'},
          {from: 56, pose: 'shock', face: 'shock', head: {x: 0.05}},
          {from: 72, pose: 'point', face: 'shock', faceOverrides: {lookX: -0.2}},
        ],
      },
    ],
  ),
  S(
    'S26',
    72,
    'rooftop',
    {
      from: [-0.1, 1.65, 0.0],
      to: [-0.08, 1.65, 0.2],
      lookFrom: [-0.2, 1.62, -2.9],
      lookTo: [-0.2, 1.62, -2.9],
      fovFrom: 36,
      fovTo: 35,
      ease: 'linear',
    },
    [
      {
        key: 'noelle',
        home: ROOF_N,
        rotY: 0.15,
        beats: [{from: 0, pose: 'shock', face: 'shock', head: {x: 0.04}}],
      },
    ],
  ),
  S(
    'S27',
    138,
    'rooftop',
    {
      from: [0.55, 1.48, 1.6],
      to: [0.45, 1.4, 1.15],
      lookFrom: [0.36, 1.05, -2.72],
      lookTo: [0.34, 1.05, -2.72],
      fovFrom: 44,
      fovTo: 41,
      ease: 'out',
    },
    [
      {
        key: 'noelle',
        home: ROOF_N,
        rotY: 0.2,
        beats: [
          {from: 0, pose: 'shock', face: 'shock'},
          {from: 20, pose: 'shy', face: 'sad', faceOverrides: {lookX: -0.25}},
          {from: 108, pose: 'shy', face: 'sad', faceOverrides: {lookX: -0.25}, head: {x: 0.1}},
        ],
      },
      {
        key: 'kenz',
        home: ROOF_K,
        rotY: -0.02,
        beats: [
          {from: 0, pose: 'point', face: 'neutral'},
          {from: 38, pose: 'point', face: 'neutral'},
          {from: 80, pose: 'point', face: 'neutral', head: {nod: 0.03, nodFreq: 0.7}},
          {from: 120, pose: 'point', face: 'neutral'},
        ],
      },
    ],
  ),
  S(
    'S28',
    119,
    'rooftop',
    {
      from: [-0.1, 1.65, 0.15],
      to: [-0.02, 1.62, -0.15],
      lookFrom: [-0.2, 1.62, -2.9],
      lookTo: [-0.2, 1.62, -2.9],
      fovFrom: 36,
      fovTo: 34,
      ease: 'out',
    },
    [
      {
        key: 'noelle',
        home: ROOF_N,
        rotY: 0.22,
        beats: [
          {from: 0, pose: 'shock', face: 'shock'},
          {from: 14, pose: 'shy', face: 'blush', faceOverrides: {blush: 0.9, lookX: -0.1}},
          {from: 55, pose: 'shy', face: 'happy', faceOverrides: {blush: 0.95, lookX: -0.08, tears: true}, head: {nod: 0.025, nodFreq: 0.6}},
        ],
      },
    ],
  ),
  S(
    'S29',
    181,
    'rooftop',
    {
      from: [0.66, 1.48, 1.7],
      to: [0.5, 1.42, 1.25],
      lookFrom: [0.26, 1.16, -2.7],
      lookTo: [0.24, 1.16, -2.7],
      fovFrom: 43,
      fovTo: 40,
      ease: 'out',
    },
    [
      {
        key: 'noelle',
        home: ROOF_N,
        rotY: 0.2,
        beats: [
          {from: 0, pose: 'shy', face: 'sad', faceOverrides: {lookX: -0.2}},
          {from: 108, pose: 'shy', face: 'sad', faceOverrides: {lookX: -0.2, lookY: 0.2}, head: {x: 0.12}},
        ],
      },
      {
        key: 'kenz',
        home: ROOF_K,
        rotY: -0.02,
        beats: [
          {from: 0, pose: 'idle', face: 'neutral', faceOverrides: {lookX: -0.3}},
          {from: 45, pose: 'idle', face: 'neutral', faceOverrides: {lookX: -0.3}},
          {from: 70, pose: 'idle', face: 'neutral', faceOverrides: {lookX: -0.3}},
        ],
      },
    ],
  ),
  S(
    'S30',
    165,
    'rooftop',
    {
      from: [0.5, 1.52, 0.1],
      to: [0.42, 1.48, -0.2],
      lookFrom: [0.34, 1.34, -2.9],
      lookTo: [0.34, 1.36, -2.9],
      fovFrom: 39,
      fovTo: 36,
      ease: 'out',
    },
    [
      {
        key: 'kenz',
        home: ROOF_K,
        rotY: -0.2,
        beats: [
          {from: 0, pose: 'idle', face: 'neutral'},
          {from: 12, pose: 'offer', face: 'neutral'},
          {from: 56, pose: 'offer', face: 'neutral'},
          {from: 112, pose: 'offer', face: 'neutral'},
        ],
      },
    ],
  ),
  S(
    'S31',
    97,
    'rooftop',
    {
      from: [-0.12, 1.64, 0.1],
      to: [-0.04, 1.62, -0.15],
      lookFrom: [-0.2, 1.6, -2.9],
      lookTo: [-0.2, 1.6, -2.9],
      fovFrom: 36,
      fovTo: 34,
      ease: 'out',
    },
    [
      {
        key: 'noelle',
        home: ROOF_N,
        rotY: 0.22,
        beats: [
          {from: 0, pose: 'coverMouth', face: 'shock', faceOverrides: {blush: 0.9, tears: true}},
          {from: 50, pose: 'coverMouth', face: 'happy', faceOverrides: {blush: 0.95, tears: true}, head: {nod: 0.02, nodFreq: 0.7}},
        ],
      },
    ],
  ),
  S(
    'S32',
    72,
    'rooftop',
    {
      from: [0.5, 1.6, 0.05],
      to: [0.44, 1.58, -0.15],
      lookFrom: [0.34, 1.6, -2.9],
      lookTo: [0.34, 1.6, -2.9],
      fovFrom: 36,
      fovTo: 34,
      ease: 'linear',
    },
    [
      {
        key: 'kenz',
        home: ROOF_K,
        rotY: -0.2,
        beats: [
          {from: 0, pose: 'idle', face: 'neutral', head: {x: 0.02}},
          {from: 60, pose: 'idle', face: 'neutral', head: {x: 0.02}},
        ],
      },
    ],
  ),
  S(
    'S33',
    76,
    'rooftop',
    {
      from: [-0.1, 1.63, 0.05],
      to: [-0.06, 1.62, -0.15],
      lookFrom: [-0.2, 1.6, -2.9],
      lookTo: [-0.2, 1.6, -2.9],
      fovFrom: 36,
      fovTo: 34,
      ease: 'linear',
    },
    [
      {
        key: 'noelle',
        home: ROOF_N,
        rotY: 0.22,
        beats: [
          {from: 0, pose: 'shy', face: 'happy', faceOverrides: {blush: 0.9, tears: true, lookX: -0.1}},
          {from: 42, pose: 'idle', face: 'happy', faceOverrides: {blush: 0.85, tears: true, lookX: -0.1}, head: {y: 0.08}},
        ],
      },
    ],
  ),
  S(
    'S34',
    130,
    'rooftop',
    {
      from: [0.62, 1.45, 1.45],
      to: [0.46, 1.4, 1.05],
      lookFrom: [0.2, 1.2, -2.8],
      lookTo: [0.2, 1.2, -2.8],
      fovFrom: 43,
      fovTo: 40,
      ease: 'out',
    },
    [
      {
        key: 'noelle',
        home: ROOF_N,
        rotY: 0.18,
        beats: [
          {from: 0, pose: 'shy', face: 'happy', faceOverrides: {blush: 0.9}},
          {from: 58, pose: 'shy', face: 'smug', faceOverrides: {blush: 0.8}},
        ],
      },
      {
        key: 'kenz',
        home: ROOF_K,
        rotY: -0.2,
        beats: [
          {from: 0, pose: 'idle', face: 'neutral'},
          {from: 12, pose: 'offer', face: 'smug'},
          {from: 70, pose: 'offer', face: 'smug', head: {x: 0.04}},
        ],
      },
    ],
  ),
  S(
    'S35',
    157,
    'rooftop',
    {
      from: [-0.08, 1.6, 0.0],
      to: [-0.04, 1.6, -0.3],
      lookFrom: [-0.2, 1.5, -2.9],
      lookTo: [-0.2, 1.54, -2.9],
      fovFrom: 37,
      fovTo: 35,
      ease: 'out',
    },
    [
      {
        key: 'noelle',
        home: ROOF_N,
        rotY: 0.22,
        beats: [
          {from: 0, pose: 'eatSandwich', face: 'happy', faceOverrides: {blush: 0.85, tears: true}},
          {from: 60, pose: 'eatSandwich', face: 'happy', faceOverrides: {blush: 0.7, tears: true}, head: {nod: 0.03, nodFreq: 0.8}},
          {from: 110, pose: 'eatSandwich', face: 'happy', faceOverrides: {blush: 0.6, tears: true}},
        ],
      },
    ],
  ),
  S(
    'S36',
    208,
    'rooftop',
    {
      from: [0.62, 1.42, 1.6],
      to: [0.5, 1.38, 1.25],
      lookFrom: [0.1, 1.16, -2.8],
      lookTo: [0.1, 1.16, -2.8],
      fovFrom: 43,
      fovTo: 40,
      ease: 'out',
    },
    [
      {
        key: 'noelle',
        home: ROOF_N,
        rotY: 0.18,
        beats: [
          {from: 0, pose: 'shy', face: 'happy', faceOverrides: {blush: 0.85}},
          {from: 22, pose: 'idle', face: 'happy', faceOverrides: {blush: 0.7}, head: {y: 0.08}},
          {from: 95, pose: 'idle', face: 'smug', faceOverrides: {blush: 0.6}},
        ],
      },
      {
        key: 'kenz',
        home: ROOF_K,
        rotY: -0.15,
        beats: [
          {from: 0, pose: 'idle', face: 'neutral'},
          {from: 30, pose: 'idle', face: 'neutral', faceOverrides: {lookX: 0.3}},
          {from: 92, pose: 'idle', face: 'smug', faceOverrides: {lookX: 0.3}, head: {y: 0.08}},
          {from: 150, pose: 'idle', face: 'smug', faceOverrides: {lookX: 0.3}},
        ],
      },
    ],
  ),
  S(
    'S37',
    240,
    'rooftop',
    {
      from: [0.62, 1.4, 0.9],
      to: [0.45, 1.52, 3.3],
      lookFrom: [0.06, 1.16, -2.8],
      lookTo: [0.06, 1.22, -2.8],
      fovFrom: 41,
      fovTo: 40,
      ease: 'inOut',
    },
    [
      {
        key: 'noelle',
        home: ROOF_N,
        rotY: 0.15,
        beats: [
          {from: 0, pose: 'idle', face: 'happy', faceOverrides: {blush: 0.8}},
          {from: 60, pose: 'shy', face: 'happy', faceOverrides: {blush: 0.85, tears: true}, head: {y: 0.12}},
        ],
      },
      {
        key: 'kenz',
        home: ROOF_K,
        rotY: -0.15,
        beats: [
          {from: 0, pose: 'idle', face: 'neutral'},
          {from: 45, pose: 'idle', face: 'smug', faceOverrides: {lookX: 0.3}, head: {y: 0.08}},
        ],
      },
    ],
  ),
];

export const EP03_CAPTIONS: StoryCaption[] = [
  // S01
  {start: 2, end: 35, text: 'He asked me to meet him', speaker: 'noelle'},
  {start: 35, end: 106, text: 'on a rooftop at sunset.', speaker: 'noelle'},
  {start: 106, end: 195, text: "Shh. You're scaring the pigeon.", speaker: 'kenz'},
  // S02
  {start: 195, end: 244, text: "I'm not delusional.", speaker: 'noelle'},
  {start: 244, end: 317, text: "I'm just... observant.", speaker: 'noelle'},
  // S03
  {start: 317, end: 348, text: 'Sign number one:', speaker: 'noelle'},
  // S04
  {start: 348, end: 385, text: 'he pushed his coffee', speaker: 'noelle'},
  {start: 385, end: 449, text: 'toward me without saying a word.', speaker: 'noelle'},
  // S05
  {start: 449, end: 477, text: "That's basically", speaker: 'noelle'},
  {start: 477, end: 532, text: 'a marriage proposal, right?', speaker: 'noelle'},
  // S06
  {start: 532, end: 566, text: "That's mine.", speaker: 'kenz'},
  {start: 567, end: 627, text: "He's so mysterious.", speaker: 'noelle'},
  {start: 629, end: 679, text: 'I can hear you.', speaker: 'kenz'},
  // S07
  {start: 679, end: 713, text: 'Sign number two:', speaker: 'noelle'},
  {start: 713, end: 752, text: 'he gave me his jacket', speaker: 'noelle'},
  {start: 752, end: 825, text: 'because I said I was cold.', speaker: 'noelle'},
  // S08
  {start: 825, end: 890, text: 'I was sweating.', speaker: 'kenz'},
  // S09
  {start: 894, end: 948, text: 'He would rather overheat', speaker: 'noelle'},
  {start: 948, end: 1007, text: 'than watch me shiver.', speaker: 'noelle'},
  {start: 1007, end: 1032, text: "It's literally", speaker: 'kenz'},
  {start: 1032, end: 1065, text: 'seventy-five degrees.', speaker: 'kenz'},
  {start: 1091, end: 1160, text: 'So protective.', speaker: 'noelle'},
  // S10
  {start: 1161, end: 1218, text: 'Give me my jacket back.', speaker: 'kenz'},
  {start: 1220, end: 1272, text: 'Denied.', speaker: 'noelle'},
  // S11
  {start: 1272, end: 1305, text: 'Sign number three:', speaker: 'noelle'},
  {start: 1305, end: 1340, text: 'he walked me home', speaker: 'noelle'},
  {start: 1340, end: 1412, text: 'in the rain with one umbrella.', speaker: 'noelle'},
  // S12
  {start: 1412, end: 1465, text: 'You were holding it.', speaker: 'kenz'},
  // S13
  {start: 1471, end: 1533, text: 'We shared a moment.', speaker: 'noelle'},
  // S14
  {start: 1533, end: 1566, text: 'You were holding it.', speaker: 'kenz'},
  {start: 1566, end: 1610, text: 'I was getting soaked.', speaker: 'kenz'},
  {start: 1657, end: 1700, text: 'So romantic.', speaker: 'noelle'},
  // S15
  {start: 1728, end: 1782, text: "And don't even get me started", speaker: 'noelle'},
  {start: 1782, end: 1844, text: 'on the first forty-six signs.', speaker: 'noelle'},
  // S16
  {start: 1844, end: 1870, text: 'Sign nine:', speaker: 'noelle'},
  {start: 1870, end: 1931, text: 'he liked my message at two a.m.', speaker: 'noelle'},
  // S17
  {start: 1931, end: 1965, text: 'Sign twenty-three:', speaker: 'noelle'},
  {start: 1965, end: 2024, text: "he remembered my dog's name.", speaker: 'noelle'},
  // S18
  {start: 2024, end: 2052, text: 'Sign thirty-one:', speaker: 'noelle'},
  {start: 2052, end: 2075, text: 'he let me win', speaker: 'noelle'},
  {start: 2075, end: 2120, text: 'at rock paper scissors.', speaker: 'noelle'},
  // S19
  {start: 2120, end: 2155, text: 'Sign forty:', speaker: 'noelle'},
  {start: 2155, end: 2218, text: 'he gave me the last fry.', speaker: 'noelle'},
  // S20
  {start: 2215, end: 2254, text: 'I made a chart.', speaker: 'noelle'},
  {start: 2254, end: 2316, text: 'For legal purposes.', speaker: 'noelle'},
  // S21
  {start: 2312, end: 2360, text: 'Which brings us back to tonight.', speaker: 'noelle'},
  // S22
  {start: 2386, end: 2463, text: 'Okay. Deep breath.', speaker: 'noelle'},
  {start: 2463, end: 2512, text: 'I can do this.', speaker: 'noelle'},
  // S23
  {start: 2550, end: 2569, text: 'Kenz...', speaker: 'noelle'},
  {start: 2569, end: 2640, text: 'I need to tell you something.', speaker: 'noelle'},
  {start: 2645, end: 2698, text: 'Mm.', speaker: 'kenz'},
  // S24
  {start: 2701, end: 2735, text: 'Every time you do something', speaker: 'noelle'},
  {start: 2735, end: 2767, text: 'weirdly nice,', speaker: 'noelle'},
  {start: 2767, end: 2838, text: 'I hear wedding bells.', speaker: 'noelle'},
  // S25
  {start: 2834, end: 2872, text: "There's a pigeon.", speaker: 'kenz'},
  {start: 2904, end: 2982, text: "Oh no. He's eating my sandwich.", speaker: 'kenz'},
  // S26
  {start: 3016, end: 3062, text: 'What?', speaker: 'noelle'},
  // S27
  {start: 3062, end: 3097, text: 'The crusts.', speaker: 'kenz'},
  {start: 3097, end: 3140, text: 'I cut the crusts off for you.', speaker: 'kenz'},
  {start: 3140, end: 3168, text: "He's eating them.", speaker: 'kenz'},
  // S28
  {start: 3211, end: 3279, text: 'You cut the crusts off...', speaker: 'noelle'},
  {start: 3279, end: 3319, text: 'for me?', speaker: 'noelle'},
  // S29
  {start: 3319, end: 3380, text: "The pigeon. He's still going.", speaker: 'kenz'},
  {start: 3431, end: 3490, text: "I'm in love with a birdwatcher.", speaker: 'noelle'},
  // S30
  {start: 3512, end: 3558, text: 'I made two.', speaker: 'kenz'},
  {start: 3558, end: 3616, text: "The other one's yours.", speaker: 'kenz'},
  {start: 3616, end: 3665, text: 'Crusts off.', speaker: 'kenz'},
  // S31
  {start: 3684, end: 3710, text: 'You remembered', speaker: 'noelle'},
  {start: 3710, end: 3762, text: 'I hate crusts?', speaker: 'noelle'},
  // S32
  {start: 3762, end: 3836, text: "You've told me eleven times.", speaker: 'kenz'},
  // S33
  {start: 3834, end: 3908, text: "That's sign number forty-seven.", speaker: 'noelle'},
  // S34
  {start: 3910, end: 3977, text: 'Sure. You gonna eat it,', speaker: 'kenz'},
  {start: 3977, end: 4036, text: 'or make another chart?', speaker: 'kenz'},
  // S35
  {start: 4040, end: 4078, text: 'Shut up.', speaker: 'noelle'},
  {start: 4078, end: 4140, text: "I'm crying.", speaker: 'noelle'},
  {start: 4142, end: 4197, text: "It's a sandwich.", speaker: 'kenz'},
  // S36
  {start: 4197, end: 4244, text: "It's love, Kenz.", speaker: 'noelle'},
  {start: 4295, end: 4348, text: "That's turkey.", speaker: 'kenz'},
  // S37
  {start: 4434, end: 4467, text: 'Sign number forty-seven:', speaker: 'noelle'},
  {start: 4467, end: 4510, text: 'the crusts.', speaker: 'noelle'},
];

export const EP03_OVERLAYS: StoryOverlay[] = [
  {kind: 'tag', start: 318, end: 348, label: 'sign #1'},
  {kind: 'tag', start: 679, end: 724, label: 'sign #2'},
  {kind: 'tag', start: 1272, end: 1318, label: 'sign #3'},
  {kind: 'endcard', start: 4508, end: 4645, eyebrow: 'episode 03', title: 'the signs.', lines: ['sign #47: the crusts.']},
];

export const EP03_SHOT_STARTS: number[] = [];
{
  let acc = 0;
  for (const shot of EP03_SHOTS) {
    EP03_SHOT_STARTS.push(acc);
    acc += shot.frames;
  }
}

export function getActiveStoryShot(frame: number) {
  const clamped = Math.max(0, Math.min(frame, Math.max(0, EP03_DURATION - 1)));
  let index = 0;
  for (let i = 0; i < EP03_SHOT_STARTS.length; i++) {
    if (clamped >= EP03_SHOT_STARTS[i]) index = i;
  }
  return {
    index,
    shot: EP03_SHOTS[index],
    localFrame: clamped - (EP03_SHOT_STARTS[index] ?? 0),
  };
}

export const STORY_SPEAKER_COLOR: Record<StorySpeaker, string> = {
  noelle: '#FBCFE8',
  kenz: '#E2E8F0',
};

export const EP03_SFX: StorySfx[] = [
  {frame: 4, audio: 'sfx/ep03-sparkle-ding.wav', volume: 0.45},
  {frame: 150, audio: 'sfx/ep03-pigeon-coo.wav', volume: 0.5},
  {frame: 318, audio: 'sfx/ep03-needle-scratch.wav', volume: 0.45},
  {frame: 385, audio: 'sfx/ep03-mug-clink.wav', volume: 0.45},
  {frame: 455, audio: 'sfx/ep03-sparkle-ding.wav', volume: 0.4},
  {frame: 532, audio: 'sfx/ep03-mug-clink.wav', volume: 0.35},
  {frame: 690, audio: 'sfx/ep03-steps-soft.wav', volume: 0.35},
  {frame: 1220, audio: 'sfx/ep03-bag-rustle.wav', volume: 0.4},
  {frame: 1272, audio: 'sfx/ep03-steps-soft.wav', volume: 0.5},
  {frame: 1350, audio: 'sfx/ep03-steps-soft.wav', volume: 0.4},
  {frame: 1471, audio: 'sfx/ep03-sparkle-ding.wav', volume: 0.4},
  {frame: 1850, audio: 'sfx/ep03-phone-buzz.wav', volume: 0.55},
  {frame: 1965, audio: 'sfx/ep03-sparkle-ding.wav', volume: 0.4},
  {frame: 2040, audio: 'sfx/ep03-heartbeat.wav', volume: 0.4},
  {frame: 2160, audio: 'sfx/ep03-bag-rustle.wav', volume: 0.4},
  {frame: 2218, audio: 'sfx/ep03-sparkle-ding.wav', volume: 0.45},
  {frame: 2312, audio: 'sfx/ep03-heartbeat.wav', volume: 0.35},
  {frame: 2390, audio: 'sfx/ep03-heartbeat.wav', volume: 0.4},
  {frame: 2450, audio: 'sfx/ep03-heartbeat.wav', volume: 0.35},
  {frame: 2768, audio: 'sfx/ep03-sparkle-ding.wav', volume: 0.45},
  {frame: 2834, audio: 'sfx/ep03-pigeon-coo.wav', volume: 0.5},
  {frame: 2904, audio: 'sfx/ep03-bird-flap.wav', volume: 0.5},
  {frame: 3062, audio: 'sfx/ep03-pigeon-coo.wav', volume: 0.5},
  {frame: 3140, audio: 'sfx/ep03-bird-flap.wav', volume: 0.4},
  {frame: 3212, audio: 'sfx/ep03-sparkle-ding.wav', volume: 0.45},
  {frame: 3320, audio: 'sfx/ep03-pigeon-coo.wav', volume: 0.45},
  {frame: 3500, audio: 'sfx/ep03-bag-rustle.wav', volume: 0.5},
  {frame: 3665, audio: 'sfx/ep03-warm-chime.wav', volume: 0.45},
  {frame: 3838, audio: 'sfx/ep03-sparkle-ding.wav', volume: 0.4},
  {frame: 3915, audio: 'sfx/ep03-bag-rustle.wav', volume: 0.35},
  {frame: 4198, audio: 'sfx/ep03-sparkle-ding.wav', volume: 0.45},
  {frame: 4344, audio: 'sfx/ep03-pigeon-coo.wav', volume: 0.35},
  {frame: 4434, audio: 'sfx/ep03-warm-chime.wav', volume: 0.45},
  {frame: 4510, audio: 'sfx/ep03-warm-chime.wav', volume: 0.5},
  {frame: 4520, audio: 'sfx/ep03-pigeon-coo.wav', volume: 0.35},
];

const AMBIENT_AUDIO: Record<StoryEnv, string> = {
  cafe: 'sfx/ep03-cafe.wav',
  park: 'sfx/ep03-park.wav',
  city: 'sfx/ep03-city.wav',
  room: 'sfx/ep03-room.wav',
  rooftop: 'sfx/ep03-rooftop.wav',
};

export const EP03_AMBIENT_SEGMENTS: StoryAmbientSegment[] = [];
{
  let start = 0;
  for (const shot of EP03_SHOTS) {
    const last = EP03_AMBIENT_SEGMENTS[EP03_AMBIENT_SEGMENTS.length - 1];
    if (last && last.env === shot.env) {
      last.frames += shot.frames;
    } else {
      EP03_AMBIENT_SEGMENTS.push({env: shot.env, start, frames: shot.frames, audio: AMBIENT_AUDIO[shot.env]});
    }
    start += shot.frames;
  }
}
