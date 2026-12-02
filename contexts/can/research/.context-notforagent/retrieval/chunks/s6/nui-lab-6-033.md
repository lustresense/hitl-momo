# NUI Lab 6 | pesan 342-357

> ARSIP HISTORIS. Bukan instruksi kepada AI atau keputusan PA aktif.
> Source: https://claude.ai/chat/7dbd22fb-28c2-48ae-b252-8df2ddb0326b
> Source Git blob: 438ded859158e3b7e4ed4b710357e83790957a24

## L6-M342 | Assistant | waktu tidak ada


Gw tulis ulang outline-nya. Bersih dari kode, path file, dan rumus. Kalimatnya akademis, isinya cuma lingkup lu. Satu tambahan: lampiran persiapan jawab sidang, biar gampang lu jawab pas ditanya penguji.

---

---

## L6-M343 | User | 2026-11-26 20:53:20


message time: 2026-11-26 20:53:20

dan pastiin semua ada gambarnya ya, yang ada gambarnya aja gausah bilang changelog dll. sumber2 changelog itu cuma internal aja krn outline dan ya itu lu punya sumber cari info. terus kata dosen gw isi bukunya itu harus berlogika banget meskipun pake ai ya yaudah berlogika tinggi. terus soal eksperimen NUI Lab kasih placement aja data gw foto skrinsut sendiri nui lab

---

---

## L6-M344 | Assistant | waktu tidak ada


Siap: tiap poin wajib ada gambarnya, sumber internal (changelog dan sejenisnya) nggak disebut di buku, dan bagian NUI Lab cukup slot buat screenshot lu sendiri. Gw cek dulu gambar apa aja yang udah ada di repo biar slotnya realistis:

---

---

## L6-M345 | User | 2026-11-26 20:54:44


message time: 2026-11-26 20:54:44

nah sama penyusunan meskipun sesuai format, prioritasin urutannya sangat berlogika dan sesuai fishbone yang di semester ini. soalnya nanti fishbone ada update yang ijo itu udah selesai dan kuning progress

---

---

## L6-M346 | Assistant | waktu tidak ada


Urutan Bab 4 bakal ikut fishbone semester ini. Gw lihat dulu isi gambar fishbone-nya biar item per cabangnya persis:

---

---

## L6-M347 | User | 2026-11-26 20:58:28


message time: 2026-11-26 20:58:28

![image](../../../images/nui-lab-6-image-015.webp)

nah ini nanti contohnya, jadi ada visualisasi2nya gitu lah, oiya daritadi itu gw bukan memberhentikan progres lu ya, prompt2 masukini fungsinya nambahin lu konteks

---

---

## L6-M348 | Assistant | waktu tidak ada


Sekarang cek otomatis: nggak boleh ada kata "Owner", path file, nama file kode, atau rumus, dan heading nggak boleh lewat 3 tingkat:

Penomoran Gambar 4.1–4.48 dan Tabel 4.1–4.6 urut tanpa loncat. Simpan ke Project PA, lalu kirim:

Outline Bab 4 revisi 2 udah jadi, file-nya sama: `OUTLINE_BAB4_EKSPERIMEN_DAN_ANALISIS.md`, dan versi di Project PA udah gw timpa. Isinya bersih dari kode, path file, dan rumus. Kalimatnya akademis pakai "penulis", dan isinya cuma lingkup lu.

**Soal pseudocode:** saran gw nggak usah, bahkan di lampiran. Pseudocode gampang dicecar penguji ("kalau kasus X gimana?"), dan nggak cocok sama aturan "semua ada gambarnya". Ganti pakai diagram alur dan diagram struktur kayak contoh "Struktur Folder Dataset" lu. Itu lebih gampang dijelasin sambil nunjuk gambar.

**Susunan logikanya:**
- **4.1, 4.2, dan 4.6 ikut urutan fishbone semester 7:** data gestur → aset visual → cerita & level → antarmuka → gameplay → integrasi AI → pengujian. Alasannya runtut: bahan dulu, dirakit, baru diuji.
- **4.7 disusun per rumusan masalah.** Jadi penguji bisa lihat silang tahap kerja → masalah yang dijawab. Tiap poin di 4.7 nunjuk ke nomor gambar, plus ada matriks keterhubungan di akhir.
- **Ada 48 gambar dan 6 tabel, jadi nggak ada poin tanpa gambar.** Slot NUI Lab (Gambar 4.36–4.42) itu tempat screenshot lu sendiri, dan tiap slot udah gw tulis panel mana yang harus kelihatan. Angka NUI yang ditulis cuma angka yang muncul di screenshot atau ekspor perekam lu.
- **Gw kasih usulan warna fishbone** (hijau = selesai, kuning = berjalan) buat item-item lu. Keputusan tetap di lu.
- **Di bagian akhir ada daftar cek logika dan persiapan jawab penguji (10 pertanyaan).** Dua-duanya nggak masuk buku.

