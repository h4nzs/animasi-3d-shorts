import React from 'react';
import { useThree } from '@react-three/fiber';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import * as THREE from 'three';

export type CameraPreset =
  | 'wide-lineup'
  | 'hook-push-in'
  | 'two-shot'
  | 'closeup'
  | 'punch-in'
  | 'reveal-pullback';

export type Vec3 = [number, number, number];

type ShotCameraState = {
  fromPos: Vec3;
  toPos: Vec3;
  fromLookAt: Vec3;
  toLookAt: Vec3;
  fromFov: number;
  toFov: number;
  rollDeg?: number; // miring tipis (dutch angle) untuk reaksi komedi
};

const PRESET_MAP: Record<CameraPreset, ShotCameraState> = {
  // Menampilkan keempat karakter dengan nyaman di layar 9:16
  'wide-lineup': {
    fromPos: [0, 1.55, 6.4],
    toPos: [0, 1.45, 5.9],
    fromLookAt: [0, 1.05, -0.2],
    toLookAt: [0, 1.05, -0.2],
    fromFov: 44,
    toFov: 42,
  },
  // Hook 0-2 detik: low-angle maju cepat ke karakter utama
  'hook-push-in': {
    fromPos: [0.25, 0.85, 4.4],
    toPos: [0.0, 1.25, 2.75],
    fromLookAt: [0, 1.35, 0],
    toLookAt: [0, 1.48, 0],
    fromFov: 46,
    toFov: 40,
  },
  // Dialog dua karakter yang agak menyamping
  'two-shot': {
    fromPos: [-0.9, 1.45, 3.8],
    toPos: [0.6, 1.42, 3.7],
    fromLookAt: [0, 1.35, 0],
    toLookAt: [0, 1.35, 0],
    fromFov: 42,
    toFov: 42,
  },
  // Close-up wajah saat bicara serius / menjelaskan
  closeup: {
    fromPos: [0.15, 1.58, 2.35],
    toPos: [0.0, 1.58, 2.05],
    fromLookAt: [0, 1.55, 0],
    toLookAt: [0, 1.55, 0],
    fromFov: 38,
    toFov: 36,
  },
  // Reaksi kaget / punchline meme (zoom cepat + dutch tilt 4 derajat)
  'punch-in': {
    fromPos: [0.2, 1.5, 3.1],
    toPos: [0.0, 1.52, 1.85],
    fromLookAt: [0, 1.5, 0],
    toLookAt: [0, 1.55, 0],
    fromFov: 42,
    toFov: 34,
    rollDeg: -4,
  },
  // Reveal / penutup dengan mundur halus untuk menampilkan dunia voxel
  'reveal-pullback': {
    fromPos: [0, 1.4, 2.6],
    toPos: [0, 2.15, 6.8],
    fromLookAt: [0, 1.35, 0],
    toLookAt: [0, 1.0, -0.8],
    fromFov: 40,
    toFov: 46,
  },
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export type CameraRigProps = {
  preset: CameraPreset;
  /** Frame mulai adegan relatif ke komposisi. */
  startFrame: number;
  /** Durasi gerakan kamera dalam frame. */
  durationInFrames: number;
  /** Geser titik fokus X (berguna saat menyorot char1..char4 tertentu). */
  focusX?: number;
  /** Geser titik fokus Z. */
  focusZ?: number;
};

/**
 * Komponen kamera deterministik di dalam <ThreeCanvas>.
 */
export const CameraRig: React.FC<CameraRigProps> = ({
  preset,
  startFrame,
  durationInFrames,
  focusX = 0,
  focusZ = 0,
}) => {
  const frame = useCurrentFrame();
  const { camera } = useThree();

  const spec = PRESET_MAP[preset];
  const rawProgress = interpolate(
    frame,
    [startFrame, startFrame + Math.max(1, durationInFrames)],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing:
        preset === 'punch-in' || preset === 'hook-push-in'
          ? Easing.out(Easing.exp)
          : Easing.inOut(Easing.cubic),
    },
  );

  const px = lerp(spec.fromPos[0], spec.toPos[0], rawProgress) + focusX;
  const py = lerp(spec.fromPos[1], spec.toPos[1], rawProgress);
  const pz = lerp(spec.fromPos[2], spec.toPos[2], rawProgress) + focusZ;

  const lx = lerp(spec.fromLookAt[0], spec.toLookAt[0], rawProgress) + focusX;
  const ly = lerp(spec.fromLookAt[1], spec.toLookAt[1], rawProgress);
  const lz = lerp(spec.fromLookAt[2], spec.toLookAt[2], rawProgress) + focusZ;

  camera.position.set(px, py, pz);
  camera.lookAt(lx, ly, lz);

  if (spec.rollDeg) {
    camera.rotation.z = THREE.MathUtils.degToRad(spec.rollDeg * rawProgress);
  }

  if (camera instanceof THREE.PerspectiveCamera) {
    const nextFov = lerp(spec.fromFov, spec.toFov, rawProgress);
    if (Math.abs(camera.fov - nextFov) > 0.01) {
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
    }
  }

  return null;
};
