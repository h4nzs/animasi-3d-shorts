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
import {createOfficeEnvironment} from '../assets/environments/office';
import {createCampusClassroomEnvironment} from '../assets/environments/ep02';
import {createRooftopEnvironment} from '../assets/environments/vibes';
import {createMug} from '../assets/props/officeProps';
import {createCardboardBox, createPhone} from '../assets/props/extraProps';
import {disposeEp02Group} from '../assets/props/ep02Props';
import {
  createCashBundle,
  createCoffeeSack,
  createPriceLabel,
  createPriceStand,
} from '../assets/props/ep05Props';
import {
  EP05_AMBIENT_SEGMENTS,
  EP05_CAPTIONS,
  EP05_DURATION,
  EP05_JOB_STARTS,
  EP05_JOBS,
  EP05_OVERLAYS,
  EP05_SFX,
  EP05_SHOTS,
  getActiveStoryShot,
  STORY_CHARACTER,
  STORY_PHASE,
  STORY_SPEAKER_COLOR,
  type StoryActor,
  type StoryBeat,
  type StoryEnv,
  type StoryOverlay,
  type StoryShot,
} from '../episodes/ep05';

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
  cafe: {
    bg: '#2A1C14',
    fog: null,
    ambient: ['#FFE7C8', 0.85],
    dir: ['#FFD3A0', 1.0, [2, 5, 4]],
    point: ['#FFD9A0', 8, [0, 3, 1], 8],
  },
  city: {
    bg: '#F2A868',
    fog: ['#F2A868', 14, 30],
    ambient: ['#FFE2BF', 1.02],
    dir: ['#FFB37A', 1.1, [3.5, 6, 3]],
    point: null,
  },
  office: {
    bg: '#1E1A16',
    fog: null,
    ambient: ['#FFE9CE', 0.92],
    dir: ['#FFD4A6', 1.05, [2.4, 5, 4]],
    point: ['#FFE0B2', 10, [0, 3.2, 2.0], 9],
  },
  classroom: {
    bg: '#1B120C',
    fog: null,
    ambient: ['#FFF1DC', 0.95],
    dir: ['#FFE4BD', 1.2, [2.6, 5.0, 4.2]],
    point: ['#FFD9A0', 11, [0, 3.4, 2.2], 9],
  },
  rooftopSunset: {
    bg: '#F2A868',
    fog: ['#F2A868', 18, 36],
    ambient: ['#FFE2BF', 1.02],
    dir: ['#FFB37A', 1.15, [-3.5, 6, 3]],
    point: ['#FFD9A0', 7, [0, 2.6, 0], 8],
  },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};

