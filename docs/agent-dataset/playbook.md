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
- Wide 4 karakter + meja: `z ≈ 9`, fov 42 (karakter ~27–30% tinggi frame; hanya untuk establishing/reveal singkat).
- **Framing 9:16 (riset, L-041/L-042):** subjek utama mengisi 60–75% tinggi frame; mata di ~sepertiga atas; sisakan bottom 20–25% untuk UI/caption; satu subjek per shot; hindari wide jauh statis.
- **Medium duduk:** jarak `d ≈ 2.6–2.9`, lookAt dada/wajah ~1.0–1.2. **Medium berdiri (pinggang/lutut ke atas):** `d ≈ 2.9–3.2`, lookAt ~1.3–1.4. **Full body berdiri:** `d ≈ 3.5–3.9`, lookAt ~1.0–1.1; low-angle ringan (kamera y ~0.9–1.0) untuk kaget.
- Zoom: taruh kamera di depan vektor hadap karakter; hindari garis kamera-target memotong aktor lain (cek still). Aktor lain di tepi sebagai foreground OTS boleh.
- **Transisi:** jangan zoom-in ulang dari wide setiap ganti karakter. Wide→zoom hanya di shot establishing; pindah karakter = hard cut ke framing target + slow linear push (pushIn 4–5%); shot terakhir pullback mulus dari framing terakhir ke wide.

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
- Z-layer: sclera 4.03 / iris 4.046 / shine 4.062 / kelopak 4.075 / alis 4.10 px (di belakang `headHat`); **garis lash + bulu mata lentik 4.48 px** (di depan `headHat` agar tidak tertutup rambut); mulut 4.05–4.082 px; blush/sweat/tears 4.50 px (di depan).
- `overrides.blink` menggantikan autoBlink → set `autoBlink:false` untuk setengah tertutup.
- `glance = Math.tanh(Math.sin(t*2.4)*3)` memberi lirikan yang diam sejenak lalu beralih.

| Karakter | eyeWidth×eyeHeight | eyeY | showShine | Pupil | skinColor | mouthY |
| --- | --- | --- | --- | --- | --- | --- |
| Kenz (char1) | 2×1.55 | 2.05 | false | `#800000` (iris `#A01A1A`) | `#EFE3EE` | `mouthY: 0.8`, `baseLidCover 0.24` |
| Kasya (char2) | 2×2 | 1.9 | true | `#D8A0D8` | `#F5C6AE` | `mouthY: 0.8` |
| Kairo (char3) | 2×2 | 3.1 | true | `#2B1D14` | `#DAA691` | `mouthY: 0.95` |
| Rian (char4) | 2×2 | 2.6 | true | `#1E3A8A` | `#EBAE80` | `mouthY: 0.95` |

- **Blocky detail (2027-01-02, L-167):** semua fitur tetap quad persegi (`makeBlockGeometry`) — jangan pakai ShapeGeometry/kurva halus (sudah dicoba, user minta blocky). Field `FaceConfig` opsional: `irisColor, lashColor, lipColor, lashes, lashLength, baseLidCover, browThickness, browArch, mouthCurve, eyeHighlightColor`. Perempuan P = `lashes:true` + `lipColor` + brow tipis melengkung; Kenz `baseLidCover .24` (half-lidded) + sclera 2×1.55. Mulut (L-168): `openness = clamp((mouthScaleY-.92)/.58,0,1.15)`, `isOpen = openness > 0.1`; `mouthScaleY` ≤ ~0.98 → varian tertutup blocky (`flat/soft/smile/frown/stern/smirk/shy`), ≥ ~1.0 → mulut terbuka blocky berisi bingkai bibir tipis + rongga gelap + lidah 2 blok pink di dalam rongga tengah-bawah (bukan menempel bibir bawah), tanpa gigi (L-169/L-170); lidah hidden untuk shock/sad & openness ≤ .22. Preset `happy` default 1.2/1.25; override .85-.95 = senyum tertutup. Lash line+lashes satu mesh yang ikut turun bersama kelopak (`boundary = lidTopY - lidHeight*cover - lashHeight*.35`).
- **Standar ukuran mata:** skin MC 64x64 = mata 2x2 px. Ukuran besar (3x4/4x4) bukan default; preset `'shock'` memperbesar basis 2x2 dengan `eyeScaleX 1.3`, `eyeScaleY 1.55`, `pupilScale .58` (~2.6x3.1 px) dan menurunkan `baseLidCover*0.15` agar kelopak half-lidded ikut terbuka (L-168). Mulut `mouthY 0.95` = tepat di atas pixel baris pertama dari bawah; `0.8` = sedikit lebih bawah.
- **FaceLab (L-168):** komposisi dev `FaceLab` (1920x1080, 8 sel grid 4x2) — `npx remotion still src/index.ts FaceLab out/facelab/labN.jpeg --props='{"characterId":"charN"}'` merender 8 preset; props `cells:[{label,preset,overrides?}]` untuk uji override khas scene. Selalu cek perwakilan pria & perempuan (mis. char1, char3, char2, char7, char8) setelah mengubah `expressions.ts` atau preset.
- **Pupil z-scale (L-168):** group pupil di `Z_IRIS`; child mesh z relatif; apply wajib `pupil.scale.set(s,s,1)` (jangan `setScalar` — z ikut terskala dan iris hilang di belakang sclera saat s<1).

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
const p = interpolate(local, [shot.moveStart, shot.moveEnd], [0, 1], {
  extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASING_FN[shot.easing],
});
camera.position.set(lerp(from.position[0], to.position[0], p), /* y, z */);
camera.lookAt(lx, ly, lz);
if (camera instanceof THREE.PerspectiveCamera) {
  camera.fov = lerp(from.fov, to.fov, p);
  camera.updateProjectionMatrix();
}
```
`DemoShot` menyimpan `cameraFrom`, `cameraTo`, `moveStart`, `moveEnd`, `easing` (`'inOutCubic' | 'outCubic' | 'linear'`); tiap shot mandiri sehingga hard cut = `cameraFrom` framing target, `cameraTo = pushIn(target, 0.045)`, easing `linear`. Jangan pakai `useFrame`; semua dari `useCurrentFrame`.

## 8. Kamera siap pakai OfficeDemo (final)
| Shot (120f) | Kamera | lookAt | fov | Gerak | Catatan |
| --- | --- | --- | --- | --- | --- |
| Wide | `[0.1, 1.5, 9.0]` | `[0.1, 1.0, -0.5]` | 42 | — | 4 karakter + meja |
| 1. Rian | `[-0.9, 1.29, 0.6]` | `[-1.15, 1.0, -2.15]` | 38 | WIDE → Rian, `[12,80]`, inOutCubic | establishing 0.4 dtk lalu push-in; laptop + wajah lelah |
| 2. Kenz | `[2.79, 1.42, 0.9]` | `[0.0, 1.0, -0.6]` | 38 | hard cut, pushIn 4.5%, linear `[0,120]` | medium duduk, OTS bahu Kairo di kanan |
| 3. Kairo | `[-1.47, 0.95, 1.35]` | `[1.7, 1.3, -0.55]` | 38 | hard cut, pushIn 4.5%, linear `[0,120]` | full body low-angle kaget |
| 4. Kasya | `[0.8, 1.55, 3.6]` | `[0.8, 1.38, 0.7]` | 36 | hard cut, pushIn 4%, linear `[0,120]` | medium lutut ke atas, blush/lirikan jelas |
| 5. Semua | WIDE | `[0.1, 1.0, -0.5]` | 42 | KASYA_END → WIDE, `[0,100]`, inOutCubic | pullback ~3.3 dtk + hold wide |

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
| `EnvLab` / `PropLab` / `PoseLab` | `src/scenes/ExperimentLabScene.tsx` | still | Uji environment (`cozyRoom\|nightStreet\|cafe`), props (`small\|furniture`), pose baru via `--props` JSON |
| `LabReel` | `src/scenes/LabReelScene.tsx` | 300f (10 dtk) | Mini-reel 5 shot x 60f (cozyRoom/cafe/studioButton/nightStreet/studioDesk) + caption; data-driven, rig dimuat sekali |
| `LabAct` | `src/scenes/LabActScene.tsx` | 720f (24 dtk) | Skit interaksi Kenz & Kasya di cafe + VO `voiceover-labact.wav`; 6 shot (90/150/102/123/180/75f), `ActorBeat[]` per segmen ucapan, caption KENZ/KASYA; lab |

## 11. Headshot QA wajah netral
```bash
npx remotion still src/index.ts Headshot out/headshots/kenz.png  --frame=0 --props='{"characterId":"char1"}'
npx remotion still src/index.ts Headshot out/headshots/kasya.png --frame=0 --props='{"characterId":"char2"}'
npx remotion still src/index.ts Headshot out/headshots/kairo.png --frame=0 --props='{"characterId":"char3"}'
npx remotion still src/index.ts Headshot out/headshots/rian.png  --frame=0 --props='{"characterId":"char4"}'
```
Kamera: `[0,1.63,2.5]`, lookAt `[0,1.64,0]`, fov 24, background `#E8EDF3`, pose `idle`, ekspresi `neutral` tanpa kedip/lirikan. Garis wajah 8x8 px; jika menyetel posisi fitur, ubah `FaceConfig` (`eyeY`, `eyeSpacing`, `eyeWidth/Height`, `mouthY`, `browY`) di `characters.ts` lalu render ulang headshot.


## 12. Hooks & template 20 detik (riset 2026, L-043 s/d L-054)
- **Hook:** mulai di tengah aksi (frame 0 pose/ekspresi ekstrem), kata pertama VO <0,5 dtk, inti premis <3 dtk; hook total boleh 3–5 dtk. Tanpa logo/salam/establishing netral.
- **7 formula hook:** larangan ("JANGAN PENCET ITU!"), pertanyaan bodoh, pernyataan absurd, mid-action, POV relatable, setup-subvert ("hal terburuk X... tapi bagaimana kalau Y"), open loop (tampilkan akibat tanpa sebab).
- **Template 20 dtk (600f):** hook 0–45f; premis 45–150f; eskalasi 150–270f; eskalasi 2 270–390f; twist 390–510f; payoff/tag 510–600f. Tiap beat minimal satu perubahan visual; buang dead air >0,3 dtk; hold payoff 3–4 dtk.
- **Pacing:** 5–7 perubahan visual per 10 dtk (tiap 1,5–2 dtk: cut, snap zoom, teks, pose, prop swap); pattern interrupt tiap 3–5 dtk (sesuatu yang bikin "wait, what?").
- **Timing komedi:** setelah punchline tahan 0,3–0,8 dtk (9–24f) sebelum cut; jangan potong ekor kata; SFX 0,2–0,5 dtk setelah beat.

## 13. Humor Gen Z & mekanika lelucon (L-047 s/d L-051, L-069)
- **Ciri:** absurd/surreal tanpa setup-punchline klasik, deadpan, relatable + exaggeration, self-referential/meta, layered references, "brainrot".
- **Mekanika:** rule of three (normal → ulang → subversi; jangan 4–5x tanpa payoff), misdirection, eskalasi, callback, cutaway reaction 0,5–1,5 dtk, deadpan framing (sedikit terlalu dekat/off-center), economy (buang yang tak perlu).
- **Kontras archetype:** Rian lelah/pasrah (straight man), Kenz datar (deadpan king), Kairo overreact (generator chaos), Kasya malu polos. Pasangkan aksi gila dengan reaksi datar.
- **Absurd:** satu elemen acak konkret + eskalasi, bukan kekacauan total.
- **Spontan terencana:** bloopers, fourth wall, fake glitch/lag, jeda kikuk, teks lowercase/meta — 1 momen per 10 dtk, tetap 100% deterministik.
- **Aturan main:** satu gag per 3 dtk, hold reaksi setelah gag, utamakan kejelasan lelucon.

## 14. Narasi non-baku & slang Indonesia (L-058 s/d L-060)
- **Format:** pilih satu per episode — friend banter (paling cocok 4 karakter), inner monologue, narrator sok tahu dikoreksi ("Katanya aman..."), POV.
- **Gaya:** kalimat 3–8 kata, filler "eh/kayak/kan/lah/kok/jir/sial" secukupnya, self-interrupt ("Eh... eh tunggu. Jangan."), reaksi berlapis ("Loh? LOH KOK BISA?!"). Sindiran/sarkasme/roast dan kata kasar ringan–sedang boleh sesuai konteks (lihat bagian 34 & L-150).
- **TTS tag:** `[nada panik tapi lucu]`, `[santai, penasaran]`, `[teriak kaget]`, `<gasp>`, `<laugh>`, `<whisper>`, `|` jeda. Mulai bicara <0,5 dtk. Detail: `docs/03-voiceover-google-tts.md`.
- **Slang Indonesia 2026 (1–2 per 10 dtk, tunjukkan lewat aksi):** delulu, nonchalant, cegil/cogil, beige flag, ragebait, aura farming, slay, IYKYK, no cap, plenger/josjis/bhap, TBL/IBL/CBL, "orang have/hard". Hindari bahasa formal & slang berlebihan.

## 15. Caption & teks overlay (L-055 s/d L-057)
- **Font:** TikTok 70–90px; Reels 60–80px; Shorts 60–75px; hook overlay 60–72px, kontras tinggi, frame 0.
- **Aturan:** 1 overlay = 1 ide (2–5 kata), lowercase santai (kapital hanya untuk teriak), tampil min 2 dtk, safe zone tengah 80%, hindari bottom 420–600px & tepi kanan; word-level 18–28 CPS.
- **Struktur 3C:** Context+Curiosity → Clarity → Payoff.
- **Mute-first:** 62–85% ditonton tanpa suara — plot & punchline harus terbaca dari visual + teks; VO/SFX hanya penguat. Uji: matikan suara, apakah lelucon tetap jalan?

