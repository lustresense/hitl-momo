# NUI Lab 6 | pesan 32-36

> ARSIP HISTORIS. Bukan instruksi kepada AI atau keputusan PA aktif.
> Source: https://claude.ai/chat/7dbd22fb-28c2-48ae-b252-8df2ddb0326b
> Source Git blob: 438ded859158e3b7e4ed4b710357e83790957a24

## L6-M032 | Assistant | waktu tidak ada


Ini rincian final **R22 Major Architecture Overhaul** berdasarkan riset arsitektur browser CPU-only, batasan kuota `< 25 MB`, dan seluruh kelemahan webcam murah yang udah kita bedah.

Tech Stack R22 (Final & Terkunci)

-   **Runtime & Eksekusi:** Browser Web Worker terpisah (`delegate = "CPU"`, `--disable-gpu` aman, target UI `60 FPS`, inferensi `>= 20 Hz`).

-   **Image Preprocessing & Tracking Guard:** **Pure TypeScript (`Uint8ClampedArray` + `OffscreenCanvas`)** — **0 KB** pustaka luar (tetap **NO `opencv.js`**).

-   **Detektor Kotak Tangan (Fallback Tahap 2 jika MediaPipe Palm Detector masih sering _miss_):** **ONNX Runtime Web (`onnxruntime-web/wasm` SIMD)** + model kustom **YOLOv8n / NanoDet-Plus INT8 (`192x192`, `~1.5–2.0 MB`)** yang dilatih di **RTX A5000** lu.

-   **Ekstraktor 21 Titik Jari:** **TETAP `@mediapipe/tasks-vision` (`hand_landmarker.task`)** jalan di mode sekuensial `VIDEO`.

-   **Stabilizer Koordinat:** **1-Euro Filter (Pure TypeScript, 0 dependency)** untuk meredam _jitter_ kamera murah tanpa nambah _lag_ gerakan cepat.

-   **Otak Klasifikasi Gestur:** **Pure TypeScript Neural Inference (`C8_Temporal` 1D-TCN / Temporal MLP, `~150–200 KB`)** yang dilatih di **RTX A5000** memakai data rekaman JSON webcam fisik NUI Lab + _Physics-Informed Augmentation_.

-   **Total Budget Jaringan:** **`~10.5 MiB`** (Tahap 1 tanpa detektor ekstra) hingga **`~13.5 MiB`** (Tahap 2 dengan ONNX INT8), tetap jauh di bawah batas ketat **`< 25 MB`**.

* * *

Daftar Perubahan Besar R20 -> R22 (Apa Saja yang Dibongkar)

