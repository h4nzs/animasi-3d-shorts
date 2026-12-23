# Lab Aset Visual: Environment, Props & Pose Baru

Katalog hasil eksperimen visual (23 Des 2026) beserta cara render cepat lewat
komposisi lab. Semua aset deterministik, low-poly, tanpa texture eksternal,
dan memakai konvensi lantai `y = 0` / skala `1 blok = 1.0 unit`.

Hasil gambar ada di `out/lab/` (gitignored):
- `sheet-env.jpg` — cozyRoom, nightStreet, cafe
- `sheet-prop.jpg` — prop-small & prop-furniture
- `sheet-pose.jpg` — slump, facepalm, think, point, cheer, panic
- `existing-shortscene.jpeg` — cek `ShortScene` frame 30 (voxel + caption)

Hasil ekspor mini-reel `LabReel` (sesi 10, lihat bagian 7):
- `out/lab-reel-draft.mp4` — video draft 540x960, 300f, 10 dtk, H.264 yuv420p
- `out/lab-reel/sheet-draft.jpg` — 5 keyframe draft; `out/lab-reel/sheet-cuts.jpg` — cek hard cut & caption
- `out/lab-reel/full/element-020.jpeg`, `-080`, `-140`, `-200`, `-260` — master JPEG 1080x1920 per shot
- `out/lab/sheet-env.jpg` — sudah diperbarui dengan nightStreet baru

---

## 1. Environment Baru (`src/assets/environments/extra.ts`)

| Fungsi | Tema | Isi utama | Status visual |
| --- | --- | --- | --- |
| `createCozyRoomEnvironment()` | Kamar tidur hangat | Lantai kayu, dinding krem, jendela malam + bulan, tempat tidur, sofa ungu kecil, lampu lantai pink, meja samping + kotak piza, jam dinding, poster, string light 8 bohlam | Baik; lampu sudah digeser ke kanan (`x = 1.05, z = 0.55`) agar tidak menutupi karakter |
| `createNightStreetEnvironment()` | Gang kota malam | Aspal gelap, **dua dinding samping saja (tanpa dinding belakang)**, skyline di z=-5.8 dengan jendela menyala deterministik, neon lime/kuning (kiri) & pink/cyan (kanan) menghadap kamera di z=-4.35, lampu jalan + kerucut cahaya, genangan + 3 refleksi neon tipis, kardus, kotak piza | **Siap dipakai (sesi 10, L-105):** kedua neon di dalam frame, skyline & jendela terbaca, karakter jelas dengan ambient 0.85 + fill dingin |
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
- Batasan yang diketahui: `EnvWorld` di lab memakai `char2` untuk showcase environment. `nightStreet` sudah siap dipakai sejak sesi 10 (neon & skyline diperbaiki).

---

## 6. Rekomendasi Pemakaian di Episode

- **Kantor (OfficeDemo):** tambahkan `slump` untuk Rian di beat lelah, `facepalm` Kenz saat Kairo panik, `panic` Kairo, `point` untuk menuduh tombol, `cheer` untuk payoff palsu.
- **Kamar (cozyRoom):** skit "POV: jam 2 pagi masih buka laptop" / scroll ponsel.
- **Gang malam (nightStreet):** reveal sesuatu di luar kantor; pakai `startled`/`panic`.
- **Kafe (cafe):** friend banter / awkward date; Kasya malu, Kenz deadpan.
- **Props:** `redButton` + `pizzaBox` untuk premis tombol merah; `phone` untuk notifikasi/twist chat; `wallClock` untuk deadline; `sleep/slump` + `bed` untuk lelucon tidur kantor.

---

## 7. Mini-reel `LabReel` & ekspor foto/video (sesi 10, L-105 s/d L-107)

`src/scenes/LabReelScene.tsx` (komposisi `LabReel`, 300f = 10 dtk, 1080x1920) adalah
mini-reel 5 shot x 60f yang memakai aset lab tanpa menyentuh `EP01`/`OfficeDemo`:

| # | Shot | Environment | Karakter & pose | Caption | Warna aksen |
| --- | --- | --- | --- | --- | --- |
| 1 | `cozy` | cozyRoom | Kasya (`shy`/`blush`) | JAM 2 PAGI. | `#FDE68A` |
| 2 | `cafe` | cafe | Kenz (`think`/`neutral`) | IDE BELUM SELESAI. | `#FBBF24` |
| 3 | `button` | studioButton (tombol merah) | Kairo (`point`/`shock`) | JANGAN PENCET ITU! | `#FCA5A5` |
| 4 | `street` | nightStreet (baru) | Kairo (`panic`/`shock`) | KENAPA DIPENCET?! | `#A3E635` |
| 5 | `desk` | studioDesk (meja, mug ungu, kursi) | Rian (`slump`/`sad`) | KANTOR NUNGGU. | `#93C5FD` |

