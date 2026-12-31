---
name: animasi-3d-shorts
description: Memori kerja proyek animasi-3d-shorts (Remotion + Three.js, 9:16 1080x1920, 30fps, laptop low-end). Gunakan saat mengerjakan episode, kamera, pose, environment, props, caption, riset konten, atau eksperimen visual di proyek ini agar tidak melupakan konvensi, dataset pengalaman, dan batasan render.
---

# Memori Proyek animasi-3d-shorts

Sumber kebenaran utama tetap `AGENTS.md`, `docs/agent-dataset/`, dan file sumber.
Skill ini adalah pengingat cepat urutan kerja dan jebakan yang sudah pernah terjadi.

## 1. Urutan baca saat mulai sesi
1. `AGENTS.md` — aturan wajib & perintah hemat waktu.
2. `docs/agent-dataset/README.md` — skema dataset & riwayat sesi.
3. `docs/agent-dataset/lessons.jsonl` — minimal `title` + `solution`; filter `category`/`tags` sesuai tugas.
4. `docs/agent-dataset/playbook.md` — bagian yang sesuai (kamera, pose, staging, konten 12–18, lab 19, skill 20).
5. `docs/09-lab-aset-visual.md` — katalog environment, props, pose baru.
6. `docs/10-skill-review.md` — peta skill lokal/terpasang dan teknik yang bisa dipinjam.
7. `docs/agent-dataset/qa-checklist.md` — cek sebelum render penuh/commit.
8. `docs/11-render-github-actions.md` — panduan render video draft/final di runner GH Actions (still tetap lokal).

Untuk konten: `docs/07-riset-konten-hooks-genz.md` (Indonesia/Gen Z) dan
`docs/08-riset-konten-english-global.md` (Inggris/global). Untuk VO: `docs/03-voiceover-google-tts.md`.
Untuk hak cipta/monetisasi & aturan rekreasi klip referensi: `docs/04-visual-hak-cipta-monetisasi.md` (alur teknis di `docs/01-workflow-produksi.md`).

