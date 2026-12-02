# NUI Lab 6 | pesan 15-22

> ARSIP HISTORIS. Bukan instruksi kepada AI atau keputusan PA aktif.
> Source: https://claude.ai/chat/7dbd22fb-28c2-48ae-b252-8df2ddb0326b
> Source Git blob: 438ded859158e3b7e4ed4b710357e83790957a24

## L6-M015 | Assistant | waktu tidak ada


Gw bakal **coret total pustaka OpenCV (`opencv.js`) dari proyek ini**, dan menggantinya dengan **manipulasi piksel murni di TypeScript (`Uint8ClampedArray` / LUT) + kontrol hardware webcam browser + _domain fine-tuning_ model C4/C7**.

Kenapa OpenCV Gajadi Dipakai?

Tadi di awal gw nyaranin OpenCV karena gw kira lu ngoding di Python desktop. Begitu gw baca repo `research-can` lu, ternyata sistem lu jalan di **Web Browser (TypeScript + CPU Web Worker)** dengan aturan ketat **Cold Transfer `< 25 MB`**:

1.  **Bikin Jebol Kuota `< 25 MB`:** File `opencv.js` (WASM) ukurannya sekitar `8–10 MB`. Ditambah `hand_landmarker.task` dan aplikasi utama lu yang sekarang udah `10.46 MiB`, masukin OpenCV cuma buat filter gambar itu pemborosan parah.
2.  **Lu Sebenarnya Udah Bikin Penggantinya:** File `r20_lowlight_frame_source.ts` (`applyA4ChromaRecoveryInPlace`) di repo lu itu konsepnya sama kayak OpenCV (ngolah piksel gambar), tapi ditulis pakai TypeScript murni tanpa _library_ luar sehingga ukurannya `0 KB` dan super ngebut (`4.5 ms`). Jadi **konsep matematisnya tetap dipakai, tapi ditulis langsung di TS tanpa `opencv.js`**.

* * *

Brief Riset & Arsitektur R21 (Copy-Paste ke GPT Planner Lu)

Ini draf _handoff_ riset yang udah disesuaikan sama arsitektur `research-can` (R20 -> R21), tinggal lu _copy-paste_ mentah-mentah ke GPT/Agy planner lu:

