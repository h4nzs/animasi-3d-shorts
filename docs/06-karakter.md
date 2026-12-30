# Karakteristik Karakter & Skin

Referensi baku untuk 19 karakter orisinal proyek (4 karakter utama + 15 karakter pendukung untuk latar/pedestrian dan episode tertentu). Data ini menjadi acuan saat menulis dialog, memilih pose/ekspresi, dan mengatur wajah di `src/assets/expressions.ts`.

## 4 Karakter Utama

| ID / File | Nama | Sifat / Peran | Tipe Mata | Warna Pupil |
| --- | --- | --- | --- | --- |
| `char1` / `public/skins/char1.png` | **Kenz** | Cool, nonchalant, dingin, cuek | 2x1 | Merah maroon (`#800000`) |
| `char2` / `public/skins/char2.png` | **Kasya** | Baik, lembut, penyayang, pemalu | Besar | Magenta pudar (`#D8A0D8`) |
| `char3` / `public/skins/char3.png` | **Kairo** | Riang, badut, lucu (kebalikan Kenz) | Besar | Cokelat (`#2B1D14`, default) |
| `char4` / `public/skins/char4.png` | **Rian** | Netral; melakukan apa pun demi keuntungan sendiri | Besar/menengah | Biru tua (`#1E3A8A`) |

- **Gaya bicara & nada (L-150):** dialog boleh santai, hidup, memakai slang, sindiran, sarkasme, roast, dan kata kasar ringan–sedang sesuai karakter & konteks. Arahkan: **Kenz** deadpan kering, one-liner getir/sindiran brutal; **Kairo** overreact, dramatis, komentar sarkas/lucu; **Rian** sarkas lelah, pragmatis, roast halus; **Kasya** polos/lembut tetapi bisa blunt atau sindiran manis yang tak terduga. Jangan kaku/formal dan jangan menumpuk umpatan; batas aman ada di `docs/04`.

## 15 Karakter Pendukung

| ID / File | Nama | Gender | Peran | Lengan | Ciri visual |
| --- | --- | --- | --- | --- | --- |
| `char5` / `char5.png` | **Maren** | P | Polisi wanita | slim | Topi hitam berbadge merah/emas, seragam hitam, rambut hitam panjang |
| `char6` / `char6.png` | **Silas** | L | Agen / bodyguard pria | slim | Setelan serba hitam, wajah mini hampir tertutup poninya |
| `char7` / `char7.png` | **Ingrid** | P | Warga / pemandu lapangan wanita | slim | Jaket krem, kemeja kancing, celana cokelat, sabuk putih |
| `char8` / `char8.png` | **Noelle** | P | Warga wanita | slim | Topi ungu, rambut merah gelap, jaket burgundy, kemeja putih |
| `char9` / `char9.png` | **Soren** | P | SWAT / agen taktis wanita | slim | Rambut putih, seragam taktis hitam-putih dengan strap |
| `char10` / `char10.png` | **Lucian** | L | Dokter / ilmuwan pria | slim | Rambut putih, jas laboratorium putih, dasi hitam, celana abu |
| `char11` / `char11.png` | **Devon** | L | Warga pria | slim | Rambut cokelat, kaos hitam, celana putih motif kotak merah |
| `char12` / `char12.png` | **Dorian** | L | Polisi pria | slim | Topi navy berbadge emas, seragam navy, rambut gelap |
| `char13` / `char13.png` | **Kasper** | L | Special force pria | classic | Helm taktis olive, rompi, masker gelap menutup mulut |
| `char14` / `char14.png` | **Oskar** | L | Dokter bedah pria | classic | Jas putih kerah biru, masker abu menutup hidung-mulut |
| `char15` / `char15.png` | **Tobias** | L | Agen pria | slim | Rambut abu, jaket putih lengan hitam, rompi taktis |
| `char16` / `char16.png` | **Elise** | P | Warga wanita | slim | Rambut cokelat panjang, top krem, rok/celana cokelat, boots |
| `char17` / `char17.png` | **Juno** | L | SWAT pria | slim | Rambut putih, outfit taktis hitam, penutup putih di dagu |
| `char18` / `char18.png` | **Roan** | L | Warga / penjelajah pria | classic | Rambut cokelat, jaket khaki dengan rompi gelap |
| `char19` / `char19.png` | **Onyx** | L | Special force pria | slim | Full mask hitam; **tanpa `face`** (tidak ada komponen wajah) |

