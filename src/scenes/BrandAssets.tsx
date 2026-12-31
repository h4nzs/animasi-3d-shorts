import React, { useEffect, useMemo, useState } from 'react';
import { cancelRender, continueRender, delayRender } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CHARACTERS, type CharacterId } from '../assets/characters';
import { applyFaceExpression, type FaceOverrides, type FacePreset } from '../assets/expressions';
import { applyHeroPose, createSkinRig, type HeroPose, type HeroRig } from '../assets/hero';
import { createCampusParkEnvironment } from '../assets/environments/ep02';

export type BrandAssetVariant = 'bannerYT' | 'bannerFB' | 'avatar';

export type BrandAssetProps = {
  variant: BrandAssetVariant;
};

type LoadedRig = {
  id: CharacterId;
  rig: HeroRig;
  texture: THREE.Texture;
};

const POSE_FRAME = 6;
const FPS = 30;

/** Memuat beberapa skin sekaligus dengan satu delayRender. */
function useBrandRigs(ids: CharacterId[]): LoadedRig[] | null {
  const key = ids.join(',');
  const [rigs, setRigs] = useState<LoadedRig[] | null>(null);

  useEffect(() => {
    const handle = delayRender(`Loading brand skins ${key}`);
    const loader = new THREE.TextureLoader();
    const wanted = key.split(',') as CharacterId[];
    const loaded: LoadedRig[] = [];
    let cancelled = false;

    wanted.forEach((id) => {
      const cfg = CHARACTERS[id];
      loader.load(
        cfg.skinUrl,
        (texture) => {
          if (cancelled) {
            texture.dispose();
            return;
          }
          const rig = createSkinRig(texture, cfg.armStyle, cfg.face);
          loaded.push({ id, rig, texture });
          if (loaded.length === wanted.length) {
            setRigs(loaded);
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
      loaded.forEach(({ rig, texture }) => {
        rig.dispose();
        texture.dispose();
      });
    };
  }, [key]);

  return rigs;
}

const FixedCamera: React.FC<{
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
}> = ({ position, lookAt, fov }) => {
  const { camera } = useThree();
  camera.position.set(position[0], position[1], position[2]);
  camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  return null;
};

const ParkBackdrop: React.FC = () => {
  const env = useMemo(() => createCampusParkEnvironment(), []);
  useEffect(() => () => env.dispose(), [env]);
  return <primitive object={env.root} />;
};

type ActorConfig = {
  id: CharacterId;
  position: [number, number, number];
  rotationY: number;
  pose: HeroPose;
  face: FacePreset;
  faceOverrides?: FaceOverrides;
  phaseOffset?: number;
};

const Actor: React.FC<{ rig: HeroRig; config: ActorConfig }> = ({ rig, config }) => {
  const { position, rotationY, pose, face, faceOverrides } = config;
  rig.root.position.set(position[0], position[1], position[2]);
  rig.root.rotation.y = rotationY;
  rig.root.scale.setScalar(1);

  applyHeroPose(rig, POSE_FRAME, FPS, pose, config.phaseOffset ?? 0);
  if (rig.face) {
    applyFaceExpression(rig.face, POSE_FRAME, FPS, face, {
      autoBlink: false,
      ...faceOverrides,
    });
  }
  return <primitive object={rig.root} />;
};

const BrandLights: React.FC = () => (
  <>
    <ambientLight intensity={1.05} />
    <directionalLight position={[4, 6, 5]} intensity={1.15} color="#FFF1D0" />
    <directionalLight position={[-4, 3, -3]} intensity={0.35} color="#BFE3FF" />
  </>
);

/* ------------------------------------------------------------------ */
/* KONFIGURASI PER VARIAN                                              */
/* ------------------------------------------------------------------ */

const BANNER_ACTORS: ActorConfig[] = [
  {
    id: 'char1',
    position: [-1.725, 0, 1.2],
    rotationY: 0.12,
    pose: 'point',
    face: 'smug',
    faceOverrides: { lookX: 0.25, blink: 0.28 },
    phaseOffset: 0.1,
  },
  {
    id: 'char2',
    position: [-0.575, 0, 1.15],
    rotationY: 0.08,
    pose: 'wave',
    face: 'happy',
    faceOverrides: { blink: 0 },
    phaseOffset: 0.2,
  },
  {
    id: 'char3',
    position: [0.575, 0, 1.15],
    rotationY: -0.08,
    pose: 'cheer',
    face: 'happy',
    faceOverrides: { blink: 0 },
    phaseOffset: 0.3,
  },
  {
    id: 'char4',
    position: [1.725, 0, 1.2],
    rotationY: -0.12,
    pose: 'talk',
    face: 'happy',
    faceOverrides: { talk: false, blink: 0, mouthScaleX: 1.1, mouthScaleY: 0.85 },
    phaseOffset: 0.4,
  },
];

type BannerConfig = {
  cameraPos: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  actorScaleX: number;
  titleSize: number;
  titleTop: number;
  taglineSize: number;
  taglineTop: number;
};

const YT_CONFIG: BannerConfig = {
  cameraPos: [0, 1.576, 8.59],
  lookAt: [0, 1.576, 1.2],
  fov: 32,
  actorScaleX: 0.95,
  titleSize: 114,
  titleTop: 758,
  taglineSize: 30,
  taglineTop: 873,
};

const FB_CONFIG: BannerConfig = {
  cameraPos: [0, 1.158, 8.2],
  lookAt: [0, 1.158, 1.2],
  fov: 21,
  actorScaleX: 0.95,
  titleSize: 92,
  titleTop: 344,
  taglineSize: 23,
  taglineTop: 446,
};

const BannerText: React.FC<{ config: BannerConfig; compact?: boolean }> = ({ config, compact }) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      right: 0,
      top: 0,
      bottom: 0,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      pointerEvents: 'none',
      fontFamily: 'Arial, Helvetica, sans-serif',
    }}
  >
    <div
      style={{
        position: 'absolute',
        top: config.titleTop,
        fontWeight: 900,
        fontSize: config.titleSize,
        lineHeight: 0.95,
        letterSpacing: -2,
        color: '#FFFFFF',
        WebkitTextStroke: compact ? '3px #0E3B63' : '4px #0E3B63',
        paintOrder: 'stroke fill',
        textShadow: '0 6px 0 rgba(9, 38, 66, 0.45)',
        whiteSpace: 'nowrap',
      }}
    >
      Voxtion<span style={{ color: '#FFD166' }}>Lab</span>
    </div>
    <div
      style={{
        position: 'absolute',
        top: config.taglineTop,
        fontSize: config.taglineSize,
        fontWeight: 700,
        letterSpacing: 1.5,
        color: '#FFFFFF',
        backgroundColor: 'rgba(12, 47, 78, 0.88)',
        padding: compact ? '6px 22px' : '9px 28px',
        borderRadius: 999,
        whiteSpace: 'nowrap',
      }}
    >
      3D Animated Stories &amp; Shorts
    </div>
  </div>
);

const BannerScene: React.FC<{ variant: 'bannerYT' | 'bannerFB' }> = ({ variant }) => {
  const isYT = variant === 'bannerYT';
  const config = isYT ? YT_CONFIG : FB_CONFIG;
  const rigs = useBrandRigs(['char1', 'char2', 'char3', 'char4']);
  const rigById = useMemo(() => {
    const map = new Map<CharacterId, HeroRig>();
    rigs?.forEach(({ id, rig }) => map.set(id, rig));
    return map;
  }, [rigs]);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        background: 'linear-gradient(180deg, #69C4FF 0%, #B9E6FF 42%, #FFF2D4 100%)',
      }}
    >
      <ThreeCanvas
        width={isYT ? 2560 : 1640}
        height={isYT ? 1440 : 624}
        camera={{ position: config.cameraPos, fov: config.fov }}
        gl={{ antialias: false, powerPreference: 'low-power' }}
      >
        <FixedCamera position={config.cameraPos} lookAt={config.lookAt} fov={config.fov} />
        <BrandLights />
        <ParkBackdrop />
        {BANNER_ACTORS.map((actor) => {
          const rig = rigById.get(actor.id);
          if (!rig) return null;
          const scaled: ActorConfig = {
            ...actor,
            position: [actor.position[0] * config.actorScaleX, actor.position[1], actor.position[2]],
          };
          return <Actor key={actor.id} rig={rig} config={scaled} />;
        })}
      </ThreeCanvas>
      <BannerText config={config} compact={!isYT} />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* AVATAR                                                              */
