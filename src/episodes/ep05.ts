import type {CharacterId} from '../assets/characters';
import type {FaceOverrides, FacePreset} from '../assets/expressions';
import type {HeroPose} from '../assets/hero';

export type Vec3 = [number, number, number];
export type StoryEnv = 'cafe' | 'city' | 'office' | 'classroom' | 'rooftopSunset';
export type StorySpeaker = 'kenz' | 'rian';
export type StoryActorKey = 'kenz' | 'rian' | 'ingrid' | 'devon' | 'noelle' | 'lucian';

export const STORY_CHARACTER: Record<StoryActorKey, CharacterId> = {
  kenz: 'char1',
  rian: 'char4',
  ingrid: 'char7',
  devon: 'char11',
  noelle: 'char8',
  lucian: 'char10',
};

export const STORY_PHASE: Record<StoryActorKey, number> = {
  kenz: 0.37,
  rian: 0.22,
  ingrid: 0.53,
  devon: 0.33,
  noelle: 0.2,
  lucian: 0.05,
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
  | {kind: 'tag'; start: number; end: number; label: string; tone?: 'neutral' | 'good' | 'bad'}
  | {kind: 'rate'; start: number; end: number; label?: string; oldText: string; newText: string}
  | {kind: 'stat'; start: number; end: number; kicker?: string; main: string; sub?: string; tone?: 'neutral' | 'good' | 'bad'}
  | {kind: 'checklist'; start: number; end: number; kicker?: string; title: string; items: string[]}
  | {kind: 'endcard'; start: number; end: number; eyebrow: string; title: string; lines: string[]};
export type StoryJob = {id: string; audio: string; durationInFrames: number};

export const EP05_JOBS: StoryJob[] = [{id: 'vo', audio: 'voiceover-ep05.wav', durationInFrames: 4457}];
export const EP05_JOB_STARTS: number[] = [0];
export const EP05_ENDCARD_START = 4471;
export const EP05_TAIL_FRAMES = 75;
export const EP05_DURATION = EP05_ENDCARD_START + EP05_TAIL_FRAMES;

export const EP05_CAPTIONS: StoryCaption[] = [
  {start: 0, end: 38, text: 'Bayangin...', speaker: 'kenz'},
  {start: 38, end: 78, text: 'satu dolar cuma', speaker: 'kenz'},
  {start: 78, end: 160, text: 'seribu rupiah.', speaker: 'kenz', emphasis: true},
  {start: 160, end: 195, text: 'Sekarang kan sekitar', speaker: 'kenz'},
  {start: 195, end: 265, text: 'delapan belas ribu.', speaker: 'kenz', emphasis: true},
  {start: 265, end: 302, text: 'Artinya rupiah kita', speaker: 'kenz'},
  {start: 302, end: 406, text: 'menguat delapan belas kali lipat.', speaker: 'kenz', emphasis: true},
  {start: 406, end: 439, text: 'Berarti gue bisa beli', speaker: 'rian'},
  {start: 439, end: 486, text: 'iPhone seribu dolar', speaker: 'rian'},
  {start: 486, end: 569, text: 'cuma satu juta rupiah dong?!', speaker: 'rian', emphasis: true},
  {start: 569, end: 632, text: 'Iya, murah.', speaker: 'kenz'},
  {start: 632, end: 661, text: 'Barang impor juga', speaker: 'kenz'},
  {start: 661, end: 709, text: 'ikut murah.', speaker: 'kenz'},
  {start: 709, end: 790, text: 'Tapi jangan seneng dulu.', speaker: 'kenz'},
  {start: 790, end: 813, text: 'Karena ini cuma', speaker: 'kenz'},
  {start: 813, end: 847, text: 'satu sisi timbangan.', speaker: 'kenz'},
  {start: 847, end: 914, text: 'Lihat sisi satunya.', speaker: 'kenz'},
  {start: 914, end: 978, text: 'Kopi Indonesia yang biasa', speaker: 'kenz'},
  {start: 978, end: 1120, text: 'dijual delapan belas ribu rupiah...', speaker: 'kenz'},
  {start: 1120, end: 1165, text: 'di luar negeri cuma', speaker: 'kenz'},
  {start: 1165, end: 1254, text: 'dihargai satu dolar.', speaker: 'kenz'},
  {start: 1254, end: 1325, text: 'Sekarang? Supaya dapat', speaker: 'kenz'},
  {start: 1325, end: 1393, text: 'delapan belas ribu rupiah,', speaker: 'kenz'},
  {start: 1393, end: 1450, text: 'kopi kita harus dijual', speaker: 'kenz'},
  {start: 1450, end: 1528, text: 'delapan belas dolar!', speaker: 'kenz', emphasis: true},
  {start: 1528, end: 1591, text: 'Artinya, harga kita naik', speaker: 'kenz'},
  {start: 1591, end: 1638, text: 'delapan belas kali lipat', speaker: 'kenz', emphasis: true},
  {start: 1638, end: 1695, text: 'di pasar dunia.', speaker: 'kenz'},
  {start: 1695, end: 1745, text: 'Lah, jadi mahal?', speaker: 'rian'},
  {start: 1745, end: 1800, text: 'Ya gak ada yang beli, dong!', speaker: 'rian'},
  {start: 1800, end: 1878, text: 'Nah. Eksportir kena.', speaker: 'kenz'},
  {start: 1878, end: 1921, text: 'Pabrik tutup.', speaker: 'kenz'},
  {start: 1921, end: 1968, text: 'Buruh kena PHK.', speaker: 'kenz'},
  {start: 1968, end: 2044, text: 'Tapi ada yang diuntungkan.', speaker: 'kenz'},
  {start: 2044, end: 2092, text: 'Utang luar negeri kita', speaker: 'kenz'},
  {start: 2092, end: 2130, text: 'dalam dolar.', speaker: 'kenz'},
  {start: 2130, end: 2187, text: 'Kalau dibayar pakai rupiah...', speaker: 'kenz'},
  {start: 2187, end: 2253, text: 'jadi jauh lebih ringan.', speaker: 'kenz'},
  {start: 2253, end: 2309, text: 'APBN pun bisa napas.', speaker: 'kenz'},
  {start: 2309, end: 2336, text: 'Enak dong?!', speaker: 'rian'},
  {start: 2336, end: 2364, text: 'Tunggu.', speaker: 'kenz'},
  {start: 2364, end: 2402, text: 'Turis asing ke Bali', speaker: 'kenz'},
  {start: 2402, end: 2477, text: 'jadi mahal delapan belas kali.', speaker: 'kenz', emphasis: true},
  {start: 2477, end: 2502, text: 'Hotel sepi.', speaker: 'kenz'},
  {start: 2502, end: 2591, text: 'Pemandu kehilangan orderan.', speaker: 'kenz'},
  {start: 2591, end: 2659, text: 'Uang dari luar yang masuk...', speaker: 'kenz'},
  {start: 2659, end: 2698, text: 'nilainya juga menciut.', speaker: 'kenz', emphasis: true},
  {start: 2698, end: 2724, text: 'Dan satu hal yang', speaker: 'kenz'},
  {start: 2724, end: 2783, text: 'sering dilupain.', speaker: 'kenz'},
  {start: 2783, end: 2870, text: 'Gaji kamu... tetap rupiah.', speaker: 'kenz'},
  {start: 2870, end: 2949, text: 'Barang impor murah, iya.', speaker: 'kenz'},
  {start: 2949, end: 3008, text: 'Tapi pabrik lokal kalah', speaker: 'kenz'},
  {start: 3008, end: 3072, text: 'sama impor yang lebih murah.', speaker: 'kenz'},
  {start: 3072, end: 3111, text: 'Toko tutup.', speaker: 'kenz'},
  {start: 3111, end: 3187, text: 'Lapangan kerja menyusut.', speaker: 'kenz'},
  {start: 3187, end: 3223, text: 'Berarti murah buat', speaker: 'rian'},
  {start: 3223, end: 3302, text: 'yang punya duit...', speaker: 'rian'},
  {start: 3302, end: 3383, text: 'susah buat yang cari kerja?', speaker: 'rian'},
  {start: 3383, end: 3399, text: 'Tepat.', speaker: 'kenz'},
  {start: 3399, end: 3450, text: 'Rupiah kuat bukan berarti', speaker: 'kenz'},
  {start: 3450, end: 3517, text: 'semua orang otomatis kaya.', speaker: 'kenz', emphasis: true},
  {start: 3517, end: 3561, text: 'Jadi kurs seribu rupiah', speaker: 'kenz'},
  {start: 3561, end: 3627, text: 'bukan hadiah ajaib.', speaker: 'kenz', emphasis: true},
  {start: 3627, end: 3655, text: 'Ini cuma harga relatif', speaker: 'kenz'},
  {start: 3655, end: 3718, text: 'dua mata uang.', speaker: 'kenz'},
  {start: 3718, end: 3783, text: 'Rupiah kuat bikin impor', speaker: 'kenz'},
  {start: 3783, end: 3853, text: 'dan utang dolar ringan.', speaker: 'kenz'},
  {start: 3853, end: 3929, text: 'Tapi bikin ekspor, turis,', speaker: 'kenz'},
  {start: 3929, end: 4021, text: 'dan pabrik lokal babak belur.', speaker: 'kenz'},
  {start: 4021, end: 4071, text: 'Terus yang bener gimana?', speaker: 'rian'},
  {start: 4071, end: 4122, text: 'Bukan bikin kurs seribu.', speaker: 'kenz'},
  {start: 4122, end: 4185, text: 'Tapi bikin produk kita bernilai,', speaker: 'kenz'},
  {start: 4185, end: 4227, text: 'SDM-nya kuat,', speaker: 'kenz'},
  {start: 4227, end: 4302, text: 'dan utang dikelola bener.', speaker: 'kenz'},
  {start: 4302, end: 4366, text: 'Rupiah kuat itu bonus.', speaker: 'kenz', emphasis: true},
  {start: 4366, end: 4413, text: 'Ekonomi yang sehat...', speaker: 'kenz'},
  {start: 4413, end: 4457, text: 'itu yang rakyatnya tetap hidup.', speaker: 'kenz'},
];

const cue = (text: string, offset = 0) => (EP05_CAPTIONS.find((c) => c.text === text)?.start ?? 0) + offset;
const rel = (anchor: string, text: string) => cue(text) - cue(anchor);

// ---------- Staging anchors ----------
const CAFE_K: Vec3 = [0.65, 0.18, 0.55];
const CAFE_R: Vec3 = [2.25, 0.18, 0.55];
const KENZ_C: Vec3 = [-0.35, 0, 0.95];
const RIAN_C: Vec3 = [0.38, 0, 0.9];
const NOELLE_C: Vec3 = [-0.3, 0, 0.95];
const INGRID_O: Vec3 = [0.1, 0, -1.86];
const DEVON_O: Vec3 = [1.35, 0, -0.45];
const LUCIAN_CL: Vec3 = [-1.5, 0, -0.55];
const KENZ_CL: Vec3 = [-0.42, 0, 0.38];
const RIAN_CL: Vec3 = [0.42, 0, 0.38];
const KENZ_R: Vec3 = [-0.5, 0, -2.55];
const RIAN_R: Vec3 = [0.5, 0, -2.55];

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

const CAFE_TWO = cam([1.45, 1.42, 7.0], [1.45, 1.38, 6.6], [1.45, 1.06, 0.55], 43, 41);
const CAFE_K_CLOSE = cam([0.65, 1.46, 3.7], [0.65, 1.42, 3.4], [0.65, 1.28, 0.55], 37, 35);
const CAFE_R_MCU = cam([2.25, 1.46, 3.9], [2.25, 1.42, 3.6], [2.25, 1.32, 0.55], 37, 35);

const CITY_TWO = cam([0.05, 1.56, 5.0], [0.05, 1.52, 4.7], [0.05, 1.28, 0.85], 41, 39);
const CITY_K_MCU = cam([-0.35, 1.62, 3.55], [-0.35, 1.58, 3.3], [-0.35, 1.46, 0.95], 37, 35);
const CITY_NOELLE = cam([-0.3, 1.52, 5.4], [-0.3, 1.48, 5.1], [-0.3, 1.34, 0.95], 38, 36);
const CITY_DEVON = cam([-0.22, 1.62, 4.3], [-0.22, 1.58, 4.0], [-0.22, 1.36, 0.95], 42, 40);
const CITY_DEV_ING = cam([-0.12, 1.6, 5.2], [-0.12, 1.56, 4.9], [-0.12, 1.3, 0.9], 42, 40);

const OFF_ING_MCU = cam([0.15, 1.6, 2.6], [0.15, 1.56, 2.35], [0.15, 1.32, -1.86], 37, 35);
const OFF_TWO = cam([0.55, 1.58, 4.2], [0.55, 1.54, 3.95], [0.55, 1.28, -1.0], 43, 41);
const OFF_WIDE = cam([-0.15, 1.75, 6.0], [-0.15, 1.7, 5.6], [-0.15, 1.15, -1.0], 46, 43);

const CL_LU_MED = cam([-1.32, 1.72, 3.0], [-1.32, 1.68, 2.75], [-1.5, 1.48, -0.55], 38, 36);
const CL_K_MCU = cam([-0.42, 1.7, 3.05], [-0.42, 1.66, 2.8], [-0.42, 1.46, 0.38], 37, 35);
const CL_R_MCU = cam([0.42, 1.7, 3.05], [0.42, 1.66, 2.8], [0.42, 1.46, 0.38], 37, 35);
const CL_TWO = cam([-0.85, 1.68, 4.0], [-0.85, 1.64, 3.7], [-0.85, 1.3, -0.2], 43, 41);

const RT_TWO = cam([0.03, 1.56, 2.9], [0.03, 1.52, 2.55], [0.03, 1.3, -2.5], 42, 40);
const RT_K_MCU = cam([-0.5, 1.68, 0.9], [-0.5, 1.64, 0.65], [-0.5, 1.5, -2.55], 36, 34);
const RT_K_CLOSE = cam([-0.5, 1.7, 0.15], [-0.5, 1.66, -0.1], [-0.5, 1.58, -2.55], 33, 31);
const RT_R_MCU = cam([0.5, 1.68, 0.9], [0.5, 1.64, 0.65], [0.5, 1.5, -2.55], 36, 34);
const RT_PULLBACK = cam([0.02, 1.56, 2.4], [0.02, 1.92, 4.6], [0.02, 1.28, -2.6], 38, 48);

const HEAD_TALK: BeatHead = {nod: 0.02, nodFreq: 0.9, sway: 0.03, swayFreq: 0.45};

const beat = (from: number, pose: HeroPose, face: FacePreset, extra?: Omit<Partial<StoryBeat>, 'from' | 'pose' | 'face'>): StoryBeat => ({
  from,
  pose,
  face,
  ...extra,
});

const actor = (key: StoryActorKey, home: Vec3, rotY: number, beats: StoryBeat[]): StoryActor => ({key, home, rotY, beats});

type RawShot = {
  id: string;
  firstCap: number;
  env: StoryEnv;
  camera: StoryCamera;
  actors: StoryActor[];
  scale?: ScaleTilt;
};

const raw = (id: string, firstCap: number, env: StoryEnv, camera: StoryCamera, actors: StoryActor[], scale?: ScaleTilt): RawShot => ({
  id,
  firstCap,
  env,
  camera,
  actors,
  scale,
});

const RAW_SHOTS: RawShot[] = [
  // Act 1 — Hook: satu dolar = seribu rupiah
  raw('S01', 0, 'cafe', CAFE_TWO, [
    actor('kenz', CAFE_K, 0, [beat(0, 'sit', 'neutral', {head: HEAD_TALK})]),
    actor('rian', CAFE_R, 0, [beat(0, 'sit', 'shock')]),
  ]),
  raw('S02', 3, 'cafe', CAFE_K_CLOSE, [actor('kenz', CAFE_K, 0, [beat(0, 'sit', 'neutral', {head: HEAD_TALK})])]),
  raw('S03', 5, 'cafe', CAFE_R_MCU, [actor('rian', CAFE_R, 0, [beat(0, 'sit', 'shock'), beat(rel('Artinya rupiah kita', 'Berarti gue bisa beli'), 'sit', 'neutral')])]),
  raw('S04', 7, 'cafe', CAFE_R_MCU, [
    actor('rian', CAFE_R, 0, [
      beat(0, 'sit', 'happy', {head: HEAD_TALK}),
      beat(rel('Berarti gue bisa beli', 'Iya, murah.'), 'sit', 'happy', {head: {sway: 0.05, swayFreq: 0.6}}),
    ]),
  ]),
  raw('S05', 10, 'cafe', CAFE_K_CLOSE, [actor('kenz', CAFE_K, 0, [beat(0, 'sit', 'smug', {head: HEAD_TALK})])]),
  raw('S06', 11, 'city', CITY_TWO, [
    actor('kenz', KENZ_C, 0, [beat(0, 'idle', 'neutral', {head: HEAD_TALK})]),
    actor('rian', RIAN_C, 0, [beat(0, 'cheer', 'happy')]),
  ]),
  raw('S07', 13, 'city', CITY_K_MCU, [actor('kenz', KENZ_C, 0, [beat(0, 'idle', 'neutral', {head: HEAD_TALK})])]),
  raw('S08', 14, 'cafe', CAFE_TWO, [
    actor('kenz', CAFE_K, 0, [beat(0, 'sit', 'neutral', {head: HEAD_TALK})]),
    actor('rian', CAFE_R, 0, [beat(0, 'sit', 'neutral')]),
  ]),
  // Act 2 — Sisi lain: kopi & eksportir
  raw('S09', 16, 'office', OFF_TWO, [
    actor('ingrid', INGRID_O, 0.05, [beat(0, 'type', 'neutral')]),
    actor('devon', DEVON_O, -0.3, [beat(0, 'idle', 'neutral')]),
  ]),
  raw('S10', 17, 'office', OFF_ING_MCU, [actor('ingrid', INGRID_O, 0.05, [beat(0, 'type', 'neutral', {head: HEAD_TALK})])]),
  raw('S11', 19, 'office', OFF_TWO, [
    actor('ingrid', INGRID_O, 0.05, [beat(0, 'type', 'neutral', {head: HEAD_TALK})]),
    actor('devon', DEVON_O, -0.3, [beat(0, 'idle', 'sad')]),
  ]),
  raw('S12', 21, 'office', OFF_ING_MCU, [
    actor('ingrid', INGRID_O, 0.05, [
      beat(0, 'type', 'neutral', {head: HEAD_TALK}),
      beat(rel('Sekarang? Supaya dapat', 'delapan belas dolar!'), 'type', 'shock'),
    ]),
  ]),
  raw('S13', 25, 'office', OFF_TWO, [
    actor('ingrid', INGRID_O, 0.05, [
      beat(0, 'type', 'neutral', {head: HEAD_TALK}),
      beat(rel('Artinya, harga kita naik', 'Lah, jadi mahal?'), 'type', 'sad'),
    ]),
    actor('devon', DEVON_O, -0.3, [
      beat(0, 'idle', 'neutral'),
      beat(rel('Artinya, harga kita naik', 'Nah. Eksportir kena.'), 'idle', 'sad'),
    ]),
  ]),
  raw('S14', 28, 'cafe', CAFE_R_MCU, [actor('rian', CAFE_R, 0, [beat(0, 'sit', 'shock')])]),
  raw('S15', 30, 'office', OFF_WIDE, [
    actor('ingrid', INGRID_O, 0.05, [beat(0, 'type', 'sad')]),
    actor('devon', DEVON_O, -0.3, [beat(0, 'slump', 'sad')]),
  ]),
  // Act 3 — Yang diuntungkan & yang kena
  raw('S16', 33, 'classroom', CL_LU_MED, [actor('lucian', LUCIAN_CL, 0.38, [beat(0, 'point', 'neutral', {head: HEAD_TALK})])]),
  raw('S17', 34, 'classroom', CL_K_MCU, [actor('kenz', KENZ_CL, 0.05, [beat(0, 'idle', 'neutral', {head: HEAD_TALK})])]),
  raw('S18', 36, 'classroom', CL_TWO, [
    actor('lucian', LUCIAN_CL, 0.38, [beat(0, 'idle', 'neutral')]),
    actor('kenz', KENZ_CL, 0.05, [
      beat(0, 'idle', 'neutral', {head: HEAD_TALK}),
      beat(rel('Kalau dibayar pakai rupiah...', 'APBN pun bisa napas.'), 'idle', 'smug'),
    ]),
  ]),
  raw('S19', 39, 'classroom', CL_R_MCU, [
    actor('rian', RIAN_CL, -0.05, [
      beat(0, 'cheer', 'happy'),
      beat(rel('Enak dong?!', 'Tunggu.'), 'shock', 'shock'),
    ]),
  ]),
  raw('S20', 41, 'city', CITY_NOELLE, [actor('noelle', NOELLE_C, 0.05, [beat(0, 'walkPhone', 'sad')])]),
  raw('S21', 45, 'city', CITY_K_MCU, [actor('kenz', KENZ_C, 0.08, [beat(0, 'idle', 'neutral', {head: HEAD_TALK})])]),
  raw('S22', 47, 'cafe', CAFE_TWO, [
    actor('kenz', CAFE_K, 0, [beat(0, 'sit', 'neutral', {head: HEAD_TALK})]),
    actor('rian', CAFE_R, 0, [beat(0, 'sit', 'neutral')]),
  ]),
  raw('S23', 49, 'cafe', CAFE_K_CLOSE, [actor('kenz', CAFE_K, 0, [beat(0, 'sit', 'neutral', {head: HEAD_TALK})])]),
  // Act 4 — Gaji, pabrik lokal, lapangan kerja
  raw('S24', 50, 'city', CITY_TWO, [
    actor('kenz', KENZ_C, 0.05, [beat(0, 'idle', 'neutral', {head: HEAD_TALK})]),
    actor('rian', RIAN_C, -0.05, [beat(0, 'cheer', 'happy')]),
  ]),
  raw('S25', 51, 'city', CITY_DEVON, [
    actor('devon', [0.1, 0, 0.95], 0.05, [beat(0, 'idle', 'sad', {head: {nod: 0.015, nodFreq: 0.45}})]),
  ]),
  raw('S26', 53, 'city', CITY_DEV_ING, [
    actor('devon', [0.06, 0, 0.95], 0.05, [beat(0, 'idle', 'sad', {head: {nod: 0.012, nodFreq: 0.4}})]),
    actor('ingrid', [0.56, 0, 0.9], -0.05, [beat(0, 'idle', 'sad', {head: {nod: 0.012, nodFreq: 0.5, nodOffset: 1}})]),
  ]),
  raw('S27', 55, 'cafe', CAFE_TWO, [
    actor('kenz', CAFE_K, 0, [beat(0, 'sit', 'neutral', {head: HEAD_TALK})]),
    actor('rian', CAFE_R, 0, [beat(0, 'sit', 'sad')]),
  ]),
  raw('S28', 58, 'cafe', CAFE_K_CLOSE, [actor('kenz', CAFE_K, 0, [beat(0, 'sit', 'smug', {head: HEAD_TALK})])]),
  // Act 5 — Penutup: kurs & ekonomi sehat
  raw('S29', 61, 'rooftopSunset', RT_TWO, [
    actor('kenz', KENZ_R, 0.12, [beat(0, 'idle', 'neutral', {head: HEAD_TALK})]),
    actor('rian', RIAN_R, -0.12, [beat(0, 'lookUp', 'neutral')]),
  ]),
  raw('S30', 63, 'rooftopSunset', RT_K_MCU, [actor('kenz', KENZ_R, 0.12, [beat(0, 'idle', 'neutral', {head: HEAD_TALK})])]),
  raw('S31', 65, 'rooftopSunset', RT_K_MCU, [actor('kenz', KENZ_R, 0.12, [beat(0, 'point', 'smug', {head: HEAD_TALK})])]),
  raw('S32', 67, 'rooftopSunset', RT_TWO, [
    actor('kenz', KENZ_R, 0.12, [beat(0, 'idle', 'neutral', {head: HEAD_TALK})]),
    actor('rian', RIAN_R, -0.12, [beat(0, 'idle', 'sad', {head: {nod: 0.014, nodFreq: 0.45}})]),
  ]),
  raw('S33', 69, 'rooftopSunset', RT_R_MCU, [actor('rian', RIAN_R, -0.12, [beat(0, 'shock', 'shock')])]),
  raw('S34', 70, 'rooftopSunset', RT_K_CLOSE, [actor('kenz', KENZ_R, 0.12, [beat(0, 'idle', 'neutral', {head: HEAD_TALK})])]),
  raw('S35', 74, 'rooftopSunset', RT_PULLBACK, [
    actor('kenz', KENZ_R, 0.12, [beat(0, 'idle', 'happy', {head: HEAD_TALK})]),
    actor('rian', RIAN_R, -0.12, [beat(0, 'idle', 'happy', {head: {sway: 0.04, swayFreq: 0.4}})]),
  ]),
];

export const EP05_SHOTS: StoryShot[] = [];
export const EP05_SHOT_STARTS: number[] = [];
{
  let acc = 0;
  RAW_SHOTS.forEach((s, i) => {
    const next = RAW_SHOTS[i + 1];
    const start = i === 0 ? 0 : EP05_CAPTIONS[s.firstCap].start;
    const end = next ? EP05_CAPTIONS[next.firstCap].start : EP05_CAPTIONS[EP05_CAPTIONS.length - 1].end + 14;
    const frames = end - start;
    EP05_SHOTS.push({...s, frames});
    EP05_SHOT_STARTS.push(acc);
    acc += frames;
  });
}

export const EP05_CUE_START = (shotId: string): number => {
  const idx = EP05_SHOTS.findIndex((s) => s.id === shotId);
  return idx < 0 ? 0 : EP05_SHOT_STARTS[idx];
};

export function getActiveStoryShot(frame: number) {
  const clamped = Math.max(0, Math.min(frame, Math.max(0, EP05_DURATION - 1)));
  let index = 0;
  for (let i = 0; i < EP05_SHOT_STARTS.length; i++) {
    if (clamped >= EP05_SHOT_STARTS[i]) index = i;
  }
  return {index, shot: EP05_SHOTS[index], localFrame: clamped - (EP05_SHOT_STARTS[index] ?? 0)};
}

export const STORY_SPEAKER_COLOR: Record<StorySpeaker, string> = {
  kenz: '#E2E8F0',
  rian: '#FDE68A',
};

const s = (shotId: string) => EP05_CUE_START(shotId);

export const EP05_SFX: StorySfx[] = [
  {frame: s('S01') + 2, audio: 'sfx/ep05-coin-drop.wav', volume: 0.4},
  {frame: s('S01') + 20, audio: 'sfx/ep05-whoosh.wav', volume: 0.3},
  {frame: cue('Sekarang kan sekitar', 4), audio: 'sfx/ep05-tick.wav', volume: 0.35},
  {frame: cue('delapan belas ribu.', 2), audio: 'sfx/ep05-glitch.wav', volume: 0.35},
  {frame: cue('Artinya rupiah kita', 4), audio: 'sfx/ep05-pop.wav', volume: 0.4},
  {frame: cue('Berarti gue bisa beli', 4), audio: 'sfx/ep05-cash-ding.wav', volume: 0.42},
  {frame: cue('iPhone seribu dolar', 4), audio: 'sfx/ep05-sparkle.wav', volume: 0.35},
  {frame: cue('Iya, murah.', 2), audio: 'sfx/ep05-tick.wav', volume: 0.3},
  {frame: cue('Barang impor juga', 2), audio: 'sfx/ep05-whoosh.wav', volume: 0.35},
  {frame: cue('ikut murah.', 2), audio: 'sfx/ep05-box-thud.wav', volume: 0.4},
  {frame: cue('Tapi jangan seneng dulu.', 4), audio: 'sfx/ep05-low-pulse.wav', volume: 0.38},
  {frame: cue('Karena ini cuma', 2), audio: 'sfx/ep05-low-pulse.wav', volume: 0.35},
  {frame: cue('satu sisi timbangan.', 4), audio: 'sfx/ep05-pop.wav', volume: 0.35},
  {frame: cue('Lihat sisi satunya.', 4), audio: 'sfx/ep05-tick.wav', volume: 0.35},
  {frame: cue('Kopi Indonesia yang biasa', 4), audio: 'sfx/ep05-pop.wav', volume: 0.38},
  {frame: cue('dijual delapan belas ribu rupiah...', 4), audio: 'sfx/ep05-tick.wav', volume: 0.3},
  {frame: cue('di luar negeri cuma', 4), audio: 'sfx/ep05-coin-drop.wav', volume: 0.38},
  {frame: cue('Sekarang? Supaya dapat', 4), audio: 'sfx/ep05-glitch.wav', volume: 0.38},
  {frame: cue('kopi kita harus dijual', 4), audio: 'sfx/ep05-low-hit.wav', volume: 0.35},
  {frame: cue('Artinya, harga kita naik', 4), audio: 'sfx/ep05-low-pulse.wav', volume: 0.38},
  {frame: cue('Lah, jadi mahal?', 2), audio: 'sfx/ep05-flat-note.wav', volume: 0.35},
  {frame: cue('Lah, jadi mahal?', 6), audio: 'sfx/ep05-pop.wav', volume: 0.35},
  {frame: cue('Nah. Eksportir kena.', 4), audio: 'sfx/ep05-door.wav', volume: 0.4},
  {frame: cue('Pabrik tutup.', 2), audio: 'sfx/ep05-box-thud.wav', volume: 0.42},
  {frame: cue('Buruh kena PHK.', 4), audio: 'sfx/ep05-radio-static.wav', volume: 0.35},
  {frame: cue('Tapi ada yang diuntungkan.', 4), audio: 'sfx/ep05-chalk.wav', volume: 0.35},
  {frame: cue('Utang luar negeri kita', 4), audio: 'sfx/ep05-calculator.wav', volume: 0.38},
  {frame: cue('dalam dolar.', 2), audio: 'sfx/ep05-tick.wav', volume: 0.3},
  {frame: cue('APBN pun bisa napas.', 4), audio: 'sfx/ep05-warm-chime.wav', volume: 0.35},
  {frame: cue('Enak dong?!', 2), audio: 'sfx/ep05-pop.wav', volume: 0.38},
  {frame: cue('Tunggu.', 2), audio: 'sfx/ep05-tick.wav', volume: 0.35},
  {frame: cue('Turis asing ke Bali', 4), audio: 'sfx/ep05-radio-static.wav', volume: 0.32},
  {frame: cue('Hotel sepi.', 2), audio: 'sfx/ep05-sigh.wav', volume: 0.35},
  {frame: cue('Uang dari luar yang masuk...', 4), audio: 'sfx/ep05-low-pulse.wav', volume: 0.38},
  {frame: cue('Dan satu hal yang', 4), audio: 'sfx/ep05-tick.wav', volume: 0.3},
  {frame: cue('Gaji kamu... tetap rupiah.', 4), audio: 'sfx/ep05-tick.wav', volume: 0.35},
  {frame: cue('Gaji kamu... tetap rupiah.', 20), audio: 'sfx/ep05-flat-note.wav', volume: 0.35},
  {frame: cue('Barang impor murah, iya.', 4), audio: 'sfx/ep05-pop.wav', volume: 0.35},
  {frame: cue('Barang impor murah, iya.', 10), audio: 'sfx/ep05-whoosh.wav', volume: 0.3},
  {frame: cue('Tapi pabrik lokal kalah', 4), audio: 'sfx/ep05-low-pulse.wav', volume: 0.38},
  {frame: cue('Toko tutup.', 2), audio: 'sfx/ep05-door.wav', volume: 0.4},
  {frame: cue('Toko tutup.', 8), audio: 'sfx/ep05-box-thud.wav', volume: 0.35},
  {frame: cue('Lapangan kerja menyusut.', 4), audio: 'sfx/ep05-sigh.wav', volume: 0.35},
  {frame: cue('Berarti murah buat', 4), audio: 'sfx/ep05-sigh.wav', volume: 0.32},
  {frame: cue('susah buat yang cari kerja?', 4), audio: 'sfx/ep05-tick.wav', volume: 0.32},
  {frame: cue('Tepat.', 2), audio: 'sfx/ep05-wind-gust.wav', volume: 0.35},
  {frame: cue('semua orang otomatis kaya.', 8), audio: 'sfx/ep05-warm-chime.wav', volume: 0.35},
  {frame: cue('Jadi kurs seribu rupiah', 4), audio: 'sfx/ep05-tick.wav', volume: 0.32},
  {frame: cue('Ini cuma harga relatif', 4), audio: 'sfx/ep05-warm-chime.wav', volume: 0.35},
  {frame: cue('Rupiah kuat bikin impor', 4), audio: 'sfx/ep05-low-hit.wav', volume: 0.33},
  {frame: cue('Tapi bikin ekspor, turis,', 4), audio: 'sfx/ep05-pop.wav', volume: 0.35},
  {frame: cue('Terus yang bener gimana?', 4), audio: 'sfx/ep05-radio-static.wav', volume: 0.3},
  {frame: cue('Bukan bikin kurs seribu.', 4), audio: 'sfx/ep05-wind-gust.wav', volume: 0.35},
  {frame: cue('Tapi bikin produk kita bernilai,', 8), audio: 'sfx/ep05-warm-chime.wav', volume: 0.38},
  {frame: cue('Rupiah kuat itu bonus.', 2), audio: 'sfx/ep05-sparkle.wav', volume: 0.35},
  {frame: cue('Rupiah kuat itu bonus.', 4), audio: 'sfx/ep05-warm-chime.wav', volume: 0.32},
  {frame: cue('Ekonomi yang sehat...', 4), audio: 'sfx/ep05-sparkle.wav', volume: 0.32},
];

export const EP05_OVERLAYS: StoryOverlay[] = [
  {
    kind: 'rate',
    start: cue('Sekarang kan sekitar', 4),
    end: cue('Artinya rupiah kita', -4),
    oldText: 'Rp18.000',
    newText: 'Rp1.000',
  },
  {
    kind: 'stat',
    start: cue('Artinya rupiah kita', 4),
    end: cue('Berarti gue bisa beli', -4),
    kicker: 'RUPIAH MENGUAT',
    main: '18×',
    sub: 'Rp18.000 → Rp1.000 per dolar',
    tone: 'good',
  },
  {
    kind: 'stat',
    start: cue('Berarti gue bisa beli', 6),
    end: cue('Iya, murah.', -2),
    kicker: 'HITUNGAN RIAN',
    main: '$1.000 = Rp1 jt',
    sub: 'iPhone impor jadi murah',
    tone: 'good',
  },
  {
    kind: 'tag',
    start: cue('Barang impor juga', 2),
    end: cue('Tapi jangan seneng dulu.', -4),
    label: 'IMPOR ↓ 18×',
    tone: 'good',
  },
  {
    kind: 'stat',
    start: cue('di luar negeri cuma', 4),
    end: cue('Sekarang? Supaya dapat', -4),
    kicker: 'DI LUAR NEGERI',
    main: '$1',
    sub: 'Kopi Indonesia dihargai satu dolar',
    tone: 'neutral',
  },
  {
    kind: 'stat',
    start: cue('Sekarang? Supaya dapat', 4),
    end: cue('Artinya, harga kita naik', -4),
    kicker: 'SUPAYA UNTUNG 18×',
    main: 'HARUS $18',
    sub: 'Harga kopi kita naik 18x di pasar dunia',
    tone: 'bad',
  },
  {
    kind: 'tag',
    start: cue('Artinya, harga kita naik', 4),
    end: cue('Lah, jadi mahal?', -4),
    label: 'HARGA NAIK 18× DI PASAR DUNIA',
    tone: 'bad',
  },
  {
    kind: 'tag',
    start: cue('Nah. Eksportir kena.', 2),
    end: cue('Tapi ada yang diuntungkan.', -6),
    label: 'EKSPORTIR ↓ · PHK ↑',
    tone: 'bad',
  },
  {
    kind: 'stat',
    start: cue('Utang luar negeri kita', 4),
    end: cue('Kalau dibayar pakai rupiah...', -3),
    kicker: 'UTANG LUAR NEGERI $1.000',
    main: 'Rp18 jt → Rp1 jt',
    sub: 'Dibayar pakai rupiah jauh lebih ringan',
    tone: 'good',
  },
  {
    kind: 'tag',
    start: cue('jadi jauh lebih ringan.', 2),
    end: cue('Enak dong?!', -2),
    label: 'APBN NAPAS ↑',
    tone: 'good',
  },
  {
    kind: 'tag',
    start: cue('Turis asing ke Bali', 4),
    end: cue('Pemandu kehilangan orderan.', -4),
    label: 'TURIS ASING ↓ 18×',
    tone: 'bad',
  },
  {
    kind: 'stat',
    start: cue('Uang dari luar yang masuk...', 4),
    end: cue('Dan satu hal yang', -4),
    kicker: 'UANG MASUK',
    main: 'MENCIUT 18×',
    sub: 'Dolar yang masuk nilainya jadi kecil',
    tone: 'bad',
  },
  {
    kind: 'stat',
    start: cue('Gaji kamu... tetap rupiah.', 4),
    end: cue('Barang impor murah, iya.', -4),
    kicker: 'GAJI KAMU',
    main: 'Rp3.000.000',
    sub: 'Tetap rupiah. Tidak ikut menguat.',
    tone: 'neutral',
  },
  {
    kind: 'tag',
    start: cue('Tapi pabrik lokal kalah', 4),
    end: cue('Toko tutup.', -2),
    label: 'PABRIK LOKAL ↓',
    tone: 'bad',
  },
  {
    kind: 'stat',
    start: cue('Ini cuma harga relatif', 4),
    end: cue('Rupiah kuat bikin impor', -4),
    kicker: 'KURS',
    main: '1 USD = Rp1.000',
    sub: 'Harga relatif dua mata uang',
    tone: 'neutral',
  },
  {
    kind: 'tag',
    start: cue('Rupiah kuat bikin impor', 4),
    end: cue('Tapi bikin ekspor, turis,', -4),
    label: 'IMPOR ↓ · UTANG ↓',
    tone: 'good',
  },
  {
    kind: 'tag',
    start: cue('Tapi bikin ekspor, turis,', 4),
    end: cue('Terus yang bener gimana?', -4),
    label: 'EKSPOR ↑ MAHAL',
    tone: 'bad',
  },
  {
    kind: 'checklist',
    start: cue('Bukan bikin kurs seribu.', 4),
    end: cue('Rupiah kuat itu bonus.', -4),
    kicker: 'YANG BENER',
    title: 'Bukan bikin kurs seribu.',
    items: ['Produk kita bernilai', 'SDM kuat', 'Utang dikelola bener'],
  },
  {
    kind: 'endcard',
    start: EP05_ENDCARD_START,
    end: EP05_DURATION,
    eyebrow: 'episode 05',
    title: 'kuat bukan berarti bebas.',
    lines: ['1 dolar = Rp1.000 cuma memindahkan untung.'],
  },
];

const AMBIENT_AUDIO: Record<StoryEnv, string> = {
  cafe: 'sfx/ep05-cafe.wav',
  city: 'sfx/ep05-city.wav',
  office: 'sfx/ep05-office.wav',
  classroom: 'sfx/ep05-classroom.wav',
  rooftopSunset: 'sfx/ep05-rooftop.wav',
};

export const EP05_AMBIENT_SEGMENTS: StoryAmbientSegment[] = [];
{
  let start = 0;
  for (const shot of EP05_SHOTS) {
    const last = EP05_AMBIENT_SEGMENTS[EP05_AMBIENT_SEGMENTS.length - 1];
    if (last && last.env === shot.env) {
      last.frames += shot.frames;
    } else {
      EP05_AMBIENT_SEGMENTS.push({env: shot.env, start, frames: shot.frames, audio: AMBIENT_AUDIO[shot.env]});
    }
    start += shot.frames;
  }
}
