import React, { useEffect, useMemo, useState } from 'react';
import {
  cancelRender,
  continueRender,
  delayRender,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CHARACTERS } from '../assets/characters';
import {
  applyFaceExpression,
  type FaceOverrides,
  type FacePreset,
} from '../assets/expressions';
import { applyHeroPose, createSkinRig, type HeroPose, type HeroRig } from '../assets/hero';
import { createNightStreetEnvironment } from '../assets/environments/extra';
import { createPizzaBox, disposeGroup } from '../assets/props/extraProps';

type Vec3 = [number, number, number];

/** Kanvas 3D dirender 360x640 lalu di-upscale 3x secara bilinear agar terasa soft khas PS2. */
const RENDER_W = 360;
const RENDER_H = 640;
const UPSCALE = 3;

/** 11 detik (330f): sneak 0–110, grab + wanted 110–210, chase + title 210–330. */
export const LAB_PS2_DURATION = 330;
const SHOT_GRAB = 110;
const SHOT_CHASE = 210;
const TITLE_FRAME = 246;
const STAR_FRAMES = [150, 160, 172, 232, 252] as const;

const FONT_SANS = "system-ui, 'DejaVu Sans', sans-serif";
const FONT_SERIF = "Georgia, 'DejaVu Serif', serif";
const INK = '#1B1024';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

type CameraState = { position: Vec3; lookAt: Vec3; fov: number };

function getCameraState(frame: number): CameraState {
  if (frame < SHOT_GRAB) {
    // Shot 1: kamera third-person rendah di belakang Kenz, lorong + neon terbuka.
    const p = interpolate(frame, [0, SHOT_GRAB], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.quad),
    });
    return {
      position: lerp3([0.35, 2.35, 4.15], [0.55, 2.0, 3.35], p),
      lookAt: [0.45, 1.05, -1.6],
      fov: 54,
    };
  }
  if (frame < SHOT_CHASE) {
    // Shot 2: MCU di depan Kenz dengan kotak piza di tangan.
    const local = frame - SHOT_GRAB;
    const p = interpolate(local, [0, 100], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.quad),
    });
    return {
      position: lerp3([-0.05, 1.62, 2.85], [0.25, 1.55, 2.42], p),
      lookAt: [0.55, 1.18, -0.8],
      fov: 43,
    };
  }
  // Shot 3: kamera rendah di ujung gang, Kenz lari menghampiri.
  const local = frame - SHOT_CHASE;
  const p = interpolate(local, [0, 120], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });
  return {
    position: lerp3([-0.5, 1.45, 5.0], [0.18, 1.15, 4.55], p),
    lookAt: [0.06, 1.2, -0.4],
    fov: 52,
  };
}

type HeroState = {
  pos: Vec3;
  rotY: number;
  pose: HeroPose;
  face: FacePreset;
  faceOverrides: FaceOverrides;
};

function getHeroState(frame: number): HeroState {
  if (frame < SHOT_GRAB) {
    const t = interpolate(frame, [0, 72], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.quad),
    });
    return {
      pos: lerp3([0.05, 0, 0.0], [0.78, 0, -1.02], t),
      rotY: 2.65,
      pose: frame < 72 ? 'walk' : 'idle',
      face: 'neutral',
      faceOverrides: { autoBlink: true },
    };
  }

  if (frame < SHOT_CHASE) {
    const local = frame - SHOT_GRAB;
    let pose: HeroPose = 'idle';
    let face: FacePreset = 'happy';
    let faceOverrides: FaceOverrides = { lookX: 0.35, lookY: -0.2, autoBlink: true };
    if (local >= 10 && local < 34) {
      // Merayakan piza yang berhasil diambil.
      pose = 'cheer';
      faceOverrides = { lookX: 0.3, lookY: -0.1, autoBlink: true };
    } else if (local >= 34 && local < 40) {
      pose = 'idle';
      faceOverrides = {
        lookX: 0.3,
        lookY: -0.15,
        autoBlink: true,
        mouthScaleX: 1.05,
        mouthScaleY: 0.7,
      };
    } else if (local >= 40 && local < 50) {
      // Bintang wanted pertama menyala.
      pose = 'startled';
      face = 'shock';
      faceOverrides = {
        lookX: 0.1,
        eyeScaleX: 1.35,
        eyeScaleY: 1.5,
        pupilScale: 0.6,
        browY: 0.45,
        sweat: true,
        autoBlink: false,
      };
    } else if (local >= 50) {
      pose = 'panic';
      face = 'shock';
      faceOverrides = {
        eyeScaleX: 1.3,
        eyeScaleY: 1.45,
        pupilScale: 0.65,
        browY: 0.45,
        browTilt: 0.12,
        sweat: true,
        autoBlink: false,
        mouthScaleX: 1.02,
        mouthScaleY: 1.15,
      };
    }
    return { pos: [0.45, 0, -0.8], rotY: 0.25, pose, face, faceOverrides };
  }

  const local = frame - SHOT_CHASE;
  if (local < 84) {
    const t = local / 84;
    return {
      pos: lerp3([-0.15, 0, -1.45], [0.1, 0, 1.05], t),
      rotY: 0.1,
      pose: 'run',
      face: 'shock',
      faceOverrides: {
        eyeScaleX: 1.3,
        eyeScaleY: 1.45,
        pupilScale: 0.65,
        browY: 0.5,
        browTilt: 0.14,
        sweat: true,
        autoBlink: false,
      },
    };
  }
  return {
    pos: [0.1, 0, 1.05],
    rotY: 0.14,
    pose: 'panic',
    face: 'shock',
    faceOverrides: {
      eyeScaleX: 1.3,
      eyeScaleY: 1.45,
      pupilScale: 0.65,
      browY: 0.5,
      browTilt: 0.14,
      sweat: true,
      autoBlink: false,
      mouthScaleX: 1.02,
      mouthScaleY: 1.15,
    },
  };
}

