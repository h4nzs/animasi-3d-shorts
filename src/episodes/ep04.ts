import type {CharacterId} from '../assets/characters';
import type {FaceOverrides, FacePreset} from '../assets/expressions';
import type {HeroPose} from '../assets/hero';

export type Vec3 = [number, number, number];
export type StoryEnv = 'library' | 'classroom' | 'dream' | 'city' | 'cafe' | 'night';
export type StorySpeaker = 'kenz' | 'kairo';
export type StoryActorKey = 'kenz' | 'kairo' | 'lucian' | 'maren' | 'dorian' | 'soren' | 'silas' | 'noelle' | 'ingrid' | 'devon';

export const STORY_CHARACTER: Record<StoryActorKey, CharacterId> = {
  kenz: 'char1',
  kairo: 'char3',
  lucian: 'char10',
  maren: 'char5',
  dorian: 'char12',
  soren: 'char9',
  silas: 'char6',
  noelle: 'char8',
  ingrid: 'char7',
  devon: 'char11',
};

export const STORY_PHASE: Record<StoryActorKey, number> = {
  kenz: 0.37,
  kairo: 0.19,
  lucian: 0.05,
  maren: 0.61,
  dorian: 0.13,
  soren: 0.43,
  silas: 0.27,
  noelle: 0.2,
  ingrid: 0.53,
  devon: 0.33,
};

export type BeatHead = {
  x?: number;
  y?: number;
  z?: number;
  nod?: number;
  nodFreq?: number;
  nodOffset?: number;
  sway?: number;
  swayFreq?: number;
};

export type StoryBeat = {
  from: number;
  pose: HeroPose;
  face: FacePreset;
  faceOverrides?: FaceOverrides;
  head?: BeatHead;
};

export type StoryActor = {
  key: StoryActorKey;
  home: Vec3;
  rotY: number;
  beats: StoryBeat[];
};

export type StoryCamera = {
  from: Vec3;
  to: Vec3;
  lookFrom: Vec3;
  lookTo: Vec3;
  fovFrom: number;
  fovTo: number;
  ease?: 'out' | 'inOut' | 'linear';
};

export type ScaleTilt = {from: number; to: number};

export type StoryShot = {
  id: string;
  frames: number;
  env: StoryEnv;
  camera: StoryCamera;
  actors: StoryActor[];
  scale?: ScaleTilt;
};

export type StorySfx = {frame: number; audio: string; volume: number};
export type StoryAmbientSegment = {env: StoryEnv; start: number; frames: number; audio: string};
export type StoryCaption = {start: number; end: number; text: string; speaker?: StorySpeaker; emphasis?: boolean};
export type StoryOverlay =
  | {kind: 'tag'; start: number; end: number; label: string}
  | {kind: 'endcard'; start: number; end: number; eyebrow: string; title: string; lines: string[]};
export type StoryJob = {id: string; audio: string; durationInFrames: number};

export const EP04_JOBS: StoryJob[] = [{id: 'vo', audio: 'voiceover-ep04.wav', durationInFrames: 5052}];
export const EP04_JOB_STARTS: number[] = [0];
export const EP04_ENDCARD_START = 5068;
export const EP04_TAIL_FRAMES = 75;
export const EP04_DURATION = 5143;