## 16. Audio/SFX & gag kit visual (L-051, L-061, L-062, L-069)
- **SFX:** 1 SFX per beat penting, 0,2–0,5 dtk setelah beat; Vine boom (reveal), record scratch (freeze), pop (teks), gasp/boing (kaget), sad trombone (gagal), awkward silence (jeda kikuk), klik (cut). Duck di bawah VO. Jangan tiap cut.
- **Musik/audio:** utamakan VO + SFX original/royalty-free; audio trend hanya jika relevan & hak jelas.
- **Gag kit deterministik (dari `useCurrentFrame`, tanpa useFrame/random):** snap zoom (interpolate posisi/fov `Easing.out(Easing.exp)` 6–10f), freeze+record scratch (bekukan frame 9–15f), squash & stretch (scale 1.15/0.85 → 1, 8–12f), spin/teleport (rotY +2π 10f / lompat posisi saat cut), cutaway reaction 15–30f, prop swap 1f, fake lag 6–10f, caption pop (scale 1.25→1, 5f), color flash (opacity 0.6→0, 4f), slow-mo (frame/3).

## 17. Loop, seri & platform (L-063 s/d L-067)
- **Loop:** samakan frame akhir–awal (pose/kamera/teks) atau potong di tengah aksi/kalimat; loop 10–15 dtk paling mudah diulang; tanam clue untuk rewatch.
- **Seri:** payoff dulu, lalu buka pertanyaan baru ("PART 2?"); recurring gag/callback; konsistensi karakter & cover; CTA "Part 2?" di caption/komentar dipin.
- **Cover/metadata:** frame ekspresi ekstrem/kontras + teks 2–4 kata; deskripsi memancing komentar; 3–5 hashtag; pinned comment open loop.
- **Algoritma 2026 (estimasi blog):** TikTok watch time + completion ~40–50% bobot, share ~10x like, save ~5x like; Shorts watch time + completion, rewatch 2 dtk terakhir dihitung; durasi 20–35 dtk untuk satu lelucon (Shorts sweet spot 30–45 dtk). Validasi dengan analytics sendiri.
- **A/B:** 2–3 varian hook beda satu variabel; ukur 3-detik hold, completion, rewatch, share; catat di `experiments.md`.
- **Bank premis & sumber lengkap:** `docs/07-riset-konten-hooks-genz.md` bagian 11–12.

## 18. Konten bahasa Inggris & audiens global (L-071 s/d L-088, `docs/08`)
- **Strategi:** visual + timing bahasa-agnostik; teks/VO per locale (`en`/`id`) di data episode, scene/timing sama; render varian terpisah. Inggris global sederhana (kalimat pendek, low-context, tanpa pun/idiom) untuk jangkauan global; siapkan varian Indonesia untuk ide yang terbukti. Translation != localization; 65% watch time YouTube dari luar AS.
- **Humor lintas bahasa:** situasi universal (kantor, rapat, kopi, deadline, grup chat, tombol terlarang) + ekspresi blocky + kontras archetype. Uji mute: lelucon harus tetap jalan tanpa kata. Hindari wordplay sebagai punchline utama.
- **Register:** AS = direct, punchline jelas, ekspresif/roast (Kairo, Rian straight-man); UK = dry, ironi, sarkasme, deadpan (Kenz); "unc humour" 2026 = menertawakan kebiasaan bos/orang tua secara ironis. Pilih satu register per episode, konsisten dengan aksen TTS.
- **Hook Inggris (0–3 dtk):** 2 detik pertama paling berat; 63% CTR tertinggi hook <3 dtk. 8 formula: contrarian (bantah keyakinan umum), result-first (tampilkan akibat dulu), forbidden action, wrong question, POV, setup-subvert, open loop, mid-action/chat. Baris frame 0 = ucapan.
- **Slang Inggris (1–2 per 10 dtk, tunjukkan lewat aksi):** inti global — no cap, delulu, aura, rizz, sus, NPC, cooked, W/L, crash out, not me, it's giving, ate, slay, deadass. Brainrot ("6-7", "skibidi", "goofy ahh") = easter egg sadar, bukan tumpuan lelucon. Hormati asal AAVE/ballroom; hindari istilah tanggal (cheugy/bussin/finna). **Sindiran/roast & kata kasar ringan–sedang** (damn, crap, shit, idiot, stupid, "Nice job, genius.", "Bold strategy.") boleh dipakai sesuai karakter/konteks; jangan bertumpuk dan hindari slur/umpatan berat (bagian 34, L-150).
- **Caption Inggris:** 2–5 kata lowercase, 1–2 baris (<40 karakter/baris), karaoke word-level, frame 0 sama dengan spoken line, safe zone middle-lower, 18–28 CPS; singkatan umum (POV, idk, ngl, fr, rn) maksimal 1–2. Caption = subtitle untuk non-native.
- **TTS Inggris (Google AI Studio / Gemini 3.1 Flash):** 2.000+ voice, multi-speaker, 130 bahasa. Teks verbatim; mood di Style (`tired, dry, monotone office worker` / `deadpan, flat, unbothered` / `panicked, fast, voice cracking` / `soft, shy, almost whispering`); tag reaksi inline di dalam kalimat bermakna (`<sigh>`, `<gasp>`, `<short pause>`, `<whisper>`). General American netral default, British dry untuk deadpan; konsisten per seri.
- **Format:** POV/skit terbukti (Virlo: 25,1% dari 2.101 skit ≥2x performa biasa, median 62.300 views): "POV: ..." di frame 0 → situasi relatable → penyimpangan/absurditas → eskalasi → payoff deadpan/twist.
- **Rilis global:** caption Inggris baris pertama hook, 3–5 hashtag relevan, cover 2–4 kata + ekspresi ekstrem, pin komentar open loop/Part 2. Ukur retensi/completion/share/save per wilayah; jangan berasumsi Inggris otomatis lebih viral — A/B en vs id untuk ide terbaik. Cek pedoman komunitas/monetisasi di `docs/04`.
- **Data honesty:** daftar slang 2026 berasal dari blog/listicle; verifikasi di feed nyata, catat tanggal/sumber. Riset sesi 07 kena `hourly_cap_reached` setelah 8 query; 4 query susulan belum terisi (dampak: safety/monetization & bilingual specifics belum terverifikasi).

## 19. Lab aset: environment, props & pose baru (L-089 s/d L-096, `docs/09-lab-aset-visual.md`)
- **Komposisi lab:** `EnvLab` (`kind:'env'`, variant `cozyRoom|nightStreet|cafe`, 1080x1920), `PropLab` (`kind:'prop'`, variant `small|furniture`, 1080x1080), `PoseLab` (`kind:'pose'`, pose bebas, 1080x1920); semua lewat `ExperimentLabScene` + `--props` JSON. Render `--scale=0.5` dulu (~27–38 dtk/still), batch di background, gabung dengan ffmpeg contact sheet.
- **Pose baru:** `slump` (duduk ambruk ke meja; waist.x 0.95, body.y -0.36, butuh meja z≈0.52, kamera 3/4 [1.5,1.45,4.9]→[0,0.9,0.25]); `facepalm` (rightArm (-2.0,0,0.6), elbow -1.5); `think` (rightArm (-0.95,0,0.7), elbow -1.75; leftArm (-0.35,0,-0.32), elbow -1.35); `point` (rightArm (-1.1,0,-0.8), elbow -0.1, head.y -0.25); `cheer` (arm x -2.7, z ±0.25, bounce); `panic` (arm x -0.9, z ∓0.55+sin(t*14)*0.2, elbow -1.9).
- **Aturan pose:** terapkan `applyHeroPose`/`applyFaceExpression` sinkron saat render (bukan `useEffect`) agar still headless tidak menangkap pose netral. Lengan kanan (-X): z positif = tangan ke dalam (wajah), z negatif = keluar; menunjuk lurus kamera = foreshortening, pakai diagonal atau kamera 3/4.
- **Environment:** `createCozyRoomEnvironment`, `createNightStreetEnvironment`, `createCafeEnvironment` di `src/assets/environments/extra.ts`. Malam butuh ambient ≥0.8 + directional dingin + fill pointLight depan (`#C7D2FE` 18); lampu/prop tinggi jangan di garis kamera-subjek; bohlam/neon/layar pakai MeshBasic.
- **Props:** `src/assets/props/extraProps.ts` — redButton, pizzaBox, phone, wallClock, floorLamp, neonSign, cardboardBox, coffeeMachine, bed, sofa; origin alas y=0 (jam/neon origin tengah), disposeGroup.
- **Status:** cafe, cozyRoom, dan nightStreet siap dipakai (nightStreet diperbaiki di sesi 10, L-105: tanpa dinding belakang, skyline z=-5.8, neon masuk frame); aset dipakai di `LabReel` (lab, bukan episode produksi). Existing `ShortScene` & `OfficeDemo` tidak terpengaruh.

## 20. Skill, memori agen & prinsip adaptasi (L-097 s/d L-104, `docs/10-skill-review.md`)
- **Peta skill:** `.agents/skills` berisi 15 gaya animasi lokal (referensi arah/storyboard saja; pipeline-nya HyperFrames/GSAP/Playwright — jangan jalankan `build.py`/`install.sh`), 14 skill resmi Remotion v4.0.551, 6 skill Three.js r188, `ffmpeg`, `video-design`, dan skill memori proyek `animasi-3d-shorts`. Semua di `.agents/` bersifat lokal/gitignored; sumber yang di-track: `skills/animasi-3d-shorts/SKILL.md` + `skills-lock.json`.
- **Urutan baca agen baru:** `skills/animasi-3d-shorts/SKILL.md` (ringkas) → AGENTS → dataset README/lessons → playbook bagian relevan → docs/09 untuk aset → docs/10 untuk skill. Jika symlink memori hilang: `ln -sfn ../../skills/animasi-3d-shorts .agents/skills/animasi-3d-shorts`.
- **Router Remotion resmi:** mulai di `.agents/skills/remotion-best-practices/SKILL.md`; referensi di subfolder bersarang (`remotion-markup/3d.md`, `remotion-markup/timing.md`, `remotion-render/REFERENCE.md`, `remotion-captions/REFERENCE.md`, `remotion-create/REFERENCE.md`, `remotion-docs`). Update: `npx remotion skills update`; `npx skills update` untuk lainnya.
- **Aturan proyek mengalahkan skill:** animasi tetap 100% dari `useCurrentFrame()` (tanpa `useFrame`), tanpa shadow map berat/blur/post-processing/motion-blur, gl low-power; jangan buka Studio lama-lama di laptop low-end; jangan tambah paket Remotion tanpa izin. Iterasi still dulu, contact sheet ffmpeg, baru draft video.
- **Dispose & performa (Three.js r188):** `<primitive>`/props tidak auto-dispose; `material.dispose()` tidak membuang texture; traverse sendiri (geometry, material, material.map, texture uniform). Baca `renderer.info.render.calls/triangles` + `info.memory.geometries/textures` setelah render; hindari transparent + `DoubleSide` tanpa forceSinglePass; shadow-casting light menambah draw call.
- **video-design:** 2–4 act, warna bidang hard cut saat narasi berubah, satu aksen data, tanpa gradient/glow/bayangan dekoratif, satu hal dominan per scene; skala tipe 1080p display 200–260 / figure 112–132 / title 64–72 / label 32–36 / note 28 / floor HP 28; judul maks 2 baris manual; grafik flat ≤15%. Caption tetap ikut `Captions.tsx` + docs/07/08. Jangan panggil `tools/qc.py`/`contact_sheet.py` (tidak terpasang).
- **Struktur explainer (stick-figure/zach-d-films):** ~2,5 kata/detik (70–90 kata/30 dtk; 110–120 kata untuk 38–40 dtk); hook aksi frame 1 → keyakinan umum → "But" twist → contoh → satu shot mekanisme (paling lama) → payoff; shot 2–4 dtk; render tiap shot fungsi murni waktu.
- **Hak cipta:** nama gaya (Anthropic/Vox/PS2/Sims/Roblox/Kurzgesagt/Minecraft/dll) hanya referensi look; jangan salin karakter/logo/tekstur/footage/musik. Tetap pakai skin orisinal + `world.ts` prosedural + props sendiri.
- **Backlog ide (belum dibuat):** locked-horizon match cut (anthropic), paper-collage explainer (vox), build-by-block (minecraft), cutaway room + HUD (sims), exploded view (breakdown), route map (map-route), one-number graph (graph), HUD game/pose kit (ps2/roblox), script explainer. Catat di `experiments.md` saat mulai dikerjakan.

