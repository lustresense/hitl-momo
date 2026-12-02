# NUI Lab 6 | pesan 393-393

> ARSIP HISTORIS. Bukan instruksi kepada AI atau keputusan PA aktif.
> Source: https://claude.ai/chat/7dbd22fb-28c2-48ae-b252-8df2ddb0326b
> Source Git blob: 438ded859158e3b7e4ed4b710357e83790957a24

## L6-M393 | Assistant | waktu tidak ada


Gw cek dulu referensi Awwwards yang lu minta, lalu baca lagi kode situs yang sekarang sebelum merombak layout-nya.

Awwwards menolak diakses karena robots.txt-nya tidak bisa dibaca. Gw coba cari lewat search, lalu cek catatan Lacoste dan Anti-Slop yang ada di R8.3.

Halaman `/developers`-nya tidak bisa dibuka, tapi hasil pencarian Awwwards menunjukkan pemenang seperti Lusion dan Locomotive. Gw catat ini sebagai batas yang jujur. Sekarang gw baca catatan Lacoste di R8.3 dan aturan pola terlarang Anti-Slop, supaya desain baru ini tidak jatuh ke pola yang sama.

Gw sudah punya dua hal yang jelas. Pertama, Awwwards sendiri tidak bisa dibuka, jadi gw cuma bisa pakai hasil pencarian (pemenang seperti Lusion dan Locomotive), dan itu harus gw sampaikan. Kedua, aturan R8.3 dan Anti-Slop melarang beberapa pola yang sekarang justru dipakai di situs (hero + kartu, bar 3 langkah, dan semacamnya). Sebelum merombak, gw baca dulu struktur dan API kode yang ada supaya yang sudah jalan bisa dipakai ulang.

Gw sudah baca semua modul yang aktif dan CSS-nya. Sebelum nulis ulang, gw cek CSS demo dan section lama, supaya gaya demo yang sudah jalan tidak rusak.

Gw sudah punya gambaran lengkap. Rencananya gw bangun ulang sebagai versi v2 di folder terpisah (`site2`), dan v1.1 tetap utuh untuk perbandingan. Aset dan modul yang sudah jalan (Momo, Thinman, stage art, demo tebak dan tangan) gw salin apa adanya. Yang berubah adalah layout, tipografi, dan gerak.

Salinan sudah siap. Sekarang gw tulis HTML v2. Semua judul section dibuat sebagai tipografi besar, dan setiap section punya struktur sendiri, tidak lagi hero + kartu.

Sekarang gw tulis fondasi CSS: token warna dari R8.3, base tipografi, dan komponen tombol serta sketsa.

Sekarang gw tulis CSS per section: hero, bab-bab berbasis gerak (buku, rel, demo, tangan), dan chrome (header, menu, spiral, kursor, Thinman berjalan, marquee).

Saya lanjutkan v2. Sebelum nulis JS dan CSS sisanya, gw cek dulu selector dan API modul yang disalin dari v1, supaya markup baru gak bikin error diam-diam.

Dua modul penting sudah kebaca: `world.js` (data level, selector ribbon) dan `hero.js` (cara mount scene dan Thinman). Grep barusan kepotong karena ikut membaca file aset minified, jadi sekarang gw batasi ke modul saja dan potong panjang barisnya.

Dari hasil ini: `play-demo.js` mengekspor `S.initPlayDemo`, `hand-demo.js` mengekspor `S.initHandDemo`, dan `StageScene` membaca `data-crop` plus `data-crop-narrow`, yang sudah cocok dengan markup gw. Namun grep tidak menemukan cara demo mencari container-nya, jadi gw baca langsung dua modul demo itu.

Kedua modul demo ternyata membangun HTML-nya sendiri di dalam `[data-demo]`, jadi markup gw sudah cocok. Dari kode itu ada dua hal yang harus gw sesuaikan: langkah demo butuh `[data-steps] li` yang sekarang belum ada, dan demo ini memakai kelas dari v1 (`t3`, `hand-pad`, `hand-cursor`) yang sudah gw tulis ulang di CSS. Sekarang gw cek API Momo dan Thinman, plus `links.js`, sebelum nulis modul baru yang memakainya.

API-nya sudah jelas: `createThinman` digambar lewat transform di layer SVG, `createMomoIn` mengatur tinggi slot lewat JS, dan `links.js` akan mengisi tautan app dari `config.js`. Sekarang gw cek tiga hal yang masih abu-abu: crop hero di v1, aturan posisi Momo di `momo.css`, dan apakah nama ikon yang gw pakai benar-benar ada di `icons.js`.

Crop hero dan world sama dengan v1, jadi markup scene aman. Dua hal lagi harus dicek sebelum nulis JS: kelas yang dipakai sketch pad dan StageScene (`is-drawable`, `sticker`, dll.) supaya CSS-nya ada, dan apakah ekspresi `Ngantuk` benar-benar ada di mesin Momo.

Semua pemeriksaan selesai, dan API-nya cocok dengan markup gw. Sekarang gw tulis modul JS. Pertama inti scroll, reveal, menu, kursor, dan sisi navigasi.

