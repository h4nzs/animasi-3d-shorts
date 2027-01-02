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

## 9. `LabPS2` — gaya PS2 soft low-res + HUD game (sesi 14, L-116 s/d L-118)

Komposisi lab baru `LabPS2` (`src/scenes/LabPS2Scene.tsx`, 330f = 11 dtk, 3 shot hard cut)
yang mengadaptasi *look* skill `.agents/skills/ps2` ke Remotion + Three.js tanpa pipeline
GSAP/Playwright. Cerita orisinal: Kenz mengambil pizza di gang malam (`nightStreet`), wanted
stars menyala, ia lari, lalu judul emas **"MISI BERES"** ("Pizza dapat. Harga belum dibayar.").
Tidak ada merek/logo/judul game asli.

Shot & parameter utama:
- **S1 stealth 0–110:** kamera `[0.35,2.35,4.15]→[0.55,2.0,3.35]` lookAt `[0.45,1.05,-1.6]` fov 54;
  Kenz `walk` `[0.05,0,0]→[0.78,0,-1.02]` (0–72, rotY 2.65) lalu `idle`; pizza crate `[1.55,0.5,-1.9]`
  rotY .4 terbang melengkung ke tangan 86–106. `createNightStreetEnvironment({includePizza:false})`
  + pizza terpisah agar posisi bisa dianimasikan.
- **S2 MCU wanted 110–210:** kamera `[-0.05,1.62,2.85]→[0.25,1.55,2.42]` lookAt `[0.55,1.18,-0.8]` fov 43;
  beat lokal idle→cheer→idle→startled+shock→panic+shock; star 1–3 di frame global 150/160/172; prompt KABUR mulai 166.
- **S3 chase/payoff 210–330:** kamera `[-0.5,1.45,5.0]→[0.18,1.15,4.55]` lookAt `[0.06,1.2,-0.4]` fov 52;
  Kenz `run` `[-0.15,0,-1.45]→[0.1,0,1.05]` (210–294) lalu `panic` + head sway; star 4–5 di 232/252; TitleCard slam mulai 246.
- **Render low-res:** `<ThreeCanvas width={360} height={640} dpr={1} gl={{antialias:false,powerPreference:'low-power'}}>`
  di dalam div `scale(3)` `transform-origin: top left` → upscale bilinear lembut; HUD & overlay HTML di 1080x1920.
- **Atmosfer:** `<color>` `#0B0820` + fog `#130E2C` (3.2–15); ambient .82 `#A9B8FF`, directional .68
  `#B9A7FF`, point fill/sodium/neon pink/neon cyan + pointLight sirene (strength 148–154 naik, 298–312 turun, warna
  `sin(frame*0.55)`); overlay siren flash, pita scan bergerak, scanline+vignette CSS tanpa blur.
- **HUD SVG/HTML deterministik:** RadarHud (sweep `frame*6.5`, blip target/polisi, player), WantedStars
  (`STAR_FRAMES=[150,160,172,232,252]`, pop 1.7→1 + flicker), ObjectiveHud, prompt pill di bottom 380,
  TitleCard band top 880 (spring damping 11 stiffness 280 mass .7, shake 12f).

Render & ekspor:

```sh
# Checkpoint iterasi: beberapa frame scale .5 -> contact sheet
npx remotion render src/index.ts LabPS2 out/lab-ps2-cek --frames=20,75,120,150,185,230,260,300 --image-format=jpeg --scale=0.5
# Master prototipe: 10 keyframe full 1080x1920
npx remotion render src/index.ts LabPS2 out/lab-ps2/full --frames=20,75,106,120,150,185,230,260,300,329 --image-format=jpeg
# Draft video 540x960 (belum dijalankan pada sesi prototipe)
npx remotion render src/index.ts LabPS2 out/lab-ps2-draft.mp4 --scale=0.5 --crf=28
```

Output prototipe: `out/lab-ps2/full/element-020/075/106/120/150/185/230/260/300/329.jpeg` (1080x1920),
`out/lab-ps2/sheet.jpg` (contact sheet 5x2), folder iterasi `out/lab-ps2-cek*`. `out/` gitignored.

Pelajaran visual:
- **Low-res upscale (L-116):** render 3D di 360x640 + scale CSS 3x memberi look lembut khas PS2 dan lebih hemat GPU;
  biarkan HUD di HTML 1080x1920 agar teks tajam; hindari blur/DOF/bloom.
- **Cahaya & framing (L-117):** hoodie hitam butuh ambient .82 + fill point; MCU fov 43 jangan lebih dekat dari
  z ~2,42 (cheer terpotong); chase z 5.0→4.55; TitleCard top 880 agar wajah tidak tertutup.
- **Adaptasi skill & hak cipta (L-118):** ambil rumus visual skill (fog, vertex/low-res, HUD, judul slam),
  tulis ulang deterministik dari `useCurrentFrame()`; judul/HUD/cerita orisinal.

## 10. `LabUrban` — trotoar kota, kendaraan roda 2/4 & animasi jalan/lari (sesi 15, L-119 s/d L-122)

Lab data collection kota siang/sore: environment `sidewalk` (trotoar + jalan 2 arah + 6 toko),
3 prop kendaraan (mobil/taksi, motor, roadster) dan 3 pose baru (`walkPhone`, `ride`, `drive`), dirangkai di
komposisi `LabUrban` (`src/scenes/LabUrbanScene.tsx`, 360f = 12 dtk, 4 shot x 90f hard cut).

**Aset baru:**
- `createSidewalkEnvironment()` + `SIDEWALK_ROAD_Y = -0.13` di `src/assets/environments/extra.ts`:
  trotoar dekat (z center 1.05, top y=0), jalan (z center -1.725, permukaan y=-0.13), trotoar jauh
  (z center -3.55), kanstin, marka putus kuning, zebra cross x 2.0–4.5, 6 toko berawning di fasad
  z=-4.4, pohon low-poly, lampu jalan, halte, bangku, tempat sampah, lampu lalu lintas, hidran
  (x=-3.25, z=0.28), planter, awan.
- `createCar(color, {taxi, openTop})` & `createMotorcycle(color, {deliveryBox})` di `src/assets/props/extraProps.ts`:
  menghadap +X, roda menyentuh ground (origin y=0), `g.userData.wheels`; mobil panjang ~3.0/lebar 1.3,
  motor roda radius .27, jok y .81, stang y 1.1, kotak delivery oranye opsional. Opsi `openTop` membuat kabin
  terbuka sederhana (windshield transparan `#7DD3FC` opacity .42, dasbor, jok, setir abu) untuk mobil biasa.
- `createRoadster(color)` di `src/assets/props/extraProps.ts` (baru, L-123): roadster open-top rendah gaya
  Miata/RX7 orisinal — body wedge `ExtrudeGeometry` (beltline ~.80), kabin terbuka tanpa atap dengan interior
  terlihat: lantai gelap, terowongan tengah + shifter + rem tangan, 2 jok bucket kulit tan `#B98B5E` + insert
  `#E7D3A8`, kartu pintu tan, dasbor + binnacle gauge bundar + layar `#38BDF8`, kolom + setir torus miring,
  roll bar metal, windshield kaca `#7DD3FC` opacity .28 berbingkai A-pillar/header, spion, strip putih twin di
  kap/dek, pop-up headlight, lampu belakang, knalpot; roda radius .3 di (±1,.3,±.67), `userData.wheels`.
- `HeroPose` baru di `src/assets/hero.ts`: `walkPhone` (jalan santai menatap ponsel), `ride`
  (duduk motor, badan condong, tangan ke stang) dan `drive` (duduk menyetir mobil, badan condong, lengan
  inward z ±.32 ke setir).

**Shot `LabUrban` (90f/shot):**
- **S1 WALK PHONE (0–90):** Kenz `walkPhone` x -1.55→0.15, z 0.62, rotY 1.32, face neutral `lookY -.35`;
  kamera follow `[hx*.45-0.1,1.58,6.9]→[hx*.45+0.1,1.52,6.7]`, lookAt `[hx+0.32,1.02,-1.4]`, fov 44.
- **S2 MOTOR (90–180):** Kenz `ride` + motor hijau delivery `x -2.45→2.35`, z -1.15, y `SIDEWALK_ROAD_Y`;
  rider offset `x-0.26`, `y=SIDEWALK_ROAD_Y+0.23`, rotY π/2; kamera `[mx*.5,1.5,6.3]`, lookAt `[mx,1.0,-1.15]`, fov 46.
