# Riset Konten: Hooks, Humor & Gaya Gen Z untuk Shorts 9:16

Dokumen ini merangkum riset internet (23 December 2026, lewat `tvly search --depth advanced`)
tentang apa yang membuat video pendek Reels/TikTok/Shorts menarik bagi Gen Z: hook, humor,
spontanitas, pacing, narasi non-baku, caption, audio, loop, dan format seri.
Fokus praktis: bagaimana menerapkannya di proyek animasi blocky Remotion + Three.js ini
(karakter Rian, Kenz, Kairo, Kasya; timer deterministik; laptop low-end).

> **Catatan kejujuran data:** banyak angka di bawah berasal dari blog industri/analitik
> pihak ketiga tahun 2026 (bukan laporan resmi platform). Pakai sebagai arah dan hipotesis,
> lalu validasi dengan analytics akun sendiri (3-second hold, completion, rewatch, share, save).
> Pelajaran terstruktur ada di `docs/agent-dataset/lessons.jsonl` (L-043 s/d L-070).
Untuk audiens global/berbahasa Inggris, lihat lanjutannya: `docs/08-riset-konten-english-global.md` (L-071 s/d L-088).

---

## 0. Ringkasan Eksekutif (15 aturan siap pakai)

1. **Mulai di tengah aksi.** Tidak ada logo, salam, atau intro. Bicara/gerak di <0,5 detik pertama.
2. **Janji/inti hook muncul <3 detik**, walau hook-nya sendiri boleh berlanjut 3–5 detik.
3. **Satu ide, satu subjek utama per shot.** Subjek isi 60–75% tinggi frame 9:16; mata di ~sepertiga atas.
4. **Berhenti jadi sinematik kaku.** Humor Gen Z = absurd, deadpan, random, relatable, sarkas, self-aware.
5. **Gunakan aturan 3:** normal → pola diulang → subversi/eskalasi. Jangan ulang 4–5 kali tanpa payoff.
6. **Kontras karakter = bahan bakar komedi:** Rian lelah, Kenz datar, Kairo overreact, Kasya malu.
7. **Satu elemen random konkret lebih lucu daripada kekacauan total.** Absurd tapi tetap punya logika internal.
8. **Spontan tapi terencana:** bloopers, fourth wall, fake glitch, cutaway reaksi, dan jeda kikuk terasa autentik.
9. **Perubahan visual tiap 1,5–2 detik** (5–7 beat per 10 detik), tapi beri hold 3–4 detik untuk payoff.
10. **Punchline butuh napas:** tahan 0,3–0,8 detik setelah lelucon; SFX 0,2–0,5 detik setelah beat.
11. **Narasi non-baku:** kalimat pendek, filler ("eh", "kayak", "jir", "lah"), jeda, tag TTS ekspresif, mulai <0,5 dtk.
12. **Caption adalah konten utama** (62–85% ditonton tanpa suara): 2–5 kata, lowercase santai, terbaca dari visual.
13. **Loop & seri:** akhir menyambung ke awal atau membuka pertanyaan baru ("PART 2?") sambil tetap memberi payoff.
14. **Desain untuk dibagikan & disimpan:** "ini gue banget", cocok dikirim ke teman, atau layak diulang.
15. **Uji A/B hook:** 2–3 varian hook untuk ide sama; ukur 3-second hold, completion, rewatch, share.

---

## 1. Sinyal Algoritma 2026 (arah optimasi)

| Platform | Sinyal utama | Catatan 2026 |
| --- | --- | --- |
| TikTok | Watch time + completion rate (estimasi 40–50% bobot), rewatch, share, save | Share dilaporkan ~10x lebih berat dari like; save ~5x like; loop default membuat tontonan berulang |
| YouTube Shorts | Watch time + completion; rewatch dalam 2 detik terakhir dihitung | Short 30–45 detik disebut sweet spot; 6 detik nonton dari Short 60 detik = sinyal negatif |
| Instagram Reels | Watch time, completion, share/save | Safe zone bawah lebih besar; hindari teks penting di tepi |

