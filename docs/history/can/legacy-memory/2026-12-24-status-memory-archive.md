# Arsip Status, Memori, & Revisi Aktif (sebelum 2026-12-24)

> **ARSIP HISTORIS — BUKAN INSTRUKSI AKTIF.** Dipindahkan dari file aktif saat konsolidasi dokumentasi target (`dev-can`, 2026-12-24).

---

## Sumber asli: `NOW.md`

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

---

## Sumber asli: `contexts/can/NOW.md`

# NOW.md — Status integrasi bersama

## 2026-12-24 — Pembersihan Momo Style 2.0 & Silang-Rujuk Dokumen (`0.40.18-alpha`, branch `dev-can`)
- **Momo & CSS single-owner (`momo-style-2.patch`):** dipasang bersih di atas `78dfdaea`. Tampilan Momo tanpa outline dengan warna tertanam di SVG (`momo-engine.ts`, `DreamLoader.tsx`), `app/styles/momo-character.css` satu-satunya pemilik `filter`/bayangan Momo, `app/styles/momo.css` khusus posisi/ukuran/balon, seluruh referensi kode/tes `.r83-momo` diganti menjadi `.s2-momo`, dan guard test `tests/features/shared/momo-style-2.test.ts` ditambahkan.
- **Dokumentasi saling merujuk:** `docs/design/VISUAL-STYLE.md` & `docs/design/MOMO.md` menjadi acuan tunggal dan terhubung ke `AGENTS.md`, `contexts/can/AGENTS.md`, `frontend/implementation/AGENTS.md`, `frontend/implementation/DESIGN.md`, `ARCHITECTURE_ACTUAL.md`, `README.md`, `NOW.md`, dan `SESSION_HANDOFF.md`. `app/globals.css` dikoreksi menjadi 7 partial.
- **Bukti (`0.40.18-alpha`):** `bump_version.py --check` (`ok 0.40.18-alpha`), `npm run typecheck` (0 error), Vitest `4/4` suite (`25/25` lulus), `NEXT_PUBLIC_TEST_HOOKS=0 npm run build` (`29/29` halaman statis). Full Vitest suite, `e2e/`, screenshot visual & kamera fisik: `NOT_TESTED`.

## 2026-12-22 — 13 Revisi UX, Transisi, Performa, & Routing dari Video Review Owner (`0.40.17-alpha`, branch `ujang-monorepo`)
- **Onboarding & Transisi (`SketchbookShell.tsx`, `DreamLoader.tsx`, `routes.ts`, `useAppState.ts`, `app/onboarding/page.tsx`, `useRibbonShelf.ts`, `useIntroTimeline.ts`, `WorldScreen.tsx`):**
  1. Morph `DreamLoader -> CoverScreen` kini menempel ke `#gate` kiri (`showCover` tetap mounted saat `isLoadRoute`, fallback mengarah kiri).
  2. Route onboarding bawaan dipindah ke `/onboarding` (static page baru); `/onboarding/cam` hanya aktif otomatis saat kamera menyala.
  3. Transisi `/onboarding -> /levels` tidak lagi teleport (`firstPlace: 520ms`), dan kamera intro/naik `/level1 <-> /canvas1` memakai GPU pixel `y` (`force3D: true`) anti-jitter.
- **CTA, Kanvas, & Awan (`surfaces.css`, `nui.css`, `NuiRing.tsx`, `CanvasScreen.tsx`, `GuessRing.tsx`, `StickerStage.tsx`, `SkyBackdrop.tsx`, `SketchbookCloudsLayer.tsx`, `world.css`):**
  1. Ikon CTA per aksi (`camera`, `pointer`, `play`, `check`, `sparkle`, `throw`, `redraw`, `pin`, `retry`, `move`) menggantikan panah seragam; bug opacity tombol mouse di `nui.css` di-scope khusus mode tangan.
  2. Momo di kanvas dikunci di kiri atas; tombol `TEBAK GAMBARKU`, `LEMPAR`, dan `GAMBAR LAGI` di-anchor langsung di bawah bubble Momo; kanvas gambar disembunyikan saat `GuessPanel` terbuka agar tidak ada garis bocor di belakang kartu.
  3. Awan transisi langit diganti WebP sketchbook (`cloud_1..4.webp`), arah lemparan stiker diberi drift horizontal ke zona pendaratan, dan kecepatan awan stage diperlambat.
- **Gameplay & Feedback (`WorldScreen.tsx`, `WorldVectorLayer.tsx`, `creations.ts`):**
  1. Demo drag-and-drop otomatis sekali jalan oleh Momo pada objek pertama Level 1 (langsung batal saat pointer disentuh).
  2. Optimasi FPS gameplay: cache ref rig Thinman tanpa `querySelector` tiap frame, guard DOM writes, throttle escort Momo `650ms -> 1200ms`, dan shadow Momo disederhanakan.
  3. Objek `neutral` (`pagar`, `awan`, `payung`, dll. sesuai `DIAS_BEHAVIOR`) kini tampil translusen (`opacity: 0.48`) agar jelas tidak padat/tembus.
- **Bukti verifikasi lokal (`ujang-monorepo`):** `scripts/bump_version.py --check` (`ok 0.40.17-alpha`), `npm run typecheck` (0 error), Vitest feature/app suites (`cover`, `canvas`, `level-select`, `world`, `shared`, `camera-mouse-exclusivity`, `route-guard` lulus), `NEXT_PUBLIC_TEST_HOOKS=0 npm run build` (`29/29` halaman statis termasuk `/onboarding`).

## 2026-12-21 — Thinman 1:1 Canonical Animation & Proportion Fix (`0.40.16-alpha`, branch `ujang-monorepo`)
- **Perbaikan 1:1 terhadap Prototipe Kanonik (`thinman_dual_version_animation_catalog_sketchbook_alive_momo_style.html`):**
  1. `thinman.css`: menambahkan `flex: none;` (memperbaiki bug Flexbox lebar Thinman gepeng `17px -> 43px`), menyamakan tinggi kanonik `219px -> 230px` agar bayangan tepat menempel di bawah kaki, menghapus override CSS `.facing-right/.facing-left .face` non-kanonik agar GSAP menggerakkan `.face` 1:1, dan menyamakan highlight `#ffffff` pada `.is-alive`.
  2. `thinman-controller.ts`: menyelaraskan `buildLocomotionTl`, `buildAirborneJumpTl`, dan `buildFallTl` 1:1 dengan prototipe kanonik (4-phase shin/knee, ankle/foot, forearm, head bob, serta reset offset limb saat locomotion mulai).
  3. `integrated-scene.ts`, `WorldVectorLayer.tsx`, `WorldIntroOverlay.tsx`, `ThinmanArt.tsx`, `PageEdgeWalkers.tsx`: memperbaiki `grounded` non-gameplay agar Thinman berdiri normal saat fase `placing`/`falling`, menyamakan skala kanonik `/ 230` antara Intro dan Gameplay, menetapkan default `facing = "right"` saat `walk`/`run`, dan mengganti loop 2-frame `PageEdgeWalkers` dengan `<ThinmanArt action="walk" />` berbasis GSAP.
- **Bukti verifikasi lokal (`ujang-monorepo`):** `scripts/bump_version.py --check` (`ok 0.40.16-alpha`), `npm run typecheck` (0 error), Vitest 10/10 suite (`51/51` tes lulus), `NEXT_PUBLIC_TEST_HOOKS=0 npm run build` (`28/28` halaman statis), dan Chrome Playwright (`reducedMotion: "reduce"`: `PLACE_IDLE`/`PLAY_IDLE` `w:43, h:70` grounded, `PLAY_WALK_R1`, `PLAY_JUMP_R`, `PLAY_WALK_L`).

## 2026-12-21 — Perbaikan Total Animasi Thinman Gameplay anti-Kaku (`0.40.15-alpha`, branch `ujang-monorepo`)
- **Penyebab Utama Kaku Teratasi (`thinman-controller.ts`, `WorldVectorLayer.tsx`):**
  1. Menghapus blokir `prefersReducedMotion()` pada animasi gerak karakter Thinman (sebelumnya mengunci kaki & tangan lurus kaku 0° pada perangkat Windows yang mematikan Animation Effects).
  2. Mengganti reset `gsap.set()` patah-patah dengan transisi halus `buildResetTl` (1:1 prototipe `thinman_dual_animations.html`), meningkatkan keterbacaan ayunan jalan (`legAmp=34°`, `shinPeak=56°`, `armAmp=38°`, `lean=7°`, `bounceY=-9px`), dan menambah histeresis `110ms` + pelestarian momentum `LAND` agar Thinman tidak pernah patah lurus saat menginjak objek gambar atau mendarat.
- **Bukti verifikasi Chrome (`reducedMotion: "reduce"`):** Jalan `deltaX=113px`, `uniqueLegR/ShinR/ArmR/FootR=6/6`, tekukan lutut `shinR=46.6°`; lompat udara (`y=264`) `legR=-41.3°`, `shinR=56.6°`, `armR=-116.8°`; `npm run typecheck` 0 error, `NEXT_PUBLIC_TEST_HOOKS=0 npm run build` 28/28, `PAGE ERRORS: NONE`.

## 2026-12-21 — Paritas Proporsi & Animasi Thinman 1:1 Prototipe, Drop Shadow Momo, & Drag-Drop Pure Mouse (`0.40.14-alpha`, branch `ujang-monorepo`)
- **Thinman 1:1 Proporsi & Animasi (`thinman-controller.ts`, `ThinmanRig.tsx`, `ThinmanArt.tsx`, `WorldIntroOverlay.tsx`, `WorldVectorLayer.tsx`):** Proporsi Thinman intro dan gameplay disamakan persis (`THINMAN_WORLD_H = 44`, terukur `70px` vs `70px`, selisih `0px`). Controller GSAP di-port 1:1 dari `thinman_dual_animations.html` mencakup siklus jalan 4-fase lutut/betis (`shin`), fleksi telapak kaki (`foot`), ayunan lengan/lengan bawah berlawanan, condong badan (`lean`), anggukan kepala (`head`), serta pose udara `jump`/`fall` tanpa menimpa posisi vertikal fisika KAPLAY.
- **Momo Drop Shadow (`app/styles/momo.css`):** Ditambahkan bayangan lembut paper-cutout pada `[data-ui="style-2"] .r83-momo` dan `#momo` agar tetap kontras saat awan putih melintas di belakangnya.
- **Mode Mouse Tanpa Kamera (`useDragRelative.ts`, `Placement.tsx`, `GuessChoiceButton.tsx`):** Fallback drag-and-drop pointer native aktif otomatis saat `!handAttached && !simOn` (`dragDeltaX: 160px` terverifikasi), petunjuk placement menampilkan teks mouse bersih, dan tombol Top-3 tampil tanpa badge gestur NUI.
- **Paritas Stabilizer Kanvas (`canvas-controller.ts`, `canvas-render.ts`):** Diverifikasi 100% identik dengan `main` (`0.38.0-alpha`), kecuali perbaikan `this.disposed = false` pada `attachCanvas()` untuk React 18 StrictMode.
- **Bukti verifikasi lokal (`ujang-monorepo`):** `npm run typecheck` (0 error), Vitest core (`canvas-controller`, `placement-controller`, `guess-model`: 3/3 suite, 16/16 tes lulus), `NEXT_PUBLIC_TEST_HOOKS=0 npm run build` (28/28 halaman statis), dan Playwright Chrome E2E penuh (`introTmH=70`, `playTmH=70`, `dragDeltaX=160`, `walkDeltaX=163`, `uniqueLegR/ShinR/ArmR/FootR=6/6`, `PAGE ERRORS: NONE`).

## 2026-12-20 — Integrasi 5-Fase Stage Sketchbook WebP Style 2.0 & Ending Danau (`0.40.0-alpha`, branch `feat/sketchbook-stages-v2`, STATIC_ONLY — belum build/push)
- Berbasis clone `ujang-monorepo` (`0d1c820`, `0.39.1-alpha`) tanpa menimpa `ujang-monorepo` atau `main`; seluruh perubahan dikerjakan di branch terpisah **`feat/sketchbook-stages-v2`** dengan aturan *Replace, Don't Layer* dan scoping `[data-ui="style-2"]`.
- **Fase 1 (Aset & Lapisan Stage 1–3):** 11 aset WebP cutout (`stage_1..3_cutout.webp`, `cloud_1..4.webp`, `parachute.webp`, `stage_final_lake_cutout.webp`, `stage_final_water_front.webp`, `stage_final_water_only.webp`) disalin ke `frontend/implementation/public/assets/stages/`. `SketchbookStageLayer.tsx` + `SketchbookSmokeCanvas.tsx` menggantikan `StageArtwork` pada `WorldScreen.tsx` dan `WorldIntroOverlay.tsx` (awan bergerak ke kiri, asap cerobong organik Stage 3 di balik mulut cerobong mengarah ke kiri menuju Momo).
- **Fase 2 (Hitbox & Geometri Stage 1–3):** `stage-geometry.ts` diselaraskan 1:1 terhadap kontur piksel 16:9 (`800x450`) seluruh tebing, 4 pilar berundak, jurang duri, bangunan cerobong, balkon kayu Terjun Payung, menara kanan, spawn, dan goal; diverifikasi optik lewat overlay piksel dan disinkronkan ke `stage-geometry.test.ts`, `solid-building-sides.test.ts`, `creation-rotation.test.ts`, `level2-footprint.test.ts`, serta `e2e/lib/level-plans.json`.
- **Fase 3 (Asap Ringan Kanvas Level 3):** `CanvasScreen.tsx` menambahkan pita asap arang ringan di sisi kiri saat `level.stage === 3 && !stamp` (`mode="canvas"`, >80% bidang gambar tetap putih bersih).
- **Fase 4 (Ending Danau & Thinman V1 → Alive V2):** `CenterArt.tsx`, `ParachuteScene.tsx`, `PondScene.tsx`, `pond-timeline.ts`, `usePondWalkerLoop.ts`, dan `ending.css` di-upgrade memakai Danau Sketchbook WebP, parasut WebP, masker air depan `stage_final_water_front.webp`, ombak gambar tangan, FX kanvas cipratan/riak/gelembung/cahaya biru-oranye naik dari dasar danau, serta transformasi Thinman V1 Sketchbook → V2 Alive putih gaya Momo (`#fffdf7`).
- **Status verifikasi (`STATIC_ONLY`):** `scripts/bump_version.py --check` (`ok 0.40.0-alpha`), audit aset 11/11 WebP, resolusi import TS/TSX, scoping CSS `[data-ui="style-2"]`, overlay optik hitbox Stage 1–3, dan simulasi kinematik 50Hz `level-plans.json` lulus. **`npm run build`, Vitest, dan Playwright sengaja belum dijalankan** sesuai instruksi Owner CAN (menunggu build lokal via MCP di laptop). `DECISIONS.md`, `momo-art.ts`, dan logika DIAS (`backend/` logic, `train/`, `weights/`, `frontend/admin/` logic) tidak disentuh.

## Status aktif — Style 2.0 (`0.39.0-alpha`; dokumentasi lokal `0.39.1-alpha`)
- Branch `exp/style-2-on-0.39`, source `e784c36`; Style 2.0 sudah di-commit. Sinkronisasi docs lokal belum commit/push. Metadata runtime tetap `0.39.0-alpha`; rincian file dan bukti di `docs/report/2026-12-17-documentation-version-sync.md`.

## 2026-12-17 — Konsolidasi Resmi **Style 2.0** Zero-Overlap (`D-20261217-01`, patch lokal — belum di-push)
- Sistem visual frontend resmi dikonsolidasikan menjadi **Style 2.0** (`[data-ui="style-2"]`, `app/styles/200-style2-fonts.css`..`204-style2-momo.css`): seluruh base neobrutalism lama, blok `:where(...)` fallback, dead selector prototipe, dan 180+ tumpang-tindih properti lintas-file maupun intra-file telah dibersihkan menjadi arsitektur CSS single-owner (nol timpaan) dengan paritas visual penuh terhadap `https://dev.momominum.tech`.
- Keputusan formal dicatat di `contexts/can/DECISIONS.md` (`D-20261217-01`) dan spesifikasi aktif di `frontend/implementation/DESIGN.md`.

