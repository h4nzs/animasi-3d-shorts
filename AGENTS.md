# AGENTS.md — animasi-3d-shorts

Panduan proyek animasi 3D vertikal (9:16, 1080x1920, 30 fps) berbasis **Remotion + Three.js** untuk laptop Arch Linux berspesifikasi rendah.

## Struktur Proyek
- `remotion.config.ts` — dikunci ke `concurrency: 2`, `jpeg` (q80), `h264`, `yuv420p`, `crf: 23`, dan `swangle`.
- `public/skins/` — 19 skin karakter orisinal (`char1.png`..`char19.png`; char1 128x128, lainnya 64x64), rasio 1:1, seluruh layer kedua aktif. 4 utama (Kenz, Kasya, Kairo, Rian) + 15 pendukung (Maren, Silas, Ingrid, Noelle, Soren, Lucian, Devon, Dorian, Kasper, Oskar, Tobias, Elise, Juno, Roan, Onyx); `char19` full mask tanpa `face`. Gender baku & peran per karakter ada di `docs/06-karakter.md` (P: char5,7,8,9,16; L: char6,10,11,12,13,14,15,17,18,19).
- `public/voiceover.mp3` — audio utama dari Google AI Studio Speech Playground (opsional per episode).
- `public/voiceover-labact.wav` — VO Gemini TTS untuk `LabAct` (23,15 dtk, PCM 24kHz mono); dipetakan ke 720f/24 dtk.
- `scripts/vo-stt.sh` + `scripts/format-vo-stt.mjs` — STT lokal whisper.cpp (offline, `id`/`en`/auto) untuk timestamp kata VO; output `out/vo-stt/<nama>.txt` + `.words.json` (sudah dalam frame 30fps). Panduan: `docs/03-voiceover-google-tts.md`.
- `src/assets/characters.ts` — registry 19 karakter (`CharacterId`: `'char1' | ... | 'char19'`, `armStyle`: `'classic' | 'slim'`; `face` opsional — `char19` tanpa face). Pemetaan peran/nama/face ada di `docs/06-karakter.md`.
- `src/assets/hero.ts` — rig Minecraft ber-sendi penuh (`waist`, `leftElbow`/`rightElbow <= 0`, `leftKnee`/`rightKnee >= 0`), skala 16px = 1.0 unit (tinggi 2.0, kaki di `y = 0`), `NearestFilter`, layer kedua penuh **diekstrusi 3D per piksel opaque** (gaya 3D Skin Layers; `layerThicknessPx` default 0.75, merged BufferGeometry per part, fallback box datar bila alpha tak terbaca; `dispose` membuang geometry).
- `src/assets/world.ts` — dunia voxel prosedural 16x16 bebas hak cipta (`InstancedMesh`, PRNG deterministik, permukaan rumput di `y = 0`).
- `src/assets/camera.ts` — `<CameraRig />` dengan preset: `'wide-lineup' | 'hook-push-in' | 'two-shot' | 'closeup' | 'punch-in' | 'reveal-pullback'`.
- `src/components/Captions.tsx` — overlay caption zona aman Reels/TikTok/Shorts (`left: 72`, `right: 150`, `bottom: 360` / `top: 250`).
- `src/episodes/ep01.ts` — data storyboard episode (satu-satunya file yang diedit untuk revisi dialog, timing, pose, atau kamera).
- `src/episodes/demoOffice.ts` — data demo kantor 20 detik (posisi aktor, shot zoom per karakter, kamera wide/zoom), dirender lewat komposisi `OfficeDemo` di `src/scenes/OfficeDemoScene.tsx`.
- `src/scenes/ShortScene.tsx` — renderer utama `<ThreeCanvas>` + `<CameraRig />` + `<Captions />` + `<Audio>` (opsional) yang membaca data episode (`EP01`), termasuk pilihan latar `environment: 'voxel' | 'office'`.
- `src/scenes/LabReelScene.tsx` — mini-reel lab 5 shot x 60f (`LabReel`, 300f) + caption: pola multi-shot data-driven, rig dimuat sekali, world di-dispose per shot; dipakai untuk eksperimen ekspor foto/video.
- `src/scenes/LabActScene.tsx` — skit interaksi 2 karakter di cafe + VO (`LabAct`, 720f = 24 dtk, 6 shot) + caption: pola `ActorBeat[]` per segmen ucapan (reaksi, ekspresi, gaze, head), staging MCU 9:16, `<Audio src={staticFile('voiceover-labact.wav')} />`; lab, bukan episode produksi.
- `src/scenes/LabPS2Scene.tsx` — lab gaya PS2 (`LabPS2`, 330f = 11 dtk, 3 shot): `ThreeCanvas` 360x640 `dpr=1`/`antialias:false` di-upscale CSS `scale(3)`, fog+neon `nightStreet` (`createNightStreetEnvironment({includePizza:false})` + pizza terbang), HUD SVG/HTML deterministik (radar, wanted stars, prompt, judul emas orisinal "MISI BERES"); eksperimen visual, bukan episode produksi.
- `src/assets/expressions.ts` — modul rig ekspresi wajah (`createFaceRig`, `applyFaceExpression`) untuk skin berwajah kosong; otomatis terpasang lewat `createSkinRig(tex, armStyle, cfg.face)` dan memakai `rig.face`.
- `src/assets/environments/` — latar tempat stylized low-poly (contoh: `office.ts`); biarkan `world.ts` utuh untuk set voxel outdoor.
- `src/assets/props/` — furnitur & item low-poly reusable (contoh: `officeProps.ts`: meja, kursi, laptop, cangkir) proporsional ke tinggi karakter `2.0` unit.
- `src/assets/props/storyProps.ts` — props cerita reusable: `createRouteMap` (peta kertas lipat di meja), `createMapBoard` (papan bukti cork + peta + pin + benang merah), `createBicycle`, `createBackpack`, `createBouquet`, `createGiftBox`; semua origin di alas `y=0` (kecuali papan dinding origin tengah bawah) dan dibuang lewat `disposeGroup`/`disposeEp02Group`.
- `src/assets/environments/library.ts` — `createLibraryEnvironment()`: perpustakaan tua hangat (rak buku penuh, tangga geser, meja baca + lampu bankir, globe, kartu katalog, jendela malam, karpet); area tengah-kiri kosong untuk karakter; preview `EnvLab` variant `library`.
- `src/scenes/LabUrbanScene.tsx` — lab kota (`LabUrban`, 360f = 12 dtk, 4 shot x 90f): `createSidewalkEnvironment()` + `SIDEWALK_ROAD_Y=-0.13`, `createCar`/`createMotorcycle`/`createRoadster` (`extraProps.ts`), pose `walkPhone`/`ride`/`drive` (`hero.ts`), S1 walkPhone, S2 motor delivery, S3 Kenz `drive` menyetir roadster merah `createRoadster` (interior kulit tan, pengemudi rendah root `ROAD_Y-0.03`) + taksi, S4 lari; kamera follow x & 3/4 depan di S3, `foregroundTrees` disembunyikan di S3, ekspor 8 keyframe full + draft 540x960 + `drive-clip.mp4`; lab, bukan episode produksi.
- `src/scenes/LabActionScene.tsx` — lab aksi tinju (`LabAction`, 360f = 12 dtk, 4 shot x 90f): `createBoxingGymEnvironment()` + `BOXING_GYM_FLOOR_Y=0.35`, 8 pose fight di `HeroPose` (`guard`/`jab`/`cross`/`hook`/`kick`/`block`/`hit`/`ko`), koreografi `FightBeat[]` + `resolveActor` (Kenz vs Kairo: sparring, combo, tendangan, KO), impact komik + combo + judul emas K.O. + bintang orbit; pose one-shot wajib phaseOffset 0; ekspor 11 keyframe full + draft 540x960; lab, bukan episode produksi.
- `src/scenes/LabVibesScene.tsx` — lab mood (`LabVibes`, 450f = 15 dtk, 5 shot x 90f): `environments/vibes.ts` (`createRooftopEnvironment('rain'|'sunset')`, `createDreamEnvironment`, `createHorrorHallEnvironment`), pose `sitEdge`/`leanWall`/`lookUp`, face `tears`, 5 mood (sad atap hujan, dark lorong, horror ghost/lightning, dreamy kelopak, nostalgia Kenz & Kasya), `RainFx`/`PetalsFx` + overlay HTML; ekspor 12 keyframe full + draft 540x960; lab, bukan episode produksi.
- `src/episodes/ep02.ts` + `src/scenes/EP02Scene.tsx` — episode sedih 4630f/49 shot, 5 VO WAV; pose tambahan `kneelRise`/`kneelWipe`/`confront`/`peek`, props `createPillBottle` (`ep02Props.ts`), env classroom/park/cemetery (`environments/ep02.ts`) + cafe/rooftop sunset; overlay memori, `EP02_AMBIENT_SEGMENTS` + `EP02_SFX`; endcard "she always won.".
- `public/sfx/` + `scripts/gen-ep02-ambient.py` — 13 WAV ambient/SFX orisinal EP02 (6 loop env + 7 one-shot, Python stdlib, 22050 Hz mono 16-bit); generator deterministik untuk ambient/SFX.
- `src/episodes/ep03.ts` + `src/scenes/EP03Scene.tsx` — episode romantis komedi Inggris 4645f/37 shot, VO tunggal `public/voiceover-ep03.m4a` (4510f, gabungan 5 job); MC Noelle (`char8`) & Kenz (`char1`); env cafe/park/sidewalk hujan/cozy room/rooftop sunset; props `ep03Props.ts` (teropong, merpati, payung, sandwich, papan bukti, dll), pose baru `holdUmbrella`/`holdUmbrellaIdle`/`holdPhone`/`coverMouth`/`binoculars`/`eatSandwich`/`offer`, `EP03_AMBIENT_SEGMENTS` + `EP03_SFX`; endcard "the signs." / "sign #47: the crusts.".
- `public/sfx/ep03-*.wav` + `scripts/gen-ep03-ambient.py` — 15 WAV ambient/SFX orisinal EP03 (5 loop env + 10 one-shot, Python stdlib, 22050 Hz mono 16-bit); generator deterministik untuk ambient/SFX.
- `src/episodes/clip01.ts` + `src/scenes/Clip01Scene.tsx` — **Clip01** (komposisi `Clip01`, 360f/12 dtk): rekreasi klip referensi pertama, audio `public/audio-clip01.mp3` (kredit kreator asli `@ELi1010`), 4 shot (`intro` 0–90 pilot Onyx `char19` di kokpit → `chase` 90–180 TPV 3 jet: biru pengejar, target abu-abu-oranye, merah kamikaze muncul & menabrak target saat overlay "ALLAH AKBAR" → `impact` 180–228 ledakan + jet merah keluar miring → `aftermath` 228–360 jet merah kembali), karakter Onyx `char19` di kokpit + jet tempur low-poly (`clip01Props.ts`: `createFighterJet`, `createCockpitFrame`, `createExplosion`), langit awan prosedural (`environments/clip01.ts`), overlay teks oranye + flash ledakan; visual 100% 3D orisinal.
- `public/sfx/clip01-*.wav` + `scripts/gen-clip01-ambient.py` — 3 WAV orisinal Clip01 (sky loop 12 dtk, whoosh jet, explosion; Python stdlib, 22050 Hz mono 16-bit); tanpa BGM.
- `.github/workflows/render.yml` — render video draft/final via `workflow_dispatch` di GitHub Actions; panduan lengkap: `docs/11-render-github-actions.md`.

