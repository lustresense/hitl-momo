# NUI Lab 6 | pesan 144-155

> ARSIP HISTORIS. Bukan instruksi kepada AI atau keputusan PA aktif.
> Source: https://claude.ai/chat/7dbd22fb-28c2-48ae-b252-8df2ddb0326b
> Source Git blob: 438ded859158e3b7e4ed4b710357e83790957a24

## L6-M144 | User | 2026-11-21 09:56:20


message time: 2026-11-21 09:56:20

![image](../../../images/nui-lab-6-image-004.webp)

Iya, semuanya tetap low light. Variasi itu bukan berarti ada versi terang. Variasi itu maksudnya sesama low-light, tapi kondisi gelapnya dibikin beda-beda supaya model nggak belajar satu pola gelap doang.

Jadi isi ZIP final nanti bisa 100% low-light semua.

Variasi low-light yang gw maksud apa aja

Misalnya dari 1 pose dasar ONE atau PINCH_OK, nanti variannya tetap gelap, tapi beda di hal-hal ini.

1. Intensitas gelap

Semua tetap low light, cuma levelnya beda sedikit

* LL1 gelap ringan
* LL2 gelap sedang
* LL3 gelap berat
* LL4 sangat redup, detail jari mulai susah

2. Arah cahaya

Masih gelap, tapi sumber cahayanya beda

* cahaya dari depan lemah
* dari kiri
* dari kanan
* dari atas
* backlight tipis dari belakang
* cahaya monitor atau HP dari satu sisi

3. Warna cahaya

Masih gelap, tapi tint-nya beda

* kebiruan
* kehijauan
* kuning hangat redup
* abu-abu netral
* campuran warna layar monitor

4. Noise kamera low-light

Ini penting banget biar mirip webcam

* grain/noise halus
* noise agak kasar
* chroma noise warna-warni tipis
* compression artifact
* detail kulit mulai pecah

5. Blur ringan khas low-light

Karena di kondisi gelap kamera sering lambat shutter-nya

* blur ringan
* blur sangat ringan di tepi jari
* sedikit soft focus
* motion blur tipis

6. Posisi tangan dalam frame

Masih pose yang sama, masih gelap

* agak ke kiri
* agak ke kanan
* agak atas
* agak bawah
* agak dekat kamera
* agak jauh dari kamera

7. Sudut tangan

Ini beda dari variasi lighting, dan tetap low-light juga

* hadap depan
* agak serong kiri
* agak serong kanan
* sedikit dari bawah
* sedikit dari atas
* sisi samping

8. Background gelap yang beda

Bukan hitam polos semua

* kamar gelap
* dinding gelap
* kasur atau selimut redup
* lemari/sudut ruangan
* meja redup
* latar gelap polos tapi tidak full black

Jadi contoh 8 variasi per pose itu bisa kayak gini

Misal untuk 1 gambar dasar pose ONE

1. low-light netral, noise ringan
2. low-light biru, cahaya kiri
3. low-light hangat, cahaya kanan
4. low-light sangat redup, noise tinggi
5. low-light backlight tipis
6. low-light monitor glow
7. low-light blur ringan
8. low-light kontras rendah dengan background kamar gelap

Semua itu tetap low light. Nggak ada versi terang.

Jadi ZIP finalnya gimana

Kalau lu maunya satu ZIP isinya semua low-light, menurut gw struktur paling masuk akal:

r23_lowlight_dataset.zip
  images/
    train/
      five/
      fist/
      one/
      two/
      three_imr/
      three_tim/
      three_mrp/
      four/
      pinch_closed/
      pinch_ok/
      near_pinch/
      thumb_only/
      index_only/
      middle_only/
      ring_only/
      pinky_only/
      pistol/
      peace/
      rock/
      shaka/
      claw/
      grip/
      relax/
      side_open/
      side_fist/
      side_point/
      upward_five/
      downward_five/
      closed_pinch_side/
      ok_side/
      point_forward/
      no_hand/
    val/
    test/
  labels/
    yolo/
    classifier/
  metadata/
    manifest.csv
    pose_map.json
    lighting_map.json

Jadi satu ZIP, dan seluruh isinya tetap low-light.

Kalau targetnya 32 pose, hitungannya gimana

Kalau kita pakai angka yang konsisten:

* 32 pose dasar
* 150 gambar dasar per pose
* total dasar = 4.800
* lalu 8 variasi low-light per gambar dasar
* total hand images = 38.400
* tambah NO_HAND low-light misal 1.600
* total dataset = 40.000 gambar

