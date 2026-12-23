import React, { useEffect, useMemo, useState } from 'react';
import { cancelRender, continueRender, delayRender, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CHARACTERS } from '../assets/characters';
import { applyFaceExpression, type FacePreset } from '../assets/expressions';
import { applyHeroPose, createSkinRig, type HeroPose, type HeroRig } from '../assets/hero';
import { createSidewalkEnvironment, SIDEWALK_ROAD_Y } from '../assets/environments/extra';
import { createCar, createMotorcycle, createRoadster, disposeGroup } from '../assets/props/extraProps';

type Vec3 = [number, number, number];

/** 12 detik (360f): 4 shot x 90f. S1 walkPhone, S2 motor, S3 mobil, S4 lari. */
export const LAB_URBAN_DURATION = 360;
const SHOT_FRAMES = 90;

const SHOT_LABELS = ['S1 · WALK PHONE', 'S2 · MOTOR', 'S3 · NYETIR', 'S4 · LARI'] as const;

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

type CameraState = { position: Vec3; lookAt: Vec3; fov: number };

type MotoState = { x: number; y: number; z: number };
type CarState = { x: number; z: number; rotY: number };
type HeroState = {
  visible: boolean;
  pos: Vec3;
  rotY: number;
  pose: HeroPose;
  face: FacePreset;
  faceOverrides: Record<string, unknown>;
};

function shotState(frame: number) {
  const shot = Math.min(3, Math.floor(frame / SHOT_FRAMES));
  const local = frame - shot * SHOT_FRAMES;
  const t = interpolate(local, [0, SHOT_FRAMES - 1], [0, 1], clamp);
  return { shot, local, t };
}

function getHeroState(shot: number, t: number): HeroState {
  if (shot === 0) {
    return {
      visible: true,
      pos: [lerp(-1.55, 0.15, t), 0, 0.62],
      rotY: 1.32,
      pose: 'walkPhone',
      face: 'neutral',
      faceOverrides: { lookY: -0.35, autoBlink: true },
    };
  }
  if (shot === 1) {
    // Duduk tepat di atas jok: mundur 0.26 unit ke belakang, pinggul di tinggi jok.
    return {
      visible: true,
      pos: [lerp(-2.45, 2.35, t) - 0.26, SIDEWALK_ROAD_Y + 0.23, -1.15],
      rotY: Math.PI / 2,
      pose: 'ride',
      face: 'happy',
      faceOverrides: { autoBlink: true },
    };
  }
  if (shot === 2) {
    // Kenz menyetir roadster merah: pinggul di jok rendah (root -0.03), kaki masuk kabin,
    // hanya perut atas ke atas yang muncul di atas beltline (~0.80).
    const cx = lerp(-5.4, 5.0, t);
    return {
      visible: true,
      pos: [cx - 0.42, SIDEWALK_ROAD_Y - 0.03, -1.15 + 0.33],
      rotY: Math.PI / 2,
      pose: 'drive',
      face: 'happy',
      faceOverrides: { autoBlink: true },
    };
  }
  return {
    visible: true,
    pos: [lerp(-1.75, 0.55, t), 0, 0.5],
    rotY: 1.36,
    pose: 'run',
    face: 'shock',
    faceOverrides: {
      eyeScaleX: 1.28,
      eyeScaleY: 1.4,
      pupilScale: 0.62,
      browY: 0.42,
      browTilt: 0.1,
      sweat: true,
      autoBlink: false,
    },
  };
}

function getMotoState(shot: number, t: number): MotoState {
  if (shot !== 1) return { x: 0, y: SIDEWALK_ROAD_Y, z: -1.15 };
  return { x: lerp(-2.45, 2.35, t), y: SIDEWALK_ROAD_Y, z: -1.15 };
}

