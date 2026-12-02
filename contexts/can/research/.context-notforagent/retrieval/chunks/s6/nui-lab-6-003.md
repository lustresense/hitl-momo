# NUI Lab 6 | pesan 23-31

> ARSIP HISTORIS. Bukan instruksi kepada AI atau keputusan PA aktif.
> Source: https://claude.ai/chat/7dbd22fb-28c2-48ae-b252-8df2ddb0326b
> Source Git blob: 438ded859158e3b7e4ed4b710357e83790957a24

## L6-M023 | Assistant | waktu tidak ada


Gw pilih **TETAP PAKE MediaPipe, tapi turunin kasta kerjanya: jangan biarin dia nyari tangan di satu layar penuh pada gambar webcam burik**.

Secara objektif tanpa manis-manisin: untuk jalan di **CPU browser murni (`--disable-gpu`), minimal 20 Hz, dan kuota `< 25 MB`**, saat ini **belum ada** model open-source lain (termasuk YOLO-Pose 21 titik atau RTMPose) yang secepat dan seringan `hand_landmarker.task` punya MediaPipe di WASM CPU. Kalau lu buang MediaPipe total terus ganti model lain dari nol, FPS CPU user kentang bakal langsung terjun bebas ke 5–8 FPS.

Masalahnya, di dalam `hand_landmarker.task` itu ada **2 otak**:

1.  **Palm Detector (Pencari Kotak Telapak Tangan):** Ini yang **TOLOL BANGET** di webcam burik, gelap, banyak _noise_ bintik, dan kena glare layar.
2.  **Hand Landmark (Pembaca 21 Titik Jari di dalam Kotak):** Ini sebenarnya **MASIH CUKUP KUAT**, asalkan dikasih potongan gambar (_crop_) tangan yang udah fokus dan nggak kebanyakan gangguan background.

* * *

Jadi Cara Make MediaPipe Buat Webcam Burik Gimana?

Ada **2 opsi arsitektur** yang harus dipilih GPT planner lu (jangan setengah-setengah lagi):

| Opsi Arsitektur | Peran MediaPipe | Apa yang Diubah / Dilatih di RTX A5000 Lu? | Cocok Kalau... |
| --- | --- | --- | --- |
| **Opsi A: Hybrid (Detektor Kustom Mungil + MediaPipe)** _(Paling Tahan Banting di Webcam Burik)_ | MediaPipe **cuma dipakai baca jari** dari gambar yang udah di-_crop_ (atau dibantu pas _track_ putus). | **Latih model detektor kotak tangan sendiri** (misal YOLOv8n / NanoDet ukuran input `192x192` INT8, berat cuma `~1.5 – 2 MB`) khusus pakai ribuan gambar tangan burik, blur, silau, dan gelap. Jalankan tiap beberapa frame di Worker buat ngunci kotak tangan asli, lalu _crop_ dan suapin ke MediaPipe. | Di webcam burik lu, tangan sering **nggak ke-detect sama sekali** atau titiknya **loncat ke lemari/muka**. |
| **Opsi B: MediaPipe Murni + Lock Zona (Spatial ROI) + Temporal Classifier** _(0 MB Tambahan, Paling Enteng)_ | MediaPipe tetap jalan sendirian dari awal sampai akhir. | 1\. **Wajibkan user mulai di kotak tengah (Calibration Box)** atau potong pinggiran layar biar MediaPipe nggak jelalatan ke background.
2\. Turunin `minHandDetectionConfidence` & `minHandPresenceConfidence` (misal ke `0.3`–`0.35`) biar di webcam burik dia nggak gampang putus.
3\. Karena titiknya bakal goyang/bergetar di webcam burik, **ubah C4/C7 jadi Temporal MLP (baca 5–8 frame beruntun)** yang dilatih pakai data goyang asli. | Tangan sebenarnya **masih lumayan ke-detect** kalau dideketin, tapi **sering putus-nyambung** dan tombol `PRESS`\-nya ngaco. |

* * *

Satu Trik Khusus Webcam Burik 720p/480p Murahan (Wajib Masuk Riset GPT Lu)

Webcam laptop/USB murah pas gelap itu ngeluarin **sensor noise gede-gede + kompresi MJPEG kotak-kotak**. Kalau sebelum masuk MediaPipe gambar itu lu paksa terangin pakai rumus tajam (`A4v2` atau CLAHE), kotak-kotak _noise_ buriknya ikut menonjol dan dikira garis jari oleh MediaPipe.

Solusinya sebelum suapin ke MediaPipe: **Downscale + Box Blur tipis (misal kecilin ke `320x240` atau `480x360` pakai Canvas `drawImage` bilinear bawaan browser)**.