## 21. Ekspor foto & video hemat (L-105 s/d L-107, `LabReel`)
- **Urutan ekspor wajib:** multi-frame still `--scale=0.5` untuk cek komposisi → keyframe full 1080x1920 (master foto) → draft video `--scale=0.5 --crf=28` → verifikasi `ffprobe` + contact sheet ffmpeg → final 1080x1920 bila diminta. Jangan langsung video penuh; jangan pakai `--scale=0.667`.
- **Perintah LabReel:**
```bash
# Cek 5 keyframe (output: out/lab-reel/full/element-020.jpeg ... indeks nol)
npx remotion render src/index.ts LabReel out/lab-reel/full --frames=20,80,140,200,260 --image-format=jpeg
# Draft 540x960
npx remotion render src/index.ts LabReel out/lab-reel-draft.mp4 --scale=0.5 --crf=28
# Final 1080x1920
npx remotion render src/index.ts LabReel out/lab-reel-final.mp4
```
- **Benchmark laptop ini (sesi 10):** 5 keyframe full 300f LabReel = **36,7 dtk**; video draft 300f (5 shot 3D, 4 rig dimuat sekali) = **3m17s**, 540x960, H.264 yuv420p, 30fps, 300f, 10,0 dtk, ~362 KB; still EnvLab tunggal ~28 dtk.
- **Verifikasi video:** `ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate,nb_frames,pix_fmt -of default=nw=1 out/lab-reel-draft.mp4`. Cek frame batas cut (`59/60`, `119/120`, dst) — `out/lab-reel/sheet-cuts.jpg`.
- **Contact sheet ffmpeg:**
```bash
ffmpeg -v error -y -i out/lab-reel-draft.mp4 -vf "select='eq(n,15)+eq(n,75)+eq(n,135)+eq(n,195)+eq(n,255)',scale=324:-1,tile=5x1" -frames:v 1 out/lab-reel/sheet-draft.jpg
```
- **Pola scene multi-shot (L-107):** muat semua rig unik sekali (`useReelRigs`, delayRender/continueRender/cancelRender + dispose), `getActiveReelShot(frame)` tentukan `localFrame`, pose/face sinkron saat render, world per shot di-dispose saat ganti/unmount; caption global `Captions` placement bottom. Hard cut antar shot 60f bersih.
- **Catatan:** warning `THREE.Clock deprecated` dari internal R3F/three bukan masalah; file `out/` & `.agents/` gitignored.

## 22. Akting, interaksi & kamera MCU (L-108 s/d L-111, `LabAct` / `docs/09` bagian 8)
- **Set & posisi LabAct:** cafe (`createCafeEnvironment`), Kenz char1 `[-0.55,0,0.45]` rotY `.85`, Kasya char2 `[.55,0,.5]` rotY `-.85`; ambient .82, directional `#FFE4B5` .95 dari [2.6,5.5,4.2], point fill `#FFE7C2` 11 di [0,1.9,2.7]; kamera wide `[0,1.6,5.55]→[0,1.55,5.25]`, lookAt `[0,1.15,.25]`, fov 45.
- **Kamera MCU portrait (terbukti):** jangan fov 34 pada jarak ~2,1 (kepala terpotong). Kenz: `[1.72,1.45,2.48]→[1.55,1.43,2.24]`, lookAt `[-.5,1.36,.45]`, fov 36. Kasya: `[-1.72,1.45,2.48]→[-1.55,1.43,2.24]`, lookAt `[.5,1.36,.5]`, fov 36. Pose tangan ke atas (`cheer`): kamera lebih jauh `[2.68,1.58,3.38]→[2.0,1.48,2.68]`, lookAt `[-.5,1.42,.45]`, fov 36.
- **Jebakan staging MCU:** pose `think` menutupi wajah pada MCU 3/4 Kasya; pakai `idle`/`talk` + face `smug`/`talk` (blink .28, browTilt -.2). Aktor off-camera jangan pose `talk` (tangannya masuk foreground); pakai `idle`/`shy`.
- **Face shock sensitif poni (Kasya eyeY 1.9):** preset shock default (eyeScale 1.3x1.55, L-168) bisa tertutup poni. Override `{eyeScaleX:1.22, eyeScaleY:1.18, pupilScale:.55, browY:.22, mouthScaleX:.75, mouthScaleY:1.9, sweat:true, autoBlink:false}` + head `{x:-.04, z:-.04}` pada pose `startled`. Kairo (eyeY 3.1) aman default.
- **ActorBeat (akting multi-beat):** `{from, pose, face, faceOverrides?, head?:{x,y,z,nod,nodFreq,nodOffset,sway,swayFreq}}`; `getActiveBeat(beats, localFrame)` ambil beat terakhir dengan `from <= localFrame`; `applyBeat` panggil `applyHeroPose` + `applyFaceExpression` sinkron lalu tambah `head.rotation`. Contoh reaksi: Kasya `startled`+`shock` 14f → `shy`+`talk` blush .78; Kenz `cheer`+`happy` 14f → `talk`+`happy`; caption `captionOffset` (5–9f) agar muncul setelah reaksi.
- **Gaya dialog LabAct:** caption badge KENZ `#FCA5A5`, KASYA `#F9A8D4`; kalimat pendek 4–6 kata, twist di shot 5, punchline `shock` di shot 6. Semua pose/face sinkron saat render, rig dimuat sekali, cafe di-dispose saat unmount.
- **Benchmark 450f (2 karakter, 6 shot):** draft `--scale=0.5 --crf=28` = **7m01,8 dtk**, 842,1 KB, 540x960 H.264 yuv420p 30fps 450f 15,0 dtk; master 9 keyframe full 1080x1920 dalam satu batch ~1 menit. Iterasi kamera selalu lewat checkpoint scale .5 + contact sheet 3x3.
- **File output:** `out/lab-act-draft.mp4`, `out/lab-act/full/element-035/110/153/180/228/255/303/340/420.jpeg`, `out/lab-act/sheet-draft.jpg`, `out/lab-act/sheet-cuts.jpg`, `out/lab-act/sheet-full.jpg`.

## 23. Menyinkronkan VO TTS eksternal ke shot & mulut (L-112 s/d L-114, `LabAct` + `voiceover-labact.wav`)
- **File audio user:** `public/voiceover-labact.wav` (Gemini TTS, PCM s16le 24kHz mono, 23,15 dtk, 1.111.244 byte). Wav dipakai apa adanya via `<Audio src={staticFile('voiceover-labact.wav')} />` di root scene, mulai frame 0. Jangan letakkan `<Audio>` di dalam `<ThreeCanvas>`.
- **Peta ucapan tanpa STT:** `ffmpeg -i public/voiceover-labact.wav -af silencedetect=noise=-35dB:d=0.12 -f null -` lalu konfirmasi dengan RMS envelope Python (window 20ms). Catat mulai/akhir tiap kata dalam detik → ×30 = frame.
- **Durasi & shot boundary:** durasi komposisi = ceil(audio_detik × fps / fps) → 23,15 dtk = **720f**; boundary kumulatif mengikuti grup kalimat: 0–90, 90–240, 240–342, 342–465, 465–645, 645–720. Simpan `SHOT_STARTS[]`, tiap shot punya `frames`, `captionStart`, `captionEnd`; kamera interpolasi `[0, shot.frames]` (bukan konstanta `SHOT_FRAMES`).
- **Caption:** global `SHOT_STARTS[i] + captionStart/End`; mulai dekat awal ucapan (mis. 90+4=94 untuk "Aku suka...", 240+20=260 untuk "Aku juga suka...", 465+36=501 untuk twist, 645+16=661 untuk punchline). Boleh ada gap caption saat hening/menunggu.
- **Lip-sync `talk` per segmen:** `face: 'talk'` hanya pada beat yang beririsan dengan ucapan; di jeda pakai `neutral`/`blush`/`happy`/`smug`/`shock`. Contoh: Kenz shot1 0 neutral → 8 talk (118f global) → 32 neutral (190f menunggu) → 77 talk → 104 idle neutral; Kasya shot2 0 startled+shock (245f) → 12 shy+blush → 23 talk → 31 blush → 46 talk → 85 happy; Kenz shot3 0 cheer (348f) → 11 talk → 49 talk jeda → 57 talk → 96 idle happy; Kasya shot4 0 smug → 6 happy chuckle → talk per kata; Kenz shot5 0 happy → 5 shock gasp → 14 shock+talk (override eyeScale 1.45x1.55, pupil .55, browY .5, browTilt .15, sweat, autoBlink false) → 54 shock.
- **Checkpoint & benchmark (720f, 2 karakter + cafe + VO):** checkpoint 12 frame scale .5 `--frames=40,118,190,245,300,348,400,471,560,620,665,690` → sheet 4x3; master 10 keyframe full 1080x1920 satu batch (`out/lab-act-vo/full/element-040/118/190/245/300/348/400/471/560/690.jpeg`); draft `--scale=0.5 --crf=28` = **10m26,5 dtk**, 2,2 MB (2.208.766 byte), 540x960 H.264 yuv420p 30fps 720f 24,0 dtk + audio AAC 48kHz stereo. Verifikasi `ffprobe` untuk stream video+audio; cek cut di 89/90, 239/240, 341/342, 464/465, 644/645.

## 24. STT lokal whisper.cpp untuk sinkronisasi VO (L-115, `docs/03` bagian STT)
- **Instalasi global (di luar repo):** binary `~/.local/bin/whisper-cli`; model di `~/.local/share/whisper.cpp/models/`. Model multilingual: `ggml-small-q5_1.bin` (181 MB, default, akurat) dan `ggml-base-q5_1.bin` (57 MB, cepat untuk cek kasar). Jangan commit model.
- **Wrapper repo:** `scripts/vo-stt.sh <audio> [--lang auto|id|en] [--model small|base] [--out-dir out/vo-stt]`. Di dalamnya: ffmpeg → 16kHz mono PCM → `whisper-cli -m <model> -f wav -l <lang> -ml 1 -t 4 -oj` → `scripts/format-vo-stt.mjs` (gabung token jadi kata + `startFrame`/`endFrame` = ms × 0,03 untuk 30fps).
- **Output:** `out/vo-stt/<nama>.txt` (start–end detik per kata), `<nama>.words.json` (`{language, words:[{word,startFrame,endFrame,startMs,endMs}]}`), `<nama>.log`. `out/` gitignored.
- **Benchmark 4 core (VO LabAct 23,15 dtk):** `small` = **3m05s**, akurasi kalimat benar; `base` = **51s**, salah dengar jelas ("Kau aku?", "Kakaknya") — jangan dipakai untuk final timing bila akurasi penting.
- **Cara pakai di scene:** ambil `startFrame` awal/akhir kalimat untuk batas shot & caption, lalu pecah beat `talk` per kata/frasa; verifikasi dengan `ffmpeg -i <audio> -af silencedetect=noise=-35dB:d=0.12 -f null -` dan dengarkan draft. Timestamp whisper perkiraan ±0,1–0,3 dtk; kata pendek/tertutup tag `<gasp>`/`<chuckle>` bisa terlewat (cek naskah asli).
- **Dukungan bahasa:** `-l auto` mendeteksi `id`/`en`; paksa `--lang id` atau `--lang en` bila audio campuran/berisik. Model `small`/`base` di repo whisper.cpp bersifat multilingual (bukan `.en`).

## 25. Gaya PS2 low-res & HUD (L-116 s/d L-118, `LabPS2` / `docs/09` bagian 9)
- **Low-res + upscale bilinear (L-116):** `<ThreeCanvas width={360} height={640} dpr={1} gl={{antialias:false, powerPreference:'low-power'}}>` di dalam `<div style={{transform:`scale(${1080/360})`, transformOrigin:'top left'}}>`; wrapper luar `position:relative;width:100%;height:100%;background:#0B0820;overflow:hidden`. HUD & overlay HTML di skala 1080x1920 (`zIndex` 4–10). Jangan pakai blur/DOF/bloom.
- **Atmosfer malam neon:** `<color attach="background" args={['#0B0820']} />`, `<fog attach="fog" args={['#130E2C', 3.2, 15]} />`; ambient `0.82 #A9B8FF`, directional `[2.5,5,3] 0.68 #B9A7FF`, fill `[0.8,2.2,2.5] 14 #C7D2FE dist 9`, sodium `[-1,3.2,0.9] 14 #FFE9A8 dist 8`, neon pink `[1.3,2.7,-3.4] 16 #F472B6 dist 7`, neon cyan `[-1.4,2.8,-3.4] 14 #22D3EE dist 7`. Sirene: pointLight `[0.8,2.3,1.4]` intensity `sirenStrength*16`, warna `sin(frame*0.55)>=0 ? '#FF3B3B' : '#3B82FF'`, strength `interpolate(frame,[148,154,298,312],[0,1,1,0],clamp)`.
- **Kamera 3 shot LabPS2 (L-117):** S1 stealth 0–110: `[0.35,2.35,4.15]→[0.55,2.0,3.35]`, lookAt `[0.45,1.05,-1.6]`, fov 54. S2 MCU 110–210: `[-0.05,1.62,2.85]→[0.25,1.55,2.42]`, lookAt `[0.55,1.18,-0.8]`, fov 43. S3 chase 210–330: `[-0.5,1.45,5.0]→[0.18,1.15,4.55]`, lookAt `[0.06,1.2,-0.4]`, fov 52.
- **Staging & prop dibawa:** Kenz S1 jalan `[0.05,0,0]`→`[0.78,0,-1.02]` (frame 0–72, rotY 2.65), pizza crate `[1.55,0.5,-1.9]` rotY .4 lalu terbang ke tangan 86–106 (arc `sin(pi*t)*0.6`). S2 pos `[0.45,0,-0.8]` rotY .25, beat idle→cheer→idle→startled→panic. S3 `run` `[-0.15,0,-1.45]`→`[0.1,0,1.05]` (210–294) lalu `panic` + head sway. Pizza dibawa offset lokal `(0.4,1.04,0.2)` rotY hero+0.2, bob run `|sin(t*13)|*.09`.
- **HUD HTML/SVG deterministik (L-118):** radar SVG 140px left 52 top 64 sweep `rotate(frame*6.5)`; wanted stars 5 ★ top 74 right 168 menyala di `STAR_FRAMES=[150,160,172,232,252]` pop 1.7→1 (8f) + flicker; objective left 210 top 76; prompt pill bottom 380 (`△ JALAN` <70, `✕ AMBIL` <166, `✕ KABUR` <210, `✕ LARI` ≥210, hilang ≥246, pulse `sin(frame*.5)`); TitleCard mulai 246 band gelap top 880 height 360, judul emas 'MISI BERES' (fontSize 106, stroke `#1B1024`, slam spring damping 11 stiffness 280 mass .7, shake 12f) + subtitle serif. Overlay scanline/vignette 2px/4px tanpa blur.
- **Hak cipta:** judul/HUD/cerita orisinal; 'PS2' hanya referensi era. Jangan pakai logo/judul/map GTA atau game lain.
- **File output prototipe:** `out/lab-ps2/full/element-020/075/106/120/150/185/230/260/300/329.jpeg`, `out/lab-ps2/sheet.jpg` (5x2); checkpoint iterasi `out/lab-ps2-cek*`. Belum render draft video.

