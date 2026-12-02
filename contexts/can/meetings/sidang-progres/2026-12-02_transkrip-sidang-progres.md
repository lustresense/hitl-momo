> Catatan arsip (2026-12-02): transkrip ini disusun dari rekaman audio sidang progres oleh Owner. Untuk repo publik, nama mahasiswa sidang berikutnya dan nama dosen pada obrolan latar disamarkan; isi teknis tidak diubah. Menurut `SOURCE_OF_TRUTH.md`, ucapan langsung penguji di sini lebih kuat daripada ringkasan AI. Pernyataan teknis presenter tetap harus dicek ke source; lihat `2026-12-02_catatan-revisi-sidang-progres.md`.

# Catatan Naratif: Sidang Progress PA - Sketchbook Universe (2 Desember 2026)

Sumber: Rekaman audio *Sidang Progress PA* (2 Desember 2026) | Bahasa: Indonesia (presentasi asli berbahasa Inggris diterjemahkan setia pada bagian naratif; bahasa asli dipertahankan pada bagian verbatim) | Mode: A (Naratif Setia) + Verbatim | Pembicara: Prof. Tri (Pembimbing/Moderator), Farchan (Presenter), Penguji 1, Penguji 2

### 1. Pembukaan dan Pemaparan Konsep Umum serta Lini Masa Pengembangan

Sidang *progress* dibuka oleh Prof. Tri yang memberikan waktu tujuh menit kepada Farchan untuk menyampaikan presentasi. Farchan memaparkan progres Proyek Akhirnya yang berjudul *Sketchbook Universe*, yakni sistem literasi kecerdasan buatan (*AI literacy*) untuk siswa sekolah menengah pertama (SMP). Inti teknis yang ia kembangkan adalah *finger tracking* berbasis MediaPipe di dalam simulasi interaktif berjenjang dengan mekanisme *human-in-the-loop*. Presentasi dibagi menjadi tiga bagian: arsitektur dan lini masa sistem, komponen yang telah dibangun (antarmuka, karakter, cerita, *gameplay*, serta keputusan *human-in-the-loop*), dan video demo.

Untuk memetakan pengerjaan penelitian dan pengembangan (*R&D*), Farchan menggunakan tata letak *fishbone*. Ia menjelaskan bahwa tahap perancangan konsep telah diselesaikan pada semester 6, sedangkan pengumpulan materi dan perakitan (*assembly*) pada semester 7 telah rampung sebanyak 12 item. Alur permainan sudah dapat dimainkan dari awal hingga akhir, tetapi masih memerlukan optimasi karena beberapa bagian mengalami *lag*. Integrasi API AI telah diselesaikan bersama rekannya, Dias, dalam satu repositori (*monorepo*), dan pengujian fungsional otomatis untuk pemanggilan prediksi sudah berhasil (*passed*), meskipun pengujian kamera nyata bersama pengguna akhir belum dilakukan.

### 2. Arsitektur Sistem, Pipeline NUI, dan Penyederhanaan Tiga Level Interaksi

Farchan menguraikan arsitektur sistem yang terdiri atas tiga lapisan, dengan bagian berwarna hijau sebagai porsi pengerjaannya dan warna kuning sebagai porsi Dias. Lapisan pertama berjalan di peramban (*browser*) siswa, mencakup MediaPipe, kanvas gambar, maskot, dan dunia permainan 2D. Lapisan kedua berupa klasifikasi AI di sisi server (bagian Dias), di mana goresan gambar dikirim ke *endpoint* prediksi sebagai citra berukuran 28x28 piksel untuk diproses model MobileNet dan menghasilkan tiga tebakan teratas beserta tingkat keyakinannya (*confidence*). Lapisan ketiga merupakan titik temu (*hand-off point*) mekanisme *human-in-the-loop*, tempat siswa menentukan label akhir objek dengan memilih menerima (*accept*), mengoreksi/mengganti (*correct/override*), atau menggambar ulang (*redraw*).

