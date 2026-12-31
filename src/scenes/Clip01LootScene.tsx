import React, { useEffect, useMemo, useState } from 'react';
import {
  AbsoluteFill,
  Audio,
  cancelRender,
  continueRender,
  delayRender,
  Easing,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CHARACTERS } from '../assets/characters';
import { applyHeroPose, createSkinRig, type HeroRig } from '../assets/hero';
import { createSkyEnvironment } from '../assets/environments/clip01';
import { createOutpostEnvironment } from '../assets/environments/clip01Loot';
import {
  createBuilding,
  createBurnSmoke,
  createRifle,
  createWeaponCrate,
  updateBurnSmoke,
} from '../assets/props/clip01LootProps';
import { createExplosion, createFighterJet, setJetFlames, updateExplosion } from '../assets/props/clip01Props';
import { Captions } from '../components/Captions';
import {
  CLIP01LOOT_AMBIENT,
  CLIP01LOOT_AUDIO,
  CLIP01LOOT_CAPTIONS,
  CLIP01LOOT_HUD,
  CLIP01LOOT_OVERLAY,
  CLIP01LOOT_SFX,
  CLIP01LOOT_SHOTS,
} from '../episodes/clip01Loot';

type Vec3 = [number, number, number];
type CameraState = { position: Vec3; lookAt: Vec3; fov: number };

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

const BUILDING_POS: Vec3 = [2.15, 0, -10.5];
const JET_TARGET: Vec3 = [2.08, 3.15, -10.1];
const JET_START_FRAME = 146;
// Pegangan senapan lokal (relatif waist) selaras dengan posisi kedua tangan.
const RIFLE_HOLD_POS: Vec3 = [-0.017, 0.563, 0.332];
const RIFLE_HOLD_ROT: Vec3 = [-0.528, 1.107, -0.018];
const RIFLE_TPV_POS: Vec3 = [-0.434, 0.505, 0.156];
const RIFLE_TPV_ROT: Vec3 = [-0.869, -0.231, -0.107];

function useOnyxRig(): HeroRig | null {
  const [rig, setRig] = useState<HeroRig | null>(null);

  useEffect(() => {
    const handle = delayRender('Loading Clip01Loot Onyx skin');
    const loader = new THREE.TextureLoader();
    let tex: THREE.Texture | null = null;
    let created: HeroRig | null = null;
    let cancelled = false;

    loader.load(
      CHARACTERS.char19.skinUrl,
      (loaded) => {
        if (cancelled) {
          loaded.dispose();
          return;
        }
        tex = loaded;
        created = createSkinRig(loaded, CHARACTERS.char19.armStyle, CHARACTERS.char19.face);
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
  }, []);

  return rig;
}

function getCamera(frame: number): CameraState {
  const shot =
    CLIP01LOOT_SHOTS.find((s) => frame >= s.start && frame < s.end) ??
    CLIP01LOOT_SHOTS[CLIP01LOOT_SHOTS.length - 1];

  if (shot.id === 'loot') {
    const t = interpolate(frame, [0, 120], [0, 1], clamp);
    return {
      position: [lerp(-0.5, -0.42, t), lerp(1.68, 1.58, t), lerp(4.95, 4.68, t)],
      lookAt: [lerp(-0.56, -0.46, t), lerp(0.78, 0.86, t), -0.08],
      fov: 45,
    };
  }

  // Shot impact (120–360): TPV 3/4 lebar; gedung di kanan-belakang karakter.
  const pre = interpolate(frame, [120, 180], [0, 1], clamp);
  const basePos: Vec3 = [lerp(0.42, 0.34, pre), lerp(1.92, 1.84, pre), lerp(6.02, 5.86, pre)];
  const baseLook: Vec3 = [lerp(0.36, 0.38, pre), 1.42, -2.0];

  if (frame >= 180) {
    const since = frame - 180;
    const push = interpolate(frame, [180, 360], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.quad),
    });
    const targetPos = lerp3(basePos, [0.2, 1.74, 5.38], push);
    const targetLook = lerp3(baseLook, [0.3, 1.52, -2.4], push);
    const amp = Math.max(0, 1 - since / 40) * 0.3;
    return {
      position: [
        targetPos[0] + Math.sin(frame * 3.4) * amp,
        targetPos[1] + Math.cos(frame * 2.9) * amp * 0.8,
        targetPos[2],
      ],
      lookAt: [
        targetLook[0] + Math.sin(frame * 2.6) * amp * 0.4,
        targetLook[1] + Math.cos(frame * 2.2) * amp * 0.5,
        targetLook[2],
      ],
      fov: lerp(48, 45, push),
    };
  }

  return { position: basePos, lookAt: baseLook, fov: 48 };
}

