# NOW.md — Status integrasi bersama

## 2026-12-24 — Pembersihan Momo Style 2.0 & Silang-Rujuk Dokumen (`0.40.18-alpha`, branch `dev-can`)
- **Momo & Style 2.0 (`momo-style-2.patch`):** tampilan Momo tanpa outline (warna ditanam langsung di SVG `momo-engine.ts` dan `DreamLoader.tsx`, hapus tinta `#2E0D06`/`#380C02`), `app/styles/momo-character.css` dipisahkan sebagai pemilik tunggal bayangan/filter Momo, `momo.css` khusus posisi/ukuran/balon, selector `.r83-momo` diganti ke `.s2-momo`, plus guard test `tests/features/shared/momo-style-2.test.ts`.
- **Dokumen kanonik saling merujuk:** `docs/design/VISUAL-STYLE.md` dan `docs/design/MOMO.md` ditambahkan dan disilang-rujuk dari `AGENTS.md`, `contexts/can/AGENTS.md`, `frontend/implementation/AGENTS.md`, `frontend/implementation/DESIGN.md`, `frontend/implementation/docs/execution/ARCHITECTURE_ACTUAL.md`, `README.md`, `NOW.md`, `contexts/can/NOW.md`, dan `contexts/can/SESSION_HANDOFF.md`. Referensi basi (`200-style2-*.css`, `110..114-r83-*.css`, `R83SketchbookShell`, `useR83AppState`, `surfaces.css §12`) pada dokumen aktif sudah diselaraskan ke kode aktual.
- **Bukti (`0.40.18-alpha`):** `bump_version.py --check` (`ok 0.40.18-alpha`), `npm run typecheck` (0 error), Vitest terkait `4/4` suite (`25/25` tes lulus termasuk `momo-style-2.test.ts`), `NEXT_PUBLIC_TEST_HOOKS=0 npm run build` (`29/29` halaman statis). **Belum diuji:** full Vitest suite, `e2e/`, screenshot visual & kamera fisik (`NOT_TESTED`).

## Status aktif — Style 2.0 (`0.39.0-alpha`; dokumentasi lokal `0.39.1-alpha`)
- Branch `exp/style-2-on-0.39`, source `e784c36`; perubahan Style 2.0 telah di-commit. Dokumentasi sinkronisasi ini lokal, belum commit/push. Root `VERSION`, kedua `package.json`, `backend/app/main.py`, dan `CHANGELOG.md` ikut disinkronkan ke `0.39.1-alpha` oleh `bump_version.py` (docs-only; versi produk tidak berubah semantik, hanya metadata).
- Lihat laporan `docs/report/2026-12-17-documentation-version-sync.md`. Tiga kelompok untracked sebelum sinkronisasi dibiarkan utuh.

## 2026-12-17 — Konsolidasi Resmi **Style 2.0** Zero-Overlap (`D-20261217-01`, patch lokal — belum di-push)
- **Sistem Visual Tunggal (`frontend/implementation/`):** seluruh stylesheet global direname ke `app/styles/200-style2-fonts.css`..`204-style2-momo.css`, root scope diseragamkan ke `[data-ui="style-2"]`, sisa neobrutalism lama (`--nb-shadow*`, `:where(...)` fallback, border tinta hitam tebal, dead selector prototipe) serta **180+ tumpang-tindih/timpaan CSS lintas-file dan intra-file dihapus total** sehingga tiap komponen memiliki tepat satu pemilik CSS tanpa timpaan, dengan paritas visual 100% terhadap `https://dev.momominum.tech`.
- **Dokumentasi & Tata Kelola:** keputusan resmi penamaan **Style 2.0** dan riwayat evolusi dari fase sebelumnya dicatat di `contexts/can/DECISIONS.md` (`D-20261217-01`), `frontend/implementation/DESIGN.md`, `AGENTS.md`, `README.md`, `NOW.md`, dan `contexts/can/*`.