Selanjutnya, Farchan memaparkan arsitektur *Natural User Interface* (NUI) miliknya yang menggunakan versi ketujuh dan tidak dilatih dari nol. Proses utama dijalankan di *Web Worker* pada CPU agar permainan tidak tersendat (*stutter*). Fitur *low-light boost* otomatis menyala ketika tangkapan gambar gelap. MediaPipe mendeteksi hingga dua tangan, namun sistem mengunci tangan pemain utama (*hand lock*) dan mengabaikan tangan lain. Apabila MediaPipe kehilangan deteksi tangan, model YOLO akan mengambil alih untuk mendeteksi kembali keberadaan tangan. Terdapat pula dua mekanisme cadangan (*fallback*): jika *Web Worker* gagal berjalan, MediaPipe berpindah ke *main thread*; dan jika tidak ada kamera, kontrol beralih ke *mouse*, sentuhan (*touch*), atau *trackpad*.

Terkait desain interaksi, Farchan menyampaikan bahwa rancangan awal memiliki terlalu banyak gestur sehingga membingungkan dan sering tertukar saat ia uji sendiri. Oleh karena itu, ia menyederhanakan seluruh interaksi menjadi satu gestur cubitan (*pinch*) yang digunakan dalam tiga tingkat: (1) aksi tunggal dengan *pinch* dan tahan di area kamera mana saja; (2) dua pilihan dengan membagi layar kamera menjadi zona setara lalu *pinch* dan tahan di zona pilihan; serta (3) kursor telapak tangan (*palm cursor*) untuk target kecil, di mana kursor mengikuti gerakan telapak tangan hingga ditahan pada target.

### 3. Desain Visual, Karakter, Peran Cerita, dan Mekanisme Human-in-the-Loop

Untuk desain visual, Farchan menerapkan metafora buku sketsa (*sketchbook metaphor*) dengan kertas bertitik (*dot paper*), warna hijau daun untuk maskot bernama Momo, serta aksen oranye sebagai penanda area interaksi siswa. Tampilan aplikasi telah dibandingkan dengan prototipe yang disetujui pada sembilan layar dan animasinya telah selesai. Pada perancangan karakter, Farchan sempat membuat sketsa dua kandidat maskot, yakni awan dan layang-layang. Ia memilih layang-layang karena bagian-bagiannya terpisah sehingga mudah dianimasikan dan dapat bergerak bebas, berbeda dengan bentuk awan yang tidak beraturan. Maskot Momo memiliki 16 ekspresi, sedangkan karakter *Thinman* digambarkan sebagai figur garis (*stick figure*) bertinta hitam dengan sembilan pose samping dan enam pose depan. Dalam narasi permainan, siswa berperan sebagai ilustrator, Momo sebagai pemandu, dan *Thinman* sebagai karakter garis yang membutuhkan pijakan padat sehingga hanya bisa dibantu oleh gambar buatan pengguna. Setelah menggambar, siswa disuguhkan tiga tebakan dari model MobileNet milik Dias untuk diterima, diganti ke tebakan kedua/ketiga, diganti objek lain, atau digambar ulang.

### 4. Pemutaran Video Demo

Farchan memutar rekaman video demo yang diawali tampilan pemuat (*loader*) khusus untuk menjalankan *cold start* MediaPipe. Ia menjelaskan bahwa penempatan inisialisasi di *loader* dilakukan agar aplikasi tidak terasa *lag* saat kamera baru dinyalakan; pada tahap ini pengguna juga dapat memasukkan nama untuk pencatatan data ke admin. Video kemudian menampilkan animasi bangunnya Momo, interaksi gestur *pinch* level pertama di seluruh area kamera, tiga kartu tutorial penggunaan NUI (pengenalan *Thinman*, aturan, dan memulai menggambar di kanvas), serta tampilan aksi *human-in-the-loop* yang memuat tiga prediksi AI. Di sela pemutaran video demo, terdengar obrolan latar belakang para dosen mengenai pengaturan dan penggeseran jadwal sidang kelompok lain. Setelah demo berjalan hingga tahap *human-in-the-loop*, Prof. Tri meminta Farchan mempercepat pemutaran dan langsung membuka sesi tanya jawab sembari membiarkan video demo tetap berjalan.

