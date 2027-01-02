# QA Checklist — Sebelum & Sesudah Render

Jalankan berurutan. Jangan lompat ke render video penuh sebelum still frame kunci lolos.

## 1. Sebelum menulis scene
- [ ] Baca `AGENTS.md` + `docs/agent-dataset/lessons.jsonl` (minimal `title` & `solution`).
- [ ] Cek file sumber yang relevan (jangan percaya docs buta): `remotion.config.ts`, `src/assets/characters.ts`, `src/assets/hero.ts`, `src/assets/environments/office.ts`, `src/assets/props/officeProps.ts`.
- [ ] Tentukan tujuan tiap shot: siapa, pose, ekspresi, arah pandang, kamera.
- [ ] Hitung perkiraan framing 9:16: `widthVisible = 2*d*tan(fov/2)*9/16`.

## 2. Sebelum render still
- [ ] Semua animasi dari `useCurrentFrame()`; tidak ada `useFrame`, `Math.random`, `Date.now`, CSS keyframes.
- [ ] Texture/audio memakai `delayRender`/`continueRender`/`cancelRender` + `dispose`.
- [ ] Semua hooks di top-level; loop aktor memanggil fungsi murni.
- [ ] `createSkinRig(tex, cfg.armStyle, cfg.face)` dipakai agar `rig.face` ada.
- [ ] `applyHeroPose` lalu `applyFaceExpression` dipanggil tiap frame; pose lama EP01 tidak diubah.
- [ ] Karakter kaki di `y=0`, prop di lantai `y=0`, tinggi kursi dudukan ~0.40, meja 0.95.
- [ ] Extra props ditambahkan ke `office.root` agar ikut `env.dispose()`.
- [ ] `npm run typecheck` lolos.

## 3. QA visual still (wajib lihat gambar)
Render still frame kunci: wide awal, tengah tiap shot zoom, wide akhir (contoh OfficeDemo: 5, 100, 220, 340, 460, 595).
```bash
npx remotion still src/index.ts <Comp> out/cek-demo/cek-<frame>.jpg --frame=<frame> --image-format=jpeg
```
Periksa tiap gambar:
- [ ] Semua karakter yang diminta masuk frame di shot wide & shot final (kepala sampai kaki).
- [ ] Tidak ada aktor lain yang menghalangi target zoom atau jadi foreground raksasa.
- [ ] Wajah target terlihat (bukan belakang kepala); ekspresi terbaca.
- [ ] Tangan/pose masuk akal: tidak menembus meja/kursi, kaki menapak, siku/lutut tidak terbalik.
- [ ] Prop tidak menonjol mengganggu framing (mis. drawer meja).
- [ ] Tepi lantai/dinding ruangan tidak memperlihatkan area kosong di shot wide.
- [ ] Fase wide & hold akhir cukup lama untuk ditonton (cek juga frame dekat batas shot).
- [ ] Tidak ada teks/caption yang terpotong UI Reels/TikTok/Shorts (bila memakai caption).

## 4. Render draft & verifikasi video
```bash
npx remotion render src/index.ts <Comp> out/<nama>.mp4 --scale=0.5 --crf=28
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate,nb_frames -of default=nw=1 out/<nama>.mp4
ffmpeg -v error -y -ss <detik> -i out/<nama>.mp4 -frames:v 1 /tmp/opencode/democek/f.jpg
```
- [ ] Resolusi genap/bulat (540x960 atau 810x1440 atau 1080x1920), fps 30, jumlah frame = durasi*30.
- [ ] Ekstrak 2-3 frame dari mp4 (awal, tengah, akhir) dan lihat: sesuai dengan still.
- [ ] Tidak ada `--scale=0.667`; tidak ada output gambar dengan pola nama berekstensi.

## 4b. QA konten: hook, humor, caption & audio (sebelum render penuh)
- [ ] Frame 0 langsung aksi/ekspresi ekstrem; tidak ada logo/salam/establishing netral.
- [ ] Inti premis terbaca <3 detik (teks/visual/VO); kata pertama VO <0,5 dtk.
- [ ] Ada satu pertanyaan terbuka/open loop atau alasan lanjut; payoff/twist di akhir.
- [ ] Lelucon punya struktur (rule of three/misdirection/eskalasi/cutaway) dan minimal satu kontras karakter (deadpan vs overreact).
- [ ] Ada perubahan visual tiap 1,5–2 dtk (5–7 per 10 dtk); tidak ada dead air >0,3 dtk; punchline diberi hold 0,3–0,8 dtk.
- [ ] Caption/teks: 2–5 kata per overlay, lowercase santai, kontras tinggi, aman dari UI (bottom 420–600px Reels/TikTok, kanan ~150px), tampil min 2 dtk.
- [ ] Uji mute: matikan suara — apakah cerita & lelucon tetap terbaca dari visual + teks?
- [ ] Narasi non-baku (bukan bahasa artikel/iklan), pilih satu format (friend banter/inner monologue/narrator sok tahu/POV), slang 1–2 per 10 dtk.
- [ ] Dialog terasa hidup: boleh slang/sindiran/sarkasme/roast dan kata kasar ringan–sedang sesuai karakter & konteks (L-150); tidak bertumpuk tanpa fungsi naratif; tanpa slur/SARA, pelecehan, ancaman nyata, atau konten eksplisit; intensitas aman untuk target monetisasi (lihat playbook bagian 34 & `docs/04`).
- [ ] SFX ditempatkan 0,2–0,5 dtk setelah beat, volume di bawah VO, tidak berlebihan.
- [ ] Akhir mendukung loop/seri ("PART 2?", clue callback) atau minimal memberi payoff yang memuaskan.
- [ ] (Opsional) 2–3 varian hook direncanakan untuk A/B test; catat di `experiments.md`.