const LootCamera: React.FC<{ state: CameraState }> = ({ state }) => {
  const { camera } = useThree();
  camera.position.set(state.position[0], state.position[1], state.position[2]);
  camera.lookAt(state.lookAt[0], state.lookAt[1], state.lookAt[2]);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = state.fov;
    camera.updateProjectionMatrix();
  }
  return null;
};

const LootWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rig = useOnyxRig();

  const sky = useMemo(() => createSkyEnvironment(), []);
  const outpost = useMemo(() => createOutpostEnvironment(), []);
  const crate = useMemo(() => createWeaponCrate(), []);
  const crateRifle = useMemo(() => createRifle(), []);
  const heldRifle = useMemo(() => createRifle(), []);
  const intactBuilding = useMemo(() => createBuilding({ ruined: false }), []);
  const ruinedBuilding = useMemo(() => createBuilding({ ruined: true }), []);
  const explosion = useMemo(() => createExplosion(), []);
  const burnSmoke = useMemo(() => createBurnSmoke(), []);
  const jet = useMemo(
    () => createFighterJet({ body: '#DC2626', accent: '#F8FAFC', glass: '#38BDF8' }),
    [],
  );

  useEffect(() => () => sky.dispose(), [sky]);
  useEffect(() => () => outpost.dispose(), [outpost]);
  useEffect(() => () => crate.dispose(), [crate]);
  useEffect(() => () => crateRifle.dispose(), [crateRifle]);
  useEffect(() => () => heldRifle.dispose(), [heldRifle]);
  useEffect(() => () => intactBuilding.dispose(), [intactBuilding]);
  useEffect(() => () => ruinedBuilding.dispose(), [ruinedBuilding]);
  useEffect(() => () => explosion.dispose(), [explosion]);
  useEffect(() => () => burnSmoke.dispose(), [burnSmoke]);
  useEffect(() => () => jet.dispose(), [jet]);

  // Senapan di dalam peti.
  useEffect(() => {
    crate.group.add(crateRifle.group);
    return () => {
      crate.group.remove(crateRifle.group);
    };
  }, [crate, crateRifle]);

  const shot =
    CLIP01LOOT_SHOTS.find((s) => frame >= s.start && frame < s.end) ??
    CLIP01LOOT_SHOTS[CLIP01LOOT_SHOTS.length - 1];
  const cam = getCamera(frame);
  const pickup = CLIP01LOOT_OVERLAY.pickupFrame;
  const looted = frame >= pickup;

  // Penempatan properti statis.
  crate.group.position.set(-1.02, 0, -0.12);
  crate.group.rotation.set(0, 0.34, 0);
  crateRifle.group.position.set(-0.08, 0.53, 0.04);
  crateRifle.group.rotation.set(0.04, 0.22, 0.08);
  crateRifle.group.visible = !looted;

  intactBuilding.group.position.set(...BUILDING_POS);
  ruinedBuilding.group.position.set(...BUILDING_POS);
  intactBuilding.group.visible = frame < CLIP01LOOT_OVERLAY.impactFrame;
  ruinedBuilding.group.visible = frame >= CLIP01LOOT_OVERLAY.impactFrame;

  // Jet kamikaze: muncul mendadak & makin cepat sebelum menghantam gedung (frame 146–180).
  const jetVisible = frame >= JET_START_FRAME && frame < CLIP01LOOT_OVERLAY.impactFrame;
  jet.group.visible = jetVisible;
  if (jetVisible) {
    const raw = interpolate(frame, [JET_START_FRAME, 179], [0, 1], clamp);
    const p = Math.pow(raw, 2.35);
    const arc = Math.sin(raw * Math.PI);
    const x = lerp(5.6, JET_TARGET[0], p) - arc * 0.2;
    const y = lerp(8.4, JET_TARGET[1], p) + arc * 0.45;
    const z = lerp(-3.6, JET_TARGET[2] + 0.35, p);
    jet.group.position.set(x, y, z);
    jet.group.scale.setScalar(lerp(0.42, 1.02, p));
    jet.group.rotation.set(0, 0, 0);
    jet.group.lookAt(JET_TARGET[0], JET_TARGET[1], JET_TARGET[2]);
    jet.group.rotateY(Math.PI);
    jet.group.rotateZ(-0.7 * (1 - raw) + 0.24);
    setJetFlames(jet.flames, 1, frame);
  } else {
    setJetFlames(jet.flames, 0, frame);
  }

  // Ledakan + asap pasca-impact.
  explosion.group.position.set(2.05, 3.0, -10.0);
  explosion.group.scale.setScalar(2.12);
  const sinceImpact = frame - CLIP01LOOT_OVERLAY.impactFrame;
  if (sinceImpact >= 0 && sinceImpact <= 76) {
    updateExplosion(explosion.group, sinceImpact / 72);
  } else {
    updateExplosion(explosion.group, -1);
  }

  burnSmoke.group.position.set(2.15, 0, -10.5);
  burnSmoke.group.visible = sinceImpact >= 4;
  if (sinceImpact >= 4) {
    updateBurnSmoke(burnSmoke.group, sinceImpact / 30);
  }

  // Karakter Onyx (char19) di outpost.
  if (rig) {
    const inLoot = shot.id === 'loot';
    rig.root.visible = true;
    if (inLoot) {
      rig.root.position.set(-0.5, 0, 0.28);
      rig.root.rotation.set(0, 0.28, 0);
    } else {
      rig.root.position.set(-0.05, 0, 0.52);
      rig.root.rotation.set(0, Math.PI, 0);
    }

    applyHeroPose(rig, frame, fps, 'idle', 0.2);

    if (inLoot) {
      const crouch = interpolate(frame, [0, 54, 86, 120], [0.92, 0.92, 0.02, 0.02], {
        ...clamp,
        easing: Easing.inOut(Easing.quad),
      });
      const grab = Math.sin(frame * 0.22);
      const holding = interpolate(frame, [58, 88], [0, 1], clamp);

      rig.waist.position.y = 0.75 - crouch * 0.35;
      rig.waist.rotation.x = crouch * 0.34;
      rig.body.position.y = 0;
      rig.leftLeg.rotation.x = -crouch * 0.92;
      rig.rightLeg.rotation.x = -crouch * 0.92;
      rig.leftKnee.rotation.x = 0.03 + crouch * 1.72;
      rig.rightKnee.rotation.x = 0.03 + crouch * 1.72;
      rig.leftLeg.rotation.z = 0.1;
      rig.rightLeg.rotation.z = -0.1;

      // Tangan mengaduk peti -> mengangkat senapan.
      rig.leftArm.rotation.x = lerp(-0.72 - grab * 0.14, -0.68, holding);
      rig.leftArm.rotation.z = lerp(0.22, -0.24, holding);
      rig.leftElbow.rotation.x = lerp(-1.05 + grab * 0.18, -1.68, holding);
      rig.rightArm.rotation.x = lerp(-0.86 + grab * 0.12, -0.16, holding);
      rig.rightArm.rotation.z = lerp(-0.2, 0.72, holding);
      rig.rightElbow.rotation.x = lerp(-1.0 - grab * 0.16, -1.52, holding);
      rig.head.rotation.x = 0.16 + crouch * 0.16;
      rig.head.rotation.y = lerp(0.12 + Math.sin(frame * 0.12) * 0.06, 0.02, holding);
    } else {
      // Shot TPV: awalnya sibuk dengan senapan, lalu menoleh ke gedung saat ledakan.
      const idleBob = Math.sin(frame * 0.18) * 0.015;
      rig.body.position.y = idleBob;
      rig.waist.rotation.x = 0.04;
      rig.leftArm.rotation.x = 0.05;
      rig.leftArm.rotation.z = 0.08;
      rig.leftElbow.rotation.x = -0.12;
      rig.rightArm.rotation.x = 0.36;
      rig.rightArm.rotation.z = -0.36;
      rig.rightElbow.rotation.x = -1.98;

      const turnIn = interpolate(frame, [180, 212], [0, 1], {
        ...clamp,
        easing: Easing.out(Easing.cubic),
      });
      const turnOut = interpolate(frame, [252, 288], [0, 1], {
        ...clamp,
        easing: Easing.inOut(Easing.quad),
      });
      const look = Math.min(turnIn, 1 - turnOut);
      const jolt = frame >= 180 ? Math.exp(-(frame - 180) / 10) : 0;

      rig.head.rotation.y = -look * 1.52;
      rig.head.rotation.x = look * -0.22 + jolt * 0.08;
      rig.head.rotation.z = look * 0.12;
      rig.waist.rotation.y = -look * 0.46;
      rig.waist.rotation.x = 0.04 + look * 0.12 + jolt * 0.06;
      rig.body.position.y = idleBob + jolt * 0.12;

      // Gestur "Well, that's it, guys!" (293–325) dan angguk "Well done!" (325–360).
      const shrugIn = interpolate(frame, [290, 302, 322, 334], [0, 1, 1, 0], clamp);
      rig.leftArm.rotation.x = lerp(0.05, -0.62, shrugIn);
      rig.leftArm.rotation.z = lerp(0.08, 0.62, shrugIn);
      rig.leftElbow.rotation.x = lerp(-0.12, -1.42, shrugIn);
      if (frame >= 322) {
        const nod = Math.sin((frame - 322) * 0.34);
        rig.head.rotation.x += nod * 0.1 * interpolate(frame, [322, 334], [0, 1], clamp);
        rig.waist.rotation.x += nod * 0.03;
      }
    }

    // Senapan yang dipegang: konversi pose lokal pinggang ke world (rig di scene root).
    heldRifle.group.visible = looted && (inLoot || shot.id === 'impact');
    rig.root.updateMatrixWorld(true);
    const riflePos = inLoot ? RIFLE_HOLD_POS : RIFLE_TPV_POS;
    const rifleRot = inLoot ? RIFLE_HOLD_ROT : RIFLE_TPV_ROT;
    const localMatrix = new THREE.Matrix4().compose(
      new THREE.Vector3(...riflePos),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...rifleRot)),
      new THREE.Vector3(0.95, 0.95, 0.95),
    );
    const worldMatrix = new THREE.Matrix4().multiplyMatrices(rig.waist.matrixWorld, localMatrix);
    worldMatrix.decompose(heldRifle.group.position, heldRifle.group.quaternion, heldRifle.group.scale);
  } else {
    heldRifle.group.visible = false;
  }

  return (
    <>
      <color attach="background" args={['#4EA8E8']} />
      <fog attach="fog" args={['#C9E4F7', 26, 78]} />
      <LootCamera state={cam} />
      <ambientLight intensity={1.35} color="#EFF6FF" />
      <hemisphereLight args={['#D6EEFF', '#C79B62', 0.75]} />
      <directionalLight position={[5, 9, 6]} intensity={1.85} color="#FFF4D6" />
      <pointLight position={[-0.4, 2.0, 3.4]} intensity={9.5} distance={10} color="#FFF1DD" />
      <pointLight position={[1.6, 2.4, 2.4]} intensity={4.2} distance={8} color="#DCEBFF" />
      {sinceImpact >= 0 ? (
        <pointLight
          position={[2.0, 3.4, -8.6]}
          intensity={(4.6 + 1.4 * Math.sin(frame * 0.9)) * Math.max(0, 1 - sinceImpact / 190)}
          distance={15}
          color="#FB923C"
        />
      ) : null}

      <primitive object={sky.root} />
      <primitive object={outpost.root} />
      <primitive object={crate.group} />
      <primitive object={heldRifle.group} />
      <primitive object={intactBuilding.group} />
      <primitive object={ruinedBuilding.group} />
      <primitive object={jet.group} />
      <primitive object={explosion.group} />
      <primitive object={burnSmoke.group} />
      {rig ? <primitive object={rig.root} /> : null}
    </>
  );
};