### 5. Sesi Tanya Jawab dengan Penguji 1: Ruang Lingkup, Akurasi Gestur, YOLO, dan Benchmark

Penguji 1 membuka pertanyaan dengan memastikan pembagian pengerjaan antara Farchan dan Dias. Farchan menegaskan bahwa bagiannya meliputi NUI, desain visual, alur cerita (*storyline*), maskot, serta mekanisme menggambar dengan gestur menggunakan PC dan *webcam*. Penguji 1 kemudian menanyakan kalibrasi dan akurasi antara tangkapan kamera dan hasil gambar pengguna. Farchan menjelaskan bahwa pengguna menggambar objek (seperti jembatan/tangga) untuk membantu *Thinman* melintas. Dari hasil pengujian pribadinya, NUI sudah cukup akurat dan ia telah menambahkan teknik penghalusan (*smoothing*) karena sebelumnya goresan masih bergetar (*jitter*), serta menambahkan YOLO untuk membantu deteksi pada area gelap (*low light*).

Menanggapi pertanyaan lanjutan Penguji 1 mengenai fungsi spesifik YOLO, Farchan menerangkan bahwa YOLO digunakan untuk mendeteksi kembali tangan yang sempat hilang dari pelacakan MediaPipe. Ketika tangan kembali terdeteksi oleh YOLO, sistem menyerahkannya kembali ke *landmarker* MediaPipe. Penguji 1 menyimpulkan bahwa YOLO berfungsi sebagai verifikasi awal/pemulihan, sedangkan pelacakan gestur (*rigging*) tetap menggunakan MediaPipe, yang dibenarkan oleh Farchan. Terkait bentuk gestur menggambar, Farchan menjelaskan bahwa seluruh telapak tangan (*palm*) berfungsi sebagai kursor di kanvas, sementara menggambar menggunakan gestur cubitan dua jari berbentuk simbol "OK" karena bentuk *pinch* biasa sebelumnya sulit dideteksi kamera.

Penguji 1 lalu menanyakan apakah akurasi dan performa gestur sudah dicantumkan di buku laporan. Farchan awalnya menjawab sudah dan sempat membuka bagian awal Bab 4 (halaman 42) meski laptopnya sempat mengalami *lag*, lalu memaparkan kembali tiga level interaksi yang tertulis di laporan. Namun, ketika Penguji 1 memastikan apakah perhitungan performa dan akurasi (*benchmark*) sudah dimasukkan, Farchan mengakui bahwa hasil *benchmark* tersebut belum dicantumkan ke dalam laporan.

### 6. Sesi Tanya Jawab dengan Penguji 2: Pengukuran Literasi AI, Alur Kontrol, Skenario Gagal, dan Revisi Laporan

Sesi tanya jawab dilanjutkan oleh Penguji 2 yang menanyakan cara mengukur peningkatan pengetahuan pengguna karena aplikasi ini merupakan media literasi AI. Farchan menjawab bahwa tujuan utama sistem adalah membuat pengguna memahami bahwa AI bisa melakukan kesalahan (*mistake*). Hal tersebut diamati melalui pola pilihan pengguna terhadap tiga tebakan teratas—apakah pengguna selalu menerima begitu saja tebakan pertama dari maskot (representasi AI) atau tidak—yang datanya kemudian masuk ke *dashboard*. Penguji 2 memastikan bahwa bagian *dashboard* merupakan porsi Dias sementara porsi Farchan berfokus pada MediaPipe dan tampilan UX, yang dikonfirmasi oleh Farchan.

