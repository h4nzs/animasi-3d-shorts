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
import {createCafeEnvironment, createCozyRoomEnvironment, createSidewalkEnvironment} from '../assets/environments/extra';
import {createRooftopEnvironment} from '../assets/environments/vibes';
import {createCampusParkEnvironment} from '../assets/environments/ep02';
import {createMug} from '../assets/props/officeProps';
import {createPhone} from '../assets/props/extraProps';
import {disposeEp02Group} from '../assets/props/ep02Props';
import {
  createBinoculars,
  createCrustlessSandwich,
  createCrustPile,
  createFryBox,
  createJacket,
  createPaperBag,
  createPigeon,
  createShrineBoard,
  createUmbrella,
  posePigeon,
} from '../assets/props/ep03Props';
import {
  EP03_AMBIENT_SEGMENTS,
  EP03_CAPTIONS,
  EP03_DURATION,
  EP03_JOB_STARTS,
  EP03_JOBS,
  EP03_OVERLAYS,
  EP03_SFX,
  EP03_SHOTS,
  getActiveStoryShot,
  STORY_CHARACTER,
  STORY_PHASE,
  STORY_SPEAKER_COLOR,
  type StoryActor,
  type StoryBeat,
  type StoryEnv,
  type StoryOverlay,
  type StoryShot,
} from '../episodes/ep03';

type LoadedRigs = Partial<Record<CharacterId, HeroRig>>;

const STORY_IDS = Array.from(new Set(Object.values(STORY_CHARACTER)));
const STORY_IDS_KEY = STORY_IDS.join(',');

const ATMO: Record<
  StoryEnv,
  {bg: string; fog: [string, number, number] | null; ambient: [string, number]; dir: [string, number, [number, number, number]]; point: [string, number, [number, number, number], number] | null}