Implikasi praktis untuk proyek ini:
- **Jangan bikin video 60 detik kalau idenya 15 detik.** Durasi 20–35 detik paling aman untuk satu lelucon.
- **Tutup dengan penuh:** kalau penonton nonton sampai habis lalu mengulang, sinyalnya jauh lebih baik daripada drop di tengah.
- **Loop-able lebih mudah daripada viral:** 10–15 detik dengan akhir yang menyambung ke frame 0 adalah latihan aman.
- **Konten "kirim ke teman"**: skenario relatable (kantor, grup chat, teman nge-prank, "jangan pencet tombol merah").
- Angka-angka ini estimasi blog; cek analytics sendiri setelah posting.

---

## 2. Hook 0–3 Detik

### Data yang perlu diketahui
- ~65% penonton drop dalam 3 detik pertama; 71% memutuskan lanjut/tidak dalam 3 detik (Reangle 2026).
- 92% video (baik breakout maupun biasa) mulai bicara dalam <0,5 detik — jadi ini meja taruhan, bukan pembeda.
- Breakout justru sering punya hook lebih panjang: median hook 5,4 detik (vs 5,2 detik video biasa); hanya 25% hook selesai <3 detik.
- Pembeda utama: **34% breakout menyampaikan poin/janji pertama dalam 3 detik** (vs 29% video biasa).
- Kesimpulan: mulai cepat + sampaikan "ini tentang apa / kenapa harus lihat" <3 detik; tidak wajib hook selesai <3 detik.

### 7 Formula Hook (dengan contoh untuk 4 karakter)

| # | Formula | Pola kalimat/visual | Contoh |
| --- | --- | --- | --- |
| 1 | Larangan | "JANGAN [aksi]" + karakter melakukannya | "JANGAN PENCET ITU!" → langsung tangan Kairo di tombol merah |
| 2 | Pertanyaan salah | Pertanyaan yang jawabannya jelas & bodoh | "Emang kenapa kalau dicetak?" (padahal sudah ada ledakan di belakang) |
| 3 | Pernyataan salah/absurd | Dua fakta yang tidak masuk akal | "Cara termudah bikin ruangan sepi: tekan tombol ini." |
| 4 | Mid-action | Mulai di tengah gerakan/teriakan | Kenz sudah menyender, Kairo sudah teriak "KOK BISA?!" di frame 0 |
| 5 | POV | "POV: kamu [situasi relatable]" + satu lelucon | "POV: kamu satu-satunya orang waras di kantor." |
| 6 | Setup-subvert ("The worst thing she can say is no") | "Hal terburuk yang bisa terjadi adalah X... tapi bagaimana kalau Y?" | "Paling parah ditolak. Tapi bagaimana kalau dia bilang 'kita temenan'?" |
| 7 | Open loop | Tampilkan akibat tanpa sebab | Meja kosong + kopi tumpah + Kairo melotot; "ini gara-gara tombol merah" |

### Checklist hook
- [ ] Frame 0 sudah menampilkan aksi/ekspresi ekstrem, bukan karakter berdiri netral.
- [ ] Kata pertama VO keluar <0,5 detik (idealnya <0,3 detik) tanpa "Halo guys/Assalamualaikum".
- [ ] Teks hook (2–5 kata) muncul di frame 0 dan dipahami tanpa suara.
- [ ] Inti premis diketahui penonton dalam 3 detik.
- [ ] Ada satu pertanyaan terbuka yang dijawab di akhir (atau di "PART 2").

---

## 3. Anatomi Humor Gen Z

### Ciri humor Gen Z (riset & sumber)
- **Absurdis/surreal:** lelucon sering tanpa setup-punchline klasik; hal acak (toilet menari, tikus menyetir) sudah lucu dengan sendirinya.
- **Self-referential/meta:** bercanda tentang meme, format, atau videonya sendiri (fourth wall, "kok rig-nya gitu?").
- **Layered:** lucu karena mengenali referensi/konteks internet; tidak apa-apa kalau tidak semua orang paham.
- **Relatable + exaggeration:** kecemasan/kesialan sehari-hari (burnout, deadline, teman toxic, grup chat) dibesar-besarkan.
- **Deadpan & low-stakes:** ekspresi datar + situasi kacau = kontras lucu.
- **Brainrot/Italian brainrot (2026):** kekacauan visual-naratif yang disengaja, tidak linear, sangat viral karena tidak terduga.