## 2. Aturan yang paling sering dilanggar
- **Deterministik 100%:** semua gerak dari `useCurrentFrame()` + `useVideoConfig().fps`; RNG ber-seed hanya saat setup. **Dilarang** `useFrame()`, `Math.random()`, `Date.now()`, CSS keyframes/transitions.
- **Jangan terapkan pose/ekspresi di `useEffect`** untuk still headless; panggil `applyHeroPose` / `applyFaceExpression` sinkron saat render begitu rig ada (L-089). `useEffect` hanya untuk load/dispose.
- **Texture/audio loader wajib** `delayRender()` / `continueRender()` / `cancelRender()`.
- **Dispose manual:** object dari `<primitive object={group} />` tidak auto-dispose oleh R3F. Traverse geometry + material + texture. `material.dispose()` tidak membuang texture (L-099).
- **Hemat resource:** tanpa shadow map berat, blur, box-shadow besar, post-processing, DOF/bloom, motion-blur berat. `gl={{ antialias: false, powerPreference: 'low-power' }}`. Jangan menyalakan `npx remotion studio` lama-lama di laptop ini kecuali diminta.
- **Skala:** 1 blok = 1.0 unit, karakter tinggi 2.0, kaki di `y = 0`; duduk `body.position.y = -0.36`; meja existing top `y = 0.95`; kursi dudukan `y = 0.35`.
- **Sendi:** siku `rotation.x <= 0` (ke depan), lutut `rotation.x >= 0` (ke belakang). Lengan kanan (-X): `z` positif membawa tangan ke dalam (wajah), `z` negatif ke luar; menunjuk lurus kamera = foreshortening, pakai diagonal/kamera 3/4 (L-091).
- **Hooks** hanya di top-level; jangan ubah `EP01`/`OfficeDemo` yang sudah disetujui tanpa diminta.
- **STT VO lokal:** `whisper-cli` + model multilingual di `~/.local/share/whisper.cpp/models/` (small-q5_1 default, base-q5_1 cepat tapi kurang akurat); wrapper `scripts/vo-stt.sh` (dukung `--lang auto|id|en`). Timestamp whisper perkiraan ±0,1–0,3 dtk; cocokkan dengan naskah & silencedetect.
- **Hak cipta:** hanya 19 skin orisinal `public/skins/char1..19.png` dan tekstur voxel prosedural `world.ts`; jangan salin aset/logo/karakter game atau studio. Nama gaya (PS2/Sims/Roblox/Minecraft/Kurzgesagt/Anthropic/Vox) hanya referensi look (L-102).
- **Jangan commit/push/install paket/ubah sistem** tanpa izin eksplisit. Jangan print secrets. Jangan sentuh perubahan user lain.
- **Audio tiap episode WAJIB ada ambient + SFX (L-142, L-147):** bukan hanya VO + hening. Buat minimal 1 loop ambient per environment + one-shot SFX aksi penting (pola `scripts/gen-ep02-ambient.py` -> `public/sfx/epXX-*.wav`, 22050 Hz mono 16-bit, atau aset orisinal bebas royalti). **Tanpa BGM/musik** kecuali user minta. Ambient −36..−38 dB, SFX .35–.55, VO dominan; verifikasi `ffmpeg volumedetect`. Merge shot berurutan env sama menjadi segmen ambient (`<Audio loop volume={1.1}>`).
- **Render video draft/final penuh di GitHub Actions (L-146):** still/checkpoint/uji audio pendek tetap lokal; draft/final 1080x1920 lewat `.github/workflows/render.yml` (`gh workflow run render.yml -f composition=EP02 -f mode=draft -f concurrency=4`; public 4-core, private wajib concurrency 2). Benchmark EP02 draft 4630f = 25 mnt 22 dtk (lokal ~32 frame/menit). Final 1080x1920 hanya setelah approval user. Panduan: `docs/11-render-github-actions.md`.
- **Rekreasi klip referensi / audio viral YouTube (L-158):** selingan boleh, tetapi pecah klip dulu menjadi `ref/clipNN/source.mp4` (gitignored) + `frame_*.jpg` (`fps=1`, `fps=2` untuk reaksi cepat) + `public/audio-clipNN.mp3`; baca frame & transkrip (`scripts/vo-stt.sh`) sebelum menulis `src/episodes/epXX.ts` + register `Root.tsx`. Jangan pakai potongan video asli (visual 100% animasi 3D orisinal), wajib kredit kreator asli di deskripsi/komentar pin, pilih audio tanpa musik berhak cipta, dan jaga episode orisinal sebagai tulang punggung channel aman monetisasi. Detail: `docs/01` & `docs/04`.
- **Dialog santai, sindiran & kata kasar sesuai konteks (L-150):** naskah boleh memakai slang, sindiran, sarkasme, roast, dan kata kasar ringan–sedang (ID/EN) agar hidup dan tidak kaku; sesuaikan dengan karakter & alur, jangan bertumpuk. Batas: tanpa slur/SARA, pelecehan seksual, ancaman nyata, atau konten dewasa eksplisit; hindari umpatan berat untuk target monetisasi. Caption = transkrip VO.