const FlashOverlay: React.FC<{ frame: number }> = ({ frame }) => {
  const opacity = interpolate(
    frame,
    [CLIP01LOOT_OVERLAY.flashStart, CLIP01LOOT_OVERLAY.flashStart + 2, CLIP01LOOT_OVERLAY.flashEnd],
    [0, 0.84, 0],
    clamp,
  );
  if (opacity <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#FFF7ED',
        opacity,
        zIndex: 15,
        pointerEvents: 'none',
      }}
    />
  );
};

const AllahuOverlay: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  if (frame < CLIP01LOOT_OVERLAY.allahuStart || frame >= CLIP01LOOT_OVERLAY.allahuEnd) return null;
  const local = frame - CLIP01LOOT_OVERLAY.allahuStart;
  const pop = spring({
    frame: local,
    fps,
    config: { damping: 11, stiffness: 190, mass: 0.6 },
  });
  const scale = interpolate(pop, [0, 1], [0.5, 1]);
  const rotate = interpolate(pop, [0, 1], [-9, -3]);
  const opacity = interpolate(local, [0, 3], [0, 1], clamp);
  return (
    <div
      style={{
        position: 'absolute',
        top: 470,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 14,
        pointerEvents: 'none',
        opacity,
      }}
    >
      <div
        style={{
          transform: `scale(${scale}) rotate(${rotate}deg)`,
          color: '#FB923C',
          fontFamily: "'Arial Black', Impact, system-ui, sans-serif",
          fontWeight: 900,
          fontSize: 122,
          lineHeight: 1,
          letterSpacing: 1,
          whiteSpace: 'nowrap',
          WebkitTextStroke: '6px #7C2D12',
          paintOrder: 'stroke fill',
          textShadow: '0 8px 0 #7C2D12',
        }}
      >
        ALLAH AKBAR
      </div>
    </div>
  );
};

