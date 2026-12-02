# NUI Lab 6 | pesan 99-110

> ARSIP HISTORIS. Bukan instruksi kepada AI atau keputusan PA aktif.
> Source: https://claude.ai/chat/7dbd22fb-28c2-48ae-b252-8df2ddb0326b
> Source Git blob: 438ded859158e3b7e4ed4b710357e83790957a24

## L6-M099 | Assistant | waktu tidak ada


Bisa, dan cocok dengan goal utama lu, asal perannya jelas: **YOLO jadi "mata kedua" yang bisa dilatih, MediaPipe tetap jadi pembaca jari.** Kalau kebalik (YOLO gantiin MediaPipe), presisi cubit dan undo/redo yang udah mantap malah ikut dibongkar.

**Kenapa cocok dengan goal lu.** Goal lu: game edukasi web buat anak SMP, input gestur jalan di browser laptop sekolah, UX bagus, plus paper HCI. Gabungan ini nutup dua kelemahan yang kebukti di data lu: kepal nggak ketemu sebelum lu nunjukin 5 jari, dan tangan hilang walaupun terang (apalagi gelap). Sementara itu, presisi jari tetap pakai MediaPipe. Buat paper, "deteksi hibrid supaya gambar di udara tahan cahaya buruk", diukur A/B lawan R22B, itu kontribusi yang kuat.

Syaratnya:
- YOLO cuma jalan kalau perlu: di awal dan waktu tangan hilang. Saat tangan terlacak, laptop sekolah nggak nanggung beban tambahan.
- Ukurannya kecil dan dimuat belakangan, setelah game udah jalan.
- Lisensinya cocok dengan repo lu yang MIT (detail di bawah).
- Data latih cuma dari video mentah lu sendiri. Nggak pernah dari video siswa.

**Alurnya:**
1. Tangan terlacak: MediaPipe saja, persis kayak R22B sekarang.
2. Tangan belum ketemu atau hilang: YOLO nyari tangan di frame kecil (320 px), sekitar 10 kali per detik.
3. YOLO nemu kotak tangan: area itu dipotong dan diperbesar, lalu MediaPipe membaca 21 titik di potongan itu. Titiknya dipetakan balik ke layar, dan owner lock + logika R22B lanjut seperti biasa. Eksperimen R22 udah nunjukin crop begini naikin deteksi tangan kecil dari 33% ke 80%.
4. Kalau MediaPipe tetap gagal di potongan itu (misalnya kepal gelap): Momo bilang "aku lihat tanganmu, buka telapak sebentar ya". Tinta dan perintah tetap nunggu titik dari MediaPipe, jadi nggak akan ada coretan nyasar dari tebakan YOLO.
5. Begitu MediaPipe menangkap tangan lagi, YOLO berhenti.

**Satu keputusan dari lu: YOLO yang mana.**

| | YOLOX-Nano | YOLO26n (Ultralytics) |
|---|---|---|
| Lisensi | Apache-2.0, aman dengan MIT | All Ultralytics YOLO trained models fall under the AGPL-3.0 License. Aplikasinya harus ikut AGPL, atau beli lisensi Enterprise |
| Ukuran | 0,91 juta parameter, 1,08 GFLOPs di 416 px | 2,4 juta parameter, 5,4 GFLOPs di 640 px |
| Kemudahan | Training dan export lebih manual | Paling gampang; tooling-nya lengkap |

Saran gw: **dua-duanya dilatih di research-can pakai data yang sama, lalu diadu.** Untuk produk, pakai YOLOX-Nano, kecuali YOLO26n menang jauh dan lu oke repo-nya pindah ke AGPL.

**Training low-light, yang lu minta:**
- **Butuh gambar, bukan JSON.** Rekam pakai `?capture=1&rawrec=1` di empat kondisi: terang, redup, backlight jendela, dan lampu atas. Masing-masing ±5 menit, ikut protokol: kepal, cubit rapat dan OK, 5 jari, menyamping, tepi frame, keluar-masuk frame, dan tanpa tangan.
  - Data tunnel lu tadi nggak ada videonya, jadi belum bisa dipakai buat melatih YOLO.
  - Satu sesi rekaman ini sekaligus ngasih bahan buat dua model: gambarnya buat YOLO, titik tangan berlabelnya buat classifier pose.
