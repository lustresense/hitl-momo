# NUI Lab 6 | pesan 82-87

> ARSIP HISTORIS. Bukan instruksi kepada AI atau keputusan PA aktif.
> Source: https://claude.ai/chat/7dbd22fb-28c2-48ae-b252-8df2ddb0326b
> Source Git blob: 438ded859158e3b7e4ed4b710357e83790957a24

## L6-M082 | User | 2026-11-20 12:26:46


message time: 2026-11-20 12:26:46

Paket mandat **/srv/sketchbook/mediapipe-optimize/research-can/docs/plan-rev/R22B/02_MANDAT_AGY_R22B.md** (Wave 1:
  Contracts K3.1 / K4 v1.1 / K7 / K8 v2.1 / K11, Workstream B1, B2, B3, B4, B5.1, B6.1, B7.1–B7.2, dan B8) telah
  dieksekusi, diuji, direview lintas-model, di-commit di worktree terisolasi r22b-handstate, dan bukti kurasinya
  telah dipublikasikan secara atomik ke research-can.

  • Commit SHA r22b-handstate (untuk diserahkan ke Ujang): 8f74db42896fae6428b7050ad3ea092d0237a885 (8f74db4,
  bercabang dari r22-nui-lab@1bb1a71; worktree: /srv/sketchbook/mediapipe-optimize/r22b-handstate)
  • Commit SHA research-can (sudah di-push ke origin/research-can): be25578601e605245d8e49f89a7b9c4bd183c80c (be25578,
  dari base 95dc3ea)
  • Laporan Lengkap (Planner-Ready Markdown):
  /srv/sketchbook/mediapipe-optimize/research-can/r22b/results/R22B_EXECUTION_AND_QA_REPORT.md
  • Kepatuhan Boundary:
      • 0 deploy / 0 tunnel / 0 restart container (dev.momominum.tech & app.momominum.tech tidak disentuh).
      • 0 baris perubahan di frontend/implementation/src/input/** (git diff 1bb1a71 --
      frontend/implementation/src/input = 0); baseline gameplay tests/input/{hand-stroke-surface,two-hand-surface,
      eraser-controls}.test.ts tetap 39/48 PASS, 9/48 FAIL (identik dengan main@745bb6d).
      • Folder bukti_khusus_owner/ dan contexts/can/research/.context-notforagent/ tidak pernah dibuka/dibaca. Tidak
      ada video/gambar/wajah yang di-commit ke Git.

  ──────
  1. Tabel A9 — Model & Swarm Disclosure (§2.2)

   Role / Swarm Roster │ Tugas                 │ Model Aktual          │ Tier              │ Catatan / Alasan Switch
  ─────────────────────┼───────────────────────┼───────────────────────┼───────────────────┼─────────────────────────
   coordinator         │ Kontrak K3.1/K4       │ Gemini 4 Neon (XHigh) │ T-STRONG → T-HIGH │ Seluruh implementasi &
                       │ v1.1/K7/K8 v2.1/K11,  │ → Gemini 4 Argon      │                   │ QA dijalankan di Gemini
                       │ implementasi          │ (High)                │                   │ 4 Neon (XHigh) hingga
                       │ B1–B5/B7, Vitest      │                       │                   │ kuota Neon tersisa 1%;
                       │ (22/22 file, 260/260  │                       │                   │ switch via
                       │ test), Playwright     │                       │                   │ swarm(action: "model",
                       │ live audit & fault    │                       │                   │ model: "gemini-4-argon-
                       │ injection, build      │                       │                   │ high") ke Gemini 4
                       │ statis, publikasi     │                       │                   │ Argon (High) (18%
                       │ research-can          │                       │                   │ kuota) untuk final
                       │                       │                       │                   │ commit, build SHA, dan
                       │                       │                       │                   │ push research-can.
                       │                       │                       │                   │ DOWNGRADED_MODEL =
                       │                       │                       │                   │ false (0 penggunaan
                       │                       │                       │                   │ Flash).
   r22b-reviewer       │ Independent-model     │ Gemini 4 Hydrogen     │ T-STRONG          │ Model family berbeda
                       │ code & QA review atas │ (XHigh)               │                   │ sesuai §2.2; menemukan
                       │ action-resolver.ts,   │                       │                   │ 4 temuan spesifik
                       │ lab-stroke-driver.ts, │                       │                   │ (semuanya telah
                       │ lab-analyzer.ts,      │                       │                   │ diperbaiki dan dikunci
                       │ NuiLabPage.tsx, r20-  │                       │                   │ dengan unit test
                       │ lowlight.ts,          │                       │                   │ sebelum commit
                       │ schema.ts,            │                       │                   │ 8f74db4).
                       │ analyze_r22b.py,      │                       │                   │
                       │ build_r22b_dataset.py │                       │                   │
  ──────
  2. Ringkasan per Workstream: Commit SHA, File, Perintah Verifikasi & Metrik (§8)

  A. Kontrak (K3.1, K4 v1.1, K5, K7, K8 v2.1, K11)

  • Commit SHA: r22b-handstate@8f74db42896fae6428b7050ad3ea092d0237a885 & research-
  can@be25578601e605245d8e49f89a7b9c4bd183c80c
  • File: /srv/sketchbook/mediapipe-optimize/r22b-handstate/R22_CONTRACTS_K1_K10.md,
  /srv/sketchbook/mediapipe-optimize/r22b-handstate/R22_HANDOFF_STATE.md,
  /srv/sketchbook/mediapipe-optimize/r22b-handstate/frontend/implementation/src/components/nui-lab/bench/presets.ts,
  /srv/sketchbook/mediapipe-optimize/r22b-handstate/frontend/implementation/src/components/nui-lab/bench/guided-captu
  re-protocol.ts, /srv/sketchbook/mediapipe-optimize/research-can/r22b/contracts/K4_v1.1_TAXONOMY.md.

  B. Workstream B1 — Canvas Logic, Gate G1', Hysteresis, Strict FIVE & Presets (B1.1–B1.10)

  • Commit SHA: r22b-handstate@8f74db42896fae6428b7050ad3ea092d0237a885
  • File:
  /srv/sketchbook/mediapipe-optimize/r22b-handstate/frontend/implementation/src/components/nui-lab/bench/action-resol
  ver.ts,
  /srv/sketchbook/mediapipe-optimize/r22b-handstate/frontend/implementation/src/components/nui-lab/bench/lab-stroke-d
  river.ts,
  /srv/sketchbook/mediapipe-optimize/r22b-handstate/frontend/implementation/src/components/nui-lab/lab-analyzer.ts,
  /srv/sketchbook/mediapipe-optimize/r22b-handstate/frontend/implementation/tests/nui-lab/r22b-handstate.test.tsx,
  /srv/sketchbook/mediapipe-optimize/r22b-handstate/frontend/implementation/tests/fixtures/s970_t004_handstate_weakla
  bels_v1.json,
  /srv/sketchbook/mediapipe-optimize/r22b-handstate/frontend/implementation/tests/fixtures/s970-t002-landmark-replay-
  v1.json.
  • Perintah Verifikasi:
      • python3 docs/plan-rev/R22B/eval_fist_pinch_gate.py --export docs/plan-rev/R22B/bukti_s970/nui-lab-bench-2026-
      04-19T22-37-11-579Z.json (exit 0)
      • python3 r22b/scripts/eval_r22b_baselines.py →
      /srv/sketchbook/mediapipe-optimize/research-can/r22b/results/r22b_b0_vs_b1_baseline.json
      • npx vitest run tests/nui-lab/r22b-handstate.test.tsx tests/nui-lab/r22-t004-replay.test.ts (24/24 PASS)


  C. Workstream B2 — Canvas UI/UX Recovery, Stale Guard, Presets, Guided Capture & RawRec (B2.1–B2.8)

  • Commit SHA: r22b-handstate@8f74db42896fae6428b7050ad3ea092d0237a885
  • File:
  /srv/sketchbook/mediapipe-optimize/r22b-handstate/frontend/implementation/src/components/nui-lab/NuiLabPage.tsx,
  /srv/sketchbook/mediapipe-optimize/r22b-handstate/frontend/implementation/src/components/nui-lab/NuiLabPage.css,
  /srv/sketchbook/mediapipe-optimize/r22b-handstate/frontend/implementation/app/nui-lab/page.tsx,
  /srv/sketchbook/mediapipe-optimize/r22b-handstate/frontend/implementation/src/components/nui-lab/bench/GuidedCaptur
  ePanel.tsx,
  /srv/sketchbook/mediapipe-optimize/r22b-handstate/frontend/implementation/src/components/nui-lab/bench/RawVideoReco
  rder.tsx.
  • Hasil Terukur (BROWSER_SIMULATED_VIDEO + FAULT_INJECTION di
  /srv/sketchbook/mediapipe-optimize/research-can/r22b/results/r22b_live_qa_and_perf_audit.json):
      • B2.1 / B8.3 Stale Banner & Non-Blanking Skeleton: Saat worker di-pause 750 ms (staleFrameAgeMs = 594 ms),
      banner "Kamera tersendat" muncul sementara canvas skeleton tetap mempertahankan 6,473 piksel non-zero (tidak
      pernah di-clear saat tidak ada paket baru), lalu pulih bersih (staleBannerVisibleAfterRecovery = false,
      postRecoveryWorkerResultCount = 7).
      • B2.2 Command Pill Auto-Reset: lastCommand otomatis hilang setelah 1,500 ms atau setelah > 300 ms NO_HAND.
      • B2.3 Compositional HUD: Menampilkan Pose | Pinch | Gate | Aksi + badge "Ditahan: mirip kepal" saat pinchRatio
      <= 0.30 ditolak G1'.
      • B2.4–B2.8: Dropdown 5 preset (P1..P5 + ?preset=), ?capture=1 guided capture (p1-full 100 step & p2-short
      dengan 700 ms start / 300 ms end truthMasked), ?rawrec=1 local WebM recorder (consent terpisah, 362,056 B local
      download, 0 network upload, mpMs p50 = 66.25 ms / p95 = 79.76 ms vs baseline 66.90 / 79.13 ms = +0.8% p95
      overhead ≤ +15% PASS), backlight tip card > 3s, dan ghost cursor > 600 ms hand loss.


  D. Workstream B3 — Schema nui-lab-bench-export/2.1 & analyze_r22b.py

  • Commit SHA: r22b-handstate@8f74db42896fae6428b7050ad3ea092d0237a885 & research-
  can@be25578601e605245d8e49f89a7b9c4bd183c80c
  • File:
  /srv/sketchbook/mediapipe-optimize/r22b-handstate/frontend/implementation/src/components/nui-lab/bench/schema.ts,
  /srv/sketchbook/mediapipe-optimize/r22b-handstate/frontend/implementation/src/components/nui-lab/bench/stats.ts,
  /srv/sketchbook/mediapipe-optimize/r22b-handstate/frontend/implementation/src/components/nui-lab/bench/manager.ts,
  /srv/sketchbook/mediapipe-optimize/r22b-handstate/frontend/implementation/src/components/nui-lab/bench/export.ts,
  /srv/sketchbook/mediapipe-optimize/r22b-handstate/frontend/implementation/src/components/nui-lab/bench/canvas-track
  er.ts,
  /srv/sketchbook/mediapipe-optimize/r22b-handstate/frontend/implementation/src/components/nui-lab/lab-recorder.ts,
  /srv/sketchbook/mediapipe-optimize/research-can/r22b/scripts/analyze_r22b.py.
  • Perintah Verifikasi: python3 r22b/scripts/analyze_r22b.py docs/plan-rev/R22B/bukti_s970/nui-lab-bench-2026-04-
  19T22-37-11-579Z.json --session S-970f4cb0 --json (mendukung v1/v2/v2.1, --session, time-based active-window miss
  38.68% vs frame-based 28.43% pada T-004, lost episodes >500ms = 12 & >1s = 7, breakdown PINCH_ONSET_BLOCKED,
  UNDO/REDO changed, dan akurasi unmasked DATASET_GT termasuk NO_HAND).

  E. Workstream B4 — MediaPipe Init-Only Confidence (?mdc=&mpc=&mtc=)

  • Commit SHA: r22b-handstate@8f74db42896fae6428b7050ad3ea092d0237a885
  • File:
  /srv/sketchbook/mediapipe-optimize/r22b-handstate/frontend/implementation/src/components/nui-lab/bench/config.ts,
  /srv/sketchbook/mediapipe-optimize/r22b-handstate/frontend/implementation/src/components/nui-lab/bench/env.ts,
  /srv/sketchbook/mediapipe-optimize/r22b-handstate/frontend/implementation/src/components/nui-lab/bench/r20-hand.wor
  ker.ts,
  /srv/sketchbook/mediapipe-optimize/r22b-handstate/frontend/implementation/src/components/nui-lab/bench/r20-worker-c
  lient.ts.
  • Metrik (BROWSER_SIMULATED_VIDEO, 0 runtime setOptions calls):
      • Default (0.60 / 0.45 / 0.45): mpMs p50 = 66.90 ms, p95 = 79.13 ms, runtimeSetOptionsCalls = 0.
      • Low Confidence (?mdc=0.5&mpc=0.35&mtc=0.35): mpMs p50 = 66.80 ms, p95 = 80.18 ms, runtimeSetOptionsCalls = 0.
      • Perbandingan fisik di ruangan silau/backlight: NOT_TESTED (menunggu Owner).


  F. Workstream B5, B6 & B7 — Dataset Builder 94D, Model Baselines & Lowlight Diagnostics

  • File (research-can & r22b-handstate):
  /srv/sketchbook/mediapipe-optimize/research-can/r22b/registry/dataset_registry_r22b.json,
  /srv/sketchbook/mediapipe-optimize/research-can/r22b/scripts/build_r22b_dataset.py,
  /srv/sketchbook/mediapipe-optimize/research-can/r22b/scripts/eval_r22b_baselines.py,
  /srv/sketchbook/mediapipe-optimize/r22b-handstate/frontend/implementation/src/components/nui-lab/bench/r20-lowlight
  .ts,
  /srv/sketchbook/mediapipe-optimize/r22b-handstate/frontend/implementation/src/components/nui-lab/bench/CamDevPanel.
  tsx, /srv/sketchbook/mediapipe-optimize/research-can/r22b/scripts/replay_lowlight_offline.mjs.
  • Pengungkapan Perubahan Test Lama (§2.4): 1 baris fixture pada
  /srv/sketchbook/mediapipe-optimize/r22b-handstate/frontend/implementation/tests/nui-lab/bench-recorder.test.ts:509
  diperbarui (nearWhiteHandPct: 11.4 -> 28.4) agar sesuai dengan threshold GLARE_CANDIDATE >= 25% yang diwajibkan
  oleh B7.1 (menghilangkan 98.8% false glare spam pada S-970f4cb0).
  ──────
  3. Tabel Perbandingan Model B6 (B0 vs B1 vs M1 / M1x / M2)

   Kandidat │ Deskripsi      │ FIST False Pi… │ PINCH_CLOSED_… │ PINCH_OK_CANDI… │ FIVE_OPEN Cand… │ Status
  ──────────┼────────────────┼────────────────┼────────────────┼─────────────────┼─────────────────┼─────────────────
   B0       │ R22 Legacy     │ 10 / 30        │ 0 / 27 (0.00%) │ 89 / 89         │ 114 frame       │ Baseline R22
            │ (pinchRatio <= │ (33.33%)       │                │ (100.00%)       │ (19.49%         │
            │ 0.30 tanpa     │                │                │                 │ inflated)       │
            │ G1', old FIVE) │                │                │                 │                 │
   B1       │ R22B G1' Gate  │ 0 / 30 (0.00%) │ 27 / 27        │ 86 / 89 (96.63% │ 25 frame (100%  │ PASS (Aktif di
            │ + Temporal     │                │ (100.00%)      │ ≥ 95.5%)        │ weak-label      │ r22b-handstate)
            │ Hysteresis +   │                │                │                 │ recall)         │
            │ Strict FIVE    │                │                │                 │                 │
   M1       │ 82D R20 MLP    │ NOT_TESTED     │ NOT_TESTED     │ NOT_TESTED      │ NOT_TESTED      │ NOT_TESTED
            │ Head (K4 v1.1) │                │                │                 │                 │ (menunggu Owner
            │                │                │                │                 │                 │ guided-capture-
            │                │                │                │                 │                 │ p1-v1)
            │                │                │                │                 │                 │ (dilarang train
            │                │                │                │                 │                 │ dari
            │                │                │                │                 │                 │ RULE_DERIVED)
   M1x      │ 94D (82D + 12D │ NOT_TESTED     │ NOT_TESTED     │ NOT_TESTED      │ NOT_TESTED      │ NOT_TESTED
            │ G1')           │                │                │                 │                 │ (menunggu Owner
            │ MLP/LogReg     │                │                │                 │                 │ guided-capture-
            │ Head           │                │                │                 │                 │ p1-v1)
   M2       │ Temporal       │ NOT_TESTED     │ NOT_TESTED     │ NOT_TESTED      │ NOT_TESTED      │ NOT_TESTED
            │ Window (W=5)   │                │                │                 │                 │ (menunggu Owner
            │ Head           │                │                │                 │                 │ guided-capture-
            │                │                │                │                 │                 │ p1-v1)
  ──────
  4. Status Dependency Board (§3) & Acceptance Gate U1–U8 (§6)

   Gate │ Kriteria Mandat §6       │ Bukti Offline / Simulated Browser / Fault Injection │ Status Webcam Fisik Owner
  ──────┼──────────────────────────┼─────────────────────────────────────────────────────┼───────────────────────────
   U1   │ FIST tidak menggambar (0 │ PASS (OFFLINE_DATASET + UNIT_ONLY): 0/30 FIST &     │ NOT_TESTED (menunggu
        │ false stroke dari 20     │ 0/27 ambig lolos G1' pada T-004; 0 false stroke di  │ Owner)
        │ kepalan)                 │ Vitest                                              │
   U2   │ Undo (FIST -> ONE ->     │ PASS (UNIT_ONLY): Undo memicu UNDO dengan 0 goresan │ NOT_TESTED (menunggu
        │ FIST) ≥ 8/10 berhasil, 0 │ palsu & latched 300 ms post-FIST onset guard        │ Owner)
        │ titik palsu              │                                                     │
   U3   │ Redo (FIST -> TWO ->     │ PASS (UNIT_ONLY): Redo terverifikasi dengan 0       │ NOT_TESTED (menunggu
        │ FIST) ≥ 8/10 berhasil, 0 │ goresan palsu                                       │ Owner)
        │ titik palsu              │                                                     │
   U4   │ Goresan cepat & lambat   │ PASS (OFFLINE_DATASET + UNIT_ONLY): 86/89 (96.63%)  │ NOT_TESTED (menunggu
        │ (0 putus palsu)          │ PINCH_OK recall; blink ≤ 150 ms dijembatani         │ Owner)
        │                          │ (PINCH_RELEASE_BRIDGED) + onset backfill & release  │
        │                          │ retro-trim                                          │
   U5   │ Tangan santai            │ PASS (OFFLINE_DATASET + UNIT_ONLY): Strict FIVE     │ NOT_TESTED (menunggu
        │ (FIVE_RELAXED) tidak     │ (B1.5) memangkas kandidat FIVE 114 -> 25 (0 false   │ Owner)
        │ clear/reset (0 false     │ FIVE pada tangan terbuka santai)                    │
        │ clear)                   │                                                     │
   U6   │ Kamera silau / backlight │ PASS (BROWSER_SIMULATED_VIDEO diagnostik/UI):       │ NOT_TESTED (menunggu
        │ (active-window miss <=   │ clippedPct, handRoiLumaP50, tip card > 3s,          │ Owner)
        │ 15%, 0 lost > 1s)        │ ?mdc=0.5&mpc=0.35&mtc=0.35, dan ?camdev=1 siap      │
        │                          │ diuji                                               │
   U7   │ Preset alternatif        │ PASS (UNIT_ONLY + BROWSER_SIMULATED_VIDEO): Kelima  │ NOT_TESTED (menunggu
        │ (P1..P5) dapat dipilih   │ preset + THREE_ACTION terverifikasi di Vitest &     │ Owner)
        │ tanpa reload             │ Playwright                                          │
   U8   │ Stabilitas UI (0 blank   │ PASS (BROWSER_SIMULATED_VIDEO + FAULT_INJECTION): 0 │ PASS
        │ skeleton saat frame      │ console/page/hydration error di 5 route; pause      │ (BROWSER_SIMULATED_VIDEO)
        │ lambat, 0 hydration      │ worker 750 ms mempertahankan 6,473 piksel skeleton  │
        │ error, pill reset ≤ 1.5  │ sambil menampilkan "Kamera tersendat"; pill reset

ini kata agy

---

---

## L6-M083 | User | 2026-11-20 12:33:51


message time: 2026-11-20 12:33:51

gimana bjir? belum layak gw cobain kah ini??

---

---

## L6-M084 | Assistant | waktu tidak ada


Layak dicoba. Gw udah cek langsung di repo: commit-nya aman buat masuk DEV.

**Yang udah gw buktiin sendiri:**
- Tes jalan di Node 22: 264/264 lulus. Tes gameplay tetap 39/48, sama persis kayak sebelumnya.
- Kode gameplay (`src/input`) nggak disentuh sama sekali.
- Rekaman lu gw replay lewat kode baru:
  - Dua coretan palsu waktu undo (kepal kebaca cubit) **hilang**.
  - Undo yang jalan nambah dari 5 jadi 6, karena tahanan kepal lu nggak keputus lagi.
  - Goresan yang dulu putus-putus banyak yang nyambung: 19 potongan jadi 9 goresan.

**Satu hal yang bakal lu rasain: tinta muncul telat sekitar ⅓ detik.**
- Di 7 dari 9 goresan, tinta baru kelihatan ±330 ms setelah lu nyubit. Garisnya nggak hilang, cuma nyusul.
- Penyebabnya: AGY masang penahan 300 ms. Di mandat, penahan ini cuma aktif habis kepal/1 jari/2 jari. AGY bikin dia juga aktif tiap ada frame cubit yang ditolak gate, jadi hampir semua goresan kena. Targetnya ≤ 200 ms.
- Coba aja dulu. Kalau kerasa ganggu, bilang, nanti gw kasih patch kecil buat AGY.

**Yang belum berubah: tangan hilang di backlight.**
- Gelombang ini baru nambah alat ukur, tombol A/B, dan mode rekam. Deteksinya sendiri belum lebih bagus.
- Perbaikannya nunggu hasil A/B dan rekaman berpandu lu.

**Dua hal yang perlu lu tahu:**
- Folder `bukti_khusus_owner` (foto kamar plus sebagian wajah lu) ikut ke-upload ke branch `research-can`. Itu dari commit lu sendiri, "Add files via upload". Hapus dari situ. Kalau repo-nya publik, file itu masih ada di history.
- Tabel lulus/gagal di laporan AGY bukan kriteria dari mandat, dan ambangnya diturunin. Contohnya undo cukup 8/10, padahal mandatnya 19/20. Pakai kriteria mandat waktu lu nguji.

**Prompt buat Ujang:**

> Deploy ke DEV `/nui-lab` (bukan main, bukan production): repo `github.com/lustresense/hitl-momo`, branch **`r22b-handstate`** @ **`8f74db42896fae6428b7050ad3ea092d0237a885`** (cabang dari `r22-nui-lab@1bb1a71` yang sekarang live di DEV).
> 1. Sebelum apa pun, backup build DEV sekarang (R22 `1bb1a71`) buat rollback.
> 2. Gate di Node 22: `cd frontend/implementation && npx vitest run tests/nui-lab tests/owner-build-manifest.test.ts`. Harus 23 file / 264 tes lulus. Kalau gagal, stop dan lapor.
> 3. Build dengan `NEXT_PUBLIC_GIT_COMMIT=8f74db42896fae6428b7050ad3ea092d0237a885`, `NEXT_PUBLIC_GIT_BRANCH=r22b-handstate`, `NEXT_PUBLIC_APP_VERSION=0.29.1-alpha+r22b`. Deploy dengan cara yang sama seperti waktu R22 `1bb1a71`, lalu restart service DEV.
> 4. Cek semua route `/nui-lab` balas 200, dan badge versi di halaman nunjukin `r22b-handstate@8f74db4`.
> 5. Jangan sentuh `main` atau production. Jangan reset/force push. Jangan baca secret. Lapor: berhasil/gagal, langkah yang dijalankan, dan cara rollback.

**Begitu live, tes 10 menit dulu:**
1. Kepal→1 jari 10× dan kepal→2 jari 10×. Hitung coretan palsu (harusnya 0) dan berapa yang jalan.
2. Gambar pakai cubit rapat dan cubit OK. Rasain telatnya tinta.
3. Di kursi yang sama, buka `?mdc=0.5&mpc=0.35&mtc=0.35`, bandingin hilangnya tangan sama setelan default.

Kalau tiga tes itu aman, lanjut rekam berpandu `?capture=1` (±25 menit). Data dari situ yang dipakai buat training.

---

---

## L6-M085 | User | 2026-11-20 12:36:20


message time: 2026-11-20 12:36:20

si agy bikin branch baru r22b??????? anjing kenapa branch2 mulu jancok jancok nyampah anjing! lain kali kalo prompt tuh suruh masukin ke research-can aja jancok

---

---

## L6-M086 | Assistant | waktu tidak ada


Itu salah gw. Di mandat R22B gw yang nulis "buat branch `r22b-handstate`", jadi AGY cuma nurut.

Tapi "masukin ke `research-can` aja" nggak bisa buat kode app, dan ini gw cek langsung di repo. `research-can` sama sekali nggak punya kode app: isi `frontend/implementation` di sana 0 file (di `main` ada 1.077) dan `package.json`-nya nggak ada. NUI Lab di sana cuma salinan di `r20/candidates/`. Kalau kode app ditaruh di `research-can`, Ujang nggak bisa nge-build dan nge-deploy.

Usul gw, cukup dua branch, dan nggak ada branch baru lagi tiap ronde:
- **`research-can`**: skrip, hasil, dokumen. Ini yang udah dikerjain AGY buat R22B.
- **`r22-nui-lab`**: satu-satunya branch kode app, dipakai ulang tiap ronde. Nanti di-merge ke `main` sekali, habis lu tes.

Beresinnya gampang. `r22b-handstate` itu isinya `r22-nui-lab` ditambah satu commit, jadi `r22-nui-lab` tinggal dimajuin ke commit itu, lalu `r22b-handstate` dihapus. Nggak ada yang hilang dan nggak ada commit merge.

**Pakai prompt Ujang ini, bukan yang tadi:**

> Repo `github.com/lustresense/hitl-momo`. Tujuan: rapikan branch dan deploy R22B ke DEV `/nui-lab`. Jangan sentuh `main` atau production.
> 1. `git fetch origin`. Pastikan `origin/r22b-handstate` = `8f74db42896fae6428b7050ad3ea092d0237a885` dan `git merge-base --is-ancestor origin/r22-nui-lab origin/r22b-handstate` bernilai benar. Kalau salah satu tidak cocok, stop dan lapor.
> 2. Majukan `r22-nui-lab` tanpa force: `git push origin 8f74db42896fae6428b7050ad3ea092d0237a885:refs/heads/r22-nui-lab`. Kalau ditolak, stop dan lapor. Jangan pakai `--force`.
> 3. Backup build DEV sekarang (R22 `1bb1a71`) untuk rollback. Gate di Node 22: `cd frontend/implementation && npx vitest run tests/nui-lab tests/owner-build-manifest.test.ts`, harus 23 file / 264 tes lulus.
> 4. Build dan deploy DEV dari `r22-nui-lab` @ `8f74db4` dengan cara yang sama seperti R22 kemarin. Env: `NEXT_PUBLIC_GIT_COMMIT=8f74db42896fae6428b7050ad3ea092d0237a885`, `NEXT_PUBLIC_GIT_BRANCH=r22-nui-lab`, `NEXT_PUBLIC_APP_VERSION=0.29.1-alpha+r22b`. Restart service DEV. Cek semua route `/nui-lab` balas 200 dan badge versi nunjukin `8f74db4`.
> 5. Setelah langkah 4 berhasil dan `origin/r22-nui-lab` sudah `8f74db4`: hapus branch remote `git push origin --delete r22b-handstate`.
> 6. Tanpa reset/force push/rewrite history, dan jangan baca secret. Lapor: hasil tiap langkah, SHA yang live, cara rollback.

**Tambahan untuk prompt AGY berikutnya:**

> Jangan buat branch baru. Kode app commit langsung ke `r22-nui-lab` (pindahkan worktree `r22b-handstate` ke `r22-nui-lab`). Skrip, hasil, dan dokumen ke `research-can`.

Selain itu masih ada 9 branch lama lain (`can`, `claude-monorepo`, `ujang-monorepo`, `nui-lab-qa-0.22.1`, dan lain-lain). Kalau mau dirapikan juga, gw bisa cek mana yang udah masuk `main` dan aman dihapus. Hasilnya gw kasih sebagai daftar dulu, lu yang mutusin.

---

---

## L6-M087 | User | 2026-11-20 12:42:03


message time: 2026-11-20 12:42:03

Sekarang Ujang ini lagi benahin buku progres gue untuk dilaporin ketika sidang. Sekarang gue mau si Agi ini ngerjain semuanya harus dimigrasi ke research Chan. Gak ada R22B. Kalau R22B itu udah dimigrasi penuh ke research branch. Branch yang R22B itu dihapus saja. Jadi semuanya itu research and UI ini masuknya ke branch research, biar kalau udah aman masuknya ke main. Kalau lu suruh bikin branch lagi, branch ini di push atau di merge ke research, habis ke research ke main. Ribet anjing. Gue bikin satu branch itu terpisah biar terisolasi, bukan terisolasi per revisi, tapi ya research itu branchnya, branch research itu goblok. Aturannya lo ikutin lah di situ. Goblok banget sih. Bikin-bikin branch mulu, nyampah mulu AI ini. Padahal bisa bikin folder baru di dalamnya.

---

---