Pola teknis (L-107): `LAB_REEL_SHOTS` berisi data tiap shot; `useReelRigs` memuat semua
skin unik sekali dengan `delayRender`/`continueRender`/`cancelRender` + dispose;
`getActiveReelShot(frame)` memberi `localFrame`; pose/face diterapkan sinkron saat render;
world per shot dibuat lewat `createReelWorld` dan di-dispose saat berganti/unmount;
kamera push-in pelan `Easing.out(Easing.cubic)`; `Captions` placement bottom.

Perintah ekspor & hasil (laptop ini):

```sh
# 1) Cek 5 keyframe full 1080x1920 -> ~36,7 dtk, 66-94 KB per JPEG
npx remotion render src/index.ts LabReel out/lab-reel/full --frames=20,80,140,200,260 --image-format=jpeg
# 2) Draft video 540x960 -> ~3m17s, 300f, H.264 yuv420p, ~362 KB
npx remotion render src/index.ts LabReel out/lab-reel-draft.mp4 --scale=0.5 --crf=28
# 3) Verifikasi
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate,nb_frames,pix_fmt -of default=nw=1 out/lab-reel-draft.mp4
# 4) Contact sheet keyframe
ffmpeg -v error -y -i out/lab-reel-draft.mp4 -vf "select='eq(n,15)+eq(n,75)+eq(n,135)+eq(n,195)+eq(n,255)',scale=324:-1,tile=5x1" -frames:v 1 out/lab-reel/sheet-draft.jpg
# 5) Contact sheet cek hard cut (frame 59/60, 119/120, 239/240, 299)
ffmpeg -v error -y -i out/lab-reel-draft.mp4 -vf "select='eq(n,59)+eq(n,60)+eq(n,119)+eq(n,120)+eq(n,239)+eq(n,240)+eq(n,299)',scale=270:-1,tile=4x2" -frames:v 1 out/lab-reel/sheet-cuts.jpg
```

Catatan: output `--frames=` diberi indeks nol (`element-020.jpeg`), direktori tanpa ekstensi.
Warning `THREE.Clock deprecated` saat render berasal dari internal R3F/three dan tidak
mengganggu hasil. `--frames` dipilih 20/80/140/200/260 (tengah shot + 20f) agar caption
sudah muncul dan pose terbaca.

---

## 8. `LabAct` + VO — skit interaksi 2 karakter di kafe (sesi 11–12)

`src/scenes/LabActScene.tsx` (komposisi `LabAct`, **720f = 24,0 dtk**, 1080x1920) adalah skit
6 shot dengan Kenz (`char1`) & Kasya (`char2`) berhadapan di cafe, memakai `ActorBeat[]`
untuk reaksi/ekspresi/gerak kepala di dalam satu shot dan **voiceover Gemini TTS**
`public/voiceover-labact.wav` (PCM s16le, 24kHz mono, 23,15 dtk, 1.111.244 byte). Tidak
mengubah `EP01`/`OfficeDemo`/`ShortScene`.

### Shot & sinkronisasi VO

| Shot | Frame global | Frames | Kamera | Kenz | Kasya | Caption (global) |
| --- | --- | --- | --- | --- | --- | --- |
| `confess-setup` | 0–90 | 90 | wide fov 45 | `shy`; neutral→talk 12–74 ("Kasya, aku mau ngomong." 0,40–2,44 dtk) | `idle`+`happy` mengangguk | KENZ "KASYA, AKU MAU NGOMONG." (8–88) |
| `confess` | 90–240 | 150 | MCU fov 36 | `shy`; talk 8–32, neutral ragu 32–77, talk 77–104, idle menunggu 104–150 (3,26–6,44 dtk; jeda panjang 6,44–8,14) | off-camera `idle` | KENZ "AKU SUKA SAMA KAMU." (94–197) |
| `reaction` | 240–342 | 102 | MCU fov 36 | off-camera `idle` | 0–12 `startled`+`shock` (gasp 8,16); 12–23 shy+blush; 23–31 talk; 31–46 blush; 46–85 talk; 85–102 happy (9,58–10,78 dtk) | KASYA "AKU JUGA SUKA SAMA KAMU." (260–330) |
| `overjoyed` | 342–465 | 123 | medium fov 36 | 0–11 `cheer`+happy (cheer 11,52); 11–49 talk; 49–57 talk jeda; 57–96 talk; 96–123 idle happy ("Serius?! Aku senang banget!" 11,82–14,57) | `shy`+`blush` | KENZ "SERIUS?! AKU SENANG BANGET!" (352–440) |
| `twist` | 465–645 | 180 | MCU drift fov 36 | off-camera `idle` | 0–6 smug; 6–34 happy chuckle (15,74–16,56); lalu smug/talk per kata 39–167; akhir smirk (`blink .28`, `browTilt -.2`, `browY .05`, mouth .95x.5, blush .2) | KASYA "TAPI BILL-NYA, KAMU YANG BAYAR." (501–633) |
| `punchline` | 645–720 | 75 | wide fov 45 | 0–5 happy; 5–14 `shock`+`shock` (gasp 21,72); 14–54 shock+talk override mata kaget; 54–75 shock ("Lah, kok aku?!" 22,10–23,12) | `shy`+`happy` blush .55 | KENZ "LAH, KOK AKU?!" (661–701) |