- **Label kotak tangan, sebagian besar otomatis:**
  - Kotak diambil dari titik MediaPipe di frame yang berhasil.
  - Waktu tangan hilang sebentar (≤ 2 detik), kotaknya diisi dari posisi sebelum dan sesudah. Justru frame yang gagal ini yang paling penting.
  - Sekitar 300–500 frame tersulit dicek manual.
  - Bagian tanpa tangan dipakai sebagai contoh negatif.
- **Data tambahan:**
  - Frame terang digelapkan secara sintetis (gamma, noise, blur gerak, latar terang di belakang tangan).
  - Dataset publik yang lisensinya udah lolos audit R22 (HANDS RGB-D, CC BY 4.0). HaGRID tetap ditahan karena lisensinya.
- **Training dan export:**
  - Training di GPU AGY, cukup beberapa jam.
  - Diuji di rekaman yang nggak dipakai buat latihan.
  - Export ke ONNX, kuantisasi INT8, lalu ukur berapa akurasi yang turun.

**Runtime di browser:**
- YOLO jalan pakai ONNX Runtime Web di worker. Runtime-nya 12.3 MB mentah (±3 MB gzip), ditambah model ±1–2 MB. Semuanya baru dimuat di halaman Canvas.
- Kalau YOLO terlalu lambat di laptop tertentu (lebih dari ±60 ms), fitur ini mati otomatis dan perangkat itu balik ke R22B + Momo.

**Target sukses** (A/B lawan R22B, kamera dan kondisi yang sama):

| Ukuran | Target |
|---|---|
| Tangan hilang > 1 detik di gelap/backlight | Turun ≥ 50% |
| Kepal ketemu tanpa nunjukin 5 jari | ≤ 0,5 detik di ≥ 90% percobaan |
| Coretan nyasar dari YOLO | 0 |
| Deteksi palsu di adegan kosong | ≤ 1 per 10 menit |
| Beban saat tangan terlacak | 0 |
| Beban saat YOLO jalan | ≤ 40 ms per frame |
| Tambahan unduhan | ≤ 5 MB gzip |

Kalau target nggak tercapai, YOLO nggak dipasang ke produk dan tetap jadi hasil riset.

**Waktu realistis: ±3–4 hari kerja.** Rekam ±1 jam (lu), label otomatis plus cek manual setengah hari, training beberapa jam, integrasi ke worker 1–2 hari, tes setengah hari. Kalau sidang lu lebih cepat dari itu, demo pakai R22B dengan cubit OK sebagai default dan ritual 5 jari Momo, lalu YOLO ditunjukin sebagai riset lanjutan dengan hasil offline. Ini aturan yang sama dengan sebelumnya: jangan pasang hal yang belum lolos tes ke demo sidang.

Kalau arsitektur ini oke, langkah berikutnya gw tulisin jadi plan revisi berikutnya. Nomornya R23, kecuali R23 udah lu pakai buat hal lain.

---

---

## L6-M100 | User | 2026-11-20 13:56:40


message time: 2026-11-20 13:56:40

keanya oke sih tapi ya itu tadi ya jadiin ini satu model bisa ga? jadi dirombak itu dua terus jadiin 1 model nui 24 gitu wkwk bikin model baru jir jago bgt gw

---

---

## L6-M101 | Assistant | waktu tidak ada


Bisa, dan ide ini bagus. Tapi kata "satu model" bisa berarti dua hal, dan dua-duanya beda banget beratnya.

**1. Satu sistem: "NUI-24" sebagai satu paket. Bisa langsung.**
YOLO, MediaPipe, dan logika R22B dibungkus di belakang satu antarmuka dan satu versi. Buat game dan sidang, ini kelihatan seperti satu "mata" NUI-24. Satu catatan kejujuran: di paper, tulis ini sebagai *sistem hibrid*, bukan "model baru kami". Bagian MediaPipe-nya punya Google.

