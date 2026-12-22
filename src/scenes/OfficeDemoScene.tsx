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
import { createOfficeEnvironment } from '../assets/environments/office';
import { applyFaceExpression } from '../assets/expressions';
import { applyHeroPose, createSkinRig, type HeroPose, type HeroRig } from '../assets/hero';
import { createChair } from '../assets/props/officeProps';
import {
  DEMO_FINAL_START_CAMERA,
  DEMO_OFFICE_ACTORS,
  DEMO_OFFICE_SHOTS,
  DEMO_WIDE_CAMERA,
  DEMO_ZOOM_CAMERAS,
  getActiveDemoShot,
  type DemoActorSpec,
  type DemoCameraKey,
} from '../episodes/demoOffice';

type LoadedRigs = Partial<Record<CharacterId, HeroRig>>;

const ACTOR_POSES: Record<CharacterId, HeroPose> = {
  char1: 'sitLean',
  char2: 'shy',
  char3: 'startled',
  char4: 'type',
};

const DEMO_ACTOR_IDS = DEMO_OFFICE_ACTORS.map((a) => a.id);
const DEMO_ACTOR_IDS_KEY = DEMO_ACTOR_IDS.join(',');

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const CameraMove: React.FC = () => {
  const frame = useCurrentFrame();
  const { camera } = useThree();

  const { shot, startFrame } = getActiveDemoShot(DEMO_OFFICE_SHOTS, frame);
  const local = frame - startFrame;

  let from: DemoCameraKey;
  let to: DemoCameraKey;
  let progress: number;

  if (shot.zoomTarget) {
    from = DEMO_WIDE_CAMERA;
    to = DEMO_ZOOM_CAMERAS[shot.zoomTarget];
    progress = interpolate(local, [8, 88], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
  } else {
    from = DEMO_FINAL_START_CAMERA;
    to = DEMO_WIDE_CAMERA;
    progress = interpolate(local, [0, shot.durationInFrames - 8], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    });
  }

  const px = lerp(from.position[0], to.position[0], progress);
  const py = lerp(from.position[1], to.position[1], progress);
  const pz = lerp(from.position[2], to.position[2], progress);
  const lx = lerp(from.lookAt[0], to.lookAt[0], progress);
  const ly = lerp(from.lookAt[1], to.lookAt[1], progress);
  const lz = lerp(from.lookAt[2], to.lookAt[2], progress);
  const fov = lerp(from.fov, to.fov, progress);

  camera.position.set(px, py, pz);
  camera.lookAt(lx, ly, lz);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }

  return null;
};

const useDemoRigs = (idsKey: string): LoadedRigs | null => {
  const [rigs, setRigs] = useState<LoadedRigs | null>(null);

  useEffect(() => {
    const handle = delayRender('Loading demo office skins');
    const loader = new THREE.TextureLoader();
    const loadedTextures: THREE.Texture[] = [];
    const createdRigs: LoadedRigs = {};
    let cancelled = false;

    const uniqueIds = idsKey ? (idsKey.split(',') as CharacterId[]) : [];

    Promise.all(
      uniqueIds.map(
        (id) =>
          new Promise<void>((resolve, reject) => {
            const cfg = CHARACTERS[id];
            loader.load(
              cfg.skinUrl,
              (tex) => {
                loadedTextures.push(tex);
                createdRigs[id] = createSkinRig(tex, cfg.armStyle, cfg.face);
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
          setRigs(createdRigs);
          continueRender(handle);
        }
      })
      .catch((err) => {
        if (!cancelled) cancelRender(err);
      });

    return () => {
      cancelled = true;
      Object.values(createdRigs).forEach((rig) => rig?.dispose());
      loadedTextures.forEach((tex) => tex.dispose());
    };
  }, [idsKey]);

  return rigs;
};

const DemoOfficeBackdrop: React.FC = () => {
  const env = useMemo(() => {
    const office = createOfficeEnvironment();

    // Meja & kursi Rian di sisi kiri ruangan
    office.desk.position.set(-1.15, 0, -1.55);
    office.chair.position.set(-1.15, 0, -2.36);
    office.laptop.position.set(-1.5, 0.95, -1.68);
    office.laptop.rotation.y = 0.22;
    office.mug.position.set(-0.35, 0.95, -1.42);

    // Kursi kedua untuk Kenz
    const kenzChair = createChair('#7C3AED');
    kenzChair.position.set(0.1, 0, -0.55);
    kenzChair.rotation.y = 1.25;
    office.root.add(kenzChair);

    // Lantai & dinding tambahan agar tepi ruangan tidak terlihat di shot wide
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 40),
      new THREE.MeshLambertMaterial({ color: '#E2D4C0' }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.004, 2.4);
    office.root.add(ground);

    const wallExt = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 14),
      new THREE.MeshLambertMaterial({ color: '#F1F5F9' }),
    );
    wallExt.position.set(0, 5.2, -2.72);
    office.root.add(wallExt);

    return office;
  }, []);

  useEffect(() => () => env.dispose(), [env]);

  return <primitive object={env.root} />;
};

