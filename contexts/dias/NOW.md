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

## Sinkronisasi Lintas-Pemilik (CAN, 2026-12-15, `0.37.0-alpha` di-push ke `main`, catatan integrator / bukan keputusan Dias)
- **Pembaruan dari CAN (`M-051`, `M-052`):** revisi UI/NUI lapangan (`R-BT1211-01..-06`), badge pinch luar pil tools, saran gambar laci krem horizontal, dan brosur tutorial interaktif Momo sudah diterapkan di DEV (`https://dev.momominum.tech`) dan di-push ke `origin/main`; versi monorepo `0.37.0-alpha` (`backend/app/main.py` & `frontend/admin/package.json` hanya ikut penyelarasan string versi via `bump_version.py`, tanpa mengubah logika backend/admin/model/Kartu 2 20 benda milik Dias).
- **Perbaikan `0.36.0-alpha` dari Dias tetap dijaga utuh:** `WorkerOwnerGuard` (reset 350 ms), pinch jarak 3D jempol–telunjuk tanpa *classifier*, YOLO OFF default, `CanvasCursor` global (diperluas adaptif cermin cam), `R1_OUTLIER_JUMP`, sprite Thinman 3x, *prefetch* KAPLAY, dan daftar 20 benda Kartu 2.
- **Ringkasan yang berubah di frontend game CAN (`frontend/implementation/`):**
  1. Pinch lebih cepat lepas (`35 ms`, `frameDt`, cooldown `80 ms`) + filter 1€ lebih ringan (`BETA=0.025`, `BETA_PINCH=0.018`, `NIB_BETA=0.022`) + lock 5 pita vertikal toolbar kanan (`resolveToolbarSnap`, hold `220 ms`, `.draw-tools` geser ke `right: 26px`).
  2. World Thinman memiliki tombol layar `Kiri/Kanan/Lompat` (Opsi 1) sekaligus joystick cubit yang lebih longgar (Opsi 2) + detektor *stuck* `3,5 dtk`.
  3. Kamera intent `r83_cam_wanted` disimpan di `sessionStorage` + `localStorage` + pantau track `ended` + badge peringatan `#cam-pip`; UI membedakan `Ulangi jalan` / `Tebak ulang` / `Gambar lagi`, `.r83-rec-chip` pasif non-tombol, Kartu 3 wajib 4 alat tanpa `Maju`, `DreamLoader` Opsi 2 non-"Zzz", serta satu Momo alert.
  4. **Kontrak Dias tidak berubah:** payload `/predict`, `/api/*`, `/admin`, `#gate`, `DreamLoader`, dan core loop HITL `Gambar -> Top-3 -> Accept/Correct/Override -> Gameplay 2D -> Logging` tetap 100% kompatibel.

## Yang perlu diputuskan Dias
1. Serahkan model retrain + `.labels.json` (atau putuskan tetap model lama). Lihat K2.
2. K1 disepakati Can + Dias 2026-11-19 dan aktif. Can perlu mencatatnya di `contexts/can/DECISIONS.md` dengan ID keputusan.
3. Konfirmasi adaptasi `blackbox.py` ke kontrak token (K4).
4. Masih terbuka dari iterasi lalu: kontrak submission, CORS production, auth `/predict`, hash token admin, `safe_mode=False`.
