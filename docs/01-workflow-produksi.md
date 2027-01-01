# Workflow Produksi End-to-End (Low-Spec Arch Linux)

Alur 6 tahap bergaya studio mini: **kunci keputusan di hulu** (ide, audio, storyboard) sebelum menyentuh kode 3D agar revisi tetap cepat dan murah.

## 6 Tahap Produksi
1. **Brief 6 Lapis (wajib diisi agar AI tidak membuat default generik):**
   - **Format:** 1080x1920 (9:16), 30 fps, durasi (20-35s untuk loop, 60-75s untuk storytelling).
   - **Konten:** 1 hook tajam + 1 pesan inti / punchline (maksimal 3 poin).
   - **Struktur:** Daftar beat per detik (`0-3s`, eskalasi, klimaks/payoff, cut/loop).
   - **Look / Vibe:** 3-4 kode `#HEX`, pencahayaan terang/dramatis, gaya voxel 16x16.
   - **Motion:** Preset kamera dari `src/assets/camera.ts` + easing non-linear.
   - **Avoid:** Tanpa salam pembuka, tanpa logo intro, tanpa kamera statis >3-5s, tanpa blur/shadow map berat.
2. **VO Terpisah (Audio-First):** Generate audio di Google AI Studio Speech Playground -> simpan ke `public/voiceover.mp3` (atau per karakter `public/vo-ep01-a.mp3`). Ukur durasi audio asli untuk mengunci `durationInFrames = Math.ceil(detik * 30)`.
   - **Wajib audio lingkungan + SFX orisinal tiap episode baru:** agar audio tidak datar, buat minimal 1 loop ambient per environment yang dipakai + one-shot SFX untuk aksi penting (pintu, langkah, kursi, benda, bell, dll). Boleh disintesis deterministik dengan Python stdlib (pola `scripts/gen-ep02-ambient.py` -> `public/sfx/epXX-*.wav`, 22050 Hz mono 16-bit) atau aset orisinal bebas royalti. **Jangan menambah BGM/musik** kecuali diminta eksplisit; level ambient −36..−38 dB, SFX volume .35–.55, VO harus tetap dominan. Verifikasi dengan `ffmpeg volumedetect`.
3. **Storyboard Data-Driven:** Salin `src/episodes/ep01.ts` menjadi `epXX.ts`. Definisikan semua shot, pose, fokus kamera, dan caption di sana (bukan di-hardcode di JSX). Sertakan juga segmen ambient per environment dan cue SFX di data episode/scene. **Gaya dialog:** tulis natural/santai sesuai karakter — boleh slang, sindiran, sarkasme, roast, dan kata kasar ringan–sedang bila cocok dengan alur (batas: tanpa slur/SARA, pelecehan, ancaman nyata, atau konten eksplisit; lihat `docs/04` dan playbook bagian 34).
4. **Build / Update Kode:** Daftarkan `epXX.ts` di `Root.tsx` (`defaultProps` + `calculateMetadata`); `ShortScene.tsx` otomatis membaca shot, aktor, caption, kamera, `environment`, dan `audioFile` dari episode.
5. **Visual QA (Wajib Sebelum Render Penuh):**
   - 1 frame cepat: `npx remotion still src/index.ts ShortScene out/cek.png --frame=15`
   - Multi-frame checkpoint (output direktori tanpa ekstensi): `npx remotion render src/index.ts ShortScene out/cek-demo --frames=0,45,120,210 --image-format=jpeg` → `out/cek-demo/element-0.jpeg`, dst. Jangan pakai pola `out/cek-[frame].jpg` (dianggap direktori berekstensi dan gagal).
   - Cek: siluet & kaki menapak `y = 0`, kontras warna, layer kedua skin aktif, caption aman dari UI Reels/TikTok/Shorts.
6. **Revisi Bedah & Render Final:**
   - **Penting:** Jangan pakai `--scale=0.667` (menghasilkan tinggi desimal yang bikin FFmpeg error). Pakai **`--scale=0.5`** (540x960) atau **`--scale=0.75`** (810x1440).
   - Revisi 1 shot saja (lokal): `npx remotion render src/index.ts ShortScene out/rev.mp4 --frames=90-180 --scale=0.5 --crf=28 --concurrency=2`
   - Checkpoint still / uji audio pendek: **lokal** (cepat, tanpa kuota CI).
   - Draft/final video penuh: **GitHub Actions** (runner public 4 vCPU/16 GB RAM jauh lebih cepat dari laptop low-end; EP02 draft 4630f = 25 mnt di runner vs estimasi 2+ jam lokal). Panduan lengkap, perintah `gh workflow run`, batas kuota, concurrency, dan troubleshooting: `docs/11-render-github-actions.md`.
   - Final 1080x1920 hanya setelah approval user; verifikasi `ffprobe` + `ffmpeg volumedetect` + contact sheet setelah artifact diunduh.

