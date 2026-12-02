# Catatan Revisi Sidang Progres (2 Desember 2026)

Pemilik: CAN. Status bukti: STATIC_ONLY (dicek terhadap source, belum ada uji webcam fisik). Transkrip: `2026-12-02_transkrip-sidang-progres.md` di folder yang sama. Tugas turunan dicatat di `contexts/can/REVISIONS.md` bagian R-SP.

Sumber: transkrip sidang progres 2 Desember 2026, dicocokkan dengan source main commit `901e3c9` (26 November 2026).

## 1. Revisi yang diminta penguji

| No | Penguji | Permintaan | Bentuk di buku |
|---|---|---|---|
| 1 | Penguji 1 | Hasil perhitungan performa dan akurasi gestur (benchmark) | Subbab baru di 4.6 (hasil) dan 4.7 (analisis), dengan tabel dan grafik |
| 2 | Penguji 2 | Foto asli setup pengujian, bukan ilustrasi | Ganti Gambar 4.6 dengan foto posisi pengguna, laptop berkamera, dan sumber cahaya |
| 3 | Penguji 2 | Data hasil uji dan tingkat keberhasilan | Tabel tingkat keberhasilan per tugas, per tingkat interaksi, per kondisi cahaya |

Catatan penting: di sidang disebutkan bahwa pengujian "sudah dilakukan" dan benchmark "belum dimasukkan". Data yang ada di repo saat ini adalah uji otomatis (163/163 komponen, 42/42 alur, 19/19 end-to-end dengan model asli). Belum ada data uji kamera nyata di aplikasi akhir. Jadi data untuk revisi 1 dan 3 harus benar-benar dikumpulkan sekarang, bukan disusun dari perkiraan.

## 2. Pernyataan di sidang yang perlu diselaraskan dengan repo

1. **YOLO dikatakan aktif untuk cahaya redup dan tangan hilang.** Di repo main, YOLO hanya jalan bila `NEXT_PUBLIC_MONUI_YOLO=1`, dan berkas model ONNX tidak ada di `public/models`. Artinya di build main YOLO mati. Pilihannya: (a) aktifkan YOLO di build uji, ukur manfaatnya di benchmark (lihat bagian 3), lalu tulis apa adanya; atau (b) tulis di buku bahwa YOLO ada di kode tetapi mati secara bawaan. Penanganan cahaya redup yang aktif adalah penerang otomatis (HF3), bukan YOLO.
2. **"Rancangan awal punya tiga tingkat interaksi."** Ini salah ucap. Yang benar: rancangan awal punya 12 varian gestur dalam 8 jenis, lalu disederhanakan menjadi satu cubit dalam tiga tingkat.
3. **"Menggambar dengan cubit gaya OK karena cubit biasa sulit terdeteksi."** Pastikan buku menjelaskan bentuk cubit yang sama dengan yang dipakai di aplikasi, beserta alasannya.
4. **"Thinman baru bisa jalan setelah jembatan terbentuk penuh."** Di repo, runtime gameplay menghitung segmen yang bisa dipijak. Bila tidak ada pijakan atau benda berperilaku bahaya, Thinman jatuh dan level gagal. Tulis di buku sesuai perilaku ini.
5. **Istilah "dream loader".** Ini komponen `DreamLoader` di repo: layar muat yang menyiapkan MediaPipe (cold start) dan tempat memasukkan nama. Belum disebut di buku. Masukkan ke alur layar (Gambar 4.17) beserta alasannya: memulai MediaPipe bersamaan dengan kamera terasa lag, jadi dipindah ke layar muat.

## 3. Rancangan benchmark gestur

Tujuan: menjawab revisi 1 dan 3 dengan angka yang benar-benar diukur.

**Kondisi**
- Cahaya: normal (lampu ruangan), redup, dan cahaya dari belakang. Catat nilai lux bila ada aplikasi pengukur cahaya.
- Jarak tangan ke kamera: sekitar 50 dan 80 sentimeter.
- Perangkat: laptop penulis dengan kamera bawaan. Catat resolusi kamera, prosesor, dan peramban di Tabel 4.1.
- Peserta: minimal penulis sendiri. Lebih kuat bila ditambah beberapa orang lain, dengan izin dan tanpa merekam wajah.

**Metrik dan cara ukur**

| Metrik | Cara ukur | Hasil yang dilaporkan |
|---|---|---|
| Kinerja pelacak | Telemetri worker: waktu proses per bingkai dan fps | Median dan p95 (ms), fps rata-rata |
| Akurasi cubit | N percobaan cubit-tahan per kondisi; hitung yang terdeteksi benar | Persen deteksi benar |
| Pemicu tidak sengaja | Tangan diam di area kamera selama 60 detik; tangan kedua masuk dari samping | Jumlah aksi yang terpicu (target 0) |
| Akurasi zona (tingkat 2) | N percobaan memilih zona yang diminta | Persen zona benar, waktu sampai cincin penuh |
| Akurasi kursor (tingkat 3) | N percobaan mengenai target kecil | Persen kena, waktu rata-rata, jumlah batal |
| Getar kursor | Tangan diam 10 detik, catat posisi kursor | Simpangan baku dalam piksel, sebelum dan sesudah smoothing |
| Pelacakan di cahaya redup | Persen bingkai dengan tangan terdeteksi, penerang mati dan menyala | Persen bingkai terlacak |
| Pemulihan tangan hilang | Tangan keluar lalu masuk lagi; waktu sampai terlacak kembali, YOLO mati dan menyala | Waktu pemulihan (ms) |

Saran jumlah percobaan: 20 per kondisi per metrik, supaya persentase punya arti.

**Bukti**
- Simpan log mentah (CSV) dari tiap sesi.
- Foto setup untuk revisi 2 diambil pada sesi yang sama.
- Jangan pakai angka 98,6 persen dari percobaan MoNUI sebelumnya, karena labelnya dibuat oleh model itu sendiri.

## 4. Yang berjalan baik di sidang

- Pembagian peran dengan rekan penulis dijawab konsisten: NUI, desain visual, cerita, maskot, dan UX adalah bagian penulis; dasbor dan model adalah bagian rekan penulis.
- Pengukuran literasi AI dijawab lewat pola keputusan Top-3 yang tercatat ke dasbor.
- Interaksi penuh tanpa keyboard setelah kamera menyala, kecuali saat memasukkan nama di awal.