## 4c. QA lokalisasi Inggris/global (jika versi Inggris)
- [ ] Teks/VO disimpan per locale; scene, pose, kamera, dan frame timing sama dengan versi Indonesia.
- [ ] Naskah Inggris memakai kalimat pendek low-context; tidak ada pun/idiom lokal sebagai punchline utama.
- [ ] Hook Inggris memberi satu alasan jelas <3 dtk (contrarian/result-first/forbidden/POV/open loop/mid-action); baris frame 0 = ucapan.
- [ ] Slang Inggris 1–2 per 10 dtk, makna ditunjukkan lewat aksi/visual; tidak menumpuk brainrot atau istilah kadaluarsa.
- [ ] Register & aksen konsisten (AS direct atau UK dry); voice casting 4 karakter konsisten; teks TTS verbatim, mood di Style, tag inline di dalam kalimat.
- [ ] Caption Inggris 2–5 kata, 1–2 baris <40 karakter/baris, lowercase, aman dari UI, terbaca mute & untuk non-native.
- [ ] Lelucon tetap jalan tanpa suara; konteks/prop universal (office/deadline/coffee/group chat), bukan referensi lokal yang tidak dijelaskan.
- [ ] Metadata Inggris: caption first line hook, 3–5 hashtag relevan, cover 2–4 kata, pinned comment open loop/Part 2.
- [ ] Rencana A/B en vs id (opsional) dicatat di `experiments.md`; pedoman komunitas/monetisasi dicek di `docs/04`.
- [ ] Batasan riset dicatat (slang cepat basi, sumber blog, 4 query Tvly belum terisi) — tidak mengklaim verifikasi yang belum dilakukan.

## 4d. QA lab/aset visual baru (environment, props, pose)
- [ ] Render still `--scale=0.5` ke `out/lab/` dan periksa lewat contact sheet (bukan hanya percaya typecheck).
- [ ] Aset baru dipreview lewat `EnvLab`/`PropLab` (mis. env `library`, prop `map`/`story`) dan `disposeGroup` membuang material + texture map; lihat `docs/09` bagian 14.
- [ ] Layer kedua skin 3D (L-156/L-157): bandingkan side-by-side dengan layer datar — siluet harus sama (bukan hilang/bergeser); posisi vertex dari fraksi lokal face, UV dari atlas global; ketebalan default 0.75px, fallback datar bila alpha tak terbaca (`docs/09` bagian 15).
- [ ] Pose diterapkan sinkron saat render (bukan `useEffect`); cek pose menghadap kamera tidak terpotong/terlihat aneh karena foreshortening.
- [ ] Karakter terlihat jelas di environment gelap: ambient ≥0.75–0.8 + fill/directional depan, bukan hanya rim neon.
- [ ] Tidak ada prop tinggi di garis kamera–subjek yang menutupi wajah/subjek utama di 9:16.
- [ ] Prop baru origin di y=0 (atau tengah untuk dinding), material glow MeshBasic, dispose dipanggil.
- [ ] Cek aset existing (`ShortScene` frame 30 / still OfficeDemo) tidak berubah setelah menambah pose/aset.
- [ ] Catat temuan + iterasi (gagal → perbaikan → hasil akhir) di `experiments.md`, tambah pelajaran di `lessons.jsonl`, perbarui `docs/09-lab-aset-visual.md` dan playbook; `npm run validate:dataset` + `npm run typecheck` lolos.
- [ ] Batasan/known issue dicatat (mis. nightStreet neon di luar frame, skyline tertutup).

## 4e. QA skill & memori agen (sebelum sesi / setelah instal skill)
- [ ] Baca `skills/animasi-3d-shorts/SKILL.md` (ringkasan aturan, peta file, perintah) + `docs/10-skill-review.md` bila memakai skill/teknik baru.
- [ ] Jika memakai skill Remotion resmi: buka router `.agents/skills/remotion-best-practices/SKILL.md` lalu referensi bersarang (`remotion-markup/3d.md`, `remotion-render/REFERENCE.md`, dll). Jangan jalankan Studio lama-lama; jangan tambah paket tanpa izin.
- [ ] Skill gaya lokal (anthropic/vox/minecraft/ps2/sims/roblox/low-poly/dll) hanya referensi; jangan jalankan `build.py`/`install.sh`. Nama gaya bukan izin menyalin karakter/logo/aset.
- [ ] Jika mengubah scene/primitive: pastikan dispose manual (`<primitive>` tidak auto-dispose; `material.dispose()` tidak membuang texture; `Object3D.dispose()` tidak traverse).
- [ ] Jika mengikuti prinsip `video-design`: 2–4 act hard cut, satu aksen data, tanpa gradient/glow dekoratif, skala tipe 1080p; caption tetap ikut `Captions.tsx` + docs/07/08; jangan panggil tool yang tidak terpasang.
- [ ] Setelah menambah/mengupdate skill: cek `skills-lock.json`, daftar di docs/10, jangan pasang skill YAML rusak/bentrok nama; catat pelajaran bila non-trivial.
- [ ] Jika symlink memori hilang: `ln -sfn ../../skills/animasi-3d-shorts .agents/skills/animasi-3d-shorts`; `.agents/` memang gitignored, skill sumber ada di `skills/`.