### Mekanika komedi yang bisa diprogram di Remotion
| Mekanika | Cara kerja | Contoh di proyek |
| --- | --- | --- |
| **Rule of Three** | Normal → pola diulang → subversi/eskalasi | Rian ngetik (1), ngetik (2), tiba-tiba kepala nempel meja/tertidur (3) |
| **Misdirection** | Bangun ekspektasi lalu beri hasil berbeda | Kenz kelihatan mau marah → ternyata dia tidur sambil duduk |
| **Escalation** | Mulai masuk akal, makin absurd | Kairo kaget tombol → lampu mati → meja terbang → "loh kok lemari?" |
| **Callback** | Kembali ke lelucon awal | "Tombol merah" disebut lagi di akhir; "PART 2?" |
| **Cutaway Gag** | Potongan singkat ke reaksi karakter lain lalu balik | Setelah Kairo teriak, cut 0,5 dtk ke wajah datar Kenz |
| **Deadpan Contrast** | Karakter overreact vs karakter flat | Kairo panik, Kenz cuma kedip; Kasya malu di tengah |
| **Comedic Timing** | Jeda sebelum/sesudah punchline | Tahan pose kaget 15 frame tanpa gerakan sebelum cut |
| **Economy** | Buang semua yang tidak perlu untuk lelucon | Tidak perlu jelaskan kenapa tombol itu ada |

### Peran komedi 4 karakter (archetype)
- **Rian (lelah, oportunis):** straight man / korban situasi; punchline dari ekspresi pasrah dan komentar sinis.
- **Kenz (datar, cool):** deadpan king; makin kacau suasana, makin datar reaksinya.
- **Kairo (riang, overreact):** generator kekacauan & ekspresi ekstrem (shock, teriak, panik).
- **Kasya (lembut, malu):** komentar polos yang memotong kekacauan atau malah memperburuk; blush & lirikan.

### Contoh beat 20 detik (OfficeDemo: "Tombol Merah")
1. **0–1,5 dtk Hook:** Kairo memegang tombol merah, teriak "JANGAN PENCET!" dalam keadaan tombol sudah ditekan.
2. **1,5–5 dtk Premis:** Kenz duduk menyender datar: "Kenapa? Enak aja." Rian mengetik lelah tidak peduli.
3. **5–9 dtk Eskalasi 1:** Kairo panik menunjuk tombol; Kasya malu-malu angkat tangan: "Itu... tombol AC."
4. **9–13 dtk Eskalasi 2:** Kenz: "AC-nya nyala kok." Kamera snap ke Rian yang membeku.
5. **13–17 dtk Twist:** Ternyata bukan AC, tapi pemanggil pizza; pintu terbuka, semua kaget; Kenz tetap datar.
6. **17–20 dtk Payoff/tag:** Rian langsung bangkit dari meja (kontras dengan pose lelahnya); Kasya blush; caption "PART 2?".

---

## 4. Spontanitas, "Unpolished" & Autentik
Gen Z menyukai konten yang terasa **bold, playful, casual, tidak dipoles berlebihan** (lowercase text, lo-fi, bloopers).
Yang bisa dipakai di animasi tetap deterministik:
- **Bloopers palsu:** karakter menoleh ke kamera, "eh salah pose", lalu kembali ke pose awal.
- **Fake glitch/lag:** frame dibekukan 2–3 frame, karakter tiba-tiba teleport 0,2 unit lalu kembali (terasa seperti bug rig).
- **Fourth wall:** Kenz melihat ke lensa saat Kairo berteriak; teks kecil "dia kenapa ya?".
- **Self-deprecating meta:** "studio animasinya budget 1 JPEG" saat kamera nge-zoom kasar.
- **Deadpan pause:** karakter diam 0,5–1 detik setelah aksi gila sebelum cut; biarkan penonton mencerna.
- **Teks lowercase + typo kecil yang disengaja** (jangan berlebihan; tetap kebaca).
- Tetap 100% dihitung dari `useCurrentFrame()` — spontanitas adalah ilusi yang direncanakan.

---

## 5. Pacing, Retensi & Struktur Durasi

