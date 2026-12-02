# NUI Lab 6 | pesan 1-14

> ARSIP HISTORIS. Bukan instruksi kepada AI atau keputusan PA aktif.
> Source: https://claude.ai/chat/7dbd22fb-28c2-48ae-b252-8df2ddb0326b
> Source Git blob: 438ded859158e3b7e4ed4b710357e83790957a24

## L6-M001 | User | 2026-11-19 18:22:00


message time: 2026-11-19 18:22:00

> From: https://www.google.com/search?authuser=2&atvm=2&source=hp&sxsrf=AKL5yDjfZV1cClSbLgDZgA0rGrTcub9NIg%3A1795086435835&mstk=AUtExfCgzuvXWV6hqJKbOcqua1zz2T1jFchnF4r6Q-rZSX0hxQJXVJnltfNU_2TTY7sJJTSfGand3jR6Gi8cZFKd9NGZeUyVAClDMH3JFZ_ES-39paM_0QadNGwbIh-0vQMJ0dzm2omtcIl0zRiAD0zi8YvpG14Dwc4hpnLLGfmDylGhxUE8JPIt8aAphAEuiFxQi6htgPLdIC1A0mCXiwO_q76XYxabuwh0GUOkQgZh0HQazlk0I_YdaxAB9WWzXl7HprLMyBA-bhJrX6sA4Y_N3xLDN3f8dNK3GdQuDn4xk24_Xs388q5uyoAH_27gmbJynIjhMPTs303SRw&mtid=TNT-aoL4K6aH4-EPn6eP8QY&csuir=1&aep=26&q=beda+fine+tuning+dan+retrain&ved=0CAEQ2_wOahcKEwioh5SN8pOYAxUAAAAAHQAAAAAQEg&udm=50&arv=4

---

## L6-M002 | User | 17.49


message time: 17.49

beda fine tuning dan retrain

---

---

## L6-M003 | Assistant | waktu tidak ada


**Fine-tuning** mengadaptasi model AI yang sudah dilatih sebelumnya (pre-trained) untuk tugas, gaya, atau domain spesifik menggunakan dataset yang lebih kecil dan terarah. **Retrain** (pelatihan ulang) melatih kembali model dari awal menggunakan gabungan data lama dan data baru untuk memperbarui kemampuan inti serta mengikuti data terkini.

Perbedaan Utama

-   **Titik awal:** Fine-tuning memakai bobot/pengetahuan model yang sudah ada. Retrain melatih ulang model dari awal (scratch).
-   **Data:** Fine-tuning memakai dataset spesifik dan relatif kecil (misalnya format jawaban, gaya bahasa, atau tugas khusus). Retrain memakai dataset lama ditambah data baru yang relevan agar model tetap _up-to-date_.
-   **Biaya dan komputasi:** Fine-tuning umumnya lebih hemat biaya dan komputasi dibanding melatih model besar dari nol, terutama dengan teknik seperti LoRA atau PEFT. Retrain biasanya menuntut komputasi dan waktu lebih besar karena memproses ulang data dalam skala lebih luas.
-   **Tujuan utama:** Fine-tuning menyelaraskan perilaku, format, atau spesialisasi model. Retrain memperbarui pemahaman dasar model seiring perubahan data atau _data drift_.

Kapan Memilih Masing-Masing

-   **Pilih fine-tuning** jika model dasar sudah cukup pintar, tetapi Anda butuh gaya bahasa, struktur output, atau keahlian khusus yang konsisten. (Sebagai catatan praktis, coba dulu _prompting_ atau RAG sebelum fine-tuning karena sering kali lebih cepat dan murah).
-   **Pilih retrain** jika pola data di dunia nyata sudah banyak berubah atau Anda ingin memperbarui fondasi model dengan data baru secara menyeluruh.

