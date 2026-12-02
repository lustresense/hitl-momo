# NUI Lab 6 | pesan 111-122

> ARSIP HISTORIS. Bukan instruksi kepada AI atau keputusan PA aktif.
> Source: https://claude.ai/chat/7dbd22fb-28c2-48ae-b252-8df2ddb0326b
> Source Git blob: 438ded859158e3b7e4ed4b710357e83790957a24

## L6-M111 | Assistant | waktu tidak ada


Bisa. Kirim aja hasil dari AI-AI itu ke gw. Tiap link, lisensi, dan klaim "bisa diunduh" bakal gw cek ulang sendiri sebelum masuk rencana.

Soal sistemnya: MoNUI itu bukan satu model, tapi satu paket. Dari luar pintunya cuma satu, jadi game dan Momo cuma ngobrol sama MoNUI. Di dalamnya ada beberapa model dan aturan yang kerja estafet. Gambarnya begini:

Kotak abu-abu itu MediaPipe. Itu punya Google, dipakai apa adanya, dan nggak dilatih ulang. Jadi buat sidang, sebut MoNUI sebagai "pipeline" (rangkaian), jangan "model buatan sendiri".

Tiap frame jalannya tergantung kondisi:
1. **Normal:** kamera → MediaPipe → classifier → aturan → kanvas. YOLO tidur, jadi bebannya sama kayak R22B.
2. **Tangan hilang, gelap, atau mulai dari kepal:** MediaPipe gagal, terus YOLO dibangunin (±10× per detik) dan nemu kotak tangan. Area itu dipotong dan diperbesar, lalu MediaPipe dicoba lagi di potongan itu. Kalau dapat 21 titik, balik ke jalur normal.
3. **Gelap banget dan MediaPipe tetap gagal:** YOLO masih tahu posisi tangan. Kursor boleh gerak, tapi tinta dikunci. Momo bilang "tunjukin 5 jari" atau "nyalain lampu depan dulu".

### Classifier sendiri: iya, dan ini bagian paling penting

Classifier terlatih sebenarnya udah ada dua:
- **R20 C4:** gestur pistol. Ini yang jalan default di NUI Lab sampai sekarang.
- **R22 pose head:** kepal, 1, 2, 5 jari. Udah dilatih, tapi belum dipasang di kanvas.

Yang belum ada classifier-nya justru cubit. Di kanvas, keputusan cubit masih pakai aturan geometri G1′, karena audit R22 nggak nemu satu pun dataset legal yang punya label cubit per frame.

Jadi classifier baru di MoNUI-7 itu HandState. Dia baca 12 kelas dari 21 titik: kepal, cubit rapat, cubit OK, 3 jari IMR/TIM/MRP, 1, 2, 5 jari, hampir cubit, pose lain, dan tanpa tangan. Ini yang bikin tiga mekanik per level lu bisa dibedain. Ukurannya kecil, sekitar 10 mikrodetik per frame.

Yang lu lupa: `?capture=1` belum pernah dijalanin, padahal itu satu-satunya sumber label cubit. Aturan K4 di repo lu sendiri melarang latih pakai label hasil aturan atau tebakan model. Semua frame S-352 dan S-970 labelnya `RULE_DERIVED`, jadi cuma bisa buat uji.
- **P1 (lu sendiri):** ±12 menit per kondisi, dua kali. Kondisi A lampu depan mati (sekalian jadi data low-light), kondisi B lampu depan nyala.
- **P2 (orang kedua):** ±10 menit, buat ngecek model jalan di tangan orang lain.
- **Rekam video:** nyalain `?rawrec=1` bareng biar videonya bisa dipakai YOLO. Videonya ada muka lu, jadi simpan lokal dan jangan masuk repo publik.

### Data dari sebelum R22B dipakai di mana

- **YOLO (butuh kotak tangan):** HANDS RGB-D (5.250 kotak, udah disiapin di R22), video dari dataset lain yang dilabel otomatis lalu dicek manusia, dan rekaman gelap lu.
- **Classifier (butuh label bentuk tangan):** HandGesture-5G, Natural RGB v3, IPN, dan HANDS RGB-D (dipakai sejak R19–R22), ditambah capture lu.
- **Uji:** rekaman N1–N3 lu dan orang kedua. Ini nggak boleh ikut dilatih.

