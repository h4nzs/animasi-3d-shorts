# Storytelling, Hooks, Pacing & Kamera 9:16

Sekitar **65% penonton pergi dalam 3 detik pertama**. Jangan pernah membuka video dengan salam ("Halo guys"), intro logo, atau kalimat basa-basi.

## Edukasi vs Meme / Komedi Random
| Elemen | Edukasi / Explainer (15-60s+) | Meme / Komedi / Skit (7-35s) |
| --- | --- | --- |
| **Hook (0-3s)** | Tampilkan hasil akhir atau klaim mengejutkan + teks besar di frame 1. | *Visual whiplash*: langsung di tengah aksi atau ekspresi konyol karakter. |
| **Struktur** | *Linear Build* atau *Before-After-Bridge*. Beri 1 fakta cepat di 10s pertama & pengait ulang di ~15s / ~30s. | *Setup -> Eskalasi -> Twist / Punchline*. Jangan buat twist yang butuh penjelasan. |
| **Pacing** | Ganti sudut kamera / zoom / pop-up setiap **1,5-3 detik**. | Potongan cepat + SFX keras tepat di beat lelucon. |
| **Panjang Naskah** | ~80% kapasitas bicara (60-90 kata untuk 20-30s) agar SFX & jeda bernapas. | Caption maks **~3 kata/detik**, tiap frasa tampil min 1 detik. |
| **Penutup** | Hard cut atau CTA singkat di caption (median viral 3D Claude di X: **26s**). | Putus tepat di punchline (tanpa outro) atau sambung ke frame 0 (**seamless loop**). |

## Mekanika Seamless Loop (Kejar Replay >100%)
- Paling efektif di durasi **20-25 detik** (maks 35 detik).
- **Jembatan kalimat:** akhiri video dengan potongan kalimat yang langsung menyambung ke kalimat pembuka (*"...dan itulah alasan kenapa..."* -> *"jangan pernah pencet tombol merah!"*).
- **Match frame:** samakan posisi kamera, target, FOV, dan pose karakter frame terakhir dengan frame `0`.
- Pindahkan CTA ("Follow / Part 2?") ke **caption deskripsi**, bukan di dalam badan video.

## Preset Kamera (`src/assets/camera.ts`)
- `hook-push-in`: 0-2s, *low-angle* maju cepat ke karakter utama.
- `wide-lineup`: menampilkan 4 karakter sekaligus dengan lega.
- `two-shot`: dialog 2 karakter agak menyamping.
- `closeup`: fokus ekspresi wajah saat bicara / menjelaskan.
- `punch-in`: snap zoom cepat + *dutch tilt* -4 derajat untuk kaget / punchline.
- `reveal-pullback`: mundur halus menampilkan dunia voxel sebagai penutup.

## Hook, Humor & Gaya Gen Z (ringkas — riset lengkap di `docs/07-riset-konten-hooks-genz.md`)
- **Hook <3 detik:** frame 0 langsung aksi/ekspresi ekstrem; kata pertama VO <0,5 dtk; inti premis <3 dtk; tanpa logo/salam/establishing netral. Hook total boleh 3–5 dtk.
- **7 formula hook:** larangan ("JANGAN PENCET ITU!"), pertanyaan bodoh, pernyataan absurd, mid-action, POV relatable, setup-subvert, open loop.
- **Humor Gen Z:** absurd/surreal, deadpan, relatable + exaggeration, meta/self-aware. Pakai rule of three (normal → ulang → subversi), misdirection, eskalasi, cutaway reaksi, callback; jangan ulang 4–5x tanpa payoff.
- **Kontras karakter:** Rian lelah/pasrah, Kenz datar, Kairo overreact, Kasya malu polos.
- **Spontan terencana:** bloopers, fourth wall, fake glitch, jeda kikuk, lowercase — tetap deterministik.
- **Pacing:** 5–7 perubahan visual per 10 dtk; pattern interrupt tiap 3–5 dtk; hold payoff 3–4 dtk; jeda setelah punchline 0,3–0,8 dtk; buang dead air >0,3 dtk.
- **Narasi non-baku:** kalimat 3–8 kata, filler "eh/kayak/kan/lah/kok/jir", self-interrupt, tag TTS ekspresif, slang Indonesia 2026 secukupnya (1–2 per 10 dtk).
- **Dialog santai, sindiran & kata kasar:** karakter boleh saling sindir, roast, sarkasme, dan memakai kata kasar ringan–sedang (mis. *anjir, sial, bangsat, tolol, goblok*; EN: *damn, crap, shit, idiot*) sesuai kepribadian & momen agar tidak kaku dan terasa hidup. Jangan menumpuk umpatan tanpa alasan; batas aman: tanpa slur/SARA, pelecehan, ancaman nyata, atau eksplisit seksual (detail: `docs/04`).
- **Caption = konten utama** (62–85% ditonton mute): 2–5 kata, lowercase, 60–90px, aman dari UI, word-level 18–28 CPS, struktur 3C.
- **Audio/SFX:** 1 SFX per beat penting, 0,2–0,5 dtk setelah beat; utamakan VO + SFX original/royalty-free.
- **Loop/seri:** sambungkan akhir ke awal atau tutup dengan payoff + pertanyaan baru ("PART 2?"); CTA di caption/komentar dipin.
- **Template 20 dtk:** hook 0–45f, premis 45–150f, eskalasi 150–270f, eskalasi 2 270–390f, twist 390–510f, payoff/tag 510–600f.

