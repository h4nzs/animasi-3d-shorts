# Playbook Teknis — 9:16 Blocky 3D Shorts

Contekan cepat untuk agen yang menulis scene/kamera/pose baru. Semua angka sudah teruji
di proyek ini; ubah satu lapis lalu cek still.

## 1. Koordinat & skala
- 1 blok = 1.0 unit; `PX = 1/16`; tinggi karakter 2.0; kaki di `y = 0`.
- Karakter default menghadap `+Z`. Arah hadap setelah `rotY` = `(sin(rotY), 0, cos(rotY))`.
- Hitung `rotY` untuk menghadap target: `Math.atan2(target.x - x, target.z - z)`.
- Pinggul berdiri `y = 0.75`; duduk `body.y = -0.36` → pinggul `0.39`.
- Pusat kepala: berdiri `~1.75`, duduk `~1.39`. Tinggi total duduk `~1.6`.
- Batas ruangan kantor (`office.ts`): lantai x[-4.2..5], z[-2.8..2.8], dinding belakang z=-2.8, dinding kiri x=-4.2, jendela x=-0.9, rak x=1.5.

## 2. Kamera 9:16
```ts
// lebar dunia yang terlihat pada jarak d:
widthVisible = 2 * d * Math.tan((fovY * Math.PI / 180) / 2) * (9 / 16);
// tinggi dunia yang terlihat:
heightVisible = 2 * d * Math.tan((fovY * Math.PI / 180) / 2);
```
- fov 42 → lebar ≈ `0.449 * d`; fov 38 → ≈ `0.386 * d`.
- Full body berdiri (2.0 unit) di fov 38: butuh `d ≈ 3.2–3.4`; duduk (1.6 unit): `d ≈ 2.5–2.7`.
- Wide 4 karakter + meja: `z ≈ 9`, fov 42 (karakter ~27% tinggi frame — normal untuk 9:16).
- Zoom wajah: taruh kamera di depan vektor hadap karakter; hindari garis kamera-target memotong aktor lain (cek still).
- `lookAt.y≈1.0` untuk framing full body; target kepala berdiri ~1.6–1.7 bila medium close-up.

## 3. Hero pose (src/assets/hero.ts)
`HeroPose = 'idle' | 'walk' | 'run' | 'talk' | 'shock' | 'wave' | 'sit' | 'type' | 'sitLean' | 'shy' | 'startled'`

| Pose | Inti | Dipakai |
| --- | --- | --- |
| `sit` | body.y -0.36, paha -1.45, lutut 1.45, siku -0.55 | EP01 |
| `type` | duduk membungkuk lelah; siku kiri -1.95 menopang pipi; siku kanan -0.75 + sin(t*12)*.16 mengetik | Rian (OfficeDemo) |
| `sitLean` | duduk menyender (waist.x -0.34), paha -1.45/-1.52, lutut 1.25/1.32 | Kenz |
| `shy` | berdiri, tangan terkatup depan (arm z ±0.24, siku -1.15), goyang halus | Kasya |
| `startled` | tangan terangkat dekat pipi (arm x -.55, z ±.5, elbow -2.05), jitter | Kairo |
| `shock` | versi lama untuk EP01 — jangan diubah | EP01 |

Aturan tanda: `elbow.rotation.x <= 0`, `knee.rotation.x >= 0`, `waist.rotation.x > 0` condong depan.

## 4. Face rig (src/assets/expressions.ts)
- Pasang: `createSkinRig(tex, cfg.armStyle, cfg.face)` → `rig.face`; update tiap frame:
  `applyFaceExpression(rig.face, frame, fps, preset, overrides)` setelah `applyHeroPose`.