const DemoCast: React.FC<{ rigs: LoadedRigs; actors: DemoActorSpec[]; frame: number; fps: number }> = ({
  rigs,
  actors,
  frame,
  fps,
}) => {
  const t = frame / fps;

  for (const actor of actors) {
    const rig = rigs[actor.id];
    if (!rig) continue;

    const idx = DEMO_ACTOR_IDS.indexOf(actor.id);
    applyHeroPose(rig, frame, fps, ACTOR_POSES[actor.id], idx * 0.7);

    if (actor.id === 'char4' && rig.face) {
      // Rian: kelelahan, kelopak mata turun, sesekali menguap/terdiam
      const yawn = Math.pow(Math.max(0, Math.sin(t * 0.9)), 12);
      applyFaceExpression(rig.face, frame, fps, 'sad', {
        eyeScaleY: 0.42 + Math.sin(t * 1.8) * 0.04,
        lookY: -0.35,
        browTilt: 0.32,
        browY: -0.05,
        mouthScaleX: 0.72,
        mouthScaleY: 0.3 + yawn * 0.8,
        autoBlink: true,
        blinkOffset: 0.3,
      });
    } else if (actor.id === 'char1' && rig.face) {
      // Kenz: ekspresi datar cool, mata setengah tertutup, melirik Kairo
      applyFaceExpression(rig.face, frame, fps, 'neutral', {
        blink: 0.34 + Math.sin(t * 1.1) * 0.02,
        browTilt: -0.06,
        lookX: 0.28,
        lookY: -0.02,
        mouthScaleX: 0.95,
        mouthScaleY: 0.26,
        autoBlink: false,
      });
    } else if (actor.id === 'char3' && rig.face) {
      // Kairo: kaget menatap Kenz
      applyFaceExpression(rig.face, frame, fps, 'shock', {
        lookX: -0.25,
        autoBlink: false,
      });
    } else if (actor.id === 'char2' && rig.face) {
      // Kasya: malu/blushing, matanya bergiliran ke Kenz lalu Kairo
      const glance = Math.tanh(Math.sin(t * 2.4) * 3);
      applyFaceExpression(rig.face, frame, fps, 'blush', {
        lookX: glance * 0.9,
        lookY: 0.05,
        blush: 0.95,
        eyeScaleY: 1.05,
        mouthScaleX: 0.5,
        mouthScaleY: 0.55,
        autoBlink: true,
        blinkOffset: 1.1,
      });
      rig.head.rotation.y = glance * 0.14;
    }
  }

  return (
    <>
      {actors.map((actor) => {
        const rig = rigs[actor.id];
        if (!rig) return null;
        return (
          <primitive
            key={actor.id}
            object={rig.root}
            position={[actor.x, 0, actor.z]}
            rotation={[0, actor.rotY, 0]}
          />
        );
      })}
    </>
  );
};

export const OfficeDemoScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const rigs = useDemoRigs(DEMO_ACTOR_IDS_KEY);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor: '#F1F5F9',
        overflow: 'hidden',
      }}
    >
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: DEMO_WIDE_CAMERA.position, fov: DEMO_WIDE_CAMERA.fov }}
        gl={{ antialias: false, powerPreference: 'low-power' }}
      >
        <ambientLight intensity={0.95} />
        <directionalLight position={[4, 7, 5]} intensity={1.0} />

        <DemoOfficeBackdrop />
        <CameraMove />

        {rigs ? <DemoCast rigs={rigs} actors={DEMO_OFFICE_ACTORS} frame={frame} fps={fps} /> : null}
      </ThreeCanvas>
    </div>
  );
};