```markdown
# R21 Research & Architecture Brief: Physical Night Webcam Robustness (Webcam-Only, CPU Browser, <25 MB)

## 1. Context & Hard Constraints (Do Not Violate)
- **Hardware:** Standard consumer physical webcam only (no IR/depth sensors).
- **Runtime:** Browser CPU-only (`delegate = "CPU"`, `--disable-gpu` safe) inside Web Worker; UI must hold 60 FPS with 0 LongTasks and >= 20 Hz steady inference.
- **Network Gate:** Total CDP cold transfer strictly `< 25 MB` (Current R20 C4 + Worker is ~10.46 MiB). **NO `opencv.js` WASM bloat** and **NO heavy secondary neural detectors (e.g., YOLO)** on CPU.
- **Locked Upstream:** MediaPipe `hand_landmarker.task` `.tflite` weights cannot be retrained. Improvements must happen via: (A) Pre-MediaPipe pixel/camera pipeline, (B) Post-MediaPipe temporal/spatial filtering, and (C) Downstream MLP (`C4`/`C7` ~73 KB) fine-tuning.

## 2. Root Cause Analysis of R20 Failure on Physical Night Webcam
1. **Monitor/Lamp Glare Blowout in `A4v2`:** `applyA4ChromaRecoveryInPlace` succeeded on synthetic `dim_g008` (uniformly darkened clean RGB) because synthetic dark video lacks specular reflection and auto-exposure clipping. On real night webcams, dark backgrounds cause camera AE to boost gain, blowing out the user's screen-lit hand (`Luma > 220`). Boosting low-light without highlight roll-off clips skin detail into flat white blobs, causing MediaPipe Palm/Hand detector misses or edge-snapping.
2. **Chroma/ISO Noise & Low-Contrast Distractors:** Lifting shadows globally amplifies sensor chroma noise on walls/furniture, triggering false palm proposals and forcing `WorkerOwnerGuard` (`B3v2`) into repeated `setOptions` graph rebuilds (~26.8 ms penalty each, dropping throughput to ~15 Hz).
3. **Domain Shift on 82-Dim Geometry (`C4`/`C7`):** Real low-light webcams drop shutter speed (motion blur) and introduce high-frequency keypoint jitter + foreshortened wrist/finger angles not present in clean offline datasets (CC BY 4.0 / RGB). Clean-trained MLPs misclassify distorted landmark skeletons.

## 3. Proposed R21 Execution Plan (4 Zero-Bloat Pillars)

### Pillar A: WebRTC Hardware AE/Exposure Taming (0 ms CPU, 0 B wire)
Before pixel processing, inspect `MediaStreamTrack.getCapabilities()` on the webcam feed:
- Test probing `exposureMode` (`"continuous"` vs `"manual"`), `exposureCompensation` (slight negative bias when face/screen glare is detected), and `whiteBalanceMode`.
- Cap frame resolution cleanly (e.g., 640x480 or 640x360) to maximize webcam pixel binning / light sensitivity and keep pixel-loop latency `< 3 ms`.

### Pillar B: Upgrade `A4v2` -> `A5` Dual-Zone Tone Mapping + Spatial ROI Masking (Pure TS `Uint8ClampedArray`, < 5 ms)
Replace pure shadow-lifting in `r20_lowlight_frame_source.ts` with a 256-entry Look-Up Table (LUT) + lightweight spatial awareness:
1. **Reinhard / Soft-Knee Highlight Roll-off (Anti-Glare):** Lift darks (`Y < 70`), preserve midtones, and **compress highlights (`Y > 175`)** instead of clipping to 255, preserving finger creases under monitor glare.
2. **Desaturate Deep Shadows (Anti-Noise):** Attenuate chroma (`Cb/Cr` toward neutral) in ultra-dark pixels (`Y < 25`) so amplified ISO color speckles on background walls don't resemble skin tones.
3. **Histogram Bypass Gate:** Compute fast subsampled luma percentiles (p10, p50, p95 every N frames). Bypass enhancement when lighting is already adequate, and dynamically reduce gain when `p95 > 235` (glare active).
4. **Soft Temporal Motion / ROI Vignette (Anti-Distraction):** Maintain an ultra-cheap downsampled frame-diff EMA (e.g., 80x60 grid) + last-known owner hand centroid. Gently darken/dampen static low-contrast background regions far from the active hand/motion zone *before* feeding MediaPipe, preventing background objects from hijacking the palm detector without calling `setOptions`.

### Pillar C: Eliminate `setOptions` Thrashing & Stabilize Landmarks
1. **Avoid Dynamic `setOptions` Rebuilds in `WorkerOwnerGuard`:** Calling `setOptions({ numHands })` costs ~26.8 ms per transition. Evaluate keeping `numHands` fixed or using **ROI-cropped / masked full-frame input** around the tracked owner hand during steady state, falling back to full-frame scan only on track loss.
2. **1-Euro Filter on 3D/2D Landmarks:** Insert a lightweight TypeScript **1-Euro Filter** (`minCutoff`, `beta` tuned for 15–30 Hz) between MediaPipe output and `r19_features.ts` (82-dim extractor). This kills low-light ISO landmark jitter while keeping fast `POINT_PRESS` transitions under the `<= 150 ms` e2e p95 budget.

### Pillar D: Domain-Adaptive Fine-Tuning of `C4`/`C7` MLP (GPU RTX A5000 -> ~73 KB TS Weights)
1. **Collect Real Night Webcam Cohort (N1..N6):** Use the existing NUI Lab JSON/CSV recorder to capture real physical webcam sequences: dark room + monitor glare, low-contrast skin-colored background, extreme oblique hand pitch/yaw (`POINT_READY`, `POINT_PRESS`, `OTHER`, bystander).
2. **Physics-Informed Landmark Augmentation during GPU Fine-Tuning:** Fine-tune `C4`/`C7` on a mixed cohort (clean baseline + real night webcam + augmented clean data) by injecting:
   - Anisotropic Gaussian jitter per landmark (higher variance on depth `z` and fingertips, mimicking low-light MediaPipe uncertainty).
   - Synthetic perspective/out-of-plane 3D rotation (`±35°` yaw/pitch) prior to 2D projection & 82-dim feature computation.
   - Temporal frame-drop / motion-blur interpolation between consecutive poses.
3. **Calibration & FSM Margin Check:** Re-calibrate temperature `T` and verify `pistol_fsm.ts` hysteresis thresholds on noisy sequences so `0 false PRESS` holds under heavy landmark jitter.

## 4. Required Ablation & Acceptance Gates for Planner
1. Diagnose N1..N6 failure split first: **% `DETECTOR_MISS`** (MediaPipe found 0 hands / wrong object) vs **% `CLASSIFIER_ERR`** (landmarks found, `C4`/`C7` + FSM misclassified).
2. Benchmark `A4v2` vs `A5` on recorded real night webcam clips (not synthetic darkened RGB) measuring detector recall, glare recovery, and p95 worker ms.
3. Verify CPU-only browser gates remain intact: 60 FPS UI, `0 LongTasks`, `< 25 MB` CDP wire, `0 stuck keys`.
```