## Aturan Wajib Kode
1. **Deterministik 100%:** Semua animasi, pose, awan, dan kamera wajib dihitung dari `useCurrentFrame()` (dan PRNG ber-seed atau `random()` Remotion). **Dilarang** memakai R3F `useFrame()`, `Math.random()`, `Date.now()`, atau CSS keyframes.
2. **Audio & Texture Loading:** Selalu bungkus pemuatan `THREE.TextureLoader` dengan `delayRender()` / `continueRender()` / `cancelRender()` agar frame headless tidak kosong.
3. **Hemat Memori & CPU:** Jangan tambahkan shadow map resolusi tinggi, `filter: blur()`, `box-shadow` besar, atau post-processing berat. Pertahankan `gl={{ antialias: false, powerPreference: 'low-power' }}`. Selalu panggil `.dispose()` saat unmount.
4. **React Hooks:** Letakkan semua `useMemo` / `useEffect` / `useState` di top-level komponen (jangan di dalam callback atau kondisi).
5. **Skala & Koordinat:** `1 blok = 1.0 unit`, lantai rumput `y = 0`. Karakter berdiri di `y = 0`.
6. **Hak Cipta & Kebijakan AI:** Karakter harus tetap memakai skin orisinal di `public/skins/`. Dunia tetap memakai tekstur prosedural orisinal di `world.ts` (jangan commit tekstur default Minecraft ke repo publik).
7. **Audio Tiap Episode Wajib Ada Ambient + SFX (L-142, L-147):** Setiap episode baru tidak boleh hanya VO + keheningan. Wajib tambahkan **ambient loop per environment** (mis. classroom/park/city/cemetery/cafe/rooftop) dan **one-shot SFX** untuk aksi penting (pintu, langkah, kursi, halaman, bell, botol, dsb.) agar audio tidak datar. Ikuti pola EP02: sintesis deterministik Python stdlib (`scripts/gen-ep02-ambient.py` -> `public/sfx/epXX-*.wav`, 22050 Hz mono 16-bit) atau aset orisinal bebas royalti; merge shot berurutan ber-env sama menjadi segmen ambient (`<Audio loop volume={1.1}>`), cue SFX `.35-.55` di `<Sequence durationInFrames={60}>`. **Jangan tambah BGM/musik** kecuali user meminta (user sering mengedit musik manual). Level ambient ±−36..−38 dB relatif VO; verifikasi `ffmpeg -af volumedetect` agar VO tetap dominan.
8. **Bahasa Santai, Sindiran & Kata Kasar Sesuai Konteks (L-150):** Dialog dan caption boleh memakai bahasa gaul, **sindiran, sarkasme, roast/banter, dan kata kasar ringan–sedang** (ID: *anjir, jir, sial, bangsat, tolol, goblok, bego, kampret*; EN: *damn, hell, crap, shit, freaking, ass, suck, idiot/stupid*) agar terasa santai, bebas, hidup, dan cocok dengan alur/karakter — jangan kaku/formal. Sesuaikan tingkat kekasaran dengan karakter & momen (Kenz deadpan/getir, Kairo overreact/dramatis, Rian sarkas lelah, Kasya polos tapi bisa blunt); jangan menumpuk umpatan di setiap kalimat. **Batas aman:** tanpa slur/SARA, pelecehan seksual, body-shaming permanen, ancaman nyata, atau konten dewasa eksplisit; untuk target monetisasi/brand hindari umpatan berat yang memicu age-restriction. Caption tetap sama persis dengan transkrip VO. **Khusus rekreasi klip: caption tanpa badge nama karakter (`speaker` tidak diisi), dan shot punchline tetap di TPV/kamera aksi (bukan balik ke muka karakter) agar aksi inti terlihat.**
9. **Rekreasi Klip Referensi (Audio Viral YouTube, L-158):** selingan boleh memakai audio klip viral dari YouTube, tetapi wajib pecah dulu menjadi `ref/clip01/` (di-.gitignore) berisi `source.mp4` + `frame_*.jpg` per detik (fps=1, atau fps=2 untuk reaksi cepat) + audio `public/audio-clip01.mp3`; agent membaca frame + transkrip (`scripts/vo-stt.sh`, opsional) lalu menuangkannya ke `src/episodes/epXX.ts` & `Root.tsx`. **Jangan sertakan potongan video asli** (visual 100% animasi 3D orisinal), wajib kredit kreator asli di deskripsi & komentar pin (`Original audio by @NamaYouTuber`), pilih klip tanpa musik berhak cipta, dan jadikan episode orisinal tulang punggung channel. Detail: `docs/01-workflow-produksi.md` & `docs/04`.