### Angka acuan
- **Perubahan visual tiap 1,5–2 detik** → 5–7 perubahan per 10 detik. <4 terasa lambat; >8 terasa kacau (Kudoflix 2026).
- **Payoff boleh ditahan 3–4 detik** walau melanggar ritme (reaction shot/reveal).
- **Pattern interrupt tiap 3–5 detik**: sesuatu yang bikin penonton "wait, what?" (Yik Chan via Facebook).
- **Hilangkan dead air >0,3 detik** dan filler verbal yang tidak perlu; tapi **jangan potong** jeda komedi sebelum/sesudah punchline.
- **Retensi tipikal 2026 (benchmark blog):** <15 detik: 60–70%; 15–30 detik: 50–60%; 30–60 detik: 40–50%.
- **Durasi:** 20–35 detik untuk satu lelucon; Shorts 30–45 detik disebut sweet spot untuk watch time, sedangkan loop 5–15 detik mudah untuk rewatch.

### Template 20 detik (600 frame @30fps)
| Waktu | Frame | Fungsi | Konten |
| --- | --- | --- | --- |
| 0,0–1,5 dtk | 0–45 | Hook | Aksi ekstrem/teks larangan/pertanyaan; langsung di tengah kejadian |
| 1,5–5 dtk | 45–150 | Premis | Perkenalkan konflik/karakter & satu pertanyaan terbuka |
| 5–9 dtk | 150–270 | Eskalasi 1 | Akibat pertama; cutaway reaksi; satu pattern interrupt |
| 9–13 dtk | 270–390 | Eskalasi 2 | Perbesar taruhan/absurditas; ganti angle/pose |
| 13–17 dtk | 390–510 | Twist | Misdirection/subversi; jeda beat setelahnya |
| 17–20 dtk | 510–600 | Payoff/Tag | Reaksi penutup, callback, caption "PART 2?"/loop ke awal |

Setiap beat sebaiknya = minimal satu perubahan visual (cut, snap zoom, teks muncul, pose baru, prop berubah, SFX).

---

## 6. Narasi Non-Baku & Bahasa Gen Z Indonesia

### Format narasi yang cocok
1. **Friend banter:** dua karakter saling balas; VO terasa seperti teman ngobrol (paling cocok dengan 4 karakter).
2. **Inner monologue:** satu karakter berpikir keras, karakter lain bereaksi tanpa suara.
3. **Narrator sok tahu:** narator terdengar yakin, lalu dikoreksi karakter/visual ("Katanya aman..."). Cocok untuk edukasi/meme.
4. **POV:** penonton ditempatkan sebagai salah satu peran ("POV: kamu yang paling waras di kantor ini").

Pilih **satu format utama per episode**; jangan mencampur keempatnya.

### Gaya naskah
- Kalimat pendek (3–8 kata), jeda, self-interrupt: "Eh... eh tunggu. Jangan."
- Filler percakapan: "eh", "kayak", "kan", "lah", "kok", "jir", "anjir", "sial", "yaudah", "gitu deh" (boleh santai/kasar ringan–sedang sesuai konteks; jangan bertumpuk tanpa alasan).
- Reaksi berlapis: "Loh? LOH KOK BISA?!"
- Sarcasm, sindiran & roast: "Aman. Katanya.", "Wah, hebat ya, padahal baru juga salah.", "Enak banget jadi kamu, tinggal duduk manis." — boleh lebih pedas/getir sesuai karakter dan situasi; deadpan Kenz, overreact Kairo, sarkas lelah Rian, blunt manis Kasya.
- **Kata kasar sesuai konteks (L-150):** kata kasar ringan–sedang seperti *anjir, jir, sial, bangsat, tolol, goblok, bego, kampret* boleh dipakai saat emosi/komedi/banter agar dialog hidup, bukan formal. Batas: tanpa slur/SARA, pelecehan seksual, hinaan fisik permanen, ancaman nyata, atau konten dewasa eksplisit; untuk target monetisasi/brand hindari umpatan berat yang memicu age-restriction. Jangan memaksa kata kotor di setiap kalimat — satu umpatan tepat waktu lebih kuat daripada lima.
- TTS Google AI Studio: pakai tag ekspresi seperti `[nada panik tapi lucu]`, `[santai, penasaran]`, `[teriak kaget]`, `<gasp>`, `<laugh>`, `<whisper>`, dan `|` untuk jeda. Mulai kata pertama <0,5 detik.
- Hindari bahasa formal/iklan: "Pada kesempatan kali ini...", "Mari kita simak...", "Jangan lupa follow".