/* ------------------------------------------------------------------ */

const AVATAR_ACTOR: ActorConfig = {
  id: 'char1',
  position: [0, 0, 0],
  rotationY: 0.1,
  pose: 'talk',
  face: 'happy',
  faceOverrides: { talk: false, blink: 0, mouthScaleX: 1.2, mouthScaleY: 0.95, lookX: 0, lookY: 0.05 },
};

const AvatarScene: React.FC = () => {
  const rigs = useBrandRigs(['char1']);
  const rig = rigs?.[0]?.rig ?? null;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        background: 'linear-gradient(140deg, #FFD166 0%, #FFAA3C 52%, #FF7B54 100%)',
      }}
    >
      {/* Aksen geometris ringan di belakang karakter (tanpa blur). */}
      <div
        style={{
          position: 'absolute',
          width: 760,
          height: 760,
          borderRadius: '50%',
          left: 160,
          top: 150,
          background: 'rgba(255, 255, 255, 0.16)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 360,
          height: 360,
          borderRadius: '50%',
          left: -90,
          top: -70,
          background: 'rgba(255, 255, 255, 0.14)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 280,
          height: 280,
          borderRadius: '50%',
          right: -60,
          bottom: -50,
          background: 'rgba(14, 59, 99, 0.10)',
        }}
      />
      <ThreeCanvas
        width={1080}
        height={1080}
        camera={{ position: [0, 1.635, 2.45], fov: 27 }}
        gl={{ antialias: false, powerPreference: 'low-power' }}
      >
        <FixedCamera position={[0, 1.635, 2.45]} lookAt={[0, 1.635, 0]} fov={27} />
        <BrandLights />
        {rig ? <Actor rig={rig} config={AVATAR_ACTOR} /> : null}
      </ThreeCanvas>
    </div>
  );
};

export const BrandAssetScene: React.FC<BrandAssetProps> = ({ variant }) => {
  if (variant === 'avatar') return <AvatarScene />;
  return <BannerScene variant={variant} />;
};
