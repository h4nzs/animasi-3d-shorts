import type {CharacterId} from '../assets/characters';
import type {FaceOverrides, FacePreset} from '../assets/expressions';
import type {HeroPose} from '../assets/hero';

export type Vec3 = [number, number, number];
export type StoryEnv = 'classroom' | 'park' | 'cemetery' | 'city' | 'cafe' | 'rooftop';
export type StorySpeaker = 'narr' | 'kairo' | 'kenz' | 'kasya';

export type StoryActorKey = 'kairo' | 'kenz' | 'kasya' | 'lucian' | 'devon' | 'elise' | 'ingrid' | 'roan';

export const STORY_CHARACTER: Record<StoryActorKey, CharacterId> = {
  kairo: 'char3',
  kenz: 'char1',
  kasya: 'char2',
  lucian: 'char10',
  devon: 'char11',
  elise: 'char16',
  ingrid: 'char7',
  roan: 'char18',
};

export const STORY_PHASE: Record<StoryActorKey, number> = {
  kairo: 0,
  kenz: 0.37,
  kasya: 0.6,
  lucian: 0.9,
  devon: 1.2,
  elise: 1.5,
  ingrid: 1.8,
  roan: 2.1,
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
  /** Posisi root absolut (x, y, z) pada beat ini. */
  pos?: Vec3;
  rotY?: number;
  /** Geser dari posisi saat ini ke `to` selama `frames` frame mulai beat ini. */
  move?: {to: Vec3; frames: number; rotYTo?: number};
};