-   Kedengarannya kayak makin burik, tapi mengecilkan resolusi justru **meratakan bintik _noise_ webcam murah** secara gratis (`< 0.5 ms`), sementara model internal MediaPipe sendiri emang ngecilin gambar ke `192x192` / `224x224` di dalamnya!
-   Plus, tahan nilai piksel terang (`> 180`) biar silau monitor nggak nyatu jadi blok putih.

Intinya Buat Keputusan Lu Sekarang:

**MediaPipe TETAP DIPAKE.** Jangan dibuang, karena lu butuh ekstraktor 21 titik jarinya yang super irit CPU. Yang harus lu putuskan sekarang tinggal: mau **bantu mata depannya pakai detektor kotak tangan kustom `~2 MB` (Opsi A)**, atau **kunci area tengah + turunkan threshold + perkuat C4/C7 pakai multi-frame (Opsi B)**.

Pas lu ngetes pakai **webcam burik** itu, yang kejadian di layar lu lebih banyak yang mana:

-   **Garis/titik tangan MediaPipe-nya beneran ilang-ilangan / nggak muncul** (berarti wajib ambil **Opsi A**), atau
-   **Garis tangannya muncul tapi bentuknya penyok/getar parah** sampai gesturnya gagal kebaca (berarti cukup hajar **Opsi B**)?

---

---

## L6-M024 | User | 18.01


message time: 18.01

SOLUSI LU GIMANA TADI JANCOKKKKK GW UDH OPTIMIS SAMA SOLUSI LU SANGAT REALISTIS KAN???? TAPI TTEP PAKE MEDIAPIPE BISA GA?

---

---

## L6-M025 | Assistant | waktu tidak ada


**BISA BANGET COK, 100% TETAP PAKE MEDIAPIPE!** Solusi realistis gw tadi itu justru **dibangun di atas MediaPipe (`hand_landmarker.task` lu tetap jadi mesin utama)**, bukan buang MediaPipe!

Biar lu nggak bingung lagi, ini cara kerja solusi gw dari ujung ke ujung di dalam Web Worker lu—**MediaPipe tetap di tengah**, tapi kita benerin **apa yang masuk ke mulutnya** dan **cara baca keluarannya**:

Alur Pipa Solusi Gw (Full Realistis, CPU-Only, `< 25 MB` Aman)

```text
[Webcam Burik User]
       │
       ▼
1. FILTER DEPAN (Pengganti A4v2 di TS, 0 MB)
   - Downscale 320x240/480x360 + Temporal EMA (babat bintik noise kamera murah)
   - Soft-Knee Anti-Glare (tahan cahaya monitor biar tangan gak putih buta)
   - Skip frame kembar (webcam gelap sering ngirim frame duplikat)
       │
       ▼
2. PENGUNCI KOTAK TANGAN / ANTI-DISTRAKSI (Pilih: Tiny Detector ~1.5 MB ATAU ROI Crop)
   - Potong (crop) gambar cuma di area tangan user, buang lemari/tembok belakang!
       │
       ▼
3. MEDIAPIPE HAND LANDMARKER (TETAP DIPAKE! File .task lu yang sekarang)
   - Karena dikasih gambar yang udah bersih dari noise, gak silau, dan udah di-crop fokus ke tangan,
     MediaPipe langsung gampang ngeluarin 21 titik jari tanpa halu ke background!
       │
       ▼
4. OTAK BARU: C8 TEMPORAL MLP (Pengganti C4/C7 Single-Frame, ~150 KB)
   - Jangan baca 1 frame doang! Baca urutan 6–8 frame terakhir dari 21 titik MediaPipe tadi
   - Dilatih di RTX A5000 lu pakai JSON rekaman webcam burik asli + Landmark Dropout
```

Gunakan kode dengan hati-hati.

* * *

Kenapa Kombinasi Ini Sangat Realistis & Pasti Jalan?

1.  **Nggak Melawan Fisika CPU Browser:** MediaPipe WASM CPU lu sekarang udah terbukti sanggup lari **24–26 Hz** di CPU doang dengan UI rata **60 FPS**. Kalau gambar yang masuk kita kecilin/crop ke area tangan doang, kerja MediaPipe malah **makin enteng dan makin ngebut**.
2.  **Kuota `< 25 MB` Tetap Jauh di Bawah Batas:**
    -   Stack R20 lu sekarang = **`10.46 MiB`**.
    -   Kalaupun lu nambah _Tiny Hand Detector_ kustom (`~1.5 MB` INT8) + _Temporal MLP_ (`~0.15 MB`), totalnya cuma sekitar **`~12.2 MiB`**—masih sisa ruang setengah kuota dari batas `< 25 MB`! Kalau pakai _Spatial ROI Crop_ murni tanpa model detektor tambahan, tambahannya malah **`0 MB`**.
