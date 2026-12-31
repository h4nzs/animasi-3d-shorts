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
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CHARACTERS } from '../assets/characters';
import { applyHeroPose, createSkinRig, type HeroRig } from '../assets/hero';
import { createSkyEnvironment } from '../assets/environments/clip01';
import {
  createCockpitFrame,
  createExplosion,
  createFighterJet,
  setJetFlames,
  updateExplosion,
} from '../assets/props/clip01Props';
import { Captions } from '../components/Captions';
import {
  CLIP01_AMBIENT,
  CLIP01_AUDIO,
  CLIP01_CAPTIONS,
  CLIP01_DURATION,
  CLIP01_OVERLAY,
  CLIP01_SFX,
  CLIP01_SHOTS,
} from '../episodes/clip01';

type Vec3 = [number, number, number];
type CameraState = { position: Vec3; lookAt: Vec3; fov: number };

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

function usePilotRig(): HeroRig | null {
  const [rig, setRig] = useState<HeroRig | null>(null);

  useEffect(() => {
    const handle = delayRender('Loading Clip01 pilot skin');
    const loader = new THREE.TextureLoader();
    let tex: THREE.Texture | null = null;
    let created: HeroRig | null = null;
    let cancelled = false;

    loader.load(
      CHARACTERS.char19.skinUrl,
      (loaded) => {
        if (cancelled) {
          loaded.dispose();
          return;
        }
        tex = loaded;
        created = createSkinRig(loaded, CHARACTERS.char19.armStyle, CHARACTERS.char19.face);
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

function getCamera(frame: number): CameraState {
  const shot = CLIP01_SHOTS.find((s) => frame >= s.start && frame < s.end) ?? CLIP01_SHOTS[CLIP01_SHOTS.length - 1];

  if (shot.id === 'intro') {
    const sway = Math.sin(frame * 0.045);
    return {
      position: [0.55 + sway * 0.02, 1.52 + Math.sin(frame * 0.06) * 0.012, 2.95],
      lookAt: [0.02, 1.38, 0.08],
      fov: 37,
    };
  }
  if (shot.id === 'chase') {
    const t = interpolate(frame, [shot.start, shot.end - 1], [0, 1], clamp);
    return {
      position: [0, lerp(2.42, 2.2, t), lerp(6.55, 6.1, t)],
      lookAt: [0, 0.02, -1.2],
      fov: 42,
    };
  }
  if (shot.id === 'impact') {
    const local = frame - shot.start;
    const amp = Math.max(0, 1 - local / 52) * 0.2;
    return {
      position: [
        Math.sin(frame * 3.1) * amp,
        1.85 + Math.cos(frame * 2.7) * amp * 0.7,
        7.1,
      ],
      lookAt: [0, 0.02 + Math.sin(frame * 2.3) * amp * 0.5, -0.85],
      fov: 44,
    };
  }

  // aftermath
  const t = interpolate(frame, [shot.start, shot.end - 1], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });
  return {
    position: lerp3([0.48, 2.15, 7.05], [0, 2.32, 6.0], t),
    lookAt: lerp3([0.06, 0.08, -0.65], [0, 0.18, -0.05], t),
    fov: lerp(44, 41, t),
  };
}

const ClipCamera: React.FC<{ state: CameraState }> = ({ state }) => {
  const { camera } = useThree();
  camera.position.set(state.position[0], state.position[1], state.position[2]);
  camera.lookAt(state.lookAt[0], state.lookAt[1], state.lookAt[2]);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = state.fov;
    camera.updateProjectionMatrix();
  }
  return null;
};

const Clip01World: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rig = usePilotRig();

  const sky = useMemo(() => createSkyEnvironment(), []);
  const cockpit = useMemo(() => createCockpitFrame('#DC2626', '#F8FAFC'), []);
  const heroJet = useMemo(
    () => createFighterJet({ body: '#DC2626', accent: '#F8FAFC', glass: '#38BDF8' }),
    [],
  );
  const chaseJet = useMemo(
    () => createFighterJet({ body: '#2563EB', accent: '#F8FAFC', glass: '#7DD3FC' }),
    [],
  );
  const targetJet = useMemo(
    () => createFighterJet({ body: '#475569', accent: '#F59E0B', glass: '#93C5FD' }),
    [],
  );
  const explosion = useMemo(() => createExplosion(), []);

  useEffect(() => () => sky.dispose(), [sky]);
  useEffect(() => () => cockpit.dispose(), [cockpit]);
  useEffect(() => () => heroJet.dispose(), [heroJet]);
  useEffect(() => () => chaseJet.dispose(), [chaseJet]);
  useEffect(() => () => targetJet.dispose(), [targetJet]);
  useEffect(() => () => explosion.dispose(), [explosion]);

  const shot =
    CLIP01_SHOTS.find((s) => frame >= s.start && frame < s.end) ??
    CLIP01_SHOTS[CLIP01_SHOTS.length - 1];
  const cam = getCamera(frame);
  const isPilotShot = shot.id === 'intro';

  // Pilot close-up (shot intro & allahu)
  cockpit.group.visible = isPilotShot;
  if (rig) {
    rig.root.visible = isPilotShot;
    if (isPilotShot) {
      rig.root.position.set(0, -0.15, 0.05);
      rig.root.rotation.set(0, 0.16, 0);
      applyHeroPose(rig, frame, fps, 'drive', 0);
    }
  }

  // Jet eksternal
  heroJet.group.visible = false;
  chaseJet.group.visible = false;
  targetJet.group.visible = false;
  heroJet.group.position.set(0, 0, 0);
  heroJet.group.rotation.set(0, 0, 0);
  chaseJet.group.position.set(0, 0, 0);
  chaseJet.group.rotation.set(0, 0, 0);
  targetJet.group.position.set(0, 0, 0);
  targetJet.group.rotation.set(0, 0, 0);

  if (shot.id === 'chase') {
    const t = interpolate(frame, [shot.start, shot.end - 1], [0, 1], clamp);

    // Jet pengejar (biru) di foreground, tetap mengejar target.
    const bobC = Math.sin(frame * 0.13) * 0.035;
    chaseJet.group.visible = true;
    chaseJet.group.scale.setScalar(0.62);
    chaseJet.group.position.set(0.06 + Math.sin(frame * 0.07) * 0.04, -0.4 + bobC, 0.85);
    chaseJet.group.rotation.set(-0.02, 0, Math.sin(frame * 0.08) * 0.14);
    setJetFlames(chaseJet.flames, 0.95, frame);

    // Jet target (abu-abu oranye) di depan.
    const bobT = Math.sin(frame * 0.11 + 1.3) * 0.045;
    targetJet.group.visible = true;
    targetJet.group.scale.setScalar(0.72);
    targetJet.group.position.set(
      lerp(-0.12, 0.02, t),
      0.3 + bobT,
      lerp(-2.2, -2.75, t),
    );
    targetJet.group.rotation.set(0.02, 0, lerp(-0.12, -0.22, t) + Math.sin(frame * 0.09) * 0.05);
    setJetFlames(targetJet.flames, 0.9, frame);

    // Jet ketiga (merah, pilot "ALLAH AKBAR") tiba-tiba melesat dari bawah-belakang
    // dan menabrak target tepat di akhir shot (frame 180).
    const arriveFrame = CLIP01_OVERLAY.allahuStart;
    if (frame >= arriveFrame) {
      const p = Math.pow(
        interpolate(frame, [arriveFrame, shot.end - 1], [0, 1], clamp),
        1.55,
      );
      heroJet.group.visible = true;
      heroJet.group.scale.setScalar(lerp(0.3, 0.72, p));
      heroJet.group.position.set(
        lerp(1.55, 0.02, p),
        lerp(-2.25, 0.28, p),
        lerp(2.4, -2.25, p),
      );
      heroJet.group.rotation.set(
        lerp(-0.25, 0.02, p),
        lerp(-0.35, 0, p),
        lerp(0.5, -0.08, p),
      );
      setJetFlames(heroJet.flames, 1, frame);
    }
  } else if (shot.id === 'impact') {
    const local = frame - shot.start;

    // Jet merah penabrak melesat melewati ledakan lalu keluar miring ke kanan.
    heroJet.group.visible = true;
    heroJet.group.scale.setScalar(0.62);
    if (local < 12) {
      const p = interpolate(local, [0, 11], [0, 1], clamp);
      heroJet.group.position.set(lerp(0.02, 0.06, p), -0.3 + p * 0.12, lerp(0.95, -1.1, p));
      heroJet.group.rotation.set(0.05 * p, 0, 0);
    } else {
      const p = interpolate(local, [12, 47], [0, 1], clamp);
      heroJet.group.position.set(lerp(0.06, 1.22, p), lerp(-0.18, -0.08, p), lerp(-1.1, 0.32, p));
      heroJet.group.rotation.set(0.38 * p, -0.2 * p, -0.62 * p);
    }
    setJetFlames(heroJet.flames, 1, frame);

    // Jet target terlihat sesaat sebelum/ketika tertabrak lalu tersingkir.
    if (local < 12) {
      targetJet.group.visible = true;
      targetJet.group.scale.setScalar(0.72);
      const p = interpolate(local, [0, 11], [0, 1], clamp);
      targetJet.group.position.set(-0.12 - p * 0.35, 0.12 + p * 0.15, -1.35 - p * 0.2);
      targetJet.group.rotation.set(p * 0.9, p * 0.6, p * 1.4);
      setJetFlames(targetJet.flames, 0.65, frame);
    }
  } else if (shot.id === 'aftermath') {
    heroJet.group.visible = true;
    const scale = interpolate(frame, [228, 310, 360], [0.59, 0.62, 0.66], clamp);
    heroJet.group.scale.setScalar(scale);
    heroJet.group.position.set(
      interpolate(frame, [228, 275, 310, 360], [1.22, 0.72, 0.12, 0], clamp),
      interpolate(frame, [228, 275, 310, 360], [-0.08, 0.35, 0.47, 0.42], clamp),
      interpolate(frame, [228, 275, 310, 360], [0.32, 0.28, 0.45, 0.65], clamp),
    );
    heroJet.group.rotation.set(
      interpolate(frame, [228, 275, 310, 360], [0.38, 0.16, 0, -0.04], clamp),
      0,
      interpolate(frame, [228, 275, 310, 360], [-0.62, -0.3, 0.07, 0], clamp),
    );
    setJetFlames(heroJet.flames, 0.78, frame);
  }

  // Ledakan + asap bertahan sampai frame 290.
  explosion.group.position.set(0, 0.08, -1.15);
  explosion.group.scale.setScalar(0.82);
  if (frame >= CLIP01_OVERLAY.flashStart && frame <= 290) {
    updateExplosion(explosion.group, (frame - CLIP01_OVERLAY.flashStart) / 110);
  } else {
    updateExplosion(explosion.group, -1);
  }

  return (
    <>
      <color attach="background" args={['#4EA8E8']} />
      <fog attach="fog" args={['#9AD4F5', 22, 70]} />
      <ClipCamera state={cam} />
      <ambientLight intensity={0.95} color="#EFF6FF" />
      <hemisphereLight args={['#BFE6FF', '#3B82F6', 0.4]} />
      <directionalLight position={[4, 8, 6]} intensity={1.35} color="#FFF7D6" />
      <pointLight position={[0.4, 2.1, 2.4]} intensity={5} distance={6.5} color="#FFE8C2" />

      <primitive object={sky.root} />
      <primitive object={cockpit.group} />
      <primitive object={chaseJet.group} />
      <primitive object={heroJet.group} />
      <primitive object={targetJet.group} />
      <primitive object={explosion.group} />
      {rig ? <primitive object={rig.root} /> : null}
    </>
  );
};

const FlashOverlay: React.FC<{ frame: number }> = ({ frame }) => {
  const opacity = interpolate(
    frame,
    [CLIP01_OVERLAY.flashStart, CLIP01_OVERLAY.flashStart + 2, CLIP01_OVERLAY.flashEnd],
    [0, 0.88, 0],
    clamp,
  );
  if (opacity <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#FFF7ED',
        opacity,
        zIndex: 15,
        pointerEvents: 'none',
      }}
    />
  );
};

