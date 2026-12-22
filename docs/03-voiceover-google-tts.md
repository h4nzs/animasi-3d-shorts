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
3. **Tag ekspresi vokal inline wajib memakai kurung sudut `<...>` dalam Bahasa Inggris** (tetap berfungsi di naskah Bahasa Indonesia!):
   - Tawa & reaksi: `<laugh>`, `<chuckle>`, `<gasp>`, `<sigh>`, `<argh>`, `<cheer>`, `<shout>`
   - Napas & tekstur alami: `<breath>`, `<pant>`, `<cough>`, `<throat-clearing>`
   - Jeda waktu nyata: `<short pause>`, `<long pause>` (`<long pause>` menghasilkan hening nyata sekitar **2,1–2,5 detik**)
4. **Listener Backchanneling (khusus dialog 2 karakter):**
   Sisipkan `|uh-huh|`, `|wait|`, `|yeah|` di dalam kalimat Pembicara A agar Pembicara B menyelipkan reaksi bersamaan di latar belakang tanpa memotong kalimat.
5. **Batas 2 Pembicara per Job:**
   Satu kali generate multi-speaker hanya mendukung **maksimal 2 karakter**. Karena proyek ini punya **4 karakter**, tetapkan suara *prebuilt* (mis. dari daftar 30 suara studio seperti `Aoede`, `Puck`, `Charon`, `Fenrir`, `Kore`, `Callirrhoe`, `Leda`, `Despina`, `Sadachbia` atau Extended Voice Library) lalu generate per pasang karakter (Job 1: Char 1 & Char 2, Job 2: Char 3 & Char 4) dan gabungkan di Remotion dengan `<Sequence from={...}><Audio ... /></Sequence>`.
6. **Model:** Pilih **`gemini-3.8-flash-tts`** untuk akting komedi/dialog ekspresif; gunakan `gemini-3.8-flash-lite-tts` hanya untuk narasi datar bervolume tinggi.

## Format Output VO yang Wajib Diberikan AI Agent
Setiap kali membuat atau menyempurnakan naskah episode, agent **wajib** memberikan blok copy-paste siap pakai untuk Google AI Studio Speech Playground dengan format berikut:

### Contoh Template Output Siap Copy-Paste (Ep01)
**Job 1 — Speaker Setup (2 Pembicara):**
- `Char 2` (Voice: `Puck` | Style: `Panicked, fast-paced, comedic urgency`)
- `Char 1` (Voice: `Charon` | Style: `Calm, casual, slightly teasing`)

**Transcript (salin persis ke kotak Text):**
```text
Char 2: Eh eh eh! <gasp> Jangan pencet tombol merah itu! <short pause> Serius, jangan!
Char 1: <chuckle> Emang kenapa sih? |wait| Aman kali, paling cuma bunyi doang.
```

**Job 2 — Speaker Setup (1-2 Pembicara):**
- `Char 4` (Voice: `Fenrir` | Style: `Shocked, loud comedic disbelief`)
- `Char 3` (Voice: `Aoede` | Style: `Amused, smug, playful laugh`)

**Transcript (salin persis ke kotak Text):**
```text
Char 4: <gasp> LOH! <shout> KOK MELEDAK?!
Char 3: <laugh> <short pause> Udah dibilangin juga!
```

## Tips Praktis
- Letakkan tag `<...>` di antara kalimat atau tepat sebelum kata penekanan agar jarang terbaca sebagai kata.
- Tulis ejaan nama unik sesuai cara membacanya (phonetic spelling).
- Seluruh output Gemini TTS otomatis membawa watermark audio SynthID.
- Setelah audio diunduh, taruh di `public/voiceover.mp3` (atau per file), lalu isi `audioFile` di `src/episodes/epXX.ts`. Sesuaikan durasi tiap shot agar totalnya cocok dengan durasi audio (durasi komposisi dihitung otomatis oleh `Root.tsx` lewat `getEpisodeDuration`).
