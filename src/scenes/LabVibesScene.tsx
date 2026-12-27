import React, { useEffect, useMemo, useState } from 'react';
import { cancelRender, continueRender, delayRender, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CHARACTERS, type CharacterId } from '../assets/characters';
import { createSkinRig, type HeroRig } from '../assets/hero';
import { applyHeroPose, type HeroPose } from '../assets/hero';
import { applyFaceExpression, type FaceOverrides, type FacePreset } from '../assets/expressions';
import { createNightStreetEnvironment } from '../assets/environments/extra';
import { createNeonSign, disposeGroup } from '../assets/props/extraProps';
import {
  createDreamEnvironment,
  createHorrorHallEnvironment,
  createRooftopEnvironment,
} from '../assets/environments/vibes';

type Vec3 = [number, number, number];
type CameraState = { position: Vec3; lookAt: Vec3; fov: number };
type MoodEnv = ReturnType<typeof createRooftopEnvironment>;

const SHOT_FRAMES = 90;
export const LAB_VIBES_DURATION = SHOT_FRAMES * 5;

const SHOT_LABELS = [
  'S1 · SAD · ATAP HUJAN',
  'S2 · DARK · LORONG MALAM',
  'S3 · HORROR · LORONG TUA',
  'S4 · DREAMY · LANGIT MIMPI',
  'S5 · NOSTALGIA · ATAP SENJA',
];

const CAPTIONS = [
  'Katanya cuma gerimis.',
  'Malam terasa lebih panjang.',
  'Ada yang ikut pulang.',
  'Mimpi yang tidak ingin bangun.',
  'Dulu, langitnya seperti ini.',
];

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const frac = (n: number) => n - Math.floor(n);
const rand = (n: number) => frac(Math.sin(n * 12.9898 + 4.1414) * 43758.5453);

// ---------- Rig loader ----------

type LoadedRigs = Partial<Record<CharacterId, HeroRig>>;

function useVibeRigs(): LoadedRigs | null {
  const [rigs, setRigs] = useState<LoadedRigs | null>(null);

  useEffect(() => {
    const handle = delayRender('Loading LabVibes skins');
    const loader = new THREE.TextureLoader();
    const loadedTextures: THREE.Texture[] = [];
    const created: LoadedRigs = {};
    let cancelled = false;
    const ids: CharacterId[] = ['char1', 'char2'];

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
  }, []);

  return rigs;
}

// ---------- Environment helpers ----------

type EnvBundle = {
  env: MoodEnv;
  clouds: THREE.Object3D | null;
  floaters: THREE.Object3D | null;
  apparition: THREE.Object3D | null;
  bulbs: THREE.Object3D | null;
  rings: Array<THREE.Mesh | null>;
};

function buildEnv(shot: number): EnvBundle {
  let env: MoodEnv;
  if (shot === 0) env = createRooftopEnvironment('rain');
  else if (shot === 1) env = createNightStreetEnvironment({ includePizza: false });
  else if (shot === 2) env = createHorrorHallEnvironment();
  else if (shot === 3) env = createDreamEnvironment();
  else env = createRooftopEnvironment('sunset');

  const root = env.root;
  const floaters = root.getObjectByName('floaters') ?? null;
  if (floaters) {
    floaters.children.forEach((child) => {
      child.userData.baseY = child.position.y;
    });
  }
  // Simpan posisi dasar genangan agar ring bisa di-animasi.
  for (let i = 0; i < 4; i++) {
    const ring = root.getObjectByName(`rainRing${i}`) as THREE.Mesh | undefined;
    if (ring) ring.userData.baseScale = ring.scale.x;
  }

  return {
    env,
    clouds: root.getObjectByName('clouds') ?? null,
    floaters,
    apparition: root.getObjectByName('apparition') ?? null,
    bulbs: root.getObjectByName('bulbs') ?? null,
    rings: [0, 1, 2, 3].map((i) => (root.getObjectByName(`rainRing${i}`) as THREE.Mesh | undefined) ?? null),
  };
}

