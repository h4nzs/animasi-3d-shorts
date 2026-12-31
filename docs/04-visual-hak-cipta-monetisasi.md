# Konsistensi Visual, Hak Cipta & Monetisasi Indonesia

## Konsistensi Visual (4 Karakter Orisinal)
- **Skin 64x64 / 128x128 / 256x256 (rasio wajib 1:1):** UV mapping di `src/assets/hero.ts` ter-normalisasi `[0..1]`, memakai `NearestFilter`, dan seluruh **layer kedua** (kepala, badan, lengan, kaki) aktif. Hindari skin legacy rasio 2:1 (`64x32`).
- **Dunia Voxel Orisinal (`src/assets/world.ts`):** Tekstur 16x16 prosedural (`DataTexture`) dengan `InstancedMesh`, deterministik via PRNG ber-seed.
- **Jangan duplikasi geometri:** Semua perubahan karakter hanya lewat `CHARACTERS` (`src/assets/characters.ts`) dan `applyHeroPose()`.

## Aturan Hak Cipta & Kebijakan AI
- **Karakter Roblox:** Jangan gunakan logo, nama mirip "Roblox"/"Blox", atau avatar klasik R6/R15 untuk komersial tanpa izin tertulis.
- **Dunia Minecraft:**
  - Diperbolehkan untuk video gratis bermonetisasi iklan selama memuat cerita/komedi/edukasi orisinal.
  - **Wajib disclaimer tidak resmi** di deskripsi:
    `NOT AN OFFICIAL MINECRAFT [PRODUCT/SERVICE/EVENT]. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.`
  - **Jangan distribusikan ulang** tekstur default `.jar` Minecraft (termasuk dalam repo GitHub publik atau template yang dijual). Untuk jangka panjang & aman endorsement, pertahankan tekstur prosedural 16x16 di `world.ts`.
  - Hindari musik pop berhak cipta (rawan Content ID).
- **Label AI:** Animasi 3D bergaya kartun/blocky secara eksplisit **bebas dari kewajiban label AI fotorealistis** di YouTube & TikTok. Namun, konten template massal tanpa orisinalitas tetap bisa didemonetisasi sebagai *"inauthentic content"*.
- **Rekreasi klip referensi (audio viral YouTube, L-158):** Boleh dipakai sebagai selingan penarik penonton dengan visual 100% animasi 3D orisinal; **jangan pernah menyertakan potongan video asli**. Wajib tulis kredit kreator asli di deskripsi & komentar pin (`Original audio by @NamaYouTuber`), pilih klip tanpa musik berhak cipta di belakang suara (hindari Content ID), dan jaga episode orisinal tetap menjadi tulang punggung channel yang aman monetisasi. Kreator asli tetap berhak mengajukan keberatan; jika keberatan, turunkan/privasi video. Alur lengkap ada di `docs/01-workflow-produksi.md`.
- **Kebijakan bahasa & nada (L-150):** Dialog boleh santai, memakai slang, sindiran, sarkasme, roast, dan **kata kasar ringan–sedang** (ID/EN) selama cocok dengan karakter, alur cerita, dan audiens. Ini bagian dari gaya bercerita proyek, bukan pelanggaran hak cipta. **Batas:** tanpa slur/ujaran kebencian SARA, pelecehan seksual, body-shaming permanen, ancaman nyata, atau konten dewasa eksplisit; untuk konten yang ditargetkan monetisasi/brand, hindari umpatan berat yang memicu age-restriction/demonetisasi. Cek pedoman komunitas platform saat rilis final.

## Realita Monetisasi di Indonesia (Snapshot Des 2026)
- **YouTube Shorts & Long-Form (YPP):** **Tersedia di ID.** Hingga 31 Jan 2027: 1.000 subs + 10 jt views Shorts/90 hr (atau 4.000 jam tayang). **Mulai 1 Feb 2027:** syarat masuk baru naik 2x lipat ke **20 jt views/90 hr** (8.000 jam tayang), dan gajian bulanan pool Shorts butuh min 10 jt views/90 hr. RPM Shorts ID kecil (~Rp143k–Rp802k/1 jt views), jadi pertimbangkan kompilasi *long-form* atau audiens global/EN.
- **TikTok:** **Creator Rewards TIDAK tersedia di ID** (hanya 8 negara). Monetisasi di ID via **TikTok Affiliate** (min 600 followers + KTP), LIVE Gifts, & Brand Deals.
- **Instagram Reels:** **Reels Bonus TIDAK tersedia di ID**. Monetisasi via Gifts (500 followers), Subscriptions (10.000 followers), Affiliate, & Brand Deals. (Akun fokus anak-anak diblokir dari Gifts/Subscriptions.)
- **Facebook Reels (FCM):** **Didukung di ID (invite-only)** lewat Facebook Pro/Page. **Peringatan:** gunakan **satu bahasa saja** dalam satu Reel.
- **Shopee Video / SnackVideo / X:** Pelengkap distribusi (Shopee Affiliate untuk barang fisik; X Original Content Rewards wajib X Premium + impresi verified).
- **Monetisasi Hari ke-1 (Margin Tertinggi):** Gunakan video pendek sebagai corong ke produk digital (template/prompt/skill animasi via Lynk.id, Mayar, Biver, atau Gumroad), affiliate, dan jasa animasi komersial.