Modul inti sudah masuk. Sekarang modul yang menempel ke scroll: buku balik halaman, rel horizontal, kalimat yang menyala, marquee, Thinman yang berjalan, dan `main.js`.

Sekarang CSS sisa: chrome (header, menu, indeks sisi, kursor, Thinman, marquee), kalimat Belajar, Guru, Tentang, dan footer.

CSS dan JS sudah lengkap. Sekarang gw sambungkan markup `index.html` ke modul baru: langkah demo, mode rel statis sebagai default tanpa JS, label kursor, tombol jeda animasi, dan atribut reveal.

Semua sambungan markup sudah terpasang. Sekarang gw cek sintaks semua JS, lalu jalankan server lokal untuk tes browser sungguhan.

Sintaks semua file JS lolos dan server lokal jalan. Sekarang gw tulis skrip uji browser: error console, overflow horizontal di 12 lebar layar, interaksi (demo tebak, demo tangan, buku, menu, jeda), serta mode reduced-motion dan tanpa JS.

Hasil ini berguna. Error console nol, demo tebak dan demo tangan berjalan benar, buku bisa dibalik, menu dan jeda berfungsi, dan mode tanpa JS masih menampilkan semua konten. Tapi ada beberapa masalah nyata:

1. **Rel Cara main tidak bergeser.** Teks hitungannya sudah benar ("3 / 5"), tapi transform-nya tetap identitas. Ini harus gw selidiki.
2. **Judul hero kepotong** di lebar kecil, karena kata terpanjang lebih lebar dari layar. Ini sudah terlihat dari `SPAN` yang meluber.
3. **Dokumen melebar horizontal** (`scrollWidth` 4058 px di desktop). Penyebabnya rel yang tidak di-clip dan pita marquee yang bleed keluar.
4. **Kartu Tentang** meluber 54 px di 1440.

Sebagian besar angka `SPAN`/`awake momo` adalah false positive karena elemen itu di-clip induknya. Gw ukur dulu yang benar-benar terjadi.

Sekarang penyebabnya jelas:

- **Rel:** kolom grid ikut melebar sesuai lebar konten rel (`max-content` 4226 px), jadi viewport ikut lebar dan transform-nya menghitung `maxX = 0`. Solusinya kolom `minmax(0,1fr)` plus `overflow-x: clip` pada viewport.
- **Judul hero:** kata terpanjang "memutuskan." dan "Momo menebak." butuh sekitar 9,7em. Ukuran 9vw dengan batas maksimum 9,5rem memuat keduanya di semua lebar, termasuk 320 px. Gw sudah cek rumusnya dengan angka yang terukur.

Gw perbaiki semuanya sekaligus, termasuk marquee dan kartu Tentang.

Perbaikan CSS sudah masuk. Sebelum tes ulang, gw benahi dulu skrip QA-nya: pemeriksaan overflow sekarang mengabaikan elemen yang sudah di-clip induknya (itu sumber false positive tadi), ditambah cek apakah baris hero terpotong, dan scroll dibuat instan supaya `scroll-behavior: smooth` tidak mengacaukan hasil uji.

Lanjut ke sisa pekerjaan v2: cek struktur file dan temuan QA dulu, lalu screenshot dan review visual.

Struktur sudah jelas dan belum ada `docs/`, `README`, maupun zip v2. Sebelum screenshot, gw baca hero dan skrip QA, soalnya cek lebar baris tadi belum benar-benar mengukur teks.

Hero aslinya pakai `.ln:nth-child(2)` untuk indentasi, jadi baris 3 tidak ikut tergeser. Artinya pengukuran QA sebelumnya kurang presisi. Gw perbaiki pengukurannya lalu jalankan ulang bersama screenshot, cek tap target, focus keyboard, dan file://.

Server hidup. Cursor juga aman karena awalnya `opacity: 0`, jadi flag overflow di pojok itu false positive. Sekarang gw baca digest Anti-Slop, karena format laporannya harus mengikuti aturan itu.

Digest ini mengatur bentuk laporan Anti-Slop: tiap butir PASS/FAIL dengan bukti, dan laporan yang memuat satu FAIL tidak boleh dikirim. Jadi gw ukur semuanya dulu sebelum nulis dokumen. Skrip QA baru sekalian ambil screenshot, cek kontras, tap target, fokus keyboard, dan file://.

QA kedua sudah jalan. Hasil utamanya: tidak ada overflow horizontal di 12 viewport, judul hero tidak terpotong, fokus keyboard terlihat di 26 tab stop, file:// jalan tanpa flag, mode reduced-motion dan no-JS aman. Yang masih gagal: empat teks kontras rendah (`hand-screen__hint` sampai 1,09:1) dan logo brand 39 px di mobile. Sebelum memperbaikinya, gw lihat dulu screenshot hero.

Hero-nya kuat: judul Bowlby One besar, baris kedua menjorok, coretan oranye, dan Thinman di atas kertas. Sekarang gw cek CSS untuk empat teks kontras rendah itu, lalu perbaiki sekalian dengan tap target brand.

