# NUI Task Bench (`/nui-lab/tasks`) — Handoff

- **Tanggal:** 2026-12-02 WIB
- **Pemilik:** CAN (NUI). Tidak menyentuh backend, kontrak API, atau kode DIAS.
- **Dasar:** revisi sidang progres 2026-12-02 (`contexts/can/meetings/sidang-progres/`), tugas R-SP-01 dan R-SP-03. Mandat M-048.
- **Status bukti:** `UNIT_ONLY` + `STATIC_ONLY` + build; webcam fisik **`NOT_TESTED`**.

## Masalah yang diselesaikan

Perekam `/nui-lab` mencatat apa yang terdeteksi (fps, p95, tangan hilang, getar), tetapi tidak tahu apa yang dimaksud penguji, jadi tidak bisa menghitung tingkat keberhasilan. Penguji 2 meminta tingkat keberhasilan; Penguji 1 meminta akurasi dan performa gestur.

## Yang dibangun

| Berkas | Isi |
|---|---|
| `src/components/nui-lab/tasks/task-protocol.ts` | Protokol murni: jenis tugas, urutan acak ber-seed, penilaian hasil, getar kursor, CSV, ringkasan |
| `src/components/nui-lab/tasks/TaskBenchPage.tsx` + `TaskBench.css` | Halaman tugas berperintah |
| `app/nui-lab/tasks/page.tsx` | Rute statis `/nui-lab/tasks` |
| `src/components/nui-lab/NuiLabPage.tsx` | Satu tautan navigasi "Uji Tugas (benchmark)" |
| `tests/nui-lab/task-protocol.test.ts` | 7 tes unit protokol |
| `scripts/benchmark/analyze_nui_tasks.py` + `test_analyze_nui_tasks.py` | Analisis offline: tabel Markdown/CSV dan grafik untuk buku |

Halaman memakai jalur yang sama dengan game, bukan tiruan:
- Detektor `MonuiHandDetector` (worker CPU, HF3, kunci pemilik, YOLO sesuai `NEXT_PUBLIC_MONUI_YOLO`).
- Target didaftarkan lewat `useNuiTarget` ke `NuiEngine`, jadi aturan A (satu target), B (zona, lebih dari satu target), dan D (`mode: "point"`, kursor telapak) dipilih oleh mesin yang sama dengan game. Waktu tahan memakai konstanta game: 1000, 2000 ms.
- `NuiProvider autoSim={false}`: mouse tidak bisa menembak target selama sesi.

## Tugas dan penilaian

| Tugas | Perintah | Berhasil bila |
|---|---|---|
| `L1_DIRECT` | cubit tahan di mana saja | cincin penuh sebelum 10 s |
| `L2_ZONE` | pilih zona N dari 2 atau 3 | zona yang menembak = zona yang diminta (lainnya `wrong_target`) |
| `L3_CURSOR` | kursor telapak ke target 96 px di 6 posisi acak, tahan | cincin penuh sebelum 15 s |
| `CANCEL` | mulai tahan lalu lepas | cincin sempat terisi dan tidak menembak (`false_trigger` bila menembak) |
| `IDLE` | tangan diam tanpa cubit (default 30 s) | tidak ada tembakan; getar kursor diukur |
| `BYSTANDER` | orang lain memasukkan tangan dan mencubit | tidak ada tembakan |

Tiap percobaan juga mencatat persen frame bertangan, persen frame dua tangan, laju deteksi, persen penerang aktif, dan persen rescue aktif. Tidak ada gambar, video, wajah, atau nama; subjek memakai kode.

## Cara pakai (Owner)

1. Jalankan build (atau DEV) seperti biasa, lalu buka `/nui-lab/tasks`.
2. Isi kode subjek, kondisi cahaya, jarak, jumlah percobaan (default 20), lalu **Lanjut**, **Nyalakan kamera**, **Mulai percobaan**.
3. Ikuti perintah di layar. Satu sesi = satu kondisi. Ulangi untuk normal, redup, dan cahaya dari belakang.
4. Untuk pembanding YOLO, build ulang dengan `NEXT_PUBLIC_MONUI_YOLO=1` dan model ONNX di `public/models/monui7-hand-yolo26n-320.onnx`, lalu ulangi kondisi redup.
5. **Unduh semua data (CSV + JSON)**. Jangan commit berkas ekspor ke repo publik.
6. Analisis: `python3 scripts/benchmark/analyze_nui_tasks.py nui-task-bench_*.csv --out hasil-benchmark`.

Perekam `/nui-lab` tetap dipakai untuk fps, p95, dan getar mentah vs halus di Canvas Lab.

## Verifikasi

| Cek | Hasil |
|---|---|
| `tsc --noEmit` | PASS, 0 error |
| `next lint` | PASS, 0 warning |
| Vitest `tests/nui-lab/task-protocol.test.ts` | 7/7 |
| Vitest `tests/nui-lab` (seluruh folder) | 327/328; satu gagal bawaan main: `monui7-yolo.test.ts` mengecek berkas ONNX yang memang tidak ada di `public/models` |
| Python `test_analyze_nui_tasks.py` | 2/2 (data sintetis buatan tes) |
| `NEXT_PUBLIC_TEST_HOOKS=0 npm run build` | PASS, rute `/nui-lab/tasks` 5,9 kB |
| Chrome headless + kamera palsu (`--use-fake-device-for-media-stream`) | Halaman memuat, kamera aktif lewat "CPU Worker · MoNUI-7", tombol mulai aktif, 0 page error; tautan muncul di `/nui-lab/gesture` dan ringkasan `/nui-lab` |
| Webcam fisik (tangan asli) | `NOT_TESTED` |

## Batasan

- Belum diuji dengan kamera fisik. Ambang 10/12/15 s adalah pilihan protokol, bukan angka game.
- Zona di halaman ini mengisi layar penuh; di game, zona mengikuti tata letak panel. Mekanisme pemilihannya sama (`pickHoverTarget`).
- `CANCEL` mengukur kemampuan membatalkan, bukan niat; penguji harus benar-benar melepas sebelum penuh.