> = {
  cafe: {
    bg: '#2A1C14',
    fog: null,
    ambient: ['#FFE7C8', 1.0],
    dir: ['#FFD3A0', 1.0, [2, 5, 4]],
    point: ['#FFD9A0', 8, [0, 3, 1], 8],
  },
  park: {
    bg: '#F2B67A',
    fog: ['#F2B67A', 12, 28],
    ambient: ['#FFE6CC', 0.9],
    dir: ['#FFC98A', 1.25, [4, 6.5, 3.5]],
    point: ['#FFD9A0', 9, [-2.5, 2.7, -0.5], 6],
  },
  city: {
    bg: '#93A4BA',
    fog: ['#93A4BA', 14, 34],
    ambient: ['#F1F6FF', 1.08],
    dir: ['#E4EDFA', 1.02, [3, 6, 4]],
    point: ['#FFE2A8', 8, [2.2, 3, -0.8], 10],
  },
  room: {
    bg: '#2A2033',
    fog: null,
    ambient: ['#DDD6FE', 0.85],
    dir: ['#FDE68A', 0.95, [2, 5, 3]],
    point: ['#FBBF24', 10, [1.05, 2.4, 0.55], 9],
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
const rand = (n: number) => {
  const x = Math.sin(n * 12.9898 + 4.1414) * 43758.5453;
  return x - Math.floor(x);
};
const lerp3 = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

function useStoryRigs(idsKey: string): LoadedRigs | null {
  const [rigs, setRigs] = useState<LoadedRigs | null>(null);

  useEffect(() => {
    const handle = delayRender('Loading EP03 skins');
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

function applyStoryActor(rig: HeroRig, actor: StoryActor, localFrame: number, fps: number, phaseOffset: number, talking = false) {
  const {index, beat} = getActiveBeatInfo(actor.beats, localFrame);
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
  const {pos, rotY} = resolveActorTransform(actor, localFrame, index);
  rig.root.position.set(pos[0], pos[1], pos[2]);
  rig.root.rotation.set(0, rotY, 0);
}

const smooth = (v: number) => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};

type MugPose = {w: number; ax: number; az: number; el: number};
const MUG_SIT: MugPose = {w: 0.08, ax: 0, az: -0.06, el: -0.55};
const MUG_HIGH: MugPose = {w: 0.05, ax: 0.1, az: 0.3, el: -1.85};
const MUG_LOW: MugPose = {w: 0.35, ax: -1.55, az: -0.1, el: 0};

const blendMugPose = (a: MugPose, b: MugPose, t: number): MugPose => ({
  w: lerp(a.w, b.w, t),
  ax: lerp(a.ax, b.ax, t),
  az: lerp(a.az, b.az, t),
  el: lerp(a.el, b.el, t),
});

/** Pose lengan + posisi mug Kenz saat mendorong (S04) / menarik (S06) mug di meja kafe. */
function kenzMugState(shotId: string, localFrame: number): {pose: MugPose; mugX: number} {
  if (shotId === 'S04') {
    if (localFrame < 12) return {pose: blendMugPose(MUG_SIT, MUG_HIGH, smooth(localFrame / 12)), mugX: 1.78};
    if (localFrame < 44) {
      const t = smooth((localFrame - 12) / 32);
      return {pose: blendMugPose(MUG_HIGH, MUG_LOW, t), mugX: lerp(1.78, 1.22, t)};
    }
    if (localFrame < 52) return {pose: MUG_LOW, mugX: 1.22};
    if (localFrame < 74) return {pose: blendMugPose(MUG_LOW, MUG_SIT, smooth((localFrame - 52) / 22)), mugX: 1.22};
    return {pose: MUG_SIT, mugX: 1.22};
  }
  if (shotId === 'S06') {
    if (localFrame < 4) return {pose: MUG_LOW, mugX: 1.22};
    if (localFrame < 30) {
      const t = smooth((localFrame - 4) / 26);
      return {pose: blendMugPose(MUG_LOW, MUG_HIGH, t), mugX: lerp(1.22, 1.78, t)};
    }
    if (localFrame < 38) return {pose: MUG_HIGH, mugX: 1.78};
    if (localFrame < 56) return {pose: blendMugPose(MUG_HIGH, MUG_SIT, smooth((localFrame - 38) / 18)), mugX: 1.78};
    return {pose: MUG_SIT, mugX: 1.78};
  }
  return {pose: MUG_SIT, mugX: 1.78};
}

const StoryActorView: React.FC<{
  rig: HeroRig;
  actor: StoryActor;
  localFrame: number;
  fps: number;
  shotFrames: number;
  shotId: string;
  talking: boolean;
}> = ({rig, actor, localFrame, fps, shotFrames, shotId, talking}) => {
  const visible = localFrame >= (actor.from ?? 0) && localFrame < (actor.to ?? shotFrames);
  if (!visible) return null;
  applyStoryActor(rig, actor, localFrame, fps, STORY_PHASE[actor.key], talking);
  if (actor.key === 'kenz' && (shotId === 'S04' || shotId === 'S06')) {
    const {pose} = kenzMugState(shotId, localFrame);
    rig.waist.rotation.x = pose.w;
    rig.rightArm.rotation.x = pose.ax;
    rig.rightArm.rotation.z = pose.az;
    rig.rightElbow.rotation.x = pose.el;
  }
  rig.root.updateMatrixWorld(true);
  return <primitive object={rig.root} />;
};

/** Menempelkan posisi mug ke tangan Kenz setelah seluruh rig dipose. */
const MugSync: React.FC<{rig: HeroRig | undefined; mug: THREE.Object3D | undefined; shotId: string; localFrame: number}> = ({
  rig,
  mug,
  shotId,
  localFrame,
}) => {
  if (!rig || !mug || (shotId !== 'S04' && shotId !== 'S06')) return null;
  const {mugX} = kenzMugState(shotId, localFrame);
  mug.position.set(mugX, 0.897, 0.55);
  return null;
};

/** Menempelkan ponsel ke titik tengah kedua tangan Noelle, layar menghadap wajah. */
const PhoneSync: React.FC<{rig: HeroRig | undefined; phone: THREE.Object3D | undefined; visible: boolean}> = ({
  rig,
  phone,
  visible,
}) => {
  if (!phone) return null;
  if (!rig || !visible) {
    phone.visible = false;
    return null;
  }
  rig.root.updateMatrixWorld(true);
  const right = rig.rightElbow.localToWorld(new THREE.Vector3(0, -0.375, 0));
  const left = rig.leftElbow.localToWorld(new THREE.Vector3(0, -0.375, 0));
  const mid = right.clone().add(left).multiplyScalar(0.5);
  const scale = 0.64;
  const up = new THREE.Vector3(0, 1, 0);
  const center = mid.clone().add(new THREE.Vector3(0, 0.08, 0.01));
  // Layar menghadap muka Noelle dengan kemiringan wajar (~35° dari vertikal), bukan rebah.
  const zAxis = new THREE.Vector3(0, 0.58, -0.82).applyQuaternion(rig.root.quaternion).normalize();
  const xAxis = up.clone().cross(zAxis).normalize();
  const yAxis = zAxis.clone().cross(xAxis).normalize();
  const basis = new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis);
  phone.visible = true;
  phone.scale.setScalar(scale);
  phone.quaternion.setFromRotationMatrix(basis);
  phone.position.copy(center).addScaledVector(yAxis, -0.39 * scale);
  return null;
};

const AttachedProp: React.FC<{
  parent: THREE.Object3D | undefined;
  prop: THREE.Object3D | undefined;
  visible: boolean;
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
}> = ({parent, prop, visible, position, rotation, scale}) => {
  useEffect(() => {
    if (!parent || !prop || !visible) return;
    parent.add(prop);
    return () => {
      parent.remove(prop);
    };
  }, [parent, prop, visible]);

  if (!prop) return null;
  prop.position.set(position[0], position[1], position[2]);
  prop.rotation.set(rotation?.[0] ?? 0, rotation?.[1] ?? 0, rotation?.[2] ?? 0);
  if (Array.isArray(scale)) prop.scale.set(scale[0], scale[1], scale[2]);
  else prop.scale.setScalar(scale ?? 1);
  prop.visible = visible;
  return null;
};

const RainFx: React.FC<{
  frame: number;
  count: number;
  top: number;
  centerX: number;
  spanX: number;
  centerZ: number;
  spanZ: number;
  color: string;
  opacity: number;
}> = ({frame, count, top, centerX, spanX, centerZ, spanZ, color, opacity}) => {
  const {geometry, material, lines, seeds} = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 6), 3));
    const mat = new THREE.LineBasicMaterial({color, transparent: true, opacity, depthWrite: false});
    const obj = new THREE.LineSegments(geo, mat);
    obj.frustumCulled = false;
    const sd = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      sd[i * 3] = rand(i * 3 + 1);
      sd[i * 3 + 1] = rand(i * 3 + 2);
      sd[i * 3 + 2] = rand(i * 3 + 3);
    }
    return {geometry: geo, material: mat, lines: obj, seeds: sd};
  }, [count, color, opacity]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  const attr = geometry.attributes.position as THREE.BufferAttribute;
  const arr = attr.array as Float32Array;
  for (let i = 0; i < count; i++) {
    const sx = seeds[i * 3];
    const sy = seeds[i * 3 + 1];
    const sr = seeds[i * 3 + 2];
    const speed = 0.34 + sr * 0.26;
    const y = top - ((sy * top + frame * speed) % top);
    const x = centerX + (sx - 0.5) * spanX + (top - y) * 0.09;
    const z = centerZ + (rand(i * 3 + 7) - 0.5) * spanZ;
    arr[i * 6] = x;
    arr[i * 6 + 1] = y;
    arr[i * 6 + 2] = z;
    arr[i * 6 + 3] = x + 0.07;
    arr[i * 6 + 4] = y + 0.48;
    arr[i * 6 + 5] = z;
  }
  attr.needsUpdate = true;
  return <primitive object={lines} />;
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
  const fog = useMemo(() => (config.fog ? new THREE.Fog(config.fog[0], config.fog[1], config.fog[2]) : null), [config.fog]);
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
      {c.point ? <pointLight position={c.point[2]} intensity={c.point[1]} color={c.point[0]} distance={c.point[3]} decay={2} /> : null}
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
  const a = envelope(frame, overlay.start, overlay.end, 6);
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
      <span style={{width: 9, height: 9, borderRadius: 99, backgroundColor: '#F9A8D4', display: 'inline-block'}} />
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
      <div style={{fontSize: 24, fontWeight: 800, letterSpacing: 7, color: '#FDE68A', textTransform: 'uppercase'}}>{overlay.eyebrow}</div>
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
  const active = EP03_CAPTIONS.find((c) => frame >= c.start && frame < c.end);
  if (!active) return null;
  const inP = interpolate(frame, [active.start, active.start + 5], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const outP = interpolate(frame, [active.end - 4, active.end], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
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

export const EP03Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const {shot, localFrame} = getActiveStoryShot(frame);
  const rigs = useStoryRigs(STORY_IDS_KEY);

  const world = useMemo(() => {
    const cafe = createCafeEnvironment();
    const mug = createMug('#F97316');
    mug.position.set(1.78, 0.897, 0.55);
    cafe.root.add(mug);

    const park = createCampusParkEnvironment();

    const city = createSidewalkEnvironment();

    const room = createCozyRoomEnvironment();
    const board = createShrineBoard();
    board.position.set(0.25, 2.0, -2.44);
    room.root.add(board);
    const fryBox = createFryBox(6);
    fryBox.position.set(1.04, 0.64, -1.06);
    fryBox.rotation.y = -0.25;
    room.root.add(fryBox);
    const phoneWorld = createPhone();
    phoneWorld.visible = false;
    room.root.add(phoneWorld);

    const rooftop = createRooftopEnvironment('sunset');
    const pigeon = createPigeon();
    pigeon.position.set(1.55, 0.5, -2.65);
    pigeon.scale.setScalar(1.35);
    rooftop.root.add(pigeon);
    const crustPile = createCrustPile();
    crustPile.position.set(0.92, 0, -2.28);
    crustPile.scale.setScalar(1.3);
    rooftop.root.add(crustPile);

    const binoculars = createBinoculars();
    const umbrella = createUmbrella();
    const jacket = createJacket();
    const sandwichK = createCrustlessSandwich();
    const sandwichN = createCrustlessSandwich();
    const paperBag = createPaperBag();
    paperBag.position.set(0.62, 0, -2.72);
    rooftop.root.add(paperBag);
    const phone = createPhone();
    // Cangkang ponsel berwarna + kamera di sisi belakang agar terbaca dari kamera saat layar menghadap Noelle.
    const phoneCase = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.82, 0.03), new THREE.MeshLambertMaterial({color: '#FBCFE8'}));
    phoneCase.position.set(0, 0.39, -0.055);
    const lensMat = new THREE.MeshBasicMaterial({color: '#1F2937'});
    const lensA = new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), lensMat);
    lensA.position.set(0.1, 0.62, -0.072);
    lensA.rotation.y = Math.PI;
    const lensB = new THREE.Mesh(new THREE.CircleGeometry(0.035, 10), lensMat);
    lensB.position.set(0.02, 0.68, -0.072);
    lensB.rotation.y = Math.PI;
    const speakerDot = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.025), new THREE.MeshBasicMaterial({color: '#F472B6'}));
    speakerDot.position.set(0, 0.16, -0.072);
    speakerDot.rotation.y = Math.PI;
    phone.add(phoneCase, lensA, lensB, speakerDot);

    return {cafe, mug, park, city, room, board, fryBox, phoneWorld, rooftop, pigeon, crustPile, binoculars, umbrella, jacket, sandwichK, sandwichN, paperBag, phone};
  }, []);

  useEffect(
    () => () => {
      disposeEp02Group(world.cafe.root);
      disposeEp02Group(world.park.root);
      disposeEp02Group(world.city.root);
      disposeEp02Group(world.room.root);
      disposeEp02Group(world.rooftop.root);
      disposeEp02Group(world.binoculars);
      disposeEp02Group(world.umbrella);
      disposeEp02Group(world.jacket);
      disposeEp02Group(world.sandwichK);
      disposeEp02Group(world.sandwichN);
      disposeEp02Group(world.phone);
    },
    [world],
  );

  if (!shot) return null;

  // --- Deterministic prop staging per shot ---
  const rooftopFloorPigeon = ['S25', 'S26', 'S27', 'S28', 'S29', 'S30', 'S31', 'S32', 'S33', 'S34', 'S35', 'S36', 'S37'].includes(shot.id);
  if (shot.env === 'rooftop') {
    if (rooftopFloorPigeon) {
      world.pigeon.position.set(0.95, 0, -2.36);
      world.pigeon.rotation.set(0, -0.5, 0);
      posePigeon(world.pigeon, frame, 'peck');
    } else {
      world.pigeon.position.set(1.55, 0.5, -2.65);
      world.pigeon.rotation.set(0, -0.15, 0);
      posePigeon(world.pigeon, frame, 'idle');
    }
  }
  world.crustPile.visible = rooftopFloorPigeon;
  world.paperBag.visible = ['S29', 'S30', 'S31', 'S32', 'S33', 'S34', 'S35', 'S36', 'S37'].includes(shot.id);

  if (shot.env === 'cafe') {
    if (shot.id === 'S05') world.mug.position.set(1.22, 0.897, 0.55);
    else if (shot.id !== 'S04' && shot.id !== 'S06') world.mug.position.set(1.78, 0.897, 0.55);
  }

  const n = rigs?.char8;
  const k = rigs?.char1;
  const shotId = shot.id;
  const binocVisible = ['S01', 'S22', 'S23', 'S24'].includes(shotId);
  const umbrellaVisible = ['S11', 'S13', 'S14'].includes(shotId);
  const jacketVisible = ['S07', 'S09', 'S10'].includes(shotId);
  const phoneVisible = shotId === 'S16';
  const sandwichKVisible = ['S30', 'S34'].includes(shotId);
  const sandwichNVisible = shotId === 'S35';
  const activeCaption = EP03_CAPTIONS.find((c) => frame >= c.start && frame < c.end);
  const talkingKey = activeCaption?.speaker;

  return (
    <AbsoluteFill style={{backgroundColor: ATMO[shot.env].bg, overflow: 'hidden'}}>
      {EP03_JOBS.map((job, i) => (
        <Sequence key={job.id} from={EP03_JOB_STARTS[i]} durationInFrames={job.durationInFrames} layout="none">
          <Audio src={staticFile(job.audio)} />
        </Sequence>
      ))}
      {EP03_AMBIENT_SEGMENTS.map((seg, i) => (
        <Sequence key={`amb-${i}`} from={seg.start} durationInFrames={seg.frames} layout="none">
          <Audio src={staticFile(seg.audio)} loop volume={1.1} />
        </Sequence>
      ))}
      {EP03_SFX.map((sfx, i) => (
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
        <group visible={shot.env === 'park'}>
          <primitive object={world.park.root} />
        </group>
        <group visible={shot.env === 'city'}>
          <primitive object={world.city.root} />
        </group>
        {shot.env === 'city' ? (
          <RainFx frame={frame} count={210} top={7} centerX={0} spanX={12} centerZ={0.8} spanZ={5} color="#BFDBFE" opacity={0.5} />
        ) : null}
        <group visible={shot.env === 'room'}>
          <primitive object={world.room.root} />
          <primitive object={world.phone} />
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
              shotId={shotId}
              talking={talkingKey === actor.key}
            />
          );
        })}
        <MugSync rig={k} mug={world.mug} shotId={shotId} localFrame={localFrame} />
        <PhoneSync rig={n} phone={world.phone} visible={phoneVisible} />

        <AttachedProp parent={k?.head} prop={world.binoculars} visible={binocVisible} position={[0, 0.13, 0.39]} scale={0.9} />
        <AttachedProp parent={n?.root} prop={world.umbrella} visible={umbrellaVisible} position={[0.36, 1.22, 0.42]} rotation={[-0.06, 0, -0.26]} />
        <AttachedProp parent={n?.waist} prop={world.jacket} visible={jacketVisible} position={[0, 0, 0]} />
        <AttachedProp parent={k?.root} prop={world.sandwichK} visible={sandwichKVisible} position={[-0.08, 1.25, 0.62]} rotation={[-0.1, 0, 0]} />
        <AttachedProp parent={n?.root} prop={world.sandwichN} visible={sandwichNVisible} position={[-0.06, 1.42, 0.38]} rotation={[0.2, 0, 0]} scale={0.68} />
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

      {EP03_OVERLAYS.map((overlay, i) => {
        if (overlay.kind === 'tag') return <TagCard key={i} overlay={overlay} frame={frame} />;
        return <EndCard key={i} overlay={overlay} frame={frame} />;
      })}
    </AbsoluteFill>
  );
};

export {EP03_DURATION, EP03_SHOTS};
