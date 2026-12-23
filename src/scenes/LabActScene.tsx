import React, { useEffect, useMemo, useState } from 'react';
import {
  Audio,
  cancelRender,
  continueRender,
  delayRender,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CHARACTERS, type CharacterId } from '../assets/characters';
import {
  applyFaceExpression,
  type FaceOverrides,
  type FacePreset,
} from '../assets/expressions';
import { applyHeroPose, createSkinRig, type HeroPose, type HeroRig } from '../assets/hero';
import { createCafeEnvironment } from '../assets/environments/extra';
import { Captions, type CaptionItem } from '../components/Captions';

type Vec3 = [number, number, number];
type ActorId = 'kenz' | 'kasya';

/** Satu tahap akting di dalam shot; beat aktif = beat terakhir dengan `from <= localFrame`. */
type ActorBeat = {
  from: number;
  pose: HeroPose;
  face: FacePreset;
  faceOverrides?: FaceOverrides;
  /** Gerakan kepala tambahan agar karakter terasa mendengarkan/bereaksi. */
  head?: {
    x?: number;
    y?: number;
    z?: number;
    nod?: number;
    nodFreq?: number;
    nodOffset?: number;
    sway?: number;
    swayFreq?: number;
  };
};

type ActShot = {
  id: string;
  speaker: string;
  accentColor: string;
  caption: string;
  /** Rentang caption dalam local frame shot. */
  captionStart: number;
  captionEnd: number;
  /** Durasi shot dalam frame (30fps). */
  frames: number;
  bg: string;
  cameraFrom: Vec3;
  cameraTo: Vec3;
  lookAt: Vec3;
  fov: number;
  kenz: ActorBeat[];
  kasya: ActorBeat[];
};

/** Nama & warna badge caption per karakter. */
const ACTOR_LABEL: Record<ActorId, { speaker: string; accentColor: string }> = {
  kenz: { speaker: 'KENZ', accentColor: '#FCA5A5' },
  kasya: { speaker: 'KASYA', accentColor: '#F9A8D4' },
};

/** Posisi & arah hadap karakter di cafe (berhadapan, sedikit menghadap kamera). */
const ACTOR_POS: Record<ActorId, { pos: Vec3; rotY: number }> = {
  kenz: { pos: [-0.55, 0, 0.45], rotY: 0.85 },
  kasya: { pos: [0.55, 0, 0.5], rotY: -0.85 },
};

/**
 * Skit 24 detik (720f) yang disinkronkan dengan VO `public/voiceover-labact.wav`
 * (durasi 23,15 dtk). 6 shot mengikuti jeda & kalimat pada audio:
 * - 0–3,0 dtk: Kenz "Kasya, aku mau ngomong." (mulai 0,40 dtk)
 * - 3,0–8,0 dtk: Kenz "Aku suka sama kamu." (3,26–6,44 dtk, lalu menunggu gugup)
 * - 8,0–11,4 dtk: Kasya kaget ("<gasp>") lalu "Aku juga suka sama kamu." (9,58–10,78 dtk)
 * - 11,4–15,5 dtk: Kenz "<cheer> Serius?! Aku senang banget!" (11,52–14,57 dtk)
 * - 15,5–21,5 dtk: Kasya "<chuckle> Tapi bill-nya, kamu yang bayar." (15,74–21,02 dtk)
 * - 21,5–24,0 dtk: Kenz "<gasp> Lah, kok aku?!" (21,72–23,12 dtk)
 */