## 2026-12-16 — Rilis `0.38.0-alpha`: Kartu Paket 5 Tengah + Confirm di Bubble Momo, Page-Lift `/levels`, Aset Vektor Crisp `0.36`, & Drag Smooth (di-push ke `main`)
- Seluruh revisi lanjutan pasca `rev-from0.38.0.pdf` terpasang langsung di `/home/user_06/projects/sketchbook-dev-main-20261126` (di-commit & di-push ke `origin/main` atas izin eksplisit Owner 2026-12-16): (1) 3 kartu tutorial tetap memakai behavior animasi 3D + dock potret oranye tinggi (`46x57`, size lama), tetapi visual saat terbuka memakai layout Paket 5 (header hijau tipis `~50px` judul kiri + 3 bar step kanan, panggung dot-grid penuh tanpa daun kiri hijau & tanpa tombol pil web, tekstur & ikon asli 0.36, Kartu 2 Thinman statis + 20 benda inline dot + `Hiasan`, Kartu 3 5 ikon alat SVG asli) dan ring confirm cubit `0.37.0` menyatu langsung di dalam bubble Momo (`.r83-bubble--tut-confirm`, `0px` overlap); (2) `/levels -> /level1..3` diganti menjadi lembaran kertas dot-grid `.bm-sheet` penuh yang terangkat mulus melewati ring spiral (`yPercent: -102`, bayangan tepi bawah halaman, tanpa perspektif trapesium miring & tanpa pita menabrak ring); (3) Thinman (16 keyframe `character-a-svg.ts` aset asli `0.36`), kreasi siswa (`generateSketchSvg`), & pill label dirender lewat `WorldVectorLayer.tsx` 100% vektor SVG tajam anti-burik di atas physics KAPLAY; (4) drag & drop placement dioptimasi nol-reflow (cache `committedBoxes`/`committedJson`/`geometryJson`, cache `surfaceRect`, gerak GPU `translate3d`, dan layer GPU statis `svg.art-svg` anti-repaint `feTurbulence`).
- **Status Git & Tunnel:** build produksi (`NEXT_PUBLIC_PREDICTION_MODE=partner`, `NEXT_PUBLIC_PREDICTION_ENDPOINT=https://dev.momominum.tech/predict`) aktif di `https://dev.momominum.tech`, sudah di-commit & di-push ke `origin/main` (`0.38.0-alpha`).
- **Bukti:** `bump_version.py --check` (`ok 0.38.0-alpha`), `tsc --noEmit` 0 error, `eslint` 0 warning, Vitest R8.3 & runtime `27/27` (`184/184`), `next build` `28/28`, `local5555=200`, `tunnel=200`, dan live Chromium E2E penuh (`verify_fix4.mjs`: `ALL_FIX4_E2E_CHECKS_PASSED!`, `0` console/page/HTTP error, termasuk real Dias `POST /predict` + inspeksi visual 9 screenshot termasuk closeup Thinman+tangga).

## 2026-12-15 — Rilis Revisi UX/NUI Blackbox, 5-Band Toolbar Snap, & Brosur Interaktif Momo (`0.37.0-alpha`, di-push ke `main`)
- Seluruh item P0/P1 `R-BT1211-01` s.d. `-06`, lock 5 pita vertikal toolbar kanan (`resolveToolbarSnap` + badge pinch `.nui-badge` di kiri luar pil tools), satu Momo alert (`HandReacquireAlertProvider`), `CanvasCursor` adaptif cermin cam tanpa multi `drop-shadow`, `DreamLoader` Opsi 2 non-"Zzz" (`"Hai, <nama>! Selamat datang, ya!"`, `2400 ms`), Opsi 1 D-pad `Kiri/Kanan/Lompat` + Opsi 2 joystick, detektor stuck `3,5 detik`, saran gambar tiap level model laci krem horizontal di bawah bubble Momo, 3 kartu tutorial tetap berformat brosur bifold asli (flip & proporsi utuh) dengan daun kiri tanpa paragraf penjelasan (hanya headline + ring CTA) dan Momo terbang aktif lintas kedua daun brosur & bereaksi live, Kartu 3 opsional `Maju`, serta pemulihan kamera lintas tab (`localStorage` + `ended` listener) **telah diterapkan langsung tanpa CSS timpa** dan aktif di `https://dev.momominum.tech`.
- Seluruh perbaikan `0.36.0-alpha` Dias (`R-D1209`), `#gate`, `DreamLoader`, no emoji, no `()`, serta kontrak backend/admin tetap terjaga. Sudah di-commit & di-push ke `origin/main` atas izin Owner (`M-052`).
- Bukti: `bump_version.py --check` (`0.37.0-alpha`), `typecheck` 0 error, `next lint` 0 warning, Vitest 17/17 suite (`121/121` tes lulus), `next build` 28/28 (`partner`), serta Playwright live Chromium di `https://dev.momominum.tech`. **Belum diuji:** kamera fisik webcam nyata, perangkat tablet SMP di kelas, dan penulisan Bab 4 buku PA (`R-BT1211-08`).

## 2026-12-14 — Arsip catatan Blackbox Testing & Bimbingan Prof 2026-12-11 (0.36.1-alpha, dokumen saja)
- Catatan lengkap hasil uji lapangan 4 responden (Iqbal, Haris, Teman Dias, Responden 4), uji mandiri Farchan di `0.36.0-alpha`, serta transkrip verbatim bimbingan Prof Tri Budi (11 Desember 2026) diarsipkan di `contexts/can/meetings/blackbox-testing-2026-12-11/2026-12-11_rekap-masalah-prioritas-dan-verbatim-testing.md`.
- **Kode `main` (`8f08a7e`, `0.36.0-alpha`) sengaja tidak diubah dulu (`M-050`):** usulan revisi P0/P1/P2 dicatat sebagai **`Belum dikunci`** di `contexts/can/DECISIONS.md` (`D-20261211-01` kendali Thinman Opsi 1 vs Opsi 2 + anti-stuck; `D-20261211-02` lepas cubit/filter NUI, bug kamera hitam, kejelasan UI/latihan alat; `D-20261211-03` jalur fallback resmi Tablet/Mouse/Sentuh & opsi judul PA) dan `contexts/can/REVISIONS.md` (`R-BT1211`).
- Semua perbaikan `0.36.0-alpha` dari Dias (`R-D1209`: `WorkerOwnerGuard`, pinch jarak 3D, YOLO OFF default, `CanvasCursor` global, `R1_OUTLIER_JUMP`, sprite Thinman 3x, prefetch KAPLAY, 20 benda Kartu 2) tetap dipertahankan; aturan baku `#gate`, `DreamLoader`, no emoji, dan no teks dalam kurung di UI game tetap berlaku.

## 2026-12-09 — Pembersihan single-source r8.3, balik layout sampul, dan hapus alur nama sampul (0.34.0-alpha, branch `ujang-monorepo`)
- Tampilan tunggal: **r8.3 (`Sketchbook Universe`)** lewat `R83SketchbookShell.tsx`. Sisa legacy (`LegacySketchbookApp`, CSS `00`–`105`, flag `NEXT_PUBLIC_UI_R83`, `proto-html/`, aset Momo lama) serta dead CSS penggaris/nama telah dihapus total.
- Sampul (`/onboarding/cam`): gerbang TNC kamera hijau `#gate` dipindah ke kiri dan kartu kamera oranye `#camera` + Momo ke kanan secara struktural di layout sampul (`cover-layout.ts`, `CoverScreen.tsx`, `CameraConsentGate.tsx`, `cover.css`), tanpa lapisan timpa CSS.
- Alur pasca-sampul: `NameStep`, `NameConfirm`, `stt-lab.ts`, dan teks `"SIAPA NAMAMU?"` di sampul dihapus total (selaras `D-20261126-03` — nama diketik di `DreamLoader`); setelah buku terbuka di `/onboarding/cam`, layar langsung masuk ke `/onboarding/card` (`TutorialScreen`).
- Dokumen & versi disinkronkan ke **`0.34.0-alpha`** melalui `scripts/bump_version.py`, dan telah dipush ke `ujang-monorepo` serta **`main`** atas instruksi eksplisit Owner 2026-12-09 (fast-forward dari `de7f1de`, belum deploy); usulan `D-20261209-01` tetap menunggu `SETUJUI` Owner bila ingin dikunci aktif di `DECISIONS.md`.
- Batas bukti & risiko: webcam fisik dan full suite 208-file pada kondisi lingkungan Linux/model ONNX lokal tidak diulang pasca edit final (12 berkas suite NUI/model/Windows bawaan baseline `main` gagal saat snapshot penuh sebelum edit terakhir; uji subset terarah pasca edit final lulus).

## 2026-11-26 — Migrasi UI r8.3 (0.32.1-alpha, di-push ke `main` 2026-11-26)
- Tampilan bawaan: r8.3 (nama panggilan diketik di DreamLoader, tanpa penggaris/STT). "Lewati" mengikuti sandbox, Alt+Q, saklar admin/skrip.
- Keputusan D-20261126-03 s.d. -06 disetujui Owner: identitas tanpa STT, onboarding/tutorial, pemisahan NUI produk/lab, tiga tingkat interaksi. Revisi mekanisme ring berbasis kursor belum terbukti dikerjakan; tools kanvas tetap. Source main yang diaudit `4c71664`, versi 0.32.1-alpha; tidak ada pengujian ulang atau deploy dalam rekonsiliasi dokumentasi ini.
- `origin/main` 0.30.3-alpha sudah digabung. Kode terakhir `64248dc`.
- Bukti: tsc 0 error; lint 0 warning; unit tanpa kegagalan baru (38 kegagalan bawaan main; satu tes tampilan lama tidak stabil saat jalan paralel); tes backend 21/21; E2E r83-flow 42/42 (sebelum Alt+Q); telusur penuh hanya dengan Alt+Q sampai ending; cek data skip vs manual dengan model asli. Webcam fisik, klik halaman admin, dan E2E tampilan lama: NOT_TESTED.
- Masalah yang diketahui: siswa yang membuka tab baru tercatat sebagai siswa baru (kelas bisa "penuh"); join bernomor dengan `client_id` yang sama membalas HTTP 500 (hanya bisa terjadi dari tampilan lama atau klien API, tampilan r8.3 tidak mengirim nomor).
- Berikutnya: revisi Owner yang sedang dikumpulkan, review Dias, uji webcam.

## 2026-11-19 — NUI Lab Persistent Benchmark Recorder + R20 C4/C7 CPU Worker Integration (0.27.0-alpha, UNIT 210/210, E2E PASS, BUILD 24/24, WEBCAM NOT_TESTED)
- **Upgrade Recorder (`/nui-lab*`):** Ekstensi kompatibel `lab-recorder.ts` (`src/components/nui-lab/bench/`) dengan gerbang consent numerik eksplisit, IndexedDB + batched `ChunkWriter`, perekaman otomatis multi-trial lintas `/nui-lab`, `/nui-lab/gesture`, `/nui-lab/canvas`, dan `/nui-lab/diagnostics`, recovery `interrupted` saat reload/crash, peringatan kuota + counter `droppedRecords`/`storageFailures`, pemisahan label `pointer` vs `gesture`, label GT manual (`UNLABELLED` default), dashboard perbandingan terpisah per konfigurasi, serta ekspor 1 klik JSON (`nui-lab-bench-export/1`) + CSV & hapus data lokal di browser. Zero gambar/video/audio/identitas/upload.
- **Engine NUI Lab (CPU-only & Fail-Closed SHA-256):** Pemilih eksplisit `R19 C0` (`122,768 B`, baseline), `R20 C4` (`73,275 B`, student utama), dan `R20 C7 distilled` (`73,138 B`, pembanding) beserta mode `RAW` / `CLAHE` / `A4` (`A4v2` chroma-preserving Reinhard + motion-gated EMA + separable median-5) dan Web Worker `HandLandmarker` CPU-only (`delegate: "CPU"`, `CacheStorage` dedup, `WorkerOwnerGuard` anti-bystander).
- **Bukti:** `tests/nui-lab` 210/210 PASS (17 file), `tests/owner-build-manifest` 4/4 PASS, `tsc --noEmit` 0 errors, `npm run lint` 0 new warnings, `NEXT_PUBLIC_TEST_HOOKS=0 npm run build` 24/24 static pages, Playwright Chromium `--disable-gpu` static-export E2E PASS (`60.0 -> 60.0 FPS` delta 0, `0` LongTasks, `0` droppedRecords, 3 trial terpisah `r20-c4`/`r19-c0` gesture+canvas w/ `pointerStrokes=1`, `reloadRecoveryShowsInterrupted: true`, `validateExportFile` 0 masalah & `reanalyzeExport.ok: true`). CDP cold transfer NUI Lab `10,966,014 B` (`10.46 MiB` < 25 MB PASS under `deploy/Caddyfile` zstd+gzip).
- **Temuan jujur lintas-scope (tidak disentuh):** Audit CDP pada Student SPA `main` unmodified (`/onboarding/cam -> /canvas1 -> /level1`) menunjukkan `26,801,677 B` (`25.56 MiB`, FAIL < 25 MB) karena `src/camera/hand-landmarker.ts` mengunduh `hand_landmarker.task` 3×; sengaja tidak diubah karena berada di luar ruang lingkup NUI Lab.
- **Webcam fisik (`N1..N6`):** `NOT_TESTED` — R20 tetap `[WIP]`. Sumber R20 selektif dari `research-can@b0f43f0` (bukan merge branch).
- **Game siswa, storyline, HITL, backend logic, contracts, DECISIONS.md, SOUL.md:** tidak disentuh (hanya metadata versi monorepo `0.27.0-alpha` via `bump_version.py`).
- Handoff: `frontend/implementation/docs/execution/NUI_R20_BENCHMARK_RECORDER_HANDOFF_2026-11-19.md`.

## 2026-11-18 — R19 G4 Hybrid sebagai satu-satunya engine NUI Lab (0.26.0-alpha, UNIT 195/195, BUILD 24/24, WEBCAM NOT_TESTED)
- **Engine:** `R19 G4 Hybrid = G1 Geometry + G3 MLP [82→96→48→3] + PistolVirtualKeyFSM`. R18 UX3, Baseline, R17, semua toggle pemilihan engine dihapus dari UI NUI Lab.
- **Model:** `/models/r19-pistol-model.json` (122,768 B, sha256 `c6130bd56850534889372a7295d45e7704083cbf60115626cd08b57c6e000293`). Loaded on-demand, fail-closed: jika gagal dimuat tampilkan error bahasa Indonesia + retry, bukan fallback diam ke engine lama.
- **Routes:** `/nui-lab` (landing R19, passive camera API, no getUserMedia on mount), `/nui-lab/gesture` (full R19 diagnostics, virtual keyboard Left/Jump/Right, MLP softmax probabilities berlabel), `/nui-lab/canvas` (R19 pinch draw, 5-finger erase, swipe undo/redo, pointer fallback; pistol read-only), `/nui-lab/diagnostics` (render `<NuiLabPage variant="gesture" />`, tidak ada server redirect).
- **Lifecycle guards:** `visibilitychange` → `releaseAll("browser-hidden")`, track `ended` → `releaseAll("stream-ended")`, route change/unmount → reset state. Zero ghost PRESS, zero stuck key.
- **Bukti:** `tests/nui-lab` 195/195 PASS (14 file); `tests/app/domain/prediction/events/config/api/manifest` 327/327 PASS; `tsc --noEmit` 0 errors; `npm run lint` 0 new warnings; `NEXT_PUBLIC_TEST_HOOKS=0 npm run build` exit 0, 24/24 static pages.
- **Kegagalan pra-ada (bukan regresi R19):** 13 tes di `tests/input/tests/camera` (fist-erase/GPU baseline, tercatat REVISIONS R16-10 dan CHANGELOG 0.25.0-alpha).
- **Webcam fisik:** `NOT_TESTED` — tes sintetis tidak diklaim sebagai bukti webcam.
- **Sumber R19:** `research-can/r19/candidates/` (selektif, bukan raw sandbox). `research-can` tidak dimerge ke `main`.
- **Game siswa, backend, contracts, DECISIONS.md, SOUL.md:** tidak disentuh.
- Handoff: `frontend/implementation/docs/execution/NUI_R19_LAB_INTEGRATION_REPORT_2026-11-18.md`.

## 2026-11-18 — R18 UX3 Live Lab sebagai engine NUI (0.25.0-alpha, UNIT 195/195, WEBCAM NOT_TESTED)
- Sesi ini **sudah digantikan oleh R19 G4 Hybrid (0.26.0-alpha)**. R18 UX3 dihapus dari UI NUI Lab per mandat Owner 2026-11-18.
- Handoff lama: `frontend/implementation/docs/execution/NUI_R18_UX3_LIVE_LAB_HANDOFF_2026-11-18.md`.