export const EP04_CAPTIONS: StoryCaption[] = [
  {start: 0, end: 38, text: 'Bayangin dunia', speaker: 'kenz'},
  {start: 38, end: 111, text: 'tanpa kejahatan sama sekali.', speaker: 'kenz'},
  {start: 111, end: 149, text: 'Semua orang baik.', speaker: 'kenz'},
  {start: 149, end: 184, text: 'Semua aman.', speaker: 'kenz'},
  {start: 184, end: 229, text: 'Terdengar kayak surga, kan?', speaker: 'kenz'},
  {start: 229, end: 249, text: 'Enak dong!', speaker: 'kairo'},
  {start: 249, end: 270, text: 'Gak ada maling,', speaker: 'kairo'},
  {start: 270, end: 291, text: 'Gak ada rampok,', speaker: 'kairo'},
  {start: 291, end: 317, text: 'Gak ada drama.', speaker: 'kairo'},
  {start: 317, end: 378, text: 'Nah, di situ masalahnya.', speaker: 'kenz'},
  {start: 378, end: 415, text: 'Surga versi kamu itu', speaker: 'kenz'},
  {start: 415, end: 457, text: 'pelan-pelan malah jadi', speaker: 'kenz'},
  {start: 457, end: 496, text: 'cangkang kosong.', speaker: 'kenz'},
  {start: 496, end: 553, text: 'Pertama, kita jujur dulu.', speaker: 'kenz'},
  {start: 553, end: 582, text: 'Di dunia nyata,', speaker: 'kenz'},
  {start: 582, end: 616, text: 'hal buruk gak selalu', speaker: 'kenz'},
  {start: 616, end: 665, text: 'datang dari niat jahat.', speaker: 'kenz'},
  {start: 665, end: 738, text: 'Kecelakaan, penyakit, gempa...', speaker: 'kenz'},
  {start: 738, end: 772, text: 'itu bukan kejahatan,', speaker: 'kenz'},
  {start: 772, end: 796, text: 'tapi tetap bisa', speaker: 'kenz'},
  {start: 796, end: 829, text: 'bikin orang mati.', speaker: 'kenz'},
  {start: 829, end: 857, text: 'Berarti tinggal bikin', speaker: 'kairo'},
  {start: 857, end: 902, text: 'semua orang baik, selesai?', speaker: 'kairo'},
  {start: 902, end: 962, text: 'Justru di situ mustahilnya.', speaker: 'kenz'},
  {start: 962, end: 1003, text: 'Manusia itu bebas,', speaker: 'kenz'},
  {start: 1003, end: 1029, text: 'bisa salah,', speaker: 'kenz'},
  {start: 1029, end: 1061, text: 'dan punya versi', speaker: 'kenz'},
  {start: 1061, end: 1109, text: 'baik masing-masing.', speaker: 'kenz'},
  {start: 1109, end: 1143, text: 'Baik dan jahat itu', speaker: 'kenz'},
  {start: 1143, end: 1192, text: 'kayak dua ujung timbangan.', speaker: 'kenz'},
  {start: 1192, end: 1225, text: 'Buang satu ujung,', speaker: 'kenz'},
  {start: 1225, end: 1259, text: 'ujung lainnya cuma', speaker: 'kenz'},
  {start: 1259, end: 1292, text: 'kehilangan arti.', speaker: 'kenz'},
  {start: 1292, end: 1322, text: 'Jadi tanpa pilihan', speaker: 'kairo'},
  {start: 1322, end: 1342, text: 'buat jahat,', speaker: 'kairo'},
  {start: 1342, end: 1389, text: 'baik itu gak ada artinya?', speaker: 'kairo'},
  {start: 1389, end: 1445, text: 'Tepat. Tanpa risiko,', speaker: 'kenz'},
  {start: 1445, end: 1495, text: 'baik cuma satu-satunya mode', speaker: 'kenz'},
  {start: 1495, end: 1525, text: 'yang tersedia.', speaker: 'kenz'},
  {start: 1525, end: 1546, text: 'Bukan pilihan.', speaker: 'kenz'},
  {start: 1546, end: 1575, text: 'Sekarang lihat', speaker: 'kenz'},
  {start: 1575, end: 1617, text: 'apa yang runtuh duluan.', speaker: 'kenz'},
  {start: 1617, end: 1678, text: 'Tanpa kejahatan, polisi,', speaker: 'kenz'},
  {start: 1678, end: 1731, text: 'satpam, pengacara pidana,', speaker: 'kenz'},
  {start: 1731, end: 1798, text: 'penjara, asuransi kecurian...', speaker: 'kenz'},
  {start: 1798, end: 1841, text: 'semua kehilangan alasan', speaker: 'kenz'},
  {start: 1841, end: 1861, text: 'buat ada.', speaker: 'kenz'},
  {start: 1861, end: 1908, text: 'Banyak yang nganggur dong?', speaker: 'kairo'},
  {start: 1908, end: 1945, text: 'Bukan cuma nganggur.', speaker: 'kenz'},
  {start: 1945, end: 1967, text: 'Jutaan orang', speaker: 'kenz'},
  {start: 1967, end: 2011, text: 'kehilangan kerjaan.', speaker: 'kenz'},
  {start: 2011, end: 2028, text: 'Tapi itu belum', speaker: 'kenz'},
  {start: 2028, end: 2059, text: 'yang paling bahaya.', speaker: 'kenz'},
  {start: 2059, end: 2096, text: 'Manusia tetap punya', speaker: 'kenz'},
  {start: 2096, end: 2128, text: 'kepentingan beda.', speaker: 'kenz'},
  {start: 2128, end: 2189, text: 'Warisan, utang, batas rumah,', speaker: 'kenz'},
  {start: 2189, end: 2219, text: 'siapa yang bayar', speaker: 'kenz'},
  {start: 2219, end: 2247, text: 'makan siang.', speaker: 'kenz'},
  {start: 2247, end: 2288, text: 'Itu belum tentu jahat,', speaker: 'kenz'},
  {start: 2288, end: 2335, text: 'tapi tetap bisa ribut.', speaker: 'kenz'},
  {start: 2335, end: 2378, text: 'Lah, kalau semua baik,', speaker: 'kairo'},
  {start: 2378, end: 2423, text: 'tinggal musyawarah dong?', speaker: 'kairo'},
  {start: 2423, end: 2470, text: 'Musyawarah butuh aturan.', speaker: 'kenz'},
  {start: 2470, end: 2530, text: 'Aturan butuh yang menegakkan.', speaker: 'kenz'},
  {start: 2530, end: 2563, text: 'Kalau semua orang baik,', speaker: 'kenz'},
  {start: 2563, end: 2588, text: 'siapa yang berani', speaker: 'kenz'},
  {start: 2588, end: 2619, text: 'bilang kamu salah?', speaker: 'kenz'},
  {start: 2619, end: 2665, text: 'Akhirnya yang paling kuat,', speaker: 'kenz'},
  {start: 2665, end: 2698, text: 'atau paling dipercaya,', speaker: 'kenz'},
  {start: 2698, end: 2725, text: 'yang menang.', speaker: 'kenz'},
  {start: 2725, end: 2757, text: 'Itu bukan keadilan.', speaker: 'kenz'},
  {start: 2757, end: 2786, text: 'Itu cuma nasib.', speaker: 'kenz'},
  {start: 2786, end: 2853, text: 'Dan orang yang paling yakin', speaker: 'kenz'},
  {start: 2853, end: 2899, text: 'dirinya baik,', speaker: 'kenz'},
  {start: 2899, end: 2981, text: 'justru bisa paling berbahaya.', speaker: 'kenz'},
  {start: 2981, end: 3042, text: 'Coba bayangin dunia', speaker: 'kenz'},
  {start: 3042, end: 3114, text: 'di mana semua wajib baik.', speaker: 'kenz'},
  {start: 3114, end: 3166, text: 'Yang sedih, marah,', speaker: 'kenz'},
  {start: 3166, end: 3220, text: 'atau beda pendapat...', speaker: 'kenz'},
  {start: 3220, end: 3276, text: 'dianggap rusak.', speaker: 'kenz'},
  {start: 3276, end: 3302, text: 'Gak ada ruang', speaker: 'kairo'},
  {start: 3302, end: 3341, text: 'buat gagal dong?', speaker: 'kairo'},
  {start: 3341, end: 3360, text: 'Gak ada.', speaker: 'kenz'},
  {start: 3360, end: 3401, text: 'Seni jadi hambar', speaker: 'kenz'},
  {start: 3401, end: 3472, text: 'karena konfliknya dihapus.', speaker: 'kenz'},
  {start: 3472, end: 3514, text: 'Ilmu berhenti', speaker: 'kenz'},
  {start: 3514, end: 3554, text: 'karena semua dianggap', speaker: 'kenz'},
  {start: 3554, end: 3580, text: 'sudah benar.', speaker: 'kenz'},
  {start: 3580, end: 3628, text: 'Semua tersenyum,', speaker: 'kenz'},
  {start: 3628, end: 3688, text: 'tapi gak ada yang jujur.', speaker: 'kenz'},
  {start: 3688, end: 3718, text: 'Itu bukan surga.', speaker: 'kenz'},
  {start: 3718, end: 3761, text: 'Itu cangkang kosong.', speaker: 'kenz'},
  {start: 3761, end: 3820, text: 'Tempat semua orang selamat,', speaker: 'kenz'},
  {start: 3820, end: 3840, text: 'tapi gak ada', speaker: 'kenz'},
  {start: 3840, end: 3898, text: 'yang benar-benar hidup.', speaker: 'kenz'},
  {start: 3898, end: 3947, text: 'Serem. Kayak semua orang', speaker: 'kairo'},
  {start: 3947, end: 3976, text: 'pakai topeng.', speaker: 'kairo'},
  {start: 3976, end: 4035, text: 'Dan topeng paling bahaya itu,', speaker: 'kenz'},
  {start: 4035, end: 4070, text: 'topeng yang merasa', speaker: 'kenz'},
  {start: 4070, end: 4099, text: 'dirinya suci.', speaker: 'kenz'},
  {start: 4099, end: 4144, text: 'Jadi apa solusinya?', speaker: 'kenz'},
  {start: 4144, end: 4180, text: 'Bukan dengan bikin', speaker: 'kenz'},
  {start: 4180, end: 4229, text: 'lebih banyak kejahatan.', speaker: 'kenz'},
  {start: 4229, end: 4294, text: 'Kita butuh aturan yang adil,', speaker: 'kenz'},
  {start: 4294, end: 4330, text: 'pendidikan yang bener,', speaker: 'kenz'},
  {start: 4330, end: 4391, text: 'dan kebaikan yang sadar batas.', speaker: 'kenz'},
  {start: 4391, end: 4433, text: 'Jadi keseimbangan itu...', speaker: 'kenz'},
  {start: 4433, end: 4454, text: 'Baik dan jahat', speaker: 'kairo'},
  {start: 4454, end: 4499, text: 'harus sama banyak?', speaker: 'kairo'},
  {start: 4499, end: 4512, text: 'Bukan.', speaker: 'kenz'},
  {start: 4512, end: 4553, text: 'Keseimbangan bukan berarti', speaker: 'kenz'},
  {start: 4553, end: 4603, text: 'jahat harus punya porsi.', speaker: 'kenz'},
  {start: 4603, end: 4654, text: 'Keseimbangan itu: kita sadar', speaker: 'kenz'},
  {start: 4654, end: 4693, text: 'aturan dibutuhkan,', speaker: 'kenz'},
  {start: 4693, end: 4732, text: 'karena kita gak sempurna.', speaker: 'kenz'},
  {start: 4732, end: 4770, text: 'Dunia tanpa kejahatan', speaker: 'kenz'},
  {start: 4770, end: 4784, text: 'bukan surga.', speaker: 'kenz'},
  {start: 4784, end: 4839, text: 'Itu cuma cangkang kosong.', speaker: 'kenz'},
  {start: 4839, end: 4868, text: 'Berarti tugas kita', speaker: 'kairo'},
  {start: 4868, end: 4902, text: 'bukan jadi sempurna?', speaker: 'kairo'},
  {start: 4902, end: 4940, text: 'Tugas kita tetap baik,', speaker: 'kenz'},
  {start: 4940, end: 4969, text: 'tapi jangan lupa,', speaker: 'kenz'},
  {start: 4969, end: 5007, text: 'kebaikan tanpa batas itu', speaker: 'kenz'},
  {start: 5007, end: 5068, text: 'bisa jadi kehancuran.', speaker: 'kenz'},
];