export type StoryActor = {
  key: StoryActorKey;
  home: Vec3;
  rotY: number;
  /** Aktor hanya tampil pada rentang local frame ini. */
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
  /** True untuk adegan kenangan/flashback: scene menambahkan tone hangat + vignette. */
  memory?: boolean;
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
  | {kind: 'chapter'; start: number; end: number; label: string; sub?: string}
  | {kind: 'tag'; start: number; end: number; label: string}
  | {kind: 'endcard'; start: number; end: number; eyebrow: string; title: string; lines: string[]};

export type StoryJob = {
  id: string;
  audio: string;
  durationInFrames: number;
};

export const EP02_JOBS: StoryJob[] = [
  {id: 'j1', audio: 'voiceover-ep02-j1-kairo-kasya.wav', durationInFrames: 675},
  {id: 'j2', audio: 'voiceover-ep02-j2-kairo-kenz-park.wav', durationInFrames: 654},
  {id: 'j3', audio: 'voiceover-ep02-j3-kairo-kasya-seek.wav', durationInFrames: 952},
  {id: 'j4', audio: 'voiceover-ep02-j4-kairo-kenz-missing.wav', durationInFrames: 960},
  {id: 'j5', audio: 'voiceover-ep02-j5-kairo-kenz-cemetery.wav', durationInFrames: 1254},
];

export const EP02_JOB_STARTS: number[] = [];
{
  let acc = 0;
  for (const job of EP02_JOBS) {
    EP02_JOB_STARTS.push(acc);
    acc += job.durationInFrames;
  }
}

export const EP02_TAIL_FRAMES = 135;
export const EP02_DURATION =
  EP02_JOB_STARTS[EP02_JOB_STARTS.length - 1] + EP02_JOBS[EP02_JOBS.length - 1].durationInFrames + EP02_TAIL_FRAMES;

export const EP02_SHOTS: StoryShot[] = [
  /* ------------------------------ J1 · 0–675 ------------------------------ */
  {
    id: 'S01',
    job: 0,
    frames: 90,
    env: 'park',
    camera: {
      from: [0.15, 1.65, 6.9],
      to: [0.1, 1.45, 5.9],
      lookFrom: [0.12, 1.05, 0.7],
      lookTo: [0.15, 1.14, 0.6],
      fovFrom: 39,
      fovTo: 35,
      ease: 'out',
    },
    actors: [
      {
        key: 'kairo',
        home: [-0.45, 0, 1.2],
        rotY: -0.25,
        beats: [
          {
            from: 0,
            pose: 'idle',
            face: 'neutral',
            faceOverrides: {lookX: -0.4, browTilt: 0.15},
            head: {x: 0.04, y: 0.2, sway: 0.3, swayFreq: 0.42},
          },
          {
            from: 44,
            pose: 'idle',
            face: 'neutral',
            faceOverrides: {lookX: 0.4, browTilt: 0.15},
            head: {x: 0.04, y: -0.2, sway: 0.3, swayFreq: 0.42},
          },
        ],
      },
      {
        key: 'kasya',
        home: [0.68, 0, 0.52],
        rotY: 0.1,
        beats: [
          {
            from: 0,
            pose: 'walk',
            face: 'smug',
            faceOverrides: {lookX: 0.25},
            pos: [-0.08, 0, 0.5],
            rotY: 0.35,
            move: {to: [0.68, 0, 0.52], frames: 56, rotYTo: 0.1},
          },
          {
            from: 56,
            pose: 'shy',
            face: 'happy',
            faceOverrides: {mouthScaleY: 1.05},
            head: {sway: 0.12, swayFreq: 0.45},
          },
        ],
      },
    ],
  },
  {
    id: 'S02',
    job: 0,
    frames: 90,
    env: 'park',
    camera: {
      from: [0.1, 1.55, 5.7],
      to: [0, 1.4, 5.0],
      lookFrom: [0, 1.05, 0.1],
      lookTo: [0, 1.05, 0.1],
      fovFrom: 42,
      fovTo: 37,
      ease: 'out',
    },
    actors: [
      {
        key: 'kairo',
        home: [-0.58, 0, 0.85],
        rotY: 0.35,
        beats: [
          {from: 0, pose: 'idle', face: 'neutral', faceOverrides: {lookX: 0.5}},
          {
            from: 2,
            pose: 'startled',
            face: 'shock',
            faceOverrides: {lookX: 0.5, lookY: 0},
            head: {y: 0.3},
          },
          {
            from: 26,
            pose: 'idle',
            face: 'happy',
            faceOverrides: {lookX: 0.55, mouthScaleY: 1.1},
            head: {y: 0.3, sway: 0.08, swayFreq: 0.5},
          },
          {from: 58, pose: 'wave', face: 'happy', faceOverrides: {lookX: 0.55}, head: {y: 0.3}},
        ],
      },
      {
        key: 'kasya',
        home: [0.45, 0, -0.25],
        rotY: -0.35,
        beats: [
          {from: 0, pose: 'shy', face: 'happy', faceOverrides: {lookX: -0.2}},
          {from: 3, pose: 'cheer', face: 'happy', faceOverrides: {mouthScaleY: 1.15}},
          {from: 46, pose: 'shy', face: 'blush', faceOverrides: {lookX: -0.2}, head: {sway: 0.12, swayFreq: 0.5}},
        ],
      },
    ],
  },
  {
    id: 'S03',
    job: 0,
    frames: 114,
    env: 'classroom',
    camera: {
      from: [-0.15, 1.85, 6.1],
      to: [0.05, 1.65, 5.2],
      lookFrom: [-0.25, 1.25, -1.0],
      lookTo: [-0.05, 1.32, -0.95],
      fovFrom: 46,
      fovTo: 42,
      ease: 'out',
    },
    actors: [
      {
        key: 'lucian',
        home: [-1.6, 0, -1.55],
        rotY: 0.35,
        beats: [
          {
            from: 0,
            pose: 'talk',
            face: 'talk',
            head: {sway: 0.18, swayFreq: 0.45, nod: 0.05, nodFreq: 1.2},
          },
          {from: 92, pose: 'idle', face: 'neutral', faceOverrides: {lookX: 0.7}, head: {y: 0.3}},
        ],
      },
      {
        key: 'kairo',
        home: [-0.42, 0, 0.27],
        rotY: 0.1,
        beats: [
          {from: 0, pose: 'sit', face: 'neutral', faceOverrides: {lookY: -0.35}, head: {x: 0.26}},
          {
            from: 92,
            pose: 'sit',
            face: 'shock',
            faceOverrides: {lookX: 0.8, lookY: 0},
            head: {x: 0.02, y: 0.2},
          },
        ],
      },
      {
        key: 'devon',
        home: [-0.42, 0, -1.41],
        rotY: 0,
        beats: [
          {from: 0, pose: 'sit', face: 'neutral', faceOverrides: {lookY: -0.2}, head: {x: 0.12}},
          {from: 92, pose: 'sit', face: 'neutral', faceOverrides: {lookX: 0.8}, head: {x: 0, y: 0.2}},
        ],
      },
      {
        key: 'elise',
        home: [0.42, 0, -1.41],
        rotY: 0,
        beats: [
          {
            from: 0,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookY: -0.15},
            head: {x: 0.1, sway: 0.08, swayFreq: 0.25},
          },
          {from: 92, pose: 'sit', face: 'neutral', faceOverrides: {lookX: 0.85}, head: {x: 0, y: 0.25}},
        ],
      },
    ],
  },
  {
    id: 'S04',
    job: 0,
    frames: 144,
    env: 'classroom',
    camera: {
      from: [0.15, 1.75, 6.4],
      to: [0.12, 1.58, 5.6],
      lookFrom: [0.15, 1.12, 0.3],
      lookTo: [0.18, 1.18, 0.3],
      fovFrom: 38,
      fovTo: 34,
      ease: 'out',
    },
    actors: [
      {
        key: 'kairo',
        home: [-0.42, 0, 0.27],
        rotY: 1.35,
        beats: [
          {from: 0, pose: 'sit', face: 'neutral', faceOverrides: {lookY: -0.35}, head: {x: 0.26}},
          {
            from: 44,
            pose: 'sit',
            face: 'shock',
            faceOverrides: {lookX: 0.6, lookY: 0},
            head: {x: 0.02, y: 0.15},
          },
          {
            from: 110,
            pose: 'sit',
            face: 'happy',
            faceOverrides: {lookX: 0.55, lookY: 0, mouthScaleY: 1.05},
            head: {x: 0, y: 0.12, sway: 0.08, swayFreq: 0.4},
          },
        ],
      },
      {
        key: 'kasya',
        home: [0.72, 0, 0.34],
        rotY: -1.4,
        beats: [
          {
            from: 0,
            pose: 'walk',
            face: 'happy',
            faceOverrides: {lookX: -0.3},
            pos: [2.35, 0, 0.34],
            rotY: -1.5,
            move: {to: [0.72, 0, 0.34], frames: 56, rotYTo: -1.4},
          },
          {
            from: 50,
            pose: 'shy',
            face: 'happy',
            faceOverrides: {lookX: -0.25, mouthScaleY: 1.05},
            head: {sway: 0.12, swayFreq: 0.5},
          },
          {
            from: 53,
            pose: 'talk',
            face: 'talk',
            faceOverrides: {lookX: -0.25},
            head: {sway: 0.1, swayFreq: 0.9, nod: 0.05, nodFreq: 1.1},
          },
          {
            from: 143,
            pose: 'shy',
            face: 'blush',
            faceOverrides: {lookX: -0.25},
            head: {sway: 0.12, swayFreq: 0.5},
          },
        ],
      },
      {
        key: 'elise',
        home: [0.42, 0, -1.41],
        rotY: 0,
        beats: [
          {from: 0, pose: 'sit', face: 'neutral', faceOverrides: {lookX: 0.2}, head: {x: 0.08}},
          {from: 30, pose: 'sit', face: 'neutral', faceOverrides: {lookX: 0.45}, head: {x: 0.02, y: 0.1}},
        ],
      },
      {
        key: 'devon',
        home: [-0.42, 0, -1.41],
        rotY: 0,
        beats: [{from: 0, pose: 'sit', face: 'neutral', faceOverrides: {lookX: 0.4}, head: {x: 0.04, y: 0.08}}],
      },
    ],
  },
  {
    id: 'S05',
    job: 0,
    frames: 78,
    env: 'classroom',
    camera: {
      from: [0.72, 1.5, 3.0],
      to: [0.52, 1.42, 2.55],
      lookFrom: [-0.4, 1.2, 0.3],
      lookTo: [-0.4, 1.2, 0.3],
      fovFrom: 35,
      fovTo: 33,
      ease: 'out',
    },
    actors: [
      {
        key: 'kairo',
        home: [-0.42, 0, 0.27],
        rotY: 1.35,
        beats: [
          {
            from: 0,
            pose: 'sit',
            face: 'happy',
            faceOverrides: {lookX: 0.5, mouthScaleY: 1.05},
            head: {y: 0.15, sway: 0.08, swayFreq: 0.5},
          },
          {
            from: 2,
            pose: 'sit',
            face: 'talk',
            faceOverrides: {lookX: 0.45},
            head: {sway: 0.1, swayFreq: 1.1, nod: 0.04, nodFreq: 1.0},
          },
          {
            from: 76,
            pose: 'sit',
            face: 'happy',
            faceOverrides: {lookX: 0.5, mouthScaleY: 1.1},
            head: {y: 0.12, sway: 0.1, swayFreq: 0.5},
          },
        ],
      },
      {
        key: 'kasya',
        home: [0.92, 0, 0.48],
        rotY: -1.2,
        beats: [
          {
            from: 0,
            pose: 'shy',
            face: 'happy',
            faceOverrides: {lookX: -0.25},
            head: {sway: 0.1, swayFreq: 0.5},
          },
        ],
      },
    ],
  },
  {
    id: 'S06',
    job: 0,
    frames: 159,
    env: 'classroom',
    camera: {
      from: [-0.95, 1.48, 2.85],
      to: [-0.82, 1.4, 2.5],
      lookFrom: [0.42, 1.2, 0.28],
      lookTo: [0.42, 1.2, 0.28],
      fovFrom: 35,
      fovTo: 33,
      ease: 'out',
    },
    actors: [
      {
        key: 'kasya',
        home: [0.42, 0, 0.27],
        rotY: -1.35,
        beats: [
          {
            from: 0,
            pose: 'sit',
            face: 'talk',
            faceOverrides: {lookX: -0.3},
            head: {sway: 0.1, swayFreq: 1.1, nod: 0.04, nodFreq: 1.0},
          },
          {
            from: 72,
            pose: 'sit',
            face: 'blush',
            faceOverrides: {lookX: -0.3, lookY: 0.05, mouthScaleY: 1.1},
            head: {y: 0.1, sway: 0.14, swayFreq: 0.5},
          },
        ],
      },
    ],
  },

  /* ---------------------------- J2 · 675–1329 ----------------------------- */
  {
    id: 'S07',
    job: 1,
    frames: 150,
    env: 'park',
    camera: {
      from: [-0.4, 1.65, 5.1],
      to: [-0.05, 1.42, 4.15],
      lookFrom: [-0.25, 1.08, 0.25],
      lookTo: [0.05, 1.18, 0.28],
      fovFrom: 46,
      fovTo: 41,
      ease: 'out',
    },
    actors: [
      {
        key: 'kenz',
        home: [0.34, 0, 0.2],
        rotY: 0,
        beats: [
          {
            from: 0,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookY: -0.25, eyeScaleY: 0.85},
            head: {x: 0.14, sway: 0.05, swayFreq: 0.25},
          },
          {
            from: 118,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookX: -0.45, lookY: -0.05, eyeScaleY: 0.85},
            head: {x: 0.04, y: -0.18},
          },
        ],
      },
      {
        key: 'kairo',
        home: [-1.95, 0, 0.6],
        rotY: 1.57,
        beats: [
          {
            from: 0,
            pose: 'walk',
            face: 'happy',
            faceOverrides: {lookX: 0.3},
            pos: [-1.95, 0, 0.6],
            rotY: 1.57,
            move: {to: [-0.7, 0, 0.56], frames: 104, rotYTo: 1.9},
          },
          {
            from: 106,
            pose: 'idle',
            face: 'happy',
            faceOverrides: {lookX: 0.5, mouthScaleY: 1.05},
            head: {y: 0.25, sway: 0.06, swayFreq: 0.5},
          },
        ],
      },
    ],
  },
  {
    id: 'S08',
    job: 1,
    frames: 150,
    env: 'park',
    camera: {
      from: [-0.05, 1.55, 4.75],
      to: [0.02, 1.42, 4.05],
      lookFrom: [0, 1.12, 0.22],
      lookTo: [0, 1.12, 0.22],
      fovFrom: 44,
      fovTo: 40,
      ease: 'out',
    },
    actors: [
      {
        key: 'kairo',
        home: [-0.34, 0, 0.2],
        rotY: 0,
        beats: [
          {
            from: 0,
            pose: 'sit',
            face: 'talk',
            faceOverrides: {lookX: 0.55},
            head: {y: 0.3, sway: 0.08, swayFreq: 0.8},
          },
          {
            from: 56,
            pose: 'sit',
            face: 'smug',
            faceOverrides: {lookX: 0.55, mouthScaleY: 1.1},
            head: {y: 0.25, sway: 0.06, swayFreq: 0.5},
          },
          {
            from: 60,
            pose: 'sit',
            face: 'shock',
            faceOverrides: {lookX: 0.55, eyeScaleX: 1.12, eyeScaleY: 1.12},
            head: {x: -0.04, y: 0.22},
          },
          {
            from: 112,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookX: 0.45, browTilt: 0.2},
            head: {x: 0.05, y: 0.1},
          },
        ],
      },
      {
        key: 'kenz',
        home: [0.34, 0, 0.2],
        rotY: 0,
        beats: [
          {
            from: 0,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookY: -0.1, eyeScaleY: 0.85},
            head: {x: 0.08},
          },
          {
            from: 55,
            pose: 'sit',
            face: 'talk',
            faceOverrides: {lookX: -0.5, eyeScaleY: 0.85},
            head: {y: -0.28, x: 0},
          },
          {
            from: 150,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookX: -0.1, eyeScaleY: 0.85},
            head: {x: 0.04, y: -0.08},
          },
        ],
      },
    ],
  },
  {
    id: 'S09',
    job: 1,
    frames: 210,
    env: 'park',
    camera: {
      from: [0.2, 1.45, 3.6],
      to: [-0.02, 1.34, 2.9],
      lookFrom: [0.1, 1.1, 0.2],
      lookTo: [0.22, 1.24, 0.22],
      fovFrom: 40,
      fovTo: 36,
      ease: 'inOut',
    },
    actors: [
      {
        key: 'kairo',
        home: [-0.34, 0, 0.2],
        rotY: 0,
        beats: [
          {
            from: 0,
            pose: 'sit',
            face: 'talk',
            faceOverrides: {lookX: 0.55},
            head: {y: 0.3, sway: 0.08, swayFreq: 0.9},
          },
          {
            from: 18,
            pose: 'sit',
            face: 'sad',
            faceOverrides: {lookX: 0.55, lookY: 0, browTilt: 0.25},
            head: {y: 0.25},
          },
          {
            from: 158,
            pose: 'sit',
            face: 'talk',
            faceOverrides: {lookX: 0.55, browTilt: 0.2},
            head: {y: 0.3, sway: 0.07, swayFreq: 0.9},
          },
          {
            from: 209,
            pose: 'sit',
            face: 'sad',
            faceOverrides: {lookX: 0.45, lookY: -0.05, browTilt: 0.3},
            head: {x: 0.1, y: 0.15},
          },
        ],
      },
      {
        key: 'kenz',
        home: [0.34, 0, 0.2],
        rotY: 0,
        beats: [
          {
            from: 0,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookX: -0.15, lookY: -0.1, eyeScaleY: 0.85},
            head: {x: 0.08},
          },
          {
            from: 70,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookX: 0.1, lookY: -0.12, eyeScaleY: 0.8},
            head: {x: 0.02, y: 0.05},
          },
          {
            from: 160,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookX: -0.05, lookY: -0.05, eyeScaleY: 0.85},
            head: {x: 0.05},
          },
        ],
      },
    ],
  },
  {
    id: 'S10',
    job: 1,
    frames: 144,
    env: 'park',
    camera: {
      from: [0.28, 1.45, 3.05],
      to: [0.34, 1.36, 2.5],
      lookFrom: [0.34, 1.27, 0.2],
      lookTo: [0.34, 1.27, 0.2],
      fovFrom: 36,
      fovTo: 32,
      ease: 'out',
    },
    actors: [
      {
        key: 'kenz',
        home: [0.34, 0, 0.2],
        rotY: 0,
        beats: [
          {
            from: 0,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookY: -0.05, eyeScaleY: 0.85},
            head: {x: 0.08},
          },
          {
            from: 12,
            pose: 'sit',
            face: 'talk',
            faceOverrides: {lookX: 0.2, eyeScaleY: 0.82},
            head: {x: 0, y: 0.08, sway: 0.05, swayFreq: 0.8},
          },
          {
            from: 62,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookY: -0.02, eyeScaleY: 0.85},
            head: {x: 0.06, y: 0.05},
          },
          {
            from: 110,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookX: 0.25, eyeScaleY: 0.85},
            head: {x: 0.02, y: 0.12, sway: 0.06, swayFreq: 0.35},
          },
        ],
      },
    ],
  },

  /* ---------------------------- J3 · 1329–2281 ---------------------------- */
  {
    id: 'S11',
    job: 2,
    frames: 150,
    env: 'park',
    camera: {
      from: [0.15, 1.62, 6.0],
      to: [0.0, 1.46, 5.25],
      lookFrom: [-0.2, 1.15, 0.45],
      lookTo: [-0.1, 1.2, 0.5],
      fovFrom: 47,
      fovTo: 44,
      ease: 'out',
    },
    actors: [
      {
        key: 'kenz',
        home: [0.34, 0, 0.2],
        rotY: 0,
        beats: [
          {
            from: 0,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookX: -0.4, lookY: -0.05, eyeScaleY: 0.85},
            head: {x: 0.06},
          },
          {
            from: 105,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookX: -0.35, lookY: -0.02, eyeScaleY: 0.85},
            head: {x: 0.04, y: -0.12},
          },
        ],
      },
      {
        key: 'kairo',
        home: [-0.9, 0, 1.0],
        rotY: 1.05,
        beats: [
          {
            from: 0,
            pose: 'talk',
            face: 'talk',
            faceOverrides: {lookX: 0.3},
            head: {nod: 0.05, nodFreq: 1.1, sway: 0.08, swayFreq: 1.2},
          },
          {
            from: 128,
            pose: 'idle',
            face: 'happy',
            faceOverrides: {lookX: 0.35},
            head: {y: 0.15},
          },
        ],
      },
      {
        key: 'kasya',
        home: [-0.3, 0, 1.12],
        rotY: 0.45,
        beats: [
          {
            from: 0,
            pose: 'shy',
            face: 'neutral',
            faceOverrides: {lookX: 0.3, lookY: -0.02},
            head: {sway: 0.1, swayFreq: 0.6},
          },
          {
            from: 16,
            pose: 'wave',
            face: 'happy',
            faceOverrides: {lookX: 0.35, blush: 0.5},
            head: {y: 0.12, z: -0.05},
          },
          {
            from: 48,
            pose: 'shy',
            face: 'happy',
            faceOverrides: {lookX: 0.3, blush: 0.55},
            head: {sway: 0.1, swayFreq: 0.6},
          },
        ],
      },
    ],
  },
  {
    id: 'S12',
    job: 2,
    frames: 75,
    env: 'park',
    camera: {
      from: [0.25, 1.68, 3.5],
      to: [0.15, 1.6, 3.0],
      lookFrom: [0.05, 1.48, 0.85],
      lookTo: [0.05, 1.48, 0.85],
      fovFrom: 36,
      fovTo: 34,
      ease: 'out',
    },
    actors: [
      {
        key: 'kasya',
        home: [0.05, 0, 0.85],
        rotY: 0.15,
        beats: [
          {
            from: 0,
            pose: 'shy',
            face: 'neutral',
            faceOverrides: {lookX: 0.12, lookY: -0.02, blush: 0.25},
            head: {sway: 0.05, swayFreq: 0.6},
          },
          {
            from: 14,
            pose: 'talk',
            face: 'talk',
            faceOverrides: {lookX: 0.15, lookY: -0.02, blush: 0.35, eyeScaleY: 0.92},
            head: {x: 0.02, y: -0.05, nod: 0.03, nodFreq: 1.0},
          },
          {
            from: 50,
            pose: 'shy',
            face: 'happy',
            faceOverrides: {lookX: 0.1, lookY: -0.04, blush: 0.45, mouthScaleX: 0.82, mouthScaleY: 0.6},
            head: {sway: 0.06, swayFreq: 0.6},
          },
        ],
      },
    ],
  },
  {
    id: 'S13',
    job: 2,
    frames: 165,
    env: 'park',
    camera: {
      from: [-0.05, 1.56, 4.55],
      to: [0.02, 1.44, 4.0],
      lookFrom: [0, 1.36, 0.95],
      lookTo: [0, 1.36, 0.95],
      fovFrom: 42,
      fovTo: 39,
      ease: 'out',
    },
    actors: [
      {
        key: 'kairo',
        home: [-0.42, 0, 1.05],
        rotY: 0.55,
        beats: [
          {
            from: 0,
            pose: 'talk',
            face: 'talk',
            faceOverrides: {lookX: 0.45, browTilt: -0.04},
            head: {y: 0.25, sway: 0.08, swayFreq: 1.0, nod: 0.04, nodFreq: 1.0},
          },
          {
            from: 128,
            pose: 'idle',
            face: 'happy',
            faceOverrides: {lookX: 0.45},
            head: {y: 0.2, sway: 0.07, swayFreq: 0.6},
          },
        ],
      },
      {
        key: 'kasya',
        home: [0.42, 0, 1.0],
        rotY: -0.5,
        beats: [
          {
            from: 0,
            pose: 'shy',
            face: 'neutral',
            faceOverrides: {lookX: -0.35, lookY: -0.02},
            head: {sway: 0.08, swayFreq: 0.6},
          },
          {
            from: 72,
            pose: 'shy',
            face: 'sad',
            faceOverrides: {lookX: -0.35, browTilt: 0.15, eyeScaleY: 0.9, mouthScaleX: 0.85},
            head: {y: -0.08, z: 0.05},
          },
          {
            from: 134,
            pose: 'shy',
            face: 'neutral',
            faceOverrides: {lookX: -0.35, lookY: 0.03},
            head: {sway: 0.06, swayFreq: 0.5},
          },
        ],
      },
    ],
  },
  {
    id: 'S14',
    job: 2,
    frames: 175,
    env: 'park',
    camera: {
      from: [-0.15, 1.55, 3.75],
      to: [0.0, 1.46, 3.15],
      lookFrom: [0.42, 1.44, 1.0],
      lookTo: [0.42, 1.44, 1.0],
      fovFrom: 36,
      fovTo: 33,
      ease: 'out',
    },
    actors: [
      {
        key: 'kasya',
        home: [0.42, 0, 1.0],
        rotY: -0.5,
        beats: [
          {
            from: 0,
            pose: 'shy',
            face: 'neutral',
            faceOverrides: {lookX: 0.15},
            head: {sway: 0.06, swayFreq: 0.5},
          },
          {
            from: 10,
            pose: 'talk',
            face: 'talk',
            faceOverrides: {lookX: 0.15, browTilt: 0.16, eyeScaleY: 0.86, mouthScaleX: 0.78, mouthScaleY: 0.7},
            head: {x: 0.06, y: 0.04},
          },
          {
            from: 66,
            pose: 'talk',
            face: 'talk',
            faceOverrides: {lookX: 0.15, browTilt: -0.04},
            head: {sway: 0.1, swayFreq: 1.1, nod: 0.04, nodFreq: 1.1},
          },
          {
            from: 130,
            pose: 'talk',
            face: 'talk',
            faceOverrides: {lookX: 0.12, eyeScaleY: 0.8, mouthScaleX: 1.15, browTilt: -0.08},
            head: {y: 0.08, z: -0.05, nod: 0.03, nodFreq: 1.2},
          },
          {
            from: 160,
            pose: 'idle',
            face: 'smug',
            faceOverrides: {lookX: 0.12, eyeScaleY: 0.8},
            head: {y: 0.12, z: -0.06},
          },
          {
            from: 170,
            pose: 'idle',
            face: 'happy',
            faceOverrides: {lookX: 0.15},
            head: {y: 0.08, z: -0.04},
          },
        ],
      },
    ],
  },
  {
    id: 'S15',
    job: 2,
    frames: 101,
    env: 'park',
    camera: {
      from: [0.35, 1.62, 3.65],
      to: [0.25, 1.52, 3.05],
      lookFrom: [-0.25, 1.56, 1.0],
      lookTo: [-0.25, 1.56, 1.0],
      fovFrom: 36,
      fovTo: 34,
      ease: 'out',
    },
    actors: [
      {
        key: 'kairo',
        home: [-0.25, 0, 1.0],
        rotY: 0.25,
        beats: [
          {
            from: 0,
            pose: 'idle',
            face: 'smug',
            faceOverrides: {lookX: 0.25},
            head: {y: 0.08, z: -0.04},
          },
          {
            from: 26,
            pose: 'talk',
            face: 'talk',
            faceOverrides: {lookX: 0.25, browTilt: -0.08, mouthScaleX: 1.1},
            head: {nod: 0.05, nodFreq: 1.1, sway: 0.08, swayFreq: 0.9},
          },
          {
            from: 98,
            pose: 'idle',
            face: 'smug',
            faceOverrides: {lookX: 0.25},
            head: {y: 0.1, z: -0.04},
          },
        ],
      },
    ],
  },
  {
    id: 'S16',
    job: 2,
    frames: 117,
    env: 'park',
    camera: {
      from: [0.0, 1.56, 3.75],
      to: [0.08, 1.47, 3.2],
      lookFrom: [0.42, 1.44, 1.0],
      lookTo: [0.42, 1.44, 1.0],
      fovFrom: 36,
      fovTo: 33,
      ease: 'out',
    },
    actors: [
      {
        key: 'kasya',
        home: [0.42, 0, 1.0],
        rotY: -0.5,
        beats: [
          {
            from: 0,
            pose: 'idle',
            face: 'talk',
            faceOverrides: {lookX: 0.15, eyeScaleY: 0.82, browTilt: -0.06, mouthScaleX: 1.1},
            head: {y: 0.1, z: -0.04, nod: 0.04, nodFreq: 1.2},
          },
          {
            from: 78,
            pose: 'idle',
            face: 'talk',
            faceOverrides: {lookX: 0.15, eyeScaleY: 0.8, mouthScaleX: 1.15, browTilt: -0.1},
            head: {y: 0.12, z: -0.06, nod: 0.03, nodFreq: 1.2},
          },
          {
            from: 104,
            pose: 'idle',
            face: 'smug',
            faceOverrides: {lookX: 0.15, eyeScaleY: 0.8},
            head: {y: 0.12, z: -0.06},
          },
        ],
      },
    ],
  },
  // Montase petak-umpet: Kasya mengintip, Kairo mencari, Kenz menemukan.
  {
    id: 'S16A',
    job: 2,
    frames: 32,
    env: 'park',
    camera: {
      from: [0.4, 1.62, 1.9],
      to: [0.55, 1.5, 1.25],
      lookFrom: [1.9, 1.08, -1.82],
      lookTo: [1.9, 1.08, -1.82],
      fovFrom: 42,
      fovTo: 38,
      ease: 'out',
    },
    actors: [
      {
        key: 'kasya',
        home: [1.82, 0, -1.78],
        rotY: 0.45,
        beats: [
          {
            from: 0,
            pose: 'peek',
            face: 'smug',
            faceOverrides: {lookX: 0.25, eyeScaleY: 0.82},
            head: {y: 0.16, z: 0.08},
          },
          {
            from: 16,
            pose: 'peek',
            face: 'happy',
            faceOverrides: {lookX: 0.25, blush: 0.35},
            head: {y: 0.2, z: 0.1},
          },
        ],
      },
    ],
  },
  {
    id: 'S16B',
    job: 2,
    frames: 32,
    env: 'park',
    camera: {
      from: [-1.05, 1.6, 6.0],
      to: [0.5, 1.5, 5.7],
      lookFrom: [-1.0, 1.16, 1.08],
      lookTo: [0.55, 1.16, 1.0],
      fovFrom: 46,
      fovTo: 44,
      ease: 'inOut',
    },
    actors: [
      {
        key: 'kairo',
        home: [-1.0, 0, 1.15],
        rotY: 1.5,
        beats: [
          {
            from: 0,
            pose: 'run',
            face: 'happy',
            faceOverrides: {lookX: 0.2},
            move: {to: [0.55, 0, 0.98], frames: 32, rotYTo: 1.5},
          },
        ],
      },
    ],
  },
  {
    id: 'S16C',
    job: 2,
    frames: 31,
    env: 'park',
    camera: {
      from: [0.0, 1.62, 5.5],
      to: [0.05, 1.5, 4.9],
      lookFrom: [-0.2, 1.25, 0.32],
      lookTo: [-0.2, 1.25, 0.32],
      fovFrom: 46,
      fovTo: 43,
      ease: 'out',
    },
    actors: [
      {
        key: 'kenz',
        home: [0.34, 0, 0.2],
        rotY: 0,
        beats: [
          {
            from: 0,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookX: -0.25, eyeScaleY: 0.85},
            head: {x: 0.06},
          },
          {
            from: 8,
            pose: 'sit',
            face: 'happy',
            faceOverrides: {lookX: -0.3, mouthScaleX: 0.75, mouthScaleY: 0.55, eyeScaleY: 0.85, blush: 0},
            head: {x: 0.02, y: -0.05},
          },
          {
            from: 22,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookX: -0.25, eyeScaleY: 0.85},
            head: {x: 0.06},
          },
        ],
      },
      {
        key: 'kasya',
        home: [-0.72, 0, 0.68],
        rotY: 0.38,
        beats: [
          {
            from: 0,
            pose: 'peek',
            face: 'happy',
            faceOverrides: {lookX: 0.3, blush: 0.3},
            head: {y: 0.1, z: 0.08},
          },
        ],
      },
    ],
  },
  {
    id: 'S17',
    job: 2,
    frames: 74,
    env: 'park',
    camera: {
      from: [0.0, 1.58, 5.0],
      to: [0.0, 1.46, 4.4],
      lookFrom: [0, 1.42, 1.0],
      lookTo: [0, 1.42, 1.0],
      fovFrom: 40,
      fovTo: 37,
      ease: 'out',
    },
    actors: [
      {
        key: 'kairo',
        home: [-0.36, 0, 1.0],
        rotY: 0.7,
        beats: [
          {
            from: 0,
            pose: 'idle',
            face: 'happy',
            faceOverrides: {lookX: 0.5},
            head: {sway: 0.08, swayFreq: 0.6},
          },
          {
            from: 24,
            pose: 'idle',
            face: 'happy',
            faceOverrides: {lookX: 0.5, mouthScaleX: 1.2},
            head: {y: 0.14, nod: 0.05, nodFreq: 1.4},
          },
        ],
      },
      {
        key: 'kasya',
        home: [0.4, 0, 1.0],
        rotY: -0.7,
        beats: [
          {
            from: 0,
            pose: 'shy',
            face: 'smug',
            faceOverrides: {lookX: -0.35, eyeScaleY: 0.82},
            head: {y: -0.08, z: 0.05},
          },
          {
            from: 22,
            pose: 'startled',
            face: 'shock',
            faceOverrides: {lookX: -0.35, eyeScaleX: 1.12, eyeScaleY: 1.12},
            head: {x: -0.04, y: -0.05},
          },
          {
            from: 40,
            pose: 'cheer',
            face: 'happy',
            faceOverrides: {lookX: -0.35, blush: 0.4},
            head: {z: -0.06},
          },
          {
            from: 58,
            pose: 'shy',
            face: 'happy',
            faceOverrides: {lookX: -0.35, blush: 0.5},
            head: {sway: 0.1, swayFreq: 0.7},
          },
        ],
      },
    ],
  },
  // J4 — one tuesday, kasya isn't in class
  {
    id: 'S18',
    job: 3,
    frames: 105,
    env: 'classroom',
    camera: {
      from: [-0.12, 1.85, 6.0],
      to: [0.06, 1.65, 5.2],
      lookFrom: [-0.22, 1.25, -0.95],
      lookTo: [-0.05, 1.32, -0.95],
      fovFrom: 46,
      fovTo: 42,
      ease: 'out',
    },
    actors: [
      {
        key: 'lucian',
        home: [-1.6, 0, -1.55],
        rotY: 0.35,
        beats: [
          {
            from: 0,
            pose: 'talk',
            face: 'talk',
            head: {sway: 0.18, swayFreq: 0.45, nod: 0.05, nodFreq: 1.2},
          },
          {from: 74, pose: 'idle', face: 'neutral', faceOverrides: {lookX: 0.6}, head: {y: 0.25}},
        ],
      },
      {
        key: 'kairo',
        home: [-0.42, 0, 0.27],
        rotY: 0.1,
        beats: [
          {from: 0, pose: 'sit', face: 'neutral', faceOverrides: {lookY: -0.25}, head: {x: 0.18}},
          {
            from: 40,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookX: 0.75, lookY: 0},
            head: {x: 0.02, y: 0.24},
          },
          {
            from: 62,
            pose: 'sit',
            face: 'shock',
            faceOverrides: {lookX: 0.85, lookY: 0, eyeScaleX: 1.08, eyeScaleY: 1.08},
            head: {x: 0, y: 0.28},
          },
          {
            from: 86,
            pose: 'sit',
            face: 'sad',
            faceOverrides: {lookX: 0.3, lookY: -0.05, browTilt: 0.25},
            head: {x: 0.06, y: 0.08},
          },
        ],
      },
    ],
  },
  {
    id: 'S19',
    job: 3,
    frames: 34,
    env: 'classroom',
    camera: {
      from: [0.6, 1.48, 2.7],
      to: [0.5, 1.4, 2.3],
      lookFrom: [-0.4, 1.28, 0.3],
      lookTo: [-0.42, 1.28, 0.3],
      fovFrom: 35,
      fovTo: 33,
      ease: 'out',
    },
    actors: [
      {
        key: 'kairo',
        home: [-0.42, 0, 0.27],
        rotY: 0.1,
        beats: [
          {
            from: 0,
            pose: 'sit',
            face: 'smug',
            faceOverrides: {lookX: 0.55, eyeScaleY: 0.88},
            head: {y: 0.14, z: -0.04},
          },
          {
            from: 8,
            pose: 'sit',
            face: 'talk',
            faceOverrides: {lookX: 0.5, mouthScaleX: 1.05},
            head: {y: 0.08, nod: 0.05, nodFreq: 1.2},
          },
        ],
      },
    ],
  },
  {
    id: 'S19B',
    job: 3,
    frames: 26,
    env: 'classroom',
    camera: {
      from: [0.62, 1.22, 2.05],
      to: [0.55, 1.14, 1.78],
      lookFrom: [0.62, 0.94, 0.42],
      lookTo: [0.62, 0.94, 0.42],
      fovFrom: 34,
      fovTo: 31,
      ease: 'out',
    },
    actors: [],
  },
  {
    id: 'S20A',
    job: 3,
    frames: 36,
    env: 'cafe',
    camera: {
      from: [2.0, 1.68, 4.9],
      to: [1.75, 1.55, 4.35],
      lookFrom: [0.4, 1.22, 0.55],
      lookTo: [0.4, 1.22, 0.55],
      fovFrom: 46,
      fovTo: 43,
      ease: 'out',
    },
    actors: [
      {
        key: 'kairo',
        home: [0.45, 0, 0.95],
        rotY: 0.2,
        beats: [
          {
            from: 0,
            pose: 'idle',
            face: 'neutral',
            faceOverrides: {lookX: -0.6},
            head: {y: 0.25},
          },
          {
            from: 14,
            pose: 'idle',
            face: 'neutral',
            faceOverrides: {lookX: 0.55},
            head: {y: -0.25},
          },
          {
            from: 28,
            pose: 'idle',
            face: 'sad',
            faceOverrides: {browTilt: 0.2},
            head: {x: 0.06},
          },
        ],
      },
    ],
  },
  {
    id: 'S20B',
    job: 3,
    frames: 33,
    env: 'rooftop',
    camera: {
      from: [1.55, 1.78, 0.9],
      to: [1.3, 1.65, 0.35],
      lookFrom: [0.1, 1.15, -2.7],
      lookTo: [0.1, 1.15, -2.7],
      fovFrom: 46,
      fovTo: 42,
      ease: 'out',
    },
    actors: [
      {
        key: 'kairo',
        home: [0.2, 0, -2.6],
        rotY: 0,
        beats: [
          {
            from: 0,
            pose: 'idle',
            face: 'neutral',
            faceOverrides: {lookX: -0.6},
            head: {y: 0.3},
          },
          {
            from: 12,
            pose: 'idle',
            face: 'neutral',
            faceOverrides: {lookX: 0.6},
            head: {y: -0.3},
          },
          {
            from: 24,
            pose: 'idle',
            face: 'sad',
            faceOverrides: {browTilt: 0.22},
            head: {x: 0.08},
          },
        ],
      },
    ],
  },
  {
    id: 'S20C',
    job: 3,
    frames: 42,
    env: 'park',
    camera: {
      from: [0.3, 1.58, 5.2],
      to: [0.1, 1.46, 4.5],
      lookFrom: [0, 1.3, 0.85],
      lookTo: [0.1, 1.3, 0.85],
      fovFrom: 43,
      fovTo: 40,
      ease: 'out',
    },
    actors: [
      {
        key: 'kairo',
        home: [-1.3, 0, 1.15],
        rotY: 1.5,
        beats: [
          {
            from: 0,
            pose: 'walk',
            face: 'neutral',
            faceOverrides: {lookX: 0.2},
            move: {to: [1.0, 0, 0.95], frames: 34, rotYTo: 1.5},
          },
          {
            from: 36,
            pose: 'idle',
            face: 'sad',
            faceOverrides: {lookX: -0.4, browTilt: 0.25},
            head: {x: 0.08},
          },
        ],
      },
    ],
  },
  {
    id: 'S20D',
    job: 3,
    frames: 54,
    env: 'city',
    camera: {
      from: [0.15, 1.56, 3.0],
      to: [0.05, 1.48, 2.45],
      lookFrom: [0.0, 1.5, 0.7],
      lookTo: [0.0, 1.5, 0.7],
      fovFrom: 36,
      fovTo: 33,
      ease: 'out',
    },
    actors: [
      {
        key: 'kairo',
        home: [0.0, 0, 0.7],
        rotY: 0.15,
        beats: [
          {
            from: 0,
            pose: 'idle',
            face: 'sad',
            faceOverrides: {lookY: -0.15, browTilt: 0.28, mouthScaleX: 0.72},
            head: {x: 0.14},
          },
          {
            from: 20,
            pose: 'idle',
            face: 'sad',
            faceOverrides: {lookX: -0.3, browTilt: 0.28, mouthScaleX: 0.72},
            head: {x: 0.1},
          },
          {
            from: 38,
            pose: 'idle',
            face: 'sad',
            faceOverrides: {lookY: -0.25, browTilt: 0.28, mouthScaleX: 0.72},
            head: {x: 0.18},
          },
        ],
      },
    ],
  },
  {
    id: 'S21',
    job: 3,
    frames: 120,
    env: 'park',
    camera: {
      from: [0.15, 1.55, 4.6],
      to: [0.05, 1.44, 4.0],
      lookFrom: [-0.15, 1.3, 0.55],
      lookTo: [-0.15, 1.3, 0.55],
      fovFrom: 44,
      fovTo: 41,
      ease: 'out',
    },
    actors: [
      {
        key: 'kairo',
        home: [-0.75, 0, 1.0],
        rotY: 0.85,
        beats: [
          {
            from: 0,
            pose: 'idle',
            face: 'neutral',
            faceOverrides: {lookX: 0.35},
            head: {y: 0.1, x: 0.04},
          },
          {
            from: 30,
            pose: 'talk',
            face: 'talk',
            faceOverrides: {lookX: 0.35, browTilt: 0.2},
            head: {y: 0.06, nod: 0.05, nodFreq: 1.1},
          },
          {
            from: 96,
            pose: 'idle',
            face: 'sad',
            faceOverrides: {lookX: 0.35, browTilt: 0.3},
            head: {x: 0.08, y: 0.05},
          },
          {
            from: 110,
            pose: 'idle',
            face: 'sad',
            faceOverrides: {lookX: 0.2, browTilt: 0.32},
            head: {x: 0.1},
          },
        ],
      },
      {
        key: 'kenz',
        home: [0.34, 0, 0.2],
        rotY: 0,
        beats: [
          {
            from: 0,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookY: -0.12, eyeScaleY: 0.85},
            head: {x: 0.1},
          },
          {
            from: 80,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookX: -0.35, lookY: -0.02, eyeScaleY: 0.85},
            head: {x: 0.02, y: -0.12},
          },
          {
            from: 108,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookX: -0.3, lookY: 0, eyeScaleY: 0.8},
            head: {x: 0.02, y: -0.15},
          },
        ],
      },
    ],
  },
  {
    id: 'S22',
    job: 3,
    frames: 47,
    env: 'park',
    camera: {
      from: [0.5, 1.46, 3.0],
      to: [0.42, 1.38, 2.6],
      lookFrom: [0.34, 1.3, 0.2],
      lookTo: [0.34, 1.3, 0.2],
      fovFrom: 35,
      fovTo: 33,
      ease: 'out',
    },
    actors: [
      {
        key: 'kenz',
        home: [0.34, 0, 0.2],
        rotY: 0,
        beats: [
          {
            from: 0,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookX: -0.3, eyeScaleY: 0.85},
            head: {x: 0.03, y: -0.14},
          },
          {
            from: 26,
            pose: 'sit',
            face: 'talk',
            faceOverrides: {lookX: -0.22, lookY: -0.02, eyeScaleY: 0.85},
            head: {x: 0.02, y: -0.1, nod: 0.03, nodFreq: 1.1},
          },
          {
            from: 43,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookX: -0.3, eyeScaleY: 0.85},
            head: {x: 0.03, y: -0.14},
          },
        ],
      },
    ],
  },
  {
    id: 'S23',
    job: 3,
    frames: 109,
    env: 'park',
    camera: {
      from: [0.72, 1.64, 3.75],
      to: [0.58, 1.53, 3.2],
      lookFrom: [-0.7, 1.55, 1.0],
      lookTo: [-0.7, 1.55, 1.0],
      fovFrom: 36,
      fovTo: 34,
      ease: 'out',
    },
    actors: [
      {
        key: 'kairo',
        home: [-0.75, 0, 1.0],
        rotY: 0.85,
        beats: [
          {
            from: 0,
            pose: 'talk',
            face: 'talk',
            faceOverrides: {lookX: 0.3, browTilt: 0.2},
            head: {nod: 0.04, nodFreq: 1.1},
          },
          {
            from: 40,
            pose: 'idle',
            face: 'sad',
            faceOverrides: {lookX: 0.32, browTilt: 0.3},
            head: {x: 0.06, y: 0.05},
          },
          {
            from: 76,
            pose: 'idle',
            face: 'sad',
            faceOverrides: {lookX: 0.22, browTilt: 0.35, lookY: -0.05},
            head: {x: 0.1, y: 0.02},
          },
          {
            from: 100,
            pose: 'idle',
            face: 'sad',
            faceOverrides: {lookX: 0.25, browTilt: 0.3, lookY: 0},
            head: {x: 0.04},
          },
        ],
      },
    ],
  },
  {
    id: 'S24',
    job: 3,
    frames: 84,
    env: 'park',
    camera: {
      from: [0.52, 1.46, 2.95],
      to: [0.42, 1.38, 2.55],
      lookFrom: [0.34, 1.3, 0.2],
      lookTo: [0.34, 1.3, 0.2],
      fovFrom: 35,
      fovTo: 33,
      ease: 'out',
    },
    actors: [
      {
        key: 'kenz',
        home: [0.34, 0, 0.2],
        rotY: 0,
        beats: [
          {
            from: 0,
            pose: 'sit',
            face: 'talk',
            faceOverrides: {lookX: -0.22, lookY: -0.02, eyeScaleY: 0.82, mouthScaleX: 0.95},
            head: {x: 0.02, y: -0.08, nod: 0.025, nodFreq: 1.0},
          },
          {
            from: 34,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookX: -0.14, lookY: -0.02, eyeScaleY: 0.85},
            head: {x: 0.05},
          },
          {
            from: 62,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookX: -0.22, lookY: -0.04, eyeScaleY: 0.85},
            head: {x: 0.07},
          },
        ],
      },
    ],
  },
  {
    id: 'S25',
    job: 3,
    frames: 80,
    env: 'park',
    camera: {
      from: [0.7, 1.62, 3.65],
      to: [0.58, 1.52, 3.1],
      lookFrom: [-0.7, 1.55, 1.0],
      lookTo: [-0.7, 1.55, 1.0],
      fovFrom: 36,
      fovTo: 34,
      ease: 'out',
    },
    actors: [
      {
        key: 'kairo',
        home: [-0.75, 0, 1.0],
        rotY: 0.85,
        beats: [
          {
            from: 0,
            pose: 'idle',
            face: 'sad',
            faceOverrides: {lookX: 0.3, browTilt: 0.3},
            head: {x: 0.08},
          },
          {
            from: 5,
            pose: 'talk',
            face: 'talk',
            faceOverrides: {lookX: 0.3, browTilt: 0.22},
            head: {nod: 0.04, nodFreq: 1.1},
          },
          {
            from: 32,
            pose: 'idle',
            face: 'sad',
            faceOverrides: {lookX: 0.3, browTilt: 0.22, mouthScaleX: 0.95},
            head: {x: 0.04, nod: 0.06, nodFreq: 0.8},
          },
          {
            from: 52,
            pose: 'idle',
            face: 'sad',
            faceOverrides: {lookX: 0.3, browTilt: 0.28},
            head: {x: 0.02},
          },
        ],
      },
    ],
  },
  {
    id: 'S26',
    job: 3,
    frames: 100,
    env: 'park',
    memory: true,
    camera: {
      from: [0.0, 1.55, 5.0],
      to: [0.0, 1.42, 4.4],
      lookFrom: [0, 1.28, 0.25],
      lookTo: [0, 1.28, 0.25],
      fovFrom: 42,
      fovTo: 39,
      ease: 'out',
    },
    actors: [
      {
        key: 'kairo',
        home: [-0.5, 0, 0.2],
        rotY: 0,
        beats: [
          {
            from: 0,
            pose: 'sit',
            face: 'happy',
            faceOverrides: {lookX: 0.35, mouthScaleX: 1.15},
            head: {nod: 0.04, nodFreq: 1.2, x: -0.04},
          },
          {
            from: 40,
            pose: 'sit',
            face: 'talk',
            faceOverrides: {lookX: 0.35, mouthScaleX: 1.1},
            head: {y: 0.1, nod: 0.05, nodFreq: 1.1},
          },
          {
            from: 70,
            pose: 'sit',
            face: 'happy',
            faceOverrides: {lookX: 0.3, mouthScaleX: 1.2},
            head: {x: -0.03, sway: 0.08, swayFreq: 0.8},
          },
        ],
      },
      {
        key: 'kasya',
        home: [0.0, 0, 0.22],
        rotY: 0,
        beats: [
          {
            from: 0,
            pose: 'sit',
            face: 'happy',
            faceOverrides: {lookX: -0.35, mouthScaleY: 1.1},
            head: {sway: 0.1, swayFreq: 0.7},
          },
          {
            from: 22,
            pose: 'sit',
            face: 'happy',
            faceOverrides: {lookX: -0.3, mouthScaleY: 1.15, mouthScaleX: 1.1, blush: 0.35},
            head: {x: -0.05, nod: 0.05, nodFreq: 1.4},
          },
          {
            from: 56,
            pose: 'sit',
            face: 'blush',
            faceOverrides: {lookX: -0.3, lookY: -0.04},
            head: {z: 0.06, x: 0.03},
          },
          {
            from: 80,
            pose: 'sit',
            face: 'happy',
            faceOverrides: {lookX: 0.35, blush: 0.3},
            head: {z: -0.04},
          },
        ],
      },
      {
        key: 'kenz',
        home: [0.5, 0, 0.2],
        rotY: 0,
        beats: [
          {
            from: 0,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookY: -0.12, eyeScaleY: 0.85},
            head: {x: 0.08},
          },
          {
            from: 28,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookX: -0.3, eyeScaleY: 0.82},
            head: {x: 0.03, y: -0.08},
          },
          {
            from: 40,
            pose: 'sit',
            face: 'happy',
            faceOverrides: {lookX: -0.25, mouthScaleX: 0.75, mouthScaleY: 0.55, eyeScaleY: 0.85, blush: 0},
            head: {x: 0.02, y: -0.04},
          },
          {
            from: 88,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookY: -0.08, eyeScaleY: 0.85},
            head: {x: 0.07},
          },
        ],
      },
    ],
  },
  {
    id: 'S27',
    job: 3,
    frames: 90,
    env: 'park',
    camera: {
      from: [0.0, 1.52, 4.7],
      to: [0.0, 1.4, 4.15],
      lookFrom: [0, 1.2, 0.25],
      lookTo: [0, 1.2, 0.25],
      fovFrom: 41,
      fovTo: 38,
      ease: 'out',
    },
    actors: [
      {
        key: 'kairo',
        home: [-0.42, 0, 0.2],
        rotY: 0,
        beats: [
          {
            from: 0,
            pose: 'sit',
            face: 'sad',
            faceOverrides: {lookX: 0.35, lookY: 0.02, browTilt: 0.3},
            head: {x: 0.04},
          },
          {
            from: 34,
            pose: 'sit',
            face: 'sad',
            faceOverrides: {lookX: 0.5, lookY: 0.04, browTilt: 0.25},
            head: {x: 0.03, y: 0.08},
          },
          {
            from: 52,
            pose: 'sit',
            face: 'sad',
            faceOverrides: {lookX: 0.2, lookY: -0.2, browTilt: 0.35},
            head: {x: 0.18},
          },
          {
            from: 80,
            pose: 'sit',
            face: 'sad',
            faceOverrides: {lookX: 0.2, lookY: -0.12, browTilt: 0.32},
            head: {x: 0.14},
          },
        ],
      },
      {
        key: 'kenz',
        home: [0.42, 0, 0.2],
        rotY: 0,
        beats: [
          {
            from: 0,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookY: -0.12, eyeScaleY: 0.82},
            head: {x: 0.1},
          },
          {
            from: 46,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookX: -0.35, lookY: -0.02, eyeScaleY: 0.82},
            head: {x: 0.04, y: -0.08},
          },
          {
            from: 70,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookY: -0.2, eyeScaleY: 0.8},
            head: {x: 0.14},
          },
        ],
      },
    ],
  },
  /* ------------------------------ J5 · 3241–4630 (incl. 135f endcard tail) ------------------------------ */
  {
    id: 'S28',
    job: 4,
    frames: 72,
    env: 'classroom',
    camera: {
      from: [-0.15, 1.85, 6.1],
      to: [0.05, 1.65, 5.2],
      lookFrom: [-0.25, 1.25, -1.0],
      lookTo: [-0.05, 1.32, -0.95],
      fovFrom: 46,
      fovTo: 42,
      ease: 'out',
    },
    actors: [
      {
        key: 'lucian',
        home: [-1.6, 0, -1.55],
        rotY: 0.35,
        beats: [
          {
            from: 0,
            pose: 'talk',
            face: 'talk',
            head: {sway: 0.18, swayFreq: 0.45, nod: 0.05, nodFreq: 1.2},
          },
          {from: 46, pose: 'idle', face: 'neutral', faceOverrides: {lookX: 0.6}, head: {y: 0.25}},
        ],
      },
      {
        key: 'kairo',
        home: [-0.42, 0, 0.27],
        rotY: 0.1,
        beats: [
          {from: 0, pose: 'sit', face: 'neutral', faceOverrides: {lookY: -0.25}, head: {x: 0.2}},
          {
            from: 26,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookX: 0.75, lookY: 0},
            head: {x: 0.02, y: 0.22},
          },
          {
            from: 50,
            pose: 'sit',
            face: 'sad',
            faceOverrides: {lookY: -0.12, browTilt: 0.22},
            head: {x: 0.12},
          },
        ],
      },
      {
        key: 'devon',
        home: [-0.42, 0, -1.41],
        rotY: 0,
        beats: [
          {from: 0, pose: 'sit', face: 'neutral', faceOverrides: {lookY: -0.2}, head: {x: 0.12}},
          {from: 40, pose: 'sit', face: 'neutral', faceOverrides: {lookX: 0.6, lookY: 0}, head: {x: 0, y: 0.15}},
        ],
      },
    ],
  },
  {
    id: 'S29',
    job: 4,
    frames: 104,
    env: 'city',
    camera: {
      from: [-0.25, 1.55, 4.7],
      to: [0.35, 1.45, 4.15],
      lookFrom: [-0.05, 1.28, 0.55],
      lookTo: [0.32, 1.32, 0.55],
      fovFrom: 46,
      fovTo: 43,
      ease: 'out',
    },
    actors: [
      {
        key: 'kairo',
        home: [-1.35, 0, 0.6],
        rotY: 1.45,
        beats: [
          {
            from: 0,
            pose: 'walk',
            face: 'neutral',
            faceOverrides: {lookX: 0.2},
            move: {to: [0.72, 0, 0.6], frames: 84, rotYTo: 1.45},
          },
          {from: 86, pose: 'idle', face: 'neutral', faceOverrides: {lookX: -0.2}, head: {y: 0.12}},
        ],
      },
      {
        key: 'ingrid',
        home: [1.15, 0, 0.12],
        rotY: -1.45,
        beats: [
          {
            from: 0,
            pose: 'walk',
            face: 'neutral',
            move: {to: [-0.95, 0, 0.12], frames: 100, rotYTo: -1.45},
          },
          {from: 100, pose: 'idle', face: 'neutral'},
        ],
      },
      {
        key: 'roan',
        home: [1.6, 0, -0.28],
        rotY: -1.45,
        beats: [
          {
            from: 0,
            pose: 'walk',
            face: 'neutral',
            move: {to: [0.2, 0, -0.28], frames: 100, rotYTo: -1.45},
          },
          {from: 100, pose: 'idle', face: 'neutral'},
        ],
      },
      {
        key: 'devon',
        home: [-0.35, 0, 1.02],
        rotY: 1.45,
        beats: [
          {
            from: 0,
            pose: 'walk',
            face: 'neutral',
            move: {to: [1.25, 0, 1.02], frames: 100, rotYTo: 1.45},
          },
          {from: 100, pose: 'idle', face: 'neutral'},
        ],
      },
      {
        key: 'elise',
        home: [-1.9, 0, -0.35],
        rotY: 0.85,
        beats: [
          {
            from: 0,
            pose: 'idle',
            face: 'happy',
            faceOverrides: {lookX: 0.2, eyeScaleY: 0.9},
            head: {sway: 0.1, swayFreq: 0.35},
          },
        ],
      },
    ],
  },
  {
    id: 'S30',
    job: 4,
    frames: 54,
    env: 'city',
    camera: {
      from: [-0.25, 1.52, 4.0],
      to: [-0.05, 1.42, 3.4],
      lookFrom: [0.58, 1.55, 0.35],
      lookTo: [0.66, 1.64, 0.35],
      fovFrom: 44,
      fovTo: 40,
      ease: 'out',
    },
    actors: [
      {
        key: 'kairo',
        home: [0.72, 0, 0.6],
        rotY: 0.25,
        beats: [
          {
            from: 0,
            pose: 'idle',
            face: 'neutral',
            faceOverrides: {lookY: 0.28},
            head: {x: -0.18},
          },
          {
            from: 34,
            pose: 'idle',
            face: 'sad',
            faceOverrides: {lookY: 0.2, browTilt: 0.22},
            head: {x: -0.1},
          },
        ],
      },
      {
        key: 'ingrid',
        home: [0.3, 0, -0.15],
        rotY: 1.45,
        beats: [
          {
            from: 0,
            pose: 'walk',
            face: 'neutral',
            move: {to: [1.9, 0, -0.15], frames: 70, rotYTo: 1.45},
          },
          {from: 70, pose: 'idle', face: 'neutral'},
        ],
      },
      {
        key: 'roan',
        home: [-0.1, 0, 0.12],
        rotY: -1.45,
        beats: [
          {
            from: 0,
            pose: 'walk',
            face: 'neutral',
            move: {to: [-1.9, 0, 0.12], frames: 70, rotYTo: -1.45},
          },
          {from: 70, pose: 'idle', face: 'neutral'},
        ],
      },
      {
        key: 'elise',
        home: [-1.55, 0, -0.5],
        rotY: 0.8,
        beats: [{from: 0, pose: 'idle', face: 'happy', faceOverrides: {lookX: 0.2, eyeScaleY: 0.9}}],
      },
    ],
  },
  {
    id: 'S31',
    job: 4,
    frames: 159,
    env: 'cemetery',
    camera: {
      from: [-2.5, 1.72, 4.8],
      to: [-2.05, 1.52, 4.2],
      lookFrom: [0.15, 1.0, 0.75],
      lookTo: [0.22, 1.06, 0.7],
      fovFrom: 48,
      fovTo: 44,
      ease: 'out',
    },
    actors: [
      {
        key: 'kairo',
        home: [0.55, 0, 2.8],
        rotY: Math.PI,
        beats: [
          {
            from: 0,
            pose: 'walk',
            face: 'neutral',
            faceOverrides: {lookX: 0.05},
            move: {to: [0.36, 0, 1.45], frames: 82, rotYTo: Math.PI},
          },
          {
            from: 84,
            pose: 'idle',
            face: 'neutral',
            faceOverrides: {lookY: 0.12},
            head: {x: -0.14},
          },
          {
            from: 108,
            pose: 'idle',
            face: 'sad',
            faceOverrides: {lookY: 0.14, browTilt: 0.22},
            head: {x: -0.1},
          },
          {
            from: 130,
            pose: 'idle',
            face: 'shock',
            faceOverrides: {lookY: 0.16, eyeScaleX: 1.06, eyeScaleY: 1.06},
            head: {x: -0.06},
          },
        ],
      },
    ],
  },
  {
    id: 'S32',
    job: 4,
    frames: 121,
    env: 'cemetery',
    /* nisan harus terbaca penuh; Kairo digeser sedikit ke kanan */
    camera: {
      from: [-1.42, 1.6, 3.8],
      to: [-1.28, 1.5, 3.35],
      lookFrom: [0.26, 0.96, 0.5],
      lookTo: [0.3, 1.0, 0.55],
      fovFrom: 44,
      fovTo: 40,
      ease: 'out',
    },
    actors: [
      {
        key: 'kairo',
        home: [0.55, 0, 1.06],
        rotY: Math.PI + 0.12,
        beats: [
          {
            from: 0,
            pose: 'kneelGrieve',
            face: 'shock',
            faceOverrides: {lookY: 0.15, eyeScaleX: 1.12, eyeScaleY: 1.12},
            head: {x: -0.08},
          },
          {
            from: 16,
            pose: 'kneelGrieve',
            face: 'sad',
            faceOverrides: {lookY: 0.12, browTilt: 0.3, tears: true, mouthScaleX: 0.9},
            head: {x: 0.02},
          },
          {
            from: 72,
            pose: 'kneelGrieve',
            face: 'sad',
            faceOverrides: {lookY: 0.06, browTilt: 0.34, tears: true, mouthScaleX: 0.84},
            head: {x: 0.14},
          },
        ],
      },
    ],
  },
  {
    id: 'S33',
    job: 4,
    frames: 114,
    env: 'cemetery',
    camera: {
      from: [1.55, 1.62, -2.25],
      to: [1.3, 1.54, -1.62],
      lookFrom: [0.78, 1.22, 0.86],
      lookTo: [0.78, 1.22, 0.86],
      fovFrom: 34,
      fovTo: 29,
      ease: 'out',
    },
    actors: [
      {
        key: 'kairo',
        home: [0.78, 0, 1.04],
        rotY: Math.PI,
        beats: [
          {
            from: 0,
            pose: 'kneelGrieve',
            face: 'sad',
            faceOverrides: {lookY: 0.04, browTilt: 0.3, tears: true, mouthScaleX: 0.86},
            head: {x: -0.22},
          },
          {
            from: 34,
            pose: 'kneelGrieve',
            face: 'sad',
            faceOverrides: {lookY: 0.02, browTilt: 0.34, tears: true, mouthScaleX: 0.8},
            head: {x: -0.2, y: 0.05},
          },
          {
            from: 78,
            pose: 'kneelGrieve',
            face: 'sad',
            faceOverrides: {lookY: 0.0, browTilt: 0.36, tears: true, mouthScaleX: 0.8},
            head: {x: -0.14, sway: 0.05, swayFreq: 0.6},
          },
          {
            from: 102,
            pose: 'kneelGrieve',
            face: 'sad',
            faceOverrides: {lookY: 0.04, browTilt: 0.32, tears: true, mouthScaleX: 0.84},
            head: {x: -0.2},
          },
        ],
      },
    ],
  },
  {
    id: 'S34',
    job: 4,
    frames: 66,
    env: 'park',
    memory: true,
    camera: {
      from: [0.5, 1.52, 4.2],
      to: [0.38, 1.42, 3.5],
      lookFrom: [0.42, 1.28, -0.05],
      lookTo: [0.42, 1.28, -0.05],
      fovFrom: 38,
      fovTo: 35,
      ease: 'out',
    },
    actors: [
      {
        key: 'kasya',
        home: [0.45, 0, -0.25],
        rotY: -0.35,
        beats: [
          {
            from: 0,
            pose: 'shy',
            face: 'smug',
            faceOverrides: {lookX: -0.15, eyeScaleY: 0.82},
            head: {z: -0.05},
          },
          {
            from: 12,
            pose: 'shy',
            face: 'happy',
            faceOverrides: {lookX: -0.15, mouthScaleY: 1.1},
            head: {y: 0.08},
          },
          {from: 26, pose: 'cheer', face: 'happy', faceOverrides: {mouthScaleY: 1.15}},
          {
            from: 44,
            pose: 'shy',
            face: 'happy',
            faceOverrides: {lookX: -0.1, blush: 0.35},
            head: {sway: 0.12, swayFreq: 0.5},
          },
          {
            from: 58,
            pose: 'shy',
            face: 'happy',
            faceOverrides: {lookX: -0.1, blush: 0.4},
            head: {sway: 0.1, swayFreq: 0.5},
          },
        ],
      },
    ],
  },
  {
    id: 'S35',
    job: 4,
    frames: 71,
    env: 'cemetery',
    camera: {
      from: [1.55, 1.6, -2.3],
      to: [1.32, 1.52, -1.66],
      lookFrom: [0.78, 1.22, 0.86],
      lookTo: [0.78, 1.22, 0.86],
      fovFrom: 34,
      fovTo: 29,
      ease: 'out',
    },
    actors: [
      {
        key: 'kairo',
        home: [0.78, 0, 1.04],
        rotY: Math.PI,
        beats: [
          {
            from: 0,
            pose: 'kneelGrieve',
            face: 'happy',
            faceOverrides: {lookX: 0.06, lookY: 0.04, browTilt: 0.28, tears: true, mouthScaleX: 1.02, mouthScaleY: 0.72},
            head: {x: -0.22},
          },
          {
            from: 38,
            pose: 'kneelGrieve',
            face: 'sad',
            faceOverrides: {lookY: 0.06, browTilt: 0.3, tears: true, mouthScaleX: 0.92},
            head: {x: -0.2},
          },
          {
            from: 58,
            pose: 'kneelGrieve',
            face: 'sad',
            faceOverrides: {lookY: 0.06, browTilt: 0.3, tears: true, mouthScaleX: 0.9},
            head: {x: -0.14},
          },
        ],
      },
    ],
  },
  {
    id: 'S36',
    job: 4,
    frames: 18,
    env: 'cemetery',
    camera: {
      from: [0.2, 1.7, 4.8],
      to: [0.05, 1.66, 4.55],
      lookFrom: [0.58, 1.24, 0.68],
      lookTo: [0.58, 1.24, 0.68],
      fovFrom: 44,
      fovTo: 43,
      ease: 'out',
    },
    actors: [
      {
        key: 'kairo',
        home: [0.3, 0, 1.04],
        rotY: Math.PI,
        beats: [
          {
            from: 0,
            pose: 'kneelGrieve',
            face: 'sad',
            faceOverrides: {lookY: 0.04, browTilt: 0.32, tears: true, mouthScaleX: 0.86},
            head: {x: 0.06, y: -0.46},
          },
        ],
      },
      {
        key: 'kenz',
        home: [1.45, 0, 1.1],
        rotY: -1.25,
        beats: [
          {
            from: 0,
            pose: 'walk',
            face: 'talk',
            faceOverrides: {eyeScaleY: 0.82, lookX: -0.2},
            move: {to: [1.02, 0, 0.92], frames: 16, rotYTo: -1.25},
          },
        ],
      },
    ],
  },
  {
    id: 'S36B',
    job: 4,
    frames: 72,
    env: 'park',
    memory: true,
    camera: {
      from: [0.02, 1.5, 4.15],
      to: [0.02, 1.4, 3.55],
      lookFrom: [0.03, 1.1, 0.25],
      lookTo: [0.03, 1.1, 0.25],
      fovFrom: 42,
      fovTo: 46,
      ease: 'out',
    },
    actors: [
      {
        key: 'kasya',
        home: [-0.28, 0, 0.2],
        rotY: 0,
        beats: [
          {
            from: 0,
            pose: 'sit',
            face: 'talk',
            faceOverrides: {lookX: 0.3, browTilt: 0.18},
            head: {x: 0.04},
          },
          {
            from: 30,
            pose: 'sit',
            face: 'sad',
            faceOverrides: {lookY: -0.2, browTilt: 0.25, mouthScaleX: 0.72},
            head: {x: 0.1},
          },
          {
            from: 52,
            pose: 'sit',
            face: 'talk',
            faceOverrides: {lookX: 0.3, mouthScaleX: 0.85},
            head: {x: 0.06},
          },
        ],
      },
      {
        key: 'kenz',
        home: [0.34, 0, 0.2],
        rotY: 0,
        beats: [
          {
            from: 0,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookX: -0.35, eyeScaleY: 0.82},
            head: {x: 0.04},
          },
          {
            from: 34,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookY: -0.35, browTilt: 0.12, eyeScaleY: 0.8},
            head: {x: 0.16},
          },
          {
            from: 56,
            pose: 'sit',
            face: 'neutral',
            faceOverrides: {lookY: -0.3, browTilt: 0.15, eyeScaleY: 0.8, mouthScaleX: 0.7},
            head: {x: 0.14},
          },
        ],
      },
    ],
  },
  {
    id: 'S36C',
    job: 4,
    frames: 49,
    env: 'park',
    memory: true,
    camera: {
      from: [0.04, 0.64, 0.95],
      to: [0.04, 0.56, 0.72],
      lookFrom: [0.04, 0.5, 0.08],
      lookTo: [0.04, 0.5, 0.08],
      fovFrom: 30,
      fovTo: 27,
      ease: 'out',
    },
    actors: [],
  },
  {
    id: 'S37',
    job: 4,
    frames: 110,
    env: 'cemetery',
    camera: {
      from: [0.12, 1.62, 3.75],
      to: [0.2, 1.52, 3.15],
      lookFrom: [0.98, 1.52, 0.92],
      lookTo: [0.98, 1.52, 0.92],
      fovFrom: 36,
      fovTo: 33,
      ease: 'out',
    },
    actors: [
      {
        key: 'kenz',
        home: [1.02, 0, 0.92],
        rotY: -1.25,
        beats: [
          {
            from: 0,
            pose: 'idle',
            face: 'neutral',
            faceOverrides: {eyeScaleY: 0.82, lookX: -0.2},
            head: {x: 0.04},
          },
          {
            from: 22,
            pose: 'idle',
            face: 'talk',
            faceOverrides: {eyeScaleY: 0.8, lookX: -0.18},
            head: {x: 0.03, nod: 0.03, nodFreq: 0.8},
          },
          {
            from: 88,
            pose: 'idle',
            face: 'talk',
            faceOverrides: {eyeScaleY: 0.8, lookX: -0.2},
            head: {x: 0.04},
          },
          {
            from: 101,
            pose: 'idle',
            face: 'neutral',
            faceOverrides: {eyeScaleY: 0.82, lookX: -0.22},
            head: {x: 0.05},
          },
        ],
      },
    ],
  },
  {
    id: 'S38',
    job: 4,
    frames: 147,
    env: 'cemetery',
    camera: {
      from: [0.85, 1.78, 7.0],
      to: [0.95, 1.62, 6.3],
      lookFrom: [0.92, 1.2, 0.98],
      lookTo: [0.92, 1.18, 0.98],
      fovFrom: 48,
      fovTo: 45,
      ease: 'out',
    },
    actors: [
      {
        key: 'kairo',
        home: [0.3, 0, 1.04],
        rotY: Math.PI,
        beats: [
          {
            from: 0,
            pose: 'kneelGrieve',
            face: 'sad',
            faceOverrides: {lookY: 0.06, browTilt: 0.32, tears: true, mouthScaleX: 0.86},
            head: {x: 0.05, y: -0.46},
          },
          {
            from: 8,
            pose: 'kneelRise',
            face: 'angry',
            faceOverrides: {tears: true, browTilt: -0.32, lookX: -0.15, mouthScaleX: 0.95, mouthScaleY: 0.55},
            head: {x: 0.02},
            move: {to: [0.25, 0, 1.02], frames: 18, rotYTo: 1.15},
          },
          {
            from: 26,
            pose: 'confront',
            face: 'angry',
            faceOverrides: {tears: true, lookX: -0.18, browTilt: -0.38, eyeScaleY: 0.8, mouthScaleX: 1.02, mouthScaleY: 0.72},
            head: {x: 0.02},
          },
          {
            from: 66,
            pose: 'confront',
            face: 'angry',
            faceOverrides: {tears: true, lookX: -0.18, browTilt: -0.38, eyeScaleY: 0.8, mouthScaleX: 1.02, mouthScaleY: 0.72},
            head: {x: 0.08},
          },
          {
            from: 78,
            pose: 'idle',
            face: 'sad',
            faceOverrides: {tears: true, lookX: -0.2, browTilt: 0.36, mouthScaleX: 0.72, mouthScaleY: 0.45},
            head: {x: 0.24},
          },
          {
            from: 112,
            pose: 'idle',
            face: 'sad',
            faceOverrides: {tears: true, lookX: -0.1, browTilt: 0.36, mouthScaleX: 0.72, mouthScaleY: 0.45},
            head: {x: 0.3},
          },
          {
            from: 124,
            pose: 'idle',
            face: 'sad',
            faceOverrides: {tears: true, lookX: -0.15, browTilt: 0.36, mouthScaleX: 0.72, mouthScaleY: 0.45},
            head: {x: 0.18},
          },
          {
            from: 136,
            pose: 'idle',
            face: 'sad',
            faceOverrides: {tears: true, lookY: -0.1, browTilt: 0.36, mouthScaleX: 0.72, mouthScaleY: 0.45},
            head: {x: 0.26},
          },
        ],
      },
      {
        key: 'kenz',
        home: [1.65, 0, 0.92],
        rotY: -1.15,
        beats: [
          {
            from: 0,
            pose: 'idle',
            face: 'neutral',
            faceOverrides: {eyeScaleY: 0.82, lookX: -0.2},
            head: {x: 0.05},
          },
          {
            from: 20,
            pose: 'idle',
            face: 'neutral',
            faceOverrides: {eyeScaleY: 0.82, lookY: -0.25},
            head: {x: 0.12},
          },
          {
            from: 40,
            pose: 'idle',
            face: 'neutral',
            faceOverrides: {eyeScaleY: 0.82, lookY: -0.35, browTilt: 0.1},
            head: {x: 0.16},
          },
          {
            from: 66,
            pose: 'idle',
            face: 'neutral',
            faceOverrides: {eyeScaleY: 0.8, lookY: -0.25},
            head: {x: 0.1},
          },
          {
            from: 70,
            pose: 'idle',
            face: 'talk',
            faceOverrides: {eyeScaleY: 0.8, lookX: -0.2},
            head: {x: 0.05, nod: 0.03, nodFreq: 0.9},
          },
          {
            from: 126,
            pose: 'idle',
            face: 'talk',
            rotY: -0.7,
            faceOverrides: {eyeScaleY: 0.8, lookX: -0.2},
            head: {x: 0.06},
          },
          {
            from: 134,
            pose: 'idle',
            face: 'talk',
            rotY: 0.25,
            faceOverrides: {eyeScaleY: 0.8, lookX: -0.2},
            head: {x: 0.08},
          },
          {
            from: 140,
            pose: 'walk',
            face: 'neutral',
            rotY: 0.95,
            faceOverrides: {eyeScaleY: 0.82},
            move: {to: [2.45, 0, 0.65], frames: 60, rotYTo: 1.45},
          },
        ],
      },
    ],
  },
  {
    id: 'S39',
    job: 4,
    frames: 102,
    env: 'cemetery',
    camera: {
      from: [1.6, 1.64, -2.5],
      to: [1.33, 1.54, -1.72],
      lookFrom: [0.78, 1.22, 0.86],
      lookTo: [0.78, 1.22, 0.86],
      fovFrom: 36,
      fovTo: 30,
      ease: 'out',
    },
    actors: [
      {
        key: 'kairo',
        home: [0.78, 0, 1.04],
        rotY: Math.PI,
        beats: [
          {
            from: 0,
            pose: 'kneelGrieve',
            face: 'sad',
            faceOverrides: {lookY: 0.04, browTilt: 0.3, tears: true, mouthScaleX: 0.92},
            head: {x: -0.22, y: -0.38},
          },
          {
            from: 20,
            pose: 'kneelGrieve',
            face: 'sad',
            faceOverrides: {lookY: 0.06, browTilt: 0.32, tears: true, mouthScaleX: 0.9},
            head: {x: -0.2, y: -0.08},
          },
          {
            from: 44,
            pose: 'kneelGrieve',
            face: 'sad',
            faceOverrides: {lookY: 0.08, browTilt: 0.34, tears: true, mouthScaleX: 0.82},
            head: {x: -0.16},
          },
          {
            from: 60,
            pose: 'kneelWipe',
            face: 'sad',
            faceOverrides: {lookY: 0.06, browTilt: 0.3, tears: true, mouthScaleX: 0.88},
            head: {x: -0.08},
          },
          {
            from: 86,
            pose: 'kneelGrieve',
            face: 'sad',
            faceOverrides: {lookX: -0.25, lookY: 0.04, browTilt: 0.28, tears: true, mouthScaleX: 0.9},
            head: {x: -0.1, y: -0.3},
          },
          {
            from: 96,
            pose: 'kneelGrieve',
            face: 'sad',
            faceOverrides: {lookX: -0.25, lookY: 0.04, browTilt: 0.28, tears: true, mouthScaleX: 0.9},
            head: {x: -0.1, y: -0.3},
          },
        ],
      },
    ],
  },
  {
    id: 'S39B',
    job: 4,
    frames: 130,
    env: 'cemetery',
    camera: {
      from: [1.33, 1.54, -1.72],
      to: [0.3, 2.95, -5.6],
      lookFrom: [0.78, 1.22, 0.86],
      lookTo: [0.75, 1.0, 1.4],
      fovFrom: 36,
      fovTo: 50,
      ease: 'out',
    },
    actors: [
      {
        key: 'kairo',
        home: [0.78, 0, 1.04],
        rotY: Math.PI,
        beats: [
          {
            from: 0,
            pose: 'kneelGrieve',
            face: 'sad',
            faceOverrides: {lookX: -0.25, lookY: 0.04, browTilt: 0.28, tears: true, mouthScaleX: 0.9},
            head: {x: -0.1, y: -0.32},
          },
          {
            from: 40,
            pose: 'kneelGrieve',
            face: 'sad',
            faceOverrides: {lookX: -0.25, lookY: 0.04, browTilt: 0.28, tears: true, mouthScaleX: 0.9},
            head: {x: -0.06, y: -0.36},
          },
          {
            from: 78,
            pose: 'kneelGrieve',
            face: 'sad',
            faceOverrides: {lookY: 0.06, browTilt: 0.32, tears: true, mouthScaleX: 0.86},
            head: {x: 0.08, y: 0.04},
          },
          {
            from: 112,
            pose: 'kneelGrieve',
            face: 'sad',
            faceOverrides: {lookY: 0.06, browTilt: 0.3, tears: true, mouthScaleX: 0.86},
            head: {x: 0.08, sway: 0.03, swayFreq: 0.35},
          },
        ],
      },
      {
        key: 'kenz',
        home: [1.6, 0, 1.15],
        rotY: 0.22,
        beats: [
          {
            from: 0,
            pose: 'walk',
            face: 'neutral',
            faceOverrides: {eyeScaleY: 0.82},
            move: {to: [2.65, 0, 4.3], frames: 118, rotYTo: 0.34},
          },
        ],
      },
    ],
  },
];