## 4f. QA ekspor foto & video (LabReel/lab)
- [ ] Cek multi-frame still `--scale=0.5` atau keyframe full dulu sebelum render video; file bernama `element-<frame>.jpeg` di direktori tanpa ekstensi.
- [ ] Cek frame batas hard cut (x9/x0) dan caption pop di contact sheet; tidak ada sisa objek/caption shot sebelumnya.
- [ ] `ffprobe`: codec H.264, `yuv420p`, dimensi genap, 30 fps, jumlah frame = durasi yang diminta; draft `--scale=0.5 --crf=28` (jangan 0.667).
- [ ] Full-res JPEG minimal 1 keyframe per shot sudah dilihat langsung (bukan hanya percaya log) dan ukurannya 1080x1920.
- [ ] Warning `THREE.Clock` dari internal R3F/three dicatat sebagai non-blocking; tidak ada warning kode proyek sendiri (delayRender/timeout).
- [ ] Perbarui contact sheet lama bila aset berubah (mis. `out/lab/sheet-env.jpg` setelah perbaikan nightStreet).

## 4g. QA akting & interaksi karakter (LabAct/skit)
- [ ] Setiap shot punya minimal 1 aksi/gestur jelas + reaksi lawan bicara; eye-line/pupil mengarah ke lawan bicara (Kenz lookX positif, Kasya negatif saat berhadapan).
- [ ] Cek checkpoint scale .5 semua beat, termasuk beat reaksi di dalam shot (mis. frame 153 kaget, 180 malu, 228 cheer, 303 smug) — bukan hanya frame tengah shot.
- [ ] MCU 9:16: kepala + rambut tidak terpotong; pose tangan ke atas (`cheer`) tidak keluar frame; lengan aktor off-camera tidak masuk foreground; pose `think` tidak menutupi wajah di MCU.
- [ ] Ekspresi `shock` terbaca pada karakter berponi (Kasya): override eyeScale 1.22x1.18 + head.x -0.04 bila mata tertutup.
- [ ] Caption muncul setelah reaksi (captionOffset), badge pembicara benar, ≤2 baris, aman di safe zone bawah; cek hard cut di frame x9/x0 shot.
- [ ] Cek ffprobe draft (450f/15 dtk untuk LabAct) + lihat contact sheet; master full 1080x1920 per beat sudah dicek minimal beberapa frame.
- [ ] Tidak menyentuh EP01/OfficeDemo/ShortScene; `LabAct` tetap komposisi lab terpisah.

## 4h. QA VO & sinkronisasi audio (LabAct + voiceover-labact.wav)
- [ ] Durasi komposisi ≥ durasi audio (LabAct VO: 720f/24 dtk untuk wav 23,15 dtk); `<Audio src={staticFile('...')}>` ada di root scene, bukan di dalam Canvas.
- [ ] Shot boundary & caption mengikuti peta ucapan (ffmpeg silencedetect/RMS), caption mulai dekat awal kalimat dan hilang saat hening panjang.
- [ ] Beat `talk` hanya aktif saat segmen ucapan; di jeda mulut berhenti (neutral/blush/happy/smug) dan reaksi lawan bicara tetap jalan.
- [ ] Checkpoint scale .5 mencakup tiap beat (gasp, talk, malu, cheer, chuckle, smug, punchline) dan caption 1–2 baris.
- [ ] `ffprobe` draft menunjukkan video h264 540x960 yuv420p 30fps 720f 24,0 dtk + stream audio (aac/pcm); ukur durasi & ukuran untuk benchmark.
- [ ] Contact sheet draft + cek cut di 89/90, 239/240, 341/342, 464/465, 644/645; tidak mengubah EP01/OfficeDemo/ShortScene.

## 4i. QA sinkronisasi VO dengan STT lokal (L-115)
- [ ] Jalankan `scripts/vo-stt.sh public/voiceover-xxx.wav --lang auto` (default model small) → cek `out/vo-stt/xxx.txt` dan `.words.json`.
- [ ] Cocokkan batas kalimat STT dengan `silencedetect`/RMS dan naskah asli (waspadai kata pendek atau tag `<gasp>`/`<chuckle>` yang tidak tertangkap).
- [ ] Set `SHOT_STARTS`/`captionStart`/`captionEnd` & beat `talk` dari `startFrame`/`endFrame`; pastikan semua frame dalam durasi total komposisi dan <Audio> mulai frame 0.
- [ ] Jangan pakai model `base` untuk final timing bila hasil teksnya salah dengar; `base` hanya untuk cek bahasa/garis besar.