const cue = (text: string, offset = 0) => (EP04_CAPTIONS.find((c) => c.text === text)?.start ?? 0) + offset;

// ---------- Staging anchors ----------
const L_K: Vec3 = [-0.58, 0, 0.5];
const L_KA: Vec3 = [0.42, 0, 0.58];
const C_K: Vec3 = [-0.42, 0, 0.38];
const C_NO: Vec3 = [0.42, 0, 0.38];
const C_LU: Vec3 = [-1.5, 0, -0.55];
const D_C: Vec3 = [0, 0, 0.18];
const D_L: Vec3 = [-0.62, 0, 0.35];
const D_R: Vec3 = [0.62, 0, 0.35];
const CI_M: Vec3 = [-0.78, 0, 0.94];
const CI_D: Vec3 = [-0.26, 0, 0.92];
const CI_SO: Vec3 = [0.26, 0, 0.9];
const CI_SI: Vec3 = [0.78, 0, 0.92];
const CI_KE: Vec3 = [-0.55, 0, 0.95];
const CAFE_K: Vec3 = [0.65, 0.18, 0.55];
const CAFE_KA: Vec3 = [2.25, 0.18, 0.55];
const NIGHT_K: Vec3 = [-0.25, 0, 0.5];
const NIGHT_TURN = 0.05;

