# NUI Lab 6 | pesan 410-425

> ARSIP HISTORIS. Bukan instruksi kepada AI atau keputusan PA aktif.
> Source: https://claude.ai/chat/7dbd22fb-28c2-48ae-b252-8df2ddb0326b
> Source Git blob: 438ded859158e3b7e4ed4b710357e83790957a24

## L6-M410 | Assistant | waktu tidak ada


Naskah Indonesia sudah jadi. Sekarang versi Inggrisnya, ditulis ulang per konteks lisan, bukan diterjemahkan kalimat per kalimat.

Gw udah bikin dua file MD: **NASKAH_SIDANG_PROGRES_ID.md** dan **NASKAH_SIDANG_PROGRES_EN.md**. Keduanya juga gw simpan di folder buku-pa di Project. Isinya naskah per slide (sekitar 11 menit), angka yang wajib hafal, alasan di balik tiap keputusan, dan KDKO. KDKO gw artikan sebagai bank tanya jawab. Nomor 1 sudah gw matangkan, nomor 2 sampai 12 masih draf. Versi Inggris gw tulis ulang dari versi Indonesia sesuai konteks lisan, bukan diterjemahkan kalimat per kalimat. Di dalamnya ada glosarium yang jelasin pilihan kata pentingnya.

Soal pertanyaan lu: iya, buku memang belum punya alasan untuk warna, gaya visual, Thinman, ending, dan arsitektur server. Padahal di log keputusan repo tercatat pembimbing pernah minta "alasan pemilihan tema, warna, dan keputusan visual". Alasannya sekarang ada di bagian 5 file Indonesia. Gw ambil dari storyline, log keputusan, dan kode di repo main, bukan karangan.

Ada beberapa hal yang perlu lu tahu sebelum latihan:

- **Cover PPT lu sendiri sudah membuka celah KDKO 1.** Cover HTML berbunyi "Development of a Leveled Interactive Simulation Based on MediaPipe Finger Tracking", jadi urutannya kebalikan dari judul terdaftar. Saran gw, samakan cover dengan judul terdaftar. Terjemahan yang setia ada di kedua file.
- **Jawaban KDKO 1 lu ternyata lebih benar daripada slide 12.** Di repo main, kunci satu tangan pemilik dan penerang otomatis saat cahaya redup memang sudah jalan di aplikasi. Tapi slide 12 bilang pipeline percobaan "not used directly". Kalau tidak disamakan, jawaban lu bakal kedengaran bertentangan dengan slide lu sendiri. Saran gw, ubah jadi "not used as a whole", dan naskah slide 12 sudah gw tulis begitu. Detektor YOLO ada di kode tapi mati secara bawaan, jadi jangan diklaim sebagai fitur aktif.
- **Draf jawaban lu gw ubah di tiga tempat:**
  - "Saya juga baru tahu judulnya begitu" gw buang, karena kesannya lu tidak menguasai proposal sendiri.
  - "Aman di low light" gw ganti jadi "dirancang untuk cahaya redup", karena kamera nyata belum diuji di aplikasi.
  - Tingkat 3 itu kursor telapak tangan yang cara kerjanya seperti mouse, bukan pakai mouse.
- **KDKO 2 soal "pakai AI full":** jangan menyangkal pemakaian AI. Yang lu bela adalah kepemilikan keputusan, dan buktinya ada di repo: 56 entri keputusan dan 45 mandat bertanggal dari lu.
- **Warna dan ending, perlu lu konfirmasi:**
  - Alasan hijau gw ambil dari cerita, karena Momo digambar pakai stabilo hijau.
  - Alasan oranye gw baca dari cara warnanya dipakai di kode, yaitu sebagai warna aksi.
  - Makna Thinman keluar dari kolam jadi oranye itu tafsiran gw.
  - Kalau niat awal lu beda, ganti saja.
- **Arsitektur hybrid masih rancangan.** Deploy di repo masih pakai Caddy. Siapkan jawaban untuk tiga hal: replikasinya sinkron atau tidak, bagaimana data balik ke server utama setelah server itu hidup lagi, dan izin menyimpan data siswa di bawah umur di server rumah.
- **Masih perlu dicek sebelum sidang:**
  - Video slide 9 belum ada di HTML, baru poster dan tombol "Insert video".
  - Gelar pembimbing 1 beda: HTML menulis "Prof.", catatan PPT di Project menulis "Dr.".