Anda juga bisa membaca perbandingan lebih lanjut di [MindsDB](https://dev.to/mindsdb/whats-the-difference-between-fine-tuning-retraining-and-rag-3ao0) atau [Qiscus](https://www.qiscus.com/id/blog/rag-fine-tuning-ai/).

Video singkat ini membantu membandingkan kapan sebaiknya memakai fine-tuning dibanding pendekatan lain seperti prompting atau RAG:

![image](../../../images/nui-lab-6-image-001.jpg)

![image](../../../images/nui-lab-6-image-002.jpg)

[https://www.youtube.com/shorts/hjza4SGcTmI](https://www.youtube.com/shorts/hjza4SGcTmI)

Fine-tuning vs. RAG vs. Prompting, which one should you choose?

1 bulan yang lalu

![image](../../../images/nui-lab-6-image-003.png)

YouTube · Ruby Abdullah

Jika Anda memberi tahu **jenis model** (misalnya LLM atau model klasifikasi/prediksi) dan **masalah utama** yang ingin diselesaikan, saya bisa bantu menentukan pendekatan yang paling tepat.

---

---

## L6-M004 | User | 17.50


message time: 17.50

ini gw mediapipe

---

---

## L6-M005 | Assistant | waktu tidak ada


Di ekosistem **MediaPipe**, istilah _retrain_ (dalam dokumentasi resminya sering disebut kustomisasi via **transfer learning**) umumnya merujuk pada **mengganti dan melatih ulang lapisan klasifikasi terakhir** menggunakan dataset baru, sedangkan **fine-tuning** berarti **melatih kembali sebagian atau seluruh lapisan model dasar** (tidak dibekukan) agar bobot fitur internalnya ikut menyesuaikan data spesifik Anda.

Perbedaan di MediaPipe Model Maker

Dalam pustaka [MediaPipe Model Maker](https://pypi.org/project/mediapipe-model-maker/), keduanya adalah tahap lanjutan dari metode yang sama:

-   **Retrain (Head Training / Feature Extraction).** Bobot _backbone_ bawaan MediaPipe (misalnya MobileNetV2 atau fitur _hand landmark_) dibekukan (_frozen_). Hanya lapisan akhir (_classification head_) yang dilatih ulang untuk mengenali kelas baru (sekitar 100 sampel per kelas). Proses ini jauh lebih cepat dan hemat memori.
-   **Fine-Tuning.** Setelah lapisan akhir terlatih, sebagian atau seluruh bobot _backbone_ dibuka (_unfrozen_) dan dilatih kembali dengan _learning rate_ kecil. Tujuannya agar ekstraksi fitur visual bawaan menyesuaikan kondisi unik dataset Anda (misalnya pencahayaan ekstrem, sudut kamera khusus, atau objek yang sangat mirip).

Keterbatasan Penting di MediaPipe

-   **Task yang didukung.** Kustomisasi bawaan via Model Maker hanya mendukung **Object Detection, Image Classification, Gesture Recognition, Text Classification, dan Audio Classification**.
-   **Model Landmark.** Model inti seperti **Hand Landmarker, Pose Landmarker, dan Face Landmarker** dirilis dalam format `.tflite` tertutup yang **tidak bisa di-retrain atau di-fine-tune langsung** lewat Model Maker. Untuk kasus landmark (misalnya bahasa isyarat atau gerakan olahraga), alurnya adalah memakai MediaPipe hanya sebagai ekstraktor koordinat (x, y, z), lalu melatih model klasifikasi baru (seperti MLP/Dense atau LSTM di TensorFlow/Keras) di atas koordinat tersebut.

Kalau boleh tahu, Anda sedang mengerjakan **task MediaPipe yang mana** (misalnya _Gesture Recognition_, _Object Detection_, atau _Pose/Hand Landmark_) dan **kasus penggunaannya** apa? Saya bisa bantu sarankan alur training atau konfigurasi yang pas.

---

---

## L6-M006 | User | 17.50


message time: 17.50

kea low light antiglare anti distrack

---

---

## L6-M007 | Assistant | waktu tidak ada


Untuk mengatasi kondisi **low light, glare (silau), dan distraksi (background ramai)** di MediaPipe, **jangan mengandalkan retrain/fine-tune model MediaPipe-nya**, melainkan gunakan kombinasi **preprocessing gambar (OpenCV)** sebelum masuk ke MediaPipe dan **filtering/logika di kode aplikasi**.

Penyebabnya, model pendeteksi bawaan MediaPipe (seperti Palm Detector, Face Detector, atau Pose) memiliki _backbone_ `.tflite` tertutup yang [tidak bisa di-fine-tune](https://github.com/google-ai-edge/mediapipe/issues/5996) agar tahan terhadap cahaya gelap atau silau.

1\. Solusi Low Light & Anti-Glare (Image Preprocessing)

Sebelum frame kamera dikirim ke fungsi `detect()` atau `recognize()` MediaPipe, olah dulu gambarnya menggunakan [OpenCV](https://opencv.org/):

-   **Atasi Low Light dengan CLAHE.** Gunakan _Contrast Limited Adaptive Histogram Equalization_ pada channel _Luminance_ (ruang warna LAB) untuk mencerahkan area gelap secara merata tanpa membuat gambar pecah/berbintik.
-   **Atasi Glare (Silau) dengan Gamma Correction & Clipping.** Turunkan nilai _gamma_ (`gamma > 1.0` untuk meredupkan area _overexposed_) atau batasi nilai piksel yang terlalu terang agar detail wajah/tangan tidak hilang tertutup pantulan cahaya.
-   **Kurangi Noise Gelap.** Tambahkan sedikit _Gaussian Blur_ atau _Bilateral Filter_ ringan jika kamera menghasilkan banyak _noise_ bintik saat kondisi minim cahaya.

2\. Solusi Anti-Distraction (Background Ramai / Banyak Orang)

Jika masalahnya adalah objek lain di belakang yang ikut terdeteksi atau mengganggu fokus:

-   **Batasi Jumlah Deteksi.** Setel parameter `num_hands=1` atau `num_faces=1` pada konfigurasi opsi MediaPipe agar model hanya mengunci satu target utama.
-   **Filter Area Terbesar (Bounding Box).** Jika terdeteksi lebih dari satu orang/tangan, ambil koordinat yang luas area _bounding box_\-nya paling besar (asumsi: subjek utama berada paling dekat dengan kamera).
-   **Region of Interest (ROI) Cropping.** Potong (_crop_) frame kamera hanya di area tengah tempat pengguna berada sebelum dimasukkan ke MediaPipe sehingga objek di pinggir layar diabaikan sepenuhnya.
-   **Naikkan Threshold.** Naikkan `min_detection_confidence` dan `min_tracking_confidence` (misalnya ke `0.7` atau `0.8`) agar model tidak mudah terpancing bayangan atau benda mirip tangan/wajah di _background_.

3\. Kapan Fine-Tuning Tetap Dibutuhkan?

Anda baru perlu melakukan _training_ ulang (via [MediaPipe Model Maker](https://developers.google.com/edge/mediapipe/solutions/vision/gesture_recognizer)) jika Anda memakai **Object Detector** atau **Image Classifier** kustom. Untuk kasus ini, masukkan foto-foto dalam kondisi gelap, terkena pantulan cahaya, dan _background_ berantakan langsung ke dalam dataset latihan (_data augmentation_) agar model terbiasa mengenalinya.

Kalau mau, beri tahu **bahasa pemrograman** yang dipakai (Python, Android/Kotlin, atau Web/JS) dan **task MediaPipe-nya** (misalnya Face, Hand, atau Pose), nanti saya buatkan potongan kode _preprocessing_ OpenCV yang siap pakai.

---

---

## L6-M008 | User | 17.51


message time: 17.51

gw udh pake clahe cok tp gatau pake cv gaknya anjing anti distraksi benda lain yg kuranng kontras terus sudut tangan dll gitu cok

---

---

## L6-M009 | Assistant | waktu tidak ada


Wajar banget lu pusing cok, kalau udah masuk masalah **tangan nyaru sama background (kurang kontras)** plus **sudut tangan miring/ekstrem**, saya bakal **stop ngulik filter OpenCV murni dan langsung gabungin detektor YOLO di depannya atau ubah fitur koordinatnya jadi sudut (vektor) buat di-training ulang**.

CLAHE sering malah jadi senjata makan tuan di kasus lu: pas kontras ditarik paksa di kondisi remang, _noise_ atau bayangan benda di belakang ikut menonjol, akhirnya **Palm Detector** bawaan [MediaPipe Hands](https://developers.google.com/edge/mediapipe/solutions/vision/hand_landmarker) halu ngira perabotan atau tembok itu telapak tangan (_false positive_).

Ini pembagian kapan lu pakai CV biasa vs kapan wajib _training_ model tambahan biar nggak buang waktu:

1\. Kapan Cukup Pakai OpenCV (Tanpa Training)

OpenCV (`cv2`) sebenarnya udah lu pakai kalau lu jalanin CLAHE di Python, tapi fungsinya cuma sebatas "bersihin gambar", bukan bikin AI-nya makin pintar. Trik CV yang beneran ngefek buat masalah lu cuma tiga ini:

-   **Turunin `clipLimit` CLAHE.** Jangan pakai angka gede (kayak `4.0`). Setel tipis aja di `1.5` – `2.0` terus tambahin `cv2.bilateralFilter` tipis biar tepian tangan tetap tegas tapi tekstur benda di background jadi nge-blur (nggak memicu salah deteksi).
-   **Background Subtraction / Motion Masking.** Kalau kamera lu diam (statis), pakai `cv2.createBackgroundSubtractorMOG2()` buat membuang semua benda diam yang warnanya mirip kulit (kayak meja kayu atau kardus). Cuma area yang bergerak yang dikirim ke MediaPipe.
-   **Kunci Mode Tracking Video.** Pastikan `running_mode` disetel ke `VIDEO` (atau `static_image_mode=False` di API lama). Begitu tangan ke-detect sekali pas posisinya pas, MediaPipe bakal nge-track pergerakan titiknya tanpa manggil detektor telapak tangan dari awal di tiap frame, jadi jauh lebih kebal pas tangan lu mulai miring-miring.

2\. Solusi Benda Kurang Kontras & Anti-Distraksi (Pakai YOLO + MediaPipe)

MediaPipe emang lemah banget kalau warna kulit tangan nyatu sama warna tembok/baju karena dia nyari pola telapak tangan yang kontrasnya tipis.

-   **Jangan pakai OpenCV Color Masking (HSV/YCrCb).** Di tempat _low light_, warna kulit berubah jadi abu-abu/gelap, filter warna pasti hancur.
-   **Tumpuk pakai YOLO-Hand (Custom Detector).** Ini cara paling ampuh yang biasa dipakai di produksi: latih (_fine-tune_) model ringan kayak **YOLOv8n /

    [YOLOv11n](/search?ibp=oshop&prds=pvt:hg,pvo:29,imageDocid:16510410503643303860,headlineOfferDocid:3335087033562673747,productDocid:3335087033562673747,rds:LO_3335087033562673747%7CPROD_LO_3335087033562673747&q=product&sa=X&ved=2ahUKEwi80KCX8pOYAxV1V2wGHYVnFmYQxa4PegkIAggACNgBEAQ)

    **khusus buat nge-detect kotak (_bounding box_) tangan di kondisi gelap dan kontras rendah. Begitu dapat kotaknya, _crop_ gambar tangan itu (kasih sedikit _padding_), baru lempar hasil _crop_\-nya ke MediaPipe buat dicari 21 titik jarinya. Distraksi background otomatis hilang 100%.

3\. Solusi Sudut Tangan Miring / Ekstrem

Masalah sudut tangan ada dua penyebabnya, dan obatnya beda:

| Gejala di Layar | Penyebab Utama | Solusi Paling Waras |
| --- | --- | --- |
| **Titik jari hilang total** pas tangan nyamping (pisau tangan) atau nunjuk lurus ke kamera | Model bawaan [MediaPipe](https://github.com/google-ai-edge/mediapipe/blob/master/docs/solutions/hands.md) emang didesain optimal buat telapak yang sejajar kamera | Ganti/bantu pakai **YOLO-Pose** (dilatih sendiri pakai dataset 21 keypoint tangan dari berbagai sudut) karena MediaPipe nggak bisa di-_retrain_ bagian pendeteksi titiknya. |
| **Titik jari masih muncul**, tapi **gesturnya salah baca** pas tangan diputar atau miring | Klasifikasi gestur lu masih baca koordinat mentah `(x, y)` di layar | **Wajib bikin model klasifikasi baru (MLP/Dense)** pakai fitur **Relative Distances & Joint Angles** (sudut antar sendi pakai `atan2` / _dot product_ dari `world_landmarks` 3D). |

Kalau titik landmark-nya sebenarnya masih nempel di tangan pas miring tapi pembacaan gesturnya yang ngaco, lu **nggak perlu OpenCV sama sekali**. Cukup ubah cara ngitung datanya: kurangi semua titik `(x, y, z)` dengan titik pergelangan tangan (`landmark[0]`) biar posisinya relatif, lalu hitung sudut tekukan tiap jari. Sudut tekukan jari nilainya bakal tetap sama mau tangan lu jungkir balik kayak gimana pun di depan kamera.

Lu sekarang lagi bikin pembacaan gestur tertentu (kayak bahasa isyarat/kontrol tombol), dan titik putih/merah MediaPipe-nya itu **masih nempel di tangan pas miring** atau **beneran hilang nggak ke-detect sama sekali**?

---

---

## L6-M010 | User | 17.53


message time: 17.53

lu cek r20 https://github.com/lustresense/hitl-momo/tree/research-can apa aja yg udh gw pake

---

---

## L6-M011 | Assistant | waktu tidak ada


Dari halaman utama repo `research-can` yang kebaca, di **R20 (`NUI R20-01 v0.2.0`)** lu jalan di **Web/TypeScript (Browser WASM + Web Worker, bukan Python OpenCV)** dan udah masang stack kustom mulai dari **preprocessing pixel langsung (`applyA4ChromaRecoveryInPlace`), guard anti-distraksi (`WorkerOwnerGuard`), sampai model MLP terdistilasi (C4/C7) di atas fitur geometris 82-dimensi**.

_(Catatan penting: Gw cuma bisa akses teks `README.md` utama dari link yang lu kasih; isi dalam sub-folder `r20/`, `LOG.md`, dan kode `.ts`\-nya belum terindeks/tidak bisa diakses langsung dari sini)_. Kalau lu butuh bedah baris kodenya, lu bisa _copy-paste_ isi file `.ts` atau laporan R20-nya ke sini.

Berdasarkan ringkasan teknis di `README.md`, ini daftar komponen yang **udah lu pakai di R20** (plus warisan R19 yang masih kepakai):

1\. Low-Light Preprocessing (Pengganti CLAHE Lama)

-   **Chroma-Preserving A4v2 (`applyA4ChromaRecoveryInPlace` di `r20_lowlight_frame_source.ts`).** Di R19 lu memang sempat pakai CLAHE, tapi di R20 lu udah ganti pakai **A4v2** yang menjaga warna (_chroma-preserving_) langsung di memori browser (jalan di p50 `4.5 ms`). Efeknya di video simulasi gelap gulita (`dim_g008`), _recall_ sekuensial naik drastis dari `34.23%` ke `85.42%`.
-   **Sequential `VIDEO` Mode.** Lu udah ngunci MediaPipe jalan di mode sekuensial `VIDEO` (`1.000 detector calls/frame` di jalur evaluasi A4v2), yang memangkas `DETECTOR_MISS` dari `65.36%` turun jadi `11.79%`.

2\. Anti-Distraksi & Performa Browser (CPU Web Worker)

-   **`WorkerOwnerGuard` (`r20_worker_owner_guard.ts`, varian B3v2).** Buat ngatasin orang lewat atau tangan lain di dekat kamera (_close-range bystander_), lu udah bikin _guard_ khusus yang ngatur kepemilikan tangan utama dan memicu `setOptions` secara dinamis (ketimbang mengunci statis `numHands=2` kayak di B1).
-   **Web Worker CPU-Only (`r20_hand_landmarker_cpu.ts` & `r20_hand_landmarker.worker.ts`).** MediaPipe Hand Landmarker dijalankan full di Web Worker terpisah dengan `delegate = "CPU"` (tanpa GPU user sama sekali) supaya UI utama tetap rata **60 FPS** dengan `0 LongTasks` dan `0 stuck keys`.
-   **CacheStorage Dedup & Kompresi Caddy.** Ngirit kuota jaringan di bawah batas `< 25 MB` (`10.46 MiB` total transfer) supaya file `.task` MediaPipe nggak ke-download berulang kali.

3\. Model Klasifikasi Gestur & Sudut Tangan (`r20_model.ts`)

-   **Model C4 & C7 (Knowledge Distillation).** Lu ngelatih model di GPU (RTX A5000) lalu nge-export bobot super kecil (`~73 KB` raw / `~29 KB` wire) buat dieksekusi murni di TypeScript/CPU browser (`C4` reguler dan `C7` hasil _distillation_ / KD).
-   **Fitur Geometris Scale-Invariant + FSM (Fondasi R19: `pistol_geometry.ts`, `pistol_fsm.ts`, `r19_features.ts`).** Buat baca gestur (`POINT_READY`, `POINT_PRESS`, `OTHER` / L-Sign), lu udah membuang ukuran tangan mentah (`hand_size`) dan menggantinya dengan **82 fitur invariant** plus **Finite State Machine (FSM)**. Makanya akurasi kondisional C4/C7 lu udah tembus `98.34%` dengan `0 false PRESS`.

* * *

Jadi Celah Masalah Lu Sekarang di Mana?

Di `README.md` tertulis jelas: **`PHYSICAL_WEBCAM = NOT_TESTED` (skenario malam N1..N6 belum dites di webcam fisik asli)**:

1.  **Kenapa benda kurang kontras / silau masih bikin khawatir?** Algoritma `A4v2` lu baru terbukti di video sintetis/offline (`dim_g008`), sementara webcam laptop murah di malam hari punya **sensor noise warna (chroma noise), auto-exposure hunting, dan motion blur** yang beda jauh sama video gelap sintetis.
2.  **Kenapa `WorkerOwnerGuard` bisa keteteran?** Di catatan G20-B, setiap kali _guard_ mendeteksi gangguan dan memanggil `setOptions`, MediaPipe me-rebuild graph (`~26.8 ms` p50) yang bikin throughput turun dari `26 Hz` ke `15.11 Hz` saat banyak perubahan frame mendadak.
3.  **Batas `hand_landmarker.task` bawaan.** Karena lu jalan di browser CPU dengan budget `< 25 MB` dan wajib `60 FPS` tanpa GPU, nambah YOLO di depan MediaPipe kayak saran umum jelas berisiko nabrak limit performa CPU/kuota lu.

Biar gw bisa bedah persis bagian yang masih bocor tanpa nebak-nebak isi folder `r20/`, lu bisa **paste isi file** atau **screenshot** dari:

-   **`r20_lowlight_frame_source.ts`** (rumus `applyA4ChromaRecoveryInPlace` lu)
-   **`r20_worker_owner_guard.ts`** atau **R20 Full Execution Summary**
-   Hasil JSON/CSV kalau lu udah sempet nyoba rekaman webcam fisik **N1..N6**

---

---

## L6-M012 | User | 17.54


message time: 17.54

udh gw coba bego banget cokkkkkk di lowlight sering glare sering ga akurat makanya gw mikir fine tune atau apa ya gimana dll

---

---

## L6-M013 | Assistant | waktu tidak ada


Gw bakal **tetap pertahanin MediaPipe Hand Landmarker bawaan sebagai ekstraktor titik, lalu melakukan 2 hal sekaligus: perbaiki `A4v2` biar ada _highlight roll-off_ (anti-glare), dan _retrain/fine-tune_ khusus model MLP C4/C7 lu pakai data rekaman webcam malam asli (noisy landmarks)**.

Jangan buang waktu nyoba _fine-tune_ file `hand_landmarker.task` punya Google karena model `.tflite` internalnya tertutup (nggak ada _training script_ resminya), dan kalau lu ganti total ke YOLO-Pose 21-keypoint di browser `--disable-gpu`, CPU user bakal jebol nggak kuat 20+ Hz.

Alasan utama R20 lu kelihatan "bego" pas kena webcam fisik malam hari padahal di tes sintetis (`dim_g008`) tembus 85% adalah **jebakan domain sintetis vs optik webcam murah**:

1.  **Efek Samping `A4v2` Bikin Glare Makin Parah:** Di kamar gelap, cahaya layar monitor mantul di kulit tangan/jidat. Waktu `applyA4ChromaRecoveryInPlace` ngangkat area gelap, piksel kulit yang kena pantulan layar ikut kedorong mentok ke putih (`255` / _blown-out_). Kontur jari langsung hilang jadi putih rata, makanya MediaPipe buta atau titiknya nyasar ke pinggir bayangan.
2.  **Landmark Jitter Merusak Fitur 82-Dimensi:** Webcam fisik di _low-light_ otomatis nurunin _shutter speed_ (bikin _motion blur_) dan naikin ISO (bikin bintik _chroma noise_). Akibatnya, 21 titik koordinat dari MediaPipe bergetar hebat (_jitter_) dan proporsinya meleset dari dataset bersih (CC BY 4.0 / RGB) tempat lu melatih C4/C7.

* * *

Strategi Paling Masuk Akal Buat R21 (Sesuai Spek `< 25 MB` & CPU Browser Lu)

| Komponen | Bisa Di-Fine-Tune? | Langkah Eksekusi | Efek ke Masalah Lu |
| --- | --- | --- | --- |
| **`r20_lowlight_frame_source.ts` (`A4v2`)** | Nggak perlu AI (Pure Pixel Math) | Tambah **Soft-Knee Highlight Compression** + **Luma Gate** sebelum masuk MediaPipe. | Ngilangin silau pantulan layar/lampu di tangan tanpa bikin CPU lemot (tetap `< 5 ms`). |
| **Koordinat 21 Titik MediaPipe** | Nggak bisa (`hand_landmarker.task` dikunci) | Pasang **1-Euro Filter** di Web Worker sebelum masuk ekstraktor 82-fitur. | Meredam titik jari yang loncat-loncat (_jitter_) di tempat gelap tanpa nambah _lag_ pas tangan digerakin cepat. |
| **Model Gestur `r20_model.ts` (C4/C7)** | **WAJIB FINE-TUNE!** (di RTX A5000 lu) | **Fine-tune bobot C4/C7** pakai rekaman koordinat asli dari NUI Lab malam hari + _Landmark Noise Augmentation_. | Model gestur jadi kebal walaupun titik MediaPipe agak penyok karena sudut tangan miring atau kurang cahaya. |

* * *

Detail Cara Ngehajarnya

1\. Fine-Tune Model C4/C7 Pakai Data "Bego" Asli (Domain Adaptation)

Berhubung lu udah punya **NUI Lab benchmark recorder** yang bisa download JSON/CSV sekali klik di browser:

-   **Rekam Data Kotor (Hard Examples):** Rekam tangan lu sendiri pakai webcam fisik di kamar gelap, kena silau monitor, sudut miring ekstrem, plus background benda sewarna kulit (skenario N1..N6). Cukup kumpulin 10–15 menit rekaman koordinat (ribuan frame).
-   **Fine-Tune C4/C7 + Injeksi Jitter:** Ambil _checkpoint_ model C4/C7 lu di RTX A5000, lalu _fine-tune_ dengan campuran 70% data bersih lama + 30% data webcam malam asli. Waktu training di GPU, tambahkan **Gaussian noise + random axis scaling** langsung ke koordinat `(x, y, z)` sebelum dihitung jadi 82 fitur. Ini memaksa MLP lu belajar mengenali gestur walaupun bentuk kerangka tangannya agak rusak gara-gara _low light_. Ukuran modelnya tetap `~73 KB`, jadi aman banget buat budget `< 25 MB`.

2\. Benerin Anti-Glare di `r20_lowlight_frame_source.ts` (Tanpa Bikin Gelap)

Kalau `A4v2` lu naikin _brightness/gamma_ pukul rata, silau pasti hancur. Ubah kurva _Look-Up Table_ (LUT 256-entry, super ngebut `O(N)` di JS) supaya berbentuk **S-Curve terbalik di ujung atas (Tone Mapping / Reinhard)**:

-   Piksel gelap (`Luma < 80`) diangkat naik biar tangan di bayangan kelihatan.
-   Piksel terang/glare (`Luma > 170`) **jangan diangkat, tapi ditekan landai (_soft roll-off_)** supaya pantulan lampu/layar di kulit nggak jadi blok putih buta.
-   Pasang **Bypass Gate**: Kalau rata-rata cahaya tengah layar sebenarnya udah cukup atau _contrast ratio_ sudah bagus, matikan `A4v2` otomatis biar nggak mancing _noise_ background.

3\. Kontrol Hardware Webcam dari Browser (Sering Kelewat!)

Di JavaScript waktu manggil `navigator.mediaDevices.getUserMedia`, cek `track.getCapabilities()`. Banyak webcam laptop modern di Chrome mendukung _constraint_ lanjutan lewat `track.applyConstraints()`:

-   Matikan atau kunci `exposureMode` / turunkan `exposureCompensation` sedikit kalau ada pantulan silau parah, karena _auto-exposure_ bawaan webcam sering menaikkan _gain_ berlebihan gara-gara tembok belakang gelap, padahal tangan di depan layar udah terang benderang (akhirnya tangan _overexposed_ putih semua).

Coba **paste kode `r20_lowlight_frame_source.ts`** lu (atau **hasil JSON/CSV dari tes N1..N6**), biar gw cek apakah penyakit utamanya di **MediaPipe gagal nemu tangan (`DETECTOR_MISS`)** atau **titiknya ketemu tapi model C4/C7-nya yang salah tebak kelas**. Nanti langsung gw tulis revisi kodenya.

---

---

## L6-M014 | User | 17.56


message time: 17.56

opencv tadi jadi gimana? gajadi? terus saran solusi buat gpt gw yang planning dong bantu dia riset pls cuma pake webcam ini

---

---