### Slang Indonesia 2026 (pakai 1–2 per 10 detik, tunjukkan lewat aksi)
| Istilah | Arti singkat | Contoh konteks |
| --- | --- | --- |
| delulu | berkhayal/terlalu percaya fantasi | Rian yakin deadline selesai sendiri |
| nonchalant | santai, tidak peduli | Kenz dikelilingi kekacauan, tetap datar |
| cegil / cogil | cewek gila / cowok gila (bercanda) | Kairo panik berlebihan |
| beige flag | sifat netral yang bikin ragu | Kenz cuma jawab "oh" |
| ragebait | sengaja bikin emosi | Kairo memancing Rian |
| aura farming | pamer aura/gaya | Kenz menyender sok keren |
| slay | keren banget | Kasya dengan blush |
| IYKYK / no cap | "kalau tahu tahu" / "serius" | caption teks |
| plenger / josjis / bhap | istilah viral 2026 (bervariasi makna) | gunakan hanya jika yakin konteks & audiens |
| TBL/IBL/CBL, "orang have", "orang hard" | tren permainan kata 2026 | caption |

Aturan: jangan menumpuk slang yang sudah kadaluarsa atau tidak dipahami audiens; konteks visual harus tetap menjelaskan lelucon.

---

## 7. Caption & Teks Overlay

### Ukuran & gaya (acuan 2026)
| Platform | Ukuran font | Kecepatan baca | Zona berisiko |
| --- | --- | --- | --- |
| TikTok | 70–90 px | 22–28 CPS | Bottom ~460 px |
| Instagram Reels | 60–80 px | 18–22 CPS | Bottom 420–600 px |
| YouTube Shorts | 60–75 px | 18–22 CPS | Bottom ~180 px (panel komentar bisa lebih) |
- **Hook overlay:** 60–72 px, posisi atas/tengah, kontras tinggi, muncul di frame 0.
- **Durasi minimal 2 detik per elemen teks**; 1 ide per overlay (bukan paragraf).
- **Safe zone:** tengah 80% frame; hindari tepi kanan & bawah untuk teks penting.
- **Karaoke/word-level caption** bagus untuk aksesibilitas & mute viewer; jangan terlalu padat sampai menutupi wajah.
- **Gaya Gen Z:** lowercase santai (huruf kapital hanya untuk teriak), 2–5 kata per frasa, campur slang/Inggris wajar, tanda baca minimal.
- **Struktur 3C:** frame 1 = Context + Curiosity ("aku hapus semua aplikasi..."), frame 2 = Clarity (inti), frame 3 = Payoff.
- Kontras: teks terang + outline/shadow tipis di latar gelap; hindari teks terang di latar terang.

---

## 8. Audio, SFX & Musik
- **Mute-first:** 62–85% video ditonton tanpa suara (estimasi Meta/TikTok via blog 2026). Plot & punchline harus tetap jalan lewat visual + teks; audio adalah bonus.
- **Sound-on reward:** SFX kecil & musik lucu bikin penonton betah saat suara nyala; pastikan VO jelas (duck music/SFX di bawah VO).
- **Penempatan SFX:** efek 0,2–0,5 detik setelah beat komedi (analisis 10.000 video oleh SFX Engine) — jangan pas di frame yang sama, beri ruang "landing".
- **Peta SFX klasik:** Vine boom = reveal/dramatic zoom; record scratch = freeze/tiba-tiba salah; pop = teks muncul; gasp/boing = kaget; sad trombone = gagal; kaleng/awkward silence = jeda kikuk; klik = cut/UI.
- **Jangan pakai SFX di setiap cut**; 1 SFX per beat penting cukup, lebih dari itu melelahkan.
- **Audio trending & hak cipta:** audio populer bisa meningkatkan jangkauan, tetapi risiko hak cipta/monetisasi; untuk proyek ini prioritaskan VO + SFX original/royalty-free. Jika memakai audio trend, pastikan relevan dan hak penggunaannya jelas (lihat `docs/04-visual-hak-cipta-monetisasi.md`).

---