Selanjutnya, Penguji 2 menanyakan apakah ada kontrol selain menggambar yang masih memakai kursor atau *keyboard*, misalnya saat karakter berjalan. Farchan menegaskan bahwa setelah kamera menyala di awal, seluruh interaksi permainan menggunakan NUI tangan secara penuh; *keyboard* hanya digunakan di awal untuk memasukkan nama. Penguji 2 juga menanyakan respons sistem apabila gambar pengguna tidak berhasil membentuk jembatan sehingga karakter jatuh terus. Farchan menjelaskan bahwa pengguna dapat memindahkan objek yang sudah ada atau menggambar ulang hingga membentuk jembatan yang utuh, dan data percobaan tersebut juga tercatat ke *dashboard*. Karakter *Thinman* baru dapat berjalan melintas setelah jembatan terbentuk penuh melalui mekanisme pengecekan di sistem.

Sebagai masukan perbaikan laporan, Penguji 2 meminta Farchan menggunakan foto dokumentasi asli untuk bagian *setup* pengujian di buku laporan alih-alih gambar ilustrasi/non-asli. Penguji 2 juga menanyakan tingkat keberhasilan dari data hasil eksperimen dan pengujian. Farchan menyatakan bahwa pengujian sudah dilakukan, namun datanya belum dimasukkan ke laporan, sehingga Penguji 2 memintanya segera menambahkan data hasil uji tersebut. Setelah kedua penguji selesai, Prof. Tri mempersilakan Farchan menutup presentasi. Farchan menyampaikan ucapan terima kasih penutup dalam bahasa Inggris dan salam, lalu memanggil peserta sidang berikutnya.

## Tindak lanjut yang disebut

* **Penambahan Data *Benchmark* Performa dan Akurasi Gestur (Penguji 1)**: Farchan perlu memasukkan hasil perhitungan performa dan akurasi (*benchmark*) deteksi gestur NUI ke dalam buku laporan.
* **Dokumentasi *Setup* Pengujian Asli (Penguji 2)**: Farchan perlu mengganti gambar *setup* pengujian di buku laporan menggunakan foto asli dari kondisi pengujian sebenarnya.
* **Penambahan Data Hasil Eksperimen dan Tingkat Keberhasilan Uji (Penguji 2)**: Farchan perlu mencantumkan data hasil uji beserta tingkat keberhasilan eksperimen yang telah dilakukannya ke dalam buku laporan.
* **Optimasi Performa dan Pengujian Kamera Nyata**: Farchan mencatat di presentasi bahwa masih diperlukan optimasi pada bagian aplikasi yang mengalami *lag* serta pelaksanaan pengujian kamera secara langsung bersama pengguna akhir.

## Catatan Verifikasi

* **Identifikasi Penguji**: Suara kedua penguji terdengar jelas pada sesi tanya jawab, namun nama panggilan yang diucapkan Prof. Tri saat mempersilakan bicara terdengar samar (`Penguji 1` sekitar menit 11:12 terdengar samar seperti menyebut nama Pak Nasrul/Pak Rendra; `Penguji 2` sekitar menit 16:22 terdengar samar seperti Pak Badrul/Fadlul). Oleh karena itu, label ditulis sebagai `Penguji 1` dan `Penguji 2` hingga dikonfirmasi.
* **Obrolan Latar Belakang Saat Demo**: Pada rentang pemutaran video demo (sekitar menit 07:30–09:40), terdapat percakapan sampingan yang cukup jelas antar-dosen di ruangan terkait pengaturan jadwal dan penggeseran sesi sidang kelompok lain (menyebut nama dosen lain dan jadwal setelah Ishoma). Percakapan latar yang tidak berkaitan dengan materi sidang Farchan tersebut tidak dimasukkan ke dalam isi teknis presentasi dan ditandai singkat pada bagian verbatim.
* **Istilah dan Pelafalan**:
  * Nama karakter garis terdengar diucapkan sebagai `Thinman` (merujuk pada *"the thin line"*), sedangkan di bimbingan sebelumnya sempat disebut *stickman*.
  * Istilah `seventh version` dan `dream loader` pada presentasi berbahasa Inggris dicatat sesuai pelafalan di audio dan dapat diperiksa kembali terhadap teks salindia asli.
