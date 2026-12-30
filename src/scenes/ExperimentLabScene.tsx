import React, { useEffect, useMemo, useState } from 'react';
import { cancelRender, continueRender, delayRender, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CHARACTERS, type CharacterId } from '../assets/characters';
import { applyFaceExpression, type FacePreset } from '../assets/expressions';
import { applyHeroPose, createSkinRig, type HeroPose, type HeroRig } from '../assets/hero';
import { createChair, createDesk } from '../assets/props/officeProps';
import {
  createBed,
  createCardboardBox,
  createCoffeeMachine,
  createFloorLamp,
  createNeonSign,
  createPhone,
  createPizzaBox,
  createCar,
  createMotorcycle,
  createRedButton,
  createSofa,
  createWallClock,
  disposeGroup,
} from '../assets/props/extraProps';
import {
  createBackpack,
  createBicycle,
  createBouquet,
  createGiftBox,
  createMapBoard,
  createRouteMap,
} from '../assets/props/storyProps';
import {
  createCafeEnvironment,
  createCozyRoomEnvironment,
  createNightStreetEnvironment,
  createSidewalkEnvironment,
} from '../assets/environments/extra';
import { createLibraryEnvironment } from '../assets/environments/library';

export type LabProps = {
  kind: 'env' | 'prop' | 'pose';
  variant: string;
  characterId: CharacterId;
  pose: HeroPose;
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const LabCamera: React.FC<{
  fromPos: [number, number, number];
  toPos: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
}> = ({ fromPos, toPos, lookAt, fov }) => {
  const frame = useCurrentFrame();
  const { camera } = useThree();
  const p = interpolate(frame, [0, 45], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  camera.position.set(lerp(fromPos[0], toPos[0], p), lerp(fromPos[1], toPos[1], p), lerp(fromPos[2], toPos[2], p));
  camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  return null;
};

function useLabRig(id: CharacterId): HeroRig | null {
  const [rig, setRig] = useState<HeroRig | null>(null);

  useEffect(() => {
    const handle = delayRender('Loading lab skin');
    const loader = new THREE.TextureLoader();
    let tex: THREE.Texture | null = null;
    let created: HeroRig | null = null;
    let cancelled = false;

    loader.load(
      CHARACTERS[id].skinUrl,
      (loaded) => {
        if (cancelled) {
          loaded.dispose();
          return;
        }
        tex = loaded;
        created = createSkinRig(loaded, CHARACTERS[id].armStyle, CHARACTERS[id].face);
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
  }, [id]);

  return rig;
}

const ENV_PRESETS: Record<
  string,
  {
    bg: string;
    ambient: number;
    dir: number;
    dirColor: string;
    rim?: { color: string; pos: [number, number, number]; intensity: number };
    charPos: [number, number, number];
    charRotY: number;
    pose: HeroPose;
    camFrom: [number, number, number];
    camTo: [number, number, number];
    lookAt: [number, number, number];
    fov: number;
  }
> = {
  cozyRoom: {
    bg: '#2A1B12',
    ambient: 0.75,
    dir: 0.85,
    dirColor: '#FFD9A0',
    rim: { color: '#FDE68A', pos: [1.05, 1.7, 0.55], intensity: 12 },
    charPos: [-0.35, 0, 0.2],
    charRotY: 0.08,
    pose: 'shy',
    camFrom: [0.25, 1.55, 5.6],
    camTo: [0.25, 1.55, 5.35],
    lookAt: [0.1, 1.1, -1.1],
    fov: 44,
  },
  nightStreet: {
    bg: '#0B1120',
    ambient: 0.8,
    dir: 0.9,
    dirColor: '#BFDBFE',
    rim: { color: '#C7D2FE', pos: [0.4, 1.8, 3.0], intensity: 18 },
    charPos: [0.15, 0, 0.45],
    charRotY: -0.12,
    pose: 'startled',
    camFrom: [0.35, 1.5, 6.2],
    camTo: [0.35, 1.5, 5.95],
    lookAt: [0.05, 1.1, -1.7],
    fov: 46,
  },
  sidewalk: {
    bg: '#9CC9E8',
    ambient: 0.82,
    dir: 1.1,
    dirColor: '#FFF4D6',
    rim: { color: '#FFE8C2', pos: [0.5, 2.4, 3.2], intensity: 9 },
    charPos: [-0.45, 0, 0.55],
    charRotY: 0.25,
    pose: 'walk',
    camFrom: [0.1, 1.62, 6.5],
    camTo: [0.1, 1.52, 6.2],
    lookAt: [0, 1.15, -1.5],
    fov: 44,
  },
  cafe: {
    bg: '#2B1B12',
    ambient: 0.75,
    dir: 0.8,
    dirColor: '#FDE68A',
    rim: { color: '#FDE68A', pos: [0.5, 1.9, 2.8], intensity: 12 },
    charPos: [0.55, 0, 0.45],
    charRotY: -0.2,
    pose: 'wave',
    camFrom: [0.5, 1.55, 6.1],
    camTo: [0.5, 1.55, 5.85],
    lookAt: [0.35, 1.1, -1.4],
    fov: 44,
  },
  library: {
    bg: '#1C120C',
    ambient: 0.82,
    dir: 0.85,
    dirColor: '#FFE2B8',
    rim: { color: '#FDE68A', pos: [-0.4, 2.0, 2.6], intensity: 14 },
    charPos: [-0.25, 0, 0.55],
    charRotY: 0.12,
    pose: 'think',
    camFrom: [0.4, 1.58, 5.55],
    camTo: [0.3, 1.5, 5.2],
    lookAt: [0.22, 1.1, -1.0],
    fov: 48,
  },
};

const EnvWorld: React.FC<{ variant: string; characterId: CharacterId; frame: number; fps: number }> = ({
  variant,
  characterId,
  frame,
  fps,
}) => {
  const rig = useLabRig(characterId);
  const env = useMemo(() => {
    if (variant === 'nightStreet') return createNightStreetEnvironment();
    if (variant === 'sidewalk') return createSidewalkEnvironment();
    if (variant === 'cafe') return createCafeEnvironment();
    if (variant === 'library') return createLibraryEnvironment();
    return createCozyRoomEnvironment();
  }, [variant]);

  useEffect(() => () => env.dispose(), [env]);

  const preset = ENV_PRESETS[variant] ?? ENV_PRESETS.cozyRoom;

  // Pose diterapkan sinkron saat render (bukan useEffect) agar still headless tidak menangkap pose netral.
  if (rig) {
    applyHeroPose(rig, frame, fps, preset.pose, 0);
    if (rig.face) {
      const face: FacePreset = preset.pose === 'startled' ? 'shock' : 'blush';
      applyFaceExpression(rig.face, frame, fps, face, { autoBlink: true });
    }
  }

  return (
    <>
      <LabCamera fromPos={preset.camFrom} toPos={preset.camTo} lookAt={preset.lookAt} fov={preset.fov} />
      <ambientLight intensity={preset.ambient} />
      <directionalLight position={[3, 6, 5]} intensity={preset.dir} color={preset.dirColor} />
      {preset.rim ? (
        <pointLight position={preset.rim.pos} intensity={preset.rim.intensity} color={preset.rim.color} distance={7} />
      ) : null}
      <primitive object={env.root} />
      {rig ? (
        <primitive
          object={rig.root}
          position={[preset.charPos[0], preset.charPos[1], preset.charPos[2]]}
          rotation={[0, preset.charRotY, 0]}
        />
      ) : null}
    </>
  );
};

const PropWorld: React.FC<{ variant: string }> = ({ variant }) => {
  const world = useMemo(() => {
    const g = new THREE.Group();
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), new THREE.MeshLambertMaterial({ color: '#E7E5E4' }));
    wall.position.set(0, 3, -2.2);
    const floor = new THREE.Mesh(new THREE.BoxGeometry(12, 0.1, 8), new THREE.MeshLambertMaterial({ color: '#D6D3D1' }));
    floor.position.set(0, -0.05, 1.0);
    g.add(wall, floor);

    if (variant === 'map') {
      const map = createRouteMap();
      map.position.set(-0.25, 0.32, 0.35);
      map.rotation.y = 0.08;
      // meja kecil untuk memamerkan peta
      const table = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 1.05), new THREE.MeshLambertMaterial({ color: '#8B5A2B' }));
      table.position.set(-0.25, 0.29, 0.35);
      const legGeo = new THREE.BoxGeometry(0.08, 0.3, 0.08);
      const legMat = new THREE.MeshLambertMaterial({ color: '#5C341C' });
      [
        [-0.88, -0.08],
        [0.38, -0.08],
        [-0.88, 0.78],
        [0.38, 0.78],
      ].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(legGeo, legMat);
        leg.position.set(lx, 0.14, lz);
        g.add(leg);
      });
      const board = createMapBoard();
      board.position.set(0.98, 0.0, -1.35);
      board.rotation.y = -0.28;
      board.scale.setScalar(0.95);
      const bike = createBicycle('#0EA5E9');
      bike.position.set(-1.35, 0, -0.75);
      bike.rotation.y = 0.72;
      bike.scale.setScalar(0.72);
      g.add(table, map, board, bike);
      g.userData.cam = { pos: [0, 1.35, 4.7], look: [0.05, 0.82, -0.15], fov: 42 };
    } else if (variant === 'story') {
      const bouquet = createBouquet();
      bouquet.position.set(-0.6, 0, -0.45);
      bouquet.scale.setScalar(0.95);
      const backpack = createBackpack('#B45309');
      backpack.position.set(0.0, 0, -0.55);
      backpack.rotation.y = -0.18;
      const gift = createGiftBox('#EF4444', '#FDE68A');
      gift.position.set(0.62, 0, -0.25);
      gift.rotation.y = 0.3;
      g.add(bouquet, backpack, gift);
      g.userData.cam = { pos: [0, 1.05, 3.2], look: [0, 0.36, -0.42], fov: 38 };
    } else if (variant === 'vehicle') {
      const car = createCar('#EF4444');
      car.position.set(-0.95, 0, -0.85);
      car.rotation.y = 0.5;
      const taxi = createCar('#FACC15', { taxi: true });
      taxi.position.set(0.92, 0, -1.25);
      taxi.rotation.y = 2.55;
      const moto = createMotorcycle('#22C55E', { deliveryBox: true });
      moto.position.set(0.25, 0, 0.85);
      moto.rotation.y = 0.55;
      g.add(car, taxi, moto);
      g.userData.cam = { pos: [0, 2.0, 7.0], look: [0, 0.55, -0.35], fov: 42 };
    } else if (variant === 'furniture') {
      const bed = createBed();
      bed.position.set(-0.75, 0, -0.9);
      bed.rotation.y = 0.35;
      bed.scale.setScalar(0.9);
      const sofa = createSofa('#7C3AED');
      sofa.position.set(0.95, 0, 0.85);
      sofa.rotation.y = -0.55;
      sofa.scale.setScalar(0.85);
      const lamp = createFloorLamp();
      lamp.position.set(0.1, 0, -1.35);
      const clock = createWallClock();
      clock.position.set(0.9, 2.45, -2.14);
      const neon = createNeonSign();
      neon.position.set(-0.55, 2.3, -2.14);
      neon.scale.setScalar(0.85);
      g.add(bed, sofa, lamp, clock, neon);
      g.userData.cam = { pos: [0, 1.45, 6.3], look: [0, 1.05, -0.2], fov: 42 };
    } else {
      const phone = createPhone();
      phone.position.set(-0.95, 0, -0.75);
      const cardboard = createCardboardBox();
      cardboard.position.set(0.0, 0, -0.85);
      cardboard.scale.setScalar(0.9);
      const machine = createCoffeeMachine();
      machine.position.set(0.95, 0, -0.7);
      machine.rotation.y = -0.1;
      const button = createRedButton();
      button.position.set(-0.65, 0, 0.45);
      const pizza = createPizzaBox();
      pizza.position.set(0.55, 0, 0.45);
      pizza.rotation.y = 0.15;
      g.add(button, pizza, phone, cardboard, machine);
      g.userData.cam = { pos: [0, 1.55, 5.8], look: [0, 0.55, -0.1], fov: 44 };
    }
    return g;
  }, [variant]);

  useEffect(() => () => disposeGroup(world), [world]);

  const cam = world.userData.cam as { pos: [number, number, number]; look: [number, number, number]; fov: number };
  const toPos: [number, number, number] = [cam.pos[0], cam.pos[1], cam.pos[2] - 0.25];

  return (
    <>
      <LabCamera fromPos={cam.pos} toPos={toPos} lookAt={cam.look} fov={cam.fov} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[3, 6, 6]} intensity={0.85} />
      <primitive object={world} />
    </>
  );
};