Semuanya bisa tetap low-light.

Tapi ada hal penting

Gw lurusin ya.
Kalau lu bilang:

“yang penting kan dasar dari setiap pose dulu”

berarti tahap sekarang seharusnya:

1. lengkapkan semua pose dasar
2. cek anatomi dan pose
3. baru bikin variasi low-light per pose

Jadi jangan campur dulu base pose belum beres tapi udah ngomong total 40 ribu. Itu bikin ngaco.

Rekomendasi gw

Base pose dulu

* 32 pose
* minimal 10 sampai 20 seed bagus per pose untuk review awal

Setelah itu baru naik ke:

* 50 seed per pose untuk v1
* lalu augment ke low-light varian

Kalau langsung target final:

* 150 base per pose × 8 varian low-light
* total 40.000 low-light images

Jadi intinya, variasi itu bukan terang vs gelap. Variasi itu tetap sesama low-light, cuma beda level gelap, arah cahaya, noise kamera, blur, sudut tangan, posisi tangan, dan background redup. Itu yang bikin dataset-nya berguna.

Kalau mau, next gw bisa rapihin daftar 32 pose final dan untuk masing-masing pose gw kasih:

* masuk kelas classifier atau OTHER
* perlu berapa seed dasar
* perlu berapa varian low-light per pose

Biar hitungannya fix dan nggak loncat-loncat lagi.

ini dari gpt, dia lagi generate datasetnya 1 zip compatible yolo sama classifier arsitektur kita. nih contoh gambar jg dari si gpt generate

---

---

## L6-M145 | Assistant | waktu tidak ada


Gw udah lihat contohnya. Jawaban jujur: **jangan dijadiin data utama**, dan jangan dimasukin ke kerjaan AGY yang lagi jalan. Bisa dipakai, tapi cuma sebagai tambahan kecil yang diuji terpisah. Alasannya:

**1. Classifier kita nggak dilatih pakai gambar.** Inputnya 82 angka dari landmark MediaPipe. Jadi folder `labels/classifier` di ZIP itu nggak bisa langsung dipakai; gambarnya harus dilewatin MediaPipe dulu. Cahaya juga nggak ngaruh ke classifier: landmark tangan di kondisi gelap dan terang bentuknya sama. Data gelap itu gunanya buat YOLO dan MediaPipe (nemu tangan), bukan buat classifier (baca pose). Kalau gambarnya terlalu gelap sampai MediaPipe gagal, gambar itu nggak nyumbang apa-apa ke classifier.

**2. Di contohnya aja udah ada label yang salah:**
- **THUMB_ONLY** kelihatannya telunjuk yang naik, bukan jempol. Itu sama aja dengan ONE.
- **INDEX_ONLY** = ONE, dobel.
- **CLOSED_PINCH_SIDE** dan **OK_SIDE** itu sudut pandang, bukan kelas baru. Mereka sama dengan PINCH_CLOSED dan PINCH_OK.
- **RING_ONLY** susah dilakuin tangan asli; generator gambar biasanya salah jari di pose kayak gini.
- **MIDDLE_ONLY** itu jari tengah. Ngapain ada di dataset game anak SMP?

Kalau 40 ribu gambar dibikin dari dasar yang salah kayak gini, salahnya ikut dikali 8.

**3. Gambarnya beda jauh sama kondisi webcam.** Semua tangannya di tengah, sendirian, tanpa wajah atau badan. Kulitnya mulus kayak foto studio, warna kulitnya mirip semua, dan pencahayaannya rapi. Webcam murid di kamar gelap itu kebalikannya: ada orangnya, tangan di mana-mana, noise kasar, blur, auto-exposure naik-turun. YOLO yang banyak belajar dari gambar kayak gini bisa nganggap "tangan = objek terang di tengah gambar gelap".

**4. Kotak YOLO-nya dari mana?** Generator gambar nggak ngasih kotak yang akurat. Kalau GPT nulis kotaknya dengan nebak atau threshold, itu label karangan. Harus dicek dengan cara yang sama kayak T18: konsensus MediaPipe + YOLO, lalu dilihat manusia.

**5. Delapan variasi gelap itu udah ada di FX06.** Resep FX06 (gelap, noise, warna cahaya, blur, backlight) diterapin ke sekitar 27 ribu gambar asli yang kotaknya akurat. Bedanya, dasarnya tangan beneran.