function getCarStates(shot: number, t: number): { red: CarState; taxi: CarState; visible: boolean } {
  if (shot !== 2) {
    return {
      red: { x: 0, z: -1.15, rotY: 0 },
      taxi: { x: 0, z: -2.25, rotY: Math.PI },
      visible: false,
    };
  }
  return {
    red: { x: lerp(-5.4, 5.0, t), z: -1.15, rotY: 0 },
    taxi: { x: lerp(5.4, -5.0, t), z: -2.25, rotY: Math.PI },
    visible: true,
  };
}

function getCameraState(shot: number, t: number): CameraState {
  const ease = Easing.inOut(Easing.quad);
  if (shot === 0) {
    const hx = lerp(-1.55, 0.15, t);
    const p = interpolate(t, [0, 1], [0, 1], { ...clamp, easing: ease });
    return {
      position: lerp3([hx * 0.45 - 0.1, 1.58, 6.9], [hx * 0.45 + 0.1, 1.52, 6.7], p),
      lookAt: [hx + 0.32, 1.02, -1.4],
      fov: 44,
    };
  }
  if (shot === 1) {
    const mx = lerp(-2.45, 2.35, t);
    return {
      position: [mx * 0.5, 1.5, 6.3],
      lookAt: [mx, 1.0, -1.15],
      fov: 46,
    };
  }
  if (shot === 2) {
    const cx = lerp(-5.4, 5.0, t);
    return {
      position: [cx + 2.55, 1.88, 6.8],
      lookAt: [cx, 0.82, -1.15],
      fov: 44,
    };
  }
  const hx = lerp(-1.75, 0.55, t);
  const p = interpolate(t, [0, 1], [0, 1], { ...clamp, easing: ease });
  return {
    position: lerp3([hx * 0.45 - 0.1, 1.48, 6.85], [hx * 0.45 + 0.1, 1.42, 6.65], p),
    lookAt: [hx + 0.32, 1.06, -1.2],
    fov: 46,
  };
}

function useKenzRig(): HeroRig | null {
  const [rig, setRig] = useState<HeroRig | null>(null);

  useEffect(() => {
    const handle = delayRender('Loading LabUrban skin');
    const loader = new THREE.TextureLoader();
    let tex: THREE.Texture | null = null;
    let created: HeroRig | null = null;
    let cancelled = false;

    loader.load(
      CHARACTERS.char1.skinUrl,
      (loaded) => {
        if (cancelled) {
          loaded.dispose();
          return;
        }
        tex = loaded;
        created = createSkinRig(loaded, CHARACTERS.char1.armStyle, CHARACTERS.char1.face);
        setRig(created);
        continueRender(handle);
      },
      undefined,
      (err) => {
        if (!cancelled) cancelRender(err);
      },
    );

    return () => {
      cancelled = true;
      created?.dispose();
      tex?.dispose();
    };
  }, []);

  return rig;
}

const UrbanCamera: React.FC<{ state: CameraState }> = ({ state }) => {
  const { camera } = useThree();
  camera.position.set(state.position[0], state.position[1], state.position[2]);
  camera.lookAt(state.lookAt[0], state.lookAt[1], state.lookAt[2]);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = state.fov;
    camera.updateProjectionMatrix();
  }
  return null;
};

const UrbanScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rig = useKenzRig();

  const env = useMemo(() => createSidewalkEnvironment(), []);
  useEffect(() => () => env.dispose(), [env]);
  const fgTrees = useMemo(() => env.root.getObjectByName('foregroundTrees') ?? null, [env]);

  const vehicles = useMemo(() => {
    const redCar = createRoadster('#EF4444');
    const taxi = createCar('#FACC15', { taxi: true });
    const moto = createMotorcycle('#22C55E', { deliveryBox: true });
    return { redCar, taxi, moto };
  }, []);

  useEffect(
    () => () => {
      disposeGroup(vehicles.redCar);
      disposeGroup(vehicles.taxi);
      disposeGroup(vehicles.moto);
    },
    [vehicles],
  );

  const { shot, t } = shotState(frame);
  const hero = getHeroState(shot, t);
  const motoState = getMotoState(shot, t);
  const cars = getCarStates(shot, t);
  const cam = getCameraState(shot, t);

  // Pohon trotoar dekat disembunyikan saat shot mobil agar tidak menghalangi kamera.
  if (fgTrees) fgTrees.visible = shot !== 2;

  // Posisi kendaraan diterapkan sinkron saat render.
  vehicles.redCar.visible = cars.visible;
  vehicles.redCar.position.set(cars.red.x, SIDEWALK_ROAD_Y, cars.red.z);
  vehicles.redCar.rotation.set(0, cars.red.rotY, 0);
  vehicles.taxi.visible = cars.visible;
  vehicles.taxi.position.set(cars.taxi.x, SIDEWALK_ROAD_Y, cars.taxi.z);
  vehicles.taxi.rotation.set(0, cars.taxi.rotY, 0);
  vehicles.moto.visible = shot === 1;
  vehicles.moto.position.set(motoState.x, motoState.y, motoState.z);
  vehicles.moto.rotation.set(0, 0, 0);

  if (rig) {
    if (hero.visible) {
      rig.root.visible = true;
      rig.root.position.set(hero.pos[0], hero.pos[1], hero.pos[2]);
      rig.root.rotation.set(0, hero.rotY, 0);
      applyHeroPose(rig, frame, fps, hero.pose, 0);
      if (rig.face) {
        applyFaceExpression(rig.face, frame, fps, hero.face, {
          ...(hero.faceOverrides as Parameters<typeof applyFaceExpression>[4]),
          autoBlink: (hero.faceOverrides.autoBlink as boolean | undefined) ?? true,
        });
      }
    } else {
      rig.root.visible = false;
    }
  }

  return (
    <>
      <color attach="background" args={['#9CC9E8']} />
      <fog attach="fog" args={['#BFE3F2', 12, 32]} />
      <UrbanCamera state={cam} />
      <ambientLight intensity={1.05} color="#E8F1FF" />
      <directionalLight position={[3.5, 7, 5]} intensity={1.3} color="#FFF4D6" />
      <pointLight position={[0.2, 2.0, 3.7]} intensity={22} color="#FFF0D2" distance={10} />
      <primitive object={env.root} />
      <primitive object={vehicles.redCar} />
      <primitive object={vehicles.taxi} />
      <primitive object={vehicles.moto} />
      {rig ? <primitive object={rig.root} /> : null}
    </>
  );
};

export const LabUrbanScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { shot, local } = shotState(frame);

  return (
    <div style={{ width: '100%', height: '100%', backgroundColor: '#9CC9E8', overflow: 'hidden', position: 'relative' }}>
      <ThreeCanvas
        width={1080}
        height={1920}
        camera={{ position: [0, 1.6, 6.35], fov: 44 }}
        gl={{ antialias: false, powerPreference: 'low-power' }}
      >
        <UrbanScene />
      </ThreeCanvas>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 9,
          boxShadow: 'inset 0 0 140px rgba(15, 23, 42, 0.18)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 72,
          left: 72,
          padding: '14px 26px',
          borderRadius: 999,
          background: 'rgba(15, 23, 42, 0.72)',
          color: '#F8FAFC',
          fontFamily: "system-ui, 'DejaVu Sans', sans-serif",
          fontSize: 26,
          fontWeight: 800,
          letterSpacing: 1.5,
          zIndex: 10,
          display: 'flex',
          gap: 14,
          alignItems: 'center',
        }}
      >
        <span style={{ color: '#FDE68A' }}>LAB URBAN</span>
        <span>{SHOT_LABELS[shot]}</span>
        <span style={{ opacity: 0.65, fontWeight: 600 }}>{String(local + 1).padStart(2, '0')}/90</span>
      </div>
    </div>
  );
};
