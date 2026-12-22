# Lab Aset Visual: Environment, Props & Pose Baru

Katalog hasil eksperimen visual (23 Des 2026) beserta cara render cepat lewat
komposisi lab. Semua aset deterministik, low-poly, tanpa texture eksternal,
dan memakai konvensi lantai `y = 0` / skala `1 blok = 1.0 unit`.

Hasil gambar ada di `out/lab/` (gitignored):
- `sheet-env.jpg` — cozyRoom, nightStreet, cafe
- `sheet-prop.jpg` — prop-small & prop-furniture
- `sheet-pose.jpg` — slump, facepalm, think, point, cheer, panic
- `existing-shortscene.jpeg` — cek `ShortScene` frame 30 (voxel + caption)

---

## 1. Environment Baru (`src/assets/environments/extra.ts`)

| Fungsi | Tema | Isi utama | Status visual |
| --- | --- | --- | --- |
| `createCozyRoomEnvironment()` | Kamar tidur hangat | Lantai kayu, dinding krem, jendela malam + bulan, tempat tidur, sofa ungu kecil, lampu lantai pink, meja samping + kotak piza, jam dinding, poster, string light 8 bohlam | Baik; lampu sudah digeser ke kanan (`x = 1.05, z = 0.55`) agar tidak menutupi karakter |
| `createNightStreetEnvironment()` | Gang kota malam | Aspal gelap, dinding kiri-kanan, neon hijau/kuning & pink/cyan, lampu jalan + kerucut cahaya, genangan air transparan, kardus, kotak piza | Cukup; karakter terbaca setelah ambient 0.8 + fill light depan. Neon kanan di luar frame & skyline tertutup dinding belakang — perbaiki bila dipakai final |
| `createCafeEnvironment()` | Kafe hangat | Counter kayu + mesin kopi + 3 cangkir, rak 2 tingkat berisi toples & bungkus kopi, papan menu kapur, 3 lampu gantung, meja bundar + 2 stool, tanaman pot, karpet merah | Baik; kedalaman & detail paling kaya |

Tips lighting dari eksperimen:
- Adegan malam butuh **ambient ≥ 0.75–0.8** + directional `#BFDBFE` 0.9 + **pointLight fill di depan karakter** (bukan hanya rim neon); tanpa itu karakter blocky gelap jadi silhouette.
- `MeshBasicMaterial` untuk bohlam, layar, neon, dan genangan (tidak butuh lighting) — hemat & konsisten.
- Lampu lantai/prop tinggi jangan diletakkan di garis kamera–subjek; geser menyamping.

---

## 2. Props Baru (`src/assets/props/extraProps.ts`)

Semua origin di **alas `y = 0`** (kecuali jam dinding & neon: origin di tengah, untuk ditempel di dinding).

| Fungsi | Deskripsi | Tinggi/ukuran | Cocok untuk |
| --- | --- | --- | --- |
| `createRedButton()` | Tombol merah di kotak kuning-hitam + glow | ~0.55 | Premis "JANGAN PENCET ITU!" |
| `createPizzaBox()` | Kotak piza cokelat + pita merah + logo | 0.62 × 0.15 × 0.62 | Twist pemanggil piza / kardus |
| `createPhone()` | Ponsel berdiri, layar biru + 3 notifikasi | ~0.8 | Notifikasi, grup chat, doomscrolling |
| `createWallClock()` | Jam dinding bulat, jarum ~10:10 | radius 0.36 | Detik terakhir kantor, "4:59" |
| `createFloorLamp(shade, glow)` | Lampu lantai dengan shade & bohlam | ~1.9 | Cozy room, ruang santai |
| `createNeonSign(c1, c2)` | Papan neon dua warna abstrak | 1.5 × 1.0 | Gang malam, kafe, bar |
| `createCardboardBox()` | Kardus + lakban + label | 0.8 × 0.7 × 0.7 | Pindahan, paket, "barang bukti" |
| `createCoffeeMachine()` | Mesin kopi + panel hijau + cangkir | ~0.62 | Kafe, pantri kantor |
| `createBed()` | Tempat tidur single + selimut + bantal | 1.3 × 2.1 | Kamar, tidur kantor |
| `createSofa(color)` | Sofa 2 dudukan + bantal | 1.7 × 0.9 | Kamar, ruang tamu, kafe |

Catatan: prop lab lama (`createDesk`, `createChair`, `createLaptop`, `createMug`) tetap di `officeProps.ts`. Semua modul mengekspor `disposeGroup`.

---

## 3. Pose Baru (`src/assets/hero.ts`, `HeroPose`)