- **Gender baku (koreksi user 2026-12-27; P = perempuan, L = laki-laki):** P = `char5` Maren, `char7` Ingrid, `char8` Noelle, `char9` Soren, `char16` Elise; L = `char6` Silas, `char10` Lucian, `char11` Devon, `char12` Dorian, `char13` Kasper, `char14` Oskar, `char15` Tobias, `char17` Juno, `char18` Roan, `char19` Onyx. Jangan menebak gender dari penampilan saja.
- **Catatan revisi nama:** pada daftar awal, `char7` bernama Tobias (dianggap pria) dan `char15` bernama Ingrid (dianggap wanita). Setelah koreksi gender, nama keduanya ditukar agar cocok: `char7` = **Ingrid** (P) dan `char15` = **Tobias** (L).
- `char5`–`char18` memakai rig wajah lengkap (`eyeY`/`mouthY` disesuaikan per bentuk wajah kulit).
- `char19` sengaja tidak punya `face` karena full mask; `createSkinRig` dipanggil tanpa `faceConfig`.
- `char13` (helm + masker) menempatkan mata di area kulit tengah wajah (`eyeY 3.0`); bidang mulut berada di area masker gelap dan warna disamakan dengan masker.
- `char14` (masker bedah abu) menempatkan mata di bagian atas wajah (`eyeY 5.15`); mulut (`mouthY 1.7`, warna abu) tertutup layer masker `headHat`, jadi praktis tidak terlihat seperti masker bedah asli.
- `char6` (poni hitam menutupi hampir seluruh wajah) memakai wajah mini: mata kecil `0.95x0.62`, `showBrows: false`, mulut `0.85`.
- `char9`/`char17` memiliki area putih di dagu (masker/scarf) sehingga mulut memakai warna senada/lembut.

## Detail per Karakter Utama

### Kenz (`char1`)
- **Sifat:** cool, nonchalant, dingin, cuek.
- **Mata:** tipe kecil `2x1`, pupil merah maroon.
- **Ciri pembeda:** kontras dengan Kairo; ekspresi cenderung datar/tidak peduli.

### Kasya (`char2`)
- **Sifat:** baik, lembut, penyayang, pemalu.
- **Mata:** tipe besar, pupil magenta pudar.
- **Ciri pembeda:** ekspresi hangat dan mudah malu.

### Kairo (`char3`)
- **Sifat:** riang, badut, lucu — kebalikan dari Kenz.
- **Mata:** tipe besar, pupil cokelat default (`#2B1D14`).
- **Ciri pembeda:** energik dan suka melawak; `armStyle: 'slim'` di `characters.ts`.

### Rian (`char4`)
- **Sifat:** netral, oportunis — melakukan apa pun untuk keuntungan sendiri.
- **Mata:** tipe besar/menengah, pupil biru tua.
- **Ciri pembeda:** ekspresi tenang, sulit ditebak, motivasi selalu menguntungkan diri sendiri.

## Pemetaan ke Konfigurasi Wajah (`src/assets/expressions.ts`)
> Catatan: rig wajah otomatis terpasang lewat `createSkinRig(tex, armStyle, cfg.face)` (lihat `docs/04-visual-hak-cipta-monetisasi.md`). Nilai `face` di bawah sudah diterapkan di `characters.ts`. Koordinat `eyeY`/`mouthY` dalam px grid wajah 8x8 dari dagu (0..8); `eyeY` adalah **pusat** mata; `eyeY` dan `mouthY` di `characters.ts` sudah disesuaikan dengan baris tekstur yang terlihat (tidak tertutup layer rambut/topi).