Penyebab kontrasnya jelas. `.hand` memberi teks warna paper, lalu panel demo yang berwarna paper ikut mewarisi warna itu, jadi hint dan readout hampir tak terlihat. Angka `.rail__n` dan `.page-sheet__n` memakai oranye cerah yang kontrasnya cuma 2,69:1. Sebelum edit, gw review dulu sisa screenshot desktop.

Dari empat screenshot itu, hero, Dunia, flip book, rail, dan marquee sudah terbaca sebagai layout yang intentional dan bukan template. Walker Thinman di bawah sesekali numpuk teks, tapi itu memang elemen dekoratif desktop dan tidak mengganggu pembacaan. Sekarang gw cek bagian Coba, Tangan, Belajar, dan footer.

Coba-guess dan belajar sudah kuat, tapi tangan jelas bermasalah. Hint dan readout di panel demo tangan hampir tidak kelihatan, persis seperti hasil kontras tadi. Belajar memang sengaja mulai pudar lalu menyala per kata saat scroll, jadi itu bukan bug, tinggal dicek bahwa reduced-motion langsung penuh. Sisanya gw lihat dulu: Guru dan Tentang.

Guru dan pinned 1280 sudah kuat. Ada dua masalah di Tentang: kata "Pengembang" pecah di tengah (`overflow-wrap: anywhere` yang tadi gw tambahkan memaksanya), dan label yang tampil di 1280 sedikit tertutup spiral nav. Sekarang mobile.

Mobile sudah terbaca, tapi header di 390 punya masalah nyata. Nama "Sketchbook Universe" menimpa tombol MENU, jadi huruf terakhirnya tertutup. Ini tidak terdeteksi overflow karena elemennya masih di dalam viewport, tapi tetap defect visual. Gw cek sisa mobile dan menu-nya.

Footer mobile ternyata rusak paling parah. Judul footer, wordmark "Sketchbook Universe", tombol CTA, nav pill, dan Momo tidur saling menimpa. Harus diperbaiki sebelum apa pun dikirim. Gw baca CSS footer dan header.

Penyebab footer sudah ketemu. Di mobile, `grid-area` dengan nama area yang tidak didefinisikan membuat semua anak footer menumpuk di satu sel. Sebelum edit, gw cek satu klaim di copy About: "20 kelas" pada model MobileNetV2. Copy ini harus cocok dengan catatan proyek, karena aturan audit mewajibkan tidak ada angka yang dikarang.

Memori mengonfirmasi model MobileNetV2 dan tiga kemungkinan teratas, tapi tidak ada angka "20 kelas", jadi angka itu harus dibuang. Klaim "video tidak direkam" juga belum punya sumber, jadi gw perhalus ke hal yang memang didukung desain: pembacaan posisi tangan berjalan di browser. Sebelum mengedit, gw baca file yang akan diubah.

Logika `scroll-words` sudah benar: di reduced motion dan layar sempit kalimatnya langsung penuh. Sekarang gw terapkan perbaikan. Footer gw tulis ulang karena semua aturannya sudah terbaca, sisanya diedit per bagian.

Semua edit sudah masuk. Sebelum QA ulang, gw cek sisa klaim "rekam" di seluruh kode, dan posisi `.rail__count` supaya tidak bentrok dengan spiral nav di 1280.

Sumber bentrok di 1280 adalah `.rail__count` yang menempel ke tepi kanan. Gw beri jarak 1,25rem dari tepi, lalu tulis cek geometri khusus untuk header, footer, label Tentang, dan spiral nav di tujuh lebar layar.

Hasil QA ulang sudah bersih: hero, overflow, dan fokus lolos di semua lebar, kontras nol gagal, dan header serta footer tidak lagi saling menimpa. Tinggal satu catatan tap target: pill nav footer 43 px, tinggal beda 1 px dari 44. Gw perbaiki itu, lalu cek ulang screenshot mobile yang sudah berubah.

Ini sudah jauh lebih rapi: footer mobile tersusun benar, header 390 hanya menampilkan brand dua baris tanpa tabrakan, dan hint serta readout tangan kembali terbaca. Sekarang gw cek kepatuhan kursor R-39, dimensi OG image, dan apakah wordmark footer benar-benar muat dan tidak terpotong.

Cursor perlu dicek lebih teliti. `.has-cursor *` membuat semua elemen `cursor: none` di desktop, sehingga tombol tidak punya pointer native. R-39 meminta `cursor: pointer` pada kontrol, jadi gw perbaiki: kontrol kembali menampilkan pointer dan cincin kustom tetap ada. Setelah itu gw jalankan click-through per elemen di desktop dan mobile, karena R-35 meminta catatan klik untuk setiap kontrol.

Click-through sudah jalan per elemen, dan ada dua temuan nyata. Pertama, tombol "Berikutnya" di flip book gagal diklik di desktop. Kedua, tombol Pakai, Bukan ini, dan Gambar lagi di demo Coba bisa diklik sebelum ada tebakan, tapi tidak mengubah apa pun, jadi itu kontrol mati. Gw cek daftar lengkapnya dan penyebab pastinya.

Temuannya lebih jelas sekarang. Rentetan "tidak ada state terukur" muncul karena tombol Pakai, Bukan ini, dan Gambar lagi masih terlihat setelah putaran selesai, jadi klik sesudah hasil tidak punya efek. Gw baca alur `play-demo.js` untuk memastikan itu bug, bukan urutan klik saja.

