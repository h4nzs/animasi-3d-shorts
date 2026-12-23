import React, { useEffect, useMemo, useState } from 'react';
import {
  cancelRender,
  continueRender,
  delayRender,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CHARACTERS, type CharacterId } from '../assets/characters';
import { applyFaceExpression, type FaceOverrides, type FacePreset } from '../assets/expressions';
import { applyHeroPose, createSkinRig, type HeroPose, type HeroRig } from '../assets/hero';
import {
  BOXING_GYM_FLOOR_Y,
  createBoxingGymEnvironment,
} from '../assets/environments/extra';

type Vec3 = [number, number, number];

/** 12 detik (360f): 4 shot x 90f — sparring, combo pukulan, tendangan, KO. */
export const LAB_ACTION_DURATION = 360;
const SHOT_FRAMES = 90;
const FLOOR = BOXING_GYM_FLOOR_Y;

const SHOT_LABELS = ['S1 · SPARRING', 'S2 · COMBO', 'S3 · TENDANGAN', 'S4 · KO'] as const;

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

/** Satu beat gerakan; pose dimulai dari 0 pada `from` sehingga pukulan one-shot presisi. */
type FightBeat = {
  from: number;
  pose: HeroPose;
  face: FacePreset;
  fx?: FaceOverrides;
  x: number;
  z?: number;
  /** Jumlah frame untuk meluncur dari posisi beat sebelumnya ke x/z beat ini. */
  move?: number;
  /** 0..1: rebahan KO (root diputar -π/2 ke belakang). */
  fall?: number;
  fallFrames?: number;
};

type FightShot = {
  id: string;
  cameraFrom: Vec3;
  cameraTo: Vec3;
  lookFrom: Vec3;
  lookTo: Vec3;
  fov: number;
  kenz: FightBeat[];
  kairo: FightBeat[];
};

const ANGRY_KENZ: FaceOverrides = { browTilt: 0.18, browY: -0.08, blink: 0.08, autoBlink: false };
const SMUG_KAIRO: FaceOverrides = { browTilt: -0.15, blink: 0.2, autoBlink: false };
const HIT_FACE: FaceOverrides = {
  eyeScaleX: 1.25,
  eyeScaleY: 1.2,
  pupilScale: 0.55,
  browY: 0.32,
  mouthScaleY: 1.25,
  autoBlink: false,
};
const KO_FACE: FaceOverrides = {
  blink: 1,
  eyeScaleX: 1.15,
  eyeScaleY: 1.15,
  pupilScale: 0.5,
  mouthScaleX: 1.15,
  mouthScaleY: 0.85,
  autoBlink: false,
};