| ID | `pupilColor` | `face` (`FaceConfig`) utama |
| --- | --- | --- |
| `char1` (Kenz) | `#800000` | `eyeWidth: 2, eyeHeight: 1, eyeY: 2.0`, `mouthY: 0.8`, `showShine: false` |
| `char2` (Kasya) | `#D8A0D8` | `eyeWidth: 2, eyeHeight: 2, eyeY: 1.9`, `mouthY: 0.8`, `showShine: true` |
| `char3` (Kairo) | `#2B1D14` | `eyeWidth: 2, eyeHeight: 2, eyeY: 3.1`, `mouthY: 0.95`, `showShine: true` |
| `char4` (Rian) | `#1E3A8A` | `eyeWidth: 2, eyeHeight: 2, eyeY: 2.6`, `mouthY: 0.95`, `showShine: true` |
| `char5` (Maren) | `#2E1D26` | `eyeWidth: 1.85, eyeHeight: 1.65, eyeSpacing: 1.8, eyeY: 2.05`, `mouthY: 0.8, mouthWidth: 1.55`, `browColor: #1B1418` |
| `char6` (Silas) | `#1B1310` | `eyeWidth: 0.95, eyeHeight: 0.62, eyeSpacing: 0.95, eyeY: 0.95`, `pupilWidth: 0.62, pupilHeight: 0.45`, `mouthY: 0.28, mouthWidth: 0.85`, `showShine: false, showBrows: false` |
| `char7` (Ingrid) | `#3B2A22` | `eyeWidth: 1.85, eyeHeight: 1.75, eyeSpacing: 1.8, eyeY: 2.0`, `mouthY: 0.8, mouthWidth: 1.65`, `browColor: #4A342B` |
| `char8` (Noelle) | `#4B2038` | `eyeWidth: 1.8, eyeHeight: 1.7, eyeSpacing: 1.75, eyeY: 2.0`, `mouthY: 0.78, mouthWidth: 1.5`, `browColor: #3B1728` |
| `char9` (Soren) | `#3D5E78` | `eyeWidth: 1.85, eyeHeight: 1.7, eyeSpacing: 1.8, eyeY: 1.95`, `mouthY: 0.78, mouthWidth: 1.55`, `eyeWhiteColor: #DCE8F2`, `browColor: #2B333D` |
| `char10` (Lucian) | `#3D3D46` | `eyeWidth: 1.85, eyeHeight: 1.75, eyeSpacing: 1.8, eyeY: 1.95`, `mouthY: 0.78, mouthWidth: 1.55`, `browColor: #A9A9B2` |
| `char11` (Devon) | `#3E2A20` | `eyeWidth: 1.85, eyeHeight: 1.75, eyeSpacing: 1.8, eyeY: 2.05`, `mouthY: 0.8, mouthWidth: 1.65`, `browColor: #2B1D17` |
| `char12` (Dorian) | `#2B1D14` | `eyeWidth: 1.9, eyeHeight: 2.0, eyeSpacing: 1.85, eyeY: 2.45`, `mouthY: 0.9, mouthWidth: 1.75`, `browColor: #231D1B` |
| `char13` (Kasper) | `#241C15` | `eyeWidth: 1.75, eyeHeight: 1.35, eyeSpacing: 1.8, eyeY: 3.0`, `mouthY: 1.3, mouthWidth: 1.2`, `mouthColor: #232525` (menyatu masker), `browColor: #1F1A15` |
| `char14` (Oskar) | `#3A2B22` | `eyeWidth: 1.85, eyeHeight: 1.75, eyeSpacing: 1.8, eyeY: 5.15`, `mouthY: 1.7, mouthWidth: 1.1`, `mouthColor: #4B4B4B` (di masker), `browColor: #5A4030` |
| `char15` (Tobias) | `#3C4654` | `eyeWidth: 1.75, eyeHeight: 1.65, eyeSpacing: 1.75, eyeY: 1.9`, `mouthY: 0.78, mouthWidth: 1.5`, `browColor: #5A5F66` |
| `char16` (Elise) | `#4A2F22` | `eyeWidth: 1.8, eyeHeight: 1.7, eyeSpacing: 1.72, eyeY: 1.9`, `mouthY: 0.75, mouthWidth: 1.45`, `browColor: #3A261E` |
| `char17` (Juno) | `#3B4A59` | `eyeWidth: 1.75, eyeHeight: 1.35, eyeSpacing: 1.75, eyeY: 2.9`, `mouthY: 0.85, mouthWidth: 1.1`, `mouthColor: #DDDDDF`, `browColor: #6E6E76` |
| `char18` (Roan) | `#3F2B1D` | `eyeWidth: 1.8, eyeHeight: 1.55, eyeSpacing: 1.8, eyeY: 2.55`, `mouthY: 0.68, mouthWidth: 1.9`, `browColor: #33241B` |
| `char19` (Onyx) | — | tanpa `face` (full mask) |

- Semua karakter `char5`–`char18` memakai `showShine: true` (kecuali `char6` agar mata mini tetap bersih).
- Standar mata dasar mengikuti skin Minecraft 64x64: 2x2 px. Ukuran besar (3x4/4x4) hanya untuk ekspresi `shock`/kaget lewat `eyeScaleX/Y` preset `'shock'` (1.5x1.9 dari basis 2x2).
- Warna kulit `skinColor` di `face` dipakai untuk kelopak mata saat berkedip; sesuaikan dengan warna wajah pada tekstur.
- Nama karakter, `pupilColor`, `skinColor`, dan `face` sudah diterapkan di `src/assets/characters.ts`; label pembicara caption di `src/episodes/ep01.ts` memakai nama karakter (Kasya, Kenz, Rian).
- Demo kantor (`OfficeDemo` di `src/scenes/OfficeDemoScene.tsx`, data di `src/episodes/demoOffice.ts`) memakai rig wajah lengkap: Rian `'sad'` (kelelahan), Kenz `'neutral'` (datar cool), Kairo `'shock'` (kaget), Kasya `'blush'` (malu, mata melirik bergiliran).
- Verifikasi visual: komposisi `Headshot` (`npx remotion still src/index.ts Headshot out/skincheck/headN.jpeg --props='{"characterId":"charN"}'`) atau `PoseLab`; hasil cek sesi 18 ada di `out/skincheck/heads/head5..19.jpeg` dan contact sheet `out/skincheck/sheet-heads.jpg`.