## Alur Khusus: Rekreasi Klip Referensi (Audio Viral YouTube)

Selain episode orisinal, VoxtionLab bisa membuat selingan dari **audio klip viral YouTube** (rekreasi visual 100% animasi 3D orisinal). Karena AI agent membaca **gambar statis** (bukan stream video langsung), pecah klip referensi menjadi **audio terpisah + kumpulan frame per detik + transkrip bertimestamp** agar agent bisa melihat urutan adegan, ekspresi, sudut kamera, dan tempo dialog untuk diterjemahkan menjadi `epXX.ts`.

**Tools:** `ffmpeg` dan `yt-dlp` (sudah terpasang di laptop ini). Folder mentah `ref/` masuk `.gitignore` agar klip tidak ikut commit; audio hasil ekstrak di `public/` tetap di-track.

### 1. Siapkan folder & ekstrak klip (3 perintah)
```sh
mkdir -p ref/clip01

# 1. Unduh klip referensi (480p cukup untuk dibaca AI)
yt-dlp -f "bestvideo[height<=480]+bestaudio/best[height<=480]" \
  --download-sections "*00:00:10-00:00:40" \
  -o "ref/clip01/source.mp4" "URL_VIDEO_YOUTUBE"

# 2. Ekstrak audio untuk public/
ffmpeg -i ref/clip01/source.mp4 -vn -acodec libmp3lame -q:a 4 public/audio-clip01.mp3

# 3. Ekstrak 1 gambar per detik (kecil, 480 lebar, hemat token vision)
ffmpeg -i ref/clip01/source.mp4 -vf "fps=1,scale=480:-1" ref/clip01/frame_%02d.jpg
```
Untuk adegan reaksi yang sangat cepat/lucu, naikkan `fps=1` menjadi `fps=2`. (Contoh nama file generik: `ref/clip'N'/` dan `public/audio-clip'N'.mp3`.)

### 2. Prompt agent untuk storyboard
Setelah folder `ref/clip01/` dan audio siap, arahkan agent (mis. DeepSeek V4.1) dengan prompt:
```text
Baca AGENTS.md. Saya ingin merekreasi momen dari klip referensi di folder ref/clip01/.
- File audio sudah saya taruh di public/audio-clip01.mp3 (durasi: [X] detik).
- Lihat urutan gambar di ref/clip01/frame_*.jpg untuk memahami posisi karakter, ekspresi, aksi, dan pergantian sudut kamera tiap detik.

Tugas:
1. Ringkas urutan adegan & ekspresi dari frame tersebut.
2. Petakan ke karakter orisinal saya di src/assets/characters.ts.
3. Buatkan file episode baru src/episodes/epXX.ts lengkap dengan pose sendi, ekspresi wajah/pupil/blush, pergerakan kamera, dan caption yang sinkron dengan durasi audio (daftarkan juga komposisinya di src/Root.tsx).
4. Setelah selesai, render 4 frame checkpoint ke out/ untuk saya cek sebelum render penuh.
```
Jika dialog berbahasa Inggris/Indonesia dan agent butuh teks persis, tempelkan transkrip singkat per detik bersama prompt. Untuk transkrip + timestamp otomatis, jalankan STT lokal: `scripts/vo-stt.sh public/audio-clip01.mp3` (output `out/vo-stt/<nama>.txt` + `.words.json`, lihat `docs/03`).