## 2026-11-17 — NUI R17-01 REV4: lima/tiga jari, pinch, swipe, R&D (0.24.0-alpha, UNIT + DATASET, WEBCAM NOT_TESTED)
- Lab saja (`experimentalRobust`); game memakai aturan lama. Jempol dinilai di koordinat lateral terkoreksi aspek, pinch lab masuk 0.30 / lepas 0.42 pada geometri terkoreksi aspek, penghapus memotong segmen antar-titik, Undo/Redo lab lewat FSM geser (kandidat uji: satu jari kiri = Undo, dua jari kanan = Redo; **bukan keputusan**). Panel diagnostik R17 dan perekam angka landmark opt-in di `/nui-lab/gesture`.
- Landmark publik nyata (HaGRIDv2, 50,607 baris uji, 3,707 subjek): `four` erase-eligible 84.4% → 0.2%, `three` terbaca 3 jari 16.8% → 98.3%, `palm` 54.7% → 100%. Sisa risiko: tangan alami 33.8%, `grabbing` naik ke 18%.
- Pilot classifier landmark (LR/MLP kecil) lolos anggaran **hanya pada dataset**; webcam target NOT_TESTED, tidak dipasang ke gameplay atau lab. RD-06 tidak dimulai. IPN HandS landmark BLOCKED (Drive quota). Laporan: `frontend/implementation/docs/nui-rd/` dan `docs/execution/NUI_R17_REV4_HANDOFF_2026-11-17.md`.
- Vitest: set 22 tes gagal pra-ada identik sebelum/sesudah. `DECISIONS.md` tidak disentuh, PR #5 tidak di-merge.

## 2026-11-17 — Universal CAN SOP routing (0.23.0-alpha, static documentation)
- Root `AGENTS.md` is the universal entry for Claude Code, Antigravity and Codex. CAN instructions link SOUL A+B, governed DECISIONS, SOURCE_OF_TRUTH, NOW, REVISIONS, OWNER_MANDATES, WORKING_CONTEXT, PROJECT_MEMORY, team protocols, rules, skills and current code. The `contexts/` directory is the Owner Context Registry, not renamed.
- Antigravity root rule added and six CAN modular rules now have valid `trigger: always_on` YAML. Fresh sessions must explicitly read nested CAN SOP; this is not proof that a particular agent complied.
- New `contexts/can/SESSION_HANDOFF.md` tracks portable session status. Old 2026-11-05 execution handoff marked historical. NUI `0.22.0-alpha` source and draft PR #5 remain as before. `STATIC_ONLY / NOT_TESTED` for runtime and new agent behavior.


## 2026-11-16 — NUI Lab P0–P2 auto-lock/gesture baseline-vs-experiment (0.22.0-alpha)
- `main`: NUI Lab punya auto-reacquire saat kamera benar-benar kosong, safety untuk multi-hand ambiguitas, sesi aksi baru tanpa stale ink, finger-state diagnostics, pinch ratio dan A/B rules. Game siswa tetap memakai aturan default tanpa eksperimen.
- Evidence: JS V8 synthetic lock 12/12 PASS, tes source baru ditulis namun belum dijalankan via Vitest, tidak ada webcam/browser/build/deploy. `STATIC_ONLY / NOT_TESTED`; Ujang perlu verifikasi.
- No fingerprint, training dataset atau swipe Undo/Redo. Handoff `frontend/implementation/docs/execution/NUILAB_AUTOLOCK_HANDOFF_2026-11-16.md`.


## 2026-11-16 — NUI Lab di `main` (0.21.0-alpha, STATIC_ONLY)
- Instruksi Owner memindahkan NUI Lab dari workflow branch ke URL monorepo aktif agar tunnel dev Ujang tetap menggunakan `main`. Routes `/nui-lab`, `/nui-lab/gesture`, `/nui-lab/canvas`, `/nui-lab/diagnostics` ada di frontend Next.js, tanpa alur game.
- Pemetaan drawing game dan lab: pinch Coret, 5 jari Hapus, satu jari Undo, dua jari Redo; kepalan tidak menghapus. Canvas lab memakai cursor, stroke smoothing, Momo, dan alat fallback mouse/touch.
- FullFrameHandLock lab memilih satu tangan dari semua lokasi frame tanpa face ROI; jika kehilangan/ambigu butuh relock eksplisit. Ini bukan verifikasi biometrik dan tidak mengatasi hilangnya landmark di pinggir frame secara ajaib.
- Integrasi source ke `main` mempertahankan 13 commit gameplay yang ada di `main`; `ujang-monorepo` tidak ditimpa. Belum ada npm/CI/build/webcam/tunnel (`STATIC_ONLY / NOT_TESTED`). Lihat `frontend/implementation/docs/execution/NUILAB_MAIN_HANDOFF_2026-11-16.md`.

---

## Sumber asli: `contexts/can/SESSION_HANDOFF.md`

# CAN Agent Session Checkpoint — 2026-12-24 (`0.40.18-alpha`, branch `dev-can`)

- Basis `dev-can` (`78dfdaea`, sebelumnya `ujang-monorepo`), dinaikkan via `scripts/bump_version.py` ke **`0.40.18-alpha`** (`ok 0.40.18-alpha`).
- **Yang masuk:** `momo-style-2.patch` (Momo tanpa outline, warna tertanam di SVG, `app/styles/momo-character.css` sebagai pemilik tunggal tampilan Momo, `.r83-momo` → `.s2-momo`, guard test `tests/features/shared/momo-style-2.test.ts`), plus `docs/design/VISUAL-STYLE.md` & `docs/design/MOMO.md` yang saling dirujuk oleh `AGENTS.md`, `contexts/can/AGENTS.md`, `frontend/implementation/AGENTS.md`, `frontend/implementation/DESIGN.md`, `ARCHITECTURE_ACTUAL.md`, `README.md`, `NOW.md`, dan `contexts/can/NOW.md`.
- **Bukti:** `npm run typecheck` (0 error), Vitest terkait `4/4` suite (`25/25` lulus), `NEXT_PUBLIC_TEST_HOOKS=0 npm run build` (`29/29` halaman statis). **Belum diuji:** full Vitest suite, `e2e/`, screenshot visual & kamera fisik (`NOT_TESTED`).
- **Langkah berikutnya:** uji visual screenshot Momo (bandingkan cover/loader/gameplay) dan jalankan full suite/`e2e/` bila diperlukan.

---

# CAN Agent Session Checkpoint — 2026-12-20 (`0.40.0-alpha`, branch `feat/sketchbook-stages-v2`, STATIC_ONLY — belum build/push)

- Repo kerja sandbox berbasis clone `ujang-monorepo` (`0d1c820`, `0.39.1-alpha`); `ujang-monorepo` dan `main` tidak disentuh. Seluruh 5 fase integrasi Style 2.0 Sketchbook Stages & Ending Danau di-commit lokal pada branch **`feat/sketchbook-stages-v2`** (`0.40.0-alpha` via `scripts/bump_version.py --check` = `ok 0.40.0-alpha`).
- **Ringkasan 5 Fase:** (1) 11 aset WebP di `public/assets/stages/` + `SketchbookStageLayer.tsx` + `SketchbookSmokeCanvas.tsx` terpasang di `WorldScreen.tsx` & `WorldIntroOverlay.tsx`; (2) `stage-geometry.ts` diselaraskan 1:1 ke kontur piksel Stage 1–3 (verifikasi optik lulus) + `stage-geometry.test.ts`, `solid-building-sides.test.ts`, `creation-rotation.test.ts`, `level2-footprint.test.ts`, dan `e2e/lib/level-plans.json` diperbarui; (3) pita asap kiri ringan Level 3 terpasang di `CanvasScreen.tsx`; (4) Ending Danau Sketchbook + parasut WebP + masker air depan + ombak tangan + FX cipratan/cahaya biru-oranye + Thinman Alive V2 putih gaya Momo di `CenterArt.tsx`, `ParachuteScene.tsx`, `PondScene.tsx`, `pond-timeline.ts`, `usePondWalkerLoop.ts`, dan `ending.css`; (5) versi & dokumentasi CAN (`VERSION`, `CHANGELOG.md`, `contexts/can/NOW.md`, `contexts/can/SESSION_HANDOFF.md`) diselaraskan tanpa mengubah status `DECISIONS.md` atau logika DIAS.
- **Status Uji:** `STATIC_ONLY` — build (`npm run build`), Vitest, dan Playwright sengaja belum dijalankan sesuai instruksi Owner CAN. **Catatan penting untuk QA/Vitest nanti:** pada `stage_2_cutout.webp`, jarak antar 4 pilar berundak (~58–62 px, naik 32–41 px) masih dalam jangkauan lompatan alami `WALK_SPEED=130 / JUMP_FORCE=520`, sehingga tes ketat `level-solvability.test.ts` / `level2-footprint.test.ts` yang mensyaratkan Stage 2 tidak bisa dilewati dengan 0–1 objek perlu diperiksa saat run Vitest lokal di laptop.
- **Langkah berikutnya:** Jalankan build & uji lokal (`npm run typecheck`, `npm test`, `npm run build`) melalui MCP di laptop CAN saat Owner siap.

---

# CAN Agent Session Checkpoint — 2026-12-17 (`0.39.1-alpha` docs-only; not pushed)

- Repo `/home/user_06/projects/sketchbook-dev-main-20261126`, branch `exp/style-2-on-0.39`; implementation HEAD `e784c36` (`0.39.0-alpha`). Documentation sync is local/uncommitted; no commit, push, merge or deploy.
- Root `VERSION`, both `package.json`, `backend/app/main.py` and `CHANGELOG.md` are synced to `0.39.1-alpha` by `scripts/bump_version.py` (docs-only; semantic product version unchanged). `scripts/bump_version.py --check` confirms agreement.
- Touched active docs: root README/NOW/CHANGELOG; CAN NOW/WORKING_CONTEXT/PROJECT_MEMORY/SESSION_HANDOFF; frontend README/DESIGN/architecture/run guide; shared architecture; version metadata. Untracked thesis bundle, backup tree and prototypes untouched. Report: `docs/report/2026-12-17-documentation-version-sync.md`.

---


- **Status branch & kerja:** bekerja di `/home/user_06/projects/sketchbook-dev-main-20261126` (`main`), versi monorepo diselaraskan via `scripts/bump_version.py` ke **`0.37.0-alpha`** (`VERSION`, kedua `package.json`, `backend/app/main.py`, `CHANGELOG.md`) dan di-push ke `origin/main` atas izin eksplisit Owner (`M-052`).
- **Yang aktif di `main` & DEV (`https://dev.momominum.tech`):** `R-BT1211-01` s.d. `-06` + `resolveToolbarSnap` 5 slot kanan (`220 ms`, magnet `44 px`, `right: 26px`) + badge pinch `.nui-badge` di kiri luar pil tools + saran gambar tiap level model laci krem horizontal menempel di bawah bubble Momo (`r83-bubble--rec`) + 3 kartu tutorial brosur bifold asli tanpa paragraf penjelasan dengan Momo terbang interaktif di sisi luar `.tut-play` (`r83-bubble--tut`) + satu Momo alert + `CanvasCursor` adaptif cermin cam tanpa multi `drop-shadow` + `DreamLoader` Opsi 2 non-"Zzz" (`2400 ms`) + kamera lintas tab (`localStorage` & `ended` liveness) + Kartu 3 opsional `Maju` + D-pad `Kiri/Kanan/Lompat` + detektor stuck `3,5 dtk` + pengaman flick anti double-jump.
- **Terjaga utuh dari `0.36.0-alpha` Dias (`R-D1209`):** `WorkerOwnerGuard` `350 ms`, `pinchRatio` 3D P4-P8, YOLO OFF default, `R1_OUTLIER_JUMP`, sprite 3x, prefetch KAPLAY, Kartu 2 20 benda, plus invarian `#gate`, `DreamLoader`, zero emoji/parentheses UI.
- **Terbuka:** penguncian formal `SETUJUI D-20261211-01..-03`, uji kamera webcam nyata + perangkat tablet SMP (`R-BT1211-07`), dan penulisan Bab 4 PA (`R-BT1211-08`).

# CAN Agent Session Checkpoint — 2026-12-14 (arsip 0.36.1-alpha)

- Repo kerja `/home/user_06/projects/sketchbook-dev-main-20261126` berbasis `origin/main` `8f08a7e` (`0.36.0-alpha`), dinaikkan metadata dokumennya ke **`0.36.1-alpha`** via `scripts/bump_version.py --type Dokumen --bump patch` (hanya dokumentasi/versioning; belum commit/push dan tidak mengubah/mem-build ulang kode game/backend/DEV).
- Arsip testing & bimbingan Prof (11 Des 2026): `contexts/can/meetings/blackbox-testing-2026-12-11/2026-12-11_rekap-masalah-prioritas-dan-verbatim-testing.md`; disinkronkan ke `contexts/can/DECISIONS.md` (`D-20261211-01..-03` **Belum dikunci**), `contexts/can/REVISIONS.md` (`R-BT1211`), `contexts/can/project/OWNER_MANDATES.md` (`M-050`), `contexts/can/NOW.md`, root `NOW.md`, `CHANGELOG.md`, dan `contexts/dias/NOW.md`.
- Pengaman agar tidak keliru di sesi berikutnya: (1) rujukan patch `fix/ux-nui-intuitive` pada catatan testing belum tergabung ke `main` (`R1_PINCH_RELEASE_MIN_MS = 150`, `R1_ONE_EURO_BETA_PINCH = 0.004`, `JOY_BASE = 0.35` masih aktif di `8f08a7e`); (2) perbaikan `0.36.0-alpha` dari Dias (`R-D1209`) wajib dijaga jangan rusak; (3) **jangan ubah kode dulu** sebelum Owner memilih & menyetujui `D-20261211-01..-03`.

# CAN Agent Session Checkpoint — 2026-12-09

- Repo kerja: branch **`ujang-monorepo`** dan **`main`** kini berada pada rilis **`0.34.0-alpha`** (sinkron via `scripts/bump_version.py`; dipush ke `main` secara fast-forward dari `de7f1de` atas instruksi eksplisit Owner 2026-12-09, identity lokal `lustresense` tanpa AI trailer; belum deploy).
- Perubahan utama sesudah `main` (`de7f1de`): (1) `r83-cleanup` menghapus shell lama, `NEXT_PUBLIC_UI_R83`, 24 CSS `00`–`105`, `proto-html/`, dan aset `momo.svg`/`momo-placeholder/`; (2) sampul `/onboarding/cam` dibalik posisinya secara bersih (gate hijau kiri, kartu kamera oranye + Momo kanan, tanpa CSS timpa); (3) fase `"SIAPA NAMAMU?"` / `NameStep` / `stt-lab` di sampul dihapus total agar setelah buka buku langsung masuk `/onboarding/card` (`TutorialScreen`), sejalan `D-20261126-03`.
- Catatan governance: `DECISIONS.md` memperbarui catatan rekonsiliasi teknis di `D-20261126-01` & `-03` tanpa mengubah status persetujuan lama atau mengarang ID keputusan baru secara sepihak; balik layout sampul (`#gate` kiri / `#camera` kanan) menunggu penguncian eksplisit Owner bila ingin dijadikan `D-...` permanen.
- Pekerjaan terbuka: verifikasi kamera fisik (`WEBCAM_NOT_TESTED` pada checklist G9), konfirmasi `SETUJUI D-20261209-01` bila Owner ingin mengunci balik-layout sampul di `DECISIONS.md`, dan deploy setelah backup DB.

# CAN Agent Session Checkpoint — 2026-11-26