export const EP02_CAPTIONS: StoryCaption[] = [
  // J1
  {start: 3, end: 48, text: 'i always win', speaker: 'kasya'},
  {start: 48, end: 90, text: 'at hide-and-seek.', speaker: 'kasya'},
  {start: 92, end: 122, text: "she wasn't kidding.", speaker: 'kairo'},
  {start: 123, end: 180, text: 'three months earlier.', speaker: 'kairo'},
  {start: 205, end: 268, text: 'same boring lecture.', speaker: 'kairo'},
  {start: 270, end: 342, text: 'then, the door opened.', speaker: 'kairo'},
  {start: 347, end: 438, text: 'hi. is this seat taken?', speaker: 'kasya'},
  {start: 440, end: 515, text: "all yours. i'm kairo.", speaker: 'kairo'},
  {start: 516, end: 588, text: 'kasya. i just moved here.', speaker: 'kasya'},
  {start: 589, end: 623, text: 'she was sweet.', speaker: 'kairo'},
  {start: 623, end: 675, text: 'she apologized to chairs.', speaker: 'kairo', emphasis: true},
  // J2 (offset 675)
  {start: 676, end: 748, text: 'kenz skipped class every day.', speaker: 'kairo'},
  {start: 748, end: 823, text: 'but i always knew where to find him.', speaker: 'kairo'},
  {start: 823, end: 879, text: "you're gonna fail.", speaker: 'kairo'},
  {start: 879, end: 920, text: 'i got an a.', speaker: 'kenz'},
  {start: 921, end: 970, text: 'always do.', speaker: 'kenz'},
  {start: 970, end: 996, text: 'so why skip?', speaker: 'kairo'},
  {start: 1053, end: 1134, text: 'everything already feels empty to me.', speaker: 'kenz', emphasis: true},
  {start: 1134, end: 1176, text: "that's the whole reason?", speaker: 'kairo'},
  {start: 1201, end: 1245, text: "that's the whole reason.", speaker: 'kenz'},
  {start: 1303, end: 1329, text: 'someone i want you to meet.', speaker: 'kairo'},
  // J3 (offset 1329)
  {start: 1332, end: 1385, text: 'kenz, this is kasya.', speaker: 'kairo'},
  {start: 1386, end: 1452, text: "he doesn't talk much.", speaker: 'kairo'},
  {start: 1495, end: 1532, text: 'i like quiet.', speaker: 'kasya'},
  {start: 1561, end: 1588, text: 'what are you good at?', speaker: 'kairo'},
  {start: 1588, end: 1676, text: 'besides apologizing to chairs?', speaker: 'kairo'},
  {start: 1731, end: 1784, text: 'hiding things.', speaker: 'kasya'},
  {start: 1784, end: 1865, text: 'and hide-and-seek.', speaker: 'kasya'},
  {start: 1866, end: 1908, text: 'i always win.', speaker: 'kasya', emphasis: true},
  {start: 1922, end: 1991, text: "deal. i'll find you.", speaker: 'kairo'},
  {start: 1995, end: 2073, text: 'only if you can find me.', speaker: 'kasya'},
  {start: 2074, end: 2112, text: 'you can try.', speaker: 'kasya'},
  {start: 2207, end: 2232, text: 'skip class?', speaker: 'kairo'},
  {start: 2232, end: 2281, text: 'get found.', speaker: 'kairo', emphasis: true},
  // J4 (offset 2281)
  {start: 2283, end: 2311, text: 'one tuesday,', speaker: 'kairo'},
  {start: 2311, end: 2360, text: "kasya wasn't in class.", speaker: 'kairo'},
  {start: 2389, end: 2432, text: 'i thought she was hiding.', speaker: 'kairo'},
  {start: 2455, end: 2555, text: 'café. rooftop. park.', speaker: 'kairo'},
  {start: 2557, end: 2606, text: 'nothing.', speaker: 'kairo', emphasis: true},
  {start: 2647, end: 2705, text: 'kenz. have you seen kasya?', speaker: 'kairo'},
  {start: 2760, end: 2778, text: 'no.', speaker: 'kenz'},
  {start: 2778, end: 2818, text: 'you sure?', speaker: 'kairo'},
  {start: 2884, end: 2930, text: 'she wins this time.', speaker: 'kenz'},
  {start: 2962, end: 3012, text: "i'll find her tomorrow.", speaker: 'kairo'},
  {start: 3037, end: 3078, text: 'then, a week.', speaker: 'kairo'},
  {start: 3079, end: 3162, text: 'we smiled more when she was here.', speaker: 'kairo'},
  {start: 3192, end: 3241, text: 'even kenz.', speaker: 'kairo', emphasis: true},
  // J5 (offset 3241)
  {start: 3243, end: 3298, text: 'two weeks later,', speaker: 'kairo'},
  {start: 3298, end: 3336, text: 'i skipped class.', speaker: 'kairo'},
  {start: 3336, end: 3440, text: 'shops. arcade. crowds.', speaker: 'kairo'},
  {start: 3470, end: 3570, text: 'then, a cemetery.', speaker: 'kairo', emphasis: true},
  {start: 3628, end: 3656, text: 'kasya.', speaker: 'kairo', emphasis: true},
  {start: 3656, end: 3692, text: 'her name.', speaker: 'kairo'},
  {start: 3692, end: 3760, text: 'on a gravestone.', speaker: 'kairo'},
  {start: 3866, end: 3920, text: 'she really was good at hiding.', speaker: 'kairo'},
  {start: 3924, end: 3968, text: 'i guessed right.', speaker: 'kenz'},
  {start: 4002, end: 4018, text: 'she told me.', speaker: 'kenz'},
  {start: 4018, end: 4092, text: 'she was sick.', speaker: 'kenz'},
  {start: 4163, end: 4205, text: "that's what i feel", speaker: 'kenz'},
  {start: 4205, end: 4250, text: 'every single day.', speaker: 'kenz', emphasis: true},
  {start: 4321, end: 4372, text: "if you're still wondering", speaker: 'kenz'},
  {start: 4372, end: 4398, text: "why i'm like this.", speaker: 'kenz'},
  {start: 4398, end: 4500, text: "i wish i didn't understand.", speaker: 'kairo', emphasis: true},
];