// ---------- Camera presets ----------
const cam = (from: Vec3, to: Vec3, look: Vec3, fov: number, fovTo = fov - 2, ease: StoryCamera['ease'] = 'out'): StoryCamera => ({
  from,
  to,
  lookFrom: look,
  lookTo: look,
  fovFrom: fov,
  fovTo,
  ease,
});

const LIB_CLOSE = cam([-0.56, 1.72, 3.0], [-0.56, 1.68, 2.75], [-0.58, 1.6, 0.5], 33, 31);
const LIB_MCU = cam([-0.5, 1.72, 3.5], [-0.5, 1.68, 3.2], [-0.58, 1.5, 0.5], 36, 34);
const LIB_TWO = cam([0.06, 1.45, 5.25], [0.06, 1.42, 4.95], [0.06, 1.35, 0.3], 44, 42);
const LIB_TRIO = cam([-0.04, 1.46, 4.7], [-0.04, 1.42, 4.4], [-0.08, 1.35, 0.52], 42, 40);
const LIB_SCALE = cam([0.38, 1.54, 4.25], [0.38, 1.5, 4.05], [0.38, 1.38, 0.05], 40, 38);
const CL_LU_MCU = cam([-1.28, 1.7, 1.8], [-1.3, 1.66, 1.55], [-1.5, 1.5, -0.55], 37, 35);
const CL_LU_MED = cam([-1.3, 1.74, 1.95], [-1.35, 1.68, 1.7], [-1.5, 1.5, -0.55], 40, 38);
const CL_LU_CLOSE = cam([-1.42, 1.74, 2.0], [-1.45, 1.7, 1.8], [-1.5, 1.6, -0.55], 32, 30);
const CL_STUD_MCU = cam([-0.42, 1.7, 3.05], [-0.42, 1.66, 2.75], [-0.42, 1.48, 0.38], 37, 35);
const CL_STUD_PUNCH = cam([-0.42, 1.68, 2.3], [-0.42, 1.65, 2.0], [-0.42, 1.55, 0.38], 34, 32);
const CL_NOELLE_CLOSE = cam([0.42, 1.7, 3.15], [0.42, 1.66, 2.85], [0.42, 1.48, 0.38], 36, 34);
const DR_MCU = cam([0, 1.66, 2.9], [0, 1.62, 2.6], [0, 1.45, 0.15], 37, 35);
const DR_CLOSE = cam([0.05, 1.72, 2.35], [0.05, 1.7, 2.1], [0, 1.58, 0.15], 33, 31);
const DR_LINEUP = cam([0, 1.55, 5.9], [0, 1.5, 5.5], [0, 1.3, 0.25], 42, 39);
const DR_PULL: StoryCamera = {
  from: [0, 1.55, 2.4],
  to: [0, 1.85, 6.0],
  lookFrom: [0, 1.35, 0.15],
  lookTo: [0, 1.5, 0.15],
  fovFrom: 38,
  fovTo: 46,
  ease: 'inOut',
};
const CITY_TWO = cam([-0.04, 1.55, 5.2], [-0.04, 1.5, 4.8], [-0.04, 1.3, 0.85], 41, 39);
const CITY_LINEUP = cam([-0.1, 1.58, 7.6], [0.1, 1.52, 7.0], [0.02, 1.16, 0.75], 42, 39);
const CITY_MCU = cam([-0.55, 1.62, 3.55], [-0.55, 1.58, 3.25], [-0.55, 1.46, 0.95], 37, 35);
const CITY_CLOSE = cam([-0.55, 1.62, 3.75], [-0.55, 1.58, 3.45], [-0.55, 1.42, 0.95], 37, 35);
const CAFE_SOLO = cam([0.65, 1.46, 3.7], [0.65, 1.42, 3.4], [0.65, 1.28, 0.55], 37, 35);
const CAFE_TWO = cam([1.45, 1.42, 7.0], [1.45, 1.36, 6.6], [1.45, 1.06, 0.55], 43, 41);
const CAFE_TWO_MCU = cam([1.48, 1.42, 6.6], [1.48, 1.38, 6.2], [1.48, 1.24, 0.55], 43, 41);
const CAFE_KAIRO_MCU = cam([2.25, 1.46, 3.9], [2.25, 1.42, 3.6], [2.25, 1.32, 0.55], 37, 35);
const NIGHT_MCU = cam([-0.1, 1.5, 3.45], [-0.1, 1.46, 3.15], [-0.25, 1.36, 0.5], 38, 36);

const beat = (
  from: number,
  pose: HeroPose,
  face: FacePreset,
  extra: Partial<Pick<StoryBeat, 'faceOverrides' | 'head'>> = {},
): StoryBeat => ({from, pose, face, ...extra});
const actor = (key: StoryActorKey, home: Vec3, rotY: number, beats: StoryBeat[]): StoryActor => ({key, home, rotY, beats});

type ShotDef = Omit<StoryShot, 'frames'> & {firstCap: number};
const raw = (
  id: string,
  firstCap: number,
  env: StoryEnv,
  camera: StoryCamera,
  actors: StoryActor[],
  scale?: ScaleTilt,
): ShotDef => ({id, firstCap, env, camera, actors, scale});

const HEAD_TALK: BeatHead = {nod: 0.02, nodFreq: 0.9, sway: 0.03, swayFreq: 0.45};