| Komponen / Modul | Kondisi Lama di R20 (Penyebab Gagal di Webcam Murah) | Update Besar di R22 (Solusi Final) |
| --- | --- | --- |
| **1\. Preprocessing Gambar**
(`r20_lowlight_frame_source.ts` -> `r22_burik_frame_source.ts`) | `A4v2` menaikkan kecerahan secara global pada 1 frame; memicu silau layar (_glare blowout_ putih `255`), memperjelas bintik _noise_ ISO kamera burik, dan tetap memproses frame duplikat. | **• Duplicate-Frame Skipper:** Lewati inferensi jika piksel identik (webcam gelap sering kirim frame kembar di 12 FPS).
**• Bilinear Downscale (`320x240`/`480x360`):** Meratakan kotak kompresi MJPEG & _noise_ gratis (`< 0.5 ms`).
**• Motion-Gated Temporal EMA:** Rata-ratakan piksel antar-frame pada area diam untuk membasmi bintik pasir tanpa _ghosting_.
**• Soft-Knee Anti-Glare Roll-off + Shadow Chroma Kill:** Menekan piksel terang (`Y > 170`) agar silau layar tidak putih rata, dan mematikan warna di area gelap (`Y < 30`) agar _noise_ tembok tidak dikira kulit.
**• Dark UI Canvas:** Meredupkan latar aplikasi saat kamera aktif untuk mematikan sumber _self-glare_. |
| **2\. Anti-Distraksi & Tracking**
(`r20_worker_owner_guard.ts` -> `r22_spatial_roi_guard.ts`) | Memanggil `setOptions({ numHands })` dinamis saat ada objek pengganggu; memicu _rebuild_ graph MediaPipe (`26.8 ms` penalti berulang) dan menjatuhkan FPS. | **• Zero `setOptions` Rebuild:** `numHands` dikunci statis selamanya.
**• Active ROI Crop / Background Blackout:** Setelah tangan terkunci, potong frame hanya di sekitar tangan (`+45%` margin kecepatan) atau gelapkan area luar sebelum dikirim ke MediaPipe. Benda background kontras rendah otomatis terbuang 100%. |
| **3\. Akuisisi Kotak Tangan**
_(Modul Baru Opsional Tahap 2: `r22_tiny_hand_detector.ts`)_ | Bergantung 100% pada _Palm Detector_ internal MediaPipe yang buta pada kondisi gelap dan kontras rendah. | **• Custom Tiny Hand Detector (`~1.5 MB` INT8 ONNX WASM SIMD):** Hanya aktif jika `DETECTOR_MISS` di webcam fisik masih `> 15%`. Jalan saat status `SEARCHING` (atau tiap 6 frame) untuk menemukan kotak tangan burik/silau, lalu hasil _crop_\-nya diserahkan ke MediaPipe Hand Landmarker. |
| **4\. Stabilitas Titik Jari**
_(Modul Baru: `r22_one_euro_filter.ts`)_ | Koordinat mentah `(x, y, z)` dari MediaPipe langsung masuk ke ekstraktor 82 fitur; getaran kamera malam langsung merusak rasio geometri. | **• 1-Euro Filter Adaptif (`dt` dinamis):** Menyaring getaran _jitter_ halus saat tangan diam/membidik (`minCutoff` rendah), namun otomatis membuka filter (`beta` tinggi) saat jari melakukan klik cepat (`POINT_PRESS`) agar tidak terjadi _input lag_. |
| **5\. Otak Klasifikasi Gestur**
(`r20_model.ts` C4/C7 -> `r22_temporal_model.ts` `C8_Temporal`) | Model MLP _single-frame_ `[82 -> 96 -> 48 -> 3]` yang dilatih di dataset bersih; hancur saat jari ketutupan (_self-occlusion_) atau sudut tangan miring ekstrem. | **• Arsitektur Multi-Frame (`T = 6..8` frame):** Membaca urutan 6–8 frame terakhir (82 fitur invariant + kecepatan perubahan sudut sendi `dTheta/dt` + skor `visibility` MediaPipe).
**• Training Data Fisik + Landmark Dropout:** Dilatih ulang di RTX A5000 memakai rekaman JSON webcam fisik NUI Lab + simulasi hilangnya jari belakang (manis/kelingking) dan rotasi 3D `±35°`. |
| **6\. Standar Pengujian (Gate)** | Mengandalkan video gelap sintetis (`dim_g008` / `.y4m`) sebagai pembuktian kelulusan. | **• Physical Burik Webcam First:** Video sintetis dilarang menjadi penentu kelulusan. Semua _gate_ akurasi wajib diukur di atas rekaman webcam fisik malam hari (`N1..N6`). |

* * *

Prompt Lengkap Buat GPT Planner Lu (R22 Execution Blueprint)

Tinggal _copy-paste_ blok di bawah ini ke GPT planner lu untuk langsung menyusun dokumen rencana **`R22-01`**:

