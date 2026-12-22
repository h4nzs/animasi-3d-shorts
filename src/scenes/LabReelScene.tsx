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
import { applyFaceExpression, type FacePreset } from '../assets/expressions';
import { applyHeroPose, createSkinRig, type HeroPose, type HeroRig } from '../assets/hero';
import { createChair, createDesk, createMug } from '../assets/props/officeProps';
import { createRedButton, disposeGroup } from '../assets/props/extraProps';
import {
  createCafeEnvironment,
  createCozyRoomEnvironment,
  createNightStreetEnvironment,
} from '../assets/environments/extra';
import { Captions, type CaptionItem } from '../components/Captions';

type Vec3 = [number, number, number];
type WorldVariant = 'cozyRoom' | 'cafe' | 'nightStreet' | 'studioButton' | 'studioDesk';

type ReelShot = {
  id: string;
  variant: WorldVariant;
  characterId: CharacterId;
  pose: HeroPose;
  face: FacePreset;
  speaker: string;
  accentColor: string;
  caption: string;
  bg: string;
  charPos: Vec3;
  charRotY: number;
  cameraFrom: Vec3;
  cameraTo: Vec3;
  lookAt: Vec3;
  fov: number;
  ambient: number;
  dir: number;
  dirColor: string;
  rim?: { color: string; pos: Vec3; intensity: number };
};

const SHOT_FRAMES = 60;

/** Mini-reel 5 shot (10 dtk) untuk menguji environment, props, pose, dan caption baru. */
export const LAB_REEL_SHOTS: ReelShot[] = [
  {
    id: 'cozy',
    variant: 'cozyRoom',
    characterId: 'char2',
    pose: 'shy',
    face: 'blush',
    speaker: 'COZY ROOM',
    accentColor: '#FDE68A',
    caption: 'JAM 2 PAGI.',
    bg: '#2A1B12',
    charPos: [-0.35, 0, 0.2],
    charRotY: 0.08,
    cameraFrom: [0.25, 1.55, 5.6],
    cameraTo: [0.25, 1.55, 5.25],
    lookAt: [0.1, 1.1, -1.1],
    fov: 44,
    ambient: 0.75,
    dir: 0.85,
    dirColor: '#FFD9A0',
    rim: { color: '#FDE68A', pos: [1.05, 1.7, 0.55], intensity: 12 },
  },
  {
    id: 'cafe',
    variant: 'cafe',
    characterId: 'char1',
    pose: 'think',
    face: 'neutral',
    speaker: 'CAFE',
    accentColor: '#FBBF24',
    caption: 'IDE BELUM SELESAI.',
    bg: '#2B1B12',
    charPos: [0.55, 0, 0.45],
    charRotY: -0.2,
    cameraFrom: [0.5, 1.55, 6.1],
    cameraTo: [0.5, 1.55, 5.7],
    lookAt: [0.35, 1.1, -1.4],
    fov: 44,
    ambient: 0.75,
    dir: 0.8,
    dirColor: '#FDE68A',
    rim: { color: '#FDE68A', pos: [0.5, 1.9, 2.8], intensity: 12 },
  },
  {
    id: 'button',
    variant: 'studioButton',
    characterId: 'char3',
    pose: 'point',
    face: 'shock',
    speaker: 'TOMBOL MERAH',
    accentColor: '#FCA5A5',
    caption: 'JANGAN PENCET ITU!',
    bg: '#0F172A',
    charPos: [0.62, 0, 0.1],
    charRotY: 0,
    cameraFrom: [0.05, 1.35, 5.15],
    cameraTo: [0.05, 1.35, 4.75],
    lookAt: [0, 0.95, 0.05],
    fov: 42,
    ambient: 0.9,
    dir: 0.95,
    dirColor: '#FDE68A',
    rim: { color: '#93C5FD', pos: [-1.2, 2.0, 2.2], intensity: 10 },
  },
  {
    id: 'street',
    variant: 'nightStreet',
    characterId: 'char3',
    pose: 'panic',
    face: 'shock',
    speaker: 'NIGHT STREET',
    accentColor: '#A3E635',
    caption: 'KENAPA DIPENCET?!',
    bg: '#0B1120',
    charPos: [0.15, 0, 0.45],
    charRotY: -0.12,
    cameraFrom: [0.35, 1.5, 6.2],
    cameraTo: [0.35, 1.5, 5.85],
    lookAt: [0.05, 1.1, -1.7],
    fov: 46,
    ambient: 0.85,
    dir: 0.9,
    dirColor: '#BFDBFE',
    rim: { color: '#C7D2FE', pos: [0.4, 1.8, 3.0], intensity: 18 },
  },
  {
    id: 'desk',
    variant: 'studioDesk',
    characterId: 'char4',
    pose: 'slump',
    face: 'sad',
    speaker: 'BESOK PAGI',
    accentColor: '#93C5FD',
    caption: 'KANTOR NUNGGU.',
    bg: '#D9BE9C',
    charPos: [0, 0, 0],
    charRotY: 0,
    cameraFrom: [1.5, 1.45, 4.9],
    cameraTo: [1.4, 1.45, 4.7],
    lookAt: [0, 0.9, 0.25],
    fov: 36,
    ambient: 0.9,
    dir: 0.9,
    dirColor: '#FFFFFF',
  },
];