### 3. Aturan produksi & hak cipta (wajib)
- **Posisi sebagai selingan:** rekreasi audio viral cocok untuk menarik penonton, tetapi **episode orisinal tetap tulang punggung channel VoxtionLab** (100% aman monetisasi).
- **Wajib kredit kreator asli** di deskripsi dan komentar yang di-pin, mis. `Original audio by @NamaYouTuber` (sertakan link bila ada).
- **Pilih klip bersih tanpa musik berhak cipta** di belakang suara agar tidak terkena klaim Content ID.
- **Jangan sertakan potongan video asli** di hasil render — 100% visual adalah animasi 3D buatan sendiri (karya transformatif); kreator asli tetap berhak mengajukan keberatan bila tidak berkenan.
- Tetap ikuti aturan episode baru: VO/audio-first, ambient + SFX orisinal tanpa BGM (L-142/L-147), caption = transkrip audio, deterministik, dan cek 4 frame checkpoint sebelum render penuh.
- **Khusus caption rekreasi:** jangan tampilkan nama karakter (`speaker`) di caption; cukup teks transkrip audio. Pada momen punchline, pertahankan kamera aksi/TPV agar kejadian inti terlihat (jangan potong ke reaksi muka bila aksi itu yang bikin lucu).
- **Contoh nyata (Clip01, L-159/L-160):** `src/episodes/clip01.ts` + `src/scenes/Clip01Scene.tsx` — klip 12 dtk `@ELi1010`, 4 shot (pilot Onyx `char19` di kokpit → TPV 3 jet termasuk jet kamikaze menabrak target saat overlay ALLAH AKBAR → impact → aftermath), 3 SFX orisinal (`scripts/gen-clip01-ambient.py`), caption tanpa badge nama karakter, kredit di header file; catatan teknis di `docs/09-lab-aset-visual.md` bagian 16.
- **Contoh varian (Clip01Loot, L-161):** audio klip yang sama dipakai ulang untuk cerita alternatif — `char19` looting senapan dari peti militer ala game (HUD `JAMAR`/`M4A1`/prompt pickup), lalu jet merah menabrak gedung di latar saat overlay ALLAH AKBAR; kamera TPV memperlihatkan `char19` menoleh ke belakang ketika gedung meledak. File `src/episodes/clip01Loot.ts` + `src/scenes/Clip01LootScene.tsx`, komposisi `Clip01Loot`, catatan `docs/09-lab-aset-visual.md` bagian 17. Revisi L-162: jet mulai frame 146 dengan akselerasi `p=raw^2.35` agar impact mendadak, ledakan skala 2.12, HUD battleroyale `ELIMINATED — JAMAR was killed by KAMIKAZE_JET` muncul sesaat setelah gedung meledak, dan senapan dipegang dua tangan diagonal di shot loot lalu satu tangan kanan di TPV.

## Tools & Skill Pendamping
- **Agen Coding:** DeepSeek V4.1 (mampu code + vision untuk mengecek `out/cek.png`) atau Claude/OpenCode.
- **Skill proyek:** `skills/animasi-3d-shorts/SKILL.md` (memori agen: aturan kritis, peta file, perintah render; symlink ke `.agents/skills/animasi-3d-shorts`).
- **Skill teknis terpasang:** 14 skill resmi Remotion (`remotion-best-practices` + referensi bersarang), 6 skill Three.js r188, `ffmpeg`, `video-design`; detail & override proyek di `docs/10-skill-review.md`.
- **Skill gaya animasi lokal (referensi saja):** `.agents/skills` — anthropic, vox, low-poly, ps2, sims, roblox, minecraft, stick-figure, zach-d-films, kurzgesagt, map-route, breakdown, graph, dan-koe, minimalistic-graphics. Pipeline-nya HyperFrames/GSAP/Playwright, bukan Remotion; jangan jalankan `build.py`/`install.sh`, ambil prinsip storyboard/taste-nya saja.
- **Audio Gratis:** Google AI Studio Speech Playground (`aistudio.google.com/learn/text-to-speech`).
- **SFX & Post-Edit:** Efek suara orisinal/bebas royalti (`whoosh`, `pop`, dsb.) di `public/sfx/`; tiap episode wajib punya ambient + SFX (lihat `scripts/gen-ep02-ambient.py` dan playbook bagian 33), atau finishing manual di CapCut gratis (1080p tanpa aset Pro; pakai `.srt` di web bila butuh auto-caption).
- **Render GH Actions:** `.github/workflows/render.yml` + panduan `docs/11-render-github-actions.md`.

- **Contoh rekreasi kedua (Clip02, L-166):** audio `public/audio-clip02.mp3` ("13 BL (Before LeBron)", kredit `@GAMEME`, 25,56 dtk = 767f) direkonstruksi menjadi 9 shot aksi FPS di map orisinal "Skirmish Yard" (courtyard → gang → kompleks gudang) dengan 5 karakter squad + enemy, lari, tembak, muzzle flash/tracer, enemy jatuh `ko`, judul persis gaya klip "Bro was the target audience", HUD ringan, caption Inggris tanpa badge nama, dan sorotan close-up Kenz tertawa sampai keluar air mata di puncak audio 22,5 dtk (frame 675). Kode: `src/episodes/clip02.ts`, `src/scenes/Clip02Scene.tsx`, `src/assets/environments/clip02.ts`, `src/assets/props/clip02Props.ts`, `scripts/gen-clip02-ambient.py`; catatan `docs/09-lab-aset-visual.md` bagian 19. Pelajaran utama: naikkan awan Clip01 saat dipakai di peta panjang & angkat `lookAt.y` MCU agar kepala tidak tertutup judul.