- Di-push ke `main` 2026-11-26 atas perintah Owner, versi `0.32.1-alpha` (commit game `64248dc`). `main` sebelum migrasi tersimpan di branch `backup/main-sebelum-r83`.
- Commit lokal `c8a9cfb`, `f115612`, dan `9b6b0f2` ternyata memiliki tree rusak (entri folder ganda, file admin dan kontrak hilang dari commit; file di disk utuh). Commit itu tidak di-push; riwayat disusun ulang dari index dan dicocokkan dengan disk. Sebelum push, periksa isi commit, bukan hanya `git status`.
- Keputusan baru: D-20261126-01 (tampilan r8.3), -02 (Lewati), -03 (nama ketik tanpa STT/penggaris), -04 (onboarding/tutorial), -05 (pemisahan NUI produk/lab), -06 (tiga tingkat interaksi). Empat keputusan terakhir telah disetujui Owner; revisi ring kursor belum terbukti diimplementasikan. Jangan lanjutkan STT hanya karena stub/routing tersisa. Rekonsiliasi dokumentasi berdasarkan main `4c71664`; tidak ada perubahan kode atau deploy.
- Bukti: tsc 0 error; lint 0 warning; unit tanpa kegagalan baru (38 kegagalan bawaan main; satu tes tampilan lama tidak stabil saat jalan paralel); tes backend 21/21; E2E r83-flow 42/42 (sebelum Alt+Q); telusur penuh hanya dengan Alt+Q sampai ending; cek data skip vs manual dengan model asli. Webcam fisik, klik halaman admin, dan E2E tampilan lama: NOT_TESTED.
- Masih terbuka: revisi Owner yang sedang dikumpulkan, review Dias untuk perubahan backend, backup database sebelum deploy, uji webcam.

# CAN Agent Session Checkpoint — 2026-11-19

This is a short portable handoff for switching Codex, Claude Code and Antigravity accounts. It is **not** a decision log. Always read root `AGENTS.md` and `contexts/can/AGENTS.md`, then check `git branch --show-current`, `git rev-parse HEAD` and `git status --short` before using this snapshot.

- Repository `lustresense/hitl-momo`. Working dir: `/srv/sketchbook/mediapipe-optimize/main-r19` (clone of `main`).
- **Current version:** `0.27.0-alpha` (bumped from `0.26.0-alpha` via `scripts/bump_version.py`).
- **Current task (2026-11-19):** NUI Lab persistent multi-trial benchmark recorder (`IndexedDB` + batched `ChunkWriter` + 1-click JSON/CSV browser export + crash/reload `interrupted` recovery) + R20 `C4`/`C7` CPU-only Web Worker & `A4v2` chroma-preserving low-light integration (preserving `R19 C0` baseline as explicit selectable comparator).
- **Pinned Models (`public/models/`, SHA-256 fail-closed):**
  - `r19-pistol-model.json` (`122,768 B`, sha256 `c6130bd56850534889372a7295d45e7704083cbf60115626cd08b57c6e000293`) — Baseline `R19 C0`
  - `r20-c4-model.json` (`73,275 B`, sha256 `e863ef1afe459a3b0a4cf0b0b2594a1db853b382d669add2d7be234e64710a27`) — Candidate `R20 C4`
  - `r20-c7-t4-model.json` (`73,138 B`, sha256 `66acbde9f73868f8e6afada647a6d513d7efab6252a937bf88dede933147d730`) — Comparator `R20 C7`
- **New/Updated NUI Lab source files in `main`:**
  - `frontend/implementation/src/components/nui-lab/bench/` — 16 modules (`schema`, `engines`, `stats`, `store`, `writer`, `export`, `manager`, `perf-monitor`, `env`, `config`, `canvas-tracker`, `r20-lowlight`, `worker-owner-guard`, `r20-hand.worker`, `r20-worker-client`, `BenchControls`)
  - `frontend/implementation/src/components/nui-lab/{NuiLabPage.tsx,NuiLabPage.css,lab-recorder.ts}`
  - `frontend/implementation/app/nui-lab/page.tsx`
  - `frontend/implementation/tests/nui-lab/{bench-recorder.test.ts,bench-worker-and-lowlight.test.ts,bench-ui-flow.test.tsx}`
  - `frontend/implementation/docs/execution/NUI_R20_BENCHMARK_RECORDER_HANDOFF_2026-11-19.md`
- **Test & E2E results:** `tests/nui-lab` 210/210 PASS (17 files); `tests/owner-build-manifest.test.ts` 4/4 PASS; `tsc --noEmit` 0 errors; `lint` 0 new warnings; `NEXT_PUBLIC_TEST_HOOKS=0 npm run build` 24/24 static pages; Playwright Chromium `--disable-gpu` static-export E2E PASS (`60.0 -> 60.0 FPS` delta 0, `0` LongTasks, `0` droppedRecords, `reloadRecoveryShowsInterrupted: true`, `validateExportFile` 0 errors, `reanalyzeExport.ok: true`); true CDP cold transfer on NUI Lab `10,966,014 B` (`10.46 MiB` < 25 MB PASS under `deploy/Caddyfile` zstd+gzip).
- **Pre-existing non-lab findings (NOT modified):** 13+ legacy tests in `tests/input/` & `tests/camera/` (fist-erase/GPU baseline from 0.25.0-alpha); true CDP audit on unmodified Student SPA `main` showed `26,801,677 B` (`25.56 MiB` FAIL < 25 MB due to `3×` `.task` fetch in untouched `src/camera/hand-landmarker.ts`).
- **Physical Webcam (`N1..N6`):** **`NOT_TESTED`**. R20 plan on `research-can@b0f43f01e226434d212a20437d24b00c31d583f3` remains `[WIP]`.
- **Scope strictly observed:** `app/level1..3`, `app/canvas1..3`, `app/onboarding/*`, `src/game/*`, `src/input/{gameplay-hand-driver,mediapipe-input,arbiter}.ts`, `src/camera/*`, `backend/` logic, `contracts/`, `DECISIONS.md`, `SOUL.md`, and running Caddy/Ujang services — NOT TOUCHED.
- **Next QA:** Ujang pulls `main` + runs `bash frontend/implementation/scripts/ujang-verify-web.sh`; Owner opens `/nui-lab`, consents, runs `N1..N6` physical night webcam paired tests across `R19 C0` / `R20 C4` / `R20 C7`, and downloads full JSON + CSV archive in 1 click.

---

## Sumber asli: `contexts/can/WORKING_CONTEXT.md`

# Working Context

### 2026-12-17 — Style 2.0 docs sync (`0.39.1-alpha`, docs-only; source `0.39.0-alpha`, `e784c36`)
- Branch `exp/style-2-on-0.39`; baseline implementation clean at `e784c36` before docs edits, three pre-existing untracked groups preserved. Documentation changes are local, not committed/pushed.
- `scripts/bump_version.py` synchronized metadata/changelog; `--check` to verify after edits. Details: `docs/report/2026-12-17-documentation-version-sync.md`.

### 2026-12-15 — Rilis `0.37.0-alpha` (`main` & DEV)
- Seluruh revisi P0/P1 `R-BT1211-01..-06` + `resolveToolbarSnap` 5 pita kanan + badge pinch `.nui-badge` di kiri luar pil tools, saran gambar laci krem horizontal `r83-bubble--rec`, brosur bifold tutorial tanpa paragraf dengan Momo terbang interaktif di luar `.tut-play` (`r83-bubble--tut`), satu Momo alert, `CanvasCursor` adaptif cermin cam tanpa multi `drop-shadow`, `DreamLoader` Opsi 2 non-"Zzz", kamera lintas tab (`localStorage` + `ended`), Kartu 3 opsional `Maju`, World D-pad `Kiri/Kanan/Lompat`, joystick longgar (`JOY_BASE=0.70`), dan detektor stuck `3,5 dtk` aktif di `/home/user_06/projects/sketchbook-dev-main-20261126` (`https://dev.momominum.tech`).
- Perbaikan Dias `0.36.0-alpha` (`WorkerOwnerGuard`, `pinchRatio` 3D, YOLO OFF, `R1_OUTLIER_JUMP`, sprite 3x, prefetch KAPLAY, Kartu 2) serta `#gate` & `DreamLoader` tetap utuh. Kamera webcam & perangkat tablet fisik belum diuji nyata.

### 2026-11-26 — UI r8.3 (baseline 0.32.1-alpha; main 4c71664)
- Nama: `DreamLoader.tsx` → `useR83AppState.ts` → `R83SketchbookShell.tsx` dengan `skipNameStep`. STT provider lama masih stub `unavailable`, route DEV tersisa; eksperimen eksternal bukan dependency/backlog produk (D-20261126-03).
- Desain D-20261126-04/-05/-06 mengunci onboarding, pemisahan lab dan tiga tingkat interaksi; revisi ring kursor belum terbukti dikerjakan. Tools kanvas tetap. Bagian lama merupakan riwayat, bukan mapping aktif game.
- Shell: `src/app/R83SketchbookShell.tsx`, layar di `src/features/`, NUI di `src/nui/`. UI **r8.3** adalah satu-satunya antarmuka aktif; tampilan lama (`LegacySketchbookApp`, CSS `00`–`105`) dan flag `NEXT_PUBLIC_UI_R83` telah dihapus. Pada sampul (`/onboarding/cam`), gerbang TNC hijau `#gate` di kiri dan kartu kamera oranye `#camera` + Momo di kanan, lalu setelah membuka buku langsung masuk ke `/onboarding/card` (input nama tetap di `DreamLoader`, tanpa `NameStep`/`stt-lab` di sampul).
- Build untuk dicoba di laptop: `npm run build:local`. Backend harus hidup; kalau mati, layar tebakan menampilkan kode `unknown`.
- Webcam fisik NOT_TESTED.

### 2026-11-16 — NUI Lab auto-reacquire & diagnostics eksperimen 0.22.0-alpha (STATIC_ONLY)
- Source `main` diperluas: `lab-hand-lock.ts`, `lab-analyzer.ts`, NUI Lab UI, opsi `experimentalRobust` di classifier/pipeline tanpa mengubah default game. Prioritas adalah hand tracking kontinu, auto-release saat tidak ada tangan, dan rearm tindakan pasca-acquire baru.
- Aturan lab baru menggunakan 2 sample kamera tanpa hand dan jeda 300ms sebelum melepaskan pemilik lama; jika background hand tetap terlihat, lock tidak dipromosikan. Parameter prototype; perlu tes kamera depan/crowd/distraksi.
- V8 direct lock test source 12/12 PASS (tes sintetis saja). npm/Vitest/build/real webcam **BELUM-TERBUKTI**. Opsional A/B UI, no raw dataset recorded.


### 2026-11-16 — NUI lab experiment masuk `main` (source only)
- Branch `nui-lab` sudah tidak ada di GitHub saat pengecekan. `ujang-monorepo` SHA 4d9ebb0 memiliki dua-ruang lab dan gesture 5-jari lebih baru dari `main` SHA 6e89a47. Integrasi terpilih pada `main` tidak menyentuh source gameplay baru.
- Routes App Router `/nui-lab`, `/nui-lab/gesture`, `/nui-lab/canvas`, `/nui-lab/diagnostics`; satu pipeline MediaPipe dengan gesture HUD/hand cursor/Momo dan strict full-frame hand lock.
- Koreksi `fist` inert, `countExtendedFingers === 5` Hapus. Test synthetic source tersedia, tetapi hasil build/webcam dan tunnel masih BELUM-TERBUKTI; Ujang pemilik QA/deploy.


Last updated: 2026-11-05 (sesi eksekusi teknis; diperbarui oleh IT ORCHESTRATOR atas permintaan Owner)

## NOW (baca ini dulu)
### GAMEPLAY 2026-11-16 — hitbox objek mengikuti gambar (dikerjakan dari `main`, M-036)
- `src/game/runtime/footprint.ts` `inkFootprint()` menghitung kotak objek dari gambar siswa (proporsi dijaga, diperbesar sampai kotak terbesar level); batas per bab di `src/game/object-limits.ts`. `createPendingCreation` memakainya; placement membaca ukuran hidup dari telemetry kanvas (`objectWidth/Height`).
- `integratedPlacementAllowed` menolak kotak di atas badan spawn Thinman dan bendera (`spawnBodyOf`); objek bahaya melukai hanya di dalam `hazardZone` (12% lebih kecil).
- `e2e/lib/level-plans.json`: tiap siklus membawa `w`,`h` (block 130,6 x 49,5 untuk Bab 3 siklus 1; spike 80,5 x 58,8). Alat: `e2e/collider-audit.mjs`, `e2e/signpost-shot.mjs`, `UNLOCK_ALL=1 LEVELS=n` untuk `normal-journey`.
- Bukti: `normal-journey` Bab 1-3, `recovery-paths` 16/16, `finish-thumb-flow` 12/12, `route-canvas` 15/15 (mock, mouse+keyboard); kamera fisik NOT_TESTED. Rincian `frontend/implementation/docs/execution/gameplay/README.md`.

### KOREKSI OWNER B04-004 2026-11-15 — stream-ready replaces waving (0.18.1-alpha)
- Owner secara eksplisit menolak implementasi 0.18.0-alpha yang mempertahankan wave dan meminta PRD REV-B04 opsi kamera ON diterapkan. Keputusan produk D-20261115-03, mandat M-035.
- `GlobalCamera` cover kini tanpa WaveTracker/ring wave/nudge. Setelah getUserMedia dan playback video berhasil, satu kali `wakeMomo()` menjalankan animasi kamera PIP, Momo kaget/terbang, chat perkenalan, jempol menuju penggaris. Kamera OFF atau permission ditolak, video gagal, stale request tidak otomatis membangunkan Momo. Fallback manual saat tidak ada kamera tetap.
- WaveTracker terpisah tetap ada sebagai modul riset; mapping Card1/3, card kamera Claude, Momo sayap menyapa dan loading/route B04-001..003 tidak dirombak.
- Tests cover/lifecycle diubah sesuai kontrak baru. `STATIC_ONLY / NOT_TESTED`. Belum ada npm, CI, E2E, webcam, screenshot maupun deploy terverifikasi. Ujang pemilik validasi.

### REV-B04 2026-11-15 — implementasi source (STATIC_ONLY)
- Owner: GAS mengeksekusi PRD B04 berdasarkan tiket asli. Target `ujang-monorepo`; branch `main` tetap tidak boleh diubah.
- Source disiapkan untuk loader (80% gate dan retry, 90% awan), canonical route `/onboarding/cam`, bubble Momo CSS, wave model reuse 30 s, diagnostic counters. Card kamera dan gestur 0.17.1-alpha tetap.
- Tests baru/direvisi tetapi belum dijalankan; seluruh typecheck/lint/unit/build/E2E/profiling webcam/deploy `NOT_TESTED`. Bug wave low-light/face occlusion belum boleh disebut solved.
- B04-004 opsi toggle ON masih belum dikunci. Jangan menulis ulang D-20261110-04 tanpa keputusan Owner.
- Rujukan root CHANGELOG `0.18.0-alpha`, `REVISIONS.md`, dan laporan `frontend/implementation/docs/execution/REV-B04-0.18.0-alpha.md`.

### STATUS TERBARU 2026-11-15 (menggantikan snapshot 2026-11-05 di bawah)
- **TERBUKTI dari connector GitHub:** branch `ujang-monorepo` pada `cebbaa4797c963da80090d54728a5b0e39c811e4`, versi `0.17.0-alpha`. Perubahan 0.16.1 dan 0.17.0 ada pada source remote; `main` tetap pada `56bdc2e4b430f80af6b196825d7748d9abb882d5` ketika terakhir diverifikasi.
- **STATIC_ONLY:** ikon tangan SVG, Card 1/3, Momo recovery, BookFlip, NUI Lab, FaceAnchor/backlight/wave, requirements frontend dokumenter dan skrip Ujang. Sebanyak 35 file berubah di commit `cebbaa4`; bukan jaminan fitur lolos runtime.
- **NOT_TESTED / BELUM-TERBUKTI:** `npm ci`, typecheck, lint, Vitest, Next.js build, E2E browser, performa kamera, low light dan deploy server. Perintah Owner adalah Ujang menginstal dan men-deploy; Owner hanya membuka situs.
- **Governance:** instruksi M-033 mewajibkan membaca `contexts/can/AGENTS.md` dan melacak seluruh MD relevan per perubahan. `DECISIONS.md` hanya untuk keputusan produk; status/tool di file ini. D-20261115-02 adalah konflik mapping yang belum diratifikasi.
- **Lanjutan:** R15-01..06, `frontend/implementation/docs/execution/UJANG_HANDOFF_0.17.0-alpha.md`, `CHANGELOG.md` root. Snapshot lama di bawah adalah arsip, bukan keadaan terbaru.


> Versi satu halaman yang selalu diperbarui: **`NOW.md`** di root repo. Bagian di bawah adalah ringkasannya.