## 2026-12-15 — Rilis Revisi UX/NUI Blackbox, Toolbar Snap, Brosur Interaktif Momo, & World D-pad (`0.37.0-alpha`, di-push ke `main`)
- **Game frontend (`frontend/implementation/`, `R-BT1211-01..-06`, `M-051`, `M-052`):** seluruh perbaikan P0/P1 dari rekap blackbox 11 Des, lock 5 pita toolbar kanan (`resolveToolbarSnap`, `220 ms`) + badge pinch `.nui-badge` di kiri luar pil tools, saran gambar tiap level model laci krem horizontal menempel di bawah bubble Momo (`r83-bubble--rec`), 3 kartu tutorial brosur bifold asli tanpa paragraf penjelasan + Momo terbang interaktif di luar `.tut-play` (`r83-bubble--tut`), satu Momo alert top-center, `CanvasCursor` adaptif cermin cam, `DreamLoader` Opsi 2 non-"Zzz", `r83_cam_wanted` lintas tutup-buka tab, Kartu 3 tanpa wajib `Maju`, D-pad layar `Kiri/Kanan/Lompat` + joystick longgar, serta detektor stuck `3,5 dtk` sudah live di `https://dev.momominum.tech` dan di-push ke `main`.
- **Kesejajaran lintas-tim:** kontrak backend `/predict`/`/api/*`, `/admin`, `WorkerOwnerGuard`, `pinchRatio` 3D, YOLO OFF default, sprite Thinman 3x, dan Kartu 2 20 benda (`0.36.0-alpha` Dias) tidak diubah/dirusak (hanya string versi `0.37.0-alpha` via `bump_version.py`).
- **Yang masih terbuka:** uji kamera webcam & tablet fisik (`R-BT1211-07`), penguncian formal `SETUJUI D-20261211-01..-03`, serta sinkronisasi Bu Hesti/Bab 4 PA (`R-BT1211-08`).

## 2026-12-14 — Catatan Blackbox Testing & Bimbingan Prof 2026-12-11 (`0.36.1-alpha`, dokumen saja, `60d671c`)
- Arsip gabungan hasil testing 4 responden non-TRM/TRM, uji mandiri Owner di `0.36.0-alpha`, dan bimbingan Prof Tri Budi (11 Desember 2026) ditempatkan di `contexts/can/meetings/blackbox-testing-2026-12-11/2026-12-11_rekap-masalah-prioritas-dan-verbatim-testing.md`.
- Keputusan baru ditampung sebagai **Usulan / Belum dikunci** di `contexts/can/DECISIONS.md` (`D-20261211-01` s.d. `-03`) dan backlog `R-BT1211` di `contexts/can/REVISIONS.md`, sedangkan **kode frontend/backend dan build DEV (`8f08a7e`) sengaja tidak diubah dulu (`M-050`)** sampai Owner mengunci pilihan (termasuk kendali Thinman Opsi 1 vs Opsi 2).
- **Sinkronisasi untuk agen Dias (`contexts/dias/NOW.md`):** perbaikan Dias di `0.36.0-alpha` tetap dipertahankan; loop inti `Gambar -> Top-3 -> Accept/Correct/Override -> World 2D -> Logging` serta kontrak backend tidak berubah, sambil menyiapkan dukungan fallback Tablet/Mouse/Sentuh yang mulus sesuai arahan Prof Tri Budi.

