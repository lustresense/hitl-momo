# Dias — Status kerja

**As of:** 2026-11-19. Snapshot integrator, bukan keputusan Dias.
**Source:** `MuhammadDias/HITL` @ `94120d4` → branch `integration/dias-repo-migration-20261119` → di-push ke `main` (fast-forward) 2026-11-19 atas instruksi Dias. Belum di-deploy.

| Item | Status | Bukti |
|---|---|---|
| Migrasi seluruh file Dias | 754/754 berstatus, 0 tanpa status | `docs/migration/dias-94120d4/MANIFEST.csv` |
| Backend: join, submission (token, idempoten), outcome, auth | PASS | `pytest tests/integration` 20/20, `verify_backend.py` 20/20 |
| Inferensi model asli | PASS (`REAL_MODEL`, MobileNetV2 default) | `verify_backend.py` |
| Black-box Dias lewat HTTP (uvicorn lokal) | 10/10 | `backend/tests/blackbox.py` |
| Kesulitan AI per level | **AKTIF** (kesepakatan Can + Dias 2026-11-19, 0.29.0-alpha): backend flag ON, game mengirim `levelId`, default Bab 1/2/3 = 0/40/70 aktif; superadmin bisa mengubah di `/admin/kesulitan` (menu "Level Kesulitan"). Sejak 0.30.0-alpha flag default ON di kode juga, jadi uvicorn DEV tanpa env ikut aktif | `tests/integration` 20/20 (flag on & off), uji HTTP uvicorn flag on |
| Dashboard build (termasuk `/kesulitan`) | PASS | `tsc` 0, `next build` |
| Script training 6 arsitektur + evaluasi | Dimigrasikan, **tidak dijalankan** | — |
| Docker image build | NOT_TESTED | — |

## Sinkronisasi Lintas-Pemilik (CAN, 2026-12-14, `0.36.1-alpha`, catatan integrator / bukan keputusan Dias)
- **Status freeze saat ini (`M-050`):** Owner memasukkan catatan hasil Blackbox Testing (11 Des 2026, 4 responden + uji mandiri Owner di `0.36.0-alpha` `8f08a7e`) dan Bimbingan Prof Tri Budi sebagai arsip & draf keputusan **tanpa mengubah kode app/backend dulu**.
- **Perbaikan `0.36.0-alpha` dari Dias TIDAK BOLEH dirusak:** `WorkerOwnerGuard` (reset 350 ms), pinch jarak 3D jempol–telunjuk tanpa *classifier*, YOLO OFF default, `CanvasCursor` global, `R1_OUTLIER_JUMP`, penghematan sprite Thinman 3x, *prefetch* KAPLAY, dan daftar 20 benda Kartu 2 tetap menjadi baseline (`R-D1209`, tetap butuh review akhir CAN pada item Kartu 2 & ring kursor).
- **4 akar temuan lapangan CAN & backlog P0–P2 (rincian di `contexts/can/REVISIONS.md` `R-BT1211` & `contexts/can/meetings/blackbox-testing-2026-12-11/2026-12-11_rekap-masalah-prioritas-dan-verbatim-testing.md`):**
  1. Pinch masih terasa telat lepas (`150 ms`) & filter 1€ (`0.004`) terasa berat di kamera monokuler.
  2. Kendali Thinman di World (`JOY_BASE=0.35`, `TAP_JUMP_MS=230`) & risiko terjepit objek ("pagar" 20 menit) -> menunggu pilihan Owner **Opsi 1** (tombol `Kiri/Kanan/Lompat` + keyboard) atau **Opsi 2** (re-tuning cubit-geser) di `D-20261211-01`.
  3. Kejelasan UI (teks Momo terlalu panjang/cepat, pil `.r83-rec-chip` dikira tombol, `Coba Lagi` vs `Gambar Lagi`, latihan alat tanpa wajib `Redo`, posisi tombol `Mundur`) & bug kamera hitam saat tab ditutup lalu buka link terakhir.
  4. **Arahan Prof Tri Budi (11 Des 2026, `D-20261211-03` Belum dikunci):** tetap upayakan solusi kamera sambil menyiapkan jalur resmi **Tablet / Mouse / Sentuh** 100% mulus jika kondisi kelas SMP tidak memungkinkan; **core loop HITL `Gambar -> Top-3 -> Accept/Correct/Override -> Gameplay 2D -> Logging`, kontrak REST/backend Dias, `/admin`, `#gate`, dan `DreamLoader` tetap dipertahankan.**

## Yang perlu diputuskan Dias
1. Serahkan model retrain + `.labels.json` (atau putuskan tetap model lama). Lihat K2.
2. K1 disepakati Can + Dias 2026-11-19 dan aktif. Can perlu mencatatnya di `contexts/can/DECISIONS.md` dengan ID keputusan.
3. Konfirmasi adaptasi `blackbox.py` ke kontrak token (K4).
4. Masih terbuka dari iterasi lalu: kontrak submission, CORS production, auth `/predict`, hash token admin, `safe_mode=False`.