const AllahuOverlay: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  if (frame < CLIP01_OVERLAY.allahuStart || frame >= CLIP01_OVERLAY.allahuEnd) return null;
  const local = frame - CLIP01_OVERLAY.allahuStart;
  const pop = spring({
    frame: local,
    fps,
    config: { damping: 11, stiffness: 190, mass: 0.6 },
  });
  const scale = interpolate(pop, [0, 1], [0.5, 1]);
  const rotate = interpolate(pop, [0, 1], [-9, -3]);
  const opacity = interpolate(local, [0, 3], [0, 1], clamp);
  return (
    <div
      style={{
        position: 'absolute',
        top: 470,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 14,
        pointerEvents: 'none',
        opacity,
      }}
    >
      <div
        style={{
          transform: `scale(${scale}) rotate(${rotate}deg)`,
          color: '#FB923C',
          fontFamily: "'Arial Black', Impact, system-ui, sans-serif",
          fontWeight: 900,
          fontSize: 122,
          lineHeight: 1,
          letterSpacing: 1,
          whiteSpace: 'nowrap',
          WebkitTextStroke: '6px #7C2D12',
          paintOrder: 'stroke fill',
          textShadow: '0 8px 0 #7C2D12',
        }}
      >
        ALLAH AKBAR
      </div>
    </div>
  );
};

export const Clip01Scene: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: '#4EA8E8', overflow: 'hidden' }}>
      <ThreeCanvas
        width={1080}
        height={1920}
        camera={{ position: [0.55, 1.47, 2.62], fov: 37 }}
        gl={{ antialias: false, powerPreference: 'low-power' }}
      >
        <Clip01World />
      </ThreeCanvas>

      <AllahuOverlay frame={frame} />
      <FlashOverlay frame={frame} />
      <Captions items={CLIP01_CAPTIONS} placement="bottom" />

      <Audio src={staticFile(CLIP01_AUDIO)} volume={1} />
      <Audio src={staticFile(CLIP01_AMBIENT.file)} loop volume={CLIP01_AMBIENT.volume} />
      {CLIP01_SFX.map((cue) => (
        <Sequence key={cue.file} from={cue.from} durationInFrames={cue.durationInFrames}>
          <Audio src={staticFile(cue.file)} volume={cue.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export { CLIP01_DURATION };