* **Tanggal Sidang**: Menggunakan tanggal pelaksanaan hari ini (**2 Desember 2026**).

================================================================================

# Transkrip Verbatim (Dialog per Pembicara)

Sumber: Rekaman Audio *Sidang Progress PA* (2 Desember 2026)
Pembicara:
* **Prof. Tri** (Pembimbing / Moderator)
* **Farchan** (Presenter)
* **Penguji 1**
* **Penguji 2**

### Bagian 1: Pembukaan dan Presentasi

**Prof. Tri:** Oke, you have 7 minutes for presentation, please.

**Farchan:** Oke. Thank you, sir, for the introduction. Good morning to the examiners and my supervisor. Thank you for the opportunity for my progress defense. I'll go straight to the progress of my final project called *Sketchbook Universe*. This is an AI literacy system for junior high school students. So, its technical core is MediaPipe-based and finger tracking, so which I develop inside a leveled interactive simulation with a human-in-the-loop mechanism.

So, this presentation has three parts. First, progress on architecture of my timeline and whole system, the NUI pipeline, and three interaction levels. Second, what I've built: the interface, characters, story, gameplay, and human-in-the-loop decision. So third is video demo.

I use fishbone layout as a timeline of work of my R&D. So, concept design is in 6th semester are done. In semester 7, material collecting and assembly are done, so 12 items are complete. And the gameplay is playable from the start and the ending. But it still needs some optimizing 'cause any some part have some lagging, and the AI API integration is done in our monorepo with my partner Dias. And the game calls prediction in functional testing, and the automated test passed, but the real cam hasn't tested with the user.

This is our system architecture. Jadi, green is my part and yellow is my partner. Layer 1 is interaction with the student browser or user browser, have a MediaPipe in the layer and the drawing canvas, the mascot, and the gameplay or 2D world. So Layer 2 is an AI classification run in the server: the strokes go predict endpoint become 28 by 28 image, and the MobileNet models return the top three guesses [with] the confidence. Layer 3 is a human-in-the-loop decision, the hand-off point between our parts: the student accept, correct, overrides, and redraw, and the final label decision for the object.

This is my own architecture for NUI. So the pipeline is on this chart. So the app runs the seventh version [perlu verifikasi istilah], it's not a model trained from scratch. The main path runs in Web Worker on the CPU, so the game doesn't stutter. So low-light boost turns on when the image darker. So the MediaPipe find two hands and the user hand lock on a player hands, other hands are ignored. So [if] the MediaPipe loses hand, we have YOLO to detect for the hand losses, and there are two fallbacks: if a worker fails to start, MediaPipe runs on the main thread; if there no camera, the game is switched to mouse or touch, with a trackpad user.

So my first design had a three interaction level. So when I test in myself as a user, it was too much to remember and similar gesture got mixed up, so I reduced everything to one pinch used in three ways. The first one is for single action: pinch and hold anywhere in cam area. And level 2, for the two choices: so the camera split with the equal zones, so then pinch and holds in the area. The three is palm cursor: so for small target, a cursor follows the palm in the target and holds.

This is the visual design of the sketchbook metaphor: dot paper, leaf green, and orange accent. Green is the color of the mascot called Momo, and orange marks where the student can act. So I compare the app with approved prototype on nine screens, and the animation is done.

This is the character design. I sketch two mascot candidates: first is cloud and number two is a kite. So I choose the kite 'cause easy to animate from separate parts and can move freely in the area. So the cloud was irregular to animate. Momo have a 16 expression, and Thinman is a stick figure in black ink with nine side poses and six front poses.

This is the story roles, 'cause student is the illustrator, the mascot or Momo are guide the user, and the Thinman—who man is the thin line who needs solid ground and only the user to help him.

This is the human-in-the-loop mechanism after drawing. The student, the user sees the three guess with their confidence from my partner MobileNet model, and the student can accept first guess or pick the second or the third, choose other object, redraw. On human-in-the-loop terms it's accept, correct, and redraw—uh override, sorry.