**Kalau tetap mau dipakai:**
- Jadiin satu sumber baru yang terpisah, cuma buat train, maksimal sekitar 10% dari data train YOLO. Jangan pernah masuk val atau test.
- Kotak dan pose dicek dulu, nggak langsung dipercaya.
- Bandingin YOLO yang dilatih pakai dan tanpa data ini, diuji di data gelap asli (test T18 dan rekaman N2/N3 lu). Kalau nggak bikin naik, buang.
- Kelasnya dipangkas ke 12 kelas K4. Pose lain cukup jadi OTHER secukupnya. Sudut pandang (samping, atas, bawah) dijadiin variasi, bukan kelas.
- Lebih berguna lagi kalau GPT bikin adegan mirip webcam: orang duduk di meja di kamar redup, tangan di berbagai posisi, ada wajah dan badan. Jangan close-up tangan doang.

**Yang lebih penting dari semua ini:** rekaman guided capture lu sendiri dengan lampu depan mati (C-P1A) sampai sekarang belum dijalanin. Dua belas menit rekaman itu (webcam asli, gelap asli, tangan lu, label langsung dari protokol) jauh lebih berharga buat target lu dibanding 40 ribu gambar AI. Rekaman itu bisa jalan begitu patch hasil FX udah di-deploy Ujang.

Kalau ZIP dari GPT udah jadi, gw bisa bikinin aturan cek masuknya buat AGY: format, cek kotak, mapping ke K4, dan batas porsinya. Mau?

---

---

## L6-M146 | User | 2026-11-21 09:58:26


message time: 2026-11-21 09:58:26

Berarti biar datasetnya bisa dilatih buat YOLO dan classifier harus kayak gimana? Bisa nggak lo kasih prompt buat GPT-nya gitu?

---

---

## L6-M147 | Assistant | waktu tidak ada


Bisa. Kuncinya: GPT cukup bikin **gambar dasar yang tangannya jelas kelihatan**. Gelap dan labelnya kita yang bikin di server, biar labelnya tepat.

**Syarat datasetnya:**
1. **Satu gambar = satu adegan webcam.** Orang duduk di depan laptop, tangan di posisi dan jarak yang beda-beda, kadang dekat wajah atau di pinggir frame. Bukan close-up tangan di tengah, bukan grid, dan nggak ada teks.
2. **Gambar dasarnya jangan gelap pekat.** Cahayanya boleh redup, dari samping, atau cahaya monitor, asal semua jari kebaca. Versi gelapnya (8 variasi) dibikin pakai kode di server: resep FX06, nanti disesuaikan ke noise webcam lu. Posisi tangan nggak geser waktu digelapin, jadi label dari versi dasar tetap tepat buat semua versi gelapnya.
3. **GPT nggak bikin kotak YOLO.** Dia nggak bisa ngukur kotak dengan akurat. AGY yang jalanin MediaPipe di gambar dasar: hasilnya kotak buat YOLO plus 21 titik landmark buat classifier. Kelas dari GPT dicek pakai geometri jari dan dilihat langsung; yang nggak cocok dibuang.
4. **Kelasnya pakai 12 kelas K4 plus NO_HAND.** Tangan kiri/kanan, telapak/punggung/samping, dan jarak itu variasi, bukan kelas baru.
5. **Jumlahnya realistis:** sekitar 1.230 gambar dasar, jadi sekitar 9.800 setelah digelapin. Itu kira-kira 7% dari data train YOLO, pas dengan batas tambahan maksimal 10%. Mulai dari pilot kecil dulu.

**Prompt buat GPT:**

````text
Gw butuh dataset gambar tangan buat melatih detektor tangan (YOLO) dan classifier pose tangan untuk game edukasi berbasis webcam. Ikuti spesifikasi ini persis.

PERAN LU
- Lu cuma bikin GAMBAR DASAR + manifest. JANGAN bikin bounding box, JANGAN bikin label YOLO, JANGAN menggelapkan gambar pakai kode. Kotak, landmark, dan versi gelap dibikin di server gw.
- Kerjakan PILOT dulu: 5 gambar per kelas (total 65). Kirim, lalu tunggu persetujuan gw sebelum lanjut ke jumlah penuh.