const RAW_SHOTS: ShotDef[] = [
  // Act 0 — Hook & tesis
  raw('S01', 0, 'library', LIB_CLOSE, [actor('kenz', L_K, 0.15, [beat(0, 'idle', 'neutral', {head: HEAD_TALK})])]),
  raw('S02', 3, 'library', LIB_MCU, [actor('kenz', L_K, 0.15, [beat(0, 'idle', 'neutral', {head: HEAD_TALK})])]),
  raw(
    'S03',
    5,
    'dream',
    DR_MCU,
    [actor('kairo', D_C, 0, [beat(0, 'cheer', 'happy'), beat(40, 'cheer', 'happy', {head: {nod: 0.04, nodFreq: 1.4, sway: 0.05, swayFreq: 1.0}})])],
  ),
  raw(
    'S04',
    9,
    'library',
    LIB_TWO,
    [actor('kenz', L_K, 0.15, [beat(0, 'idle', 'neutral', {head: HEAD_TALK})])],
    {from: 0, to: 0.14},
  ),
  raw(
    'S05',
    11,
    'dream',
    DR_CLOSE,
    [
      actor('kairo', D_C, 0, [
        beat(0, 'cheer', 'happy'),
        beat(34, 'idle', 'neutral'),
        beat(52, 'idle', 'sad'),
      ]),
    ],
  ),
  raw('S06', 13, 'classroom', CL_LU_MCU, [actor('lucian', C_LU, 0.38, [beat(0, 'idle', 'neutral', {head: HEAD_TALK})])]),
  raw('S07', 15, 'classroom', CL_LU_MED, [actor('lucian', C_LU, 0.38, [beat(0, 'point', 'neutral', {head: HEAD_TALK})])]),
  raw('S08', 17, 'classroom', CL_STUD_MCU, [actor('kenz', C_K, 0.05, [beat(0, 'idle', 'neutral', {head: HEAD_TALK})])]),
  raw('S09', 19, 'classroom', CL_LU_CLOSE, [actor('lucian', C_LU, 0.38, [beat(0, 'idle', 'sad')])]),
  raw('S10', 21, 'classroom', CL_STUD_PUNCH, [actor('kairo', C_K, 0.05, [beat(0, 'shock', 'shock')])]),
  raw('S11', 23, 'library', LIB_MCU, [actor('kenz', L_K, 0.15, [beat(0, 'idle', 'neutral', {head: HEAD_TALK})])]),
  raw('S12', 26, 'library', LIB_MCU, [actor('kenz', L_K, 0.15, [beat(0, 'idle', 'neutral', {head: HEAD_TALK})])]),
  raw(
    'S13',
    28,
    'library',
    LIB_TWO,
    [actor('kenz', L_K, 0.15, [beat(0, 'think', 'neutral', {head: HEAD_TALK})])],
    {from: -0.18, to: 0.18},
  ),
  raw('S14', 30, 'library', LIB_SCALE, [], {from: 0.16, to: 0.55}),
  raw('S15', 33, 'classroom', CL_STUD_MCU, [actor('kairo', C_K, 0.05, [beat(0, 'idle', 'neutral', {head: HEAD_TALK})])]),
  raw('S16', 36, 'library', LIB_CLOSE, [actor('kenz', L_K, 0.15, [beat(0, 'idle', 'neutral', {head: HEAD_TALK})])]),
  raw(
    'S17',
    38,
    'library',
    LIB_TWO,
    [actor('kenz', L_K, 0.15, [beat(0, 'idle', 'smug')])],
    {from: 0.42, to: 0},
  ),
  // Act 2 — Pekerjaan & keadilan
  raw(
    'S18',
    40,
    'city',
    CITY_TWO,
    [
      actor('maren', [-0.45, 0, 0.92], 0.1, [beat(0, 'idle', 'sad', {head: HEAD_TALK})]),
      actor('dorian', [0.38, 0, 0.9], -0.1, [beat(0, 'idle', 'sad')]),
    ],
  ),
  raw('S19', 42, 'city', CITY_LINEUP, [
    actor('maren', CI_M, 0.15, [beat(0, 'idle', 'sad')]),
    actor('dorian', CI_D, 0.05, [beat(0, 'idle', 'sad')]),
    actor('soren', CI_SO, -0.05, [beat(0, 'idle', 'sad')]),
    actor('silas', CI_SI, -0.15, [beat(0, 'idle', 'sad')]),
  ]),
  raw('S20', 45, 'city', CITY_CLOSE, [actor('silas', CI_KE, 0.05, [beat(0, 'idle', 'sad')])]),
  raw('S21', 47, 'cafe', CAFE_SOLO, [actor('kairo', CAFE_K, 0, [beat(0, 'sit', 'shock')])]),
  raw('S22', 48, 'city', CITY_MCU, [actor('kenz', CI_KE, 0.08, [beat(0, 'idle', 'neutral', {head: HEAD_TALK})])]),
  raw('S23', 51, 'city', CITY_CLOSE, [actor('kenz', CI_KE, 0.08, [beat(0, 'idle', 'neutral', {head: HEAD_TALK})])]),
  raw(
    'S24',
    53,
    'cafe',
    CAFE_TWO,
    [
      actor('kenz', CAFE_K, 0, [beat(0, 'sit', 'neutral', {head: HEAD_TALK})]),
      actor('kairo', CAFE_KA, 0, [beat(0, 'sit', 'neutral')]),
    ],
  ),
  raw(
    'S25',
    55,
    'cafe',
    CAFE_TWO_MCU,
    [
      actor('kenz', CAFE_K, 0, [beat(0, 'sit', 'neutral', {head: HEAD_TALK})]),
      actor('kairo', CAFE_KA, 0, [beat(0, 'sit', 'neutral'), beat(36, 'sit', 'shock')]),
    ],
  ),
  raw(
    'S26',
    58,
    'cafe',
    CAFE_TWO_MCU,
    [
      actor('kenz', CAFE_K, 0, [beat(0, 'sit', 'smug', {head: HEAD_TALK})]),
      actor('kairo', CAFE_KA, 0, [beat(0, 'sit', 'neutral')]),
    ],
  ),
  raw('S27', 60, 'cafe', CAFE_KAIRO_MCU, [actor('kairo', CAFE_KA, 0, [beat(0, 'sit', 'neutral', {head: HEAD_TALK})])]),
  raw('S28', 62, 'library', LIB_MCU, [actor('kenz', L_K, 0.15, [beat(0, 'point', 'neutral', {head: HEAD_TALK})])]),
  raw('S29', 64, 'library', LIB_MCU, [actor('kenz', L_K, 0.15, [beat(0, 'idle', 'neutral', {head: HEAD_TALK})])]),
  raw(
    'S30',
    67,
    'library',
    LIB_TWO,
    [actor('kenz', L_K, 0.15, [beat(0, 'idle', 'smug', {head: HEAD_TALK})])],
    {from: 0, to: 0.55},
  ),
  raw('S31', 70, 'night', NIGHT_MCU, [actor('kenz', NIGHT_K, NIGHT_TURN, [beat(0, 'idle', 'sad', {head: {nod: 0.015, nodFreq: 0.5}}), beat(30, 'idle', 'sad', {faceOverrides: {tears: true}})])]),
  // Act 3 — Surga palsu & cangkang kosong
  raw('S32', 72, 'library', LIB_CLOSE, [
    actor('kenz', L_K, 0.15, [beat(0, 'idle', 'smug', {head: HEAD_TALK}), beat(62, 'idle', 'neutral'), beat(88, 'idle', 'sad')]),
  ]),
  raw('S33', 75, 'dream', DR_LINEUP, [
    actor('noelle', D_L, 0.1, [beat(0, 'idle', 'happy', {head: {sway: 0.04, swayFreq: 0.35}})]),
    actor('ingrid', D_C, 0, [beat(0, 'idle', 'happy', {head: {sway: 0.04, swayFreq: 0.35, nodOffset: 1}})]),
    actor('devon', D_R, -0.1, [beat(0, 'idle', 'happy', {head: {sway: 0.04, swayFreq: 0.35, nodOffset: 2}})]),
  ]),
  raw('S34', 77, 'classroom', CL_NOELLE_CLOSE, [
    actor('noelle', C_NO, -0.05, [
      beat(0, 'idle', 'sad'),
      beat(42, 'startled', 'sad'),
      beat(82, 'idle', 'sad', {faceOverrides: {tears: true}}),
    ]),
  ]),
  raw('S35', 80, 'cafe', CAFE_SOLO, [actor('kairo', CAFE_K, 0, [beat(0, 'sit', 'shock')])]),
  raw('S36', 82, 'classroom', CL_STUD_MCU, [actor('kenz', C_K, 0.05, [beat(0, 'idle', 'neutral', {head: HEAD_TALK})])]),
  raw('S37', 85, 'classroom', CL_STUD_MCU, [actor('kenz', C_K, 0.05, [beat(0, 'idle', 'neutral', {head: HEAD_TALK})])]),
  raw('S38', 88, 'dream', DR_LINEUP, [
    actor('noelle', D_L, 0.1, [beat(0, 'idle', 'happy')]),
    actor('kairo', D_C, 0, [beat(0, 'idle', 'happy')]),
    actor('ingrid', D_R, -0.1, [beat(0, 'idle', 'happy')]),
  ]),
  raw('S39', 90, 'dream', DR_PULL, [
    actor('kairo', D_C, 0, [beat(0, 'idle', 'neutral'), beat(48, 'idle', 'sad')]),
  ]),
  raw('S40', 93, 'dream', DR_CLOSE, [actor('kairo', D_C, 0, [beat(0, 'idle', 'sad')])]),
  raw('S41', 95, 'cafe', CAFE_SOLO, [actor('kairo', CAFE_K, 0, [beat(0, 'sit', 'shock')])]),
  raw('S42', 97, 'library', LIB_CLOSE, [
    actor('kenz', L_K, 0.15, [beat(0, 'idle', 'smug', {head: HEAD_TALK}), beat(56, 'idle', 'sad')]),
  ]),
  // Act 4 — Keseimbangan & penutup
  raw('S43', 100, 'library', LIB_MCU, [actor('kenz', L_K, 0.15, [beat(0, 'point', 'neutral', {head: HEAD_TALK})])]),
  raw(
    'S44',
    102,
    'library',
    LIB_TWO,
    [actor('kenz', L_K, 0.15, [beat(0, 'point', 'neutral', {head: HEAD_TALK}), beat(58, 'idle', 'neutral')])],
    {from: 0, to: 0},
  ),
  raw(
    'S45',
    104,
    'library',
    LIB_TWO,
    [actor('kenz', L_K, 0.15, [beat(0, 'idle', 'neutral', {head: HEAD_TALK})])],
    {from: 0.22, to: 0},
  ),
  raw('S46', 107, 'classroom', CL_STUD_MCU, [actor('kairo', C_K, 0.05, [beat(0, 'idle', 'neutral', {head: HEAD_TALK})])]),
  raw('S47', 109, 'library', LIB_CLOSE, [actor('kenz', L_K, 0.15, [beat(0, 'idle', 'neutral', {head: HEAD_TALK})])]),
  raw(
    'S48',
    111,
    'library',
    LIB_TWO,
    [actor('kenz', L_K, 0.15, [beat(0, 'point', 'neutral', {head: HEAD_TALK}), beat(56, 'idle', 'smug')])],
    {from: 0.05, to: 0},
  ),
  raw('S49', 113, 'library', LIB_CLOSE, [actor('kenz', L_K, 0.15, [beat(0, 'idle', 'neutral', {head: HEAD_TALK})])]),
  raw('S50', 115, 'library', LIB_SCALE, [], {from: 0, to: 0}),
  raw('S51', 118, 'classroom', CL_STUD_MCU, [actor('kairo', C_K, 0.05, [beat(0, 'idle', 'sad', {head: HEAD_TALK})])]),
  raw(
    'S52',
    120,
    'library',
    LIB_TRIO,
    [
      actor('kenz', L_K, 0.15, [beat(0, 'idle', 'neutral', {head: HEAD_TALK})]),
      actor('kairo', L_KA, -0.12, [beat(0, 'idle', 'neutral')]),
    ],
  ),
  raw(
    'S53',
    122,
    'library',
    LIB_CLOSE,
    [actor('kenz', L_K, 0.15, [beat(0, 'idle', 'smug', {head: HEAD_TALK})])],
    {from: 0, to: 0},
  ),
];

