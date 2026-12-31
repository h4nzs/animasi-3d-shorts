# Panduan Voiceover — Google AI Studio Speech Playground (Gemini 3.8 Flash TTS)

URL resmi: `https://aistudio.google.com/learn/text-to-speech`
*(Jika muncul HTTP 403 di web gratis, cek `aistudio.google.com/verify-account` atau buka tab bersih tanpa VPN/ad-blocker.)*

## Aturan Emas Gemini 3.8 TTS (WAJIB)
1. **Kolom Teks/Transkrip dibaca *verbatim* (kata demi kata)!**
   Jangan pernah menulis arahan seperti `(berbisik gugup)` atau `Ucapkan dengan ceria:` di dalam teks naskah, karena Gemini **akan membacakannya keras-keras sebagai dialog**.
2. **Arahkan gaya bicara di kolom *Delivery / Style*** (bukan di transkrip).
   Contoh arah gaya dalam Bahasa Inggris (paling konsisten diikuti model):
   - `"Energetic, playful Indonesian storyteller, fast pacing"`
   - `"Panicked, paranoid whisper, speaking rapidly"`
   - `"Ecstatic, breathless disbelief, joyful vocal smile"`
   - `"Utterly defeated, flat monotone, zero energy"`
   - `"Terrified, trembling voice, backing away in fear"`
   - `"Deadpan sarcastic narrator trying not to laugh"`
   - `"Dry, deadpan, mocking, low-energy roast"`
   - `"Annoyed, sharp, sardonic, fast comedic jab"`
   - `"Smug, playful, teasing with a sarcastic smile"`
   Contoh dialog santai/roast tetap ditulis verbatim di transkrip (boleh memakai sindiran dan kata kasar ringan–sedang sesuai karakter; jangan disensor aneh di teks TTS agar pengucapan natural, lalu caption disamakan dengan transkrip).
3. **Tag ekspresi vokal inline wajib memakai kurung sudut `<...>` dalam Bahasa Inggris** (tetap berfungsi di naskah Bahasa Indonesia!):
   - Tawa & reaksi: `<laugh>`, `<chuckle>`, `<gasp>`, `<sigh>`, `<argh>`, `<cheer>`, `<shout>`
   - Napas & tekstur alami: `<breath>`, `<pant>`, `<cough>`, `<throat-clearing>`
   - Jeda waktu nyata: `<short pause>`, `<long pause>` (`<long pause>` menghasilkan hening nyata sekitar **2,1–2,5 detik**)
4. **Listener Backchanneling (khusus dialog 2 karakter):**
   Sisipkan `|uh-huh|`, `|wait|`, `|yeah|` di dalam kalimat Pembicara A agar Pembicara B menyelipkan reaksi bersamaan di latar belakang tanpa memotong kalimat.
5. **Batas 2 Pembicara per Job:**
   Satu kali generate multi-speaker hanya mendukung **maksimal 2 karakter**. Karena proyek ini punya **4 karakter**, tetapkan suara *prebuilt* (mis. dari daftar 30 suara studio seperti `Aoede`, `Puck`, `Charon`, `Fenrir`, `Kore`, `Callirrhoe`, `Leda`, `Despina`, `Sadachbia` atau Extended Voice Library) lalu generate per pasang karakter (Job 1: Kenz & Kasya, Job 2: Kairo & Rian) dan gabungkan di Remotion dengan `<Sequence from={...}><Audio ... /></Sequence>`.
6. **Model:** Pilih **`gemini-3.8-flash-tts`** untuk akting komedi/dialog ekspresif; gunakan `gemini-3.8-flash-lite-tts` hanya untuk narasi datar bervolume tinggi.

## Format Output VO yang Wajib Diberikan AI Agent
Setiap kali membuat atau menyempurnakan naskah episode, agent **wajib** memberikan blok copy-paste siap pakai untuk Google AI Studio Speech Playground dengan format berikut:

### Contoh Template Output Siap Copy-Paste (Ep01)
**Job 1 — Speaker Setup (2 Pembicara):**
- `Kasya` (Voice: `Puck` | Style: `Panicked, fast-paced, comedic urgency`)
- `Kenz` (Voice: `Charon` | Style: `Calm, casual, slightly teasing`)

**Transcript (salin persis ke kotak Text):**
```text
Kasya: Eh eh eh! <gasp> Jangan pencet tombol merah itu! <short pause> Serius, jangan!
Kenz: <chuckle> Emang kenapa sih? |wait| Aman kali, paling cuma bunyi doang.
```

**Job 2 — Speaker Setup (1-2 Pembicara):**
- `Rian` (Voice: `Fenrir` | Style: `Shocked, loud comedic disbelief`)
- `Kairo` (Voice: `Aoede` | Style: `Amused, smug, playful laugh`)

