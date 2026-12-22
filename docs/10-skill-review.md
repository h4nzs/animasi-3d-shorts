# Review Skill & Memori Agen

Catatan sesi 09 (23 Des 2026): hasil review semua skill di `.agents/skills`, skill
tambahan yang dipasang, aturan proyek yang mengalahkan default skill, dan teknik
yang layak dipinjam untuk episode berikutnya.

> **Ringkas:** skill gaya animasi lokal dipakai sebagai **referensi arah/storyboard**,
> bukan dijalankan mentah (pipeline-nya HyperFrames/GSAP/Playwright, bukan Remotion).
> Panduan teknis resmi sekarang tersedia untuk **Remotion 4.0.551** (14 skill) dan
> **Three.js r188** (6 skill), plus referensi **ffmpeg** dan **video-design**.
> Memori proyek untuk agen ada di `skills/animasi-3d-shorts/SKILL.md`.

---

## 1. Peta skill gaya animasi lokal (`.agents/skills`)

Sumber: [artemnovitckii/claude-animation-skills](https://github.com/artemnovitckii/claude-animation-skills)
(MIT, v1.2.0, ~15 gaya / 16 folder karena `zach-3d-films` alias `zach-d-films`).
Semuanya berupa `SKILL.md` + `build.py` + `template.html` (kecuali `stick-figure` dan
`zach-d-films` yang memakai engine sendiri). Output 1080x1920 30 fps, tanpa audio
(kecuali dua skill explainer), dirender via HyperFrames + headless Chrome.

| Skill | Inti / gaya | Relevansi | Yang bisa dipakai di proyek ini |
| --- | --- | --- | --- |
| `anthropic` | Launch film "locked horizon": satu garis horizon tetap di piksel yang sama, dunia berganti hard-cut, traveler kecil berjalan, judul serif di kurva; dunia GLSL prosedural (8 world) + film grain | **Tinggi** (arah visual) | Prinsip **satu ide membesar tiap cut**, cut makin cepat, judul 1–3 kata, cek still per dunia. Bisa diadaptasi jadi hook match-cut 3–4 "dunia" (kantor → kamar → kafe → gang) atau judul di atas kurva dengan `interpolate`. Jangan bawa film grain berat ke Remotion low-end. |
| `vox` | Paper-collage editorial: meja, peta kertas lipat, cut-out halftone, batas gunting putih, bayangan lembut, benang merah, label strip, judul serif + highlighter swipe | **Tinggi** (format explainer) | Format "satu pertanyaan + alasan fisik mengejutkan" (contoh: kenapa pesawat menghindari Tibet). Bisa ditiru dengan CSS/SVG/R3F low-poly: headline 2 baris, highlighter swipe, label angka yang sudah diverifikasi. Tidak perlu aset peta besar; cukup satu meja/kertas prosedural. |
| `low-poly` | PS1/N64: render 360x640 lalu nearest-neighbor 3x, vertex snapping + dithering, tekstur 16–64 px, lensa lebar dekat subjek, caption kuning kecil | Sedang | Estetika retro untuk **episode spesial** (bukan default): bisa ditiru dengan render scale kecil/NearestFilter + palet terbatas, tanpa shader berat. Pelajaran: subjek dekat kamera, caption kecil lower-third. |
| `ps2` | Game PS2: kota malam basah, neon, fog tebal, interlace, HUD radar/wanted stars/prompt, judul emas | Sedang | **Struktur HUD game** (radar, bintang, tombol) dan disiplin `pose(t)` murni fungsi waktu. Jangan aktifkan fog/interlace/reflection berat di laptop ini; tiru HUD dengan elemen 2D Remotion. |
| `sims` | Life-sim 2004: rumah potong dinding, wallpaper garis, kristal di kepala, need bar biru, pop-up pesan | Sedang | **Cutaway room** (dinding belakang rendah) dan **HUD need bar/pop-up** untuk skit "my life as a game". Bisa dibuat dari environment `cozyRoom`/`cafe` + overlay React. |
| `roblox` | Blocky game world: wajah sederhana, ruangan terang, 3 caption 1–2 kata, punchline slams in; kit pose & scene | Sedang | Kit pose (stand/sit/run/hop/leap/crouch/land/cheer/yell/panic/point/balance/flail/shrug) sebagai **inspirasi pose baru**; sudah banyak tercakup di `hero.ts` (L-090). Gaya visual tetap skin orisinal, bukan meniru Roblox. |
| `minecraft` | Voxel cottage build sendiri block-by-block (~165 blok jatuh bounce), asap, jendela menyala, kata pixel | **Tinggi** (sudah dekat) | Teknik **build-by-block** dan prinsip "posisi/skala tiap blok fungsi waktu saja" cocok dengan `world.ts`/`hero.ts`. Kandidat: intro berbentuk voxel/"rumah dirakit" untuk episode voxel. Tetap pakai tekstur prosedural orisinal. |
| `kurzgesagt` | Flat-vector space, 7 planet ke skala, lit satu sisi + glow, tag bulat, caption putih | Sedang | Format **explainer fakta** dengan satu pertanyaan + tag jawaban; verifikasi angka wajib. Bisa jadi format spin-off 2D/3Dflat jika ingin konten edukasi. |
| `stick-figure` | Explainer 9:16 30–45 dtk, stick people, whip transitions, caption 1–2 kata, VO + SFX + word timing (Kokoro/Parakeet) | Sedang (pipeline) | Template naskah "what if — belief — But — contoh — mekanisme — payoff", ritme shot 2–4 dtk, caption Poppins Bold, safe area x100–980 / y220–1500. Pipeline TTS-nya tidak dipakai (proyek pakai Google AI Studio). |
| `zach-d-films` / `zach-3d-films` | 3D cartoon what-if, slow-mo impact, red force ripple, whip cuts, caption 1–3 kata; engine rig/orientasi + IK | Sedang | Struktur naskah dan rig pose (bagian tubuh lebih lengkap), ide **red ripple overlay** untuk impact. Efek DOF/bloom/grade-nya **tidak** dipakai karena berat. |
| `map-route` | Peta 3D putih, rute menggambar sendiri, kamera mengikuti, pin jatuh, kartu ETA | Sedang | Format **perjalanan A→B** (mis. "dari kasur ke meja kerja") dengan kurva interpolasi dan kartu ETA. Bisa dibuat di Remotion 2D/SVG atau 3D ringan; satu rute, satu pin. |
| `breakdown` | Exploded view ponsel 6 layer, garis leader + label bernomor di kolom kanan | Sedang | Format **teardown** (mis. "isi tas kerja"; "4 lapis alasan telat") dengan maksimal 6 label pendek. Bisa 2D/SVG + animasi layer terpisah. |
| `graph` | Satu garis menggambar sendiri + angka besar menghitung naik, label noun polos, data asli | Rendah–Sedang | Format statistik/edukasi; aturan **jangan karang data**, satu angka satu garis. Mudah dibuat di Remotion dengan `interpolate`. |
| `dan-koe` | Line art hitam-putih, satu titik tumbuh jadi pohon bercabang, tips menyala, 1–2 baris lowercase | Rendah | Format kontemplatif/habit; bisa 2D SVG jika ingin konten motivasi. Tidak cocok dengan karakter voxel kecuali sebagai segmen cutaway. |
| `minimalistic-graphics` | Tangga hairline, titik putih melompat, orbit di puncak, 2 baris lowercase | Rendah | Segmen transisi/minimalis; prinsip "satu objek bergerak, satu kalimat" berguna untuk caption. |

**Cara pakai yang benar:** panggil skill lewat `skill` tool atau baca
`.agents/skills/<nama>/SKILL.md` untuk arah, proporsi, ritme, dan taste. **Jangan**
menjalankan `build.py` atau `install.sh` di proyek ini: itu akan meminta/menarik
HyperFrames, GSAP, Playwright, model suara (~1 GB), dan tidak menghasilkan komposisi
Remotion.

---

## 2. Skill tambahan yang dipasang

| Sumber | Skill terpasang | Versi / target | Alasan |
| --- | --- | --- | --- |
| [remotion-dev/skills](https://github.com/remotion-dev/skills) (resmi) | 14: `remotion-best-practices` (router), `remotion-create`, `remotion-markup`, `remotion-render`, `remotion-captions`, `remotion-docs`, `remotion-elements`, `remotion-interactivity`, `remotion-license`, `remotion-maps`, `remotion-multimedia`, `remotion-saas`, `remotion-studio`, `remotion-upgrade` | 4.0.551 (cocok dengan paket proyek) | Panduan API/komposisi/render/caption terkini; router resmi mendukung OpenCode |
| [cloudai-x/threejs-skills](https://github.com/CloudAI-X/threejs-skills) (MIT) | 6: `threejs-performance`, `threejs-lighting`, `threejs-shaders`, `threejs-animation`, `threejs-react-three-fiber`, `threejs-fundamentals` | r188 (cocok dengan `three ^0.188.0`) | Optimasi memori/draw call, praktik R3F disposal, lighting hemat, shader, rig |
| [digitalsamba/agent-video-toolkit](https://github.com/digitalsamba/agent-video-toolkit) (MIT) | 2: `ffmpeg`, `video-design` | commit repo saat instalasi | Perintah ffmpeg siap pakai & aturan desain video 9:16/critique contact sheet |

**Cara instal yang sudah dilakukan:**
```sh
npx remotion skills add
npx -y skills add cloudai-x/threejs-skills -p -y \
  --skill threejs-performance --skill threejs-lighting --skill threejs-shaders \
  --skill threejs-animation --skill threejs-react-three-fiber --skill threejs-fundamentals
npx -y skills add digitalsamba/agent-video-toolkit -p -y --skill ffmpeg --skill video-design
```
Hasilnya di-copy ke `.agents/skills/<nama>` (folder ini gitignored) dan dicatat di
`skills-lock.json` (22 entri; belum di-commit). Nama skill official Remotion mengikuti
versi paket; `remotion-best-practices` adalah router, referensinya ada di
`.agents/skills/remotion-best-practices/remotion-*/REFERENCE.md` (bukan di
`.agents/skills/remotion-markup/REFERENCE.md`).

Catatan keamanan/kelengkapan:
- Repo official Remotion & Three.js: audit `Safe`, 0 alert.
- `ffmpeg` dan `video-design`: scanner Snyk memberi flag (Critical/Medium), tetapi
  isinya hanya Markdown tanpa skrip/executable. `video-design` merujuk `tools/qc.py`,
  `tools/contact_sheet.py`, dan `.claude/skills/remotion/motion-craft.md` yang **tidak
  ikut terpasang** — pakai prinsipnya saja, jangan jalankan path yang hilang.
- `video-toolkit` di repo digitalsamba dilewati karena YAML-nya rusak (dan tidak
  diperlukan). Skill `remotion-best-practices` dari digitalsamba tidak dipasang agar
  tidak bentrok dengan router resmi.

### Yang diambil dari skill resmi
- **Remotion:** `remotion-markup/3d.md` menegaskan aturan yang sudah kita pakai:
  `<ThreeCanvas width height>`, animasi wajib dari `useCurrentFrame()`,
  `useFrame()` dilarang, `<Sequence layout="none">` di dalam canvas. Referensi lain:
  `remotion-markup/timing.md`, `parameters.md`, `sequencing.md`, `audio.md`,
  `motion-blur.md` (hindari yang berat), `remotion-create/REFERENCE.md`,
  `remotion-render/REFERENCE.md`, `remotion-captions/REFERENCE.md`.
  **Override proyek:** jangan buka `npx remotion studio` lama-lama di laptop low-end
  kecuali diminta; jangan tambah paket (`@remotion/transitions`, `motion-blur`, dll)
  tanpa izin; jangan tambah CSS transition/keyframes.
- **Three.js:** `threejs-performance` — baca `renderer.info` **setelah** render,
  shadow map menambah draw call, transparan + `DoubleSide` menggambar dua kali,
  merge/instancing untuk objek statis, `material.dispose()` tidak membuang texture,
  `Object3D.dispose()` tidak traverse. `threejs-react-three-fiber` — fiber hanya
  auto-dispose resource yang dibuat lewat JSX; **`<primitive>` dan prop yang
  dioper tidak pernah di-dispose otomatis**, jadi traverse sendiri (sesuai pola
  `disposeGroup` proyek). `threejs-shaders` — target r188, pakai `#include
  <tonemapping_fragment>`/`<colorspace_fragment>` bila menulis `ShaderMaterial`.
  **Override proyek:** `useFrame` tetap dilarang (animasi dari frame), tanpa shadow
  map/post-processing, `Timer` tidak dipakai untuk animasi, dan `compileAsync`
  hanya jika perlu.
- **video-design (prinsip):** 2–4 act; warna latar berganti saat narasi berubah
  (hard cut, bukan cross-fade); **satu aksen data**; tanpa gradient/glow/bayangan
  dekoratif; satu hal dominan per scene; skala tipe 1080p: display 200–260, figure
  112–132, title 64–72, label 32–36, note 28, floor HP 28 px; judul maks 2 baris
  dipatahkan manual; grafik flat ≤15%; transisi hard cut/wipe. Untuk caption
  proyek tetap ikuti `Captions.tsx` dan riset `docs/07`/`docs/08`.
- **ffmpeg:** resize/compress/extract audio/trim/speed/concat, `-movflags faststart`,
  `-pix_fmt yuv420p`, dimensi genap; contact sheet `hstack`/`vstack` sudah dipakai
  di lab (`out/lab/sheet-*.jpg`).

---

## 3. Aturan proyek mengalahkan skill

1. **Deterministik 100%** dari `useCurrentFrame()`; RNG ber-seed hanya saat setup.
2. **Dilarang** `useFrame()`, `Math.random()`, `Date.now()`, CSS keyframes/transitions.
3. **Hemat resource:** tanpa shadow map berat, blur, box-shadow besar, DOF/bloom,
   post-processing, motion-blur berat. `gl={{ antialias:false, powerPreference:'low-power' }}`.
4. **Dispose manual** untuk semua primitive/group (`geometry`, `material`, `material.map`,
   texture uniform), dan texture loader selalu `delayRender`/`continueRender`/`cancelRender`.
5. **Hak cipta:** karakter hanya 4 skin orisinal + tekstur prosedural; nama gaya
   PS2/Sims/Roblox/Minecraft/Kurzgesagt/Anthropic/Vox adalah referensi look, bukan
   izin menyalin aset/logo/karakter/musik.
6. **Tidak install paket/ubah sistem/commit/push** tanpa izin eksplisit.

---

## 4. Teknik yang layak dicoba berikutnya (backlog)

| Ide dari skill | Adaptasi Remotion + R3F hemat | Status |
| --- | --- | --- |
| Locked-horizon match cut (`anthropic`) | 3–4 "dunia" (kantor/kamar/kafe/gang) dengan garis horizon/lantai tetap di layar, hard cut makin cepat, judul 2–4 kata di kurva | Kandidat hook episode baru |
| Paper-collage explainer (`vox`) | Satu meja + kertas prosedural, headline 2 baris, highlighter swipe, label angka terverifikasi | Kandidat episode edukasi pendek |
| Build-by-block (`minecraft`) | Rakit voxel/prop per blok dari frame; posisi/skala fungsi waktu; sudah dekat dengan `world.ts` | Kandidat intro/outro |
| Cutaway room + HUD (`sims`) | `cozyRoom`/`cafe` + dinding belakang rendah + overlay need bar/pop-up React | Kandidat skit "POV: hidup sebagai game" |
| Exploded view (`breakdown`) | 4–6 layer 2D/3D berpisah, leader line + label pendek | Kandidat format teardown |
| Route map (`map-route`) | Rute SVG/3D ringan menggambar sendiri, kamera ikut, kartu ETA | Kandidat konten perjalanan/relatable |
| One-number graph (`graph`) | Garis `strokeDashoffset` + angka `interpolate`, data asli | Kandidat statistik/edukasi |
| HUD game (`ps2`) / pose kit (`roblox`) | Overlay HUD 2D; tambah pose yang belum ada (mis. shrug, crouch, balance) di `hero.ts` | Kandidat episode game |
| Script explainer (`stick-figure`/`zach-d-films`) | Template "what if → keyakinan umum → But → contoh → mekanisme → payoff", shot 2–4 dtk, VO <30 dtk | Sudah sejalan `docs/07`/`docs/08` |

Belum ada yang diimplementasikan di sesi 09; catat di `experiments.md` saat dicoba.

---

## 5. Memori agen & perawatan

- **Skill memori proyek:** `skills/animasi-3d-shorts/SKILL.md` (di-track git) +
  symlink `.agents/skills/animasi-3d-shorts -> ../../skills/animasi-3d-shorts`
  (lokal, gitignored). Jika symlink hilang di mesin baru:
  ```sh
  ln -sfn ../../skills/animasi-3d-shorts .agents/skills/animasi-3d-shorts
  ```
- **Urutan baca agen baru** ada di section 1 skill tersebut; `AGENTS.md` juga
  menautkan skill + dokumen ini.
- **Update skill:** `npx remotion skills update` (Remotion) dan `npx skills update`
  (Three.js/ffmpeg/video-design). Setelah update, cek ulang `docs/10` bila ada
  perubahan referensi.
- **Menambah skill baru:** cari dengan `npx skills find <query>`; verifikasi sumber
  resmi/terpercaya, jumlah install, lisensi, dan baca isi `SKILL.md` sebelum dipakai;
  pilih `-p` (proyek) atau `-g` (global); jangan pasang skill yang YAML-nya rusak
  atau bentrok nama; catat di `docs/10`, `lessons.jsonl`, dan `experiments.md`.

## 6. Sumber

- https://github.com/artemnovitckii/claude-animation-skills (MIT, v1.2.0)
- https://github.com/remotion-dev/skills (resmi, versi 4.0.551)
- https://github.com/CloudAI-X/threejs-skills (MIT, target r188)
- https://github.com/digitalsamba/agent-video-toolkit (MIT)
- https://skills.sh/ (katalog `npx skills find`)