3.  **Nggak Ada Kerja Mubazir dari R19–R20:** Semua fondasi bagus yang udah lu bangun—Web Worker CPU, CacheStorage dedup, 82 fitur geometris anti-skala (`r19_features.ts`), sampai alat rekam JSON NUI Lab—**semuanya tetap kepake**, cuma kita _upgrade_ bagian yang bikin tolol di kamera burik.

* * *

Urutan Eksekusi Paling Cerdas (Biar Nggak Kerja Dua Kali)

Suruh GPT planner + agen lu jalanin dalam **2 tahap berurutan** ini:

-   **Tahap 1 (Tanpa Model Detektor Baru Dulu — 0 MB):**
    Tetap pakai MediaPipe sendirian, tapi **ganti `A4v2`** jadi _Downscale + Temporal EMA Denoise + Anti-Glare Roll-off_, **ganti `setOptions` di `WorkerOwnerGuard`** jadi _ROI Tracking Crop_ (begitu MediaPipe nemu tangan, frame berikutnya cuma kirim potongan gambar sekitar tangan itu), dan **ubah C4/C7 jadi Temporal MLP (6–8 frame)** yang dilatih pakai JSON webcam burik lu.
-   **Tahap 2 (Senjata Pamungkas Kalau Tahap 1 Masih Kurang Nendang Awal Deteksinya):**
    Kalau pas pertama kali user ngangkat tangan di tempat gelap MediaPipe masih susah nemu lokasi awal tangannya, baru tempelin **Tiny Hand Box Detector (`~1.5 MB` INT8)** di depannya buat nyari kotak pertama kali, habis itu serahin ke MediaPipe!

Gas terus cok, arah lu udah bener banget sekarang—nggak ada yang halu, semuanya mutlak bisa jalan di browser CPU kentang dan webcam burik!

Mau gw bikinin **prompt instruksi final R21 yang udah ngunci pipa MediaPipe 2-Tahap ini** biar tinggal lu lempar ke GPT planner lu sekarang?

---

---

## L6-M026 | User | 18.02


message time: 18.02

YAUDAH DARI OBROLAN GW TADI DAN REPO GW II SOLUSINYA APA COKKKK BIAR GW KASIH KE GPT KONTOLLLLLLLLLLLLLLLLLLLLL

---

---

## L6-M027 | Assistant | waktu tidak ada


Sepertinya tidak ada respons yang tersedia untuk penelusuran ini. Coba tanyakan yang lain.

