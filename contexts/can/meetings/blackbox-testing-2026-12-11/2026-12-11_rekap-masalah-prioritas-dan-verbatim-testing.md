# Rekap Lengkap: Daftar Masalah, Prioritas, & Transkrip Verbatim Testing — Sketchbook Universe

> Pemilik: **CAN** · Arsip resmi repo (**`0.37.0-alpha` di-push ke `main`**, 2026-12-15) atas catatan pengujian 11 Desember 2026 & uji mandiri `0.36.0-alpha`. **Status `0.37.0-alpha`:** seluruh item P0/P1 (#1–#12 + 5-band snap lock toolbar kanan + badge pinch luar kiri + saran gambar laci krem + brosur tutorial interaktif Momo) **sudah diterapkan & di-push ke `main`**; uji fisik webcam/tablet SMP & revisi Bab 4 PA masih terbuka.
> Catatan sinkronisasi terhadap `main` (`0.36.0-alpha`): tutorial di `main` berjumlah 3 kartu (`Kartu 2` memuat daftar benda, `Kartu 3` alat gambar/kursor), sehingga rujukan "Kartu 4" pada rekaman/catatan di bawah merujuk pada sesi 4-kartu / kartu latihan alat gambar; patch `fix/ux-nui-intuitive` yang disebut pada tabel belum tergabung ke `main`.

Dokumen gabungan yang merapikan seluruh catatan testing lapangan (Iqbal, Haris, Teman Dias, Responden 4 WA, dan uji coba mandiri Farchan di `0.36.0-alpha`), catatan Bimbingan Prof Tri Budi (11 Desember 2026), status perbaikan yang sudah dikerjakan Dias, daftar prioritas kerjaan yang jelas, dan lampiran transkrip verbatim lengkap.

## Daftar Isi

1. Ringkasan Singkat: Kondisi Sekarang
2. Daftar Masalah Lengkap & Statusnya (NUI, Thinman, UI/UX, Bug)
3. Daftar Prioritas Pengerjaan (P0, P1, P2)
4. Ringkasan Per Sesi Testing & Bimbingan Prof
5. Apa yang Sudah Dibenahi Dias di `0.36.0-alpha` (Jangan Dirusak)
6. Lampiran Transkrip Verbatim Lengkap
   - 6.1. Verbatim Sesi 1 — Iqbal (Elka / Non-TRM, Lab HCM 9)
   - 6.2. Verbatim Sesi 2 — Haris (TRM)
   - 6.3. Verbatim Sesi 3 — Teman Dias (Non-TRM, Chat WA & Log Video)
   - 6.4. Verbatim Sesi 4 — Responden 4 (Non-TRM, Chat WA 03.07)
   - 6.5. Verbatim Sesi 5 — Bimbingan Prof Tri Budi (11 Desember 2026)

## 1. Ringkasan Singkat: Kondisi Sekarang

Dari 4 responden Blackbox Testing + testing mandiri Farchan di versi terbaru Dias (`0.36.0-alpha`), akar masalahnya mengerucut ke **4 hal besar**:

1. **Gambar di udara pakai kamera masih terasa berat & "nyangkut"** — cubitan terasa telat lepas (*"udah ga nyubit tp dia masih nyubit"*), garis goyang sampai AI salah tebak (garis lurus jadi "panci"), dan tangan cepat pegal.
2. **Jalanin Thinman di World masih tidak enak** — kontrol tarik-cubit (*joystick*) terlalu berat saat tarik pendek (cuma jalan 35% kecepatan), lompat dengan *tap* hampir mustahil karena cubit telat lepas, dan karakter bisa terjepit objek buatan sendiri sampai *stuck* 20 menit.
3. **UI/UX bikin user pemula bingung tanpa panduan** — teks Momo terlalu panjang & kecepetan, pil saran objek dikira tombol yang bisa diklik, tombol `Coba Lagi` vs `Gambar Lagi` membingungkan dan zona kiri-kanannya tidak kelihatan, Kartu 4 mewajibkan `Maju` (*Redo*), dan tombol `Mundur` terlalu mepet pinggir kamera.
4. **Bug teknis kamera** — kalau tab ditutup lalu link terakhir dibuka ulang, kotak kamera jadi hitam kosong.

**Aturan baku yang tidak boleh dilanggar (`DECISIONS.md`):**
- Gerbang privasi/izin kamera (`#gate`) di halaman Cover **tetap ada** (tidak dihapus).
- `DreamLoader` (loading awal + tanya nama) **tetap ada** (tidak dihapus).
- Semua perbaikan bagus dari Dias di `0.36.0-alpha` **tidak boleh rusak**.
- Tidak pakai emoji dan tidak pakai teks di dalam kurung di UI game.

## 2. Daftar Masalah Lengkap & Statusnya

| No | Masalah di Lapangan | Sumber | Status Sekarang | Keterangan / Solusi |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **Cubit telat lepas** (*"udah ga nyubit tp dia masih nyubit"*) | Responden 4, Teman Dias | **Sudah diterapkan (`0.37.0-alpha`)** | `R1_PINCH_RELEASE_MIN_MS = 35 ms`, `R1_PINCH_COOLDOWN_MS = 80 ms`, dan gate lepas `pinch-detector.ts` diturunkan dari `2 * frameDt` ke `frameDt`. |
| 2 | **Kursor pensil terasa berat/lambat saat nyubit** | Teman Dias, Responden 4 | **Sudah diterapkan (`0.37.0-alpha`)** | Filter 1€ diringankan (`BETA = 0.025`, `BETA_PINCH = 0.018`, `MIN_CUTOFF_PINCH = 1.0`, `NIB_ONE_EURO_BETA = 0.022`) tanpa mengubah `WorkerOwnerGuard` / `pinchRatio` Dias. |
| 3 | **Jalanin & lompatin Thinman di World tidak enak** | Farchan, Iqbal | **Sudah diterapkan (`0.37.0-alpha`)** | Opsi 1 (tombol layar `Kiri`, `Kanan`, `Lompat` di `GameplayHud`) & Opsi 2 (`JOY_BASE = 0.70`, `JOY_SPAN_PX = 65`, `TAP_JUMP_MS = 350`, `TAP_MAX_MOVE_PX = 26`, `JOY_FLICK_UP_PX = 24`, flick mengunci tap agar tidak double-jump). |
| 4 | **Thinman terjepit objek sendiri (*stuck* 20 menit)** | Iqbal | **Sudah diterapkan (`0.37.0-alpha`)** | Detektor stuck aktif di `integrated-scene.ts` (usaha gerak >= `3,5 dtk` dengan perpindahan `< 18 px`) memicu pesan Momo + sorotan tombol `Geser benda` & `Gambar lagi`. |
| 5 | **Tangan tidak kebaca saat ada 2 tangan / ganti tangan** | Iqbal | **Sudah dibenahi Dias (`0.36.0-alpha`)** | Dias menambahkan `WorkerOwnerGuard` + reset otomatis `350 ms` + kursor global `CanvasCursor` (tetap dipertahankan utuh). |
| 6 | **Kamera hitam saat tab ditutup lalu buka link terakhir** | Teman Dias | **Sudah diterapkan (`0.37.0-alpha`)** | Intent `r83_cam_wanted` disinkronkan ke `sessionStorage` + `localStorage`, liveness `ended` track di `shared-stream.ts`, auto-reconnect di `pageshow`/`visibilitychange`, plus peringatan visual di `#cam-pip`. |
| 7 | **Pil saran objek (Tangga, Jembatan, dll) dikira tombol klik** | Haris | **Sudah diterapkan (`0.37.0-alpha`)** | Diubah ke laci krem horizontal pasif menempel di bawah bubble Momo (`r83-bubble--rec` + `r83-rec-chips` borderless inline tanpa kotak tombol per item). |
| 8 | **Layar `Coba Lagi` vs `Gambar Lagi` membingungkan & zona kiri-kanan tidak kelihatan** | Haris | **Sudah diterapkan (`0.37.0-alpha`)** | `FailPanel` memakai `Ulangi jalan`, `GuessErrorView` memakai `Tebak ulang`, plus sorotan aktif vs non-aktif yang tegas di Aturan B. |
| 9 | **Tombol `Mundur` terlalu mepet pinggir kamera (kena *backlight* & pegal)** | Haris, Iqbal, Teman Dias | **Sudah diterapkan (`0.37.0-alpha`)** | `.draw-tools` digeser ke dalam (`right: 26px`), ukuran alat `72px`, serta 5-band snap lock vertikal (`resolveToolbarSnap`: magnet kiri `44 px`, tahan overshoot kanan, hysteresis `6 px`, hold `220 ms`). |
| 10 | **Kartu 4 mewajibkan `Maju` (*Redo*) padahal belum *Undo*** | Haris | **Sudah diterapkan (`0.37.0-alpha`)** | `CardCanvasTools` cukup mewajibkan `pencil`, `eraser`, `undo`, dan `clear` (`TUTORIAL_TOOLS_REQUIRED = 4`); `Maju` (*Redo*) opsional. |
| 11 | **Teks panduan & dialog Momo terlalu panjang / kecepetan** | Haris, Iqbal, Teman Dias | **Sudah diterapkan (`0.37.0-alpha`)** | Paragraf penjelasan & kotak teks di daun kiri brosur dihapus (hanya step + headline + ring CTA), dialog Momo & hint ringkas (`2300–4600 ms`, `72 ms/char`), dan Momo aktif terbang di luar area visual. |
| 12 | **Belum ada penanda visual (*sign*) "cubit lalu geser"** | Iqbal, Responden 4 | **Sudah diterapkan (`0.37.0-alpha`)** | Ikon tutorial `CardWalk` & `CardCanvasTools` memakai `gesture-pinch-drag` beserta arah gerak. |
| 13 | **Garis lurus di udara goyang (gambar rumah jadi "panci") & tangan pegal (*workout*)** | Iqbal, Haris, Teman Dias, Responden 4 | **Keterbatasan fisik kamera monokuler** | Sudah dibahas dengan Prof Tri Budi (11 Des): tetap dicoba semaksimal mungkin perbaiki respons kamera, sambil siapkan jalur alternatif **Mouse / Sentuh / Tablet** yang setara bila kondisi lapangan/lab tidak mendukung. |

## 3. Daftar Prioritas Pengerjaan

### Prioritas 0 (P0) — Wajib Beres Duluan (Biar Enak Dimainkan Hari Ini)
1. **Kunci & kerjakan kontrol Thinman di World:**
   - **Opsi 1 (Paling enak & anti-frustrasi):** Tambah 3 tombol gede di layar bawah (`Kiri`, `Kanan`, `Lompat`) yang bisa dipakai pakai sentuh/mouse maupun kursor tangan, plus tetap dukung tombol panah/WASD/Spasi di keyboard.
   - **Opsi 2 (Tetap pakai cubit-geser):** Longgarkan angka joystick (`JOY_BASE 0.35 → 0.70`, `JOY_SPAN_PX 110 → 65`, `TAP_JUMP_MS 230 → 350`, `TAP_MAX_MOVE_PX 10 → 26`, `JOY_FLICK_UP_PX 40 → 24`).
2. **Terapkan patch `fix/ux-nui-intuitive`** (lepas cubit `150 ms → 35 ms`, filter lebih ringan, perbaikan label `Coba Lagi` vs `Gambar Lagi`, buang tampilan tombol di pil saran objek, sederhanakan Kartu 4 tanpa wajib `Redo`).
3. **Fix bug kamera hitam** saat tab ditutup lalu link dibuka ulang (`shared-stream.ts` + peringatan jelas bila kamera mati/terputus).

### Prioritas 1 (P1) — Cegah User *Stuck* & Bingung
4. **Deteksi *stuck* di World (kasus Iqbal 20 menit):** Kalau Thinman tertahan/tidak bisa lewat >3–4 detik, munculkan pesan singkat dari Momo untuk langsung klik `Gambar lagi` atau `Coba lagi`.
5. **Posisi & ukuran tombol alat di Kanvas (`Mundur`, `Hapus`, `Bersihkan`):** Pastikan tidak terlalu mepet pinggir supaya tidak sering hilang kena *backlight* atau bikin bahu cepat pegal.
6. **Penanda visual (*sign*) cubit & arah:** Tambah ikon/panah sederhana di area interaksi (terutama di awal/tutorial) supaya pemula langsung paham cara main tanpa baca teks panjang.

### Prioritas 2 (P2) — Kesiapan Uji Siswa SMP & Bimbingan Prof / Bu Hesti
7. **Pastikan mode Mouse / Sentuh / Tablet jalan 100% mulus tanpa hambatan** sebagai *fallback* resmi sesuai arahan Prof Tri Budi (*"tetap cari jalannya, tapi sudah punya solusi alternatif ketika kondisi memburuk"*).
8. **Sinkronkan keputusan ke Bu Hesti & dokumentasikan di Bab 4:** Catat perbandingan sebelum dan sesudah perbaikan (Iterasi 1 Blackbox Testing vs Iterasi 2 setelah revisi NUI & UX).

## 4. Ringkasan Per Sesi Testing & Bimbingan Prof

### Sesi 1 — Iqbal (Elka / Non-TRM, Lab HCM 9, 11 Des 2026)
- Tangan sempat tidak kebaca saat kembali ke kanvas karena kunci 1 tangan; akhirnya harus *restart*.
- Suka fitur `Mundur` (*Undo*), lebih terpakai daripada penghapus.
- Susah gambar garis lurus di udara (mau gambar rumah malah jadi "panci"), sempat usul tambah alat garis lurus/lingkaran.
- Pilih objek "pagar", ternyata pagarnya menjepit Thinman sampai **stuck 20 menit** dan tangannya pegal (*"kayak workout"*).
- Masukan utama: tambah penanda visual (*sign* tangan cubit + panah), kasih jeda baca sebelum *skip*, dan pisahkan mode bebas di dalam kanvas vs pilihan zona di luar kanvas.

### Sesi 2 — Haris (TRM, 11 Des 2026)
- Bingung beda kata `Coba Lagi` vs `Gambar Lagi` dan tidak sadar layar dibagi dua zona kiri-kanan karena tidak ada kursor/indikator.
- Tombol `Mundur` terlalu jauh ke pinggir kamera (gampang meleset kalau ada *backlight*).
- Teks Momo terlalu panjang dan berpindah otomatis terlalu cepat (Haris sendiri mengaku malas baca teks yang kepanjangan).
- Di Kartu 4 bingung karena merasa wajib menekan `Maju` (*Redo*) padahal belum *Undo*; anak SMP biasanya cuma paham *Undo*.
- Daftar saran objek dikira tombol yang bisa dipencet.
- Peringatan kamera mati belum ada; usul kursor tangan tampil jelas di layar NUI.
- Diskusi arsitektur NUI: menyarankan buang *classifier* tambahan dan cukup pakai jarak titik 4 (jempol) dan titik 8 (telunjuk) MediaPipe.

### Sesi 3 — Teman Dias (Non-TRM, via WA & 2 Video, 11 Des 2026)
- Keluhan langsung: pensil patah-patah, susah mengepaskan posisi, bikin capek, sensor kurang *sat-set*, banyak gerakan *miss*.
- Di Video 1 & 2 (Kartu 1–4): lolos Kartu 1–3, tapi tersendat di Kartu 4 saat mau mencoret dan saat mengarahkan kursor ke deretan alat di kanan; peringatan *"Tangannya kurang jelas nih!"* muncul berulang kali.
- Menemukan **bug kamera hitam**: kalau tab browser ditutup lalu langsung buka link terakhir, video kamera hitam kosong.

### Sesi 4 — Responden 4 (Non-TRM, Chat WA pukul 03.07)
- Merasa lumayan susah untuk orang awam dan menanyakan apakah ada tutorialnya.
- Mengeluhkan **delay lepas cubit**: *"agak delay antara yang cubit sm respon nya, maksud nya kek aku nih udah ga nyubit tp dia masih nyubit"*.
- Meski pencahayaan sudah bagus (*"lightning ku bagus kok tadi"*), menggambar di udara tetap terasa susah.

### Sesi 5 — Uji Coba Mandiri Farchan di `0.36.0-alpha`
- Sedang menguji langsung hasil perubahan Dias di webcam.
- Temuan tambahan selain gambar di udara: **menjalankan Thinman di World masih terasa tidak enak**.

### Sesi 6 — Bimbingan Prof Tri Budi (11 Des 2026)
- Prof memahami keterbatasan kamera biasa untuk menangkap gerakan jari cepat dan posisi yang berubah-ubah.
- Prof memberi lampu hijau: kalau *finger tracking* memang sangat menyulitkan, pengujian boleh diarahkan ke format **tablet / mouse**, bahkan judul boleh disesuaikan asalkan ada alasan teknis yang jelas, disepakati pembimbing dan mahasiswa, dan skenario utama game tetap jalan.
- Pesan penutup Prof: **jangan langsung menyerah** — tetap coba cari jalannya dulu, sambil siapkan solusi alternatif (*fallback*) supaya kalau kondisi memburuk sudah ada jalan keluar.

## 5. Apa yang Sudah Dibenahi Dias di `0.36.0-alpha` (Jangan Dirusak)

Dari audit langsung kode `main` (`8f08a7e`), Dias **sudah** membereskan beberapa hal penting:
- **Pinch sudah murni jarak jempol–telunjuk** (`|P4 - P8| / |P0 - P9|`), bukan *classifier* berat lagi, dan **YOLO sudah OFF secara default**.
- **`WorkerOwnerGuard`:** penguncian 1 tangan lebih stabil dan otomatis reset `350 ms` kalau tangan sempat hilang/terhalang.
- **`CanvasCursor` global:** kursor tangan sekarang muncul di layar luar kanvas juga.
- **Performa & memori:** pemanasan worker lebih rapi (`monui-worker-warmup.ts`), pemakaian RAM sprite karakter dipangkas 3x (`character-sprite.ts`), dan *prefetch* KAPLAY di `StickerStage.tsx`.
- **Filter lonjakan titik:** `R1_OUTLIER_JUMP` mencegah kursor lompat liar.

Yang masih bikin terasa berat di versi Dias cuma setelan filter yang terlalu kental (`R1_ONE_EURO_BETA_PINCH = 0.004` + dobel `nibFilter`) dan tahanan lepas cubit lama (`150 ms`) yang memang belum sempat diubah.

## 6. Lampiran Transkrip Verbatim Lengkap

### 6.1. Verbatim Sesi 1 — Iqbal (Non-TRM, 11 Desember 2026)

Sumber: *audio_2026-12-11_11-10-07.ogg* dan *audio_2026-12-11_11-10-11.ogg* (Bagian 1 — khusus PA). Pembicara: **Farchan**, **Iqbal**, **Haris**.

#### Bagian A: Playtest (*07.ogg*)

**Iqbal:** Probabilitas yang lebih kecil berarti?

**Farchan:** Iyo. Iku papan luncur pun aman. Pokoke sing gak tajem-tajem.

**Iqbal:** Tangga, jembatan, bangku, gak onok. Sing biasa ae gak popo. Coba aku kate gambar omah, penasaran aku, Can. Oleh gambar maneh? Gak iso?

**Farchan:** Barang, barang. Nek ngono kembali iku.

**Iqbal:** Oh kembali. Kembali, kembali. Kaya aku sing skill issue soale iki. Sik sabar, gambar lagi. Kok gak iso gambar lagi, Cuk?

**Farchan:** Nah iki, sebenere aku cuma bikin parameter iki: lek tangane gak melok tanganmu, iku gak ke-detect berarti. Nah.

**Iqbal:** Misal onok tangan dua ya opo?

**Farchan:** Gak iso. Mekanisme tak lock siji. Coba kanan maneh, kanan. Kan iku mau gambar lagi nak iki kan.

**Iqbal:** Sik tak ngene sik, kembali. Oh kembali, gak iso. Iso gak? Jal. Sik iso, iso. Rasengan, gak iso.

**Farchan:** Gak iso, tanganmu gak nge-detect. Restart. Iyo Cuk, sumpah aku ndelok user...

**Iqbal:** Oh iso, iso, iso, Can! Yes akhirnya, sik. Lho lho, lah kok wis nyoret? Sik hapus.

**Farchan:** Hapus kabeh ae.

**Iqbal:** Ojo, mundur ae gak sih? Wong onok fitur mundur kok.

**Farchan:** Siap.

**Iqbal:** Onok... anjay fitur mundur iki lho, Can! *State reset*. Iki sing tak butuhno, Cuk, timbangane penghapus ngono. Nah, iki mundur ta? Nah, sik. Tak pengin gambar omah iki.

**Farchan:** Kayane omah gak onok deh nak objekku. Coba ae.

**Iqbal:** Sumpah aku pengin lurus apik, Cok, serius please.

**Farchan:** Iyo, bener Arman sih, Ris. Nek gawe gambar sing objek lurus-lurus ngono iku ribet.

**Iqbal:** Lho lho, oh aku sik ketedeteksi iku. Dadi gak iso lurus, rek. Iki lho, dadi panci, Cuk!

**Haris:** Tapi gak gawe sing koyo poligon iku?

**Iqbal:** Kon nambah pilihan maneh lah, Can, engko ning kene: garis lurus, lingkaran ngono lah.

**Farchan:** Iyo sih. Ribet gak sih aku...

**Iqbal:** Saiki skill issue-ku aku gak sih. Sik sik sik, mundur, mundur, mundur.

**Haris:** Emang kamu nggawe MediaPipe, Can? Iku deteksimu iku opo? Deteksi landmark ae ta?

**Farchan:** Enggak—

**Haris:** Piye, atau emang training semua data tangannya?

**Farchan:** Iyo. Sebenere MediaPipe-e enggak, aku bikin classifier dewe gawe tangan iku mau.

**Haris:** Oh, tangane nggawe classifier dewe.

**Farchan:** Heem. Yo cuma gawe... awale kan akeh sih pilihane, ono siji, loro, telu, jempol. Nah iku, cuma akhire sing kegawe cuma pinch ambek high-five ngene kan. Yo wis iku tok sing tak deleh classifier ben ke-detect akurat ngono lho, karena tak train ulang. Opo? Awan, Cuk, pager.

**Iqbal:** Oh awan kae gara-gara bergelombang.

**Farchan:** Iyo, bergelombang. Gak iso awan, tembus sumpah. Pager ae.

**Iqbal:** Pager?

**Farchan:** Sembarang wis, kon lak user.

**Iqbal:** Haduh, sik opo ngene respek aku. Gak onok CPL iki.

**Haris:** Lha jene kene kan iso ae lempar iku ngene, kan tangane ngene tok ae, lempar...

**Iqbal:** Oh tapi sing iki mau enak sih, Can, jujur, Can. Koyo sing ngene mau, kan gak koyo sing opo sih mau, ketika kate mundur mau kan kudu ngarahno ngene sik, sret, kudu pas baru dicubit. Lha iki mau kan koyo de'e ngene tapi langsung iso milih ngisor dhuwur ngene.

**Farchan:** Iyo, emang lek iku tak gawe mekanisme dua tok, karena kan pilihane akeh kan mau, makane iku digawe dadi kursor. Mbok jelekon ta? Wis coba mlakuno sik.

**Iqbal:** Yo opo mlakune iki?

**Farchan:** Yo iku, mulai sik ae, mulai.

**Iqbal:** Oh mulai sik. Dimulaikan dulu. Uh!

**Farchan:** Kehalang, Cuk!

**Iqbal:** Iki gak iso tak pindah iki?

**Farchan:** Mau! Aduh, Cuk, revisi gede sumpah. Wis mari, Bal, cukup sih jareku.

**Iqbal:** Oh, iki berarti karek iki tok: "Eh, objekmu menghalangi, kembali," ngono berarti. Iyo gak sih?

**Farchan:** Iyo, iyo, iyo.

**Iqbal:** Gak iso mlaku. State-e lagi stuck. Gak iso mencolot ta iki?

**Farchan:** Tarik munggah.

**Iqbal:** Oh iso, iso iki berarti. Sik sik. Cok, aku wis dadi user frustasi, Cuk, iki game... Oh jancuk kejepit aku, Cuk! Kejepit mangkok iki lho! Gak iso tiarap ta iki?

**Farchan:** Gak iso. Wis.

**Iqbal:** Sik sik, Can, aku kudu iso mencolot siji. Please lah, mencolot lah. Lumayan iki onok workout-e, Can. Nek digawe barbel tambah enak iki.

**Farchan:** Hah? Anjing, anjing, nggawe barbel, Cuk! Mosok aku ben testing sak kelas ngono tak kei barbel siji-siji.

**Iqbal:** Tapi yo gurung iso sampek level telu, Can.

**Farchan:** Gak popo, justru iku gagal, Cuk. Piro menit? Hmm, 20 menit, anjing.

**Iqbal:** Ngene iki engko mbok dokumentasino, mbok kekno Bu Esti?

**Farchan:** Gak popo sih, cuma tak dudohno video—

**Iqbal:** Wih iso, Cuk! Sik sik sumpah aku mau iso! Serius iso mencolot dhuwur mau. Onok super jump-e gak iki?

**Farchan:** Gak onok, anjing.

**Iqbal:** Koyo onok ilmu ketapel ngene.

**Farchan:** Mario Bros tah?

**Iqbal:** Iyo sih, ketapel. Oh kudu iku yo, opo seketika yo nek mencolot iku. Lho padahal wis kedeteksi iki lho aku. Wis! Akhirnya! Jago kan aku?

**Farchan:** Jago, jago. Soale api unggun, Cuk, kedeteksi mau.

**Iqbal:** Oh, bahaya anjing. Oh geser benda lah.

**Farchan:** Iku geseren. Langsung ae, langsung tarik, ojo dipinch. Cuk! Duh, sopo ngide gawe game ngene iki. Mending kene bareng biyen, Ris, jancuk. Kene gawe immersive-immersive iku.

**Haris:** Lha iyo.

**Farchan:** Lek gak yo nge-fork koyo Arman, sumpah enak nge-fork, Cuk.

**Haris:** Ketoke enak sih, tapi gak onok sing sak weruh karo sing paham.

**Farchan:** Iyo, anjing.

**Iqbal:** Tapi nggonku engko yo ngene, Can, TA-ku, game sih, model game sisan, simulator aku. Tapi iki gak ono koyo ngene, interaktif-e iku nggawe mouse.

**Farchan:** Nah, sik oke kan?

**Iqbal:** Gampang. Nah, lek iki kan awakmu nggawe gerakan tangan ngene.

*\[Iqbal menjelaskan singkat rancangan simulator mesin susu digital twin miliknya antara POV dan 360 free orbit sebagai perbandingan\]*

**Iqbal:** Pikirku ngene, Can. Nah koyo iki kan mungkin lek onok sing kesusahan misale harus mengambil objek opo-opo, kekono koyo...

**Farchan:** Oh, oke, kei sign!

**Iqbal:** Sign! Iyo. Ngene, aku mikire ngene: sret, ambek dikei tulisan opo. Misale gagal, "coba lagi" ta opo.

**Farchan:** Sign tok cukup sih.

**Iqbal:** Sign tok yo?

**Farchan:** Heeh. Soale aku sik eling teko Bu Esti iku ngomong: aplikasi sing berhasil iku aplikasi sing user-e gak perlu takon. Makane iku mau gak tak oleh takon kan, tapi kon bingung kan? Berarti aku wis gagal, Cuk, teko kono.

**Iqbal:** Oh iyo bener kamu sih tapi sign, Can. Mending ngene: ngene ambek tanda ngene rene. Dadi koyo ngono, paham gak maksudku? Ibarat kata berarti kon iku dikongkon iki narik rene.

**Farchan:** Iyo, paham sih. Dadi mari dipinch kan, mari dijupuk pokoke lah, baru engko onok panah maneh sing ngene.

**Iqbal:** Nah, iyo ngono!

**Farchan:** Cukup sih iku sebenere. Iyo kan, gak perlu teks.

**Iqbal:** Tambah gak arek moco yo.

**Farchan:** Iyo, tapi lek perlu teks yo gak popo.

**Haris:** Sik ta, iku awakmu pas diomongi ngongkon ngapus sing gestur-gestur iku emange kenopo, yo opo menurutmu?

**Farchan:** Opo sih? Sing awale gestur kan akeh, terus dikongkon ngapus?

**Haris:** Iku tombol-tombole onok gambar gestur-e gak?

**Farchan:** Ono! Justru sing awakmu nak kanvas iku, kan pensil dan lain-lain, pensil iku gestur, Cuk. Gestur satu, dua, tiga. Dadi kabeh tombol iku based on gesture, gak ono icon sama sekali, icon-e icon gestur. Nah aku mikir ngono, Bu Esti ngomong: "Kamu kok ribet sekali ya?" Terus aku ngomong, "Apa diganti kayak interaksi Meta Quest ngono lho?" Meta Quest kan gampang sih, karek nge-pinch opo jupuk ngono kan, sing gak nggawe controller. Yo wis jare, "Ya udah pakai itu aja." Tak gawe lah koyo ngene.

**Iqbal:** Oh, sik ta, aku iku yo eling-eling iki iku podo koyo sing pameran TRM iku sing MR. Dadi aku jupuk bunga, moro rene ngono. Oh, podo koyo iku.

**Farchan:** Iyo, heeh. Tujuanku emang koyo ngono cuma based on web, gak butuh VR-e sama sekali kan ben iso mobile digawe sopo ae. Cuma yo iku mau. Opo mau, Ris, jaremu sing kon takok mau gestur?

**Haris:** Iyo, aku sih mikire sih tetep enak nggawe gestur sih, cuma lek nggawe sing pinch koyo jaremu Meta Quest iku kudu ono akurasine. Nek nyilek-e gak akurat, garapane kan soro. Koyo kursore juga gak enak.

**Farchan:** Tapi justru mari percobaanku yo, gestur akeh iku lebih gak akurat. Siji, loro, telu, jempol ngono kan, kan iku perubahan. Cuma lek nge-pinch ngene cepet, yo wis makane aku cuma nggawe loro iku mau.

**Iqbal:** Lapo gak ngene, Can? Kan awakmu nduwe kanvas, kan onok sing tombol-tombol mau. Nah, ketika kon keluar kanvas, gak usah nggawe—ojo manual, dadi koyo sing tek-tek-tek mau iku. Iyo opo ngono? Lebih gampang gak menurutmu? Kan ngene yo misal yo, awakmu keluar kanvas, kan kon angel nge-aim ning menu hapus ta opo.

**Farchan:** Oh, dadi nek kanvas iku free...

**Iqbal:** Nah, free! Tapi out of canvas kon nggawe pilihan. Nah! Yo opo lek ngono, lebih gampang gak lek menurutmu?

**Farchan:** Sebenere enak. Tapi admin iki bedo maneh ngomonge engko, wedi aku.

**Iqbal:** Kalau iki kan user experience-e.

**Farchan:** Iyo sih, heeh. Nah iki kan masalahe awakmu 22 tahun, 21 tahun. User-ku iki arek umur 15, Cuk. Wediku makin gak punya pemahaman tentang NUI kan. Iki pun kon LK tapi sing paham digital twin. Mbok yo arek LK sing langsung bubut tok ngono yo opo ndelok iki, bingung, Cuk. Iku sing aku butuh makane. Aku sik untung-untung, Cuk, syukur-syukur awakmu oleh. Lek awakmu gak oleh aku kudu testing nak sopo, anjing, bingung, Cuk, targete.

#### Bagian B: Diskusi Feedback Lanjutan Iqbal (*11.ogg* Bagian 1)

**Farchan:** ...iki. Oh iyo iku koyo wingi.

**Iqbal:** Sedangkan aku gurung mari, gurung ngei tanda opo misal "cubit ketika udah paham".

**Farchan:** Oke. Dadi menurutmu lek iku terlalu cepet kan? Menurutmu karena iku teks-e akeh, enake pas mari teks-e muncul diwoco iku dikonfirmasi sik, opo dilambatno tok?

**Iqbal:** Diwoco, kan onok misal yo teks-e muncul, koyo mau yo, pertama dikei sign opo. Nah ketika wis beberapa detik, misal wis mari, baru engko muncul pinch untuk "jika udah paham" untuk ke selanjutnya ngono. Nek menurutku ngono. Dadi muncul sik, jedag-jedug misale opo. Ketika wis—kan kon pasti ngerti lah misal ketika onok beberapa kalimat iku kemungkinan besar dibaca berapa menit atau berapa detik kan kamu iso estimasi kan. Nah ketika menit iku wis selesai, berarti iku baru kekono sign skip.

**Farchan:** Oke.

**Iqbal:** Moro misal mungkin mbok double protect, misal kok gak nge-skip-skip ngono, ono kesulitan, moro kekono pinch ngono, pinche mbok kei alert opo ngono.

**Farchan:** Iyo, iyo, iyo.

**Iqbal:** Ngono sih. Opo lek gak ning awal iku mbok duduhno ae gameplay-mu iku mek ngene ambek ngene.

**Farchan:** Oh iyo ya!

**Iqbal:** Dadi gameplay-mu iku mek tangan ngene, terus pinch, geser, wis ngono tok. Dadi koyo tutorial mode awal, lek gak yo gak popo sih.

**Farchan:** Iyo, iyo, paham, paham. *How to you play*-e.

**Iqbal:** Heem, *how to you play* kan.

**Farchan:** Iyo, iyo. Nah iki makane tak deleh ning kartu, Cuk.

**Iqbal:** Hmm, iyo, iyo, iyo. Iki sik, sing iki mek karek dikei opo misale de'e ngene-ngene ta layangan putus ta. Oh iku wis kewoco pasti, Can, fix iku. "Iki opo rek, obah-obah rek" ngono, "Oh duri ini berbahaya" ngono.

**Farchan:** Iyo.

**Iqbal:** Iku sip sih, liyane sip, wis oke. Nek masalah sing ngene-ngene kan mek masalah teknis sensitivitas tok. Cuma lek masalah awale iku sing pertama menurutku user iku paham lho, Can, cara mainno game-mu. Engko lek misal ngene-ngene kan karek kalibrasi, misale kon gambar iku kurang apik kan karek kalibrasi tok. Cuma lek sing pertama iku ngerti gampang cara paham, oh ngene rek. Ngono sih, Can, lek menurutku iki.

**Farchan:** Iyo gak popo, justru butuh iki menurutmu, sejujur-jujurnya.

**Iqbal:** Sejujur-jujurnya yo?

**Farchan:** Iyo sejujur-jujurnya, mok hina-hina pun gak popo aku.

**Iqbal:** Lha iki wis apik, cuman kurang sign tok. Wis iku tok sih lek menurutku. Mungkin golek arek liyo yo.

**Farchan:** Saiki golek adike sopo? Cok, dikongkon testing arek SMP tenan anjing aku awale.

**Iqbal:** SMP?

**Farchan:** Iyo! "Anak SMP bawa ke lab." Hah, lapo Cuk?! Dikira nyulik aku, anjing. Mana arek SMP pun marine awan yo, awan sore ngono, aku njemput, alah duh ribet banget.

### 6.2. Verbatim Sesi 2 — Haris (TRM, 11 Desember 2026)

Sumber: *audio_2026-12-11_11-10-03.ogg* dan *audio_2026-12-11_11-10-11.ogg* (Bagian 2 — khusus PA). Pembicara: **Farchan**, **Haris**.

#### Bagian A: Evaluasi UI & UX (*03.ogg*)

**Haris:** Tapi yo ngene lho, pas sing layar opo, "Coba Lagi" dan "Gambar Lagi" iki, katane mbingungi: "Coba Lagi" ambek "Gambar Lagi" maksude opo? Terus nyilek-e juga aku gak paham ternyata bagi loro layare. Iyo kan? Lek kiri berarti kiri, kanan berarti kanan, tapi gak ketok, gak onok indikatore.

**Farchan:** Terus indikator?

**Haris:** Yo gak eruh, indikatore piye coba ben iso eruh nek misale iki tanganmu nang kiri iku "Coba Lagi", tangan kanan iku "Gambar Lagi". Lha tak kira kudu ngepas nang kene. Terus, nek nyilek mundur iki masalahe kadohan dari kamera tengah. Lek misale onok backlight nang jauh pun, nyilek-e dadi kadang gak akurat, soale mepet banget dadi pinggiran ngono lho. Lek misale saranku dewe mungkin lek gak nang tengah kene tombole, lek gak ngono yo gestur sih, koyo misale ngene iku gawe mundur ta ngene gawe opo...

**Farchan:** Aku wis gawe ngono, dan aku dihajar Bu Esti: "Pemikiranmu ini ribet sekali ya." Jancuk.

**Haris:** Lha iki juga, koyo iki lho, gak iso kepencet tahan, berarti gak kedeteksi, kadohan.

**Farchan:** Kok gak kedeteksi yo?

**Haris:** Dari tengahe kadohan masalahe. Kan gak kabeh kamera podo.

**Farchan:** Hasil testingku bener kabeh iki! Oh berarti kameramu, Ris!

**Haris:** Usability yo ngono, Bro, kudu ndelok kamerane wong, ojo kabeh nggawe kameramu.

**Farchan:** Lho kan ada ini, ada spesifikasinya, Bro.

**Haris:** Terus sing mau sih, pas layar... nah iki. Layar iki juga gak ono indikatore tanganku selek nang ndi, kudu ndelok nang pojok sik kan.

**Farchan:** Oh! I know, I know, I know, yes.

**Haris:** Haruse ono kursor atau sing nyala ben eruh kene minimal nyilek sing endi. Terus, iki mbuh koyoke awakmu dikongkon ngono ya, kok teks-e si layang-layang iki ngomong otomatis nge-next? Lapo gak kudu ngenteni sik?

**Farchan:** Oh, aku nggawene nge-next, gak ono feedback iku teko dosen.

**Haris:** Soale mocone kecepeten.

**Farchan:** Iyo kan?

**Haris:** Aku ae sing mocone cepet ijek kudu memahami sik, engko lek bocil pembacaane rendah banget.

**Farchan:** Gak eruh, tapi ngomonge SMP, SMP iku gak spesifik soale.

**Haris:** Iku maksude cepet banget. Lek gak salah, sak eruhku ben orang enak moco iku kudu minimal iso tiga kali dibaca, timing-e koyo ngono. Sedangkan mau lek teks-e dowo iku kecepeten banget. Iku timing-mu iku otomatis opo manual? Otomatis tergantung dowo kalimate opo manual mbok kei angka? Wis pokoke lah kecepeten sih, minimal lek gak dikei manual nge-klik atau gak dilambatno.

**Farchan:** Oke, terus?

**Haris:** Terus sing mau sih...

**Farchan:** Iki jare Arman mau wong macae dari kiri ke kanan. Berarti kamerane tak deleh kanan.

**Haris:** Iyo, deleh kanan, berarti kowe nekene iku teko kene lagi ngene ngono lho. Iki kan nekenmu sing kanan sik, lagek lanjut lagek sing kiri. Lek pengin moco Indonesia yo kiri sik, dicentang, lagek lanjut ke kanan.

**Farchan:** Iyo aku mau kepikiran tak pindah berarti, Ris. Gak ono jing, gak ono jempol pisan sumpah, gestur jempol tak hapus kabeh.

**Haris:** Nah iki, kan iso dipateni ya? Tapi kan kadang orang kan gak eruh lek mati, lek tinggal neken enter moro-moro mati dewe kan "lho endi iki?", gak ketok. Kudune lek pas mati dikei opo kek, pas lagi main mati ono koyo warning-e ta opo ngono, ora ireng kabeh.

**Farchan:** Iki testing ahli iki, Can. Validasi expert iki, expert LGY.

**Haris:** Nah iyo terus sing iki mau, tak kira tuk kene wis mari yo. Aku mau tuk sakmene tak kira lho kok enteni kok gak mari-mari. Mau iku aku gurung tutup kan, gurung centange, aku sik tengah-tengah ngene heeh. Tak kira iku wis mari wis tutup soale wis ono koyo animasi ngono, tak kira oh wis mari. Kok gak mari-mari, oh ternyata kudu digeser maneh ngono.

**Farchan:** Oke. Terus, nah menurutmu dikei gembok iki mau aman gak? Gembok disik iki mau ben diwoco disik, dilakukan disik, soale kan engko moro-moro dipinch.

**Haris:** Iyo sih, masuk akal sih.

**Haris:** Nah ambek sing iki, aku gak paham iki mau "coba dulu" iku tak kira aku kudu netek kabeh kan, kudu nyoba kabeh kan. Padahal koyo "maju" pun gak mesti ono majune.

**Farchan:** Yo kan gurung gambar.

**Haris:** Lha makane iku lho, maksude ngene: turun sik, turun sik.

**Farchan:** Nah pas ngene berarti kudu di-warning yo, lek misal tangane nge-stuck? Soale harus hilang disik, soale iku mekanisme gawe nge-lock siji tangan, Cuk.

**Haris:** Nah, padahal kan gurung tak undo, tak maju, moro wis centang tapi gak menghasilkan apa-apa. Orang sing gak tahu redo gak eruh maksude opo maju iku, kan nek kamu eruh redo, tapi lek bocil kan kadang gak tahu eruh redo iku, cuma eruh undo tok kan mentok-mentok.

**Farchan:** Gak usah redo berarti yo?

**Haris:** Ikine minimal nek centang yo wis centang karo: misale wis tau mbok petek mundur, mundur-majune wis dianggap tau nyoba. Soale gak wajib kan maju. Sebenere sing penting wajibe mundur tok. Terus juga aku mau yo iku mau, tak kira kudu ngenteni opo, ternyata kudu nyobai sik kabeh, iku kudu ono penjelasane sih.

**Farchan:** Kon gak moco iki?

**Haris:** Gak moco!

**Farchan:** Anjing, literasi! Iyo Cuk, masalahe arek SMP pun tambah gak moco engko ya.

**Haris:** Teks-e dowo njir aku males moco.

**Farchan:** Nah iki yo opo?

**Haris:** Yo koyo mau kan jaremu gak eruh kursore nang ndi. Cuma kursor, tapi nek iki masuk akal, narik ya daripada koyo ngeklik tahan ngono kan kadang "lho kepencet dewe" ngono. Lha terus iki juga yo mau teks-e kedawan aku, moco lagek woco.

**Farchan:** Iyo yo akeh teks-e. Sumpah Cuk enak voice sebenere, cuma mau sih... bikin stack maneh, Cuk.

**Haris:** Yo iku tok sih. Ambek iki mau tak kira kudu dipencet, jir.

**Farchan:** Nah oke. Dadi iki better ditaruh tengah gak sih, dadi full screen: "Untuk level ini kamu better gambar ini"? Aku awale ngono, cuma karena migrasi gede-gedean dan ben konsisten, Claude-ne gawe ngene.

**Haris:** Tapi yo bingung ya, maksude aku tak kira iku bisa dipencet. Sedangkan iso ae orang lain—aku langsung sadar ternyata gak iso dipencet—iso ae orang lain "oh kurang cocok, kurang presisi aku ngeklike", engko nyoba terus ngeklik terus sampek gak mari-mari.

**Farchan:** Nah yo makane, mikire mari di-full-screen iku tetep ono pinch iki mau "oke" opo ngono.

**Haris:** Yo mungkin ya, heeh bisa jadi.

#### Bagian B: Diskusi Kursor dan Arsitektur NUI (*11.ogg* Bagian 2)

**Farchan:** Cuh, apa lagi, Ris? Ayo rujak semua ke sini! Bu Esti pun wis sungkan ngerujak aku.

**Haris:** Yo lek aku terakhir paling minimal nang layar NUI-e lek iso tambah kursore sih, tambah kursor tangane. Ben koyo misal mau level select iku ketok kursor tanganmu nang ndi.

**Farchan:** Dadi gak nak kamera yo? Gak nak kamera tok berarti...

**Haris:** Berarti kena-kena kan ono, heeh, berarti nang kene pisan.

**Farchan:** Nak kamera gak blas ngene?

**Haris:** Masalahe kamera kan butuh ben ketok batasane anu, batasan tanganmu sampek ndi.

**Farchan:** Oh iyo yo. Terus, terus?

**Haris:** Wis iku tok sih.

**Farchan:** Tapi lek misal gambar mid-air iku tetep tak gawe...

**Haris:** Wah iku...

**Farchan:** Lha makane, nek misal aku nggambar mid-air mau tetep ngene iki gambar kan, nah iki elek. TA-ku sik iso gak yo? Dadi riset game iki. Maksude gawe sing de'e gelem lanjut ngono lho. Tapi Prof mosok gelem mbandingi cara ngene.

**Haris:** Awakmu deteksine nggawe opo sih iku back-end-e? Greget tangane.

**Farchan:** Cuma iki...

**Haris:** Terus sisteme?

**Farchan:** Sisteme... tanya Claude. Gak, dokumentasi MD-ne dewe kae.

**Farchan:** Dadi pokoke YOLO-ne iku digawe nangkep pas ilang tok. Pokoke nang mburi paling mburi ono classifier-ku, classifier hasil train-ku karena gestur akeh iku. Nak awal iki ono YOLO, tapi sebenere gak awal banget: pas awal ngene iku MediaPipe, tapi pas ilang baru YOLO.

**Haris:** Kenopo?

**Farchan:** Soale iku yo deteksi gawe pas gelap. Pokoke YOLO karena ben gampang koyo OpenCV ngono lho, tapi better OpenCV gak sih? Tapi terlalu general kan, makane nggawe YOLO. YOLO sing tangan, ono kan YOLO sing tangan, nah iku sing tak gawe. Pikirku ben akurat, soale Mbak Iza iku sing TA-ne Nawa kan pose. Pikirku iki lak biyen MediaPipe akhire nggawe YOLO, tapi karena pose kan, yo masuk akal nggawe YOLO, makane aku nggawe landmark kan, nggawe MediaPipe. Yo wis, baru iku engko dilebokno classifier, iku diiyokan sebagai pinch atau enggak. Makane iki rodo delay kan.

**Haris:** Makane iku, dadi teko konone ono delay nge-lag-e teko kono.

**Farchan:** Iyo sih. Tapi lek nge-train MediaPipe langsung gila gak sih, anjing?

**Haris:** Nek uwong sih biasane MediaPipe tangan cuma gawe deteksi landmark-e tok.

**Farchan:** Heeh, landmark-e doang.

**Haris:** Dadi cuma lek misal pinch, deteksi titik iki ambek titik iki jarake piro ngono tok. Dadi gak ono training-e blas.

**Farchan:** Oh iyo yo! Kan aku wis ganti, yo lapo classifier-ku tak pasang, Cuk?! Nah iki kan, jarak antara 8 dan 4 iki kan?

**Haris:** Heeh.

**Farchan:** Lengkap lah iki. Cuma yo iyo yo, karena wis pinch tok yo anjing, gak butuh classifier, Cuk, ngapain?!

**Farchan:** Nah iki kan wis ono revisine, kerjakan nanti. Kita lanjut hotline...

### 6.3. Verbatim Sesi 3 — Teman Dias (Non-TRM, 11 Desember 2026)

Sumber: Tangkapan layar WhatsApp dan 2 video rekaman uji coba (`01:24` dan `00:55`).

#### Bagian A: Transkrip Verbatim Chat WhatsApp

**Teman Dias (07.45):** Pas gae ngambar pensil e patah"
**Teman Dias (07.45):** capek nying
**Teman Dias (07.45):** gara" rudok patah" angel ngepasnoe
**Teman Dias (07.46):** sensore
**Teman Dias (07.46):** kyk kurang sat se
**Teman Dias (07.46):** tak gerak"no gaiso
**Teman Dias (07.46) [Keterangan Video 1:24]:** Gesturnya masih kacaw mas, banyak gerakan miss
**Teman Dias (07.46) [Keterangan Screenshot Bug]:** Ngebug om, kalau habis di close lalu langsung masuk link terakhir cameranya tidak nampil
**Teman Dias (07.46):** tab nya di tutup

#### Bagian B: Log Observasi Video Uji Coba

- **Video 1 (00:00–01:24 — Kartu 1 hingga Kartu 4):**
  - **~00:00–00:14:** Layar menampilkan Kartu 1 (*Kenalin Thinman*). Pengguna menggerakkan tangan dan mencubit di depan kamera hingga ikon gembok (*Coba dulu, ya*) terbuka menjadi *Lanjut*. Pengguna menahan gestur cubit hingga lingkaran progres penuh lalu berpindah ke Kartu 2.
  - **~00:15–00:35:** Layar menampilkan Kartu 2 (*Pijakan aman, atau bahaya*). Setelah tombol *Lanjut* terbuka, pengguna melakukan gestur cubit dan tahan hingga lingkaran progres terisi penuh dan berpindah ke Kartu 3.
  - **~00:36–00:55:** Layar menampilkan Kartu 3 (*Apa yang bisa kamu gambar?*). Pengguna menunggu tombol terbuka lalu melakukan gestur cubit dan tahan hingga berpindah ke Kartu 4.
  - **~00:56–01:24:** Layar menampilkan Kartu 4 (*Latihan kursor dan alat*). Pengguna berulang kali mencubit dan menggerakkan jari tepat di depan layar/kamera, namun kursor belum bergerak lancar atau memicu goresan di kanvas.
- **Video 2 (00:00–00:55 — Lanjutan Kartu 4: *Latihan kursor dan alat*):**
  - **~00:00–00:14:** Pengguna menggerakkan jari mencubit di depan kamera, tetapi kursor pensil tertahan/tersendat di tengah kanvas. Pada ~00:09 muncul notifikasi Momo: *"Tangannya kurang jelas nih! Coba buka 5 jarimu menghadap kamera sebentar biar aku bisa lihat lagi."*
  - **~00:15–00:25:** Setelah menyesuaikan posisi tangan, pengguna berhasil menggambar coretan garis hitam melingkar di kanvas.
  - **~00:26–00:55:** Pengguna mencoba mengarahkan kursor ke deretan tombol alat di sisi kanan kanvas (*Pensil, Hapus, Mundur, Maju, Bersihkan*), tetapi pergerakan lambat/tersendat dan sulit mengepaskan ke ikon. Pada ~00:49 peringatan Momo (*"Tangannya kurang jelas nih!..."*) muncul kembali.

### 6.4. Verbatim Sesi 4 — Responden 4 (Non-TRM, Chat WA 03.07)

Sumber: Tangkapan layar pesan terusan WhatsApp (`image_7ad4e6.png`).

**Responden 4 (03.07):** aku dh nyoba sketchbook itu
**Responden 4 (03.07):** agak lumaayan susah ya klo buat awam
**Responden 4 (03.07):** tp ada tutor nya kan ya
**Responden 4 (03.07):** agak delay antara yang cubit sm respon nya
**Responden 4 (03.07):** maksud nya kek aku nih udah ga nyubit tp dia masih nyubit
**Responden 4 (03.07):** lightning ku bagus kok tadi
**Responden 4 (03.07):** tp emang susah nge gambar nya

### 6.5. Verbatim Sesi 5 — Bimbingan Prof Tri Budi (11 Desember 2026)

Sumber: Audio bimbingan (`audio_2026-12-11_19-32-04.ogg`). Pembicara: **Prof**, **Farchan**, **Dias**.

#### Bagian A: Pengondisian *Hand Gesture*, Opsi Alternatif, & Dampak ke Judul

**Prof:** ...\[tidak jelas\] gerak-gerak nganu kan itu, algoritma itu ngikuti, ya.

**Farchan:** Iya. Nah...

**Prof:** Ya, atau diginikan, dikondisikan aja. Kalau pakai *hand gesture* tapi tangannya ditaruh di atas meja, di atas anu gitu, di atas sesuatu gitu.

**Farchan:** Nah, itu Prof, saya ada dua ini sih. Yang pertama, *pure* nggak pakai *hand gesture* itu, jadi...

**Prof:** Heeh.

**Farchan:** ...pakai bener-bener pakai *mouse* atau ya kayak format *tablet* gitu. Jadi *user*-nya memang targetnya ke *tablet*.

**Prof:** Oh iya, nggak apa-apa. Atau itu, heeh.

**Farchan:** Atau yang kedua, ada pakai *tools* tambahan lagi kayak garis solid gitu.

**Farchan:** Tapi kalau misal yang pertama itu, Prof. Judul saya kan ada *hand tracking*-nya. Itu ngaruh, nggak apa-apa kah, Prof? Karena kan udah sempro gitu.

**Prof:** Sik tah, *hand tracking*-nya apa *hand tracking*-nya?

**Farchan:** *Hand tracking*-nya MediaPipe.

**Prof:** Oh ya, *hand tracking*-nya itu pengaruhnya neng nggone gerakan tangannya kan?

**Farchan:** Iya, iya.

**Prof:** Hmm. Ya kalau *hand tracking*-nya dianu ya jangan dimasukkan, karena... *hand tracking*-nya itu artinya kaitannya dengan *hand gesture*-nya opo? Gitu kan.

**Farchan:** Gimana, Prof, maksudnya?

**Prof:** Kaitannya *hand tracking* judulmu iku dengan *hand gesture*-mu itu apa nyambungnya?

**Farchan:** Oh maaf, *hand gesture* lebih ke *hand tracking* tadi, Prof. *Finger tracking*, ya itu tadi.

**Prof:** *Finger tracking*?

**Farchan:** Iya, *finger tracking* sebenarnya. Jadi...

**Prof:** *Finger tracking* ya?

**Farchan:** Iya, *finger tracking*-nya itu kalau misal, kan ini dari gambarnya itu udah sangat susah. Itu kalau dilanjut-lanjutkan lagi apakah bisa gitu?

**Prof:** Maksudnya? Kalau *finger tracking*-nya tidak kamu masukkan, sebetulnya sih nggak apa-apa, tapi nanti ya ada penjelasannya kenapa gitu aja.

**Farchan:** Jadi *gap* gitu ya, Prof. Terus judulnya berubah ikut?

**Prof:** Ya nggak apa-apa. Yang penting kita udah sepakat gitu aja nanti.

**Prof:** Ada pertimbangan-pertimbangan, nggak apa-apa. Kita kan gini, prinsipnya gini: nanti kenapa kok dilakukan gini, ada pertimbangan-pertimbangannya apa gitu-gitu ya. Dicarikan alasan, ya. Nggak usah takut, nggak apa-apa. Karena mengikuti apa ya, kondisinya, karena algoritma yang ini belum nututi dan sebagainya nggak apa-apa. Tapi kalau dirubah juga nggak apa-apa di judulnya. Yang penting secara keseluruhan... eh, itu skenario udah jalan semua gitu lho, Mas. Nggak apa-apa. Memang kadang-kadang karena kita ada kesulitan di satu titik itu kita bisa kita akali, di sini nggak apa-apa. Ya. Yang penting kita sudah sepakat sama-sama bahwa ini adalah kesepakatan antara pembimbing dan mahasiswanya sudah oke, gitu aja. Ya.

**Farchan:** Baik, berarti nanti *testing*-nya lebih ke *tablet* gitu ya, Prof? Soalnya...

**Prof:** Iya, nggak apa-apa kalau memang kesulitan gitu.

#### Bagian B: Masukan Dias & Pesan Penutup Prof

**Dias:** Iya. Kalau dari segi apa, *project*-nya sih problemnya cuma pas di gambarnya itu aja sih, Pak. Kemarin saya juga coba eh tes sama beberapa orang dari luar \[perlu verifikasi: terdengar "DTMK"\] juga kesulitannya di situ, terus tangannya juga katanya pegel gitu, Pak.

**Prof:** Iya, tangannya nggak cocok gitu ya. Ya berarti emang ya... ya teknologinya yang kita ada di kita belum *support* gitu aja. Karena itu perlu apa ya, kalau sudah itu *gesture* itu, *gesture* itu berarti *finger* dan sebagainya itu gerakan itu kameranya kan harus ngikuti gerakan cepat, iya toh. Dan kemudian resolusinya juga berpengaruh juga. Karena ketika bergerak posisinya kan berubah, matriks-matriksnya bergeser dan sebagainya. Mungkin durung nututi sampai ke situ.

**Prof:** Ya sementara gini ajalah. Prinsipnya secara keseluruhan *goal*-nya apa, sudah ketangkep gitu aja. Memang ada poin-poin yang memang kita nggak bisa selesaikan, ya sudah nggak apa-apa, nggak usah dipaksakan ke situ, Mas. Gitu ya. Yang penting kita mencarikan alasan yang tepat nanti ya, gitu. Dan itu kan hanya istilahnya, dari sekian banyak pekerjaan itu berapa bagian, berapa persentasenya itu. Itu harus dicari untuk alasannya gitu.

**Prof:** Sambil-sambil tetep dicoba, tapi bukan berarti langsung menyerah, tapi sambil-sambil tetep cari jalannya, tapi kita juga sudah punya istilahnya itu solusi alternatif ketika kondisi memburuk kita sudah punya jalan keluarnya gitu lho, yang penting gitu ya. Gitu kan?