## 2026-12-09 — Pembersihan single-source r8.3, balik layout sampul, dan hapus alur nama sampul (0.34.0-alpha, di-push ke `ujang-monorepo` & `main`, belum deploy)
- Game (`frontend/implementation/`): UI r8.3 (`Sketchbook Universe`) kini satu-satunya shell resmi. Sisa layar lama pra-r8.3, flag `NEXT_PUBLIC_UI_R83`, `proto-html/`, aset `momo.svg`/`momo-placeholder/`, serta dead CSS penggaris/nama sampul dihapus; sampul `/onboarding/cam` menukar posisi gate TNC hijau ke kiri dan kartu kamera oranye + Momo ke kanan (tanpa timpa/override), dan fase `"SIAPA NAMAMU?"` (`NameStep`/`stt-lab`) dihapus total sehingga setelah sampul buku langsung menuju `/onboarding/card` (Tutorial 3 Kartu), sementara nama siswa tetap diketik di `DreamLoader` (`D-20261126-03`).
- Batas perubahan lintas-tim: `deploy/`, logika `backend/` & `frontend/admin/`, `train/`, dan `weights/` tidak disentuh (hanya string versi di `VERSION`, kedua `package.json`, dan `backend/app/main.py` diselaraskan via `scripts/bump_version.py`).
- Bukti pada `0.34.0-alpha`: verifikasi `typecheck`, `next lint`, Vitest subset terkait (`cover`, `shared`, `nui/core`, `app` integration), `NEXT_PUBLIC_TEST_HOOKS=0 next build`, `bump_version.py --check`, dan `verify_agent_bootstrap.py` dijalankan sesudah edit final; `Edge` headless menguji transisi `/onboarding/cam` ke `/onboarding/card`; webcam fisik `NOT_TESTED`.

## 2026-11-26 — Migrasi UI game r8.3 (0.31.0 sampai 0.32.1-alpha, di-push ke `main`, belum deploy)
- Game: tampilan r8.3 jadi bawaan. Join memakai nama panggilan yang diketik di DreamLoader; server memberi nomor otomatis dan menerima `client_id` (opsional). STT dan penggaris bukan alur produk (D-20261126-03). D-20261126-04/-05/-06 menegaskan tutorial R8.3, pemisahan lab dan tiga tingkat interaksi; revisi ring kursor belum terbukti terimplementasi. Rekonsiliasi ini tidak mengubah kode, runtime, atau status review Dias.
- Backend (sisi Dias, PERLU REVIEW): join tanpa nomor, role `superadmin/admin` menjadi `admin/guru` (migrasi otomatis saat start, ada backup `.pre-role-migration-*.bak` dan `backend/rollback_user_roles.py`), penyesuaian muat model Keras, endpoint `/api/settings/skip-button`, CORS `PUT`.
- **Sebelum deploy: backup database server.**
- Bukti: tes backend 21/21; detail game di `contexts/can/NOW.md`. Diagram sistem di `contexts/dias/design/` masih menunjukkan nomor absen.

## 2026-11-25 — Level kesulitan aktif secara default (0.30.0-alpha, branch `claude/quirky-ritchie-2plv9r`, belum deploy)
- Permintaan Dias: DEV `/admin/kesulitan` menampilkan "belum aktif" karena uvicorn DEV dijalankan dengan `AI_DIFFICULTY_ENABLED=0` (SETUP.md). Kode default flag sekarang `1`; SETUP.md tidak lagi mematikannya. Server DEV perlu restart backend tanpa `=0` agar berlaku.
- Admin: menu "Kesulitan AI" → "Level Kesulitan", judul halaman "Level Kesulitan", nama level "Bab N" → "Level N" (label dari backend; `level_id` dan game tidak berubah).
- Bukti: `pytest tests/integration` 21/21 (dengan dan tanpa env), admin `tsc` PASS. Restart server DEV, deploy, browser: `NOT_TESTED`.

## 2026-11-19 — Project berjalan end-to-end setelah migrasi Dias (0.29.1-alpha, di `main`, belum deploy)
- E2E kelas penuh di browser 19/19 dengan model asli dan kesulitan AI per level aktif. Cek label di `classroom-e2e.mjs` sekarang lewat `label-map.ts`.
- `vitest` game penuh: 2299 lulus, 22 gagal. Ke-22 tes itu sudah gagal di `68a7d9a` (pra-migrasi), di area kamera/penghapus Can.
- Ringkasan perubahan dan tugas Can/Dias: `docs/migration/dias-94120d4/PERUBAHAN-DAN-LANGKAH-SELANJUTNYA.md`.