## Alur Kerja & Perintah Hemat Waktu
- **Audio-first:** Kunci durasi voiceover terlebih dahulu (`durationInFrames = Math.ceil(detik * 30)`).
- **Wajib cek still frame dulu** sebelum render penuh:
  `npx remotion still src/index.ts ShortScene out/cek.png --frame=30`
  Atau multi-frame checkpoint (output berupa direktori TANPA ekstensi; jangan pakai pola `out/cek-[frame].jpg`):
  `npx remotion render src/index.ts ShortScene out/cek-demo --frames=0,45,120,210 --image-format=jpeg`
  (menghasilkan `out/cek-demo/element-0.jpeg`, dst.)
- **Revisi bedah (hanya rentang frame yang diubah) — tetap lokal:**
  `npx remotion render src/index.ts ShortScene out/rev.mp4 --frames=90-180 --scale=0.5 --crf=28`
- **Render video draft/final penuh — GitHub Actions (lebih cepat dari laptop low-end):**
  - Draft penuh: `gh workflow run render.yml -f composition=EP02 -f mode=draft -f concurrency=4` lalu `gh run watch <RUN_ID>` dan unduh artifact `gh run download <RUN_ID> -n EP02-draft -D out/gh-ep02-draft`.
  - Final 1080x1920: sama dengan `-f mode=final`, **hanya setelah approval user**.
  - **Still frame/checkpoint/uji audio pendek tetap di lokal** (cepat & tanpa kuota CI). Panduan lengkap (input `frames`, kuota/biaya, private vs public runner, concurrency 2 vs 4, artifact 14 hari, troubleshooting): `docs/11-render-github-actions.md`.
  - Benchmark: EP02 draft 4630f di runner public 4-core = 25 mnt 22 dtk (lokal ≈32 frame/menit / estimasi 2+ jam).
  - Hindari `--scale=0.667`: tinggi desimal bisa memicu error FFmpeg; pakai `0.5` atau `0.75`.