## Varian Bahasa Inggris & Audiens Global (ringkas — lengkap di `docs/08-riset-konten-english-global.md`)
- **Visual dulu, bahasa kemudian:** jadikan pose/ekspresi/kontras karakter bahasa-agnostik; simpan teks/VO per locale (`en`/`id`) dan render varian terpisah.
- **Inggris global sederhana:** kalimat pendek, low-context, tanpa pun/idiom lokal; situasi universal (kantor, deadline, kopi, grup chat, tombol terlarang).
- **Hook Inggris <3 dtk:** tambah formula contrarian ("Bantah keyakinan umum") dan result-first; 2 detik pertama paling berat.
- **Register:** AS direct/ekspresif, UK dry/deadpan/ironis; pilih satu per episode, konsisten dengan aksen TTS. "Unc humour" 2026 lucu untuk sketsa kantor.
- **Slang Inggris secukupnya:** no cap, delulu, aura, rizz, sus, NPC, cooked, W/L, crash out, not me, it's giving, ate, slay, deadass — 1–2 per 10 dtk; hormati asal AAVE/ballroom; brainrot ("6-7", "skibidi") hanya easter egg sadar.
- **Caption Inggris:** 2–5 kata, 1–2 baris <40 karakter, karaoke word-level, baris frame 0 = ucapan; caption juga berfungsi sebagai subtitle non-native.
- **TTS Inggris:** teks verbatim; mood di Style (`deadpan, flat, low energy`), tag reaksi inline (`<sigh>`, `<gasp>`, `<short pause>`) di dalam kalimat bermakna; multi-speaker 4 karakter; General American default, British dry untuk Kenz.
- **POV/skit** terbukti lintas audiens (Virlo 2026); **rilis global:** metadata Inggris, 3–5 hashtag, cover 2–4 kata, ukur metrik per wilayah, A/B en vs id.

## Aturan Kamera Vertikal 9:16 (Reels/Shorts/TikTok)
Rangkuman riset framing vertikal (lihat `docs/agent-dataset/lessons.jsonl` L-041/L-042):
- **Subjek mengisi 60–75% tinggi frame.** Utamakan medium/medium-close (duduk: lutut/pinggang ke atas; berdiri: lutut ke atas); full body hanya jika perlu. Hindari wide shot jauh yang statis lama.
- **Mata subjek di sekitar sepertiga atas** (rule of thirds vertikal); sisakan **bottom 20–25%** untuk UI/caption dan **tepi kanan ~15%** untuk tombol platform.
- **Satu subjek utama per shot.** Karakter lain boleh muncul di tepi sebagai foreground/konteks (OTS) asal tidak menutupi target.
- **Angle:** eye-level untuk dialog/kehangatan; low-angle ringan (+ tinggi karakter) untuk kaget/dominasi; high-angle untuk kerapuhan.
- **Transisi:** animasi in-out (push-in/pullback) cukup **sekali di awal (establishing)** dan **sekali di akhir (reveal)**. Antar zoom karakter gunakan **hard cut** langsung ke framing karakter berikutnya + dorongan linear sangat halus (4–5% sepanjang shot) — jangan reset ke wide lalu zoom-in ulang tiap karakter karena terasa repetitif.
- **Kontinuitas:** jaga 180° rule/eyeline; cut on action; shot-reverse-shot untuk dialog.
- **Durasi shot:** 1,5–3 detik per karakter agar ritme cepat; pullback akhir ~3 detik lalu hold singkat wide semua karakter.
- Referensi: trendo.studio/blog/vertical-video-framing-guide, toneproduction.net/shooting-vertical-video-framing-9-16, vibbit.ai/blog/vertical-video-guide, canon.com.au (6 essential tips vertical), filmandlearning.com/camera-angles-in-film, ltx.io/blog/film-editing-techniques.

## Zona Aman Caption 1080x1920 (`src/components/Captions.tsx`)
- `left: 72px`, `right: 150px` (bebas tombol Like/Comment/Share/Save).
- `bottom: 360px` (bebas deskripsi, nama akun, audio bar, dan seek bar).
- `top: 250px` jika memakai `placement="top"`.