export const EP04_SHOTS: StoryShot[] = [];
export const EP04_SHOT_STARTS: number[] = [];
{
  let acc = 0;
  RAW_SHOTS.forEach((s, i) => {
    const next = RAW_SHOTS[i + 1];
    const start = i === 0 ? 0 : EP04_CAPTIONS[s.firstCap].start;
    const end = next ? EP04_CAPTIONS[next.firstCap].start : EP04_CAPTIONS[EP04_CAPTIONS.length - 1].end + 14;
    const frames = end - start;
    EP04_SHOTS.push({...s, frames});
    EP04_SHOT_STARTS.push(acc);
    acc += frames;
  });
}

export const EP04_CUE_START = (shotId: string): number => {
  const idx = EP04_SHOTS.findIndex((s) => s.id === shotId);
  return idx < 0 ? 0 : EP04_SHOT_STARTS[idx];
};

export function getActiveStoryShot(frame: number) {
  const clamped = Math.max(0, Math.min(frame, Math.max(0, EP04_DURATION - 1)));
  let index = 0;
  for (let i = 0; i < EP04_SHOT_STARTS.length; i++) {
    if (clamped >= EP04_SHOT_STARTS[i]) index = i;
  }
  return {index, shot: EP04_SHOTS[index], localFrame: clamped - (EP04_SHOT_STARTS[index] ?? 0)};
}