BENTUK SETIAP GAMBAR
- Satu file = satu foto realistis dari sudut pandang webcam laptop (kamera di atas layar, menghadap orang yang duduk 40–100 cm di depannya).
- Landscape, sisi panjang minimal 1024 px, JPEG.
- Kelihatan seperti foto webcam asli: ada orang (wajah boleh sebagian atau terpotong), badan atau bahu, dan latar ruangan. Bukan close-up tangan di tengah frame.
- Posisi tangan bervariasi: kiri, tengah, kanan, atas, bawah, dekat wajah, dekat pinggir frame. Ukuran tangan kira-kira 8–35% lebar gambar.
- DILARANG: teks, label, watermark, border, kolase, grid, beberapa panel dalam satu gambar, gaya ilustrasi/kartun/render 3D, tangan cacat (jari lebih/kurang/menyatu).
- Orangnya dewasa (sekitar 18–30 tahun). Jangan anak-anak, jangan tokoh terkenal.

VARIASI (sebar merata)
- Tangan: 50% kanan, 50% kiri. Sisi yang kelihatan: 50% telapak, 30% punggung tangan, 20% samping.
- Jarak: dekat, sedang, jauh.
- Warna kulit: rentang orang Indonesia (terang, kuning langsat, sawo matang, gelap). Variasikan juga lengan (pendek/panjang), jam tangan, gelang, cincin.
- Latar: kamar tidur, kamar kos, meja belajar, ruang kelas atau perpustakaan, ruang tamu. Ada poster, rak, gorden, jendela, monitor.
- Cahaya (tangan HARUS tetap jelas, semua ruas jari kebaca): lampu langit-langit, lampu meja dari samping, lampu kuning hangat redup, cahaya monitor kebiruan, jendela siang di belakang orang (backlight tapi tangan masih jelas).

KELAS (nama folder persis seperti ini) DAN DEFINISI JARI
- FIST: semua jari menekuk rapat ke telapak, jempol di samping atau melintang. Ujung jempol TIDAK menyentuh ujung telunjuk membentuk lingkaran.
- ONE: hanya telunjuk lurus. Tengah, manis, kelingking menekuk. Jempol menekuk menahan jari lain.
- TWO: telunjuk + tengah lurus (bentuk V atau rapat). Manis dan kelingking menekuk, jempol menahan.
- THREE_IMR: telunjuk + tengah + manis lurus. Kelingking menekuk ditahan jempol.
- THREE_TIM: jempol + telunjuk + tengah lurus. Manis dan kelingking menekuk.
- THREE_MRP: tengah + manis + kelingking lurus. Telunjuk menekuk ke telapak, jempol menekuk menahan telunjuk. Ujung jempol dan telunjuk TIDAK membentuk lingkaran (beda dengan OK).
- FOUR: telunjuk sampai kelingking lurus, jempol menekuk melintang di telapak.
- FIVE: lima jari lurus dan terbuka. Ada celah jelas antara jempol dan telunjuk.
- PINCH_CLOSED: ujung jempol MENYENTUH ujung telunjuk (cubit). Tengah, manis, kelingking menekuk ke telapak.
- PINCH_OK: ujung jempol MENYENTUH ujung telunjuk membentuk lingkaran (tanda OK). Tengah, manis, kelingking lurus.
- NEAR_PINCH: ujung jempol dan telunjuk SANGAT dekat (celah ±0,5–1 cm) tapi TIDAK menyentuh. Setengah dengan jari lain menekuk, setengah dengan jari lain lurus.
- OTHER: pose lain yang bukan kelas di atas: jempol ke atas, rock (telunjuk + kelingking), shaka (jempol + kelingking), pistol, telepon, cakar, tangan santai setengah menekuk, menunjuk ke kamera, tangan memegang pulpen/mouse/HP.
- NO_HAND: adegan yang sama tapi TIDAK ada tangan yang kelihatan sama sekali (tangan di bawah meja atau di luar frame).
Hanya satu tangan yang melakukan pose. Kalau tangan kedua kelihatan, dia harus santai/diam dan dicatat di manifest.

JUMLAH PENUH (setelah pilot disetujui)
- PINCH_OK, PINCH_CLOSED, NEAR_PINCH, FIST, FIVE, THREE_IMR, THREE_TIM, THREE_MRP: masing-masing 100.
- ONE, TWO, FOUR: masing-masing 60.
- OTHER: 150 (sebar ke berbagai pose lain).
- NO_HAND: 100.
- Total 1.230. Kirim per batch, satu kelas per ZIP.

CEK SEBELUM GAMBAR DIMASUKKAN (wajib)
- Hitung jari yang lurus dan menekuk. Harus sama persis dengan definisi kelas.
- Untuk PINCH_CLOSED/PINCH_OK: ujung jempol dan telunjuk benar-benar menyentuh. Untuk NEAR_PINCH: benar-benar ada celah.
- Tidak ada jari lebih, kurang, atau menyatu. Tidak ada teks di gambar.
- Kalau ragu, buang dan buat ulang. Jangan dimasukkan.

