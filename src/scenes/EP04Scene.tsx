import React, {useEffect, useMemo, useState} from 'react';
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
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {CHARACTERS, type CharacterId} from '../assets/characters';
import {applyFaceExpression} from '../assets/expressions';
import {applyHeroPose, createSkinRig, type HeroRig} from '../assets/hero';
import {createCafeEnvironment, createNightStreetEnvironment, createSidewalkEnvironment} from '../assets/environments/extra';
import {createDreamEnvironment} from '../assets/environments/vibes';
import {createCampusClassroomEnvironment} from '../assets/environments/ep02';
import {createLibraryEnvironment} from '../assets/environments/library';
import {createMug} from '../assets/props/officeProps';
import {disposeEp02Group} from '../assets/props/ep02Props';
import {createBalanceScale, createScalePedestal, setBalanceScaleTilt} from '../assets/props/ep04Props';
import {
  EP04_AMBIENT_SEGMENTS,
  EP04_CAPTIONS,
  EP04_DURATION,
  EP04_JOB_STARTS,
  EP04_JOBS,
  EP04_OVERLAYS,
  EP04_SFX,
  EP04_SHOTS,
  getActiveStoryShot,
  STORY_CHARACTER,
  STORY_PHASE,
  STORY_SPEAKER_COLOR,
  type StoryActor,
  type StoryBeat,
  type StoryEnv,
  type StoryOverlay,
  type StoryShot,
} from '../episodes/ep04';

type LoadedRigs = Partial<Record<CharacterId, HeroRig>>;

const STORY_IDS = Array.from(new Set(Object.values(STORY_CHARACTER)));
const STORY_IDS_KEY = STORY_IDS.join(',');

const ATMO: Record<
  StoryEnv,
  {
    bg: string;
    fog: [string, number, number] | null;
    ambient: [string, number];
    dir: [string, number, [number, number, number]];
    point: [string, number, [number, number, number], number] | null;
  }
> = {
  library: {
    bg: '#1A100A',
    fog: null,
    ambient: ['#FFE7C8', 0.85],
    dir: ['#FFD3A0', 1.0, [2, 5, 4]],
    point: ['#FFD9A0', 9, [0.2, 3.2, 1.2], 9],
  },
  classroom: {
    bg: '#1B120C',
    fog: null,
    ambient: ['#FFF1DC', 0.95],
    dir: ['#FFE4BD', 1.2, [2.6, 5.0, 4.2]],
    point: ['#FFD9A0', 11, [0, 3.4, 2.2], 9],
  },
  dream: {
    bg: '#F6D5E8',
    fog: ['#F6D5E8', 16, 40],
    ambient: ['#FFFFFF', 0.95],
    dir: ['#FFE4EF', 0.9, [2, 5, 3.5]],
    point: null,
  },
  city: {
    bg: '#F2A868',
    fog: ['#F2A868', 14, 30],
    ambient: ['#FFE2BF', 1.02],
    dir: ['#FFB37A', 1.1, [3.5, 6, 3]],
    point: null,
  },
  cafe: {
    bg: '#2A1C14',
    fog: null,
    ambient: ['#FFE7C8', 0.85],
    dir: ['#FFD3A0', 1.0, [2, 5, 4]],
    point: ['#FFD9A0', 8, [0, 3, 1], 8],
  },
  night: {
    bg: '#0B1020',
    fog: ['#0B1020', 8, 22],
    ambient: ['#DCE4FF', 0.9],
    dir: ['#A5B4FC', 0.9, [1.5, 4, 3]],
    point: ['#F9A8D4', 8, [0.5, 2.4, 1.2], 7],
  },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};
const lerp3 = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

function useStoryRigs(idsKey: string): LoadedRigs | null {
  const [rigs, setRigs] = useState<LoadedRigs | null>(null);

  useEffect(() => {
    const handle = delayRender('Loading EP04 skins');
    const loader = new THREE.TextureLoader();
    const loadedTextures: THREE.Texture[] = [];
    const created: LoadedRigs = {};
    let cancelled = false;
    const ids = idsKey ? (idsKey.split(',') as CharacterId[]) : [];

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
  }, [idsKey]);

  return rigs;
}

