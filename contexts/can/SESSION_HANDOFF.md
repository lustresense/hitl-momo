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
