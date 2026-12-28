# Render Video Draft/Final di GitHub Actions

Laptop proyek ini (4 core, 7,6 GiB RAM) lambat untuk render video penuh, terutama 1080x1920. Karena itu:

- **Still frame / checkpoint / eksperimen cepat:** tetap **lokal** (`remotion still` atau `remotion render ... --frames=... --image-format=jpeg`). Tidak perlu CI.
- **Video draft/final penuh atau klip panjang:** jalankan di **GitHub Actions** lewat `.github/workflows/render.yml` (`workflow_dispatch`), lalu unduh artifact.

## Kenapa lebih cepat?

| Runner | Spesifikasi | Concurrency maks | Catatan |
| --- | --- | --- | --- |
| Laptop lokal | 4 core, 7,6 GiB RAM, software WebGL (`swangle`) | 2 (config repo) | EP02 draft 4630f ≈ 32 frame/menit (estimasi 2+ jam) |
| GH public `ubuntu-latest` | 4 vCPU, 16 GB RAM, 14 GB SSD | 4 | EP02 draft 4630f = **25 mnt 22 dtk** (~182 frame/menit) |
| GH private `ubuntu-latest` | 2 vCPU, 8 GB RAM, 14 GB SSD | 2 | Klip uji 180f draft = 106 dtk (~102 frame/menit) |

Laptop low-end tetap dipakai untuk checkpoint visual dan uji audio pendek. Untuk video penuh, GH Actions jauh lebih cepat dan tidak memanaskan laptop.

## Biaya & batas GitHub

- Repo **public**: runner standar (`ubuntu-latest`) gratis; kuota menit Actions tidak dibatasi.
- Repo **private**: kuota gratis GitHub Free ±2.000 menit/bulan (Linux 2-core, 1x), storage artifact gratis 500 MB.
- Batas satu job: **6 jam**. Workflow ini memakai `timeout-minutes: 350` (≈5 jam 50 menit) sebagai pengaman.
- Artifact disimpan **14 hari** (`retention-days: 14`); unduh segera setelah selesai. `out/` tetap gitignored, jangan commit video hasil render.
- Runner besar (lebih dari 4 core) hanya untuk organisasi Team/Enterprise; tidak dipakai di repo ini.

## Prasyarat

1. `.github/workflows/render.yml` sudah ter-push ke branch default (`main`). `workflow_dispatch` hanya membaca workflow dari branch default.
2. `gh` CLI sudah login (`gh auth status`).
3. `package-lock.json` ada di repo; workflow menjalankan `npm ci` (Node 24, cache npm).
4. Repo public bila ingin runner 4-core. Jika private, wajib pakai `concurrency=2` (Remotion error bila concurrency melebihi jumlah core yang terdeteksi).

## Input workflow

| Input | Nilai | Default | Arti |
| --- | --- | --- | --- |
| `composition` | ID komposisi Remotion | `EP02` | Contoh: `EP02`, `ShortScene`, `LabAction` |
| `mode` | `draft` / `final` | `draft` | `draft` = `--scale=0.5 --crf=28` (540x960); `final` = `--scale=1 --crf=23` (1080x1920) |
| `frames` | rentang opsional, mis. `0-179` | kosong | Kosong = render penuh; diisi = klip parsial, file output `*-clip.mp4` |
| `concurrency` | angka | `4` | Tab Chromium; public 4-core max 4, private 2-core max 2 |

## Perintah praktis

```sh
# Draft penuh EP02 di runner public 4-core
gh workflow run render.yml -f composition=EP02 -f mode=draft -f concurrency=4

# Final 1080x1920 (WAJIB setelah approval user)
gh workflow run render.yml -f composition=EP02 -f mode=final -f concurrency=4

# Klip parsial (mis. 180 frame pertama untuk uji audio/visual)
gh workflow run render.yml -f composition=EP02 -f mode=draft -f frames=0-179 -f concurrency=4

# Lihat run terbaru dan tunggu selesai
gh run list --workflow render.yml --limit 3
gh run watch <RUN_ID>

# Jika gagal, cek log langkah Render
gh run view <RUN_ID> --log | tail -80

# Unduh artifact (nama artifact = <COMPOSITION>-<MODE>, mis. EP02-draft)
gh run download <RUN_ID> -n EP02-draft -D out/gh-ep02-draft
find out/gh-ep02-draft -name '*.mp4'

# Verifikasi wajib setelah unduh
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate \
  -of default=noprint_wrappers=1 <FILE.mp4>
ffmpeg -hide_banner -i <FILE.mp4> -af volumedetect -f null - 2>&1 | grep -E 'mean_volume|max_volume'
```

## Alur kerja yang disarankan

1. **Lokal:** revisi shot, render checkpoint `--frames=... --image-format=jpeg --scale=0.5`, buat contact sheet, inspeksi visual.
2. **Lokal:** uji audio klip pendek (mis. `--frames=2080-2260 --scale=0.25`) + `ffmpeg volumedetect`; pastikan VO dominan dan ambient/SFX masuk.
3. **Push** perubahan ke `main` (atau branch yang diinginkan lalu sesuaikan; `workflow_dispatch` membaca workflow dari default branch).
4. **GH Actions:** jalankan draft penuh, tunggu, unduh artifact, cek `ffprobe` + `volumedetect` + sampel frame/contact sheet.
5. **Final 1080x1920 hanya setelah user menyetujui draft.** Jangan render final tanpa izin eksplisit.
6. Catat hasil (durasi workflow, ukuran file, temuan) di `docs/agent-dataset/`.

## Troubleshooting

- **Remotion menolak concurrency:** pesan seperti `You requested 4 threads but only 2 cores are available`. Turunkan `concurrency` ke 2 (private) atau 4 (public).
- **Run tidak muncul / workflow tidak bisa dipanggil:** pastikan `.github/workflows/render.yml` sudah ada di branch default dan sudah di-push.
- **Artifact tidak ditemukan:** cek nama artifact di halaman run; nama selalu `<composition>-<mode>`. Ingat path file di dalam artifact bisa bersarang (`EP02-draft/EP02-draft.mp4`).
- **Render terlalu lama/timeout:** batas job 6 jam; workflow timeout 350 menit. Pecah dengan `frames=...` atau kurangi beban scene (jumlah karakter/light/post-processing) sebelum final.
- **Audio hilang di video:** pastikan file WAV/MP3 ada di `public/` dan ter-commit; `npm ci` di runner hanya mengambil file repo.
- **Laptop tetap dipakai untuk still:** `remotion still`/batch frame tidak perlu GH dan hasilnya bisa langsung dilihat.

## Benchmark tercatat

- **2026-12-28/29 EP02 draft 4630f (540x960, crf 28, concurrency 4, public runner):** Render step 25 mnt 22 dtk; total watch ±25,7 mnt; artifact 14 MB (14.665.182 byte); 154,35 dtk; H.264 + AAC 48 kHz stereo; `mean_volume −28,5 dB`, `max_volume −4,5 dB`.
- **EP02 klip uji 180f draft (private runner, concurrency 2):** 106 dtk (~102 frame/menit), output 6,016 dtk valid.
- **Lokal (sebelum dihentikan):** EP02 draft 1283/4630 frame setelah ±40 mnt (~32 frame/menit), estimasi sisa 2 jam 13 mnt.