const SEATED: HeroPose[] = ['sit', 'sitLean', 'type', 'slump', 'facepalm'];

const PoseWorld: React.FC<{ characterId: CharacterId; pose: HeroPose; frame: number; fps: number }> = ({
  characterId,
  pose,
  frame,
  fps,
}) => {
  const rig = useLabRig(characterId);
  const furniture = useMemo(() => {
    const g = new THREE.Group();
    const floor = new THREE.Mesh(new THREE.BoxGeometry(10, 0.1, 10), new THREE.MeshLambertMaterial({ color: '#E7D8C3' }));
    floor.position.y = -0.05;
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), new THREE.MeshLambertMaterial({ color: '#F5EFE6' }));
    wall.position.set(0, 3, -1.9);
    g.add(floor, wall);
    if (SEATED.includes(pose)) {
      const chair = createChair('#2563EB');
      chair.position.set(0, 0, -0.22);
      g.add(chair);
    }
    if (pose === 'slump') {
      const desk = createDesk();
      desk.position.set(0, 0, 0.52);
      g.add(desk);
    }
    return g;
  }, [pose]);

  useEffect(
    () => () => {
      furniture.traverse((obj) => {
        if (obj instanceof THREE.Mesh) obj.geometry.dispose();
      });
    },
    [furniture],
  );

  // Pose diterapkan sinkron saat render; useEffect bisa terlewat oleh screenshot still headless.
  if (rig) {
    applyHeroPose(rig, frame, fps, pose, 0);
    if (rig.face) {
      const preset: FacePreset =
        pose === 'slump' ? 'sad' : pose === 'cheer' ? 'happy' : pose === 'panic' ? 'shock' : pose === 'facepalm' ? 'sad' : 'neutral';
      applyFaceExpression(rig.face, frame, fps, preset, { autoBlink: true });
    }
  }

  const isSlump = pose === 'slump';
  return (
    <>
      {isSlump ? (
        <LabCamera fromPos={[1.5, 1.45, 4.9]} toPos={[1.4, 1.45, 4.7]} lookAt={[0, 0.9, 0.25]} fov={36} />
      ) : (
        <LabCamera fromPos={[0.15, 1.35, 5.0]} toPos={[0.15, 1.35, 4.75]} lookAt={[0, 0.98, 0.05]} fov={36} />
      )}
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 6, 5]} intensity={0.9} />
      <primitive object={furniture} />
      {rig ? <primitive object={rig.root} position={[0, 0, 0]} /> : null}
    </>
  );
};

export const ExperimentLabScene: React.FC<LabProps> = ({ kind, variant, characterId, pose }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const preset = ENV_PRESETS[variant];
  const bg = kind === 'env' ? (preset?.bg ?? '#1E293B') : kind === 'prop' ? '#E7E5E4' : '#F5EFE6';

  return (
    <div style={{ width: '100%', height: '100%', backgroundColor: bg, overflow: 'hidden' }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [0, 1.4, 5.5], fov: 40 }}
        gl={{ antialias: false, powerPreference: 'low-power' }}
      >
        {kind === 'env' ? <EnvWorld variant={variant} characterId={characterId} frame={frame} fps={fps} /> : null}
        {kind === 'prop' ? <PropWorld variant={variant} /> : null}
        {kind === 'pose' ? <PoseWorld characterId={characterId} pose={pose} frame={frame} fps={fps} /> : null}
      </ThreeCanvas>
    </div>
  );
};