export const EP02_OVERLAYS: StoryOverlay[] = [
  {kind: 'tag', start: 2122, end: 2281, label: 'hide & seek · unofficial rules'},
  {kind: 'tag', start: 2455, end: 2606, label: 'the search · tuesday'},
  {kind: 'tag', start: 3246, end: 3330, label: 'tuesday · 11:02 am'},
  {kind: 'tag', start: 3335, end: 3460, label: 'downtown · skipping class'},
  {
    kind: 'endcard',
    start: 4560,
    end: 4630,
    eyebrow: 'episode 02',
    title: 'she always won.',
    lines: [],
  },
];

export const EP02_SHOT_STARTS: number[] = [];
{
  let acc = 0;
  for (const shot of EP02_SHOTS) {
    EP02_SHOT_STARTS.push(acc);
    acc += shot.frames;
  }
}

export function getActiveStoryShot(frame: number) {
  const clamped = Math.max(0, Math.min(frame, Math.max(0, EP02_DURATION - 1)));
  let index = 0;
  for (let i = 0; i < EP02_SHOT_STARTS.length; i++) {
    if (clamped >= EP02_SHOT_STARTS[i]) index = i;
  }
  return {
    index,
    shot: EP02_SHOTS[index],
    localFrame: clamped - (EP02_SHOT_STARTS[index] ?? 0),
  };
}

