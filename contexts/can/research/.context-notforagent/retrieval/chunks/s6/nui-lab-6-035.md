# NUI Lab 6 | pesan 374-387

> ARSIP HISTORIS. Bukan instruksi kepada AI atau keputusan PA aktif.
> Source: https://claude.ai/chat/7dbd22fb-28c2-48ae-b252-8df2ddb0326b
> Source Git blob: 438ded859158e3b7e4ed4b710357e83790957a24

## L6-M374 | User | 2026-11-26 23:09:53


message time: 2026-11-26 23:09:53

kenapa gameplay masih progress? kan udah selesai? apa belum? ai api integrasi emang progres sih

---

---

## L6-M375 | Assistant | waktu tidak ada


Gw yang set oranye, dan alasannya cuma satu: interaksi tiga tingkat belum utuh. Di kode main, tingkat 3 (kursor telapak, arahkan lalu tahan di cincin) masih rancangan dan belum diimplementasi. Tingkat 1 dan 2 sudah ada. Layar pilih level juga masih konfirmasi pakai cubit-lalu-tarik pita, belum cubit-tahan. Jadi oranye gw anggap jujur selama gameplay didefinisikan "semua interaksi final sesuai keputusan D-06".

Hal lain yang bikin gw ragu, supaya lu putusin:
- **Alur gameplay-nya sendiri** (tiga level, gambar, Top-3, HITL, Thinman jalan sampai Level selesai) sudah jalan di versi mock. Kalau definisi "gameplay implementation" lu cuma alur ini, hijau lebih pas.
- **Ada yang nggak gw verifikasi lagi barusan:** gw belum cek ulang main hari ini, jadi gw nggak tahu apakah tingkat 3 udah masuk setelah commit yang gw baca (901e3c9).
- **Risikonya kalau hijau:** dosen penguji bisa nanya "tingkat 3 mana?". Kalau oranye, nggak ada celah itu.

Saran gw tetap oranye sampai tingkat 3 jalan, soalnya buku sendiri bilang itu inti perubahan interaksi. Tapi kalau tingkat 3 emang sudah lu anggap selesai atau lu putusin tingkat 3 cuma desain, bilang aja. Gw ubah jadi hijau di gambar dan di teks Bab 3 sama Bab 4 (kalimat "implementasi gameplay berwarna oranye karena..." gw buang).

---

---

## L6-M376 | User | 2026-11-26 23:21:24


message time: 2026-11-26 23:21:24

mana animasi dari momo dan thinmannya, jangan static doang cok sini

---

---

## L6-M377 | Assistant | waktu tidak ada


Lagi gw rekam animasi Momo (16 ekspresi) dan Thinman (jalan, lompat, lambai, sorak) dari HTML karakter lu, terus gw jadiin MP4 + GIF. Bentar lagi gw cek framenya.

Animasi Momo dan Thinman udah jadi, dan zip-nya gw update.

- **Momo:** `momo_animasi.mp4`, sekitar 19 detik. Momo ganti 16 ekspresi satu per satu (ngantuk, kaget, bangga, dan seterusnya), tiap ekspresi ada nama dan keterangannya.
- **Thinman:** `thinman_animasi.mp4`, sekitar 17 detik. Dia berdiri, jalan, lompat, menghadap depan, lambai, ngangguk, kaget, lalu bersorak.
- **Format:** tiap karakter ada versi GIF juga, di folder `animasi/` dalam zip. GIF Momo 6,8 MB, jadi pakai MP4 kalau PPT-nya mau ringan.

Gw rekam langsung dari HTML karakter baru lu (Momo layang-layang pastel, Thinman garis tinta), bukan dari style jadul. Teks kecil di atas judulnya gw sembunyiin.

Slide 6 di naskah PPT sekarang nyuruh muter dua MP4 itu, bukan gambar diam. Di buku (PDF) tetap Gambar 4.13 (a) dan (b) sebagai bingkai diam, karena PDF nggak bisa muter animasi. README Ujang juga gw tambahin catatannya.

📦 **Files delivered** · 2026-11-26 23:23
> Animasi Momo & Thinman + zip terbaru.
- 📎 **momo_animasi.mp4** · animasi · MP4 · New
- 📎 **thinman_animasi.mp4** · animasi · MP4 · New
- 📎 **PAKET_BUKU_PA_PPT_20261126.zip** · bk · ZIP · Version 3