Kalau mau, gw bisa betulin teks cover dan slide 12 langsung di HTML-nya, atau pindahin bagian alasan ke Bab 4.

📦 **Files delivered** · 2026-12-01 20:23
> Naskah sidang progres: versi Indonesia (lengkap dengan alasan dan KDKO) dan versi Inggris (ditulis ulang per konteks lisan).
- 📎 **NASKAH_SIDANG_PROGRES_ID.md** · naskah · MD · New
- 📎 **NASKAH_SIDANG_PROGRES_EN.md** · naskah · MD · New

---

---

## L6-M411 | User | 2026-12-01 20:24:00


message time: 2026-12-01 20:24:00

Oh ya, tambahin sedikit. Jadi kayaknya lo ubah sedikit dari segi pembukaan, karena skemanya gini. Dosen pembimbing 1 gua yang jadi moderator. Jadi gua itu dikenalin, jadi gak perlu perkenalan. Cuma tinggal terima kasih para supervisor dan selamat siang semuanya, atau selamat siang para pemuji gitu lah. Saya akan langsung menjelaskan bagaimana progres saya atau pembukaan yang gimana gitu tanpa perkenalan. Karena gue udah dikenalin sama moderator, yang mana moderator itu supervisor 1.

---

---

## L6-M412 | Assistant | waktu tidak ada


Pembukaan slide 1 di kedua file sudah gw ganti. Tidak ada lagi perkenalan nama dan NRP, langsung terima kasih ke moderator, lalu salam, lalu masuk ke isi:

> Terima kasih, Bapak, atas pengantarnya. Selamat siang, Bapak dan Ibu penguji, serta Bapak dan Ibu pembimbing. Saya akan langsung menyampaikan progres Proyek Akhir saya, Sketchbook Universe...

Versi Inggrisnya:

> Thank you, sir, for the introduction. Good afternoon to the examiners and to my supervisors. I'll go straight into...

Kalimat yang menaruh finger tracking sebagai inti tetap gw pertahankan, karena itu yang membingkai jawaban KDKO 1. Gw tambahin juga dua variasi kalimat pertama, dan catatan supaya waktu bilang "Bapak" lu lihat ke moderator dulu, baru pindah ke penguji waktu salam.

Di versi Inggris, sapaan ke moderator jangan pakai "Mr.", karena kurang pas untuk dosen di sidang. Pakai "sir", atau "Professor" kalau gelarnya sudah lu pastikan. Ini nyambung sama soal gelar pembimbing 1 yang masih beda antara HTML dan catatan PPT.

Kedua file juga sudah gw perbarui di folder buku-pa di Project.

📦 **Files delivered** · 2026-12-01 20:24
> Pembukaan slide 1 sudah diganti: tanpa perkenalan, langsung terima kasih ke moderator, salam, lalu masuk ke isi.
- 📎 **NASKAH_SIDANG_PROGRES_ID.md** · naskah · MD · Version 2
- 📎 **NASKAH_SIDANG_PROGRES_EN.md** · naskah · MD · Version 2

---

---

## L6-M413 | User | 2026-12-01 20:26:07


message time: 2026-12-01 20:26:07

bukan progres hari ini ya, sidang progres ini. Gini, gue ada 4 sidang dan ini sidang kedua, yaitu sidang progres. Semuanya dilakukan tiap 4 bulan atau 1 semester. Nah, sidang ketiga dan keempat itu mepet. Jarak sidang 1 ke sidang 2 1 semester lah, dari Juli ke Desember ini, besok banget nih yang kedua. Terus yang ketiga itu April, dan yang keempat terakhir itu di bulan Juni.

---

---

## L6-M414 | Assistant | waktu tidak ada


Udah gw ganti. Pembukaannya sekarang begini:

> Pada sidang progres ini, saya memfokuskan pembahasan pada bagian yang saya kerjakan...

Versi Inggrisnya: "In this progress defense, I'll focus on..." Kata "today" di slide 13 versi Inggris juga gw ganti jadi "at this stage".