Ternyata ini bukan bug di demo Coba. Tombol Pakai dan Bukan ini yang "tidak berubah" sebenarnya milik demo tangan. Demo itu memang butuh tahan 2 detik, dan hint-nya sudah menjelaskan itu. Yang masih perlu dibuktikan: tombol keyboard di demo tangan bisa memilih, dan klik cepat memberi feedback. Gw cek kodenya sekaligus cari sebab klik "Berikutnya" gagal.

Ada satu celah UX di demo tangan. Klik cepat tidak memberi feedback apa pun, padahal hint hanya bilang "tahan". Gw lihat fungsi `endHold` untuk menambahkan feedback singkat, supaya klik cepat tidak terasa mati.

Keyboard di demo tangan sudah jalan lewat `e.detail === 0`. Yang kurang hanya feedback untuk klik cepat. Gw perlu melihat bagian atas file dulu untuk menempatkan hint dengan benar.

Pola `endHold` sudah jelas. Gw tambahkan feedback singkat untuk tekanan yang dilepas sebelum lingkaran penuh. Setelah itu gw tulis skrip alur yang lebih lengkap untuk demo Coba dan tangan, sekaligus menangkap pesan error penuh dari "Berikutnya".

Flow hasil `qa6` sudah jelas: "Berikutnya" bisa diklik, kontrol demo Coba berganti state dengan benar, dan klik cepat di demo tangan sekarang memberi petunjuk. Berikutnya gw jalankan ulang seluruh QA di kode yang sudah diubah, dan cek struktur folder untuk dokumentasi.

QA sudah selesai dijalankan. Sekarang gw baca laporan-laporannya untuk cari FAIL yang masih tersisa.

Laporan `qa3`, `qa4`, dan `qa2` bersih dari error dan kontras. Ada satu hal yang belum bisa gw baca: struktur `report5` tidak cocok dengan parser gw, jadi hitungan klik-per-elemennya kosong. Gw cek isinya langsung, sekalian verifikasi overflow dan hero di semua 12 viewport.

Overflow, hero, kontras, dan fokus sudah bersih di 12 viewport. Sekarang gw cek hasil klik per elemen baris demi baris.

Hasil per-elemen sudah terbaca. Dari 47 elemen, hanya satu yang benar-benar gagal: tombol "Berikutnya" di desktop (timeout 3000 ms). Gw perlu tahu apakah ini bug di situs atau cuma urutan klik di skrip QA, jadi gw cek cara `qa5.py` mengklik.

Urutan klik di skrip bersifat kumulatif: setiap tautan navigasi menggeser scroll sebelum tombol "Berikutnya" dicoba. Gw ulang persis urutan itu dan tangkap pesan error lengkap, supaya ketahuan apakah tombolnya tertutup elemen lain atau tidak stabil saat di-scroll.

Repro ini mengonfirmasi dua hal. Dalam kondisi awal, "Berikutnya" bisa diklik. Kegagalan B tadi salah sasaran karena selector gw mengambil tautan di menu yang tersembunyi, bukan tautan spiral. Gw ulang urutan persis dari `qa5` sampai indeks 24 dan tangkap log lengkap Playwright di titik gagal.

Akar masalahnya ketemu, dan ini bukan bug situs. Saat klik dilakukan, flip sudah di "Level 3 dari 3", jadi tombol "Berikutnya" memang nonaktif, dan itu perilaku yang benar. Skrip `qa5` membaca status tombol dari awal halaman, jadi kondisinya sudah basi. Sebelum memperbaiki skripnya, gw cek dulu baris 27 sampai 37 dan cara skrip membaca state, supaya empat kontrol demo tangan diklasifikasi dengan benar.

Hasil `[30]` sampai `[34]` sekarang jelas. Klik cepat di demo tangan memang tidak mengubah state yang diukur skrip. Itu terjadi karena indikator yang berubah adalah petunjuk, dan petunjuk itu tidak ikut diukur `STATE_JS`. Tombol "Lihat contoh gerakan" juga hanya mengubah `body`, jadi gw perlu baca kode contoh gerakannya untuk memastikan animasinya memang jalan.

Contoh gerakan ternyata berjalan. Ia memilih "Pakai Balok" sekitar 3,1 detik dan "Bukan ini" sekitar 5,7 detik, sedangkan `qa5` cuma mengecek 500 ms. Gw tulis ulang pemeriksaan klik-per-elemen (`qa7`) dengan tiga perbaikan: status tombol dicek saat klik, demo tangan diuji dengan klik cepat dan tahan, dan contoh gerakan diperiksa setelah animasinya selesai. Laporan `qa5` tetap disimpan sebagai catatan run pertama.

Hasil desktop belum bersih, dan ini penting. Dua tombol flip, "Sebelumnya" dan "Berikutnya", terbaca enabled saat status masih "Level 3 dari 3", dan klik ke keduanya tidak mengubah status. Pada repro sebelumnya tombol "Berikutnya" di posisi yang sama justru nonaktif, jadi ada dua kemungkinan: status tertinggal karena animasi scroll lambat, atau tombol dan status tidak sinkron. Gw baca logika `flip-book.js` untuk memastikan.