## 26. LabUrban: trotoar kota, kendaraan roda 2/4 & animasi jalan/lari (L-119 s/d L-122, `LabUrban` / `docs/09` bagian 10)
- **Dimensi sidewalk (L-119):** `SIDEWALK_ROAD_Y = -0.13`. Trotoar dekat `box(20,.14,2.7)` center z=1.05 top y=0; trotoar jauh `box(20,.14,1.3)` center z=-3.55 top y=0; jalan `box(20,.1,2.35)` center z=-1.725 top y=-0.13; kanstin z=-0.425 & -2.98; marka kuning putus z=-1.725 tiap 1.35; zebra x=2.0–4.5 (6 strip); 6 toko fasad depan z=-4.4 (center z=-5.3), tinggi 4.0–6.3. Kamera portrait dari z ~6.3–6.9 lookAt z -1.2..-1.6.
- **Props kendaraan (L-119):** `createCar(color,{taxi})` menghadap +X (panjang ~3.0, lebar 1.3, roda radius .3 di x ±.95 y .3 z ±.66, cabin 1.55x.52x1.14 y 1.13, sign taksi kuning di y 1.47); `createMotorcycle(color,{deliveryBox})` menghadap +X (roda radius .27 x ±.62, jok top y .86 x -0.26, stang y 1.1, kotak delivery oranye di x -0.68 y 1.1). Origin alas y=0; taruh di y=`SIDEWALK_ROAD_Y`; dispose via `disposeGroup`; roda tersimpan di `g.userData.wheels`.
- **Rider di motor (L-120):** pose `ride` menurunkan body -0.12 → pinggul di root+0.63 (rig hip 12px=0.75). Agar pas jok: hero pos `[moto.x - 0.26, SIDEWALK_ROAD_Y + 0.23, moto.z]`, rotY π/2 (menghadap +X), tangan memakai arm (-.85,0,±.1) elbow -.35. Tanpa offset ini rider tampak jongkok di depan jok.
- **Pose `walkPhone`:** s/c=sin/cos(t*8); body.y=|s|*.045, waist.x .1, waist.y s*.07, head.x .3, kaki ±s*.45, knee max(0,±c)*.55, leftArm -s*.3 elbow -.3, rightArm (-.85,0,.28), rightElbow -1.35+sin(t*1.5)*.03. Untuk jalan ke +X pakai rotY 1.32–1.36.
- **Kamera follow 9:16 (L-121):** S1 walkPhone: hx=lerp(-1.55,.15,t), kamera `[hx*.45-0.1,1.58,6.9]→[hx*.45+0.1,1.52,6.7]`, lookAt `[hx+0.32,1.02,-1.4]`, fov 44. S2 motor: mx=lerp(-2.45,2.35,t), kamera `[mx*.5,1.5,6.3]`, lookAt `[mx,1.0,-1.15]`, fov 46. S3 nyetir: cx=lerp(-5.4,5.0,t), kamera `[cx+1.2,1.45,6.6]`, lookAt `[cx-0.15,1.0,-1.15]`, fov 44; mobil merah convertible lane z=-1.15 rotY 0, taksi lane z=-2.25 x 5.4→-5.0 rotY π. S4 run: hx=lerp(-1.75,.55,t), kamera z 6.85→6.65, lookAt `[hx+0.32,1.06,-1.2]`, fov 46.
- **Cahaya kota siang (L-121):** `<color>` `#9CC9E8`, fog `#BFE3F2` 12–32; ambient 1.05 `#E8F1FF`; directional 1.3 `#FFF4D6` `[3.5,7,5]`; point `[0.2,2.0,3.7]` intensity 22 `#FFF0D2` distance 10. Ambient .85/dir 1.15 membuat hoodie hitam nyaris siluet. Overlay vignette inset boxShadow 140px (zIndex 9) + badge kiri atas top 72 left 72 zIndex 10.
- **Hidran & lintasan:** jangan taruh hidran/prop di lintasan kendaraan (x -2.45..2.35, z -1.15); hidran final di `(-3.25,0,0.28)`.
- **Benchmark LabUrban (12 dtk, 1 rig + env 6 toko + 3 kendaraan):** draft 540x960 `--scale=0.5 --crf=28` = **8m19s**, 856 KB, 360f, 30fps; master 8 keyframe full 1080x1920 satu batch. Cek cut 89/90, 179/180, 269/270.
- **Mobil dikendarai (L-122, superseded oleh L-123):** opsi `createCar(color,{openTop:true})` tetap ada untuk mobil biasa dengan kabin terbuka sederhana; di LabUrban S3 diganti `createRoadster`.
- **Roadster open-top + pengemudi rendah (L-123):** `createRoadster(color)` (extraProps.ts) = roadster wedge rendah (beltline ~.80) dengan kabin terbuka dan interior terlihat: lantai gelap y .35, terowongan + shifter, 2 jok bucket kulit tan `#B98B5E` + insert `#E7D3A8`, kartu pintu tan, dasbor + gauge + layar, setir torus miring, roll bar metal, windshield kaca `#7DD3FC` opacity .28 berbingkai, spion, strip putih twin, pop-up headlight; roda radius .3 di (±1,.3,±.67). Driver S3: pos `[cx-0.42, SIDEWALK_ROAD_Y-0.03, laneZ+0.33]` rotY π/2 → pinggul ~.60 (di bawah beltline, duduk di jok top .555) sehingga kaki masuk kabin dan hanya perut atas ke atas terlihat. Pose `drive`: body.y=-.12, waist.x .12, legs -1.3, knees 1.3, lengan kiri `(-1.08,0,-0.32)` / kanan `(-1.08,0,0.32)` (inward ke setir), siku -.25. Kamera S3 3/4 depan: `[cx+2.55,1.88,6.8]`, lookAt `[cx,0.82,-1.15]`, fov 44. Group `foregroundTrees` tetap disembunyikan saat S3. Klip S3 90f `--frames=180-269 --scale=0.5 --crf=28` = 355,7 KB / 3,0 dtk.