## 4j. QA LabPS2 (low-res 3D + HUD, L-116 s/d L-118)
- [ ] Kanvas 3D low-res (360x640, dpr 1, antialias false) di-upscale 3x via CSS scale dengan transform-origin top left; HUD/overlay tetap di koordinat 1080x1920 dan teks tidak ikut buram.
- [ ] Fog + background terpasang; karakter hoodie gelap terbaca (cek ambient/fill); tidak ada shadow map berat/blur/post-processing.
- [ ] Hard cut di frame 110 dan 210 bersih; cek frame batas judul (246 belum tampil, ~247+ muncul) dan title tidak menutupi wajah.
- [ ] Prompt di dalam safe zone bawah (bottom ~380), radar/stars tidak bertabrakan dengan notch UI Reels/TikTok.
- [ ] Semua HUD/animasi dari `useCurrentFrame()`; tidak ada GSAP/Playwright/`Math.random`/`Date.now`/CSS keyframes; tidak ada merek/logo/judul berhak cipta game lain.
- [ ] Wrapper environment `createNightStreetEnvironment({includePizza:false})` + pizza terpisah di-dispose saat unmount; rig char1 dimuat via delayRender/continueRender/cancelRender dan di-dispose.
- [ ] `npm run typecheck` lolos; cek contact sheet `out/lab-ps2/sheet.jpg` sebelum lanjut render video.

## 4k. QA LabUrban (sidewalk, kendaraan, jalan/lari, L-119 s/d L-123)
- [ ] Trotoar dekat/jauh, jalan, kanstin, marka, zebra, dan 6 toko terlihat penuh di frame; tidak ada prop (hidran/bangku) yang menutupi lintasan kendaraan.
- [ ] Kendaraan menempel jalan: y=`SIDEWALK_ROAD_Y`, roda di ground, menghadap arah laju (+X pakai rotY 0; arah -X pakai rotY π).
- [ ] Rider motor duduk di jok: pos `[moto.x-0.26, SIDEWALK_ROAD_Y+0.23, moto.z]`, rotY π/2, tangan dekat stang.
- [ ] Kamera follow x pada shot jalan/lari (lookAt `heroX+0.32`, pos z 6.65–6.9) sehingga aktor tidak terpotong kiri/kanan/atas.
- [ ] Hoodie hitam terbaca: ambient ±1.05, directional ±1.3, point fill ±22; latar tidak overexpose.
- [ ] Cut 90/180/270 bersih; aktor terlihat di shot yang benar (S1 walkPhone, S2 motor+hero, S3 Kenz duduk di mobil convertible sebagai pengemudi, S4 lari).
- [ ] Mobil dikendarai: S3 memakai `createRoadster('#EF4444')` (kabin terbuka, jok tan, setir, dasbor, roll bar, windshield berbingkai); driver root y=`SIDEWALK_ROAD_Y-0.03` sehingga pinggul di bawah beltline (~.60 vs .80), kaki di dalam kabin, hanya perut atas ke atas terlihat; lengan inward z ±.32; kamera 3/4 depan `[cx+2.55,1.88,6.8]` lookAt `[cx,.82,-1.15]`; pohon/lampu trotoar dekat (`foregroundTrees`) disembunyikan saat S3.
- [ ] Semua animasi dari `useCurrentFrame()` (tanpa `useFrame`/`Math.random`/`Date.now`/CSS keyframes); rig via delayRender/continueRender/cancelRender; env, rig, dan 3 kendaraan di-dispose saat unmount; `gl={{antialias:false,powerPreference:'low-power'}}`.
- [ ] `npm run typecheck` + `npm run validate:dataset` lolos; cek `out/lab-urban/sheet-full.jpg`, `sheet-roadster3.jpg`, dan `sheet-cut.jpg` sebelum lanjut.