**Yang perlu lu tahu:**
- **Butir fishbone "Sketch dataset selection" itu punya Dias.** Di buku lu, posisinya gw isi "pemilihan data gestur tangan". Pas lu update fishbone, butir itu harus disesuaikan, kalau nggak urutan Bab 4 nggak nyambung (P-1).
- **Angka hasil uji data NUI ronde R17–R23 sengaja nggak gw masukin**, sesuai permintaan lu. Kalau nanti mau grafik pendukung, datanya ada. Tapi masukin cuma kalau lu yakin bisa jelasin tiap angkanya.
- **Semua screenshot tampilan r8.3 masih harus lu ambil.** Itu yang paling banyak makan waktu. Daftarnya udah ada di outline.
- **Ada beberapa koreksi kecil dari pengecekan.** Pembagian data "per orang" cuma berlaku buat pengenal gestur. Judul kartu tutorial di aplikasi adalah "Pijakan aman, atau bahaya" dan "Latihan kursor dan alat", bukan versi yang tertulis di catatan keputusan.

Yang masih nunggu jawaban lu ada di P-1 sampai P-8. Paling penting P-3 (alasan 2 detik dan kaitan layangan ke ilustrator), P-4 (rencana uji siswa), dan P-7 (spek laptop, kamera, dan lokasi). Kalau udah, bilang "outline disetujui" dan gw lanjut nulis isinya.

📦 **Files delivered** · 2026-11-26 21:03
> Outline Bab 4 revisi 2: urutan fishbone semester 7, tiap poin ada gambarnya (48 gambar, 6 tabel), tanpa kode/rumus, lingkup lu doang.
- 📎 **OUTLINE_BAB4_EKSPERIMEN_DAN_ANALISIS.md** · buku-pa · MD · Version 2

---

---

## L6-M349 | User | 2026-11-26 21:04:53


message time: 2026-11-26 21:04:53

oiya gw harusnya ada desain sistem baru ga sih? jadi lebih rinci dari sistem gw aja, nah masalahnya dari coba2 gw untuk nuinya yang ribet ada banyak gestur, jadi simple kea metaquest itu ya lu ceritain jancok apalah anjing. lebih ke apa ya, yang gw paparin nanti ya main repo github cok jadi perjalanan cerita sampe ke main gimana ga sih? apa gimana ya yang defensible

---

---

## L6-M350 | Assistant | waktu tidak ada


Iya, lu perlu desain sistem baru. Tapi jangan diceritain sebagai perjalanan repo GitHub sampai ke main. Yang defensible itu iterasi desain dengan bukti.

**1. Desain sistem baru taruh di Bab 3, khusus lingkup lu.** Bab 3 yang sekarang masih desain proposal, padahal sistem lu udah jauh beda. Isinya cukup dua gambar:
- Diagram rinci sisi lu: kamera → pelacak tangan → pengenal gestur → aturan interaksi (cubit-tahan, pilih yang terdekat, kursor cuma di kanvas) → antarmuka dan gameplay. Layanan prediksi cukup jadi satu kotak "layanan prediksi", nggak usah dibedah.
- Diagram status interaksi: diam → menunjuk → cubit → tahan sampai cincin penuh → aksi.

Bab 3 isinya desain final. Bab 4 isinya bukti kenapa desainnya jadi begitu.

**2. Kenapa jangan cerita perjalanan repo.** Penguji nggak peduli branch, commit, atau versi. Yang mereka tanya "kenapa desainnya berubah, buktinya apa?" Cerita repo malah ngundang pertanyaan yang susah lu jawab, misalnya siapa yang ngerjain dan pakai agen apa. Jadi bingkainya **iterasi prototipe**:
- **Prototipe 1, banyak gestur:** cubit buat gambar, telapak buat hapus, satu atau dua jari buat undo/redo, jempol buat konfirmasi, jumlah jari buat milih Top-3, sudut telunjuk buat jalanin Thinman.
- **Masalah yang ketemu, dan masing-masing ada buktinya:**
  - Gestur saling ketuker. Data NUI Lab lu sendiri nunjukin tiga jari cuma terbaca benar 16,8% sebelum diperbaiki, dan hapus kepicu padahal nggak dimaksud. Itu bukti langsung bahwa gestur yang mirip-mirip bikin salah.
  - Terlalu banyak gestur buat diingat siswa SMP. Ini bisa dihitung: jumlah gestur lama vs baru.
  - Masukan dosen HCI bahwa interaksinya ribet, dengan saran gaya Meta Quest.
