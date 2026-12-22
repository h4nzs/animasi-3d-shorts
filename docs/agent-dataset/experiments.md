# Logbook Eksperimen

Catatan naratif percobaan nyata per sesi: **Hipotesis → Perubahan → Bukti → Keputusan**.
Pelajarannya yang sudah matang diringkas ke `lessons.jsonl` dengan ID terkait.

## Sesi 01 — Setup proyek & EP01 (2026-12-22)

| # | Hipotesis / Masalah | Perubahan | Bukti | Keputusan |
| --- | --- | --- | --- | --- |
| 1 | Render headless di laptop 4 core/7.6 GiB bisa jalan dengan Chromium software | `swangle`, `jpeg` q80, `h264`/`yuv420p`, `crf 23`, concurrency 2 | Render `tes-3detik.mp4` & still `out/cek.png` sukses | Dipertahankan (L-001) |
| 2 | Draft 0.667 cepat | `--scale=0.667` | FFmpeg error dimensi desimal | Pakai 0.5 / 0.75 (L-003) |
| 3 | Rig blocky 16px = 1 unit, tinggi 2.0, empat sendi penuh | `hero.ts` `createSkinRig`, `applyHeroPose` | EP01 still frame 30 | Dipertahankan |
| 4 | Dunia voxel prosedural bebas hak cipta | `world.ts` InstancedMesh + DataTexture 16x16 + PRNG seed | EP01 still | Dipertahankan (L-034) |
| 5 | Environment kantor + prop low-poly reusable | `environments/office.ts`, `props/officeProps.ts` | Cek still `out/cek-skins.png` dan EP01 | Dipertahankan |
| 6 | Nama & warna pupil tiap karakter | `characters.ts` (Kenz `#800000`, Kasya `#D8A0D8`, Kairo `#2B1D14`, Rian `#1E3A8A`) | docs/06 | Dipertahankan |
| 7 | Docs sempat tidak sinkron dengan kode (concurrency 1 vs 2; status face rig) | Commit `7e97350`, lalu `aa66127` | Diff docs vs config | Verifikasi sumber sebelum percaya docs (L-002) |

## Sesi 02 — Demo kantor 20 detik (2026-12-22 s/d 23)

### Tujuan user (verbatim ringkas)
> Video demo dengan asset ruangan kantor & propnya. Rian duduk mengoperasikan laptop dengan wajah kelelahan di meja; Kenz duduk menyender santai ekspresi datar cool melihat Kairo; Kairo berdiri menatap Kenz terkejut; Kasya berdiri di antara keduanya dengan wajah malu/blushing dan mata menatap bergiliran ke Kenz dan Kairo. Kamera setiap scene menunjukkan full karakter lalu zoom-in ke tiap karakter, di akhir menampilkan semua karakter.

### Eksperimen 2.1 — Integrasi face rig ke rig tubuh
- **Hipotesis:** `createSkinRig` bisa langsung membuat & menempelkan `FaceRig` dari `cfg.face`.
- **Perubahan:** `createSkinRig(texture, armStyle='classic', faceConfig?)`; `rig.face`; `face.root` ditambahkan ke `rig.head` tanpa offset; `dispose` ikut memanggil `face.dispose()`; ShortScene memanggil `applyFaceExpression` setelah `applyHeroPose`.
- **Bukti:** EP01 still frame 30 (wajah Kasya muncul, EP01 tidak regresi); still zoom semua karakter di OfficeDemo.
- **Keputusan:** Dipertahankan (L-014).

### Eksperimen 2.2 — Posisi mata Kenz
- **Masalah:** Dengan `eyeY: 4.1`, mata Kenz tidak/kurang terbaca karena poni hitam menutupi area atas.
- **Perubahan:** `eyeY` diturunkan ke `3.55`.
- **Bukti:** Still zoom Kenz frame 220: satu mata merah terlihat di bawah poni; sisi lain tertutup poni (ciri skin, bukan bug).
- **Keputusan:** Pakai `eyeY: 3.55`, jangan ubah Z-layer (L-015, L-016).

### Eksperimen 2.3 — Tinggi kursi vs pose duduk
- **Hipotesis:** Kursi 0.56 terlalu tinggi; pose duduk `body.y=-0.36` menaruh pinggul di y≈0.39.
- **Perubahan:** `createChair`: seat top 0.40 (box y=0.35), back y=0.72, pole h=0.30.
- **Bukti:** Still zoom Kenz (duduk menyender, paha menempel dudukan, kaki menapak) & Rian.
- **Keputusan:** Tinggi dudukan 0.40 (L-010).