| Pose | Karakter contoh | Deskripsi & sudut kunci | Status visual |
| --- | --- | --- | --- |
| `slump` | Rian (`char4`) | Duduk ambruk, kepala terkulai ke meja. `body.y=-0.36`, `waist.x=0.95±0.02`, `head.x=0.25`, lengan `(-1.05, 0, ±0.12)`, siku `-0.25`; butuh meja di `z≈0.52` | Terbaca jelas dari kamera 3/4 (`[1.5,1.45,4.9]` → lookAt `[0,0.9,0.25]`) |
| `facepalm` | Kenz (`char1`) | Duduk menutup dahi dengan tangan kanan. `rightArm=(-2.0, 0, 0.6)`, elbow `-1.5`, `waist.x=0.22`, `head.x=0.26` | Tangan menutupi dahi/mata — terbaca |
| `think` | Kasya (`char2`) | Berdiri, tangan kanan ke dagu, kiri melipat. `rightArm=(-0.95,0,0.7)`, elbow `-1.75`; `leftArm=(-0.35,0,-0.32)`, elbow `-1.35` | Tangan di dagu/mulut, sedikit malu — terbaca |
| `point` | Kairo (`char3`) | Berdiri menunjuk diagonal ke samping-depan. `rightArm=(-1.1,0,-0.8)`, elbow `-0.1`, `head.y=-0.25`, tangan kiri santai | Terbaca; menunjuk lurus ke kamera tidak terbaca (foreshortening) |
| `cheer` | Kairo (`char3`) | Kedua tangan ke atas (`x=-2.7`, `z=±0.25`), memantul `|sin(t*6)|` | Terbaca jelas |
| `panic` | Kairo (`char3`) | Tangan mengibas cepat (`x=-0.9`, `z=∓0.55+sin(t*14)*0.2`), siku `-1.9`, kaki jalan di tempat | Terbaca jelas; ekspresi `shock` |

Aturan teknis:
- **Terapkan pose sinkron saat render** (`applyHeroPose` dipanggil di body komponen setelah rig ada), **jangan di `useEffect`** — still headless Remotion bisa ter-capture sebelum effect jalan (gejala: semua still pose netral).
- Rotasi `x` negatif mengangkat lengan ke depan/atas; `z` positif untuk lengan kanan (-X) membawa tangan **ke dalam** (menuju wajah), `z` negatif membawanya keluar.
- Pose yang menunjuk/menyentuh wajah perlu komponen `z` dan sudut siku yang tepat; lihat angka di tabel.

---

## 4. Cara Render Lab

`src/scenes/ExperimentLabScene.tsx` melayani 3 komposisi (lihat `src/Root.tsx`):

```sh
# Environment (1080x1920)
npx remotion still src/index.ts EnvLab out/lab/env-cozyRoom.jpeg --frame=24 --scale=0.5 --image-format=jpeg \
  --props='{"kind":"env","variant":"cozyRoom","characterId":"char2","pose":"shy"}'
# variant: cozyRoom | nightStreet | cafe

# Props (1080x1080)
npx remotion still src/index.ts PropLab out/lab/prop-small.jpeg --frame=20 --scale=0.5 --image-format=jpeg \
  --props='{"kind":"prop","variant":"small","characterId":"char2","pose":"idle"}'
# variant: small | furniture

# Pose (1080x1920)
npx remotion still src/index.ts PoseLab out/lab/pose-slump.jpeg --frame=18 --scale=0.5 --image-format=jpeg \
  --props='{"kind":"pose","variant":"","characterId":"char4","pose":"slump"}'
```

Kumpulkan contact sheet dengan ffmpeg, contoh:

```sh
ffmpeg -y -i pose-slump.jpeg -i pose-facepalm.jpeg -i pose-think.jpeg \
  -i pose-point.jpeg -i pose-cheer.jpeg -i pose-panic.jpeg \
  -filter_complex "[0:v]scale=360:-1[a];[1:v]scale=360:-1[b];[2:v]scale=360:-1[c];[3:v]scale=360:-1[d];[4:v]scale=360:-1[e];[5:v]scale=360:-1[f];[a][b][c]hstack=3[t];[d][e][f]hstack=3[bt];[t][bt]vstack=2" sheet-pose.jpg
```

Waktu: ~27–38 detik per still di laptop ini (tiap CLI bundle ulang). Batch 10 still ≈ 4–5 menit; jalankan di background. Pakai `--scale=0.5` untuk eksplorasi, `0.75`/full untuk final.

---

## 5. Cek Aset Existing

- `ShortScene` frame 30 (`existing-shortscene.jpeg`): dunia voxel + Kasya close-up + caption kuning "JANGAN PENCET ITU!" tetap normal; penambahan pose baru tidak mengubah cabang pose lama.
- `OfficeDemo`: 11 still checkpoint di `out/camtest/` (sebelumnya) tetap valid; pose `sitLean/shy/startled/type` tidak diubah.
- Batasan yang diketahui: `EnvWorld` di lab memakai `char2` untuk showcase environment; `nightStreet` masih perlu perbaikan framing neon/skyline untuk produksi.

---

## 6. Rekomendasi Pemakaian di Episode

- **Kantor (OfficeDemo):** tambahkan `slump` untuk Rian di beat lelah, `facepalm` Kenz saat Kairo panik, `panic` Kairo, `point` untuk menuduh tombol, `cheer` untuk payoff palsu.
- **Kamar (cozyRoom):** skit "POV: jam 2 pagi masih buka laptop" / scroll ponsel.
- **Gang malam (nightStreet):** reveal sesuatu di luar kantor; pakai `startled`/`panic`.
- **Kafe (cafe):** friend banter / awkward date; Kasya malu, Kenz deadpan.
- **Props:** `redButton` + `pizzaBox` untuk premis tombol merah; `phone` untuk notifikasi/twist chat; `wallClock` untuk deadline; `sleep/slump` + `bed` untuk lelucon tidur kantor.
