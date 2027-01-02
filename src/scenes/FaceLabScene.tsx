import React, { useEffect, useState } from 'react';
import { cancelRender, continueRender, delayRender } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CHARACTERS, type CharacterId } from '../assets/characters';
import {
  applyFaceExpression,
  type FaceOverrides,
  type FacePreset,
} from '../assets/expressions';
import { applyHeroPose, createSkinRig, type HeroRig } from '../assets/hero';

export type FaceLabCell = {
  label: string;
  preset: FacePreset;
  overrides?: FaceOverrides;
};

export type FaceLabProps = {
  characterId: CharacterId;
  cells?: FaceLabCell[];
};

const LAB_FRAME = 6;
const LAB_FPS = 30;
const CAMERA_POS: [number, number, number] = [0, 1.75, 5];
const LOOK_AT: [number, number, number] = [0, 1.75, 0];
const CAMERA_FOV = 24;
const COLS = 4;
const CELL_X = 0.9;
const ROW_GAP = 1.1;

const PRESET_CELLS: FaceLabCell[] = [
  { label: 'neutral', preset: 'neutral' },
  { label: 'happy', preset: 'happy' },
  { label: 'talk', preset: 'talk' },
  { label: 'shock', preset: 'shock' },
  { label: 'angry', preset: 'angry' },
  { label: 'sad', preset: 'sad' },
  { label: 'smug', preset: 'smug' },
  { label: 'blush', preset: 'blush' },
];

const useFaceRigs = (id: CharacterId, count: number): HeroRig[] | null => {
  const [rigs, setRigs] = useState<HeroRig[] | null>(null);

  useEffect(() => {
    const handle = delayRender(`Loading facelab skin ${id}`);
    const loader = new THREE.TextureLoader();
    let cancelled = false;
    let created: HeroRig[] = [];
    let loadedTex: THREE.Texture | null = null;

    const cfg = CHARACTERS[id];
    loader.load(
      cfg.skinUrl,
      (tex) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        loadedTex = tex;
        created = Array.from({ length: count }, () =>
          createSkinRig(tex, cfg.armStyle, cfg.face),
        );
        setRigs(created);
        continueRender(handle);
      },
      undefined,
      (err) => {
        if (!cancelled) cancelRender(err);
      },
    );

    return () => {
      cancelled = true;
      created.forEach((rig) => rig.dispose());
      loadedTex?.dispose();
    };
  }, [id, count]);

  return rigs;
};

const FaceLabCamera: React.FC = () => {
  const { camera } = useThree();
  camera.position.set(...CAMERA_POS);
  camera.lookAt(...LOOK_AT);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = CAMERA_FOV;
    camera.updateProjectionMatrix();
  }
  return null;
};

export const FaceLabScene: React.FC<FaceLabProps> = ({
  characterId,
  cells = PRESET_CELLS,
}) => {
  const rigs = useFaceRigs(characterId, cells.length);
  const rows = Math.ceil(cells.length / COLS);

  if (rigs) {
    rigs.forEach((rig, i) => {
      const cell = cells[i];
      const col = i % COLS;
      const row = Math.floor(i / COLS);
      const inRow = Math.min(COLS, cells.length - row * COLS);
      const x = (col - (inRow - 1) / 2) * CELL_X;
      const yOffset = ((rows - 1) / 2 - row) * (ROW_GAP / 2 + 0.55);
      rig.root.position.set(x, yOffset, 0);
      applyHeroPose(rig, LAB_FRAME, LAB_FPS, 'idle', i * 0.06);
      if (rig.face) {
        applyFaceExpression(rig.face, LAB_FRAME, LAB_FPS, cell.preset, {
          autoBlink: false,
          blink: 0,
          lookX: 0,
          lookY: 0,
          ...cell.overrides,
        });
      }
    });
  }

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor: '#E8EDF3',
        overflow: 'hidden',
      }}
    >
      <ThreeCanvas
        width={1920}
        height={1080}
        camera={{ position: CAMERA_POS, fov: CAMERA_FOV }}
        gl={{ antialias: false, powerPreference: 'low-power' }}
      >
        <FaceLabCamera />
        <ambientLight intensity={1.1} />
        <directionalLight position={[2.5, 4.5, 6]} intensity={0.9} />
        {rigs?.map((rig, i) => (
          <primitive key={i} object={rig.root} />
        ))}
      </ThreeCanvas>
      {cells.map((cell, i) => {
        const col = i % COLS;
        const row = Math.floor(i / COLS);
        const inRow = Math.min(COLS, cells.length - row * COLS);
        const leftPct = 50 + ((col - (inRow - 1) / 2) / inRow) * 100;
        const topPct = ((row + 0.5) / rows) * 100;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${leftPct}%`,
              top: `${topPct}%`,
              transform: 'translate(-50%, -50%)',
              marginTop: 180,
              color: '#1E2A38',
              fontFamily: 'monospace',
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            {cell.label}
          </div>
        );
      })}
    </div>
  );
};