export const STORY_SPEAKER_COLOR: Record<StorySpeaker, string> = {
  kenz: '#E2E8F0',
  kairo: '#FDE68A',
};

const s = (shotId: string) => EP04_CUE_START(shotId);

export const EP04_SFX: StorySfx[] = [
  {frame: s('S01') + 4, audio: 'sfx/ep04-scale-ting.wav', volume: 0.45},
  {frame: s('S02') + 3, audio: 'sfx/ep04-tick.wav', volume: 0.3},
  {frame: s('S03') + 3, audio: 'sfx/ep04-pop.wav', volume: 0.4},
  {frame: s('S03') + 30, audio: 'sfx/ep04-sparkle.wav', volume: 0.35},
  {frame: s('S04') + 3, audio: 'sfx/ep04-scale-creak.wav', volume: 0.45},
  {frame: s('S04') + 40, audio: 'sfx/ep04-low-hit.wav', volume: 0.3},
  {frame: s('S05') + 5, audio: 'sfx/ep04-hollow-wind.wav', volume: 0.4},
  {frame: s('S06') + 4, audio: 'sfx/ep04-chalk.wav', volume: 0.35},
  {frame: s('S07') + 8, audio: 'sfx/ep04-chalk.wav', volume: 0.35},
  {frame: s('S08') + 7, audio: 'sfx/ep04-rumble.wav', volume: 0.4},
  {frame: s('S09') + 2, audio: 'sfx/ep04-low-hit.wav', volume: 0.3},
  {frame: s('S09') + 6, audio: 'sfx/ep04-heartbeat.wav', volume: 0.4},
  {frame: s('S10') + 3, audio: 'sfx/ep04-pop.wav', volume: 0.4},
  {frame: s('S11') + 4, audio: 'sfx/ep04-page-flip.wav', volume: 0.35},
  {frame: s('S12') + 5, audio: 'sfx/ep04-sigh.wav', volume: 0.4},
  {frame: s('S13') + 5, audio: 'sfx/ep04-scale-creak.wav', volume: 0.4},
  {frame: s('S14') + 4, audio: 'sfx/ep04-scale-tilt.wav', volume: 0.45},
  {frame: s('S14') + 40, audio: 'sfx/ep04-scale-creak.wav', volume: 0.35},
  {frame: s('S15') + 4, audio: 'sfx/ep04-tick.wav', volume: 0.35},
  {frame: s('S16') + 5, audio: 'sfx/ep04-click.wav', volume: 0.35},
  {frame: s('S17') + 5, audio: 'sfx/ep04-scale-ting.wav', volume: 0.4},
  {frame: s('S18') + 4, audio: 'sfx/ep04-radio-static.wav', volume: 0.35},
  {frame: s('S19') + 7, audio: 'sfx/ep04-radio-static.wav', volume: 0.3},
  {frame: s('S19') + 80, audio: 'sfx/ep04-sigh.wav', volume: 0.3},
  {frame: s('S20') + 4, audio: 'sfx/ep04-sigh.wav', volume: 0.35},
  {frame: s('S21') + 3, audio: 'sfx/ep04-mug-clink.wav', volume: 0.4},
  {frame: s('S22') + 42, audio: 'sfx/ep04-low-pulse.wav', volume: 0.35},
  {frame: s('S23') + 3, audio: 'sfx/ep04-low-pulse.wav', volume: 0.38},
  {frame: s('S24') + 4, audio: 'sfx/ep04-mug-clink.wav', volume: 0.3},
  {frame: s('S25') + 4, audio: 'sfx/ep04-chair-creak.wav', volume: 0.35},
  {frame: s('S25') + 32, audio: 'sfx/ep04-mug-clink.wav', volume: 0.3},
  {frame: s('S26') + 5, audio: 'sfx/ep04-chair-creak.wav', volume: 0.3},
  {frame: s('S27') + 5, audio: 'sfx/ep04-tick.wav', volume: 0.3},
  {frame: s('S28') + 5, audio: 'sfx/ep04-page-flip.wav', volume: 0.35},
  {frame: s('S29') + 4, audio: 'sfx/ep04-page-flip.wav', volume: 0.3},
  {frame: s('S30') + 5, audio: 'sfx/ep04-scale-tilt.wav', volume: 0.45},
  {frame: s('S31') + 3, audio: 'sfx/ep04-low-hit.wav', volume: 0.35},
  {frame: s('S32') + 4, audio: 'sfx/ep04-low-pulse.wav', volume: 0.35},
  {frame: s('S33') + 5, audio: 'sfx/ep04-sparkle.wav', volume: 0.35},
  {frame: cue('dianggap rusak.', -4), audio: 'sfx/ep04-glitch.wav', volume: 0.4},
  {frame: s('S35') + 4, audio: 'sfx/ep04-pop.wav', volume: 0.35},
  {frame: s('S36') + 7, audio: 'sfx/ep04-flat-note.wav', volume: 0.35},
  {frame: s('S37') + 6, audio: 'sfx/ep04-pencil-stop.wav', volume: 0.4},
  {frame: s('S38') + 6, audio: 'sfx/ep04-hollow-wind.wav', volume: 0.35},
  {frame: s('S39') + 6, audio: 'sfx/ep04-hollow-wind.wav', volume: 0.42},
  {frame: s('S40') + 4, audio: 'sfx/ep04-low-hit.wav', volume: 0.4},
  {frame: s('S41') + 4, audio: 'sfx/ep04-pop.wav', volume: 0.35},
  {frame: s('S42') + 6, audio: 'sfx/ep04-low-hit.wav', volume: 0.35},
  {frame: s('S43') + 5, audio: 'sfx/ep04-page-flip.wav', volume: 0.35},
  {frame: s('S44') + 4, audio: 'sfx/ep04-page-flip.wav', volume: 0.3},
  {frame: cue('Kita butuh aturan yang adil,', 22), audio: 'sfx/ep04-warm-chime.wav', volume: 0.3},
  {frame: s('S45') + 6, audio: 'sfx/ep04-scale-creak.wav', volume: 0.35},
  {frame: cue('Jadi keseimbangan itu...'), audio: 'sfx/ep04-scale-ting.wav', volume: 0.4},
  {frame: s('S46') + 5, audio: 'sfx/ep04-tick.wav', volume: 0.35},
  {frame: s('S47') + 3, audio: 'sfx/ep04-click.wav', volume: 0.35},
  {frame: cue('Keseimbangan itu: kita sadar'), audio: 'sfx/ep04-warm-chime.wav', volume: 0.35},
  {frame: s('S49') + 4, audio: 'sfx/ep04-sigh.wav', volume: 0.3},
  {frame: s('S50') + 4, audio: 'sfx/ep04-hollow-wind.wav', volume: 0.4},
  {frame: cue('Itu cuma cangkang kosong.'), audio: 'sfx/ep04-scale-ting.wav', volume: 0.4},
  {frame: s('S51') + 5, audio: 'sfx/ep04-page-flip.wav', volume: 0.3},
  {frame: s('S52') + 4, audio: 'sfx/ep04-warm-chime.wav', volume: 0.3},
  {frame: s('S53') + 3, audio: 'sfx/ep04-low-hit.wav', volume: 0.4},
  {frame: cue('bisa jadi kehancuran.', 10), audio: 'sfx/ep04-scale-ting.wav', volume: 0.45},
];