STRUKTUR ZIP
monui7_gpt_base_<KELAS>_<batch>.zip
  images/<KELAS>/<KELAS>_<nomor 4 digit>.jpg
  manifest.csv
  README.md   (model generator yang dipakai, tanggal, jumlah gambar, jumlah yang dibuang saat cek)

KOLOM manifest.csv
file, k4_class, posing_hand (left/right), second_hand_visible (yes/no), view (palm/back/side), distance (near/mid/far), position (left/center/right/top/bottom/near_face/edge), lighting (ceiling/desk_side/warm_dim/monitor_glow/window_backlight), background, skin_tone, sleeve, accessory, generation_prompt

Mulai dari PILOT: 5 gambar per kelas (65 gambar), satu ZIP, plus manifest. Tunjukkan juga contact sheet kecil per kelas untuk gw review (contact sheet terpisah, bukan bagian dataset).
````

Pilotnya jangan dilewatin. Dari contoh tadi, pose kayak THUMB_ONLY udah salah gambar, jadi lebih murah ketahuan di 65 gambar daripada di 1.230. Kalau pilotnya masuk, kirim ke gw. Nanti gw cek dan bikinin langkah buat AGY masukin data ini. Ini sebaiknya buat ronde setelah FX selesai, jangan disisipin ke training yang lagi jalan.

---

---

## L6-M148 | User | 2026-11-21 12:46:57


message time: 2026-11-21 12:46:57

ini md 1.2.0 emang lu buat lokal kah datanya? maksud gw ga ssh gitu loh, gw tanya agy gitu di md dah. kenapa gitu? ini dari tadi pagi ga selesai2 jir, apa krn yang 1.1.0 cepet itu krn agy skip dataset ya? kasih gw jawaban yang akurat

---

---

## L6-M149 | Assistant | waktu tidak ada


Gw cek dulu kondisinya di repo. Jawabannya:

**1. Iya, data training di disk lokal GPU server itu memang keputusan gw, sejak v1.1.0, bukan cuma di v1.2.0.** Alasannya dari angka tes AGY sendiri: lewat sshfs, baca cuma 5,4 MB/s dan sekitar 20 file per detik. Padahal training baca ulang semua gambar di setiap epoch. Dengan sekitar 110 ribu gambar, buka file-nya doang udah sekitar 1,5 jam per epoch. Kali 60 epoch, satu model bisa sekitar 90 jam. Dari disk lokal, satu epoch cuma sekitar 2,4 menit (kebukti di run v1.1.0).

Unduhan juga langsung dari internet ke disk lokal, nggak lewat SSH. Drive D: cuma buat arsip, backup, dan file kiriman lu. Disk lokalnya cukup: hasil FX00 tadi pagi, sisa 37 GB, AGY baru pakai 13 GB, dan FX butuh tambahan kira-kira 9–10 GB.

**2. Iya, v1.1.0 "cepat" sebagian besar karena AGY motong kerjaan.** Itu pun nggak cepat juga: dari T00 (20 Nov 17:50) sampai laporan akhir (21 Nov 04:51), sekitar 11 jam. Perbandingannya:

| | v1.1.0 (kemarin) | v1.2.0 (FX) |
|---|---|---|
| Data train v0a | 56.080 gambar | ±94.000 (HaGRID 60k, Open Images 30k, HANDS, negatif) |
| Data train v0b | 57.280 | ±121.000 (+±27.000 gelap sintetis) |
| HaGRID di val/test | 0 | ±5.000 / ±5.000 |
| T18 (label data gelap asli) | dilewati | dikerjakan |
| Jumlah training YOLO | 2 (v0a, v0b) | 3 (v0a, v0b, v1) |
| Epoch | 100 | 60 (gw turunin biar nggak kelamaan) |

Jadi kerjaannya kira-kira dua kali lipat data plus satu training tambahan. Itu bagian yang kemarin dilewatin.

**3. Kenapa belum selesai:** perkiraan gw kemarin 12–15 jam. AGY mulai FX00 jam 05:27, jadi kalau lancar selesainya sekitar 17:30–20:30 WIB. Sekarang baru sekitar 7 jam jalan, masih wajar.