## 2026-11-19 — Kesulitan AI per level AKTIF (0.29.0-alpha, di `main`, belum deploy)
- Kesepakatan Can + Dias 2026-11-19 (disampaikan Dias). Game build mengirim `levelId` (`NEXT_PUBLIC_PREDICTION_SEND_CONTEXT=1` di `docker-compose.yml` dan `frontend/implementation/Dockerfile`); default level Bab 1 = 0, Bab 2 = 40, Bab 3 = 70 (aktif, bisa diubah superadmin di `/admin/kesulitan`). CORS backend mengizinkan `X-Contract-Version`.
- Siswa di Bab 2 dan 3 akan melihat confidence lebih rendah; di Bab 3 sebagian gambar menampilkan label mirip di peringkat 1 dengan jawaban model asli di peringkat 2.
- Bukti: backend `pytest tests/integration` 21/21 (flag on/off), uvicorn: preflight CORS + body persis seperti game untuk 3 level; game: vitest `tests/api`+`tests/prediction` 164/164 dan `next build` 24/24 dengan `SEND_CONTEXT=1`, validator game menerima respons Bab 3. Docker, deploy, browser E2E: `NOT_TESTED`.
- Perlu: Can mencatat keputusan di `contexts/can/DECISIONS.md` (tidak diubah oleh agent).

## 2026-11-19 — Kesulitan AI dinyalakan di backend (0.28.1-alpha, di `main`, belum deploy)
- Keputusan Dias: `AI_DIFFICULTY_ENABLED=1` di `docker-compose.yml`/`.env.example`. Semua level masih mati sampai superadmin mengatur di `/admin/kesulitan`.
- **Siswa belum terdampak:** game belum mengirim `levelId` (`NEXT_PUBLIC_PREDICTION_SEND_CONTEXT` tidak diubah, keputusan Can/K1). Respons `/predict` menambah field `difficulty` (aditif).
- Bukti: `pytest tests/integration` 20/20 (flag on & off), uji HTTP uvicorn flag on, admin `tsc` + build. Docker/deploy: `NOT_TESTED`.

## 2026-11-19 — Migrasi menyeluruh repo Dias `94120d4` (0.28.0-alpha, di `main`, belum deploy)
- Branch `integration/dias-repo-migration-20261119` dari `main@68a7d9a`, di-push ke `main` (fast-forward) atas instruksi Dias 2026-11-19; izin ini hanya untuk tugas ini, bukan izin push `main` berikutnya. 754/754 file Dias berstatus (`docs/migration/dias-94120d4/MANIFEST.csv`), 51 blob yang tak ada di riwayat monorepo diarsip byte-exact.
- Dibawa: script training/evaluasi 6 arsitektur, label model dari `.labels.json` (fallback kategori lama, perilaku model sekarang sama), kesulitan AI per level + `/admin/kesulitan` **di balik `AI_DIFFICULTY_ENABLED` default mati**, tes black-box, dokumen & bukti Dias di `contexts/dias/`.
- Tidak di-port: edit Dias di `frontend/implementation/` (label level baru, `SEND_CONTEXT`), arsip patch. Keputusan K1 (kesulitan AI) dan K2 (model retrain + label level) menunggu Can + Dias.
- Bukti: `pytest tests/integration` 20/20, `verify_backend.py` 20/20 `REAL_MODEL`, `blackbox.py` 10/10 via uvicorn, admin `tsc`+`next build` PASS. `frontend/implementation`, Docker, training, webcam: `NOT_TESTED`.