/** 4 shot koreografi. Impact global: 115 (cross), 150 (hook), 200 (kick), 238 (hook), 285 (cross KO). */
export const ACTION_SHOTS: FightShot[] = [
  {
    // S1 SPARRING: jab & cross pertama masih tertahan block.
    id: 'sparring',
    cameraFrom: [0.1, 1.95, 8.4],
    cameraTo: [0.3, 1.85, 7.7],
    lookFrom: [0, 1.5, 0],
    lookTo: [0, 1.48, 0],
    fov: 42,
    kenz: [
      { from: 0, pose: 'guard', face: 'angry', fx: ANGRY_KENZ, x: -0.82 },
      { from: 24, pose: 'jab', face: 'angry', fx: ANGRY_KENZ, x: -0.66, move: 6 },
      { from: 40, pose: 'guard', face: 'angry', fx: ANGRY_KENZ, x: -0.72, move: 6 },
      { from: 56, pose: 'cross', face: 'angry', fx: ANGRY_KENZ, x: -0.64, move: 6 },
      { from: 74, pose: 'guard', face: 'angry', fx: ANGRY_KENZ, x: -0.78, move: 6 },
    ],
    kairo: [
      { from: 0, pose: 'guard', face: 'smug', fx: SMUG_KAIRO, x: 0.68 },
      { from: 27, pose: 'block', face: 'smug', fx: SMUG_KAIRO, x: 0.68 },
      { from: 43, pose: 'guard', face: 'smug', fx: SMUG_KAIRO, x: 0.68 },
      { from: 59, pose: 'block', face: 'smug', fx: SMUG_KAIRO, x: 0.68 },
      { from: 77, pose: 'guard', face: 'smug', fx: SMUG_KAIRO, x: 0.68 },
    ],
  },
  {
    // S2 COMBO: cross tembus (impact 115), lalu hook kanan (impact 150).
    id: 'combo',
    cameraFrom: [0.15, 1.75, 5.95],
    cameraTo: [0.35, 1.65, 5.25],
    lookFrom: [0.05, 1.52, 0],
    lookTo: [0.08, 1.5, 0],
    fov: 44,
    kenz: [
      { from: 0, pose: 'guard', face: 'angry', fx: ANGRY_KENZ, x: -0.78 },
      { from: 8, pose: 'jab', face: 'angry', fx: ANGRY_KENZ, x: -0.62, move: 5 },
      { from: 20, pose: 'cross', face: 'angry', fx: ANGRY_KENZ, x: -0.56, move: 4 },
      { from: 38, pose: 'guard', face: 'angry', fx: ANGRY_KENZ, x: -0.66, move: 8 },
      { from: 54, pose: 'hook', face: 'angry', fx: ANGRY_KENZ, x: -0.54, move: 6 },
      { from: 68, pose: 'guard', face: 'angry', fx: ANGRY_KENZ, x: -0.68, move: 10 },
    ],
    kairo: [
      { from: 0, pose: 'guard', face: 'smug', fx: SMUG_KAIRO, x: 0.62 },
      { from: 10, pose: 'block', face: 'smug', fx: SMUG_KAIRO, x: 0.62 },
      { from: 22, pose: 'block', face: 'smug', fx: SMUG_KAIRO, x: 0.62 },
      { from: 25, pose: 'hit', face: 'shock', fx: HIT_FACE, x: 0.82, move: 8 },
      { from: 39, pose: 'guard', face: 'angry', fx: ANGRY_KENZ, x: 0.64, move: 10 },
      { from: 59, pose: 'hit', face: 'shock', fx: HIT_FACE, x: 0.88, move: 10 },
      { from: 73, pose: 'guard', face: 'angry', fx: ANGRY_KENZ, x: 0.66, move: 10 },
    ],
  },
  {
    // S3 TENDANGAN: tendangan depan (impact 200), lalu hook kanan (impact 238).
    id: 'kick',
    cameraFrom: [0.05, 1.5, 6.75],
    cameraTo: [0.4, 1.58, 6.0],
    lookFrom: [0.02, 1.46, 0],
    lookTo: [0.06, 1.44, 0],
    fov: 45,
    kenz: [
      { from: 0, pose: 'guard', face: 'angry', fx: ANGRY_KENZ, x: -0.72 },
      { from: 12, pose: 'kick', face: 'angry', fx: ANGRY_KENZ, x: -0.18, move: 8 },
      { from: 34, pose: 'guard', face: 'angry', fx: ANGRY_KENZ, x: -0.68, move: 8 },
      { from: 52, pose: 'hook', face: 'angry', fx: ANGRY_KENZ, x: -0.54, move: 6 },
      { from: 68, pose: 'guard', face: 'angry', fx: ANGRY_KENZ, x: -0.68, move: 8 },
    ],
    kairo: [
      { from: 0, pose: 'guard', face: 'smug', fx: SMUG_KAIRO, x: 0.58 },
      { from: 18, pose: 'hit', face: 'shock', fx: HIT_FACE, x: 0.86, move: 12 },
      { from: 39, pose: 'guard', face: 'angry', fx: ANGRY_KENZ, x: 0.68, move: 12 },
      { from: 57, pose: 'hit', face: 'shock', fx: HIT_FACE, x: 0.96, move: 10 },
      { from: 72, pose: 'guard', face: 'angry', fx: ANGRY_KENZ, x: 0.72, move: 10 },
    ],
  },
  {
    // S4 KO: cross terakhir (impact 285), Kairo tergeletak, Kenz mengangkat tangan.
    id: 'ko',
    cameraFrom: [0.3, 1.8, 9.2],
    cameraTo: [0.6, 1.6, 8.5],
    lookFrom: [0.35, 1.4, 0],
    lookTo: [0.95, 1.08, 0],
    fov: 46,
    kenz: [
      { from: 0, pose: 'guard', face: 'angry', fx: ANGRY_KENZ, x: -0.72 },
      { from: 10, pose: 'cross', face: 'angry', fx: ANGRY_KENZ, x: -0.5, move: 4 },
      { from: 28, pose: 'guard', face: 'smug', fx: { autoBlink: true, lookX: 0.2 }, x: -0.52, move: 8 },
      { from: 46, pose: 'cheer', face: 'happy', fx: { autoBlink: true, lookX: 0.15 }, x: -0.42, move: 6 },
    ],
    kairo: [
      { from: 0, pose: 'guard', face: 'smug', fx: SMUG_KAIRO, x: 0.45 },
      { from: 15, pose: 'hit', face: 'shock', fx: HIT_FACE, x: 0.55, move: 4 },
      {
        from: 24,
        pose: 'ko',
        face: 'shock',
        fx: KO_FACE,
        x: 0.5,
        z: 0,
        move: 12,
        fall: 1,
        fallFrames: 14,
      },
    ],
  },
];