export const STORY_SPEAKER_COLOR: Record<StorySpeaker, string> = {
  narr: '#FFFFFF',
  kairo: '#FDE68A',
  kenz: '#E2E8F0',
  kasya: '#FBCFE8',
};

/** SFX one-shot (tanpa musik; user mengedit musik manual). Frame global. */
export const EP02_SFX: StorySfx[] = [
  {frame: 268, audio: 'sfx/ep02-door-open.wav', volume: 0.55},
  {frame: 300, audio: 'sfx/ep02-steps-soft.wav', volume: 0.45},
  {frame: 344, audio: 'sfx/ep02-chair-scrape.wav', volume: 0.4},
  {frame: 675, audio: 'sfx/ep02-steps-soft.wav', volume: 0.35},
  {frame: 2112, audio: 'sfx/ep02-steps-soft.wav', volume: 0.4},
  {frame: 2446, audio: 'sfx/ep02-door-bell.wav', volume: 0.5},
  {frame: 2515, audio: 'sfx/ep02-steps-pavement.wav', volume: 0.45},
  {frame: 3313, audio: 'sfx/ep02-steps-pavement.wav', volume: 0.4},
  {frame: 3471, audio: 'sfx/ep02-steps-soft.wav', volume: 0.4},
  {frame: 4020, audio: 'sfx/ep02-bottle-rattle.wav', volume: 0.5},
  {frame: 4258, audio: 'sfx/ep02-steps-soft.wav', volume: 0.45},
  {frame: 4392, audio: 'sfx/ep02-steps-soft.wav', volume: 0.35},
];

const AMBIENT_AUDIO: Record<StoryEnv, string> = {
  classroom: 'sfx/ep02-classroom.wav',
  park: 'sfx/ep02-park.wav',
  cemetery: 'sfx/ep02-cemetery.wav',
  city: 'sfx/ep02-city.wav',
  cafe: 'sfx/ep02-cafe.wav',
  rooftop: 'sfx/ep02-rooftop.wav',
};

/** Ambient per segmen env berurutan (shot dengan env sama digabung agar loop tidak restart). */
export const EP02_AMBIENT_SEGMENTS: StoryAmbientSegment[] = [];
{
  let start = 0;
  for (const shot of EP02_SHOTS) {
    const last = EP02_AMBIENT_SEGMENTS[EP02_AMBIENT_SEGMENTS.length - 1];
    if (last && last.env === shot.env) {
      last.frames += shot.frames;
    } else {
      EP02_AMBIENT_SEGMENTS.push({env: shot.env, start, frames: shot.frames, audio: AMBIENT_AUDIO[shot.env]});
    }
    start += shot.frames;
  }
}
