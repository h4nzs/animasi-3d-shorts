import React, { useEffect, useMemo, useState } from 'react';
import {
  AbsoluteFill,
  Audio,
  cancelRender,
  continueRender,
  delayRender,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CHARACTERS, type CharacterId } from '../assets/characters';
import { applyFaceExpression, type FaceOverrides, type FacePreset } from '../assets/expressions';
import { applyHeroPose, createSkinRig, type HeroRig } from '../assets/hero';
import { createSkyEnvironment } from '../assets/environments/clip01';
import { createFpsMapEnvironment } from '../assets/environments/clip02';
import { createRifle } from '../assets/props/clip01LootProps';
import { createHitSpark, createMuzzleFlash, createTracer, type ClipProp } from '../assets/props/clip02Props';
import { Captions } from '../components/Captions';
import {
  CLIP02_AMBIENT,
  CLIP02_AUDIO,
  CLIP02_CAPTIONS,
  CLIP02_HUD,
  CLIP02_SHOTS,
  CLIP02_SFX,
  CLIP02_TITLE_LINES,
} from '../episodes/clip02';

type Vec3 = [number, number, number];
type CameraState = { position: Vec3; lookAt: Vec3; fov: number };
type CastKey = 'kenz' | 'kasya' | 'kairo' | 'rian' | 'ingrid' | 'enemy';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

const CAST_ORDER: CastKey[] = ['kenz', 'kasya', 'kairo', 'rian', 'ingrid', 'enemy'];
const CAST_CHAR: Record<CastKey, CharacterId> = {
  kenz: 'char1',
  kasya: 'char2',
  kairo: 'char3',
  rian: 'char4',
  ingrid: 'char7',
  enemy: 'char10',
};

// Pegangan dua tangan diagonal (L-162) dan satu tangan kanan (TPV).
const RIFLE_HOLD_POS: Vec3 = [-0.017, 0.563, 0.332];
const RIFLE_HOLD_ROT: Vec3 = [-0.528, 1.107, -0.018];
const RIFLE_ONE_POS: Vec3 = [-0.434, 0.505, 0.156];
const RIFLE_ONE_ROT: Vec3 = [-0.869, -0.231, -0.107];
const RIFLE_SCALE = 0.95;

type FireCue = { shooter: CastKey; frame: number; target: Vec3; big?: boolean };

const FIRE_CUES: FireCue[] = [
  // S2 firefight (75–150), kill Kairo @102 (enemy lari ke arah kamera)
  { shooter: 'kairo', frame: 82, target: [-0.35, 1.15, -4.5] },
  { shooter: 'rian', frame: 88, target: [-0.3, 1.15, -4.9] },
  { shooter: 'kairo', frame: 94, target: [-0.35, 1.15, -5.3] },
  { shooter: 'rian', frame: 99, target: [-0.35, 1.15, -5.6] },
  { shooter: 'kairo', frame: 101, target: [-0.35, 1.15, -5.7], big: true },
  // S4 crackUp (240–300), kill Ingrid @268
  { shooter: 'ingrid', frame: 252, target: [-0.5, 1.15, -18.0] },
  { shooter: 'ingrid', frame: 260, target: [-0.5, 1.15, -17.4] },
  { shooter: 'ingrid', frame: 266, target: [-0.45, 1.15, -16.9], big: true },
  // S5 breach (300–360), kill Rian @336
  { shooter: 'rian', frame: 314, target: [-0.45, 1.15, -31.6] },
  { shooter: 'rian', frame: 322, target: [-0.45, 1.15, -30.6] },
  { shooter: 'rian', frame: 330, target: [-0.42, 1.15, -29.6] },
  { shooter: 'rian', frame: 335, target: [-0.38, 1.15, -28.8], big: true },
  // S6 birthday (360–480), kill Kasya @450
  { shooter: 'kasya', frame: 436, target: [-0.45, 1.15, -37.0] },
  { shooter: 'kasya', frame: 444, target: [-0.45, 1.15, -36.2] },
  { shooter: 'kasya', frame: 449, target: [-0.45, 1.15, -35.4], big: true },
];

const KILL_EVENTS = [
  { frame: 102, at: [-0.35, 1.15, -5.75] as Vec3 },
  { frame: 268, at: [-0.45, 1.15, -16.8] as Vec3 },
  { frame: 336, at: [-0.28, 1.15, -28.4] as Vec3 },
  { frame: 450, at: [-0.45, 1.15, -34.7] as Vec3 },
];

function useCastRigs(): Partial<Record<CastKey, HeroRig>> | null {
  const [rigs, setRigs] = useState<Partial<Record<CastKey, HeroRig>> | null>(null);

  useEffect(() => {
    const handle = delayRender('Loading Clip02 cast skins');
    const loader = new THREE.TextureLoader();
    const textures: THREE.Texture[] = [];
    const created: HeroRig[] = [];
    const loadedMap: Partial<Record<CastKey, HeroRig>> = {};
    let cancelled = false;
    let pending = CAST_ORDER.length;

    CAST_ORDER.forEach((key) => {
      const character = CHARACTERS[CAST_CHAR[key]];
      loader.load(
        character.skinUrl,
        (texture) => {
          if (cancelled) {
            texture.dispose();
            return;
          }
          textures.push(texture);
          const rig = createSkinRig(texture, character.armStyle, character.face);
          created.push(rig);
          loadedMap[key] = rig;
          pending -= 1;
          if (pending === 0) {
            setRigs({ ...loadedMap });
            continueRender(handle);
          }
        },
        undefined,
        (err) => {
          if (!cancelled) cancelRender(err);
        },
      );
    });

    return () => {
      cancelled = true;
      created.forEach((rig) => rig.dispose());
      textures.forEach((tex) => tex.dispose());
    };
  }, []);

  return rigs;
}