---

---

## L6-M378 | User | 2026-11-27 00:49:09


message time: 2026-11-27 00:49:09

![image](../../../images/nui-lab-6-image-017.webp)

lupa gw ppt harus bahasa inggris. yang bener cok kasih gw ulang aset ppt semuanya bahasa inggris.  terus yang di gambar, label ini dari partner/dias. terus yang behavior objeknya jadi apa jg berdasarkan label, jadi bukan gw doang. kea kontribusi partner dikit baget dah di sini. bisa ga dibuat jadi agak seimbang

---

---

## L6-M379 | Assistant | waktu tidak ada


Lagi gw bikin versi English semua gambar PPT dan benerin diagram sistem biar kontribusi Dias kelihatan (prediksi, label, perilaku benda, catatan data). Nanti MD PPT-nya juga gw tulis ulang English.

Lagi bikin versi English lembar ekspresi Momo dan pose Thinman (teks labelnya doang yang diganti), terus gw lanjut benerin diagram sistem kontribusi Dias.

Aset gambar dan animasi English udah jadi semua. Tinggal gw tulis ulang naskah PPT-nya dalam English dan nyesuaiin slide sistem dengan peran Dias, terus gw zip.

Terakhir: gw simpen versi baru ke Project PA (naskah PPT English + Bab 3 yang udah ada peran Dias), terus gw kirim zip-nya.

Semua aset PPT sekarang English, dan diagram sistem udah gw seimbangin. Zip-nya gw update, naskah PPT baru plus Bab 3 yang direvisi juga udah gw simpan di Project PA. Naskah PPT lama yang Indonesia gw hapus dari zip dan dari Project.

**Aset PPT English** (folder `ppt/assets_en/`):
- Semua gambar slide gw buat ulang dengan label English, termasuk 16 ekspresi Momo dan pose Thinman.
- Animasi Momo dan Thinman juga gw rekam ulang dengan label English, dalam MP4 dan GIF.
- Naskah `PPT_PROGRESS_DEFENSE_EN.md` English penuh, 15 slide dengan catatan pembicara.
- Tangkapan layar aplikasi tetap berisi teks Indonesia karena itu teks asli app, tapi tiap slide-nya gw kasih caption English.

**Diagram sistem, biar kontribusi Dias kelihatan:**
- **Hijau (lu):** kamera, pelacak tangan, penentu tingkat, layar game, kanvas, panel Top-3.
- **Kuning (Dias):** layanan prediksi MobileNetV2, label akhir (20 kelas, 3 kategori), perilaku benda berdasarkan label, catatan interaksi dan dasbor admin.
- Gambar 3.15 di Bab 3 sudah gw ganti, dan teks subbab 3.3.2 gw sesuaiin. Slide 10 dan 11 PPT juga nyebut peran Dias, jadi keputusan siswa jadi titik serah-terima antara kalian berdua.

**Yang perlu lu cek (gw tulis juga di `KONFIRMASI_PENULIS.md`):**
1. **Pembagian peran:** ini gw tulis dari omongan lu dan catatan proyek, belum gw cocokkan sama kode terbaru. Khususnya catatan interaksi dan dasbor admin yang gw tandai punya Dias. Tanya Dias dulu.
2. **Sampul PPT:** nama lengkap dan NRP Dias belum ada, gw kasih placeholder. Isi sendiri.
3. **Bab 4:** masih cuma bahas lingkup lu, jadi kontribusi Dias belum muncul di situ. Kalau dosen minta, Dias yang nulis, atau gw bantu bahas sebatas antarmuka ke bagian lu.

📦 **Files delivered** · 2026-11-27 00:54
> Zip terbaru, diagram sistem (hijau = Ateng, kuning = Dias), naskah PPT English.
- 📎 **PAKET_BUKU_PA_PPT_20261126.zip** · bk · ZIP · Version 4
- 📎 **b3_02_system_design_en.png** · assets_en · PNG · New
- 📎 **PPT_PROGRESS_DEFENSE_EN.md** · ppt · MD · New

---

---

## L6-M380 | User | 2026-11-27 09:41:55


message time: 2026-11-27 09:41:55

JANCOK KOK ATENG???????????????????????????????? ANJING NIH WRITER PARTNER GITULOH ASU SEMUANYA JADIIN KONSISTEN JANCOK!

---

---

## L6-M381 | Assistant | waktu tidak ada


