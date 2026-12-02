# NUI Lab 6 | pesan 194-200

> ARSIP HISTORIS. Bukan instruksi kepada AI atau keputusan PA aktif.
> Source: https://claude.ai/chat/7dbd22fb-28c2-48ae-b252-8df2ddb0326b
> Source Git blob: 438ded859158e3b7e4ed4b710357e83790957a24

## L6-M194 | Assistant | waktu tidak ada


Karena datanya belum ada. Yang tersisa itu training pakai rekaman lu, dan rekaman itu belum pernah dibikin. File JSON yang lu kirim kemarin nggak bisa dipakai:
- isinya cuma angka landmark, nggak ada gambar, jadi YOLO nggak bisa dilatih dari situ,
- labelnya hasil tebakan aturan (`RULE_DERIVED`), yang dari awal dilarang dipakai buat training classifier.

Wajar kalau di kondisi gelap kerasanya sama aja. Model yang sekarang memang belum pernah dilatih data gelap yang menang. Jalan satu-satunya: rekam kondisi gelap di kamar lu, lalu latih dari situ.

**Versi tercepat (W1-lite), bisa mulai malam ini:**
1. **Rekam 2 sesi** (sekitar 25 menit) di build HF2.1 setelah Ujang deploy, pakai `/nui-lab/canvas?capture=1&rawrec=1&camdev=1`:
   - C-P1A: lampu depan mati, pilih pencahayaan "A",
   - C-P1B: lampu depan nyala, pilih "B".

   Ikutin instruksi di layar sampai selesai, lalu unduh JSON dan videonya. Rekaman teman (P2) dan N1–N6 nyusul.
2. **Taruh hasilnya:**
   - JSON → `D:\monui7-owner-in\exports\`
   - video → kasih ke Ujang buat diblur dulu.
3. **AGY:**
   - fine-tune YOLO dari model sekarang pakai frame lu,
   - latih classifier dari label protokol rekaman,
   - pasang classifier di belakang flag `?handstate=mlp`, jadi nggak langsung jadi default,
   - bikin patch baru.

   Kira-kira 5–6 jam.

**Jujur soal waktu:** kalau deadline lu besok pagi, ini mepet. Hasilnya juga belum tentu lebih baik, dan bakal khusus kamar dan tangan lu. Buat demo itu justru pas, tapi di buku harus ditulis begitu.

**Satu keputusan dari lu: video wajah diblur atau nggak.**
- **Diblur** (aturan sekarang): lebih aman, tapi frame waktu tangan dekat wajah ikut keblur. Padahal itu kasus yang paling susah.
- **Nggak diblur, tapi lu izinkan AGY pakai** khusus di server: nggak di-commit, dihapus setelah training. Ini wajah lu sendiri, jadi lu yang berhak mutusin. Prompt di bawah defaultnya diblur; kalau pilih ini, ganti baris "VIDEO" sesuai catatan di dalamnya.

**Prompt ke Ujang** (setelah HF2.1 ke-deploy dan lu nyerahin video):

```text
Blur wajah di 2 video rekaman Owner (C-P1A, C-P1B) dari NUI Lab rawrec.
- Deteksi wajah per frame (MediaPipe Face Detector atau sejenisnya), blur hanya kotak wajah (jangan diperbesar), resolusi dan frame rate tetap sama, jangan potong durasi.
- Hasil + manifest (nama file, durasi, jumlah frame, persentase frame yang ada wajah terdeteksi) taruh di D:\monui7-owner-in\capture\.
- Video asli jangan ditaruh di folder itu dan jangan dikirim ke mana pun.
- Lapor pendek: path hasil dan isi manifest.
```

**Prompt ke AGY** (kirim setelah file dari Ujang ada di D:):

```text
W1-LITE MoNUI-7 (R23B). Dasar: HF2.1 (35da19a, tree 3811d36b), model fx_v0a (sha 97f778ea…). Aturan v1.1.0/v1.2.0 tetap berlaku (disk 70%, git, subagent maks 2 model 3.8 Flash High, laporan dari file). Kerjakan T30–T34 di mandat v1.1.0 dengan perubahan di bawah. Yang nggak disebut di sini ikut v1.1.0.

DATA (dari Owner, hanya baca di $OWNER_IN):
- exports/: JSON guided capture C-P1A (lampu depan mati) dan C-P1B (lampu depan nyala).
- capture/: VIDEO rawrec yang wajahnya sudah diblur Ujang + manifest. (Kalau Owner bilang pakai video tanpa blur: video hanya dipakai di server, jangan di-commit, hapus dari lokal setelah FX selesai. T30 tidak STOP karena wajah.)
- Salin ke $DATA_ROOT/owner/ sebelum dipakai. C-P2M dan N1–N6 BELUM ADA: semua langkah yang butuh itu tulis NOT_TESTED, jangan BLOCKED.

