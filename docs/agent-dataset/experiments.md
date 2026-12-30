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

### Eksperimen 5.1 — Riset & redesain transisi kamera OfficeDemo (9:16)
- **Hipotesis:** Mengganti pola "reset ke wide lalu zoom-in" di setiap perpindahan karakter dengan hard cut + slow push akan menghilangkan rasa repetitif dan terasa lebih seperti sinematik vertikal.
- **Riset:** tvly search (websearch 402) tentang framing vertikal 9:16, camera angles, continuity editing. Temuan: subjek 60-75% frame, mata sepertiga atas, bottom 20-25% untuk UI, satu subjek per shot, eye-level untuk dialog, low-angle untuk kaget, hard cut/shot-reverse-shot, hindari wide jauh statis.
- **Perubahan:** `demoOffice.ts` memakai `DemoShot { cameraFrom, cameraTo, moveStart, moveEnd, easing }` + helper `pushIn`; shot 1 (Rian) WIDE->zoom inOutCubic [12,80]; shot 2-4 (Kenz, Kairo, Kasya) hard cut ke framing baru + pushIn linear 4-4.5%; shot 5 pullback KASYA_END->WIDE inOutCubic [0,100]. Framing baru: Rian medium dekat meja, Kenz medium OTS, Kairo full body low-angle, Kasya medium lutut ke atas.
- **Bukti:** typecheck lolos; still `out/camtest/` frame 5/100/130/200/250/340/380/460/500/540/590: awal wide semua karakter, zoom Rian menampilkan wajah lelah + laptop, cut Kenz 2 mata merah + OTS, Kairo kaget full body, Kasya blush/lirikan jelas, akhir pullback ke wide semua karakter.
- **Keputusan:** Dipakai; aturan ditulis di `docs/02-storytelling-hooks-pacing.md` & playbook; pelajaran L-041, L-042. Render video final draft 0.75 ke `out/demo-office.mp4`.

## Sesi 06 — Riset konten Gen Z, hooks, humor & format (2026-12-23)

- **Tujuan:** memperbanyak data konten (bukan hanya teknis) agar video tidak sekadar benar secara render, tetapi juga lucu, spontan, tak terduga, dan cocok untuk audiens Gen Z di Reels/TikTok/Shorts.
- **Metode:** `websearch` gagal HTTP 402 → pakai `tvly search --depth advanced --max-results 5-6 --json -o /tmp/opencode/genz-research/<nama>.json` untuk 19 query (hook/retensi, humor Gen Z, absurd/brainrot, pacing, caption/overlay, slang Indonesia 2026, komedi/timing, SFX, loop, POV/skit, series/cliffhanger, autentik Gen Z, algoritma 2026, Minecraft animation shorts). Digest diambil via Python (title/url/content), angka blog ditandai sebagai estimasi.
- **Temuan kunci:** hook mulai <0,5 dtk, inti <3 dtk (hook boleh 3–5 dtk); humor Gen Z absurd/deadpan/relatable/meta; perubahan visual 1,5–2 dtk tapi payoff hold 3–4 dtk; timing jeda 0,3–0,8 dtk setelah punchline + SFX 0,2–0,5 dtk setelah beat; 62–85% ditonton tanpa suara → caption adalah konten utama; lowercase + 2–5 kata; narasi non-baku dengan filler & tag TTS; loop/seri/cliffhanger; sinyal algoritma 2026 watch time + completion + share/save.
- **Output:** laporan `docs/07-riset-konten-hooks-genz.md` (13 bagian, 15 aturan ringkas, 7 formula hook, tabel mekanika komedi, template 20 dtk, tabel slang, tabel gag kit, 12 bank premis, daftar 25+ sumber); 28 pelajaran baru L-043..L-070 (total 70); playbook bagian 12–17; checklist QA konten; kategori validator baru; tautan di AGENTS.md & docs/02.
- **Keputusan:** dataset konten siap dipakai sebagai acuan sebelum menulis skit/caption/narasi. Validasi: `Dataset valid: 70 pelajaran`.
- **Eksperimen berikutnya yang diusulkan (belum dirender):** (1) A/B 3 varian hook 2 dtk untuk premis sama; (2) helper `src/assets/gags.ts` deterministik (snap zoom/freeze/squash/caption pop/shake) diuji di OfficeDemo; (3) bandingkan shot dengan vs tanpa hold 0,5–0,8 dtk setelah punchline; (4) uji caption lowercase 2–5 kata vs kalimat panjang; (5) sambungkan akhir EP01 ke frame 0 untuk loop; (6) naskah 20 dtk format friend banter + tag TTS ekspresif.

## Sesi 07 — Riset konten bahasa Inggris & audiens global (2026-12-23)

