import React, { useEffect, useState } from 'react';
import { cancelRender, continueRender, delayRender } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CHARACTERS, type CharacterId } from '../assets/characters';
import { applyFaceExpression } from '../assets/expressions';
import { applyHeroPose, createSkinRig, type HeroRig } from '../assets/hero';

export type HeadshotProps = {
  characterId: CharacterId;
};

const HEADSHOT_FRAME = 0;
const HEADSHOT_FPS = 30;
const CAMERA_POS: [number, number, number] = [0, 1.63, 2.5];
const LOOK_AT: [number, number, number] = [0, 1.64, 0];
const CAMERA_FOV = 24;

const useHeadshotRig = (id: CharacterId): HeroRig | null => {
  const [rig, setRig] = useState<HeroRig | null>(null);

  useEffect(() => {
    const handle = delayRender(`Loading headshot skin ${id}`);
    const loader = new THREE.TextureLoader();
    let cancelled = false;
    let createdRig: HeroRig | null = null;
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
        createdRig = createSkinRig(tex, cfg.armStyle, cfg.face);
        setRig(createdRig);
        continueRender(handle);
      },
      undefined,
      (err) => {
        if (!cancelled) cancelRender(err);
      },
    );

    return () => {
      cancelled = true;
      createdRig?.dispose();
      loadedTex?.dispose();
    };
  }, [id]);

  return rig;
};

const HeadshotCamera: React.FC = () => {
  const { camera } = useThree();
  camera.position.set(...CAMERA_POS);
  camera.lookAt(...LOOK_AT);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = CAMERA_FOV;
    camera.updateProjectionMatrix();
  }
  return null;
};

export const HeadshotScene: React.FC<HeadshotProps> = ({ characterId }) => {
  const rig = useHeadshotRig(characterId);

  if (rig) {
    applyHeroPose(rig, HEADSHOT_FRAME, HEADSHOT_FPS, 'idle', 0);
    if (rig.face) {
      applyFaceExpression(rig.face, HEADSHOT_FRAME, HEADSHOT_FPS, 'neutral', {
        autoBlink: false,
        blink: 0,
        lookX: 0,
        lookY: 0,
      });
    }
  }

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', backgroundColor: '#E8EDF3', overflow: 'hidden' }}>
      <ThreeCanvas
        width={1080}
        height={1080}
        camera={{ position: CAMERA_POS, fov: CAMERA_FOV }}
        gl={{ antialias: false, powerPreference: 'low-power' }}
      >
        <HeadshotCamera />
        <ambientLight intensity={1.1} />
        <directionalLight position={[2.5, 4.5, 6]} intensity={0.9} />
        {rig ? <primitive object={rig.root} /> : null}
      </ThreeCanvas>
    </div>
  );
};