function getCamera(frame: number): CameraState {
  const shot =
    CLIP02_SHOTS.find((s) => frame >= s.start && frame < s.end) ??
    CLIP02_SHOTS[CLIP02_SHOTS.length - 1];

  if (shot.id === 'advance') {
    const t = interpolate(frame, [0, 75], [0, 1], clamp);
    const kasyaZ = lerp(4.6, 0.2, t);
    return {
      position: [0.35 + Math.sin(t * Math.PI) * 0.25, 1.52 + Math.sin(frame * 0.14) * 0.03, kasyaZ - 4.45],
      lookAt: [0.15, 1.16, kasyaZ + 1.0],
      fov: 50,
    };
  }

  if (shot.id === 'firefight') {
    const t = interpolate(frame, [75, 150], [0, 1], clamp);
    const kick = FIRE_CUES.some((f) => frame >= f.frame && frame <= f.frame + 2) ? 0.03 : 0;
    return {
      position: [lerp(0.35, 0.2, t), 2.02 + kick, lerp(-10.8, -10.4, t)],
      lookAt: [-0.05, 1.05, -3.3],
      fov: 46,
    };
  }

  if (shot.id === 'holdUp') {
    const t = interpolate(frame, [150, 182], [0, 1], clamp);
    const kasyaZ = lerp(-6.4, -12.2, t);
    return {
      position: [1.45, 1.62 + Math.sin(frame * 0.16) * 0.02, kasyaZ - 3.3],
      lookAt: [-0.05, 1.15, kasyaZ + 0.9],
      fov: 50,
    };
  }

  if (shot.id === 'crackUp') {
    const t = interpolate(frame, [240, 300], [0, 1], clamp);
    const shake = Math.sin(frame * 1.1) * 0.015;
    return {
      position: [lerp(1.25, 1.1, t) + shake, 1.62, lerp(-5.45, -5.95, t)],
      lookAt: [0.72, 1.38, -10.15],
      fov: lerp(41, 38, t),
    };
  }

  if (shot.id === 'breach') {
    const t = interpolate(frame, [300, 360], [0, 1], clamp);
    const kick = FIRE_CUES.some((f) => f.shooter === 'rian' && frame >= f.frame && frame <= f.frame + 2) ? 0.025 : 0;
    return {
      position: [lerp(-0.38, -0.22, t), 2.02 + kick, lerp(-21.0, -20.6, t)],
      lookAt: [-0.08, 1.12, -28.5],
      fov: 50,
    };
  }

  if (shot.id === 'birthday') {
    const t = interpolate(frame, [360, 480], [0, 1], clamp);
    return {
      position: [lerp(0.68, 0.5, t), 1.66, lerp(-25.0, -25.9, t)],
      lookAt: [0.05, 1.2, -29.7],
      fov: lerp(48, 45, t),
    };
  }

  if (shot.id === 'laughReveal') {
    const t = interpolate(frame, [480, 570], [0, 1], clamp);
    const jitter = Math.sin(frame * 1.2) * 0.012;
    return {
      position: [lerp(1.22, 1.34, t) + jitter, 1.78, lerp(-22.55, -23.05, t)],
      lookAt: [1.42, 1.62, -27.55],
      fov: lerp(35, 33, t),
    };
  }

  if (shot.id === 'peakLaugh') {
    const t = interpolate(frame, [570, 675], [0, 1], {
      ...clamp,
      easing: Easing.in(Easing.quad),
    });
    const peak = interpolate(frame, [655, 675], [0, 1], clamp);
    const quake = peak * 0.03;
    return {
      position: [
        lerp(1.42, 1.52, t) + Math.sin(frame * 2.3) * quake,
        lerp(1.8, 1.85, t) + Math.cos(frame * 2.1) * quake,
        lerp(-23.7, -24.55, t),
      ],
      lookAt: [1.55 + Math.sin(frame * 1.9) * quake * 0.5, 1.68, -27.55],
      fov: lerp(33, 28, t),
    };
  }

  // aftermath: wide, pullback pelan
  const t = interpolate(frame, [675, 767], [0, 1], clamp);
  return {
    position: [lerp(0.72, 0.56, t), lerp(1.64, 1.7, t), lerp(-23.55, -23.05, t)],
    lookAt: [0.45, 1.25, -28.2],
    fov: 46,
  };
}

const CastCamera: React.FC<{ state: CameraState }> = ({ state }) => {
  const { camera } = useThree();
  camera.position.set(state.position[0], state.position[1], state.position[2]);
  camera.lookAt(state.lookAt[0], state.lookAt[1], state.lookAt[2]);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = state.fov;
    camera.updateProjectionMatrix();
  }
  return null;
};

function holdTwoHands(rig: HeroRig) {
  rig.leftArm.rotation.x = -0.68;
  rig.leftArm.rotation.z = -0.24;
  rig.leftArm.rotation.y = 0;
  rig.leftElbow.rotation.x = -1.68;
  rig.rightArm.rotation.x = -0.16;
  rig.rightArm.rotation.z = 0.72;
  rig.rightArm.rotation.y = 0;
  rig.rightElbow.rotation.x = -1.52;
}

function holdOneHandRight(rig: HeroRig) {
  rig.rightArm.rotation.x = 0.36;
  rig.rightArm.rotation.z = -0.36;
  rig.rightArm.rotation.y = 0;
  rig.rightElbow.rotation.x = -1.98;
}

function placeRig(rig: HeroRig, pos: Vec3, rotY: number, fall = 0, tiltX = 0) {
  rig.root.rotation.order = 'YXZ';
  rig.root.position.set(pos[0], pos[1] + fall * 0.14, pos[2]);
  rig.root.rotation.set((-Math.PI / 2) * fall + tiltX, rotY, 0);
}

function syncRifle(
  rig: HeroRig,
  rifle: ClipProp,
  mode: 'hold' | 'one' | 'hidden',
  muzzleOut?: THREE.Vector3,
) {
  rifle.group.visible = mode !== 'hidden';
  if (mode === 'hidden') return;
  rig.root.updateMatrixWorld(true);
  const pos = mode === 'hold' ? RIFLE_HOLD_POS : RIFLE_ONE_POS;
  const rot = mode === 'hold' ? RIFLE_HOLD_ROT : RIFLE_ONE_ROT;
  const local = new THREE.Matrix4().compose(
    new THREE.Vector3(...pos),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),
    new THREE.Vector3(RIFLE_SCALE, RIFLE_SCALE, RIFLE_SCALE),
  );
  const world = new THREE.Matrix4().multiplyMatrices(rig.waist.matrixWorld, local);
  world.decompose(rifle.group.position, rifle.group.quaternion, rifle.group.scale);
  rifle.group.updateMatrixWorld(true);
  if (muzzleOut) {
    muzzleOut.set(0, 0.01, 0.84).applyMatrix4(rifle.group.matrixWorld);
  }
}

function setFace(
  rig: HeroRig,
  frame: number,
  fps: number,
  preset: FacePreset,
  overrides: FaceOverrides = {},
) {
  if (rig.face) {
    applyFaceExpression(rig.face, frame, fps, preset, { autoBlink: true, ...overrides });
  }
}

function setRecoil(rig: HeroRig, frame: number, shooter: CastKey, key: CastKey) {
  if (shooter !== key) return;
  const active = FIRE_CUES.find((f) => f.shooter === key && frame >= f.frame && frame <= f.frame + 3);
  if (!active) return;
  const k = 1 - (frame - active.frame) / 4;
  rig.waist.rotation.x += 0.07 * k;
  rig.head.rotation.x -= 0.04 * k;
}