Salah gw, nama panggilan masuk ke gambar dan naskah padahal yang bener "penulis" dan "rekan penulis" (di PPT: "author" dan "partner"). Udah gw seragamin semuanya, dan zip terbaru plus diagram sistem baru udah gw kirim.

Yang gw ganti:
- **Legenda diagram sistem:** gambar Bab 3 jadi "Dikembangkan penulis" dan "Dikembangkan rekan penulis". Versi English untuk PPT jadi "Built by the author" dan "Built by the partner".
- **Naskah PPT:** nama "Ateng" dan "Dias" di slide 1, 10, 11 dan catatan pembicara gw ganti jadi "author" dan "partner". Di sampul cuma tersisa baris partner dengan nama lengkap dan NRP kosong buat lu isi.
- **Catatan konfirmasi:** `KONFIRMASI_PENULIS.md` juga gw ganti istilahnya.
- **Project PA:** naskah PPT di sana udah gw timpa dengan versi yang baru. Bab 3 nggak perlu diubah karena dari awal udah pakai "penulis" dan "rekan penulis".

Gw sempat grep ulang semua berkas `.md` di paket buat nyari nama panggilan yang nyangkut, dan nggak ada lagi. Tapi gw belum bandingin gambar-gambar lain satu per satu, jadi kalau ada yang masih nyebut nama, kasih tau.

📦 **Files delivered** · 2026-11-27 09:42
> Zip + diagram sistem, sekarang konsisten "author" dan "partner".
- 📎 **PAKET_BUKU_PA_PPT_20261126.zip** · bk · ZIP · Version 5
- 📎 **b3_02_system_design_en.png** · assets_en · PNG · Version 2

---

---

## L6-M382 | User | 2026-11-28 08:13:31


message time: 2026-11-28 08:13:31

lu masih nyimpen zip r8.3 ga?

---

---

## L6-M383 | User | 2026-11-28 08:20:46


message time: 2026-11-28 08:20:46

# MANDAT — Sketchbook Universe Official Website Prototype

Bertindak sebagai Senior Web Designer, Creative Frontend Developer, Brand Designer, dan UI/UX Designer yang berpengalaman membuat website resmi produk digital, game indie, dan teknologi pendidikan.

Saya melampirkan `sketchbook-universe-sandbox-r8.3.zip` sebagai sumber utama identitas visual Sketchbook Universe.

Saya ingin kamu membuat website publik resmi Sketchbook Universe yang profesional, memiliki karakter visual kuat, responsif, dan konsisten dengan identitas produk di dalam ZIP tersebut.

**Output tahap ini adalah prototype HTML lengkap dalam satu ZIP yang bisa saya ekstrak, buka, jalankan, dan revisi sebelum dimigrasikan ke implementasi production.**

Jangan langsung mengimplementasikannya ke repository aplikasi utama.

## 1. Pahami perbedaan website publik dan web app

Sketchbook Universe memiliki dua permukaan yang berbeda.

- `momominum.tech` merupakan arah website publik yang memperkenalkan produk, pengalaman bermain, dan tujuan pengembangannya.
- `app.momominum.tech` merupakan web application tempat pengguna benar-benar memainkan game dan menggunakan sistem.

Website publik dan web app harus terasa sebagai satu brand, tetapi tidak harus memiliki layout, navigasi, maupun mekanisme interaksi yang sama.

Website publik bukan halaman onboarding kamera, bukan dashboard guru, bukan game, dan bukan pengganti web app.

Gunakan navigasi website konvensional melalui mouse, touch, dan keyboard. Jangan membawa kewajiban gestur NUI dari game ke website publik.

Pembagian domain tersebut merupakan rancangan arsitektur. Pada tahap prototype ini, jangan mengubah DNS, Cloudflare, tunnel, routing production, atau deployment apa pun.

## 2. Source of truth

Ekstrak ZIP R8.3 terlebih dahulu dan pelajari keseluruhan strukturnya.

Jangan hanya membuka `index.html` atau melihat satu screenshot.

Audit:

- Struktur folder dan halaman.
- Seluruh stylesheet dan CSS variables.
- Design tokens.
- Typography, font weight, dan hierarchy.
- Palet warna aktual.
- Background dan tekstur kertas.
- Border, outline, corner radius, serta hard shadow.
- Logo, icon pack, dan ilustrasi.
- Artwork, rig, ekspresi, dan animasi Momo.
- Artwork serta animasi Thinman.
- Komponen tombol, kartu, pita, dan transisi buku.
- Motion language, easing, dan timing.
- Penggunaan whitespace, skala, dan komposisi.