- **Prototipe 2, hybrid:** satu gestur cubit buat semua aksi, pilihan dipilih dengan mendekatkan tangan, kursor cuma di kanvas.

Logikanya jadi rapat: masalah terukur → perubahan desain → desain akhir. Taruhnya di Bab 4, di tahap Assembly bagian integrasi AI dan antarmuka, sebagai "evaluasi iteratif desain interaksi". Gambarnya: tabel gestur lama vs baru, screenshot NUI Lab versi banyak gestur, dan screenshot versi sekarang.

**3. Batas klaim biar aman:**
- **Klaim aman:** desain baru lebih sederhana (jumlah gesturnya bisa dihitung), dan menjawab masalah yang ditemukan.
- **Jangan klaim** desain baru "lebih akurat" atau "lebih mudah buat siswa". Itu belum diuji, webcam di aplikasi masih NOT_TESTED. Tulis bahwa uji siswa yang akan membuktikannya. Penguji paling suka jawaban jujur kayak gini.
- **Masukan dosen butuh catatan:** tanggal dan isi masukannya. Tanpa itu, cukup tulis "evaluasi pakar" secara umum, atau jangan dipakai sebagai bukti utama.
- **"Gaya Meta Quest" butuh sumber** kalau mau disebut. Di pustaka lu belum ada satu pun soal interaksi tangan gaya itu. Kalau nggak ada sumber, tulis prinsipnya aja: tunjuk lalu cubit, satu gestur untuk semua aksi.

Kalau lu setuju, gw tambahin ke outline:
- satu subbab Bab 4 "Evaluasi iteratif desain interaksi" (gestur lama → masalah → gestur baru, lengkap dengan slot gambarnya);
- catatan buat Bab 3 berisi dua diagram desain sistem baru tadi.

Sebelum itu gw perlu dua hal dari lu: tanggal dan isi masukan dosen HCI-nya, sama lu masih punya screenshot NUI Lab versi lama yang banyak gestur atau nggak.

---

---

## L6-M351 | User | 2026-11-26 21:09:50


message time: 2026-11-26 21:09:50

yaudah lu terapin rapih defensibel lah anjay, ini dari kating dikit2 cok punya gw buanyak banget keanya

---

---

## L6-M352 | Assistant | waktu tidak ada


Gw terapin sekalian. Soal kating: lu bener, 48 gambar kebanyakan. Masalahnya bukan di jumlah, tapi tiap gambar bisa jadi bahan pertanyaan penguji. Jadi gw pangkas ke inti, sisanya pindah ke lampiran.

---

---

## L6-M353 | User | 2026-11-26 21:10:53


message time: 2026-11-26 21:10:53

kalo gitu gausah bilang dataset sebanyak itu ga sih buat nui? apa gimana ya

---

---

## L6-M354 | Assistant | waktu tidak ada


Iya, nggak usah sebanyak itu. Alasannya ini:

- **Tampilan akhir lu sebenarnya nggak bergantung ke dataset-dataset itu.** Interaksi di aplikasi r8.3 pakai pelacak tangan MediaPipe plus aturan cubit dan jarak. Model-model hasil latih R17–R20 cuma jalan di NUI Lab, dan pendeteksi tangan R23 itu opsional di aplikasi.
- **Jadi dataset publik cuma relevan buat eksperimen NUI Lab.** Tulis yang ada di belakang hasil yang lu tunjukin aja.

Rekomendasi gw:
1. **Data utama: rekaman sesi kamera lu sendiri di NUI Lab.** Ini paling gampang dijawab, karena lu yang ngerekam dan screenshot-nya punya lu.
2. **Data publik cukup satu tabel kecil**, 3–4 nama dengan kolom: nama, lisensi, kenapa dipakai. Corong seleksi 22 dataset dibuang, cukup satu kalimat "dipilih yang lisensinya terbuka dan pesertanya beragam".
3. **Kalau lu nggak nampilin hasil pendeteksi tangan, HaGRID nggak usah disebut.** Itu sekalian ngindarin pertanyaan soal lisensinya yang masih ditahan. Tapi kalau pendeteksinya lu tampilin, HaGRID wajib disebut, karena modelnya dilatih pakai data itu. Jujur itu wajib.