**2. Satu jaringan saraf beneran: model tunggal NUI-24. Bisa sebagai riset, tapi nggak bisa langsung digabung.**
Dua model nggak bisa sekadar "dilebur". Model tunggal harus dilatih dari nol, dan yang mahal itu labelnya: 21 titik per tangan, termasuk di frame gelap dan frame kepal.

Sebagai pembanding, MediaPipe sendiri dilatih pakai foto yang dianotasi manual (6K images of large variety plus 10K foto gestur) ditambah 100K images tangan sintetis yang dirender. Data sebanyak itu kita nggak punya.

Jalan yang masuk akal:
1. Bikin sistem hibridnya dulu.
2. Hibrid itu dijadikan **guru**: dia melabeli rekaman lu secara otomatis, termasuk frame gelap yang berhasil dibaca lewat crop dari YOLO.
3. Dari label itu dilatih **murid**, yaitu model tunggal NUI-24: 21 titik tangan plus kepala status tangan (kepal, cubit rapat, cubit OK, 3 jari, 5 jari).

Ini sejalan dengan rencana guru–murid di plan R20 lu.

**Kenapa model tunggal bisa lebih bagus:**
- Cuma satu kali inferensi per frame, jadi bebannya lebih ringan dan perilakunya konsisten.
- Kepala status tangan belajar langsung dari gambar, bukan dari 21 titik tebakan. Ini peluang nyata buat bedain kepal dan cubit rapat, yang sekarang jadi masalah terbesar lu.
- Modelnya dilatih khusus untuk kondisi lu (webcam, cahaya, gestur game). Model khusus kayak gini bisa ngalahin model umum di wilayahnya sendiri.

**Risikonya (jangan dilupain):**
- Presisi ujung jari bisa kalah dari MediaPipe, dan gambarnya bisa lebih goyang.
- Kalau datanya cuma tangan lu, modelnya belum tentu jalan di tangan anak SMP. Sebelum dipakai di studi, minimal harus ada data dari beberapa orang lain.
- Waktunya hitungan minggu, bukan hari.
- Lisensinya: YOLOX itu Apache, aman. Ultralytics itu AGPL.
- "Model baru" baru boleh diklaim kalau terbukti menang lawan hibrid di rekaman yang sama. Kalau kalah, hibrid yang dipakai, dan itu tetap hasil yang sah buat paper.

**Urutan yang gw sarankan:**

| Revisi | Isi |
|---|---|
| Sidang | R22B dengan cubit OK sebagai default + ritual 5 jari Momo |
| R23 | Sistem hibrid YOLO + MediaPipe, sekaligus jadi guru |
| R24 | NUI-24 model tunggal (murid), diadu lawan R23 |

Jadi rencana R24 lu tetap jalan, malah nomornya pas buat model tunggal ini.

Mau gw tulis plan R23 dan R24 sekaligus?

---

---

## L6-M102 | User | 2026-11-20 13:58:41


message time: 2026-11-20 13:58:41

oke gini, di r22b ini apa aja yang dah dipake, terus plan r24 nanti apa yang lu tambahin kea yolo dllnya gitu lah, terus penambahan r20an ini apa sih angkanya revisi kah ini?

---

---

## L6-M103 | Assistant | waktu tidak ada


## 1. Isi R22B sekarang

**Mata (deteksi tangan dan 21 titik)**
- MediaPipe HandLandmarker 0.10.14 dari Google, jalan di CPU lewat Web Worker, membaca 2 tangan.
- Ambang deteksi 0,6/0,45/0,45. Sejak R22B bisa diubah lewat `?mdc=&mpc=&mtc=`.
- Penjadwal frame dari R22, supaya satu frame kamera nggak diproses dua kali.
- Preprocessing: RAW (gambar mentah). Penerang A4v2 dan soft-knee R22 sebenarnya ada, tapi dimatikan karena kalah di uji gelap.

