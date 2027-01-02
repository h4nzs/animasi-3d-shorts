# Karakteristik Karakter & Skin

Referensi baku untuk 19 karakter orisinal proyek (4 karakter utama + 15 karakter pendukung untuk latar/pedestrian dan episode tertentu). Data ini menjadi acuan saat menulis dialog, memilih pose/ekspresi, dan mengatur wajah di `src/assets/expressions.ts`.

## 4 Karakter Utama

| ID / File | Nama | Sifat / Peran | Tipe Mata | Warna Pupil |
| --- | --- | --- | --- | --- |
| `char1` / `public/skins/char1.png` | **Kenz** | Cool, nonchalant, dingin, cuek | 2×1.55 (half-lidded) | Merah maroon (`#800000`, iris `#A01A1A`) |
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
- **Gaya wajah blocky detail (2027-01-02):** seluruh wajah tetap dibangun dari blok/piksel persegi khas Minecraft (bukan kurva vektor): sclera putih, iris berlapis (rim gelap, band atas terang, band bawah gelap, core pupil, 1 highlight kotak besar + 1 kecil), garis bulu mata atas tebal, kelopak kulit yang menutup saat kedip, alis blocky melengkung 5 segmen, mulut melengkung bertangga (7 varian tertutup + mulut terbuka dengan bingkai bibir tipis + rongga gelap, tanpa gigi; lidah berupa 2 blok pink kecil di tengah-bawah rongga, tidak menempel bibir bawah — L-169/L-170), blush blocky, keringat & air mata berbentuk tetes blocky.
- **Perempuan (Kasya, Maren, Ingrid, Noelle, Soren, Elise):** `lashes: true` menambah sayap bulu mata lentik bertangga (3 blok keluar-atas di sudut luar + 1 tick bulu mata bawah), `lipColor` rose/mauve, `browThickness: 0.26–0.27`, `browArch: 0.55–0.62`, `mouthCurve: 0.36–0.6`. Pria memakai alis lebih tebal/datar dan mulut gelap `mouthColor` (kecuali setelan masker).

## Detail per Karakter Utama