### Eksperimen 2.4 — Pose baru
- **`type` (Rian):** awalnya hanya dua tangan mengetik; tangan kiri diubah ke `leftElbow = -1.95` untuk menopang pipi agar kesan lelah kuat. Tangan kanan `sin(t*12)*0.16` mengetik. Meja top 0.95 cocok dengan tinggi tangan.
- **`sitLean` (Kenz):** versi awal paha -1.15/lutut 1.0 membuat kaki melayang; diperbaiki ke paha -1.45/-1.52, lutut 1.25/1.32 sehingga telapak menapak.
- **`shy` (Kasya):** lengan `z ±0.24` ke dalam, siku -1.15 -> tangan terkatup di depan; sway pinggang `sin(t*2.2)*0.035`.
- **`startled` (Kairo):** dibuat terpisah dari `shock` (yang dipakai EP01) agar tidak meregresi EP01; tangan terangkat dekat pipi, jitter kecil.
- **Bukti:** still frame 100 (Rian), 220 (Kenz), 340 (Kairo), 460 (Kasya).
- **Keputusan:** Semua dipakai (L-011, L-012, L-013).

### Eksperimen 2.5 — Ekspresi demo
- Rian `'sad'` + override kelopak 0.42, pandangan turun, mulut datar + menguap periodik (`pow(max(0,sin(t*0.9)),12)`) → terbaca lelah.
- Kenz `'neutral'` + `blink` konstan 0.34 & `autoBlink:false` → mata setengah tertutup datar; lirikan `lookX 0.28` ke arah Kairo.
- Kairo `'shock'`, `autoBlink:false`, `lookX -0.25` → kaget terbaca jelas, keringat muncul.
- Kasya `'blush'` + `blush 0.95` + `glance = tanh(sin(t*2.4)*3)` (menetap di kiri/kanan lalu beralih) + `head.rotation.y = glance*0.14` → lirikan bergiliran terbaca.
- **Catatan:** sklera/pupil pink Kasya menyatu secara kontras; blush dan lirikan yang membawa ekspresi. Dibiarikan dulu (L-020).
- **Bukti:** still 100/220/340/460.
- **Keputusan:** Dipakai di `DemoCast` (L-018, L-019).

### Eksperimen 2.6 — Staging & kamera (iterasi paling banyak)
- **Temuan FOV:** fov 42 vertikal pada 9:16 hanya ~24° horizontal; lebar terlihat = `2 * jarak * tan(fov/2) * 9/16`.
  - Wide 4 karakter + meja (span ~4.4 unit) butuh kamera `z ≈ 9.0` dari subjek; karakter hanya ~27% tinggi frame. Menerima wide sebagai establishing shot.
- **Temuan tepi ruangan:** kamera wide di z=9 berada di luar lantai kantor (z max 2.8) → ditambah ground plane 40x40 (`#E2D4C0`, y=-0.004, z=2.4) dan wall extension 24x14 (`#F1F5F9`, z=-2.72, y=5.2); background div `#F1F5F9`.
- **Temuan oklusi:** kamera zoom dari +Z untuk Kenz/Kairo hanya memberi profil atau terhalang. Solusi: kamera mengikuti arah hadap karakter.
  - Rian: `[-0.85,1.4,1.6] → [-1.2,1.0,-2.2]`, fov 38. Iterasi awal memperlihatkan drawer meja menonjol; kamera digeser sedikit agar drawer tidak mengganggu.
  - Kenz: `[3.44,1.4,1.25] → [0.1,0.9,-0.55]`, fov 42. OTS; lengan Kairo mengintip di kanan sebagai konteks, Kasya tidak masuk frame.
  - Kairo: `[-1.36,1.45,1.28] → [1.7,1.1,-0.55]`, fov 40. Kaki Kenz blob kecil di kiri bawah & sisi Kasya di tepi kanan diterima.
  - Kasya: `[0.8,1.5,4.9] → [0.8,1.05,0.7]`, fov 38; Kenz & Kairo terlihat di kiri/kanan sebagai konteks.
  - Wide: `[0.1,1.5,9.0] → [0.1,1.0,-0.5]`, fov 42. Final start: `[-0.1,1.5,6.6] → [-0.1,1.05,-0.5]`, fov 42.
- **Temuan timing:** zoom memakai `interpolate(local,[8,88],[0,1])` pada shot 120f → wide hold cuma 0.27 dtk; di t=1 dtk sudah setengah zoom. Pullback final `[0,112]` → hold wide penuh cuma 8f; di t=19 dtk (frame 570) Kairo masih di tepi. Keputusan: diterima untuk demo; rekomendasi perbaikan ada di L-027/L-028.
- **Bukti:** still OfficeDemo frame 5, 55, 100, 220, 340, 460, 480, 540, 595; ekstrak mp4 t=1 dtk & t=19 dtk.
- **Keputusan:** Nilai final tersimpan di `src/episodes/demoOffice.ts` (L-021 s/d L-029).