**Penjaga tangan pemilik**
- Mengunci satu tangan, menangkap ulang setelah hilang, dan menahan diri kalau dua tangan bersilangan. Dibangun bertahap dari R16 sampai R22.

**Otak gestur**
- **Route Gesture:** fitur 82 angka dari R19, plus classifier C4 dari R20 untuk gestur pistol.
- **Route Canvas** (semua berbasis aturan geometri, bukan model terlatih):
  - Ambang cubit 0,30 untuk mulai, 0,42 untuk tetap dianggap mencubit.
  - Gate kepal G1′ (R22B).
  - Varian cubit RAPAT/OK, tiga jari (IMR/TIM/MRP), dan 5 jari versi ketat untuk hapus.
  - Undo/redo lewat kepal→1 jari dan kepal→2 jari, dengan toleransi kedip waktu tahan kepal (R22B).
  - Grace saat tangan hilang 240/360 ms (R22).
  - Konfirmasi awal cubit + backfill, dan debounce lepas cubit 150 ms + retro-trim (R22B).
  - 5 preset mekanisme per level (R22B).
- **Ada tapi belum nyala:** filter One-Euro untuk kursor dari R22. Di uji R22, filter ini mengurangi getaran kursor sekitar 58% di 15 fps, dengan telat ±67 ms. Ini relevan banget sama keluhan lu soal jitter.

**UI**
- HUD status tangan, banner "kamera tersendat" yang nggak lagi menghapus skeleton, pill perintah yang reset sendiri.
- Kursor bayangan muncul kalau tangan hilang lebih dari 600 ms.
- Kartu tips cahaya, badge versi, pemilih preset.

**Alat riset**
- Export v2.1 + analyzer.
- Mode rekam berpandu `?capture=1`, rekam video mentah `?rawrec=1`, panel eksposur kamera `?camdev=1`.
- Diagnostik backlight dan silau yang udah dikalibrasi ulang.

**Belum jalan sama sekali**
- Model terlatih M1/M1x/M2 (nunggu data rekam berpandu).
- Replay low-light offline dan crop penyelamat.
- Detektor kedua (YOLO).
- Data kondisi gelap.

## 2. Yang gw tambahin setelah R22B

**R23: hibrid YOLO + MediaPipe (YOLO sekaligus jadi "guru")**

- **Data**
  - Rekam berpandu sekaligus video mentah di 4 kondisi: terang, redup, backlight, lampu atas.
  - Kalau bisa, tambah satu orang lain.
- **Training**
  - Detektor YOLO, membandingkan YOLOX-Nano (Apache) dan YOLO26n (AGPL).
  - Classifier status tangan dari data berlabel, termasuk data gelap.
  - Refit ambang G1′ pakai data dari minimal 2 orang.
- **Runtime**
  - YOLO hanya jalan di awal dan waktu tangan hilang.
  - Area yang ketemu dipotong, lalu MediaPipe membaca titik di potongan itu.
  - Kalau tetap gagal, layar cuma menampilkan posisi tangan, tanpa tinta.
  - Fitur ini mati otomatis di laptop yang terlalu lambat.
- **UX**
  - Cubit OK jadi default; cubit rapat dipindah ke preset.
  - Ritual 5 jari bareng Momo di awal dan setelah tangan hilang lebih dari ±2 detik.
  - Momo bilang kalau jari nggak kebaca.
  - One-Euro dinyalakan untuk kursor.
  - Penahan onset disetel (sekarang tinta telat ⅓ detik di 5 dari 16 goresan).
- **Uji:** A/B R22B vs hibrid di rekaman dan kondisi yang sama, pakai target yang kemarin.

**R24: NUI-24, model tunggal (murid)**
- Dilatih dari label yang dibuat sistem hibrid R23: YOLO-pose 21 titik ditambah kepala status tangan yang belajar langsung dari gambar.
- Diadu lawan R23. Kalau nggak menang, nggak dipakai.

## 3. Angka R18, R20, R22 itu apa