function getActiveBeatInfo(beats: StoryBeat[], localFrame: number): {index: number; beat: StoryBeat} {
  let index = 0;
  for (let i = 0; i < beats.length; i++) {
    if (localFrame >= beats[i].from) index = i;
  }
  return {index, beat: beats[index]};
}

function applyStoryActor(
  rig: HeroRig,
  actor: StoryActor,
  localFrame: number,
  fps: number,
  phaseOffset: number,
  talking = false,
) {
  const {beat} = getActiveBeatInfo(actor.beats, localFrame);
  applyHeroPose(rig, localFrame, fps, beat.pose, phaseOffset);
  if (rig.face) {
    applyFaceExpression(rig.face, localFrame, fps, beat.face, {
      ...beat.faceOverrides,
      talk: talking,
      autoBlink: beat.faceOverrides?.autoBlink ?? true,
    });
  }
  const h = beat.head;
  if (h) {
    const t = localFrame / fps;
    const nod = Math.sin(t * (h.nodFreq ?? 5) * Math.PI + (h.nodOffset ?? 0)) * (h.nod ?? 0);
    const sway = Math.sin(t * (h.swayFreq ?? 4) * Math.PI) * (h.sway ?? 0);
    rig.head.rotation.x += (h.x ?? 0) + nod;
    rig.head.rotation.y += (h.y ?? 0) + sway * 0.5;
    rig.head.rotation.z += (h.z ?? 0) + sway;
  }
  rig.root.position.set(actor.home[0], actor.home[1], actor.home[2]);
  rig.root.rotation.set(0, actor.rotY, 0);
}

const StoryCamera: React.FC<{shot: StoryShot; localFrame: number}> = ({shot, localFrame}) => {
  const {camera} = useThree();
  const ease =
    shot.camera.ease === 'inOut'
      ? Easing.inOut(Easing.cubic)
      : shot.camera.ease === 'linear'
        ? Easing.linear
        : Easing.out(Easing.cubic);
  const p = interpolate(localFrame, [0, Math.max(1, shot.frames - 1)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });
  const {from, to, lookFrom, lookTo} = shot.camera;
  camera.position.set(lerp(from[0], to[0], p), lerp(from[1], to[1], p), lerp(from[2], to[2], p));
  camera.lookAt(lerp(lookFrom[0], lookTo[0], p), lerp(lookFrom[1], lookTo[1], p), lerp(lookFrom[2], lookTo[2], p));
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = lerp(shot.camera.fovFrom, shot.camera.fovTo, p);
    camera.updateProjectionMatrix();
  }
  return null;
};

const Atmosphere: React.FC<{env: StoryEnv}> = ({env}) => {
  const {scene} = useThree();
  const config = ATMO[env];
  const bg = useMemo(() => new THREE.Color(config.bg), [config.bg]);
  const fog = useMemo(
    () => (config.fog ? new THREE.Fog(config.fog[0], config.fog[1], config.fog[2]) : null),
    [config.fog],
  );
  scene.background = bg;
  scene.fog = fog;
  return null;
};

const EnvLights: React.FC<{env: StoryEnv}> = ({env}) => {
  const c = ATMO[env];
  return (
    <>
      <ambientLight intensity={c.ambient[1]} color={c.ambient[0]} />
      <directionalLight position={c.dir[2]} intensity={c.dir[1]} color={c.dir[0]} />
      {c.point ? (
        <pointLight position={c.point[2]} intensity={c.point[1]} color={c.point[0]} distance={c.point[3]} decay={2} />
      ) : null}
    </>
  );
};