## 2026-11-19 — NUI Lab Benchmark Recorder Persisten + Integrasi R20 C4/C7 CPU Worker (0.27.0-alpha, UNIT 210/210, E2E PASS, BUILD 24/24, WEBCAM NOT_TESTED)
- **Recorder NUI Lab:** Upgrade kompatibel atas `lab-recorder.ts` (`src/components/nui-lab/bench/`) dengan gerbang consent eksplisit, penyimpanan persisten IndexedDB + batched `ChunkWriter`, multi-trial lintas `/nui-lab`, `/nui-lab/gesture`, `/nui-lab/canvas`, dan `/nui-lab/diagnostics`, recovery status `interrupted` saat reload/crash, peringatan kuota + penghitung `droppedRecords`/`storageFailures`, dashboard perbandingan per konfigurasi (R19 vs R20 tidak dicampur), serta unduh 1 klik JSON+CSV & hapus data lokal langsung dari browser. Tanpa rekaman gambar/video/audio/identitas/upload.
- **Engine & Model NUI Lab (SHA-256 fail-closed):** Baseline `R19 C0` (`122,768 B`), kandidat utama `R20 C4` (`73,275 B`), dan pembanding `R20 C7 distilled` (`73,138 B`) dari `research-can@b0f43f0`. Detektor `HandLandmarker` Web Worker 100% CPU-only (`delegate: "CPU"`, `CacheStorage` dedup), `WorkerOwnerGuard` anti-bystander jarak dekat, serta mode preprocessing `RAW`/`CLAHE`/`A4` (`A4v2` chroma-preserving Reinhard + motion-gated EMA + separable median-5).
- **Bukti:** `tests/nui-lab` 210/210 (17 file), `tests/owner-build-manifest` 4/4, `tsc` 0 errors, `lint` 0 new warnings, build 24/24 static pages, Playwright Chromium `--disable-gpu` static-export E2E PASS (`60.0 -> 60.0 FPS`, `0` LongTasks, `0` droppedRecords, `reloadRecoveryShowsInterrupted: true`, `reanalyzeExport.ok: true`), CDP cold transfer NUI Lab `10,966,014 B` (`10.46 MiB` < 25 MB PASS). Catatan audit: Student SPA `main` belum disentuh masih `26,801,677 B` (FAIL < 25 MB karena fetch `.task` 3× di `src/camera/hand-landmarker.ts`).
- **Webcam fisik (`N1..N6`):** `NOT_TESTED` (R20 tetap `[WIP]`). Game siswa, storyline, HITL, backend logic, `DECISIONS.md`, `SOUL.md`: tidak disentuh.
- Handoff: `frontend/implementation/docs/execution/NUI_R20_BENCHMARK_RECORDER_HANDOFF_2026-11-19.md`. CAN: `contexts/can/NOW.md`.

## 2026-11-18 — R19 G4 Hybrid sebagai satu-satunya engine NUI Lab (0.26.0-alpha, UNIT 195/195, BUILD 24/24, WEBCAM NOT_TESTED)
- **Engine:** `R19 G4 Hybrid = G1 Geometry + G3 MLP [82→96→48→3] + PistolVirtualKeyFSM`. R18 UX3 dan semua toggle Baseline/R17/R18 dihapus dari UI NUI Lab per mandat Owner.
- **Model:** `/models/r19-pistol-model.json` (122,768 B, sha256 `c6130bd56850534889372a7295d45e7704083cbf60115626cd08b57c6e000293`). Fail-closed: gagal load → error eksplisit, bukan fallback diam.
- **Routes:** `/nui-lab` (landing), `/nui-lab/gesture` (full R19 diagnostics + virtual keyboard), `/nui-lab/canvas` (R19 pinch draw + erase + swipe; pistol read-only), `/nui-lab/diagnostics` (alias gesture, no server redirect).
- **Bukti:** `tests/nui-lab` 195/195, `tsc` 0 errors, `lint` 0 new warnings, build 24/24 static pages. 13 tes camera legacy (fist-erase/GPU) tetap gagal (bukan regresi R19, tercatat CHANGELOG 0.25.0-alpha).
- **Webcam fisik:** `NOT_TESTED`. Game siswa, backend, `DECISIONS.md`, `SOUL.md`: tidak disentuh.
- Handoff: `frontend/implementation/docs/execution/NUI_R19_LAB_INTEGRATION_REPORT_2026-11-18.md`. CAN: `contexts/can/NOW.md`.