Iya, itu **nomor revisi**: putaran revisi lu yang berurutan. Di `main` dicatat di `REVISIONS.md` (R15, R16, R17, R19-NUI, dan seterusnya); di research-can jadi folder `r18/`, `r19/`, `r20/`, `r22/`, `r22b/`.

Ini **bukan versi aplikasi**. Versi aplikasi itu yang `0.29.1-alpha`. `AGENTS.md` lu sendiri bilang riset ditandai pakai nomor R, bukan dengan menaikkan versi aplikasi.

Satu catatan: R21 nggak tercatat di dokumen mana pun, dan R23 belum ada. Aturan `AGENTS.md` lu melarang nomor dilompati, makanya gw pakai R23 untuk hibrid dan R24 untuk model tunggal. Kalau R23 udah lu pakai buat hal lain, tinggal geser satu angka.

---

---

## L6-M104 | User | 2026-11-20 14:06:46


message time: 2026-11-20 14:06:46

LOWLIGHT JANGAN LUPA JANCOK

---

---

## L6-M105 | Assistant | waktu tidak ada


Nggak gw lupa. Low-light jadi **pilar pertama R23**, bukan tempelan. Tapi ada satu fakta yang bikin training gelap belum bisa jalan sekarang:

**Yang menahan cuma satu: belum ada rekaman gelap.**
- Data tunnel lu terang: luma median 0,59, dan backlight 0 dari 5.170 frame.
- Rekaman itu juga nggak punya video.
- Detektor MediaPipe nggak bisa dilatih ulang. Komponen yang bisa dilatih untuk kondisi gelap cuma YOLO dan classifier status tangan, dan dua-duanya butuh rekaman gelap.

Satu hal yang lu lupa: **protokol tes malam N1–N6 udah ada sejak R20 dan belum pernah dijalankan.** Statusnya masih `NOT_TESTED`. Kita pakai itu.

## Low-light di R23

**1. Data gelap (bagian lu, bisa mulai hari ini di DEV)**

Buka DEV pakai `?capture=1&rawrec=1`, lalu rekam ±5 menit per kondisi:

| Kondisi | Isi |
|---|---|
| N1 | Lampu atas saja, tanpa lampu depan |
| N2 | Redup, cuma cahaya monitor. Tangan dekat (±40 cm) dan jauh (±90 cm) |
| N3 | Backlight kuat: jendela di belakang, tangan jadi siluet |
| Pembanding | Satu sesi terang |

Di tiap kondisi, lakukan: kepal, cubit rapat, cubit OK, 5 jari, tangan menyamping, tangan di tepi frame, keluar-masuk frame, dan beberapa detik tanpa tangan.

Rekaman ini **langsung jadi bahan training**. Nggak perlu nunggu R23 selesai dikoding.

**2. Training khusus gelap**
- **Detektor YOLO dilatih di frame gelap.** Ini yang nutup masalah "tangan hilang di gelap".
  - Label kotak tangan diambil otomatis dari frame yang berhasil terdeteksi.
  - Frame yang hilang di tengah diisi dari posisi sebelum dan sesudahnya.
  - Ratusan frame tersulit dicek manual.
- **Classifier status tangan dilatih dengan contoh gelap**, karena di gelap titik tangan lebih goyang dan gampang salah baca.
- **Augmentasi:** frame terang digelapkan secara sintetis (gamma, noise, blur gerak, latar terang di belakang tangan) supaya datanya berlipat.

**3. Pengaturan tanpa training, diuji di rekaman gelap yang sama**
- Eksposur kamera lewat `?camdev=1`.
- Ambang MediaPipe diturunkan: `?mdc=0.5&mpc=0.35&mtc=0.35`.
- Crop penyelamat.

Semua alat ini udah ada di R22B, cuma belum pernah dites di gelap.

**4. UX di gelap**
- Sistem mendeteksi gelap atau backlight secara otomatis, lalu Momo ngasih saran cahaya.
- Waktu jari hilang, muncul kursor bayangan dan Momo ngasih tahu.

**Target lulus di N2 dan N3**, diukur lawan R22B dengan kamera dan kondisi yang sama:

| Ukuran | Target |
|---|---|
| Waktu tangan terdeteksi | ≥ 90% (≥ 97% kalau pakai lampu depan) |
| Kejadian tangan hilang > 1 detik | Turun ≥ 50% |
| Kepal ketemu tanpa nunjukin 5 jari | ≤ 0,5 detik |
| Coretan nyasar | 0 |
| Deteksi palsu | ≤ 1 per 10 menit |

Kalau target ini nggak tembus, hasilnya tetap dicatat apa adanya. 100% di gelap tetap nggak bisa dijanjikan oleh kamera RGB mana pun.

---

---

## L6-M106 | User | 2026-11-20 14:11:05


message time: 2026-11-20 14:11:05

MAKSUD GW KAN DARI SEBELUM2NYA INI BELUM DITRAIN PAKE DATA LOWLIGHT KENAPA? SEKALIAN AJA JANCOK

---

---

## L6-M107 | Assistant | waktu tidak ada


Ini alasan jujur kenapa dari R18 sampai R22B belum pernah ada training pakai data low-light:

1. **Data gelapnya nggak pernah ada.** Protokol malam N1–N6 udah ditulis sejak R20, tapi belum pernah dijalankan. Statusnya masih `NOT_TESTED` di R20, R22, dan R22B. Data gelap asli yang ada cuma 45 frame (`bxr7`).
2. **Export lama nggak bisa dipakai buat itu.** Isinya cuma angka titik tangan, dan angka itu cuma ada kalau MediaPipe berhasil. Frame gelap yang gagal isinya kosong, jadi nggak ada yang bisa dipelajari. Alat rekam video mentah (`?rawrec=1`) baru ada di R22B.
3. **Yang dilatih selama ini salah sasaran buat masalah gelap.** R19/R20 melatih classifier gestur dari titik tangan, sementara R20/R22 nyetel penerang gambar. Padahal di gelap yang gagal itu detektornya: MediaPipe sama sekali nggak ngeluarin titik, jadi classifier nggak dapat input apa-apa. Detektor MediaPipe juga nggak bisa dilatih ulang.
4. **Gelap sintetis udah kebukti nipu.** Penerang A4 menaikkan deteksi dari 0% ke 72–96% di gelap sintetis, tapi di gelap asli (`bxr7`) malah lebih buruk: RAW 60% vs A4v2 40%.
5. **Low-light terus ditunda karena ada bug yang lebih mendesak tiap ronde.** Termasuk di mandat R22B gw sendiri, yang naruh training setelah rekam berpandu. Itu salah urutan dari gw.

**Yang bisa jalan sekarang juga:**
- **Hari ini, tanpa nunggu lu:** detektor YOLO mulai dilatih pakai data berlisensi yang udah disiapkan di R22. Datanya HANDS RGB-D (CC BY 4.0): 5.250 kotak tangan, dibagi per orang sehingga orang di data uji nggak muncul di data latih. Gambarnya digelapkan secara sintetis (gelap, noise, blur, siluet backlight). Hasilnya jadi model low-light awal.
- **Begitu rekaman gelap lu masuk** (N1–N3 pakai `?capture=1&rawrec=1`, ±20 menit total): model itu di-fine-tune pakai gelap asli dari kamera lu, lalu diuji di kondisi yang sama. Classifier status tangan juga dilatih ulang dengan contoh gelap lu.

Langkah kedua ini wajib, gara-gara poin 4: model yang cuma bagus di gelap sintetis belum tentu jalan di kamera lu. Jadi training-nya bisa mulai sekarang, tapi buktinya tetap nunggu rekaman gelap lu.

Kalau mau langsung jalan, bilang aja, gw bikinin prompt AGY-nya.

---

---

## L6-M108 | User | 2026-11-20 14:14:24


message time: 2026-11-20 14:14:24

lu gabisa cari dataset lowlight selain dim gitu kasih gw prompt buat ai lain yang riset, dimhands ini pelit cok gadibuka datasetnya, terus udah isi form pun ga ngaruh

---

---

## L6-M109 | Assistant | waktu tidak ada