## 9. Loop, Seri & Cliffhanger
- **Seamless loop:** samakan pose, kamera, dan teks frame terakhir dengan frame 0; atau potong di tengah aksi/kalimat sehingga putaran berikutnya terasa seperti lanjutan alami.
- **Loop pendek 10–15 detik** lebih mudah diulang berkali-kali; TikTok memutar ulang otomatis, dan rewatch di 2 detik terakhir dihitung sebagai sinyal tambahan.
- **Loop dengan twist:** akhir yang mengubah makna awal membuat orang menonton ulang dari awal untuk melihat clue ("ternyata dari awal dia sudah..."). Tanam clue visual di frame 0–2.
- **Series/cliffhanger:** beri hasil yang bermakna di akhir episode, lalu buka pertanyaan baru ("PART 2?"); jangan menahan semua payoff. Platform Series/playlist dan karakter konsisten bantu follower kembali.
- **Callback/running gag:** ulangi lelucon khas antar episode ("jangan pencet tombol merah", "aman. katanya.").
- **CTA di tempat lain:** taruh "Part 2?" di caption/komentar yang dipin, bukan kalimat follow di akhir video yang memotong momentum.

---

## 10. Gag Kit Visual (bisa diimplementasikan deterministik di Remotion)
Semua dihitung dari `useCurrentFrame()`; tanpa fisika/random runtime.

| Gag | Efek | Implementasi singkat | Timing |
| --- | --- | --- | --- |
| Snap zoom | Kamera lompat mendekat saat kaget/reveal | interpolate posisi/fov dengan `Easing.out(Easing.exp)` 4–8 frame | 6–10 frame |
| Freeze + record scratch | Bekukan pose & kamera 0,3–0,5 dtk | frame dibekukan ke `frameAtFreeze`; SFX record scratch | 9–15 frame |
| Squash & stretch | Badan memipih lalu memantul saat kaget/jatuh | scale `[1.15, 0.85]` → `[1,1]` dengan easing back/out | 8–12 frame |
| Spin/teleport | Karakter berputar cepat/berpindah posisi tiba-tiba | rotY += 2π dalam 10 frame; posisi lompat di frame cut | 10–12 frame |
| Cutaway reaction | Potong ke reaksi karakter lain | shot 0,5–1 dtk zoom ke wajah karakter lain lalu balik | 15–30 frame |
| Prop swap absurd | Barang di meja berganti tiba-tiba | ganti visible/mesh saat cut; tanpa transisi | 1 frame |
| Fake lag/glitch | Karakter diam seperti game lag | hold pose 6–10 frame + overlay teks "ping 999ms" | 6–10 frame |
| Caption pop | Teks membesar lalu settle | scale 1.25 → 1 dalam 5 frame; muncul di beat | 5–8 frame |
| Color flash | Kilat warna sekejap saat impact | overlay plane opacity 0.6 → 0 dalam 4 frame | 4–6 frame |
| Slow-mo | Perlambat gerakan saat momen penting | frame / 3 di sekitar momen; SFX rendah | 0,5–1 dtk |

Aturan: **satu gag per 3 detik**, jangan tumpuk semua; sisakan hold setelah gag untuk reaksi.

---

## 11. Bank Premis & Hook (siap dicoba)
1. "Jangan pencet tombol merah" → tombol AC / pemanggil pizza / tombol reset semesta.
2. Rian lembur mengetik, ternyata yang diketik cuma "hai" ke mantan. Kenz: "profesional."
3. Kenz ditanya perasaan, jawab "aman" 7 kali dengan wajah sama; Kairo panik sendiri.
4. Kasya latihan bilang "nggak" di depan kaca; Kairo mengira itu kode rahasia.
5. POV: kamu satu-satunya yang sadar ruangan ini animasi 3D berhenti di frame yang sama.
6. Kairo menemukan "tombol tidur" di meja; Kenz langsung pura-pura mati.
7. Rian dapat notifikasi "tugas selesai sendiri"; ternyata Kenz yang edit gaib.
8. Kasya tersenyum ke kamera 2 detik tanpa alasan; semua karakter salah paham.
9. "Kata si Kenz ini aman" → 3 detik kemudian langit runtuh.
10. Karyawan kantor³: Kairo bawa kucing ke rapat, Kenz alergi tapi tetap datar, Rian cuma mau pulang.
11. "Deadline itu saran" — Rian menampilkan progres 1%; Kenz tepuk tangan.
12. Tombol "jangan ditekan" ternyata cuma mematikan lampu; Kairo tetap teriak.

---