export const LAB_REEL_DURATION = LAB_REEL_SHOTS.length * SHOT_FRAMES;

const CAPTION_ITEMS: CaptionItem[] = LAB_REEL_SHOTS.map((shot, i) => ({
  startFrame: i * SHOT_FRAMES,
  endFrame: (i + 1) * SHOT_FRAMES,
  speaker: shot.speaker,
  accentColor: shot.accentColor,
  text: shot.caption,
}));

const REEL_IDS = Array.from(new Set(LAB_REEL_SHOTS.map((s) => s.characterId))).sort();
const REEL_IDS_KEY = REEL_IDS.join(',');

function getActiveReelShot(frame: number) {
  const clamped = Math.max(0, Math.min(frame, LAB_REEL_DURATION - 1));
  const index = Math.min(LAB_REEL_SHOTS.length - 1, Math.floor(clamped / SHOT_FRAMES));
  return {
    shot: LAB_REEL_SHOTS[index],
    startFrame: index * SHOT_FRAMES,
    localFrame: clamped - index * SHOT_FRAMES,
  };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const ReelCamera: React.FC<{ shot: ReelShot; localFrame: number }> = ({ shot, localFrame }) => {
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

function useReelRigs(idsKey: string): LoadedRigs | null {
  const [rigs, setRigs] = useState<LoadedRigs | null>(null);

  useEffect(() => {
    const handle = delayRender('Loading LabReel skins');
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

type ReelWorld = { group: THREE.Group; dispose: () => void };

const lambert = (color: string) => new THREE.MeshLambertMaterial({ color });

function createStudioWorld(variant: 'studioButton' | 'studioDesk'): ReelWorld {
  const group = new THREE.Group();

  if (variant === 'studioButton') {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), lambert('#1E293B'));
    wall.position.set(0, 3, -2.4);
    const floor = new THREE.Mesh(new THREE.BoxGeometry(10, 0.1, 8), lambert('#334155'));
    floor.position.set(0, -0.05, 0.4);
    group.add(wall, floor);

    const button = createRedButton();
    button.position.set(-0.6, 0, 0.78);
    button.rotation.y = 0.18;
    button.scale.setScalar(1.45);
    group.add(button);
  } else {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), lambert('#F3E5D3'));
    wall.position.set(0, 3, -1.9);
    const floor = new THREE.Mesh(new THREE.BoxGeometry(10, 0.1, 10), lambert('#C9A77F'));
    floor.position.set(0, -0.05, 0);
    group.add(wall, floor);

    const chair = createChair('#7C3AED');
    chair.position.set(0, 0, -0.22);
    const desk = createDesk();
    desk.position.set(0, 0, 0.52);
    const mug = createMug('#F97316');
    mug.position.set(0.62, 0.95, 0.42);
    group.add(chair, desk, mug);
  }

  return { group, dispose: () => disposeGroup(group) };
}

function createReelWorld(variant: WorldVariant): ReelWorld {
  if (variant === 'cozyRoom') {
    const env = createCozyRoomEnvironment();
    return { group: env.root, dispose: env.dispose };
  }
  if (variant === 'cafe') {
    const env = createCafeEnvironment();
    return { group: env.root, dispose: env.dispose };
  }
  if (variant === 'nightStreet') {
    const env = createNightStreetEnvironment();
    return { group: env.root, dispose: env.dispose };
  }
  return createStudioWorld(variant);
}

export const LabReelScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const { shot, localFrame } = getActiveReelShot(frame);
  const rigs = useReelRigs(REEL_IDS_KEY);
  const rig = rigs?.[shot.characterId] ?? null;
  const world = useMemo(() => createReelWorld(shot.variant), [shot.variant]);

  useEffect(() => () => world.dispose(), [world]);

  // Pose & ekspresi diterapkan sinkron saat render (bukan useEffect) agar still headless tepat.
  if (rig) {
    applyHeroPose(rig, localFrame, fps, shot.pose, 0);
    if (rig.face) {
      applyFaceExpression(rig.face, localFrame, fps, shot.face, { autoBlink: true });
    }
  }

  return (
    <div style={{ width: '100%', height: '100%', backgroundColor: shot.bg, overflow: 'hidden' }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: shot.cameraFrom, fov: shot.fov }}
        gl={{ antialias: false, powerPreference: 'low-power' }}
      >
        <ReelCamera shot={shot} localFrame={localFrame} />
        <ambientLight intensity={shot.ambient} />
        <directionalLight position={[3, 6, 5]} intensity={shot.dir} color={shot.dirColor} />
        {shot.rim ? (
          <pointLight
            position={shot.rim.pos}
            intensity={shot.rim.intensity}
            color={shot.rim.color}
            distance={7}
          />
        ) : null}
        <primitive object={world.group} />
        {rig ? (
          <primitive
            object={rig.root}
            position={shot.charPos}
            rotation={[0, shot.charRotY, 0]}
          />
        ) : null}
      </ThreeCanvas>
      <Captions items={CAPTION_ITEMS} placement="bottom" />
    </div>
  );
};