- **Branch kerja:** `claude/pa-sketchbook-universe-fs0dbf` (lokal, BELUM di-push; baseline `54ebec1`; `can` tidak disentuh). Rincian lengkap + prompt lanjut sesi: `implementation/docs/execution/SESSION_HANDOFF.md`.
- **Status:** prototype playable end-to-end dengan prediksi MOCK. Onboarding -> L1 -> L2 (2 objek) -> L3 menang dengan input mouse/keyboard asli; jalur gagal/retry/Redraw/geser terbukti. 548/548 unit test, tsc, lint, build, E2E journey + recovery (16/16) + hand-control (6/6, kamera palsu) + MediaPipe init lulus (commit teruji `383c3bc`, evidence `implementation/docs/execution/evidence/final-383c3bc/`).
- **Yang paling baru dikerjakan:** (1) Momo = artwork animasi Owner, besar dan bebas, lebih besar dari Thinman; (2) panel Top-3 dikecilkan, keputusan langsung berlaku, pop-up "Masukkan ke dunia", pop-up sukses di dalam dunia dengan latar digelapkan; (3) tombol "Gambar lagi" digabung, "Petunjuk misi" ke kanan atas, switch Mouse|Kamera, label demo kalimat biasa; (4) modularisasi kode tanpa perubahan perilaku; (5) rapikan branch jadi satu.
- **Menunggu Owner:** nama+email commit (agar Claude tidak tercatat sebagai kontributor), nama branch GitHub (usulan `pa/frontend-integrated-2026-11`), pilihan evidence (apa adanya / bersih), izin tulis ulang riwayat lokal, lalu persetujuan push. Owner juga akan memberi "prompt revisi besar" berikutnya.
- **PERINGATAN:** commit hanya ada di container sesi ini. Sesi baru = clone baru dari remote -> kerja ini HILANG kalau belum di-push (atau diekspor). Jangan ganti sesi sebelum push disetujui.

## Operating model

- `CAN(USER)` = Project Owner / Product & R&D Lead / Final Approver. Ujang = infrastruktur, `can`, backup, deploy (jangan disentuh).
- Direct IT harness tanpa role delegasi = orchestrator; `ROLE: WORKER` eksplisit = worker. Worker mengembalikan hasil; orchestrator mempromosikan state tervalidasi.
- Governance (`SOUL.md`, `DECISIONS.md`, `SOURCE_OF_TRUTH.md`, `AGENTS.md`) hanya diubah dengan persetujuan Owner. Sejak 2026-11-05 `CHANGELOG.md` diganti nama `DECISIONS.md` atas instruksi Owner (D-20261105-10); perubahan teknis ada di `implementation/CHANGELOG.md`.

## Current implementation state (verified from source/tests)

- Next.js 14 static export, React 18, KAPLAY 3001 (gameplay), `@mediapipe/tasks-vision` (tangan), gsap (Momo + ribbon), vitest, playwright-core. Arsitektur aktual: `implementation/docs/execution/ARCHITECTURE_ACTUAL.md`. Cara menjalankan: `RUN_GUIDE.md`.
- Sistem visual (oranye/hijau/dots/outline) DIKUNCI Owner; jangan ganti palet/tipografi/background. Redesign yang ditolak ada di branch lokal `claude/tolol`.
- Prediksi: MOCK (`MockPredictionProvider`, label "Demo: tebakan simulasi"). `PartnerHttpProvider` adalah adapter saja, belum ada model/endpoint nyata.
- Logging: sink DEV console; sink HTTP batch (offline/retry) mati kecuali `NEXT_PUBLIC_EVENT_ENDPOINT` diisi; tanpa stroke dan nomor absen secara default.
- Input: pointer; MediaPipe pinch untuk menggambar; gameplay: keyboard / tombol layar / opt-in "Kontrol tangan" lewat `InputArbiter`. Tangan nyata BELUM diuji.
- Gameplay: coyote time + jump buffer 100 ms (belum diratifikasi Owner).

## Open items (urut kira-kira prioritas)

1. Push aman ke GitHub (branch baru, bukan `can`) + identitas commit (lihat NOW).
2. Revisi besar dari Owner (prompt belum diterima saat catatan ini ditulis).
3. Momo "maju-mundur" yang benar-benar bergerak (mengikuti Thinman/menjauh-mendekat layar); saat ini hanya ukuran per momen.
4. Ratifikasi coyote time; fitur hapus objek; akhir permainan setelah L3; layout 390 px belum dicek di HP.
5. Bersihkan sisa: class `null` di DirectionButton, `src/app/app-reducer.ts` kemungkinan tak terpakai, `e2e/run.mjs` LEGACY.
6. BLOCKED: model nyata/logging backend (partner), webcam fisik (hardware), evaluasi siswa (Owner).

## Unresolved product/engineering items

Gunakan `project/OPEN_QUESTIONS.md`. Jangan menyimpulkan stack final, penggunaan kamera, arsitektur classifier, skema database, manipulasi confidence, kontrol karakter final, atau skrip level final.

## Backup

Backup bersifat copy-only (rclone `copy`, `--dry-run` dulu, jangan `rclone sync`). Lihat `docs/backup/BACKUP_POLICY.md`.

### 2026-11-18 — R19 G4 Hybrid sebagai satu-satunya engine NUI Lab (0.26.0-alpha)
- Engine: `G1 Geometry + G3 MLP [82→96→48→3] + PistolVirtualKeyFSM`. R18 UX3, R17, Baseline toggle dihapus dari NUI Lab UI. Model `/models/r19-pistol-model.json` (122,768 B, sha256 `c6130bd5…`).
- Fail-closed: jika model gagal dimuat, error eksplisit + retry. Tidak ada silent fallback ke engine lama.
- Lifecycle: `visibilitychange` → `releaseAll("browser-hidden")`, track `ended` → `releaseAll("stream-ended")`. Route change → state reset.
- Pistol: telunjuk arah, jempol lipat=POINT_READY, buka=POINT_PRESS. RIGHT/LEFT/UP/UP_RIGHT/UP_LEFT/DOWN. Hand lost → release all.
- Virtual keyboard diagnostik Left/Jump/Right visible di /nui-lab/gesture. Tidak menggerakkan Thinman produksi.
- Tests: 195/195 (14 file nui-lab), build 24/24, tsc 0, lint 0 new. 13 tes camera legacy pra-ada (bukan regresi R19).
- Webcam fisik: `NOT_TESTED`. Game siswa, backend, contracts tidak disentuh.

---

## Sumber asli: `contexts/can/PROJECT_MEMORY.md`

# Project Memory — Durable Bootstrap

## 2026-12-17 — Style 2.0 docs sync (`0.39.1-alpha`, docs-only)
Implementation baseline `0.39.0-alpha` at `e784c36` on `exp/style-2-on-0.39`; documentation sync is local and unpushed. Three pre-existing untracked groups (naskah PA, out-backup, prototypes) remain untouched. Full file/evidence map: `docs/report/2026-12-17-documentation-version-sync.md`.

## 2026-12-15 — Revisi Blackbox, Toolbar Snap, Brosur Interaktif Momo, & World D-pad (`0.37.0-alpha`, `main`)
Implementasi `R-BT1211-01..-06` (`M-051`, `M-052`) aktif di `main` & DEV `https://dev.momominum.tech` sambil menjaga penuh `R-D1209` (`0.36.0-alpha` Dias), `#gate`, `DreamLoader`, dan aturan bebas emoji/kurung: `DreamLoader` Opsi 2 (`2400 ms`), 1 Momo alert, `CanvasCursor` adaptif cermin cam, lock 5 pita kanan toolbar (`220 ms`) + badge pinch `.nui-badge` di kiri luar pil tools, saran gambar laci krem horizontal (`r83-bubble--rec`), brosur bifold tutorial tanpa paragraf dengan Momo terbang interaktif di sisi luar `.tut-play` (`r83-bubble--tut`), pinch release `35 ms`/filter ringan, pemulihan kamera lintas tab (`localStorage`+`ended`), Kartu 3 opsional `Maju`, D-pad `Kiri/Kanan/Lompat` + joystick longgar + detektor stuck `3,5 dtk`.

## 2026-12-09 — Single-source r8.3 & Sampul (0.34.0-alpha, `ujang-monorepo`)
UI r8.3 (`R83SketchbookShell.tsx` + `app/styles/110..114*.css`) kini satu-satunya antarmuka siswa; shell lama, CSS `00`–`105`, `NEXT_PUBLIC_UI_R83`, dan `proto-html/` sudah dihapus. Di sampul (`/onboarding/cam`), gerbang TNC hijau berada di kiri dan kartu kamera oranye + Momo berada di kanan (`cover-layout.ts`); seluruh fase `"SIAPA NAMAMU?"` (`NameStep`/`stt-lab`) dihapus total sehingga setelah membuka buku langsung lanjut ke `/onboarding/card` (Tutorial 3 Kartu) sementara nama panggilan tetap berasal dari `DreamLoader` (`D-20261126-03`).

## 2026-11-26 — R8.3 (baseline 0.32.1-alpha)
Nama panggilan diketik di DreamLoader, tanpa penggaris/STT. Momo text bubble dan tiga kartu. Cubit sebagai gestur utama; mapping lama milik lab/legacy. Tiga tingkat interaksi: langsung cubit, zona pilihan, kursor; ring kursor diarahkan dan ditahan (desain disetujui, implementasi revisi belum terbukti; tools kanvas tetap). "Lewati" (juga Alt+Q) hanya alat dev dan demo: sembunyikan saat uji siswa, hasilnya tidak disimpan. Keputusan: D-20261126-01 s.d. -06. Bagian lebih lama di bawah adalah snapshot historis dan tidak dapat menghidupkan kembali opsi yang telah dibatalkan.

## 2026-11-16 — NUI Lab P0–P2 auto-lock eksperimen 0.22.0-alpha
Mandat M-039. Lab: jika kamera tanpa kandidat beberapa frame maka auto-release, satu kandidat baru yang stabil auto-lock tanpa klik; hands ambiguous menahan aksi. Bukan identifikasi manusia/biometrik. Cursor terpisah dari gate tinta dan mode eksperimen lab menguji pinch telunjuk terlipat/tiga-jari, dengan diagnostik ratio+reason. Game default dan mapping tetap. Bukti 12 V8 synthetic tests saja, belum npm/browser/webcam. Training dataset P3/P4 belum dilaksanakan.


## 2026-11-16 — NUI Lab di frontend `main`
Owner menginstruksikan integrasi NUI lab ke domain tunnel monorepo aktif, bukan branch terpisah. Empat route App Router tersedia; pipeline menggambar game/lab memakai pinch Coret, 5 jari Hapus, satu jari Undo, dua jari Redo. Kepalan tidak menghapus. Lab memiliki FullFrameHandLock tanpa face ROI untuk penggunaan seluruh frame; track ambigu/lost mengunci input sampai pengguna relock. Semua status kode `STATIC_ONLY / NOT_TESTED` sampai Ujang memverifikasi browser + webcam.


> AI-maintained, human-readable, **non-authoritative context**.
> Verify product decisions against `DECISIONS.md`.

Keep this file small. It is the Hermes-inspired "hot durable memory" layer; detailed experience belongs in ECC memory.

## Product identity
## 2026-11-15 — B04-004 Owner override (0.18.1-alpha, STATIC_ONLY)
- Owner memerintahkan ganti waving hand cover sesuai PRD opsi B. Product truth `DECISIONS.md` D-20261115-03: kamera OFF + Momo tidur, ON dan stream playable bangun Momo, lanjut bubble/animasi PIP/jempol, fallback tanpa kamera.
- Repo `ujang-monorepo` source/test patch 0.18.1-alpha, bukan bukti runtime. `0.18.0-alpha` sebelumnya tetap memerlukan wave; kini catatan itu historical. Jangan menghidupkan lagi wave sebagai syarat cover.
- Card1/3, camera card Claude, Momo text-only, model partner dan `main` tidak disentuh.

## 2026-11-15 — B04 GitHub implementation handoff (non-authoritative)
- Perintah Owner GAS untuk PRD REV-B04 pada branch `ujang-monorepo`. Source staging 0.18.0-alpha: readiness loader 80%, URL cam, bubble CSS, reusable model wave. Bukti STATIC_ONLY, build/webcam/deploy belum terbukti.
- `REV-B04-004` mengganti wake wave menjadi kamera ON adalah opsi yang BELUM DIKUNCI. Wave tetap. Card 3, Card 1, dan camera card Claude tidak disentuh.
- Lihat `REVISIONS.md`, `NOW.md`, dan `frontend/implementation/docs/execution/REV-B04-0.18.0-alpha.md`.

## Latest documented handoff (2026-11-15, non-authoritative)
- Sumber status aktif: `contexts/can/NOW.md`, `REVISIONS.md`; status source GitHub branch `ujang-monorepo` commit `cebbaa4`, global `0.17.0-alpha`, **STATIC_ONLY**.
- Setiap implementer harus membaca `contexts/can/AGENTS.md` lebih dulu dan menyinkronkan keputusan produk (`DECISIONS.md`), mandat (`project/OWNER_MANDATES.md`), revisi, NOW, konteks teknis, dan changelog root. Ini perintah Owner M-033.
- Ikon petunjuk gestur dibuat sendiri (D-20261115-01); perbedaan mapping tutorial vs keputusan lama tetap **Belum dikunci** (D-20261115-02). Jangan menyimpulkan tes webcam atau deploy berhasil.
- Pemilik instalasi/build/deploy = Ujang. Owner membuka URL web setelah deploy diverifikasi, tidak diminta menjalankan npm atau pip.


- Internal/IP name: **Sketchbook Universe**.
- One integrated PA system for AI literacy, not two separate applications.
- Target: SMP grades 7–9.

## Core experience

`Draw → Top-3 predictions + confidence → Accept / Correct / Override → final label/behavior → 2D gameplay consequence → interaction logging`

- Redraw/retry is a recovery/iteration path, not automatically a fourth peer decision in the Probe UI.
- Learning intent: students evaluate/validate probabilistic AI output instead of passively treating it as truth.
- Experience hierarchy: **Interaction → Gameplay/Storyline → Education**.

## Lore invariants

- The user is the **Illustrator** and the only creator of objects/final decision maker.
- **Momo** is a companion/pattern reader, not a creator.
- Momo does not require voice, NLP, LLM, RAG, or free conversation.
- Momo's final visual form is still unlocked.

## Ownership

- Author side: interaction, UI/UX, input preprocessing on the interface side, canvas/finger tracking if actually used, Top-3/confidence UI, student decision UI, 2D gameplay, Momo, event flow, mockups.
- Partner side: sketch classifier, prediction/confidence output, data contract, logging/database, dashboard/export, decision-pattern analysis.
- It remains one integrated system.

## Do not assume

These have historical discussion but are **not locked by memory alone**:
- frontend/game framework;
- MediaPipe/camera usage;
- model/CNN/MobileNet/TensorFlow.js details;
- database/REST/logging schema;
- login/history mechanism;
- confidence/error manipulation;
- character controls;
- detailed level scripts and confidence bands.

## Do not resurrect

Without a new explicit decision, do not restore:
- “Escape the Sketchbook” as formal title;
- Momo as an object creator;
- chatbot/LLM/RAG/NLP/voice as core feature;
- old space/planet direction as active visual direction;
- pre/post test as default evaluation;
- old AI-generated “final” claims.

## Repository memory architecture

- `SOUL.md`, `DECISIONS.md`, `SOURCE_OF_TRUTH.md`, `AGENTS.md` = governed control layer.
- `PROJECT_MEMORY.md` = compact durable AI memory.
- `WORKING_CONTEXT.md` = current-session continuation state.
- `.ecc/memory/` = long-term unreviewed context/handoffs/lessons.
- `.agents/skills/` = procedural memory.
- native Antigravity/Kilo memories = auxiliary accelerators, not canonical backup.

## R19 — 2026-11-18 — Classifier history update
- **R18 UX3** (0.25.0-alpha): MLP + heuristik pinch/erase/swipe. Dihapus dari NUI Lab UI oleh R19.
- **R19 G4 Hybrid** (0.26.0-alpha): G1 Geometry (pure geometry pistol detector, threshold-based, WASM-free) + G3 MLP (multilayer perceptron [82→96→48→3], softmax output 3 kelas: POINT_READY/POINT_PRESS/OTHER, beban JSON 122,768 B) + PistolVirtualKeyFSM (finite state machine mapping pose ke virtual key: LEFT/JUMP/RIGHT/UP_RIGHT/UP_LEFT/DOWN). Sumber: `research-can/r19/candidates/`. Tidak ada classifier lama (Baseline/R17/R18) di UI NUI Lab.
- **Physical webcam:** selalu `NOT_TESTED` sampai Owner eksekusi di perangkat nyata.
- **Model file:** `frontend/implementation/public/models/r19-pistol-model.json` (122,768 B, sha256 `c6130bd56850534889372a7295d45e7704083cbf60115626cd08b57c6e000293`).