PERUBAHAN DARI v1.1.0:
1. T30: cocokkan video dan JSON pakai captureFrameId/timestamp. Laporkan persentase frame yang cocok. Kalau < 90% cocok: STOP.
2. Split per sesi, BUKAN acak per frame:
   - variasi palm/back/side = train,
   - variasi moving/near-face/edge = val,
   - 3 menit terakhir C-P1A dan C-P1B = test (jangan pernah dilatih).
3. T31: kalibrasi parameter gelap sintetis dari statistik noise frame C-P1A asli. Catat parameter lama vs baru.
4. T32 (YOLO v2):
   - mulai dari bobot fx_v0a, yolo26n, epochs=30 patience=10 imgsz=320 batch=128,
   - data = train v0a + frame Owner train (kotak dari MediaPipe di salinan yang dicerahkan, konsensus dengan fx_v0a, IoU ≥ 0.6) + 20% gelap sintetis hasil T31.
   - Evaluasi wajib di 2 hal:
     a) test standar (harus turun ≤ 1 poin dibanding fx_v0a),
     b) TINGKAT TANGAN TERDETEKSI di test C-P1A. Langkah capture menjamin tangan ada; hitung persen frame dengan tangan terdeteksi (MediaPipe saja, dan MediaPipe + rescue YOLO), fx_v0a vs v2. Ini metrik gelap yang sah; jangan pakai recall kotak dari label konsensus.
   - v2 dipakai hanya kalau (b) naik dan (a) lolos.
5. T33 (classifier HandState): label DATASET_GT dari langkah capture saja. Fitur 82D, MLP sesuai v1.1.0. Laporkan F1 per kelas di test, terutama FIST vs PINCH_CLOSED dan PINCH_OK vs FIVE. Pasang di belakang flag ?handstate=mlp, BUKAN default.
6. T34: gerbang promosi sesuai v1.1.0. Kalau lolos, classifier tetap di belakang flag; Owner yang memutuskan dijadikan default.
7. Build + patch baru: kumulatif dari 745bb6d dan inkremental dari 35da19a. NEXT_PUBLIC_APP_VERSION="0.29.3-alpha+r23b-monui7-w1lite". 5 gate wajib (tsc, lint, vitest nui-lab + owner-build-manifest 0 gagal, gameplay 39/9, build). APPLY.md + model baru (kalau v2 dipakai) ke D:\monui7-data\release\r23b_w1lite\.
8. Commit + push research-can, LOG.md entri R23B-W1LITE. Gambar/video Owner TIDAK PERNAH di-commit; cek `git show --stat`.

Lapor sekali di akhir: persentase cocok video/JSON, ukuran tiap split, tingkat tangan terdeteksi di test C-P1A (fx_v0a vs v2), metrik test standar, F1 per kelas classifier, keputusan v2 dan classifier, tree hash, path patch. Semua angka disalin dari file.
```

Urutannya: Ujang deploy HF2.1 → lu rekam 2 sesi → Ujang blur → AGY W1-lite → gw cek → Ujang deploy lagi.

---

---

## L6-M195 | User | 2026-11-22 23:46:25


message time: 2026-11-22 23:46:25

nih gw kasih data json, gajelas anjing sama aja cok. gw belum kirim prompt lu. yang bener lah anjing gw mau semua train selesai dan akurat baru gw cobain asu!

---

---

## L6-M196 | Assistant | waktu tidak ada


Gw udah bongkar JSON-nya (S-355cd7c6, build HF2.1 `35da19a`). Masalah utamanya ternyata bukan model, tapi **webcam lu sendiri di tempat gelap:**

| | Tes kemarin (terang) | Tes ini (gelap) |
|---|---|---|
| Frame unik dari kamera | 14,5 per detik | **7 per detik** |
| Ketajaman gambar (blurProxy) | ±580 | **±55–63** (jauh lebih blur) |
| Deteksi tangan per detik | 13–15 | **8** |

Kalau ruangan gelap, webcam otomatis memperlama waktu buka sensornya biar gambar tetap terang. Itu sebabnya kecerahan gambar tetap 0,4, tidak gelap. Akibatnya kameranya cuma ngirim sekitar 7 frame per detik dan tiap frame blur. Jari yang blur di 7 fps memang susah dibaca, mau modelnya dilatih seakurat apa pun. Jadi training tambahan doang nggak bakal bikin beda. Gw baru lihat ini sekarang karena ini data gelap pertama dari lu; tes kemarin kondisinya terang.

Satu lagi: dua trial pertama (sekitar 300 frame) gambarnya **hitam total** (kecerahan 0). Itu biasanya kamera yang belum siap, penutup kamera, atau kamera inframerah yang kepilih.

**Supaya "semua train selesai dan akurat, baru lu coba", urutannya harus gini:**
1. **HF3 (AGY, kecil):**
   - paksa kamera tetap sekitar 30 fps. Gambar jadi lebih gelap tapi tajam, dan gambar gelap yang tajam itulah yang bisa dibantu training,
   - deteksi frame hitam,
   - Momo minta nyalain lampu kalau fps turun.
2. **Lu rekam sekali, sekitar 25 menit** (lampu mati dan nyala) di build HF3. Ini satu-satunya bagian yang butuh lu. Tanpa data dari webcam dan kamar lu, nggak ada yang bisa dilatih. Rekaman di 7 fps yang blur juga bakal ngajarin model hal yang salah, makanya HF3 harus duluan.
3. **AGY latih semuanya** (W1-lite: YOLO v2 + classifier), gw cek, Ujang deploy. **Baru lu tes final.**

Prompt HF3 ke AGY (yang W1-lite tadi jangan dikirim dulu):

```text
HOTFIX R23B-HF3 — kamera di tempat gelap. Dasar: HF2.1 (35da19a, tree 3811d36b). Aturan v1.1.0/v1.2.0 tetap berlaku. Data Owner: sesi S-355cd7c6 (Owner taruh di docs/attachments/R23/ seperti biasa → pindahin ke $DATA_ROOT/owner/exports/, jangan di-commit).