- `preset`: `'neutral' | 'happy' | 'talk' | 'shock' | 'angry' | 'sad' | 'smug' | 'blush'`.
- Grid wajah 8x8 px dari dagu (tidak dikali 2 untuk skin 128px). `eyeY` dalam px.
- Z-layer: mata/pupil/kelopak/alis/mulut 4.03–4.10 px (di belakang `headHat`); blush/sweat 4.50 px (di depan).
- `overrides.blink` menggantikan autoBlink → set `autoBlink:false` untuk setengah tertutup.
- `glance = Math.tanh(Math.sin(t*2.4)*3)` memberi lirikan yang diam sejenak lalu beralih.

| Karakter | eyeWidth×eyeHeight | eyeY | showShine | Pupil | skinColor | mouthY |
| --- | --- | --- | --- | --- | --- | --- |
| Kenz (char1) | 2×1 | 2.0 | false | `#800000` | `#EFE3EE` | `mouthY: 0.8` |
| Kasya (char2) | 2×2 | 1.9 | true | `#D8A0D8` | `#F5C6AE` | `mouthY: 0.8` |
| Kairo (char3) | 2×2 | 3.1 | true | `#2B1D14` | `#DAA691` | `mouthY: 0.95` |
| Rian (char4) | 2×2 | 2.6 | true | `#1E3A8A` | `#EBAE80` | `mouthY: 0.95` |

- **Standar ukuran mata:** skin MC 64x64 = mata 2x2 px. Ukuran besar (3x4/4x4) bukan default; preset `'shock'` memperbesar basis 2x2 dengan `eyeScaleX 1.5`, `eyeScaleY 1.9` (~3x3.8 px). Mulut `mouthY 0.95` = tepat di atas pixel baris pertama dari bawah; `0.8` = sedikit lebih bawah.

## 5. Proporsi prop (karakter 2.0 unit)
- Kursi: dudukan top `0.40` (cocok pinggul duduk 0.39), sandaran puncak `~1.04`, warna mis. `#2563EB`, `#7C3AED`.
- Meja: top `0.95`; tangan pose mengetik mencapai tinggi ini.
- Laptop: layar default menghadap `+Z`; letakkan di atas meja y=0.95, rotY 0.22 agar layar terlihat kamera.
- Cangkir: y=0.95 di atas meja.

## 6. Data-driven scene baru (langkah)
1. Buat `src/episodes/<nama>.ts`: aktor (posisi/rotY), shot (`durationInFrames`, `zoomTarget`), keyframe kamera (`position`, `lookAt`, `fov`).
2. Buat `src/scenes/<Nama>Scene.tsx`: loader rig (pola `useDemoRigs`), backdrop (useMemo + dispose), kamera (pola `CameraMove`), cast (loop pose + ekspresi).
3. Daftarkan `<Composition>` di `src/Root.tsx`.
4. `npm run typecheck`.
5. Render still frame kunci, baca gambarnya, iterasi.
6. Render draft `--scale=0.5 --crf=28`, verifikasi `ffprobe` + ekstrak frame.
7. Update `docs/agent-dataset/` bila ada temuan baru, lalu commit & push.

## 7. Pola kamera kustom deterministik
```tsx
const frame = useCurrentFrame();
const { camera } = useThree();
const { shot, startFrame } = getActiveDemoShot(SHOTS, frame);
const local = frame - startFrame;
const p = interpolate(local, [8, 88], [0, 1], {
  extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic),
});
camera.position.set(lerp(from.position[0], to.position[0], p), /* y, z */);
camera.lookAt(lx, ly, lz);
if (camera instanceof THREE.PerspectiveCamera) {
  camera.fov = lerp(from.fov, to.fov, p);
  camera.updateProjectionMatrix();
}
```
Jangan pakai `useFrame`; semua dari `useCurrentFrame`.