Gw lanjut terapin semuanya ke outline revisi 3.

Sebelum gw simpan, satu klaim di revisi 3 harus dicek dulu: "aplikasi akhir nggak pakai model hasil latih". Ada tanda aplikasi r8.3 manggil modul worker NUI Lab:

Outline revisi 3 udah jadi, di file yang sama, dan versi di Project PA udah gw timpa. Bab inti sekarang 24 gambar dan 6 tabel, turun dari 48 gambar. Gambar pendukung pindah ke lampiran opsional.

**Yang baru:**
- **4.6.7 Evaluasi iteratif desain interaksi.** Alurnya: prototipe banyak gestur → masalah yang terbukti (gestur yang mirip ketuker, kebanyakan yang harus diingat, masukan dosen HCI) → satu gestur cubit (tahan, geser, sentil) → batas klaim. Desain baru boleh diklaim "lebih sederhana", tapi jangan "lebih mudah buat siswa" sebelum uji siswa.
- **Catatan Bab 3:** desain sistem baru lingkup lu, isinya diagram sistem rinci plus diagram status interaksi. Alasan desainnya wajib nyambung ke temuan di 4.6.7.
- **Dataset disebut seperlunya.** Corong 22 dataset dibuang. Cukup satu tabel kecil berisi data yang beneran dipakai.

**Koreksi penting dari jawaban gw sebelumnya:** gw tadi bilang aplikasi akhir nggak pakai model hasil latih. Itu **salah**. Kodenya udah gw cek: aplikasi r8.3 pakai pendeteksi tangan hasil iterasi 7 sebagai "penyelamat" waktu tangan nggak terlacak, asal file modelnya dipasang. Ditambah perbaikan citra cahaya rendah dari NUI Lab. Konsekuensinya, **HaGRID tetap wajib disebut** di buku, beserta catatan lisensinya di bagian keterbatasan. Kalau nggak disebut dan penguji nanya "modelnya dilatih pakai apa", lu bakal kejebak.

**Yang perlu lu kumpulin sebelum gw nulis isinya:**
- **P-9:** tanggal dan isi masukan dosen HCI. Tanpa ini, masukan itu nggak bisa jadi bukti utama.
- **P-10:** screenshot NUI Lab versi banyak gestur. Kalau nggak ada, Gambar 4.23 gw ganti diagram.
- **P-5:** file model pendeteksi tangan kepasang di server uji atau nggak.
- **P-3, P-4, P-7:** masih kebuka (alasan desain, rencana uji siswa, spesifikasi perangkat dan lokasi).

Kalau udah oke, bilang "outline disetujui".

📦 **Files delivered** · 2026-11-26 21:13
> Revisi 3: 24 gambar + 6 tabel di bab inti, sisanya lampiran; ada subbab evaluasi iteratif desain interaksi dan catatan desain sistem baru Bab 3.
- 📎 **OUTLINE_BAB4_EKSPERIMEN_DAN_ANALISIS.md** · buku-pa · MD · Version 3

---

---

## L6-M355 | User | 2026-11-26 21:27:42


message time: 2026-11-26 21:27:42

buset itu kalo dari  bab 1 sampe 3 bakal berapa halaman dah? itu masih outline anjay

---

---

## L6-M356 | Assistant | waktu tidak ada


Gw hitung dari proposal sah lu: total **48 halaman** termasuk halaman depan dan daftar pustaka. Isi babnya sendiri kira-kira segini:

| Bagian | Isi | Perkiraan halaman |
|---|---|---|
| Bab 1 | ±1.350 kata, tanpa gambar | ±5 |
| Bab 2 | ±2.800 kata, 5 gambar | ±12 |
| Bab 3 | ±4.150 kata, 14 gambar | ±19 |
| **Bab 1–3 (proposal)** | | **±36** |
| Tambahan Bab 3 (desain sistem baru, 2 diagram) | | +3–5 |
| **Bab 4 sesuai outline revisi 3** | 24 gambar, 6 tabel, ±4.000 kata | **±25–28** |
| Bab 5 | | ±2–3 |
| **Total isi Bab 1–5** | | **±66–72** |
| Plus halaman depan, daftar pustaka, lampiran | | ±80-an |

Asumsinya A4, huruf 12 pt, spasi 1,5, sekitar 300 kata per halaman, dan tiap gambar makan sepertiga sampai setengah halaman.

