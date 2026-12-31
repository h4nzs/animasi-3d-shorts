import type { CaptionItem } from '../components/Captions';

/**
 * Clip01 — rekreasi audio klip viral YouTube (12 dtk).
 * Sumber audio: public/audio-clip01.mp3 (11,99 dtk).
 * Kredit kreator asli: Original audio by @ELi1010.
 * Visual 100% animasi 3D orisinal (tidak memuat potongan video asli).
 */
export const CLIP01_DURATION = 360;
export const CLIP01_FPS = 30;
export const CLIP01_AUDIO = 'audio-clip01.mp3';
export const CLIP01_CREDIT = 'Original audio by @ELi1010';

export type Clip01ShotId = 'intro' | 'chase' | 'allahu' | 'impact' | 'aftermath';

export type Clip01Shot = {
  id: Clip01ShotId;
  start: number;
  end: number;
  label: string;
};

export const CLIP01_SHOTS: Clip01Shot[] = [
  { id: 'intro', start: 0, end: 90, label: 'PILOT INTRO' },
  { id: 'chase', start: 90, end: 135, label: 'CHASE' },
  { id: 'allahu', start: 135, end: 180, label: 'ALLAH AKBAR' },
  { id: 'impact', start: 180, end: 228, label: 'IMPACT' },
  { id: 'aftermath', start: 228, end: 360, label: 'AFTERMATH' },
];

export const CLIP01_CAPTIONS: CaptionItem[] = [
  { startFrame: 3, endFrame: 66, text: 'My name is Jamar', speaker: 'KENZ', accentColor: '#FDE047' },
  { startFrame: 66, endFrame: 96, text: 'I come from afar', speaker: 'KENZ', accentColor: '#FDE047' },
  { startFrame: 135, endFrame: 180, text: 'Allah Akbar', speaker: 'KENZ', accentColor: '#FB923C' },
  { startFrame: 293, endFrame: 325, text: "Well, that's it, guys!", speaker: 'KENZ', accentColor: '#FDE047' },
  { startFrame: 325, endFrame: 360, text: 'Well done!', speaker: 'KENZ', accentColor: '#FDE047' },
];

export const CLIP01_AMBIENT = {
  file: 'sfx/clip01-sky.wav',
  volume: 0.95,
};

export const CLIP01_SFX = [
  { file: 'sfx/clip01-whoosh.wav', from: 152, durationInFrames: 33, volume: 0.42 },
  { file: 'sfx/clip01-explosion.wav', from: 180, durationInFrames: 72, volume: 0.5 },
];

export const CLIP01_OVERLAY = {
  allahuStart: 138,
  allahuEnd: 180,
  flashStart: 180,
  flashEnd: 190,
};