Sekarang jelas. `paint()` menghitung `count` halaman yang sudah terbalik, lalu status diberi label "Level X dari N" dari `count`. Karena itu "Level 3 dari 3" tampil baik saat `count` 2 maupun 3. Pada `count` 2, tombol "Berikutnya" masih enabled, dan klik sekali membalik halaman terakhir lalu menonaktifkan tombolnya. Jadi perilakunya benar. Yang salah adalah kriteria skrip gw, yang hanya membandingkan teks status. Gw perbaiki dengan membandingkan status plus kedua tombol, lalu menguji urutan lengkap Level 1 sampai 3 dan kembali.

Skrip `qa8` gagal di tengah urutan flip, bukan di penilaian. Tombol "Sebelumnya" ternyata nonaktif saat diklik, padahal seharusnya belum. Ada kemungkinan animasi scroll `S.scrollToY` belum selesai dalam 1,4 detik, jadi status yang gw baca masih lama. Gw pantau langsung setiap klik dengan interval 200 ms untuk membedakan dua penyebab itu.

Sekarang gw punya bukti yang jelas, dan ini bug nyata di situs, bukan di skrip. Setelah klik "Berikutnya" ketiga, scroll sudah sampai ujung rentang, tetapi status tetap "Level 3 dari 3" dengan `nextDis` masih false. Artinya `count` hanya 2, sehingga halaman terakhir tidak pernah dianggap selesai terbalik, dan tombolnya tetap aktif tanpa efek. Gw cek fungsi `rangeProgress` dan nilai transform halaman terakhir di ujung rentang untuk memastikan penyebab selisihnya.

Penyebabnya ketemu. `goTo()` menghitung `span` dari `offsetHeight` (bilangan bulat), sedangkan `rangeProgress()` memakai `getBoundingClientRect().height` (pecahan). Selisih sub-piksel itu, lalu dikali 3 untuk halaman terakhir, membuat `local` berhenti di sekitar 0,9994. Akibatnya halaman terakhir secara visual sudah berbalik penuh, tetapi `count` tetap 2 dan tombol "Berikutnya" tidak pernah nonaktif. Perbaikannya: pakai ukuran rect yang sama dengan `rangeProgress`, dan tambahkan margin 2 px ke semua target termasuk level terakhir, seperti yang sudah dilakukan untuk level tengah.

Setelah perbaikan, tiga kali "Berikutnya" menghasilkan `p = 1`, halaman terakhir pada `rotateY(-180deg)`, status "Level 3 dari 3", dan tombol "Berikutnya" nonaktif dengan benar. Sekarang gw jalankan ulang klik-per-elemen desktop lengkap, termasuk urutan flip maju dan mundur yang sebelumnya crash.

Klik-per-elemen desktop sekarang bersih: 47 dari 47 elemen OK, 0 error konsol, dan urutan flip Level 1 ke 3 lalu kembali ke 1 lolos dengan status serta kedua tombol. Perubahan flip dan demo tangan bisa memengaruhi regresi lain, jadi gw jalankan ulang regresi interaksi, viewport, geometri, dan klik mobile, supaya laporan akhir memakai angka dari kode yang sudah final.

Semua regresi sekarang bersih. Interaksi, viewport, fokus, kontras, file://, reduced-motion, no-JS, geometri, dan klik mobile semuanya lolos tanpa error. Yang tersisa untuk dokumentasi adalah audit Anti-Slop per butir, jadi gw baca daftar butir dan format laporannya dari `ANTISLOP_DIGEST.md` dulu.

Ada 70-an butir gate, dan aturannya jelas: satu FAIL berarti laporan tidak boleh dikirim. Jadi tiap butir harus gw cek dengan bukti nyata sebelum menulis `QA_REPORT.md`. Gw jalankan pemeriksaan statis untuk butir-butir yang bisa dibuktikan dari kode, mulai dari meta halaman, gradien, bayangan, pil, buzzword, font, dan gambar.

Pemeriksaan statis ini menghasilkan bukti untuk sebagian besar butir: meta, satu h1, landmark, lang, tidak ada `outline: none`, tidak ada glassmorphism, tidak ada glow, tidak ada monospace, tidak ada panah, dan tidak ada buzzword. Masih ada beberapa butir yang perlu dibuktikan lebih jauh: urutan heading, aturan pil, tracking huruf kapital, nilai bayangan, render daftar tim saat data kosong, dan konten "facts__q". Gw cek itu sambil menjalankan klik-per-elemen untuk viewport tablet 768, karena gate R-35 meminta breakpoint mobile dan tablet.

Tablet 768 juga lolos 47 dari 47 tanpa error. Heading sudah berurutan (satu h1, lalu h2, lalu h3 tanpa loncat level), dan daftar tim memang tidak menampilkan data kosong. Ada empat hal yang perlu dicek lebih dalam sebelum menulis dokumen: label kapital dengan tracking 0,08em, empat elemen dengan pill 999px, pemakaian bayangan besar, dan pemakaian palet. Gw cek juga state hover dan disabled, serta alt gambar hero.