Posisi: Kenz `[-0.55, 0, 0.45]` rotY `.85`; Kasya `[0.55, 0, 0.5]` rotY `-.85`; cafe
dimuat sekali + dispose; rig char1/char2 dimuat sekali via `useActRigs`;
`<Audio src={staticFile('voiceover-labact.wav')} />` di root scene (mulai frame 0).
Kamera wide `[0,1.6,5.55]→[0,1.55,5.25]` lookAt `[0,1.15,.25]`; MCU Kenz
`[1.72,1.45,2.48]→[1.55,1.43,2.24]` lookAt `[-.5,1.36,.45]`; MCU Kasya
`[-1.72,1.45,2.48]→[-1.55,1.43,2.24]` lookAt `[.5,1.36,.5]`; shot cheer
`[2.68,1.58,3.38]→[1.98,1.47,2.6]` lookAt `[-.5,1.42,.45]`; shot twist
`[-1.78,1.47,2.56]→[-1.5,1.42,2.2]`.

Pelajaran visual & audio penting:
- **Jangan terlalu dekat (L-108):** fov 34 di jarak ~2,1 memotong rambut dan pose `cheer` keluar frame.
- **Pose di MCU (L-108):** `think` menutupi wajah Kasya dari kamera 3/4; pakai `idle`/`talk` + `smug`. Aktor off-camera jangan `talk` agar tangannya tidak masuk foreground.
- **Shock Kasya (L-109):** preset `shock` default tertutup poni; override `eyeScaleX 1.22`, `eyeScaleY 1.18`, `pupilScale .55`, `browY .22`, `mouthScale 0.75x1.9`, `sweat`, `autoBlink false`, `head.x -0.04`.
- **ActorBeat (L-110):** `{from, pose, face, faceOverrides?, head?}`; beat aktif = terakhir dengan `from <= localFrame`; head offset `x/y/z` + `nod`/`sway` sin; caption `captionStart`/`captionEnd`.
- **Timing VO (L-112):** 23,15 dtk → 720f; shot boundary kumulatif `[0,90,240,342,465,645,720]`; peta ucapan dari ffmpeg `silencedetect`/RMS (mis. L1 0,40–2,44; L2 3,26–6,44; L3 gasp 8,16, ucap 9,58–10,78; L4 cheer 11,52, ucap 11,82–14,57; L5 chuckle 15,74–16,56, ucap 16,84–21,02; L6 gasp 21,72, ucap 22,10–23,12).
- **Lip-sync (L-113):** `talk` hanya pada beat yang beririsan dengan ucapan; di jeda neutral/blush/happy/smug/shock. Caption mulai dekat awal kalimat, boleh gap saat hening panjang. Kenz punchline memakai shock+talk override mata kaget (eyeScale 1.45x1.55, pupil .55, browY .5, browTilt .15, sweat, autoBlink false).

### Render & ekspor (VO)

```sh
# Peta ucapan tanpa STT
ffmpeg -i public/voiceover-labact.wav -af silencedetect=noise=-35dB:d=0.12 -f null -
# Checkpoint iterasi (murah): 12 frame scale .5 -> contact sheet 4x3
npx remotion render src/index.ts LabAct out/act-vo-check --frames=40,118,190,245,300,348,400,471,560,620,665,690 --image-format=jpeg --scale=0.5
# Master JPEG 1080x1920 (10 keyframe)
npx remotion render src/index.ts LabAct out/lab-act-vo/full --frames=40,118,190,245,300,348,400,471,560,690 --image-format=jpeg
# Draft 540x960 (~10m26,5 dtk, 2,2 MB (2.208.766 byte), 720f, 24 dtk + audio)
npx remotion render src/index.ts LabAct out/lab-act-vo-draft.mp4 --scale=0.5 --crf=28
```

Output: `out/lab-act-vo-draft.mp4` (540x960 H.264 yuv420p 30fps 720f 24,0 dtk + audio AAC 48kHz stereo),
`out/lab-act-vo/full/element-040/118/190/245/300/348/400/471/560/690.jpeg`,
`out/lab-act-vo/sheet-full.jpg`, `out/lab-act-vo/sheet-draft.jpg`, `out/lab-act-vo/sheet-cuts.jpg`,
`out/lab-act-vo/render.log`, `out/act-vo-check/` (checkpoint iterasi). Versi tanpa VO sebelumnya
(450f, sesi 11) sudah digantikan; riwayatnya ada di commit `f65a61b`.