## 3. Peta singkat proyek
- `src/episodes/ep01.ts` — data storyboard EP01 (dialog, timing, pose, kamera).
- `src/episodes/demoOffice.ts` + `src/scenes/OfficeDemoScene.tsx` — demo kantor final 600f (5 shot × 120f): wide → zoom Rian → hard cut + slow push Kenz/Kairo/Kasya → pullback wide. Kamera final di playbook.
- `src/scenes/ShortScene.tsx` — renderer utama voxel/office + caption + audio.
- `src/scenes/ExperimentLabScene.tsx` + komposisi `EnvLab`, `PropLab`, `PoseLab` di `src/Root.tsx` — uji aset lewat `--props` JSON tanpa menyentuh OfficeDemo.
- `src/scenes/LabReelScene.tsx` + komposisi `LabReel` (300f = 5 shot × 60f, caption bottom) — mini-reel lab data-driven: cozyRoom → cafe → studioButton → nightStreet → studioDesk; rig dimuat sekali, pose/face sinkron per localFrame, world di-dispose per shot. Contekan ekspor foto/video (docs/09 bagian 7, playbook 21).
- `src/scenes/LabActScene.tsx` + komposisi `LabAct` (720f = 24 dtk, 6 shot 90/150/102/123/180/75f) — skit interaksi Kenz & Kasya di cafe + VO `public/voiceover-labact.wav` (Gemini TTS 23,15 dtk): `<Audio src={staticFile('voiceover-labact.wav')} />`, `SHOT_STARTS[]` kumulatif, `ActShot.frames/captionStart/captionEnd`, `ActorBeat[]` per segmen ucapan (talk hanya saat ada suara; di jeda neutral/blush/happy/smug/shock), face override shock Kasya (eyeScale 1.22x1.18 + head.x -0.04), MCU fov 36 jarak ~2,8–3,0, off-camera actor `idle`, caption KENZ/KASYA. Contekan akting/staging + sinkronisasi VO (docs/09 bagian 8, playbook 22–23).
- `src/scenes/LabPS2Scene.tsx` + komposisi `LabPS2` (330f = 11 dtk, 3 shot 0–110/110–210/210–330) — lab gaya PS2: `ThreeCanvas` 360x640 `dpr=1` `antialias:false` di-upscale CSS `scale(3)` (transform-origin top left), fog `#130E2C` + ambient .82 + neon/sodium/sirene pointLight, `nightStreet` `{includePizza:false}` + pizza terbang ke tangan Kenz, HUD SVG/HTML deterministik (radar, 5 wanted stars `STAR_FRAMES=[150,160,172,232,252]`, prompt pill, TitleCard emas orisinal 'MISI BERES' top 880 mulai 246), overlay scanline/vignette tanpa blur. Contekan low-res upscale + HUD + adaptasi skill eksternal tanpa IP game (docs/09 bagian 9, playbook 25).
- `src/scenes/LabUrbanScene.tsx` + komposisi `LabUrban` (360f = 12 dtk, 4 shot x 90f: `walkPhone` → motor `ride` → mobil/taksi → `run`) — lab kota: `createSidewalkEnvironment()` (6 toko, trotoar/jalan/zebra, lampu, halte, pohon), offset rider `[moto.x-0.26, SIDEWALK_ROAD_Y+0.23, moto.z]` rotY π/2, kamera follow `lookAt heroX+0.32` z 6.65–6.9 fov 44–46, ambient 1.05 + dir 1.3 + point 22, badge overlay kiri atas. S3 Kenz `drive` menyetir roadster merah `createRoadster` (interior kulit tan, jok bucket, setir, dasbor, roll bar, windshield berbingkai; driver pos `[cx-0.42, SIDEWALK_ROAD_Y-0.03, lane+0.33]` rotY π/2, pinggul ~.60 di bawah beltline .80, lengan z ±.32 inward; kamera 3/4 depan `[cx+2.55,1.88,6.8]` lookAt `[cx,.82,-1.15]` fov 44), group `foregroundTrees` (pohon+lampu dekat) disembunyikan saat S3. Contekan environment kota, kendaraan, mobil dikendarai, dan framing jalan/lari (docs/09 bagian 10, playbook 26).
- `src/scenes/LabActionScene.tsx` + komposisi `LabAction` (360f = 12 dtk, 4 shot x 90f: SPARRING → COMBO → TENDANGAN → KO) — lab aksi tinju: `createBoxingGymEnvironment()` + `BOXING_GYM_FLOOR_Y=0.35` (ring 6.4x5.6, tali, neon, heavy bag, penonton, 3 lampu), 8 pose fight di `HeroPose` (`guard`/`jab`/`cross`/`hook`/`kick`/`block`/`hit`/`ko`), koreografi `FightBeat[]` + `resolveActor` (Kenz char1 vs Kairo char3; `applyHeroPose(..., 0)` WAJIB phaseOffset 0), impact BAM!/POW!/WHAM!/DUAR! + flash + getShake + combo ×N, K.O. slam frame 302 + bintang orbit mulai 300, kamera S4 lookTo x .95; ekspor 11 keyframe full + draft 540x960. Contekan fight/tendangan/KO & readability (docs/09 bagian 11, playbook 27).
- `src/scenes/LabVibesScene.tsx` + komposisi `LabVibes` (450f = 15 dtk, 5 shot x 90f: SAD → DARK → HORROR → DREAMY → NOSTALGIA) — lab mood: `environments/vibes.ts` (`createRooftopEnvironment('rain'|'sunset')`, `createDreamEnvironment`, `createHorrorHallEnvironment`), pose `sitEdge`/`leanWall`/`lookUp`, face `tears` (`overrides.tears=true`, tetes `#67E8F9` `.55x1.05px` di `eyeSpacing+.25`, startY 3.2px turun 2.1px), `RainFx` (LineSegments) / `PetalsFx` (46 mesh) + overlay HTML per mood (CSS rain, VHS scanline + REC/02:13 AM, bokeh, grain + flash memori + stempel 17:42); S3 horror: blackout lokal 30–40 + lightning 30/33/36/39, ghost muncul dekat mulai lokal 41, Kenz `startled` mundur; badge pill kiri atas, caption Georgia italic 44 bottom 390. Ekspor 12 keyframe full + draft 540x960. Contekan mood/atmosfer, cuaca deterministik, air mata, horror timing, staging nostalgia (docs/09 bagian 12, playbook 28).
- `src/assets/hero.ts` — rig Minecraft ber-sendi; **layer kedua diekstrusi 3D per piksel opaque** (L-156: `createExtrudedLayerGeometry`, sampler alpha grid 64 termasuk HD 128, `layerThicknessPx` default 0.75, merged 1 BufferGeometry/part, fallback box datar); union `HeroPose` (`idle`, `walk`, `run`, `type`, `sit`, `sitLean`, `wave`, `shy`, `startled`, `slump`, `facepalm`, `think`, `point`, `cheer`, `panic`, `talk`, `shock`, `walkPhone`, `ride`, `drive`, `guard`, `jab`, `cross`, `hook`, `kick`, `block`, `hit`, `ko`, `sitEdge`, `leanWall`, `lookUp`).
- `src/episodes/ep02.ts` + `src/scenes/EP02Scene.tsx` — episode sedih 4630f/49 shot, 5 VO WAV, pose `kneelRise`/`kneelWipe`/`confront`/`peek`, prop `createPillBottle`, env classroom/park/cemetery + cafe/rooftop sunset, overlay memori, `EP02_AMBIENT_SEGMENTS` + `EP02_SFX`, endcard "she always won.".
- `public/sfx/` + `scripts/gen-ep02-ambient.py` — 13 WAV ambient/SFX orisinal EP02 (6 loop env + 7 one-shot); contoh wajib untuk generator tiap episode baru.
- `.github/workflows/render.yml` — render video draft/final di GH Actions; panduan `docs/11-render-github-actions.md`.
- `src/assets/environments/office.ts` (existing), `extra.ts` (`cozyRoom`, `nightStreet` + opsi `includePizza`, `cafe`, `sidewalk` kota + `SIDEWALK_ROAD_Y=-0.13`, `boxingGym` + `BOXING_GYM_FLOOR_Y=0.35`), `vibes.ts` (`rooftopRain`/`rooftopSunset`, `dream`, `horrorHall`; named groups `clouds`/`floaters`/`bulbs`/`apparition`/`rainRing`, semua `disposeGroup`), `ep02.ts` (classroom/park/cemetery).
- `src/assets/props/storyProps.ts` — `createRouteMap`/`createMapBoard` (peta + papan bukti), `createBicycle`, `createBackpack`, `createBouquet`, `createGiftBox`; preview `PropLab` variant `map`|`story`; `src/assets/environments/library.ts` — `createLibraryEnvironment()` preview `EnvLab` variant `library` (docs/09 bagian 14, playbook 37).
- `src/assets/props/officeProps.ts` (desk, chair, laptop, mug) & `extraProps.ts` (10 props baru + `createCar(color,{taxi,openTop})` & `createMotorcycle(color,{deliveryBox})` menghadap +X, roda di y=0, `userData.wheels`; `openTop` = kabin convertible dengan windshield transparan/jok/setir; origin alas y=0, jam/neon origin tengah).
- `src/assets/characters.ts` — 19 karakter: char1 Kenz, char2 Kasya, char3 Kairo (slim), char4 Rian; pendukung (P = perempuan, L = laki-laki; koreksi gender 2026-12-27): char5 Maren (P, polisi wanita), char6 Silas (L, agen, wajah mini), char7 Ingrid (P, warga/pemandu), char8 Noelle (P, warga), char9 Soren (P, SWAT), char10 Lucian (L, dokter/ilmuwan), char11 Devon (L, warga), char12 Dorian (L, polisi), char13 Kasper (L, special force, helm+masker), char14 Oskar (L, dokter bedah bermasker), char15 Tobias (L, agen), char16 Elise (P, warga), char17 Juno (L, SWAT), char18 Roan (L, penjelajah), char19 Onyx (L, special force, full mask, tanpa `face`). Detail peran/armStyle/FaceConfig di `docs/06-karakter.md`; `edit`-based face rig di `expressions.ts` (`eyeY` = pusat mata; char6/13/14/17 punya penempatan khusus; bila memperluas `CharacterId`, ubah `Record<CharacterId,...>` lama menjadi `Partial<...>`/subset char1..4).
- `src/components/Captions.tsx` — zona aman: left 72, right 150, bottom 360, top 250.