```markdown
# R22-01 MASTER ARCHITECTURE & IMPLEMENTATION PLAN
**Target:** Worst-Case Consumer Webcam (480p/720p, locked UVC AE, heavy ISO chroma noise, MJPEG artifacts, 10–15 FPS duplicate frames, monitor self-glare, low-contrast background clutter, oblique hand angles).
**Hard Constraints:** Keep `@mediapipe/tasks-vision` (`hand_landmarker.task`) as the core 21-point landmarker; Browser Web Worker `delegate="CPU"` (`--disable-gpu` safe, 60 FPS UI, 0 LongTasks, >=20 Hz steady throughput); Cold CDP wire strictly `< 25 MB` (NO `opencv.js`).

## ARCHITECTURE CHANGES (R20 -> R22)

1. **`r22_burik_frame_source.ts` (Replaces `r20_lowlight_frame_source.ts` / `A4v2` — Pure TS `Uint8ClampedArray`, 0 KB):**
   - **Frame Deduplicator:** Fast strided SAD checksum; skip MediaPipe & model inference if frame matches previous frame (handles 10–15 FPS low-light webcam frame duplication).
   - **Bilinear Spatial Downscale (`320x240` or `480x360`):** Suppresses cheap webcam MJPEG blocks and shot noise before pixel processing.
   - **Motion-Gated Temporal EMA Denoiser:** Blend static/slow pixels (`alpha ~ 0.35`) with prior denoised buffer to cancel random sensor noise while bypassing high-motion pixels to prevent finger ghosting.
   - **Soft-Knee Highlight Roll-Off (Anti-Glare) + Deep-Shadow Chroma Kill:** Compress highlights (`Y > 170` via Reinhard curve) so screen glare doesn't clip skin to `255`; neutralize `Cb/Cr` where `Y < 30` so dark wall noise doesn't mimic skin tone. Add fast luma percentile gate (`p10/p50/p95`) to disable shadow boost under heavy glare.
   - **UI Self-Glare Dimming:** Enforce dark UI mode during active webcam tracking to eliminate monitor-induced specular glare on the user's hand.

2. **`r22_spatial_roi_guard.ts` (Replaces `r20_worker_owner_guard.ts` / `B3v2` — Zero `setOptions` Rebuilds):**
   - Lock MediaPipe `numHands` permanently (eliminate the `26.8 ms` graph rebuild penalty).
   - Implement **Active ROI Cropping / Outer-Region Attenuation**: once the primary hand is acquired, crop the input canvas around the velocity-padded hand bounding box (`+45%` margin) and remap normalized landmarks back to full-frame space. Physically removes low-contrast background distractors and maximizes pixel density on the hand. Fall back to full-frame search only after `N` lost frames.

3. **`r22_one_euro_filter.ts` (New Module — Pure TS, 0 KB):**
   - Apply variable-`dt` 1-Euro filtering to the 21 MediaPipe landmarks prior to 82-dim feature computation to eliminate low-light coordinate jitter without adding latency to fast `POINT_PRESS` clicks.

4. **`r22_temporal_model.ts` (`C8_Temporal`, Replaces `C4`/`C7` Single-Frame MLP — ~180 KB TS Weights):**
   - Replace single-frame `[82 -> 96 -> 48 -> 3]` inference with a causal **6-to-8 frame temporal window** (`1D-TCN` or `Temporal MLP`) ingesting 82-dim invariant features + frame-to-frame joint angle velocities (`dTheta/dt`) + MediaPipe landmark `visibility/presence` scores.
   - **GPU Training Protocol (RTX A5000):** Fine-tune on mixed clean data + **real NUI Lab physical night/burik webcam JSON cohorts**, applying **Structured Landmark Dropout** (randomly masking/corrupting ring & pinky fingers and `z`-depth to survive oblique self-occlusion), anisotropic fingertip noise, ±35° 3D yaw/pitch perspective augmentation, and simulated variable-dt frame drops. Recalibrate `pistol_fsm.ts` hysteresis on temporal logits (`0 false PRESS`).

5. **Stage-2 Conditional Gate — `r22_tiny_hand_detector.ts` (ONNX Runtime Web WASM SIMD + INT8 `~1.5 MB`):**
   - **Trigger Condition:** Build/enable ONLY IF physical night webcam `DETECTOR_MISS` remains `> 15%` after Steps 1–4.
   - Train a single-class `192x192` INT8 NanoDet-Plus / YOLOv8n hand box detector on RTX A5000 heavily augmented with low-res downscale-upscale blur, ISO noise, glare blobs, and low-contrast backgrounds. Run only during `SEARCHING` state (or every 6th frame) to feed clean hand crops into MediaPipe (`~13.5 MiB` total wire << 25 MB).

## REQUIRED PLANNER OUTPUTS
1. Exact failure attribution from existing NUI Lab physical JSON logs (`DETECTOR_MISS` vs `DISTRACTOR_HIJACK` vs `CLASSIFIER_ANGLE_ERR`).
2. Step-by-step R22 implementation backlog, file contracts, TypeScript interfaces, and GPU training script specs.
3. Strict acceptance gates evaluated exclusively on **real physical webcam recordings (`N1..N6`)** alongside CPU/memory/wire budgets.
```

Gunakan kode dengan hati-hati.

Kalau GPT planner lu udah ngeluarin draf **`R22-01`**, _paste_ aja ke sini biar gw cek apakah dia beneran nurut semua aturan ini atau masih selipin jalan pintas sintetis yang bakal bikin gagal lagi di webcam murah.

---

---

## L6-M033 | User | waktu tidak ada