[Pelajari lebih ](https://support.google.com/websearch?p=aimode)

---

---

## L6-M028 | User | 18.03


message time: 18.03

YAUDAH DARI OBROLAN GW TADI DAN REPO GW II SOLUSINYA APA COKKKK BIAR GW KASIH KE GPT KONTOLLLLLLLLLLLLLLLLLLLLL ANJING

---

---

## L6-M029 | Assistant | waktu tidak ada


Langsung **copy-paste blok teks di bawah ini mentah-mentah ke GPT planner lu**—semua solusi realistis dari obrolan kita dan struktur repo `research-can` (R20 -> R21) udah gw kunci di sini tanpa basa-basi:

```markdown
# MANDATORY R21 ARCHITECTURE DIRECTIVE: Worst-Case Cheap Physical Webcam (MediaPipe Retained, CPU Browser, <25 MB)

Stop doing cosmetic tweaks on single-frame MLPs (`C4`/`C7`) and stop validating on synthetic darkened clean RGB (`dim_g008`). Synthetic dark video lied to us: it has zero ISO shot/chroma noise, zero monitor self-glare blowout, zero 12-FPS shutter motion blur, and zero duplicate UVC frames.

Design the **R21 execution plan** strictly around **worst-case cheap 480p/720p physical webcams** (locked UVC auto-exposure, heavy sensor noise, low-contrast backgrounds, oblique hand angles) while **KEEPING MediaPipe `hand_landmarker.task` as the core landmark engine** under our hard gates (`delegate="CPU"`, `--disable-gpu` 60 FPS UI, `0 LongTasks`, `< 25 MB` cold CDP wire, currently `10.46 MiB`).

## HARD RULES (DO NOT VIOLATE)
1. **KEEP MediaPipe (`hand_landmarker.task`):** Do NOT replace MediaPipe's 21-point landmarker and do NOT add `opencv.js` WASM bloat (+8–10 MB).
2. **KILL Single-Frame Classifier Fine-Tuning:** Do NOT re-train `C4`/`C7` as a single-frame `[82 -> ... -> 3]` model on clean datasets. Single-frame skeletons on cheap night webcams are too jittery/foreshortened.
3. **KILL Dynamic `setOptions` Rebuilds in `WorkerOwnerGuard` (`B3v2`):** Rebuilding the MediaPipe graph (`26.8 ms` penalty per trigger) causes framerate collapse when background noise triggers false palm proposals.
4. **NO Reliance on Hardware UVC Controls:** Probe `MediaStreamTrack.getCapabilities()` opportunistically, but assume cheap webcam drivers lock `exposureCompensation`. The pixel + model pipeline must survive without it.

---

## R21 PIPELINE ARCHITECTURE (EXECUTE IN 2 STAGED GATES)

### STAGE 1: Zero-MB Pipeline Overhaul (MediaPipe + Pure TS Pixel/ROI + Temporal Classifier)

#### 1. Replace `A4v2` in `r20_lowlight_frame_source.ts` -> `A5_BurikCamSource` (Pure TS, 0 KB, < 3.5 ms)
- **Duplicate-Frame Skipper:** Cheap webcams in low-light drop to 10–15 real FPS while browser still delivers 30–60 ticks of identical frames. Compute an ultra-fast strided pixel checksum/SAD; if identical to the previous frame, skip Worker inference completely (saves CPU and prevents corrupting temporal velocity buffers).
- **Bilinear Downscale Denosing (`320x240` or `480x360`):** Downscale raw noisy webcam frames before pixel math. Spatial averaging suppresses cheap MJPEG blocks and ISO chroma speckles for free, matching MediaPipe's small internal input tensor.
- **Motion-Gated Temporal EMA Denoising:** Blend current frame with previous clean buffer (`alpha ~ 0.3–0.4` on static/slow pixels; bypass to `1.0` where `|I_t - I_{t-1}| > threshold` so fast fingers don't ghost).
- **Soft-Knee Highlight Roll-off (Anti-Glare) + Shadow Chroma Kill:**
  - Lift shadows (`Y < 75`), keep midtones intact, and **compress highlights (`Y > 170` via Reinhard/soft-knee LUT)** instead of clipping to `255` under screen glare.
  - Desaturate chroma (`Cb/Cr -> 128`) in deep shadows (`Y < 30`) so amplified dark wall noise doesn't mimic skin color and bait MediaPipe's Palm Detector.
  - Add a fast luma percentile gate (`p10`, `p50`, `p95`): disable shadow boost when scene is already bright or heavy glare (`p95 > 235`) dominates.
- **UI Self-Glare Mitigation:** Enforce dark/dimmed UI canvas background during active night webcam sessions so the user's monitor stops acting as a spotlight blowing out their hand.

#### 2. Replace `r20_worker_owner_guard.ts` (`B3v2`) -> `SpatialROIGuard` (Zero `setOptions` Thrashing)
- Keep MediaPipe `numHands` FIXED (zero `setOptions` graph rebuilds during gameplay).
- **Active ROI Crop / Background Blackout:** Once the owner hand is validated (via initial central calibration zone or high-confidence track), either:
  1. Crop the input frame around the smoothed hand bounding box (`+45%` velocity-expanded margin) and map normalized `(x, y)` landmarks back to full-frame coordinates, OR
  2. Attenuate/vignette pixels outside the active owner hand + motion zone before calling `detectForVideo`.
- This physically blinds MediaPipe to low-contrast background furniture/bystanders and boosts effective resolution on the hand. Fall back to full-frame scan ONLY after `N` consecutive lost frames.

#### 3. Upgrade `r20_model.ts` (`C4`/`C7`) -> `C8_Temporal` (Trained on RTX A5000, ~150–200 KB TS Weights)
- **1-Euro Filter Pre-Smoothing:** Smooth raw 2D/3D landmarks (`minCutoff`, `beta` tuned for 12–30 Hz variable dt) before feature extraction.
- **Temporal Window Input (6–8 Real Non-Duplicate Frames):** Replace single-frame `[82]` input with a causal temporal buffer (e.g., `T=6..8` frames of `r19_features.ts` 82-dim invariant features + frame-to-frame joint angle deltas `dTheta/dt` + MediaPipe landmark presence/visibility confidence). Use a tiny 1D-TCN or Temporal MLP executable in pure TypeScript (`< 0.5 ms` p95).
- **Worst-Case Augmentation + Real Webcam Fine-Tuning on RTX A5000:**
  - Train/fine-tune on a mixed cohort: clean baseline + **real physical night/burik webcam JSON recordings from NUI Lab** (hard scenarios N1..N6).
  - Apply **Structured Landmark Dropout** (randomly corrupt/zero-out ring & pinky fingers and depth `z` to survive extreme oblique hand angles / self-occlusion), anisotropic fingertip jitter, ±35° 3D perspective yaw/pitch rotation, and simulated 10–15 FPS variable-dt frame drops.
  - Re-calibrate `pistol_fsm.ts` hysteresis on temporal probabilities to guarantee `0 false PRESS`.

---

### STAGE 2: Fallback Upstream Gate (ONLY IF Stage 1 `DETECTOR_MISS` on Physical Night Webcam > 15%)
If MediaPipe's internal Palm Detector still fails initial hand acquisition on dark/low-contrast/glare frames after Stage 1:
- Train a **Tiny Single-Class Hand Box Detector** on RTX A5000 (e.g., NanoDet-Plus or YOLOv8n at `192x192` INT8 quantized, `~1.5–2.0 MB` wire via WASM SIMD) heavily augmented with heavy ISO noise, JPEG blockiness, motion blur, glare blobs, and low-contrast backgrounds.
- Run this tiny detector ONLY during `SEARCHING` state (or every 6th frame) to locate the hand bounding box, crop the frame, and feed the clean crop into MediaPipe Hand Landmarker. Total wire stays `~12.5 MiB` (`<< 25 MB`).

---

## IMMEDIATE ACTION ITEMS FOR PLANNER
1. Inspect existing NUI Lab physical webcam JSON/CSV logs first and report the exact failure breakdown: **% `DETECTOR_MISS`**, **% `DISTRACTOR_HIJACK`**, and **% `CLASSIFIER_ANGLE_ERR`**.
2. Produce the concrete `R21-01` execution plan mapping files (`r21_lowlight_temporal_source.ts`, `r21_spatial_roi_guard.ts`, `r21_temporal_model.ts`, GPU training script updates) against our exact acceptance gates (`PHYSICAL_WEBCAM` N1..N6 as primary truth, not synthetic `.y4m`).
```

Gunakan kode dengan hati-hati.

* * *

Kenapa Prompt Ini Bakal Bikin GPT Lu Kerja Bener:

1.  **Nggak Bisa Ngeles ke Video Sintetis Lagi:** Dia dipaksa pake data JSON rekaman webcam fisik lu sebagai patokan utama, bukan video gelap buatan (`dim_g008`).
2.  **MediaPipe Tetap Aman di Tengah:** Nggak ada bongkar arsitektur gila-gilaan yang bikin FPS drop atau kuota `< 25 MB` jebol.
3.  **Semua Penyakit Kamera Burik Udah Dijawab:** Frame kembar (12 FPS), bintik _noise_ parah, silau layar monitor, tangan miring nutupin jari belakang, sampai benda background yang warnanya nyaru—semuanya udah ada obat teknisnya satu per satu.

Abis lu _paste_ itu ke GPT lu, kalau dia ngeluarin **draf plan `R21-01`** atau ada bagian yang dia bilang mentok, lempar balik balasan dia ke sini biar gw _audit_ sebelum agen lu mulai ngoding!

---

---

## L6-M030 | User | 18.05


message time: 18.05

RISET DULU KONTOLLL KASIH KE GW FIXNYA APA AJA TECHSTACKNYA INI UPDATE GEDE2AN KE R22 JANCOKKKKKKK KASIH TAU GW APA AJA PERUBAHANNYA ASU ASU ASU SESUAI OBROLAN KITA

---

---

## L6-M031 | User | waktu tidak ada


Ini rincian final R22 Major Architecture Overhaul berdasarkan riset arsitektur browser CPU-only, batasan kuota < 25 MB, dan seluruh kelemahan webcam murah yang udah kita bedah. Tech Stack R22 (Final & Terkunci)Runtime & Eksekusi: Browser Web Worker terpisah (delegate = "CPU", --disable-gpu aman, target UI 60 FPS, inferensi >= 20 Hz). Image Preprocessing & Tracking Guard: Pure TypeScript (Uint8ClampedArray + OffscreenCanvas) — 0 KB pustaka luar (tetap NO opencv.js). Detektor Kotak Tangan (Fallback Tahap 2 jika MediaPipe Palm Detector masih sering miss): ONNX Runtime Web (onnxruntime-web/wasm SIMD) + model kustom YOLOv8n / NanoDet-Plus INT8 (192x192, ~1.5–2.0 MB) yang dilatih di RTX A5000 lu. Ekstraktor 21 Titik Jari: TETAP @mediapipe/tasks-vision (hand_landmarker.task) jalan di mode sekuensial VIDEO. Stabilizer Koordinat: 1-Euro Filter (Pure TypeScript, 0 dependency) untuk meredam jitter kamera murah tanpa nambah lag gerakan cepat. Otak Klasifikasi Gestur: Pure TypeScript Neural Inference (C8_Temporal 1D-TCN / Temporal MLP, ~150–200 KB) yang dilatih di RTX A5000 memakai data rekaman JSON webcam fisik NUI Lab + Physics-Informed Augmentation. Total Budget Jaringan: ~10.5 MiB (Tahap 1 tanpa detektor ekstra) hingga ~13.5 MiB (Tahap 2 dengan ONNX INT8), tetap jauh di bawah batas ketat < 25 MB. Daftar Perubahan Besar R20 -> R22 (Apa Saja yang Dibongkar)Komponen / ModulKondisi Lama di R20 (Penyebab Gagal di Webcam Murah)Update Besar di R22 (Solusi Final)1. Preprocessing Gambar(r20_lowlight_frame_source.ts -> r22_burik_frame_source.ts)A4v2 menaikkan kecerahan secara global pada 1 frame; memicu silau layar (glare blowout putih 255), memperjelas bintik noise ISO kamera burik, dan tetap memproses frame duplikat.• Duplicate-Frame Skipper: Lewati inferensi jika piksel identik (webcam gelap sering kirim frame kembar di 12 FPS).• Bilinear Downscale (320x240/480x360): Meratakan kotak kompresi MJPEG & noise gratis (< 0.5 ms).• Motion-Gated Temporal EMA: Rata-ratakan piksel antar-frame pada area diam untuk membasmi bintik pasir tanpa ghosting.• Soft-Knee Anti-Glare Roll-off + Shadow Chroma Kill: Menekan piksel terang (Y > 170) agar silau layar tidak putih rata, dan mematikan warna di area gelap (Y < 30) agar noise tembok tidak dikira kulit.• Dark UI Canvas: Meredupkan latar aplikasi saat kamera aktif untuk mematikan sumber self-glare.2. Anti-Distraksi & Tracking(r20_worker_owner_guard.ts -> r22_spatial_roi_guard.ts)Memanggil setOptions({ numHands }) dinamis saat ada objek pengganggu; memicu rebuild graph MediaPipe (26.8 ms penalti berulang) dan menjatuhkan FPS.• Zero setOptions Rebuild: numHands dikunci statis selamanya.• Active ROI Crop / Background Blackout: Setelah tangan terkunci, potong frame hanya di sekitar tangan (+45% margin kecepatan) atau gelapkan area luar sebelum dikirim ke MediaPipe. Benda background kontras rendah otomatis terbuang 100%.3. Akuisisi Kotak Tangan(Modul Baru Opsional Tahap 2: r22_tiny_hand_detector.ts)Bergantung 100% pada Palm Detector internal MediaPipe yang buta pada kondisi gelap dan kontras rendah.• Custom Tiny Hand Detector (~1.5 MB INT8 ONNX WASM SIMD): Hanya aktif jika DETECTOR_MISS di webcam fisik masih > 15%. Jalan saat status SEARCHING (atau tiap 6 frame) untuk menemukan kotak tangan burik/silau, lalu hasil crop-nya diserahkan ke MediaPipe Hand Landmarker.4. Stabilitas Titik Jari(Modul Baru: r22_one_euro_filter.ts)Koordinat mentah (x, y, z) dari MediaPipe langsung masuk ke ekstraktor 82 fitur; getaran kamera malam langsung merusak rasio geometri.• 1-Euro Filter Adaptif (dt dinamis): Menyaring getaran jitter halus saat tangan diam/membidik (minCutoff rendah), namun otomatis membuka filter (beta tinggi) saat jari melakukan klik cepat (POINT_PRESS) agar tidak terjadi input lag.5. Otak Klasifikasi Gestur(r20_model.ts C4/C7 -> r22_temporal_model.ts C8_Temporal)Model MLP single-frame [82 -> 96 -> 48 -> 3] yang dilatih di dataset bersih; hancur saat jari ketutupan (self-occlusion) atau sudut tangan miring ekstrem.• Arsitektur Multi-Frame (T = 6..8 frame): Membaca urutan 6–8 frame terakhir (82 fitur invariant + kecepatan perubahan sudut sendi dTheta/dt + skor visibility MediaPipe).• Training Data Fisik + Landmark Dropout: Dilatih ulang di RTX A5000 memakai rekaman JSON webcam fisik NUI Lab + simulasi hilangnya jari belakang (manis/kelingking) dan rotasi 3D ±35°.6. Standar Pengujian (Gate)Mengandalkan video gelap sintetis (dim_g008 / .y4m) sebagai pembuktian kelulusan.• Physical Burik Webcam First: Video sintetis dilarang menjadi penentu kelulusan. Semua gate akurasi wajib diukur di atas rekaman webcam fisik malam hari (N1..N6).Prompt Lengkap Buat GPT Planner Lu (R22 Execution Blueprint)Tinggal copy-paste blok di bawah ini ke GPT planner lu untuk langsung menyusun dokumen rencana R22-01: markdown# R22-01 MASTER ARCHITECTURE & IMPLEMENTATION PLAN **Target:** Worst-Case Consumer Webcam (480p/720p, locked UVC AE, heavy ISO chroma noise, MJPEG artifacts, 10–15 FPS duplicate frames, monitor self-glare, low-contrast background clutter, oblique hand angles). **Hard Constraints:** Keep `@mediapipe/tasks-vision` (`hand_landmarker.task`) as the core 21-point landmarker; Browser Web Worker `delegate="CPU"` (`--disable-gpu` safe, 60 FPS UI, 0 LongTasks, >=20 Hz steady throughput); Cold CDP wire strictly `< 25 MB` (NO `opencv.js`). ## ARCHITECTURE CHANGES (R20 -> R22) 1. **`r22_burik_frame_source.ts` (Replaces `r20_lowlight_frame_source.ts` / `A4v2` — Pure TS `Uint8ClampedArray`, 0 KB):** - **Frame Deduplicator:** Fast strided SAD checksum; skip MediaPipe & model inference if frame matches previous frame (handles 10–15 FPS low-light webcam frame duplication). - **Bilinear Spatial Downscale (`320x240` or `480x360`):** Suppresses cheap webcam MJPEG blocks and shot noise before pixel processing. - **Motion-Gated Temporal EMA Denoiser:** Blend static/slow pixels (`alpha ~ 0.35`) with prior denoised buffer to cancel random sensor noise while bypassing high-motion pixels to prevent finger ghosting. - **Soft-Knee Highlight Roll-Off (Anti-Glare) + Deep-Shadow Chroma Kill:** Compress highlights (`Y > 170` via Reinhard curve) so screen glare doesn't clip skin to `255`; neutralize `Cb/Cr` where `Y < 30` so dark wall noise doesn't mimic skin tone. Add fast luma percentile gate (`p10/p50/p95`) to disable shadow boost under heavy glare. - **UI Self-Glare Dimming:** Enforce dark UI mode during active webcam tracking to eliminate monitor-induced specular glare on the user's hand. 2. **`r22_spatial_roi_guard.ts` (Replaces `r20_worker_owner_guard.ts` / `B3v2` — Zero `setOptions` Rebuilds):** - Lock MediaPipe `numHands` permanently (eliminate the `26.8 ms` graph rebuild penalty). - Implement **Active ROI Cropping / Outer-Region Attenuation**: once the primary hand is acquired, crop the input canvas around the velocity-padded hand bounding box (`+45%` margin) and remap normalized landmarks back to full-frame space. Physically removes low-contrast background distractors and maximizes pixel density on the hand. Fall back to full-frame search only after `N` lost frames. 3. **`r22_one_euro_filter.ts` (New Module — Pure TS, 0 KB):** - Apply variable-`dt` 1-Euro filtering to the 21 MediaPipe landmarks prior to 82-dim feature computation to eliminate low-light coordinate jitter without adding latency to fast `POINT_PRESS` clicks. 4. **`r22_temporal_model.ts` (`C8_Temporal`, Replaces `C4`/`C7` Single-Frame MLP — ~180 KB TS Weights):** - Replace single-frame `[82 -> 96 -> 48 -> 3]` inference with a causal **6-to-8 frame temporal window** (`1D-TCN` or `Temporal MLP`) ingesting 82-dim invariant features + frame-to-frame joint angle velocities (`dTheta/dt`) + MediaPipe landmark `visibility/presence` scores. - **GPU Training Protocol (RTX A5000):** Fine-tune on mixed clean data + **real NUI Lab physical night/burik webcam JSON cohorts**, applying **Structured Landmark Dropout** (randomly masking/corrupting ring & pinky fingers and `z`-depth to survive oblique self-occlusion), anisotropic fingertip noise, ±35° 3D yaw/pitch perspective augmentation, and simulated variable-dt frame drops. Recalibrate `pistol_fsm.ts` hysteresis on temporal logits (`0 false PRESS`). 5. **Stage-2 Conditional Gate — `r22_tiny_hand_detector.ts` (ONNX Runtime Web WASM SIMD + INT8 `~1.5 MB`):** - **Trigger Condition:** Build/enable ONLY IF physical night webcam `DETECTOR_MISS` remains `> 15%` after Steps 1–4. - Train a single-class `192x192` INT8 NanoDet-Plus / YOLOv8n hand box detector on RTX A5000 heavily augmented with low-res downscale-upscale blur, ISO noise, glare blobs, and low-contrast backgrounds. Run only during `SEARCHING` state (or every 6th frame) to feed clean hand crops into MediaPipe (`~13.5 MiB` total wire << 25 MB). ## REQUIRED PLANNER OUTPUTS 1. Exact failure attribution from existing NUI Lab physical JSON logs (`DETECTOR_MISS` vs `DISTRACTOR_HIJACK` vs `CLASSIFIER_ANGLE_ERR`). 2. Step-by-step R22 implementation backlog, file contracts, TypeScript interfaces, and GPU training script specs. 3. Strict acceptance gates evaluated exclusively on **real physical webcam recordings (`N1..N6`)** alongside CPU/memory/wire budgets. Gunakan kode dengan hati-hati.Kalau GPT planner lu udah ngeluarin draf R22-01, paste aja ke sini biar gw cek apakah dia beneran nurut semua aturan ini atau masih selipin jalan pintas sintetis yang bakal bikin gagal lagi di webcam murah. Dibagikan0 fileGoogle for DevelopersHand Landmarker | Google AI Edge18 Nov 2026 — The MediaPipe Hand Landmarker task lets you detect the landmarks of the hands in an image. You can use this task to locate key poi...Géry Casiez1€ FilterTuning: Set beta=0 and fcmin (~1 Hz), adjust fcmin during slow movement to remove jitter (>0), then increase beta during fast move...GitHubMediaPipe Tasks Vision Package - GitHub5 Jun 2026 — Hand Landmarker. The MediaPipe Hand Landmarker task lets you detect the landmarks of the hands in an image. You can use this Task ...github.comGitHub - lustresense/hitl-momo at research-can · GitHubG20-A GPU Training, CPU-Only User ( PASS offline/browser): Single RTX A5000 sufficient; C0 (R19) , C4 (R20, 73,275 B) , and C7 (R2...github.comGitHub - lustresense/hitl-momo at research-can · GitHubG20-B CPU Responsiveness & Anti-Lag ( PASS UI/Lag/Safety/Leak over 90s; setOptions Tradeoff Reported; Physical NOT_TESTED ): 90.07...github.comGitHub - lustresense/hitl-momo at research-can · GitHubG20-C True CDP Cold Transfer < 25 MB (Page + Web Worker, Reconciled vs Socket Wire): Journey 1 (Real NUI Lab static export, R20 C4...ONNX RuntimeDeploying ONNX Runtime Web | onnxruntimeRequired Assets: JavaScript code bundle, WebAssembly binaries, ONNX model files. JavaScript Optimization: Use conditional importin...Medium·Modexa8 WebGPU + ONNX Runtime Web Inference GuidesOctober 9, 2025 — Below are eight guides I wish. Measure load time + inference time — users feel both.PyImageSearchRun YOLO Model in the Browser with ONNX, WebAssembly, and ...July 28, 2025 — We start by exporting a YOLOv8 model using the Ultralytics Python package. a custom, fine-tuned version. optimized for in-browser ...github.comGitHub - lustresense/hitl-momo at research-can · GitHubG20-D Low-Light & Anti-Distraction ( PASS synthetic sequential VIDEO / OOD; PHYSICAL_WEBCAM = NOT_TESTED ): Corrected union_ok ora...NPM1eurofilter - npmFebruary 15, 2026 — OneEuroFilter (TypeScript implementation of the 1€ low-pass filter for noisy input). accepting signal frequency, minimum cutoff fr...github.comGitHub - lustresense/hitl-momo at research-can · GitHubOpen Gate: Owner physical night webcam ( N1..N6 ) remains NOT_TESTED ( [WIP] retained). Scoped NUI Lab benchmark recorder + R20 C4...ossia.ioossia::one_euro_filter< T > Struct Template ReferenceDetailed Description. template struct ossia::one_euro_filter< T >. One-euro filter: a low-pass whose cutoff ri...Tampilkan semua

---

---