- **Final (lokal, fallback):** `npx remotion render src/index.ts ShortScene out/final.mp4 --concurrency=2`
- **Prinsip revisi:** Ubah satu lapis per iterasi (data `ep01.ts` -> kamera/pose -> caption/audio). Jangan ubah adegan yang sudah disetujui tanpa diminta.

## Database Pengalaman Agen (WAJIB saat mulai sesi)
Sebelum mengubah scene/kamera/pose/prop, baca:
- `docs/agent-dataset/README.md` — cara pakai & skema dataset.
- `docs/agent-dataset/lessons.jsonl` — 160 pelajaran terstruktur dari semua sesi (kesalahan, akar masalah, solusi terbukti).
- `docs/agent-dataset/playbook.md` — angka kamera 9:16, pose, face config, staging, perintah render.
- `docs/agent-dataset/qa-checklist.md` — daftar cek sebelum render penuh & commit.
- `docs/agent-dataset/experiments.md` — logbook eksperimen naratif per sesi.
- `skills/animasi-3d-shorts/SKILL.md` — **skill memori proyek** (ringkasan urutan baca, aturan kritis, peta file, perintah hemat waktu). Di-symlink ke `.agents/skills/animasi-3d-shorts`; baca ini dulu sebelum file panjang.
Setelah menemukan hal non-trivial baru (gejala -> sebab -> solusi), **tambahkan entri** ke `lessons.jsonl` (ID berikutnya) dan `experiments.md`, lalu perbarui playbook/checklist bila perlu. Jangan hapus pelajaran lama; tandai `superseded` bila tidak berlaku.