## 4l. QA LabAction (tinju, tendangan, KO; L-124 s/d L-127)
- [ ] Semua pose one-shot (`jab`, `cross`, `hook`, `kick`, `hit`) dipanggil dengan `phaseOffset = 0`; puncak pukulan/tendangan jatuh tepat di frame impact (`beat.from + 5..7f`), bukan digeser `shot * 0.37`.
- [ ] Cek frame impact di contact sheet: 29 (jab), 61 (cross/block), 115 (cross+BAM), 150 (hook+POW), 196/199/202 (tendangan+hit), 238 (WHAM), 285 (cross+DUAR), 292 (jatuh), 310/340 (K.O. + bintang).
- [ ] Hook terbaca sebagai pukulan melingkar (lengan kanan horizontal + pinggang memutar `waist.y -0.55→+0.55`), bukan mengangkat tangan sendiri.
- [ ] Tendangan terbaca: kaki kanan lurus ke atas-depan (`rightLeg.x .18-1.95p`), lengan kiri ke belakang, lengan kanan guard dagu; Kenz kick x -0.18 & Kairo hit x 0.86 sehingga kontak menyentuh badan.
- [ ] Label komik BAM!/POW!/WHAM!/DUAR! berada di x 60–65% / y 32–41%, tidak menutupi titik kontak; flash <6f dan burst tidak membuat frame impact putih total.
- [ ] `createBoxingGymEnvironment` dipakai/di-dispose; `BOXING_GYM_FLOOR_Y=0.35`; ring, tali, heavy bag, penonton, lampu gantung terlihat; hoodie Kenz terbaca (ambient .82 + fill/overhead).
- [ ] Kamera S4 lookTo x .95 dan z 8.5–9.2: Kenz (kiri) dan Kairo telentang (kanan, memanjang ke +X) masuk frame penuh dengan margin; judul K.O. band top 1110 height 420 tidak menutupi wajah/aktor; bintang KO mengorbit di sekitar badan/kepala Kairo.
- [ ] Combo counter `×N` cocok dengan jumlah impact yang sudah lewat; badge `LAB ACTION · S{n} · nn/90` sesuai shot; semua dari `useCurrentFrame()` tanpa `useFrame`/`Math.random`/`Date.now`/CSS keyframes.
- [ ] Rig char1 & char3 dimuat via delayRender/continueRender/cancelRender, di-dispose; env + rigs + KoStars geometry/material di-dispose; `gl={{antialias:false,powerPreference:'low-power'}}`.
- [ ] `npm run typecheck` + `npm run validate:dataset` lolos; cek `out/lab-action/sheet-full.jpg`, `sheet-cek4.jpg`, `sheet-cek5.jpg`, dan draft sebelum lanjut.

## 4m. QA LabVibes (mood sad/dark/horror/dreamy/nostalgia; L-128 s/d L-132)
- [ ] S1 sad: Kenz `sitEdge` di tepi atap, hujan 3D + CSS terlihat, riak genangan beranimasi, awan bergerak; ekspresi datar (mulut garis, mata sayu) dan **air mata `#67E8F9` terlihat di pipi** (cek crop full-res frame 70); caption "Katanya cuma gerimis.".
- [ ] S2 dark: Kenz `leanWall` menempel dinding (x 2.46), badan penuh + kaki terbaca (low fill 16), neon sign pink/cyan & pendar biru/pink terlihat, drizzle tipis, vignette tidak menenggelamkan aktor.
- [ ] S3 horror: hall & jendela terbaca (fog `#12312E` 5–26, ambient on 1.3); blackout lokal 30–40 dengan lightning di 30/33/36/39; ghost terlihat saat lightning di z=-6.2 lalu muncul dekat mulai lokal 41 dan mendekat sampai z -2.15; Kenz `idle`→`startled` lokal 42 mundur z→1.5; **Kenz tidak terpotong kiri** (kamera x -0.1→-0.2); VHS scanline + REC/02:13 AM; caption "Ada yang ikut pulang.".
- [ ] S4 dreamy: Kenz `lookUp` (+ head.x -0.07) di pulau pastel, matahari/pelangi/planet/awan terlihat, kelopak 3D (46) + bokeh HTML, floaters bob; caption "Mimpi yang tidak ingin bangun.".
- [ ] S5 nostalgia: Kenz & Kasya duduk rapat di tepi atap senja, saling menoleh (head.y +.28/-.32), condong bahu, lengan dalam ke pangkuan tidak bertabrakan, blush lembut; overlay sepia + light leak + grain + border frame + flash memori lokal 0–12 + stempel 17:42; caption "Dulu, langitnya seperti ini.".
- [ ] Cut 90/180/270/360 bersih; badge `S{n} · LABEL · nn/90` sesuai shot; caption di dalam safe zone (bottom 390, left 90, right 120).
- [ ] Semua animasi dari `useCurrentFrame()` (tanpa `useFrame`/`Math.random`/`Date.now`/CSS keyframes/blur); `RainFx`/`PetalsFx` dispose geometry+material; env `vibes.ts` di-dispose saat ganti shot/unmount; rig char1+char2 via delayRender/continueRender/cancelRender dan di-dispose; `gl={{antialias:false,powerPreference:'low-power'}}`.
- [ ] `npm run typecheck` + `npm run validate:dataset` lolos; cek `out/lab-vibes/sheet-cek4.jpg`, `sheet-full.jpg`, dan draft sebelum lanjut.