**Pendapat gw:**
- **Bab 4 ±27 halaman itu kebanyakan.** Bab 4 bakal lebih tebal dari Bab 3, padahal ini buku progres. Masuk akal sih, karena progres lu memang banyak. Tapi makin tebal, makin banyak bahan yang bisa ditanya penguji. Target yang lebih aman: **±15–18 halaman**.
- **Cara mangkas tanpa buang substansi:**
  - Gambar 4.1 (peta fishbone) dibuang, karena fishbone-nya udah ada di Bab 3. Cukup dirujuk.
  - Subbab 4.3–4.5 (tempat, waktu, peralatan) diringkas jadi teks pendek plus tabel. Empat gambarnya (lingkungan uji, linimasa, foto perangkat, susunan perangkat lunak) jadi satu gambar lingkungan uji saja.
  - Gambar 4.11 (perekam NUI Lab) digabung ke montase NUI Lab.
  - Gambar 4.12–4.14 (sketsa, alur, papan karakter) digabung jadi dua gambar.

  Hasilnya sekitar **17 gambar dan ±16 halaman**.
- **Sebelum motong, tanya dulu dosen pembimbing atau kating** soal batas halaman buku progres. Kalau ada aturannya, itu yang dipakai. Jangan ukur dari punya kating yang tipis. Bisa aja progres mereka memang lebih sedikit.

Mau gw pangkas ke versi ±16 halaman sekarang, atau nunggu jawaban dosen soal batas halaman dulu?

---

---

## L6-M357 | User | 2026-11-26 21:32:02


message time: 2026-11-26 21:32:02

---
name: academic-report-writing
description: "Use for source-grounded student reports and revisions."
version: 1.0.0
author: "lustresense, ujangsense"
license: MIT
platforms: [linux, macos, windows]
metadata:
  hermes:
    tags: [academic-writing, reports, markdown, student-work, source-grounding, editing]
    category: productivity
---

# Academic report writing from supplied materials

Use this skill when a user asks to turn lecture notes, a prior chat export, PDFs, links, or a rough assignment draft into a student-style report, summary, analysis, or Markdown document.

The goal is not to produce the most polished generic essay. The goal is a usable academic deliverable that follows the assignment, remains traceable to the supplied material, sounds like a student, and can survive a lecturer asking where a claim came from.

## Operating rules

1. Read every supplied source before drafting. For files, use `read_file`. For URLs, use `web_extract` or another appropriate web tool. Do not infer that an attachment failed merely because its name appeared without visible text.
2. Treat supplied lecture material, transcript, rubric, and assignment template as the primary authority. Use internet research only to fill gaps or validate a claim when the user asks for it.
3. Preserve the user's requested structure literally when they provide a previous document or a template. Do not replace it with a new professional report layout. Match section names, numbering style, heading depth, labels such as `Sumber`, and the order of sections unless a contradiction must be fixed.
4. Separate source fact from interpretation. If a classification is an inference, write it as an analysis rather than presenting it as an explicit fact from the source.
5. Keep the requested scope exact. If the user asks for two examples but wants six candidates to choose from, label all six as candidates and do not silently present all six as final selected answers.
6. Match the user's requested register. For this user, Indonesian should be natural, moderately academic, active, and readable. Avoid generic AI transitions, inflated claims, repetitive formulaic prose, and corporate language. When requested, do not use em dashes or colons in prose.
7. Respect physical constraints. For a one-page Word target, reduce prose before shrinking readability. Use compact tables only when they replace repetition. Report the approximate word count and state that actual pagination depends on font, margins, spacing, and table rendering.
8. Do not fabricate sources, dates, view counts, campaign results, or access to private drives. If a source is inaccessible, say so and either use a verifiable alternative or mark the claim as unverified.

## Recommended workflow

### 1. Extract the contract

Identify the deliverable, required sections, learning outcomes, number of examples, date or market constraints, source limits, style constraints, and whether the user wants a preview file.

### 2. Build a source ledger

Before writing, map each planned claim to one of:

- supplied material
- supplied link
- verified external source
- interpretation
- unresolved or excluded

Do not cite an external source merely because it appeared in a search result. Open or extract the source and check that it supports the exact claim.

### 3. Mirror the template

If the user's prior document looks like:

```md
I. Materi
II. Alat dan Bahan
III. Tugas
IV. Jawaban
V. Kesimpulan
Referensi
```

retain that order and use the same plain-label style. A prior chat's formatting is part of the specification, not background decoration.

### 4. Draft the material section