function useStoryRigs(idsKey: string): LoadedRigs | null {
  const [rigs, setRigs] = useState<LoadedRigs | null>(null);

  useEffect(() => {
    const handle = delayRender('Loading EP05 skins');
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

const TONE = {
  good: {border: '#6EE7B7', accent: '#A7F3D0', dot: '#34D399'},
  bad: {border: '#FCA5A5', accent: '#FECACA', dot: '#F87171'},
  neutral: {border: '#FDE68A', accent: '#FEF3C7', dot: '#FBBF24'},
} as const;

const TagCard: React.FC<{overlay: Extract<StoryOverlay, {kind: 'tag'}>; frame: number}> = ({overlay, frame}) => {
  if (frame < overlay.start || frame >= overlay.end) return null;
  const a = envelope(frame, overlay.start, overlay.end, 8);
  const tone = TONE[overlay.tone ?? 'neutral'];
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
      <span style={{width: 9, height: 9, borderRadius: 99, backgroundColor: tone.dot, display: 'inline-block'}} />
      {overlay.label}
    </div>
  );
};

const GlassCard: React.FC<{a: number; border: string; children: React.ReactNode; top?: number}> = ({
  a,
  border,
  children,
  top = 430,
}) => (
  <div
    style={{
      position: 'absolute',
      top,
      left: 72,
      right: 150,
      padding: '24px 28px',
      borderRadius: 24,
      backgroundColor: `rgba(12, 13, 18, ${0.82 * a})`,
      border: `2px solid ${border}`,
      boxShadow: '0 12px 30px rgba(0,0,0,0.35)',
      opacity: a,
      transform: `translateY(${(1 - a) * 14}px)`,
      zIndex: 5,
    }}
  >
    {children}
  </div>
);

const RateCard: React.FC<{overlay: Extract<StoryOverlay, {kind: 'rate'}>; frame: number}> = ({overlay, frame}) => {
  if (frame < overlay.start || frame >= overlay.end) return null;
  const a = envelope(frame, overlay.start, overlay.end, 10);
  const strike = interpolate(frame, [overlay.start + 8, overlay.start + 28], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <GlassCard a={a} border="#FBBF24">
      <div style={{fontSize: 21, fontWeight: 800, letterSpacing: 4.5, color: '#FDE68A', textTransform: 'uppercase'}}>
        {overlay.label ?? 'KURS BARU'}
      </div>
      <div style={{marginTop: 14, display: 'flex', alignItems: 'baseline', gap: 14}}>
        <span style={{fontSize: 28, fontWeight: 700, color: '#CBD5E1'}}>1 USD =</span>
        <span style={{position: 'relative', fontSize: 58, fontWeight: 900, color: '#FCA5A5', letterSpacing: -1}}>
          {overlay.oldText}
          <span
            style={{
              position: 'absolute',
              left: -4,
              top: '52%',
              height: 6,
              width: `calc(${strike * 100}% + 8px)`,
              maxWidth: 'calc(100% + 8px)',
              backgroundColor: '#F87171',
              borderRadius: 4,
            }}
          />
        </span>
      </div>
      <div style={{marginTop: 6, fontSize: 34, color: '#94A3B8', fontWeight: 800}}>↓</div>
      <div style={{fontSize: 82, fontWeight: 900, color: '#6EE7B7', letterSpacing: -2, lineHeight: 1.05}}>
        {overlay.newText}
      </div>
    </GlassCard>
  );
};

const StatCard: React.FC<{overlay: Extract<StoryOverlay, {kind: 'stat'}>; frame: number}> = ({overlay, frame}) => {
  if (frame < overlay.start || frame >= overlay.end) return null;
  const a = envelope(frame, overlay.start, overlay.end, 10);
  const tone = TONE[overlay.tone ?? 'neutral'];
  return (
    <GlassCard a={a} border={tone.border}>
      {overlay.kicker ? (
        <div style={{fontSize: 21, fontWeight: 800, letterSpacing: 4.5, color: tone.accent, textTransform: 'uppercase'}}>
          {overlay.kicker}
        </div>
      ) : null}
      <div style={{marginTop: 10, fontSize: 64, fontWeight: 900, color: '#FFFFFF', letterSpacing: -1.5, lineHeight: 1.08}}>
        {overlay.main}
      </div>
      {overlay.sub ? (
        <div style={{marginTop: 12, fontSize: 27, fontWeight: 600, color: '#CBD5E1', lineHeight: 1.3}}>{overlay.sub}</div>
      ) : null}
    </GlassCard>
  );
};

const ChecklistCard: React.FC<{overlay: Extract<StoryOverlay, {kind: 'checklist'}>; frame: number}> = ({
  overlay,
  frame,
}) => {
  if (frame < overlay.start || frame >= overlay.end) return null;
  const a = envelope(frame, overlay.start, overlay.end, 10);
  return (
    <GlassCard a={a} border="#6EE7B7" top={460}>
      {overlay.kicker ? (
        <div style={{fontSize: 21, fontWeight: 800, letterSpacing: 4.5, color: '#A7F3D0', textTransform: 'uppercase'}}>
          {overlay.kicker}
        </div>
      ) : null}
      <div style={{marginTop: 8, fontSize: 36, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.15}}>{overlay.title}</div>
      <div style={{marginTop: 18, display: 'flex', flexDirection: 'column', gap: 12}}>
        {overlay.items.map((item, i) => {
          const itemA = interpolate(frame, [overlay.start + 12 + i * 14, overlay.start + 26 + i * 14], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <div
              key={item}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                fontSize: 31,
                fontWeight: 700,
                color: '#E5E7EB',
                opacity: itemA,
                transform: `translateX(${(1 - itemA) * -12}px)`,
              }}
            >
              <span style={{color: '#34D399', fontWeight: 900}}>✓</span>
              {item}
            </div>
          );
        })}
      </div>
    </GlassCard>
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
  const active = EP05_CAPTIONS.find((c) => frame >= c.start && frame < c.end);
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

export const EP05Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const {shot, localFrame} = getActiveStoryShot(frame);
  const rigs = useStoryRigs(STORY_IDS_KEY);

  const world = useMemo(() => {
    // Cafe: meja bundar, mug, ponsel, bundel uang dolar
    const cafe = createCafeEnvironment();
    const mug = createMug('#F97316');
    mug.position.set(1.78, 0.897, 0.55);
    const phone = createPhone();
    phone.position.set(1.3, 0.9, 0.66);
    phone.rotation.y = -0.35;
    const usdOnTable = createCashBundle('usd');
    usdOnTable.position.set(1.18, 0.899, 0.45);
    usdOnTable.rotation.y = 0.3;
    const idrOnTable = createCashBundle('idr');
    idrOnTable.position.set(1.62, 0.899, 0.38);
    idrOnTable.rotation.y = -0.25;
    cafe.root.add(mug, phone, usdOnTable, idrOnTable);

    // City: kardus impor + label harga dolar, papan toko tutup
    const city = createSidewalkEnvironment();
    const boxA = createCardboardBox();
    boxA.position.set(0.42, 0, 1.32);
    boxA.scale.setScalar(0.55);
    const boxB = createCardboardBox();
    boxB.position.set(0.44, 0.385, 1.34);
    boxB.scale.setScalar(0.44);
    boxB.rotation.y = 0.18;
    const boxLabel = createPriceLabel('$1.000 = Rp1 jt');
    boxLabel.position.set(0.42, 0.33, 1.585);
    const closedShop = createPriceStand('TOKO TUTUP', '#FCA5A5');
    closedShop.position.set(-0.62, 0, 0.78);
    closedShop.rotation.y = 0.08;
    closedShop.scale.setScalar(0.8);
    city.root.add(boxA, boxB, boxLabel, closedShop);

    // Office: karung kopi + papan harga di atas meja, stok karung di lantai
    const office = createOfficeEnvironment();
    office.chair.position.set(0, 0, -1.9);
    const deskSack = createCoffeeSack();
    deskSack.position.set(0.32, 0.95, -1.14);
    deskSack.scale.setScalar(0.42);
    deskSack.rotation.y = -0.22;
    const deskStand = createPriceStand('KOPI Rp18.000', '#FBBF24');
    deskStand.position.set(0.62, 0.95, -1.02);
    deskStand.scale.setScalar(0.55);
    deskStand.rotation.y = -0.12;
    const floorSackA = createCoffeeSack();
    floorSackA.position.set(-1.78, 0, -0.85);
    floorSackA.rotation.y = 0.35;
    const floorSackB = createCoffeeSack();
    floorSackB.position.set(-1.55, 0, -1.45);
    floorSackB.rotation.y = -0.2;
    office.root.add(deskSack, deskStand, floorSackA, floorSackB);

    const classroom = createCampusClassroomEnvironment();
    const rooftopSunset = createRooftopEnvironment('sunset');

    return {
      cafe,
      phone,
      usdOnTable,
      idrOnTable,
      city,
      boxA,
      boxB,
      boxLabel,
      closedShop,
      office,
      deskSack,
      deskStand,
      floorSackA,
      floorSackB,
      classroom,
      rooftopSunset,
    };
  }, []);

  useEffect(
    () => () => {
      disposeEp02Group(world.cafe.root);
      disposeEp02Group(world.city.root);
      disposeEp02Group(world.office.root);
      disposeEp02Group(world.classroom.root);
      disposeEp02Group(world.rooftopSunset.root);
    },
    [world],
  );

  if (!shot) return null;

  // Hanya tampilkan kardus impor saat adegan kota yang relevan
  const showBoxes = shot.id === 'S06' || shot.id === 'S24';
  world.boxA.visible = showBoxes;
  world.boxB.visible = showBoxes;
  world.boxLabel.visible = showBoxes;
  world.closedShop.visible = shot.id === 'S25' || shot.id === 'S26';

  const activeCaption = EP05_CAPTIONS.find((c) => frame >= c.start && frame < c.end);
  const talkingKey = activeCaption?.speaker;

  return (
    <AbsoluteFill style={{backgroundColor: ATMO[shot.env].bg, overflow: 'hidden'}}>
      {EP05_JOBS.map((job, i) => (
        <Sequence key={job.id} from={EP05_JOB_STARTS[i]} durationInFrames={job.durationInFrames} layout="none">
          <Audio src={staticFile(job.audio)} />
        </Sequence>
      ))}
      {EP05_AMBIENT_SEGMENTS.map((seg, i) => (
        <Sequence key={`amb-${i}`} from={seg.start} durationInFrames={seg.frames} layout="none">
          <Audio src={staticFile(seg.audio)} loop volume={1.1} />
        </Sequence>
      ))}
      {EP05_SFX.map((sfx, i) => (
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

        <group visible={shot.env === 'cafe'}>
          <primitive object={world.cafe.root} />
        </group>
        <group visible={shot.env === 'city'}>
          <primitive object={world.city.root} />
        </group>
        <group visible={shot.env === 'office'}>
          <primitive object={world.office.root} />
        </group>
        <group visible={shot.env === 'classroom'}>
          <primitive object={world.classroom.root} />
        </group>
        <group visible={shot.env === 'rooftopSunset'}>
          <primitive object={world.rooftopSunset.root} />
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

      {EP05_OVERLAYS.map((overlay, i) => {
        if (overlay.kind === 'tag') return <TagCard key={i} overlay={overlay} frame={frame} />;
        if (overlay.kind === 'rate') return <RateCard key={i} overlay={overlay} frame={frame} />;
        if (overlay.kind === 'stat') return <StatCard key={i} overlay={overlay} frame={frame} />;
        if (overlay.kind === 'checklist') return <ChecklistCard key={i} overlay={overlay} frame={frame} />;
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

export {EP05_DURATION, EP05_SHOTS};