## 4n. QA 19 karakter (skin pendukung; L-133 s/d L-135)
- [ ] `src/assets/characters.ts`: `CharacterId` char1..char19, 19 entri lengkap dengan nama unik (Kenz, Kasya, Kairo, Rian, Maren, Silas, Ingrid, Noelle, Soren, Lucian, Devon, Dorian, Kasper, Oskar, Tobias, Elise, Juno, Roan, Onyx), `skinUrl: staticFile('skins/charN.png')`, armStyle sesuai (slim 5-12,15-17,19; classic 13,14,18).
- [ ] Gender sesuai daftar baku di `docs/06-karakter.md`: P = char5 Maren, char7 Ingrid, char8 Noelle, char9 Soren, char16 Elise; L = char6 Silas, char10 Lucian, char11 Devon, char12 Dorian, char13 Kasper, char14 Oskar, char15 Tobias, char17 Juno, char18 Roan, char19 Onyx (jangan menebak dari penampilan).
- [ ] `char19` tanpa `face`; `char5`–`char18` punya FaceConfig; posisi mata/mulut pas di wajah (cek `out/skincheck/sheet-heads.jpg`): char6 wajah mini (2 garis mata + mulut), char13 mata di celah helm + mulut menyatu masker, char14 mata di kulit atas + mulut di masker abu, char17 mata di kulit + dagu putih.
- [ ] Semua 19 `Headshot` ter-render tanpa error, tidak ada mata/mulut yang melayang atau salah posisi. Gaya blocky detail (L-167): mata punya iris berlapis+highlight (kecuali `showShine:false`), perempuan punya bulu mata lentik bertangga di sudut luar (bukan dash melayang di tengah sisi mata), mulut tertutup melengkung (bukan kotak panjang), Kenz half-lidded sclera putih + iris merah seperti `noeleXkenz.png`; cek zoom headshot `out/skincheck/new3/lash-check.png`.
- [ ] Tuning ekspresi (L-168) dicek lewat `FaceLab` untuk minimal 1 pria & 1 perempuan (mis. char1 Kenz + char8 Noelle): 8 preset (`neutral/happy/talk/shock/angry/sad/smug/blush`) wajar — iris tetap terlihat saat `pupilScale<1` (shock/angry), shock tidak raksasa (mata 1.3x/1.55x, pupil .58, kelopak half-lidded terbuka), mulut terbuka hanya saat `mouthScaleY` ≥ ~1.0 (override .85-.95 = senyum tertutup), mulut terbuka = bingkai bibir tipis + rongga gelap + lidah 2 blok pink kecil di dalam rongga tengah-bawah (tidak menempel bibir bawah/kelihatan tebal), tanpa gigi; lidah hidden saat shock/sad & openness ≤ .22 (L-169/L-170; cek `out/facelab/v6/grid{1,8}.jpg`). Cek zoom `out/facelab/v3/grid{1,8}.jpg` + `v4/grid{1,8}.jpg`.
- [ ] `npm run typecheck` + `npm run validate:dataset` lolos; temp `_SkinLineupScene.tsx` + komposisi `SkinLineup` sudah dihapus dari `src/Root.tsx`; `docs/06-karakter.md` sesuai kode.

## 4o. QA EP02 (L-137 s/d L-140)
- [ ] Total 39 shot S01–S39; durasi per job {0:675, 1:654, 2:952, 3:960, 4:1389}, total 4630 (incl. EP02_TAIL_FRAMES=135); audio per job via <Sequence> offset EP02_JOB_STARTS (job 5 tidak bergeser).
- [ ] Nisan KASYA terbaca penuh (arch Shape+Extrude, bukan CylinderGeometry); shot reveal S32 dari +Z offset kiri; close-up S33/S35/S39 dari +X/-Z, aktor di x≈.78, head.x negatif, wajah + tears terlihat.
- [ ] Panel depan meja tinggi .66 menutup celah sepatu (cek frame kelas S03/S18/S28).
- [ ] Caption J5 sesuai STT dan tidak menutupi wajah/teks nisan; endcard 4500–4630 fade dan teks terbaca.
- [ ] Checkpoint visual (scale .5) semua shot; draft 540x960 --scale=0.5 --crf=28 ditinjau; final 1080x1920 setelah approval user.
- [ ] Typecheck + validate:dataset lolos; pelajaran L-137..L-140 tercatat.
- [ ] Subtitle EP02 sama dengan transkrip naskah 5 job (kata, tanda baca, speaker; "Kasya" ditulis `kasya` meski TTS "Kah-shuh"); tidak ada caption tumpang tindih (mulai = akhir caption sebelumnya).
- [ ] Aktor yang tampil di close-up bicara harus sama dengan `speaker` caption (L-149): cek S12 "i like quiet." menampilkan Kasya `talk` + face `talk`, bukan Kenz (still f1485/1496/1510/1525/1540).
- [ ] Aktor yang duduk tidak pernah memakai pose `talk`/`shy`/`idle` (berdiri); gunakan pose `sit` + face `talk`/overrides (L-141). Cek S05, S08–S10, S12, S22, S24.