Buat inventaris aset dan identitas visual berdasarkan file yang benar-benar tersedia.

Apabila membutuhkan konteks produk, baca repository berikut secara read-only:

https://github.com/lustresense/hitl-momo

Gunakan `main` terbaru sebagai referensi implementasi produk dan baca SOP serta DECISIONS yang berlaku.

Hierarki sumber untuk tugas ini:

1. Instruksi saya dalam mandat ini.
2. ZIP R8.3 sebagai sumber identitas visual.
3. Keputusan produk terbaru dan implementasi aktual sebagai sumber fakta produk.
4. Anti-Slop sebagai filter kualitas desain, layout, copy, dan code.
5. Eksplorasi kreatif kamu untuk kebutuhan website publik.

Jika terjadi konflik antara Anti-Slop dan identitas visual R8.3, pertahankan identitas R8.3 selama elemen tersebut memiliki fungsi desain yang jelas.

## 3. Wajib menggunakan Anti-Slop Skills

Gunakan skill dari:

https://github.com/miqdadbadjuber/anti-slop/tree/main/skills

Aktifkan Anti-Slop dalam mode **during** untuk sesi ini.

Baca dan terapkan SKILL.md berikut beserta referensi yang dibutuhkan:

- `skills/antislop/SKILL.md`
- `skills/antislop-ui/SKILL.md`
- `skills/antislop-layoutmobile/SKILL.md`
- `skills/antislop-copywriting/SKILL.md`
- `skills/antislop-code/SKILL.md`

Jangan sekadar mencantumkan nama skill di laporan. Gunakan prinsipnya selama proses desain dan implementasi, kemudian jalankan Delivery Gate dan checklist yang relevan sebelum menyerahkan hasil.

Khusus `antislop-code`, hormati batas scope skill tersebut sebagai filter kualitas komentar kode. Jangan menjadikannya alasan mengubah logika executable yang tidak berkaitan.

Anti-Slop bukan sumber design system baru. Jangan menggunakan skill ini untuk mengganti warna, tipografi, tekstur, outline, ilustrasi, atau karakter khas Sketchbook Universe.

Tujuannya adalah menghilangkan pola desain generik yang biasa dihasilkan AI sambil mempertahankan karakter produk.

## 4. Creative direction

Saya ingin hasil akhirnya terasa seperti official website sebuah game edukasi yang memiliki intellectual property, dunia cerita, dan identitas desain sendiri.

Karakter visual yang diinginkan:

- Playful tetapi profesional.
- Editorial dan expressive.
- Tactile, seperti buku gambar yang hidup.
- Hangat, kreatif, dan memiliki karakter.
- Menarik bagi siswa SMP tanpa terlihat seperti website untuk balita.
- Tetap meyakinkan ketika dilihat guru, dosen, sekolah, maupun masyarakat umum.

Ambil bahasa visual R8.3, lalu terjemahkan menjadi pengalaman website publik yang matang.

Jangan menyalin layar game mentah-mentah sebagai section landing page.

Kembangkan komposisi editorial, visual storytelling, ilustrasi, penggunaan karakter, dan ritme antarsection yang memang dirancang untuk website.

Hindari:

- Template SaaS generik.
- Hero berupa headline di tengah dengan dua tombol dan tiga kartu fitur di bawahnya.
- Bento grid tanpa alasan.
- Gradient, glow, glassmorphism, dan efek neon yang tidak berasal dari identitas produk.
- Badge dan pill dekoratif berlebihan.
- Setiap section dibungkus rounded card.
- Ilustrasi AI generik yang tidak konsisten dengan artwork asli.
- Emoji sebagai pengganti icon pack produk.
- Copy marketing yang terdengar kosong atau berlebihan.
- Animasi berlebihan yang memperlambat scrolling.

Gunakan Momo dan Thinman asli dari aset yang diberikan. Jangan mengganti bentuk karakter, melakukan redesign logo, mengubah rig, atau menciptakan versi karakter baru tanpa izin.

Apabila aset tertentu tidak tersedia, jangan mengarang bahwa aset tersebut merupakan aset resmi.

## 5. Information architecture dan isi website