function envelope(frame: number, start: number, end: number, fade = 14) {
  const fin = interpolate(frame, [start, start + fade], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const fout = interpolate(frame, [end - fade, end], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return Math.min(fin, fout);
}

const TagCard: React.FC<{overlay: Extract<StoryOverlay, {kind: 'tag'}>; frame: number}> = ({overlay, frame}) => {
  if (frame < overlay.start || frame >= overlay.end) return null;
  const a = envelope(frame, overlay.start, overlay.end, 8);
  return (
    <div
      style={{
        position: 'absolute',
        top: 286,
        left: 72,
        padding: '10px 20px 10px 18px',
        borderRadius: 999,
        backgroundColor: `rgba(10, 10, 14, ${0.58 * a})`,
        border: '1.5px solid rgba(255,255,255,0.22)',
        color: '#FFFFFF',
        fontSize: 22,
        fontWeight: 700,
        letterSpacing: 2.4,
        textTransform: 'uppercase',
        opacity: a,
        zIndex: 5,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <span style={{width: 9, height: 9, borderRadius: 99, backgroundColor: '#FCA5A5', display: 'inline-block'}} />
      {overlay.label}
    </div>
  );
};

const EndCard: React.FC<{overlay: Extract<StoryOverlay, {kind: 'endcard'}>; frame: number}> = ({overlay, frame}) => {
  if (frame < overlay.start) return null;
  const a = interpolate(frame, [overlay.start, overlay.start + 22], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(to bottom, rgba(8,10,14,0.42) 0%, rgba(8,10,14,0.78) 46%, rgba(8,10,14,0.94) 100%)',
        opacity: a,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        paddingLeft: 72,
        paddingRight: 150,
        paddingBottom: 140,
        zIndex: 8,
      }}
    >
      <div style={{fontSize: 24, fontWeight: 800, letterSpacing: 7, color: '#FDE68A', textTransform: 'uppercase'}}>
        {overlay.eyebrow}
      </div>
      <div
        style={{
          marginTop: 20,
          fontFamily: 'Georgia, "Times New Roman", serif',
          fontStyle: 'italic',
          fontSize: 96,
          lineHeight: 1.02,
          color: '#FFFFFF',
          textAlign: 'center',
          letterSpacing: -2,
        }}
      >
        {overlay.title}
      </div>
      <div style={{marginTop: 34, display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center'}}>
        {overlay.lines.map((line) => (
          <div key={line} style={{fontSize: 31, fontWeight: 600, color: '#E5E7EB', textAlign: 'center', lineHeight: 1.3}}>
            {line}
          </div>
        ))}
      </div>
    </div>
  );
};

const StoryCaptions: React.FC<{frame: number}> = ({frame}) => {
  const active = EP04_CAPTIONS.find((c) => frame >= c.start && frame < c.end);
  if (!active) return null;
  const inP = interpolate(frame, [active.start, active.start + 4], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const outP = interpolate(frame, [active.end - 3, active.end], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const color = active.speaker ? STORY_SPEAKER_COLOR[active.speaker] : '#FFFFFF';
  const size = active.emphasis ? 66 : active.text.length > 30 ? 48 : 56;
  return (
    <div
      style={{
        position: 'absolute',
        left: 72,
        right: 150,
        bottom: 360,
        display: 'flex',
        alignItems: 'flex-end',
        zIndex: 6,
        opacity: Math.min(inP, outP),
        transform: `translateY(${(1 - inP) * 8}px)`,
      }}
    >
      <span
        style={{
          fontFamily: '"Inter", "Helvetica Neue", system-ui, sans-serif',
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.13,
          letterSpacing: -0.8,
          color,
          WebkitTextStroke: '9px rgba(8,8,12,0.9)',
          paintOrder: 'stroke fill',
          textShadow: '0 4px 12px rgba(0,0,0,0.55)',
        }}
      >
        {active.text}
      </span>
    </div>
  );
};

export const EP04Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const {shot, localFrame} = getActiveStoryShot(frame);
  const rigs = useStoryRigs(STORY_IDS_KEY);

  const world = useMemo(() => {
    const library = createLibraryEnvironment();
    const pedestal = createScalePedestal();
    pedestal.position.set(0.38, 0, 0.05);
    const scale = createBalanceScale();
    scale.position.set(0.38, 0.86, 0.05);
    library.root.add(pedestal, scale);

    const classroom = createCampusClassroomEnvironment();
    const dream = createDreamEnvironment();
    const city = createSidewalkEnvironment();

    const cafe = createCafeEnvironment();
    const mug = createMug('#F97316');
    mug.position.set(1.78, 0.897, 0.55);
    cafe.root.add(mug);

    const night = createNightStreetEnvironment({includePizza: false});

    return {library, pedestal, scale, classroom, dream, city, cafe, mug, night};
  }, []);

  useEffect(
    () => () => {
      disposeEp02Group(world.library.root);
      disposeEp02Group(world.pedestal);
      disposeEp02Group(world.scale);
      disposeEp02Group(world.classroom.root);
      disposeEp02Group(world.dream.root);
      disposeEp02Group(world.city.root);
      disposeEp02Group(world.cafe.root);
      disposeEp02Group(world.night.root);
    },
    [world],
  );

  if (!shot) return null;

  const scaleCfg = shot.scale;
  const tilt = scaleCfg ? lerp(scaleCfg.from, scaleCfg.to, smooth(localFrame / Math.max(1, shot.frames - 1))) : 0;
  setBalanceScaleTilt(world.scale, tilt);

  const activeCaption = EP04_CAPTIONS.find((c) => frame >= c.start && frame < c.end);
  const talkingKey = activeCaption?.speaker;

  return (
    <AbsoluteFill style={{backgroundColor: ATMO[shot.env].bg, overflow: 'hidden'}}>
      {EP04_JOBS.map((job, i) => (
        <Sequence key={job.id} from={EP04_JOB_STARTS[i]} durationInFrames={job.durationInFrames} layout="none">
          <Audio src={staticFile(job.audio)} />
        </Sequence>
      ))}
      {EP04_AMBIENT_SEGMENTS.map((seg, i) => (
        <Sequence key={`amb-${i}`} from={seg.start} durationInFrames={seg.frames} layout="none">
          <Audio src={staticFile(seg.audio)} loop volume={1.1} />
        </Sequence>
      ))}
      {EP04_SFX.map((sfx, i) => (
        <Sequence key={`sfx-${i}`} from={sfx.frame} durationInFrames={60} layout="none">
          <Audio src={staticFile(sfx.audio)} volume={sfx.volume} />
        </Sequence>
      ))}

      <ThreeCanvas
        width={width}
        height={height}
        camera={{position: shot.camera.from, fov: shot.camera.fovFrom, near: 0.1, far: 120}}
        gl={{antialias: false, powerPreference: 'low-power'}}
        style={{position: 'absolute', inset: 0}}
      >
        <StoryCamera shot={shot} localFrame={localFrame} />
        <Atmosphere env={shot.env} />
        <EnvLights env={shot.env} />

        <group visible={shot.env === 'library'}>
          <primitive object={world.library.root} />
        </group>
        <group visible={shot.env === 'classroom'}>
          <primitive object={world.classroom.root} />
        </group>
        <group visible={shot.env === 'dream'}>
          <primitive object={world.dream.root} />
        </group>
        <group visible={shot.env === 'city'}>
          <primitive object={world.city.root} />
        </group>
        <group visible={shot.env === 'cafe'}>
          <primitive object={world.cafe.root} />
        </group>
        <group visible={shot.env === 'night'}>
          <primitive object={world.night.root} />
        </group>

        {shot.actors.map((actor) => {
          const rig = rigs?.[STORY_CHARACTER[actor.key]];
          if (!rig) return null;
          return (
            <StoryActorView
              key={actor.key}
              rig={rig}
              actor={actor}
              localFrame={localFrame}
              fps={fps}
              talking={talkingKey === actor.key}
            />
          );
        })}
      </ThreeCanvas>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(to bottom, rgba(0,0,0,0.20) 0%, rgba(0,0,0,0) 21%, rgba(0,0,0,0) 66%, rgba(0,0,0,0.36) 100%)',
          zIndex: 3,
          pointerEvents: 'none',
        }}
      />

      <StoryCaptions frame={frame} />

      {EP04_OVERLAYS.map((overlay, i) => {
        if (overlay.kind === 'tag') return <TagCard key={i} overlay={overlay} frame={frame} />;
        return <EndCard key={i} overlay={overlay} frame={frame} />;
      })}
    </AbsoluteFill>
  );
};

const StoryActorView: React.FC<{
  rig: HeroRig;
  actor: StoryActor;
  localFrame: number;
  fps: number;
  talking: boolean;
}> = ({rig, actor, localFrame, fps, talking}) => {
  applyStoryActor(rig, actor, localFrame, fps, STORY_PHASE[actor.key], talking);
  return <primitive object={rig.root} />;
};

export {EP04_DURATION, EP04_SHOTS};