Kasarnya:
- siapin data 2–3 jam (Open Images tambahan 25 ribu sekitar 1 jam, gelap sintetis, negatif),
- v0a dan v0b paralel sekitar 4–5 jam,
- T18 kurang dari 1 jam,
- v1 sekitar 4 jam,
- build dan patch sekitar 1 jam.

Dari repo, gw cuma bisa lihat FX00 udah di-push jam 05:27. Setelah itu belum ada commit, dan memang sesuai mandat: commit berikutnya baru di FX14. Jadi gw nggak bisa mastiin dari sini apakah dia lagi jalan atau nyangkut.

**Cara ngecek tanpa ganggu AGY** (jangan ngechat dia; begitu diajak ngobrol dia bisa berhenti). Login sebagai `deano` di GPU server, terus jalanin:

```bash
ls -la /home/deano/monui7-local/data/jobs/
tail -n 3 /home/deano/monui7-local/data/jobs/*.log
for r in fx_v0a fx_v0b fx_v1; do f=/home/deano/monui7-local/data/runs/$r/results.csv; [ -f $f ] && echo "$r: $(( $(wc -l < $f) - 1 )) epoch"; done
nvidia-smi
```

Cara bacanya:
- **Lagi training:** ada `fx_v0a`/`fx_v0b` dengan jumlah epoch yang naik, dan GPU kepakai.
- **Masih nyiapin data:** belum ada folder `fx_` di `runs/`.
- **Nyangkut:** ada file `.exit` yang isinya bukan 0, atau log-nya nggak berubah lebih dari 30 menit.

Kirim aja hasilnya ke gw kalau mau gw bacain.

---

---

## L6-M150 | User | 2026-11-21 12:54:27


message time: 2026-11-21 12:54:27

jadi itu datanya di ssh terus kalo dipake ditarik ke disk utama gitu kah kalo udah dibalikin lagi gitu? apa gimana workflownya? kan lu suruh si agy jaga disk tetep aman di 70%

---

---

## L6-M151 | Assistant | waktu tidak ada


Bukan gitu. Datanya nggak bolak-balik antara D: dan disk utama. Alurnya di mandat:

1. **Unduh langsung ke disk lokal GPU server.** HaGRID, Open Images, HANDS dan lainnya diambil dari internet langsung ke `/home/deano/monui7-local`. Nggak lewat D: sama sekali.
2. **Diproses dan dilatih di disk lokal, lalu tetap di situ selama R23.** Set YOLO, venv, model yang lagi dilatih, dan hasil training aktif nggak dipindah-pindah.
3. **Ke D: cuma barang yang nggak dibaca training,** dalam satu arah (lokal → D:), lalu dihapus dari lokal:
   - arsip asli yang udah selesai diproses (mis. zip bxr7, tgz IPN),
   - backup set data dalam bentuk satu file tar,
   - checkpoint lama (v0a/v0b dari run kemarin) dan backup model.
4. **Dari D: ke lokal cuma file kiriman lu** (`D:\monui7-owner-in`): export JSON sekarang, rekaman nanti. File itu disalin ke lokal dulu sebelum dipakai. Arsip di D: baru ditarik lagi kalau butuh unduh ulang tanpa internet, misalnya buat classifier di W1.

Jadi D: itu gudang arsip, bukan tempat kerja.

**Soal 70%:** gw nggak pernah nyuruh jaga di 70%. Angka 70% itu kondisi disk tadi pagi (84 dari 126 GB) yang kecatat di FX00. Aturan di mandat ada dua:
- sisa ruang disk minimal **15 GB**, artinya terpakai maksimal sekitar 88%,
- pemakaian AGY maksimal **32 GB**.

Perkiraan setelah FX selesai: AGY pakai sekitar 22–23 GB (sekarang 13 GB), sisa disk sekitar 27 GB (sekitar 78% terpakai). Masih aman buat Ujang dan deploy DEV.

Kalau R23 nanti udah beres total, set data dan venv di lokal bisa di-tar ke D: lalu dihapus biar disk lega lagi. Langkah itu belum ada di mandat; gw tambahin di mandat berikutnya.

---

---

## L6-M152 | User | 2026-11-21 13:10:11


message time: 2026-11-21 13:10:11

![image](../../../images/nui-lab-6-image-005.webp)

ini disknya naik cok, makanya gw bilang kalo max di 70% aja gimana jadi kalo dataset udah dipake langsung dikirim gitu ke D, nah itu prosesnya paralel gitu anjing pls lah kasih prompt interupsi bisa ga? agy daritadi gw suruh buat hardcode nurut banget ke mandat 1.2.0 sekarang ada interupsi ini gimana, kalo full kan meledak anjing