## 4. Perintah hemat waktu
```sh
npm run typecheck
npm run validate:dataset

# Still cepat untuk eksplorasi
npx remotion still src/index.ts EnvLab out/lab/env-cozyRoom.jpeg --frame=24 --scale=0.5 --image-format=jpeg \
  --props='{"kind":"env","variant":"cozyRoom","characterId":"char2","pose":"shy"}'
npx remotion still src/index.ts EnvLab out/lab2/env-library.jpeg --frame=24 --scale=0.5 --image-format=jpeg \
  --props='{"kind":"env","variant":"library","characterId":"char2","pose":"think"}'
npx remotion still src/index.ts PropLab out/lab2/prop-map.jpeg --frame=20 --scale=0.5 --image-format=jpeg \
  --props='{"kind":"prop","variant":"map","characterId":"char2","pose":"idle"}'
npx remotion still src/index.ts PropLab out/lab/prop-small.jpeg --frame=20 --scale=0.5 --image-format=jpeg \
  --props='{"kind":"prop","variant":"small","characterId":"char2","pose":"idle"}'
npx remotion still src/index.ts PoseLab out/lab/pose-slump.jpeg --frame=18 --scale=0.5 --image-format=jpeg \
  --props='{"kind":"pose","variant":"","characterId":"char4","pose":"slump"}'

# Multi-frame checkpoint (direktori TANPA ekstensi)
npx remotion render src/index.ts OfficeDemo out/cek-demo --frames=5,100,220,340,460,595 --image-format=jpeg --scale=0.5

# LabReel: 5 keyframe full 1080x1920 (~37 dtk) -> out/lab-reel/full/element-020.jpeg dst
npx remotion render src/index.ts LabReel out/lab-reel/full --frames=20,80,140,200,260 --image-format=jpeg
# LabReel draft 540x960 (~3m17s, ~362 KB, 300f)
npx remotion render src/index.ts LabReel out/lab-reel-draft.mp4 --scale=0.5 --crf=28
# LabAct + VO (720f = 24 dtk): checkpoint scale .5 12 frame
npx remotion render src/index.ts LabAct out/act-vo-check --frames=40,118,190,245,300,348,400,471,560,620,665,690 --image-format=jpeg --scale=0.5
# LabAct + VO: 10 keyframe full 1080x1920 -> out/lab-act-vo/full/element-040.jpeg dst
npx remotion render src/index.ts LabAct out/lab-act-vo/full --frames=40,118,190,245,300,348,400,471,560,690 --image-format=jpeg
# LabAct + VO draft 540x960 (720f, ~10m26,5 dtk, 2,2 MB (2.208.766 byte))
npx remotion render src/index.ts LabAct out/lab-act-vo-draft.mp4 --scale=0.5 --crf=28
# LabPS2: 10 keyframe full 1080x1920 -> out/lab-ps2/full/element-020.jpeg dst
npx remotion render src/index.ts LabPS2 out/lab-ps2/full --frames=20,75,106,120,150,185,230,260,300,329 --image-format=jpeg
# LabPS2 draft 540x960 (330f, belum di-benchmark)
npx remotion render src/index.ts LabPS2 out/lab-ps2-draft.mp4 --scale=0.5 --crf=28
# LabAction: checkpoint scale .5 -> out/lab-action/cek3/element-*.jpeg
npx remotion render src/index.ts LabAction out/lab-action/cek3 --frames=29,61,113,150,199,238,285,310,340 --scale=0.5 --image-format=jpeg
# LabAction: 11 keyframe full 1080x1920 -> out/lab-action/full/element-020.jpeg dst
npx remotion render src/index.ts LabAction out/lab-action/full --frames=20,29,61,115,150,196,199,238,285,310,340 --image-format=jpeg
# LabAction draft 540x960 (360f = 12 dtk)
npx remotion render src/index.ts LabAction out/lab-action/draft.mp4 --scale=0.5 --crf=27
# LabVibes: checkpoint scale .5 -> out/lab-vibes/cek4/element-*.jpeg
npx remotion render src/index.ts LabVibes out/lab-vibes/cek4 --frames=70,165,195,205,213,222,235,245,265,290,320,385,445 --scale=0.5 --image-format=jpeg
# LabVibes: 12 keyframe full 1080x1920 -> out/lab-vibes/full/element-020.jpeg dst
npx remotion render src/index.ts LabVibes out/lab-vibes/full --frames=20,70,115,165,195,213,235,250,275,320,385,445 --image-format=jpeg
# LabVibes draft 540x960 (450f = 15 dtk)
npx remotion render src/index.ts LabVibes out/lab-vibes/draft.mp4 --scale=0.5 --crf=27
# LabUrban: 8 keyframe full 1080x1920 -> out/lab-urban/full/element-020.jpeg dst
npx remotion render src/index.ts LabUrban out/lab-urban/full --frames=20,60,110,150,200,240,290,330 --image-format=jpeg
# LabUrban draft 540x960 (360f = 12 dtk, ~8m19s, ~856 KB)
npx remotion render src/index.ts LabUrban out/lab-urban/draft.mp4 --scale=0.5 --crf=28
# Klip shot S3 nyetir saja (90f = 3 dtk, 540x960)
npx remotion render src/index.ts LabUrban out/lab-urban/drive-clip.mp4 --frames=180-269 --scale=0.5 --crf=28
# Analisis timing wav tanpa STT
ffmpeg -i public/voiceover-labact.wav -af silencedetect=noise=-35dB:d=0.12 -f null -
# STT lokal whisper.cpp (id/en/auto) -> out/vo-stt/<nama>.txt + .words.json
scripts/vo-stt.sh public/voiceover-labact.wav
# Cek kasar cepat (model base) atau paksa bahasa
scripts/vo-stt.sh public/voiceover-labact.wav --model base --lang id

# Draft 540x960 lokal (JANGAN pakai --scale=0.667); untuk penuh lebih cepat di GH Actions
npx remotion render src/index.ts OfficeDemo out/draft.mp4 --scale=0.5 --crf=28
# Final 1080x1920 lokal (fallback)
npx remotion render src/index.ts OfficeDemo out/final.mp4 --concurrency=2

# GitHub Actions (video draft/final penuh; detail docs/11-render-github-actions.md)
gh workflow run render.yml -f composition=EP02 -f mode=draft -f concurrency=4
gh run list --workflow render.yml --limit 3
gh run watch <RUN_ID>
gh run download <RUN_ID> -n EP02-draft -D out/gh-ep02-draft
find out/gh-ep02-draft -name '*.mp4'
# Final hanya setelah approval user: -f mode=final
# Klip parsial: -f frames=0-179 (output *-clip.mp4)
```
Batch still di background (satu CLI bundle ~20 dtk + render 3D; total ~27–38 dtk/still). Gabung dengan ffmpeg `hstack`/`vstack` jadi contact sheet lalu **lihat gambarnya** sebelum menyimpulkan. `out/` dan `.agents/` gitignored.