export const EP04_OVERLAYS: StoryOverlay[] = [
  {
    kind: 'tag',
    start: cue('Kecelakaan, penyakit, gempa...', 4),
    end: cue('itu bukan kejahatan,', 6),
    label: 'kecelakaan · penyakit · gempa',
  },
  {
    kind: 'endcard',
    start: EP04_ENDCARD_START,
    end: EP04_DURATION,
    eyebrow: 'episode 04',
    title: 'keseimbangan.',
    lines: ['bukan surga — cuma cangkang kosong.'],
  },
];

const AMBIENT_AUDIO: Record<StoryEnv, string> = {
  library: 'sfx/ep04-library.wav',
  classroom: 'sfx/ep04-classroom.wav',
  dream: 'sfx/ep04-dream.wav',
  city: 'sfx/ep04-city.wav',
  cafe: 'sfx/ep04-cafe.wav',
  night: 'sfx/ep04-night.wav',
};

export const EP04_AMBIENT_SEGMENTS: StoryAmbientSegment[] = [];
{
  let start = 0;
  for (const shot of EP04_SHOTS) {
    const last = EP04_AMBIENT_SEGMENTS[EP04_AMBIENT_SEGMENTS.length - 1];
    if (last && last.env === shot.env) {
      last.frames += shot.frames;
    } else {
      EP04_AMBIENT_SEGMENTS.push({env: shot.env, start, frames: shot.frames, audio: AMBIENT_AUDIO[shot.env]});
    }
    start += shot.frames;
  }
}