## 8. Kamera siap pakai OfficeDemo (final)
| Shot | Kamera | lookAt | fov | Catatan |
| --- | --- | --- | --- | --- |
| Wide | `[0.1, 1.5, 9.0]` | `[0.1, 1.0, -0.5]` | 42 | 4 karakter + meja |
| Final start | `[-0.1, 1.5, 6.6]` | `[-0.1, 1.05, -0.5]` | 42 | awal pullback |
| Rian | `[-0.85, 1.4, 1.6]` | `[-1.2, 1.0, -2.2]` | 38 | duduk + laptop |
| Kenz | `[3.44, 1.4, 1.25]` | `[0.1, 0.9, -0.55]` | 42 | OTS, lengan Kairo di tepi kanan |
| Kairo | `[-1.36, 1.45, 1.28]` | `[1.7, 1.1, -0.55]` | 40 | full body kaget |
| Kasya | `[0.8, 1.5, 4.9]` | `[0.8, 1.05, 0.7]` | 38 | Kenz & Kairo di tepi kiri/kanan |

Staging aktor: Rian `(-1.05, -2.36, rotY -0.15)`, Kenz `(0.1, -0.55, rotY 1.25)`,
Kairo `(1.7, -0.55, rotY -1.35)`, Kasya `(0.8, 0.7, rotY -0.08)`.
Meja `(-1.15, 0, -1.55)`, kursi Rian `(-1.15, 0, -2.36)`, kursi Kenz `(0.1, 0, -0.55, rotY 1.25)`,
laptop `(-1.5, 0.95, -1.68, rotY 0.22)`, mug `(-0.35, 0.95, -1.42)`.

## 9. Perintah verifikasi & render
```bash
npm run typecheck

# satu still
npx remotion still src/index.ts OfficeDemo out/cek-demo/cek-100.jpg --frame=100 --image-format=jpeg

# banyak frame (output direktori TANPA ekstensi)
npx remotion render src/index.ts OfficeDemo out/cek-demo --frames=5,100,220,340,460,595 --image-format=jpeg

# draft 540x960
npx remotion render src/index.ts OfficeDemo out/demo-office.mp4 --scale=0.5 --crf=28

# final 1080x1920
npx remotion render src/index.ts OfficeDemo out/demo-office-full.mp4

# cek video
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate,nb_frames -of default=nw=1 out/demo-office.mp4
ffmpeg -v error -y -ss 1 -i out/demo-office.mp4 -frames:v 1 /tmp/opencode/democek/f1.jpg
```
Catatan: `out/cek-*.jpg` dengan pola frame gagal; lihat L-004. Hindari `--scale=0.667` (L-003).

## 10. Daftar komposisi
| ID | Scene | Durasi | Keterangan |
| --- | --- | --- | --- |
| `ShortScene` | `src/scenes/ShortScene.tsx` | sesuai `EP01` (300f) | Episode voxel/office + caption + audio opsional |
| `OfficeDemo` | `src/scenes/OfficeDemoScene.tsx` | 600f (20 dtk) | Demo kantor 5 shot zoom, tanpa caption/audio |
| `Headshot` | `src/scenes/HeadshotScene.tsx` | 1 frame dipakai | QA wajah netral 1080x1080 frontal per karakter (`--props='{"characterId":"char1"}'`) |

## 11. Headshot QA wajah netral
```bash
npx remotion still src/index.ts Headshot out/headshots/kenz.png  --frame=0 --props='{"characterId":"char1"}'
npx remotion still src/index.ts Headshot out/headshots/kasya.png --frame=0 --props='{"characterId":"char2"}'
npx remotion still src/index.ts Headshot out/headshots/kairo.png --frame=0 --props='{"characterId":"char3"}'
npx remotion still src/index.ts Headshot out/headshots/rian.png  --frame=0 --props='{"characterId":"char4"}'
```
Kamera: `[0,1.63,2.5]`, lookAt `[0,1.64,0]`, fov 24, background `#E8EDF3`, pose `idle`, ekspresi `neutral` tanpa kedip/lirikan. Garis wajah 8x8 px; jika menyetel posisi fitur, ubah `FaceConfig` (`eyeY`, `eyeSpacing`, `eyeWidth/Height`, `mouthY`, `browY`) di `characters.ts` lalu render ulang headshot.