## 2026-11-18 — R18 UX3 Live Lab (0.25.0-alpha) — DIGANTIKAN R19
- Dihapus dari UI NUI Lab per mandat Owner 2026-11-18. Arsip: `NUI_R18_UX3_LIVE_LAB_HANDOFF_2026-11-18.md`.

## 2026-11-17 — Agent bootstrap multi-harness (0.23.0-alpha, documentation-only)
- Root AGENTS now routes any coding agent to CAN or DIAS owner contexts; `contexts/` is the Owner Context Registry. CAN SOP, source map and scoped frontend guide were consolidated. Antigravity rules gained valid frontmatter and a root workspace rule; portable checkpoint is `contexts/can/SESSION_HANDOFF.md`.
- Historical auto-promotion and 15 Nov branch limits are not standing permission. Owner explicitly allowed this single docs repair on `main`, not future agent pushes/merges/deployments. No product decisions approved, NUI source changed or PR #5 merged.
- Evidence `STATIC_ONLY / NOT_TESTED` for live model adherence, code-server checks and webcam. PR #5 `0.22.1-alpha` remains draft; its version must be reconciled after this `0.23.0-alpha` documentation batch.


## 2026-11-16 — NUI Lab P0–P2 auto-lock/gesture baseline-vs-experiment (0.22.0-alpha)
- `main`: NUI Lab punya auto-reacquire saat kamera benar-benar kosong, safety untuk multi-hand ambiguitas, sesi aksi baru tanpa stale ink, finger-state diagnostics, pinch ratio dan A/B rules. Game siswa tetap memakai aturan default tanpa eksperimen.
- Evidence: JS V8 synthetic lock 12/12 PASS, tes source baru ditulis namun belum dijalankan via Vitest, tidak ada webcam/browser/build/deploy. `STATIC_ONLY / NOT_TESTED`; Ujang perlu verifikasi.
- No fingerprint, training dataset atau swipe Undo/Redo. Handoff `frontend/implementation/docs/execution/NUILAB_AUTOLOCK_HANDOFF_2026-11-16.md`.


## 2026-11-16 — NUI Lab di `main` (0.21.0-alpha, STATIC_ONLY)
- Instruksi Owner memindahkan NUI Lab dari workflow branch ke URL monorepo aktif agar tunnel dev Ujang tetap menggunakan `main`. Routes `/nui-lab`, `/nui-lab/gesture`, `/nui-lab/canvas`, `/nui-lab/diagnostics` ada di frontend Next.js, tanpa alur game.
- Pemetaan drawing game dan lab: pinch Coret, 5 jari Hapus, satu jari Undo, dua jari Redo; kepalan tidak menghapus. Canvas lab memakai cursor, stroke smoothing, Momo, dan alat fallback mouse/touch.
- FullFrameHandLock lab memilih satu tangan dari semua lokasi frame tanpa face ROI; jika kehilangan/ambigu butuh relock eksplisit. Ini bukan verifikasi biometrik dan tidak mengatasi hilangnya landmark di pinggir frame secara ajaib.
- Integrasi source ke `main` mempertahankan 13 commit gameplay yang ada di `main`; `ujang-monorepo` tidak ditimpa. Belum ada npm/CI/build/webcam/tunnel (`STATIC_ONLY / NOT_TESTED`). Lihat `frontend/implementation/docs/execution/NUILAB_MAIN_HANDOFF_2026-11-16.md`.