Gunakan kode dengan hati-hati.

* * *

Langkah Pertama Lu Sekarang

Sebelum nyuruh agen lu ngoding panjang lebar, lu rekam dulu **1–2 menit pakai fitur download JSON/CSV di NUI Lab** yang udah lu bikin di browser malam-malam. Dari situ planner lu bakal langsung tahu persis berapa persen masalahnya ada di **kamera/gambar (`DETECTOR_MISS`)** vs berapa persen di **otak gesturnya (`C4`/`C7` salah baca sudut)**.

Kalau planner GPT lu udah ngasih **respon rencana R21** atau lu nemu kendala pas ngetes **rekaman N1..N6**, lempar aja hasilnya ke sini biar kita _review_ bareng celahnya sebelum dieksekusi agen lu.

---

---

## L6-M016 | User | 17.57


message time: 17.57

pantesan tolol anjing kalo pake cv jadinya gimana

---

---

## L6-M017 | Assistant | waktu tidak ada


Kalau lu maksa masukin **OpenCV (`opencv.js`)** ke proyek browser R20 lu, gw **tetap pilih jangan dipakai** karena **hasil akurasinya bakal sama aja tololnya kalau rumusnya salah, tapi performa web lu malah ancur dan kuota `< 25 MB` lu terancam jebol**.

Biar lu kebayang bedanya, ini yang bakal kejadian di sistem lu kalau nekat pakai `opencv.js`:

1\. Kuota Jaringan `< 25 MB` Langsung Mepet / Jebol (FAIL Gate G20-C)

-   Sekarang total _cold transfer_ NUI Lab lu itu **`10.46 MiB`**.
-   File WASM standar `opencv.js` itu sekitar **`8 MB – 11 MB`** (mentah). Kalau ditambah ke aplikasi utama (`Journey 2A` yang sebelumnya aja udah tembus `25.56 MiB` dan FAIL), aplikasi lu langsung gagal total di syarat `< 25 MB`.

2\. CPU Web Worker Keteteran (FPS Turun & Memory Leak)

Di Web Worker CPU-only (`--disable-gpu`), alur tanpa OpenCV vs pakai OpenCV itu beda jauh bebannya:

| Aspek | Pakai `opencv.js` (WASM) | Pakai Pure TypeScript (Kayak `A4v2` / `A5` Lu) |
| --- | --- | --- |
| **Ukuran Tambahan** | `+8 MB` s/d `+11 MB` | **`0 KB`** (cuma puluhan baris kode) |
| **Proses Memori per Frame** | Harus _copy_ piksel dari JS ke memori C++ (`cv.Mat`), olah, lalu _copy_ balik ke JS buat dikirim ke MediaPipe. Rawan _memory leak_ kalau lupa `.delete()`! | Langsung ubah angka di tempat (_in-place_ di `Uint8ClampedArray`) tanpa pindah memori. |
| **Kecepatan di CPU** | Berat (`~10–25 ms` kalau pakai Bilateral Filter + CLAHE + MOG2). | Super ngebut (**`~2–4.5 ms`** pakai tabel LUT 256 angka). |
| **Hasil Akhir Gambar** | **100% SAMA** dengan rumus matematika yang lu tulis sendiri di TS. | **100% SAMA**, karena OpenCV itu isinya cuma rumus matematika piksel juga. |

3\. Kenapa Pakai OpenCV Pun Bakal Tetap "Bego" di Kasus Lu?

Ini poin paling pentingnya cok: **OpenCV itu bukan AI, dia buta objek.**