## 4p. QA EP02 revisi emosional P0–P2 (L-142 s/d L-145)
- [ ] Total 49 shot, jumlah frame `EP02_SHOTS` = 4630f; batas job tetap J1 0–675, J2 675–1329, J3 1329–2281, J4 2281–3241, J5 3241–4495 + tail 135f; caption/teks tidak berubah (hanya overlay tag mulai 2122 & endcard 4560–4630).
- [ ] Tidak ada musik/BGM: hanya ambient loop per segmen (`EP02_AMBIENT_SEGMENTS`, `<Audio loop volume={1.1}>`) + 12 SFX one-shot (`EP02_SFX`, volume .35–.55); VO tetap dominan (uji rentang 2080–2260: mean −33,4 dB, max −7,7 dB).
- [ ] Montase petak-umpet S16A Kasya `peek` di balik pohon, S16B Kairo `run` dengan kamera tracking (badan penuh di frame tiap fase lari, cek f2144/f2152/f2160/f2168/f2175), S16C Kenz duduk senyum tipis + Kasya `peek` (f2180/f2195); tag `hide & seek · unofficial rules` menutupi 2122–2281.
- [ ] S19B insert kursi/meja kosong + botol obat (`Rx/DAILY`); S20A cafe, S20B rooftop sunset, S20C park, S20D city "nothing." — keempatnya terbaca lokasi & Kairo tidak terpotong (cek f2465/f2500/f2530/f2590).
- [ ] Botol obat kelas tampil di S18/S19 (bukan S01–S03), botol taman job≥2 (bukan S36B/C), botol flashback di S36B/S36C; S36C close-up label terbaca; overlay `memory:true` (S26, S34, S36B, S36C) hangat + vignette tanpa blur.
- [ ] S36B flashback Kasya–Kenz duduk (`sit`, bukan `talk`) dengan caption "she was sick."; S38 Kairo `kneelRise`→`confront` (marah+tears) → lesu saat Kenz bicara; **kedua wajah 3/4 terpisah jelas** (bukan tumpang tindih; cek f4280/f4300/f4320/f4350/f4385); S39 `kneelWipe` lalu `lookX:-.25/head.y:-.3` menoleh ke arah Kenz; S39B wide pullback tidak terhalang pohon, Kairo kecil di samping nisan, Kenz terlihat jelas berjalan diagonal menjauh tanpa terpotong, ruang kosong terbaca (cek f4505/f4520/f4535/f4552/f4558). Catatan: kamera z negatif membuat layar kanan = −X.
- [ ] Endcard 4560–4630 fade 22f menampilkan eyebrow `episode 02` + judul `she always won.` tanpa baris moral; tidak ada teks moral lama.
- [ ] Pose baru `kneelRise`/`kneelWipe`/`confront`/`peek` ada di `HeroPose`; `createPillBottle` + env cafe/rooftop + bottle di-dispose; semua animasi dari `useCurrentFrame()` tanpa `useFrame`/`Math.random`/`Date.now`/CSS keyframes/blur.
- [ ] `npm run typecheck` + `npm run validate:dataset` (162 pelajaran) lolos; checkpoint ck14–ck20 ditinjau (ck18/ck19 framing final S16B/S38/S39/S39B; ck20 S12 Kasya speaker); draft GH `out/gh-ep02-draft/EP02-draft/EP02-draft.mp4` (540x960, 154,35 dtk, tanpa musik); final 1080x1920 hanya setelah approval user dan belum dirender.

## 4q. QA audio ambient + SFX untuk setiap episode baru (L-142, L-147)
- [ ] Episode baru memiliki minimal 1 loop ambient per environment yang dipakai + one-shot SFX untuk aksi penting; tidak ada BGM/musik kecuali user meminta eksplisit.
- [ ] File audio orisinal ada di `public/sfx/epXX-*.wav` (atau aset orisinal bebas royalti) dan generator/asal-usulnya tercatat; tidak ada audio berhak cipta.
- [ ] Ambient digabung per segmen environment berurutan (bukan restart tiap shot); SFX ditempatkan pada frame global yang tepat, volume .35–.55; VO tetap dominan.
- [ ] Uji `ffmpeg -hide_banner -i <klip/full.mp4> -af volumedetect -f null -`: mean/max tidak clipping; catat angka di experiments.

## 4r. QA render video draft/final via GitHub Actions (L-146)
- [ ] Still/checkpoint/uji audio pendek dikerjakan lokal; video draft/final penuh dikerjakan lewat `.github/workflows/render.yml` (detail `docs/11-render-github-actions.md`).
- [ ] Workflow sudah ter-push ke branch default; repo public pakai `concurrency=4` (private wajib 2); input `composition`, `mode` (draft/final), `frames` opsional benar.
- [ ] Final 1080x1920 hanya dijalankan setelah approval user; draft 540x960 dicek dulu (ffprobe durasi/resolusi/codec, volumedetect, contact sheet).
- [ ] Artifact `<COMP>-<MODE>` diunduh sebelum 14 hari ke `out/` (gitignored), bukan di-commit; path ditemukan via `find out/... -name '*.mp4'` karena bisa bersarang; catat benchmark/waktu di docs.

## 4s. QA rekreasi klip referensi / audio viral YouTube (L-158)
- [ ] Folder `ref/clipNN/` ada di `.gitignore` (`git status` tidak menampilkan klip mentah) dan berisi `source.mp4` + `frame_*.jpg` (fps=1; fps=2 untuk reaksi cepat) + audio `public/audio-clipNN.mp3`.
- [ ] Episode baru didaftarkan di `src/Root.tsx` (durasi = durasi audio), caption/beat sinkron dengan transkrip (`scripts/vo-stt.sh` bila perlu), pose/face/kamera ditulis di data `src/episodes/epXX.ts`.
- [ ] Hasil render 100% animasi 3D orisinal — tidak ada potongan video/frame asli di video; tidak memakai musik berhak cipta di belakang audio.
- [ ] Kredit kreator asli (`Original audio by @NamaYouTuber`) tercantum di deskripsi & komentar pin; episode orisinal tetap jadi konten utama channel.
- [ ] Tetap cek 4 frame checkpoint lokal sebelum render penuh; ambient + SFX orisinal tanpa BGM; batas aman bahasa (L-150).
- [ ] Reaksi cepat pakai `fps=2`; transkrip STT dicocokkan dengan frame + catatan user (jangan andalkan STT untuk teriakan/efek); komposisi 9:16 dicek (skala objek, ledakan tidak menutupi aksi, overlay teks tidak menabrak caption).
- [ ] Caption rekreasi tanpa badge nama karakter (`speaker` kosong); shot punchline tetap di TPV/kamera aksi dan aksi inti (mis. jet ketiga menabrak target) terlihat; karakter gelap seperti `char19` dicek kontrasnya terhadap latar/kokpit (L-160).

