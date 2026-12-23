import React, { useEffect, useMemo, useState } from 'react';
import {
  cancelRender,
  continueRender,
  delayRender,
  Easing,
  interpolate,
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
  /** Offset caption relatif terhadap awal shot. */
  captionOffset?: number;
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

const SHOT_FRAMES = 75;

/**
 * Skit 15 detik (6 shot x 75f): Kenz menyatakan perasaan di kafe, Kasya
 * bereaksi kaget lalu malu, Kenz senang, lalu twist soal bill.
 */
export const LAB_ACT_SHOTS: ActShot[] = [
  {
    id: 'confess-setup',
    speaker: 'KENZ',
    accentColor: ACTOR_LABEL.kenz.accentColor,
    caption: 'KASYA, AKU MAU NGOMONG.',
    bg: '#2B1B12',
    cameraFrom: [0, 1.6, 5.55],
    cameraTo: [0, 1.55, 5.25],
    lookAt: [0, 1.15, 0.25],
    fov: 45,
    kenz: [
      {
        from: 0,
        pose: 'shy',
        face: 'talk',
        faceOverrides: { blush: 0.3, sweat: true, lookX: 0.3, lookY: -0.05, autoBlink: true },
        head: { x: 0.04, z: 0.03 },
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
    bg: '#2B1B12',
    cameraFrom: [1.72, 1.45, 2.48],
    cameraTo: [1.55, 1.43, 2.24],
    lookAt: [-0.5, 1.36, 0.45],
    fov: 36,
    kenz: [
      {
        from: 0,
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
        head: { x: 0.05, z: 0.04, nod: 0.02, nodFreq: 6.0 },
      },
    ],
    kasya: [
      {
        from: 0,
        pose: 'idle',
        face: 'neutral',
        faceOverrides: { lookX: -0.35, autoBlink: true, blinkOffset: 0.7 },
      },
    ],
  },
  {
    id: 'reaction',
    speaker: 'KASYA',
    accentColor: ACTOR_LABEL.kasya.accentColor,
    caption: 'AKU JUGA SUKA SAMA KAMU.',
    captionOffset: 8,
    bg: '#2B1B12',
    cameraFrom: [-1.72, 1.45, 2.48],
    cameraTo: [-1.55, 1.43, 2.24],
    lookAt: [0.5, 1.36, 0.5],
    fov: 36,
    kenz: [{ from: 0, pose: 'shy', face: 'neutral' }],
    kasya: [
      {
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
        from: 14,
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
    ],
  },
  {
    id: 'overjoyed',
    speaker: 'KENZ',
    accentColor: ACTOR_LABEL.kenz.accentColor,
    caption: 'SERIUS?! AKU SENANG BANGET!',
    captionOffset: 9,
    bg: '#2B1B12',
    cameraFrom: [2.68, 1.58, 3.38],
    cameraTo: [2.0, 1.48, 2.68],
    lookAt: [-0.5, 1.42, 0.45],
    fov: 36,
    kenz: [
      { from: 0, pose: 'cheer', face: 'happy', faceOverrides: { lookX: 0.25 } },
      {
        from: 14,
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
    ],
    kasya: [{ from: 0, pose: 'shy', face: 'blush' }],
  },
  {
    id: 'twist',
    speaker: 'KASYA',
    accentColor: ACTOR_LABEL.kasya.accentColor,
    caption: 'TAPI BILL-NYA, KAMU YANG BAYAR.',
    captionOffset: 5,
    bg: '#2B1B12',
    cameraFrom: [-1.72, 1.45, 2.48],
    cameraTo: [-1.55, 1.43, 2.24],
    lookAt: [0.5, 1.36, 0.5],
    fov: 36,
    kenz: [{ from: 0, pose: 'idle', face: 'neutral', faceOverrides: { autoBlink: true } }],
    kasya: [
      { from: 0, pose: 'idle', face: 'smug', faceOverrides: { lookX: -0.35 } },
      {
        from: 10,
        pose: 'talk',
        face: 'talk',
        faceOverrides: {
          browTilt: -0.2,
          browY: -0.1,
          blink: 0.28,
          lookX: -0.35,
          mouthScaleX: 0.9,
        },
        head: { x: 0.02, y: 0.02, z: 0.1, nod: 0.035, nodFreq: 5.6 },
      },
    ],
  },
  {
    id: 'punchline',
    speaker: 'KENZ',
    accentColor: ACTOR_LABEL.kenz.accentColor,
    caption: 'LAH, KOK AKU?!',
    bg: '#2B1B12',
    cameraFrom: [0, 1.6, 5.55],
    cameraTo: [0, 1.55, 5.25],
    lookAt: [0, 1.15, 0.25],
    fov: 45,
    kenz: [
      {
        from: 0,
        pose: 'shock',
        face: 'shock',
        head: { x: -0.05, y: 0.1 },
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

export const LAB_ACT_DURATION = LAB_ACT_SHOTS.length * SHOT_FRAMES;

const CAPTION_ITEMS: CaptionItem[] = LAB_ACT_SHOTS.map((shot, i) => ({
  startFrame: i * SHOT_FRAMES + (shot.captionOffset ?? 0),
  endFrame: (i + 1) * SHOT_FRAMES,
  speaker: shot.speaker,
  accentColor: shot.accentColor,
  text: shot.caption,
}));

const ACT_IDS: CharacterId[] = ['char1', 'char2'];
const ACT_IDS_KEY = ACT_IDS.join(',');

function getActiveActShot(frame: number) {
  const clamped = Math.max(0, Math.min(frame, LAB_ACT_DURATION - 1));
  const index = Math.min(LAB_ACT_SHOTS.length - 1, Math.floor(clamped / SHOT_FRAMES));
  return {
    index,
    shot: LAB_ACT_SHOTS[index],
    localFrame: clamped - index * SHOT_FRAMES,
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
  const p = interpolate(localFrame, [0, SHOT_FRAMES], [0, 1], {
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