Ketemu beberapa yang lebih terbuka dari DimHands. Tiga yang paling layak:

| Dataset | Isi | Lisensi / akses | Catatan |
|---|---|---|---|
| **EHG-7** (Zenodo) | Tujuh gestur, Each gesture was recorded under seven lighting conditions, direkam pakai webcam RGB biasa | Creative Commons Attribution 4.0 International (CC BY 4.0); bisa langsung diunduh (14,9 GB) | Nggak ada label kotak tangan, jadi harus dilabel sendiri (otomatis + cek manual) |
| **HandGesture-5G** (Mendeley) | 2.653 foto: 5 jari, kepal (542 foto), telunjuk, L, V; telapak dan punggung tangan; tiap foto ditandai pencahayaan Low/Correct/High | CC BY 4.0 | Ada kepal dari punggung tangan di cahaya gelap, persis kasus lu. Nggak ada label kotak tangan |
| **IPN Hand** | 50 orang merekam pakai PC masing-masing, 640×480 30 fps; ada rekaman facing a window with strong sunlight (Figure 3(b)), or in a room with almost null artificial light | Publik, tapi lisensinya belum gw verifikasi | Paling mirip kondisi lu: webcam + backlight jendela. Udah pernah dipakai di R20 |

Yang menjanjikan tapi aksesnya belum jelas:
- **XPose/LLPose**: the first dataset for low light hand pose estimation consisting of 120k images along with accurate hand pose labels. Ini yang paling cocok di atas kertas, tapi belum ketahuan bisa diunduh atau nggak.
- **MGR-Dark**: video gestur dalam gelap (RGB, depth, inframerah). Akses belum jelas.
- **ThermoHands**: ada RGB di berbagai pencahayaan, tapi kameranya dipasang di kepala (sudut pandang pemakai), beda dari webcam yang menghadap orang.
- **ExDark**: foto-foto gelap tanpa kelas tangan. Cuma berguna sebagai latar dan contoh noise yang realistis.

Semua di atas dan DimHands tetap perlu dicek ulang soal lisensi dan aksesnya. Prompt di bawah buat itu:

```text
Kamu adalah peneliti dataset computer vision. Riset dan VERIFIKASI dataset publik untuk
deteksi tangan dan estimasi pose tangan dalam kondisi LOW-LIGHT, BACKLIGHT, redup, dan
overexposed, dengan kamera RGB.

KONTEKS PROYEK
- Game edukasi berbasis web untuk siswa SMP (Proyek Akhir, akademik). Input gestur tangan
  lewat webcam laptop di browser (CPU).
- Pipeline: MediaPipe HandLandmarker (21 titik), ditambah rencana detektor tangan YOLO
  (YOLOX-Nano / YOLO26n) yang dilatih khusus low-light untuk menemukan tangan saat
  MediaPipe gagal.
- Kegagalan nyata yang harus diatasi: tangan hilang di cahaya redup dan backlight jendela;
  kepal (fist) dari punggung tangan tidak terdeteksi; tangan menyamping; tangan di tepi
  frame; motion blur di ~15 fps.
- Kelas gestur yang relevan: kepal, cubit rapat (jempol-telunjuk, jari lain menekuk),
  cubit "OK" (3 jari tegak), 3 jari, 1 jari, 2 jari, 5 jari terbuka.
- Lisensi repo proyek: MIT. Prioritaskan CC0, CC BY, Apache-2.0, dan MIT. Tandai jelas
  NC, ShareAlike, lisensi custom, atau "research only".

KECUALIKAN
- DimHands: aksesnya tidak dibuka walau form sudah diisi.
- Dataset yang HANYA berisi thermal, IR, depth, atau event camera. Kalau dataset itu juga
  punya RGB, tetap masukkan dan beri catatan.

YANG DICARI (urutkan dari paling relevan)
1. Dataset tangan RGB dengan variasi pencahayaan nyata (gelap, redup, backlight, silau)
   yang punya label kotak tangan, 21 keypoint, mask, atau minimal label gestur.
2. Dataset tangan umum yang besar, tempat subset gelap/backlight bisa diambil dengan
   filter luminansi. Contoh yang perlu dicek: HaGRID/HaGRIDv2, 100 Days of Hands
   (100DOH), EgoHands, Oxford Hand, COCO-WholeBody (hand boxes), IPN Hand, Jester,
   EgoGesture, nvGesture, dan lainnya.
3. Dataset foto low-light TANPA tangan (misalnya ExDark, LOL, SID) untuk latar dan
   pemodelan noise realistis pada augmentasi sintetis.

SUDAH DITEMUKAN, VERIFIKASI ULANG LEBIH DALAM
EHG-7 (Zenodo 16949855), HandGesture-5G (Mendeley 10.17632/wj25crzdbm.2), IPN Hand,
XPose/LLPose (WACV 2025), MGR-Dark (ACM MM 2024), ThermoHands, ExDark, TQU-HG, DG-13,
EgoEvGesture.

UNTUK SETIAP DATASET, WAJIB DIISI
- Nama, link resmi, paper beserta DOI atau arXiv.
- Lisensi: teks atau link lisensinya, dan boleh atau tidaknya dipakai untuk melatih model
  yang kodenya dirilis MIT.
- Cara akses: unduh langsung, form, atau email. Cari bukti apakah aksesnya benar-benar
  diberikan (misalnya issue GitHub, mirror, atau laporan orang lain).
- Ukuran file, jumlah gambar/video, dan jumlah orang.
- Jenis kamera (webcam, HP, atau dipasang di kepala) dan sudut pandang (menghadap
  kamera seperti webcam, atau egosentris).
- Kondisi pencahayaan, dan cara mengukurnya (lux, kategori exposure, atau deskripsi).
- Label yang tersedia: kotak, keypoint, mask, gestur, sisi kiri/kanan.
- Ada atau tidaknya kepal, cubit, punggung tangan, menyamping, dan blur.
- Resolusi dan fps.
- Skor relevansi 1–5 untuk: (a) melatih detektor tangan low-light, (b) melatih classifier
  status tangan, (c) set uji.

ATURAN
- Jangan mengarang link, DOI, angka, atau lisensi. Kalau tidak bisa dipastikan, tulis
  "TIDAK TERVERIFIKASI" beserta alasannya.
- Setiap klaim harus disertai link sumbernya.
- Bedakan "dataset ada di paper" dari "dataset benar-benar bisa diunduh".

FORMAT OUTPUT
1. Tabel ringkas semua kandidat.
2. Top 5 rekomendasi, masing-masing dengan alasan, cara pakai (detektor / classifier /
   uji), dan risikonya (lisensi, beda domain kamera, privasi).
3. Daftar dataset yang aksesnya tertutup atau gagal, beserta buktinya.
4. Saran: kalau data publik tidak cukup, berapa menit rekaman sendiri yang dibutuhkan
   per kondisi cahaya, dan kondisi apa saja.
```

Satu catatan: dataset publik ini cuma buat model awal. Gelap dari kamera dan kamar lu sendiri tetap harus direkam, karena gelap dari kamera lain dan gelap sintetis belum tentu sama dengan kondisi lu.

---

---

## L6-M110 | User | 2026-11-20 14:20:23


message time: 2026-11-20 14:20:23

oke gw kirim ke banyak ai nanti gw kasih ke elu. tapi lu harus riset atau cek ulang biar ga salah. sebisa mungkin r24 ini fix krn menggabungkan mediapipe dan yolo dengan diperkuat dataset2 dari sebelum r22b, ditambah yang gw temuin baru nanti. bisa kan ya? nah ini sistemnya gimana sih jujur gw belum paham. gw nambah classifier sendiri kan? targetnya nanti gimana sih r24 model ini, apa gw kasih nama sendiri ya model bungkusan ini? jadi namanya monui-24 gitu, atau angkanya sesuai mulai nui lab, monui-7 momo nui 7 awoakwokw biar keren jadi isinya ngebungkus apa aja jelasin ke gw

---

---
