import type { CaptionItem } from '../components/Captions';

/**
 * Clip02 — rekreasi audio klip viral YouTube "13 BL (Before LeBron)" (25,56 dtk).
 * Sumber audio: public/audio-clip02.mp3 (25,54 dtk).
 * Kredit kreator asli: Original audio by GAMEME.
 * Visual 100% animasi 3D orisinal (tidak memuat potongan video asli).
 * Cerita: squad FPS (Kenz, Kasya, Kairo, Rian, Ingrid) bertempur di map "Skirmish Yard";
 * obrolan umur memicu Kenz tertawa absurd sampai keluar air mata.
 */
export const CLIP02_DURATION = 767;
export const CLIP02_FPS = 30;
export const CLIP02_AUDIO = 'audio-clip02.mp3';
export const CLIP02_CREDIT = 'Original audio by GAMEME';
export const CLIP02_TITLE_LINES = ['Bro was the', 'target audience'];

export type Clip02ShotId =
  | 'advance'
  | 'firefight'
  | 'holdUp'
  | 'crackUp'
  | 'breach'
  | 'birthday'
  | 'laughReveal'
  | 'peakLaugh'
  | 'aftermath';

export type Clip02Shot = {
  id: Clip02ShotId;
  start: number;
  end: number;
  label: string;
};

export const CLIP02_SHOTS: Clip02Shot[] = [
  { id: 'advance', start: 0, end: 75, label: 'ADVANCE' },
  { id: 'firefight', start: 75, end: 150, label: 'FIREFIGHT' },
  { id: 'holdUp', start: 150, end: 240, label: 'HOLD UP' },
  { id: 'crackUp', start: 240, end: 300, label: 'CRACK UP' },
  { id: 'breach', start: 300, end: 360, label: 'BREACH' },
  { id: 'birthday', start: 360, end: 480, label: 'BIRTHDAY' },
  { id: 'laughReveal', start: 480, end: 570, label: 'LAUGH REVEAL' },
  { id: 'peakLaugh', start: 570, end: 675, label: 'PEAK LAUGH' },
  { id: 'aftermath', start: 675, end: 767, label: 'AFTERMATH' },
];

/** Caption rekreasi klip dalam bahasa Inggris: tanpa `speaker`/badge nama karakter. */
export const CLIP02_CAPTIONS: CaptionItem[] = [
  { startFrame: 3, endFrame: 73, text: "I'm 26, I'm 27 in less than a month." },
  { startFrame: 76, endFrame: 149, text: "Wait, you're 13 years younger than LeBron." },
  { startFrame: 152, endFrame: 239, text: "Damn, my birthday is next week, hold up." },
  { startFrame: 301, endFrame: 359, text: "Who's laughing like that? Are you doing..." },
  { startFrame: 361, endFrame: 472, text: "I'm 24 and my birthday is next week." },
  { startFrame: 481, endFrame: 511, text: "No, it's fine." },
  { startFrame: 512, endFrame: 569, text: "He's laughing. Bro hahaha." },
  { startFrame: 571, endFrame: 630, text: "He's what?! Did he say..." },
  { startFrame: 631, endFrame: 674, text: 'You made me feel so fucking old.' },
  { startFrame: 676, endFrame: 752, text: "He goes, 'You're 13 years younger than LeBron.'" },
];

export const CLIP02_AMBIENT = {
  file: 'sfx/clip02-map.wav',
  volume: 0.62,
};

export const CLIP02_SFX = [
  // Langkah / lari
  { file: 'sfx/clip02-run.wav', from: 8, durationInFrames: 20, volume: 0.26 },
  { file: 'sfx/clip02-run.wav', from: 34, durationInFrames: 20, volume: 0.24 },
  { file: 'sfx/clip02-run.wav', from: 58, durationInFrames: 20, volume: 0.24 },
  { file: 'sfx/clip02-run.wav', from: 158, durationInFrames: 20, volume: 0.2 },
  { file: 'sfx/clip02-run.wav', from: 190, durationInFrames: 20, volume: 0.2 },
  { file: 'sfx/clip02-run.wav', from: 218, durationInFrames: 20, volume: 0.2 },
  // Firefight S2
  { file: 'sfx/clip02-shot.wav', from: 82, durationInFrames: 14, volume: 0.34 },
  { file: 'sfx/clip02-shot2.wav', from: 88, durationInFrames: 14, volume: 0.3 },
  { file: 'sfx/clip02-shot.wav', from: 94, durationInFrames: 14, volume: 0.34 },
  { file: 'sfx/clip02-shot2.wav', from: 99, durationInFrames: 14, volume: 0.32 },
  { file: 'sfx/clip02-hit.wav', from: 102, durationInFrames: 14, volume: 0.42 },
  { file: 'sfx/clip02-fall.wav', from: 104, durationInFrames: 22, volume: 0.36 },
  { file: 'sfx/clip02-reload.wav', from: 132, durationInFrames: 20, volume: 0.26 },
  // S4 crackUp
  { file: 'sfx/clip02-shot.wav', from: 252, durationInFrames: 14, volume: 0.3 },
  { file: 'sfx/clip02-shot2.wav', from: 260, durationInFrames: 14, volume: 0.3 },
  { file: 'sfx/clip02-shot.wav', from: 265, durationInFrames: 14, volume: 0.32 },
  { file: 'sfx/clip02-hit.wav', from: 268, durationInFrames: 14, volume: 0.42 },
  { file: 'sfx/clip02-fall.wav', from: 270, durationInFrames: 22, volume: 0.36 },
  // S5 breach
  { file: 'sfx/clip02-whoosh.wav', from: 298, durationInFrames: 16, volume: 0.24 },
  { file: 'sfx/clip02-shot.wav', from: 314, durationInFrames: 14, volume: 0.3 },
  { file: 'sfx/clip02-shot2.wav', from: 322, durationInFrames: 14, volume: 0.3 },
  { file: 'sfx/clip02-shot.wav', from: 330, durationInFrames: 14, volume: 0.32 },
  { file: 'sfx/clip02-shot2.wav', from: 335, durationInFrames: 14, volume: 0.32 },
  { file: 'sfx/clip02-hit.wav', from: 336, durationInFrames: 14, volume: 0.4 },
  { file: 'sfx/clip02-fall.wav', from: 338, durationInFrames: 22, volume: 0.34 },
  // S6 birthday
  { file: 'sfx/clip02-shot.wav', from: 436, durationInFrames: 14, volume: 0.3 },
  { file: 'sfx/clip02-shot2.wav', from: 444, durationInFrames: 14, volume: 0.3 },
  { file: 'sfx/clip02-shot.wav', from: 448, durationInFrames: 14, volume: 0.34 },
  { file: 'sfx/clip02-hit.wav', from: 450, durationInFrames: 14, volume: 0.42 },
  { file: 'sfx/clip02-fall.wav', from: 452, durationInFrames: 22, volume: 0.36 },
  // Beat tawa
  { file: 'sfx/clip02-whoosh.wav', from: 478, durationInFrames: 16, volume: 0.26 },
  { file: 'sfx/clip02-ping.wav', from: 570, durationInFrames: 16, volume: 0.3 },
  { file: 'sfx/clip02-whoosh.wav', from: 673, durationInFrames: 16, volume: 0.24 },
];

export const CLIP02_HUD = {
  title: 'SQUAD',
  weapon: 'M4A1',
  kills: [
    { frame: 102, label: 'KAIRO' },
    { frame: 268, label: 'INGRID' },
    { frame: 336, label: 'RIAN' },
    { frame: 450, label: 'KASYA' },
  ] as { frame: number; label: string }[],
};
