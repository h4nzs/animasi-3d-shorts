# Dataset Pengalaman Agen — animasi-3d-shorts

Kumpulan pengalaman, eksperimen, dan pelajaran dari semua sesi pembuatan proyek ini.
Tujuannya agar agen berikutnya (model apa pun) bisa **catch-up cepat**, tidak mengulang
kesalahan yang sama, dan langsung menghasilkan video yang lebih bagus.

## Isi folder

| File | Isi | Cara pakai |
| --- | --- | --- |
| `lessons.jsonl` | Database pelajaran terstruktur (1 JSON per baris), sumber utama untuk training/retrieval. | Baca semua saat mulai sesi; filter `category`/`tags` sesuai tugas. |
| `experiments.md` | Logbook naratif per sesi: hipotesis, yang dicoba, hasil, keputusan final. | Baca bagian yang relevan sebelum mengubah kamera/pose/prop. |
| `playbook.md` | Resep teknis siap pakai: koordinat kamera, pose, ekspresi, staging, rumus FOV. | Contekan saat menulis scene baru. |
| `qa-checklist.md` | Daftar cek sebelum render penuh dan sebelum commit. | Jalankan setiap selesai perubahan visual. |
| `../../docs/07-riset-konten-hooks-genz.md` | Laporan riset konten: hook, humor Gen Z, pacing, caption, voice, audio, loop, format, platform + bank premis. | Baca saat merancang skit/caption/narasi baru. |
| `../../docs/08-riset-konten-english-global.md` | Laporan riset konten bahasa Inggris/global: strategi bilingual, hook Inggris, humor AS/UK, slang Inggris, caption, TTS Inggris, POV/skit, rilis global. | Baca saat membuat/melokalisasi video untuk audiens Inggris/global. |
| `../../docs/09-lab-aset-visual.md` | Katalog lab aset: 8 environment (`cozyRoom`, `nightStreet`, `cafe`, `sidewalk`, `boxingGym`, `rooftopRain`/`rooftopSunset`, `dream`, `horrorHall`), 13 props (termasuk `createCar`/`createMotorcycle`/`createRoadster`), 20 pose (termasuk `walkPhone`/`ride`/`drive`, 8 pose fight, dan `sitEdge`/`leanWall`/`lookUp`), face `tears`, `LabReel`, `LabAct`, `LabPS2`, `LabUrban`, `LabAction`, `LabVibes` (mood sad/dark/horror/dreamy/nostalgia) + perintah render & hasil still. | Baca saat memilih environment/props/pose untuk episode baru. |
| `../../src/scenes/LabReelScene.tsx` | Mini-reel lab 5 shot x 60f (`LabReel`): cozyRoom/cafe/studioButton/nightStreet/studioDesk + caption, pola multi-shot data-driven. | Contekan scene multi-shot & ekspor foto/video; lihat docs/09 bagian 7. |
| `../../src/scenes/LabActScene.tsx` | Skit interaksi 2 karakter di cafe + VO (`LabAct`, 720f/24 dtk, 6 shot, `ActorBeat[]` per segmen ucapan, `voiceover-labact.wav`). | Contekan akting, dialog, staging 2 karakter, dan sinkronisasi VO; lihat docs/09 bagian 8. |
| `../../src/scenes/LabPS2Scene.tsx` | Lab gaya PS2 (`LabPS2`, 330f/11 dtk, 3 shot): ThreeCanvas 360x640 di-upscale 3x, fog neon nightStreet, pizza terbang, HUD SVG/HTML (radar, wanted stars, prompt, judul emas "MISI BERES"). | Contekan low-res upscale, HUD deterministik, dan adaptasi look skill eksternal; lihat docs/09 bagian 9. |
| `../../src/scenes/LabUrbanScene.tsx` | Lab kota (`LabUrban`, 360f/12 dtk, 4 shot x 90f): sidewalk + toko, Kenz walkPhone, motor delivery (`ride`), Kenz `drive` roadster merah `createRoadster` + taksi, Kenz lari; kamera follow x; ekspor 8 keyframe + draft 540x960 + klip S3. | Contekan environment kota, penempatan rider/kendaraan, roadster + pengemudi rendah, dan kamera follow/3-4 9:16; lihat docs/09 bagian 10. |
| `../../src/scenes/LabActionScene.tsx` | Lab aksi tinju (`LabAction`, 360f/12 dtk, 4 shot x 90f): boxing gym, 8 pose fight, `FightBeat[]` + `resolveActor`, Kenz vs Kairo (sparring → combo → tendangan → KO), impact komik + combo + judul K.O. + bintang orbit; ekspor 11 keyframe + draft 540x960. | Contekan koreografi fight data-driven, pose one-shot (phaseOffset 0), impact frame, dan payoff KO; lihat docs/09 bagian 11. |
| `../../src/assets/characters.ts` | Registry 19 karakter orisinal: 4 utama (Kenz, Kasya, Kairo, Rian) + 15 pendukung (polisi, agen, SWAT, dokter, special force, warga); `CharacterId` char1..char19, `armStyle`, `skinColor`, `pupilColor`, `face?: FaceConfig` (char19 tanpa face). | Sumber tunggal nama, skin, armStyle, dan posisi wajah semua karakter; lihat docs/06-karakter.md. |
| `../../src/scenes/LabVibesScene.tsx` | Lab mood (`LabVibes`, 450f/15 dtk, 5 shot x 90f): rooftop hujan (sad + tears), nightStreet dark, horror hall + ghost/lightning, dream island + kelopak, rooftop senja nostalgia Kenz & Kasya; `environments/vibes.ts`, pose `sitEdge`/`leanWall`/`lookUp`, `RainFx`/`PetalsFx`, overlay HTML per mood; ekspor 12 keyframe + draft 540x960. | Contekan mood/atmosfer, cuaca deterministik, air mata, dan staging nostalgia; lihat docs/09 bagian 12. |
| `../../docs/10-skill-review.md` | Review 15 skill gaya lokal + 22 skill terpasang (Remotion resmi, Three.js, ffmpeg, video-design), aturan proyek yang mengalahkan skill, backlog teknik, memori agen. | Baca saat memakai/menambah skill atau mengambil ide format visual. |
| `../../docs/11-render-github-actions.md` | Panduan render video draft/final di GitHub Actions: kenapa lebih cepat, runner public (4 vCPU/16 GB) vs private (2 vCPU/8 GB), biaya/kuota, `gh workflow run/watch/download`, input, benchmark, verifikasi artifact, troubleshooting. | Still/checkpoint tetap lokal; video penuh lewat GH Actions; final hanya setelah approval user. |
| `../../skills/animasi-3d-shorts/SKILL.md` | Skill memori proyek (ringkas): urutan baca, aturan sering dilanggar, peta file, perintah render, skill terpasang. | Dibaca pertama kali oleh agen baru; di-track git, di-symlink ke `.agents/skills/`. |
| `../../scripts/vo-stt.sh` + `../../scripts/format-vo-stt.mjs` | Wrapper STT lokal whisper.cpp: audio → 16kHz mono → timestamp kata → `out/vo-stt/<nama>.txt` + `.words.json` (30fps). | Jalankan saat ada VO baru untuk memetakan kalimat ke frame; lihat docs/03. |