/** Posisi kotak piza yang dibawa di tangan kanan Kenz (offset diputar mengikuti rotY). */
function heldPizzaPos(state: HeroState, frame: number): Vec3 {
  const ox = 0.4;
  const oy = 1.04;
  const oz = 0.2;
  const c = Math.cos(state.rotY);
  const s = Math.sin(state.rotY);
  const t = frame / 30;
  const bob =
    state.pose === 'run'
      ? Math.abs(Math.sin(t * 13)) * 0.09
      : state.pose === 'cheer'
        ? Math.abs(Math.sin(t * 6 + 0.3)) * 0.08
        : Math.sin(t * 2.4) * 0.025;
  return [
    state.pos[0] + ox * c + oz * s,
    oy + bob + state.pos[1],
    state.pos[2] - ox * s + oz * c,
  ];
}

function getPizzaState(frame: number): { pos: Vec3; rotY: number } {
  const rest: Vec3 = [1.55, 0.5, -1.9];
  if (frame < 86) return { pos: rest, rotY: 0.4 };
  if (frame < SHOT_GRAB) {
    // Terbang melengkung dari kardus ke tangan Kenz.
    const t = interpolate(frame, [86, 106], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    const st = getHeroState(frame);
    const target = heldPizzaPos(st, frame);
    return {
      pos: [
        lerp(rest[0], target[0], t),
        lerp(rest[1], target[1], t) + Math.sin(t * Math.PI) * 0.6,
        lerp(rest[2], target[2], t),
      ],
      rotY: lerp(0.4, st.rotY + 0.2, t),
    };
  }
  const st = getHeroState(frame);
  return { pos: heldPizzaPos(st, frame), rotY: st.rotY + 0.2 };
}

const PS2Camera: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const cam = getCameraState(frame);
  camera.position.set(cam.position[0], cam.position[1], cam.position[2]);
  camera.lookAt(cam.lookAt[0], cam.lookAt[1], cam.lookAt[2]);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = cam.fov;
    camera.updateProjectionMatrix();
  }
  return null;
};

function useKenzRig(): HeroRig | null {
  const [rig, setRig] = useState<HeroRig | null>(null);

  useEffect(() => {
    const handle = delayRender('Loading LabPS2 skin');
    const loader = new THREE.TextureLoader();
    let created: HeroRig | null = null;
    let texture: THREE.Texture | null = null;
    let cancelled = false;

    const cfg = CHARACTERS.char1;
    loader.load(
      cfg.skinUrl,
      (tex) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        texture = tex;
        created = createSkinRig(tex, cfg.armStyle, cfg.face);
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
      texture?.dispose();
    };
  }, []);

  return rig;
}

type PromptInfo = { glyph: string; color: string; label: string };