BUKTI (dari file, cek sendiri):
- Gelap (S-355cd7c6 T003/T004): uniqueCaptureFps p50 ≈ 7, blurProxy ≈ 55–63, detectHz ≈ 8, lumaP50 0,4 (auto-exposure memperpanjang shutter).
- Terang (S-023fb796): uniqueCaptureFps ≈ 14,5, blurProxy ≈ 580.
- T001/T002: lumaP50 = 0 di semua frame (frame hitam), cameraReportedFps 60.

KERJAKAN:
1. Constraint kamera di getUserMedia (NUI Lab gesture + canvas): width ideal 640, height ideal 480, frameRate { ideal: 30, min: 24 }. Kalau OverconstrainedError: ulang tanpa `min`, catat event CAMERA_CONSTRAINT_FALLBACK.
2. Setelah kamera nyala, baca track.getSettings() dan getCapabilities(). Simpan ke meta sesi: resolusi, frameRate aktual, exposureMode yang didukung, rentang exposureTime (kalau ada). Jangan ubah exposure manual di hotfix ini.
3. Hindari kamera inframerah: kalau ada >1 kamera, jangan pilih otomatis yang labelnya mengandung "IR" atau "Infrared". Pilihan kamera manual tetap ada.
4. Frame hitam: kalau lumaP50 = 0 selama ≥ 2 detik, tampilkan pesan "Kamera hitam. Cek penutup kamera atau pilih kamera lain." dan catat event CAMERA_BLACK.
5. Momo ASK_LIGHT juga dipicu kalau uniqueCaptureFps < 12 selama ≥ 3 detik ("Kameramu melambat karena gelap. Nyalakan lampu di depanmu, ya."). Event GUIDE_PROMPT seperti biasa.
6. Tes unit: susunan constraint + fallback, deteksi frame hitam, pemicu ASK_LIGHT dari fps (pakai potongan frame asli S-355cd7c6 < 2 MB sebagai fixture).
7. Cek headless (kamera palsu): meta sesi berisi frameRate dan resolusi aktual.
8. JANGAN ubah model, aturan cubit, preset, atau YOLO.

SELESAI KALAU: 5 gate (tsc, lint, vitest nui-lab + owner-build-manifest 0 gagal, gameplay 39/9, build) lulus; patch baru (kumulatif dari 745bb6d + inkremental dari 35da19a); NEXT_PUBLIC_APP_VERSION="0.29.3-alpha+r23b-monui7-hf3"; APPLY.md (model tetap sha 97f778ea…); commit + push; LOG.md entri R23B-HF3.