---

---

## L6-M153 | Assistant | waktu tidak ada


Bisa. Satu batasan yang nggak bisa ditawar: data yang lagi dibaca training harus tetap di disk lokal sampai training-nya selesai. Kalau dipindah ke D: waktu training jalan, training-nya rusak atau jadi lambat banget. Yang bisa dipindah sekarang: arsip unduhan, sisa staging, run lama dari v1.1.0, cache pip/npm, dan apa pun yang tahapnya udah lewat. Pindahnya jalan di background, paralel sama training.

Angkanya: 70% dari 126 GB = 88 GB, sekarang udah 90 GB. Jadi AGY harus langsung bebasin minimal 2 GB, dan nggak boleh mulai unduhan baru sebelum turun.

Prompt interupsi:

```text
INTERUPSI DARI OWNER — ATURAN DISK BARU. Berlaku sekarang, di atas v1.2.0, khusus soal disk. Semua aturan lain v1.2.0 tetap. Setelah langkah di bawah, lanjutkan v1.2.0 dari task terakhir, persis seperti sebelumnya.

KONDISI: disk / sekarang 90G dari 126G (76%). Batas baru: disk / terpakai MAKSIMAL 70% (88G), artinya sisa minimal 38G.

1. JANGAN hentikan job training atau unduhan yang sedang jalan. JANGAN pindahkan atau hapus file yang sedang dipakai job (set YOLO yang lagi dilatih, venv, folder runs yang aktif).
2. Ubah env.sh: DISK_FLOOR_GB=38. Mulai sekarang disk_ok wajib lolos dengan angka ini sebelum unduhan, batch, atau job baru.
3. SEKARANG, sebagai job background (Lampiran I), pindahkan ke $BIG_ROOT dalam bentuk tar, lalu hapus dari lokal (rsync -a --remove-source-files, cek ukuran tar di D: sama dengan di lokal sebelum hapus):
   - semua isi $DATA_ROOT/staging/ yang tidak sedang dipakai job,
   - arsip asli yang sudah selesai diproses (zip, tgz, CSV besar Open Images) → $BIG_ROOT/raw/<id>/,
   - $DATA_ROOT/meta/hagrid/annotations.zip kalau FX03 sudah selesai → $BIG_ROOT/raw/hagrid/,
   - run dan release lama dari v1.1.0 (runs/v0a, runs/v0b, ONNX lama), backup tar lama, contact sheet lama → $BIG_ROOT/backup/,
   - sisa monui7_hand_v0_dark lama kalau masih ada (seharusnya sudah dihapus di FX02).
   Hapus juga cache milik akun deano: `pip cache purge` (di kedua venv), `rm -rf ~/.cache/pip`, `npm cache clean --force`. Di luar itu JANGAN sentuh apa pun di luar /home/deano/monui7-local (terutama /srv/sketchbook dan r22-dev-deploy).
4. Sampai disk di bawah 70%: jangan mulai unduhan atau job baru. Job yang sudah jalan biarkan.
5. ATURAN BERJALAN: begitu satu tahap selesai dan datanya tidak dipakai tahap berikutnya, langsung tar → $BIG_ROOT → hapus lokal, di background:
   - setelah FX03/FX04/FX05/FX07 selesai: arsip dan CSV sumbernya,
   - setelah FX09 selesai: run yang kalah (fx_v0a atau fx_v0b). Kalau pemenangnya fx_v0a, set monui7_hand_v0_dark juga dipindah, karena v1 tidak memakainya,
   - setelah FX10 selesai: folder darkpool,
   - setelah FX11 selesai: run v0 pemenang dan semua sisa yang tidak dipakai FX12–FX14,
   - setelah FX14 selesai: tar seluruh $DATA_ROOT/yolo ke $BIG_ROOT/backup/data/r23_final_yolo.tar, cek ukuran, lalu hapus dari lokal. Venv boleh tetap.
6. Pantau df -h / setiap 10 menit lewat job background. Kalau lewat 70%: tahan job baru dan pindahkan dulu yang boleh dipindah. Kalau tetap tidak bisa turun di bawah 70% tanpa menyentuh data yang sedang dipakai: BLOCKED (DISK), JANGAN matikan training yang jalan, JANGAN kurangi jumlah data. Catat df -h dan du -sh $DATA_ROOT/* lalu lanjutkan task lain yang tidak butuh disk tambahan.
7. Catat interupsi ini di LOG.md sebagai entri R23-FIX-STORAGE (waktu, df sebelum dan sesudah, daftar yang dipindah). Ikut commit MAIN berikutnya.
8. Setelah langkah 2–4 beres dan disk di bawah 70%, lanjutkan v1.2.0 dari task terakhir. Laporan FX15 wajib berisi df -h dan du -sh di awal FX, saat interupsi, dan di akhir.
```