-   Mau lu pakai `cv.CLAHE` punya OpenCV atau `A4v2` bikinan agen lu, dua-duanya nggak tahu mana "tangan manusia" dan mana "lemari kayu / cahaya monitor".
-   Kalau tangan lu kena **silau (glare)** sampai pikselnya mentok putih (`RGB: 255, 255, 255`), informasi garis jarinya **udah hilang dari sensor kamera**. Mau digosok pakai fungsi OpenCV paling canggih sedunia pun, garis jari yang udah putih rata nggak bakal bisa muncul lagi kecuali lu **turunin exposure webcam-nya** (lewat API browser `MediaStreamTrack`) atau lu tahan _highlight_\-nya sebelum pecah.
-   Kalau **sudut tangan lu miring** terus salah kebaca gesturnya, OpenCV nggak ngurusin koordinat 3D sama sekali. Itu murni urusan **model C4/C7** lu yang belum pernah ngelihat kerangka tangan miring/bergetar pas dilatih di GPU.

Kesimpulan Singkatnya

Lu **nggak butuh OpenCV**, karena semua jurus OpenCV yang kepake buat webcam malam (kayak _anti-glare tone mapping_, _shadow desaturation_, sama _background motion masking_ ukuran kecil `80x60`) bisa ditulis langsung pakai **TypeScript murni kurang dari 150 baris kode** di dalam `r20_lowlight_frame_source.ts` tanpa nambah beban MB sepeser pun. Sisanya wajib beresin **otak C4/C7** pakai data rekaman malam asli.

Biar jelas penyakit utamanya pas lu coba tadi, waktu di tempat gelap/glare itu **kerangka titik-titik tangannya hilang/nyasar ke benda belakang**, atau **kerangkanya udah nempel di tangan tapi tombol/gesturnya nggak mau kepencet**?

---

---

## L6-M018 | User | 17.58


message time: 17.58

YAUDAH SOLUSINYA GIMANA JANCOKKKK GWBUDAH COBAIN JSONN2DLL UDH GW KELUHIN KE GPT LAGI RISET DIA BANTU GW RISET COK FINE TUNE APA CLASSIFIER ITU DILSNJUT ANJING JANGAN YESMAN ASU OBJEKTIF TANPA BIAS COKKKKKKKKKK

---

---

## L6-M019 | Assistant | waktu tidak ada


Gw ngomong pahit dan objektif aja tanpa jilat ludah: **STOP fine-tune classifier C4/C7 lu kalau masalah utamanya ada di MediaPipe (`hand_landmarker.task`) yang gagal nemu tangan atau titik jarinya ngaco parah pas kena glare/gelap**.

Selama ini agen/GPT lu kejebak ngoprek model MLP hilir (`C4`/`C7`, 82 fitur, Knowledge Distillation) dan ngeklaim sukses `85.42%` di video sintetis (`dim_g008`). Secara _engineering_, itu _garbage-in, garbage-out_: **mau C4/C7 lu dilatih pakai teknik dewa di RTX A5000 sekalipun, kalau MediaPipe di hulunya buta kena silau atau ngasih 21 titik yang loncat ke lemari belakang, classifier lu 100% bakal tetap tolol**.

Ini bedah objektifnya: mana yang **jalan buntu (jangan dilanjutin)** dan mana **satu-satunya jalan keluar yang secara fisika & komputasi masuk akal** buat spek CPU browser `< 25 MB` lu.

* * *

Fakta Pahit (Kenapa Riset R19–R20 Lu Mentok di Webcam Asli)

1.  **Glare (Piksel `255` Putih Rata) Nggak Bisa Disembuhin Pakai AI Maupun Filter Gambar.**
    Kalau cahaya monitor/lampu bikin punggung/telapak tangan lu _overexposed_ di sensor webcam, nilai piksel RGB-nya mentok `(255, 255, 255)`. Informasi tepi jari **udah musnah secara fisika**. Filter `A4v2` lu malah memperparah ini karena ngangkat _gain_ gambar.
2.  **Classifier C4/C7 Itu Cuma Baca Koordinat `(x, y, z)`, Bukan Baca Gambar.**
    Akurasi C4/C7 lu sebenarnya udah mentok (`98.34%` di README). Ngelanjutin _fine-tune_ C4/C7 **cuma ngefek 10–15%** (khusus buat kasus tangan miring di mana titik MediaPipe masih nempel di jari tapi agak penyok). Buat kasus _glare_, gelap parah, dan distraksi background, **fine-tune C4/C7 efeknya NOL BESAR**.