## Referensi Detail (`docs/`)
Baca file terkait hanya saat dibutuhkan agar konteks tetap hemat:
- `docs/01-workflow-produksi.md` — alur 6 tahap, flag render aman (`--scale=0.5`/`0.75`), alur khusus rekreasi klip referensi (audio viral YouTube), tools.
- `docs/02-storytelling-hooks-pacing.md` — struktur edukasi/meme, seamless loop, kamera & zona aman caption.
- `docs/03-voiceover-google-tts.md` — panduan lengkap tag `<...>`, `|...|`, style, & format output VO siap salin ke Google AI Studio Speech Playground.
- `docs/04-visual-hak-cipta-monetisasi.md` — aturan skin/voxel, hak cipta, label AI, & strategi monetisasi Indonesia.
- `docs/05-referensi-riset.md` — tautan sumber resmi (buka hanya jika perlu verifikasi update API, hak cipta, atau kebijakan monetisasi).
- `docs/06-karakter.md` — karakteristik baku 19 karakter (nama, peran, sifat, armStyle, tipe mata, warna pupil, konfigurasi `FaceConfig`).
- `docs/07-riset-konten-hooks-genz.md` — riset konten Gen Z: hook, humor/absurd, spontanitas, pacing, narasi non-baku, caption, audio/SFX, loop, seri, algoritma, bank premis + sumber.
- `docs/08-riset-konten-english-global.md` — riset konten bahasa Inggris/audiens global: strategi bilingual, hook Inggris, humor AS/UK, slang Inggris, caption, TTS Inggris, POV/skit, rilis global + sumber.
- `docs/09-lab-aset-visual.md` — katalog lab aset: 8 environment (`cozyRoom`, `nightStreet` dengan opsi `includePizza`, `cafe`, `sidewalk`, `boxingGym`, `rooftopRain`/`rooftopSunset`, `dream`, `horrorHall`), 13 props (termasuk `createCar`/`createMotorcycle`/`createRoadster`), 20 pose (termasuk `walkPhone`/`ride`/`drive`, 8 pose fight, `sitEdge`/`leanWall`/`lookUp`), face `tears`, `LabReel`, `LabAct` (skit 2 karakter), `LabPS2` (gaya PS2 low-res + HUD), `LabUrban` (kota + kendaraan + jalan/lari), `LabAction` (aksi tinju, tendangan, KO), `LabVibes` (mood sad/dark/horror/dreamy/nostalgia) + perintah render/ekspor foto-video & hasil eksperimen.
- `docs/10-skill-review.md` — review semua skill di `.agents/skills` (15 gaya lokal) + 22 skill terpasang (Remotion resmi, Three.js r188, ffmpeg, video-design), override aturan proyek, backlog ide, cara update/menambah skill.
- `docs/11-render-github-actions.md` — panduan render video draft/final di runner GitHub Actions (runner public 4-core vs private 2-core, benchmark, perintah `gh workflow run`, input, kuota/biaya, artifact, troubleshooting); still/checkpoint tetap lokal.
- `docs/agent-dataset/README.md` — dataset pengalaman agen (lessons.jsonl, experiments, playbook, qa-checklist).