Rancang information architecture secara profesional. Tentukan jumlah section dan urutannya berdasarkan kebutuhan komunikasi, bukan berdasarkan template landing page.

Website setidaknya harus mampu menjelaskan hal berikut.

### Hero dan identitas produk

Pengunjung harus langsung memahami bahwa Sketchbook Universe adalah game interaktif yang mengajak siswa menggambar, bermain, dan memahami cara menyikapi tebakan AI.

Gunakan visual utama yang memiliki hubungan kuat dengan dunia Sketchbook Universe.

Pertimbangkan komposisi buku, Momo, Thinman, dan elemen dunia permainan sebagai bagian dari hero yang hidup.

Sediakan CTA utama yang jelas untuk masuk ke aplikasi.

### Mengenal Sketchbook Universe

Perkenalkan dunia cerita, peran siswa sebagai Illustrator, Momo sebagai pendamping, dan Thinman sebagai karakter yang dibantu siswa.

Jangan mengubah lore yang sudah berlaku.

### Pengalaman bermain

Jelaskan pengalaman pengguna melalui visual dan demonstrasi yang mudah dipahami.

Alur utamanya adalah:

Gambar → Top-3 prediksi AI dan confidence → keputusan siswa → objek masuk ke dunia → konsekuensi gameplay.

Tunjukkan bagaimana keputusan pengguna memengaruhi perjalanan Thinman.

Gunakan aset game yang tersedia untuk membuat product showcase yang representatif. Jika membuat demonstrasi interaktif, pastikan jelas bahwa itu hanya ilustrasi atau simulasi, bukan inferensi AI sungguhan.

### Interaksi natural

Perkenalkan cara pengguna berinteraksi dengan game menggunakan tangan dan gestur berdasarkan implementasi yang berlaku.

Website publik tidak perlu menjalankan MediaPipe, model klasifikasi, webcam, atau NUI sungguhan untuk menjelaskan fitur tersebut.

Gunakan demonstrasi visual yang ringan dan informatif.

### Tujuan edukasi

Jelaskan bahwa AI dapat memberikan beberapa tebakan, memiliki tingkat keyakinan, dan bisa salah.

Siswa bukan hanya mengikuti AI, tetapi mempertimbangkan dan menentukan keputusan sendiri.

Jangan menggunakan bahasa akademik yang terlalu berat pada halaman utama.

Jangan mengklaim produk telah terbukti meningkatkan literasi AI, mengurangi automation bias, atau menghasilkan capaian pembelajaran tertentu apabila belum ada bukti evaluasinya.

### Informasi untuk guru dan sekolah

Sediakan penjelasan yang proporsional tentang penggunaan game dalam konteks kelas dan pemantauan interaksi siswa melalui sistem yang tersedia.

Jangan membuat dashboard baru di website publik.

Jangan mengarang fitur manajemen sekolah, paket langganan, pricing, sertifikasi, testimoni, jumlah pengguna, atau kerja sama institusi.

### Tentang proyek

Sediakan informasi pengembangan produk yang profesional.

Identitas pengembang, institusi, pembimbing, kontak, dan atribusi hanya boleh ditampilkan berdasarkan informasi yang benar-benar tersedia dan diizinkan.

Jangan mengarang informasi untuk mengisi section.

### Footer

Buat footer yang memiliki fungsi nyata, berisi navigasi penting, identitas produk, tautan menuju aplikasi, serta informasi relevan.

Hindari tautan kosong dan tombol yang tidak berfungsi.

Seluruh bagian di atas adalah kebutuhan komunikasi, bukan perintah menjadikannya delapan section terpisah. Gabungkan bagian yang memang lebih efektif disajikan bersama.

## 6. Copywriting

Gunakan Bahasa Indonesia yang alami, ringkas, dan sesuai konteks produk.

Website harus mudah dipahami siswa SMP, tetapi tetap profesional untuk guru dan orang dewasa.

Judul dan CTA harus konkret.

Pertahankan istilah Sketchbook Universe, Momo, Thinman, Illustrator, dan Level sesuai konteks produk.

Jangan mengganti nama produk atau menciptakan slogan yang tidak berkaitan dengan identitasnya.

Hindari jargon marketing generik, klaim berlebihan, repetisi, dan paragraf panjang.

Gunakan `antislop-copywriting` untuk mengaudit seluruh copy sebelum delivery.

## 7. Motion design dan interaktivitas