- **Tujuan:** memperluas dataset konten agar proyek tidak terbatas audiens Indonesia; siap membuat varian berbahasa Inggris yang mudah dipahami audiens global.
- **Metode:** `tvly search --depth advanced --max-results 5 --json -o /tmp/opencode/genz-en/<nama>.json`: 8 query berhasil (slang_en, hooks_en, caption_en, humor_en, pov_en, meme_en, global, tts_en); 4 query susulan (bilingual, culture, trend_en, safety_en) gagal karena `hourly_cap_reached` (kuota keyless Tvly) — dicatat sebagai keterbatasan.
- **Temuan kunci:** visual/absurd humor lintas bahasa; 65% watch time YouTube dari luar AS; translation != localization; hook Inggris 2 detik pertama paling menentukan (63% CTR tertinggi hook <3 dtk), formula contrarian & result-first; komedi AS direct vs UK dry/ironis, "unc humour" 2026; slang Inggris (no cap, delulu, aura, rizz, sus, NPC, cooked, W/L, crash out, not me, it's giving, ate, slay, deadass; brainrot "6-7"/skibidi) berasal dari AAVE/ballroom/fandom/gaming dan cepat berubah; caption 1–2 baris <40 karakter, karaoke word-level, baris frame 0 = ucapan; TTS Gemini 3.1 Flash/Studio: 2.000+ voice, multi-speaker, 130 bahasa, Style field vs inline tags, teks verbatim; Virlo: 25,1% dari 2.101 skit mengalahkan performa akun ≥2x, median 62.300 views.
- **Output:** laporan `docs/08-riset-konten-english-global.md` (11 bagian, tabel keputusan bahasa, 8 formula hook Inggris, tabel slang, tabel perbedaan humor AS/UK, tabel style TTS per karakter, bank premis Inggris); 18 pelajaran baru L-071..L-088 (total 88); kategori validator baru `localization`; playbook bagian 18; checklist QA lokalisasi; README/AGENTS/docs/02/docs/07 diperbarui.
- **Keputusan:** jadikan visual+timing bahasa-agnostik; simpan teks/VO per locale; Inggris global sederhana sebagai kandidat utama, varian Indonesia untuk ide terbukti; jangan commit/push kecuali diminta. Validasi: `Dataset valid: 88 pelajaran`, `npm run typecheck` lolos.
- **Eksperimen berikutnya yang diusulkan (belum dirender):** (1) varian Inggris dari skit OfficeDemo yang sama (scene/timing identik, VO+caption Inggris); (2) casting 4 voice Inggris (General American vs British); (3) A/B hook contrarian vs POV vs forbidden untuk premis tombol merah; (4) uji caption Inggris 2–5 kata vs kalimat penuh di layar HP; (5) adaptasi 3 premis lokal ke konteks global; (6) prototipe `textByLocale` di `demoOffice.ts` untuk bilingual.

## Sesi 08 — Lab aset: 3 environment, 10 props, 6 pose baru (2026-12-23)

- **Tujuan:** memperbanyak & mengeksplorasi aset visual (environment baru, props baru, pose/animasi baru) serta mengecek aset existing, dengan hasil export gambar yang bisa diperiksa.
- **Yang dibuat:** `src/assets/environments/extra.ts` (cozyRoom, nightStreet, cafe); `src/assets/props/extraProps.ts` (redButton, pizzaBox, phone, wallClock, floorLamp, neonSign, cardboardBox, coffeeMachine, bed, sofa); 6 pose baru di `src/assets/hero.ts` (slump, facepalm, think, point, cheer, panic); `src/scenes/ExperimentLabScene.tsx` + komposisi `EnvLab`, `PropLab`, `PoseLab` di `src/Root.tsx`. Katalog lengkap: `docs/09-lab-aset-visual.md`.
- **Metode:** render 12 still awal (`--scale=0.5`, background batch ~6 menit) → periksa contact sheet ffmpeg (`sheet-env.jpg`, `sheet-prop.jpg`, `sheet-pose.jpg`) dan `existing-shortscene.jpeg`.
- **Temuan iterasi 1 (gagal/terbatas):**
  1. Semua pose baru tampak netral karena pose diterapkan di `useEffect` dan still headless menangkap sebelum effect jalan → pindahkan `applyHeroPose`/`applyFaceExpression` ke body komponen (sinkron) seperti `DemoCast`; berhasil (L-089).
  2. nightStreet terlalu gelap (ambient 0.4, hanya rim neon) → ambient 0.8 + directional `#BFDBFE` 0.9 + fill pointLight depan `#C7D2FE` 18; karakter terbaca.
  3. cozyRoom: lampu lantai di depan subjek menutupi wajah → geser ke (1.05, 0, 0.55), karakter ke (-0.35, 0, 0.2); ambient 0.75.
  4. Prop small saling menutupi (tombol/piza di belakang kardus) → susun 2 baris (belakang: phone, cardboard, coffee machine; depan: redButton, pizza), kamera [0,1.55,5.8] fov 44; semua 5 terbaca.
  5. Pose point lurus kamera tidak terbaca (foreshortening), facepalm/think tangan melayang → point diagonal `(-1.1,0,-0.8)` + `head.y=-0.25`; facepalm `(-2.0,0,0.6)` elbow -1.5; think `(-0.95,0,0.7)` elbow -1.75, left arm `z=-0.32`. Render ulang 3 pose → terbaca.
- **Hasil akhir (dinilai dari gambar):**
  - Environment: **cafe** paling kaya & rapi; **cozyRoom** hangat dan jelas setelah lampu digeser (tempat tidur, jendela malam, jam, poster, string light, meja+piza); **nightStreet** cukup moody tetapi neon kanan di luar frame & skyline tertutup dinding belakang (perlu perbaikan bila dipakai final).
  - Props: `small` (tombol merah, piza, ponsel, kardus, mesin kopi) dan `furniture` (tempat tidur, sofa ungu, lampu lantai, jam, neon) semua terbaca, skala konsisten.
  - Pose: `slump` (Rian ambruk di meja, terbaca jelas dari kamera 3/4), `facepalm` (Kenz menutup dahi), `think` (Kasya tangan ke dagu), `point` (Kairo diagonal), `cheer` (kedua tangan V), `panic` (tangan mengibas + kaki jalan) semuanya terbaca.
  - Existing: `ShortScene` frame 30 tetap normal (voxel, Kasya blush, caption "JANGAN PENCET ITU!"); 11 still OfficeDemo lama di `out/camtest/` tetap valid.
- **Output docs/dataset:** `docs/09-lab-aset-visual.md` (katalog + perintah render + contact sheet); 8 pelajaran baru L-089..L-096 (total 96); playbook bagian 19; checklist QA lab; README sesi 08; AGENTS tautan docs/09.
- **Keputusan:** aset disimpan sebagai library siap pakai (belum dipakai di episode produksi); perbaikan berikutnya untuk nightStreet (reposisi neon & skyline) dan mengganti `sheet` statis menjadi uji animasi/video pendek bila diperlukan. Validasi: `npm run validate:dataset` & `npm run typecheck` lolos.

## Sesi 09 — Review skill lokal, instal skill resmi & memori agen (2026-12-23)

- **Tujuan:** menindaklanjuti permintaan user untuk meninjau semua skill di `.agents/skills`, memanfaatkan yang relevan untuk data tambahan/memori agen, dan memasang skill lain yang bagus.
- **Review 15 gaya lokal (16 folder, alias zach-3d-films):** semuanya dari `artemnovitckii/claude-animation-skills` (MIT, v1.2.0, pipeline HyperFrames + GSAP/three.js + Playwright + Python `build.py`), bukan Remotion. Relevansi tinggi: `anthropic` (locked-horizon match cut, dunia GLSL prosedural), `vox` (paper-collage explainer), `minecraft` (build-by-block deterministik); sedang: `low-poly`, `ps2`, `sims`, `roblox`, `stick-figure`, `zach-d-films`, `map-route`, `breakdown`, `kurzgesagt`; rendah–sedang: `graph`, `dan-koe`, `minimalistic-graphics`. Keputusan: **referensi storyboard/taste saja**, tidak menjalankan `build.py`/`install.sh` (akan menarik Playwright/voice ~1 GB dan melanggar aturan hemat).
- **Pencarian & instal skill tambahan:** `npx skills find remotion|three.js|motion graphics|ffmpeg|text-to-speech`; verifikasi owner resmi/terpercaya + install count + repo. Terpasang proyek (`-p -y`, tercatat di `skills-lock.json` 22 entri):
  - `npx remotion skills add` → 14 skill resmi `remotion-dev/skills` v4.0.551 (router `remotion-best-practices`, create, markup, render, captions, docs, elements, interactivity, license, maps, multimedia, saas, studio, upgrade).
  - `cloudai-x/threejs-skills` (MIT, r188) → 6 skill: performance, lighting, shaders, animation, react-three-fiber, fundamentals (audit Safe, 0 alert).
  - `digitalsamba/agent-video-toolkit` (MIT) → `ffmpeg` + `video-design` (hanya Markdown; scanner Snyk flag Critical/Medium tetapi tidak ada executable; rujukan `tools/qc.py`/`contact_sheet.py` tidak ikut ada). `video-toolkit` di-skip karena YAML rusak; `remotion-best-practices` dari repo itu tidak dipasang agar tidak bentrok dengan router resmi.
- **Temuan teknis untuk proyek:** `remotion-markup/3d.md` mengonfirmasi pola `<ThreeCanvas>` + `useCurrentFrame()` tanpa `useFrame`; referensi resmi ada di subfolder bersarang `.agents/skills/remotion-best-practices/remotion-*/`. `threejs-performance`/`threejs-react-three-fiber`: `<primitive>` tidak auto-dispose, `material.dispose()` tidak membuang texture, `Object3D.dispose()` tidak traverse, baca `renderer.info` **setelah** render, transparan + `DoubleSide` dua draw call. Override proyek tetap: deterministik dari frame, tanpa shadow map berat/post-processing/motion-blur, `gl={{antialias:false,powerPreference:'low-power'}}`.
- **Prinsip yang diadaptasi:** dari `video-design` — 2–4 act, bidang warna hard cut saat narasi berubah, satu aksen data, tanpa gradient/glow/bayangan dekoratif, satu hal dominan per scene, skala tipe 1080p (display 200–260, figure 112–132, title 64–72, label 32–36, note 28, floor HP 28), grafik flat ≤15%; dari `stick-figure`/`zach-d-films` — script explainer 70–90 kata/30 dtk (~2,5 kata/detik), hook "If you…" → keyakinan umum → "But" twist → contoh → mekanisme → payoff, shot 2–4 dtk; dari skill lokal — 9 ide backlog di tabel docs/10 bagian 4 (locked-horizon, paper-collage, build-by-block, cutaway HUD, exploded view, route map, one-number graph, HUD game/pose, explainer script) — **belum diimplementasikan**.
- **Memori agen:** dibuat `skills/animasi-3d-shorts/SKILL.md` (di-track git) berisi urutan baca, aturan paling sering dilanggar, peta proyek, perintah hemat waktu, daftar skill terpasang, kewajiban update dataset; symlink lokal `.agents/skills/animasi-3d-shorts -> ../../skills/animasi-3d-shorts` (`.agents/` gitignored).
- **Output docs/dataset:** `docs/10-skill-review.md` (peta 15 gaya, provenance & isi skill terpasang, override aturan proyek, backlog 9 ide, perawatan, sumber); 8 pelajaran baru L-097..L-104 (total 104); playbook bagian 20; checklist QA 4e; README tabel + sesi 09; AGENTS menautkan docs/10 + skill memori; docs/01 memperbarui daftar Tools & Skill Pendamping.
- **Keputusan:** skill lokal tetap referensi; skill resmi Remotion/Three.js/ffmpeg/video-design dipakai sebagai rujukan saat menulis scene/render; belum ada ide backlog yang dirender di sesi ini. Tidak commit/push (belum diminta). Batasan: `video-design` merujuk tool yang tidak terpasang (pakai prinsip saja); `ffmpeg` skill ada flag scanner tapi Markdown-only; 4 query riset Tvly sesi 07 masih belum terisi.

## Sesi 10 — Perbaikan nightStreet & ekspor foto/video LabReel (2026-12-23)

- **Tujuan:** menindaklanjuti izin user untuk commit lalu melanjutkan eksperimen ekspor (foto/video) yang bermanfaat; sekaligus memperbaiki known issue `nightStreet`.
- **Perbaikan nightStreet (`extra.ts`):** dinding belakang solid di z=-4.2 dihapus (sebelumnya menutupi skyline), disisakan dinding samping; skyline dipindah ke z=-5.8 dengan 3 warna gedung + jendela menyala deterministik; neon pink/cyan ke (1.35,2.75,-4.35) dan lime/kuning ke (-1.45,2.95,-4.35) scale .95 menghadap kamera (sebelumnya x=2.56 di luar FOV horizontal 9:16); ditambah 3 plane refleksi neon transparan tipis di aspal. Dicek lewat `EnvLab` (`out/lab/env-nightStreet.jpeg`, 28,3 dtk) dan `LabReel` shot 4: kedua neon masuk frame, skyline + jendela terbaca, karakter tetap jelas; `out/lab/sheet-env.jpg` diperbarui.
- **Mini-reel `LabReel` (`src/scenes/LabReelScene.tsx`, 300f = 10 dtk, 5 shot x 60f):** memakai aset lab tanpa menyentuh EP01/OfficeDemo.
  1. `JAM 2 PAGI.` — Kasya (`shy`/`blush`) di cozyRoom.
  2. `IDE BELUM SELESAI.` — Kenz (`think`) di cafe.
  3. `JANGAN PENCET ITU!` — Kairo (`point`/`shock`) di studioButton (tombol merah).
  4. `KENAPA DIPENCET?!` — Kairo (`panic`/`shock`) di nightStreet yang sudah diperbaiki.
  5. `KANTOR NUNGGU.` — Rian (`slump`/`sad`) di studioDesk (meja, mug, kursi ungu).
  Semua pose/face diterapkan sinkron per `localFrame`; rig dimuat sekali via `useReelRigs` (delayRender/continueRender/cancelRender); world di-dispose saat ganti shot; caption memakai `Captions` placement bottom; kamera push-in halus `Easing.out(cubic)`.
- **Ekspor yang dilakukan:**
  - Multi-frame checkpoint scale .5: `npx remotion render src/index.ts LabReel out/reel-check --frames=20,80,140,200,260 --image-format=jpeg --scale=0.5` → ~41 dtk, 5 file `element-020.jpeg` dst; semua shot terbaca.
  - **Video draft:** `npx remotion render src/index.ts LabReel out/lab-reel-draft.mp4 --scale=0.5 --crf=28` → **3m17s**, **361,9 KB**, H.264, 540x960, 30fps, yuv420p, 300 frame, 10,0 dtk. ffprobe lolos. Warning `THREE.Clock deprecated` berasal dari internal R3F/three (bukan kode proyek).
  - **Contact sheet:** `out/lab-reel/sheet-draft.jpg` (frame 15/75/135/195/255) dan `out/lab-reel/sheet-cuts.jpg` (59/60/119/120/239/240/299) — hard cut dan caption pop bersih, tidak ada sisa frame sebelumnya.
  - **Foto full 1080x1920:** `npx remotion render src/index.ts LabReel out/lab-reel/full --frames=20,80,140,200,260 --image-format=jpeg` → **36,7 dtk**, 5 JPEG master `element-020/080/140/200/260.jpeg` (66–94 KB); sudah dicek 1080x1920 dan dilihat langsung.
- **Temuan:** FOV horizontal portrait sempit (L-105); benchmark ekspor (L-106); pola multi-shot hemat (L-107). `THREE.Clock` warning tidak mengganggu output.
- **Keputusan:** `LabReel` disimpan sebagai komposisi lab siap pakai (bukan episode produksi); `nightStreet` dinyatakan siap dipakai; ekspor berikutnya ide `--scale=0.75` vs `0.5` untuk draft dan render final 1080x1920 LabReel bila diperlukan.
- **Output docs/dataset:** `docs/09-lab-aset-visual.md` (status nightStreet + bagian 7 LabReel & ekspor), pelajaran L-105..L-107 (total 107), playbook bagian 10 & 21, checklist 4f, README sesi 10, AGENTS, `skills/animasi-3d-shorts/SKILL.md`. Validasi `npm run validate:dataset` & `npm run typecheck` lolos.

## Sesi 11 — LabAct: skit interaksi 2 karakter di kafe (2026-12-23)

- **Tujuan:** permintaan user "buat eksperimen lagi ... seperti animasi sebagaimana seharusnya, seperti para karakter berinteraksi, bereaksi, bercakap". Membuat skit pendek 15 detik dengan 2 karakter di satu set, dialog bolak-balik, reaksi kaget/malu/senang, kamera cut, dan caption.
- **Konsep cerita (6 shot x 75f = 450f, 15 dtk):** Kenz (kiri, char1) & Kasya (kanan, char2) berdiri berhadapan di cafe (pos Kenz [-0.55,0,0.45] rotY .85, Kasya [0.55,0,0.5] rotY -.85):
  1. Wide two-shot (0-75f): Kenz `shy` + face `talk` (gugup, blush, keringat) — "KASYA, AKU MAU NGOMONG."; Kasya `idle` + `happy` mengangguk mendengar.
  2. MCU Kenz (75-150f): `shy` + `talk` blush .42, sweat — "AKU SUKA SAMA KAMU."
  3. MCU Kasya (150-225f): beat 0-14f `startled` + `shock` (mata besar, keringat); mulai 14f `shy` + `talk` blush .78 — caption offset 8f "AKU JUGA SUKA SAMA KAMU."
  4. MCU/medium Kenz (225-300f): beat 0-14f `cheer` + `happy`; mulai 14f `talk` + `happy` — caption offset 9f "SERIUS?! AKU SENANG BANGET!"
  5. MCU Kasya (300-375f): beat 0-10f `idle` + `smug`; mulai 10f `talk` + half-lid/blush tipis (blink .28, browTilt -.2) — caption offset 5f "TAPI BILL-NYA, KAMU YANG BAYAR."
  6. Wide two-shot (375-450f): Kenz `shock` + `shock` (kedua tangan naik), Kasya `shy` + `happy` blush .55 — "LAH, KOK AKU?!"
- **Implementasi (`src/scenes/LabActScene.tsx`, komposisi `LabAct` di Root):** `ActorBeat[]` per aktor dengan `from` local frame, pose, face, faceOverrides, head (x/y/z + nod/sway sin); `getActiveBeat` memilih beat aktif; `applyBeat` memanggil `applyHeroPose` + `applyFaceExpression` sinkron saat render; cafe dimuat sekali via `useMemo` + dispose; rig char1 & char2 dimuat sekali via `useActRigs` (delayRender/continueRender/cancelRender); kamera push-in per shot; `Captions` bottom dengan badge KENZ (#FCA5A5) / KASYA (#F9A8D4). Tidak menyentuh EP01/OfficeDemo/ShortScene.
- **Iterasi visual (gagal → perbaikan):**
  - Checkpoint pertama 9 frame scale .5 (`out/act-check/sheet.jpg`): MCU terlalu dekat (fov 34, d≈2,1) → puncak rambut terpotong, pose cheer memotong tangan, pose `think` Kasya menutupi wajah dengan lengan; aktor off-camera pose `talk` (Kenz di shot 5) lengannya masuk foreground MCU Kasya. Perbaikan: MCU fov 36 d≈2,8–3,0 (kamera [±1.72,1.45,2.48]→[±1.55,1.43,2.24], lookAt [∓.5,1.36,.45/.5]); shot cheer kamera [2.68,1.58,3.38]→[2.0,1.48,2.68]; Kasya twist pakai `idle`/`talk` + face smug/talk (bukan `think`); Kenz off-camera shot 5 `idle`.
  - Checkpoint kedua (`out/act-check2/sheet.jpg`): framing membaik, tetapi beat kaget Kasya (frame 153) tampak tanpa mata. Penyebab: preset `shock` eyeScale 1.5x1.9 pada eyeY 1.9 (Kasya) membuat mata melebar masuk poni tebal; head.x positif menutup makin parah. Perbaikan (`out/act-check4/element-153.jpeg`): overrides eyeScaleX 1.22, eyeScaleY 1.18, pupilScale .55, browY .22, mouthScale 0.75x1.9, sweat true, autoBlink false + head x -0.04.
  - `out/lab-act/full/element-228.jpeg` dicek full-res: pose cheer Kenz terbaca, Kasya di foreground kanan sebagai over-shoulder; caption 2 baris aman di safe zone.
- **Ekspor:**
  - Checkpoint scale .5 9 frame beberapa kali (iterasi).
  - Master full 1080x1920: `npx remotion render src/index.ts LabAct out/lab-act/full --frames=35,110,153,180,228,255,303,340,420 --image-format=jpeg` → 9 JPEG (1080x1920); sheet `out/lab-act/sheet-full.jpg`.
  - Draft video: `npx remotion render src/index.ts LabAct out/lab-act-draft.mp4 --scale=0.5 --crf=28` → **7m01,8 dtk**, **842,1 KB**, H.264, 540x960, yuv420p, 30fps, 450 frame, 15,0 dtk. ffprobe lolos.
  - Contact sheet draft `out/lab-act/sheet-draft.jpg` (frame 20/90/153/190/228/260/303/345/420) dan cek cut `out/lab-act/sheet-cuts.jpg` (74/75, 149/150, 224/225, 299/300, 374/375): caption pop & pergantian shot bersih.
- **Temuan:** L-108 (framing MCU & pose), L-109 (shock Kasya vs poni), L-110 (ActorBeat), L-111 (benchmark 450f = 7m02s draft).
- **Keputusan:** `LabAct` disimpan sebagai komposisi lab/contekan skit interaksi; belum jadi episode produksi final (belum ada VO/audio). Kandidat langkah berikut: tambah audio VO/SFX, coba `--scale=0.75` untuk kualitas draft, render final 1080x1920 bila diminta.
- **Output docs/dataset:** `docs/09-lab-aset-visual.md` bagian 8, pelajaran L-108..L-111 (total 111), playbook bagian 10 & 22, checklist 4g, README sesi 11, AGENTS, `skills/animasi-3d-shorts/SKILL.md`. Validasi `npm run validate:dataset` & `npm run typecheck` lolos.

## Sesi 12 — LabAct + VO Gemini TTS (2026-12-23)

- **Tujuan:** permintaan user agar `LabAct` punya voiceover; user generate sendiri lewat Google AI Studio Speech Playground (Gemini TTS) dan menaruh hasil `.wav` di `public/voiceover-labact.wav`.
- **Audio:** `public/voiceover-labact.wav` — PCM s16le, 24kHz mono, 1.111.244 byte, **23,15 dtk** (wav dipertahankan, tidak dikonversi). Naskah dari `docs/03` (tag `<gasp>`, `<chuckle>`, `<short pause>`, `<long pause>`, `<cheer>`).
- **Peta timing ucapan** (ffmpeg `silencedetect=noise=-35dB:d=0.12` + RMS envelope 20ms, frame 30fps):
  - L1 Kenz "Kasya, aku mau ngomong.": 0,40–0,79 "Kasya,"; 1,57–2,44 "aku mau ngomong."
  - L2 Kenz "Aku suka sama kamu.": 3,26–4,04; 4,32–4,47; 5,56–6,44 (jeda panjang 6,44–8,14).
  - L3 Kasya: `<gasp>` 8,16–8,36; pulse 8,80–9,00; "juga suka sama kamu" 9,58–10,78.
  - L4 Kenz: `<cheer>` 11,52–11,72; "Serius?!" 11,82–13,00; "Aku senang banget!" 13,34–14,57.
  - L5 Kasya: `<chuckle>` 15,74–15,95 & 16,34–16,56; "Tapi" 16,84–17,24; "bill-nya," 17,70–18,46; "kamu" 18,68–19,44; "yang" 19,84–20,02; "bayar." 20,28–21,02.
  - L6 Kenz: `<gasp>` 21,72–21,92; "Lah," 22,10–22,30; "kok aku?!" 22,60–23,12; tail hening sampai 23,15.
- **Implementasi (`src/scenes/LabActScene.tsx`):**
  - Durasi 450f → **720f (24,0 dtk)**; 6 shot mengikuti ucapan: `confess-setup` 0–90, `confess` 90–240 (150f), `reaction` 240–342 (102f), `overjoyed` 342–465 (123f), `twist` 465–645 (180f), `punchline` 645–720 (75f). `SHOT_STARTS` kumulatif; `ActShot.frames` + `captionStart`/`captionEnd`; `ActCamera` interpolasi `[0, shot.frames]`.
  - `<Audio src={staticFile('voiceover-labact.wav')} />` di root scene (mulai frame 0). Caption global: 8–88, 94–197, 260–330, 352–440, 501–633, 661–701 (ada gap di jeda panjang/menunggu; caption muncul dekat awal ucapan).
  - Beat `ActorBeat[]` dipecah per segmen ucapan (detail L-113): Kenz talk hanya saat 3,26–4,04 & 5,56–6,44 di shot1; Kasya shock 0–12f lalu blush/talk; Kenz cheer 0–11f lalu talk; Kasya chuckle 6–34f lalu smug/talk per kata + smirk di akhir; Kenz shock gasp 5–14f lalu shock+talk dengan mata kaget; `talk` tidak aktif di jeda.
  - Kamera sama seperti L-108 (wide fov 45, MCU fov 36, shot cheer medium) tetapi durasi push-in mengikuti panjang shot.
- **Checkpoint visual (scale .5, 12 frame):** `out/act-vo-check/element-040/118/190/245/300/348/400/471/560/620/665/690.jpeg` + `sheet.jpg` 4x3 — semua beat terbaca, framing aman, caption 1–2 baris di safe zone.
- **Ekspor:**
  - Master 10 keyframe full 1080x1920: `npx remotion render src/index.ts LabAct out/lab-act-vo/full --frames=40,118,190,245,300,348,400,471,560,690 --image-format=jpeg`; sheet `out/lab-act-vo/sheet-full.jpg` 5x2.
  - Draft: `npx remotion render src/index.ts LabAct out/lab-act-vo-draft.mp4 --scale=0.5 --crf=28` → **10m26,5 dtk**, **2,2 MB (2.208.766 byte)**, 540x960 H.264 yuv420p 30fps 720f 24,0 dtk + audio AAC 48kHz stereo. Log `out/lab-act-vo/render.log`.
  - Contact sheet draft `out/lab-act-vo/sheet-draft.jpg`; cek cut `out/lab-act-vo/sheet-cuts.jpg` (frame 89/90, 239/240, 341/342, 464/465, 644/645).
- **Temuan:** L-112 (timing VO/wav & shot boundary), L-113 (lip-sync talk per segmen), L-114 (benchmark 720f + audio).
- **Keputusan:** `LabAct` kini punya VO lengkap (visual + audio). Belum ada SFX/musik latar; kandidat berikut: tambah SFX ringan, coba `--scale=0.75` untuk draft, atau render final 1080x1920.
- **Output docs/dataset:** `docs/09-lab-aset-visual.md` bagian 8, pelajaran L-112..L-114 (total 114), playbook bagian 23, checklist 4h, README sesi 12, AGENTS, `skills/animasi-3d-shorts/SKILL.md`. Validasi `npm run validate:dataset` & `npm run typecheck` lolos.

## Sesi 13 — Setup STT lokal whisper.cpp (id + en) untuk sinkronisasi VO (2026-12-23)

- **Latar:** setelah `LabAct` + VO disetujui user, user menanyakan soal STT lokal dan mengizinkan setup agar mendukung Bahasa Indonesia dan Inggris.
- **Setup:** build `whisper.cpp` dari source ke `~/.local/share/whisper.cpp/src` (cmake Release, target `whisper-cli`), symlink ke `~/.local/bin/whisper-cli`. Model multilingual di `~/.local/share/whisper.cpp/models/`: `ggml-small-q5_1.bin` (181 MB, default) dan `ggml-base-q5_1.bin` (57 MB, cepat).
- **Wrapper repo:** `scripts/vo-stt.sh` (ffmpeg → 16kHz mono → whisper-cli `-ml 1 -oj` → `scripts/format-vo-stt.mjs`) menghasilkan `out/vo-stt/<nama>.txt`, `.words.json` (word + `startFrame`/`endFrame` 30fps), dan `.log`; opsi `--lang auto|id|en`, `--model small|base`, `--out-dir`.
- **Uji LabAct:** `small` memetakan kalimat inti dengan benar (kalimat "Kasya, aku mau ngomong", "Aku suka sama kamu", "Aku juga suka sama kamu", "Serius? Aku senang banget", "Tapi bill-nya kamu yang bayar", "Kok aku?") dalam **3m05s** untuk audio 23,15 dtk; `base` hanya **51s** tetapi salah dengar parah ("Kakaknya, aku mau mau mau", "Kau aku?") sehingga hanya untuk cek kasar.
- **Uji bahasa Inggris:** wrapper `scripts/vo-stt.sh /tmp/opencode/test-en.wav --lang auto --model base` pada klip espeak-ng "Wait, you're telling me I have to pay the bill? No way!" → bahasa terdeteksi `en`, 12 kata bertimestamp tepat (`Wait,` 0,00–0,41 dtk … `way!` 3,24–3,72 dtk), `startFrame`/`endFrame` 30fps benar. Model `small` juga diuji: `-l auto` mendeteksi `en` (p=0,97) dan transkrip 12 kata benar (`Wait,` 0,00–0,63 dtk … `way!` 3,22–3,72 dtk), waktu ~5 mnt untuk klip pendek (encode 30 dtk penuh).
- **Keputusan:** gunakan `scripts/vo-stt.sh` (default small, auto) sebagai langkah pertama sinkronisasi VO baru; pendekatan `silencedetect` + RMS tetap dipakai untuk memverifikasi jeda/tag ekspresi yang tidak tertangkap STT. Dokumentasi di `docs/03-voiceover-google-tts.md`, `AGENTS.md`, `skills/animasi-3d-shorts/SKILL.md`; pelajaran L-115.

## Sesi 14 — Prototipe `LabPS2`: gaya PS2 soft low-res + HUD game (2026-12-23)

- **Hipotesis:** look PS2 (render 3D low-res lembut, fog tebal, neon malam, HUD radar/wanted stars/prompt/judul emas) bisa diadaptasi ke Remotion + Three.js secara deterministik dan justru lebih hemat GPU daripada render full-res, memakai `nightStreet` yang sudah ada.
- **Keputusan desain:** tanpa pipeline GSAP/Playwright skill ps2; cerita orisinal Kenz ambil pizza di gang malam → ketahuan → lari → judul **"MISI BERES"** (subtitle "Pizza dapat. Harga belum dibayar."). Tanpa mobil; tanpa IP/logo game asli.
- **Implementasi:** `src/scenes/LabPS2Scene.tsx` (330f = 11 dtk, 3 shot hard cut 0–110 / 110–210 / 210–330); `ThreeCanvas` 360x640 `dpr=1` `antialias:false` di-upscale CSS scale 3x; fog `#130E2C` 3.2–15; ambient .82 + directional .68 + 5 point light neon/sodium + siren pointLight; `nightStreet` dengan opsi baru `{includePizza?: boolean}` di `src/assets/environments/extra.ts`; pizza crate terbang ke tangan Kenz lalu dibawa (offset lokal + bob); HUD HTML/SVG: RadarHud, WantedStars (`STAR_FRAMES=[150,160,172,232,252]`), ObjectiveHud, prompt pill, TitleCard slam spring mulai 246; overlay siren flash, pita scan, scanline+vignette CSS. Registrasi komposisi `LabPS2` di `src/Root.tsx`.
- **Iterasi visual (checkpoint scale .5 -> contact sheet):**
  - Cek 1 → 2: S2 MCU terlalu dekat (kepala/cheer terpotong) → kamera `z 2.85→2.42`, fov 43; S3 akhir terlalu dekat → kamera `z 5.0→4.55`; S1 Kenz terlalu besar di tepi kiri → start path diperbaiki; pencahayaan dinaikkan (ambient .55→.82, dir .45→.68, tambah fill) agar hoodie hitam terbaca.
  - Cek 3 → 4: judul dipindah dari top 520 ke 880 agar wajah Kenz tidak tertutup; label radar 'RADAR'.
- **Ekspor prototipe:** 10 keyframe full 1080x1920 `npx remotion render src/index.ts LabPS2 out/lab-ps2/full --frames=20,75,106,120,150,185,230,260,300,329 --image-format=jpeg` → `out/lab-ps2/full/element-*.jpeg`, contact sheet `out/lab-ps2/sheet.jpg` (5x2). Semua frame sudah dicek visual.
- **Temuan:** L-116 (low-res upsample bilinear), L-117 (framing/cahaya/title), L-118 (adaptasi look PS2 + HUD deterministik + hak cipta).
- **Keputusan & langkah berikut:** prototipe visual dianggap cukup untuk review user; belum render draft video 540x960. Jika user setuju, render draft ~11 dtk lalu pertimbangkan karakter low-poly lebih otentik / props mobil.
- **Output docs/dataset:** `docs/09-lab-aset-visual.md` bagian 9, pelajaran L-116..L-118 (total 118), playbook bagian 25, checklist 4j, README sesi 14, AGENTS, `skills/animasi-3d-shorts/SKILL.md`.

## Sesi 15 — `LabUrban`: environment sidewalk kota, kendaraan roda 2/4, animasi jalan/lari (2026-12-24)

- **Latar:** user menilai gaya PS2 cukup, lalu minta kembali ke pengumpulan data & training awal: environment sidewalk/perkotaan, perjalanan, kendaraan roda 2/4, animasi berjalan/berlari.
- **Aset baru:**
  - `createSidewalkEnvironment()` + `SIDEWALK_ROAD_Y=-0.13` di `src/assets/environments/extra.ts`: trotoar dekat/jauh, jalan 2 arah + marka putus kuning + zebra cross, 6 toko berawning (fasad z=-4.4), pohon low-poly, lampu jalan, halte, bangku, tempat sampah, lampu lalu lintas, hidran, planter, awan.
  - `createCar(color,{taxi})`, `createMotorcycle(color,{deliveryBox})` di `src/assets/props/extraProps.ts` (menghadap +X, roda di y=0, `userData.wheels`).
  - `HeroPose` `walkPhone` & `ride` di `src/assets/hero.ts`.
  - `ExperimentLabScene.tsx`: preset env `sidewalk` + variant prop `vehicle` (uji aset via EnvLab/PropLab).
- **Komposisi `LabUrban` (`src/scenes/LabUrbanScene.tsx`, 360f = 12 dtk, 4 shot x 90f):** S1 WALK PHONE (`walkPhone` x -1.55→0.15), S2 MOTOR (rider `ride` + motor delivery x -2.45→2.35), S3 NYETIR (Kenz `drive` menyetir mobil merah convertible + taksi berlawanan arah), S4 LARI (`run` x -1.75→0.55 + face shock override). Registrasi di `src/Root.tsx`.
- **Iterasi visual (checkpoint scale .5 → contact sheet):**
  - Cek 1 (`out/lab-urban/cek1`, `sheet1.jpg`): Kenz terpotong kiri di S1, keluar frame di S4, hoodie terlalu gelap, rider duduk di depan jok (terlihat jongkok di belakang), hidran di depan motor.
  - Perbaikan: `getHeroState` S2 offset root `x-0.26`, `y=SIDEWALK_ROAD_Y+0.23`; kamera S1/S4 follow `heroX` dengan lookAt `heroX+0.32`, pos z 6.65–6.9; S2 lookAt `mx`; ambient .85→1.05, dir 1.15→1.3, point 9→22 di `[0.2,2.0,3.7]`; hidran pindah ke `(-3.25,0,0.28)`.
  - Cek 2 (`out/lab-urban/cek2`, `sheet2.jpg`): rider duduk tepat di jok dan tangan dekat stang; framing S1/S4 aman; siluet hoodie lebih terbaca.
- **Ekspor & benchmark:** master 8 keyframe full 1080x1920 `npx remotion render src/index.ts LabUrban out/lab-urban/full --frames=20,60,110,150,200,240,290,330 --image-format=jpeg` (`out/lab-urban/full/element-*.jpeg`, sheet `out/lab-urban/sheet-full.jpg` 4x2); draft `npx remotion render src/index.ts LabUrban out/lab-urban/draft.mp4 --scale=0.5 --crf=28` = **8m19s**, 540x960 H.264 yuv420p 30fps 360f 12,0 dtk, **856 KB**; cek cut `out/lab-urban/sheet-cut.jpg` (89/90, 179/180, 269/270) bersih.
- **Temuan:** L-119 (environment trotoar/jalan + kendaraan), L-120 (pose walkPhone/ride + offset rider di jok), L-121 (kamera follow 9:16 + cahaya hoodie + hidran).
- **Lanjutan (permintaan user: "kendaraan mobil sedang dikendarai karakter kita"):** S3 diubah menjadi Kenz menyetir mobil merah `createCar(..., {openTop:true})` (windshield transparan, dasbor, jok, setir) dengan pose baru `drive` (`src/assets/hero.ts`), pos driver `[cx-0.28, SIDEWALK_ROAD_Y+0.41, -1.15+0.30]` rotY π/2. Iterasi `cek-drive` → `cek-drive3`: pohon & lampu trotoar dekat (group `foregroundTrees` di `createSidewalkEnvironment`) disembunyikan khusus S3 dan hidran dipindah ke (-2.6,0,-3.95); kamera S3 follow `[cx+1.2,1.45,6.6]` lookAt `[cx-0.15,1.0,-1.15]` fov 44. Ekspor ulang master frame 200/240, sheet-full, dan `out/lab-urban/drive-clip.mp4` (180–269, 540x960, 90f, 3,0 dtk, 252,8 KB). Temuan: L-122. Pelajaran total 122.
- **Revisi roadster (feedback user: pengemudi terlalu tinggi, ingin open roof ala Miata/RX7 dengan interior terlihat):** tambah `createRoadster(color)` di `src/assets/props/extraProps.ts` — body wedge `ExtrudeGeometry`, kabin terbuka tanpa atap, interior lengkap (lantai gelap, terowongan + shifter, jok bucket kulit tan `#B98B5E` + insert `#E7D3A8`, kartu pintu tan, dasbor + gauge + layar, setir torus miring, roll bar metal, windshield kaca berbingkai, spion, strip putih, pop-up headlight). S3 memakai `createRoadster('#EF4444')`; driver diturunkan ke `[cx-0.42, SIDEWALK_ROAD_Y-0.03, lane+0.33]` (pinggul di ~.60, di bawah beltline .80) sehingga kaki masuk kabin dan hanya perut atas ke atas terlihat; pose `drive` lengan inward z ±.32. Iterasi: `cek-roadster` (kamera masih side-on, interior kurang terbaca) → `cek-roadster2` (kamera 3/4 depan `[cx+2.55,1.85,6.5]` lookAt `[cx,.82,-1.15]`, interior terbaca) → `cek-roadster3` (+ jok/kartu pintu tan, kamera `[cx+2.55,1.88,6.8]`). Ekspor ulang master 8 frame `out/lab-urban/full`, `sheet-full.jpg`, dan `out/lab-urban/drive-clip.mp4` (180–269, 540x960, 90f, 3,0 dtk, 355,7 KB). L-122 ditandai superseded oleh L-123; total pelajaran 123.
- **Output docs/dataset:** `docs/09-lab-aset-visual.md` bagian 10, pelajaran L-119..L-123 (total 123), playbook bagian 26, checklist 4k, README sesi 15, AGENTS, `skills/animasi-3d-shorts/SKILL.md`.

## Sesi 16 — `LabAction`: aksi tinju, pukulan, tendangan, KO (2026-12-24)

- **Permintaan user:** "sekarang ke eksperimen anim dan scene action seperti fight, KO, boxing, punch, kick, dan koreografi semacamnya".
- **Aset baru:**
  - `src/assets/hero.ts`: 8 pose fight di `HeroPose` — `guard`, `jab`, `cross`, `hook`, `kick`, `block`, `hit`, `ko`. Pose pukulan memakai `p = sin(min(1, t/durasi) * π)` dengan durasi .34/.36/.42/.46 dtk; puncak jatuh ~5–7 frame setelah `beat.from`.
  - `src/assets/environments/extra.ts`: `BOXING_GYM_FLOOR_Y = 0.35` + `createBoxingGymEnvironment()` — gym tinju malam orisinal: kanvas ring 6.4x5.6, 4 tiang sudut + bantalan warna, tali 3 baris, neon cyan/pink, loker, heavy bag, bangku + ember, 3 lampu gantung, 7 siluet penonton.
  - `src/scenes/LabActionScene.tsx` + komposisi `LabAction` (360f = 12 dtk, 4 shot x 90f) di `src/Root.tsx`.
- **Koreografi 4 shot:** S1 SPARRING (jab 24, cross 56, Kairo block 27/59); S2 COMBO (jab 8, cross 20, Kairo kena 25, Kairo balas kena 59, hook Kenz 54; impact 115 BAM!, 150 POW!, 199 BAM!, 238 WHAM!); S3 TENDANGAN (kick 12 oleh Kenz, Kairo hit 18; hook 52; impact 199 BAM!, 238 WHAM!); S4 KO (cross 10 impact 285 DUAR!, Kairo hit 15 lalu `ko` 24 fall 14f; Kenz `cheer` 46; judul K.O. slam mulai 302 + subtitle "Kenz menang tipis. Harga diri Kairo kalah telak."; bintang KO mengorbit mulai 300). Kenz char1 `KENZ_ROT_Y = π/2 - 0.16`, Kairo char3 `KAIRO_ROT_Y = -π/2 + 0.16`.
- **Overlay & HUD:** flash putih, burst radial + teks komik (Arial Black italic 148, stroke 10) per impact, combo `×N` kanan atas, badge "LAB ACTION · S{n} label · nn/90", vignette; semua deterministik dari frame.
- **Iterasi visual:**
  - Cek 1 (`out/lab-action/cek1`, `sheet-cek1.jpg`): puncak jab/cross/kick meleset dari impact karena `phaseOffset = shot * 0.37` → **perbaikan kritis**: `applyFighter` selalu memanggil `applyHeroPose(..., 0)` dan durasi puncak dihitung ke frame impact. S4 terlalu dekat (aktor terpotong) → kamera ditarik ke z 9.0–8.0, judul dipindah dari top 300. Hoodie gelap → ambient .82, directional 1.05, point fill 15, overhead 24.
  - Cek 2 (`out/lab-action/cek2`, `sheet-cek2.jpg`): jab/cross/hit pas; tersisa masalah tendangan tidak terbaca, hook seperti mengangkat tangan, label menutupi kontak, judul menutupi Kenz.
  - Cek 3 (`out/lab-action/cek3`, `sheet-cek3.jpg`): judul dipindah ke band bawah top 1110 height 420; hook memakai putaran pinggang + lengan horizontal; kick lengan ditarik; label digeser ke x 60–65% / y 32–41%; posisi S4 dirapatkan. Namun kick masih belum terbaca karena Kenz terlalu jauh (x -0.5) dan kaki horizontal kurang tinggi.
  - Cek 4 (`out/lab-action/cek4`, `sheet-cek4.jpg`): kick `rightLeg.x = .18 - 1.95p`, Kenz x -0.18, Kairo hit x 0.86 → frame 196/199/202 tendangan lurus ke badan Kairo terbaca jelas.
  - Cek 5 (`out/lab-action/cek5`, `sheet-cek5.jpg`): kamera S4 `cameraFrom [0.3,1.8,9.2] → cameraTo [0.6,1.6,8.5]`, `lookFrom [0.35,1.4,0] → lookTo [0.95,1.08,0]`, fov 46 → Kairo telentang masuk frame penuh dengan margin kanan, bintang KO di sekitar badan/kepala, judul K.O. jelas.
- **Ekspor:** master 11 keyframe full 1080x1920 `npx remotion render src/index.ts LabAction out/lab-action/full --frames=20,29,61,115,150,196,199,238,285,310,340 --image-format=jpeg` → `out/lab-action/full/element-*.jpeg`, contact sheet `out/lab-action/sheet-full.jpg` (4x3). Draft video 540x960 360f: `npx remotion render src/index.ts LabAction out/lab-action/draft.mp4 --scale=0.5 --crf=27` → `out/lab-action/draft.mp4`, H.264 540x960 30fps 360f **12,0 dtk, 855 KB** (855.037 byte).
- **Temuan:** L-124 (phaseOffset 0 untuk one-shot), L-125 (boxing gym + lighting), L-126 (FightBeat + impact/combo + K.O. title/stars + kamera S4), L-127 (readability hook/kick + label impact).
- **Output docs/dataset:** `docs/09-lab-aset-visual.md` bagian 11, pelajaran L-124..L-127 (total 127), playbook bagian 27, checklist 4l, README sesi 16, AGENTS, `skills/animasi-3d-shorts/SKILL.md`.

## Sesi 17 — `LabVibes`: mood video sad, dark, horror, dreamy, nostalgia (2026-12-25)

- **Permintaan user:** "eksperimen ke vibes video untuk berbagai visual dan juga vibes atau cuaca dalam animasi, contohnya visual video sad, dark, horror, dreamy, nostalgia ... karakter kenz duduk diatas bangunan tinggi ... ekspresi tetap datar namun meneteskan airmata ... nostalgia atau teringat kenangan ketika bersama kasya".
- **Aset baru:**
  - `src/assets/environments/vibes.ts`: `createRooftopEnvironment('rain'|'sunset')`, `createDreamEnvironment()`, `createHorrorHallEnvironment()`; named groups `clouds`, `floaters`, `bulbs`, `apparition`, `rainRing0..3`; semua `disposeGroup`.
  - `src/assets/expressions.ts`: `tears` (4 tetes `#67E8F9`, `.55x1.05px`, x `eyeSpacing+.25`, startY 3.2px turun 2.1px).
  - `src/assets/hero.ts`: pose `sitEdge`, `leanWall`, `lookUp` (total 20 pose).
  - `src/scenes/LabVibesScene.tsx` + komposisi `LabVibes` (450f = 15 dtk, 5 shot x 90f) di `src/Root.tsx`.
- **5 shot:** S1 SAD ATAP HUJAN (Kenz `sitEdge` di tepi atap, hujan 3D+CSS, riak, air mata, ekspresi datar); S2 DARK LORONG MALAM (Kenz `leanWall` di nightStreet + neon sign ekstra, drizzle, biru/pink); S3 HORROR LORONG TUA (Kenz membelakangi lorong, blackout + lightning, ghost `apparition` mendekat, Kenz `startled` mundur, VHS scanline + REC/02:13 AM); S4 DREAMY LANGIT MIMPI (Kenz `lookUp` di pulau pastel, kelopak 3D + bokeh, matahari/pelangi/planet); S5 NOSTALGIA ATAP SENJA (Kenz & Kasya duduk rapat saling menoleh, sepia + light leak + grain + bingkai + flash memori + stempel 17:42).
- **Iterasi visual:**
  - Cek 1 (`out/lab-vibes/cek1`, `sheet-cek1.jpg`): S1 pose/env bagus tapi air mata tak terlihat & kamera agak dekat; S2 terlalu gelap, karakter seperti mengambang, neon/jalan tak terlihat; S3 terlalu gelap (frame 213 nyaris hitam, blackout 30–43 terlalu lama); S4 bagus tapi kelopak kurang terlihat & arah pandang ke atas lemah; S5 sudah bagus.
  - Ronde 2: tears ganti `#38BDF8` + posisi; S2 tambah `createNeonSign` ekstra + kamera lebih jauh + lighting; S3 perpendek blackout 30–40, tambah lightning, naikkan lighting, kurangi overlay gelap; S4 perbesar/warnai kelopak + head tilt -0.07 + kamera; S5 tetap.
  - Cek 2 (`out/lab-vibes/cek2`, `sheet-cek2.jpg`, crop `crop-face2.png`): air mata terlihat di crop full-res (tetapi masih di sudut mata); S2 karakter terbaca tapi kaki gelap; S3 hall masih gelap & Kenz terpotong kiri; S4 kelopak terlihat; S5 bagus.
  - Ronde 3: tears `#67E8F9` + x `eyeSpacing+.25` + ukuran `.55x1.05` + startY 3.2/turun 2.1; S2 low fill 16 + Kenz x 2.46 + vignette 210px; S3 fog `#12312E` 5–26, ambient on 1.3, point depan 24, overhead 22/16, lightning overlay .18, dark overlay .38, kamera x `-0.1→-0.2` (Kenz tak terpotong), Kenz mundur z→1.5 x→-.43; S4 petals 46.
  - Cek 3 (`out/lab-vibes/cek3`, `sheet-cek3.jpg`) + debug full (`out/lab-vibes/dbg-full/element-165/195/213/235/265.jpeg`): S2 terbaca; S3 hall & ghost terbaca tapi Kenz masih terpotong kiri karena kamera x +0.25; S1 tears terlihat.
  - Cek 4 (`out/lab-vibes/cek4`, `sheet-cek4.jpg`): S1 air mata biru jelas di pipi; S2 badan penuh + neon + low fill; S3 Kenz utuh di kiri, ghost muncul kanan (lightning lokal 33, muncul lokal 41, mendekat sampai 85), hall & jendela terbaca; S4 kelopak + lookUp; S5 tetap hangat.
- **Ekspor:** master 12 keyframe full 1080x1920 `npx remotion render src/index.ts LabVibes out/lab-vibes/full --frames=20,70,115,165,195,213,235,250,275,320,385,445 --image-format=jpeg` → `out/lab-vibes/full/element-*.jpeg`, contact sheet `out/lab-vibes/sheet-full.jpg` (4x3). Draft 540x960 450f: `npx remotion render src/index.ts LabVibes out/lab-vibes/draft.mp4 --scale=0.5 --crf=27` → `out/lab-vibes/draft.mp4` (H.264 540x960 30fps 450f, 15,0 dtk, 738.069 byte).
- **Temuan:** L-128 (tears), L-129 (environment vibes), L-130 (horror timing & framing), L-131 (pose mood & staging nostalgia), L-132 (overlay & cuaca deterministik).
- **Output docs/dataset:** `docs/09-lab-aset-visual.md` bagian 12, pelajaran L-128..L-132 (total 132), playbook bagian 28, checklist 4m, README sesi 17, AGENTS, `skills/animasi-3d-shorts/SKILL.md`.

## Sesi 18 — 15 skin pendukung (total 19 karakter) siap pakai (2026-12-25)

- **Permintaan user:** "saya sudah menambah beberapa skin char lagi untuk mengisi latar pedestrian atau untuk episode episode tertentu sekarang total ada 19 skin ... diantaranya ada beberapa skin agen/polisi pria atau wanita, ada dokter, swat, special force (char19 tidak memerlukan komponen wajah karena skinnya full mask, dan sisanya orang biasa) ... beri mereka semua nama yang tidak klise atau terlalu indo, juga untuk memposisikan wajah mereka seperti mata dan mulut seperti yang sudah dilakukan pada 4 karakter awal, ada yang ditengah, bawah, dan atas".
- **Inventaris skin:** `public/skins/char1.png`..`char19.png` (char1 128x128, char5-19 64x64 opaque). Visual: char5 polisi wanita (topi hitam badge merah/emas), char6 agen/bodyguard pria serba hitam (poni menutupi hampir seluruh wajah), char7 warga/pemandu wanita beige, char8 warga wanita topi ungu, char9 SWAT/agen wanita rambut putih, char10 dokter/ilmuwan pria jas putih dasi hitam, char11 warga pria kaos hitam, char12 polisi pria navy, char13 special force pria helm olive + masker, char14 dokter bedah pria jas putih + masker abu, char15 agen pria rambut abu, char16 warga wanita rambut cokelat, char17 SWAT pria rambut putih + penutup dagu, char18 warga/penjelajah pria khaki, char19 special force pria full mask.
- **Nama final:** char5 Maren, char6 Silas, char7 Ingrid, char8 Noelle, char9 Soren, char10 Lucian, char11 Devon, char12 Dorian, char13 Kasper, char14 Oskar, char15 Tobias, char16 Elise, char17 Juno, char18 Roan, char19 Onyx.
- **Koreksi gender (user, 2026-12-27):** gender baku 15 pendukung — P: char5 Maren, char7 Ingrid, char8 Noelle, char9 Soren, char16 Elise; L: char6 Silas, char10 Lucian, char11 Devon, char12 Dorian, char13 Kasper, char14 Oskar, char15 Tobias, char17 Juno, char18 Roan, char19 Onyx. Salah identifikasi awal: char7 (dianggap pria), char9 (dianggap pria), char15 (dianggap wanita), char17 (dianggap wanita). Nama char7 dan char15 ditukar (char7 Ingrid P, char15 Tobias L) agar cocok dengan gender; `docs/06-karakter.md` sekarang punya kolom Gender + catatan baku. Pelajaran: L-136.
- **ArmStyle:** slim = char5,6,7,8,9,10,11,12,15,16,17,19; classic = char13,14,18 (existing: char1 classic, char2 classic, char3 slim, char4 classic). Ditentukan dari occupancy kolom lengan kosong (x54-55/x46-47) lalu diverifikasi render lineup classic vs slim.
- **FaceConfig:** dipetakan dari baris tekstur yang terlihat (tidak tertutup headHat): char5 eyeY2.05/1.65, char6 face mini (eyeY0.95, eyeH0.62, eyeW0.95, spacing0.95, mouthY0.28, showBrows/showShine false), char7 2.0/1.75, char8 2.0/1.7, char9 1.95/1.7 + eyeWhiteColor #DCE8F2, char10 1.95/1.75, char11 2.05/1.75, char12 2.45/2.0, char13 eyeY3.0/1.35 + mouthY1.3 warna masker, char14 eyeY5.15/1.75 + mouthY1.7 warna masker, char15 1.9/1.65, char16 1.9/1.7, char17 eyeY2.9/1.35 + mouthY0.85 warna penutup, char18 2.55/1.55, char19 tanpa face.
- **Verifikasi visual:** komposisi sementara `SkinLineup` (grid 4x5, render 2x 2160x3840) → crop `facegrid2.png` + zoom char6/7/12/15/16/18; render per karakter `Headshot` untuk char5..19 → `out/skincheck/heads/head5..19.jpeg`, contact sheet `out/skincheck/sheet-heads.jpg`. File temp `_SkinLineupScene.tsx` dan komposisi `SkinLineup` di `src/Root.tsx` dihapus setelah verifikasi.
- **Typecheck fix:** `DEMO_ZOOM_CAMERAS` di `src/episodes/demoOffice.ts` dibatasi ke char1..4; `ACTOR_POSES` di `src/scenes/OfficeDemoScene.tsx` jadi `Partial<Record<CharacterId, HeroPose>>` + fallback `'idle'`.
- **Temuan:** L-133 (Record<CharacterId> pecah saat union diperluas), L-134 (pemetaan eyeY/mouthY vs layer rambut/topi/masker), L-135 (deteksi armStyle dari layout UV lengan), L-136 (koreksi gender & nama char7↔char15).
- **Dokumentasi:** `docs/06-karakter.md` ditulis ulang untuk 19 karakter (+ tabel FaceConfig, koreksi inkonsistensi angka lama), `AGENTS.md`, `skills/animasi-3d-shorts/SKILL.md`, README, playbook bagian 29, checklist 4n.

## Sesi EP02 — Episode sedih 149,8 dtk + endcard, 5 job VO, 4 environment (2026-12-27)

- **Permintaan user:** episode baru EP02 (9:16 1080x1920, 30fps), cerita sedih berbahasa Inggris, durasi >120 dtk boleh; Kairo MC, Kenz teman datar/pendiam, Kasya mahasiswa pindahan; twist nisan di pemakaman; 5 VO WAV sudah disimpan user di public.
- **Keputusan cerita:** hook A disetujui ("I always win at hide-and-seek." → cut Kairo panik "She wasn't kidding."). 5 job VO: j1 675f (Kairo–Kasya), j2 654f (Kairo–Kenz taman), j3 952f (Kairo–Kasya petak umpet), j4 960f (Kairo–Kenz Kasya hilang), j5 1254f (Kairo–Kenz kuburan); total 4495f + tail endcard 135f = 4630f. STT whisper.cpp 5 job (out/vo-stt/voiceover-ep02-j{1..5}-*.{txt,words.json}) → timestamp kata dipakai untuk caption & cut.
- **Aset baru:** pose \`kneelGrieve\` di hero.ts; \`props/ep02Props.ts\` (createGravestone KASYA dgn Shape+Extrude, park bench, drink can, grade paper, transfer slip, marquee THEATER, disposeEp02Group); \`environments/ep02.ts\` classroom (meja, papan "LIT 204 / welcome, new student", jam), park musim gugur (bangku, daun, kolam, lampu), cemetery (nisan KASYA [0,0,.15], nisan lain, bunga, pohon gelap, pagar, kabut); city memakai createSidewalkEnvironment + marquee. \`EP02Scene.tsx\` merender env/aktor/kamera custom/caption/overlay ChapterCard/TagCard/EndCard + Audio per job via Sequence; komposisi EP02 di Root.tsx.
- **Shot:** 39 shot S01–S40? → S01–S39 (job0 675, job1 654, job2 952, job3 960, job4 1389 = 4630). Kamera custom per shot {from,to,lookFrom,lookTo,fovFrom,fovTo,ease}.
- **Perbaikan visual (L-137 s/d L-139):** panel meja dinaikkan (tinggi .66, y .37) menutup celah sepatu Kairo di S18 (yang di frame kecil tampak seperti mata mengintip → crop 3x membuktikan sepatu); nisan arch CylinderGeometry menutupi teks "KASYA" diganti Shape.absarc + ExtrudeGeometry; kamera kuburan: reveal nisan dari +Z offset kiri, close-up wajah dari +X/-Z dengan aktor digeser x .78 dan beat head.x negatif (-.14..-.22) agar mata & tears terlihat (kneelGrieve menunduk ±37° dan head.x aditif).
- **Draft & verifikasi:** checkpoint ck1–ck12 (scale .5 JPEG) + contact sheet 5x3; draft 540x960 \`out/ep02-draft.mp4\` (--scale=0.5 --crf=28). Final 1080x1920 menunggu approval user.
- **Dataset:** pelajaran L-137 (kamera kuburan), L-138 (kneelGrieve + head.x aditif), L-139 (arch nisan & panel meja), L-140 (multi-job audio + tail endcard).
- **Revisi 2026-12-28 (L-141):** subtitle EP02 disamakan dengan transkrip naskah (5 job): perbaikan teks "kenz skipped class every day.", "someone i want you to meet.", "deal. i'll find you.", "i like quiet." (speaker Kasya), "she told me." / "she was sick." (Kenz), "i guessed right." (Kenz), "kasya." (pengganti "gosh."), "café. rooftop. park.", "shops. arcade. crowds.", "then, a cemetery."; tanda baca & hyphen hide-and-seek disesuaikan; kartu chapter "Three months earlier" dihapus karena baris itu kini jadi subtitle 123–180. Pose bicara karakter duduk: 9 beat pose 'talk' -> 'sit' (face talk tetap) di S05/S08/S09/S10/S12/S22/S24; diverifikasi ck13 (32 frame).

- **Revisi emosional P0–P2 2026-12-28 (L-142 s/d L-145, tanpa musik — hanya ambient + SFX):** user meminta perbaikan P0–P2 dan akan mengedit musik sendiri. **Ambient/SFX:** `scripts/gen-ep02-ambient.py` (Python stdlib, 22050 Hz mono) menghasilkan 13 WAV orisinal di `public/sfx/`: loop `ep02-{classroom,park,city,cemetery,cafe,rooftop}.wav` (12–16 dtk, mean −36..−38,5 dB) + one-shot `ep02-{door-open,chair-scrape,page,steps-soft,steps-pavement,door-bell,bottle-rattle}.wav`; `EP02_AMBIENT_SEGMENTS` menggabungkan shot berurutan ber-env sama dan dirender `<Audio loop volume={1.1}>` per segmen, `EP02_SFX` 12 cue one-shot volume .35–.55. **Shot & tempo (total tetap 4630f, 49 shot):** S14 senyum Kasya memudar di "hiding things." (beat 10 redup, 66 cerah); S16 dipecah 117f + S16A Kasya `peek` di balik pohon 32f + S16B Kairo `run` cari 32f + S16C Kenz duduk senyum tipis 31f + S17 74f (montase petak-umpet); S19 dipecah 34f + S19B insert kursi/meja kosong + botol obat 26f; S20 dipecah S20A cafe 36f + S20B rooftop sunset 33f + S20C park lari 42f + S20D city "nothing." 54f; S26 & S34 `memory:true`; S36 dipecah 18f + S36B flashback taman Kasya–Kenz 72f `memory` + S36C insert close-up botol obat 49f; S38 Kairo bangkit (`kneelRise`) → `confront` marah+tears → lesu (`idle` sad) saat Kenz bicara; S39 dipecah close Kairo menyeka air mata (`kneelWipe`) lalu menoleh 102f + S39B pullback wide ruang kosong dengan Kenz berjalan menjauh 130f. **Visual:** `createPillBottle` (label Rx/DAILY) diletakkan di meja kelas, bangku taman, dan botol flashback; overlay memori radial-gradient hangat + vignette; endcard diubah mulai 4560f (fade 22f) judul **"she always won."** tanpa baris moral. **Verifikasi:** checkpoint ck14–ck17 (kamera S16A/B/C, S20A/B, S36B, S38, S39B disetel ulang; pullback S39B dihindarkan dari kanopi pohon 3.25,−3.0), render uji audio 2080–2260 (`mean −33,4 dB`, `max −7,7 dB`), typecheck + validate:dataset (145 pelajaran) lolos; draft `out/ep02-draft3.mp4` 540x960 `--scale=0.5 --crf=28` (lokal, dihentikan; digantikan draft GH Actions di bawah). Final 1080x1920 menunggu approval user.

- **Render GH Actions + revisi framing final (2026-12-29, L-146 s/d L-148):** laptop lokal dihentikan di 1283/4630 frame (40 mnt, ~32 frame/menit). Repo diubah user menjadi **public** agar runner `ubuntu-latest` mendapat 4 vCPU/16 GB RAM (private hanya 2 vCPU/8 GB, Remotion menolak concurrency 4). Workflow `.github/workflows/render.yml` (`workflow_dispatch`: composition/mode/frames/concurrency; upload artifact 14 hari) ditambahkan; draft EP02 4630f selesai **25 mnt 22 dtk** (artifact 14 MB; ffprobe 154,347 dtk 540x960 h264+AAC; volumedetect mean −28,5 dB max −4,5 dB) → `out/gh-ep02-draft/EP02-draft/EP02-draft.mp4`. Panduan baru `docs/11-render-github-actions.md`; aturan wajib ambient+SFX tiap episode baru (tanpa BGM kecuali diminta) ditambahkan ke `AGENTS.md`, `docs/01-workflow-produksi.md`, `SKILL.md`, playbook bagian 33, checklist. Review draft menemukan 3 framing kurang pas lalu diperbaiki **tanpa render ulang penuh** (hanya still lokal): S16B kamera tracking `[-1.05,1.6,6.0]→[0.5,1.5,5.7]` look `[-1.0,1.16,1.08]→[0.55,1.16,1.0]` fov 46→44 ease inOut + Kairo home `[-1.0,0,1.15]` move `[0.55,0,.98]`; S38 kamera `[.85,1.78,7.0]→[.95,1.62,6.3]` look `[.92,1.2,.98]→[.92,1.18,.98]` fov 48→45, Kairo rise ke `[.25,0,1.02] rotYTo 1.15`, Kenz `[1.65,0,.92] rotY -1.15`; S39/S39B gaze diperbaiki ke `lookX:-.25`, `head.y:-.3/-.32/-.36` (kamera z negatif: layar kanan = −X) dan Kenz walk diagonal `[1.6,0,1.15]→[2.65,0,4.3]` 118f `rotYTo .34`. Diverifikasi lewat `out/ep02-ck18-sheet.jpg` + `out/ep02-ck19-sheet.jpg`; typecheck/validate dataset 148 pelajaran lolos. Final 1080x1920 belum dirender (menunggu approval).

- **Perbaikan S12 EP02 (2026-12-29, L-149):** user menemukan caption "i like quiet." (frame 1495–1532, job 3) bersuara Kasya tetapi visual S12 (1479–1553) menampilkan Kenz duduk `sit` + face `talk` (seolah Kenz bicara). S12 diganti ke aktor `kasya` berdiri di depan bangku (`home [0.05,0,0.85]`, `rotY 0.15`): beat 0 `shy` neutral blush .25, beat 14–50 `talk` + face `talk` (head nod/sway), beat 50 `shy` happy blush .45; kamera MCU berdiri `from [0.25,1.68,3.5]`→`to [0.15,1.6,3.0]`, look `[0.05,1.48,0.85]`, fov 36→34. Diverifikasi still lokal `out/ep02-ck20` + `out/ep02-ck20-sheet.jpg` (f1485/1496/1510/1525/1540): Kasya terlihat bicara lalu tersenyum malu. Video draft/final lama belum dirender ulang.

- **Aturan bahasa santai, sindiran & kata kasar (2026-12-29, L-150):** user meminta dialog/cerita boleh memakai kata kasar dan sindiran sesuai konteks alur agar karakter tidak kaku dan terasa hidup. Aturan ditambahkan ke `AGENTS.md` (aturan wajib #8), `SKILL.md`, `docs/01`, `docs/02`, `docs/03`, `docs/04`, `docs/06`, `docs/07`, `docs/08`, playbook bagian 34, dan checklist QA: slang/sindiran/sarkasme/roast + kata kasar ringan–sedang (ID/EN) diizinkan sesuai karakter & momen, takaran tidak bertumpuk, batas aman tanpa slur/SARA/pelecehan/ancaman/konten eksplisit, hindari umpatan berat untuk monetisasi. Caption tetap sama persis dengan transkrip VO; EP02 tidak direvisi karena VO sudah terkunci.

- **EP03 romantis komedi Inggris (2026-12-30, 4645f/154,8 dtk, L-151–L-152):** komposisi `EP03` (VO tunggal `public/voiceover-ep03.m4a` 4510f + 135f tail endcard), 37 shot S01–S37, MC Noelle (`char8`) + Kenz (`char1`) di 5 env existing (rooftop sunset, cafe, park, sidewalk hujan via RainFx, cozy room). `src/episodes/ep03.ts`, `src/scenes/EP03Scene.tsx`, `src/assets/props/ep03Props.ts` (binoculars, pigeon+posePigeon, umbrella, crustless sandwich, paper bag, crust pile, fry box, shrine board, jacket), 4 pose baru di `hero.ts` (`holdUmbrella`, `binoculars`, `eatSandwich`, `offer`), 15 WAV `public/sfx/ep03-*.wav` dari `scripts/gen-ep03-ambient.py` (5 loop + 10 one-shot, tanpa BGM), `EP03_SFX` 35 cue, endcard "the signs." / "sign #47: the crusts.". Retime caption/shot dari STT whisper base (`out/vo-stt/voiceover-ep03.words.json`); caption memakai teks naskah. Checkpoint awal `out/ep03-ck`/`ck2`/`ck3` menemukan CU terlalu dekat, city gelap, lampu CozyRoom menutupi S17, ponsel/sandwich menutupi wajah → diperbaiki dengan rumus jarak 9:16 `W=1.125·d·tan(fov/2)`, lighting city/room dinaikkan, attach ulang props; still verifikasi S17 `out/ep03-s17c.jpeg`; typecheck lolos; uji audio 121f `out/ep03-audio-test.mp4` mean −19,0 dB max −1,0 dB (VO saja −20,8/0,0). Belum render draft penuh (via GH Actions setelah approval)..

- **EP03 revisi pasca-draft (2026-12-30, L-153–L-154):** perbaikan dari feedback draft: `FaceOverrides.talk` (mulut flap di atas preset lewat caption speaker aktif), geometri tears (`tearDropX eyeSpacing+.05`, `tearStart eyeY-eyeHeight/2-.10`, `tearSpan max(.18,min(.42, tearStart-mouthY-.15))` → tetes tepat di bawah kedua mata), kurangi tears (S34 & S36 tanpa tetes); pose baru `holdPhone` (tangan rapat memegang ponsel), `holdUmbrellaIdle` (diam di hujan, tidak melangkah di tempat), `coverMouth` (S31); `MugSync` keyframe SIT/HIGH/LOW + `PhoneSync` midpoint dua tangan dengan layar menghadap muka dan case punggung pink; attach teropong `rig.head [0,.13,.39]` scale .9. Verifikasi rv3–rv8 + audit 37 shot `out/ep03-audit-sheet.jpg`; typecheck & validate:dataset lolos (154 pelajaran).

## Ide eksperimen berikutnya (belum dicoba)

- Wide shot group di 9:16 dengan komposisi bertingkat (2 baris/depth) agar karakter lebih besar daripada berjajar horizontal.
- `--scale=0.75` vs `0.5` untuk kualitas draft; ukur waktu render di laptop ini.
- Perbaikan hold wide (L-027/L-028): shot zoom `[18, 92]`, shot final pullback `[0, 90]` pada 120f.
- Kontras mata Kasya: outline pupil atau `pupilScale` lebih besar.
- Render full 1080x1920 `OfficeDemo` dan catat durasi/waktu render.
- Environment tambahan (`cozyRoom`, `cityStreet`, `forestLowPoly`) dan reuse pola `DemoOfficeBackdrop`.
- `LabPS2`: render draft video 540x960 dan ukur waktu (target <5 mnt untuk 330f); coba karakter/props low-poly lebih otentik PS2; mobil low-poly sederhana dari box; SFX sirene/mesin + musik retro.
- `LabUrban`: tambah varian malam/hujan pada `sidewalk` (lampu toko menyala, genangan), animasi roda berputar (`userData.wheels`) dan suspensi motor, tabrakan/zebra cross, serta karakter pejalan kaki kedua sebagai ekstra; ekspor ulang draft penuh `LabUrban` versi roadster.
- `LabAction`: sfx pukulan/KO + musik latar, varian karakter lain sebagai lawan (Kasya/Rian), kombo multi-pukulan lebih panjang, ring-out/knockdown get-up, dan kamera orbit/close-up impact.
- `LabVibes`: tambah SFX ambien (hujan, guntur, VHS hum, musik lo-fi) + VO narasi pendek; varian mood lain (senja kota, pantai, musim gugur); transisi halus antar mood (fade/cross-dissolve) dan loop mulus S5→S1; ekspor klip per mood untuk perbandingan.

- **Aset cerita: peta, papan bukti, perpustakaan & prop cerita (2026-12-30, L-155):** Eksperimen penambahan aset reusable untuk cerita/misteri/romantis sekaligus memperluas lab preview. Environment baru `src/assets/environments/library.ts` (`createLibraryEnvironment`: rak buku penuh deterministik, tangga geser, meja baca + lampu bankir, globe, kartu katalog, jendela malam, karpet; area tengah-kiri kosong untuk aktor). Props baru `src/assets/props/storyProps.ts`: `createRouteMap` (peta kertas lipat dengan canvas 1024×720: blok kota, taman, sungai, rute merah putus-putus, pin start/tujuan, kompas, legenda), `createMapBoard` (papan cork investigasi + peta + 3 sticky note + 4 pin + benang merah), `createBicycle`, `createBackpack`, `createBouquet`, `createGiftBox`. `ExperimentLabScene.tsx` ditambah preset EnvLab `library` dan PropLab `map`/`story`; `disposeGroup` di `officeProps.ts` diperkuat agar ikut membuang semua `THREE.Texture` (canvas texture), dan `PropWorld` kini memakai `disposeGroup(world)`. Verifikasi visual via still lokal `out/lab2/env-library.jpeg`, `out/lab2/prop-map.jpeg`, `out/lab2/prop-story.jpeg` + contact sheet `out/lab2/sheet2.jpg` (library, peta+papan+sepeda, buket/tas/kado terbaca); typecheck + validate:dataset (155 pelajaran) lolos. Dokumentasi: `docs/09` bagian 14, `AGENTS.md`, `SKILL.md`, playbook bagian 37, checklist QA.