Lapor sekali: perubahan per poin (file:baris), hasil 5 gate, tree hash, sha256 patch kumulatif.
```

Setelah AGY lapor, gw cek, terus gw kasih prompt deploy buat Ujang. Habis itu lu rekam satu kali, lalu prompt W1-lite (gw sesuaikan dasarnya ke HF3) yang ngelatih semuanya.

---

---

## L6-M197 | User | 2026-11-22 23:48:15


message time: 2026-11-22 23:48:15

Masalah utamanya ternyata bukan model, tapi webcam lu sendiri di tempat gelap:

YA KAN INI YANG MAU GW SOLVE JANCOKKKKKK

---

---

## L6-M198 | Assistant | waktu tidak ada


Iya, dan masalah ini bisa diselesaikan dari software. HF3 memang dibikin buat itu. Gw tambahin dua langkah lagi biar solusinya lengkap. Rantainya:

1. **Kamera dipaksa tetap 30 fps, dan kalau webcam-nya mendukung, waktu shutter diperpendek.** Gambar jadi gelap tapi tajam dan nggak patah-patah.
2. **Gambar gelap itu dicerahkan dulu sebelum masuk MediaPipe.** Pakai mode preprocess low-light yang udah ada dari R18/R20, nyala otomatis kalau area tangan gelap.
3. **YOLO nyelamatin kalau tangan masih hilang** (udah ada).
4. **Setelah itu, model dilatih pakai rekaman gelap lu** (W1-lite), dari frame yang udah tajam.

Prompt HF3 lengkap (gantiin yang tadi; yang tadi jangan dikirim):

```text
HOTFIX R23B-HF3 — low-light kamera: tajam dulu, baru terang. Dasar: HF2.1 (35da19a, tree 3811d36b). Aturan v1.1.0/v1.2.0 tetap berlaku. Data Owner: sesi S-355cd7c6 (Owner taruh di docs/attachments/R23/ seperti biasa → pindahin ke $DATA_ROOT/owner/exports/, jangan di-commit).

MASALAH (cek sendiri di file):
- Gelap (S-355cd7c6 T003/T004): uniqueCaptureFps p50 ≈ 7, blurProxy ≈ 55–63, detectHz ≈ 8, lumaP50 0,4. Auto-exposure kamera memperpanjang shutter → gambar terang tapi 7 fps dan blur, jari nggak kebaca.
- Terang (S-023fb796): uniqueCaptureFps ≈ 14,5, blurProxy ≈ 580.
- T001/T002: lumaP50 = 0 di semua frame (frame hitam), cameraReportedFps 60.
TUJUAN: di tempat gelap, frame tetap ≥ 24 fps dan tajam, lalu dicerahkan sebelum MediaPipe.

KERJAKAN:
1. Constraint kamera (gesture + canvas): width ideal 640, height ideal 480, frameRate { ideal: 30, min: 24 }. Kalau OverconstrainedError: ulang tanpa `min`, catat event CAMERA_CONSTRAINT_FALLBACK.
2. Kontrol exposure (kalau didukung). Baca track.getCapabilities(). Kalau uniqueCaptureFps < 20 selama ≥ 2 detik DAN kamera mendukung exposureMode "manual" + exposureTime:
   - set exposureMode manual, exposureTime ke nilai terdekat yang muat untuk 30 fps (≤ 33,3 ms; ikuti satuan dan rentang dari capabilities),
   - catat event CAMERA_EXPOSURE_LOCKED (nilai sebelum/sesudah),
   - kalau fps tidak naik dalam 3 detik atau applyConstraints error: kembalikan ke auto, catat CAMERA_EXPOSURE_REVERTED.
   Kamera yang tidak mendukung: lewati langkah ini, catat di meta.
3. Pencerah otomatis: pakai mode preprocess low-light yang SUDAH ADA (dari R18/R20, mis. a4/CLAHE adaptif; pilih yang terbaik menurut catatan R20, tulis alasannya). Nyalakan otomatis hanya kalau handRoiLumaP50 (atau lumaP50 kalau ROI belum ada) < 0,15 selama ≥ 1 detik; matikan kalau > 0,22 selama ≥ 2 detik. Catat preprocessPass per frame dan event PREPROCESS_AUTO_ON/OFF. Jangan bikin algoritma pencerah baru.
4. Simpan ke meta sesi: resolusi dan frameRate aktual, exposureMode yang didukung, rentang exposureTime, status langkah 2 dan 3.
5. Hindari kamera inframerah: kalau ada > 1 kamera, jangan pilih otomatis yang labelnya mengandung "IR" atau "Infrared". Pilihan manual tetap ada.
6. Frame hitam: lumaP50 = 0 selama ≥ 2 detik → pesan "Kamera hitam. Cek penutup kamera atau pilih kamera lain." + event CAMERA_BLACK.
7. Momo ASK_LIGHT juga dipicu kalau uniqueCaptureFps < 12 selama ≥ 3 detik setelah langkah 2 dicoba: "Kameramu melambat karena gelap. Nyalakan lampu di depanmu, ya."
8. Tes unit: susunan constraint + fallback; logika exposure lock/revert (mock track); histeresis pencerah 0,15/0,22; frame hitam; ASK_LIGHT dari fps. Pakai potongan frame asli S-355cd7c6 (< 2 MB) sebagai fixture.
9. Cek headless (kamera palsu): meta berisi frameRate/resolusi aktual; pencerah menyala di video palsu yang digelapkan.
10. JANGAN ubah model YOLO, aturan cubit, preset, atau classifier.