## Cara agen memakai dataset ini

1. **Sebelum mulai:** baca `AGENTS.md`, lalu `docs/agent-dataset/lessons.jsonl`
   (minimal kolom `title`, `solution`) dan bagian playbook yang sesuai tugas.
2. **Saat eksperimen:** catat percobaan yang gagal/berhasil di `experiments.md`
   (format: Hipotesis → Perubahan → Bukti (frame/still) → Keputusan).
3. **Setelah menemukan hal baru:** tambahkan satu baris JSON ke `lessons.jsonl`
   dengan ID berikutnya (`L-0xx`), lalu perbarui `playbook.md`/`qa-checklist.md`
   bila pelajarannya mengubah cara kerja.
4. **Jangan hapus pelajaran lama.** Jika sudah tidak berlaku, ubah `status`
   menjadi `superseded` dan sebut penggantinya di `superseded_by`.
5. **Validasi:** jalankan `npm run validate:dataset` setelah mengedit `lessons.jsonl`
   (memeriksa JSON valid, field wajib, ID unik, dan enum).

## Skema `lessons.jsonl`

```json
{
  "id": "L-001",
  "date": "2026-12-22",
  "session": "02-demo-office",
  "category": "camera",
  "severity": "critical",
  "status": "active",
  "title": "Ringkasan satu kalimat",
  "context": "Kapan/gejala apa yang terlihat",
  "cause": "Akar masalah teknis",
  "solution": "Tindakan konkret yang terbukti bekerja",
  "evidence": "File / frame / perintah yang membuktikan",
  "applies_to": ["file atau area"],
  "tags": ["kata-kunci"],
  "superseded_by": null
}
```

- `category`: `workflow | render | camera | rig | face | props | environment | verify | docs | copyright | hook | humor | pacing | caption | voice | audio | loop | format | platform | localization`
- `severity`: `critical` (merusak hasil/menghentikan render) | `important` (kualitas turun jelas) | `tip` (optimasi/penyempurna)
- `status`: `active | superseded`

## Riwayat sesi yang tercakup

