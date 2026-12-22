import type { CameraPreset } from '../assets/camera';
import type { CharacterId } from '../assets/characters';
import type { FaceOverrides, FacePreset } from '../assets/expressions';
import type { HeroPose } from '../assets/hero';
import type { CaptionItem } from '../components/Captions';

export type ActorState = {
  id: CharacterId;
  x: number;
  z: number;
  rotY: number;
  pose: HeroPose;
  face?: FacePreset;
  faceOverrides?: FaceOverrides;
};

export type ShotSpec = {
  id: string;
  /** Durasi shot dalam frame (30 fps -> 90 frame = 3 detik). */
  durationInFrames: number;
  /** Preset kamera dari src/assets/camera.ts. */
  camera: CameraPreset;
  /** Titik fokus kamera (arah X/Z karakter utama di shot ini). */
  focusX?: number;
  focusZ?: number;
  /** Nama pembicara (tampil sebagai badge di atas caption). */
  speaker?: string;
  /** Warna badge pembicara. */
  accentColor?: string;
  /** Teks caption pendek (ideal 2-5 kata). Kosongkan jika tanpa teks. */
  caption?: string;
  /** Catatan tone/tag untuk Google AI Studio TTS (tidak di-render). */
  ttsNote?: string;
  /** Posisi dan pose keempat karakter di shot ini. */
  actors: ActorState[];
};

export type EpisodeSpec = {
  id: string;
  title: string;
  fps: number;
  /** Latar yang dipakai: 'voxel' (outdoor, default) atau 'office' (indoor low-poly). */
  environment?: 'voxel' | 'office';
  /** Opsional: nama file di folder public/, contoh 'voiceover.mp3'. */
  audioFile?: string;
  shots: ShotSpec[];
};

/**
 * Helper posisi default 4 karakter agar tetap rapi antar shot.
 */
const CAST_BASE: ActorState[] = [
  { id: 'char3', x: -1.35, z: -0.6, rotY: 0.25, pose: 'idle' },
  { id: 'char2', x: -0.45, z: 0.0, rotY: 0.1, pose: 'idle' },
  { id: 'char1', x: 0.45, z: 0.0, rotY: -0.1, pose: 'idle' },
  { id: 'char4', x: 1.35, z: -0.6, rotY: -0.25, pose: 'idle' },
];

function withPoses(overrides: Partial<Record<CharacterId, HeroPose>>): ActorState[] {
  return CAST_BASE.map((actor) => ({
    ...actor,
    pose: overrides[actor.id] ?? actor.pose,
  }));
}

export const EP01: EpisodeSpec = {
  id: 'ep01',
  title: 'Jangan Pencet Tombol Merah',
  fps: 30,
  // Aktifkan setelah menaruh file di public/voiceover.mp3
  // audioFile: 'voiceover.mp3',
  shots: [
    {
      id: 'hook',
      durationInFrames: 75, // 0.0s - 2.5s
      camera: 'hook-push-in',
      focusX: -0.45,
      speaker: 'Kasya',
      accentColor: '#FFD447',
      caption: 'JANGAN PENCET ITU!',
      ttsNote: '[nada panik tapi lucu] Eh eh, jangan pencet itu!',
      actors: withPoses({ char2: 'talk', char3: 'wave', char1: 'idle', char4: 'idle' }),
    },
    {
      id: 'setup',
      durationInFrames: 75, // 2.5s - 5.0s
      camera: 'two-shot',
      focusX: 0.0,
      speaker: 'Kenz',
      accentColor: '#5AD2F4',
      caption: 'EMANG KENAPA?',
      ttsNote: '[santai, penasaran] Emang kenapa sih? Aman kali.',
      actors: withPoses({ char1: 'talk', char2: 'idle', char3: 'idle', char4: 'idle' }),
    },
    {
      id: 'punchline',
      durationInFrames: 90, // 5.0s - 8.0s
      camera: 'punch-in',
      focusX: 1.35,
      focusZ: -0.6,
      speaker: 'Rian',
      accentColor: '#FF6B6B',
      caption: 'LOH KOK MELEDAK?!',
      ttsNote: '<gasp> [teriak kaget] Loh kok meledak?!',
      actors: withPoses({ char4: 'shock', char1: 'shock', char2: 'shock', char3: 'shock' }),
    },
    {
      id: 'outro',
      durationInFrames: 60, // 8.0s - 10.0s
      camera: 'reveal-pullback',
      focusX: 0.0,
      caption: 'PART 2?',
      ttsNote: '<laugh> [ketawa kecil] Udah dibilangin!',
      actors: withPoses({ char3: 'wave', char2: 'idle', char1: 'idle', char4: 'shock' }),
    },
  ],
};

/** Menghitung total durasi frame episode secara otomatis. */
export function getEpisodeDuration(ep: EpisodeSpec): number {
  return ep.shots.reduce((sum, s) => sum + s.durationInFrames, 0);
}

/** Mengubah daftar shots menjadi CaptionItem[] untuk <Captions />. */
export function buildCaptionsFromEpisode(ep: EpisodeSpec): CaptionItem[] {
  const items: CaptionItem[] = [];
  let cursor = 0;

  for (const shot of ep.shots) {
    if (shot.caption) {
      items.push({
        startFrame: cursor,
        endFrame: cursor + shot.durationInFrames,
        text: shot.caption,
        speaker: shot.speaker,
        accentColor: shot.accentColor,
      });
    }
    cursor += shot.durationInFrames;
  }

  return items;
}

/** Mengambil shot aktif beserta startFrame-nya pada frame tertentu. */
export function getActiveShot(ep: EpisodeSpec, frame: number) {
  let cursor = 0;
  for (const shot of ep.shots) {
    const end = cursor + shot.durationInFrames;
    if (frame >= cursor && frame < end) {
      return { shot, startFrame: cursor, endFrame: end };
    }
    cursor = end;
  }
  const last = ep.shots[ep.shots.length - 1];
  const lastStart = Math.max(0, getEpisodeDuration(ep) - last.durationInFrames);
  return { shot: last, startFrame: lastStart, endFrame: lastStart + last.durationInFrames };
}