Pemeriksaan ini menemukan empat hal yang perlu tindakan kecil: tracking 0,08em pada label kapital, gambar hero yang `alt=""` padahal berisi adegan, satu aturan `:active` saja, dan token `--su-sky` yang tidak dipakai. Pill dan bayangan besar masing-masing sudah punya fungsi yang jelas, jadi tidak perlu diubah. Gw turunkan tracking label ke 0,05em, lalu cek aturan `:active` dan `role=`, sekaligus melihat hero dan flip hasil terbaru.

Hero, flip, dan tombolnya sudah bersih secara visual. Panah di tombol "Mainkan" dan "Berikutnya" berfungsi sebagai penunjuk arah atau tautan keluar, jadi tidak termasuk panah dekoratif yang dilarang R-08. Gambar hero masih `alt=""`, padahal adegannya ikut menyampaikan konteks game, jadi gw beri alt deskriptif berdasarkan apa yang terlihat di layar.

Alt sudah terpasang, dan tidak ada em dash atau en dash di HTML. `node --check` juga lolos untuk semua modul JS. Sekarang gw jalankan ulang QA setelah perubahan ini, mulai dari meta, viewport, geometri, dan regresi interaksi.

Regresi viewport, interaksi, geometri, dan file:// sudah lolos setelah perubahan v2. Tinggal klik-per-elemen terakhir di tiga breakpoint, yang sekaligus menjadi bukti R-26 dan R-35 untuk laporan.

Klik-per-elemen final lolos di tiga breakpoint: desktop 1440 (47 dari 47, termasuk urutan flip), mobile 390 (47 dari 47), dan tablet 768 (47 dari 47), semuanya tanpa error konsol. Sebelum menulis dokumen, gw kumpulkan fakta konfigurasi, lisensi GSAP, dan ukuran aset supaya manifest dan panduan migrasi akurat.

Semua data konfigurasi dan lisensi sudah terverifikasi: satu-satunya URL eksternal ada di `config.js`, GSAP 3.15.0 membawa header lisensi GreenSock, dan urutan script memakai `defer` tanpa ES module. Gw perlu tahu asal `grain.svg` dan apakah paket R8.3 asli masih ada di disk untuk dijadikan rujukan di manifest.

Dua hal penting muncul. Favicon identik dengan R8.3, dan font yang dipakai ada salinannya di folder proyek lain. Gw cek salinan engine, ikon, dan font satu per satu dengan `cmp` supaya manifest menyatakan "identik" hanya kalau memang benar.

Enam berkas inti identik byte demi byte dengan paket R8.3, dan font identik dengan salinan proyek yang berlisensi SIL OFL 1.1 sesuai `fonts.css` di R8.3. Sebelum menulis manifest dan QA, ada dua butir lagi yang perlu bukti: `role="img"` harus punya nama aksesibel, dan media harus punya ruang cadangan.

Dua bukti itu sekarang lengkap. Setiap `role="img"` punya `aria-label`, dan logo SVG memang berasal dari logo milik Owner di R8.3. Sebelum menulis manifest, gw cek dua gambar terakhir yang akan dipakai dalam paket: pratinjau OG dan tampilan mobile hero, karena deskripsi di manifest harus sesuai dengan apa yang terlihat.

Gambar OG dan tampilan mobile sudah sesuai rencana. Tapi di mobile ada hal yang perlu gw cek: kata kunci "Illustrator", "Thinman", dan "Momo" di paragraf hero tampil sebagai kapsul hitam. Itu bisa dianggap badge dekoratif oleh R-09, jadi gw cek markup dan CSS-nya sebelum memutuskan apakah perlu diubah.

Kata kunci itu adalah chip gelap R8.3 dengan radius 8px, bukan pil, dan memang dipakai sebagai penanda istilah game di satu paragraf. Ini aturan visual pemilik yang sudah ada di R8.3, jadi tidak perlu diubah dan cukup dijelaskan di dokumen. Sekarang gw tulis dokumentasi, mulai dari membuat folder `docs/`.

Dokumen inti sudah ditulis. Ada dua klaim di manifest yang belum gw buktikan: bahwa `logo-bnw.svg` dipakai di footer dan bahwa tidak ada aset buatan AI. Gw cek pemakaian logo dan em dash di semua dokumen, lalu perbaiki klaim yang belum terbukti itu.

Pemeriksaan ini menemukan dua klaim yang salah dan harus diperbaiki. `logo-bnw.svg` tidak dipakai di halaman mana pun, sehingga baik manifest maupun DESIGN keliru menyebut footer dan versi hitam putih. Gw koreksi keduanya.

Manifest dan DESIGN sudah dikoreksi, dan tidak ada em dash atau en dash di mana pun. Sekarang gw tulis `QA_REPORT.md`. Setiap butir gate dicatat satu baris dengan bukti, dan tabel klik per elemen dari tiga viewport akan gw tambahkan dari data JSON hasil run terakhir supaya tidak ada salin tangan yang bisa meleset.

Laporan utama sudah ada. Sekarang gw buat lampiran tabel klik per elemen langsung dari JSON tiga run terakhir, lalu cek jumlah baris dan status OK di setiap viewport.

