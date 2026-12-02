# NUI Lab 6 | pesan 93-98

> ARSIP HISTORIS. Bukan instruksi kepada AI atau keputusan PA aktif.
> Source: https://claude.ai/chat/7dbd22fb-28c2-48ae-b252-8df2ddb0326b
> Source Git blob: 438ded859158e3b7e4ed4b710357e83790957a24

## L6-M093 | User | 2026-11-20 13:32:36


message time: 2026-11-20 13:32:36

**BISA, COK. YOLO bisa dipakai untuk mendeteksi sekaligus melacak 21 keypoint tangan. Dan menurut gw, YOLO Hand Pose layak banget diuji sebagai pesaing MediaPipe untuk R22B.** Tapi yang perlu lu pahami, YOLO tidak otomatis membuat keypoint terkunci atau bebas jitter.

Gw sudah riset dokumentasi Ultralytics terbaru, model YOLO untuk tangan, tracking, runtime browser, dataset, dan hasil eksperimen R22 di repo lu.

Ada satu hal yang menjelaskan pengalaman teman lu. **Pilates dan kontrol gestur tangan itu dua kasus yang berbeda.**

## **1. YOLO untuk Pilates vs NUI Lab lu**

[What’s New in YOLOv11 Transforming Object Detection Once Again Part 1 | DigitalOcean](https://images.openai.com/static-rsc-4/vk_hQVbHWogSrj2sfKXAU6Aaiw1xxY-Ze_okQvNybc39JRSKj0muG6Yb32sJKKPrn5-P0veGvELdEOyodLKM4nolTj8eUe3ZYLYVZPLqmcGGWTMjODArJ7PKodAwM_hG1N8Ib_j7YWv3z40V2lsNYf6g4Jbb_UtacOOWdxinEVc?purpose=inline)

**Pilates / Body Pose**

Umumnya memakai 17 keypoint tubuh, seperti bahu, siku, pinggul, lutut, dan pergelangan.

[I just trained Ultralytics YOLO11 on hand keypoints Dataset 🎉💓   Last week, we launched the human hand-keypoints dataset, an amazing community effort by Rion Dsilva 💪. I just fine-tuned the YOLO11… | Muhammad Rizwan Munawar | 30 comments](https://images.openai.com/static-rsc-4/5mKv5tvCREpnJL0wY1c-7HtAk2n6o6b9_muxll8UsLo8hXhagkBsVNpCLYRVzQCyfQ_58ADAY0YS20Ebqs2cxI9DgYboMMx-Jg_lpixrTkrO7LxhspWZJmEGW1yMmfXYqpP8feCwBDSBIoitqEJMGzoSs61WQv-bgnRnsBW4xNw?purpose=inline)

**NUI Lab / Hand Pose**

Memerlukan 21 keypoint tangan, termasuk sendi jempol dan telunjuk untuk pinch, fist, dan gerakan jari lainnya.

Model YOLO26 Pose standar dilatih menggunakan keypoint tubuh COCO. Untuk tangan, kita perlu model yang **dilatih khusus pada 21 landmark tangan**. Ultralytics memang mendukung itu secara resmi.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://docs.ultralytics.com\&sz=32)

Ultralytics+1



Perbedaannya penting. Kesalahan beberapa piksel pada lutut saat Pilates mungkin masih dapat ditoleransi. Pada NUI Lab, perubahan beberapa piksel di ujung jempol dan telunjuk bisa mengubah status pinch dari tidak aktif menjadi aktif.

## **2. Ada tiga pendekatan yang bisa dicoba**

| Pendekatan                         | Kelebihan                                                                   | Kekurangan                                                                         |
| ---------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| **MediaPipe R22B existing**        | Sudah mendukung 21 landmark 3D relatif, tracking tangan, CPU Worker dan FSM | Masih mengalami kehilangan tracking dalam beberapa kondisi webcam                  |
| **YOLO Hand Detector + MediaPipe** | YOLO mencari lokasi tangan, MediaPipe mengestimasi 21 landmark              | Menambah inferensi dan butuh integrasi ROI yang benar                              |
| **YOLO Hand Pose 21 keypoint**     | Satu model YOLO dapat memprediksi bbox dan 21 keypoint langsung             | Butuh model khusus tangan, runtime browser, benchmark CPU, dan adaptasi classifier |

Yang ketiga paling menarik untuk **eksperimen head-to-head**, karena kita bisa menguji penggantian sistem landmark, bukan sekadar menambahkan detector kedua.

### **Bagaimana keypoint dikunci?**

YOLO sendiri menghasilkan deteksi per frame. Supaya tangan terasa terkunci, tetap diperlukan tracking temporal.

**Webcam RGB**

**MediaPipe**

21 landmark

**YOLO Hand Pose**

21 keypoint + confidence

**Hand identity tracking**

Owner lock, spatial matching, crossing guard, re-acquire

**Temporal filtering + gesture FSM**

Keypoint stabil, aksi aman, tidak berpindah ke tangan orang lain

Ultralytics mendukung tracking dengan persistent object ID melalui tracker seperti ByteTrack dan BoT-SORT. Namun, **object ID itu tidak menjamin identitas tangan tidak pernah tertukar ketika dua tangan bersilangan**. Owner lock dan ambiguity guard R22B masih dibutuhkan.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://docs.ultralytics.com\&sz=32)

Ultralytics



## **3. Dataset YOLO untuk tangan ternyata sudah ada**

[Build an Intelligent YOLO Gesture-Controlled Fan with UNIHIKER K10 | DFRobot Maker Community](https://images.openai.com/static-rsc-4/VF1olSHyTqPjf1ap4cf_WK3RVf0jXeVIChrR8JpXBLvPW8t2Ls8Py1AoMnpAd49LJMc3XQygUoKmcxf7SxZA-Ry7CUBjv6cJNz0XQik8zJBXSSEtprVNjU4ElXAU_fKi2qUyyadI-ylC02wrBQ4GEyKL_kuDh5ONXrQ1_wMgmiw?purpose=inline)

[**Ultralytics Hand Keypoints Dataset**](https://docs.ultralytics.com/datasets/pose/hand-keypoints?utm_source=chatgpt.com)

## **26.768 gambar**

21 keypoint per tangan, dengan 18.776 gambar training dan 7.992 validation.

Tapi gw menemukan dua masalah penting.

**Pertama, anotasi dataset ini dihasilkan menggunakan MediaPipe.** Artinya sebagian kesalahan MediaPipe dapat diwariskan sebagai pseudo-label ketika YOLO dilatih. Dataset ini tidak otomatis membuktikan YOLO lebih akurat daripada MediaPipe, terutama saat MediaPipe gagal mendeteksi tangan.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://docs.ultralytics.com\&sz=32)

Ultralytics



**Kedua, dataset ini menggunakan CC BY-NC-SA 4.0.** Sementara Ultralytics YOLO menggunakan AGPL-3.0 atau lisensi Enterprise. Jadi tidak boleh langsung diasumsikan aman untuk bobot model produk lu tanpa pemeriksaan kewajiban lisensi dan tujuan penggunaan.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://docs.ultralytics.com\&sz=32)

Ultralytics+1



Kandidat model 21-keypoint YOLO juga sudah tersedia secara publik, misalnya [YOLO26 Hand Pose untuk touchless interaction](https://github.com/marceloeatworld/yolo26-training?utm_source=chatgpt.com). Itu layak diperiksa sebagai baseline eksperimen, bukan otomatis langsung dimasukkan ke produk.

## **4. Apakah YOLO lebih kuat terhadap blur, low-light dan distraksi?**

| Masalah lu                                        | Potensi YOLO                                             | Penilaian                   |
| ------------------------------------------------- | -------------------------------------------------------- | --------------------------- |
| Tangan terlihat tetapi MediaPipe tidak mendeteksi | Bisa membaik jika YOLO dilatih pada kasus sulit tersebut | Layak diuji                 |
| Jari bergetar ketika tangan diam                  | Belum tentu membaik, tetap perlu temporal smoothing      | Tidak otomatis              |
| Motion blur saat tangan bergerak cepat            | Bisa membaik dengan data dan augmentasi blur yang sesuai | Perlu uji video asli        |
| Low-light dan backlight                           | Bisa membaik jika data training mencakup kondisi itu     | Tidak dijamin               |
| Tangan orang kedua mengambil alih                 | Perlu tracking ID dan owner lock                         | YOLO saja tidak cukup       |
| Fist salah menjadi pinch                          | Bergantung pada kualitas landmark dan FSM                | Tidak otomatis              |
| Canvas terputus karena re-arm                     | Masalah logika aplikasi                                  | YOLO tidak menyelesaikannya |

### **Kenapa gw gak langsung menyarankan MediaPipe + YOLO bersama?**

Karena eksperimen R22 AGY sudah menunjukkan penambahan detector kedua bisa mahal.

HandLandmarker saja

# **70,1 ms**

Inference p50 CPU

HandLandmarker + ObjectDetector

# **155,0 ms**

Inference p50 CPU

Sumbernya [Eksperimen ObjectDetector R22](https://github.com/lustresense/hitl-momo/blob/research-can/r22/experiments/CUSTOM_DETECTOR_AND_ROBUSTNESS_REPORT.md?utm_source=chatgpt.com).

**Ini bukan benchmark YOLO**, tetapi membuktikan bahwa menambah detector kedua tidak gratis.

YOLO juga bisa berjalan langsung di browser melalui ONNX Runtime Web atau LiteRT. Tetapi runtime ONNX bisa menambah aset WASM yang besar, sehingga batas download aplikasi 25 MB harus diuji ulang secara lengkap.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://github.com\&sz=32)

GitHub



## **5. Ada temuan baru dari repo lu yang lebih penting**

Gw menemukan `research-can` sekarang sudah maju ke R22B di commit `f6d00c8`, dan branch implementasi R22 lama sudah dihapus dari remote sesuai laporan R22B.

Di laporan R22B, ada bukti bahwa masalah skeleton menghilang **tidak semuanya disebabkan model gagal mendeteksi tangan**.

- Pada video pengujian S-970, ada 9 episode kehilangan tracking, dengan total 17,4% waktu dalam jendela yang dianalisis.
- Dalam 8 episode yang diperiksa, tangan masih terlihat di video.
- Sekitar 23,3% interval memiliki frame age lebih dari 150 ms, lalu UI menghapus skeleton karena dianggap stale.

Jadi ada kemungkinan **sebagian pengalaman “tangan hilang” adalah akibat kebijakan render dan frame staleness**, bukan hanya kegagalan landmark MediaPipe.

Itu penting. Kalau masalahnya skeleton dihapus UI, mengganti MediaPipe dengan YOLO tidak akan otomatis memperbaikinya.

Sumbernya [Laporan R22B terbaru](https://github.com/lustresense/hitl-momo/blob/research-can/r22b/results/R22B_EXECUTION_AND_QA_REPORT.md?utm_source=chatgpt.com).

## **6. Riset eksperimental yang gw rekomendasikan**

**Jalankan A/B tiga kandidat pada frame webcam yang sama, di luar runtime utama lebih dulu.**

- **A.** MediaPipe R22B yang sekarang.
- **B.** YOLO Hand Pose 21 keypoint, CPU-only.
- **C.** YOLO hand detection untuk recovery ROI MediaPipe, hanya ketika tracking gagal.

Gunakan video yang sama untuk mengukur hand recall, keypoint jitter, fingertip error, kehilangan tracking, identity switch, false pinch saat fist, latency p95, dan total cold download. Jangan memakai FPS dari mesin GPU teman lu untuk menyimpulkan performa CPU browser.

Dataset R17 sampai R22B tetap menjadi sumber eksperimen gesture classifier sesuai kesesuaian label dan lisensi. Untuk YOLO Pose, dibutuhkan **gambar dengan anotasi keypoint**, bukan hanya JSON prediksi gestur. Kalau sumbernya cuma weak label MediaPipe, evaluasinya harus dipisahkan dari ground truth independen.

## **Kesimpulan buat Sketchbook Universe**

**Gw mendukung eksperimen YOLO Hand Pose, bukan migrasi langsung.** Ini kandidat yang masuk akal untuk persoalan tangan hilang, occlusion dan background distraction. Tapi belum ada hasil head-to-head di CPU browser lu yang membuktikan YOLO mengalahkan MediaPipe R22B.

Yang gw pilih adalah memerintahkan AGY membuat benchmark tiga kandidat tanpa mengganggu NUI Lab aktif. Kalau YOLO ternyata lebih bagus untuk menangkap tangan tetapi kalah pada detail pinch, kita masih bisa memakai YOLO sebagai recovery detector. Kalau YOLO Hand Pose mengungguli seluruh pipeline, baru layak mempertimbangkan penggantian HandLandmarker.

**Satu tindakan konkret sekarang adalah benchmark YOLO Hand Pose 21 keypoint melawan MediaPipe R22B pada video dan CPU yang identik.** Itu lebih bernilai daripada mengganti model karena keberhasilan teman lu di aplikasi Pilates.

Repo hanya gw baca, tidak ada file yang diubah atau dipush.

**Saran update WORKING_STATE**

- **Yang berubah:** Riset alternatif YOLO Hand Pose 21 keypoint, dataset, runtime browser, lisensi, dan kemungkinan integrasi ke R22B. Ditemukan kandidat A/B, belum ada hasil benchmark YOLO pada perangkat target.
- **Bagian terdampak:** Riset NUI, hand landmark tracking, owner lock, recovery detector, dan benchmarking.
- **Tindakan:** ketik `UPDATE STATE` untuk versi lengkap pengganti WORKING_STATE.md.

gw tanya ini di gpt 'yolo bisa ga ya buat kunci keypoint gitu?? temen gw ini pilates gitu pake mediapipe awalnya terus pake yolo dah, gimana??? coba risetin yang bener dong' dan dia jawab di pasted text yang panjang itu hasil riset, coba lu riset ulang jg dan bandingin sama R22B yang tinggal dites ini, layak ga dijadiin berdampingan atau bahkan lebih ok. pls yang bener ya! gpt ketinggalan konteks r22b yang udah selesai ni

---

---

## L6-M094 | Assistant | waktu tidak ada


**Kesimpulan:** YOLO **belum layak** menggantikan MediaPipe atau dipasang berdampingan di produk sebelum sidang. Yang layak cuma uji perbandingan offline pakai rekaman kamera lu yang sama. Di uji itu, YOLO cuma punya peluang di satu peran: detektor cadangan waktu MediaPipe kehilangan tangan. Itu pun dia harus menang dulu lawan cara yang lebih murah, yaitu MediaPipe plus crop di area terakhir tangan, yang udah ada di rencana R22B.

**Apa yang dibenerin YOLO dibanding R22B**

| Masalah lu | R22B (tinggal dites) | YOLO |
|---|---|---|
| Kepal kebaca cubit | Udah beres lewat gate G1′, tanpa training | Nggak otomatis beres. Kepal dilihat dari punggung tangan tetap ambigu buat model apa pun |
| Skeleton kedip karena banner stale | Udah beres | Nggak ada hubungannya |
| Tangan hilang pas muter atau backlight (9 episode) | Baru alat ukur dan A/B | **Satu-satunya tempat YOLO bisa bantu**, dengan syarat dilatih pakai data kasus sulit |

**Kenapa YOLO tangan yang ada sekarang belum menjanjikan:**

- **Labelnya dari MediaPipe sendiri.** Dataset tangan resmi Ultralytics berisi 26,768 images of hands annotated with 21 keypoints each, generated using the Google MediaPipe library.
  - Model yang belajar dari situ cuma belajar dari tangan yang berhasil dilabel MediaPipe. Kasus yang MediaPipe gagal, persis kasus lu, hampir pasti nggak ada di data latihnya.
  - Risikonya bisa lebih buruk: kalau di gambar itu ada tangan yang gagal dilabel, YOLO malah belajar nganggap itu latar.
  - Model YOLO26 tangan publik yang disebut GPT juga dilatih di dataset yang sama, ukurannya 20.5 MB (FP16).
- **Presisi ujung jari.** Pinch butuh posisi jari yang presisi. Dari forum Ultralytics sendiri: If the hand only occupies a small part of a 640 x 480 frame, then tiny finger motion may be just a few pixels, and yolo11n-pose can regress toward an average joint location. MediaPipe nge-crop tangannya dulu, baru nyari 21 titik.
- **Biaya di browser:**
  - Ukuran unduhan: runtime ONNX Web `ort-wasm-simd-threaded.wasm` 12.3 MB mentah (±3 MB gzip), belum termasuk modelnya. NUI Lab sekarang totalnya ±10,6 MB.
  - Kecepatan: YOLO26n-pose 40.3 ± 0.5 ms di CPU dengan ONNX native pada 640 px. Di browser biasanya lebih lambat.
  - Bukti dari repo lu sendiri: nambah detektor kedua di R22 bikin inferensi naik dari 76 ke 158 ms (p50).
- **Integrasi.** G1′, ambang pinch, fitur 82D, classifier C4, dan owner lock semuanya dikalibrasi ke titik MediaPipe. Ganti sumber titik berarti kalibrasi dan training ulang semuanya. Itu kerjaan berminggu-minggu, bukan dua hari.
- **Lisensi** (gw bukan ahli hukum, tapi ini harus diputusin sadar):
  - Ultralytics: All Ultralytics YOLO trained models fall under the AGPL-3.0 License by default. Pakai gratis berarti only if you fully open-source the entire solution under AGPL-3.0 and make it publicly available, termasuk bobot modelnya.
  - Datasetnya Creative Commons Attribution-NonCommercial-ShareAlike 4.0, jadi nonkomersial.
  - Repo lu sekarang MIT. MediaPipe Apache-2.0.
- **Bukti luar hasilnya campur:**
  - Di uji webcam realtime untuk bahasa isyarat, The MediaPipe model consistently outperformed YOLOv11 in real-time settings.
  - Di studi lain, detektor YOLOv7 yang dilatih pakai data mereka sendiri jauh lebih sering nemu tangan: MediaPipe only has 57.6% accuracy compared to our YOLOv7 hand detector (99.8%), meski MediaPipe achieves the highest FPS rate.
  - Polanya: YOLO menang kalau dilatih pakai data dari kondisi kamu sendiri, bukan karena "YOLO" itu sendiri.

**Soal temen lu yang pakai Pilates:** itu kasus yang beda. Pose tubuh 17 titik berlabel manusia, bagian tubuhnya besar, banyak orang dalam satu frame, dan ada ID tracking, jadi YOLO kerasa "ngunci" ke satu orang. Tangan itu objek kecil, jarinya saling nutup, dan butuh presisi ujung jari. "Ngunci" di sistem lu itu tugas owner lock, grace, dan filter, dan itu udah ada.

**Koreksi buat GPT:**
- Dia nyimpulin sebagian "tangan hilang" itu efek render stale. Itu cuma bener untuk kedip skeleton. Sembilan episode hilang itu MediaPipe beneran nggak nemu tangan: waktu inferensi turun dari 60 ke 32 ms dan alasan dari guard `no-hand`. Justru di sini YOLO relevan.
- Angka "70,1 → 155,0 ms" yang dia kutip: di laporan yang udah diaudit, angkanya 76,4 → 157,7 ms. Lagian itu EfficientDet-Lite0 COCO yang nggak punya kelas "tangan", jadi cuma uji biaya, bukan uji detektor tangan.
- Dia ngelewatin kandidat paling murah: crop di area terakhir tangan pakai MediaPipe sendiri. Di eksperimen R22, crop ini naikin recall tangan kecil dari 33% ke 80%, tanpa runtime baru dan tanpa lisensi baru. Ini udah ada di mandat R22B (B7.4).

**Prompt tambahan buat AGY** (prioritas di bawah Wave 2 utama):

> **B7.3+ — kandidat YOLO di replay offline.** Kerjakan di `research-can` saja: tanpa branch, tanpa deploy, tanpa adopsi ke produk.
>
> **Data:** rekaman `?rawrec=1` Owner, ditambah `truth` dari rekam berpandu di sesi yang sama.
>
> **Kandidat**, dibandingkan pada frame yang identik:
> - **A:** MediaPipe R22B
> - **A+:** MediaPipe ditambah crop di area terakhir tangan
> - **C:** detektor tangan YOLO → crop → MediaPipe, hanya saat tangan hilang ≤ 1 dtk
> - **B:** YOLO hand pose 21 titik penuh
>
> **Model YOLO:** YOLO26n-pose dilatih di Ultralytics Hand Keypoints. Catat bahwa labelnya pseudo-label MediaPipe, lisensinya CC BY-NC-SA 4.0, dan kode serta bobotnya AGPL-3.0. Bobot > 10 MiB tidak di-commit; cukup checksum.
>
> **Metrik per kandidat:**
> - Recall waktu tangan-ada, dipisah per segmen: backlight, menyamping, tepi frame.
> - FP per menit di adegan kosong.
> - Selisih titik terhadap MediaPipe saat keduanya mendeteksi.
> - Jitter saat tangan diam.
> - Kepal→cubit lewat G1′ (khusus B).
> - Latensi CPU.
> - Tambahan ukuran unduhan.
>
> **Ambang keputusan** (usulan):
> - C boleh dipakai berdampingan hanya kalau menyelamatkan ≥ 50% waktu hilang yang tidak terselamatkan oleh A+, FP tidak naik, latensi saat menyelamatkan ≤ 150 ms per frame, dan tambahan unduhan ≤ 5 MB gzip.
> - B baru dipertimbangkan kalau unggul di semua metrik, dan diputuskan setelah sidang.
> - Tidak ada adopsi apa pun tanpa keputusan Owner soal lisensi AGPL dan NC.

Uji ini butuh rekaman mentah yang sama dengan uji low-light. Jadi rekam berpandu lu sekali itu udah cukup buat semuanya, nggak perlu rekam ulang khusus YOLO.

---

---

## L6-M095 | User | 2026-11-20 13:43:34


message time: 2026-11-20 13:43:34

gw belum minta prompt buat siapapun. itu lu udah nyesuaiin kan maksud gw bandingin yolo sama model nui gw di r22b ini? jangan bias, jangan yesman. yang objektif dan terbaik. gw mau kasih pengalaman user sangat ok dari sisi apapun. terus soal lowlight jangan lupa ya kalo belum train datanya. gw tetep butuh langsung train data lowlight jancok. gw mau siapin r24 setelah lu riset ulang yolo ini. gw udah cobain di tunnel dan ada data json sama csv jg setelah lu kasih gw hasil riset ulang ini

---

---

## L6-M096 | User | 2026-11-20 13:47:08


message time: 2026-11-20 13:47:08

gw belum minta prompt buat siapapun. itu lu udah nyesuaiin kan maksud gw bandingin yolo sama model nui gw di r22b ini? jangan bias, jangan yesman. yang objektif dan terbaik. gw mau kasih pengalaman user sangat ok dari sisi apapun. terus soal lowlight jangan lupa ya kalo belum train datanya. gw tetep butuh langsung train data lowlight jancok. gw mau siapin r24 setelah lu riset ulang yolo ini. gw udah cobain di tunnel dan ada data json sama csv jg setelah lu kasih gw hasil riset ulang ini. eh engga deng gw kasih aja datanya biar riset lu lebih enak apakah yolo layak ditambah atau hapus semua r22 atau gimana gitu lah buat studi kasusnya '- fist ga kedeteksi, harus lima jari dulu buat ambil landmark. 
- fist masih kedeteksi pinch
- mode pinch 3 jari eksperimental lebih stabil buat gambar daripada default. pinch di mode apapun kalo dari fist(bukan yang ada 3 jari) masih jitter
- jadi dari default yang cubit rapat dan ok, lebih stabil ok. apa gw suruh pinchnya oke ya? terus di awal sebelum gambar harus 5 jari dulu ngasi tau ke momo dan momo kalo mediapipe atau model nui udah nembak landmark ke jari user baru bilang silakan gambar dan baru boleh gambar, terus di tengah2 itu bilang kalo misal jari user ga kedeteksi model nui nya

* redo undo udah sangat oke  dari fist ke jarinya mantap' itu data gw train agak terang ya jadi belum lowlight, gw butuh lowlight jg jancok!

---

---

## L6-M097 | Assistant | waktu tidak ada


Ya, maksud lu gw tangkep: membandingkan YOLO dengan model NUI di R22B. Kali ini gw cek ulang pakai data tunnel lu (sesi S-352b2d78, build R22B). Nggak ada prompt.

## Jawaban singkat

- **R22 jangan dihapus.** Bagian yang lu bilang udah mantap (undo/redo, gate kepal, penyambung goresan) itu lapisan interaksi. Lapisan ini nggak tergantung model deteksinya, dan YOLO nggak menggantikan bagian itu.
- **YOLO jangan dijadiin pengganti MediaPipe.** Tapi YOLO layak diriset sebagai **"mata kedua" yang bisa dilatih**, dan itu satu-satunya jalan buat beneran "train low-light". Penjelasannya di bawah.
- **Cubit OK layak jadi default**, dan ide ritual 5 jari bareng Momo itu bagus. Dua-duanya didukung data lu, dengan beberapa catatan.

## Apa kata data lu (cahaya terang, satu orang)

| Temuan | Angka |
|---|---|
| Cubit OK vs cubit rapat | Getaran ujung telunjuk (median per goresan) 8 px vs 22,5 px. Kedip lepas-cubit 0,3 vs 1,5 kali/detik. Frame kebaca "kepal" saat tinta jalan 1% vs 7%. |
| Tangan ketemu lagi setelah hilang | 24 dari 29 kali, frame pertamanya **5 jari**. Kepal cuma 2 kali. |
| Undo/redo | 8 undo + 3 redo, 0 coretan nyasar. Cocok sama yang lu rasain. |
| Gate kepal (G1′) | Nahan 10 onset tinta yang mirip kepal. |
| Tinta telat ±⅓ detik | 5 dari 16 goresan. Lebih jarang dari perkiraan replay gw kemarin, tapi masih kerasa. |
| Goresan putus karena tangan hilang | 5 dari 16, **padahal ruangannya terang**. |
| Cahaya | Luma median 0,59, backlight 0 frame. Data low-light belum ada sama sekali. |

Catatan: ini bukan uji terkontrol, karena bentuk yang lu gambar beda-beda. Tapi selisih OK vs rapat-nya besar dan konsisten.

**Kenapa cubit rapat goyang:**
- Kalau dilihat kamera dari punggung tangan, titik temu jempol-telunjuk ketutup jari lain, jadi posisi ujung jarinya cuma ditebak model.
- Cubit OK bikin titik temu itu kelihatan, makanya lebih stabil.
- YOLO nggak akan nolong di sini. Dataset tangan YOLO yang ada annotated with 21 keypoints each, generated using the Google MediaPipe library, jadi tebakannya diwarisi dari MediaPipe.
- Ini batas fisik satu kamera. Solusinya ada di desain gestur, bukan ganti model.

## YOLO vs R22B, objektif

| | Nemu tangan (kepal, low-light) | Presisi & getaran jari | Beban di laptop sekolah | Bisa dilatih low-light | Lisensi | Kerjaan |
|---|---|---|---|---|---|---|
| **R22B sekarang** | Lemah. Butuh 5 jari dulu, dan goresan putus walau terang | Bagus kalau kontak kelihatan | Paling ringan | **Tidak** (detektornya beku) | Apache-2.0 | Udah jadi |
| **YOLO pose gantiin MediaPipe** | Belum terbukti lebih baik | Risiko lebih buruk. Kalau tangan kecil, tiny finger motion may be just a few pixels | + runtime ONNX + model | Bisa, tapi butuh 21 titik per tangan di frame sulit. Mahal. | All Ultralytics YOLO trained models fall under the AGPL-3.0 License; repo lu MIT | Bongkar semua kalibrasi (G1′, fitur 82D, C4, owner lock). Berminggu-minggu. |
| **R22B + detektor YOLO** (mata kedua) | **Potensi terbesar.** Bisa dilatih untuk kepal, menyamping, low-light. Labelnya cukup kotak. | Tetap MediaPipe | + runtime ONNX (12.3 MB mentah, ±3 MB gzip) + model. Cuma jalan pas tangan hilang atau di awal. | **Ya** | AGPL | Sedang |
| **R22B + detektor MediaPipe Model Maker** | Potensi sama. Arsitekturnya lebih tua, jadi bisa kalah akurat dari YOLO; harus diukur. | Tetap MediaPipe | Cuma nambah file model. Model yang retrain a pre-built model for object detection with your own data bisa langsung dipakai di runtime MediaPipe yang udah ada. | **Ya** | Apache-2.0 | Sedang |

**Kesimpulan:** opsi 3 dan 4 harus diadu langsung di rekaman kamera lu. Opsi 2 nggak gw rekomendasikan. R22B tetap jadi fondasinya.

## Soal "langsung train low-light"

Ini yang paling penting. Yang gagal waktu gelap itu **detektor tangan**: MediaPipe sama sekali nggak ngeluarin titik, jadi nggak ada apa pun yang bisa diolah lapisan berikutnya. Masalahnya, detektor MediaPipe nggak bisa dilatih ulang.
- Model Maker untuk gestur doesn't retrain the hand detection model: it keeps that frozen and trains only a lightweight classifier.
- Lebih parah lagi, Any images without detected hands are ommitted from the dataset. Artinya frame gelap yang gagal, yang justru paling penting, otomatis kebuang.

Jadi "train low-light" yang beneran ngefek berarti **melatih detektor kedua**: YOLO atau Model Maker. Untuk itu ada tiga syarat:
1. **Butuh gambar, bukan JSON/CSV.** JSON lu cuma berisi angka titik tangan, jadi nggak bisa buat melatih detektor. Lu harus rekam pakai `?rawrec=1` di kondisi gelap dan backlight yang beneran.
2. **Label kotak bisa semi-otomatis.**
   - Ambil dari frame yang MediaPipe berhasil.
   - Sambung kotaknya melintasi jeda hilang yang pendek, lalu cek manual beberapa ratus frame yang sulit.
   - Tambah data dengan menggelapkan frame terang secara sintetis.
3. **Classifier pose bisa dilatih dari JSON**, tapi cuma yang labelnya dari rekam berpandu. Ini juga cuma ngebantu kalau titik tangannya ada.

## Usulan UX lu

- **Cubit OK jadi default: setuju.**
  - Cubit rapat jangan dibuang total; simpan buat level yang memang butuh, tetap pakai gate ketat.
  - Catatan pertama: cubit OK bisa ketuker sama 5 jari pas lingkarannya kebuka. Aturan 5 jari ketat di R22B udah nanganin ini, tapi tetap harus dicek.
  - Catatan kedua: belum tentu semua anak SMP lancar bikin tanda OK. Ini wajib diuji di studi pengguna.
- **Ritual 5 jari bareng Momo: bagus.** Ritual ini cocok sama cara detektor bekerja (ketemu tangan lewat telapak terbuka), ngasih tahu status sistem dengan jelas, dan nyegah tinta nyasar waktu tangan masuk. Supaya nggak ngeselin:
  - Wajib cuma di awal dan setelah tangan hilang lebih dari ±2 detik. Kalau hilangnya sebentar, tetap pakai grace yang sekarang.
  - Status "siap" muncul kalau tracking terkunci dan stabil ±0,5 detik.
  - Waktu tangan hilang di tengah, Momo cukup ngasih tahu tanpa menghentikan permainan. Kursor bayangan setelah 600 ms udah ada di R22B, tinggal disuarakan Momo.
  - Kalau detektor kedua nanti bisa nemu kepal, ritual ini bisa dilonggarkan.

## Dua hal yang perlu lu ingat

- **Penomoran.** Plan di research-can baru sampai R22B, dan `AGENTS.md` lu sendiri bilang nomor revisi jangan dilompati. Kalau R23 nggak dipakai buat hal lain, harusnya R23, bukan R24.
- **Tinta telat ⅓ detik** di sepertiga goresan masih perlu disetel. Penahan setelah kepal sekarang aktif lebih sering dari yang dirancang.

---

---

## L6-M098 | User | 2026-11-20 13:53:23


message time: 2026-11-20 13:53:23

pokoknya combine dah itu mediapipe sama yolo. gimana pls bantu gw cok, jadi train pasang yolo dan runtime pls apakah sesuai dengan goal utama gw anjing lah

---

---
