# Storytelling, Hooks, Pacing & Kamera 9:16

Sekitar **65% penonton pergi dalam 3 detik pertama**. Jangan pernah membuka video dengan salam ("Halo guys"), intro logo, atau kalimat basa-basi.

## Edukasi vs Meme / Komedi Random
| Elemen | Edukasi / Explainer (15-60s+) | Meme / Komedi / Skit (7-35s) |
| --- | --- | --- |
| **Hook (0-3s)** | Tampilkan hasil akhir atau klaim mengejutkan + teks besar di frame 1. | *Visual whiplash*: langsung di tengah aksi atau ekspresi konyol karakter. |
| **Struktur** | *Linear Build* atau *Before-After-Bridge*. Beri 1 fakta cepat di 10s pertama & pengait ulang di ~15s / ~30s. | *Setup -> Eskalasi -> Twist / Punchline*. Jangan buat twist yang butuh penjelasan. |
| **Pacing** | Ganti sudut kamera / zoom / pop-up setiap **1,5-3 detik**. | Potongan cepat + SFX keras tepat di beat lelucon. |
| **Panjang Naskah** | ~80% kapasitas bicara (60-90 kata untuk 20-30s) agar SFX & jeda bernapas. | Caption maks **~3 kata/detik**, tiap frasa tampil min 1 detik. |
| **Penutup** | Hard cut atau CTA singkat di caption (median viral 3D Claude di X: **26s**). | Putus tepat di punchline (tanpa outro) atau sambung ke frame 0 (**seamless loop**). |

## Mekanika Seamless Loop (Kejar Replay >100%)
- Paling efektif di durasi **20-25 detik** (maks 35 detik).
- **Jembatan kalimat:** akhiri video dengan potongan kalimat yang langsung menyambung ke kalimat pembuka (*"...dan itulah alasan kenapa..."* -> *"jangan pernah pencet tombol merah!"*).
- **Match frame:** samakan posisi kamera, target, FOV, dan pose karakter frame terakhir dengan frame `0`.
- Pindahkan CTA ("Follow / Part 2?") ke **caption deskripsi**, bukan di dalam badan video.

## Preset Kamera (`src/assets/camera.ts`)
- `hook-push-in`: 0-2s, *low-angle* maju cepat ke karakter utama.
- `wide-lineup`: menampilkan 4 karakter sekaligus dengan lega.
- `two-shot`: dialog 2 karakter agak menyamping.
- `closeup`: fokus ekspresi wajah saat bicara / menjelaskan.
- `punch-in`: snap zoom cepat + *dutch tilt* -4 derajat untuk kaget / punchline.
- `reveal-pullback`: mundur halus menampilkan dunia voxel sebagai penutup.

## Zona Aman Caption 1080x1920 (`src/components/Captions.tsx`)
- `left: 72px`, `right: 150px` (bebas tombol Like/Comment/Share/Save).
- `bottom: 360px` (bebas deskripsi, nama akun, audio bar, dan seek bar).
- `top: 250px` jika memakai `placement="top"`.