**Transcript (salin persis ke kotak Text):**
```text
Rian: <gasp> LOH! <shout> KOK MELEDAK?!
Kairo: <laugh> <short pause> Udah dibilangin juga!
```

## Tips Praktis
- Letakkan tag `<...>` di antara kalimat atau tepat sebelum kata penekanan agar jarang terbaca sebagai kata.
- Tulis ejaan nama unik sesuai cara membacanya (phonetic spelling).
- Seluruh output Gemini TTS otomatis membawa watermark audio SynthID.
- Setelah audio diunduh, taruh di `public/voiceover.mp3` (atau per file), lalu isi `audioFile` di `src/episodes/epXX.ts`. Sesuaikan durasi tiap shot agar totalnya cocok dengan durasi audio (durasi komposisi dihitung otomatis oleh `Root.tsx` lewat `getEpisodeDuration`).

## STT Lokal untuk Sinkronisasi VO (whisper.cpp, Indonesia + Inggris)

Laptop ini terpasang **whisper.cpp** offline (model multilingual, mendukung `id` dan `en`, deteksi bahasa otomatis dengan `-l auto`):

- Binary: `~/.local/bin/whisper-cli` → `~/.local/share/whisper.cpp/src/build/bin/whisper-cli`
- Model:
  - `ggml-small-q5_1.bin` (181 MB) — **default, akurat** untuk VO Indonesia/Inggris. Benchmark 4 core: VO `LabAct` 23,15 dtk = **~3 mnt 5 dtk**.
  - `ggml-base-q5_1.bin` (57 MB) — cepat (~51 dtk untuk VO yang sama) tapi akurasi Indonesia turun jelas (salah dengar kata, mis. "Kau aku?"); hanya untuk cek kasar/language detection.
- Model disimpan di luar repo: `~/.local/share/whisper.cpp/models/`.
- Uji Inggris (`-l auto`): klip sintetis espeak-ng *"Wait, you're telling me I have to pay the bill? No way!"* terdeteksi `en` dan transkrip kata-per-kata tepat pada model `base` (51 dtk) maupun `small` (5 mnt untuk klip pendek; deklarasi bahasa `en` p=0,97).

### Cara pakai (disarankan)
```sh
# Default: bahasa otomatis (id/en), model small, output di out/vo-stt/
scripts/vo-stt.sh public/voiceover-labact.wav

# Paksa bahasa & pilih model cepat
scripts/vo-stt.sh public/voiceover-labact.wav --lang id --model small
scripts/vo-stt.sh public/voiceover-labact.wav --lang en --model base
```
Output:
- `out/vo-stt/<nama>.txt` — daftar kata + `start - end` (detik).
- `out/vo-stt/<nama>.words.json` — `{ language, words: [{ word, startFrame, endFrame, startMs, endMs }] }`; `startFrame`/`endFrame` sudah dikonversi ke 30fps siap dipakai di data shot/caption.
- `out/vo-stt/<nama>.log` — log whisper.

`scripts/vo-stt.sh` mengonversi audio apa pun (wav/mp3) ke 16kHz mono dulu via ffmpeg, menjalankan `whisper-cli -ml 1 -oj`, lalu `scripts/format-vo-stt.mjs` menggabungkan token menjadi kata bertimestamp. `out/` gitignored.

**Untuk alur rekreasi klip referensi (L-158):** jalankan `scripts/vo-stt.sh public/audio-clip01.mp3` pada audio hasil ekstraksi `ffmpeg` agar caption/beat episode `epXX.ts` sinkron dengan dialog asli; panduan ekstraksi frame + prompt storyboard ada di `docs/01-workflow-produksi.md`.

### Catatan akurasi
- Timestamp whisper bersifat perkiraan (~0,1–0,3 dtk); untuk VO dengan jeda dramatis/tag `<gasp>`/`<chuckle>`, cek ulang batas kalimat dengan `ffmpeg silencedetect` dan/atau dengarkan draft.
- Kata yang sangat pendek/tertutup tag ekspresi bisa terlewat (contoh: kata "Aku" pendek di awal kalimat Kasya tidak tertangkap model small); selalu cocokkan dengan naskah asli.
- Jika perlu setup ulang: clone `https://github.com/ggml-org/whisper.cpp` ke `~/.local/share/whisper.cpp/src`, `cmake -B build -DCMAKE_BUILD_TYPE=Release -DWHISPER_BUILD_TESTS=OFF`, `cmake --build build -j 4 --target whisper-cli`, lalu unduh `ggml-small-q5_1.bin` dari `https://huggingface.co/ggerganov/whisper.cpp/resolve/main/`.