---

## Sumber asli: `contexts/can/REVISIONS.md`

# REVISIONS — daftar revisi Owner dan progresnya

## R-BT1211 — 2026-12-11/15 — Revisi Blackbox Testing, Brosur Interaktif Momo, & Bimbingan Prof Tri Budi · Versi: `0.37.0-alpha` (di-push ke `main`)
Sumber: `contexts/can/meetings/blackbox-testing-2026-12-11/2026-12-11_rekap-masalah-prioritas-dan-verbatim-testing.md` (`M-051` & `M-052`; `R-D1209` `0.36.0-alpha` tetap utuh; sudah di-push ke `main`).

| ID | Prioritas | Pekerjaan | Status di preview DEV (`0.37.0-alpha`) | Keterangan / next step |
|---|---|---|---|---|
| R-BT1211-01 | P0 | Kendali Thinman di World: Opsi 1 tombol layar `Kiri/Kanan/Lompat` + Opsi 2 joystick lebih longgar (`JOY_BASE=0.70`, `JOY_SPAN_PX=65`, `TAP_JUMP_MS=350`, `TAP_MAX_MOVE_PX=26`, `JOY_FLICK_UP_PX=24`, flick mengunci tap) | **SELESAI (PUSHED `0.37.0-alpha`)** | `GameplayHud.tsx`, `world.css`, `constants.ts`, `joystick.ts`; terverifikasi vitest & Chromium E2E `beforeX: 56.57 -> afterX: 121.57`; webcam/tablet fisik NOT_TESTED |
| R-BT1211-02 | P0 | Lepas cubit lebih cepat (`150 -> 35 ms`, `frameDt`, cooldown `80 ms`), filter 1€ ringan (`BETA=0.025`, `BETA_PINCH=0.018`, `NIB_BETA=0.022`), adaptasi kursor cermin cam tanpa multi `drop-shadow` + 1 Momo alert + DreamLoader Opsi 2 | **SELESAI (PUSHED `0.37.0-alpha`)** | `R-D1209` tetap utuh; vitest NUI/hand/mirror/dream-loader lulus & `verify_dev_ui.py` PASS; uji kamera fisik NOT_TESTED |
| R-BT1211-03 | P0 | UI tutorial & pilihan (`Ulangi jalan` / `Tebak ulang` / `Gambar lagi` + sorot zona Aturan B, laci krem horizontal `r83-bubble--rec` borderless + brosur bifold tanpa paragraf dengan Momo terbang interaktif di sisi luar `.tut-play`, ringkas copy & perlambat baca `2300–4600 ms`, Kartu 3 wajib 4 alat tanpa `Maju`, `DreamLoader` Opsi 2) | **SELESAI (PUSHED `0.37.0-alpha`)** | `#gate`, `DreamLoader`, no emoji, no `()` UI terjaga; vitest `tutorial-screen`/`canvas-screen`/`world-panels` lulus + E2E Kartu 3 tanpa `Maju` terverifikasi screenshot |
| R-BT1211-04 | P0 | Bug kamera hitam saat tab ditutup lalu link terakhir dibuka ulang & track tiba-tiba berakhir | **SELESAI (PUSHED `0.37.0-alpha`)** | `r83_cam_wanted` di `sessionStorage` + `localStorage`, liveness `ended` track di `shared-stream.ts`, `pageshow`/`visibilitychange`, warning `.r83-pip-alert` di `#cam-pip`; E2E reopen tab terverifikasi |
| R-BT1211-05 | P1 | Deteksi Thinman *stuck* >= `3,5 detik` tertahan objek sendiri (`< 18 px`) | **SELESAI (PUSHED `0.37.0-alpha`)** | `integrated-scene.ts` -> `useWorldRuntime.ts` -> `WorldScreen.tsx` memunculkan pesan Momo & menyorot tombol `Geser benda`/`Gambar lagi` |
| R-BT1211-06 | P1 | Posisi alat kanvas aman dari tepi *backlight* + lock 5 pita vertikal toolbar kanan + badge pinch `.nui-badge` di kiri luar pil tools + penanda visual `gesture-pinch-drag` | **SELESAI (PUSHED `0.37.0-alpha`)** | `.draw-tools` di `right: 26px`, `resolveToolbarSnap` (`44 px` magnet kiri, tahan overshoot kanan, `220 ms` hold, hysteresis `6 px`), ikon `gesture-pinch-drag`; vitest & E2E 5 slot PASS |
| R-BT1211-07 | P2 | Jalur **Mouse / Sentuh / Tablet** mulus sebagai *fallback* resmi Prof Tri Budi | **SIAP DI DEV; BUTUH UJI TABLET/SMP** | D-pad sentuh/pointer, fallback klik kanvas/tutorial/world aktif saat kamera OFF; verifikasi perangkat tablet nyata NOT_TESTED |
| R-BT1211-08 | P2 | Sinkronisasi hasil ke Bu Hesti & dokumentasi Bab 4 PA (Iterasi 1 Blackbox vs Iterasi 2 revisi + opsi penyesuaian judul bila disepakati) | **BELUM (PEKERJAAN DOKUMEN PA)** | Menunggu kelulusan uji DEV/lapangan oleh Owner -> `D-20261211-03` |

## R-D1209 — 2026-12-09/10 — Daftar benda di Kartu 2 + perbaikan hand tracking (permintaan Dias) · Versi: 0.36.0-alpha (`main`)
| ID | Pekerjaan | Status | Bukti / next step |
|---|---|---|---|
| R-D1209-01 | Daftar 20 benda yang dikenal model (dari `DIAS_CATALOG` + `DIAS_BEHAVIOR`) dipindah ke **Kartu 2** (aman di bawah badge aman, bahaya di bawah badge bahaya, zona baru "Hiasan"). Tutorial kembali **3 kartu** (versi 4 kartu di 0.35.0 dibatalkan) | SELESAI-BELUM-KAMERA; **BUTUH REVIEW CAN** | Jumlah kartu sesuai D-20261126-04 lagi, tapi Kartu 2 kini menyebut pisau/pedang di samping contoh duri dan menambah zona Hiasan. Vitest tutorial 7/7, headless OK |
| R-D1209-02 | Kursor tangan global (cincin) tampil di semua layar saat tidak menggambar (`CanvasCursor global` di `NuiProvider`) | SELESAI-BELUM-KAMERA; **BUTUH REVIEW CAN** | Cek kesesuaian dengan aturan kursor/ring D-20261126-06 |
| R-D1209-03 | Garis gambar loncat/belok: pena ikut pusat telapak (bukan MCP5 + control box), filter halus lebih kuat saat mencubit, satu-dua frame loncatan dibuang | SELESAI-BELUM-KAMERA | Konstanta di `src/nui/core/constants.ts`; tes hand-source/pointer/nib diperbarui |
| R-D1209-04 | Tangan hilang sampai keluar kamera: owner guard worker kini melepas setelah 350 ms tak cocok + lompatan 0.3; flip tangan kiri/kanan dengan satu tangan tidak mengunci; tangan rileks boleh diambil ulang | SELESAI-BELUM-KAMERA | `tests/nui-lab/owner-guard-release.test.ts` 3/3 |
| R-D1209-05 | Cubit kadang tidak terbaca: ambang masuk 0.30→0.34, cooldown 250→150 ms, rasio cubit pakai jarak 3D | SELESAI-BELUM-KAMERA | `tests/nui/hand/pinch-detector.test.ts` |
| R-D1209-06 | Lempar stiker ke dunia patah-patah: tekstur Thinman 8x→3x (17 frame 1664x3128 px ≈350 MB → ≈50 MB) dan mesin KAPLAY dimuat lebih dulu saat stiker tampil | SELESAI-BELUM-DIUKUR | Visual Thinman di dunia belum dilihat di browser; perlu cek ketajaman + kelancaran di laptop sekolah (R-SP-06) |

Bukti gabungan (0.36.0-alpha): typecheck 0 error, lint bersih, `next build` PASS; Vitest 1786 lulus / 25 gagal = sama persis dengan baseline (11 file lama). E2E r83-flow, webcam fisik dan laptop sekolah: NOT_TESTED.

## R-SP — 2026-12-02 — Revisi sidang progres (2 dari 4 sidang)
Sumber: `contexts/can/meetings/sidang-progres/` (transkrip + catatan revisi). Sidang berikutnya: evaluasi (April 2027), lalu seminar hasil (Juni 2027).
| ID | Pekerjaan | Status | Bukti / next step |
|---|---|---|---|
| R-SP-01 | Benchmark performa dan akurasi gestur NUI masuk buku (Penguji 1) | ALAT SIAP, DATA BELUM | `/nui-lab/tasks` + perekam `/nui-lab`; analisis `scripts/benchmark/analyze_nui_tasks.py`; butuh sesi webcam fisik |
| R-SP-02 | Foto asli setup pengujian menggantikan ilustrasi Gambar 4.6 (Penguji 2) | BELUM | Ambil pada sesi benchmark |
| R-SP-03 | Data hasil uji dan tingkat keberhasilan masuk buku (Penguji 2) | ALAT SIAP, DATA BELUM | Tingkat keberhasilan per tingkat interaksi dari `/nui-lab/tasks` (ground truth per percobaan); jangan isi dari perkiraan |
| R-SP-04 | Selaraskan klaim YOLO: di sidang disebut aktif; di main mati bawaan (`NEXT_PUBLIC_MONUI_YOLO`, ONNX tidak ada di `public/models`) | KEPUTUSAN OWNER | Aktifkan di build uji dan ukur, atau tulis "ada di kode, mati bawaan" |
| R-SP-05 | Masukkan DreamLoader (cold start MediaPipe + nama panggilan) ke alur layar buku | BELUM | `components/onboarding/DreamLoader.tsx` |
| R-SP-06 | Optimasi lag gameplay | BELUM | Disebut di sidang; belum ada profil kinerja |

## R-R83 — 2026-11-26 s.d. 2026-12-09 — Migrasi & Pembersihan UI r8.3 · Versi: 0.34.0-alpha (`ujang-monorepo`)
| ID | Pekerjaan | Status | Bukti / next step |
|---|---|---|---|
| R-R83-01 | UI r8.3 jadi UI tunggal (hapus shell/CSS lama & `NEXT_PUBLIC_UI_R83`); nama panggilan diketik di DreamLoader tanpa `NameStep`/penggaris/`stt-lab` (`0.34.0-alpha`) | SELESAI-BELUM-KAMERA | Pembersihan `r83-cleanup` + hapus total `NameStep`/`stt-lab` dari sampul (`/onboarding/cam` -> `/onboarding/card`), `typecheck`/`lint`/`next build` 28/28 & Edge headless PASS; webcam fisik `NOT_TESTED` (D-20261126-01/-03/-04) |
| R-R83-02 | "Lewati" per adegan seperti sandbox + Alt+Q; hasil tidak disimpan | SELESAI | D-20261126-02 |
| R-R83-03 | Saklar tampil/sembunyi (admin, skrip, panduan) | SELESAI; klik halaman admin NOT_TESTED | `docs/SKIP_BUTTON.md`; sisi Dias perlu review |
| R-R83-04 | Revisi lanjutan Owner (batch 2026-12-09: balik posisi gate TNC hijau ke kiri & kartu kamera oranye + Momo ke kanan tanpa timpa CSS; batch lain seperti Thinman HD, taruh benda, kontrol, ring ending) | SEBAGIAN (`2026-12-09` sampul selesai di kode; revisi gameplay lain tetap terbuka) | Layout sampul terverifikasi di `typecheck`/`lint`/Vitest/build + Edge headless desktop; item revisi gameplay lain tetap terbuka & webcam fisik `NOT_TESTED` |
| R-R83-05 | Uji webcam dan gestur fisik | NOT_TESTED | wajib sebelum uji siswa |
| R-R83-06 | Selaraskan mekanisme, ikon dan petunjuk ring dengan tiga tingkat interaksi; kursor diarahkan dan ditahan pada target ring; tools kanvas dikecualikan | Desain disetujui; implementasi belum terbukti | D-20261126-06 |

Bukti gabungan (kode di `64248dc`): tsc 0 error; lint 0 warning; unit tanpa kegagalan baru (38 kegagalan bawaan main; satu tes tampilan lama tidak stabil saat jalan paralel); tes backend 21/21; E2E r83-flow 42/42 (sebelum Alt+Q); telusur penuh hanya dengan Alt+Q sampai ending; cek data skip vs manual dengan model asli. Webcam fisik, klik halaman admin, dan E2E tampilan lama: NOT_TESTED.

## R17-NUI — 2026-11-17 — REV4 NUI Lab lima/tiga jari, pinch, swipe, R&D (0.24.0-alpha, UNIT + DATASET)
| ID | Pekerjaan | Status | Bukti / next step |
|---|---|---|---|
| R17-01 | Diagnostik pengembang di NUI Lab | SELESAI (lab) | `lab-diag-*` rows, tes page. Webcam NOT_TESTED |
| R17-02 | Lima jari tidak terbaca lalu Hapus | SELESAI (lab) | jempol lateral beraspek + penghapus segmen; DATASET `palm` 54.7%→100%, `four` 84.4%→0.2% |
| R17-03 | Undo/Redo geser (lab, kandidat) | SELESAI (lab) | FSM + 22 tes. Mapping belum dikunci Owner |
| R17-04 | Tiga jari terbaca empat | SELESAI (lab) | `three` count-3 16.8%→98.3% |
| R17-05 | Pinch prematur | SELESAI (lab) | 0 titik tinta pada jempol 0.4-0.6 span (baseline 34) |
| RD-01..RD-05 | R&D dataset, perekam, heuristik, pilot, A/B | DATASET selesai; webcam NOT_TESTED; IPN landmark BLOCKED | `frontend/implementation/docs/nui-rd/` |
| RD-06 | Switch A/B classifier di lab | TIDAK DIMULAI | butuh footage webcam lolos RD-05 |

## R17-AGENT — 2026-11-17 — Universal cross-agent SOP (STATIC_ONLY)
| ID | Pekerjaan | Status/bukti |
|---|---|---|
| R17-AGENT-01 | Root AGENTS route CAN/DIAS/shared; pastikan file SOP benar-benar dibaca dan izin Git per task | Source dokumentasi di main; verifikasi fresh-agent belum dilakukan |
| R17-AGENT-02 | Perbaiki enam CAN rules Antigravity + root workspace rule dan sumber/path yang masih lama | Source diperbarui, harus diuji di Antigravity |
| R17-AGENT-03 | Perbarui portable handoff lintas akun tanpa menjadikan chat memory sebagai source of truth | `contexts/can/SESSION_HANDOFF.md`; perlu disiplin update tiap sesi |
| R17-AGENT-04 | Validasi routing Codex/Claude/Antigravity, checker, versioning dan tes aplikasi bila berubah | BLOKIR: belum ada runtime code-server/agent session; jangan klaim PASS |


## R16-NUI 2026-11-16 — Auto-Lock & Gesture UX Lab 0.22.0-alpha (STATIC_ONLY)
| ID | Mandat / Scope | Status | Bukti / next step |
|---|---|---|---|
| R16-NUI-05 | P0 tampilan alasan tracking/gesture ditolak, pinch ratio, finger states, ink gate, mode classifier baseline/experiment. | JALAN | Source NUI Lab + test regresi, butuh npm + webcam nyata. |
| R16-NUI-06 | P1 auto acquire ketika kamera kembali kosong dan satu tangan stabil; tahan takeover background dan ambiguity, fresh actions ketika sesi berubah. | JALAN | FullFrameHandLock state & 12 V8 synthetic cases PASS, belum tes MediaPipe/browser. |
| R16-NUI-07 | P2 classifier pinch/3 jari **hanya mode lab**, cursor independen dari tinta; gameplay mapping tidak berubah. | JALAN | Opt-in experimentalRobust + ratio telemetry + tests source; butuh A/B footage nyata. |
| R16-NUI-08 | P3/P4 pengumpulan dataset opt-in dan retraining lightweight classifier, benchmark. | BELUM DIMULAI | Belum ada data berizin maupun runtime untuk training; jangan unduh ke bundle siswa. |