function drawMoodEnv(bundle: EnvBundle, shot: number, local: number, frame: number) {
  const { clouds, floaters, apparition, bulbs, rings } = bundle;

  if (clouds) {
    clouds.position.x = Math.sin(frame * 0.014 + shot) * (shot === 4 ? 0.55 : 0.85);
    clouds.position.z = Math.sin(frame * 0.01 + 1.3) * 0.25;
  }

  if (floaters) {
    floaters.children.forEach((child, i) => {
      const baseY = (child.userData.baseY as number | undefined) ?? child.position.y;
      child.position.y = baseY + Math.sin(frame * 0.055 + i * 1.3) * 0.12;
      child.rotation.y = frame * 0.018 * (i % 2 ? 1 : -1) + i;
      child.rotation.x = Math.sin(frame * 0.02 + i) * 0.25;
    });
  }

  if (rings.length) {
    rings.forEach((ring, i) => {
      if (!ring) return;
      const phase = frac(local * 0.032 + i * 0.27);
      const base = (ring.userData.baseScale as number | undefined) ?? 1;
      const s = base * (0.72 + phase * 0.55);
      ring.scale.set(s, s, 1);
      const mat = ring.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - phase) * 0.5;
    });
  }

  if (bulbs) bulbs.visible = horrorLightOn(local);

  if (apparition) {
    const inDark = local >= 30 && local < 41;
    const after = local >= 41;
    const lightning = horrorLightning(local);
    apparition.visible = (inDark && lightning > 0) || after;
    if (apparition.visible) {
      if (inDark) {
        apparition.position.set(0.35, 0.02 * Math.sin(local * 0.7), -6.2);
        apparition.rotation.set(0, 0, 0);
      } else {
        const p = easeInOut(Math.min(1, Math.max(0, (local - 41) / 45)));
        apparition.position.set(0.42, 0.03 + Math.sin(local * 0.22) * 0.025, lerp(-4.6, -2.15, p));
        apparition.rotation.y = Math.sin(local * 0.5) * 0.05;
        apparition.rotation.z = Math.sin(local * 0.35) * 0.03;
      }
    }
  }
}

// ---------- Horror timing ----------

const horrorLightOn = (local: number) => {
  if (local >= 30 && local < 41) return false;
  if (local === 57 || local === 68 || local === 79) return false;
  return true;
};

const horrorLightning = (local: number) => {
  if (local >= 30 && local < 31.4) return 1;
  if (local >= 33 && local < 33.6) return 0.8;
  if (local >= 36 && local < 37) return 1;
  if (local >= 39 && local < 39.8) return 0.7;
  return 0;
};

// ---------- Camera ----------

function getCameraState(shot: number, local: number, t: number, frame: number): CameraState {
  const e = easeInOut(t);
  if (shot === 0) {
    return {
      position: lerp3([0.95, 1.78, 5.35], [0.5, 1.46, 3.95], e),
      lookAt: lerp3([0.06, 1.02, -1.0], [0.02, 0.95, -1.05], e),
      fov: 40,
    };
  }
  if (shot === 1) {
    return {
      position: lerp3([-0.55, 1.46, 5.45], [-0.1, 1.3, 4.7], e),
      lookAt: lerp3([1.7, 1.06, 0.2], [1.85, 0.95, 0.25], e),
      fov: 41,
    };
  }
  if (shot === 2) {
    const lightning = horrorLightning(local);
    const amp = (lightning > 0 ? 0.055 : 0) + (local >= 42 ? 0.02 : 0.008);
    const shakeX = Math.sin(frame * 2.1) * amp;
    const shakeY = Math.sin(frame * 2.7 + 0.6) * amp * 0.8;
    const base = lerp3([-0.1, 1.52, 4.95], [-0.2, 1.42, 4.35], e);
    return {
      position: [base[0] + shakeX, base[1] + shakeY, base[2]],
      lookAt: [0.0 + shakeX * 0.6, 1.36 + shakeY * 0.6, -3.8],
      fov: 45,
    };
  }
  if (shot === 3) {
    return {
      position: lerp3([-0.25, 1.32, 5.6], [0.2, 1.5, 4.7], e),
      lookAt: lerp3([0.05, 1.35, -1.3], [0.25, 1.58, -2.6], e),
      fov: 42,
    };
  }
  return {
    position: lerp3([0.3, 1.42, 5.0], [0.05, 1.28, 4.15], e),
    lookAt: lerp3([0, 1.0, -0.9], [0, 0.95, -0.95], e),
    fov: 41,
  };
}

