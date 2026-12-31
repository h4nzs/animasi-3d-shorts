import type { CaptionItem } from '../components/Captions';

/**
 * Clip01Loot — varian rekreasi audio klip viral YouTube (12 dtk).
 * Sumber audio: public/audio-clip01.mp3 (11,99 dtk).
 * Kredit kreator asli: Original audio by @ELi1010.
 * Visual 100% animasi 3D orisinal (tidak memuat potongan video asli).
 * Cerita: Onyx (char19) looting senjata di outpost, lalu jet menabrak gedung & meledak.
 */
export const CLIP01LOOT_DURATION = 360;
export const CLIP01LOOT_FPS = 30;
export const CLIP01LOOT_AUDIO = 'audio-clip01.mp3';
export const CLIP01LOOT_CREDIT = 'Original audio by @ELi1010';

export type Clip01LootShotId = 'loot' | 'impact';
export type Clip01LootShot = {
  id: Clip01LootShotId;
  start: number;
  end: number;
  label: string;
};

export const CLIP01LOOT_SHOTS: Clip01LootShot[] = [
  { id: 'loot', start: 0, end: 120, label: 'LOOTING' },
  { id: 'impact', start: 120, end: 360, label: 'BUILDING IMPACT' },
];

/** Caption rekreasi klip: tanpa `speaker`/badge nama karakter. */
export const CLIP01LOOT_CAPTIONS: CaptionItem[] = [
  { startFrame: 3, endFrame: 66, text: 'My name is Jamar' },
  { startFrame: 66, endFrame: 96, text: 'I come from afar' },
  { startFrame: 135, endFrame: 180, text: 'Allah Akbar' },
  { startFrame: 293, endFrame: 325, text: "Well, that's it, guys!" },
  { startFrame: 325, endFrame: 360, text: 'Well done!' },
];

export const CLIP01LOOT_AMBIENT = {
  file: 'sfx/clip01loot-camp.wav',
  volume: 0.95,
};

export const CLIP01LOOT_SFX = [
  { file: 'sfx/clip01loot-rustle.wav', from: 18, durationInFrames: 28, volume: 0.38 },
  { file: 'sfx/clip01loot-rustle.wav', from: 52, durationInFrames: 26, volume: 0.42 },
  { file: 'sfx/clip01loot-rack.wav', from: 76, durationInFrames: 24, volume: 0.48 },
  { file: 'sfx/clip01loot-jet.wav', from: 120, durationInFrames: 62, volume: 0.5 },
  { file: 'sfx/clip01loot-impact.wav', from: 180, durationInFrames: 84, volume: 0.58 },
];

export const CLIP01LOOT_OVERLAY = {
  promptStart: 8,
  promptEnd: 68,
  acquiredStart: 68,
  acquiredEnd: 120,
  pickupFrame: 72,
  allahuStart: 135,
  allahuEnd: 180,
  impactFrame: 180,
  flashStart: 180,
  flashEnd: 190,
};

export const CLIP01LOOT_HUD = {
  name: 'JAMAR',
  weapon: 'M4A1',
  mags: '30 / 120',
};
