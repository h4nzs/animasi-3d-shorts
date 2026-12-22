# Karakteristik Karakter & Skin

Referensi baku untuk 4 karakter orisinal proyek. Data ini menjadi acuan saat menulis dialog, memilih pose/ekspresi, dan mengatur wajah di `src/assets/expressions.ts`.

| ID / File | Nama | Sifat | Tipe Mata | Warna Pupil |
| --- | --- | --- | --- | --- |
| `char1` / `public/skins/char1.png` | **Kenz** | Cool, nonchalant, dingin, cuek | 2x1 | Merah maroon (`#800000`) |
| `char2` / `public/skins/char2.png` | **Kasya** | Baik, lembut, penyayang, pemalu | Besar | Magenta pudar (`#D8A0D8`) |
| `char3` / `public/skins/char3.png` | **Kairo** | Riang, badut, lucu (kebalikan Kenz) | Besar | Cokelat (`#2B1D14`, default) |
| `char4` / `public/skins/char4.png` | **Rian** | Netral; melakukan apa pun demi keuntungan sendiri | Besar/menengah | Biru tua (`#1E3A8A`) |

## Detail per Karakter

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
> Catatan: rig wajah kini otomatis terpasang lewat `createSkinRig(tex, armStyle, cfg.face)` (lihat `docs/04-visual-hak-cipta-monetisasi.md`). Nilai `face` di bawah sudah diterapkan di `characters.ts`:

| ID | `pupilColor` | `face` (`FaceConfig`) |
| --- | --- | --- |
| `char1` (Kenz) | `#800000` (merah maroon) | `eyeWidth: 2, eyeHeight: 1, eyeY: 1.5` (baris pixel kedua dari bawah), `mouthY: 0.8`, `showShine: false` |
| `char2` (Kasya) | `#D8A0D8` (magenta pudar) | `eyeWidth: 2, eyeHeight: 2, eyeY: 2.9` (sedikit lebih rendah), `mouthY: 0.8`, `showShine: true` |
| `char3` (Kairo) | `#2B1D14` (default) | `eyeWidth: 2, eyeHeight: 2, eyeY: 3.1`, `mouthY: 0.95` (atas pixel baris pertama dari bawah), `showShine: true` |
| `char4` (Rian) | `#1E3A8A` (biru tua) | `eyeWidth: 2, eyeHeight: 2, eyeY: 2.6`, `mouthY: 0.95`, `showShine: true` |

- Standar mata dasar mengikuti skin Minecraft 64x64: 2x2 px. Ukuran besar (3x4/4x4) hanya untuk ekspresi `shock`/kaget lewat `eyeScaleX/Y` preset `'shock'` (1.5x1.9 dari basis 2x2).
- Nama karakter, `pupilColor`, `skinColor`, dan `face` sudah diterapkan di `src/assets/characters.ts`; label pembicara caption di `src/episodes/ep01.ts` memakai nama karakter (Kasya, Kenz, Rian).
- Demo kantor (`OfficeDemo` di `src/scenes/OfficeDemoScene.tsx`, data di `src/episodes/demoOffice.ts`) memakai rig wajah lengkap: Rian `'sad'` (kelelahan), Kenz `'neutral'` (datar cool), Kairo `'shock'` (kaget), Kasya `'blush'` (malu, mata melirik bergiliran).