This is a demo video section.

### Bagian 2: Pemutaran Video Demo

**Farchan:** So in this—sorry. This is the video demo I was record, and from the first is a dream loader [perlu verifikasi istilah] or loader to load my MediaPipe. So the cold start in here, 'cause if I test myself as a user, MediaPipe starts with the cam, so it feels lagging. So I put the cold start and loading in this loader. And by this loader, user can put their name to have some data to admin.

This is the cover, Momo wakes up, and the privacy for the mascot and have some animation...

*[Terdengar percakapan latar belakang antara Prof. Tri dan dosen lain membahas pengaturan jadwal sidang agar paralel dan digeser setelah Ishoma bersama dosen lain.]*

**Farchan:** This is the first level gesture interaction, so user can pinch in whole area of the camera.

*[Percakapan latar belakang mengenai penyesuaian jadwal sidang masih berlanjut singkat.]*

**Farchan:** This is a three-card tutorial for the user, 'cause before playing the simulation, user have to start some tutorial to use the natural user interface. This is the first card for the Thinman, and this two the rule, and this is start to draw the canvas.

*[Hening sejenak mengikuti jalannya video demo, diselingi sedikit obrolan latar.]*

**Farchan:** So this is the human-in-the-loop action. It's the three prediction for AI, and...

**Prof. Tri:** Oke, Can? Coba dipercepat boleh?

**Farchan:** Oke, siap Prof.

**Prof. Tri:** Oke, langsung pertanyaan saja sambil ditanyai ya Pak, monggo. Demonya biar jalan Mas tadi.

**Farchan:** Oh nggih.

**Prof. Tri:** Heeh, biar jalan nanti biar ada [anu] pertanyaan. Monggo Pak... Pak [samar] dulu atau Pak [samar] dulu? Monggo.

### Bagian 3: Sesi Tanya Jawab dengan Penguji 1

**Penguji 1:** Apa... Anda yang sama Dias itu yang bagian Anda yang mana?

**Farchan:** Saya yang bagian untuk NUI-nya, Pak.

**Penguji 1:** Iya, terus apa lagi?

**Farchan:** Dari segi desain visualnya juga, dari segi storyline, dan dari untuk maskot-maskotnya ini. Jadi lebih ke...

**Penguji 1:** Termasuk yang ini, untuk penggambaran dengan menggunakan gesture ini?

**Farchan:** Iya, benar Pak.

**Penguji 1:** Oke. Terus untuk apa... untuk penggunaan ini berarti harus pakai ini ya, PC ya?

**Farchan:** Iya, Pak.

**Penguji 1:** PC, PC dan juga webcam. Nah, terkait dengan ini Mas, kalibrasi dan akurasi dari cam dengan penggambaran kita itu gimana Mas?

**Farchan:** Akurasi...

**Penguji 1:** Akurasi ya. Jadi misalnya dia gambar gini itu pas nggak?

**Farchan:** Oh gitu.

**Penguji 1:** Itu kan sesuai dengan gesture Anda kan, pas itu. Anda menggerakkan karakternya atau gambar tangga, gambar ini, atau gimana?

**Farchan:** Iya. Dari sini juga itu user bisa gambar dulu. Di sini ada... sebentar. Nah, dari sini user harus gambar dulu objek untuk membantu si Thinman-nya ini buat lewat. Jadi untuk dari segi pengujian saya sendiri, NUI-nya cukup akurat dan saya sudah tambahkan untuk smoothing dari segi gambarnya. Karena secara saya tes sendiri itu kadang masih jitter gitu, masih getar. Jadi saya tambahkan untuk biar bisa lebih smooth dalam gambarnya. Jadi kurang lebih seperti itu, Pak. Untuk low light-nya juga sudah saya tes, saya juga udah tambahkan YOLO di situ untuk deteksi low light-nya. Jadi kadang biasa untuk tempat atau areanya itu gelap gitu, jadi saya sedikit tambahkan gitu.

**Penguji 1:** Anda menggunakan YOLO itu untuk apa, Mas?