- **S3 NYETIR (180–270):** Kenz `drive` menyetir roadster merah (`createRoadster('#EF4444')`) lane z -1.15
  `x -5.4→5.0` rotY 0 dan taksi kuning lane z -2.25 `x 5.4→-5.0` rotY π; driver pos
  `[cx-0.42, SIDEWALK_ROAD_Y-0.03, -1.15+0.33]` rotY π/2 → pinggul ~.60 di bawah beltline .80, duduk di jok
  (top .555), kaki terlipat di dalam kabin, hanya perut atas ke atas yang terlihat. Kamera 3/4 depan-samping
  follow `[cx+2.55,1.88,6.8]`, lookAt `[cx,0.82,-1.15]`, fov 44 agar interior/jok tan/setir/windshield terbaca.
  Pohon trotoar dekat + lampu dekat (group `foregroundTrees`) disembunyikan saat shot ini; hidran pindah ke
  trotoar jauh `(-2.6,0,-3.95)`.
- **S4 LARI (270–360):** Kenz `run` x -1.75→0.55, z 0.5, rotY 1.36, face shock override (eyeScale 1.28x1.4,
  pupil .62, browY .42, browTilt .1, sweat, autoBlink false); kamera follow `[hx*.45±.1,1.48→1.42,6.85→6.65]`,
  lookAt `[hx+0.32,1.06,-1.2]`, fov 46.

**Cahaya & overlay:** background `#9CC9E8`, fog `#BFE3F2` 12–32, ambient 1.05 `#E8F1FF`,
directional 1.3 `#FFF4D6` `[3.5,7,5]`, point `[0.2,2.0,3.7]` 22 `#FFF0D2` distance 10; vignette
`inset boxShadow 140px` (zIndex 9) + badge “LAB URBAN · S{n} label · nn/90” kiri atas (top 72, left 72, zIndex 10).
Tanpa Captions; teks HUD orisinal.

Render & ekspor:

```sh
# Uji aset via EnvLab / PropLab (scale .5)
npx remotion still src/index.ts EnvLab out/lab-urban/env-sidewalk.jpeg --frame=24 --scale=0.5 --image-format=jpeg \
  --props='{"kind":"env","variant":"sidewalk","characterId":"char1","pose":"walkPhone"}'
npx remotion still src/index.ts PropLab out/lab-urban/prop-vehicle.jpeg --frame=20 --scale=0.5 --image-format=jpeg \
  --props='{"kind":"prop","variant":"vehicle","characterId":"char2","pose":"idle"}'
# Checkpoint LabUrban 8 frame (scale .5) -> out/lab-urban/full/element-*.jpeg
npx remotion render src/index.ts LabUrban out/lab-urban/full --frames=20,60,110,150,200,240,290,330 --image-format=jpeg
# Draft 540x960 (360f = 12 dtk; ~8m19s, ~856 KB)
npx remotion render src/index.ts LabUrban out/lab-urban/draft.mp4 --scale=0.5 --crf=28
```

Output: `out/lab-urban/env-sidewalk.jpeg`, `out/lab-urban/prop-vehicle.jpeg`, folder iterasi
`out/lab-urban/cek1`, `cek2`, `cek-cut`, master `out/lab-urban/full/element-020/060/110/150/200/240/290/330.jpeg`,
contact sheet `sheet1.jpg`, `sheet2.jpg`, `sheet-cut.jpg`, `sheet-roadster3.jpg`, `sheet-full.jpg`; draft `out/lab-urban/draft.mp4`
(540x960 H.264 yuv420p 30fps 360f 12,0 dtk, 856 KB). Cek cut 89/90, 179/180, 269/270 bersih.

Pelajaran visual:
- **Environment kota (L-119):** pisahkan trotoar/jalan dengan konstan `SIDEWALK_ROAD_Y=-0.13`; fasad toko di
  z=-5.3 dan kamera z ~6.3–6.9 memberi latar kota penuh tanpa memotong aktor; letakkan kendaraan di y `SIDEWALK_ROAD_Y`.
- **Rider motor (L-120):** pose `ride` + offset root (-0.26, `SIDEWALK_ROAD_Y+0.23`, 0) agar pinggul pas di jok;
  travel ke +X memakai rotY π/2.
- **Kamera & cahaya (L-121):** kamera follow sumbu x (`lookAt heroX+0.32`, z 6.65–6.9) mencegah aktor terpotong;
  ambient 1.05 + dir 1.3 + point 22 membuat hoodie hitam terbaca; hidran dipindah dari lintasan motor.
- **Mobil dikendarai (L-122, superseded L-123):** `openTop` + pose `drive` + group `foregroundTrees` disembunyikan
  pada S3 tetap dipakai sebagai konsep; posisi driver lama `[cx-0.28, ROAD_Y+0.41, lane+0.30]` terlalu tinggi.
- **Roadster + pengemudi rendah (L-123):** `createRoadster` menurunkan beltline (~.80) dan mengisi kabin dengan
  interior tan + setir + roll bar + windshield berbingkai; driver root y=`SIDEWALK_ROAD_Y-0.03` (pinggul ~.60),
  lengan `drive` inward z ±.32; kamera 3/4 depan `[cx+2.55,1.88,6.8]` lookAt `[cx,.82,-1.15]`.
  Output tambahan: `out/lab-urban/sheet-roadster3.jpg`, `out/lab-urban/drive-clip.mp4` (540x960, 90f/3 dtk, 355,7 KB).


## 11. `LabAction` — aksi tinju, pukulan, tendangan, KO (sesi 16, L-124 s/d L-127)

**Aset baru:**
- `src/assets/hero.ts`: pose fight `guard`, `jab`, `cross`, `hook`, `kick`, `block`, `hit`, `ko`.
  Pose pukulan one-shot memakai `p = sin(min(1, t/durasi) * π)` (durasi .34–.46 dtk); puncak ~5–7 frame.
  `hook`: `waist.y = -.55 + 1.05p`, lengan kanan horizontal ke samping `(-.25, 0, -1.38-.12p)`, elbow `-1.35+1.2p`.
  `kick`: `rightLeg.x = .18 - 1.95p`, `rightKnee = .36-.3p`, lengan kiri ke belakang `(0.45,0,-.25)` elbow -.5, lengan
  kanan guard dagu `(-.75,0,.45)` elbow -1.8.
- `src/assets/environments/extra.ts`: `BOXING_GYM_FLOOR_Y = 0.35` + `createBoxingGymEnvironment()` — gym tinju malam
  orisinal: kanvas ring 6.4x5.6 (top y .35), cincin logo biru/merah, 4 tiang sudut + bantalan warna, tali 3 baris,
  panel dinding, neon cyan/pink, 3 loker, heavy bag gantung, bangku + ember, 3 lampu gantung, 7 siluet penonton.

**Komposisi `LabAction` (`src/scenes/LabActionScene.tsx`, 360f = 12 dtk, 4 shot x 90f):**
- **S1 SPARRING (0–90):** Kenz `guard` x -.82 → `jab` x -.66 (24) → guard → `cross` (56) → guard; Kairo guard x .68,
  `block` (27, 59). Kamera `[0.1,1.95,8.4]→[0.3,1.85,7.7]`, look `[0,1.5,0]→[0,1.48,0]`, fov 42.
- **S2 COMBO (90–180):** Kenz `jab` (8), `cross` (20), `hook` (54); Kairo `block` 10/22, `hit` 25 & 59. Impact
  labuh 115 BAM!, 150 POW! (cross 20, hook 54). Kamera `[0.15,1.75,5.95]→[0.35,1.65,5.25]`, fov 44.
- **S3 TENDANGAN (180–270):** Kenz `kick` (12, x -.18) → guard → `hook` (52); Kairo `hit` (18, x .86) → guard →
  `hit` (57, x .96). Impact 199 BAM!, 238 WHAM!. Kamera `[0.05,1.5,6.75]→[0.4,1.58,6.0]`, fov 45.
- **S4 KO (270–360):** Kenz `cross` (10, impact 285 DUAR!) → guard → `cheer` (46); Kairo `hit` (15) → `ko` (24,
  fall 14f, face `KO_FACE`) → telentang. Judul **"K.O.!"** + subtitle "Kenz menang tipis. Harga diri Kairo kalah telak."
  mulai frame 302 (band top 1110 height 420, slam spring) + 3 bintang kuning mengorbit pusat `[1.95,.98,.05]` sejak frame 300.
  Kamera `[0.3,1.8,9.2]→[0.6,1.6,8.5]`, look `[0.35,1.4,0]→[0.95,1.08,0]`, fov 46.

**Koreografi data-driven:** `FightBeat {from, pose, face, fx?, x, z?, move?, fall?, fallFrames?}`; `resolveActor` memilih
beat aktif, interpolasi x/z `Easing.out(cubic)` selama `move`, fall `Easing.in(quad)` selama `fallFrames`;
`applyFighter` memanggil `applyHeroPose(..., 0)` (WAJIB phaseOffset 0 untuk pose one-shot), set
`root.rotation.order='YXZ'`, `root.position.y = FLOOR + fall*.14`, `root.rotation.x = -π/2*fall`.
Hadap: Kenz `π/2-.16` (+X), Kairo `-π/2+.16` (-X).