Ada dua koreksi buat jawaban gw sebelumnya. Pertama, HandGesture-5G dan IPN Hand bukan temuan baru; dua-duanya udah dipakai sejak R19/R20. Kedua, audit R22 ternyata udah nemu dua sumber low-light berlisensi CC BY 4.0 yang belum pernah dipakai:
- **BISINDO v2:** 19.760 gambar dari video, tapi cuma satu pemeran di versi publiknya. Ada rekaman indoor terang dan low-light, dan muka pemerannya diblur. Sudut kameranya belum jelas.
- **Sisa bxr7 (±7,75 GiB yang belum diunduh):** total 47.166 frame dengan cahaya natural, putih, kuning, dan dim, plus kasus extremely dim. Kameranya first-person dan third-person, isinya orang main poker, dam, dan dadu. Sudutnya beda dari webcam, tapi tangannya banyak.

Dua-duanya belum ada label kotak tangan.

### Target R24 (syarat boleh disebut "fix")

| Ukuran | Sekarang | Target |
|---|---|---|
| Coretan putus karena tangan hilang (terang) | 5 dari 16 (S-352) | ≤1 dari 16 |
| Mulai nyoret telat ≥330 ms | 5 dari 16 | ≤1 dari 16 |
| Coretan nyasar saat undo/redo | 0 | tetap 0 |
| Getar kursor cubit OK | 8 px | ≤8 px |
| Tangan kebaca saat redup/backlight | ±83% (S-970) | ≥90% (≥97% pakai lampu depan) |
| Tangan hilang >1 detik | diukur di N1–N3 | turun ≥50% |
| Ketangkep lagi dari kepal | 24 dari 29 harus 5 jari dulu | ≤0,5 detik |
| Tangan hantu (deteksi palsu) | belum diukur | ≤1 per 10 menit |
| Beban saat tangan ke-track | R22B | sama (YOLO tidur) |

"Fix" artinya semua target lulus di kamera fisik, dites lu dan minimal satu orang lain, di minimal dua laptop (salah satunya yang lemah). Setelah itu dikunci, cuma boleh benerin bug.

### Bisa fix di R24?

Bisa ditargetkan, tapi belum bisa gw janjiin sekarang. Penentunya:
1. **Data gelap lu:** hasil capture dan rawrec di kondisi gelap.
2. **Potongan gambar gelap:** MediaPipe masih bisa baca jari di situ atau nggak. Kalau nggak, kondisi 3 di atas jadi jalan keluarnya.
3. **Laptop lemah:** kalau YOLO kelambatan, dia mati otomatis, dan penyelamat gelapnya ikut hilang di laptop itu.
4. **Lisensi YOLO:** masih nunggu keputusan lu, YOLOX-Nano (Apache-2.0) atau YOLO26n (AGPL).

Soal nomor, AGENTS.md research-can bilang nomor revisi ditentukan Owner dan nggak boleh dilompatin. Usul gw: R23 buat bangun MoNUI-7 terus lu tes, R24 buat benerin hasil tes terus dikunci. Itu R24 "fix" yang lu mau.

Ini ngubah usul gw sebelumnya soal NUI-24 satu jaringan. Versi itu gw pindah ke saran pengembangan di buku dan paper, bukan di R24. Alasannya, butuh data 21 titik berlabel dalam jumlah besar dan harus ngalahin MediaPipe, terlalu berisiko buat deadline PA. Lagian dari luar, MoNUI udah satu.

### Nama: MoNUI-7 lebih kuat daripada MoNUI-24

"-24" kebaca kayak tahun 2024. Itu juga nomor revisi, bukan generasi, jadi tiap ganti angka ambang di R25 masa harus ganti nama.

"-7" ternyata bisa dipertanggungjawabkan. Gw hitung dari REVISIONS.md: ronde khusus NUI mulai di R16-NUI.

| Generasi | Ronde | Isi utama |
|---|---|---|
| 1 | R16-NUI | NUI Lab jadi 3 halaman (lab, gesture, canvas), kunci satu tangan |
| 2 | R17-NUI | 5 dan 3 jari kebaca, pinch prematur dibenahi, undo/redo geser |
| 3 | R18 | Classifier terlatih pertama (IPN), CLAHE adaptif |
| 4 | R19-NUI | Classifier 82 fitur, dataset legal CC BY 4.0 |
| 5 | R20 | MediaPipe di CPU worker, classifier C4, augmentasi gelap |
| 6 | R22 + R22B | HandState G1′, preset mekanik, export v2.1, capture/rawrec |
| 7 | R23 → R24 | YOLO penyelamat, classifier HandState, Momo pemandu, low-light |