const VibesCamera: React.FC<{ state: CameraState }> = ({ state }) => {
  const { camera } = useThree();
  camera.position.set(state.position[0], state.position[1], state.position[2]);
  camera.lookAt(state.lookAt[0], state.lookAt[1], state.lookAt[2]);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = state.fov;
    camera.updateProjectionMatrix();
  }
  return null;
};

// ---------- 3D weather FX ----------

const RainFx: React.FC<{
  frame: number;
  count: number;
  top: number;
  centerX: number;
  spanX: number;
  centerZ: number;
  spanZ: number;
  color: string;
  opacity: number;
}> = ({ frame, count, top, centerX, spanX, centerZ, spanZ, color, opacity }) => {
  const { geometry, material, lines, seeds } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 6), 3));
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
    const obj = new THREE.LineSegments(geo, mat);
    obj.frustumCulled = false;
    const sd = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      sd[i * 3] = rand(i * 3 + 1);
      sd[i * 3 + 1] = rand(i * 3 + 2);
      sd[i * 3 + 2] = rand(i * 3 + 3);
    }
    return { geometry: geo, material: mat, lines: obj, seeds: sd };
  }, [count, color, opacity]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  const attr = geometry.attributes.position as THREE.BufferAttribute;
  const arr = attr.array as Float32Array;
  for (let i = 0; i < count; i++) {
    const sx = seeds[i * 3];
    const sy = seeds[i * 3 + 1];
    const sr = seeds[i * 3 + 2];
    const speed = 0.34 + sr * 0.26;
    const y = top - ((sy * top + frame * speed) % top);
    const x = centerX + (sx - 0.5) * spanX + (top - y) * 0.09;
    const z = centerZ + (rand(i * 3 + 7) - 0.5) * spanZ;
    arr[i * 6] = x;
    arr[i * 6 + 1] = y;
    arr[i * 6 + 2] = z;
    arr[i * 6 + 3] = x + 0.07;
    arr[i * 6 + 4] = y + 0.48;
    arr[i * 6 + 5] = z;
  }
  attr.needsUpdate = true;

  return <primitive object={lines} />;
};

const PetalsFx: React.FC<{ frame: number; count: number }> = ({ frame, count }) => {
  const { group, geometry, materials, items } = useMemo(() => {
    const geo = new THREE.PlaneGeometry(0.125, 0.07);
    const palette = ['#F472B6', '#F9A8D4', '#FFFFFF', '#FDE047', '#C4B5FD'];
    const mats = palette.map(
      (c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, transparent: true, opacity: 1, depthWrite: false }),
    );
    const g = new THREE.Group();
    const list: THREE.Mesh[] = [];
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(geo, mats[i % mats.length]);
      mesh.userData.seed = [rand(i * 5 + 1), rand(i * 5 + 2), rand(i * 5 + 3), rand(i * 5 + 4)];
      g.add(mesh);
      list.push(mesh);
    }
    return { group: g, geometry: geo, materials: mats, items: list };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      materials.forEach((m) => m.dispose());
    };
  }, [geometry, materials]);

  items.forEach((mesh, i) => {
    const [sx, sy, sz, ss] = mesh.userData.seed as [number, number, number, number];
    const top = 6.8;
    const fall = 0.028 + ss * 0.03;
    const y = top - ((sy * top + frame * fall) % top);
    const x = (sx - 0.5) * 6.4 + Math.sin(frame * 0.035 + i * 1.7) * 0.34;
    const z = -3.2 + sz * 6.2 + Math.cos(frame * 0.03 + i) * 0.16;
    mesh.position.set(x, y, z);
    mesh.rotation.set(frame * 0.03 + i, frame * 0.045 + i * 0.7, Math.sin(frame * 0.04 + i) * 0.9);
    const s = 0.8 + ss * 0.7;
    mesh.scale.set(s, s, s);
  });

  return <primitive object={group} />;
};

