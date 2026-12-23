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

Untuk konten: `docs/07-riset-konten-hooks-genz.md` (Indonesia/Gen Z) dan
`docs/08-riset-konten-english-global.md` (Inggris/global). Untuk VO: `docs/03-voiceover-google-tts.md`.
Untuk hak cipta/monetisasi: `docs/04-visual-hak-cipta-monetisasi.md`.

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
- **Hak cipta:** hanya 4 skin orisinal `public/skins/char1..4.png` dan tekstur voxel prosedural `world.ts`; jangan salin aset/logo/karakter game atau studio. Nama gaya (PS2/Sims/Roblox/Minecraft/Kurzgesagt/Anthropic/Vox) hanya referensi look (L-102).
- **Jangan commit/push/install paket/ubah sistem** tanpa izin eksplisit. Jangan print secrets. Jangan sentuh perubahan user lain.

## 3. Peta singkat proyek
- `src/episodes/ep01.ts` — data storyboard EP01 (dialog, timing, pose, kamera).
- `src/episodes/demoOffice.ts` + `src/scenes/OfficeDemoScene.tsx` — demo kantor final 600f (5 shot × 120f): wide → zoom Rian → hard cut + slow push Kenz/Kairo/Kasya → pullback wide. Kamera final di playbook.
- `src/scenes/ShortScene.tsx` — renderer utama voxel/office + caption + audio.
- `src/scenes/ExperimentLabScene.tsx` + komposisi `EnvLab`, `PropLab`, `PoseLab` di `src/Root.tsx` — uji aset lewat `--props` JSON tanpa menyentuh OfficeDemo.
- `src/scenes/LabReelScene.tsx` + komposisi `LabReel` (300f = 5 shot × 60f, caption bottom) — mini-reel lab data-driven: cozyRoom → cafe → studioButton → nightStreet → studioDesk; rig dimuat sekali, pose/face sinkron per localFrame, world di-dispose per shot. Contekan ekspor foto/video (docs/09 bagian 7, playbook 21).
- `src/scenes/LabActScene.tsx` + komposisi `LabAct` (720f = 24 dtk, 6 shot 90/150/102/123/180/75f) — skit interaksi Kenz & Kasya di cafe + VO `public/voiceover-labact.wav` (Gemini TTS 23,15 dtk): `<Audio src={staticFile('voiceover-labact.wav')} />`, `SHOT_STARTS[]` kumulatif, `ActShot.frames/captionStart/captionEnd`, `ActorBeat[]` per segmen ucapan (talk hanya saat ada suara; di jeda neutral/blush/happy/smug/shock), face override shock Kasya (eyeScale 1.22x1.18 + head.x -0.04), MCU fov 36 jarak ~2,8–3,0, off-camera actor `idle`, caption KENZ/KASYA. Contekan akting/staging + sinkronisasi VO (docs/09 bagian 8, playbook 22–23).
- `src/assets/hero.ts` — rig Minecraft ber-sendi + union `HeroPose` (`idle`, `walk`, `type`, `sit`, `sitLean`, `wave`, `shy`, `startled`, `slump`, `facepalm`, `think`, `point`, `cheer`, `panic`).
- `src/assets/environments/office.ts` (existing) & `extra.ts` (`cozyRoom`, `nightStreet`, `cafe`; ketiganya siap dipakai — nightStreet sudah diperbaiki: skyline z=-5.8, neon masuk frame, refleksi tipis).
- `src/assets/props/officeProps.ts` (desk, chair, laptop, mug) & `extraProps.ts` (10 props baru; origin alas y=0, jam/neon origin tengah).
- `src/assets/characters.ts` — char1 Kenz (merah maroon, classic), char2 Kasya, char3 Kairo, char4 Rian; `FaceConfig` di `expressions.ts`.
- `src/components/Captions.tsx` — zona aman: left 72, right 150, bottom 360, top 250.

## 4. Perintah hemat waktu
```sh
npm run typecheck
npm run validate:dataset

# Still cepat untuk eksplorasi
npx remotion still src/index.ts EnvLab out/lab/env-cozyRoom.jpeg --frame=24 --scale=0.5 --image-format=jpeg \
  --props='{"kind":"env","variant":"cozyRoom","characterId":"char2","pose":"shy"}'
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
# Analisis timing wav tanpa STT
ffmpeg -i public/voiceover-labact.wav -af silencedetect=noise=-35dB:d=0.12 -f null -
# STT lokal whisper.cpp (id/en/auto) -> out/vo-stt/<nama>.txt + .words.json
scripts/vo-stt.sh public/voiceover-labact.wav
# Cek kasar cepat (model base) atau paksa bahasa
scripts/vo-stt.sh public/voiceover-labact.wav --model base --lang id

# Draft 540x960; JANGAN pakai --scale=0.667
npx remotion render src/index.ts OfficeDemo out/draft.mp4 --scale=0.5 --crf=28
# Final 1080x1920
npx remotion render src/index.ts OfficeDemo out/final.mp4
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