Lampiran tabel sudah masuk, 47 baris per viewport dengan semua OK, dan tidak ada em dash atau en dash di seluruh dokumen. Sebelum membuat zip, gw cek dua hal: daftar isi folder situs supaya tidak ada berkas nyasar, dan logika `links.js` yang diklaim menyembunyikan daftar kosong.

`renderPeople` memang keluar lebih awal saat daftar kosong, dan kontainer tetap `hidden` dari HTML, jadi klaimnya benar. Folder root bersih, hanya berisi README, assets, css, docs, index.html, dan js. Sekarang gw buat zip v2 dengan struktur folder yang sama seperti v1.1, lalu memverifikasinya dengan mengekstrak ke folder kosong baru.

Zip v2 sudah lolos verifikasi: 55 berkas, CRC bersih, 0 kegagalan sintaks JS termasuk aset, dan tidak ada dash. Pengguna pernah meminta video dari hasil unzip, dan dari konteks sesi dia sedang memakai ponsel. Jadi gw rekam dua video dari salinan yang sudah diekstrak lewat `file://`: satu versi mobile potret 390x844, satu desktop 1440x900. Keduanya memakai Playwright dan memeriksa konsol selama perekaman.

Dua video sudah terekam tanpa galat konsol. Sebelum dikirim, gw cek ulang isi dokumen terhadap bukti yang ada, karena beberapa klaim di QA_REPORT dan DESIGN belum gw verifikasi.

Hasil cek menunjukkan beberapa klaim di QA_REPORT dan DESIGN salah. Contohnya jumlah reduced-motion (5 berkas, bukan 22), klaim lembar bergerigi dengan lubang spiral (tidak ada di CSS), dan klaim "tanpa oranye dekoratif" (ada coretan oranye di hero). Gw lihat dulu kedua contact sheet video, lalu cek sisanya.

Dua video sudah terlihat berjalan dari hero sampai footer tanpa layar error. Hasil cek menemukan satu gate yang tidak bisa gw luluskan dengan jujur, yaitu urutan Design Read. Sebelum memutuskan apa yang dikirim, gw cek beberapa klaim lain yang masih terbuka.

Hasil cek ini membetulkan beberapa klaim lain. Tombol kedua dan semua tautan anchor sudah sesuai data. Yang salah ada di pemakaian pil, tinggi logo, dan daftar warna. Satu hal lagi perlu dipastikan sebelum menulis ulang dokumen: selector persis untuk setiap pemakaian warna.

Pengecekan selector sudah selesai. Dua temuan penting: lembar `.sheet` punya `.sheet__spiral` (jadi motif lubang spiral ada, tapi belum gw cek bentuknya), dan kuning di Belajar dipakai untuk kotak catatan jujur, bukan sorotan kata. Gw cek dua hal itu dan token yang belum terdaftar di DESIGN sebelum menulis ulang dokumen.

Motif jilid spiral ternyata nyata (`.sheet__spiral`, pengulangan SVG di tepi atas), tapi kata "bergerigi" tidak ada di CSS, jadi harus dihapus. Dua token belum terdaftar di DESIGN, yaitu `--su-green` dan `--su-orange-press`. Gw cek pemakaiannya dulu.

Sudah cukup bukti. Berikut keputusan yang gw ambil:

- **Gate yang gagal:** urutan Design Read. DESIGN.md ditulis setelah build v2 selesai, dan tidak ada bukti dibuat sebelum build v1. Itu tidak bisa dibuat lulus secara surut. Digest bilang satu butir gagal berarti jangan kirim, jadi zip dan laporan gw tahan dan gw serahkan keputusannya ke lu.
- **Video:** lu minta eksplisit, dan isinya merekam build yang sama. Gw kirim, dengan catatan bahwa itu bukan tanda lulus.
- **Dokumen:** QA_REPORT, DESIGN, dan ASSET_MANIFEST gw tulis ulang dengan hanya klaim yang sudah dicek, supaya zip siap kalau lu memutuskan menerimanya.

Mulai dari laporan QA. Baris pertamanya harus persis sesuai aturan digest.

Pengosongan sudah beres, jadi sekarang gw bangun ulang QA_REPORT dari teks gate yang sudah dicek, lalu tulis DESIGN.md dan ASSET_MANIFEST.md dengan koreksi, dan patch dua dokumen kecil. Tabel klik per elemen dibuat ulang dari JSON, dengan format sel yang sudah dibersihkan.

Tabel sudah dibangun ulang dari data, tapi ada satu angka yang salah dan harus gw cek. Builder menghitung 11 elemen tidak terlihat di mobile dan 12 di tablet, sedangkan QA_REPORT menulis 4. Gw cek elemen mana saja yang dicatat tidak terlihat sebelum mengubah klaim.

Temuan ini mengubah dua klaim penting. Pertama, 9 tautan spiral dan 2 tombol halaman (Sebelumnya dan Berikutnya) disembunyikan di mobile dan tablet, jadi klaim "tombol tetap bekerja di 390 dan 768" di DESIGN salah. Kedua, "Berhenti menggambar" tidak terlihat di desktop saat diuji, jadi klaim "47 dari 47 diklik" juga salah. Gw cek CSS-nya dulu supaya klasifikasi "disembunyikan oleh desain" tepat.