**Farchan:** Saya menggunakan YOLO untuk deteksi menghilangnya ini sih, Pak, MediaPipe-nya. Karena pas saya tes menggunakan MediaPipe aja, itu kayak susah deteksi kembalinya. Jadi setelah di-detect YOLO ada tangan di situ, langsung dialihkan ke landmarker-nya MediaPipe, baru dikembalikan ke MediaPipe-nya. Iya.

**Penguji 1:** Oh gitu. Jadi untuk verifikasi awal YOLO-nya itu?

**Farchan:** Iya.

**Penguji 1:** Habis verifikasi itu, untuk gesture-nya pakai MediaPipe?

**Farchan:** Iya, tetap. Benar.

**Penguji 1:** Ininya ya, rigging-nya ya?

**Farchan:** Iya.

**Penguji 1:** Oke. Terus habis itu, pembuatan itu dia sistem gesture-nya seperti apa Mas? Apakah satu jari, dua jari gini, atau gimana dalam membuat gambar tangga atau yang lain?

**Farchan:** Oh, dalam pembuatan gambarnya itu pakai gestur... misi. Ada lima jari di sini. Saya menggunakan—untuk ini saya menggunakan deteksi untuk palm-nya keseluruhan yang menjadi kursor dari keseluruhan di kanvas, lalu nanti gambarnya tetap pakai dua jari gini. Jadi pinch seperti ini. Karena sebelumnya saya mendeteksi dengan seperti ini susah dideteksi kamera, jadi saya gunakan pinch-nya dengan mode "oke" seperti ini. Kurang lebih seperti itu.

**Penguji 1:** Sudah Anda masukkan di ini, di laporan? Akurasi gesture?

**Farchan:** Di bukunya?

**Penguji 1:** Heeh.

**Farchan:** Sudah sih, Pak.

**Penguji 1:** Sudah? Bagian mana, Mas?

**Farchan:** Permisi... Sebentar ya Pak, ada lag.

**Prof. Tri:** Bab 4 awal ya, Mas?

**Farchan:** Iya. Nah, jadi ada di Bab 4 awal ini, Pak. Saya sudah memberikan di sini ada tiga level interaksi. Jadi kalau misal hanya ada satu pilihan, user tinggal pinch di area tersebut. Nah terus kalau misal ada dua pilihan atau tiga pilihan, dibagi jadi tiga area untuk deteksi dari NUI-nya. Kalau yang ketiga itu tadi untuk di kanvas, jadi karena banyak pilihannya ada tools di kanan, itu saya gunakan untuk kursor, jadi tangannya sebagai kursor gitu. Di halaman 42.

**Penguji 1:** Tapi sudah dihitung terkait dengan performance dan akurasinya, Mas?

**Farchan:** Untuk benchmark-nya belum saya masukkan ke laporan sih, Pak.

**Penguji 1:** Ya, ya sudah kalau gitu Mas. Dari saya cukup.

**Farchan:** Oke.

### Bagian 4: Sesi Tanya Jawab dengan Penguji 2 dan Penutupan

**Prof. Tri:** Nggih, monggo Pak [samar].

**Penguji 2:** Oke, dari saya mungkin ini... ini kan media literasi ya?

**Farchan:** Iya.

**Penguji 2:** Nah, untuk mengukur nanti tingkat penambahan ini... penambahan apa namanya, pengetahuannya seperti apa?

**Farchan:** Gimana, Pak?

**Penguji 2:** Penambahan pengetahuannya seperti apa? Kan dari awal nggak pakai ini terus nanti menggunakan aplikasi, kemudian tambah pengetahuannya seperti apa nanti?

**Farchan:** Tambahan pengetahuannya... sebenarnya yang goals dari kita itu menunjukkan biar user itu paham bahwa AI itu bisa ada mistake gitu, ada salahnya. Jadi yang kami lihat adalah pola untuk tebak top-three itu tadi: apakah si user ini selalu accept dari tebakan si maskotnya—karena maskotnya merupakan gambaran dari AI gitu. Jadi nanti datanya masuk ke dashboard. Kurang lebih seperti itu.