export const LAB_ACT_SHOTS: ActShot[] = [
  {
    id: 'confess-setup',
    speaker: 'KENZ',
    accentColor: ACTOR_LABEL.kenz.accentColor,
    caption: 'KASYA, AKU MAU NGOMONG.',
    captionStart: 8,
    captionEnd: 88,
    frames: 90,
    bg: '#2B1B12',
    cameraFrom: [0, 1.6, 5.55],
    cameraTo: [0, 1.55, 5.25],
    lookAt: [0, 1.15, 0.25],
    fov: 45,
    kenz: [
      {
        from: 0,
        pose: 'shy',
        face: 'neutral',
        faceOverrides: { blush: 0.3, sweat: true, lookX: 0.3, lookY: -0.05, autoBlink: true },
        head: { x: 0.04, z: 0.03 },
      },
      {
        from: 12,
        pose: 'shy',
        face: 'talk',
        faceOverrides: { blush: 0.3, sweat: true, lookX: 0.3, lookY: -0.05, autoBlink: true },
        head: { x: 0.04, z: 0.03, nod: 0.015, nodFreq: 6 },
      },
      {
        from: 74,
        pose: 'shy',
        face: 'neutral',
        faceOverrides: { blush: 0.35, sweat: true, lookX: 0.3, autoBlink: true },
        head: { x: 0.03, z: 0.02 },
      },
    ],
    kasya: [
      {
        from: 0,
        pose: 'idle',
        face: 'happy',
        faceOverrides: { lookX: -0.35, autoBlink: true, blinkOffset: 0.7 },
        head: {
          x: 0.03,
          y: -0.08,
          z: -0.03,
          nod: 0.045,
          nodFreq: 5.2,
        },
      },
    ],
  },
  {
    id: 'confess',
    speaker: 'KENZ',
    accentColor: ACTOR_LABEL.kenz.accentColor,
    caption: 'AKU SUKA SAMA KAMU.',
    captionStart: 4,
    captionEnd: 107,
    frames: 150,
    bg: '#2B1B12',
    cameraFrom: [1.72, 1.45, 2.48],
    cameraTo: [1.55, 1.43, 2.24],
    lookAt: [-0.5, 1.36, 0.45],
    fov: 36,
    kenz: [
      {
        from: 0,
        pose: 'shy',
        face: 'neutral',
        faceOverrides: { blush: 0.42, sweat: true, lookX: 0.3, lookY: -0.08, autoBlink: true },
        head: { x: 0.05, z: 0.03 },
      },
      {
        // "Aku suka" (3,26–4,04 dtk)
        from: 8,
        pose: 'shy',
        face: 'talk',
        faceOverrides: {
          blush: 0.42,
          sweat: true,
          lookX: 0.3,
          lookY: -0.08,
          browTilt: 0.12,
          autoBlink: true,
        },
        head: { x: 0.05, z: 0.04, nod: 0.02, nodFreq: 6 },
      },
      {
        // jeda ragu 4,04–5,56 dtk: menunduk, blush naik
        from: 32,
        pose: 'shy',
        face: 'neutral',
        faceOverrides: {
          blush: 0.48,
          sweat: true,
          lookX: 0.24,
          lookY: 0.1,
          browTilt: 0.16,
          autoBlink: true,
          blinkOffset: 0.4,
        },
        head: { x: 0.07, z: 0.02 },
      },
      {
        // "sama kamu" (5,56–6,44 dtk)
        from: 77,
        pose: 'shy',
        face: 'talk',
        faceOverrides: {
          blush: 0.48,
          sweat: true,
          lookX: 0.3,
          lookY: -0.08,
          browTilt: 0.12,
          autoBlink: true,
        },
        head: { x: 0.05, z: 0.04, nod: 0.02, nodFreq: 6 },
      },
      {
        // menunggu jawaban (6,44–8,0 dtk)
        from: 104,
        pose: 'idle',
        face: 'neutral',
        faceOverrides: {
          blush: 0.5,
          sweat: true,
          lookX: 0.3,
          browTilt: 0.1,
          autoBlink: true,
          blinkOffset: 0.4,
        },
        head: { x: 0.03, z: 0.02, nod: 0.02, nodFreq: 4 },
      },
    ],
    kasya: [{ from: 0, pose: 'idle', face: 'neutral', faceOverrides: { autoBlink: true } }],
  },
  {
    id: 'reaction',
    speaker: 'KASYA',
    accentColor: ACTOR_LABEL.kasya.accentColor,
    caption: 'AKU JUGA SUKA SAMA KAMU.',
    captionStart: 20,
    captionEnd: 90,
    frames: 102,
    bg: '#2B1B12',
    cameraFrom: [-1.72, 1.45, 2.48],
    cameraTo: [-1.55, 1.43, 2.24],
    lookAt: [0.5, 1.36, 0.5],
    fov: 36,
    kenz: [{ from: 0, pose: 'idle', face: 'neutral', faceOverrides: { autoBlink: true } }],
    kasya: [
      {
        // "<gasp>" 8,16–8,36 dtk
        from: 0,
        pose: 'startled',
        face: 'shock',
        faceOverrides: {
          eyeScaleX: 1.22,
          eyeScaleY: 1.18,
          pupilScale: 0.55,
          browY: 0.22,
          mouthScaleX: 0.75,
          mouthScaleY: 1.9,
          sweat: true,
          autoBlink: false,
        },
        head: { x: -0.04, z: -0.04 },
      },
      {
        // transisi malu sebelum "Aku" (8,80 dtk)
        from: 12,
        pose: 'shy',
        face: 'blush',
        faceOverrides: {
          lookX: -0.3,
          lookY: -0.05,
          blush: 0.6,
          autoBlink: true,
          blinkOffset: 0.4,
        },
        head: { x: 0.04, z: -0.03 },
      },
      {
        // "Aku" 8,80–9,0 dtk
        from: 23,
        pose: 'shy',
        face: 'talk',
        faceOverrides: {
          blush: 0.78,
          lookX: -0.3,
          lookY: -0.05,
          autoBlink: true,
          blinkOffset: 0.4,
        },
        head: { x: 0.05, z: -0.04, nod: 0.025, nodFreq: 6.2 },
      },
      {
        // jeda malu 9,0–9,58 dtk
        from: 31,
        pose: 'shy',
        face: 'blush',
        faceOverrides: {
          lookX: -0.3,
          lookY: -0.12,
          blush: 0.85,
          autoBlink: true,
          blinkOffset: 0.4,
        },
        head: { x: 0.06, z: -0.04 },
      },
      {
        // "juga suka sama kamu" 9,58–10,78 dtk
        from: 46,
        pose: 'shy',
        face: 'talk',
        faceOverrides: {
          blush: 0.78,
          lookX: -0.3,
          lookY: -0.05,
          autoBlink: true,
          blinkOffset: 0.4,
        },
        head: { x: 0.05, z: -0.04, nod: 0.025, nodFreq: 6.2 },
      },
      {
        from: 85,
        pose: 'shy',
        face: 'happy',
        faceOverrides: {
          blush: 0.75,
          lookX: -0.3,
          autoBlink: true,
          blinkOffset: 0.4,
        },
        head: { x: 0.03, z: -0.05, sway: 0.035, swayFreq: 4.2 },
      },
    ],
  },
  {
    id: 'overjoyed',
    speaker: 'KENZ',
    accentColor: ACTOR_LABEL.kenz.accentColor,
    caption: 'SERIUS?! AKU SENANG BANGET!',
    captionStart: 10,
    captionEnd: 98,
    frames: 123,
    bg: '#2B1B12',
    cameraFrom: [2.68, 1.58, 3.38],
    cameraTo: [1.98, 1.47, 2.6],
    lookAt: [-0.5, 1.42, 0.45],
    fov: 36,
    kenz: [
      {
        // "<cheer>" 11,52–11,72 dtk
        from: 0,
        pose: 'cheer',
        face: 'happy',
        faceOverrides: { lookX: 0.25 },
        head: { x: -0.05, y: 0.06 },
      },
      {
        // "Serius?!" 11,82–13,0 dtk
        from: 11,
        pose: 'talk',
        face: 'happy',
        faceOverrides: {
          lookX: 0.3,
          blush: 0.35,
          autoBlink: true,
          browY: 0.3,
          mouthScaleX: 1.05,
          mouthScaleY: 0.6,
        },
        head: { x: -0.05, z: 0.04, sway: 0.05, swayFreq: 6.5 },
      },
      {
        // jeda 13,0–13,34 dtk
        from: 49,
        pose: 'talk',
        face: 'happy',
        faceOverrides: {
          lookX: 0.3,
          blush: 0.35,
          autoBlink: true,
          browY: 0.3,
          mouthScaleX: 1.05,
          mouthScaleY: 0.72,
        },
        head: { x: -0.03, z: 0.03, sway: 0.03, swayFreq: 5.2 },
      },
      {
        // "Aku senang banget!" 13,34–14,57 dtk
        from: 57,
        pose: 'talk',
        face: 'happy',
        faceOverrides: {
          lookX: 0.3,
          blush: 0.35,
          autoBlink: true,
          browY: 0.3,
          mouthScaleX: 1.05,
          mouthScaleY: 0.6,
        },
        head: { x: -0.05, z: 0.04, sway: 0.05, swayFreq: 6.5 },
      },
      {
        from: 96,
        pose: 'idle',
        face: 'happy',
        faceOverrides: { lookX: 0.3, blush: 0.35, autoBlink: true },
        head: { x: -0.02, z: 0.03, sway: 0.04, swayFreq: 5.2 },
      },
    ],
    kasya: [
      {
        from: 0,
        pose: 'shy',
        face: 'blush',
        faceOverrides: { lookX: -0.3, autoBlink: true, blinkOffset: 0.4 },
      },
    ],
  },
  {
    id: 'twist',
    speaker: 'KASYA',
    accentColor: ACTOR_LABEL.kasya.accentColor,
    caption: 'TAPI BILL-NYA, KAMU YANG BAYAR.',
    captionStart: 36,
    captionEnd: 168,
    frames: 180,
    bg: '#2B1B12',
    cameraFrom: [-1.78, 1.47, 2.56],
    cameraTo: [-1.5, 1.42, 2.2],
    lookAt: [0.5, 1.36, 0.5],
    fov: 36,
    kenz: [{ from: 0, pose: 'idle', face: 'neutral', faceOverrides: { autoBlink: true } }],
    kasya: [
      { from: 0, pose: 'idle', face: 'smug', faceOverrides: { lookX: -0.35 } },
      {
        // "<chuckle>" 15,74–16,56 dtk
        from: 6,
        pose: 'idle',
        face: 'happy',
        faceOverrides: {
          lookX: -0.35,
          blush: 0.45,
          autoBlink: true,
          blinkOffset: 0.4,
          mouthScaleX: 0.9,
          mouthScaleY: 0.55,
        },
        head: { nod: 0.045, nodFreq: 7, sway: 0.02, swayFreq: 3.5 },
      },
      { from: 34, pose: 'idle', face: 'smug', faceOverrides: { lookX: -0.35 } },
      {
        // "Tapi" 16,84–17,24 dtk
        from: 39,
        pose: 'talk',
        face: 'smug',
        faceOverrides: {
          lookX: -0.35,
          browTilt: -0.2,
          browY: -0.1,
          blink: 0.28,
          mouthScaleX: 0.9,
        },
        head: { x: 0.02, y: 0.02, z: 0.1, nod: 0.035, nodFreq: 5.6 },
      },
      { from: 53, pose: 'idle', face: 'smug', faceOverrides: { lookX: -0.35, blink: 0.28 } },
      {
        // "bill-nya," 17,70–18,46 dtk
        from: 65,
        pose: 'talk',
        face: 'smug',
        faceOverrides: {
          lookX: -0.35,
          browTilt: -0.2,
          browY: -0.1,
          blink: 0.28,
          mouthScaleX: 0.9,
        },
        head: { x: 0.02, y: 0.02, z: 0.1, nod: 0.035, nodFreq: 5.6 },
      },
      { from: 90, pose: 'idle', face: 'smug', faceOverrides: { lookX: -0.35, blink: 0.28 } },
      {
        // "kamu" 18,68–19,44 dtk
        from: 94,
        pose: 'talk',
        face: 'smug',
        faceOverrides: {
          lookX: -0.35,
          browTilt: -0.2,
          browY: -0.1,
          blink: 0.28,
          mouthScaleX: 0.9,
        },
        head: { x: 0.02, y: 0.02, z: 0.1, nod: 0.035, nodFreq: 5.6 },
      },
      { from: 119, pose: 'idle', face: 'smug', faceOverrides: { lookX: -0.35, blink: 0.28 } },
      {
        // "yang" 19,84–20,02 dtk
        from: 129,
        pose: 'talk',
        face: 'smug',
        faceOverrides: {
          lookX: -0.35,
          browTilt: -0.2,
          browY: -0.1,
          blink: 0.28,
          mouthScaleX: 0.9,
        },
        head: { x: 0.02, y: 0.02, z: 0.1, nod: 0.035, nodFreq: 5.6 },
      },
      { from: 137, pose: 'idle', face: 'smug', faceOverrides: { lookX: -0.35, blink: 0.28 } },
      {
        // "bayar." 20,28–21,02 dtk
        from: 142,
        pose: 'talk',
        face: 'smug',
        faceOverrides: {
          lookX: -0.35,
          browTilt: -0.2,
          browY: -0.1,
          blink: 0.28,
          mouthScaleX: 0.9,
        },
        head: { x: 0.02, y: 0.02, z: 0.1, nod: 0.035, nodFreq: 5.6 },
      },
      {
        from: 167,
        pose: 'idle',
        face: 'smug',
        faceOverrides: {
          lookX: -0.35,
          browTilt: -0.2,
          browY: 0.05,
          autoBlink: true,
          blinkOffset: 0.4,
          mouthScaleX: 0.95,
          mouthScaleY: 0.5,
          blush: 0.2,
        },
        head: { z: 0.08 },
      },
    ],
  },
  {
    id: 'punchline',
    speaker: 'KENZ',
    accentColor: ACTOR_LABEL.kenz.accentColor,
    caption: 'LAH, KOK AKU?!',
    captionStart: 16,
    captionEnd: 56,
    frames: 75,
    bg: '#2B1B12',
    cameraFrom: [0, 1.6, 5.55],
    cameraTo: [0, 1.55, 5.25],
    lookAt: [0, 1.15, 0.25],
    fov: 45,
    kenz: [
      {
        from: 0,
        pose: 'idle',
        face: 'happy',
        faceOverrides: { lookX: 0.3, blush: 0.35, autoBlink: true },
      },
      {
        // "<gasp>" 21,72–21,92 dtk
        from: 5,
        pose: 'shock',
        face: 'shock',
        faceOverrides: { autoBlink: false },
        head: { x: -0.05, y: 0.1 },
      },
      {
        // "Lah, kok aku?!" 22,10–23,12 dtk
        from: 14,
        pose: 'shock',
        face: 'talk',
        faceOverrides: {
          lookX: 0.2,
          eyeScaleX: 1.45,
          eyeScaleY: 1.55,
          pupilScale: 0.55,
          browY: 0.5,
          browTilt: 0.15,
          sweat: true,
          autoBlink: false,
        },
        head: { x: -0.06, y: 0.06, z: 0.02, sway: 0.02, swayFreq: 6 },
      },
      {
        from: 54,
        pose: 'shock',
        face: 'shock',
        faceOverrides: { eyeScaleX: 1.4, eyeScaleY: 1.6, autoBlink: false },
        head: { x: -0.05, y: 0.08, sway: 0.02, swayFreq: 5 },
      },
    ],
    kasya: [
      {
        from: 0,
        pose: 'shy',
        face: 'happy',
        faceOverrides: {
          blush: 0.55,
          lookX: -0.35,
          autoBlink: true,
          blinkOffset: 0.7,
        },
        head: {
          x: 0.03,
          z: -0.05,
          sway: 0.035,
          swayFreq: 4.2,
        },
      },
    ],
  },
];