**Overlay:** flash putih, burst radial + teks komik 148px per impact, combo `×N` kanan atas, badge
"LAB ACTION · S{n} · nn/90", vignette; semua deterministik dari frame.

Render & ekspor:

```sh
# Checkpoint scale .5 -> out/lab-action/cekN/element-*.jpeg
npx remotion render src/index.ts LabAction out/lab-action/cek3 --frames=29,61,113,150,199,238,285,310,340 --scale=0.5 --image-format=jpeg
# Master 11 keyframe full 1080x1920 -> out/lab-action/full/element-*.jpeg
npx remotion render src/index.ts LabAction out/lab-action/full --frames=20,29,61,115,150,196,199,238,285,310,340 --image-format=jpeg
# Draft 540x960 360f = 12 dtk
npx remotion render src/index.ts LabAction out/lab-action/draft.mp4 --scale=0.5 --crf=27
```

Output: `out/lab-action/full/element-020/029/061/115/150/196/199/238/285/310/340.jpeg`, contact sheet
`out/lab-action/sheet-full.jpg`, iterasi `out/lab-action/cek1`–`cek5` + `sheet-cek*.jpg`, draft `out/lab-action/draft.mp4` (540x960, H.264 30fps 360f, 12,0 dtk, 855 KB).

Pelajaran visual:
- **Phase offset one-shot (L-124):** phaseOffset selain 0 menggeser puncak jab/cross/kick dari frame impact; wajib 0.
- **Gym & lighting (L-125):** ring putih + latar gelap; ambient .82, directional 1.05, point overhead 24, fill depan 15.
- **FightBeat + impact/kombo + K.O. (L-126):** data beat per aktor, IMPACTS menggerakkan flash/burst/shake/combo;
  kamera S4 lookTo x .95 agar Kairo telentang tidak terpotong; judul band top 1110.
- **Readability (L-127):** lengan kick tidak menutupi kaki; hook memutar pinggang dengan lengan horizontal;
  label impact digeser ke x 60–65% / y 32–41%.


## 12. `LabVibes` — mood video: sad, dark, horror, dreamy, nostalgia (sesi 17, L-128 s/d L-132)

**Aset baru:**
- `src/assets/environments/vibes.ts`: `createRooftopEnvironment(mode: 'rain' | 'sunset')` (atap gedung top y=0 tepi z=-1.25,
  fasad + jendela, 12 skyline, tangga/tandon/AC/antena, 4 genangan `rainRing0..3`, lampu string sunset, group `clouds`),
  `createDreamEnvironment()` (pulau pastel radius 1.95, matahari radius 2 di `[-1.35,2.55,-11.7]`, pelangi 3 torus,
  planet + ring, tangga awan, group `floaters`), `createHorrorHallEnvironment()` (lorong 4.8 lebar z -9..3.1, dinding
  x±2.48 tinggi 4.2, 4 pintu, 5 bingkai, jendela z=-8.76, kursi, group `bulbs`, group `apparition` hitam + 2 mata
  `#E0F2FE` visible=false). Semua `dispose: disposeGroup(root)`.
- `src/assets/expressions.ts`: `FaceOverrides.tears?: boolean` + `FaceRig.tears` (4 tetes plane `.55x1.05px` warna
  `#67E8F9` di x `±min(2.9, eyeSpacing+.25)`, z `Z_FX+.01px`; `startY=3.2`, turun `2.1px`, opacity `sin(min(1,phase*1.12)π)*.95`).
- `src/assets/hero.ts`: 3 pose mood — `sitEdge` (duduk di tepi, paha -1.42, lutut 1.12±swing*.16, kaki menggantung),
  `leanWall` (menyender, waist.x -.14, head.x .25), `lookUp` (menengadah, head.x -.34, lengan kanan (-.82,0,-.4)).
  Total `HeroPose` kini 20.

**Komposisi `LabVibes` (`src/scenes/LabVibesScene.tsx`, 450f = 15 dtk, 5 shot x 90f, 30fps, 1080x1920):**
- **S1 SAD · ATAP HUJAN (0–90):** `createRooftopEnvironment('rain')`, Kenz `sitEdge` di `[0,0,-1.12]`, face `sad` datar
  (`eyeScaleY .74`, `mouthScaleY .26`, `browTilt .22`, `autoBlink:false`, `tears:true`), hujan 3D 190 garis + CSS rain,
  riak genangan, awan drift, langit abu `#55677C`/fog `#66788C` 7–25, caption "Katanya cuma gerimis."
  Kamera `[0.95,1.78,5.35]→[0.5,1.46,3.95]`, lookAt `[.06,1.02,-1]→[.02,.95,-1.05]`, fov 40.
- **S2 DARK · LORONG MALAM (90–180):** `createNightStreetEnvironment({includePizza:false})` + neon sign ekstra
  `createNeonSign('#F472B6','#22D3EE')` di `[1.85,2.72,-.75]`; Kenz `leanWall` di `[2.46,0,.35]` rotY `-π/2`, face `sad`
  datar; drizzle 70 garis + CSS; ambient .58, point biru/pink/sodium + low fill `[1.5,.95,2.5]` 16 `#7DD3FC`; vignette
  210px; caption "Malam terasa lebih panjang." Kamera `[-.55,1.46,5.45]→[-.1,1.3,4.7]`, lookAt `[1.7,1.06,.2]→[1.85,.95,.25]`, fov 41.
- **S3 HORROR · LORONG TUA (180–270):** `createHorrorHallEnvironment()`, Kenz di `[-.55,0,.95]` rotY `π+.1` (membelakangi
  kamera), `idle` → `startled` (lokal 42) sambil mundur z→1.5, x→-.43, jitter; face `shock` override. Lampu:
  `horrorLightOn` false lokal 30–40 + kedip 57/68/79; `horrorLightning` 1 di [30,31.4), .8 di [33,33.6), 1 di [36,37),
  .7 di [39,39.8). Ghost `apparition`: saat blackout hanya terlihat ketika lightning di z=-6.2; mulai lokal 41 muncul
  dan mendekat z `lerp(-4.6,-2.15, easeInOut((local-41)/45))` x .42. Fog `#12312E` 5–26, ambient on 1.3/off .22,
  point depan 24, overhead 22/16, window 10+lightning*18. Overlay VHS scanline + glitch band + REC/02:13 AM + vignette;
  caption "Ada yang ikut pulang." Kamera `[-.1,1.52,4.95]→[-.2,1.42,4.35]` + shake, lookAt `[0,1.36,-3.8]`, fov 45.
- **S4 DREAMY · LANGIT MIMPI (270–360):** `createDreamEnvironment()`, Kenz `lookUp` (+ head.x -0.07) di `[.45,0,-.15]`
  rotY .2, face `blush` override (`lookY .68`, `eyeScaleY .82`, `pupilScale 1.28`, `blush .35`), 46 kelopak 3D + 9 bokeh
  HTML, floaters bob, awan drift; caption "Mimpi yang tidak ingin bangun." Kamera `[-.25,1.32,5.6]→[.2,1.5,4.7]`,
  lookAt `[.05,1.35,-1.3]→[.25,1.58,-2.6]`, fov 42.
- **S5 NOSTALGIA · ATAP SENJA (360–450):** `createRooftopEnvironment('sunset')`, Kenz & Kasya `sitEdge` di `[-.55,0,-1.12]`
  & `[.55,0,-1.12]` (Kasya phaseOffset .7), saling menoleh (head.y +.28 / -.32, Kasya head.z +.12), condong bahu
  (waist.z -.05 / +.06), lengan dalam ke pangkuan (Kenz leftArm(-.28,0,.12) elbow -.95; Kasya rightArm(-.28,0,-.12)
  elbow -.95), face happy lembut + blush; overlay sepia + light leak + grain + border frame + memory flash lokal 0–12
  + stempel `17:42 / ATAP YANG SAMA`; caption "Dulu, langitnya seperti ini." Kamera `[.3,1.42,5]→[.05,1.28,4.15]`,
  lookAt `[0,1,-.9]→[0,.95,-.95]`, fov 41.

**Overlay & FX deterministik:** `RainFx` (LineSegments, seed `rand(n)=frac(sin(n*12.9898+4.1414)*43758.5453)`), `PetalsFx`
(46 mesh), CSS rain/scanline/grain/bokeh, badge pill kiri atas, caption Georgia italic 44 di bottom 390. Semua dihitung
dari `useCurrentFrame()`; tanpa `useFrame`/`Math.random`/`Date.now`/CSS keyframes/blur.

Render & ekspor:

```sh
# Checkpoint scale .5 -> out/lab-vibes/cek4/element-*.jpeg
npx remotion render src/index.ts LabVibes out/lab-vibes/cek4 --frames=70,165,195,205,213,222,235,245,265,290,320,385,445 --scale=0.5 --image-format=jpeg
# Master 12 keyframe full 1080x1920 -> out/lab-vibes/full/element-*.jpeg
npx remotion render src/index.ts LabVibes out/lab-vibes/full --frames=20,70,115,165,195,213,235,250,275,320,385,445 --image-format=jpeg
# Draft 540x960 450f = 15 dtk
npx remotion render src/index.ts LabVibes out/lab-vibes/draft.mp4 --scale=0.5 --crf=27
```

Output: `out/lab-vibes/full/element-020/070/115/165/195/213/235/250/275/320/385/445.jpeg`, contact sheet
`out/lab-vibes/sheet-full.jpg` (4x3), iterasi `out/lab-vibes/cek1`–`cek4` + `sheet-cek*.jpg`, `dbg-full/` (full still
S2/S3), draft `out/lab-vibes/draft.mp4` (H.264 540x960, 450f, 15,0 dtk, 738.069 byte/720,8 KB).

Pelajaran visual:
- **Air mata (L-128):** warna kontras `#67E8F9`, tetes di bawah mata, mulai y 3.2px turun 2.1px; sebelumnya tak terlihat.
- **Environment vibes (L-129):** `vibes.ts` dengan named groups + `disposeGroup`; animasi clouds/floaters/rings/ghost per frame.
- **Horror timing & framing (L-130):** blackout 30–40 + 4 lightning, ghost dekat mulai 41, kamera x negatif agar Kenz tak terpotong.
- **Pose mood & nostalgia (L-131):** `sitEdge`/`leanWall`/`lookUp`; S5 lengan dalam ke pangkuan agar dua karakter rapat tanpa tabrakan.
- **Overlay & cuaca (L-132):** RainFx/PetalsFx + CSS overlay murah; flash memori S5 `interpolate(local,[0,12],[.88,0])`.

