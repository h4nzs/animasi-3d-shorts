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

## 5. Sebelum commit
- [ ] Docs terkait diperbarui (AGENTS.md, docs/04, docs/06, dataset).
- [ ] Temuan baru ditambahkan ke `docs/agent-dataset/lessons.jsonl` + `experiments.md` bila perlu.
- [ ] `out/` tidak ikut ter-stage (sudah di .gitignore).
- [ ] Commit message jelas; push ke `origin main` bila diminta.