const Clip02World: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rigs = useCastRigs();

  const sky = useMemo(() => {
    const env = createSkyEnvironment();
    // Awan Clip01 berada di z -10..-26 setinggi 0..8; naikkan agar tidak menutupi panggung gudang Clip02.
    env.root.position.y = 11;
    return env;
  }, []);
  const map = useMemo(() => createFpsMapEnvironment(), []);
  const rifles = useMemo(() => {
    const out = {} as Record<CastKey, ClipProp>;
    CAST_ORDER.forEach((key) => {
      out[key] = createRifle();
    });
    return out;
  }, []);
  const muzzleFlash = useMemo(() => createMuzzleFlash(), []);
  const tracers = useMemo(() => [createTracer(), createTracer(), createTracer(), createTracer()], []);
  const hitSpark = useMemo(() => createHitSpark(), []);

  useEffect(() => () => sky.dispose(), [sky]);
  useEffect(() => () => map.dispose(), [map]);
  useEffect(() => {
    return () => {
      CAST_ORDER.forEach((key) => rifles[key].dispose());
      muzzleFlash.dispose();
      tracers.forEach((t) => t.dispose());
      hitSpark.dispose();
    };
  }, [rifles, muzzleFlash, tracers, hitSpark]);

  const shot =
    CLIP02_SHOTS.find((s) => frame >= s.start && frame < s.end) ??
    CLIP02_SHOTS[CLIP02_SHOTS.length - 1];
  const cam = getCamera(frame);
  const muzzlePositions = useMemo(() => {
    const out = {} as Record<CastKey, THREE.Vector3>;
    CAST_ORDER.forEach((key) => {
      out[key] = new THREE.Vector3();
    });
    return out;
  }, []);

  if (rigs) {
    const rig = (key: CastKey) => rigs[key] as HeroRig;
    const kenz = rig('kenz');
    const kasya = rig('kasya');
    const kairo = rig('kairo');
    const rian = rig('rian');
    const ingrid = rig('ingrid');
    const enemy = rig('enemy');

    // Reset semua rig tiap frame.
    CAST_ORDER.forEach((key) => {
      const r = rig(key);
      r.root.visible = true;
      r.root.rotation.set(0, 0, 0);
      r.root.position.set(0, 0, 0);
    });

    const kenzLaugh = (intensity: number, leftHand: 'belly' | 'mouth' | 'wipe' | 'point') => {
      const t = frame / fps;
      const shake = Math.sin(frame * 1.15) * 0.055 * intensity;
      kenz.waist.rotation.x = -0.16 * intensity + Math.sin(t * 9) * 0.06 * intensity;
      kenz.waist.rotation.z = shake;
      kenz.waist.rotation.y = Math.sin(t * 5.5) * 0.08 * intensity;
      kenz.head.rotation.x = -0.3 * intensity + Math.sin(t * 11) * 0.09 * intensity;
      kenz.head.rotation.z = Math.sin(t * 7.2) * 0.14 * intensity;
      kenz.head.rotation.y = Math.sin(t * 4.1) * 0.1;
      kenz.body.position.y = Math.abs(Math.sin(t * 9)) * 0.05 * intensity;
      holdOneHandRight(kenz);
      if (leftHand === 'belly') {
        kenz.leftArm.rotation.x = -0.95 + Math.sin(t * 9) * 0.08;
        kenz.leftArm.rotation.z = 0.45;
        kenz.leftElbow.rotation.x = -1.42;
      } else if (leftHand === 'mouth') {
        kenz.leftArm.rotation.x = -1.42;
        kenz.leftArm.rotation.z = 0.22;
        kenz.leftElbow.rotation.x = -1.78;
      } else if (leftHand === 'wipe') {
        kenz.leftArm.rotation.x = -1.36 + Math.sin(t * 11) * 0.09;
        kenz.leftArm.rotation.z = 0.16;
        kenz.leftElbow.rotation.x = -1.92;
      } else {
        kenz.leftArm.rotation.x = -1.05;
        kenz.leftArm.rotation.z = 0.62;
        kenz.leftElbow.rotation.x = -1.5;
      }
      setFace(kenz, frame, fps, 'happy', {
        tears: true,
        eyeScaleY: 0.32,
        eyeScaleX: 1.05,
        browTilt: (0.3 - 0.5 * Math.abs(Math.sin(t * 8))) * 0.8,
        mouthScaleX: 1.25,
        mouthScaleY: 1.45 + Math.sin(t * 13) * 0.22,
        talk: true,
        blush: 0.55,
        lookX: 0.05,
      });
    };

    if (shot.id === 'advance') {
      const p = interpolate(frame, [0, 75], [0, 1], clamp);
      const kasyaZ = lerp(4.6, 0.2, p);
      const bob = (phase: number) => Math.abs(Math.sin((frame + phase * 7) * 0.34)) * 0.06;
      const runPose = (r: HeroRig, key: CastKey, phase: number, x: number, z: number) => {
        applyHeroPose(r, frame, fps, 'run', phase);
        placeRig(r, [x, bob(phase), z], Math.PI);
        r.root.position.y = bob(phase);
        holdTwoHands(r);
        setRecoil(r, frame, 'kairo', key);
        syncRifle(r, rifles[key], 'hold', muzzlePositions[key]);
      };
      // Kasya di depan (paling dekat kamera, menghadap kamera saat lari ke -Z).
      applyHeroPose(kasya, frame, fps, 'run', 0.1);
      placeRig(kasya, [0.25, 0, kasyaZ], Math.PI);
      kasya.root.position.y = bob(0.1);
      holdTwoHands(kasya);
      syncRifle(kasya, rifles.kasya, 'hold', muzzlePositions.kasya);
      setFace(kasya, frame, fps, 'neutral', {
        talk: frame < 73,
        mouthScaleY: 0.95 + Math.sin(frame * 0.85) * 0.2,
        lookX: 0.05,
        browTilt: 0.1,
      });
      runPose(kairo, 'kairo', 0.55, -1.32, kasyaZ + 1.35);
      runPose(rian, 'rian', 0.85, 1.35, kasyaZ + 1.55);
      runPose(kenz, 'kenz', 0.35, 0.98, kasyaZ + 2.55);
      runPose(ingrid, 'ingrid', 0.75, -1.42, kasyaZ + 2.95);
      setFace(kairo, frame, fps, 'neutral', { talk: false });
      setFace(rian, frame, fps, 'neutral', { talk: false });
      setFace(kenz, frame, fps, 'smug', { lookX: -0.1, mouthScaleX: 0.9 });
      setFace(ingrid, frame, fps, 'neutral', { talk: false });
      enemy.root.visible = false;
      syncRifle(enemy, rifles.enemy, 'hidden');
    } else if (shot.id === 'firefight') {
      const squadPos: Record<Exclude<CastKey, 'enemy'>, Vec3> = {
        kasya: [0.3, 0, -2.9],
        kairo: [-0.9, 0, -2.55],
        rian: [1.0, 0, -2.7],
        kenz: [0.15, 0, -1.85],
        ingrid: [-1.35, 0, -1.75],
      };
      CAST_ORDER.forEach((key) => {
        if (key === 'enemy') return;
        const r = rig(key);
        applyHeroPose(r, frame, fps, 'idle', key === 'kairo' ? 0.2 : 0.55);
        placeRig(r, squadPos[key], Math.PI);
        r.waist.rotation.x = 0.05;
        holdTwoHands(r);
        setRecoil(r, frame, key, key);
        syncRifle(r, rifles[key], 'hold', muzzlePositions[key]);
      });
      const shootingK = FIRE_CUES.some((f) => f.shooter === 'kairo' && frame >= f.frame && frame <= f.frame + 2);
      setFace(kasya, frame, fps, 'shock', { eyeScaleX: 1.15, browTilt: 0.2, lookX: -0.2 });
      setFace(kairo, frame, fps, 'angry', { talk: shootingK, mouthScaleY: 1.1, browTilt: 0.35, lookX: -0.1 });
      setFace(rian, frame, fps, 'angry', { talk: false, browTilt: 0.3 });
      setFace(kenz, frame, fps, 'smug', { lookX: -0.2, mouthScaleX: 0.85 });
      setFace(ingrid, frame, fps, 'shock', { talk: false });

      // Enemy masuk dari gang lalu tumbang di frame 102.
      const dead = frame >= 102;
      const fall = dead
        ? interpolate(frame, [102, 112], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) })
        : 0;
      if (dead) {
        applyHeroPose(enemy, frame, fps, 'ko', 0);
        placeRig(enemy, [-0.35, 0, -5.75], Math.PI, fall);
        syncRifle(enemy, rifles.enemy, 'hidden');
      } else {
        const ep = interpolate(frame, [75, 102], [0, 1], clamp);
        const ez = lerp(-3.85, -5.75, ep);
        const runPhase = Math.abs(Math.sin(frame * 0.36)) * 0.06;
        applyHeroPose(enemy, frame, fps, 'run', 0.2);
        placeRig(enemy, [-0.35, runPhase, ez], Math.PI);
        holdTwoHands(enemy);
        syncRifle(enemy, rifles.enemy, 'hold', muzzlePositions.enemy);
      }
      setFace(enemy, frame, fps, 'angry', { browTilt: 0.4, talk: false });
    } else if (shot.id === 'holdUp') {
      const move = interpolate(frame, [150, 182], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
      const kasyaZ = lerp(-6.4, -12.2, move);
      const turn = interpolate(frame, [176, 190], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
      const squadZ = (offset: number) => kasyaZ + offset;

      applyHeroPose(kasya, frame, fps, 'walk', 0.15);
      placeRig(kasya, [0.55, 0, kasyaZ], lerp(Math.PI, Math.PI + 0.42, turn));
      holdTwoHands(kasya);
      syncRifle(kasya, rifles.kasya, 'hold', muzzlePositions.kasya);
      setFace(kasya, frame, fps, 'angry', {
        talk: frame >= 150 && frame < 239,
        mouthScaleY: 1.0 + Math.sin(frame * 0.8) * 0.22,
        browTilt: 0.25,
        lookX: -0.05,
      });

      applyHeroPose(kairo, frame, fps, 'walk', 0.6);
      placeRig(kairo, [0.95, 0, squadZ(1.7)], Math.PI);
      holdTwoHands(kairo);
      syncRifle(kairo, rifles.kairo, 'hold', muzzlePositions.kairo);
      setFace(kairo, frame, fps, 'neutral', { talk: false, lookX: 0.1 });

      applyHeroPose(rian, frame, fps, 'walk', 0.85);
      placeRig(rian, [-0.95, 0, squadZ(1.9)], Math.PI);
      holdTwoHands(rian);
      syncRifle(rian, rifles.rian, 'hold', muzzlePositions.rian);
      setFace(rian, frame, fps, 'neutral', { talk: false, lookX: -0.1 });

      applyHeroPose(ingrid, frame, fps, 'walk', 0.45);
      placeRig(ingrid, [0.3, 0, squadZ(2.9)], Math.PI);
      holdTwoHands(ingrid);
      syncRifle(ingrid, rifles.ingrid, 'hold', muzzlePositions.ingrid);
      setFace(ingrid, frame, fps, 'neutral', { talk: false });

      // Kenz di belakang: mulai cekikikan sejak frame 190.
      applyHeroPose(kenz, frame, fps, 'walk', 0.3);
      placeRig(kenz, [-0.65, 0, squadZ(2.1)], Math.PI - 0.15);
      const giggle = interpolate(frame, [188, 214], [0, 1], clamp);
      kenz.waist.rotation.x -= Math.sin((frame - 188) * 0.47) * 0.022 * giggle;
      kenz.waist.rotation.z += Math.sin((frame - 188) * 0.33) * 0.04 * giggle;
      kenz.head.rotation.x += -0.12 * giggle + Math.sin(frame * 0.5) * 0.05 * giggle;
      kenz.head.rotation.z += Math.sin(frame * 0.41) * 0.07 * giggle;
      holdOneHandRight(kenz);
      kenz.leftArm.rotation.x = lerp(-0.1, -1.18, giggle);
      kenz.leftArm.rotation.z = lerp(0.12, 0.34, giggle);
      kenz.leftElbow.rotation.x = lerp(-0.25, -1.62, giggle);
      kenz.root.position.y = Math.abs(Math.sin(frame * 0.43)) * 0.05 * giggle;
      syncRifle(kenz, rifles.kenz, 'one', muzzlePositions.kenz);
      setFace(kenz, frame, fps, 'happy', {
        eyeScaleY: lerp(1, 0.45, giggle),
        mouthScaleY: 1 + giggle * 0.45,
        mouthScaleX: 1 + giggle * 0.2,
        talk: giggle > 0.4,
        browTilt: -0.2 * giggle,
        blush: 0.25 * giggle,
      });
      enemy.root.visible = false;
      syncRifle(enemy, rifles.enemy, 'hidden');
    } else if (shot.id === 'crackUp') {
      // Kenz MCU tertawa; Ingrid menembak enemy di ujung gang.
      applyHeroPose(kenz, frame, fps, 'idle', 0.1);
      placeRig(kenz, [0.62, 0, -10.15], 0.14);
      const laughIntensity = interpolate(frame, [240, 258, 300], [0.55, 1, 1.08], clamp);
      kenzLaugh(laughIntensity, frame < 276 ? 'belly' : 'mouth');
      syncRifle(kenz, rifles.kenz, 'one', muzzlePositions.kenz);

      applyHeroPose(ingrid, frame, fps, 'idle', 0.4);
      placeRig(ingrid, [-1.1, 0, -14.4], Math.PI);
      holdTwoHands(ingrid);
      setRecoil(ingrid, frame, 'ingrid', 'ingrid');
      syncRifle(ingrid, rifles.ingrid, 'hold', muzzlePositions.ingrid);
      setFace(ingrid, frame, fps, 'angry', {
        talk: FIRE_CUES.some((f) => f.shooter === 'ingrid' && frame >= f.frame && frame <= f.frame + 2),
        browTilt: 0.35,
      });

      applyHeroPose(kasya, frame, fps, 'idle', 0.7);
      placeRig(kasya, [1.05, 0, -13.0], 0.5);
      holdTwoHands(kasya);
      syncRifle(kasya, rifles.kasya, 'hold', muzzlePositions.kasya);
      setFace(kasya, frame, fps, 'shock', { lookX: 0.35, lookY: 0.15, eyeScaleX: 1.1, browTilt: 0.2 });

      // Enemy masuk dari z=-19.5, kena di frame 268.
      const dead = frame >= 268;
      const fall = dead
        ? interpolate(frame, [268, 278], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) })
        : 0;
      if (dead) {
        applyHeroPose(enemy, frame, fps, 'ko', 0);
        placeRig(enemy, [-0.45, 0, -16.8], 0.2, fall);
        syncRifle(enemy, rifles.enemy, 'hidden');
      } else {
        const ep = interpolate(frame, [240, 268], [0, 1], clamp);
        const ez = lerp(-19.4, -16.8, ep);
        applyHeroPose(enemy, frame, fps, 'run', 0.55);
        placeRig(enemy, [-0.45, Math.abs(Math.sin(frame * 0.36)) * 0.05, ez], 0);
        holdTwoHands(enemy);
        syncRifle(enemy, rifles.enemy, 'hold', muzzlePositions.enemy);
      }
      setFace(enemy, frame, fps, 'angry', { browTilt: 0.4 });

      rian.root.visible = false;
      syncRifle(rian, rifles.rian, 'hidden');
    } else if (shot.id === 'breach') {
      const squad: { key: Exclude<CastKey, 'enemy'>; pos: Vec3; rot: number; pose: 'idle' | 'walk'; phase: number }[] = [
        { key: 'rian', pos: [0.72, 0, -25.0], rot: Math.PI + 0.2, pose: 'idle', phase: 0.2 },
        { key: 'kasya', pos: [-0.82, 0, -25.35], rot: Math.PI - 0.16, pose: 'walk', phase: 0.5 },
        { key: 'kairo', pos: [0.95, 0, -26.15], rot: Math.PI + 0.12, pose: 'walk', phase: 0.8 },
        { key: 'ingrid', pos: [-1.05, 0, -26.3], rot: Math.PI - 0.14, pose: 'idle', phase: 0.35 },
      ];
      squad.forEach((s) => {
        const r = rig(s.key);
        applyHeroPose(r, frame, fps, s.pose, s.phase);
        placeRig(r, s.pos, s.rot);
        holdTwoHands(r);
        setRecoil(r, frame, s.key, s.key);
        syncRifle(r, rifles[s.key], 'hold', muzzlePositions[s.key]);
      });
      setFace(rian, frame, fps, 'angry', {
        talk: FIRE_CUES.some((f) => f.shooter === 'rian' && frame >= f.frame && frame <= f.frame + 2),
        browTilt: 0.35,
        lookX: -0.15,
      });
      setFace(kasya, frame, fps, 'neutral', { talk: false, lookX: 0.2 });
      setFace(kairo, frame, fps, 'shock', { talk: false, lookX: 0.2, eyeScaleX: 1.08 });
      setFace(ingrid, frame, fps, 'neutral', { talk: false });

      // Kenz di sisi kanan, masih tertawa.
      applyHeroPose(kenz, frame, fps, 'idle', 0.65);
      placeRig(kenz, [1.05, 0, -27.3], Math.PI - 0.18);
      kenzLaugh(1.02, 'mouth');
      syncRifle(kenz, rifles.kenz, 'one', muzzlePositions.kenz);

      const dead = frame >= 336;
      const fall = dead
        ? interpolate(frame, [336, 346], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) })
        : 0;
      if (dead) {
        applyHeroPose(enemy, frame, fps, 'ko', 0);
        placeRig(enemy, [-0.28, 0, -28.4], 0.1, fall);
        syncRifle(enemy, rifles.enemy, 'hidden');
      } else {
        const ep = interpolate(frame, [300, 336], [0, 1], clamp);
        const ez = lerp(-32.8, -28.4, ep);
        const ex = lerp(-0.65, -0.28, ep);
        applyHeroPose(enemy, frame, fps, 'run', 0.25);
        placeRig(enemy, [ex, Math.abs(Math.sin(frame * 0.38)) * 0.05, ez], 0.1);
        holdTwoHands(enemy);
        syncRifle(enemy, rifles.enemy, 'hold', muzzlePositions.enemy);
      }
      setFace(enemy, frame, fps, 'angry', { browTilt: 0.4 });
    } else if (shot.id === 'birthday') {
      // Ingrid bicara; squad berkumpul; Kenz tertawa; Kasya menembak enemy di belakang.
      applyHeroPose(ingrid, frame, fps, 'idle', 0.1);
      placeRig(ingrid, [0.12, 0, -29.2], 0.06);
      ingrid.waist.rotation.x = 0.02;
      holdOneHandRight(ingrid);
      ingrid.leftArm.rotation.x = -0.55 + Math.sin(frame * 0.12) * 0.18;
      ingrid.leftArm.rotation.z = 0.5;
      ingrid.leftElbow.rotation.x = -1.15 + Math.sin(frame * 0.16) * 0.2;
      syncRifle(ingrid, rifles.ingrid, 'one', muzzlePositions.ingrid);
      setFace(ingrid, frame, fps, 'happy', {
        talk: frame >= 361 && frame < 472,
        mouthScaleY: 0.95 + Math.sin(frame * 0.8) * 0.22,
        mouthScaleX: 1.05,
        browTilt: -0.1,
        lookX: -0.05,
        blush: 0.15,
      });

      applyHeroPose(kenz, frame, fps, 'idle', 0.4);
      placeRig(kenz, [1.78, 0, -27.85], 0.28);
      kenzLaugh(interpolate(frame, [360, 420, 480], [0.9, 1.05, 1.12], clamp), frame < 440 ? 'belly' : 'mouth');
      syncRifle(kenz, rifles.kenz, 'one', muzzlePositions.kenz);

      applyHeroPose(rian, frame, fps, 'idle', 0.65);
      placeRig(rian, [-1.35, 0, -28.0], 0.32);
      holdOneHandRight(rian);
      rian.leftArm.rotation.x = -0.15;
      rian.leftArm.rotation.z = 0.35;
      rian.leftElbow.rotation.x = -0.5;
      syncRifle(rian, rifles.rian, 'one', muzzlePositions.rian);
      setFace(rian, frame, fps, 'neutral', { talk: false, browTilt: 0.15, lookX: 0.35, lookY: 0.1 });

      const kasyaShooting = FIRE_CUES.some((f) => f.shooter === 'kasya' && frame >= f.frame && frame <= f.frame + 2);
      applyHeroPose(kasya, frame, fps, 'idle', 0.3);
      const kasyaTurn = interpolate(frame, [420, 434], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
      placeRig(kasya, [-0.95, 0, -29.6], lerp(0.1, Math.PI, kasyaTurn));
      holdTwoHands(kasya);
      setRecoil(kasya, frame, 'kasya', 'kasya');
      syncRifle(kasya, rifles.kasya, 'hold', muzzlePositions.kasya);
      setFace(kasya, frame, fps, kasyaShooting ? 'angry' : 'neutral', {
        talk: false,
        browTilt: 0.25 * kasyaTurn,
        lookX: 0.1,
      });

      applyHeroPose(kairo, frame, fps, 'idle', 0.55);
      placeRig(kairo, [0.95, 0, -30.4], 0.2);
      holdOneHandRight(kairo);
      kairo.leftArm.rotation.x = -0.25;
      kairo.leftArm.rotation.z = 0.42;
      kairo.leftElbow.rotation.x = -0.75;
      syncRifle(kairo, rifles.kairo, 'one', muzzlePositions.kairo);
      setFace(kairo, frame, fps, 'neutral', { talk: false, lookX: -0.2, browTilt: 0.1 });

      const dead = frame >= 450;
      const fall = dead
        ? interpolate(frame, [450, 460], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) })
        : 0;
      if (dead) {
        applyHeroPose(enemy, frame, fps, 'ko', 0);
        placeRig(enemy, [-0.45, 0, -34.7], 0.1, fall);
        syncRifle(enemy, rifles.enemy, 'hidden');
      } else {
        const ep = interpolate(frame, [390, 450], [0, 1], clamp);
        const ez = lerp(-37.8, -34.7, ep);
        applyHeroPose(enemy, frame, fps, 'run', 0.45);
        placeRig(enemy, [-0.45, Math.abs(Math.sin(frame * 0.36)) * 0.05, ez], 0);
        holdTwoHands(enemy);
        syncRifle(enemy, rifles.enemy, 'hold', muzzlePositions.enemy);
      }
      setFace(enemy, frame, fps, 'angry', { browTilt: 0.4 });
    } else if (shot.id === 'laughReveal') {
      // MCU Kenz tertawa + air mata; Rian menatap bingung.
      applyHeroPose(kenz, frame, fps, 'idle', 0.1);
      placeRig(kenz, [1.55, 0, -27.6], 0.12);
      const intensity = interpolate(frame, [480, 520, 570], [0.95, 1.06, 1.14], clamp);
      kenzLaugh(intensity, 'belly');
      syncRifle(kenz, rifles.kenz, 'one', muzzlePositions.kenz);

      applyHeroPose(rian, frame, fps, 'idle', 0.5);
      placeRig(rian, [0.28, 0, -26.95], 0.35);
      holdOneHandRight(rian);
      rian.leftArm.rotation.x = -0.1;
      rian.leftArm.rotation.z = 0.28;
      rian.leftElbow.rotation.x = -0.42;
      syncRifle(rian, rifles.rian, 'one', muzzlePositions.rian);
      const rianShock = interpolate(frame, [505, 522], [0, 1], clamp);
      setFace(rian, frame, fps, 'shock', {
        eyeScaleX: 1 + rianShock * 0.18,
        pupilScale: 1 - rianShock * 0.2,
        browTilt: -0.15,
        mouthScaleY: 0.8 + rianShock * 0.6,
        lookX: 0.55,
        lookY: 0.05,
        talk: false,
      });

      // Karakter lain samar di belakang.
      applyHeroPose(kasya, frame, fps, 'idle', 0.75);
      placeRig(kasya, [-1.35, 0, -28.4], 0.2);
      holdOneHandRight(kasya);
      syncRifle(kasya, rifles.kasya, 'one', muzzlePositions.kasya);
      setFace(kasya, frame, fps, 'shock', { lookX: 0.45, eyeScaleX: 1.1 });
      applyHeroPose(ingrid, frame, fps, 'idle', 0.3);
      placeRig(ingrid, [-0.45, 0, -29.2], 0.1);
      holdOneHandRight(ingrid);
      syncRifle(ingrid, rifles.ingrid, 'one', muzzlePositions.ingrid);
      setFace(ingrid, frame, fps, 'neutral', { lookX: 0.3, talk: false });
      applyHeroPose(kairo, frame, fps, 'idle', 0.2);
      placeRig(kairo, [0.9, 0, -30.2], 0.15);
      holdOneHandRight(kairo);
      syncRifle(kairo, rifles.kairo, 'one', muzzlePositions.kairo);
      setFace(kairo, frame, fps, 'shock', { lookX: 0.3 });
      applyHeroPose(enemy, frame, fps, 'ko', 0);
      placeRig(enemy, [-0.45, 0, -34.7], 0.1, 1);
      syncRifle(enemy, rifles.enemy, 'hidden');
      setFace(enemy, frame, fps, 'neutral');
    } else if (shot.id === 'peakLaugh') {
      // Close-up puncak tawa (22,5 dtk = frame 675).
      applyHeroPose(kenz, frame, fps, 'idle', 0.1);
      placeRig(kenz, [1.55, 0, -27.6], 0.12);
      const peak = interpolate(frame, [570, 640, 675], [1.05, 1.15, 1.28], clamp);
      const wipe = frame >= 638 ? 'wipe' : 'belly';
      kenzLaugh(peak, wipe);
      // Tawa makin histeris di puncak.
      kenz.waist.rotation.z += Math.sin(frame * 2.1) * 0.03 * interpolate(frame, [640, 675], [0, 1], clamp);
      kenz.head.rotation.z += Math.sin(frame * 2.6) * 0.08 * interpolate(frame, [640, 675], [0, 1], clamp);
      syncRifle(kenz, rifles.kenz, 'one', muzzlePositions.kenz);

      applyHeroPose(rian, frame, fps, 'idle', 0.5);
      placeRig(rian, [0.28, 0, -26.95], 0.35);
      holdOneHandRight(rian);
      rian.leftArm.rotation.x = frame >= 600 ? -1.3 : -0.1;
      rian.leftArm.rotation.z = frame >= 600 ? 0.15 : 0.28;
      rian.leftElbow.rotation.x = frame >= 600 ? -1.85 : -0.42;
      syncRifle(rian, rifles.rian, 'one', muzzlePositions.rian);
      setFace(rian, frame, fps, frame >= 600 ? 'neutral' : 'shock', {
        eyeScaleX: frame >= 600 ? 0.7 : 1.15,
        blink: frame >= 600 ? 0.55 : 0,
        browTilt: -0.2,
        mouthScaleY: 0.75,
        lookX: 0.5,
        talk: false,
      });

      // Latar belakang tetap hidup: Kasya & Ingrid mengamati.
      applyHeroPose(kasya, frame, fps, 'idle', 0.75);
      placeRig(kasya, [-1.35, 0, -28.4], 0.2);
      holdOneHandRight(kasya);
      syncRifle(kasya, rifles.kasya, 'one', muzzlePositions.kasya);
      setFace(kasya, frame, fps, 'shock', { lookX: 0.45, eyeScaleX: 1.1 });
      applyHeroPose(ingrid, frame, fps, 'idle', 0.3);
      placeRig(ingrid, [-0.45, 0, -29.2], 0.1);
      holdOneHandRight(ingrid);
      syncRifle(ingrid, rifles.ingrid, 'one', muzzlePositions.ingrid);
      setFace(ingrid, frame, fps, 'neutral', { lookX: 0.3, talk: false });
      applyHeroPose(kairo, frame, fps, 'idle', 0.2);
      placeRig(kairo, [0.9, 0, -30.2], 0.15);
      holdOneHandRight(kairo);
      syncRifle(kairo, rifles.kairo, 'one', muzzlePositions.kairo);
      setFace(kairo, frame, fps, 'shock', { lookX: 0.3 });
      applyHeroPose(enemy, frame, fps, 'ko', 0);
      placeRig(enemy, [-0.45, 0, -34.7], 0.1, 1);
      syncRifle(enemy, rifles.enemy, 'hidden');
      setFace(enemy, frame, fps, 'neutral');
    } else {
      // aftermath (675–767): Kenz nyeka air mata lalu ngakak lagi; Rian menirukan.
      const afterPeak = interpolate(frame, [675, 700], [1, 1.12], clamp);
      const calm = interpolate(frame, [700, 730, 767], [1, 0.35, 0.55], clamp);
      const intensity = lerp(afterPeak, 0.55, interpolate(frame, [700, 730], [0, 1], clamp)) * lerp(1, 1.25, interpolate(frame, [730, 760], [0, 1], clamp));
      applyHeroPose(kenz, frame, fps, 'idle', 0.1);
      placeRig(kenz, [1.55, 0, -27.6], 0.24);
      const wipePhase = frame < 716 ? 'wipe' : frame < 730 ? 'belly' : 'point';
      kenzLaugh(frame >= 730 ? intensity * 1.5 : intensity * calm, wipePhase);
      syncRifle(kenz, rifles.kenz, 'one', muzzlePositions.kenz);

      applyHeroPose(rian, frame, fps, 'idle', 0.5);
      placeRig(rian, [0.28, 0, -26.95], 0.16);
      holdOneHandRight(rian);
      const mimic = interpolate(frame, [676, 692, 720, 745], [0, 1, 1, 0], clamp);
      rian.leftArm.rotation.x = lerp(-0.1, -1.15, mimic);
      rian.leftArm.rotation.z = lerp(0.28, 0.52, mimic);
      rian.leftElbow.rotation.x = lerp(-0.42, -1.35 + Math.sin(frame * 0.35) * 0.18, mimic);
      syncRifle(rian, rifles.rian, 'one', muzzlePositions.rian);
      setFace(rian, frame, fps, 'talk', {
        talk: frame >= 676 && frame < 752,
        mouthScaleY: 0.9 + Math.sin(frame * 0.85) * 0.25,
        browTilt: -0.1,
        lookX: 0.35 * (1 - mimic) + 0.1,
        lookY: 0.05,
        eyeScaleX: 1.05,
      });

      applyHeroPose(ingrid, frame, fps, 'idle', 0.3);
      placeRig(ingrid, [-0.45, 0, -29.2], 0.12);
      holdOneHandRight(ingrid);
      syncRifle(ingrid, rifles.ingrid, 'one', muzzlePositions.ingrid);
      setFace(ingrid, frame, fps, 'smug', {
        talk: false,
        lookX: 0.3,
        browTilt: -0.15,
        mouthScaleX: 0.9,
      });

      applyHeroPose(kasya, frame, fps, 'idle', 0.75);
      placeRig(kasya, [-1.35, 0, -28.4], 0.2);
      holdOneHandRight(kasya);
      syncRifle(kasya, rifles.kasya, 'one', muzzlePositions.kasya);
      setFace(kasya, frame, fps, 'happy', {
        talk: false,
        lookX: 0.45,
        browTilt: -0.1,
        mouthScaleY: 0.85,
      });

      applyHeroPose(kairo, frame, fps, 'idle', 0.2);
      placeRig(kairo, [0.9, 0, -30.2], 0.15);
      holdOneHandRight(kairo);
      syncRifle(kairo, rifles.kairo, 'one', muzzlePositions.kairo);
      setFace(kairo, frame, fps, 'happy', { lookX: 0.25, talk: false, blush: 0.2 });

      applyHeroPose(enemy, frame, fps, 'ko', 0);
      placeRig(enemy, [-0.45, 0, -34.7], 0.1, 1);
      syncRifle(enemy, rifles.enemy, 'hidden');
      setFace(enemy, frame, fps, 'neutral');
    }
  }

  // Kilatan moncong & tracer.
  const activeFire = [...FIRE_CUES].reverse().find((f) => frame >= f.frame && frame <= f.frame + 2);
  if (activeFire && rigs) {
    const m = muzzlePositions[activeFire.shooter];
    muzzleFlash.group.visible = true;
    muzzleFlash.group.position.copy(m);
    const life = frame - activeFire.frame;
    const scale = (activeFire.big ? 1.55 : 1.15) * (1 - life * 0.18);
    muzzleFlash.group.scale.setScalar(scale);
    muzzleFlash.group.rotation.set(0, 0, frame * 1.7);
  } else {
    muzzleFlash.group.visible = false;
  }

  FIRE_CUES.forEach((cue, i) => {
    const tracer = tracers[i % tracers.length];
    const life = frame - cue.frame;
    if (rigs && life >= 0 && life <= 4) {
      const start = muzzlePositions[cue.shooter];
      if (start.lengthSq() < 1e-6) {
        tracer.group.visible = false;
        return;
      }
      const end = new THREE.Vector3(...cue.target);
      const dist = start.distanceTo(end);
      const grow = Math.min(1, (life + 1) / 2);
      const head = start.clone().lerp(end, grow);
      tracer.group.visible = true;
      tracer.group.position.copy(start);
      tracer.group.lookAt(head);
      tracer.group.scale.set(1, 1, Math.max(0.1, start.distanceTo(head)));
      void dist;
    } else {
      tracer.group.visible = false;
    }
  });

  const activeKill = KILL_EVENTS.find((k) => frame >= k.frame && frame <= k.frame + 6);
  if (activeKill) {
    hitSpark.group.visible = true;
    hitSpark.group.position.set(...activeKill.at);
    const k = (frame - activeKill.frame) / 6;
    hitSpark.group.scale.setScalar(0.85 + k * 1.15);
    hitSpark.group.rotation.z = frame * 0.8;
  } else {
    hitSpark.group.visible = false;
  }

  return (
    <>
      <color attach="background" args={['#5BAEDB']} />
      <fog attach="fog" args={['#CFE6F2', 30, 96]} />
      <CastCamera state={cam} />
      <ambientLight intensity={1.25} color="#F1F5FF" />
      <hemisphereLight args={['#D8EEFF', '#B99169', 0.8]} />
      <directionalLight position={[-6, 11, 5]} intensity={1.95} color="#FFF2D2" />
      <pointLight position={[0.5, 2.6, -2.5]} intensity={7} distance={12} color="#FFF1DD" />
      <pointLight position={[0.2, 2.8, -26]} intensity={8} distance={14} color="#FFE7C4" />

      <primitive object={sky.root} />
      <primitive object={map.root} />
      {CAST_ORDER.map((key) => (
        <primitive key={`rifle-${key}`} object={rifles[key].group} />
      ))}
      <primitive object={muzzleFlash.group} />
      {tracers.map((tracer, i) => (
        <primitive key={`tracer-${i}`} object={tracer.group} />
      ))}
      <primitive object={hitSpark.group} />
      {rigs
        ? CAST_ORDER.map((key) => <primitive key={`rig-${key}`} object={(rigs[key] as HeroRig).root} />)
        : null}
    </>
  );
};

