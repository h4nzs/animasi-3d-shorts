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

## Tools & Skill Pendamping
- **Agen Coding:** DeepSeek V4.1 (mampu code + vision untuk mengecek `out/cek.png`) atau Claude/OpenCode.
- **Skill proyek:** `skills/animasi-3d-shorts/SKILL.md` (memori agen: aturan kritis, peta file, perintah render; symlink ke `.agents/skills/animasi-3d-shorts`).
- **Skill teknis terpasang:** 14 skill resmi Remotion (`remotion-best-practices` + referensi bersarang), 6 skill Three.js r188, `ffmpeg`, `video-design`; detail & override proyek di `docs/10-skill-review.md`.
- **Skill gaya animasi lokal (referensi saja):** `.agents/skills` — anthropic, vox, low-poly, ps2, sims, roblox, minecraft, stick-figure, zach-d-films, kurzgesagt, map-route, breakdown, graph, dan-koe, minimalistic-graphics. Pipeline-nya HyperFrames/GSAP/Playwright, bukan Remotion; jangan jalankan `build.py`/`install.sh`, ambil prinsip storyboard/taste-nya saja.
- **Audio Gratis:** Google AI Studio Speech Playground (`aistudio.google.com/learn/text-to-speech`).
- **SFX & Post-Edit:** Efek suara orisinal/bebas royalti (`whoosh`, `pop`, dsb.) di `public/sfx/`; tiap episode wajib punya ambient + SFX (lihat `scripts/gen-ep02-ambient.py` dan playbook bagian 33), atau finishing manual di CapCut gratis (1080p tanpa aset Pro; pakai `.srt` di web bila butuh auto-caption).
- **Render GH Actions:** `.github/workflows/render.yml` + panduan `docs/11-render-github-actions.md`.