### Kenz (`char1`)
- **Sifat:** cool, nonchalant, dingin, cuek.
- **Mata:** sclera putih lebar `2×1.55` + iris merah berlapis (`#800000` rim, `#A01A1A` iris), kelopak atas half-lidded (`baseLidCover: 0.24`), tanpa highlight (`showShine: false`) — mengikuti gaya mata Kenz di referensi `~/Downloads/noeleXkenz.png`.
- **Ciri pembeda:** kontras dengan Kairo; mulut tertutup varian datar blocky (`mouthCurve: 0`), ekspresi cenderung datar/tidak peduli.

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
| `char1` (Kenz) | `#800000` | `irisColor: #A01A1A, eyeWidth: 2, eyeHeight: 1.55, eyeY: 2.05`, `mouthY: 0.8`, `showShine: false`, `baseLidCover: 0.24`, `lashColor: #211014`, `browThickness: 0.32, browArch: 0.22`, `mouthCurve: 0` |
| `char2` (Kasya) | `#D8A0D8` | `eyeWidth: 2, eyeHeight: 2, eyeY: 1.9`, `mouthY: 0.8`, `showShine: true`, `browColor: #4A2E26`, `lashColor: #1C1014`, `lipColor: #C46A7C`, `lashes: true, lashLength: 1.0`, `baseLidCover: 0.03`, `browThickness: 0.26, browArch: 0.58`, `mouthCurve: 0.55` |
| `char3` (Kairo) | `#2B1D14` | `eyeWidth: 2, eyeHeight: 2, eyeY: 3.1`, `mouthY: 0.95`, `showShine: true` |
| `char4` (Rian) | `#1E3A8A` | `eyeWidth: 2, eyeHeight: 2, eyeY: 2.6`, `mouthY: 0.95`, `showShine: true` |
| `char5` (Maren) | `#2E1D26` | `eyeWidth: 1.85, eyeHeight: 1.65, eyeSpacing: 1.8, eyeY: 2.05`, `mouthY: 0.8, mouthWidth: 1.55`, `browColor: #1B1418`, `lashColor: #160E12`, `lipColor: #A34A5C`, `lashes: true, lashLength: 0.95`, `baseLidCover: 0.05`, `browThickness: 0.26, browArch: 0.62`, `mouthCurve: 0.42` |
| `char6` (Silas) | `#1B1310` | `eyeWidth: 0.95, eyeHeight: 0.62, eyeSpacing: 0.95, eyeY: 0.95`, `pupilWidth: 0.62, pupilHeight: 0.45`, `mouthY: 0.28, mouthWidth: 0.85`, `showShine: false, showBrows: false` |
| `char7` (Ingrid) | `#3B2A22` | `eyeWidth: 1.85, eyeHeight: 1.75, eyeSpacing: 1.8, eyeY: 2.0`, `mouthY: 0.8, mouthWidth: 1.65`, `browColor: #4A342B`, `lashColor: #1E1210`, `lipColor: #B05763`, `lashes: true, lashLength: 1.0`, `baseLidCover: 0.04`, `browThickness: 0.27, browArch: 0.56`, `mouthCurve: 0.48` |
| `char8` (Noelle) | `#4B2038` | `eyeWidth: 1.8, eyeHeight: 1.7, eyeSpacing: 1.75, eyeY: 2.0`, `mouthY: 0.78, mouthWidth: 1.5`, `browColor: #3B1728`, `lashColor: #170B12`, `lipColor: #9A3E57`, `lashes: true, lashLength: 1.05`, `baseLidCover: 0.04`, `browThickness: 0.26, browArch: 0.55`, `mouthCurve: 0.6` |
| `char9` (Soren) | `#3D5E78` | `eyeWidth: 1.85, eyeHeight: 1.7, eyeSpacing: 1.8, eyeY: 1.95`, `mouthY: 0.78, mouthWidth: 1.55`, `eyeWhiteColor: #DCE8F2`, `browColor: #2B333D`, `lashColor: #18222B`, `lipColor: #845265`, `lashes: true, lashLength: 1.0`, `baseLidCover: 0.04`, `browThickness: 0.26, browArch: 0.55`, `mouthCurve: 0.36` |
| `char10` (Lucian) | `#3D3D46` | `eyeWidth: 1.85, eyeHeight: 1.75, eyeSpacing: 1.8, eyeY: 1.95`, `mouthY: 0.78, mouthWidth: 1.55`, `browColor: #A9A9B2`, `lashColor: #5B5B66`, `browThickness: 0.34, browArch: 0.3` |
| `char11` (Devon) | `#3E2A20` | `eyeWidth: 1.85, eyeHeight: 1.75, eyeSpacing: 1.8, eyeY: 2.05`, `mouthY: 0.8, mouthWidth: 1.65`, `browColor: #2B1D17` |
| `char12` (Dorian) | `#2B1D14` | `eyeWidth: 1.9, eyeHeight: 2.0, eyeSpacing: 1.85, eyeY: 2.45`, `mouthY: 0.9, mouthWidth: 1.75`, `browColor: #231D1B` |
| `char13` (Kasper) | `#241C15` | `eyeWidth: 1.75, eyeHeight: 1.35, eyeSpacing: 1.8, eyeY: 3.0`, `mouthY: 1.3, mouthWidth: 1.2`, `mouthColor: #232525` (menyatu masker), `browColor: #1F1A15`, `baseLidCover: 0.14`, `browThickness: 0.32, browArch: 0.3`, `mouthCurve: 0.05` |
| `char14` (Oskar) | `#3A2B22` | `eyeWidth: 1.85, eyeHeight: 1.75, eyeSpacing: 1.8, eyeY: 5.15`, `mouthY: 1.7, mouthWidth: 1.1`, `mouthColor: #4B4B4B` (di masker), `browColor: #5A4030` |
| `char15` (Tobias) | `#3C4654` | `eyeWidth: 1.75, eyeHeight: 1.65, eyeSpacing: 1.75, eyeY: 1.9`, `mouthY: 0.78, mouthWidth: 1.5`, `browColor: #5A5F66`, `lashColor: #4A4F56`, `browThickness: 0.32, browArch: 0.32` |
| `char16` (Elise) | `#4A2F22` | `eyeWidth: 1.8, eyeHeight: 1.7, eyeSpacing: 1.72, eyeY: 1.9`, `mouthY: 0.75, mouthWidth: 1.45`, `browColor: #3A261E`, `lashColor: #1B100D`, `lipColor: #B3565B`, `lashes: true, lashLength: 0.95`, `baseLidCover: 0.04`, `browThickness: 0.26, browArch: 0.55`, `mouthCurve: 0.45` |
| `char17` (Juno) | `#3B4A59` | `eyeWidth: 1.75, eyeHeight: 1.35, eyeSpacing: 1.75, eyeY: 2.9`, `mouthY: 0.85, mouthWidth: 1.1`, `mouthColor: #DDDDDF`, `browColor: #6E6E76`, `baseLidCover: 0.14`, `browThickness: 0.28, browArch: 0.4`, `mouthCurve: 0.2` |
| `char18` (Roan) | `#3F2B1D` | `eyeWidth: 1.8, eyeHeight: 1.55, eyeSpacing: 1.8, eyeY: 2.55`, `mouthY: 0.68, mouthWidth: 1.9`, `browColor: #33241B` |
| `char19` (Onyx) | — | tanpa `face` (full mask) |