| Sesi | Tanggal | Fokus | Commit |
| --- | --- | --- | --- |
| `01-setup` | 2026-12-22 | Setup proyek Remotion + R3F, rig voxel, environment kantor, EP01, nama & pupil karakter, docs | `95a0537`, `7e97350`, `aa66127` |
| `18-karakter-19` | 2026-12-25 | 15 skin pendukung baru (total 19): registry `CharacterId` char1..char19, nama/peran/gender (Maren, Silas, Ingrid, Noelle, Soren, Lucian, Devon, Dorian, Kasper, Oskar, Tobias, Elise, Juno, Roan, Onyx; koreksi gender 2026-12-27: char7 P, char9 P, char15 L, char17 L; nama char7↔char15 ditukar), armStyle slim/classic, FaceConfig per bentuk wajah (char6 wajah mini, char13/14 bermasker, char19 tanpa face), `docs/06-karakter.md` 19 karakter; L-133..L-136 | lihat `git log` |
| `02-demo-office` | 2026-12-22 s/d 23 | Face rig terintegrasi, pose `type`/`sitLean`/`shy`/`startled`, demo kantor 20 detik, kalibrasi kamera 9:16, render draft | `f4db2ae` |
| `03-dataset` | 2026-12-23 | Pembuatan dataset pengalaman agen ini | lihat `git log` |
| `04-headshot` | 2026-12-23 | Komposisi `Headshot` QA wajah netral, standar mata 2x2 px, tuning `eyeY`/`mouthY`, preset shock | `0af46f4` |
| `05-camera` | 2026-12-23 | Riset framing 9:16, transisi hard cut + slow push, pullback akhir, video demo 810x1440 | lihat `git log` |
| `06-content-research` | 2026-12-23 | Riset konten Gen Z: hook, humor/absurd, spontanitas, pacing, narasi non-baku, caption, audio/SFX, loop, seri, algoritma; L-043..L-070 | `git log` |
| `07-english-global` | 2026-12-23 | Riset konten bahasa Inggris & audiens global: strategi bilingual, hook Inggris, humor AS/UK, slang Inggris, caption, TTS Inggris, POV/skit, rilis global; L-071..L-088 | `git log` |
| `08-lab-assets` | 2026-12-23 | Lab aset visual: 3 environment (cozyRoom, nightStreet, cafe), 10 props, 6 pose (slump/facepalm/think/point/cheer/panic), EnvLab/PropLab/PoseLab; L-089..L-096 | `f65536d` |
| `09-skill-review` | 2026-12-23 | Review 15 skill gaya lokal; install 14 skill Remotion resmi + 6 Three.js r188 + ffmpeg + video-design; skill memori proyek `skills/animasi-3d-shorts`; docs/10; L-097..L-104 | `735409a` |
| `10-export-lab-reel` | 2026-12-23 | Perbaikan nightStreet; `LabReel` 5 shot x 60f; ekspor 5 keyframe 1080x1920, draft video 540x960, contact sheet; benchmark; L-105..L-107 | `0d43205` |
| `11-lab-act` | 2026-12-23 | `LabAct` skit 2 karakter di cafe 6 shot x 75f (450f, 15 dtk): ActorBeat reaksi/gaze/talk, camera MCU, caption KENZ/KASYA; ekspor 9 keyframe + draft 540x960; L-108..L-111 | `f65a61b` |
| `12-lab-act-vo` | 2026-12-23 | `LabAct` + VO Gemini TTS `voiceover-labact.wav` (23,15 dtk): 720f/24 dtk, 6 shot 90/150/102/123/180/75f, beat talk per segmen + caption offset, `<Audio>` staticFile; 10 keyframe full + draft 540x960 + audio; L-112..L-114 | lihat `git log` |
| `13-stt-vo` | 2026-12-23 | Setup STT lokal whisper.cpp (id/en/auto) + wrapper `scripts/vo-stt.sh` & `format-vo-stt.mjs`; model small-q5_1 (akurat, 3m05s) & base-q5_1 (cepat, 51s); panduan docs/03; L-115 | lihat `git log` |
| `14-lab-ps2` | 2026-12-23 | Prototipe `LabPS2` gaya PS2 soft low-res (360x640 upscale 3x, fog+neon), pizza terbang, HUD radar/wanted stars/prompt/judul emas "MISI BERES"; 10 keyframe full + sheet; opsi `includePizza` di `nightStreet`; L-116..L-118 | lihat `git log` |
| `15-lab-urban` | 2026-12-24 | `LabUrban` (360f/12 dtk): `createSidewalkEnvironment` + `SIDEWALK_ROAD_Y`, 6 toko, props `createCar`/`createMotorcycle`/`createRoadster` (roadster interior tan + pengemudi rendah), pose `walkPhone`/`ride`/`drive`; 4 shot walkPhone/motor/nyetir roadster/lari, kamera follow & 3/4 depan; 8 keyframe full + draft + klip S3; L-119..L-123 | lihat `git log` |
| `16-lab-action` | 2026-12-24 | `LabAction` (360f/12 dtk, 4 shot): `createBoxingGymEnvironment` + `BOXING_GYM_FLOOR_Y=0.35`, 8 pose fight (`guard`/`jab`/`cross`/`hook`/`kick`/`block`/`hit`/`ko`), koreografi `FightBeat[]` Kenz vs Kairo (sparring, combo, tendangan, KO), impact komik + combo + judul K.O. + bintang; 11 keyframe full + draft 540x960; L-124..L-127 | lihat `git log` |
| `17-lab-vibes` | 2026-12-25 | `LabVibes` (450f/15 dtk, 5 shot): `environments/vibes.ts` (rooftop rain/sunset, dream, horrorHall), face `tears`, pose `sitEdge`/`leanWall`/`lookUp`, 5 mood (sad hujan, dark lorong, horror ghost/lightning, dreamy kelopak, nostalgia Kenz & Kasya), `RainFx`/`PetalsFx` + overlay HTML; 12 keyframe full + draft 540x960; L-128..L-132 | lihat `git log` |
| `render-concurrency-local` | 2026-12-31 | Teguran user: checkpoint lokal jangan pakai `--concurrency=1`; ikuti default `remotion.config.ts` = 2 (`--concurrency=2` hanya bila perlu turun karena OOM); L-163 | lihat `git log` |
| `clip01loot-revisi` | 2026-12-31 | Revisi `Clip01Loot`: rifle dipegang dua tangan diagonal (loot) & satu tangan kanan (TPV) via primitive scene root + `waist.matrixWorld`, jet mulai frame 146 `p=raw^2.35`, ledakan 2.12, HUD battleroyale `ELIMINATED — JAMAR was killed by KAMIKAZE_JET`; L-162 | lihat `git log` |
| `clip02-fps-squad` | 2027-01-01 | Rekreasi audio `@GAMEME` "13 BL (Before LeBron)" 767f/9 shot: map FPS orisinal Skirmish Yard (courtyard/gang/gudang), 6 cast (Kenz laugher + Kasya/Kairo/Rian/Ingrid + enemy Lucian), lari/tembak/enemy jatuh `ko`, judul persisten + HUD ringan, MCU Kenz ngakak+air mata puncak 22,5 dtk; awan Clip01 dinaikkan y=11, kamera portrait MCU `lookAt.y`≈1,6; L-166 | lihat `git log` |
| `clip01loot-varian` | 2026-12-31 | Varian `Clip01Loot` (360f/12 dtk, audio @ELi1010): Onyx `char19` crouch looting senapan dari peti + HUD game (`JAMAR`, `M4A1`, prompt pickup) → TPV 3/4 jet merah menabrak gedung saat overlay ALLAH AKBAR, gedung runtuh + ledakan + asap, `char19` menoleh ke belakang; props `clip01LootProps.ts`, env `environments/clip01Loot.ts`, 5 SFX orisinal; L-161 | lihat `git log` |
| `clip01-jamar-jet` | 2026-12-31 | Rekreasi klip referensi pertama (360f/12 dtk, @ELi1010), revisi: 4 shot (intro Onyx `char19` di kokpit → chase TPV 3 jet dengan jet kamikaze menabrak target saat overlay ALLAH AKBAR → impact → aftermath), caption tanpa badge nama karakter, `clip01Props.ts` (jet tempur, kokpit terang, ledakan), `environments/clip01.ts` (langit awan), 3 SFX orisinal, overlay teks + flash; L-159, L-160 | lihat `git log` |
| `ref-clip-workflow` | 2026-12-31 | Alur rekreasi klip referensi / audio viral YouTube: ekstraksi yt-dlp 480p + audio ffmpeg ke `public/audio-clipNN.mp3` + frame `fps=1` (fps=2 reaksi cepat) di `ref/clipNN/` (gitignored), prompt storyboard + 4 checkpoint; aturan hak cipta/kredit/no video asli; L-158 | lihat `git log` |
| `lab-story-assets` | 2026-12-30 | Environment `library.ts` (`createLibraryEnvironment`), props `storyProps.ts` (peta rute, papan bukti, sepeda, tas, buket, kado), varian `EnvLab` `library` & `PropLab` `map`/`story`, perbaikan `disposeGroup` membuang texture; L-155 | lihat `git log` |
| `ep02-p0-p2-gh` | 2026-12-27 s/d 29 | EP02 5 job VO + 49 shot/4630f, aset env/props/pose baru, ambient+SFX orisinal 13 WAV (tanpa musik), revisi emosional P0–P2 (montase, insert botol obat, flashback, konfrontasi, ending), revisi framing ck18–ck19; render video via GitHub Actions (`render.yml`, draft 4630f 25m22s) + panduan `docs/11`; aturan wajib ambient+SFX tiap episode baru; L-137..L-149 | `4dce514`, `7b2be14` |