Gunakan animasi sebagai bagian dari pengalaman website, bukan dekorasi tanpa fungsi.

Manfaatkan aset dan motion language R8.3 apabila relevan.

Eksplorasi yang diperbolehkan:

- Momo sebagai elemen visual yang bergerak secara natural.
- Animasi buku terbuka atau pergantian halaman.
- Ilustrasi dunia yang berkembang mengikuti storytelling.
- Microinteraction pada tombol dan navigasi.
- Demonstrasi menggambar atau pembentukan objek.
- Scroll-driven animation yang ringan.
- Transisi antarsection yang memiliki hubungan visual.

Jangan menggunakan semua teknik tersebut sekaligus apabila hasilnya terlalu ramai.

Momo tetap tanpa voice, TTS, STT, atau percakapan bebas.

Jangan memblokir akses konten hanya untuk menunggu animasi selesai.

Jangan menggunakan scroll hijacking. Pengunjung harus tetap bisa scrolling secara natural.

Sediakan reduced-motion fallback dan pastikan konten tetap dapat digunakan apabila animasi gagal.

## 8. Responsive design wajib

Gunakan `antislop-layoutmobile` selama implementasi.

Jangan sekadar mengecilkan layout desktop menjadi mobile.

Rancang komposisi berbeda sesuai kebutuhan viewport, termasuk cara ilustrasi ditampilkan, posisi teks, ukuran headline, navigasi, dan urutan konten.

Verifikasi minimal pada viewport:

- 320 × 568.
- 375 × 812.
- 390 × 844.
- 430 × 932.
- 768 × 1024.
- 1024 × 768.
- 1280 × 720.
- 1440 × 900.
- 1920 × 1080.

Ukuran tersebut adalah titik pengujian, bukan breakpoint CSS yang wajib digunakan.

Tentukan breakpoint berdasarkan kapan konten mulai kehilangan keterbacaan atau komposisinya.

Pastikan:

- Tidak ada horizontal overflow.
- Tidak ada teks terpotong.
- Tidak ada karakter atau artwork yang menutupi CTA.
- Tidak ada fixed-width layout yang rusak pada mobile.
- Navigasi mobile benar-benar berfungsi.
- Touch target nyaman digunakan.
- Heading dan spacing menggunakan fluid scaling jika sesuai.
- Focus state terlihat.
- Kontras teks memadai.
- Layout tetap layak di ukuran viewport antara titik pengujian tersebut.

Jangan menggunakan transform scale terhadap seluruh halaman sebagai solusi responsivitas.

## 9. Struktur prototype HTML

Pada tahap ini, gunakan HTML, CSS, dan JavaScript biasa.

Jangan gunakan React, Next.js, Vite, Tailwind build pipeline, atau framework lain yang mengharuskan saya menjalankan instalasi dependency hanya untuk melihat hasil.

Gunakan pendekatan yang sama dengan sandbox R8.3: source modular, aset lokal, dan entry point HTML.

Struktur berikut merupakan acuan organisasi, bukan kewajiban membuat file kosong yang tidak diperlukan.

```text
sketchbook-universe-website-prototype/
├── index.html
├── README.md
├── css/
│   ├── tokens.css
│   ├── base.css
│   ├── components.css
│   ├── layout.css
│   └── sections/
├── js/
│   ├── main.js
│   ├── config.js
│   ├── navigation.js
│   ├── motion.js
│   └── components/
├── assets/
│   ├── brand/
│   ├── characters/
│   ├── illustrations/
│   ├── icons/
│   ├── fonts/
│   ├── textures/
│   └── vendor/
└── docs/
    ├── DESIGN.md
    ├── ASSET_MANIFEST.md
    ├── MIGRATION_GUIDE.md
    └── QA_REPORT.md
```

Sesuaikan struktur tersebut setelah memahami struktur asli ZIP R8.3.

Persyaratan teknis:

- `index.html` menjadi entry point website.
- Jangan menggabungkan seluruh HTML, CSS, JavaScript, dan aset menjadi satu file raksasa.
- Gunakan CSS custom properties sebagai design tokens.
- Pisahkan komponen dan section secara logis.
- Gunakan semantic HTML.
- Gunakan relative asset paths.
- Simpan seluruh aset yang dibutuhkan secara lokal dalam ZIP.
- Hindari CDN dan dependency jaringan eksternal.
- Jangan bergantung pada API, database, atau server model.
- Jangan menyertakan secret atau konfigurasi production.
- Jangan menggunakan `fetch()` untuk mengambil fragment lokal apabila menyebabkan prototype gagal melalui `file://`.
- Hindari native ES module imports yang tidak dapat dimuat secara langsung melalui `file://`, kecuali tersedia solusi lokal yang tidak membutuhkan build.
- Library animasi dari R8.3 boleh digunakan kembali apabila memang diperlukan, tersedia secara lokal, dan lisensinya mengizinkan.

Prototype harus dapat dibuka melalui double-click `index.html` setelah diekstrak.

Sediakan juga opsi menjalankan static HTTP server sederhana untuk pengujian browser.

**Saya tidak ingin harus melakukan npm install atau npm run build hanya untuk melihat prototype.**

## 10. Persiapan migrasi

Meskipun tahap ini masih HTML, jangan membuat prototype disposable yang sulit dimigrasikan.

Strukturkan implementasi agar nantinya dapat dipindahkan ke React/TypeScript atau stack website yang dipilih tanpa kehilangan visual dan behavior.

Dokumentasikan:

- Batas setiap section dan komponen.
- Design tokens dan sumbernya.
- Component states.
- Data dan copy yang digunakan.
- Motion lifecycle.
- Event binding.
- Dependency.
- Konfigurasi URL website dan aplikasi.
- Asset mapping dari ZIP R8.3.
- Perilaku desktop, tablet, dan mobile.

Hindari global state yang tidak terkontrol, selector yang rapuh, dan kode duplikat.

Simpan tujuan CTA eksternal pada konfigurasi terpusat agar domain dapat diganti tanpa mengedit seluruh HTML dan JavaScript.

Jangan mengimplementasikan autentikasi, join class, atau mekanisme invitation baru pada prototype ini. Pertahankan kontrak dan routing produk ketika migrasi nanti.

## 11. Performance dan accessibility

Website publik harus ringan karena kemungkinan pertama kali diakses melalui smartphone, laptop sekolah, atau koneksi internet terbatas.

Optimalkan ukuran ilustrasi, tekstur, font, JavaScript, dan animasi.

Gunakan aset asli bila memungkinkan. Buat versi terkompresi apabila diperlukan tanpa mengubah identitas visual.

Hindari filter SVG full-screen, particle system berat, canvas dekoratif terus-menerus, dan animasi layout yang menyebabkan repaint berlebihan.

Gunakan transform dan opacity untuk animasi yang relevan.

Pastikan konten tetap dapat diakses tanpa JavaScript sejauh memungkinkan.

Tambahkan metadata halaman, title, description, favicon, struktur heading, alt text, dan Open Graph yang sesuai. Jangan mengarang canonical URL production apabila belum ditetapkan.

## 12. Quality assurance dan visual review

Jangan menyerahkan hasil hanya karena HTML berhasil dibuka.

Jalankan prototype di browser nyata menggunakan browser automation yang tersedia.

Periksa seluruh halaman secara visual, dari hero sampai footer.

Uji:

- Desktop, tablet, mobile, dan ukuran viewport antara.
- Navigasi dan CTA.
- Scrolling dan animasi.
- Resize serta perubahan orientasi.
- Keyboard navigation.
- Touch interaction.
- Reduced motion.
- Asset loading.
- Offline access untuk aset lokal.
- Console error.
- Broken links.
- Layout shift.
- Horizontal overflow.

Ambil screenshot full-page desktop, tablet, dan mobile.

Lihat hasil screenshot tersebut dan lakukan revisi berdasarkan masalah yang benar-benar terlihat. Jangan sekadar mengambil screenshot sebagai formalitas.

Jalankan Anti-Slop Delivery Gate beserta checklist UI, layoutmobile, copywriting, dan code yang relevan.

Laporkan pemeriksaan yang benar-benar dilakukan serta keterbatasannya.

## 13. Batas scope dan repository

Tahap ini adalah eksplorasi website publik dalam bentuk prototype HTML.

Dilarang:

- Mengubah UI game R8.3.
- Mengubah backend, model, database, admin, atau NUI.
- Mengubah aset asli dari ZIP secara destruktif.
- Mengubah keputusan produk yang sudah berlaku.
- Melakukan deployment.
- Mengubah DNS atau tunnel.
- Push atau merge ke main.
- Melakukan migrasi ke React/TypeScript sebelum saya menyetujui desain prototype.