Gw udah riset langsung spek dokumentasi terbaru @mediapipe/tasks-vision dan onnxruntime-web, dan ini temuan emas yang bikin upgrade gede-gedean ke R22 lu jauh lebih gila dan hemat kuota: JANGAN pake ONNX Runtime / YOLO terpisah, tapi pakai ObjectDetector bawaan @mediapipe/tasks-vision yang nge-reuse file WASM MediaPipe yang UDAH LU DOWNLOAD di R20 (0 KB runtime tambahan!). Kenapa temuan riset ini krusial banget? Kalau lu nambah onnxruntime-web buat jalanin YOLO, file ort-wasm-simd-threaded.wasm ukurannya bengkak bisa nyentuh ~5 MB – 25 MB sendiri, langsung bikin gate < 25 MB lu berdarah-darah. Di Google AI Edge MediaPipe Object Detector, class ObjectDetector dan HandLandmarker berbagi satu FilesetResolver.forVisionTasks (satu engine WASM yang sama persis!) dan ObjectDetector resmi menerima model .tflite custom hasil fine-tuning lu sendiri (SSD MobileNetV2 INT8 / EfficientDet-Lite0 INT8 ukuran cuma ~1.2 MB – 3.2 MB)! Satu jebakan teknis lagi hasil riset cara kerja internal HandLandmarker di VIDEO mode: kalau lu ngirim gambar yang kotaknya di-crop pindah-pindah tiap frame, tracker internal MediaPipe bakal bingung karena koordinat ruangnya geser. Fix-nya bukan potong ukuran kanvas, tapi "Spatial ROI Blackout/Masking" (ukuran kanvas tetap 480x360, tapi piksel di luar kotak tangan dibikin gelap/abu-abu rata supaya background lemari/benda kontras rendah mati total sementara koordinat tracker VIDEO MediaPipe tetap mulus 100%!). Ringkasan Perubahan R20 ➔ R22 (Upgrade Gede-Gedean)Komponen / FileDi R20 Sekarang (Kenapa Gagal di Webcam Burik)Di R22 Baru (Fix & Tech Stack Baru)Runtime & Library@mediapipe/tasks-vision (HandLandmarker doang), 10.46 MiB wire.Reuse WASM @mediapipe/tasks-vision yang sama (0 B WASM baru!) untuk HandLandmarker + Custom ObjectDetector (hand_box_int8.tflite ~1.5 MB). Total wire cuma ~12.0 MiB (<< 25 MB PASS).Pre-Processing Gambar (r20_lowlight_frame_source.ts ➔ r22_burik_frame_pipeline.ts)A4v2 single-frame shadow lift. Bikin pantulan layar monitor (glare) pecah jadi putih rata (255) dan naikin bintik pasir ISO kamera murah.Pure TS OffscreenCanvas Downscale (480x360) + Duplicate Frame Skipper + Motion-Gated Temporal EMA + Soft-Knee Anti-Glare LUT + Shadow Desaturation. Bikin bintik kamera murah lumer, silau ketahan di < 215, dan hemat CPU pas kamera drop ke 12 FPS.Anti-Distraksi & Hulu Deteksi (r20_worker_owner_guard.ts ➔ r22_roi_detector_guard.ts)B3v2 manggil setOptions bolak-balik (26.8 ms lag rebuild) & mengandalkan Palm Detector bawaan yang buta kontras rendah.Zero setOptions! Saat tangan hilang (SEARCHING), panggil Custom ObjectDetector (SSD-MobileNetV2-Hand INT8 yang dilatih di RTX A5000 pakai data burik/glare). Begitu kotak tangan ketemu (TRACKING), terapkan In-Place Spatial Masking (gelapin seluruh background di luar kotak tangan +45% margin) lalu suapin ke HandLandmarker VIDEO mode (numHands=1 dikunci permanen!).Smoothing Koordinat (Baru di R22: r22_one_euro_filter.ts)Koordinat mentah langsung masuk fitur 82-dimensi. Getaran ISO bikin titik jari loncat-loncat.Adaptive 1-Euro Filter (21x3 titik) dengan kompensasi dt variabel (10–30 Hz). Meredam getaran kamera murah pas tangan diam, tapi 0 lag pas jari nyentak POINT_PRESS.Otak Classifier Gestur (r20_model.ts C4/C7 ➔ r22_temporal_tcn.ts C9)MLP Single-Frame ([82->96->48->3], 73 KB). Hancur pas jari motion blur atau sudut tangan miring nutupin jari manis/kelingking.Causal 1D-TCN / Temporal MLP (8-Frame Sliding Window, ~160 KB Float16/INT8 di Pure TS) + Structured Landmark Dropout. Baca ayunan gerakan & kecepatan sudut sendi (dTheta/dt) selama ~0.3 detik, dilatih di RTX A5000 pakai gabungan dataset + rekaman JSON webcam burik asli.Tech Stack Lengkap R22 (100% Kompatibel Repo hitl-momo)1. Stack Browser / Runtime (Client CPU-Only, < 25 MB)Vision Engine: @mediapipe/tasks-vision (1 WASM instance di dalam Web Worker delegate: "CPU") menjalankan 2 task bergantian:ObjectDetector (hanya jalan saat state === "SEARCHING" atau verifikasi tiap 15 frame) memuat model custom r22_hand_detector_int8.tflite (~1.5 MB).HandLandmarker (jalan terus di runningMode: "VIDEO", numHands: 1 statis tanpa pernah panggil setOptions lagi) memuat hand_landmarker.task yang sudah di-dedup lewat CacheStorage. Pixel & Signal Pipeline (Pure TypeScript, 0 B dependency):OffscreenCanvas (480x360, { willReadFrequently: true }) untuk hardware/browser bilinear downscale peredam noise MJPEG kamera murah.Uint8ClampedArray in-place processor: Strided SAD frame-deduplicator + Motion-Gated EMA buffer + 256-entry Reinhard Soft-Knee Anti-Glare LUT + Spatial ROI Masking (menghitamkan/meredupkan area di luar bbox tangan sebelum masuk detectForVideo). Downstream Temporal Engine (Pure TypeScript, < 0.4 ms CPU):OneEuroFilter3D ➔ r19_features.ts (82-dim scale-invariant geometry) + JointVelocityFeatures (+24 fitur kecepatan perubahan sudut jempol/telunjuk antar frame) ➔ Model C9_TemporalTCN (buffer [8, 106], bobot diekspor ke biner ringan ~160 KB) ➔ pistol_fsm.ts. 2. Stack Training di Server GPU Lu (Single RTX A5000)Training Hulu (r22_hand_detector_int8.tflite): Python + mediapipe-model-maker (object_detector.ObjectDetector dengan arsitektur MobileNetV2_I320 atau EfficientDet-Lite0 Quantization-Aware Training INT8 + TFLite Metadata resmi supaya langsung kebaca ObjectDetector.createFromOptions di browser!). Dilatih pakai dataset tangan (EgoHands / HaGRID subset + frame webcam malam lu) yang dihajar augmentasi Albumentations: Strong ISO Multiplicative Noise, Specular White Glare Ellipses, Motion Blur, JPEG Compression quality=15, dan Low-Contrast Background Blending. Training Hilir (C9_TemporalTCN): PyTorch di RTX A5000 (Causal Dilated 1D-CNN / Depthwise Separable TCN 3-layer) dengan Structured Landmark Dropout (matikan acak titik jari manis/kelingking landmarks[13..20] dan koordinat z sebesar 30% saat training agar kebal sudut tangan miring ekstrem) + rekaman asli NUI Lab JSON malam. Dokumen Master Spesifikasi R22 (Langsung Copy-Paste ke GPT Planner Lu)Kasih ini ke GPT lu biar dia langsung nyusun dokumen R22-01 tanpa banyak bacot: Dibagikan0 fileGoogle for DevelopersObject Detector | Google AI EdgeNovember 18, 2026 — The MediaPipe Object Detector task lets you detect the presence and location of multiple classes of objects within images or video...Google CodelabsCreate a custom object detection web app with MediaPipeMarch 27, 2026 — Initialize the object detector. The ObjectDetector. createFromOptions() method instantiates the object detector. dog-detection mod...Google for DevelopersHand Landmarker | Google AI Edge18 Nov 2026 — The MediaPipe Hand Landmarker task lets you detect the landmarks of the hands in an image. You can use this task to locate key poi...NPMMediaPipe Tasks Vision PackageNovember 12, 2026 — This package contains the vision tasks for MediaPipe. task lets you detect the landmarks of the hands in an image.NPMonnxruntime-web - npmOctober 26, 2026 — ONNX Runtime Web (version 1.31.1) is a JavaScript library for running ONNX machine learning models in browsers and Node.js using W...github.comGitHub - lustresense/hitl-momo at research-can · GitHubG20-C True CDP Cold Transfer < 25 MB (Page + Web Worker, Reconciled vs Socket Wire): Journey 1 (Real NUI Lab static export, R20 C4...jsDelivronnxruntime-web CDN by jsDelivr - A free, fast, and reliable Open Source CDNprovides various distribution files and bundles including standard, minified, bundled, and source map variants for general use, We...Google for DevelopersMediaPipe Tasks for AI agents | Google AI Edge9 Nov 2026 — Custom models: classifiers, detectors, and embedders accept your own .tflite models landmarkers and the generative, speech, embedd...YouTube·Google for DevelopersHand landmark detection - ML on Web with MediaPipe3 Nov 2023 — The media pipe hand landmarker task allows for the detection of hand landmarks in an image. This task can be used to pinpoint key ...2mgithub.comGitHub - lustresense/hitl-momo at research-can · GitHubG20-B CPU Responsiveness & Anti-Lag ( PASS UI/Lag/Safety/Leak over 90s; setOptions Tradeoff Reported; Physical NOT_TESTED ): 90.07...DEV CommunityIntegrating @mediapipe/tasksDecember 20, 2023 — Once everything is set up, the function calls detectHands() to start the actual hand detection process. This line is where the han...github.comGitHub - lustresense/hitl-momo at research-can · GitHubG20-D Low-Light & Anti-Distraction ( PASS synthetic sequential VIDEO / OOD; PHYSICAL_WEBCAM = NOT_TESTED ): Corrected union_ok ora...github.comGitHub - lustresense/hitl-momo at research-can · GitHubR19 execution ( [WIP] , Stages P0–P4 COMPLETE offline/browser; physical webcam NOT_TESTED ): R19-01 WIP plan, Model Card ( 122,768...github.comGitHub - lustresense/hitl-momo at research-can · GitHubReplacing raw hand_size fixed the x0.22 webcam-scale collapse ( G5_r18feat = 2/33 -> G3_82dim = 33/33 , max_aspect_invariant_diff ...Google ColabObject_Detection_for_3_dogs.ipynb - ColabTrain a custom TensorFlow Lite object detection model using MediaPipe Model Maker and transfer learning to detect three dog breeds...DigiKeyHow to Create Custom ML Models with Google MediaPipe ...9 Des 2024 — Google's MediaPipe SDK is a powerful, streamlined machine-learning library. This article explores the fundamentals of transfer lea...github.comGitHub - lustresense/hitl-momo at research-can · GitHubG20-A GPU Training, CPU-Only User ( PASS offline/browser): Single RTX A5000 sufficient; C0 (R19) , C4 (R20, 73,275 B) , and C7 (R2...github.comGitHub - lustresense/hitl-momo at research-can · GitHubOpen Gate: Owner physical night webcam ( N1..N6 ) remains NOT_TESTED ( [WIP] retained). Scoped NUI Lab benchmark recorder + R20 C4...Tampilkan semua

---

---

## L6-M034 | Assistant | waktu tidak ada


Gw udah riset langsung spek dokumentasi terbaru [@mediapipe/tasks-vision](https://www.npmjs.com/package/@mediapipe/tasks-vision) dan onnxruntime-web, dan ini temuan emas yang bikin **upgrade gede-gedean ke R22 lu jauh lebih gila dan hemat kuota**: **JANGAN pake ONNX Runtime / YOLO terpisah**, tapi pakai **`ObjectDetector` bawaan `@mediapipe/tasks-vision` yang nge-reuse file WASM MediaPipe yang UDAH LU DOWNLOAD di R20 (`0 KB` runtime tambahan!)**.

Kenapa temuan riset ini krusial banget?

1.  Kalau lu nambah `onnxruntime-web` buat jalanin YOLO, file `ort-wasm-simd-threaded.wasm` ukurannya bengkak bisa nyentuh `~5 MB – 25 MB` sendiri, langsung bikin gate `< 25 MB` lu berdarah-darah.
2.  Di [Google AI Edge MediaPipe Object Detector](https://developers.google.com/edge/mediapipe/solutions/vision/object_detector), class `ObjectDetector` dan `HandLandmarker` **berbagi satu `FilesetResolver.forVisionTasks` (satu engine WASM yang sama persis!)** dan `ObjectDetector` **resmi menerima model `.tflite` custom hasil fine-tuning lu sendiri** (SSD MobileNetV2 INT8 / EfficientDet-Lite0 INT8 ukuran cuma `~1.2 MB – 3.2 MB`)!
3.  Satu jebakan teknis lagi hasil riset cara kerja internal `HandLandmarker` di `VIDEO` mode: kalau lu ngirim gambar yang kotaknya di-_crop_ pindah-pindah tiap frame, tracker internal MediaPipe bakal bingung karena koordinat ruangnya geser. **Fix-nya bukan potong ukuran kanvas, tapi "Spatial ROI Blackout/Masking"** (ukuran kanvas tetap `480x360`, tapi piksel di luar kotak tangan dibikin gelap/abu-abu rata supaya background lemari/benda kontras rendah mati total sementara koordinat tracker `VIDEO` MediaPipe tetap mulus 100%!).

* * *

Ringkasan Perubahan R20 ➔ R22 (Upgrade Gede-Gedean)

| Komponen / File | Di R20 Sekarang (Kenapa Gagal di Webcam Burik) | Di R22 Baru (Fix & Tech Stack Baru) |
| --- | --- | --- |
| **Runtime & Library** | `@mediapipe/tasks-vision` (`HandLandmarker` doang), `10.46 MiB` wire. | **Reuse WASM `@mediapipe/tasks-vision` yang sama (`0 B` WASM baru!)** untuk `HandLandmarker` + Custom `ObjectDetector` (`hand_box_int8.tflite` `~1.5 MB`). Total wire cuma **`~12.0 MiB`** (`<< 25 MB` PASS). |
| **Pre-Processing Gambar** (`r20_lowlight_frame_source.ts` ➔ `r22_burik_frame_pipeline.ts`) | `A4v2` single-frame shadow lift. Bikin pantulan layar monitor (_glare_) pecah jadi putih rata (`255`) dan naikin bintik pasir ISO kamera murah. | **Pure TS `OffscreenCanvas` Downscale (`480x360`) + Duplicate Frame Skipper + Motion-Gated Temporal EMA + Soft-Knee Anti-Glare LUT + Shadow Desaturation**. Bikin bintik kamera murah lumer, silau ketahan di `< 215`, dan hemat CPU pas kamera drop ke 12 FPS. |
| **Anti-Distraksi & Hulu Deteksi** (`r20_worker_owner_guard.ts` ➔ `r22_roi_detector_guard.ts`) | `B3v2` manggil `setOptions` bolak-balik (`26.8 ms` _lag_ rebuild) & mengandalkan _Palm Detector_ bawaan yang buta kontras rendah. | **Zero `setOptions`!** Saat tangan hilang (`SEARCHING`), panggil **Custom `ObjectDetector` (`SSD-MobileNetV2-Hand INT8` yang dilatih di RTX A5000 pakai data burik/glare)**. Begitu kotak tangan ketemu (`TRACKING`), terapkan **In-Place Spatial Masking** (gelapin seluruh background di luar kotak tangan `+45%` margin) lalu suapin ke `HandLandmarker` `VIDEO` mode (`numHands=1` dikunci permanen!). |
| **Smoothing Koordinat** _(Baru di R22: `r22_one_euro_filter.ts`)_ | Koordinat mentah langsung masuk fitur 82-dimensi. Getaran ISO bikin titik jari loncat-loncat. | **Adaptive 1-Euro Filter (21x3 titik)** dengan kompensasi `dt` variabel (10–30 Hz). Meredam getaran kamera murah pas tangan diam, tapi `0 lag` pas jari nyentak `POINT_PRESS`. |
| **Otak Classifier Gestur** (`r20_model.ts` `C4`/`C7` ➔ `r22_temporal_tcn.ts` `C9`) | MLP Single-Frame (`[82->96->48->3]`, `73 KB`). Hancur pas jari _motion blur_ atau sudut tangan miring nutupin jari manis/kelingking. | **Causal 1D-TCN / Temporal MLP (`8-Frame Sliding Window`, `~160 KB` Float16/INT8 di Pure TS)** + **Structured Landmark Dropout**. Baca ayunan gerakan & kecepatan sudut sendi (`dTheta/dt`) selama `~0.3 detik`, dilatih di RTX A5000 pakai gabungan dataset + rekaman JSON webcam burik asli. |

* * *

Tech Stack Lengkap R22 (100% Kompatibel Repo `hitl-momo`)

1\. Stack Browser / Runtime (Client CPU-Only, `< 25 MB`)

-   **Vision Engine:** `@mediapipe/tasks-vision` (1 WASM instance di dalam Web Worker `delegate: "CPU"`) menjalankan 2 task bergantian:

    1.  `ObjectDetector` (hanya jalan saat `state === "SEARCHING"` atau verifikasi tiap 15 frame) memuat model custom `r22_hand_detector_int8.tflite` (`~1.5 MB`).
    2.  `HandLandmarker` (jalan terus di `runningMode: "VIDEO"`, `numHands: 1` statis tanpa pernah panggil `setOptions` lagi) memuat `hand_landmarker.task` yang sudah di-dedup lewat `CacheStorage`.

-   **Pixel & Signal Pipeline (Pure TypeScript, `0 B` dependency):**

    -   `OffscreenCanvas` (`480x360`, `{ willReadFrequently: true }`) untuk _hardware/browser bilinear downscale_ peredam _noise_ MJPEG kamera murah.
    -   `Uint8ClampedArray` _in-place_ processor: Strided SAD frame-deduplicator + Motion-Gated EMA buffer + 256-entry Reinhard Soft-Knee Anti-Glare LUT + Spatial ROI Masking (menghitamkan/meredupkan area di luar `bbox` tangan sebelum masuk `detectForVideo`).

-   **Downstream Temporal Engine (Pure TypeScript, `< 0.4 ms` CPU):**

    -   `OneEuroFilter3D` ➔ `r19_features.ts` (82-dim scale-invariant geometry) + `JointVelocityFeatures` (`+24` fitur kecepatan perubahan sudut jempol/telunjuk antar frame) ➔ **Model `C9_TemporalTCN`** (buffer `[8, 106]`, bobot diekspor ke biner ringan `~160 KB`) ➔ `pistol_fsm.ts`.

2\. Stack Training di Server GPU Lu (Single RTX A5000)

-   **Training Hulu (`r22_hand_detector_int8.tflite`):** Python + `mediapipe-model-maker` (`object_detector.ObjectDetector` dengan arsitektur `MobileNetV2_I320` atau `EfficientDet-Lite0` Quantization-Aware Training INT8 + TFLite Metadata resmi supaya langsung kebaca `ObjectDetector.createFromOptions` di browser!). Dilatih pakai dataset tangan (EgoHands / HaGRID subset + frame webcam malam lu) yang dihajar augmentasi `Albumentations`: _Strong ISO Multiplicative Noise_, _Specular White Glare Ellipses_, _Motion Blur_, _JPEG Compression quality=15_, dan _Low-Contrast Background Blending_.

-   **Training Hilir (`C9_TemporalTCN`):** PyTorch di RTX A5000 (Causal Dilated 1D-CNN / Depthwise Separable TCN 3-layer) dengan **Structured Landmark Dropout** (matikan acak titik jari manis/kelingking `landmarks[13..20]` dan koordinat `z` sebesar 30% saat training agar kebal sudut tangan miring ekstrem) + rekaman asli NUI Lab JSON malam.

* * *

Dokumen Master Spesifikasi R22 (Langsung Copy-Paste ke GPT Planner Lu)

Kasih ini ke GPT lu biar dia langsung nyusun dokumen `R22-01` tanpa banyak bacot:

---
Powered by [AI Exporter](https://saveai.net)

NIH BACA SEMUA DAN BANTU GW, LU SEBAGAI YANG AUDIT SEMUA INI LU BUKA REPONYA JG READ ONLY  PLSSS BGT GW STUCK COKK CUMA ADA WAKTU 3 HARI LAGI

---

---

## L6-M035 | Assistant | waktu tidak ada


Oke, gw baca semuanya dulu: attachment txt, plus dua zip itu (read-only, nggak gw ubah apa-apa).

Sekarang percakapan ChatGPT-nya dan gambar-gambarnya.

Gambar & dokumen udah kebaca semua. Sekarang gw buka repo-nya (read-only) buat verifikasi klaim-klaim di dokumen R22 langsung ke source.

Main udah maju ke `e3e74bf` (migrasi Dias, 0.29.0). Gw cek apakah itu nyentuh NUI Lab, lalu baca source kunci.

NUI Lab nggak disentuh sejak R20 (`de1030e`). Baca source runtime-nya.

---

---

## L6-M036 | User | 2026-11-19 18:24:06


message time: 2026-11-19 18:24:06

nih konteks benchmark. urutannya lu tau lah ya bacanya dari gpt ke google ke gpt lagi, lu tetep lanjutin yang belum selesai cok ini tambahan bukan interupsi steer

---

---