/** Frame mulai tiap shot (kumulatif). */
const SHOT_STARTS: number[] = [];
{
  let acc = 0;
  for (const shot of LAB_ACT_SHOTS) {
    SHOT_STARTS.push(acc);
    acc += shot.frames;
  }
}

export const LAB_ACT_DURATION = SHOT_STARTS[SHOT_STARTS.length - 1] + LAB_ACT_SHOTS[LAB_ACT_SHOTS.length - 1].frames;

const CAPTION_ITEMS: CaptionItem[] = LAB_ACT_SHOTS.map((shot, i) => ({
  startFrame: SHOT_STARTS[i] + shot.captionStart,
  endFrame: SHOT_STARTS[i] + shot.captionEnd,
  speaker: shot.speaker,
  accentColor: shot.accentColor,
  text: shot.caption,
}));

const ACT_IDS: CharacterId[] = ['char1', 'char2'];
const ACT_IDS_KEY = ACT_IDS.join(',');

function getActiveActShot(frame: number) {
  const clamped = Math.max(0, Math.min(frame, LAB_ACT_DURATION - 1));
  let index = 0;
  for (let i = 0; i < SHOT_STARTS.length; i++) {
    if (clamped >= SHOT_STARTS[i]) index = i;
  }
  return {
    index,
    shot: LAB_ACT_SHOTS[index],
    localFrame: clamped - SHOT_STARTS[index],
  };
}