// ---------- Scene ----------

const BUBBLE_COLORS = ['#FDE68A', '#FBCFE8', '#DDD6FE', '#BAE6FD', '#FCA5A5', '#FFF1F2', '#F9A8D4', '#FEF3C7', '#C4B5FD'];

export const LabVibesScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const shot = Math.min(4, Math.floor(frame / SHOT_FRAMES));
  const local = frame - shot * SHOT_FRAMES;
  const t = local / (SHOT_FRAMES - 1);

  const rigs = useVibeRigs();
  const kenz = rigs?.char1 ?? null;
  const kasya = rigs?.char2 ?? null;

  const bundle = useMemo(() => buildEnv(shot), [shot]);
  useEffect(() => () => bundle.env.dispose(), [bundle]);

  const extraNeon = useMemo(() => {
    const sign = createNeonSign('#F472B6', '#22D3EE');
    sign.position.set(1.85, 2.72, -0.75);
    sign.scale.setScalar(0.82);
    return sign;
  }, []);
  useEffect(() => () => disposeGroup(extraNeon), [extraNeon]);
  extraNeon.visible = shot === 1;

  // ---- Characters ----
  if (kenz) {
    kenz.root.visible = true;
    if (shot === 0) {
      applyHeroPose(kenz, frame, fps, 'sitEdge', 0);
      kenz.root.position.set(0, 0, -1.12);
      kenz.root.rotation.set(0, 0, 0);
      if (kenz.face) applyFaceExpression(kenz.face, frame, fps, 'sad', {
        lookX: -0.12 + Math.sin(frame * 0.025) * 0.04,
        lookY: -0.55,
        eyeScaleX: 1.0,
        eyeScaleY: 0.74,
        pupilScale: 0.9,
        browTilt: 0.22,
        browY: 0.07,
        mouthScaleX: 0.66,
        mouthScaleY: 0.26,
        autoBlink: false,
        tears: true,
      });
    } else if (shot === 1) {
      applyHeroPose(kenz, frame, fps, 'leanWall', 0);
      kenz.root.position.set(2.46, 0, 0.35);
      kenz.root.rotation.set(0, -Math.PI / 2, 0);
      if (kenz.face) applyFaceExpression(kenz.face, frame, fps, 'sad', {
        lookX: -0.25,
        lookY: -0.5,
        eyeScaleY: 0.78,
        pupilScale: 0.85,
        browTilt: 0.16,
        browY: 0.02,
        mouthScaleX: 0.7,
        mouthScaleY: 0.28,
        autoBlink: false,
      });
    } else if (shot === 2) {
      const jolted = local >= 42;
      const backT = Math.min(1, Math.max(0, (local - 42) / 44));
      const zBack = 0.95 + easeOutCubic(backT) * 0.55;
      const jitter = jolted ? Math.sin(frame * 2.4) * 0.014 * (1 - backT * 0.4) : 0;
      applyHeroPose(kenz, jolted ? local - 42 : local, fps, jolted ? 'startled' : 'idle', 0);
      kenz.root.position.set(-0.55 + jitter + backT * 0.12, 0, zBack);
      kenz.root.rotation.set(0, Math.PI + 0.1, jolted ? Math.sin(frame * 1.9) * 0.015 : 0);
      if (kenz.face) applyFaceExpression(kenz.face, local, fps, 'shock', {
        eyeScaleX: 1.35,
        eyeScaleY: 1.5,
        pupilScale: 0.45,
        browY: 0.4,
        mouthScaleX: 0.7,
        mouthScaleY: 1.6,
        autoBlink: false,
      });
    } else if (shot === 3) {
      applyHeroPose(kenz, frame, fps, 'lookUp', 0);
      kenz.head.rotation.x -= 0.07;
      kenz.root.position.set(0.45, Math.sin(frame * 0.05) * 0.012, -0.15);
      kenz.root.rotation.set(0, 0.2, 0);
      if (kenz.face) applyFaceExpression(kenz.face, frame, fps, 'blush', {
        lookX: 0.15,
        lookY: 0.68,
        eyeScaleX: 1.1,
        eyeScaleY: 0.82,
        pupilScale: 1.28,
        browTilt: 0.04,
        browY: 0.2,
        mouthScaleX: 0.56,
        mouthScaleY: 0.48,
        blush: 0.35,
        autoBlink: true,
        blinkOffset: 0.7,
      });
    } else {
      applyHeroPose(kenz, local, fps, 'sitEdge', 0);
      kenz.root.position.set(-0.55, 0, -1.12);
      kenz.root.rotation.set(0, 0.05, 0);
      kenz.waist.rotation.z = -0.05;
      kenz.head.rotation.y = 0.28;
      kenz.leftArm.rotation.set(-0.28, 0, 0.12);
      kenz.leftElbow.rotation.x = -0.95;
      if (kenz.face) applyFaceExpression(kenz.face, local, fps, 'happy', {
        lookX: 0.22,
        lookY: 0.02,
        eyeScaleY: 0.84,
        pupilScale: 1.1,
        browTilt: 0.02,
        browY: 0.16,
        mouthScaleX: 1.02,
        mouthScaleY: 0.58,
        blush: 0.38,
        autoBlink: true,
        blinkOffset: 0.2,
      });
    }
  }

  if (kasya) {
    if (shot === 4) {
      kasya.root.visible = true;
      applyHeroPose(kasya, local, fps, 'sitEdge', 0.7);
      kasya.root.position.set(0.55, 0, -1.12);
      kasya.root.rotation.set(0, -0.05, 0);
      kasya.waist.rotation.z = 0.06;
      kasya.head.rotation.y = -0.32;
      kasya.head.rotation.z = 0.12;
      kasya.rightArm.rotation.set(-0.28, 0, -0.12);
      kasya.rightElbow.rotation.x = -0.95;
      if (kasya.face) applyFaceExpression(kasya.face, local, fps, 'happy', {
        lookX: -0.25,
        lookY: 0.05,
        eyeScaleY: 0.82,
        pupilScale: 1.1,
        browY: 0.15,
        mouthScaleX: 0.95,
        mouthScaleY: 0.62,
        blush: 0.6,
        autoBlink: true,
        blinkOffset: 0.65,
      });
    } else {
      kasya.root.visible = false;
    }
  }

  drawMoodEnv(bundle, shot, local, frame);

  const cameraState = getCameraState(shot, local, t, frame);
  const horrorOn = horrorLightOn(local);
  const lightning = shot === 2 ? horrorLightning(local) : 0;

  // ---- Mood palettes ----
  const bg = ['#55677C', '#050912', '#030A0A', '#F6C9DA', '#F6AE8E'][shot];
  const fog = ['#66788C', '#0A1020', '#12312E', '#FADCE9', '#F8C4A8'][shot];
  const fogNear = [7, 5.5, 5, 10, 9][shot];
  const fogFar = [25, 16, 26, 34, 32][shot];

  const moodText = [
    { badgeBg: 'rgba(15,23,42,0.55)', badgeColor: '#E2E8F0', caption: '#E8EEF7' },
    { badgeBg: 'rgba(2,6,23,0.72)', badgeColor: '#BFDBFE', caption: '#D6E0F0' },
    { badgeBg: 'rgba(4,20,18,0.74)', badgeColor: '#A7F3D0', caption: '#D1FAE5' },
    { badgeBg: 'rgba(255,255,255,0.65)', badgeColor: '#6D28D9', caption: '#FFFFFF' },
    { badgeBg: 'rgba(80,40,20,0.45)', badgeColor: '#FFF7ED', caption: '#FFF7ED' },
  ][shot];

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: bg }}>
      <ThreeCanvas width={width} height={height} gl={{ antialias: false, powerPreference: 'low-power' }}>
        <color attach="background" args={[bg]} />
        <fog attach="fog" args={[fog, fogNear, fogFar]} />

        {shot === 0 && (
          <>
            <ambientLight intensity={1.0} color="#C6D6EA" />
            <directionalLight position={[2.5, 6, 4]} intensity={0.62} color="#E4EDFF" />
            <pointLight position={[0.2, 2.3, 3.0]} intensity={10} distance={9} color="#C7D2FE" />
          </>
        )}
        {shot === 1 && (
          <>
            <ambientLight intensity={0.58} color="#7C92D6" />
            <directionalLight position={[-2, 6, 3]} intensity={0.34} color="#8FAEFF" />
            <pointLight position={[-0.9, 3.0, 0.9]} intensity={12} distance={9} color="#FDE68A" />
            <pointLight position={[1.9, 2.7, 1.4]} intensity={16} distance={8} color="#60A5FA" />
            <pointLight position={[1.85, 2.6, -0.3]} intensity={12} distance={6} color="#F472B6" />
            <pointLight position={[0.2, 1.6, 3.8]} intensity={7} distance={8} color="#93C5FD" />
            <pointLight position={[1.5, 0.95, 2.5]} intensity={16} distance={7} color="#7DD3FC" />
          </>
        )}
        {shot === 2 && (
          <>
            <ambientLight intensity={horrorOn ? 1.3 : 0.22} color="#9FE8DC" />
            <directionalLight position={[0.5, 5.5, -9]} intensity={0.3 + lightning * 2.2} color="#CFFAFE" />
            <pointLight
              position={[-0.3, 2.4, 3.4]}
              intensity={horrorOn ? 24 + Math.sin(frame * 1.9) * 2 : 5 + lightning * 14}
              distance={13}
              color="#B7F3E6"
            />
            <pointLight position={[0, 2.4, -8.2]} intensity={10 + lightning * 18} distance={14} color="#67E8F9" />
            <pointLight position={[0, 3.0, -1.4]} intensity={horrorOn ? 22 : 0} distance={11} color="#D9F99D" />
            <pointLight position={[0, 3.1, -5.0]} intensity={horrorOn ? 16 : 0} distance={12} color="#D9F99D" />
            <pointLight position={[0, 1.2, 3.2]} intensity={horrorOn ? 8 : 2} distance={8} color="#6EE7D8" />
          </>
        )}
        {shot === 3 && (
          <>
            <ambientLight intensity={1.05} color="#FFF1F8" />
            <directionalLight position={[3, 5, 4]} intensity={0.55} color="#FFE8F0" />
            <pointLight position={[-1.4, 2.6, 1.5]} intensity={12} distance={14} color="#FDE68A" />
            <pointLight position={[2.4, 2.4, -1.0]} intensity={10} distance={12} color="#F9A8D4" />
            <pointLight position={[-1.3, 2.6, -8.5]} intensity={22} distance={16} color="#FDE68A" />
          </>
        )}
        {shot === 4 && (
          <>
            <ambientLight intensity={0.78} color="#FFE8D6" />
            <directionalLight position={[4, 4.5, 2.5]} intensity={0.95} color="#FFB37A" />
            <pointLight position={[0, 2.2, 3.2]} intensity={9} distance={9} color="#FFD9C2" />
            <pointLight position={[-2.5, 2.8, -2.5]} intensity={14} distance={12} color="#FDBA74" />
            <pointLight position={[1.5, 2.6, -4.5]} intensity={12} distance={10} color="#FDE68A" />
          </>
        )}

        <VibesCamera state={cameraState} />
        <primitive object={bundle.env.root} />
        {shot === 1 && <primitive object={extraNeon} />}
        {kenz && <primitive object={kenz.root} />}
        {kasya && <primitive object={kasya.root} />}

        {shot === 0 && (
          <RainFx
            frame={frame}
            count={190}
            top={7.2}
            centerX={0}
            spanX={8.6}
            centerZ={0}
            spanZ={7.0}
            color="#D7E3FF"
            opacity={0.62}
          />
        )}
        {shot === 1 && (
          <RainFx
            frame={frame}
            count={70}
            top={6.2}
            centerX={0.8}
            spanX={7.0}
            centerZ={0.2}
            spanZ={6.2}
            color="#BFD7FF"
            opacity={0.28}
          />
        )}
        {shot === 3 && <PetalsFx frame={frame} count={46} />}
      </ThreeCanvas>

      {/* ---------- HTML overlays ---------- */}

      {shot === 0 && (
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 2,
              background:
                'linear-gradient(180deg, rgba(35,50,72,0.22) 0%, rgba(20,30,45,0.12) 55%, rgba(12,20,32,0.5) 100%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 3,
              opacity: 0.55,
              backgroundImage:
                'repeating-linear-gradient(104deg, rgba(214,230,255,0) 0px, rgba(214,230,255,0) 19px, rgba(214,230,255,0.22) 19px, rgba(214,230,255,0.22) 20px, rgba(214,230,255,0) 20px, rgba(214,230,255,0) 44px)',
              backgroundPositionY: `${(frame * 46) % 44}px`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: 560,
              zIndex: 2,
              transform: `translateX(${Math.sin(frame * 0.02) * 24}px)`,
              background: 'linear-gradient(to top, rgba(165,185,205,0.25), rgba(165,185,205,0))',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 4,
              boxShadow: 'inset 0 0 190px 50px rgba(9,16,28,0.72)',
            }}
          />
        </>
      )}

      {shot === 1 && (
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 2,
              background:
                'linear-gradient(180deg, rgba(8,14,34,0.3) 0%, rgba(4,8,20,0.2) 50%, rgba(1,4,12,0.6) 100%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 3,
              opacity: 0.28,
              backgroundImage:
                'repeating-linear-gradient(106deg, rgba(191,215,255,0) 0px, rgba(191,215,255,0) 29px, rgba(191,215,255,0.24) 29px, rgba(191,215,255,0.24) 30px, rgba(191,215,255,0) 30px, rgba(191,215,255,0) 58px)',
              backgroundPositionY: `${(frame * 38) % 58}px`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: 520,
              zIndex: 2,
              transform: `translateX(${Math.sin(frame * 0.018) * 30}px)`,
              background: 'linear-gradient(to top, rgba(50,72,130,0.26), rgba(50,72,130,0))',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 4,
              boxShadow: 'inset 0 0 210px 60px rgba(0,2,10,0.8)',
            }}
          />
        </>
      )}

      {shot === 2 && (
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 2,
              background:
                'linear-gradient(180deg, rgba(8,30,26,0.18) 0%, rgba(0,12,10,0.38) 100%)',
            }}
          />
          {!horrorOn && (
            <div style={{ position: 'absolute', inset: 0, zIndex: 3, background: '#010504', opacity: 0.38 }} />
          )}
          {lightning > 0 && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                zIndex: 6,
                background: '#D8FBFF',
                opacity: lightning * 0.18,
              }}
            />
          )}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 5,
              backgroundImage:
                'repeating-linear-gradient(0deg, rgba(220,255,248,0.045) 0px, rgba(220,255,248,0.045) 1px, rgba(0,0,0,0) 1px, rgba(0,0,0,0) 4px)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: ((local * 23) % 2300) - 200,
              height: 140,
              zIndex: 5,
              background: 'linear-gradient(to bottom, rgba(160,255,235,0), rgba(160,255,235,0.09), rgba(160,255,235,0))',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 4,
              boxShadow: 'inset 0 0 200px 40px rgba(0,0,0,0.86)',
            }}
          />
        </>
      )}

      {shot === 3 && (
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 2,
              background:
                'radial-gradient(circle at 28% 30%, rgba(255,244,190,0.32), rgba(255,244,190,0) 42%), linear-gradient(180deg, rgba(255,225,240,0.12), rgba(255,205,225,0.18))',
            }}
          />
          {BUBBLE_COLORS.map((c, i) => {
            const size = 70 + (i % 4) * 34;
            const x = 140 + ((i * 173) % 820) + Math.sin(frame * 0.022 + i * 1.4) * 34;
            const y = 220 + ((i * 431) % 1250) + Math.cos(frame * 0.018 + i) * 40;
            return (
              <div
                key={`bokeh-${i}`}
                style={{
                  position: 'absolute',
                  left: x,
                  top: y,
                  width: size,
                  height: size,
                  borderRadius: '50%',
                  zIndex: 3,
                  opacity: 0.42 + 0.14 * Math.sin(frame * 0.04 + i * 2),
                  background: `radial-gradient(circle, ${c} 0%, rgba(255,255,255,0.12) 46%, rgba(255,255,255,0) 70%)`,
                }}
              />
            );
          })}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 4,
              boxShadow: 'inset 0 0 190px 20px rgba(244,114,182,0.28)',
            }}
          />
        </>
      )}

      {shot === 4 && (
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 2,
              background:
                'linear-gradient(180deg, rgba(255,205,150,0.18) 0%, rgba(180,110,70,0.12) 55%, rgba(70,35,20,0.38) 100%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 3,
              background: 'radial-gradient(circle at 88% 10%, rgba(255,220,170,0.55), rgba(255,220,170,0) 38%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 5,
              backgroundImage:
                'repeating-linear-gradient(45deg, rgba(255,245,230,0.05) 0px, rgba(255,245,230,0.05) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 5px), repeating-linear-gradient(-45deg, rgba(40,20,10,0.04) 0px, rgba(40,20,10,0.04) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 6px)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 26,
              zIndex: 5,
              border: '2px solid rgba(255,242,226,0.42)',
              borderRadius: 30,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 4,
              boxShadow: 'inset 0 0 200px 40px rgba(60,28,16,0.55)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 6,
              background: '#FFF3E0',
              opacity: interpolate(local, [0, 12], [0.88, 0], clamp),
            }}
          />
        </>
      )}

      {/* Badge, caption, special stamps */}
      <div
        style={{
          position: 'absolute',
          top: 64,
          left: 64,
          zIndex: 10,
          padding: '10px 22px',
          borderRadius: 999,
          background: moodText.badgeBg,
          color: moodText.badgeColor,
          fontFamily: "system-ui, 'DejaVu Sans', sans-serif",
          fontSize: 24,
          fontWeight: 800,
          letterSpacing: 2,
        }}
      >
        {SHOT_LABELS[shot]}
      </div>

      {shot === 2 && (
        <div
          style={{
            position: 'absolute',
            top: 68,
            right: 72,
            zIndex: 10,
            textAlign: 'right',
            fontFamily: "'DejaVu Sans Mono', monospace",
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: 2,
            color: '#D1FAE5',
            textShadow: '0 2px 8px rgba(0,0,0,0.8)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 10 }}>
            <span
              style={{
                display: 'inline-block',
                width: 14,
                height: 14,
                borderRadius: '50%',
                background: '#F87171',
                opacity: 0.45 + 0.55 * (Math.sin(frame * 0.35) > 0 ? 1 : 0),
              }}
            />
            REC
          </div>
          <div style={{ marginTop: 6 }}>02:13 AM</div>
        </div>
      )}

      {shot === 4 && (
        <div
          style={{
            position: 'absolute',
            top: 68,
            right: 76,
            zIndex: 10,
            textAlign: 'right',
            fontFamily: "Georgia, 'DejaVu Serif', serif",
            fontStyle: 'italic',
            fontSize: 26,
            lineHeight: 1.35,
            letterSpacing: 1.5,
            color: '#FFF7ED',
            opacity: 0.86,
            textShadow: '0 2px 10px rgba(50,20,10,0.55)',
          }}
        >
          <div>17:42</div>
          <div style={{ fontSize: 18, letterSpacing: 3 }}>ATAP YANG SAMA</div>
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          left: 90,
          right: 120,
          bottom: 390,
          zIndex: 10,
          textAlign: 'center',
          fontFamily: "Georgia, 'DejaVu Serif', serif",
          fontStyle: 'italic',
          fontSize: 44,
          lineHeight: 1.3,
          color: moodText.caption,
          textShadow: shot === 3 ? '0 2px 14px rgba(90,40,120,0.45)' : '0 2px 14px rgba(0,0,0,0.55)',
        }}
      >
        {CAPTIONS[shot]}
      </div>
    </div>
  );
};