### Eksperimen 2.7 — Render draft & verifikasi
- **Perintah:** `npx remotion render src/index.ts OfficeDemo out/demo-office.mp4 --scale=0.5 --crf=28`
- **Output:** `out/demo-office.mp4`, 540x960, h264, yuv420p, 30/1 fps, 600 frame, 20.0 dtk, 1.0 MB.
- **Verifikasi:** `ffprobe` + `ffmpeg -ss` ekstrak frame 1/4/7/10/13/19 dtk ke `/tmp/opencode/democek/`, dibaca dengan tool read.
- **Catatan:** `npx remotion render ... out/cek-[frame].jpg` gagal (dianggap direktori berekstensi); pakai direktori output `/out/cek-demo` atau `remotion still` per frame (L-004).
- **Keputusan:** Draft diterima user; commit `f4db2ae` di-push ke `origin main`.

## Sesi 04 — Headshot netral 4 karakter (2026-12-23)

- **Tujuan:** menyediakan 4 gambar headshot netral (1080x1080) sebagai acuan tuning rig wajah, karena pengguna menilai rig wajah di demo belum pas.
- **Perubahan:** komposisi `Headshot` (`src/scenes/HeadshotScene.tsx`, didaftarkan di Root): kamera frontal `[0,1.63,2.5]` lookAt `[0,1.64,0]` fov 24, pose `idle`, ekspresi `neutral` + override `{autoBlink:false, blink:0, lookX:0, lookY:0}`, latar `#E8EDF3`; `--props='{"characterId":"charN"}'` memilih karakter.
- **Output:** `out/headshots/kenz.png` (char1), `kasya.png` (char2), `kairo.png` (char3), `rian.png` (char4); 1080x1080 PNG, diabaikan git.
- **Observasi baseline:** Kenz hanya 1 mata merah terlihat (sisi lain tertutup poni); Rian mata biru kanan layar besar, mata kiri sebagian tertutup poni; Kairo & Kasya kedua mata tampak dengan poni menutupi bagian atas; semua mulut netral garis tipis; alis kurang/tidak terlihat. Area tuning menunggu arahan pengguna.
- **Keputusan:** komposisi dipertahankan sebagai alat QA (L-037, L-038).

### Eksperimen 4.1 — Tuning FaceConfig sesuai baris pixel skin 64x64
- **Masalah:** Mata default 3.2x3.2 (Kasya/Kairo) dan 2.6x2.6 (Rian) dinilai terlalu besar; mata Kenz di eyeY 3.55 terlalu tinggi; bibir netral semua karakter terlalu tinggi.
- **Perubahan:** Semua mata default jadi 2x2 px (Kenz tetap 2x1) di `characters.ts`: Kenz `eyeY 1.5` (baris pixel ke-2 dari bawah) `mouthY 0.8`; Kasya `eyeY 2.9` `mouthY 0.8`; Kairo & Rian `eyeY 3.1` `mouthY 0.95` (atas pixel baris pertama dari bawah). Preset `'shock'` di `expressions.ts` diperbesar dari 1.24x1.35 ke 1.5x1.9 agar mata kaget ~3x3.8 px.
- **Bukti:** `npm run typecheck` lolos; 4 headshot dirender ulang ke `out/headshots/`. Hasil: Kenz kedua mata merah (2x1) kini terlihat di baris bawah, alis di atasnya, bibir tepat di atas dagu; Kasya mata 2x2 lebih rendah, mata kanan layar tertutup sebagian poni (desain skin), bibir lebih bawah; Kairo mata 2x2 cokelat + shine, bibir bawah; Rian mata 2x2 biru, mata kiri sebagian tertutup poni, bibir bawah.
- **Keputusan:** Standar mata dasar 2x2 px; ukuran besar hanya lewat preset shock/override (L-039). L-015 & L-016 ditandai superseded.

### Eksperimen 4.2 — Penyesuaian akhir eyeY
- **Perubahan:** Kasya `eyeY 2.9 -> 1.9` (turun 1 px), Kenz `1.5 -> 2.0` (naik 0.5 px), Rian `3.1 -> 2.6` (turun 0.5 px); Kairo tetap `3.1`.
- **Bukti:** 4 headshot dirender ulang ke `out/headshots/`.
- **Keputusan:** Nilai final eyeY: Kenz 2.0, Kasya 1.9, Kairo 3.1, Rian 2.6 (L-040).

## Ide eksperimen berikutnya (belum dicoba)

- Wide shot group di 9:16 dengan komposisi bertingkat (2 baris/depth) agar karakter lebih besar daripada berjajar horizontal.
- `--scale=0.75` vs `0.5` untuk kualitas draft; ukur waktu render di laptop ini.
- Perbaikan hold wide (L-027/L-028): shot zoom `[18, 92]`, shot final pullback `[0, 90]` pada 120f.
- Kontras mata Kasya: outline pupil atau `pupilScale` lebih besar.
- Render full 1080x1920 `OfficeDemo` dan catat durasi/waktu render.
- Environment tambahan (`cozyRoom`, `cityStreet`, `forestLowPoly`) dan reuse pola `DemoOfficeBackdrop`.