const GameHud: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const looted = frame >= CLIP01LOOT_OVERLAY.pickupFrame;
  const healthPct = interpolate(frame, [0, 180, 185, 190], [1, 1, 0.38, 0], clamp);
  const eliminated = frame >= 184;
  const ammoPop = looted
    ? spring({
        frame: frame - CLIP01LOOT_OVERLAY.pickupFrame,
        fps,
        config: { damping: 12, stiffness: 180, mass: 0.7 },
      })
    : 0;

  const panelStyle: React.CSSProperties = {
    position: 'absolute',
    top: 278,
    backgroundColor: 'rgba(9, 14, 26, 0.62)',
    border: '1.5px solid rgba(226, 232, 240, 0.28)',
    borderRadius: 14,
    padding: '14px 18px',
    color: '#F8FAFC',
    fontFamily: "'Arial Black', Impact, system-ui, sans-serif",
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    zIndex: 13,
    pointerEvents: 'none',
  };

  const promptVisible = frame >= CLIP01LOOT_OVERLAY.promptStart && frame < CLIP01LOOT_OVERLAY.promptEnd;
  const acquiredVisible = frame >= CLIP01LOOT_OVERLAY.acquiredStart && frame < CLIP01LOOT_OVERLAY.acquiredEnd;
  const promptLocal = promptVisible ? frame - CLIP01LOOT_OVERLAY.promptStart : 0;
  const promptOpacity = Math.min(1, promptLocal / 5);

  return (
    <>
      {/* Panel status kiri atas */}
      <div style={{ ...panelStyle, left: 78, minWidth: 300 }}>
        <div style={{ fontSize: 27, color: '#FDE047' }}>{CLIP01LOOT_HUD.name}</div>
        <div style={{ marginTop: 9, width: 268, height: 15, borderRadius: 8, background: 'rgba(255,255,255,0.18)', overflow: 'hidden' }}>
          <div
            style={{
              width: `${healthPct * 100}%`,
              height: '100%',
              background: healthPct > 0.5 ? '#4ADE80' : '#EF4444',
              borderRadius: 8,
            }}
          />
        </div>
        <div style={{ marginTop: 6, fontSize: 15, fontWeight: 700, color: eliminated ? '#F87171' : 'rgba(248,250,252,0.72)', letterSpacing: 2 }}>
          {eliminated ? 'ELIMINATED' : `${Math.round(healthPct * 100)} HP`}
        </div>
      </div>

      {/* Panel senjata kanan atas (muncul setelah pickup) */}
      {looted ? (
        <div
          style={{
            ...panelStyle,
            right: 166,
            textAlign: 'right',
            transform: `scale(${lerp(0.86, 1, Math.min(1, ammoPop))})`,
            transformOrigin: 'top right',
          }}
        >
          <div style={{ fontSize: 22, color: '#93C5FD' }}>{CLIP01LOOT_HUD.weapon}</div>
          <div style={{ marginTop: 4, fontSize: 36, color: '#F8FAFC' }}>{CLIP01LOOT_HUD.mags}</div>
          <div style={{ marginTop: 2, fontSize: 13, letterSpacing: 2, color: 'rgba(248,250,252,0.65)', fontWeight: 700 }}>
            AUTO · 5.56
          </div>
          {acquiredVisible ? (
            <div style={{ marginTop: 8, fontSize: 15, letterSpacing: 1.5, color: '#FDE047' }}>
              ACQUIRED · +2 MAGS
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Prompt interaksi game */}
      {promptVisible ? (
        <div
          style={{
            position: 'absolute',
            top: 640,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            zIndex: 13,
            pointerEvents: 'none',
            opacity: promptOpacity,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              backgroundColor: 'rgba(9, 14, 26, 0.72)',
              border: '1.5px solid rgba(253, 224, 71, 0.55)',
              borderRadius: 14,
              padding: '14px 26px',
              color: '#F8FAFC',
              fontFamily: "'Arial Black', Impact, system-ui, sans-serif",
              fontSize: 27,
              letterSpacing: 1.5,
            }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 46,
                height: 46,
                borderRadius: 9,
                backgroundColor: '#FDE047',
                color: '#111827',
                fontSize: 28,
              }}
            >
              E
            </span>
            <span>PICK UP · M4A1</span>
          </div>
        </div>
      ) : null}

      {/* Banner eliminasi ala battle royale, muncul sesaat setelah gedung meledak */}
      <EliminatedBanner frame={frame} />
    </>
  );
};

const EliminatedBanner: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const start = 184;
  if (frame < start || frame > 286) return null;
  const local = frame - start;
  const pop = spring({ frame: local, fps, config: { damping: 13, stiffness: 210, mass: 0.65 } });
  const enter = interpolate(pop, [0, 1], [0, 1]);
  const out = interpolate(frame, [270, 286], [1, 0], clamp);
  const opacity = Math.min(1, enter * 1.2) * out;
  const scale = lerp(0.82, 1, Math.min(1, enter));
  return (
    <div
      style={{
        position: 'absolute',
        top: 448,
        left: 72,
        right: 150,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 14,
        pointerEvents: 'none',
        opacity,
        transform: `scale(${scale})`,
      }}
    >
      <div
        style={{
          width: '100%',
          backgroundColor: 'rgba(12, 6, 10, 0.82)',
          border: '2px solid rgba(239, 68, 68, 0.85)',
          borderLeft: '10px solid #EF4444',
          borderRadius: 12,
          padding: '14px 20px 15px',
          textAlign: 'center',
          boxShadow: '0 10px 0 rgba(127, 29, 29, 0.55)',
        }}
      >
        <div
          style={{
            color: '#EF4444',
            fontFamily: "'Arial Black', Impact, system-ui, sans-serif",
            fontWeight: 900,
            fontSize: 58,
            lineHeight: 1,
            letterSpacing: 3,
            textTransform: 'uppercase',
          }}
        >
          ELIMINATED
        </div>
        <div
          style={{
            marginTop: 10,
            color: '#F8FAFC',
            fontFamily: "'Arial Black', Impact, system-ui, sans-serif",
            fontWeight: 800,
            fontSize: 25,
            letterSpacing: 1,
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
          }}
        >
          JAMAR was killed by <span style={{ color: '#FCA5A5' }}>KAMIKAZE_JET</span>
        </div>
        <div
          style={{
            marginTop: 8,
            color: 'rgba(248,250,252,0.68)',
            fontFamily: "'Arial Black', Impact, system-ui, sans-serif",
            fontWeight: 700,
            fontSize: 16,
            letterSpacing: 2.2,
            textTransform: 'uppercase',
          }}
        >
          M4A1 · 0 KILLS · #14 / 50
        </div>
      </div>
    </div>
  );
};

export const Clip01LootScene: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: '#4EA8E8', overflow: 'hidden' }}>
      <ThreeCanvas
        width={1080}
        height={1920}
        camera={{ position: [-0.18, 1.86, 4.05], fov: 46 }}
        gl={{ antialias: false, powerPreference: 'low-power' }}
      >
        <LootWorld />
      </ThreeCanvas>

      <GameHud frame={frame} />
      <AllahuOverlay frame={frame} />
      <FlashOverlay frame={frame} />
      <Captions items={CLIP01LOOT_CAPTIONS} placement="bottom" />

      <Audio src={staticFile(CLIP01LOOT_AUDIO)} volume={1} />
      <Audio src={staticFile(CLIP01LOOT_AMBIENT.file)} loop volume={CLIP01LOOT_AMBIENT.volume} />
      {CLIP01LOOT_SFX.map((cue, i) => (
        <Sequence key={`${cue.file}-${cue.from}-${i}`} from={cue.from} durationInFrames={cue.durationInFrames}>
          <Audio src={staticFile(cue.file)} volume={cue.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export { CLIP01LOOT_DURATION } from '../episodes/clip01Loot';