## Sistem Ekspresi Wajah (`src/assets/expressions.ts`)
- Modul `src/assets/expressions.ts` menyediakan rig wajah (mata, pupil, alis, mulut, blush, keringat) untuk skin **wajah kosong tanpa mata bawaan**.
- **Status integrasi:** `createSkinRig(texture, armStyle, faceConfig?)` di `hero.ts` otomatis memanggil `createFaceRig()` bila `faceConfig` diberikan, menempelkan `face.root` ke `rig.head`, dan menyimpannya di `rig.face`. `CHARACTERS` di `characters.ts` sudah mendefinisikan `face` untuk keempat karakter; panggil `applyFaceExpression(rig.face, frame, fps, preset, overrides)` tiap frame (contoh di `ShortScene.tsx` dan `OfficeDemoScene.tsx`).
- Seluruh ukuran & posisi memakai grid wajah **8x8 px** (dagu `y = 0`, puncak `y = 8`), termasuk untuk skin **128x128** (tidak perlu dikali 2).
- **Layering Z wajib:** mata/alis/mulut di belakang `headHat` (`4.03–4.10 * PX`) agar poni/kacamata tetap di depan; efek `blush` & `sweat` di depan `headHat` (`4.50 * PX`).
- **Preset tersedia:** `'neutral' | 'happy' | 'talk' | 'shock' | 'angry' | 'sad' | 'smug' | 'blush'`.
- **Override manual:** `lookX`/`lookY` (-1..1, otomatis ter-clamp ke ukuran mata), `eyeScaleX`/`eyeScaleY`, `pupilScale`, `blink` (0..1), `browTilt`, `browY`, `mouthScaleX`/`mouthScaleY`, `blush` (0..1), `sweat`, `autoBlink`, dan `blinkOffset`.
- **Default:** `pupilColor` cokelat gelap `#2B1D14` (bisa diubah per karakter di `src/assets/characters.ts`).
- **Contoh cepat:**
  - Mata standar skin 64x64 (2x2 px): `eyeWidth: 2, eyeHeight: 2, showShine: true` — ukuran dasar yang dipakai semua karakter.
  - Mata sipit (2x1 px): `eyeWidth: 2, eyeHeight: 1, showShine: false`
  - Mata besar (3x4/4x4 px) **jangan** dijadikan default; pakai preset `'shock'` yang memperbesar mata ~1.5x1.9 dari basis 2x2.

## Rig Sendi Tubuh (`src/assets/hero.ts`)
- Setiap karakter memiliki sendi **pinggang (`waist`)**, **siku (`leftElbow`/`rightElbow`)**, dan **lutut (`leftKnee`/`rightKnee`)** — mendukung skin 64x64/128x128 dan seluruh layer kedua.
- **Aturan arah tekuk wajib (karakter menghadap `+Z`):**
  - Siku menekuk ke depan: `elbow.rotation.x <= 0`.
  - Lutut menekuk ke belakang: `knee.rotation.x >= 0`.
  - Pinggang membungkuk ke depan: `waist.rotation.x > 0` (condong ke belakang/kaget: `< 0`).
- **Preset pose tersedia:** `'idle' | 'walk' | 'run' | 'talk' | 'shock' | 'wave' | 'sit' | 'type' | 'sitLean' | 'shy' | 'startled'`.
  - `'type'`: duduk membungkuk mengetik, tangan kiri menopang pipi (kelelahan).
  - `'sitLean'`: duduk menyender santai ke kursi.
  - `'shy'`: berdiri malu-malu, tangan dikatupkan di depan, goyang halus.
  - `'startled'`: berdiri kaget dengan kedua tangan terangkat dekat pipi (versi lebih ekspresif dari `'shock'`).

## Gaya Visual Hybrid: Dunia & Properti Low-Poly (`src/assets/environments/` & `src/assets/props/`)
- **Prinsip visual:** Karakter tetap bergaya blocky/Minecraft (`hero.ts`), sedangkan latar & barang kecil memakai gaya **stylized low-poly** matte (`MeshLambertMaterial`/`MeshToonMaterial`) agar lebih ekspresif, terbaca jelas di layar HP, dan bebas hak cipta.
- **Folder modular:**
  - `src/assets/world.ts` tetap disimpan utuh untuk set outdoor voxel.
  - `src/assets/environments/` untuk latar per lokasi. Saat ini tersedia `office.ts`; lokasi lain (`cozyRoom`, `cityStreet`, `forestLowPoly`) masih rencana pengembangan.
  - `src/assets/props/` untuk barang reusable (`officeProps.ts`: meja, kursi, laptop, cangkir).
- **Skala proporsi wajib (karakter tinggi `2.0` unit, lantai `y = 0`):**
  - Kursi duduk: tinggi dudukan `~0.40` unit (cocok dengan pose duduk: pinggul di `y ≈ 0.39`)
  - Meja kerja: `~0.95-1.0` unit
  - Pintu ruangan: `~2.4-2.6` unit
  - Barang kecil (laptop, cangkir, HP): `~0.25-0.6` unit
- **Menempel barang ke tangan:** attach ke `rig.rightElbow` atau `rig.leftElbow` pada posisi `(0, -6 / 16, 0.14)` agar ikut bergerak mengikuti tekukan siku.
- **Performa & keamanan:** Bangun properti dari primitif Three.js (tanpa tekstur fotorealistis, tanpa `.glb` berat kecuali CC0 `<1 MB` dengan `delayRender()`). Selalu buka sisi depan/kanan ruangan untuk sudut kamera 9:16.