function getPrompt(frame: number): PromptInfo | null {
  if (frame >= TITLE_FRAME) return null;
  if (frame < 70) return { glyph: '△', color: '#60A5FA', label: 'JALAN' };
  if (frame < 166) return { glyph: '✕', color: '#F87171', label: 'AMBIL' };
  if (frame < SHOT_CHASE) return { glyph: '✕', color: '#F87171', label: 'KABUR' };
  return { glyph: '✕', color: '#F87171', label: 'LARI' };
}

const RadarHud: React.FC<{ frame: number; wanted: number; sirenColor: string; sirenOn: number }> = ({
  frame,
  wanted,
  sirenColor,
  sirenOn,
}) => {
  const sweep = (frame * 6.5) % 360;
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.35);
  const copX = 34 + Math.sin(frame * 0.22) * 5;
  const copY = 63 + Math.cos(frame * 0.18) * 4;
  return (
    <div style={{ position: 'absolute', left: 52, top: 64, width: 140, height: 140 }}>
      <svg viewBox="0 0 100 100" width={140} height={140}>
        <defs>
          <radialGradient id="ps2RadarBg" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1F3B2B" stopOpacity={0.94} />
            <stop offset="100%" stopColor="#08120D" stopOpacity={0.94} />
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="46" fill="url(#ps2RadarBg)" stroke="#E8F5E9" strokeWidth="3" />
        <circle cx="50" cy="50" r="30" fill="none" stroke="#86EFAC" strokeOpacity={0.24} strokeWidth="1" />
        <line x1="4" y1="50" x2="96" y2="50" stroke="#86EFAC" strokeOpacity={0.22} strokeWidth="1" />
        <line x1="50" y1="4" x2="50" y2="96" stroke="#86EFAC" strokeOpacity={0.22} strokeWidth="1" />
        <g transform={`rotate(${sweep} 50 50)`}>
          <path d="M50 50 L50 6 A44 44 0 0 1 81 19 Z" fill="#86EFAC" fillOpacity={0.22} />
          <line x1="50" y1="50" x2="50" y2="6" stroke="#86EFAC" strokeWidth="1.5" strokeOpacity={0.75} />
        </g>
        {frame < 150 ? <circle cx="65" cy="63" r={3 + pulse * 1.6} fill="#FDBA74" /> : null}
        {sirenOn > 0 && frame < SHOT_CHASE && wanted > 0 ? (
          <circle cx="34" cy="39" r={3.4} fill={sirenColor} />
        ) : null}
        {frame >= SHOT_CHASE && wanted > 0 ? <circle cx={copX} cy={copY} r={3.5} fill="#F87171" /> : null}
        <polygon points="50,43 56,59 50,55 44,59" fill="#FDE68A" stroke={INK} strokeWidth="1.2" />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: -6,
          textAlign: 'center',
          fontFamily: FONT_SANS,
          fontWeight: 900,
          fontSize: 18,
          letterSpacing: 2,
          color: '#D1FAE5',
          WebkitTextStroke: `2px ${INK}`,
          paintOrder: 'stroke fill',
        }}
      >
        RADAR
      </div>
    </div>
  );
};

const WantedStars: React.FC<{ frame: number }> = ({ frame }) => {
  const allLit = frame >= STAR_FRAMES[STAR_FRAMES.length - 1];
  return (
    <div
      style={{
        position: 'absolute',
        top: 74,
        right: 168,
        display: 'flex',
        gap: 2,
        alignItems: 'center',
      }}
    >
      {STAR_FRAMES.map((starFrame, i) => {
        const lit = frame >= starFrame;
        const age = frame - starFrame;
        const pop = lit
          ? interpolate(age, [0, 8], [1.7, 1], {
              ...clamp,
              easing: Easing.out(Easing.quad),
            })
          : 1;
        const flicker = lit && allLit ? 0.72 + 0.28 * Math.max(0, Math.sin(frame * 0.9)) : 1;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              fontFamily: FONT_SANS,
              fontSize: 46,
              lineHeight: 1,
              color: lit ? '#FFD23F' : 'rgba(12,8,32,0.62)',
              WebkitTextStroke: `3px ${INK}`,
              paintOrder: 'stroke fill',
              transform: `scale(${pop})`,
              opacity: lit ? flicker : 0.95,
              textShadow: lit ? `0 4px 0 ${INK}` : 'none',
            }}
          >
            ★
          </span>
        );
      })}
    </div>
  );
};