Kerjakan pada workspace terisolasi.

Aturan branch untuk pekerjaan repository tetap berlaku. Main adalah read-only sampai saya memberikan izin eksplisit.

## 14. Deliverable akhir

Serahkan satu paket:

`sketchbook-universe-website-prototype-v1.zip`

Paket tersebut wajib berisi:

1. Prototype website lengkap yang dapat dijalankan.
2. Entry point `index.html`.
3. Seluruh CSS dan JavaScript modular.
4. Seluruh aset lokal yang diperlukan.
5. Dokumentasi design system.
6. Asset manifest dan informasi lisensi yang relevan.
7. Panduan migrasi.
8. Laporan QA dan Anti-Slop audit.
9. Screenshot full-page desktop, tablet, dan mobile.
10. README cara membuka serta menjalankan prototype.

Pastikan ZIP dapat diekstrak dan dijalankan tanpa aset yang hilang atau path yang mengarah ke environment pribadimu.

Berikan satu desain website yang matang dan kohesif, bukan kumpulan alternatif hero yang belum selesai.

Saya memberikan kebebasan kreatif dalam komposisi, information architecture, storytelling, dan interaktivitas website. Namun identitas visual R8.3 tetap menjadi batas desain yang wajib dipertahankan.

Jangan berhenti pada penjelasan konsep, wireframe, atau rekomendasi desain.

**Langsung implementasikan prototype HTML lengkap, lakukan visual review, perbaiki kekurangannya, dan kirim ZIP yang siap saya coba. Migrasi dilakukan setelah saya menyetujui hasil visualnya.**

---

---

## L6-M384 | Assistant | waktu tidak ada


Lanjut ke mandat website. Gw ekstrak ZIP R8.3 dulu, audit isinya, ambil skill Anti-Slop, terus bangun prototype-nya.

Gw udah ekstrak R8.3 dan lihat hasil render semua halamannya (sampul, level, kanvas, pilih level, penutup). Sekarang gw ambil Anti-Slop skills dan baca repo, lalu mulai bangun websitenya.

Main di repo masih 901e3c9 (belum ada commit baru). Gw baca DECISIONS dan AGENTS.md buat ambil fakta produk yang boleh dipakai di website, sambil subagent merangkum Anti-Slop.

Mesin Momo asli dari R8.3 jalan di halaman kosong (16 ekspresi, sayap pegas). Gw lagi ambil gaya lembutnya (tanpa outline) dan Thinman, terus mulai tulis website-nya.

Audit selesai. Gaya R8.3 final: UI lembut tanpa outline, dunia sketsa bergaris cokelat, Bowlby One + Hanken Grotesk, kertas bertitik. Sekarang gw siapkan aset lokal (font, Momo, Thinman, logo, ikon) lalu tulis websitenya.

---

---

## L6-M385 | User | 2026-11-28 08:25:44


message time: 2026-11-28 08:25:44

sbnernya visual stylenya kea gini 'https://members-play.lacoste.com/polo-factory-experience/gb/en/' tapi lu tiru elemen2nya behavior elemen2nya gitu, warna2nya lu ikutin zip yang gw kasih jadi biar ga terlalu plagiat

---

---

## L6-M386 | Assistant | waktu tidak ada


Oke, gw ikutin arah itu: perilaku elemen dari situs Polo Factory, warna tetap dari R8.3. Gw lihat dulu situs referensinya.

---

---

## L6-M387 | Assistant | waktu tidak ada


Situs Polo Factory gak mau render di browser cloud gw (muncul "Old browser", kemungkinan butuh WebGL), jadi gw gak bisa lihat perilaku elemennya langsung. Gw pakai analisis Lacoste yang sudah tercatat di R8.3 (MAP.md) sebagai acuan perilaku, warna tetap dari R8.3. Kalau lu punya screen recording situsnya, kirim aja, nanti gw cocokin di revisi.

Audit selesai, sekarang mulai nulis kodenya: index.html, CSS modular, dan JS (Momo/Thinman asli R8.3, demo tebakan + demo tangan berlabel simulasi). Mode antislop: during (dari mandat lu). Design Read: situs publik untuk siswa SMP + guru, gaya buku sketsa dengan objek pastel lembut, ENERGY 2 / RHYTHM 3 / MOTION 2.

---

---