CSS menyembunyikan seluruh navigasi flip di bawah 62rem dan saat reduced motion, jadi itu sengaja. Tapi "Berhenti menggambar" tidak terlihat di desktop saat diuji. Itu bisa jadi bug pada cara keluar dari mode gambar, jadi harus gw cek sebelum klaimnya ditulis.

Ternyata klasifikasi "disembunyikan oleh desain" benar. Tombol "Berhenti menggambar" hanya ditampilkan untuk pointer sentuh (`btn("draw-mode").hidden = !coarse`), dan di desktop menggambar sudah aktif tanpa tombol itu. Jadi tidak ada bug. Klaim yang salah tinggal tiga: angka "47 dari 47", "4 tautan spiral", dan klaim tombol flip yang bekerja di 390 dan 768. Gw perbaiki ketiganya, lalu cek ulang tanda hubung.

Semua koreksi sudah masuk, dan tidak ada tanda hubung panjang di dokumen. Sekarang gw bangun ulang zip v2 dari folder yang sudah dikoreksi, lalu memverifikasinya dengan ekstraksi ke folder kosong baru. Video gw salin ke folder kerja dengan nama yang jelas. Sekalian gw baca file area proyek untuk mencatat batasan mandat dari lu.

Zip v2 sudah lolos verifikasi: 55 berkas, CRC bersih, nol galat sintaks JS, docs lengkap, dan tidak ada tanda hubung panjang. Dua video sudah disalin dan terbaca sebagai H.264. Mandat dari lu soal repo read-only termasuk batasan yang harus tetap tercatat, jadi gw simpan ke file area proyek. Setelah itu gw kirim dua video yang lu minta.

Dua video sudah gw kirim: `sketchbook-universe-prototype-desktop.mp4` (68 detik, 1440x900) dan `sketchbook-universe-prototype-mobile.mp4` (49 detik, 390x844). Isinya jalan dari hero sampai footer, termasuk Dunia, Cara main, demo tebakan, dan demo tangan. Ini rekaman Chromium dari build v2, bukan dari HP.

Zip v2 sudah jadi, tapi gw tahan bersama screenshot dan QA report. Satu gate Anti-Slop gagal: "Design Read dideklarasikan sebelum membangun". DESIGN.md ditulis setelah build selesai, dan itu tidak bisa dibenerin surut. Aturan digest bilang laporan dengan FAIL jadi tidak dikirim sebagai lulus, jadi keputusannya gw serahin ke lu:
- **Terima build ini dengan catatan FAIL itu.** Gw kirim zip dan screenshot. Gw condong ke opsi ini, karena FAIL-nya soal urutan proses, bukan tampilan.
- **Bangun ulang dengan Design Read ditulis dulu.** Lebih lama, dan hasilnya belum tentu beda.

Sebelum kirim, gw cek ulang QA report dan menemukan klaim yang gw tulis tanpa bukti. Sudah gw koreksi: file reduced-motion ada 5, bukan 22. Pil ada di navigasi spiral, footer, menu, dan langkah demo, bukan di CTA header. "Lembar bergerigi" tidak ada di CSS. Tombol Sebelumnya dan Berikutnya juga disembunyikan CSS di bawah 62rem, jadi klaim lama bahwa tombol itu tetap jalan di 390 dan 768 salah.

Yang perlu lu putuskan atau konfirmasi:
- Asal `og-image.png` dan `hero-poster.webp` belum tercatat, jadi hak pakainya perlu lu pastikan.
- Kalimat soal pencatatan interaksi di Tentang dan Guru belum disetujui.
- Panah ada di 6 dari 9 tombol. Kalau menurut lu itu kebanyakan, bisa dikurangi.

Soal tipografi: judul hero mentok di 9,5rem, turun dari 12rem karena keluar wadah di layar sempit. Desktop bisa dibuat lebih besar, tapi harus tes overflow ulang. Apakah ini sudah tidak slop, itu penilaian lu, bukan gw.

Belum diuji: Firefox, Safari, HP asli, dan pembaca layar. Performa belum diukur. Halaman Lacoste tidak bisa dibuka dari sandbox, dan Awwwards hanya terbaca dari cuplikan pencarian. APP_URL belum dites dari internet publik, dan teks lisensi OFL serta GSAP belum disalin ke paket.

Batasan mandat (repo utama read-only, tidak ada perubahan DNS atau deploy) sudah gw simpan ke memori proyek. Mau zip dan screenshot dikirim? Tinggal bilang opsi (a) atau (b).

📦 **Files delivered** · 2026-11-29 05:52
> Rekaman Chromium dari build v2 yang sekarang. Desktop 1440x900 (68 detik) dan mobile 390x844 (49 detik). Ini bukan rekaman dari perangkat fisik.
- 📎 **sketchbook-universe-prototype-desktop.mp4** · web · MP4 · New
- 📎 **sketchbook-universe-prototype-mobile.mp4** · web · MP4 · New

---

---