const ClipTitle: React.FC<{ frame: number }> = ({ frame }) => {
  const pulse = 1 + Math.sin(frame * 0.1) * 0.012;
  return (
    <div
      style={{
        position: 'absolute',
        top: 152,
        left: 60,
        right: 60,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        zIndex: 12,
        pointerEvents: 'none',
        transform: `scale(${pulse})`,
      }}
    >
      {CLIP02_TITLE_LINES.map((line) => (
        <div
          key={line}
          style={{
            color: '#FFFFFF',
            fontFamily: "'Arial Black', Impact, system-ui, sans-serif",
            fontWeight: 900,
            fontSize: 88,
            lineHeight: 1.02,
            letterSpacing: 0.5,
            WebkitTextStroke: '10px #0B1220',
            paintOrder: 'stroke fill',
            textShadow: '0 8px 0 rgba(11,18,32,0.9)',
            whiteSpace: 'nowrap',
          }}
        >
          {line}
        </div>
      ))}
    </div>
  );
};

const FpsHud: React.FC<{ frame: number }> = ({ frame }) => {
  const kills = CLIP02_HUD.kills.filter((k) => frame >= k.frame).length;
  const feed = CLIP02_HUD.kills.find((k) => frame >= k.frame && frame <= k.frame + 36);

  const panel: React.CSSProperties = {
    position: 'absolute',
    top: 356,
    backgroundColor: 'rgba(9, 14, 26, 0.6)',
    border: '1.5px solid rgba(226, 232, 240, 0.25)',
    borderRadius: 14,
    padding: '10px 16px',
    color: '#F8FAFC',
    fontFamily: "'Arial Black', Impact, system-ui, sans-serif",
    zIndex: 11,
    pointerEvents: 'none',
  };

  return (
    <>
      <div style={{ ...panel, left: 62 }}>
        <div style={{ fontSize: 17, letterSpacing: 2, color: 'rgba(248,250,252,0.6)' }}>SQUAD</div>
        <div style={{ fontSize: 30, marginTop: 4 }}>
          {kills} <span style={{ fontSize: 18, color: 'rgba(248,250,252,0.65)' }}>KILLS</span>
        </div>
      </div>
      <div style={{ ...panel, right: 110, textAlign: 'right' }}>
        <div style={{ fontSize: 17, letterSpacing: 2, color: 'rgba(248,250,252,0.6)' }}>{CLIP02_HUD.weapon}</div>
        <div style={{ fontSize: 30, marginTop: 4 }}>
          30 <span style={{ fontSize: 18, color: 'rgba(248,250,252,0.65)' }}>/ 120</span>
        </div>
      </div>
      {feed ? (
        <div
          style={{
            position: 'absolute',
            top: 462,
            right: 110,
            backgroundColor: 'rgba(9, 14, 26, 0.55)',
            borderLeft: '4px solid #F97316',
            borderRadius: 8,
            padding: '8px 12px',
            color: '#F8FAFC',
            fontFamily: "'Arial Black', Impact, system-ui, sans-serif",
            fontSize: 19,
            letterSpacing: 1,
            zIndex: 11,
            pointerEvents: 'none',
            opacity: interpolate(frame, [feed.frame, feed.frame + 4, feed.frame + 22, feed.frame + 36], [0, 1, 1, 0], clamp),
          }}
        >
          {feed.label} <span style={{ color: '#FDBA74' }}>ELIMINATED</span> ENEMY
        </div>
      ) : null}
    </>
  );
};

export const Clip02Scene: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: '#5BAEDB', overflow: 'hidden' }}>
      <ThreeCanvas
        width={1080}
        height={1920}
        camera={{ position: [0.35, 1.52, 0.15], fov: 50 }}
        gl={{ antialias: false, powerPreference: 'low-power' }}
      >
        <Clip02World />
      </ThreeCanvas>

      <ClipTitle frame={frame} />
      <FpsHud frame={frame} />
      <Captions items={CLIP02_CAPTIONS} placement="bottom" />

      <Audio src={staticFile(CLIP02_AUDIO)} volume={1} />
      <Audio src={staticFile(CLIP02_AMBIENT.file)} loop volume={CLIP02_AMBIENT.volume} />
      {CLIP02_SFX.map((cue, i) => (
        <Sequence key={`${cue.file}-${cue.from}-${i}`} from={cue.from} durationInFrames={cue.durationInFrames}>
          <Audio src={staticFile(cue.file)} volume={cue.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export { CLIP02_DURATION } from '../episodes/clip02';