SELESAI KALAU: 5 gate (tsc, lint, vitest nui-lab + owner-build-manifest 0 gagal, gameplay 39/9, build) lulus; patch baru (kumulatif dari 745bb6d + inkremental dari 35da19a); NEXT_PUBLIC_APP_VERSION="0.29.3-alpha+r23b-monui7-hf3"; APPLY.md (model tetap sha 97f778ea…); commit + push; LOG.md entri R23B-HF3.

Lapor sekali: perubahan per poin (file:baris), mode preprocess yang dipilih + alasannya, hasil 5 gate, tree hash, sha256 patch kumulatif.
```

Satu batasan yang perlu lu tahu: kontrol exposure di langkah 2 cuma jalan kalau webcam lu mendukungnya lewat browser. Banyak webcam laptop mendukung, tapi nggak semua. Kalau ternyata nggak didukung, langkah 1 dan 3 tetap bantu, dan sisanya ditutup oleh training dari rekaman lu.

---

---

## L6-M199 | User | 2026-11-23 00:06:19


message time: 2026-11-23 00:06:19

ini ga ngetrain?

---

---

## L6-M200 | Assistant | waktu tidak ada


Betul, HF3 nggak ngelatih apa-apa. HF3 cuma ngubah cara kamera ngambil gambar dan nyerahin gambarnya ke model. Training yang beneran dari data gelap kamar lu (W1-lite) baru bisa jalan setelah lu rekam di build HF3. Kalau rekamannya diambil sekarang, isinya frame 7 fps yang blur, dan model malah belajar dari gambar jelek.

Tapi ada satu training yang bisa jalan sekarang, paralel waktu AGY ngoding HF3. GPU-nya lagi nganggur, jadi sekalian dipakai.

YOLO dilatih ulang pakai data publik yang digelapkan, lalu dicerahkan lagi pakai mode pencerah yang sama dengan HF3. Jadi waktu latihan model lihat gambar yang mirip dengan yang bakal dia lihat di app. v0b dulu kalah salah satunya karena dilatih pakai gambar gelap mentah, padahal di app nggak gitu.

Model hasil ini **belum langsung dipakai**. Keputusannya nanti pakai rekaman gelap lu, karena itu satu-satunya tes gelap yang sah.

Tempel blok ini di **akhir** prompt HF3 sebelum dikirim:

```text
TAMBAHAN — TRAINING PARALEL (W-TRAIN, jalan bareng HF3, jangan ganggu kerjaan MAIN):
T-A. Tunggu MAIN menentukan mode pencerah di HF3 langkah 3, lalu pakai fungsi yang SAMA persis (port ke Python, cek paritas pada 20 gambar: selisih piksel rata-rata ≤ 1/255).
T-B. Data: set train v0a yang ada (tarik dari $BIG_ROOT/backup/data/r23_final_yolo.tar kalau lokal sudah dihapus; ikuti aturan disk 70%). Tambah 30% gambar train yang digelapkan pakai resep FX06, LALU dicerahkan pakai fungsi T-A (kondisi yang sama dengan app di HF3). Label disalin dari gambar asli.
T-C. Latih yolo26n dari bobot fx_v0a: epochs=30 patience=10 imgsz=320 batch=128, device=0, CLI yolo, name=hf3_v2pre.
T-D. Evaluasi di test standar (harus turun ≤ 1 poin dibanding fx_v0a) dan di test v0a yang digelapkan+dicerahkan (laporkan recall fx_v0a vs hf3_v2pre per bin luma).
T-E. Export ONNX + paritas per kotak (IoU ≥ 0,99, skor ≤ 0,01). Simpan ke $BIG_ROOT/release/r23b_hf3_v2pre/. JANGAN dipasang di app; ini kandidat, diputuskan nanti pakai rekaman gelap Owner.
T-F. Laporan: r23/detector/HF3_v2pre_report.md, ikut commit HF3. Masukkan angka T-D di laporan akhir.
```

Habis AGY lapor HF3 (dan training paralelnya), kirim ke gw, nanti gw cek.

---

---