## 4t. QA varian klip rekreasi (L-161)
- [ ] Varian baru memakai komposisi & file terpisah (`Clip01Loot`), tidak mengubah scene klip lama; audio & kredit kreator asli tetap sama.
- [ ] Objek statis di peti boleh di-`add()` manual, tetapi objek yang menempel ke sendi rig bergerak (senapan di tangan) dirender `<primitive>` di scene root lalu ditransformasi dari `rig.waist.matrixWorld * localMatrix` (L-162; `rig.waist.add()` manual tidak ter-render). Cek visual rifle benar-benar terlihat & tangan menempel di grip/handguard.
- [ ] Karakter gelap (`char19`) terbaca di latar terang: cek ambient/hemisphere/directional + fill light; cek gedung runtuh/ledakan/asap terbaca.
- [ ] HUD/prompt tidak menutupi muka karakter; caption rekreasi tanpa badge nama; TPV menampilkan aksi inti + `char19` menoleh ke belakang saat gedung meledak.
- [ ] Jet/aksi kejut dipercepat (mis. `pow(raw,2.35)` mulai frame 146) + ledakan besar; UI battleroyale `ELIMINATED — JAMAR was killed by KAMIKAZE_JET` + health bar habis muncul sesaat setelah impact; material rifle kontras dengan badan `char19`.
- [ ] Ambient loop + one-shot SFX orisinal tanpa BGM; `npm run typecheck` + `npm run validate:dataset` lolos.
- [ ] Render lokal tidak menimpa concurrency ke 1 tanpa alasan: pakai default config `2` atau `--concurrency=2` (L-163); hanya turun ke 1 bila OOM.

## 5. Sebelum commit
- [ ] Docs terkait diperbarui (AGENTS.md, docs/04, docs/06, dataset).
- [ ] Temuan baru ditambahkan ke `docs/agent-dataset/lessons.jsonl` + `experiments.md` bila perlu.
- [ ] `out/` tidak ikut ter-stage (sudah di .gitignore).
- [ ] Commit message jelas; push ke `origin main` bila diminta.

## 4u. QA episode orisinal multi-job (`EP04`, L-164, L-165)
- [ ] VO gabungan dari beberapa job dirapikan urutannya sesuai naskah; `durationInFrames` = ceil(durasi VO × 30); caption = teks naskah (bukan ejaan STT) dan **kontigu** tanpa frame kosong/overlap; shot start dihitung dari caption.
- [ ] Pose MCU/close tidak memakai `think`/`facepalm`/`leanWall` bila menutupi wajah; karakter `char6` (poni mini) & `char19` (masker) dicek kontras dan jarak kamera (jangan close-up terlalu dekat).
- [ ] Env yang dipakai satu episode dibuat sekali di `useMemo` + di-dispose semua (`disposeEp02Group`); prop baru (neraca) masuk frame di shot yang dimaksud.
- [ ] Ambient loop tiap env (mean ≈ −36..−38 dB) + one-shot SFX orisinal tanpa BGM; semua file `public/sfx/ep04-*.wav` & VO ada; `npm run typecheck` + `npm run validate:dataset` lolos.

## 4v. QA rekreasi klip FPS squad (`Clip02`, L-166)
- [ ] `createSkyEnvironment()` Clip01 bila dipakai di peta panjang: naikkan `sky.root.position.y` (~11) agar awan rendah z -10..-26 tidak menutupi kamera gudang; cek frame shot gudang/langit tidak abu-abu polos.
- [ ] Kamera portrait tidak di belakang badan karakter sampai menutupi wajah/target; untuk MCU/close-up Kenz `lookAt.y≈1,62–1,68`, jarak fov cukup, kepala terlihat di bawah judul (top 152–350) dan air mata `tears:true` terbaca.
- [ ] Killfeed HUD durasi pendek (≤36f) tidak tumpang tindih dengan kill berikutnya; `SQUAD n KILLS` naik di frame yang sama dengan kill; muzzle flash/tracer/hit spark muncul di frame tembakan.
- [ ] Semua rig dimuat dengan map berbasis `key` (callback async), di-dispose; rifle tiap karakter di-`syncRifle` via `waist.matrixWorld` (L-162), `hidden` saat enemy `ko`.
- [ ] Caption Inggris tanpa badge nama, judul persisten "Bro was the target audience", kredit `Original audio by GAMEME`, audio asli dominan di atas ambient/SFX; `npm run typecheck` + `npm run validate:dataset` lolos; checkpoint lokal `--concurrency=2`.