type Impact = {
  frame: number;
  label: string;
  x: number;
  y: number;
  color: string;
  rot: number;
};

const IMPACTS: Impact[] = [
  { frame: 115, label: 'BAM!', x: 60, y: 41, color: '#FDE047', rot: -8 },
  { frame: 150, label: 'POW!', x: 64, y: 35, color: '#FDBA74', rot: 7 },
  { frame: 199, label: 'BAM!', x: 65, y: 32, color: '#FDE047', rot: -6 },
  { frame: 238, label: 'WHAM!', x: 64, y: 34, color: '#FCA5A5', rot: 6 },
  { frame: 285, label: 'DUAR!', x: 62, y: 37, color: '#FDE047', rot: -7 },
];

const KO_TITLE_FRAME = 302;

const KENZ_ROT_Y = Math.PI / 2 - 0.16;
const KAIRO_ROT_Y = -Math.PI / 2 + 0.16;

function shotState(frame: number) {
  const shot = Math.min(3, Math.floor(frame / SHOT_FRAMES));
  const local = frame - shot * SHOT_FRAMES;
  const t = interpolate(local, [0, SHOT_FRAMES - 1], [0, 1], clamp);
  return { shot, local, t };
}

type ActorState = {
  beat: FightBeat;
  beatIndex: number;
  x: number;
  z: number;
  fall: number;
};

function resolveActor(beats: FightBeat[], local: number): ActorState {
  let beatIndex = 0;
  for (let i = 0; i < beats.length; i++) {
    if (beats[i].from <= local) beatIndex = i;
  }
  const beat = beats[beatIndex];
  const prev = beatIndex > 0 ? beats[beatIndex - 1] : undefined;
  const dt = local - beat.from;
  const targetZ = beat.z ?? prev?.z ?? 0;
  const prevX = prev ? prev.x : beat.x;
  const prevZ = prev ? (prev.z ?? 0) : targetZ;
  const move = beat.move ?? 0;
  const p = move > 0 ? Easing.out(Easing.cubic)(interpolate(dt, [0, move], [0, 1], clamp)) : 1;
  const x = lerp(prevX, beat.x, p);
  const z = lerp(prevZ, targetZ, p);

  const fromFall = prev?.fall ?? 0;
  const toFall = beat.fall ?? fromFall;
  let fall = toFall;
  if (beat.fall !== undefined) {
    const fallFrames = beat.fallFrames ?? 12;
    const fp = Easing.in(Easing.quad)(interpolate(dt, [0, fallFrames], [0, 1], clamp));
    fall = lerp(fromFall, toFall, fp);
  }

  return { beat, beatIndex, x, z, fall };
}

type CameraState = { position: Vec3; lookAt: Vec3; fov: number };

function getShake(frame: number): { x: number; y: number } {
  let x = Math.sin(frame * 0.11) * 0.012;
  let y = Math.cos(frame * 0.09) * 0.01;
  for (const imp of IMPACTS) {
    const d = frame - imp.frame;
    if (d >= 0 && d < 9) {
      const k = 1 - d / 9;
      x += Math.sin(d * 2.9 + imp.frame) * 0.11 * k;
      y += Math.cos(d * 3.7 + imp.frame) * 0.085 * k;
    }
  }
  return { x, y };
}

