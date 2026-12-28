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
import {createCafeEnvironment, createSidewalkEnvironment} from '../assets/environments/extra';
import {createRooftopEnvironment} from '../assets/environments/vibes';
import {
  CEMETERY_HERO_POS,
  CLASSROOM_FRONT_DESK_Z,
  createCampusClassroomEnvironment,
  createCampusParkEnvironment,
  createCemeteryEnvironment,
  PARK_SEAT_Z,
} from '../assets/environments/ep02';
import {
  createDrinkCan,
  createGradePaper,
  createMarqueeSign,
  createPillBottle,
  disposeEp02Group,
} from '../assets/props/ep02Props';
import {
  EP02_AMBIENT_SEGMENTS,
  EP02_CAPTIONS,
  EP02_DURATION,
  EP02_JOB_STARTS,
  EP02_JOBS,
  EP02_OVERLAYS,
  EP02_SFX,
  EP02_SHOTS,
  getActiveStoryShot,
  STORY_CHARACTER,
  STORY_PHASE,
  STORY_SPEAKER_COLOR,
  type StoryActor,
  type StoryBeat,
  type StoryEnv,
  type StoryOverlay,
  type StoryShot,
} from '../episodes/ep02';

type LoadedRigs = Partial<Record<CharacterId, HeroRig>>;

const STORY_IDS = Array.from(new Set(Object.values(STORY_CHARACTER)));
const STORY_IDS_KEY = STORY_IDS.join(',');

const ATMO: Record<
  StoryEnv,
  {bg: string; fog: [string, number, number] | null; ambient: [string, number]; dir: [string, number, [number, number, number]]; point: [string, number, [number, number, number], number] | null}