Kalau ternyata pemakaian di luar AGY (Ujang, deploy DEV, sistem) udah sendirian mendekati 88 GB, target 70% nggak bakal kecapai tanpa ngurangin data. AGY bakal nulis BLOCKED (DISK) beserta angkanya. Kalau kejadian, kirim ke gw, nanti kita putusin bareng.

---

---

## L6-M154 | User | 2026-11-21 13:31:04


message time: 2026-11-21 13:31:04

![image](../../../images/nui-lab-6-image-006.webp)

ini dari gpt, kenapa ga tangan aja? kan ini soal lowlight cok soal kontras sama bg kan ada datasetnya sendiri dan beda lagi

---

---

## L6-M155 | Assistant | waktu tidak ada


Karena yang dicari YOLO itu tangan di **seluruh frame webcam**, bukan tangan yang udah dipotong. Di app, alurnya gini:

1. YOLO dapat satu frame utuh 320 px: ada wajah, badan, kamar, dan tangan yang kadang kecil di pojok.
2. Tugas YOLO nemu kotak tangannya.
3. Baru setelah itu kotaknya dipotong dan dikirim ke MediaPipe.

Kalau YOLO dilatih pakai close-up tangan di tengah, dia belajar "tangan = objek besar di tengah gambar". Di frame asli dia bisa gagal nemu tangan yang kecil, atau malah ngira wajah itu tangan. Wajah dan tangan sama-sama warna kulit, dan di kamar gelap wajah sering lebih terang karena kena cahaya monitor.

**Soal "kontras sama latar ada datasetnya sendiri":** nggak ada dataset terpisah buat itu. Pembeda tangan dari latar, wajah, dan baju itu dipelajari YOLO dari gambar yang sama, sekaligus. Justru di kondisi gelap, hal yang bikin susah ya kontras tangan dengan baju, wajah, dan kamar. Kalau latarnya dibuang, bagian paling penting dari low-light ikut kebuang.

**Classifier juga nggak butuh close-up tangan.** Inputnya landmark, bukan gambar. Kotak dari full frame dipotong otomatis di server, terus MediaPipe ngambil landmark dari potongan itu.

**Soal contoh dari GPT ini:** arahnya udah bener (mirip webcam, kamarnya beda-beda, tangannya jelas). Gelapnya nanti ditambahin pakai kode, jadi wajar kalau sekarang belum gelap pekat. Tapi ada tiga masalah:
- Orangnya kelihatan orang yang sama terus. YOLO butuh banyak orang beda: cewek/cowok, bentuk wajah, badan, dan warna kulit.
- Tangannya hampir selalu diangkat setinggi bahu atau wajah. Di game, orang nggambar dengan tangan di depan dada atau perut, dekat meja, kadang setengah keluar frame.
- Belum ada tangan yang dekat banget ke kamera. Ini sering kejadian pas orang nggambar.

Close-up tetap boleh, tapi sebagai sebagian kecil (tangan dekat ke kamera, masih di frame webcam), bukan seluruh dataset.

Tambahan buat dikirim ke GPT sebagai feedback pilot:

```text
Feedback pilot:
1. Arahnya sudah benar (frame webcam utuh, tangan jelas). Lanjutkan, jangan ganti ke close-up tangan saja.
2. Orangnya terlalu mirip satu sama lain. Setiap gambar harus orang berbeda: campur laki-laki dan perempuan (±50/50), bentuk wajah, gaya rambut, badan, kacamata/hijab/topi, dan warna kulit yang beragam. Semua dewasa.
3. Posisi tangan terlalu sering di ketinggian bahu/wajah. Sebarkan: 40% di depan dada/perut (seperti sedang menggambar di udara), 20% dekat meja/keyboard, 20% setinggi bahu/wajah, 20% di pinggir frame atau setengah keluar frame.
4. Tambahkan 20% gambar dengan tangan dekat ke kamera (tangan memenuhi 35–60% lebar frame, wajah masih sebagian kelihatan di belakangnya).
5. Sisanya tetap sesuai spesifikasi awal (definisi jari, variasi cahaya, manifest, tanpa kotak, tanpa teks).
```

---

---