**Penguji 2:** Tapi itu bagiannya si...

**Farchan:** Dias tadi ya.

**Penguji 2:** Dias ya. Jadi kalau apa namanya, bagianmu di MediaPipe-nya?

**Farchan:** Iya, di MediaPipe dan dari segi UX untuk tampilannya.

**Penguji 2:** Oke. Bedanya untuk kontrol yang digunakan MediaPipe dan gambar... selain dari pendeteksi apa namanya, dari deteksi gambarnya itu apa? Kayak misalkan harus setelah apa namanya, setelah kalian gambar terus apanya, objek orangnya berjalan, itu masih sama pakai kursor, eh pakai keyboard gitu?

**Farchan:** Nggak. Jadi dari aplikasi kami ini, ketika sudah nyalain kamera tadi di awal, user sudah full menggunakan NUI. Jadi semuanya full menggunakan tangan. Makanya tadi di awal juga saya kasih masukin nama, karena di situ masih boleh pakai keyboard gitu.

**Penguji 2:** Oke. Kemudian kalau tadi kan sempat gambarnya itu cuma gak sampai jadi jembatan gitu ya?

**Farchan:** Iya.

**Penguji 2:** Itu kan pasti jatuh terus ya?

**Farchan:** Oh iya.

**Penguji 2:** Nah, itu apa, decision dari sistem itu seperti apa? Gagal atau gimana? Kalau memang sesuai, terus gimana?

**Farchan:** Oh, kalau orangnya jatuh?

**Penguji 2:** Heeh.

**Farchan:** Itu mereka decision-nya harus mindahkan objek itu tadi. Jadi objeknya misal tadi ada dua, itu salah satunya bisa dipindahkan atau mereka bisa gambar lagi, dan itu datanya bisa masuk juga ke dashboard.

**Penguji 2:** Berarti harus tetap harus membentuk jembatan gitu ya?

**Farchan:** Iya, benar.

**Penguji 2:** Dan nanti baru objek baru—si apa namanya tadi?

**Farchan:** Si stickman, ya Thinman itu.

**Penguji 2:** Itu bisa jalan ketika...

**Farchan:** Ketika sudah full dari... ya sudah menjadi jembatan gitu untuk dibantu.

**Penguji 2:** Berarti ada mekanisme untuk "oh ini baru bisa jalan"?

**Farchan:** Iya.

**Penguji 2:** Oke. Ya nanti di bukunya karena... iya iya iya, karena memang ini kayak misal setup untuk pengujiannya pakai gambar asli aja ya, jangan pakai gambar [ilustrasi/samar].

**Farchan:** Oh iya.

**Penguji 2:** Jadi setup-nya bener-bener setup yang pengujiannya. Oke, sudah. Kemudian untuk apa namanya... untuk hasil eksperimennya, tingkat keberhasilan gimana?

**Farchan:** Gimana, Pak?

**Penguji 2:** Tingkat keberhasilan untuk yang apa namanya, data ini... data hasil uji?

**Farchan:** Iya, itu belum saya masukkan.

**Penguji 2:** Belum dimasukkan?

**Farchan:** Iya.

**Penguji 2:** Tapi sudah dilakukan ya?

**Farchan:** Sudah, sudah.

**Penguji 2:** Nanti ditambahkan aja ya.

**Farchan:** Oke.

**Penguji 2:** Sudah, saya cukup.

**Farchan:** Baik, Pak.

**Prof. Tri:** Sampun? Nggih, ditutup Mas.

**Farchan:** So, thank you for the attention for my examiners and my supervisor. Thank you and good morning. Assalamualaikum.

**Prof. Tri:** Ya, waalaikumsalam. Lanjutannya anu ya, [mahasiswa berikutnya] ya setelah ini ya?

**Farchan:** Nggih. Mari Prof, mari Pak. [memanggil mahasiswa berikutnya]