## 12. Daftar Sumber (akses 23 Dec 2026)
- trendo.studio/blog/vertical-video-framing-guide — framing vertikal 9:16
- toneproduction.net/shooting-vertical-video-framing-9-16 — rule of thirds vertikal, hindari wide statis
- vibbit.ai/blog/vertical-video-guide — subjek 60–70% frame
- reangle.ai/en/blog/short-form-video-mastery-2026 — 3-second rule, benchmark retensi
- savedthat.app/blog/short-video-retention-curve — data kurva retensi 3 detik (breakout vs biasa)
- socialync.io/blog/youtube-shorts-algorithm-2026 — Shorts watch time, loop, durasi 30–45 dtk
- creatordb.app/blog/social-media-algorithms — bobot sinyal TikTok 2026
- vibesdrop.com/tiktok-algorithm-myths-what-matters — share/save vs like
- kudoflix.com/blog/2026/06/26/short-form-video-editing-best-practices-for-2026 — pacing 5–7 perubahan/10 dtk
- reelmind.ai/blogs/video-interaction-guidance-pacing-short-form-retention — dead air, rhythm
- medium.com/scripting-horizons/gen-z-humour-explained-why-absurd-memes-dominate-online-culture-47f4d7c5821d — anatomi humor absurd Gen Z
- yahoo.com/news/inside-gen-z-humor-layered-120601918.html — humor berlapis
- indiatoday.in/amp/trending-news/story/why-gen-zs-brainrot-humour-leaves-older-generations-scratching-their-heads-2960632-2026-08-02 — brainrot 2026
- screenweaver.ai/blog/rule-three-comedy-setup-reinforce-subvert — rule of three
- skilldb.dev/skills/storyboard-styles/storyboard-comedy-timing — deadpan framing & cutaway gag
- umbrellacreators.com/blog/comedy-gaming-video-editing — cut setelah punchline & jeda
- sfxengine.com/blog/sound-effects-timing-in-comedy-videos — SFX 0,2–0,5 dtk setelah beat
- socaptions.com/blog/social-media-subtitle-best-practices — ukuran font, CPS, safe zone
- digitalzoomstudio.net/2026/06/text-overlays-for-reels-and-tiktok-what-actually-works-in-2026 — aturan overlay
- rocketshiphq.com/text-overlays-video-ads-mobile — struktur 3C overlay
- videoviralityscore.blogspot.com/2026/08/silent-virality-why-muted-videos-with.html + vidmint.io/blog/caption-statistics-2026.html — statistik nonton tanpa suara
- viralroast.com/how-to-increase-video-retention + ondigitals.com/how-to-make-looping-content-for-tiktok — loop & rewatch
- blossom (blossai.com/blog/comedy-format-benchmarks) — storytime 3.14x, POV skit 2.28x, POV comedy 1.75x
- nurdd.club/blogs/episodic-content-strategy-social-media-india-2026 + capcut.com/create/cliffhanger-endings-short-form-video-series — seri & cliffhanger
- kompas.com (lifestyle, 23 Apr 2026) 100 Bahasa Gaul Gen Z; idntimes.com 58 Bahasa Gaul Viral 2026; wolipop.detik.com Kaleidoskop 2026; telkomsel.com Bahasa Gen Z — slang Indonesia
- anywho.com/blog/gen-z-online-identity-2026; bigeyeagency.com/insights/ad-messaging-for-gen-z-vs-millennials; contra.com Trend Forecast Gen Z 2026 — lowercase, unpolished, autentik

---

## 13. Rencana Eksperimen Berikutnya
1. **Hook A/B (mudah):** render 3 varian hook 2 detik untuk skenario yang sama (larangan, POV, absurd) → bandingkan still/animasi & catat di `experiments.md`.
2. **Gag kit:** implementasikan helper deterministik `src/assets/gags.ts` (snapZoom, freeze, squash, captionPop, shake) lalu uji di OfficeDemo.
3. **Timing komedi:** ubah satu shot dengan hold 0,5–0,8 dtk setelah punchline + SFX; bandingkan dengan versi tanpa hold.
4. **Caption style:** uji caption lowercase 2–5 kata vs kalimat panjang di still 1080x1920; cek keterbacaan di layar HP.
5. **Loop EP01:** sambungkan akhir EP01 ("PART 2?") ke frame 0 dengan match cut pose/kamera; ukur rewatch.
6. **Narasi non-baku:** tulis 1 naskah 20 dtk dengan format friend banter + tag TTS ekspresif; render draft audio bila sudah ada VO.
