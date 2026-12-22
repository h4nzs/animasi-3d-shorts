import React, { useEffect, useMemo, useState } from 'react';
import {
  Audio,
  cancelRender,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';
import { CameraRig } from '../assets/camera';
import { CHARACTERS, type CharacterId } from '../assets/characters';
import { applyFaceExpression } from '../assets/expressions';
import { createOfficeEnvironment } from '../assets/environments/office';
import { applyHeroPose, createSkinRig, type HeroRig } from '../assets/hero';
import { animateClouds, createVoxelWorld } from '../assets/world';
import { Captions } from '../components/Captions';
import {
  EP01,
  buildCaptionsFromEpisode,
  getActiveShot,
  type EpisodeSpec,
  type ShotSpec,
} from '../episodes/ep01';

type EnvironmentKind = NonNullable<EpisodeSpec['environment']>;

type LoadedRigs = Partial<Record<CharacterId, HeroRig>>;

const Backdrop: React.FC<{ kind: EnvironmentKind }> = ({ kind }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (kind === 'office') return <OfficeBackdrop />;
  return <VoxelBackdrop frame={frame} fps={fps} />;
};

const VoxelBackdrop: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const world = useMemo(() => createVoxelWorld({ radius: 6 }), []);
  useEffect(() => () => world.dispose(), [world]);

  animateClouds(world, frame, fps);

  return <primitive object={world.root} />;
};

const OfficeBackdrop: React.FC = () => {
  const env = useMemo(() => createOfficeEnvironment(), []);
  useEffect(() => () => env.dispose(), [env]);

  return <primitive object={env.root} />;
};

const Cast: React.FC<{ shot: ShotSpec; rigs: LoadedRigs }> = ({ shot, rigs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <>
      {shot.actors.map((actor, idx) => {
        const rig = rigs[actor.id];
        if (!rig) return null;
        applyHeroPose(rig, frame, fps, actor.pose, idx * 0.7);
        if (rig.face) {
          applyFaceExpression(rig.face, frame, fps, actor.face ?? 'neutral', actor.faceOverrides ?? {});
        }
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

const useSkinRigs = (ids: CharacterId[]): LoadedRigs | null => {
  const [rigs, setRigs] = useState<LoadedRigs | null>(null);
  // Stabilkan daftar id agar efek pemuatan tidak terulang tiap render
  const idsKey = ids.join(',');

  useEffect(() => {
    const handle = delayRender('Loading Minecraft skins');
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

const ShortSceneInner: React.FC<{ episode: EpisodeSpec }> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const { shot, startFrame, endFrame } = getActiveShot(episode, frame);
  const captions = useMemo(() => buildCaptionsFromEpisode(episode), [episode]);

  const actorIds = useMemo(() => {
    const ids = new Set<CharacterId>();
    episode.shots.forEach((s) => s.actors.forEach((a) => ids.add(a.id)));
    return Array.from(ids);
  }, [episode]);
  const rigs = useSkinRigs(actorIds);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor: episode.environment === 'office' ? '#F1F5F9' : '#7CB7FF',
        overflow: 'hidden',
      }}
    >
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [0, 1.5, 6.2], fov: 42 }}
        gl={{ antialias: false, powerPreference: 'low-power' }}
      >
        <ambientLight intensity={0.9} />
        <directionalLight position={[4, 7, 5]} intensity={1.1} />

        <Backdrop kind={episode.environment ?? 'voxel'} />

        <CameraRig
          key={`${episode.id}-${shot.id}`}
          preset={shot.camera}
          startFrame={startFrame}
          durationInFrames={endFrame - startFrame}
          focusX={shot.focusX}
          focusZ={shot.focusZ}
        />

        {rigs ? <Cast shot={shot} rigs={rigs} /> : null}
      </ThreeCanvas>

      <Captions items={captions} placement="bottom" />

      {episode.audioFile ? <Audio src={staticFile(episode.audioFile)} /> : null}
    </div>
  );
};

export const ShortScene: React.FC<{ episode: EpisodeSpec }> = ({ episode = EP01 }) => {
  return <ShortSceneInner episode={episode} />;
};