## R16-NUI 2026-11-16 — Integrasi lab ke `main` (Owner, STATIC_ONLY)
| ID | Mandat | Status | Evidensi berikutnya |
|---|---|---|---|
| R16-NUI-01 | Route `/nui-lab`, `/nui-lab/gesture`, `/nui-lab/canvas` disajikan dari frontend `main` pada domain tunnel Ujang. | JALAN | Source static App Router; direct refresh HTTPS harus diuji Ujang. |
| R16-NUI-02 | Gesture harus sama dengan game, Hapus 5 jari dan bukan kepalan. | JALAN | Shared gesture router/pipeline disalin dari ujang 0.20.0-alpha, unit/runtime belum dieksekusi. |
| R16-NUI-03 | Canvas lab memakai hand cursor, pinch, stroke smoothing, delete/undo/redo, camera preview, Momo dan fallback pointer. | JALAN | Source UI + pipeline; tes webcam fisik dan pergerakan di tepi kamera belum dilakukan. |
| R16-NUI-04 | Owner mengunci satu tangan di seluruh frame, jangan face-region cropping dalam lab. | JALAN | `FullFrameHandLock` tanpa face ROI dan manual relock; belum identitas biometrik atau anti-switch mutlak. |


Berkas ini adalah **daftar tugas hidup** untuk revisi yang diminta Owner (CAN). Tujuannya: kalau satu sesi AI berhenti (limit, error), sesi atau agent lain bisa langsung melanjutkan dari sini.

Pembagian peran berkas:

| Berkas | Isi | Pertanyaan yang dijawab |
|---|---|---|
| `DECISIONS.md` | Keputusan produk yang sudah disahkan Owner | "Apa yang sudah diputuskan?" |
| `REVISIONS.md` (ini) | Setiap revisi Owner, dijabarkan jelas dari ucapan/STT, dengan status kerja | "Apa yang diminta, sudah sampai mana, apa langkah berikutnya?" |
| `../../CHANGELOG.md` (root) | Perubahan teknis per commit/versi | "Apa yang berubah di kode?" |
| `NOW.md` | Ringkasan keadaan terbaru, satu halaman | "Kondisi sekarang seperti apa?" |
| `project/OWNER_MANDATES.md` | Instruksi Owner dalam kata-katanya sendiri | "Owner persisnya bilang apa?" |

Aturan isi:
- Satu baris = satu revisi yang bisa dicek. Tulis maksud Owner dalam kalimat jelas; ejaan STT dibetulkan (contoh: "Finman" dari STT = **Thinman**).
- Status: `SELESAI` (kode + test + bukti), `SELESAI-BELUM-KAMERA` (lulus test dan browser mouse, belum dicoba kamera fisik), `JALAN` (sedang dikerjakan), `BELUM`, `TERTUNDA` (Owner menunda), `BLOKIR` (butuh pihak lain).
- Jangan menghapus revisi. Revisi yang batal diberi status `BATAL` beserta alasannya.
- Kamera fisik tidak ada di sandbox AI. Semua gestur diuji dengan landmark sintetis atau mouse. Uji kamera asli wajib dilakukan Owner sebelum pameran.

## Koreksi terbaru 2026-11-15 — PRD REV-B04 opsi B
- **Owner menegaskan B04-004:** waving hand harus diganti; implementasi PRD yang diminta adalah kamera ON setelah stream playable, bukan wave cover. Status kode `JALAN / STATIC_ONLY` pada batch 0.18.1-alpha, belum ada runtime proof.
- **Regresi yang harus dijaga:** camera card Claude, Card 1 telunjuk, Card 3 `0.17.1-alpha`, Momo intro, PIP morph dan jempol tetap. WaveTracker standalone tetap untuk penelitian NUI, bukan cover gate.
- **Pengujian:** permission denied, stale request OFF saat prompt, video.play gagal, fallback pointer, satu wake saja, tombol jempol setelah seluruh bubble, cover→PIP→ruler.
 
## R-2026-11-16 — gameplay: collider, kenyamanan, papan petunjuk, satu kata "Bab" (dikerjakan dari `main`)

| ID | Permintaan Owner | Status | Bukti / next step |
|---|---|---|---|
| R16-01 | Collider objek siswa sama dengan yang terlihat (opsi 1: hitbox mengikuti gambar). | SELESAI-BELUM-KAMERA | `src/game/runtime/footprint.ts`, `object-limits.ts`; `ink-footprint.test.ts`; overlay `scratchpad/audit-game`; perjalanan Bab 1-3 menang di percobaan pertama |
| R16-02 | Objek tidak boleh menimpa Thinman di titik awal atau bendera. | SELESAI | `rules.ts` `spawnBodyOf`; `placement-spawn-goal.test.ts` |
| R16-03 | Duri tidak mematikan di sudut kosong kotaknya. | SELESAI | `hazardZone` 12%; tes di `ink-footprint.test.ts` |
| R16-04 | Bab 1, 2, 3 tetap bisa diselesaikan dengan objek ukuran gambar (min 2 objek, 1 objek tidak cukup). | SELESAI-BELUM-KAMERA | `level-plans.json`, `level1/2-footprint.test.ts`, `level-solvability.test.ts`; `normal-journey` L1-L3 PASS |
| R16-05 | Papan petunjuk akhir bab: hanya panah, teks enak dibaca dan tidak terpotong. | SELESAI | `StageArtwork.tsx`; `e2e/signpost-shot.mjs`; `stage-artwork.test.tsx` |
| R16-06 | Hanya tiga bab: pratinjau tidak lagi 03/04 melainkan 01/03 s/d 03/03. | SELESAI | `StagePreview.tsx`; `stage-preview-three.test.tsx` |
| R16-07 | Satu kata konsisten: "Bab" (bukan Level) di semua teks siswa. | SELESAI | `tutorial-script.ts`, `guide-script.ts`, `canvas-focus.ts`, `DecisionPanel.tsx`, `level-summary.ts`, `DrawingScreen.tsx`, `LevelRibbonBookmark.tsx` |
| R16-08 | `main` bisa di-build lagi (deklarasi `coverDone` hilang di `a18a6e8`). | SELESAI | `cd7978e` (0.18.2-alpha) |
| R16-09 | Momo tidur muncul lagi di kanan bawah bila halaman di-refresh di tengah bab (temuan, belum dicek di perangkat Owner). | BELUM | Muncul saat skrip tes me-reload; di alur normal tidak muncul |
| R16-10 | 12 tes unit merah milik UI Ujang di `main` (`components.test`, `tutorial-pinch`, `gesture-mode`, `global-camera-lifecycle`). | MENUNGGU | Merah sejak `a18a6e8`, tidak diubah oleh pekerjaan gameplay |

## R-2026-11-15 — REV-B04 (GAS Owner, build 0.17.1-alpha)

| ID | Permintaan Owner | Status | Bukti/next step |
|---|---|---|---|
| REV-B04-001 | Intro DreamLoader halus, model prewarm sebelum 80%, Momo mencapai awan di 90%, gagal tidak berpura-pura ready. | JALAN | Patch `DreamLoader.tsx/.css`, `landmarker-warmup.ts`; STATIC_ONLY. Ujang perlu cold/warm browser FPS dan readiness trace. |
| REV-B04-002 | Root loader menuju `/onboarding/cam`, cover React lama dan bubble Momo konsisten. | JALAN | Static route cam, `replaceState` pada loader completion, CSS bubble lokal; static-host direct load dan screenshot QA BELUM DIUJI. Kamera card Claude tidak diubah desainnya. |
| REV-B04-003 | Wave fail/face distraction dan model cold-start off/on. | JALAN | `WaveTracker` diagnostic counters, single-owner return/cache 30 detik dengan cleanup dan error-close; tests ditambahkan/dikoreksi. Threshold wave tidak diubah sebelum kamera fisik. |
| REV-B04-004 | Owner memilih opsi B dari PRD. Kamera OFF + Momo tidur; ON dan stream playable membangunkan Momo, tanpa wave cover. | JALAN | Koreksi source/test 0.18.1-alpha, D-20261115-03, M-035. STATIC_ONLY, Ujang wajib typecheck/unit/build/browser dan webcam. |

**Baseline:** `ujang-monorepo` 24e17c4 (`0.17.1-alpha`). **Bukti:** GitHub source only, bukan hasil browser/E2E/webcam, bukan deployment. **Handoff:** `frontend/implementation/docs/execution/REV-B04-0.18.0-alpha.md`.

## R-2026-11-15 — Pembaruan NUI dan disiplin sinkronisasi dokumentasi

| ID | Revisi Owner | Status | Bukti dan langkah berikutnya |
|---|---|---|---|
| R15-01 | Ikon gestur yang keliru diganti dengan artwork tangan buatan sendiri, konsisten untuk tutorial, penggaris, toolbar dan cincin. | JALAN | Kode commit `cebbaa4`, `GestureGlyph.tsx`, 6 glyph SVG. STATIC_ONLY, belum tes visual/siswa. D-20261115-01. |
| R15-02 | Card 1, Card 3 dan mapping gestur harus sesuai petunjuk visual terbaru. | JALAN | Card 1 sudut telunjuk; Card 3 cubit Coret, lima jari Hapus, satu jari Undo, dua jari Redo; sumber `gesture-mode.ts`. Konflik dengan D-20261110-06/07 BELUM DIKUNCI dalam D-20261115-02. Test source belum dieksekusi. |
| R15-03 | Momo memberikan fallback kamera tanpa maskot ganda dan NUI low-light/wave diperbaiki. | JALAN | `camera-assist-state.ts`, `MomoGuide.tsx`, FaceAnchor dan `/nui-lab`. STATIC_ONLY; butuh uji kamera fisik dan responsive. |
| R15-04 | BookFlip, loading, penggaris, kontrol gesture, NUI Lab tidak boleh mengalami regresi. | JALAN | Patch di 0.16.1 dan 0.17.0, pemeriksaan build/E2E belum tersedia. Jangan tandai SELESAI tanpa bukti. |
| R15-05 | Ujang memasang dependency dan deploy, Owner cukup membuka web. | BLOKIR | `frontend/implementation/requirements.txt` penjelas; dependency asli `package-lock.json`, `scripts/ujang-verify-web.sh`; handoff deploy `UJANG_HANDOFF_0.17.0-alpha.md`. Deploy belum terverifikasi. |
| R15-06 | Semua sesi AI yang mengubah repo harus baca `contexts/can/AGENTS.md` dan update MD terkait berdasarkan kategori produk/teknis. | JALAN | Mandat Owner M-033 tanggal 2026-11-15; audit sinkronisasi dokumentasi ini, cek commit docs dan jangan menyamakan source dengan runtime. |
## Cara melanjutkan (handoff)

- Repo ChatGPT yang dipakai Owner pada 15 November 2026 adalah `ujang-monorepo`; lokasi game `frontend/implementation/`. Owner melarang perubahan `main`. Aturan lama `claude-monorepo` hanya riwayat, bukan izin otomatis merge.
- Dokumen kerja revisi 2026-11-10: `docs/audit-2026-11-10/` (BIGPROMPT, PANDUAN-NUI, REVISI-NUI, RECONCILE, NUI-PLAN, NUI-RESULTS, MILESTONES-LOG).
- Gerbang sebelum commit: `npx tsc --noEmit`, `npx next lint`, `npx vitest run` (dari `frontend/implementation`).
- Uji browser (mouse, tanpa kamera): build `NEXT_PUBLIC_TEST_HOOKS=0 npm run build`, lalu satu per satu dengan `NO_VIDEO=1`: `e2e/recovery-paths.mjs`, `e2e/route-canvas.mjs`, `e2e/normal-journey.mjs`, `e2e/finish-thumb-flow.mjs`, `e2e/visual-tour.mjs`.
- Commit memakai identitas environment Owner, tanpa baris atribusi AI (lihat `AGENTS.md` root).

## R-2026-11-10 — Big prompt, PANDUAN NUI, REVISI-NUI

| ID | Revisi (maksud Owner) | Status | Bukti / catatan |
|---|---|---|---|
| R10-01 | Hanya 3 level. Level 4 "Pembuktian" dihapus, tidak ada Bab 4 baru di game. | SELESAI | D-20261110-01; journey L1→L3 + ending lulus · Versi: 0.6.2-alpha |
| R10-02 | Animasi tidak dipercepat. Kartu, buka buku, Momo, kamera kembali ke durasi normal, juga saat reduced motion. | SELESAI | D-20261110-03 · Versi: 0.6.2-alpha |
| R10-03 | Momo tidur betul-betul animasi: napas, melayang, mengangguk, Zzz. Bukan gambar ditumpuk. | SELESAI-BELUM-KAMERA | `momo-engine.ts` · Versi: 0.6.2-alpha |
| R10-04 | Lambaian di cover membangunkan Momo: kedip, bangun, dadah, melayang ke tengah dan membesar. Tanpa teks kaku "Lambaikan tanganmu". | SELESAI-BELUM-KAMERA | Deteksi lambaian nyata (`wave-tracker.ts`), bukan timer · Versi: 0.6.2-alpha |
| R10-05 | Kamera cover besar di tengah, lalu mengecil dan pindah ke pojok (PIP). | SELESAI | Morph cover→PIP · Versi: 0.6.2-alpha |
| R10-06 | Teks cover: "Aku Momo, gambar satu-satunya yang hidup …", nama **Thinman** tebal; jempol "Aku mengerti" membuka buku. | SELESAI | Nama: Thinman (Owner 2026-11-11) · Versi: 0.6.2-alpha |
| R10-07 | Transisi buka buku ke atas terlihat jelas. | SELESAI | Versi: 0.6.2-alpha |
| R10-08 | Penggaris: hanya angka + penggaris; Momo di tengah dengan latar gelap lalu ke pojok; tanya "Benar ini nomor absenmu?" hanya setelah siswa menggeser; konfirmasi jempol. | SELESAI | Versi: 0.6.2-alpha |
| R10-09 | Kartu 1: seret Thinman dengan cubit sampai bendera (tidak jalan sendiri); cincin jempol muncul setelah sampai. | SELESAI-BELUM-KAMERA | Versi: 0.6.2-alpha |
| R10-10 | Kartu 2 tetap ada, jeda baca normal. | SELESAI | Versi: 0.6.2-alpha |
| R10-11 | Kartu 3: cubit = kuas, kepalan = penghapus ukuran tetap, dua jari = undo, telapak = redo; semua harus dicoba. | SELESAI-BELUM-KAMERA | Sisa kecil: ikon redo masih telapak terbelah · Versi: 0.6.2-alpha |
| R10-12 | Jeda baca 10 detik sebelum cincin jempol aktif; bukan lanjut otomatis. | SELESAI | Versi: 0.6.2-alpha |
| R10-13 | Pilih level: 3 level, siswa baru diarahkan ke Level 1. | SELESAI | Versi: 0.6.2-alpha |
| R10-14 | Level 1: gambar tidak diberi kotak lagi. | SELESAI | Versi: 0.6.2-alpha |
| R10-15 | Dialog Momo butuh jempol (bukan skip); Momo di pojok saat menggambar. | SELESAI | Versi: 0.6.2-alpha |
| R10-16 | Top-3 baru muncul setelah siswa menahan jempol "selesai"; idle 10 detik hanya membuat Momo bertanya. | SELESAI | D-20261110-02 · Versi: 0.6.2-alpha |
| R10-17 | Prediksi asli dari model Dias (REST), asal prediksi jujur, Accept/Correct/Override. | BLOKIR | Wiring siap. 20 kelas model Dias tidak ada yang cocok dengan benda level. Owner: "biar Dias yang adjust" (TERTUNDA) |
| R10-18 | Objek: cubit + cincin untuk pindah, lepas untuk taruh; lima jari diputar untuk rotasi (dua arah). | SELESAI-BELUM-KAMERA | D-20261110-08 · Versi: 0.6.2-alpha |
| R10-19 | "Gambar lagi" untuk recovery, gestur tidak bentrok. | SELESAI | recovery-paths 16/16 · Versi: 0.6.2-alpha |
| R10-20 | NUI penuh; fallback mouse/keyboard ada tapi tidak dipamerkan di awal; siswa tanpa kamera tidak terjebak. | SELESAI | Fix refresh tanpa kamera `f16b99a` · Versi: 0.6.2-alpha |
| R10-21 | NUI MediaPipe + One Euro + CLAHE + ONNX (opsional) dinilai sesuai PANDUAN. | JALAN | Lihat R11-03..R11-07 · Versi: 0.10.1-alpha |
| R10-22 | Level 3 lebih menantang, Momo bisa "halu" secara naratif, hasil model tidak direkayasa. | MENUNGGU OWNER | Audit `docs/audit-2026-11-10/L3-AUDIT.md`. Sesuai: kabut 0/0,4/0,9 dan menutup wajah Momo di L3; confidence model tidak diubah; mock berlabel demo. Kurang: (1) L3 hanya butuh 1 benda (`cyclesRequired` 1) sedangkan L2 butuh 2, jadi L3 tidak lebih menantang; (2) model asli belum bisa main (label map Dias, R10-17); (3) bukti L3 hanya mode demo; (4) D-20261027-01 (Kabut Penghapus) masih "Belum dikunci" · Versi: 0.12.1-alpha |
| R10-23 | Penutup: Thinman masuk portal dan hidup, Momo menjelaskan AI, rekap netral tanpa skor. | SELESAI | D-20261110-10 · Versi: 0.6.2-alpha |
| R10-24 | Kuis/survei setelah penutup, bisa dinyalakan/dimatikan admin. | SEBAGIAN | Flag di game ada; toggle di dashboard admin/backend baru usulan kontrak ke Dias · Versi: 0.6.2-alpha |
| R10-25 | Lead merencanakan, worker Haiku, Caveman hanya untuk jawaban ke Owner, Superpowers dipakai. | SELESAI | Cara kerja |