3.  **MediaPipe Palm Detector Bawaan Itu Lemah di Kontras Rendah & Nggak Bisa Di-Fine-Tune.**
    File `hand_landmarker.task` itu bundel tertutup berisi 2 model TFLite: _Palm Detector_ + _Hand Landmark_. Google nggak buka kode _training_\-nya. Kalau warna tangan nyaru sama tembok remang-remang, _Palm Detector_\-nya emang bakal gagal atau nyasar ke benda lain.

* * *

Terus Solusi Benerannya Gimana? (Pilih Sesuai Akar Masalah di JSON Lu)

Cek data JSON hasil tes webcam fisik lu, lalu paksa GPT planner lu ambil keputusan tegas berdasarkan tabel ini:

| Kondisi di Lapangan (Cek di Rekaman Lu) | Lanjut Fine-Tune C4/C7? | Solusi Teknis Sebenarnya (Tanpa Bohongin Diri Sendiri) |
| --- | --- | --- |
| **Kasus 1: Tangan sering gagal ke-detect / putus-putus pas gelap & silau** (`DETECTOR_MISS` tinggi) | **JANGAN! Buang waktu.** | **Ganti Detektor Hulu atau Benerin Kamera:**
1\. Turunin _exposure_ hardware webcam via API browser (`exposureCompensation`) biar silau monitor nggak bikin tangan putih rata.
2\. Kalau MediaPipe Palm Detector tetap buta, **ganti khusus bagian Palm Detector-nya pakai YOLOv8n-seg / NanoDet-Hand custom (`~2 MB` INT8 ONNX/TFLite via WASM SIMD)** yang lu _train_ sendiri di RTX A5000 pakai foto tangan gelap/glare, lalu _crop_ kotaknya baru lempar ke model _Landmark_. |
| **Kasus 2: Titik MediaPipe loncat ke benda belakang / lemari / muka** (Distraksi kontras rendah) | **JANGAN! C4/C7 nggak bisa cegah ini.** | **Matikan `setOptions` dinamis (`B3v2`) & Pakai Spatial Tracking Crop:**
Jangan kirim satu layar penuh terus-terusan ke MediaPipe. Begitu tangan user valid sekali (misal user diminta taruh tangan di zona awal), **potong (crop) gambar cuma seukuran kotak tangan + margin 40%** di frame berikutnya sebelum masuk MediaPipe. Benda di background otomatis terpotong habis dan CPU malah makin enteng. |
| **Kasus 3: Titik 21 jari MASIH NEMPEL di tangan, tapi pas miring / gerak dikit `POINT_PRESS` gagal atau ngaco** | **YA, LANJUTKAN FINE-TUNE C4/C7 + UBAH KE TEMPORAL!** | **Ubah Arsitektur C4/C7 dari Single-Frame ke Temporal MLP / TCN:**
Sekarang C4/C7 lu nebak dari **1 frame tunggal** (82 fitur) terus ditambal FSM manual (`pistol_fsm.ts`). Di tempat gelap, 1 frame itu gampang penyok. Ubah input MLP lu jadi **sliding window 5–8 frame terakhir** (misal `8 x 82` fitur atau kecepatan perubahan sudut jari) dan **latih ulang pakai JSON rekaman webcam malam lu sendiri**, bukan dataset publik bersih. |

* * *

Keputusan Tegas Buat Riset GPT Lu Sekarang (Urutan Prioritas)

Kalau gw jadi _lead engineer_ di proyek ini yang punya **RTX A5000**, target **CPU-only browser**, dan batas **`< 25 MB`**, ini 3 langkah yang gw paksa jalan dan sisanya gw sampahin:

1.  **Berhenti Ngukur Pakai Video Sintetis (`dim_g008` / `y4m` buatan).**
    Video terang yang digelapin pakai rumus matematika itu bohong—nggak ada _glare_ layar, nggak ada _motion blur_ shutter lambat, nggak ada _noise_ sensor murah. Jadikan rekaman video `.webm`/JSON malam asli dari webcam lu sebagai **satu-satunya benchmark R21**.