> = {
  classroom: {
    bg: '#1B120C',
    fog: null,
    ambient: ['#FFF1DC', 0.95],
    dir: ['#FFE4BD', 1.2, [2.6, 5.0, 4.2]],
    point: ['#FFD9A0', 11, [0, 3.4, 2.2], 9],
  },
  park: {
    bg: '#F2B67A',
    fog: ['#F2B67A', 12, 28],
    ambient: ['#FFE6CC', 0.9],
    dir: ['#FFC98A', 1.25, [4, 6.5, 3.5]],
    point: ['#FFD9A0', 9, [-2.5, 2.7, -0.5], 6],
  },
  cemetery: {
    bg: '#9AA3AC',
    fog: ['#9AA3AC', 6.5, 18],
    ambient: ['#DCE4EC', 0.88],
    dir: ['#E8EEF5', 0.85, [-3, 6, 2]],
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
  rooftop: {
    bg: '#F7B9A0',
    fog: ['#F7B9A0', 14, 36],
    ambient: ['#FFE2CF', 0.95],
    dir: ['#FFB37A', 1.15, [4, 5, 2]],
    point: null,
  },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const lerp3 = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

function useStoryRigs(idsKey: string): LoadedRigs | null {
  const [rigs, setRigs] = useState<LoadedRigs | null>(null);

  useEffect(() => {
    const handle = delayRender('Loading EP02 skins');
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

function resolveActorTransform(actor: StoryActor, localFrame: number, activeIndex: number): {pos: [number, number, number]; rotY: number} {
  let pos: [number, number, number] = [...actor.home];
  let rotY = actor.rotY;
  for (let i = 0; i <= activeIndex; i++) {
    const b = actor.beats[i];
    if (b.pos) pos = [...b.pos];
    if (b.rotY !== undefined) rotY = b.rotY;
    if (b.move) {
      const start = [...pos] as [number, number, number];
      const startRot = rotY;
      const until = i < activeIndex ? Math.min(localFrame, actor.beats[i + 1].from) : localFrame;
      const t = easeInOut(clamp01((until - b.from) / Math.max(1, b.move.frames)));
      pos = lerp3(start, b.move.to, t);
      if (b.move.rotYTo !== undefined) rotY = lerp(startRot, b.move.rotYTo, t);
    }
  }
  return {pos, rotY};
}

function applyStoryActor(
  rig: HeroRig,
  actor: StoryActor,
  localFrame: number,
  fps: number,
  phaseOffset: number,
) {
  const {index, beat} = getActiveBeatInfo(actor.beats, localFrame);
  applyHeroPose(rig, localFrame, fps, beat.pose, phaseOffset);
  if (rig.face) {
    applyFaceExpression(rig.face, localFrame, fps, beat.face, {
      ...beat.faceOverrides,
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
  const {pos, rotY} = resolveActorTransform(actor, localFrame, index);
  rig.root.position.set(pos[0], pos[1], pos[2]);
  rig.root.rotation.set(0, rotY, 0);
}

const StoryActorView: React.FC<{
  rig: HeroRig;
  actor: StoryActor;
  localFrame: number;
  fps: number;
  shotFrames: number;
}> = ({rig, actor, localFrame, fps, shotFrames}) => {
  const visible = localFrame >= (actor.from ?? 0) && localFrame < (actor.to ?? shotFrames);
  if (!visible) return null;
  applyStoryActor(rig, actor, localFrame, fps, STORY_PHASE[actor.key]);
  return <primitive object={rig.root} />;
};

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
  const from = shot.camera.from;
  const to = shot.camera.to;
  const lookFrom = shot.camera.lookFrom;
  const lookTo = shot.camera.lookTo;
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

const ChapterCard: React.FC<{overlay: Extract<StoryOverlay, {kind: 'chapter'}>; frame: number}> = ({overlay, frame}) => {
  if (frame < overlay.start || frame >= overlay.end) return null;
  const a = envelope(frame, overlay.start, overlay.end, 14);
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: `rgba(8, 8, 12, ${0.62 * a})`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: a,
        zIndex: 7,
      }}
    >
      <div
        style={{
          fontFamily: 'Georgia, "Times New Roman", serif',
          fontStyle: 'italic',
          fontSize: 84,
          lineHeight: 1.05,
          color: '#FFFFFF',
          textAlign: 'center',
          paddingLeft: 72,
          paddingRight: 150,
          letterSpacing: -1,
        }}
      >
        {overlay.label}
      </div>
      {overlay.sub ? (
        <div
          style={{
            marginTop: 22,
            marginLeft: -39,
            fontSize: 23,
            fontWeight: 700,
            letterSpacing: 4.5,
            textTransform: 'uppercase',
            color: '#FDE68A',
          }}
        >
          {overlay.sub}
        </div>
      ) : null}
    </div>
  );
};

const TagCard: React.FC<{overlay: Extract<StoryOverlay, {kind: 'tag'}>; frame: number}> = ({overlay, frame}) => {
  if (frame < overlay.start || frame >= overlay.end) return null;
  const a = envelope(frame, overlay.start, overlay.end, 12);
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
        fontSize: 23,
        fontWeight: 700,
        letterSpacing: 3.2,
        textTransform: 'uppercase',
        opacity: a,
        zIndex: 5,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <span style={{width: 9, height: 9, borderRadius: 99, backgroundColor: '#FDE68A', display: 'inline-block'}} />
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
          fontSize: 112,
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
          <div key={line} style={{fontSize: 33, fontWeight: 600, color: '#E5E7EB', textAlign: 'center', lineHeight: 1.3}}>
            {line}
          </div>
        ))}
      </div>
    </div>
  );
};

const StoryCaptions: React.FC<{frame: number}> = ({frame}) => {
  const active = EP02_CAPTIONS.find((c) => frame >= c.start && frame < c.end);
  if (!active) return null;
  const inP = interpolate(frame, [active.start, active.start + 5], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const outP = interpolate(frame, [active.end - 4, active.end], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const color = active.speaker ? STORY_SPEAKER_COLOR[active.speaker] : '#FFFFFF';
  const size = active.emphasis ? 66 : active.text.length > 38 ? 49 : 57;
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
        transform: `translateY(${(1 - inP) * 10}px)`,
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

export const EP02Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const {shot, localFrame} = getActiveStoryShot(frame);
  const rigs = useStoryRigs(STORY_IDS_KEY);

  const world = useMemo(() => {
    const classroom = createCampusClassroomEnvironment();
    const grade = createGradePaper();
    grade.position.set(-0.52, 0.784, CLASSROOM_FRONT_DESK_Z - 0.02);
    grade.rotation.y = 0.14;
    classroom.root.add(grade);

    const park = createCampusParkEnvironment();
    const parkGrade = createGradePaper();
    parkGrade.position.set(0, 0.405, PARK_SEAT_Z - 0.02);
    parkGrade.rotation.y = 0.1;
    const can = createDrinkCan('#F97316');
    can.position.set(0.64, 0.4, PARK_SEAT_Z + 0.02);
    can.rotation.y = 0.3;

    const cemetery = createCemeteryEnvironment();

    const city = createSidewalkEnvironment();
    const marquee = createMarqueeSign('THEATER');
    marquee.position.set(1.15, 3.5, -4.26);
    marquee.scale.setScalar(1.05);
    city.root.add(marquee);

    const cafe = createCafeEnvironment();
    const rooftop = createRooftopEnvironment('sunset');

    const classroomBottle = createPillBottle();
    classroomBottle.position.set(0.82, 0.778, 0.8);
    classroomBottle.rotation.y = -0.25;

    const parkBottle = createPillBottle();
    parkBottle.position.set(0.78, 0.4, 0.14);
    parkBottle.rotation.y = 0.18;

    const flashBottle = createPillBottle();
    flashBottle.position.set(0.04, 0.4, 0.07);
    flashBottle.rotation.y = -0.12;

    return {
      classroom,
      park,
      cemetery,
      city,
      cafe,
      rooftop,
      grade,
      parkGrade,
      can,
      classroomBottle,
      parkBottle,
      flashBottle,
    };
  }, []);

  useEffect(
    () => () => {
      disposeEp02Group(world.classroom.root);
      disposeEp02Group(world.park.root);
      disposeEp02Group(world.cemetery.root);
      disposeEp02Group(world.city.root);
      world.cafe.dispose();
      world.rooftop.dispose();
      disposeEp02Group(world.parkGrade);
      disposeEp02Group(world.can);
      disposeEp02Group(world.classroomBottle);
      disposeEp02Group(world.parkBottle);
      disposeEp02Group(world.flashBottle);
    },
    [world],
  );

  if (!shot) return null;

  return (
    <AbsoluteFill style={{backgroundColor: ATMO[shot.env].bg, overflow: 'hidden'}}>
      {EP02_JOBS.map((job, i) => (
        <Sequence key={job.id} from={EP02_JOB_STARTS[i]} durationInFrames={job.durationInFrames} layout="none">
          <Audio src={staticFile(job.audio)} />
        </Sequence>
      ))}
      {EP02_AMBIENT_SEGMENTS.map((seg, i) => (
        <Sequence key={`amb-${i}`} from={seg.start} durationInFrames={seg.frames} layout="none">
          <Audio src={staticFile(seg.audio)} loop volume={1.1} />
        </Sequence>
      ))}
      {EP02_SFX.map((sfx, i) => (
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

        <group visible={shot.env === 'classroom'}>
          <primitive object={world.classroom.root} />
        </group>
        <primitive
          object={world.classroomBottle}
          visible={shot.env === 'classroom' && shot.id !== 'S01' && shot.id !== 'S02' && shot.id !== 'S03'}
        />
        <group visible={shot.env === 'park'}>
          <primitive object={world.park.root} />
        </group>
        <primitive object={world.parkGrade} visible={shot.env === 'park' && shot.job >= 1} />
        <primitive object={world.can} visible={shot.env === 'park' && shot.job >= 1} />
        <primitive
          object={world.parkBottle}
          visible={shot.env === 'park' && shot.job >= 2 && shot.id !== 'S36B' && shot.id !== 'S36C'}
        />
        <primitive object={world.flashBottle} visible={shot.id === 'S36B' || shot.id === 'S36C'} />
        <group visible={shot.env === 'cemetery'}>
          <primitive object={world.cemetery.root} />
        </group>
        <group visible={shot.env === 'city'}>
          <primitive object={world.city.root} />
        </group>
        <group visible={shot.env === 'cafe'}>
          <primitive object={world.cafe.root} />
        </group>
        <group visible={shot.env === 'rooftop'}>
          <primitive object={world.rooftop.root} />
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
              shotFrames={shot.frames}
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

      {shot.memory ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse at 50% 45%, rgba(255,224,170,0.16) 0%, rgba(255,190,120,0.10) 50%, rgba(140,66,32,0.34) 100%)',
            zIndex: 4,
            pointerEvents: 'none',
          }}
        />
      ) : null}

      <StoryCaptions frame={frame} />

      {EP02_OVERLAYS.map((overlay, i) => {
        if (overlay.kind === 'chapter') return <ChapterCard key={i} overlay={overlay} frame={frame} />;
        if (overlay.kind === 'tag') return <TagCard key={i} overlay={overlay} frame={frame} />;
        return <EndCard key={i} overlay={overlay} frame={frame} />;
      })}
    </AbsoluteFill>
  );
};

export {EP02_DURATION, EP02_SHOTS, CEMETERY_HERO_POS};