const ObjectiveHud: React.FC<{ frame: number }> = ({ frame }) => {
  const alarm = frame >= STAR_FRAMES[0];
  return (
    <div
      style={{
        position: 'absolute',
        left: 210,
        top: 76,
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
      }}
    >
      <div
        style={{
          fontFamily: FONT_SANS,
          fontWeight: 800,
          fontSize: 20,
          letterSpacing: 1.6,
          color: '#A5B4FC',
          WebkitTextStroke: `2px ${INK}`,
          paintOrder: 'stroke fill',
        }}
      >
        23:47 · GANG MELATI
      </div>
      <div
        style={{
          fontFamily: FONT_SANS,
          fontWeight: 900,
          fontStyle: 'italic',
          fontSize: 34,
          lineHeight: 1.05,
          letterSpacing: 0.6,
          color: alarm ? '#FCA5A5' : '#FFF7D6',
          WebkitTextStroke: `3px ${INK}`,
          paintOrder: 'stroke fill',
          textShadow: `0 3px 0 ${INK}`,
        }}
      >
        {alarm ? 'KABUR DARI AREA' : 'AMBIL PIZZA'}
      </div>
    </div>
  );
};

const HUD: React.FC<{ frame: number }> = ({ frame }) => {
  const wanted = STAR_FRAMES.filter((f) => frame >= f).length;
  const sirenStrength = interpolate(frame, [148, 154, 298, 312], [0, 1, 1, 0], clamp);
  const sirenColor = Math.sin(frame * 0.55) >= 0 ? '#FF3B3B' : '#3B82FF';
  const prompt = getPrompt(frame);
  const promptPulse = 0.78 + 0.22 * Math.sin(frame * 0.5);

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 10, pointerEvents: 'none' }}>
      <RadarHud frame={frame} wanted={wanted} sirenColor={sirenColor} sirenOn={sirenStrength} />
      <WantedStars frame={frame} />
      <ObjectiveHud frame={frame} />

      {prompt ? (
        <div
          style={{
            position: 'absolute',
            left: 72,
            right: 150,
            bottom: 380,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '8px 24px',
              backgroundColor: 'rgba(10,6,26,0.82)',
              border: '3px solid rgba(255,255,255,0.85)',
              borderRadius: 14,
              opacity: promptPulse,
            }}
          >
            <span
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 900,
                fontSize: 34,
                lineHeight: 1,
                color: prompt.color,
                WebkitTextStroke: `2px ${INK}`,
                paintOrder: 'stroke fill',
              }}
            >
              {prompt.glyph}
            </span>
            <span
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 900,
                fontSize: 32,
                lineHeight: 1,
                letterSpacing: 1.5,
                color: '#FFFFFF',
              }}
            >
              {prompt.label}
            </span>
          </div>
        </div>
      ) : null}

      <TitleCard frame={frame} />
    </div>
  );
};

const TitleCard: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  if (frame < TITLE_FRAME) return null;
  const local = frame - TITLE_FRAME;
  const slam = spring({
    frame: local,
    fps,
    config: { damping: 11, stiffness: 280, mass: 0.7 },
  });
  const scale = interpolate(slam, [0, 1], [2.5, 1]);
  const opacity = interpolate(local, [0, 4], [0, 1], clamp);
  const shake = local < 12 ? Math.sin(local * 3.1) * (12 - local) * 0.7 : 0;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 880,
        height: 360,
        background:
          'linear-gradient(to bottom, rgba(8,4,22,0) 0%, rgba(8,4,22,0.74) 22%, rgba(8,4,22,0.74) 78%, rgba(8,4,22,0) 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        opacity,
      }}
    >
      <div
        style={{
          fontFamily: FONT_SANS,
          fontWeight: 900,
          fontSize: 20,
          letterSpacing: 6,
          color: '#FFE08A',
          WebkitTextStroke: `2px ${INK}`,
          paintOrder: 'stroke fill',
          marginBottom: 8,
          transform: `translateX(${shake}px)`,
        }}
      >
        PAKET PIZZA · 1 PCS
      </div>
      <div
        style={{
          fontFamily: FONT_SANS,
          fontWeight: 900,
          fontStyle: 'italic',
          fontSize: 106,
          lineHeight: 0.95,
          letterSpacing: 2,
          textAlign: 'center',
          color: '#FFD24A',
          WebkitTextStroke: `7px ${INK}`,
          paintOrder: 'stroke fill',
          textShadow: `0 7px 0 ${INK}`,
          transform: `translate(${shake}px, 0) scale(${scale})`,
        }}
      >
        MISI BERES
      </div>
      <div
        style={{
          marginTop: 22,
          fontFamily: FONT_SERIF,
          fontStyle: 'italic',
          fontWeight: 600,
          fontSize: 30,
          lineHeight: 1.2,
          textAlign: 'center',
          color: '#FFF3D6',
          WebkitTextStroke: `2px ${INK}`,
          paintOrder: 'stroke fill',
          padding: '0 90px',
        }}
      >
        Pizza dapat. Harga belum dibayar.
      </div>
    </div>
  );
};