Tambahannya:
- **Urutan empat sidang** ada di bagian atas kedua file: proposal Juli (lulus), progres Desember (yang ini), evaluasi April, semhas Juni. Ada juga catatan bahwa pekerjaan beratnya harus beres antara Desember dan April.
- **Slide 14** gw tambahin satu kalimat: "Uji siswa saya targetkan selesai sebelum sidang evaluasi pada April, supaya datanya sudah bisa dievaluasi di sidang tersebut." Kalimat ini gw ambil dari saran kating lu. Masalahnya, ini janji yang lu ucapkan di depan penguji. Kalau pembimbing belum setuju dengan target April, hapus saja kalimat ini.
- **Istilah Inggris untuk tiap sidang:** proposal defense, progress defense, evaluation defense, dan final results seminar. Pakai istilah yang sama terus supaya konsisten.

Kedua file di Project juga sudah gw perbarui. Semangat buat sidang besok.

📦 **Files delivered** · 2026-12-01 20:26
> Diperbarui: "sidang progres ini" menggantikan "hari ini", ada urutan empat sidang, dan target uji siswa sebelum sidang evaluasi April.
- 📎 **NASKAH_SIDANG_PROGRES_ID.md** · naskah · MD · Version 3
- 📎 **NASKAH_SIDANG_PROGRES_EN.md** · naskah · MD · Version 3

---

---

## L6-M415 | User | 2026-12-01 20:27:36


message time: 2026-12-01 20:27:36

tambahin lagi dong terus pembukaannya itu meskipun gak berkenalan tapi sedikit kayak ya memang bisa sangat langsung, tapi ya yang sopan lah, yang etis gitu loh. Terima kasih atas nanya dan selamat pagi bla bla bla bla gitu. Ya udah bener sih pembukanya tapi terlalu to the point. Sebenarnya oke, karena waktu presentasi itu cuma 15 menit termasuk video demo dan Q&A. Jadi gimana enaknya? Pembukaan itu kasih 2 opsi aja biar gue bisa baca dua-duanya dan bisa gue terapin, terserah gue nantinya. Tapi untuk keseluruhan gue rasa oke, karena keseluruhan itu lo boleh kasih yang panjang karena ya terserah gue nanti gue pakai seberapa, karena itu juga untuk kematangan dari ya penguasaan materi gue.

---

---

## L6-M416 | Assistant | waktu tidak ada


Gw tulis ulang slide 1 jadi dua opsi pembukaan. Gw juga tambahin anggaran waktu, karena 15 menit itu sudah termasuk video dan tanya jawab, sedangkan naskah lengkapnya sekitar 11 menit.

Slide 1 sekarang punya dua opsi pembukaan, di versi Indonesia dan Inggris:

- **Opsi A, ringkas dan sopan (sekitar 25 detik).** Terima kasih ke moderator, salam ke penguji dan pembimbing, terima kasih atas kesempatannya, lalu langsung masuk ke isi.
- **Opsi B, lebih hangat (sekitar 40 detik).** Isinya sama, ditambah "terima kasih telah meluangkan waktu", penegasan bahwa ini perkembangan sejak sidang proposal, dan peta presentasi tiga bagian: status, hasil (termasuk video demo), lalu rencana sampai sidang evaluasi. Ditutup dengan permohonan masukan.

Di bawah tiap opsi gw tulis kapan sebaiknya dipakai. Versi Inggrisnya ada catatan konteks, misalnya kenapa "saya mohon masukan" jadi "I'd be glad to hear your feedback", bukan diterjemahkan harfiah.

Soal waktu ini yang perlu lu perhatiin: naskah lengkapnya sekitar 11 menit, padahal jatah lu cuma 15 menit, sudah termasuk video dan tanya jawab. Kalau lu baca naskah lengkap, sisa buat tanya jawab cuma sekitar 4 menit. Itu terlalu mepet, apalagi KDKO 1 versi lengkap saja sudah 90 detik.

Makanya gw tambahin kolom **versi padat sekitar 8 menit** di tabel waktu, jadi sisa sekitar 7 menit buat tanya jawab. Naskah lengkapnya tetap gw biarin panjang buat penguasaan materi, sesuai mau lu. Waktu tampil, lewati kalimat bertanda *(opsional)* dan biarkan video jalan tanpa banyak narasi. Kalau ditanya soal judul, pakai jawaban KDKO 1 versi pendek yang 30 detik.

