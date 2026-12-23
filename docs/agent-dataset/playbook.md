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
- **Gaya:** kalimat 3–8 kata, filler "eh/kayak/kan/lah/kok/jir" secukupnya, self-interrupt ("Eh... eh tunggu. Jangan."), reaksi berlapis ("Loh? LOH KOK BISA?!").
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
- **Slang Inggris (1–2 per 10 dtk, tunjukkan lewat aksi):** inti global — no cap, delulu, aura, rizz, sus, NPC, cooked, W/L, crash out, not me, it's giving, ate, slay, deadass. Brainrot ("6-7", "skibidi", "goofy ahh") = easter egg sadar, bukan tumpuan lelucon. Hormati asal AAVE/ballroom; hindari istilah tanggal (cheugy/bussin/finna) dan umpatan berat.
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
- **Face shock sensitif poni (Kasya eyeY 1.9):** preset shock default (eyeScale 1.5x1.9) bisa tertutup poni. Override `{eyeScaleX:1.22, eyeScaleY:1.18, pupilScale:.55, browY:.22, mouthScaleX:.75, mouthScaleY:1.9, sweat:true, autoBlink:false}` + head `{x:-.04, z:-.04}` pada pose `startled`. Kairo (eyeY 3.1) aman default.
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