export const LabPS2Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const rig = useKenzRig();
  const street = useMemo(() => createNightStreetEnvironment({ includePizza: false }), []);
  const pizza = useMemo(() => createPizzaBox(), []);

  useEffect(() => () => street.dispose(), [street]);
  useEffect(() => () => disposeGroup(pizza), [pizza]);

  const heroState = getHeroState(frame);
  const pizzaState = getPizzaState(frame);

  // Terapkan transform & pose sinkron saat render agar still headless deterministik.
  if (rig) {
    rig.root.position.set(heroState.pos[0], heroState.pos[1], heroState.pos[2]);
    rig.root.rotation.y = heroState.rotY;
    applyHeroPose(rig, frame, fps, heroState.pose, 0);
    if (rig.face) {
      applyFaceExpression(rig.face, frame, fps, heroState.face, {
        ...heroState.faceOverrides,
        autoBlink: heroState.faceOverrides.autoBlink ?? true,
      });
    }
    if (frame >= SHOT_CHASE) {
      rig.head.rotation.y += Math.sin(((frame - SHOT_CHASE) / fps) * 4) * 0.1;
    }
  }
  pizza.position.set(pizzaState.pos[0], pizzaState.pos[1], pizzaState.pos[2]);
  pizza.rotation.set(0, pizzaState.rotY, 0);

  const sirenStrength = interpolate(frame, [148, 154, 298, 312], [0, 1, 1, 0], clamp);
  const sirenColor = Math.sin(frame * 0.55) >= 0 ? '#FF3B3B' : '#3B82FF';
  const scanY = (frame * 14) % (RENDER_H * UPSCALE);
  const scale = width / RENDER_W;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor: '#0B0820',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: RENDER_W,
          height: RENDER_H,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
      >
        <ThreeCanvas
          width={RENDER_W}
          height={RENDER_H}
          dpr={1}
          camera={{ position: getCameraState(frame).position, fov: getCameraState(frame).fov }}
          gl={{ antialias: false, powerPreference: 'low-power' }}
        >
          <color attach="background" args={['#0B0820']} />
          <fog attach="fog" args={['#130E2C', 3.2, 15]} />
          <PS2Camera frame={frame} />
          <ambientLight intensity={0.82} color="#A9B8FF" />
          <directionalLight position={[2.5, 5, 3]} intensity={0.68} color="#B9A7FF" />
          <pointLight position={[0.8, 2.2, 2.5]} intensity={14} color="#C7D2FE" distance={9} />
          <pointLight position={[-1.0, 3.2, 0.9]} intensity={14} color="#FFE9A8" distance={8} />
          <pointLight position={[1.3, 2.7, -3.4]} intensity={16} color="#F472B6" distance={7} />
          <pointLight position={[-1.4, 2.8, -3.4]} intensity={14} color="#22D3EE" distance={7} />
          <pointLight
            position={[0.8, 2.3, 1.4]}
            intensity={sirenStrength * 16}
            color={sirenColor}
            distance={8}
          />
          <primitive object={street.root} />
          <primitive object={pizza} />
          {rig ? <primitive object={rig.root} /> : null}
        </ThreeCanvas>
      </div>

      {/* Kilat sirine merah/biru */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 4,
          backgroundColor: sirenColor,
          opacity: sirenStrength * 0.11,
        }}
      />

      {/* Pita scan bergerak tipis + scanline statis + vignette */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: scanY - 90,
          height: 180,
          zIndex: 5,
          background: 'linear-gradient(to bottom, rgba(180,160,255,0), rgba(180,160,255,0.06), rgba(180,160,255,0))',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 6,
          backgroundImage:
            'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 42%, rgba(6,2,22,0.62) 100%), repeating-linear-gradient(to bottom, rgba(8,4,24,0.16) 0px, rgba(8,4,24,0.16) 2px, rgba(8,4,24,0) 2px, rgba(8,4,24,0) 4px)',
        }}
      />

      <HUD frame={frame} />
    </div>
  );
};