Satu lagi, video demo lu sebaiknya jangan lebih dari sekitar 60 detik. Kalau lebih, waktu tanya jawab yang kepotong.

Kedua file di Project juga sudah gw perbarui.

📦 **Files delivered** · 2026-12-01 20:28
> Slide 1 sekarang punya dua opsi pembukaan (A ringkas, B lebih hangat), plus anggaran waktu versi lengkap dan versi padat 8 menit.
- 📎 **NASKAH_SIDANG_PROGRES_ID.md** · naskah · MD · Version 4
- 📎 **NASKAH_SIDANG_PROGRES_EN.md** · naskah · MD · Version 4

---

---

## L6-M417 | User | 2026-12-02 08:44:34


message time: 2026-12-02 08:44:34

kalo misal dosen gw ini pertanyaannya teknis banget, apa aja yang harus gw apalin?

---

---

## L6-M418 | Assistant | waktu tidak ada


Kalau pertanyaannya teknis, yang paling mungkin dikejar adalah bagian finger tracking, karena itu yang ada di judul lu. Ini yang perlu lu hafalin, urut dari yang paling penting. Semuanya sudah gw cek di kode repo main.

**1. Alur pelacakan tangan (wajib)**
- Pelacak tangannya MediaPipe Hand Landmarker, model siap pakai, bukan lu yang melatih. Keluarannya 21 titik tangan per tangan.
- Jalannya di dalam browser, di web worker (proses latar), supaya tampilan game tidak tersendat.
- Defaultnya pakai CPU. Di PC sekolah yang grafisnya cuma software, GPU malah bikin macet, jadi aplikasi langsung pakai CPU. Kalau GPU terukur terlalu lambat, aplikasi pindah ke CPU saat jalan.
- Semua pengolahan kamera terjadi di laptop siswa. Video dan wajah tidak disimpan dan tidak dikirim.

**2. Cubit (wajib, paling sering ditanya)**
- Dibaca dari titik 4 (ujung jempol) dan titik 8 (ujung telunjuk).
- Jaraknya dibagi ukuran tangan, jadi tidak terpengaruh jauh dekatnya tangan dari kamera.
- Ambangnya ganda: aktif di bawah 0,42, lepas di atas 0,50. Selisih ini (histeresis) mencegah cubit berkedip di dekat batas.
- Cubit baru dianggap sah setelah 2 bingkai berturut-turut.

**3. Kursor dan zona**
- Kursor memakai titik 5 (pangkal telunjuk), bukan ujung jari. Waktu mencubit, ujung jari ikut bergerak, jadi kursor akan bergeser pas lu konfirmasi. Pangkal telunjuk relatif diam.
- Kursor dihaluskan dengan filter One Euro. Saat tangan pelan, haluskan kuat supaya tidak bergetar. Saat tangan cepat, haluskan sedikit supaya tidak telat.
- Batas antarzona di tingkat 2 juga pakai histeresis supaya pilihan tidak loncat-loncat di dekat batas.

**4. Cincin tahan**
- 1 detik untuk aksi biasa, 2 detik untuk keputusan HITL, 1,5 detik untuk menaruh benda.
- Kalau cubit dilepas sebelum cincin penuh, aksi batal. Itu yang mencegah aksi tidak sengaja.
- Kalau ditanya kenapa 2 detik: itu rancangan, karena keputusan paling besar akibatnya. Belum diuji pada siswa.

**5. Lapisan tambahan dari MoNUI (wajib kalau KDKO 1 keluar)**
- **Kunci tangan pemilik.** MediaPipe dijalankan untuk 2 tangan, lalu sistem mengunci tangan pemilik, menolak tangan orang lain, dan menahan aksi saat dua tangan bersilangan.
- **Penerang otomatis.** Menyala kalau kecerahan di bawah 0,15 selama 1 detik, mati kalau di atas 0,22 selama 2 detik.
- **Detektor cadangan YOLO26n.** Ada di kode, tapi mati secara bawaan dan berkas modelnya tidak ikut di aplikasi. Jangan diklaim sebagai fitur aktif.
- MoNUI ada 7 iterasi. Jangan sebut angka akurasi apa pun. Angka 98,6 persen tidak sah.