function getCameraState(shot: number, t: number, frame: number): CameraState {
  const s = ACTION_SHOTS[shot];
  const ease = Easing.inOut(Easing.quad);
  const p = interpolate(t, [0, 1], [0, 1], { ...clamp, easing: ease });
  const pos = lerp3(s.cameraFrom, s.cameraTo, p);
  const look = lerp3(s.lookFrom, s.lookTo, p);
  const shake = getShake(frame);
  return {
    position: [pos[0] + shake.x, pos[1] + shake.y, pos[2]],
    lookAt: [look[0] + shake.x * 0.4, look[1] + shake.y * 0.4, look[2]],
    fov: s.fov,
  };
}

function getCombo(frame: number): number {
  let n = 0;
  for (const imp of IMPACTS) {
    if (frame >= imp.frame) n += 1;
  }
  return n;
}

type LoadedRigs = Partial<Record<CharacterId, HeroRig>>;

function useActionRigs(idsKey: string): LoadedRigs | null {
  const [rigs, setRigs] = useState<LoadedRigs | null>(null);

  useEffect(() => {
    const handle = delayRender('Loading LabAction skins');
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

function applyFighter(
  rig: HeroRig,
  state: ActorState,
  local: number,
  fps: number,
  rotY: number,
) {
  // Pose one-shot (jab/cross/hook/kick/hit) wajib mulai dari t=0 pada beat-nya;
  // phaseOffset apa pun akan menggeser puncak pukulan dari frame impact.
  const poseFrame = local - state.beat.from;
  applyHeroPose(rig, poseFrame, fps, state.beat.pose, 0);
  if (rig.face) {
    const fx = state.beat.fx;
    applyFaceExpression(rig.face, local, fps, state.beat.face, {
      ...fx,
      autoBlink: fx?.autoBlink ?? true,
    });
  }
  rig.root.rotation.order = 'YXZ';
  rig.root.position.set(state.x, FLOOR + state.fall * 0.14, state.z);
  rig.root.rotation.set((-Math.PI / 2) * state.fall, rotY, 0);
}

const ActionCamera: React.FC<{ state: CameraState }> = ({ state }) => {
  const { camera } = useThree();
  camera.position.set(state.position[0], state.position[1], state.position[2]);
  camera.lookAt(state.lookAt[0], state.lookAt[1], state.lookAt[2]);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = state.fov;
    camera.updateProjectionMatrix();
  }
  return null;
};

/** Tiga bintang kuning berputar di atas kepala Kairo saat KO. */
const KoStars: React.FC<{ frame: number }> = ({ frame }) => {
  const group = useMemo(() => {
    const g = new THREE.Group();
    const geo = new THREE.OctahedronGeometry(0.13, 0);
    const mat = new THREE.MeshBasicMaterial({ color: '#FDE047' });
    for (let i = 0; i < 3; i++) {
      const star = new THREE.Mesh(geo, mat);
      star.scale.set(1, 1.25, 0.6);
      g.add(star);
    }
    return g;
  }, []);

  useEffect(
    () => () => {
      group.children.forEach((child) => {
        const mesh = child as THREE.Mesh;
        mesh.geometry.dispose();
        (mesh.material as THREE.Material).dispose();
      });
    },
    [group],
  );

  if (frame < KO_TITLE_FRAME - 2) return null;
  const centerX = 1.95;
  const centerY = 0.98;
  const centerZ = 0.05;
  group.children.forEach((child, i) => {
    const a = frame * 0.16 + (i * Math.PI * 2) / 3;
    child.position.set(
      centerX + Math.cos(a) * 0.4,
      centerY + Math.sin(a * 2 + i) * 0.06,
      centerZ + Math.sin(a) * 0.4,
    );
    child.rotation.set(frame * 0.08, a * 1.4, frame * 0.05);
  });
  return <primitive object={group} />;
};

const KENZ_IDS_KEY = 'char1,char3';

export const LabActionScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const { shot, local, t } = shotState(frame);
  const rigs = useActionRigs(KENZ_IDS_KEY);
  const gym = useMemo(() => createBoxingGymEnvironment(), []);

  useEffect(() => () => gym.dispose(), [gym]);

  const kenzRig = rigs?.char1 ?? null;
  const kairoRig = rigs?.char3 ?? null;
  const kenzState = resolveActor(ACTION_SHOTS[shot].kenz, local);
  const kairoState = resolveActor(ACTION_SHOTS[shot].kairo, local);

  if (kenzRig) applyFighter(kenzRig, kenzState, local, fps, KENZ_ROT_Y);
  if (kairoRig) applyFighter(kairoRig, kairoState, local, fps, KAIRO_ROT_Y);

  const cameraState = getCameraState(shot, t, frame);
  const combo = getCombo(frame);

  // Efek impact aktif (hanya satu dalam satu waktu).
  const activeImpact = IMPACTS.find((imp) => frame >= imp.frame && frame < imp.frame + 12);
  const impactAge = activeImpact ? frame - activeImpact.frame : -1;
  const impactScale =
    activeImpact && impactAge >= 0
      ? interpolate(impactAge, [0, 5, 11], [0.45, 1.18, 1.02], clamp)
      : 1;
  const impactOpacity =
    activeImpact && impactAge >= 0
      ? interpolate(impactAge, [0, 7, 11], [1, 1, 0], clamp)
      : 0;

  // Kilat putih singkat pada frame impact.
  let flash = 0;
  for (const imp of IMPACTS) {
    const d = frame - imp.frame;
    if (d >= 0 && d < 6) flash = Math.max(flash, 0.3 * (1 - d / 6));
  }

  // Combo pop.
  let comboPop = 1;
  for (const imp of IMPACTS) {
    const d = frame - imp.frame;
    if (d >= 0 && d < 8) {
      comboPop = Math.max(comboPop, interpolate(d, [0, 3, 7], [1.45, 1.1, 1], clamp));
    }
  }

  // Title KO slam.
  const titleStarted = frame >= KO_TITLE_FRAME;
  const titleSpring = titleStarted
    ? spring({
        frame: frame - KO_TITLE_FRAME,
        fps,
        config: { damping: 11, stiffness: 280, mass: 0.7 },
      })
    : 0;
  const titleScale = lerp(2.5, 1, titleSpring);
  const titleShakeDir = frame >= KO_TITLE_FRAME && frame < KO_TITLE_FRAME + 12 ? -1 : 1;
  const titleShake = frame >= KO_TITLE_FRAME && frame < KO_TITLE_FRAME + 12 ? 7 : 0;

  const g = gym.root;

  return (
    <div style={{ width: '100%', height: '100%', backgroundColor: '#0B1120', overflow: 'hidden', position: 'relative' }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: cameraState.position, fov: cameraState.fov }}
        gl={{ antialias: false, powerPreference: 'low-power' }}
      >
        <ActionCamera state={cameraState} />
        <color attach="background" args={['#0B1120']} />
        <fog attach="fog" args={['#0B1120', 9, 24]} />
        <ambientLight intensity={0.82} color="#DCE6FF" />
        <directionalLight position={[3, 7, 5]} intensity={1.05} color="#FFE9C7" />
        <pointLight position={[-1.7, 4.1, 0.5]} intensity={24} color="#FFF1D6" distance={13} />
        <pointLight position={[1.7, 4.1, 0.5]} intensity={24} color="#FFF1D6" distance={13} />
        <pointLight position={[0, 2.3, 4.6]} intensity={15} color="#FFE4C4" distance={11} />
        <pointLight position={[0, 4.3, -2.3]} intensity={18} color="#93C5FD" distance={12} />
        <primitive object={g} />
        {kenzRig ? <primitive object={kenzRig.root} /> : null}
        {kairoRig ? <primitive object={kairoRig.root} /> : null}
        {shot === 3 ? <KoStars frame={frame} /> : null}
      </ThreeCanvas>

      {/* Kilat impact */}
      {flash > 0 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: '#FFF7E0',
            opacity: flash,
            zIndex: 8,
            pointerEvents: 'none',
          }}
        />
      ) : null}

      {/* Efek komik impact */}
      {activeImpact && impactAge >= 0 ? (
        <div
          style={{
            position: 'absolute',
            left: `${activeImpact.x}%`,
            top: `${activeImpact.y}%`,
            width: 430,
            height: 430,
            marginLeft: -215,
            marginTop: -215,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(253,224,71,0.92) 0%, rgba(249,115,22,0.55) 34%, rgba(239,68,68,0.18) 55%, transparent 70%)',
            opacity: impactOpacity,
            transform: `rotate(${activeImpact.rot * 2}deg) scale(${impactScale})`,
            zIndex: 11,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: '"Arial Black", "DejaVu Sans", system-ui, sans-serif',
              fontWeight: 900,
              fontStyle: 'italic',
              fontSize: 148,
              letterSpacing: -4,
              color: activeImpact.color,
              WebkitTextStroke: '10px #111827',
              paintOrder: 'stroke fill',
              textShadow: '0 7px 0 #111827',
              transform: `rotate(${activeImpact.rot}deg)`,
              whiteSpace: 'nowrap',
            }}
          >
            {activeImpact.label}
          </div>
        </div>
      ) : null}

      {/* Vignette tipis */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          boxShadow: 'inset 0 0 140px rgba(2, 6, 23, 0.75)',
          zIndex: 9,
          pointerEvents: 'none',
        }}
      />

      {/* Badge lab */}
      <div
        style={{
          position: 'absolute',
          top: 72,
          left: 72,
          padding: '10px 18px',
          background: 'rgba(15, 23, 42, 0.72)',
          border: '2px solid rgba(248, 250, 252, 0.2)',
          borderRadius: 10,
          color: '#F8FAFC',
          fontFamily: 'system-ui, "DejaVu Sans", sans-serif',
          fontWeight: 800,
          fontSize: 24,
          letterSpacing: 2,
          zIndex: 12,
        }}
      >
        {`LAB ACTION · ${SHOT_LABELS[shot]} · ${String(local + 1).padStart(2, '0')}/90`}
      </div>

      {/* Combo counter */}
      {combo > 0 ? (
        <div
          style={{
            position: 'absolute',
            top: 68,
            right: 72,
            textAlign: 'right',
            fontFamily: '"Arial Black", "DejaVu Sans", system-ui, sans-serif',
            zIndex: 12,
            transform: `scale(${comboPop})`,
            transformOrigin: 'top right',
            opacity: titleStarted ? 0.35 : 1,
          }}
        >
          <div
            style={{
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: 4,
              color: '#FCA5A5',
              WebkitTextStroke: '5px #1B1024',
              paintOrder: 'stroke fill',
            }}
          >
            COMBO
          </div>
          <div
            style={{
              fontSize: 86,
              fontWeight: 900,
              lineHeight: 0.95,
              color: '#FDE047',
              WebkitTextStroke: '8px #1B1024',
              paintOrder: 'stroke fill',
              textShadow: '0 5px 0 #1B1024',
            }}
          >
            {`×${combo}`}
          </div>
        </div>
      ) : null}

      {/* Title KO */}
      {titleStarted ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 1110,
            height: 420,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background:
              'linear-gradient(180deg, rgba(2,6,23,0) 0%, rgba(2,6,23,0.82) 26%, rgba(2,6,23,0.86) 74%, rgba(2,6,23,0) 100%)',
            zIndex: 13,
          }}
        >
          <div
            style={{
              fontFamily: 'system-ui, "DejaVu Sans", sans-serif',
              fontWeight: 800,
              fontSize: 26,
              letterSpacing: 8,
              color: '#FCA5A5',
              marginBottom: 2,
              transform: `scale(${titleScale})`,
            }}
          >
            SPARRING SELESAI
          </div>
          <div
            style={{
              fontFamily: '"Arial Black", "DejaVu Sans", system-ui, sans-serif',
              fontWeight: 900,
              fontStyle: 'italic',
              fontSize: 188,
              lineHeight: 1,
              letterSpacing: -4,
              color: '#FDE047',
              WebkitTextStroke: '10px #1B1024',
              paintOrder: 'stroke fill',
              textShadow: '0 9px 0 #1B1024',
              transform: `translateX(${titleShake * titleShakeDir}px) scale(${titleScale})`,
            }}
          >
            K.O.!
          </div>
          <div
            style={{
              fontFamily: 'Georgia, "DejaVu Serif", serif',
              fontStyle: 'italic',
              fontSize: 31,
              color: '#F8FAFC',
              marginTop: 6,
              opacity: interpolate(frame, [KO_TITLE_FRAME + 6, KO_TITLE_FRAME + 16], [0, 1], clamp),
            }}
          >
            Kenz menang tipis. Harga diri Kairo kalah telak.
          </div>
        </div>
      ) : null}
    </div>
  );
};