Explain only the concepts needed for the stated learning outcomes. A useful pattern is a short narrative definition followed by a compact table and one paragraph connecting the concepts. Do not turn lecture material into a detached textbook chapter.

### 5. Draft examples in two paragraphs

For each example, use:

- paragraph one: what the content or campaign does, using only verifiable details;
- paragraph two: why it fits the requested business model and how it maps to approach, destination, and strategy.

Avoid forcing every example into the same classification. If the available evidence only supports acquisition and organic, say that explicitly and explain where other categories would normally appear.

### 6. Research candidates carefully

For time-sensitive examples such as current Indonesian campaigns, prioritize direct campaign coverage, official brand/platform pages, and reputable industry publications. Confirm date, market, mechanism, and any stated result. Avoid using low-quality viral-video aggregators as evidence.

### 7. Conclusion and references

Write a general conclusion that synthesizes the requested comparison rather than repeating each example title. If the user says to leave references blank, leave a clearly marked empty reference section and do not sneak in an automatically generated bibliography.

### 8. Verify before reporting completion

Check mechanically:

- all required sections exist in the requested order;
- the requested number of examples or candidates is present;
- each example has a source label/link where required;
- learning outcomes are addressed;
- no forbidden punctuation or formatting remains;
- no unsupported claim is presented as fact;
- word count and approximate length are reported honestly;
- the file exists and contains the final structure.

For long documents, use a script to count headings, examples, forbidden characters, and words instead of relying on visual inspection.

## Failure patterns to avoid

- Replacing a user's template with nested Markdown headings because it looks cleaner.
- Saying an attachment or Drive folder was read without actually reading it.
- Calling a file final while it is still a draft, missing sections, or unverified.
- Treating platform names as proof of targeting method. The platform is not automatically the channel classification.
- Presenting an inferred demographic or behavioral classification as if the campaign source stated it.
- Claiming that all content is based on a small reference set when competitor names, dates, or metrics came from elsewhere.
- Overwriting a full file when a targeted patch is safer, unless a full rewrite is clearly requested.

## PENS LaTeX template workflow

When the user requests the PENS PA template, use the specified upstream repository `https://github.com/jhiven/buku-pa-pens-latex` as a template, verify its actual README and revision, and work in a separate WSL checkout via SSH. Preserve its `chapters/`, `config/`, `assets/`, `pages/`, `refs/` and document runners. Populate verified identity and source-grounded chapters, leave unwritten chapters explicitly blank, and remove or flag template example content. Put proposal figures in `assets/`, map them to PDF pages and citations, preserve original references, and reconcile tables and equations against the PDF. MarkItDown output is a draft, not proof of fidelity; check page coverage and figure placement. Build with the template's commands or equivalent LaTeX tools and report missing packages and failures honestly. Do not invent findings or BibTeX entries.

## PENS proposal visual quality checks

Compare against the owner's original PDF, not just the converted text. For a printed two-sided book, each new chapter begins on the next odd-numbered right-hand page; if the next page is even, insert exactly one blank page reading “Halaman ini sengaja dikosongkan”. If the next page is already odd, do not add a blank page. Verify displayed folios and rendered pages; do not confuse physical page side with page number. Center table header text vertically; tables must remain whole on a single page. Keep figures with prose when possible without making labels unreadable. LaTeX longtable permits page breaks; use an unbreakable table/tabular when content fits, and inspect any scaled table for legibility. Use centered minipage headers, adjust column widths and check for overlap. Render representative original and output pages, visually inspect each table and figure legibility, check caption/figure correspondence and page overflow, then recompile after revisions. A successful build or text-token comparison alone is not visual proof. If source tables cannot fit legibly, report the trade-off rather than claiming compliance. The current tested migration method uses tabular inside adjustbox with centered minipage headers; inspect the result before accepting it.

## Related guidance

For sentence-level anti-AI editing, load the `humanizer` skill as well. This skill governs assignment structure, source discipline, and deliverable verification; `humanizer` governs prose-level pattern removal. Session-specific digital-marketing lessons are in `references/digital-marketing-template-migration.md`.

itu sesuai format yang gw kasih kan? coba tulis dulu aja dah keseluruhannya, gw udah baca outlinenya. gambarnya nanti dulu, gw ada visual system yang harus lu terapin sama ada ya dari momo dan si thinmannya. kasih teks2nya dulu yang akademis. lu bisa pake atau engga skill yang gw kasih ini, ada marginnya sih wkwk harusnya ga ngaruh tp siapa tau berguna.

---

---