function getActiveBeat(beats: ActorBeat[], localFrame: number): ActorBeat {
  let active = beats[0];
  for (const beat of beats) {
    if (localFrame >= beat.from) active = beat;
  }
  return active;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const ActCamera: React.FC<{ shot: ActShot; localFrame: number }> = ({ shot, localFrame }) => {
  const { camera } = useThree();
  const p = interpolate(localFrame, [0, shot.frames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const from = shot.cameraFrom;
  const to = shot.cameraTo;
  camera.position.set(lerp(from[0], to[0], p), lerp(from[1], to[1], p), lerp(from[2], to[2], p));
  camera.lookAt(shot.lookAt[0], shot.lookAt[1], shot.lookAt[2]);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = shot.fov;
    camera.updateProjectionMatrix();
  }
  return null;
};

type LoadedRigs = Partial<Record<CharacterId, HeroRig>>;

function useActRigs(idsKey: string): LoadedRigs | null {
  const [rigs, setRigs] = useState<LoadedRigs | null>(null);

  useEffect(() => {
    const handle = delayRender('Loading LabAct skins');
    const loader = new THREE.TextureLoader();
    const loadedTextures: THREE.Texture[] = [];
    const created: LoadedRigs = {};
    let cancelled = false;
    const ids = idsKey ? (idsKey.split(',') as CharacterId[]) : [];

    Promise.all(
      ids.map(
        (id) =>
          new Promise<void>((resolve, reject) => {
            const cfg = CHARACTERS[id];
            loader.load(
              cfg.skinUrl,
              (tex) => {
                loadedTextures.push(tex);
                created[id] = createSkinRig(tex, cfg.armStyle, cfg.face);
                resolve();
              },
              undefined,
              (err) => reject(err),
            );
          }),
      ),
    )
      .then(() => {
        if (!cancelled) {
          setRigs(created);
          continueRender(handle);
        }
      })
      .catch((err) => {
        if (!cancelled) cancelRender(err);
      });

    return () => {
      cancelled = true;
      Object.values(created).forEach((rig) => rig?.dispose());
      loadedTextures.forEach((tex) => tex.dispose());
    };
  }, [idsKey]);

  return rigs;
}

function applyBeat(
  rig: HeroRig,
  beat: ActorBeat,
  localFrame: number,
  fps: number,
  phaseOffset: number,
) {
  applyHeroPose(rig, localFrame, fps, beat.pose, phaseOffset);
  if (rig.face) {
    applyFaceExpression(rig.face, localFrame, fps, beat.face, {
      ...beat.faceOverrides,
      autoBlink: beat.faceOverrides?.autoBlink ?? true,
    });
  }
  const h = beat.head;
  if (h) {
    const t = localFrame / fps;
    const nod = Math.sin(t * (h.nodFreq ?? 5) * Math.PI + (h.nodOffset ?? 0)) * (h.nod ?? 0);
    const sway = Math.sin(t * (h.swayFreq ?? 4) * Math.PI) * (h.sway ?? 0);
    rig.head.rotation.x += (h.x ?? 0) + nod;
    rig.head.rotation.y += (h.y ?? 0) + sway * 0.5;
    rig.head.rotation.z += (h.z ?? 0) + sway;
  }
}

export const LabActScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const { shot, localFrame, index } = getActiveActShot(frame);
  const rigs = useActRigs(ACT_IDS_KEY);
  const cafe = useMemo(() => createCafeEnvironment(), []);

  useEffect(() => () => cafe.dispose(), [cafe]);

  const kenzRig = rigs?.char1 ?? null;
  const kasyaRig = rigs?.char2 ?? null;
  const kenzBeat = getActiveBeat(shot.kenz, localFrame);
  const kasyaBeat = getActiveBeat(shot.kasya, localFrame);

  // Terapkan akting sinkron saat render (bukan useEffect) agar still headless tepat.
  if (kenzRig) applyBeat(kenzRig, kenzBeat, localFrame, fps, index * 0.37);
  if (kasyaRig) applyBeat(kasyaRig, kasyaBeat, localFrame, fps, 0.6 + index * 0.29);

  return (
    <div style={{ width: '100%', height: '100%', backgroundColor: shot.bg, overflow: 'hidden' }}>
      <Audio src={staticFile('voiceover-labact.wav')} />
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: shot.cameraFrom, fov: shot.fov }}
        gl={{ antialias: false, powerPreference: 'low-power' }}
      >
        <ActCamera shot={shot} localFrame={localFrame} />
        <ambientLight intensity={0.82} />
        <directionalLight position={[2.6, 5.5, 4.2]} intensity={0.95} color="#FFE4B5" />
        <pointLight position={[0, 1.9, 2.7]} intensity={11} color="#FFE7C2" distance={8} />
        <primitive object={cafe.root} />
        {kenzRig ? (
          <primitive
            object={kenzRig.root}
            position={ACTOR_POS.kenz.pos}
            rotation={[0, ACTOR_POS.kenz.rotY, 0]}
          />
        ) : null}
        {kasyaRig ? (
          <primitive
            object={kasyaRig.root}
            position={ACTOR_POS.kasya.pos}
            rotation={[0, ACTOR_POS.kasya.rotY, 0]}
          />
        ) : null}
      </ThreeCanvas>
      <Captions items={CAPTION_ITEMS} placement="bottom" />
    </div>
  );
};