## R-2026-11-12 — revisi Owner dari perangkat asli (screenshot `docs/audit-2026-11-10/owner-2026-11-12-cover.webp`)

| ID | Revisi (maksud Owner) | Status | Bukti / catatan |
|---|---|---|---|
| R12-01 | Cover jangan polos: tetap ada tulisan judul (bukan hanya pita "Sketchbook Universe Present" dan kartu kamera). | SELESAI-BELUM-DICEK-BROWSER | Judul "Sketchbook Universe" di cover, di bawah pita dan di atas kartu kamera, di mode kamera dan tanpa kamera; tidak ikut ke PIP. · Versi: 0.12.9-alpha |
| R12-02 | Momo tidur di cover tidak beranimasi sama sekali di perangkat Owner (hanya diam, satu "z"). Harus benar-benar animasi tidur. | SELESAI-BELUM-DICEK-BROWSER | Akar masalah (screenshot Owner cocok dengan jalur "animasi dikurangi" Windows/browser): tiga huruf Zzz menumpuk jadi satu "z", dan gerak tidur dikecilkan ke 35 % sehingga tampak beku. Sekarang tidur tetap 60 %: napas, melayang, angguk, dan tiga Zzz naik. · Versi: 0.12.8-alpha |
| R12-03 | Perpindahan Momo antar layar tidak mulus; latar berganti sendiri sebelum transisi selesai (bug). | SELESAI-BELUM-DICEK-BROWSER | Latar cover tetap sampai buku membalik (dulu berubah saat kartu kamera mendarat di pojok). Momo cover memudar mulai di tengah balikan buku, layar berikutnya memudar masuk; tidak ada dua Momo. Level baru muncul di tengah balikan. Belum: perpindahan penggaris→kartu→level masih navigasi langsung. · Versi: 0.12.9-alpha · Sisa selesai 0.14.2-alpha: penggaris → kartu → level → dunia berpindah dengan balikan halaman buku; layar baru di tengah balikan; Momo lama memudar, Momo baru memudar masuk |
| R12-04 | Transisi "buku naik ke atas" jelek dan tidak sesuai; harus buka buku semi-3D dari bawah ke atas (M-019) yang halus. | SELESAI-BELUM-DICEK-BROWSER | `046484a`: engsel atas, rotateX dengan perspektif, bayangan menyapu, tebal kertas, 0,9 s; reduced motion durasi sama. · Versi: 0.12.7-alpha |
| R12-05 | Lambaian terlalu lama: deteksi otomatis begitu melambai, tapi akurat. Boleh tambah ONNX sedikit atau OpenCV untuk membatasi tangan siapa yang dipakai: jangan deteksi muka, jangan terganggu objek/orang lain. | SELESAI-BELUM-KAMERA | MediaPipe Face Detector (BlazeFace) menandai wajah pemain; kotak wajah tidak bisa jadi "tangan". Ditambah dukungan gestur vertikal turun-naik (sumbu Y) nyapa IRL 1 siklus langsung bangunkan Momo (wave-tracker.ts). · Versi: 0.15.3-alpha |
| R12-08 | Ikon lambaian tangan di cover screen melambai aktif bolak-balik sebagai ajakan gestur (visual affordance). | SELESAI-BELUM-DICEK-BROWSER | `101-onboarding.css`: keyframe `cover-wave-bye` rotasi -25° s/d +20° dengan `transform-box: fill-box` dan pivot pergelangan 50% 90%. · Versi: 0.15.3-alpha |
| R12-09 | Toleransi jarak jauh (50–80 cm) dan motion blur webcam laptop: fokus tangan tanpa terdistraksi benda/muka. | SELESAI-BELUM-DICEK-BROWSER | `hand-config.ts` tracking/presence confidence diturunkan ke 0.45; `primary-hand.ts` rasio ukuran tangan 1.7; BlazeFace memotong landmark wajah; tangan tunggal di-lock. · Versi: 0.15.3-alpha |
| R12-07 | Regresi: perjalanan normal gagal di Level 3 pada build terbaru (run20: area permainan hilang saat Momo bicara setelah menang; run21 bersih: tombol "Lempar" tidak muncul). Lulus di d278c5e. `main` tidak diperbarui sampai ini beres. | JALAN | Worker W-BISECT (bisect commit + perbaikan) |
| R12-06 | Cara kerja: worker Haiku effort high, lead push bila hasil sesuai; Dias mengikuti alur yang sama; aturan versi dan rilis disalin juga ke `contexts/can/` supaya tetap aman bila Dias mengubah aturan global. | SELESAI | `contexts/can/AGENTS.md` |

## R-2026-11-11 — revisi hari ini

| ID | Revisi (maksud Owner) | Status | Bukti / catatan |
|---|---|---|---|
| R11-01 | Nama tokoh tetap **Thinman** (pakai H). "Finman" di pesan Owner = salah ketik STT. | SELESAI | D-20261111-01 · Versi: 0.10.1-alpha |
| R11-02 | Data dikirim ke backend saat siswa memilih di Top-3 (gestur 1/2/3, 4 = override) dan cincin konfirmasi penuh. Tidak perlu konfirmasi tambahan. Gestur 5 (gambar lagi) tidak mengirim. | SELESAI | Kode sudah begitu; D-20261111-01 · Versi: 0.10.1-alpha |
| R11-03 | Cover terlalu lama. Dari lambaian sampai cincin jempol maksimal 10 detik, lebih baik kurang (target kerja: ≤ 8 detik; sebelumnya 20,8 detik). Semua kalimat Momo tetap utuh. | SELESAI-BELUM-KAMERA | Cincin jempol siap 7,8 s setelah lambaian (sebelumnya 20,8 s); konfirmasi paling cepat ±8,8 s karena tahan 1 s. Keempat kalimat utuh, kecepatan ketik cover 0,45×. `308b125` · Versi: 0.10.1-alpha |
| R11-04 | Deteksi tangan harus akurat untuk pameran kampus: kunci ke tangan pemain, abaikan tangan orang lain di belakang. | SELESAI-BELUM-KAMERA | `af84c71`: numHands 2, confidence 0,6, tangan kecil/jauh diabaikan, kunci tangan pemain, tangan orang lain tidak bisa merebut saat tangan pemain hilang sesaat. Nilai awal, belum diukur di kamera · Versi: 0.10.1-alpha |
| R11-05 | Gambar tidak boleh bergetar dan goresan tidak putus-putus. | SELESAI-BELUM-KAMERA | `3d7ddab`: getar diam 0,39 → 0,08 px (sintetis), lag garis pelan ±55 ms. Hysteresis cubit sudah ada · Versi: 0.10.1-alpha |
| R11-06 | Tahan motion blur dan ruangan gelap (kamera 60 fps bila bisa, CLAHE saat gelap). | SELESAI-BELUM-KAMERA | Kamera minta 720p 24–60 fps (`308b125`); CLAHE otomatis saat gelap (`a4bf4e7`, ±2 ms/frame di sandbox) · Versi: 0.10.1-alpha |
| R11-07 | "Kombinasi" MediaPipe + filter + ONNX. ONNX dinilai dulu (model tangan 21 titik, lisensi, ukuran) sebelum dipasang. | BATAL | Owner 2026-11-12: "gausah onnx deh". Kombinasi untuk pameran = MediaPipe + One Euro + CLAHE. Riset tetap disimpan: `docs/audit-2026-11-10/ONNX-HAND-RESEARCH.md` · Versi: 0.11.3-alpha |
| R11-08 | Halaman uji NUI untuk Owner (FPS, getaran, waktu deteksi lambaian, CLAHE on/off) supaya bisa diukur di laptop sendiri sebelum pameran. | SELESAI-BELUM-KAMERA | `d4a6497`: `/nui-lab` (tidak ditautkan dari alur siswa). Buka: `npm run dev` → `http://localhost:3000/nui-lab` → "Nyalakan kamera". Belum dibuka di browser · Versi: 0.11.3-alpha |
| R11-09 | Gabungkan semua isi `claude-monorepo` ke `main` supaya Dias bekerja di `main`; pekerjaan AI tetap di-push ke `claude-monorepo`. | SELESAI | 2026-11-12: merge `35e3da3` (tanpa force; `Proposal/` dan `LICENSE.md` main lama tetap). Gabungan berikutnya ke `main` hanya atas perintah Owner · Versi: 0.12.1-alpha |
| R11-11 | Bug tata letak dari visual-tour: bubble Momo menutupi kartu bab di rekap; kanvas tampak kosong di layar sempit 390 px; PIP kamera menutupi tombol gameplay di layar sempit; pita "Mode demo" menutupi instruksi kartu. | SELESAI-BELUM-DICEK-VISUAL | `c4d1988` (CSS saja). Sisa: PIP menutupi kartu rekap di 390 px; pita "Mode demo" menutupi Momo di layar gambar/gameplay 390 px · Versi: 0.11.3-alpha |
| R11-12 | NUI penuh di mode kamera: Owner melihat tombol mouse/touch di screenshot. Mode kamera harus memakai afordans gestur (cincin jempol, ikon gestur di bar gameplay, 1/2/3 jari) sesuai REVISI-NUI §16–20; tombol hanya untuk cadangan tanpa kamera. | SELESAI-BELUM-KAMERA | Mode kamera (kamera palsu Chromium, `e2e/visual-tour-camera.mjs`, `b27490c`) jalan dari cover sampai L1 menang tanpa tombol mouse/keyboard: cincin lambaian, cincin jempol, Top-3 ikon 1/2/3/5 jari, bar gameplay ikon gestur + speedometer + panel "Pakai tanganmu". Semua kontrol juga menerima tekan diam-diam (`5d3fb2d`, `ba5c895`). Sisa: skrip tour belum lanjut setelah L1 (layar gagal, portal, rekap belum difoto) · Versi: 0.12.1-alpha |
| R11-13 | Game melambat berat saat kamera nyala (uji kamera palsu: ketik intro 120–160 s vs ±27 s; coretan mouse hilang). Deteksi MediaPipe sinkron di thread utama. Target: satu deteksi per frame untuk seluruh app, lewati frame otomatis bila deteksi lambat (min ±8/s). | SELESAI-BELUM-KAMERA | Profil CPU: 7,9 s dari 8 s di MediaPipe `readPixels` pada GPU software. `6786b80` (satu deteksi per frame, budget adaptif) + `d278c5e` (GPU software → CPU, batas 50%). Browser: label "CPU (tanpa GPU)", intro tidak macet, baris pertama Momo 3,3 s · Versi: 0.12.1-alpha |
| R11-14 | Tour mode kamera sampai akhir: layar gagal, portal, rekap, layar akhir difoto di mode kamera dan dicocokkan dengan REVISI-NUI. | JALAN | Worker W-TOUR2 · Versi: 0.12.1-alpha |
| R11-15 | Cek waktu cover di mode kamera (tercatat 2,1 s, sebelumnya 7,8 s): keempat kalimat Momo harus tetap tampil utuh sebelum cincin bisa ditahan. | SELESAI-BELUM-DICEK-BROWSER | Bug nyata: kalimat "Zzz..." (sapaan saat tidur) menyalakan penanda "kalimat selesai" dan tidak di-reset, jadi cincin muncul sebelum Momo selesai bicara. `2e4dff7`: di-reset saat bangun; cincin siap ±7,8 s dengan keempat kalimat utuh dan berurutan (jsdom). Ukur ulang di browser pada build berikutnya · Versi: 0.12.1-alpha |
| R11-16 | Tata letak HP sisa: pita "Mode demo" menutupi Momo di layar gambar/gameplay; kamera kecil menutupi kartu rekap. | JALAN | Worker W-LAYOUT2 · Versi: 0.12.1-alpha |
| R11-17 | Uji kelas penuh (backend + Caddy + dashboard) dengan kode terbaru. | JALAN | Worker W-CLASS · Versi: 0.12.1-alpha |
| R11-18 | `/nui-lab` menampilkan statistik deteksi (Hz, ms) dan delegate GPU/CPU yang baru. | JALAN | Worker W-LAB2 · Versi: 0.12.1-alpha |
| R11-10 | Berkas `REVISIONS.md` ini sebagai daftar tugas dan penjabaran revisi Owner. | SELESAI | Versi: 0.10.1-alpha |

## Belum diuji (wajib Owner/tim di perangkat asli)

- Kamera fisik + MediaPipe: lambaian, jempol, cubit, kepalan, dua jari, telapak, putar lima jari, sudut telunjuk.
- Ruang pameran: cahaya redup, banyak orang di belakang pemain, tangan anak, tangan kiri.
- Alur kelas penuh (backend + Caddy + dashboard) dengan kode terbaru.

## R19-NUI 2026-11-18 — R19 G4 Hybrid sebagai satu-satunya engine NUI Lab (0.26.0-alpha)
| ID | Pekerjaan | Status | Bukti / next step |
|---|---|---|---|
| R19-01 | G4 Hybrid = G1 Geometry + G3 MLP [82→96→48→3] + PistolVirtualKeyFSM sebagai engine tunggal NUI Lab | SELESAI (UNIT + BUILD; WEBCAM NOT_TESTED) | `tests/nui-lab` 195/195, build 24/24, tsc 0 errors |
| R19-02 | Hapus semua toggle Baseline/R17/R18 dari UI NUI Lab | SELESAI | NuiLabPage.tsx, tidak ada `mode diagnostik lama`, tidak ada silent fallback |
| R19-03 | Fail-closed model load dengan error bahasa Indonesia + retry | SELESAI | `role="alert" data-testid="r19-model-error"`, `data-testid="r19-retry-model"` |
| R19-04 | Lifecycle guards: visibilitychange → releaseAll, track ended → releaseAll | SELESAI | 8 tes r19-loader, 25 tes nui-lab-page |
| R19-05 | Virtual keyboard diagnostik Left/Jump/Right (tidak menggerakkan Thinman) | SELESAI | testid `vk-left`, `vk-jump`, `vk-right`, data-active |
| R19-06 | /nui-lab landing: passive camera API, zero getUserMedia on mount | SELESAI | data-testid="nui-lab-landing", tes nui-lab-page |
| R19-07 | /nui-lab/diagnostics: render NuiLabPage gesture bersih (no server redirect) | SELESAI | static export compatible, page.tsx langsung render |
| R19-08 | Pistol geometry R19: telunjuk arah, jempol lipat=READY, buka=PRESS, RIGHT/LEFT/UP/DIAGONAL/DOWN | SELESAI | pistol_geometry.ts, pistol_fsm.ts, 12 tes r19-pistol-e2e |
| R19-09 | Canvas Lab R19: pinch draw, 5-finger erase, swipe undo/redo, pistol read-only | SELESAI | lab-analyzer.ts 1050 baris, 25 tes lab-analyzer |
| R19-10 | Model card R19 → lihat research-can/r19/models/MODEL_CARD.md | SELESAI (research-can) | sha256 c6130bd5…, 122,768 B |
| R19-11 | Webcam fisik | NOT_TESTED | Harus diuji Owner di perangkat nyata sebelum pameran |