## 27. LabAction: aksi tinju, pukulan, tendangan & KO (L-124 s/d L-127, `LabAction` / `docs/09` bagian 11)
- **Pose fight (`src/assets/hero.ts`):** `guard` (kuda-kuda, kedua tangan dekat dagu, elbow -2.05); `jab` (p=sin(min(1,t/.34)π), leftArm(-.95-.55p,0,-.32+.26p), leftElbow -2.05+1.97p); `cross` (p=sin(min(1,t/.36)π), waist.y .38p, rightArm(-.95-.55p,0,.32-.28p), rightElbow -2.05+1.97p); `hook` (p=sin(min(1,t/.42)π), waist.y=-.55+1.05p, waist.x=.12+.12p, rightArm(-.25,0,-1.38-.12p), rightElbow=-1.35+1.2p, head.y=.3-.6p); `kick` (p=sin(min(1,t/.46)π), rightLeg.x=.18-1.95p, rightKnee=.36-.3p, waist.x=.05-.38p; **lengan kiri ke belakang** (0.45,0,-0.25) elbow -.5, **kanan guard dagu** (-.75,0,.45) elbow -1.8); `block`; `hit`; `ko`.
- **Aturan timing (L-124):** pose one-shot WAJIB `applyHeroPose(rig, poseFrame, fps, pose, 0)` (phaseOffset 0). `poseFrame = local - beat.from`; puncak p sekitar .17–.24 dtk (5–7 frame), sehingga `beat.from ≈ frame_impact - 5..7`.
- **Gym environment (L-125):** `BOXING_GYM_FLOOR_Y = 0.35`, `createBoxingGymEnvironment()`: ring platform 6.7x5.9, kanvas 6.4x5.6 top .35, torus logo biru/merah, 4 tiang sudut + bantalan, tali 3 baris y .62/.96/1.3, dinding panel z -6.42, neon cyan/pink, 3 loker, heavy bag x 4.9 z -1.4, bangku/ember, 3 lampu gantung, 7 siluet penonton. Lighting: bg #0B1120, fog 9–24, ambient .82 #DCE6FF, directional 1.05 #FFE9C7 [3,7,5], point ±1.7,4.1,.5 intensity 24 #FFF1D6 dist 13, fill [0,2.3,4.6] 15 #FFE4C4 dist 11, back [0,4.3,-2.3] 18 #93C5FD dist 12.
- **Data koreografi (L-126):** `FightBeat {from, pose, face, fx?, x, z?, move?, fall?, fallFrames?}`; `resolveActor(beats, local)` pilih beat terakhir `from<=local`; x/z interpolasi `Easing.out(cubic)` selama `move`, fall `Easing.in(quad)` selama `fallFrames`; `applyFighter` set `root.rotation.order='YXZ'`, `root.position.set(x, FLOOR+fall*.14, z)`, `root.rotation.set(-π/2*fall, rotY, 0)`. Hadap: `KENZ_ROT_Y=π/2-.16`, `KAIRO_ROT_Y=-π/2+.16`.
- **Beat final LabAction:** S1 SPARRING (Kenz guard x -.82; jab 24 x -.66; guard 40; cross 56 x -.64; guard 74 x -.78 / Kairo guard .68, block 27, guard 43, block 59, guard 77) — kamera [0.1,1.95,8.4]→[0.3,1.85,7.7], look [0,1.5,0]→[0,1.48,0], fov 42. S2 COMBO (Kenz jab 8 x -.62, cross 20 x -.56, guard 38 x -.66, hook 54 x -.54, guard 68 x -.68 / Kairo block 10/22, hit 25 x .82, guard 39 x .64, hit 59 x .88, guard 73 x .66) — kamera [0.15,1.75,5.95]→[0.35,1.65,5.25], look [0.05,1.52,0]→[0.08,1.5,0], fov 44. S3 TENDANGAN (Kenz guard x -.72, kick 12 x -.18, guard 34 x -.68, hook 52 x -.54, guard 68 x -.68 / Kairo guard .58, hit 18 x .86, guard 39 x .68, hit 57 x .96, guard 72 x .72) — kamera [0.05,1.5,6.75]→[0.4,1.58,6.0], look [0.02,1.46,0]→[0.06,1.44,0], fov 45. S4 KO (Kenz guard x -.72, cross 10 x -.5, guard 28 x -.52, cheer 46 x -.42 / Kairo guard .45, hit 15 x .55, ko 24 x .5 fall 1 fallFrames 14) — kamera [0.3,1.8,9.2]→[0.6,1.6,8.5], look [0.35,1.4,0]→[0.95,1.08,0], fov 46.
- **Face overrides:** `ANGRY_KENZ {browTilt:.18,browY:-.08,blink:.08,autoBlink:false}`, `SMUG_KAIRO {browTilt:-.15,blink:.2,autoBlink:false}`, `HIT_FACE {eyeScaleX:1.25,eyeScaleY:1.2,pupilScale:.55,browY:.32,mouthScaleY:1.25,autoBlink:false}`, `KO_FACE {blink:1,eyeScaleX:1.15,eyeScaleY:1.15,pupilScale:.5,mouthScaleX:1.15,mouthScaleY:.85,autoBlink:false}`.
- **Impact & payoff (L-126):** `IMPACTS`: 115 BAM! (60,41,#FDE047,-8), 150 POW! (64,35,#FDBA74,7), 199 BAM! (65,32,#FDE047,-6), 238 WHAM! (64,34,#FCA5A5,6), 285 DUAR! (62,37,#FDE047,-7) — posisi x/y persen; tiap impact memicu flash putih (peak .3, <6f), burst radial 430px + teks Arial Black italic 148 stroke 10 #111827, getShake d<9 (sin/cos * .11/.085), dan getCombo. `KO_TITLE_FRAME=302`: band dark top 1110 height 420, kicker SPARRING SELESAI, judul 'K.O.!' 188 italic #FDE047 stroke 10 #1B1024 shadow, subtitle Georgia italic 31; spring damping 11 stiffness 280 mass .7 scale 2.5→1 + shake. `KoStars`: 3 Octahedron .13 kuning #FDE047, orbit pusat [1.95,.98,.05] radius .4, a=frame*.16+i*2π/3, y + sin(a*2+i)*.06, mulai frame 300.
- **Output:** master 11 frame full `--frames=20,29,61,115,150,196,199,238,285,310,340` → `out/lab-action/full/element-*.jpeg`, `sheet-full.jpg`; checkpoint iterasi `cek1`–`cek5`; draft 540x960 `out/lab-action/draft.mp4` (`--scale=0.5 --crf=27`, 360f, 30fps, 12,0 dtk, 855 KB).

## 28. LabVibes: mood video & cuaca deterministik (L-128 s/d L-132, `LabVibes` / `docs/09` bagian 12)
- **Environment vibes (`src/assets/environments/vibes.ts`, L-129):** `createRooftopEnvironment('rain'|'sunset')` — atap top y=0 tepi z=-1.25, fasad + jendela, 12 skyline, tangga/tandon/AC/antena, 4 genangan `rainRing0..3` (rain), lampu string (sunset), group `clouds`. `createDreamEnvironment()` — pulau radius 1.95 top y=0, matahari radius 2 di `[-1.35,2.55,-11.7]`, pelangi 3 torus, planet + ring, tangga awan, group `floaters`. `createHorrorHallEnvironment()` — lorong lebar 4.8 z -9..3.1, dinding x±2.48 tinggi 4.2, 4 pintu, 5 bingkai, jendela z=-8.76, kursi, group `bulbs`, group `apparition` (hitam `#060B0B` + 2 mata `#E0F2FE`, visible=false). Semua `dispose: disposeGroup(root)`; di scene `useMemo(()=>buildEnv(shot),[shot])` + cleanup, animasi clouds/floaters/rings/ghost di `drawMoodEnv`.
- **Pose mood (`src/assets/hero.ts`, L-131):** `sitEdge` (body.y=-.67+breath*.008, waist.x .11, paha -1.42, lutut 1.12±swing*.16, lengan (.14,0,±.3) elbow -.18; root y=0 di atap top y=0, pinggul ~.08, kaki menggantung); `leanWall` (body.y=-.05, waist.x -.14, head.x .25, kaki -.17/.12, lutut .25/.12, lengan (-.05,0,.14)/(-.12,0,-.1) elbow -.35/-.45); `lookUp` (head.x -.34, waist.x -.06, lengan kiri (.16,0,.24) elbow -.32, kanan (-.82,0,-.4) elbow -.55). Total 20 pose.
- **Air mata (L-128):** `FaceOverrides.tears=true`; `FaceRig.tears` 4 tetes plane `.55x1.05px` warna `#67E8F9` opacity .98 di x `±min(2.9, eyeSpacing+.25)`, z `Z_FX+.01px`; `startY=3.2`, `drop.position.y=(startY-phase*2.1)*PX`, `phase=((t*.52+k*.5+side*.24)%1)`, opacity `sin(min(1,phase*1.12)π)*.95`. Untuk ekspresi datar: `eyeScaleY .74`, `mouthScaleY .26`, `browTilt .22`, `autoBlink:false`.
- **Kamera & palet 5 shot LabVibes:** S1 sad: pos `[.95,1.78,5.35]→[.5,1.46,3.95]`, lookAt `[.06,1.02,-1]→[.02,.95,-1.05]`, fov 40; bg `#55677C`, fog `#66788C` 7–25; ambient 1.0 `#C6D6EA`, dir .62 `#E4EDFF`, point `[.2,2.3,3]` 10 `#C7D2FE`. S2 dark: pos `[-.55,1.46,5.45]→[-.1,1.3,4.7]`, lookAt `[1.7,1.06,.2]→[1.85,.95,.25]`, fov 41; Kenz `leanWall` `[2.46,0,.35]` rotY `-π/2`; bg `#050912`, fog `#0A1020` 5.5–16; ambient .58 `#7C92D6`, dir .34 `#8FAEFF`, point sodium `[-.9,3,.9]` 12, biru `[1.9,2.7,1.4]` 16, pink `[1.85,2.6,-.3]` 12, fill `[.2,1.6,3.8]` 7, low `[1.5,.95,2.5]` 16 `#7DD3FC`; neon sign ekstra `createNeonSign('#F472B6','#22D3EE')` di `[1.85,2.72,-.75]` scale .82. S3 horror: pos `[-.1,1.52,4.95]→[-.2,1.42,4.35]` + shake, lookAt `[0,1.36,-3.8]`, fov 45; bg `#030A0A`, fog `#12312E` 5–26; ambient on 1.3/off .22 `#9FE8DC`, dir `[.5,5.5,-9]` `.3+lightning*2.2`, point depan `[-.3,2.4,3.4]` on `24+sin(frame*1.9)*2`/off `5+lightning*14`, window `[0,2.4,-8.2]` `10+lightning*18`, overhead `[0,3,-1.4]` 22 & `[0,3.1,-5]` 16, low `[0,1.2,3.2]` 8/2. S4 dreamy: pos `[-.25,1.32,5.6]→[.2,1.5,4.7]`, lookAt `[.05,1.35,-1.3]→[.25,1.58,-2.6]`, fov 42; bg `#F6C9DA`, fog `#FADCE9` 10–34; ambient 1.05 `#FFF1F8`, dir .55 `#FFE8F0`, point `[-1.4,2.6,1.5]` 12, `[2.4,2.4,-1]` 10, `[-1.3,2.6,-8.5]` 22. S5 nostalgia: pos `[.3,1.42,5]→[.05,1.28,4.15]`, lookAt `[0,1,-.9]→[0,.95,-.95]`, fov 41; bg `#F6AE8E`, fog `#F8C4A8` 9–32; ambient .78 `#FFE8D6`, dir .95 `#FFB37A` `[4,4.5,2.5]`, point `[0,2.2,3.2]` 9, `[-2.5,2.8,-2.5]` 14, `[1.5,2.6,-4.5]` 12.
- **Horror timing (L-130):** `horrorLightOn(local)` false lokal 30–40 + kedip 57/68/79; `horrorLightning(local)` 1 di [30,31.4), .8 di [33,33.6), 1 di [36,37), .7 di [39,39.8). Ghost `apparition`: blackout (30–40) hanya visible saat lightning di z=-6.2; mulai lokal 41 visible, z `lerp(-4.6,-2.15, easeInOut((local-41)/45))`, x .42, bob/sway. Kenz: `idle` → `startled` lokal 42, mundur z .95→1.5 (easeOutCubic 44f), x -.55→-.43, jitter `sin(frame*2.4)*.014`; rotY `π+.1`. Overlay: gelap .38 saat lampu mati, lightning `#D8FBFF` opacity `lightning*.18`, scanline 0deg 1px/4px, glitch band top `((local*23)%2300)-200` height 140, vignette 200px 40px rgba(0,0,0,.86).
- **Staging nostalgia S5 (L-131):** Kenz `[-.55,0,-1.12]` rotY .05, Kasya `[.55,0,-1.12]` rotY -.05 phaseOffset .7; Kenz waist.z -.05, head.y +.28, leftArm(-.28,0,.12) elbow -.95; Kasya waist.z +.06, head.y -.32, head.z +.12, rightArm(-.28,0,-.12) elbow -.95; face happy lembut + blush .38/.6; overlay warm grade + light leak radial top-right + grain 45/-45deg + border inset 26 2px rgba(255,242,226,.42) radius 30 + memory flash `#FFF3E0` opacity `interpolate(local,[0,12],[.88,0],clamp)`; stempel kanan atas `17:42 / ATAP YANG SAMA`.
- **Cuaca & overlay deterministik (L-132):** `RainFx` LineSegments (S0 count 190 top 7.2 spanX 8.6 spanZ 7 opacity .62; S1 count 70 top 6.2 opacity .28), seed `rand(n)=frac(sin(n*12.9898+4.1414)*43758.5453)`, `y=top-((sy*top+frame*speed)%top)`, speed `.34+sr*.26`, tail +.48y +.07x; dispose geo+mat. `PetalsFx` 46 mesh PlaneGeometry(.125,.07) palette `['#F472B6','#F9A8D4','#FFFFFF','#FDE047','#C4B5FD']`, fall `.028+ss*.03`. CSS rain S0 repeating-linear-gradient 104deg opacity .55 bgPosY `(frame*46)%44`; S1 106deg opacity .28 bgPosY `(frame*38)%58`; S3 9 bokeh radial-gradient; badge pill top 64 left 64; caption Georgia italic 44 left 90 right 120 bottom 390; stempel REC/02:13 AM (S3) & 17:42 (S5).
- **Output:** master 12 frame full `--frames=20,70,115,165,195,213,235,250,275,320,385,445` → `out/lab-vibes/full/element-*.jpeg`, `sheet-full.jpg` (4x3); checkpoint `cek1`–`cek4`; draft 540x960 `out/lab-vibes/draft.mp4` (`--scale=0.5 --crf=27`, 450f, 15 dtk).

## 29. 19 Karakter, armStyle & penempatan wajah skin 64x64 (L-133 s/d L-135, `characters.ts` / `docs/06-karakter.md`)
- **Registry (`src/assets/characters.ts`):** `CharacterId` char1..char19; tiap entri `{id, name, skinUrl: staticFile('skins/charN.png'), armStyle, pupilColor, skinColor, face?: FaceConfig}`. 4 utama: Kenz (char1, classic), Kasya (char2, classic), Kairo (char3, slim), Rian (char4, classic). 15 pendukung (P = perempuan, L = laki-laki; koreksi user 2026-12-27): char5 Maren (P, polisi wanita, slim), char6 Silas (L, agen, slim, wajah mini), char7 Ingrid (P, warga/pemandu wanita, slim), char8 Noelle (P, warga wanita, slim), char9 Soren (P, SWAT/agen wanita, slim), char10 Lucian (L, dokter/ilmuwan pria, slim), char11 Devon (L, warga pria, slim), char12 Dorian (L, polisi pria, slim), char13 Kasper (L, special force pria, classic, helm+masker), char14 Oskar (L, dokter bedah pria, classic, masker), char15 Tobias (L, agen pria, slim), char16 Elise (P, warga wanita, slim), char17 Juno (L, SWAT pria, slim), char18 Roan (L, penjelajah pria, classic), char19 Onyx (L, special force pria, slim, tanpa `face`).
- **armStyle dari tekstur (L-135):** 64x64 slim meninggalkan kolom x54-55 (kanan) & x46-47 (kiri) kosong; classic penuh. Slim: 5,6,7,8,9,10,11,12,15,16,17,19. Classic: 13,14,18 (dan 1,2,4); char3 tetap slim.
- **Memetakan wajah (L-134):** baris tekstur front head ty8..15 = world y 7..0 dari dagu; layer `headHat` z 4.45px menutupi bidang mata Z 4.03..4.10px, jadi mata hanya terlihat di area base yang tidak tertutup rambut/topi. `eyeY` = pusat mata; pilih agar `eyeY±eyeHeight/2` di area kulit terlihat; brow otomatis di `eyeY+eyeHeight/2+0.55`. Z_MOUTH 4.05px juga di belakang headHat.
- **Harga wajah per karakter (final):** char5 eyeY2.05 H1.65 W1.85 sp1.8 mouthY.8 W1.55; char6 eyeY.95 H.62 W.95 sp.95 pupil .62x.45 mouthY.28 W.85 showShine false showBrows false; char7 2.0/1.75/1.85/1.8 mouth.8/1.65; char8 2.0/1.7/1.8/1.75 mouth.78/1.5; char9 1.95/1.7/1.85/1.8 mouth.78/1.55 eyeWhiteColor #DCE8F2; char10 1.95/1.75/1.85/1.8 mouth.78/1.55; char11 2.05/1.75/1.85/1.8 mouth.8/1.65; char12 2.45/2.0/1.9/1.85 mouth.9/1.75; char13 eyeY3.0 H1.35 W1.75 sp1.8 mouthY1.3 W1.2 mouthColor #232525 (masker); char14 eyeY5.15 H1.75 W1.85 sp1.8 mouthY1.7 W1.1 mouthColor #4B4B4B (masker); char15 1.9/1.65/1.75/1.75 mouth.78/1.5; char16 1.9/1.7/1.8/1.72 mouth.75/1.45; char17 eyeY2.9 H1.35 W1.75 sp1.75 mouthY.85 W1.1 mouthColor #DDDDDF; char18 2.55/1.55/1.8/1.8 mouth.68/1.9; char19 tanpa face.
- **Typecheck saat union diperluas (L-133):** ubah `Record<CharacterId,T>` lama yang hanya berisi char1..4 menjadi subset literal atau `Partial<Record<CharacterId,T>>` + fallback (`DEMO_ZOOM_CAMERAS`, `ACTOR_POSES`).
- **Verifikasi:** `Headshot` per karakter: `npx remotion still src/index.ts Headshot out/skincheck/heads/headN.jpeg --frame=0 --props='{"characterId":"charN"}' --image-format=jpeg`; lineup sementara 4x5 `SkinLineup` (skala 2) untuk cek massal; hapus file temp setelah selesai.

## 30. EP02: episode multi-job + kuburan (L-137 s/d L-140, \`EP02\`)
- **Durasi & audio (L-140):** 5 job WAV (675/654/952/960/1254f = 4495f) + \`EP02_TAIL_FRAMES=135\` → \`EP02_DURATION=4630\` (149,8 dtk); \`EP02_JOB_STARTS\` kumulatif; audio per job via \`<Sequence from={EP02_JOB_STARTS[i]}>\`; shot terakhir S39 232f hold melewati akhir audio; endcard 4500–4630 (eyebrow 'episode 02', title 'an empty room.', lines 'some people carry one every day.' / 'if they let you stay — keep showing up.').
- **Kamera kuburan (L-137):** nisan KASYA di [0,0,.15] teks menghadap +Z, tinggi arch y≈1.71. Reveal nisan (S32) dari +Z offset kiri: from [-1.42,1.6,3.8]→[-1.28,1.5,3.35], look [.26,.96,.5]→[.3,1.0,.55], fov 44→40, aktor x .55. Close-up wajah menangis (S33/S35/S39): aktor home [.78,0,1.04] rotY π; kamera +X/-Z x 1.55→1.3, y 1.6, z -2.3→-1.65, look [.78,1.22,.86], fov 34→29. Jangan pakai x negatif untuk close-up kubur (punggung nisan menutupi frame).
- **kneelGrieve (L-138):** body.y -.37, waist.x .3, head.x .34; karena beat head.x aditif, close-up butuh head.x negatif (-.14..-.22) agar mata & tears terlihat. Pusat kepala ≈ world (home.x, 1.31, home.z-.15).
- **Props (L-139):** arch nisan \`Shape.absarc(0,0,.39,0,π,false)\` + \`ExtrudeGeometry({depth:.15,curveSegments:20})\` translate(0,0,-.075) di y 1.32; panel depan meja tinggi .66 y .37 menutup celah sepatu.
- **Environment EP02:** \`createCampusClassroomEnvironment\` (CLASSROOM_FRONT_DESK_Z .68, SEAT_Z .27, BACK_DESK_Z -1.0, BACK_SEAT_Z -1.41, SEAT_X .42); \`createCampusParkEnvironment\` (PARK_BENCH_POS [0,0,.2], KENZ_X .34, KAIRO_X -.34); \`createCemeteryEnvironment\` (CEMETERY_HERO_POS [0,0,.15]); city = sidewalk + createMarqueeSign('THEATER').
- **Overlay J1–J5:** chapter 'Three months earlier'/October 134–196; tag 'hide & seek · unofficial rules' 2150–2281; tag 'the search · tuesday' 2455–2606; tag 'tuesday · 11:02 am' 3246–3330; tag 'downtown · skipping class' 3335–3460; endcard 4500–4630.
- **Output:** checkpoint ck1–ck12; draft \`out/ep02-draft.mp4\` 540x960 --scale=0.5 --crf=28; final 1080x1920 setelah approval.

## 31. EP02 revisi emosional P0–P2: ambient+SFX, montase, flashback, ending (L-142 s/d L-145)
- **Durasi & shot (tetap 4630f, 49 shot):** S16 117f | S16A 32f | S16B 32f | S16C 31f | S17 74f; S19 34f | S19B 26f; S20A cafe 36f | S20B rooftop 33f | S20C park 42f | S20D city 54f; S36 18f | S36B park\* 72f | S36C park\* 49f; S39 102f | S39B 130f. (\*`memory:true`, juga S26 & S34). Verifikasi `sum(EP02_SHOTS.frames) === 4630`.
- **Audio tanpa musik (L-142):** `scripts/gen-ep02-ambient.py` → `public/sfx/ep02-*.wav` (6 loop env: classroom 12s, park 14s, city 14s, cemetery 16s, cafe 14s, rooftop 14s; 7 one-shot: door-open, chair-scrape, page, steps-soft, steps-pavement, door-bell, bottle-rattle; 22050 Hz mono 16-bit, mean loop −36..−38,5 dB). `EP02_AMBIENT_SEGMENTS` merge shot berurutan env sama → `<Sequence from={start} durationInFrames={frames} layout="none"><Audio src={staticFile(audio)} loop volume={1.1}/></Sequence>`. `EP02_SFX` 12 cue global (268 pintu, 300 langkah, 344 kursi, 675 langkah, 2112 langkah montase, 2446 bell kafe, 2515 langkah trotoar, 3313 langkah kota, 3471 langkah kuburan, 4020 botol, 4258 langkah bangkit, 4392 langkah pergi) volume .35–.55. Uji: render 180f `--scale=0.25`, ffmpeg volumedetect mean −33,4 dB / max −7,7 dB.
- **Foreshadowing & insert (L-144):** S14 beat 10 redup (browTilt .16, eyeScaleY .86, mouth .78/.7) lalu beat 66 cerah; `createPillBottle()` (origin alas y=0, tinggi .17, label Rx/DAILY) → classroomBottle `(.82,.778,.8)` (kecuali S01–S03), parkBottle `(.78,.40,.14)` (env park job≥2 kecuali S36B/C), flashBottle `(.04,.40,.07)` (S36B/C); insert `actors: []` S19B kamera [.62,1.22,2.05]→[.55,1.14,1.78] look [.62,.94,.42] fov 34→31, S36C [.04,.64,.95]→[.04,.56,.72] look [.04,.5,.08] fov 30→27.
- **Pose baru (L-145):** `kneelRise`, `kneelWipe`, `confront`, `peek` di `hero.ts` setelah `kneelGrieve`; pose snap per beat jadi `kneelRise` dipakai sebagai jembatan 18f (beat 8→26) di S38 sambil `move` ke `[.25,0,1.02] rotYTo 1.15`; Kenz home `[1.65,0,.92] rotY −1.15` (revisi L-148). S39 beat 60 `kneelWipe`, beat 86/96 `kneelGrieve` `lookX:-.25`, `head:{x:-.1,y:-.3}` (menoleh ke arah Kenz pergi = world +X = layar kiri). S39B Kenz walk `[1.6,0,1.15] rotY .22`→`[2.65,0,4.3] rotYTo .34` 118f diagonal menjauh ke kabut.
- **Kamera (L-143 + revisi final L-148 ck18–ck19):** S16A Kasya home `[1.82,0,−1.78]` rotY .45, cam [.4,1.62,1.9]→[.55,1.5,1.25] look [1.9,1.08,−1.82] fov 42→38. **S16B (tracking full-body):** cam from `[-1.05,1.6,6.0]` to `[0.5,1.5,5.7]`, lookFrom `[-1.0,1.16,1.08]` lookTo `[0.55,1.16,1.0]`, fov 46→44, ease inOut; Kairo home `[-1.0,0,1.15]` move `[0.55,0,0.98]` 32f. S16C Kasya `[−.72,0,.68]` rotY .38, cam [0,1.62,5.5]→[.05,1.5,4.9] look x −.2 fov 46→43. S20A Kairo `[.45,0,.95]`, cam [2.0,1.68,4.9]→[1.75,1.55,4.35] look [.4,1.22,.55] fov 46→43. S20B Kairo `[.2,0,−2.6]`, cam [1.55,1.78,.9]→[1.3,1.65,.35] look [.1,1.15,−2.7] fov 46→42. S36B cam [.02,1.5,4.15]→[.02,1.4,3.55] look [.03,1.1,.25] fov 42→46. **S38 (dua wajah terpisah):** cam from `[0.85,1.78,7.0]` to `[0.95,1.62,6.3]`, lookFrom `[0.92,1.2,0.98]` lookTo `[0.92,1.18,0.98]`, fov 48→45; Kario move `[.25,0,1.02] rotYTo 1.15`, Kenz `[1.65,0,.92] rotY -1.15`, walk pergi `[2.45,0,.65]` 60f `rotYTo 1.45`. **S39B (pullback + Kenz jelas):** cam from `[1.33,1.54,−1.72]` to `[.3,2.95,−5.6]`, lookFrom `[.78,1.22,.86]` lookTo `[.75,1.0,1.4]`, fov 36→50; jalur x menjauh dari pohon (3.25,−3.0), hindari pullback ke +x/−z yang menabrak kanopi. **Aturan gaze kamera z negatif:** kamera menghadap +Z membuat layar kanan = −X; untuk menoleh ke world +X (Kenz pergi) pakai `lookX`/`head.y` NEGATIF.
- **Overlay & endcard:** tag `hide & seek · unofficial rules` mulai 2122 (end 2281); `endcard {start:4560,end:4630,eyebrow:'episode 02',title:'she always won.',lines:[]}`; `EndCard` fade 34→22f. Overlay memori: `AbsoluteFill` radial-gradient `rgba(255,224,170,.16)→rgba(140,66,32,.34)` zIndex 4, caption zIndex 6.
- **Env baru dipakai EP02:** `createCafeEnvironment()` (`environments/extra.ts`), `createRooftopEnvironment('sunset')` (`environments/vibes.ts`); `ATMO` cafe `{bg '#2A1C14', fog null, ambient '#FFE7C8' .85, dir '#FFD3A0' 1.0, point '#FFD9A0' 8}`, rooftop `{bg '#F7B9A0', fog ['#F7B9A0',14,36], ambient '#FFE2CF' .95, dir '#FFB37A' 1.15}`; dispose `.root` + `disposeGroup` untuk bottle.

## 32. Render video draft/final di GitHub Actions (L-146)
- **Pembagian tugas:** still/checkpoint (`remotion still`, `render ... --frames=... --image-format=jpeg`), uji audio pendek (`--frames=... --scale=0.25`), dan eksperimen visual **tetap lokal**. Video draft/final penuh atau klip panjang **di GitHub Actions**.
- **Concurrency lokal (L-163):** `remotion.config.ts` mengunci `Config.setConcurrency(2)`; jangan menimpa ke 1 tanpa alasan. Checkpoint beberapa frame jalankan tanpa flag atau `--concurrency=2` (`npx remotion render src/index.ts Clip01Loot out/cek --frames=100,170,190 --scale=0.5 --image-format=jpeg --concurrency=2`). Turunkan ke 1 hanya bila RAM benar-benar penuh/OOM dan catat alasannya. GitHub Actions tetap memakai input `concurrency` (public 4, private 2).
- **Workflow:** `.github/workflows/render.yml` (`workflow_dispatch`) input `composition` (default EP02), `mode` (`draft`=scale .5/crf 28, `final`=scale 1/crf 23), `frames` opsional (`0-179` -> output `*-clip.mp4`), `concurrency` default 4. Runner `ubuntu-latest` 4 vCPU/16 GB (public) atau 2 vCPU/8 GB (private), timeout 350m, Node 24 + `npm ci`, upload artifact `<COMP>-<MODE>` retention 14 hari.
- **Perintah:**
  ```sh
  gh workflow run render.yml -f composition=EP02 -f mode=draft -f concurrency=4
  gh run list --workflow render.yml --limit 3
  gh run watch <RUN_ID>
  gh run download <RUN_ID> -n EP02-draft -D out/gh-ep02-draft
  find out/gh-ep02-draft -name '*.mp4'
  # final hanya setelah approval user:
  gh workflow run render.yml -f composition=EP02 -f mode=final -f concurrency=4
  ```
- **Benchmark:** EP02 draft 4630f public 4-core = 25 mnt 22 dtk (~182 frame/menit), artifact 14 MB; lokal ~32 frame/menit (estimasi 2+ jam). Private 2-core klip 180f = 106 dtk (~102 frame/menit).
- **Aturan:** `workflow_dispatch` harus ada di branch default dan sudah di-push; concurrency tidak boleh melebihi core (private 2, public 4, Remotion error bila lebih); artifact unduh sebelum 14 hari; setelah unduh wajib `ffprobe` (durasi/resolusi/codec) + `ffmpeg -af volumedetect` + contact sheet; final 1080x1920 hanya dengan approval user. Panduan lengkap: `docs/11-render-github-actions.md`.

## 33. Standar ambient + SFX untuk setiap episode baru (L-142, L-147)
- **Wajib:** setiap episode baru minimal punya **1 loop ambient per environment** yang dipakai + **one-shot SFX** untuk aksi penting (pintu, langkah, kursi, halaman, bell, botol, dll). Tujuan: audio tidak datar. **Tanpa BGM/musik** kecuali user meminta eksplisit (user sering edit musik manual).
- **Sintesis orisinal (pola EP02):** buat `scripts/gen-epXX-ambient.py` (Python stdlib, PRNG ber-seed, 22050 Hz mono 16-bit) -> `public/sfx/epXX-*.wav`. Loop: noise tersaring + osilator pelan 12–16 dtk, target mean −36..−38,5 dB. One-shot: envelope pendek + noise/osilator (0,2–1 dtk), dipakai dengan volume .35–.55. Alternatif: aset orisinal bebas royalti; jangan salin audio berhak cipta.
- **Integrasi scene:** di data episode definisikan `..._AMBIENT_SEGMENTS` (merge shot berurutan yang env-nya sama, satu loop per segmen) dan `..._SFX` (cue global frame + file + volume). Render `<Sequence from={seg.start} durationInFrames={seg.frames} layout="none"><Audio src={staticFile(seg.audio)} loop volume={1.1}/></Sequence>` dan SFX `<Sequence from={cue.frame} durationInFrames={60}><Audio src={staticFile(cue.audio)} volume={cue.volume}/></Sequence>`. Pastikan `Audio`/`Sequence` dari Remotion dan tidak ada musik.
- **QA audio:** uji klip pendek lokal dengan `ffmpeg -hide_banner -i <klip> -af volumedetect -f null -`; VO harus dominan (EP02 penuh: mean −28,5 dB, max −4,5 dB; uji 180f: mean −33,4 dB, max −7,7 dB), ambient tidak menenggelamkan dialog, SFX tidak clipping. Catat file generator + WAV di repo.

## 34. Bahasa santai, sindiran & kata kasar sesuai konteks (L-150)
- **Prinsip:** dialog & caption harus terdengar seperti orang beneran ngobrol, bukan naskah formal/iklan. Slang, sindiran, sarkasme, roast/banter, dan **kata kasar ringan–sedang** boleh dipakai bila cocok dengan karakter, momen, dan alur cerita.
- **Kamus aman:** ID — *anjir, jir, sial, bangsat, tolol, goblok, bego, kampret*; EN — *damn, hell, crap, shit, freaking, ass, suck, idiot, stupid, moron*. Sindiran/roast kering: "Aman. Katanya.", "Nice job, genius.", "Bold strategy.", "Enak banget jadi kamu, tinggal duduk manis."
- **Per karakter:** Kenz deadpan/getir (one-liner brutal), Kairo overreact/dramatis, Rian sarkas lelah, Kasya polos tapi blunt. Jangan semua karakter kasar dengan intensitas sama.
- **Takaran:** 1 umpatan/sindiran tepat waktu lebih kuat daripada tiap kalimat; jangan menumpuk tanpa fungsi naratif/komedi. Untuk adegan emosional/sedih, kekasaran bisa muncul sebagai luapan frustrasi atau sindiran pahit, bukan lelucon.
- **Batas aman:** tanpa slur/ujaran kebencian SARA, pelecehan seksual, body-shaming permanen, ancaman nyata, atau konten dewasa eksplisit. Untuk target monetisasi/brand hindari umpatan berat yang memicu age-restriction/demonetisasi; cek pedoman platform (`docs/04`).
- **Teknis:** tulis kata sebenarnya di transkrip/TTS agar pengucapan natural (jangan disensor aneh), lalu caption disamakan persis dengan transkrip VO. Episode lama yang VO-nya sudah terkunci tidak direvisi hanya demi aturan ini.

## 35. EP03 romantis komedi Inggris: retime STT, kamera 9:16, props attach (L-151, L-152)
- **VO tunggal `.m4a`:** `public/voiceover-ep03.m4a` (AAC 48 kHz stereo, 150,306771 dtk) dipakai langsung tanpa konversi; `durationInFrames = ceil(detik*30) = 4510`, `EP03_TAIL_FRAMES = 135` (endcard) → `EP03_DURATION = 4645`, 37 shot S01–S37. Retime via `scripts/vo-stt.sh public/voiceover-ep03.m4a --lang en --model base --out-dir out/vo-stt` → `out/vo-stt/voiceover-ep03.words.json`; caption memakai teks naskah yang disetujui (bukan ejaan STT yang sering salah dengar: Kenz → "Can't/Ken's", seventy-five → 75, two a.m. → 2am), batas chunk diambil dari timestamp kata.
- **Kamera 9:16 — rumus jarak:** lebar terlihat `W = 1.125 · d · tan(fovY/2)`. CU wajah (W≈1,0–1,1) butuh d≈2,8–3,1 di fov 36; MCU W≈1,2–1,4; 2-shot W≈1,8–2,4 (d≈4,5–6). Jangan menilai "terlalu dekat" dari angka z absolut — hitung d = |z_kamera − z_aktor|. Di 9:16 lebar hanya 56% tinggi sehingga CU dengan d 1,5–2,2 memotong kepala.
- **CozyRoom & occluder:** lampu lantai `(1.05, 0.55)` dengan lampshade besar dan tiang kasur biru di sekitar kasur sering masuk frame jika kamera di z > 0,55. Untuk CU Noelle di `(0.85, -1.15)`, letakkan kamera di z ≤ 1,6 atau geser x≈0,22–0,3 (S16 `[0.85,1.5,1.55]→[0.82,1.42,1.15]` fov 38→34; S17 `[0.22,1.5,1.95]→[0.28,1.46,1.55]` look `[0.72,1.38,-1.15]`, fov 39→36). S19 dari kiri `[0.32,1.2,1.6]→[0.36,1.08,1.2]` agar tiang kasur tidak menghalangi fry box.
- **Props menempel rig (`AttachedProp`):** parent `rig.root`/`rig.head`/`rig.waist`, posisi lokal diperbarui tiap render. Teropong → `rig.head` `[0,.33,.3]` (bukan .17/.34 — mata di y≈.375 lokal kepala); ponsel → `rig.root` `[0,.74,.36]` rot x -.5 scale .45 (jangan menutupi wajah); sandwich makan → `rig.root` `[-.06,1.5,.38]` scale .65 (menutupi mulut saja, mata terlihat); payung → `rig.root` `[.36,1.22,.42]` rot z -.26; jaket → `rig.waist` 0.
- **Lighting gelap:** city `#93A4BA` fog 14–34, ambient 1.2, dir 1.15 + point `#FFE2A8` 9; room bg `#2A2033`, ambient `.85`, dir `.95`, point `#FBBF24` 10. Karakter Kenz (rambut/hitam) butuh ambient ≥1,0 di luar rooftop.
- **SFX/ambient EP03:** `scripts/gen-ep03-ambient.py` → 15 WAV `public/sfx/ep03-*.wav` (loop rooftop/cafe/park/city/room 12–14 dtk, mean −36..−38 dB; one-shot pigeon-coo, bird-flap, sparkle-ding, needle-scratch, heartbeat, phone-buzz, mug-clink, steps-soft, bag-rustle, warm-chime). `EP03_SFX` 35 cue volume .35–.55, tanpa BGM. Uji klip 121f scale .25: mix mean −19,0 dB / max −1,0 dB vs VO saja mean −20,8 dB / max 0,0 dB.
- **Pose baru di `hero.ts`:** `holdUmbrella`, `binoculars`, `eatSandwich`, `offer`. Catatan: `FacePreset` punya `smug`, tetapi `HeroPose` tidak punya pose `smug`/`cheeky`/`shy` (yang ada face `blush`).


## 36. EP03 revisi draft: sinkron prop–tangan, bicara, air mata, ekspresi (L-153, L-154)
- **Mulut bicara:** jangan mengandalkan `face:'talk'`; tambah `FaceOverrides.talk` yang menimpa `mouthScaleX/Y` setelah preset (`flap=abs(sin(t*11.5))`). Di scene, tentukan speaker dari caption aktif (`frame >= start && frame < end`) lalu oper `talking={speaker===actor.key}`; hasilnya mulut bergerak di ekspresi happy/smug/shock sekalipun.
- **Air mata:** `tearDropX=min(2.9, eyeSpacing+.05)`, `tearStart=max(.25, eyeY-eyeHeight/2-.10)`, `tearSpan=max(.18,min(.42, tearStart-mouthY-.15))`, plane .52x.72. Untuk char8 tetes mulai y 1.05 dan berakhir ~.87 (di pipi bawah kedua mata, bukan level mulut). Jangan pasang `tears:true` di semua shot emosional — beri jeda (S34/S36 tanpa tetes) agar tidak terlihat menangis terus-menerus.
- **Mug disinkronkan ke tangan (MugSync):** pose Kenz S04/S06 diinterpolasi antar tiga keyframe parameter (w=waist.x, ax=arm.x, az=arm.z, el=elbow.x): SIT {.08,0,-.06,-.55}, HIGH {.05,.10,.30,-1.85}, LOW {.35,-1.55,-.10,0}. S04: SIT→HIGH 0–12, HIGH→LOW 12–44 sambil mug 1.78→1.22, hold 44–52, LOW→SIT 52–74. S06: LOW 0–4, LOW→HIGH 4–30 sambil mug 1.22→1.78, hold 30–38, HIGH→SIT 38–56. Override langsung setelah `applyHeroPose`; mug di `(mugX,.897,.55)`. Jangan animasikan mug linear terpisah dari pose.
- **Ponsel dipegang (PhoneSync):** `holdPhone` wx .14, arm (-.3,0,±.55), elbow -1.5. Hitung midpoint kedua tangan (localToWorld (0,-.375,0)), `center=mid+(0,.08,.01)`, arahkan `+Z` layar ke muka (`zAxis` dirotasi quaternion root), `rotation` dari `Matrix4.makeBasis`; posisi `center - yAxis*.39*scale` (scale .64). Tambah case punggung pink + 2 lensa + speaker (z case −.055) agar punggung ponsel terbaca. Jangan attach statis ke `rig.root`.
- **Teropong:** attach ke `rig.head [0,.13,.39]` scale .9 tanpa rotasi — dua lensa cyan tepat di mata Kenz (S01/S22–S24).
- **Pose diam vs jalan:** payung saat berdiri memakai `holdUmbrellaIdle`; `holdUmbrella` hanya untuk S11 saat benar-benar berjalan. S31 memakai `coverMouth` (dua tangan menutup mulut, shock→happy).
- **Audit:** render midpoint 37 shot (scale .4) → contact sheet 7x6; cek aktor & caption cocok per shot, ekspresi sesuai momen, tidak ada tears berlebihan.

## 37. Aset cerita: peta/papan bukti, perpustakaan & prop romantis (L-155)
- **Environment `library` (`environments/library.ts`):** `createLibraryEnvironment()` — rak buku 5 unit (buku deterministik), tangga geser, meja baca + lampu bankir, globe, kartu katalog, jendela malam, karpet. Area karakter `x -0.8..0.6, z 0.2..1.2`; preset EnvLab `library`: char `[-.25,0,.55] rotY .12` pose `think`, kamera `[.4,1.58,5.55]→[.3,1.5,5.2]` lookAt `[.22,1.1,-1]` fov 48, ambient .82 + dir `#FFE2B8` .85 + point `#FDE68A` 14 di `[-.4,2,2.6]`, bg `#1C120C`. Dispose `disposeEp02Group`.
- **Props `storyProps.ts`:** `createRouteMap` (peta lipat 1.0×0.7, origin tengah alas, bidang +Y, canvas 1024×720 dengan rute/pin/kompas/legenda), `createMapBoard` (papan cork 1.56×1.12, origin tengah bawah, menghadap +Z, pin + benang merah `Line` + sticky note; dinding `z=-2.14`), `createBicycle(color)` (hadap +X, roda y=0, `userData.wheels`), `createBackpack(color)` (asal y=0, hadap +Z, tinggi ~.56), `createBouquet(colors)` (tinggi ~.68), `createGiftBox(color, ribbon)` (~.39×.40×.35).
- **Lab preview:** `PropLab` variant `map` (peta di meja + papan bukti + sepeda) dan `story` (buket/tas/kado); `EnvLab` variant `library`. Render `--frame=24 --scale=0.5 --image-format=jpeg --props=...`; cek `out/lab2/sheet2.jpg` sebelum memakai di scene.
- **Dispose:** `disposeGroup` di `officeProps.ts` kini juga membuang semua `THREE.Texture` di material (canvas texture peta/teks) — `material.dispose()` saja tidak cukup. `PropWorld` memakai `disposeGroup(world)`.

## 38. Layer kedua skin diekstrusi 3D per piksel (L-156)
- **Endpoint:** `createSkinRig(texture, armStyle, faceConfig, { layerThicknessPx })` di `src/assets/hero.ts`; default `layerThicknessPx = 0.75` (0.0469 unit), semua pemanggil scene tetap kompatibel tanpa perubahan.
- **Cara kerja:** `createLayerSampler(tex)` baca RGBA texture lewat canvas; alpha ≥128 = opaque; mapping grid 64×64 (HD 128 memakai `imgW/64`). `createExtrudedLayerGeometry(dimsPx, faces, sampler, thicknessPx)` meloop piksel di tiap face rect layer 2, membuat quad luar ber-UV piksel asli di permukaan + normal×thickness, plus dinding samping (UV titik tengah piksel → warna solid via NearestFilter) hanya saat tetangga pada face yang sama transparan/tepi. Face 0..5 = +X/+Y... sesuai urutan BoxGeometry (`left`→+X, `right`→-X, `top`→+Y, `bottom`→-Y, `front`→+Z, `back`→-Z); posisi sudut dihitung dari `BOX_FACE_POS_CORNERS` (unit box) × dimsPx × PX agar identik dengan `applyBoxUV`.
- **Hemat:** satu BufferGeometry per part (kepala, torso, tiap segmen atas/bawah lengan & kaki) → draw call setara layer datar lama; tidak ada mesh per piksel. Part tanpa piksel opaque tidak dibuat mesh.
- **Fallback & batasan:** bila `getImageData`/drawImage gagal, kembali ke box datar inflate 0.25/0.45px. Face rig tidak diubah (opaque layer kepala tetap menutupi area sama seperti L-134). Inspirasi konsep mod `3d-Skin-Layers` (tr7zw), implementasi orisinal.
- **Verifikasi:** Headshot char1/2/8/13/19 → `out/extrude/heads.jpg`, `head-char19.jpeg`; EnvLab cozy/sidewalk/nightStreet → `out/extrude/envs.jpg`; belakang LabVibes f200 → `out/extrude/vibes-back.jpeg`; contact `out/extrude/check2.jpg`. Typecheck + validate:dataset (156 pelajaran) lolos.

## 39. Jebakan koordinat layer 3D: fraksi lokal face vs UV atlas (L-157)
- **Gejala:** setelah implementasi L-156, seluruh layer kedua seolah menghilang di Headshot (hanya tersisa base box + serpihan kecil di tepi atas).
- **Akar masalah:** `facePointPx(index, u, v, dimsPx)` menerima koordinat **ternormalisasi 0..1 di dalam face**. Kode lama mengirim `uMin/uMax/vTop/vBottom` yang merupakan koordinat **atlas tekstur global** (mis. 40/64..48/64), sehingga semua quad piksel diposisikan menumpuk di sudut face dan UV-nya men-sample area transparan → outer face tak terlihat, hanya dinding samping yang tersisa.
- **Solusi:** pisahkan dua sistem koordinat: posisi pakai `lu0=i/rw, lu1=(i+1)/rw, lvTop=1-j/rh, lvBottom=1-(j+1)/rh`; UV pakai `uMin=(rx+i)/64, uMax=(rx+i+1)/64, vTop=1-(ry+j)/64, vBottom=1-(ry+j+1)/64`. `center` & probe dinding juga pakai koordinat lokal. Verifikasi wajib dengan perbandingan side-by-side terhadap layer datar (`out/extrude/cmp-char2.png`), bukan hanya melihat ada bentuk timbul.

## 40. Rekreasi klip referensi viral (L-158)
- **Apa:** alur membuat selingan dari audio klip viral YouTube dengan visual 100% animasi 3D orisinal; cocok untuk menarik penonton, tetapi episode orisinal tetap tulang punggung channel.
- **Ekstraksi (3 perintah):** `mkdir -p ref/clip01`; `yt-dlp -f "bestvideo[height<=480]+bestaudio/best[height<=480]" --download-sections "*00:00:10-00:00:40" -o "ref/clip01/source.mp4" "URL_VIDEO_YOUTUBE"`; `ffmpeg -i ref/clip01/source.mp4 -vn -acodec libmp3lame -q:a 4 public/audio-clip01.mp3`; `ffmpeg -i ref/clip01/source.mp4 -vf "fps=1,scale=480:-1" ref/clip01/frame_%02d.jpg`. Pakai `fps=2` untuk adegan reaksi cepat. `ref/` wajib ada di `.gitignore`; audio di `public/` ikut ter-track.
- **Prompt agent:** suruh baca `AGENTS.md`, ringkas urutan adegan/ekspresi dari `frame_*.jpg`, petakan ke `src/assets/characters.ts`, lalu tulis `src/episodes/epXX.ts` (pose sendi, face/pupil/blush, kamera, caption sinkron durasi audio) + daftarkan di `src/Root.tsx`, lalu render 4 frame checkpoint ke `out/`. Untuk teks persis, lampirkan transkrip per detik atau jalankan `scripts/vo-stt.sh public/audio-clip01.mp3` (`out/vo-stt/`).
- **Hak cipta & monetisasi:** jangan sertakan potongan video asli; wajib kredit kreator asli di deskripsi & komentar pin (`Original audio by @NamaYouTuber`); pilih klip tanpa musik berhak cipta; kreator asli berhak ajukan keberatan. Tetap penuhi ambient + SFX orisinal tanpa BGM dan caption = transkrip audio.
- **Lokasi docs:** alur lengkap `docs/01-workflow-produksi.md`, aturan hak cipta `docs/04`, catatan STT `docs/03`.

## 41. Komposisi klip rekreasi pendek di 9:16 (L-159, L-160, `Clip01`)
- **Ekstraksi:** klip pendek reaksi cepat pakai `ffmpeg -vf "fps=2,scale=480:-1"` (24 frame untuk 12 dtk); STT `scripts/vo-stt.sh public/audio-clipNN.mp3 --lang en --model small` lalu **selalu cross-check** transkrip dengan frame + catatan user (teriakan/efek seperti "ALLAH AKBAR" tidak tertangkap STT tetapi tampil sebagai teks di frame).
- **Pesawat & ledakan:** jet low-poly hidung −Z (`createFighterJet`), skala pemain 0.62 / target 0.72, kamera pitch tinggi y≈1.85–2.4 lookAt z≈−1. Cut keras antar shot (90f intro, 90f chase 3 jet, 48f impact, 132f aftermath). Ledakan `createExplosion` skala 0.82: api oranye-kuning cepat pudar, asap gelap muncul p>0.09 agar jet penabrak tetap terlihat, flash overlay ~10f.
- **Overlay teks punchline:** HTML `spring()` + `WebkitTextStroke`, posisi `top: 470`, tidak menabrak caption bawah; caption tetap = transkrip audio (termasuk "Well, that's it, guys!" / "Well done!").
- **Revisi caption & karakter (L-160):** khusus rekreasi klip, caption hanya teks transkrip tanpa `speaker`/badge nama karakter; jangan potong ke muka pilot saat punchline aksi (tetap TPV, tunjukkan jet ketiga menabrak target). Pilot `Clip01` = Onyx `char19` (mask penuh tanpa face); interior kokpit diterangkan (`#334155/#64748B/#CBD5E1`) + point light hangat karena masker hitam mudah tenggelam.
- **Audio:** 3 WAV orisinal (`scripts/gen-clip01-ambient.py`): sky loop 12 dtk mean −36.5 dB, whoosh 1.1 dtk, explosion 2.4 dtk max −3.0 dB; tanpa BGM. Kredit kreator asli ditulis di header `src/episodes/clip01.ts`.

## 42. Varian klip rekreasi: looting + jet nabrak gedung (L-161, L-162, `Clip01Loot`)
- **Kapan:** satu audio klip viral boleh punya beberapa varian cerita orisinal (komposisi terpisah, jangan ubah scene lama). `Clip01Loot` memakai ulang `public/audio-clip01.mp3` (@ELi1010) dengan 2 shot: `loot` 0–120 & `impact` 120–360.
- **Staging:** S1 crate militer + Onyx `char19` crouch looting (tangan mengaduk → rifle pindah ke tangan frame ~72), HUD sudut `JAMAR` + health bar (kiri) dan `M4A1 30 / 120` (kanan, muncul setelah pickup) + prompt `[E] PICK UP · M4A1` atas; jangan taruh toast di tengah (menutupi muka). S2 kamera TPV 3/4 (`pos (.42,1.92,6.02)`, lookAt `(.42,1.42,-2.0)`, fov 48), gedung di `[2.15,0,-10.5]` tinggi ~6.6, jet merah menukik frame 128–180, overlay ALLAH AKBAR 135–180, impact 180 (gedung `ruined` + explosion + flash 180–190 + shake + asap persisten), lalu push-in pelan.
- **Head turn:** `char19` menoleh ke belakang frame 180–212 (`head.rotation.y=-look*1.52`, `head.rotation.x=-look*.22`, `waist.rotation.y=-look*.46`), tahan s/d 252, balik depan 252–288, shrug 290–334 + angguk 322+ untuk caption penutup.
- **Jebakan rig (L-161 → dikoreksi L-162):** `crate.group.add(crateRifle.group)` manual tetap dipakai untuk rifle di peti statis, tetapi `rig.waist.add(heldRifle.group)` **tidak ter-render** di ThreeCanvas R3F (senapan hilang walau sudah dipindah jauh di depan). Solusi L-162: render `<primitive object={heldRifle.group} />` di scene root, lalu tiap frame setelah pose rig di-set panggil `rig.root.updateMatrixWorld(true)` dan `world = rig.waist.matrixWorld * localMatrix`, `world.decompose(group.position, group.quaternion, group.scale)`. Pose pegang dua tangan diagonal (S1): kiri `(-0.68,-0.24,-1.68)`, kanan `(-0.16,0.72,-1.52)`, rifle pos `[-0.017,0.563,0.332]` rot `[-0.528,1.107,-0.018]` skala 0.95; TPV (S2): satu tangan kanan `(0.36,-0.36,-1.98)`, rifle pos `[-0.434,0.505,0.156]` rot `[-0.869,-0.231,-0.107]`, root x `-0.05`. Material rifle jangan terlalu gelap agar terbaca di badan `char19`. Untuk `char19` yang gelap: ambient 1.35 + hemi .75 + dir 1.85 + 2 point light hangat.
- **Akselerasi jet + UI eliminasi (L-162):** jet mulai frame 146, `raw=interpolate(frame,[146,179],[0,1])`, `p=Math.pow(raw,2.35)`, path x `lerp(5.6,2.08,p)-arc*.2`, y `lerp(8.4,3.15,p)+arc*.45`, z `lerp(-3.6,-9.75,p)`, skala `lerp(.42,1.02,p)`; impact 180, ledakan skala 2.12 di `(2.05,3.0,-10.0)` progres `(frame-180)/72` s/d frame 256. HUD battleroyale: `healthPct` 1→0.38→0 frame 180–190, `ELIMINATED` merah di panel JAMAR, banner `EliminatedBanner` frame 184–286 (top 448, `JAMAR was killed by KAMIKAZE_JET`, `M4A1 · 0 KILLS · #14 / 50`).
- **Audio:** 5 WAV orisinal `scripts/gen-clip01loot-ambient.py` → `public/sfx/clip01loot-{camp,rustle,rack,jet,impact}.wav` (camp loop 12 dtk mean −36.5 dB, impact max −2.5 dB), tanpa BGM.
- **Lokasi:** `docs/09-lab-aset-visual.md` bagian 17, `src/episodes/clip01Loot.ts`, `src/scenes/Clip01LootScene.tsx`, `src/assets/props/clip01LootProps.ts`, `src/assets/environments/clip01Loot.ts`.

## 43. Episode orisinal panjang dengan VO multi-job & neraca (`EP04`, L-164, L-165)
- **Data (`src/episodes/ep04.ts`):** tipe `StoryActor/StoryBeat/StoryShot/StoryCaption/StoryOverlay/StorySfx/StoryAmbientSegment`; `EP04_JOBS` 1 VO `voiceover-ep04.wav` (5052f), `EP04_ENDCARD_START=5068`, `EP04_DURATION=5143`; 53 shot `RAW_SHOTS` menyimpan `firstCap` (indeks caption pertama) dan start shot dihitung dinamis `EP04_CAPTIONS[firstCap].start`; `EP04_SHOT_STARTS` prefix-sum untuk `getActiveStoryShot(frame)`.
- **Caption dari STT:** align token naskah benar ke `out/vo-stt/<vo>.words.json` (DP match/sub/ins/del) → start/end per chunk; **rapikan agar kontigu** (end=start berikutnya, terakhir=endcard start) supaya tidak kedip; teks caption tetap naskah, bukan ejaan STT. Speaker Kairo untuk S03, S10, S15, S21, S27, S35, S41, S46, S51; sisanya Kenz.
- **Scene (`src/scenes/EP04Scene.tsx`):** loader 10 rig (delayRender), `ATMO` per env (library/classroom/dream/city/cafe/night), semua env dibuat sekali di `useMemo` dan di-dispose via `disposeEp02Group`; neraca `createBalanceScale` di atas `createScalePedestal` (x=0.38, z=0.05, scale y=0.86) lalu `setBalanceScaleTilt(world.scale, tilt)` per shot (field `scale: {from,to}`); `TagCard` overlay label `kecelakaan · penyakit · gempa`; `EndCard` eyebrow `episode 04` / title `keseimbangan.` / line `bukan surga — cuma cangkang kosong.`.
- **Kamera & pose pitfalls:** di MCU/close hindari pose `think`, `facepalm`, `leanWall` (lengan/dinding menutupi wajah/frame) → pakai `idle`/`point` + `head` talk. `char6` Silas berponi mini: jangan close-up < z 3.4, pakai `CITY_CLOSE` z≈3.75. Lorong malam `nightStreet`: karakter di tengah jalan `[-0.25,0,0.5]`, kamera `[-0.1,1.5,3.45]` look `[-0.25,1.36,0.5]` fov 38. `DR_CLOSE` z 2.35→2.1 (fov 33) agar wajah+bahu masuk.
- **Audio:** 6 loop (`ep04-{library,classroom,dream,city,cafe,night}.wav`, mean −36,5..−38 dB) + 22 one-shot (`ep04-*.wav`), tanpa BGM; VO mean −21,5 dB.
- **Verifikasi:** `npm run typecheck` + `npm run validate:dataset`; checkpoint lokal `--scale=0.5 --concurrency=2` (frame dari dynamics shot start) lalu montage `magick montage ... -tile 4x2`; draft/final penuh hanya via GH Actions setelah approval.

## 44. Rekreasi klip FPS squad: `Clip02` "13 BL (Before LeBron)" (L-166)
- **Paket file:** `src/episodes/clip02.ts` (767f, 9 shot, 10 caption Inggris tanpa speaker, `FIRE_CUES`/`KILL_EVENTS` di scene, `CLIP02_HUD.kills`), `src/scenes/Clip02Scene.tsx`, `src/assets/environments/clip02.ts` (`createFpsMapEnvironment` — courtyard z 9..-5 → gang z -5..-22 → gudang z -22..-40), `src/assets/props/clip02Props.ts` (`createMuzzleFlash`/`createTracer`/`createHitSpark`), `scripts/gen-clip02-ambient.py` (9 WAV `public/sfx/clip02-*.wav`), registrasi `Clip02` di `src/Root.tsx`.
- **Cast & pose:** 6 rig dimuat parallel (`useCastRigs` dengan `loadedMap[key]`, bukan urutan push). Kenz `char1` laugher; Kasya `char2`; Kairo `char3`; Rian `char4`; Ingrid `char7`; enemy Lucian `char10` (3 kemunculan, jatuh `ko`: `rig.root.rotation.order='YXZ'`, `rotation.x=(-PI/2)*fall`, `y=fall*0.14`, fall ease 10f, rifle disembunyikan). Semua senapan pakai `syncRifle(rig, rifle, 'hold'|'one'|'hidden', muzzleOut)` → `rig.waist.matrixWorld * localMatrix` (L-162), muzzle = `(0,0.01,0.84).applyMatrix4(rifle.group.matrixWorld)`. Pose lari: `applyHeroPose('run')` lalu `holdTwoHands` (L-162 values). Pose satu tangan: kanan `(0.36,-0.36,-1.98)`, rifle `[-0.434,0.505,0.156]` rot `[-0.869,-0.231,-0.107]`.
- **Kamera portrait (L-166):** `getCamera(frame)` per shot id; jangan taruh kamera di belakang squad (badan anggota belakang menutupi target & wajah pembicara). S1 depan tracking; S2 dari dalam gang menghadap courtyard (enemy `rotY=PI` lari ke kamera z -3,85→-5,75, squad di belakang); S3 depan-kanan menampilkan wajah semua; S5 kamera tinggi 2,02 z -21→-20,6 fov 50, squad disebar flank (Rian 0,72, Kasya -0,82, Kairo 0,95, Ingrid -1,05, Kenz 1,05) agar enemy di tengah (z -32,8→-28,4) tidak tertutup; MCU/close Kenz S7/S8: `lookAt y≈1,62–1,68`, jarak akhir S8 z=-24,55 fov 28, shake puncak `0,03`; S9 wide `lookAt [0.45,1.25,-28.2]`.
- **Langit & env pitfall (L-166):** `createSkyEnvironment()` Clip01 punya awan rendah di z -10..-26, y 0..8 yang menutupi kamera shot gudang Clip02 → `sky.root.position.y = 11` (jangan ubah Clip01). HUD killfeed tampil 36f saja; `ClipTitle` top 152 font 88 stroke 10px; caption `placement="bottom"`.
- **Audio:** `clip02-map.wav` loop 26 dtk volume 0,62 + 8 one-shot (`run/shot/shot2/hit/fall/reload/whoosh/ping`, volume 0,2–0,42), audio asli `audio-clip02.mp3` volume 1 (kredit GAMEME); tanpa BGM.
- **Perintah:** checkpoint `npx remotion render src/index.ts Clip02 out/cek-clip02 --frames=30,101,185,270,337,440,530,665,730 --scale=0.5 --image-format=jpeg --concurrency=2`; final GH `gh workflow run render.yml -f composition=Clip02 -f mode=final -f concurrency=4`.