## 5. Skill lain yang terpasang (lihat `docs/10-skill-review.md`)
- **Gaya animasi lokal** (`.agents/skills/anthropic`, `vox`, `low-poly`, `ps2`, `sims`, `roblox`, `minecraft`, `kurzgesagt`, `stick-figure`, `zach-d-films`, dll): referensi arah/struktur; pipeline HyperFrames/GSAP/Playwright **bukan** Remotion — jangan jalankan `build.py`-nya di sini.
- **Remotion resmi** (`remotion-best-practices` router + 13 skill lain, v4.0.551): referensi di `.agents/skills/remotion-best-practices/remotion-*/REFERENCE.md` (mis. `remotion-markup/3d.md`, `remotion-create/REFERENCE.md`, `remotion-render/REFERENCE.md`, `remotion-captions/REFERENCE.md`).
- **Three.js r188** (`threejs-performance`, `threejs-lighting`, `threejs-shaders`, `threejs-animation`, `threejs-react-three-fiber`, `threejs-fundamentals`): pakai sebagai rujukan; `useFrame` tetap dilarang.
- **`ffmpeg`** (konversi/resize/compress/contact sheet) & **`video-design`** (type scale 9:16, satu aksen, field per act): prinsip saja; tool `qc.py`/`contact_sheet.py` yang dirujuk tidak terpasang.
- Update skill: `npx remotion skills update` / `npx skills update`; cari skill baru dengan `npx skills find <query>`; verifikasi sumber, lisensi, jumlah install, isi file sebelum menambah.

## 6. Setelah menemukan hal non-trivial
Catat di `docs/agent-dataset/`: pelajaran baru `lessons.jsonl` (ID berikutnya), `experiments.md` (sesi berikutnya), update `playbook.md` / `qa-checklist.md` bila mengubah cara kerja, lalu `npm run validate:dataset && npm run typecheck`. Jangan hapus pelajaran lama; tandai `superseded`.