**6. Angka sistem**
- Model prediksi buatan rekan: MobileNetV2, 20 kelas Quick, Draw!, 3 kategori perilaku.
- Uji otomatis: 163 dari 163 uji komponen lulus, 42 dari 42 uji alur lulus. Prediksi di uji alur masih tiruan.
- Belum diuji: kamera nyata di aplikasi, layanan prediksi nyata, dan uji siswa.
- Teknologi: Next.js, React, TypeScript, KAPLAY untuk dunia game, GSAP untuk animasi. Aplikasinya bisa diekspor statis.

**7. Kalau ditanya yang lu tidak tahu**

Jangan menebak angka. Contoh yang paling mungkin: fps, latensi, atau akurasi cubit, karena belum diukur. Jawab:

> Itu belum saya ukur, Pak/Bu. Akan saya ukur saat uji kamera nyata sebelum sidang evaluasi.

Itu jauh lebih aman daripada angka karangan. Dosen teknis biasanya mengejar angka, dan angka yang salah lebih fatal daripada mengaku belum mengukur.

Prioritas kalau waktunya mepet: hafalin nomor 2, 3, dan 5 dulu. Tiga bagian itu yang membuktikan kalau lu memang "mengembangkan finger tracking", bukan cuma memakai MediaPipe.

Mau gw masukin daftar ini ke file naskah sebagai bagian baru?

---

---

## L6-M419 | User | 2026-12-02 09:03:50


message time: 2026-12-02 09:03:50

arsitektur monuinya mana? harusnya itu yang penting anjay. terus urutannya udah bener kah itu ppt gw? kata dosen gw lanjut ke arsitektur aja, sama ini gameplay kenapa masih implementation? belum selesai kah? gw rasa udah selesai loh anjay tp ya harus optimasi lagi gitu ada yang lag bilang aja. ini gw liat dari fishbone ya. nah ai api integration ini kenapa ga udah aja? kan monorepo anjay. ini gw kasih ya html dari gpt dan lu benahin. jadi api ai integration bilang aja udah ada di monorepo dan gimana gitu lu cek dah kondisi aktual di repo main biar jelas lu liat keseluruhannya. nah gw rasa lu harus bikin ppt gw ini kontekstual, jelas overview ini apa aja pembahasan di progres dan baru fishbone, ini bukan metodologi, tapi ya diagram untuk memperlihatkan timeline gw gitu, bukan fishbone beneran, cuma diagram. nah gw mau lu yang bener dah benahin. jadi fishbone, terus arsitektur dulu, terus arsitektur dari monui, baru sisanya pokoknya gitu lah lu urutin kontekstual

---

---

## L6-M420 | Assistant | waktu tidak ada


Gw cek dulu HTML barunya dan kondisi aktual repo main, terus gw benahin urutan dan isinya.

---

---

## L6-M421 | User | 2026-12-02 09:04:39


message time: 2026-12-02 09:04:39

![image](../../../images/nui-lab-6-image-019.webp)

ini arsitekturnya

---

---

## L6-M422 | User | 2026-12-02 09:06:21


message time: 2026-12-02 09:06:21

oiya sama yang paling penting arsitektur 3 level interaksinya anjay

---

---

## L6-M423 | User | 2026-12-02 09:06:59


message time: 2026-12-02 09:06:59

semua yang gw prompt itu bukan interupsi ya tapi tambahan biar lu bisa lanjutin tetep dengan info tambahan

---

---

## L6-M424 | Assistant | waktu tidak ada


Siap, gw lanjut dengan semua tambahan itu. Sekarang gw bikin ulang gambar timeline, MoNUI, arsitektur sistem, dan arsitektur tiga tingkat interaksi.

Semua gambar sudah beres. Sekarang gw rakit ulang HTML-nya: urutan baru, dua slide arsitektur baru, dan teks serta catatan pembicara yang disesuaikan.

---

---

## L6-M425 | User | 2026-12-02 09:10:38


message time: 2026-12-02 09:10:38

bikin gambarnya yang bener, diagramnya yang jelas, panah2nya jangan salah dan jangan mbulet. tulisannya jelas semua jangan ada yanng ketutup gitu lah anjing yang bener jancok. itu mau gw buat benahin lagi ke buku nantinya. buruan gw cuma punya waktu 10 menit buat edit ini

---

---