- Semua karakter `char5`–`char18` memakai `showShine: true` (kecuali `char6` agar mata mini tetap bersih); Kenz `char1` juga `showShine: false`.
- Field `FaceConfig` baru (opsional, 2027-01-02): `irisColor` (iris beda dari pupil), `lashColor`, `lashes`, `lashLength`, `lipColor`, `baseLidCover` (0..0.45, kelopak menutup sebagian permanen), `browThickness`, `browArch`, `mouthCurve` (0 datar .. 1 manis), `eyeHighlightColor`. Field lama tetap.
- Ambang mulut terbuka di `applyFaceExpression` (L-168): `openness = clamp((mouthScaleY - 0.92)/0.58, 0, 1.15)`, `isOpen = openness > 0.1`; nilai `mouthScaleY` ≤ ~0.98 memilih varian mulut tertutup (`neutral→flat/soft` menurut `mouthCurve`, `happy→smile`, `angry→stern`, `sad→frown`, `smug→smirk`, `blush→shy`), di atasnya mulut terbuka blocky berisi bingkai bibir tipis + rongga gelap + lidah 2 blok pink kecil di dalam rongga (tengah-bawah, bukan di ujung bibir bawah; tanpa gigi; L-169/L-170). Lidah disembunyikan untuk `shock`/`sad` dan saat `openness ≤ .22`. Preset `happy` default `mouthScaleX 1.2, mouthScaleY 1.25`; override `mouthScaleY` .85-.95 tetap senyum tertutup.
- Layer Z baru (`expressions.ts`): `Z_LASH = 4.48px` sengaja di depan `headHat` (4.45px) agar garis mata & bulu mata lentik tidak hilang di balik poni/rambut; kelopak `Z_LID 4.075px`, alis `4.10px`, mulut `4.05–4.066px`, FX `4.50px`.
- Standar mata dasar mengikuti skin Minecraft 64x64: 2x2 px. Ukuran besar (3x4/4x4) hanya untuk ekspresi `shock`/kaget lewat `eyeScaleX/Y` preset `'shock'` (1.3x1.55, `pupilScale .58` dari basis 2x2; kelopak `baseLidCover` dikali .15 saat shock agar mata melebar).
- Warna kulit `skinColor` di `face` dipakai untuk kelopak mata saat berkedip; sesuaikan dengan warna wajah pada tekstur.
- Nama karakter, `pupilColor`, `skinColor`, dan `face` sudah diterapkan di `src/assets/characters.ts`; label pembicara caption di `src/episodes/ep01.ts` memakai nama karakter (Kasya, Kenz, Rian).
- Demo kantor (`OfficeDemo` di `src/scenes/OfficeDemoScene.tsx`, data di `src/episodes/demoOffice.ts`) memakai rig wajah lengkap: Rian `'sad'` (kelelahan), Kenz `'neutral'` (datar cool), Kairo `'shock'` (kaget), Kasya `'blush'` (malu, mata melirik bergiliran).
- Verifikasi visual: komposisi `Headshot` (`npx remotion still src/index.ts Headshot out/skincheck/headN.jpeg --props='{"characterId":"charN"}'`), `FaceLab` (8 preset / props `cells` override, `npx remotion still src/index.ts FaceLab out/facelab/labN.jpeg --props='{"characterId":"charN"}'`), atau `PoseLab`; hasil cek sesi 18 ada di `out/skincheck/heads/head5..19.jpeg` dan contact sheet `out/skincheck/sheet-heads.jpg`; hasil redesign wajah blocky 2027-01-02 ada di `out/skincheck/new3/head1..18.jpeg` + `sheet-zoom.jpg` + `lash-check.png`, tuning ekspresi di `out/facelab/v3/` dan `v4/`, checkpoint Clip02 `out/cek-clip02-face/` + `out/cek-clip02-face2/`.