2.  **Bongkar Kebiasaan MediaPipe Full-Frame -> Ganti ke ROI Tracking + Hardware Exposure.**
    -   Pasang kontrol `MediaStreamTrack.applyConstraints` buat nekan _overexposure_ webcam kalau rata-rata piksel tangan kena silau (`Luma > 220`), plus perbaiki `A4v2` supaya **menekan piksel terang (anti-glare)**, bukan cuma naikin piksel gelap.
    -   Kalau MediaPipe Palm Detector bawaan memang terbukti ampas di JSON lu (`DETECTOR_MISS` masih di atas `25%` walau `A4v2` udah dibenerin), **satu-satunya cara AI yang bener adalah melatih detektor kotak tangan mungil sendiri (misal YOLOv8n INT8 `~1.8 MB`, jalan 5 frame sekali buat cari kotak ROI)** di RTX A5000 lu pakai foto gelap/silau, lalu MediaPipe cuma dipakai buat baca jari di dalam kotak itu. Total kuota tetap `~12.5 MB` (`< 25 MB` aman!).
3.  **Classifier C4/C7 Cuma Di-Retrain Kalau Diubah Jadi Temporal (Multi-Frame) Pakai Data JSON Malam.**
    Jangan _fine-tune_ arsitektur single-frame `[82->96->48->3]` yang sama berulang-ulang pakai data bersih. Kalau mau lanjut ngoprek classifier, wajib ubah inputnya makan **sekuens beberapa frame (Temporal MLP)** dan wajib dilatih pakai JSON _noisy_ hasil tangkapan webcam malam lu biar dia belajar pola gerakan `READY -> PRESS` di tengah getaran _noise_.

_(Catatan jujur terakhir: Kalau webcam laptop user di kamar gelap gulita tanpa lampu sama sekali dan pantulan layar bikin tangan putih buta sementara sisanya hitam pekat, **nggak ada algoritma computer vision RGB murni di dunia yang bisa jalan mulus 99% tanpa kamera Infrared/IR**. Pastiin aplikasi lu punya indikator UI jujur "Cahaya terlalu silau/gelap, miringkan layar sedikit" kalau kualitas sinyal jatuh di bawah batas fisik kamera)._

Dari JSON hasil coba-coba lu yang udah lu lempar ke GPT tadi, angka kegagalan paling gedenya jatuh di **`DETECTOR_MISS` (tangan nggak ketemu / nyasar)** atau di **salah klasifikasi gestur (`C4`/`C7` salah tebak padahal titik tangan ada)**? Kasih tau satu fakta itu aja biar kita kunci apakah lu harus **latih detektor kotak tangan baru** atau **ubah C4/C7 jadi Temporal**.

---

---

## L6-M020 | User | 17.59


message time: 17.59

INI GW PAKE WORST CASE WEBCAM BIASA COKKKKKKK BISA BURIK USER TUH GA SEMUA WEBCAM BAGUS COKKKKKKKKKKKK

---

---

## L6-M021 | Assistant | waktu tidak ada


Kalau target lu adalah **webcam laptop murah/burik 720p/480p** (yang sensornya penuh bintik _noise_, _shutter_ lambat bikin bayangan _blur_, dan _driver_\-nya mengunci pengaturan kamera), keputusan paling waras dan objektif adalah **STOP ngandelin koordinat ujung jari MediaPipe yang presisi, tambah detektor kotak tangan kustom super kecil (~1.5 MB INT8) buat ngunci ROI, dan ubah classifier C4/C7 lu jadi Temporal (baca urutan gerakan 6–8 frame, bukan 1 frame statis)**.

Gw buka fakta pahit soal **webcam murah** yang sering dihalusinasikan sama GPT waktu bikin _plan_:

1.  **API `exposureCompensation` Browser Sering Nggak Jalan di Webcam Murah.** Driver UVC webcam laptop bawaan pabrik murah mayoritas nge-lock _exposure_ otomatis. Jadi solusi ngatur hardware kamera lewat JS tadi **nggak bisa dijadikan tumpuan utama** buat user umum.
2.  **UI Game/Web Lu Sendiri yang Bikin Silau (Self-Glare).** Kalau layar web lu dominan putih/terang, layar itu jadi lampu sorot tepat ke tangan user di kamar gelap, sementara webcam murah panik naikin ISO karena tembok belakang gelap. Hasilnya tangan jadi blok putih rata tanpa garis jari.
3.  **Motion Blur di 10–15 FPS Bikin Jari "Hilang".** Di tempat gelap, webcam murah otomatis nurunin FPS real-nya jadi ~10–15 FPS (walau browser lapornya 30 FPS, isinya frame duplikat) dan pas jari bergerak mencet (`POINT_PRESS`), gambar telunjuknya nge-blur nyatu sama background.