Satu catatan: halaman `/nui-lab` sendiri udah ada sejak R11 (12 Nov). Kalau dihitung dari situ, ini generasi ke-10. Pilih satu titik awal, terus tulis tabel ini di buku.

Cara pakainya:
- **Di buku dan paper:** cukup "MoNUI" (Momo Natural User Interface), disebut pipeline.
- **Tiga angka, tiga arti:** R23/R24 itu ronde revisi, 0.29.x itu versi app, dan -7 itu generasi mesin input.
- **Nama bentrok:** pencarian cepat gw nggak nemu produk lain bernama MoNUI persis. Yang mirip cuma MoonUI (library UI) dan MonoUI (add-on game WoW).

Begitu hasil riset dari AI-AI lain masuk, gw verifikasi satu-satu, terus gw tulis rencana R23→R24 lengkap. Mau diagram tadi gw taruh di Whiteboard juga?

Sources:
- [research-can AGENTS.md](https://github.com/lustresense/hitl-momo/blob/research-can/AGENTS.md)
- [R22 dataset lineage & license audit](https://github.com/lustresense/hitl-momo/blob/research-can/r22/registry/DATASET_LINEAGE_AND_LICENSE_AUDIT.md)
- [R22 model card](https://github.com/lustresense/hitl-momo/blob/research-can/r22/models/MODEL_CARD_R22.md)
- [K4 v1.1 taxonomy](https://github.com/lustresense/hitl-momo/blob/research-can/r22b/contracts/K4_v1.1_TAXONOMY.md)
- [R22B dataset registry](https://github.com/lustresense/hitl-momo/blob/research-can/r22b/registry/dataset_registry_r22b.json)
- [REVISIONS.md (main)](https://github.com/lustresense/hitl-momo/blob/main/contexts/can/REVISIONS.md)

---

---

## L6-M112 | User | 2026-11-20 14:36:29


message time: 2026-11-20 14:36:29

nah dataset yang lagi gw kumpulin ini buat ngelatih siapa?

---

---

## L6-M113 | Assistant | waktu tidak ada


Utamanya buat YOLO penyelamat, kotak ungu atas di diagram tadi. Cuma YOLO yang bisa belajar langsung dari gambar gelap. MediaPipe nggak bisa dilatih ulang, dan classifier cuma lihat 21 titik jari, bukan gambarnya.

| Jenis data yang lu kumpulin | Dipakai buat |
|---|---|
| Foto/video tangan RGB yang gelap atau backlight | YOLO, buat belajar nemu posisi tangan. Yang dipakai cuma kotak posisi tangannya, label gesturnya nggak. Kalau datasetnya belum punya kotak, kita label otomatis terus dicek manusia. |
| Yang sekalian punya label gestur (kepal, 5 jari, dst.) | Bisa ikut ngelatih classifier juga. Syaratnya dua: frame-nya masih kebaca jadi 21 titik (termasuk lewat potongan YOLO), dan gesturnya ada di daftar kelas. Cubit nggak ada di dataset publik. |
| Foto gelap tanpa tangan (ExDark, LOL, SID) | YOLO juga, sebagai contoh "ini bukan tangan" biar nggak muncul tangan hantu. Noise aslinya juga kepakai buat bikin gambar gelap tiruan yang realistis. |
| Thermal, IR, event camera | Nggak kepakai, karena kamera siswa RGB biasa. |

Ada dua hal yang nggak bisa diisi dataset ini:
- **Label cubit rapat vs cubit OK:** tetap harus dari `?capture=1` lu, karena dataset publik nggak ada yang punya label itu.
- **Penentu "fix":** tetap rekaman N1–N3 lu dan orang kedua. Dataset publik cuma bikin YOLO mulai dari titik yang bagus. Lulus atau nggaknya ditentukan di kamera dan kamar lu.

---

---

## L6-M114 | User | 2026-11-20 14:38:23


message time: 2026-11-20 14:38:23

jadi yolo sama classifier nih yang ditrain ulang? kenapa ga langsung pake yolo aja tapi landmarker mediapipe?? kea wasting ga sih? kasih alesannya kenapa lu bikin gitu. abaikan dulu judul pa, inget2 lagi goals gw

---

---

## L6-M115 | Assistant | waktu tidak ada


Iya, yang dilatih ulang cuma dua: YOLO (buat nyari tangan) dan classifier (buat baca bentuk tangan). MediaPipe nggak bisa dilatih, dan aturan main cuma disetel ulang.

Patokan gw goals lu:
1. Gambar enak: coretan nggak putus, nggak telat, nggak getar, nggak nyasar.
2. Gelap dan backlight jalan, dan datanya beneran dilatih.
3. Kepal nggak kebaca cubit, dan tiga varian cubit/3 jari kebedain.
4. Lancar di laptop siswa (browser, cuma CPU).
5. Fix di R24.

### Kenapa nggak YOLO doang

YOLO doang di sini artinya YOLO-pose: satu model yang nemu tangan sekaligus 21 titik jarinya dari seluruh gambar. Ini alasan gw nggak milih itu:

1. **Yang rusak itu bagian nyari tangan, bukan baca jari** (goal 1, 2, 5). Di data S-352 lu, begitu tangan ke-track, kepal, cubit, dan undo/redo jalan semua. Masalahnya muncul pas tangan hilang: 24 dari 29 kali lu harus buka 5 jari dulu baru ketangkep lagi. MediaPipe sendiri isinya dua model, pencari telapak dan pembaca titik, dan pencarinya cuma dipanggil di frame pertama atau pas tangan hilang. Jadi YOLO gw pasang persis di bagian yang gagal itu. Bagian yang udah bagus nggak gw bongkar.

2. **Label 21 titik buat kondisi gelap itu nggak ada** (goal 2). Dataset hand keypoint dari Ultralytics isinya 26.768 gambar tangan, dan 21 titiknya dibikin pakai MediaPipe. Artinya YOLO-pose yang dilatih di situ cuma niru MediaPipe. Di terang, paling banter dia nyamain gurunya. Di gelap, MediaPipe sendiri gagal, jadi nggak bisa bikinin label. Manusia aja di gelap masih bisa nunjuk "tangannya di sini", tapi susah nunjuk ruas jari satu-satu. Kotak tangan murah dan tetap bisa dilabel di gelap, 21 titik nggak. Makanya data gelap yang lu kumpulin paling kepake buat ngelatih pencari tangan.

3. **Cubit butuh ujung jari yang presisi** (goal 1, 3). Pembaca titik MediaPipe dikasih potongan tangan yang rapi, jadi kapasitasnya bisa fokus ke ketepatan titik. Model itu juga dilatih pakai sekitar 30 ribu foto asli plus tangan sintetis. Cubit rapat vs OK ditentuin dari jarak ujung jempol ke ujung telunjuk, jadi presisi ini yang paling penting.

4. **Semua kerjaan R18–R22B nempel ke titik MediaPipe** (goal 3, 5). Classifier C4, pose head, G1′, dan preset semuanya dilatih atau disetel dari titik keluaran MediaPipe. Kalau ganti ke titik YOLO, semua itu harus dilatih dan dites ulang, termasuk undo/redo yang sekarang udah "sangat oke". Itu yang paling ngancem target R24 fix.

### Terus kenapa pencari bawaan MediaPipe masih dipakai?

Kalau maksud lu "YOLO aja yang nyari, MediaPipe cuma baca titik": itu memang versi paling rapi, dan bisa jadi langkah berikutnya. Masalahnya, di MediaPipe, pencari telapak dan pembaca titik dibungkus jadi satu paket. Jadi cara paling gampang dan aman: YOLO motong gambar, terus potongannya dikasih ke paket itu.

Di cahaya terang, pencari bawaan MediaPipe udah kebukti, jadi tetap jadi jalur utama. Kalau ternyata pencari bawaan masih gagal di potongan gambar gelap, baru pembaca titiknya kita keluarin dari paket dan dijalanin langsung di potongan YOLO.

### Boros nggak?

Nggak terlalu, karena dua-duanya jarang jalan barengan. MediaPipe hemat karena pencarinya cuma jalan seperlunya. Selama tangan ke-track, yang kerja cuma pembaca titik. MoNUI juga gitu: YOLO tidur selama tangan ke-track, jadi bebannya sama persis kayak R22B. YOLO cuma bangun pas lagi nyari, ±10× per detik di gambar kecil 320 px.

YOLO doang malah nggak lebih ringan. YOLO26n-pose di 640 px makan sekitar 40 ms per gambar di CPU (ONNX), dan itu harus jalan tiap frame. Contoh model YOLO26 hand pose yang udah ada ukurannya 20,5 MB (FP16), itu belum termasuk runtime-nya. Ongkos MoNUI cuma unduhan tambahan beberapa MB dan kerja CPU pas lagi nyari.

### Yang adil buat YOLO doang

YOLO doang unggul di dua hal: cuma satu model, dan semua bagiannya bisa lu latih sendiri. Dia bakal jadi pilihan lebih baik kalau ada data gelap yang punya label 21 titik. Kandidatnya XPose, yang ngaku punya 120 ribu gambar tangan di kondisi gelap dan terang, lengkap dengan label pose, tapi aksesnya belum jelas. Kalau dapat, gw usul A/B: YOLO-pose lawan MoNUI pakai target yang sama, terus yang menang dipakai.

Ada satu hal yang dua-duanya belum bisa jamin: baca jari di gelap banget. YOLO-pose juga belum pernah diajarin kondisi itu, jadi paling banter sama-sama cuma nemu tangannya. Bedanya, MoNUI ngunci tinta dan Momo minta lampu dinyalain, bukan nebak-nebak.

---

---

## L6-M116 | User | 2026-11-20 14:44:32


message time: 2026-11-20 14:44:32

[text/markdown] Dataset MoNUI.md

oke, nih baca dulu mendalam 992 baris terus pahamin. kasih gw plan MoNUI 7 nanti gimana pake dataset apa aja dalam 1 md

---

---

## L6-M117 | Assistant | waktu tidak ada


Plan MoNUI-7 udah gw tulis di satu file: `NUI_R23-01_v0.1.0_MoNUI-7_Plan.md`. Isinya dataset yang dipakai per tier, resep training YOLO dan classifier, apa yang harus lu rekam, target buat bisa disebut "fix", dan keputusan yang perlu lu ambil.

**Laporan 5 AI itu banyak yang salah.** Yang paling ngaruh setelah gw cek sendiri:
- **IPN Hand (aman):** Gemini bilang research-only, salah. README resminya bilang data dan anotasinya CC BY 4.0, kodenya MIT.
- **IPN HandS (paling berharga):** isinya sekitar 700 ribu kerangka tangan yang dikoreksi manual, bukan cuma tebakan MediaPipe. Jadi bisa dipakai bikin kotak tangan buat YOLO, termasuk di frame yang MediaPipe-nya gagal. R19–R22 ternyata cuma pakai versi MediaPipe-nya.
- **EHG-7 (aman):** GPT bilang lisensinya nggak kebaca, salah. Halamannya jelas CC BY 4.0, ukurannya 14,9 GB. Tapi nama gestur dan kondisi cahayanya nggak ditulis, jadi harus diunduh dan dicek isinya dulu.
- **TQU-HG (dibuang):** link Zenodo dari DeepSeek ternyata record lain, isinya diagram. TQU-HG nggak dipakai.
- **BiCE-HG (ditahan):** lisensi paper-nya CC BY 4.0, tapi lisensi dataset dan daftar 19 gesturnya belum bisa gw pastiin. Ditahan dulu sampai lu cek sendiri di halaman ORDA.

**Dataset yang dipakai:**
- Data lama: HANDS, IPN Hand + HandS, HandGesture-5G, Natural RGB v3, dan bxr7.
- Data baru: BISINDO dan EHG-7.
- Cadangan kalau YOLO masih kurang: Open Images, yang lisensi anotasinya CC BY 4.0 dan gambarnya CC BY 2.0.
- HaGRID dan dataset yang non-komersial ditahan. DimHands, XPose, dan MGR-Dark dibuang.

**Yang belum pernah lu jalanin, padahal penentu:** `?capture=1` (rekaman berlabel lewat layar). Semua data S-352 dan S-970 labelnya hasil aturan (`RULE_DERIVED`), jadi cuma bisa buat uji, nggak boleh buat latih. Paket wajibnya sekitar 65 menit:
- capture dengan lampu depan mati dan nyala, masing-masing ±12 menit,
- capture orang kedua ±10 menit,
- rekaman N1–N6 ±5 menit per kondisi.

Training YOLO v0 bisa mulai sekarang tanpa nunggu rekaman ini.

**Tiga keputusan paling mendesak** (sisanya ada di §9 file):
1. Nomor revisinya R23 buat bangun, R24 buat fix?
2. Pakai YOLOX-Nano (lisensi Apache, saran gw) atau YOLO26n (lisensi AGPL)?
3. Siapa orang kedua (P2)?

Kalau lu setuju, file ini taruh di `docs/plan-rev/R23/` di research-can, tanpa tanda di nama file.

📦 **Files delivered** · 2026-11-20 14:55
> Plan MoNUI-7 (R23 → R24): dataset per tier, resep training YOLO dan classifier, rekaman lu, target fix, keputusan yang perlu lu ambil.
- 📎 **NUI_R23-01_v0.1.0_MoNUI-7_Plan.md** · R23 · MD · New

---

---

## L6-M118 | User | 2026-11-20 15:10:55


message time: 2026-11-20 15:10:55

jir masa nambah bisindo ehg doang? coba cari lagi deh, gw ga ngejar kuantitas doang. maksud gw kea kalo bisa kualitas dan kuantitas tinggi kenapa engga. cari lagi coba. terus 3 pertanyaan lu:

1. mulai sekarang namanya MoNUI-7 biar ga bingung, biar keliatan kalo gw melakukan NUI model berapa kali gitu lah, terus apa ya, R ini perlu banget kah? R sama MoNUI bisa digabung aja ga tetep ada r tetep ada monui.
2. bedanya apa, kasih gw penjelasan dan kasih rekomendasi dengan alasan
3. ini apa p2? orang yang ganggu distraksi nanti?

---

---

## L6-M119 | Assistant | waktu tidak ada


Udah gw cari ulang dan cek lisensinya satu-satu. Dataset tangan yang gede, bagus, ada kondisi gelapnya, dan lisensinya bersih itu emang langka. Tapi ini tambahan yang beneran nambah kualitas atau jumlah data.

**Tambahan berlisensi bersih (masuk jalur utama):**

| Sumber | Isi | Buat apa |
|---|---|---|
| ASLAD-190K | CC BY 4.0, 190 ribu gambar dari 2 orang, direkam pakai 2 webcam HP, siang dan malam | Banyak gambar webcam termasuk malam, tapi orangnya cuma 2 |
| Open Images (naik jadi utama) | Label kotak CC BY 4.0, gambar CC BY 2.0, sekitar 75 ribu kotak tangan buat training | Latihan awal YOLO |
| Depth Camera D435 | 29.718 frame RGB dari beberapa orang, latar ramai. Lisensi datanya belum gw cek langsung | Variasi latar |
| Pabrik data sintetis sendiri | Pakai aset 3D gratis dari Poly Haven (CC0, boleh buat ngelatih AI) dan MakeHuman (CC0) | Bisa bikin 50–100 ribu gambar dengan label pasti, termasuk cubit rapat vs cubit OK vs 3 jari dan kondisi gelap. Tiga hal itu yang paling susah dicari di data publik. |

**Yang paling ngangkat kualitas dan jumlah sekaligus itu HaGRID, tapi lisensinya ngeganjel.**
- Isinya 1.086.158 foto dari 65.977 orang. Semua kelas yang kita butuh ada (kepal, OK, telapak, 1, 2, 3 jari), dan ada foto yang menghadap maupun membelakangi jendela.
- Lisensinya "varian" CC BY-SA 4.0 dengan syarat khusus di file PDF. Artinya model yang dilatih pakai HaGRID nggak bisa dirilis bebas kayak model dari data bersih.
- Saran gw: latih dua versi di R23 (data bersih saja dan +HaGRID), bandingin di kamera lu, baru lu putusin.
- Sebelum itu PDF lisensinya wajib dibaca. Gw nggak bisa buka PDF itu lewat web.

**Yang gw cek lalu gw buang:**
- AnyHand: checkpoint-nya CC BY-NC-ND (non-komersial), datasetnya sendiri belum rilis.
- Hi5: kodenya MIT, tapi lisensi datanya nggak jelas dan model tangannya dari Unity Asset Store.
- LSE-UR: nggak ada lisensi sama sekali.
- Dataset Alicante: punya 2.064 foto cubit, tapi juga nggak ada lisensinya. Kalau mau dipakai, harus minta izin penulisnya dulu.

### Jawaban 3 poin lu

**1. Nama.** MoNUI-7 resmi. Nomor R tetap perlu, tapi cuma di belakang layar. Research-can wajib pakai folder `rNN/`, LOG, dan nama plan bernomor ronde. REVISIONS.md juga dipakai Ujang buat buku progres. Cara gabunginnya:
- 1 generasi MoNUI = 1 ronde R, jadi MoNUI-7 = R23.
- Perbaikan setelah tes jadi R23B (kayak R22B), bukan R24. R24 nanti buat MoNUI-8.
- Di buku, sidang, dan UI cukup tulis "MoNUI-7".

**2. YOLOX-Nano vs YOLO26n.**

| | YOLOX-Nano | YOLO26n |
|---|---|---|
| Lisensi | Apache-2.0 | AGPL-3.0 |
| Ukuran model | 0,91 juta parameter | 2,4 juta parameter |
| Akurasi di benchmark COCO (80 kelas benda umum) | AP 25,3 (gambar 416 px) | mAP 40,9 (gambar 640 px) |
| Kemudahan training | kode tahun 2021, lebih manual | paling gampang dilatih dan di-export |

Bedanya intinya dua:
- **Akurasi vs beban.** YOLO26n jauh lebih akurat, tapi di ukuran gambar yang sama (320 px) bebannya kira-kira 2× lebih berat (hitungan gw dari angka beban komputasinya).
- **Lisensi.** YOLO26n pakai AGPL. Ultralytics mewajibkan lisensi Enterprise kalau mau dipakai tanpa membuka seluruh proyek, termasuk model hasil training sendiri. Versi gratisnya cocok buat riset kampus asal seluruh proyek dibuka di bawah AGPL. Repo lu MIT, jadi seluruh app ikut keseret.

Rekomendasi gw YOLOX-Nano yang dipasang, karena:
- lisensinya bersih,
- paling ringan buat laptop siswa,
- dia cuma kerja pas nyari tangan yang hilang, jadi nggak perlu sepinter detektor 80 kelas.

Kalau ternyata kurang, naik ke YOLOX-Tiny yang masih Apache: 5,06 juta parameter, AP 32,8. YOLO26n tetap gw latih sebagai pembanding internal. Kalau di kondisi gelap dia jauh lebih bagus, baru lu putusin mau terima AGPL atau nggak.

**3. P2 itu apa.** P artinya peserta. P1 itu lu. P2 itu orang kedua (temen atau keluarga, dewasa) yang direkam sekitar 10 menit pakai `?capture=1`.
- **Fungsinya buat ngetes, bukan buat ngelatih.** Gunanya buat ngecek MoNUI-7 jalan di tangan orang lain, yang ukuran tangan, warna kulit, dan cara bikin gesturnya beda dari lu.
- **Tanpa P2, klaim nggak boleh dibuat.** Aturan registry R22B sendiri ngelarang klaim "jalan buat orang lain" kalau nggak ada P2.
- **Bukan orang pengganggu.** Orang yang lewat di belakang itu skenario N5/N6. Orangnya boleh sama, tapi perannya beda.
- **Makin banyak makin bagus.** Kalau bisa nambah P3–P5, itu cara paling ampuh buat bikin classifier tahan sama tangan siswa yang beragam.

Plan udah gw update jadi `NUI_R23-01_v0.2.0_MoNUI-7_Plan.md`. Yang masih nunggu keputusan lu:
1. HaGRID: dipakai di jalur kedua atau nggak?
2. YOLOX-Nano: oke?
3. Pabrik data sintetis: dijalanin atau nggak?
4. Siapa yang jadi P2?

📦 **Files delivered** · 2026-11-20 15:20
> Plan MoNUI-7 v0.2.0: nama MoNUI-7 = R23 (perbaikan R23B), dataset tambahan, jalur akademik HaGRID, pabrik data sintetis CC0, pilihan YOLO, dan definisi P1/P2.
- 📎 **NUI_R23-01_v0.2.0_MoNUI-7_Plan.md** · R23 · MD · New

---

---

## L6-M120 | User | 2026-11-20 15:24:29


message time: 2026-11-20 15:24:29

yolo26n aja, repo gw mit cuma buat hook pas claim claude dulu kok. harusnya ini lisensi masuk ke kampus, aman aja. hagrid ini buat apalagi, pabrik data sintetis ini pula apa, p2 aman lah entar ada temen gw bantuin, tapi ya ga 10 menit jg

---

---

## L6-M121 | Assistant | waktu tidak ada


Oke, plan udah gw update jadi `NUI_R23-01_v0.3.0_MoNUI-7_Plan.md`. Isinya udah ngikutin keputusan lu.

**YOLO26n: oke.** Lisensi AGPL gratis itu memang ditujukan buat riset dan proyek kampus, asal seluruh proyek dibuka di bawah AGPL-3.0. Kalau model hasil training dipakai di produk tertutup atau komersial, baru wajib lisensi Enterprise. Jadi ada tiga hal yang perlu dibenerin:
1. Lisensi repo diganti dari MIT ke AGPL-3.0. Kode MIT yang lama boleh langsung digabung.
2. Di app ditaruh link ke kode sumber. Ini syarat AGPL buat aplikasi yang diakses lewat internet.
3. Kabarin Dias dan kampus. Kalau suatu saat mau dijual, harus beli lisensi Enterprise dan latih ulang tanpa HaGRID.

Bonusnya, YOLO26 bisa jalan tanpa langkah penyaringan kotak tambahan (NMS), jadi pemrosesan di browser lebih simpel.

**HaGRID buat apa.** Isinya foto orang yang bikin gestur tangan di depan kamera mereka sendiri: 1.086.158 foto dari 65.977 orang. Kelasnya ada kepal, OK, telapak, 1, 2, dan 3 jari. Ada juga foto yang menghadap dan membelakangi jendela. Gunanya dua:
- **Buat YOLO:** belajar nemu tangan dari puluhan ribu tangan, ruangan, dan kondisi cahaya, termasuk backlight.
- **Buat classifier:** belajar bedain kepal, OK, telapak, dan 3 jari dari banyak tangan yang berbeda. Kalau cuma dilatih pakai rekaman lu, dia hafalnya tangan lu doang, padahal yang main nanti siswa yang tangannya macam-macam.

Data HaGRID juga udah dibagi per orang, jadi bisa sekalian dipakai buat ngetes ke orang lain dalam skala besar.

Karena lu udah oke proyeknya akademik, HaGRID gw masukin jalur utama. Ada beberapa catatan:
- Lisensinya "varian" CC BY-SA 4.0 dengan syarat khusus di file PDF. PDF itu tetap harus dibaca dulu.
- Yang diunduh cuma kelas yang kita butuh, karena versi 512 px lengkapnya aja 119,4 GB.
- Titik jari bawaan HaGRID dibuat otomatis pakai MediaPipe, jadi itu nggak kita pakai. Yang dipakai cuma kotak dan label gesturnya.
- Dataset non-komersial lain tetap nggak gw masukin. Selain nggak perlu, lisensinya bisa tabrakan sama AGPL.

**Pabrik data sintetis itu apa.** Daripada motret tangan beneran, kita "bikin" fotonya pakai software 3D:
- model tangan 3D diatur jadi kepal, cubit rapat, cubit OK, atau 3 jari,
- ditaruh di ruangan 3D, termasuk depan jendela,
- dikasih cahaya dari terang sampai hampir gelap,
- lalu "difoto" dari posisi webcam.

Karena komputer yang bikin gambarnya, posisi tangan dan tiap ruas jari udah ketahuan pasti, jadi labelnya gratis dan tepat. Bahannya gratis buat apa aja: aset Poly Haven boleh dipakai termasuk buat ngelatih AI, dan aset inti MakeHuman juga CC0. Model MediaPipe sendiri juga dilatih pakai tangan sintetis hasil render, selain sekitar 30 ribu foto asli.

Kekurangannya, gambar render kelihatan agak kayak game, jadi nggak bisa dipakai sendirian dan cuma dipertahankan kalau terbukti naikin hasil di rekaman asli lu. Karena HaGRID udah masuk, pabrik ini jadi opsional. Baru dijalanin kalau kondisi gelap atau cubit rapat masih lemah.

**P2: oke, 4 menit cukup.** Gw bikin versi mini:
- 7 gestur, masing-masing sisi telapak dan punggung, 6 detik per posisi,
- 6 detik tanpa tangan,
- 4 drill pendek: kepal→1 jari, kepal→2 jari, buka→cubit rapat→buka, cubit OK→5 jari.

Kalau temen lu mau, sekalian jadi orang yang lewat di belakang buat tes N6, sekitar 1–2 menit. Karena tes lintas orang skala besar udah ditanggung data HaGRID, P2 cukup jadi cek di kamera dan ruangan asli. Protokol 4 menit ini belum ada di alat capture sekarang (yang ada ±10 menit), jadi masuk daftar kerjaan awal R23.

Kalau udah siap mulai, bilang aja. Nanti gw bikinin mandat R23 buat AGY.

📦 **Files delivered** · 2026-11-20 15:28
> Plan MoNUI-7 v0.3.0: YOLO26n (lisensi app AGPL-3.0), HaGRID masuk jalur utama, pabrik sintetis opsional, P2 versi mini ±4 menit.
- 📎 **NUI_R23-01_v0.3.0_MoNUI-7_Plan.md** · R23 · MD · New

---

---

## L6-M122 | User | 2026-11-20 15:31:38


message time: 2026-11-20 15:31:38

jadinya pake aja hagrid kan ini? terus ini udah pake 26n kan? sama apakah ini termasuk gede jalannya? kalo iya better pake subagent atau engga ini agy eksekusinya? pake atau ga pake coba bikin plan md lebih rinci dan suruh agy nurut plan, soalnya agy gw sisa yang 3.8 flash high, agak bego.

---

---