## 12. EP03 `the signs.` — props, pose & catatan framing (L-151, L-152)
- **Komposisi `EP03`:** 4645f (VO `public/voiceover-ep03.m4a` 4510f + 135f tail endcard), 37 shot, 5 env existing (rooftop sunset, cafe, park, sidewalk hujan, cozy room); Noelle (`char8`) & Kenz (`char1`). Endcard `the signs.` / `sign #47: the crusts.`.
- **Props baru `src/assets/props/ep03Props.ts`:** `createBinoculars` (lensa cyan, hadap +Z), `createPigeon` + `posePigeon(pigeon, frame, 'idle'|'peck'|'fly')`, `createUmbrella` (origin gagang y=0, kanopi y≈1.24), `createCrustlessSandwich`, `createPaperBag`, `createCrustPile`, `createFryBox(fries)`, `createShrineBoard` (papan cork 1.56×1.06 + kartu THE SIGNS/2:14 AM/BISCUIT/LAST FRY/EVIDENCE CHART/SIGN #9/#23/#31/#40/#46 + benang merah), `createJacket`. Dispose via `disposeEp02Group`.
- **Pose baru `hero.ts`:** `holdUmbrella`, `binoculars`, `eatSandwich`, `offer`.
- **Framing & lighting:** rumus lebar 9:16 `W = 1.125·d·tan(fov/2)`; CU fov 36 perlu d≈2,8–3,1; waspadai lampshade lantai `(1.05, .55)` & tiang kasur CozyRoom (geser kamera x≈.25 atau z≤1.6); city ambient 1.2/bg `#93A4BA`, room ambient .85/bg `#2A2033`; attach ponsel di dada `[0,.74,.36]` scale .45, sandwich makan scale .65 `[-.06,1.5,.38]`, teropong di kepala `[0,.33,.3]`.
- **Audio:** `scripts/gen-ep03-ambient.py` → 15 WAV `public/sfx/ep03-*.wav` (5 loop: rooftop/cafe/park/city/room; 10 one-shot: pigeon-coo, bird-flap, sparkle-ding, needle-scratch, heartbeat, phone-buzz, mug-clink, steps-soft, bag-rustle, warm-chime); `EP03_SFX` 35 cue, tanpa BGM. Uji klip 121f scale .25: mean −19,0 dB, max −1,0 dB.


## 13. EP03 revisi draft — sinkronisasi prop, bicara, tears (L-153, L-154)
- **Pose tambahan `hero.ts`:** `holdUmbrellaIdle` (diam memegang payung kiri), `holdPhone` (duduk, dua tangan rapat memegang ponsel: wx .14, arm (-.3,0,±.55), elbow -1.5), `coverMouth` (dua tangan menutup mulut terharu); total bersama `holdUmbrella`, `binoculars`, `eatSandwich`, `offer`.
- **`FaceOverrides.talk`:** flap mulut `mouthScaleX=.8+flap*.3`, `mouthScaleY=.35+flap*1.15`; dipicu caption speaker aktif di `EP03Scene.tsx`.
- **Tears:** `tearDropX=min(2.9, eyeSpacing+.05)`, `tearStart=max(.25, eyeY-eyeHeight/2-.10)`, `tearSpan=max(.18,min(.42, tearStart-mouthY-.15))`, drop .52x.72; char8 → y 1.05→.87 di bawah kedua mata.
- **`MugSync` / `PhoneSync` di `EP03Scene.tsx`:** mug mengikuti pose keyframe Kenz (SIT/HIGH/LOW, S04 push, S06 pull); ponsel dihitung dari midpoint kedua tangan → `center=mid+(0,.08,.01)`, `zAxis` ke muka lewat quaternion root, scale .64, case punggung pink + 2 lensa + speaker. Teropong `rig.head [0,.13,.39]` scale .9. Bukti: `out/ep03-rv7` (mulut), `out/ep03-rv8` (tears), `out/ep03-audit-sheet.jpg` (37 shot). Dataset 154 pelajaran.

## 14. Eksperimen aset baru: peta, papan bukti, perpustakaan & prop cerita (L-155)
Sesi 2026-12-30 menambah aset reusable untuk cerita/misteri/romantis + memperluas lab preview agar agen lain bisa mengecek cepat tanpa membuat scene baru.

- **Environment baru `src/assets/environments/library.ts`:** `createLibraryEnvironment()` — perpustakaan tua hangat: lantai papan kayu, dinding belakang penuh 5 unit rak buku tinggi (buku berjajar warna & tinggi deterministik), tangga geser, meja baca panjang + 2 kursi + lampu bankir hijau, globe, lemari kartu katalog, jendela malam, 3 lampu gantung, karpet merah, tanaman. Area tengah-kiri `x -0.8..0.6, z 0.2..1.2` kosong untuk karakter (contoh EnvLab: char di `[-0.25,0,0.55] rotY .12`, kamera `[.4,1.58,5.55]→[.3,1.5,5.2]` lookAt `[.22,1.1,-1]` fov 48, ambient .82 + dir `#FFE2B8` .85 + point `#FDE68A` 14 di `[-.4,2,2.6]`, bg `#1C120C`). Dispose via `disposeEp02Group`.
- **Props baru `src/assets/props/storyProps.ts`:**
  - `createRouteMap()` — peta kertas lipat di meja; origin tengah alas y=0, ukuran 1.0×0.7, plane peta di atas (+Y), texture canvas 1024×720 (blok kota, taman, sungai, rute merah putus-putus, pin hijau start & merah tujuan, kompas, legenda "ROUTE ~ 12 MIN"). Cocok untuk adegan perjalanan/pencarian/petunjuk.
  - `createMapBoard()` — papan cork investigasi di dinding; origin tengah bawah y=0, menghadap +Z, ~1.56×1.12; peta kertas, judul `CASE MAP`, 3 sticky note, 4 pin 3D + benang merah (`Line`), frame kayu. Untuk dinding: set `position.y` sesuai tinggi (mis. 1.2) di `z=-2.14`.
  - `createBicycle(color)` — sepeda low-poly menghadap +X, roda menyentuh y=0, tinggi ~1.05, `userData.wheels` untuk diputar manual.
  - `createBackpack(color)` — tas punggung berdiri, origin alas y=0, menghadap +Z, tinggi ~0.56.
  - `createBouquet(colors)` — buket bunga dengan pembungkus kertas + pita, origin alas y=0, tinggi ~0.68.
  - `createGiftBox(color, ribbon)` — kotak kado + pita & kupu-kupu, origin alas y=0, ~0.39×0.40×0.35.
- **Lab preview diperluas (`ExperimentLabScene.tsx`):** `EnvLab` variant `library`; `PropLab` variant `map` (peta di meja + papan bukti + sepeda) dan `story` (buket, tas, kado). `PropWorld` sekarang memakai `disposeGroup(world)` (diperkuat di `officeProps.ts` agar ikut membuang semua `THREE.Texture` map — texture canvas tidak dibuang oleh `material.dispose()`).
- **Perintah cepat (sudah diverifikasi visual di `out/lab2/`):**
  ```sh
  npx remotion still src/index.ts EnvLab out/lab2/env-library.jpeg --frame=24 --scale=0.5 --image-format=jpeg \
    --props='{"kind":"env","variant":"library","characterId":"char2","pose":"think"}'
  npx remotion still src/index.ts PropLab out/lab2/prop-map.jpeg --frame=20 --scale=0.5 --image-format=jpeg \
    --props='{"kind":"prop","variant":"map","characterId":"char2","pose":"idle"}'
  npx remotion still src/index.ts PropLab out/lab2/prop-story.jpeg --frame=20 --scale=0.5 --image-format=jpeg \
    --props='{"kind":"prop","variant":"story","characterId":"char2","pose":"idle"}'
  ```
- **Catatan visual:** PropLab berukuran 1080×1080; untuk layar 9:16 panggil prop di scene dengan skala/komposisi sendiri (peta meja 1.0 unit terlihat jelas pada jarak kamera ~4.5–5.5). Papan bukti menghadap +Z; untuk kamera yang menghadap +Z, pasang di dinding `z=-2.14` tanpa rotasi. Semua aset deterministik tanpa texture eksternal.

## 15. Layer kedua skin 3D (ekstrusi piksel, L-156)
- **Inspirasi:** konsep mod Minecraft Java "3D Skin Layers" (tr7zw) — layer kedua tidak lagi berupa bidang datar melayang, melainkan setiap piksel opaque diekstrusi keluar setebal tertentu (implementasi bersih di `src/assets/hero.ts`, tanpa kode mod).
- **Cara kerja `createExtrudedLayerGeometry`:** pembaca alpha men-sampling tekstur skin di grid 64×64 (`createLayerSampler`, mendukung skin HD 128×128 char1 dengan skala `imgW/64`). Untuk tiap face part (kepala 8×8×8, torso 8×12×4, lengan 4/3×12×4, kaki 4×12×4; segmen atas/bawah tetap ikut sendi siku/lutut), tiap piksel opaque layer 2 menjadi kubus 1px yang diekstrusi keluar sepanjang normal face; sisi luar memakai UV piksel asli, dinding samping memakai warna piksel (UV titik tengah piksel) dan hanya dibuat di tepi yang tidak punya tetangga opaque. **Penting:** posisi vertex dihitung dari fraksi lokal face (`i/rw`, `1 - j/rh`), sedangkan UV dari koordinat atlas global (`(rx+i)/64`, `1-(ry+j)/64`) — jangan dicampur, kalau tidak piksel layer akan bergeser/menghilang (L-157). Semua piksel tiap part digabung ke **satu BufferGeometry** (draw call sama seperti layer datar lama), `index` & orientasi diturunkan dari konvensi BoxGeometry sehingga cocok dengan `applyBoxUV`.
- **Ketebalan:** default `0.75 px` (= 0.0469 unit) untuk semua part; bisa diubah per rig via `createSkinRig(tex, armStyle, face, { layerThicknessPx })`. Fallback otomatis ke box datar lama (inflate 0.25/0.45 px) bila gambar tekstur tidak bisa dibaca canvas.
- **Face rig:** mata/mulut di `head` tetap di posisi lama; layer kepala yang opaque kini menonjol 0.75px sehingga rambut/topi/masker tetap menutupi area yang sama, tanpa mengubah `FaceConfig` (`L-134`).
- **Verifikasi visual (setelah fix L-157):** Headshot char1/2/13/19 (`out/extrude/cmp-char2.png` kiri datar lama vs kanan extrude, `out/extrude/heads3.jpg`, `head-char2.jpeg`), EnvLab cozyRoom/sidewalk/nightStreet (`out/extrude/envs.jpg`), tampak belakang LabVibes f200 (`out/extrude/vibes-back.jpeg`, `out/extrude/vibes-back-s.jpg`). Siluet rambut/hoodie, topi, masker, dan lengan stripe sama persis dengan layer datar + ketebalan 3D terlihat di tepi; tidak ada misalignment UV.

## 16. Rekreasi klip referensi pertama: `Clip01` — "Jamar / jet tempur" (L-159, L-160)
Sesi 2026-12-31 menjalankan alur `docs/01` pertama kali pada klip viral YouTube `https://youtube.com/shorts/W-i7529a0Ag` (kreator asli **@ELi1010**, 12 dtk, 240×426). Visual 100% animasi 3D orisinal; audio referensi `public/audio-clip01.mp3`; file mentah di `ref/clip01/` (gitignored). Kredit di header `src/episodes/clip01.ts`: `Original audio by @ELi1010`.

- **Data & shot (`src/episodes/clip01.ts`, 360f @30fps, 4 shot):**
  - `intro` 0–90: MCU pilot **Onyx `char19`** (mask penuh, tanpa face rig) di kokpit, caption "My name is Jamar" 3–66 dan "I come from afar" 66–96.
  - `chase` 90–180: TPV 3 jet — jet biru pengejar di foreground, jet target abu-abu-oranye di depan, dan mulai frame 135 (`allahuStart`) jet merah kamikaze (pilot `char19`) melesat dari kanan-belakang menabrak target di akhir shot; overlay teks oranye "ALLAH AKBAR" frame 135–180. Kamera tetap TPV, tidak kembali ke muka pilot.
  - `impact` 180–228: flash overlay 180–190, ledakan + asap, jet merah menyeruduk lalu keluar miring ke kanan.
  - `aftermath` 228–360: jet merah kembali level di tengah atas, asap memudar; caption "Well, that's it, guys!" 293–325, "Well done!" 325–360.
  - **Caption rekreasi tanpa badge nama karakter** (`speaker`/`accentColor` tidak diisi di `CLIP01_CAPTIONS`), hanya teks transkrip audio.
- **Aset:**
  - `src/assets/props/clip01Props.ts`: `createFighterJet({body,accent,glass})` (hidung −Z, ekor +Z, `flames` untuk `setJetFlames`), `createCockpitFrame(body,accent)` (interior diterangkan: `#334155/#64748B/#CBD5E1` agar siluet `char19` terbaca; pilot duduk di `[0,-0.15,0.05]`), `createExplosion()` + `updateExplosion(group, progress 0..1)` (api oranye-kuning cepat pudar, asap gelap mulai p>0.09, percikan). Semua di-dispose lewat `disposeGroup`.
  - `src/assets/environments/clip01.ts`: `createSkyEnvironment()` — 14 gugus awan low-poly + matahari/halo, tanpa tekstur eksternal, `dispose()`.
  - `scripts/gen-clip01-ambient.py` → `public/sfx/clip01-sky.wav` (loop 12 dtk, mean −36.5 dB), `clip01-whoosh.wav` (1.1 dtk, cue frame 145), `clip01-explosion.wav` (2.4 dtk, max −3.0 dB, cue frame 180). Tanpa BGM.
- **Kamera & komposisi:** kamera pitch tinggi (y≈1.85–2.4) menghadap ke bawah agar jet terbaca di frame 9:16; skala jet 0.62 (biru/merah) & 0.72 (target), hero merah 0.3→0.72 saat melesat. Intro pilot memakai kamera lebih mundur (`z 2.95`) + point light hangat `[0.4,2.1,2.4]` agar masker `char19` tidak tenggelam di kokpit. Ledakan skala 0.82 dan asap baru muncul setelah p>0.09 supaya jet penabrak tetap terlihat. Overlay "ALLAH AKBAR" di `top: 470` (font 122 px, stroke coklat) tidak menabrak zona caption bawah.
- **Pelajaran (L-159, L-160):** klip referensi pendek dengan reaksi cepat wajib `fps=2`; STT (`small`) menangkap "My name is Jamar. I come from afar" (0.10–3.12 dtk) dan "Well done" (~9.78–12 dtk) tetapi **tidak** menangkap teriakan "ALLAH AKBAR" — cross-check STT vs frame + catatan user. Revisi user: (1) caption rekreasi tanpa nama karakter, (2) saat punchline tetap di TPV pesawat & tampilkan jet ketiga menabrak target, (3) ganti Kenz `char1` → Onyx `char19`; karakter masker gelap butuh interior kokpit lebih terang + fill light.
- **Verifikasi:** `npm run typecheck` lolos; checkpoint revisi `out/cek-clip01c/` (frame 24, 150, 176, 196, 330 + `sheet.jpg`): intro `char19` terbaca, chase 3 jet & overlay, impact ledakan, aftermath jet merah. Draft GH Actions revisi (run `52961645227`, `out/gh-clip01-draft/Clip01-draft.mp4`, 540×960 30fps, 12,01 dtk, 972 KB, audio mean −19,5 dB/max −3,3 dB; sheet `out/gh-clip01-draft/sheet.jpg`) ditinjau: intro `char19` terbaca, chase 3 jet + overlay, impact ledakan + jet merah keluar miring, aftermath jet merah; caption tanpa nama karakter. Final 1080x1920 dirender via GH Actions run `52962177716` (`out/gh-clip01-final/Clip01-final.mp4`, 1080×1920 30fps, 12,01 dtk, 2,6 MB, audio mean −19,5 dB/max −3,3 dB; sheet `out/gh-clip01-final/sheet.jpg`).

## 17. Varian rekreasi klip: `Clip01Loot` — "Jamar looting / jet nabrak gedung" (L-161, L-162)
Varian alternatif dari audio klip yang sama (`public/audio-clip01.mp3`, kredit kreator asli `@ELi1010`, 12 dtk); komposisi `Clip01Loot` (360f @30fps) terpisah dari `Clip01` sesuai permintaan user: `char19` (Onyx) sedang looting senjata ala game, lalu pesawat menabrak **gedung** dan meledak; kamera TPV memperlihatkan `char19` menoleh ke belakang saat gedung meledak.

- **Data & shot (`src/episodes/clip01Loot.ts`, 2 shot):**
  - **Revisi L-162 (sesuai feedback user):** jet kamikaze kini baru muncul frame 146 (`JET_START_FRAME=146`) dan makin cepat `p=raw^2.35` menukik dari `(5.6,8.4,-3.6)` ke target `[2.08,3.15,-10.1]` (impact frame 180) agar mendadak/unexpected; ledakan skala `2.12` di `(2.05,0.08? -> 3.0,-10.0)`. UI battleroyale: health bar turun 180–190 lalu habis, teks `ELIMINATED` merah, dan banner `ELIMINATED — JAMAR was killed by KAMIKAZE_JET` (`M4A1 · 0 KILLS · #14 / 50`) frame 184–286. Senapan tidak lagi `rig.waist.add()` manual: dirender `<primitive object={heldRifle.group} />` di scene root lalu tiap frame ditransformasi dari `rig.waist.matrixWorld * localMatrix` (`decompose`); di shot `loot` pose dua tangan diagonal (kiri `-0.68,-0.24,-1.68`, kanan `-0.16,0.72,-1.52`, rifle pos `[-0.017,0.563,0.332]` rot `[-0.528,1.107,-0.018]` skala 0.95), di TPV satu tangan kanan (kanan `0.36,-0.36,-1.98`, rifle pos `[-0.434,0.505,0.156]` rot `[-0.869,-0.231,-0.107]`), material rifle diterangkan (`#334155/#94A3B8/#B45309/#CBD5E1`), root TPV x `-0.05`, lookAt `[0.36..0.38,1.42,-2.0]` → `[0.3,1.52,-2.4]`.
  - `loot` 0–120: Onyx `char19` crouch di depan peti militer terbuka, tangan mengaduk lalu mengangkat senapan (pickup frame 72). HUD HTML game: panel kiri atas `JAMAR` + health bar, panel kanan atas `M4A1` `30 / 120` (muncul setelah pickup + baris `ACQUIRED · +2 MAGS`), prompt `[E] PICK UP · M4A1` frame 8–68.
  - `impact` 120–360: kamera TPV 3/4 lebih lebar; jet tempur merah muncul frame 146–179 dengan akselerasi `p=raw^2.35` menukik ke gedung di latar (pos gedung `[2.15,0,-10.5]`, tinggi ~6.6). Overlay oranye `ALLAH AKBAR` 135–180; impact frame 180: gedung utuh diganti versi runtuh (`createBuilding({ruined:true})`), ledakan `createExplosion` + flash 180–190 + camera shake, kolom asap persisten `createBurnSmoke`/`updateBurnSmoke` sampai akhir, point light oranye. `char19` menoleh ke belakang ke arah gedung frame 180–212 (`head.rotation.y≈-1.52`, `waist.rotation.y≈-0.46`), tahan s/d 252, kembali menghadap depan 252–288, shrug 290–334 + angguk 322+ untuk caption "Well, that's it, guys!" (293–325) & "Well done!" (325–360).
  - Caption tetap tanpa badge nama (`speaker` tidak diisi), teks sama dengan `Clip01`.
- **Aset baru:**
  - `src/assets/props/clip01LootProps.ts`: `createRifle` (laras +Z), `createWeaponCrate` (peti + tutup `lid`), `createBuilding({ruined})` (utuh krem 2.7×6.6 jendela biru; runtuh hangus + puing + besi + jendela glow oranye), `createBurnSmoke`/`updateBurnSmoke`, `disposeObject`.
  - `src/assets/environments/clip01Loot.ts`: `createOutpostEnvironment()` — jalan beton menuju kota, tanah/pad pasir, dunes, gedung latar, barrier, tumpukan peti, tong, tiang listrik, semak; langit memakai ulang `createSkyEnvironment()`.
  - `scripts/gen-clip01loot-ambient.py` → `public/sfx/clip01loot-camp.wav` (loop 12 dtk, mean −36.5 dB), `clip01loot-rustle.wav` (0.9 dtk), `clip01loot-rack.wav` (0.75 dtk), `clip01loot-jet.wav` (2.1 dtk), `clip01loot-impact.wav` (3.2 dtk, max −2.5 dB). Tanpa BGM.
- **Pelajaran (L-161):** (1) Objek yang ditempel ke rig (senapan di tangan) atau ke peti harus di-`add()` manual lewat `useEffect` dan **tidak** dirender sebagai `<primitive>` terpisah — `<primitive>` akan me-reparent objek ke scene root sehingga rifle terlihat melayang. (2) Karakter masker hitam (`char19`) butuh ambient/hemisphere/directional diperkuat + 2 point light hangat agar terbaca di adegan terang; interior/gedung gelap juga butuh kontras. (3) Kamera TPV 9:16 sempit: jaga karakter, latar aksi, dan langit dalam satu sumbu x; framing pinggang-atas agar kaki tidak tertutup caption bawah. (4) HUD/prompt jangan ditaruh di tengah layar yang menutupi muka karakter — cukup panel sudut + prompt atas; toast tengah dihapus.
- **Verifikasi:** `npm run typecheck` lolos; checkpoint `out/cek-clip01loot8/` (frame 136/150/164/176: jet merah masuk dari kanan atas, melintasi gedung, siap menabrak), `out/cek-clip01loot5/` (30/76/104/150/330: crate & rifle, crouch looting, rifle pindah ke tangan, HUD), `out/cek-clip01loot3/` (frame 224 menoleh ke gedung, 320 shrug + caption). Revisi L-162: checkpoint `out/cek-clip01loot13/` (frame 100/170/178/190/224/330) ditinjau — rifle terlihat di tangan saat looting & TPV, jet cepat, ledakan, banner eliminasi, shrug; `npm run typecheck` lolos. Draft sebelumnya `52965033723` (sebelum revisi) tersimpan di `out/gh-clip01loot-draft/`. Final GH Actions revisi run `52968097480` sukses (2m02s) → `out/gh-clip01loot-final/Clip01Loot-final.mp4` (1080×1920 30fps h264/aac, 12,011 dtk, 3,4 MB, audio mean −19,4 dB/max −2,6 dB); contact sheet `out/gh-clip01loot-final/sheet.jpg` (frame 100/170/178/190/224/330) ditinjau: senapan terlihat dipegang dua tangan saat loot & satu tangan di TPV, jet merah cepat menukik, ledakan gedung + banner `ELIMINATED — JAMAR was killed by KAMIKAZE_JET`, char19 menoleh, shrug + caption penutup.

## 18. Episode orisinal `EP04` — "keseimbangan." (L-164, L-165)
Episode penjelasan Indonesia 5143f/171,4 dtk, 53 shot, 124 caption, VO tunggal `public/voiceover-ep04.wav` (168,39 dtk = 5052f, gabungan 5 job user yang urutannya dirapikan). Tema: jika dunia hanya berisi kebaikan tanpa kejahatan, perlahan jadi "cangkang kosong". Pembicara Kenz (`char1`, deadpan) & Kairo (`char3`, foil optimis); karakter visual: Lucian `char10`, Maren `char5`, Dorian `char12`, Soren `char9`, Silas `char6`, Noelle `char8`, Ingrid `char7`, Devon `char11`.

- **Data & shot (`src/episodes/ep04.ts`):** tipe mirip EP03; `EP04_JOBS` 1 VO, `EP04_ENDCARD_START=5068`, `EP04_DURATION=5143`; 53 shot (`RAW_SHOTS` → `EP04_SHOTS`, start dihitung dari `EP04_CAPTIONS[firstCap].start`); `EP04_SFX` 64 cue; `EP04_AMBIENT_SEGMENTS` auto-merge per env; overlay tag `kecelakaan · penyakit · gempa` dan endcard eyebrow `episode 04` / title `keseimbangan.` / line `bukan surga — cuma cangkang kosong.`.
- **Adegan (env):** `library` (hook, tesis, akt 2 & 4; Kenz `[-0.58,0,0.5]`), `classroom` (Lucian `[-1.5,0,-0.55]` rot 0.38, murid Kenz/Kairo/Noelle di `[-0.42/0.42,0,0.38]`), `dream` (Kairo/Noelle/Ingrid/Devon, pulau `createDreamEnvironment`), `city` (`createSidewalkEnvironment`: Maren/Dorian/Soren/Silas lineup x −0.78..0.78 z≈0.92 + Kenz), `cafe` (Kenz & Kairo duduk y=0.18 di x 0.65/2.25), `night` (`createNightStreetEnvironment({includePizza:false})`: Kenz di `[-0.25,0,0.5]` rot 0.05).
- **Prop baru (`src/assets/props/ep04Props.ts`):** `createScalePedestal()` (top y=0.86), `createBalanceScale()` (origin y=0, tinggi ±1.1, child `beam`/`panL`/`panR`), `setBalanceScaleTilt(scale, tilt)` (tilt>0 loyang kiri turun; loyang di-counter-rotate agar tetap datar), `disposeEp04Group`. Di scene: pedestal di (0.38, 0, 0.05), neraca di (0.38, 0.86, 0.05), tilt per shot lewat field `scale: {from, to}` (mis. S14 0.16→0.55, S30 0→0.55).
- **Scene (`src/scenes/EP04Scene.tsx`):** loader 10 rig (delayRender), `ATMO` per env (library hangat, classroom terang, dream pink, city senja oranye, cafe hangat, night biru gelap), semua env + prop dibuat sekali di `useMemo` dan di-dispose (`disposeEp02Group`), `StoryCaptions` zona aman, `TagCard`, `EndCard`, ambient loop volume 1.1, SFX `<Sequence durationInFrames={60}>`.
- **Audio:** `scripts/gen-ep04-ambient.py` → 6 loop `public/sfx/ep04-{library,classroom,dream,city,cafe,night}.wav` (mean −36,5..−38 dB) + 22 one-shot (`ep04-scale-ting/creak/tilt`, `page-flip`, `low-hit`, `low-pulse`, `pop`, `sparkle`, `chalk`, `hollow-wind`, `rumble`, `heartbeat`, `mug-clink`, `chair-creak`, `glitch`, `flat-note`, `warm-chime`, `tick`, `click`, `sigh`, `radio-static`, `pencil-stop`), 22050 Hz mono 16-bit, tanpa BGM; VO mean −21,5 dB.
- **Pelajaran (L-164, L-165):** VO 5 job terurut acak → identifikasi isi tiap job lalu gabung ulang; timing caption dari DP align token naskah ke kata STT (`out/vo-stt/voiceover-ep04.words.json`), teks tetap naskah, caption kontigu; pose `think`/`facepalm`/`leanWall` menutupi wajah di MCU/close → `idle`/`point`; `char6` Silas berponi mini butuh jarak kamera z≈3.75; `leanWall` di lorong malam bikin dinding memotong frame → berdiri di tengah jalan.
- **Verifikasi:** `npm run typecheck` + `npm run validate:dataset` lolos; checkpoint lokal `out/cek-ep04-a..d` + contact sheet `out/ep04-sheet-a..e.jpg`/`ep04-sheet-c1..c4.jpg`/`ep04-sheet-d.jpg` (64 frame `--scale=0.5 --concurrency=2`) ditinjau. Belum di-commit/dirender draft.

## 19. Rekreasi klip: `Clip02` — "13 BL (Before LeBron)" squad FPS (L-166)
Rekreasi audio viral YouTube `public/audio-clip02.mp3` ("13 BL (Before LeBron) 😭", kanal GAMEME, 25,54 dtk → **767f @30fps**, kredit `Original audio by GAMEME`). Visual 100% 3D orisinal: squad FPS bertempur di map orisinal "Skirmish Yard" sambil membahas umur; Kenz tertawa absurd hingga keluar air mata.

- **Data (`src/episodes/clip02.ts`):** `CLIP02_DURATION=767`, `CLIP02_AUDIO='audio-clip02.mp3'`, `CLIP02_TITLE_LINES=['Bro was the','target audience']`, 9 `CLIP02_SHOTS`: `advance` 0–75, `firefight` 75–150, `holdUp` 150–240, `crackUp` 240–300, `breach` 300–360, `birthday` 360–480, `laughReveal` 480–570, `peakLaugh` 570–675, `aftermath` 675–767. 10 `CLIP02_CAPTIONS` Inggris (tanpa `speaker`): "I'm 26, I'm 27 in less than a month." (3–73) → "Wait, you're 13 years younger than LeBron." (76–149) → "Damn, my birthday is next week, hold up." (152–239) → "Who's laughing like that? Are you doing..." (301–359) → "I'm 24 and my birthday is next week." (361–472) → "No, it's fine." (481–511) → "He's laughing. Bro hahaha." (512–569) → "He's what?! Did he say..." (571–630) → "You made me feel so fucking old." (631–674) → "He goes, 'You're 13 years younger than LeBron.'" (676–752). `CLIP02_HUD.kills`: 102 KAIRO, 268 INGRID, 336 RIAN, 450 KASYA.
- **Cast & staging:** Kenz `char1` (laugher, `kenzLaugh()` getar badan/kepala + `holdOneHandRight` + tangan kiri di perut/mulut/nyeka mata, face `happy` + `tears:true`), Kasya `char2` (pembicara umur 26 & penembak terakhir), Kairo `char3` (penembak kill 102), Rian `char4` (bertanya + menirukan "He goes..." 676–752), Ingrid `char7` (bicara umur 24 361–472 + kill 268), enemy Lucian `char10` (muncul tiga kali: S2 di gang z -9,3→-6,4; S4 z -19,4→-16,8; S6 z -37,8→-34,7; jatuh `ko` dengan fall ease 10f lalu rifle disembunyikan). Semua rig memakai `applyHeroPose` per shot lalu `holdTwoHands(rig)` (nilai L-162) atau `holdOneHandRight(rig)`; senapan tiap karakter di-`syncRifle()` lewat `rig.waist.matrixWorld * localMatrix` (L-162) dan muzzle world dihitung dari `rifle.group.matrixWorld` untuk flash/tracer.
- **Peta (`src/assets/environments/clip02.ts`):** `createFpsMapEnvironment()` — 3 zona: courtyard z 9..-5 (plaza aspal, barrier tengah celah, gerbang gang z -6,1, gedung sisi x ±9,8), gang z -5..-22 (lebar 4,2, dinding bangunan x ±4,55, crate ±1,2), kompleks gudang z -22..-40 (pad 16×19, container merah (4,6,-26,3), biru (-4,9,-25,8), hijau (5,2,-32), tumpuk merah (-5,-35,8), biru (0,2,-38,4), pilar, atap parsial, gudang belakang). Langit memakai `createSkyEnvironment()` Clip01 tetapi `sky.root.position.y = 11` agar awan rendah Clip01 (z -10..-26, y 0..8) tidak menutupi kamera gudang (L-166).
- **Props (`src/assets/props/clip02Props.ts`):** `createMuzzleFlash()` (bintang kuning-oranye di ujung laras), `createTracer()` (kotak 0,035×1 +Z lokal via `lookAt` + `scale.z`), `createHitSpark()` (bola oranye + 5 shard). `FIRE_CUES` 16 tembakan dengan kilatan 3f + tracer 5f; `KILL_EVENTS` memicu hit spark 7f; killfeed HUD tampil 36f.
- **Kamera 9:16:** S1 kamera depan tracking (kasyaZ-4,45) menampilkan wajah bicara; S2 kamera di dalam gang (0,35→0,2, 2,02, -10,8→-10,4) menghadap courtyard; enemy Lucian diarahkan lari dari courtyard ke arah kamera (`rotY = PI`, z -3,85→-5,75) agar wajahnya terlihat lalu jatuh telentang, bukan membelakangi kamera; S3 kamera depan-kanan (1,45, 1,62, kasyaZ-3,3) semua squad menghadap kamera, Kasya berhenti lalu menoleh ke Kenz (`rotY PI→PI+0,42`); S4 (x 1,25→1,1, z -5,45→-5,95) MCU Kenz lookAt y 1,38; S5 kamera tinggi (x -0,38→-0,22, y 2,02, z -21→-20,6, lookAt `[-0,08,1,12,-28,5]`, fov 50) melihat gudang; squad disebar ke flank (Rian 0,72/-25,0; Kasya -0,82/-25,35; Kairo 0,95/-26,15; Ingrid -1,05/-26,3; Kenz 1,05/-27,3) agar musuh di tengah (x -0,65→-0,28, z -32,8→-28,4) tidak tertutup badan; S6 kamera lebar z -25→-25,9; S7 (x 1,22→1,34, y 1,78, z -22,55→-23,05, fov 35→33, lookAt y 1,62) MCU Kenz; S8 push-in (x 1,42→1,52, y 1,8→1,85, z -23,7→-24,55, fov 33→28, lookAt y 1,68) puncak tawa + shake quake 0,03; S9 wide z -23,55→-23,05, lookAt `[0,45,1,25,-28,2]`.
- **HUD & overlay:** `ClipTitle` 2 baris putih `Arial Black` 88px `WebkitTextStroke 10px #0B1220` di top 152 + pulse sinus; `FpsHud` panel kiri `SQUAD n KILLS`, kanan `M4A1 30 / 120`, killfeed kanan atas 36f (frame kill +0..+36).
- **Audio:** `scripts/gen-clip02-ambient.py` → 9 WAV orisinal 22050 Hz mono 16-bit: `clip02-map.wav` (loop 26 dtk angin+hum), `clip02-run.wav`, `clip02-shot.wav`, `clip02-shot2.wav`, `clip02-hit.wav`, `clip02-fall.wav`, `clip02-reload.wav`, `clip02-whoosh.wav`, `clip02-ping.wav`; `CLIP02_AMBIENT.volume=0.62`, SFX 0.2–0.42; tanpa BGM. Audio klip asli tetap dominan (peak tawa 22,5 dtk = frame 675).
- **Pelajaran (L-166):** (1) langit `createSkyEnvironment()` khusus Clip01 punya awan rendah di z -10..-26; di peta panjang Clip02 awan itu menutupi kamera gudang → naikkan `sky.root.position.y=11`; (2) di portrait 9:16, MCU/close-up harus mengangkat `lookAt.y` ke tinggi kepala (≈1,6–1,7) dan menjaga jarak (S8 akhir z -24,55 fov 28) agar kepala berada di bawah judul top 152–350, bukan di belakang judul; (3) loader multi-rig harus memetakan rig berdasarkan `key` saat callback `TextureLoader` selesai (bukan urutan `push`); (4) killfeed HUD jangan 80f agar tidak tumpang tindih dengan kill berikutnya (36f); (5) cek checkpoint tiap shot karena kamera bisa terhalang badan karakter sendiri di gang sempit.
- **Verifikasi:** `npm run typecheck` lolos; draft GH Actions run `53161807278` (540×960, 25,58 dtk, mean −17,0 dB / max −0,5 dB) + revisi S2/S5 `out/cek-clip02f..g`; checkpoint lokal `out/cek-clip02a..g` (`--scale=0.5 --concurrency=2`) frame 30/100/101/185/270/335/337/440/530/665/730 ditinjau; catatan final di `experiments.md`.


## 20. Lab ekspresi wajah: `FaceLab` (L-168)
Komposisi dev 1920x1080 di `src/scenes/FaceLabScene.tsx` (terdaftar di `Root.tsx` sebagai `FaceLab`, 30 frame, defaultProps `characterId: 'char1'`). Props: `characterId` dan `cells?: {label, preset, overrides?}[]`; default 8 preset grid 4 kolom x 2 baris (`neutral, happy, talk, shock` / `angry, sad, smug, blush`), frame tetap 6, kamera `[0,1.75,5]` lookAt `[0,1.75,0]` fov 24, latar `#E8EDF3`, satu texture skin dipakai bersama N rig (dispose semua rig + texture saat unmount). Override dasar `{autoBlink:false, blink:0, lookX:0, lookY:0}` lalu ditimpa `cell.overrides`. Perintah: `npx remotion still src/index.ts FaceLab out/facelab/labN.jpeg --props='{"characterId":"charN"}'`; contoh uji override: `--props='{"characterId":"char1","cells":[{"label":"happy .85","preset":"happy","overrides":{"mouthScaleY":0.85}}]}'`. Dipakai untuk verifikasi tuning ekspresi (L-168): `out/facelab/v3/` (8 preset Kenz & Noelle) dan `out/facelab/v4/` (override khas scene).

## 20. Episode orisinal `EP05` — "kalau 1 dolar = Rp1.000" (L-172..L-175)
Episode penjelasan Indonesia 4546f/151,5 dtk, 35 shot, 77 caption, VO tunggal `public/voiceover-ep05.wav` (148,55 dtk = 4457f, gabungan 5 job user dengan urutan cerita `j5→j1` karena file j1..j5 terbalik). Tema: dampak rupiah menguat ke Rp1.000/USD dibanding kurs saat ini Rp18.000/USD (barang impor & utang dolar murah vs eksportir, turis, pabrik lokal babak belur; kurs cuma harga relatif). Pembicara Kenz (`char1`) & Rian (`char4`); karakter visual Ingrid `char7`, Devon `char11`, Noelle `char8`, Lucian `char10`. Env: `cafe`, `city`, `office`, `classroom`, `rooftopSunset`.

- **Data & shot (`src/episodes/ep05.ts`):** `EP05_JOBS` 1 VO (4457f), `EP05_ENDCARD_START=4471`, `EP05_DURATION=4546`; 35 shot (`RAW_SHOTS` → `EP05_SHOTS`, start dari `EP05_CAPTIONS[firstCap].start`, beat aktor memakai `rel(anchor, target)` agar ikut timing caption); `EP05_SFX` 57 cue; `EP05_AMBIENT_SEGMENTS` auto-merge per env; `EP05_OVERLAYS`: `rate` (Rp18.000 dicoret → Rp1.000), 5 `stat`, 6 `tag`, `checklist` (Produk kita bernilai / SDM kuat / Utang dikelola bener), `endcard` eyebrow `episode 05` / title `kuat bukan berarti bebas.` / line `1 dolar = Rp1.000 cuma memindahkan untung.`.
- **Prop baru (`src/assets/props/ep05Props.ts`):** `createCashBundle('usd'|'idr')` (bundel uang generik, origin alas), `createCoffeeSack` (karung goni, tinggi ±0.72), `createPriceStand(text, accent)` (papan berdiri + post, board y 0.7), `createPriceLabel(text, accent)` (label 0.48×0.176 menghadap kamera), helper `fitFontSize(text, base, maxWidth=452)` (auto-kecilkan font agar teks panjang tidak terpotong kanvas 512px), re-export `disposeEp02Group`.
- **Scene (`src/scenes/EP05Scene.tsx`):** loader 6 rig, `ATMO` cafe/city/office/classroom/rooftopSunset; cafe + mug/phone/bundel uang di meja; city + 2 kardus + label `$1.000 = Rp1 jt` (hanya S06/S24) + papan `TOKO TUTUP` (hanya S25/S26, posisi `(-0.62,0,0.78)` skala 0.8); office + karung kopi & papan `KOPI Rp18.000` di meja (`deskSack` 0.32, `deskStand` 0.62); overlay `TagCard`, `RateCard`, `StatCard`, `ChecklistCard`, `EndCard`; ambient loop volume 1.1, SFX `<Sequence durationInFrames={60}>`.
- **Audio:** `scripts/gen-ep05-ambient.py` → 5 loop `public/sfx/ep05-{cafe,city,office,classroom,rooftop}.wav` (mean −36,8..−37,8 dB) + 18 one-shot (`coin-drop`, `cash-ding`, `whoosh`, `pop`, `tick`, `low-pulse`, `low-hit`, `glitch`, `sparkle`, `chalk`, `calculator`, `door`, `box-thud`, `radio-static`, `warm-chime`, `flat-note`, `sigh`, `wind-gust`), 22050 Hz mono 16-bit, tanpa BGM.
- **Pelajaran (L-172..L-175):** urutan VO 5 job user terbalik → wajib cek isi tiap job sebelum concat; pose `slump`/`facepalm` adalah pose duduk → jangan di karakter berdiri; STT base greedy (`-bs 1 -bo 1 -nf`) ~4m45s untuk 148 dtk, snap caption ke burst silencedetect; label teks canvas perlu `fitFontSize` dan papan teks diletakkan di depan (z ≥ aktor) serta tidak sejajar x dengan aktor.
- **Verifikasi:** `npm run typecheck` + `npm run validate:dataset` lolos; checkpoint lokal `out/ep05/cek`..`cek6` + sheet `/tmp/ep05-sheet*.jpg` (frame 60..4500) ditinjau. Belum di-commit/dirender draft.