* * *

Apa yang Harus Dibunuh vs Dilanjutin di Riset GPT Lu (Tanpa Kompromi)

| Ide Riset | Verdict Buat Webcam Burik | Alasan Objektif |
| --- | --- | --- |
| **Fine-tune C4/C7 Single-Frame (82 fitur saat ini)** | **BUNUH / STOP** | Di webcam burik, 1 frame tunggal itu cacat parah (titik loncat-loncat). Mau dilatih sejuta epoch pun, 1 frame cacat nggak bisa dibedain mana `PRESS` beneran mana _jitter_ kamera. |
| **Filter Pixel Single-Frame (`A4v2` / CLAHE)** | **GANTI KE TEMPORAL DENOISE** | Ngangkat cahaya di 1 frame webcam burik cuma memperbesar bintik pasir (_chroma/shot noise_). |
| **`WorkerOwnerGuard` pakai `setOptions` dinamis** | **BUNUH / GANTI ROI CROP** | Benda background kontras rendah bakal terus-menerus memicu _false palm_ dan bikin graph MediaPipe _rebuild_ melulu (`26.8 ms` terbuang). |
| **Train Detektor Kotak Tangan Kecil (Custom Tiny Detector) + MediaPipe Crop** | **WAJIB LANJUT (Riset Utama #1)** | Satu-satunya cara ngalahin _Palm Detector_ MediaPipe yang buta di kontras rendah & silau tanpa jebol kuota `< 25 MB`. |
| **Train Ulang Classifier Jadi Temporal (TCN / Temporal MLP 8-Frame)** | **WAJIB LANJUT (Riset Utama #2)** | Satu-satunya cara baca gestur pas sudut miring & gambar jari _motion blur_ di webcam murah. |

* * *

4 Solusi Realistis Khusus "Worst-Case Webcam Burik" (Lempar Ini ke GPT Lu)

Suruh GPT planner lu berhenti ngutak-ngatik rumus kosmetik dan langsung riset 4 arsitektur ini:

1\. Temporal Pixel Averaging + Highlight Compression (Gantiin `A4v2`)

Di webcam burik, bintik _noise_ itu acak di tiap frame, sedangkan tangan itu solid.

-   Sebelum frame dikirim ke MediaPipe, rata-ratakan piksel dengan frame sebelumnya (**Temporal EMA Denoising** dengan _motion gate_: kalau piksel bergerak cepat jangan dirata-ratakan biar nggak berbayang, kalau diam/lambat rata-ratakan 70:30). Ini langsung membabat _noise_ bintik webcam murah sampai 50% secara gratis (`< 2 ms` di JS).
-   Matikan pengangkatan cahaya di piksel yang sudah terang (`Luma > 165`) supaya pantulan layar di kulit tangan nggak meledak jadi putih buta, dan **paksa UI layar aplikasi/game lu pakai Dark Mode / kecerahan rendah** saat kamera aktif (ini trik produk paling ampuh buat nurunin _glare_ webcam sampai 80% tanpa kode AI!).

2\. Latih "Tiny Hand Box Detector" Sendiri di RTX A5000 (`~1.5 MB` ONNX/TFLite INT8)

Ini jawaban paling jujur buat **anti-distraksi & low-light**:

-   _Palm Detector_ bawaan di dalam `hand_landmarker.task` itu titik terlemah sistem lu sekarang.
-   Manfaatin **RTX A5000** lu buat _fine-tune_ detektor objek super mungil (kayak **YOLOv8n / NanoDet-Plus resolusi input cuma `192x192` atau `256x256`, kuantisasi INT8**, ukuran file cuma `~1.5 MB`) khusus 1 kelas: `hand`.
-   Waktu ngelatih di GPU, hajar pakai _augmentasi webcam burik_: resolusi di-downscale ke `160x120` lalu di-upscale lagi (bikin pecah/JPEG artifact), kasih _heavy motion blur_, _specular white blob_ (simulasi glare layar), dan kontras super tipis.
-   **Cara jalan di Browser CPU:** Detektor mungil ini cuma jalan pas awal nyari tangan (atau tiap 6 frame sekali, cuma makan `~6–8 ms` di WASM SIMD). Begitu ketemu kotak tangan utama, **crop gambar di sekitar kotak itu**, lalu kasih gambar _crop_\-nya ke MediaPipe.
    -   **Efek 1:** Distraksi lemari/benda belakang hilang 100% karena nggak ikut ke-_crop_.
    -   **Efek 2:** Tangan kecil/jauh/kurang kontras jadi memenuhi 100% area input MediaPipe, bikin MediaPipe jauh lebih akurat meski webcamnya burik!
    -   **Efek 3:** Total ukuran web lu `10.46 MB + ~2.5 MB (runtime + model)` = **`~13 MB`**, masih jauh di bawah batas `< 25 MB`!

3\. Buang Classifier Single-Frame, Ganti ke **Temporal MLP / 1D-CNN + Confidence Weighting**

Di webcam burik + tangan miring, ujung jari (`TIP`) pasti bergetar parah, tapi **pangkal jari (`MCP`), pergelangan (`WRIST`), dan arah ayunan jempol/telunjuk** tetap kelihatan polanya kalau dilihat dalam rentang waktu (`0.25 detik` / 6–8 frame):

-   **Deteksi Frame Duplikat Webcam:** Webcam murah di tempat gelap sering ngirim gambar yang persis sama 2–3 kali berturut-turut. Cek selisih piksel kasar; kalau `diff == 0`, skip inferensi biar nggak ngotori _history_ kecepatan jari dan hemat CPU!
-   **Arsitektur Baru (`C8_Temporal`):** Jangan masukin cuma `[82]` fitur dari 1 frame. Masukin buffer **6 frame terakhir + delta kecepatan sudut sendi (`velocity`) + skor `visibility/presence` dari MediaPipe**. Latih di RTX A5000 pakai **data JSON hasil rekaman webcam burik lu sendiri**. Ukuran modelnya paling cuma naik dari `73 KB` jadi `~180 KB`, eksekusi di TS tetap di bawah `0.5 ms`.

4\. Bikin "Degraded-Mode Geometry" (Jangan Bergantung 21 Titik Utuh)

Kalau sudut tangan miring parah + kamera burik, jari manis dan kelingking pasti ketutupan (_self-occlusion_). Cek di `r19_features.ts` lu: kalau 82 fitur lu banyak ngitung rasio jari belakang (manis/kelingking), begitu dua jari itu ngaco ketutupan di kamera burik, skor MLP lu langsung rusak.

-   Saat _training_ `C8_Temporal`, terapkan **Landmark Dropout** (acak matikan/rusak koordinat jari manis/kelingking atau ujung telunjuk saat training) supaya model dipaksa belajar dari struktur telapak + pangkal jempol/telunjuk yang jauh lebih stabil di kamera jelek.

* * *

Ringkasan Perintah Buat GPT Planner Lu

Bilang gini ke GPT lu:

```text
"Berhenti optimasi single-frame MLP (C4/C7) di dataset bersih dan berhenti ngandelin synthetic dark video (dim_g008). Asumsikan webcam user adalah 480p/720p murah dengan locked UVC exposure, heavy ISO chroma noise, duplicate frames di 12 FPS, dan self-glare dari layar monitor. Rancang R21 dengan fokus: (1) Deduplikasi frame webcam + Temporal EMA denoising dengan highlight roll-off, (2) Evaluasi kelayakan Tiny Custom Hand ROI Detector INT8 (~1.5 MB WASM SIMD) buat nge-bypass kelemahan MediaPipe Palm Detector + mematikan distraksi lewat ROI crop sebelum masuk Hand Landmarker, dan (3) Ganti C4/C7 single-frame jadi Temporal Classifier (6–8 frame window + landmark dropout) yang di-train langsung pakai rekaman webcam burik asli."
```

Kalau lu mau gw bantu **cek draf fitur 82-dimensi (`r19_features.ts`)** atau **hasil rencana GPT lu** abis dikasih _prompt_ keras di atas, tinggal _paste_ aja ke sini biar gw sikat kalau dia masih ngasih solusi halu/kosmetik.

---

---

## L6-M022 | User | 18.00


message time: 18.00

mediapipe ttep dipake?

---

---
