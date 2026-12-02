# NUI Lab 6 | pesan 136-136

> ARSIP HISTORIS. Bukan instruksi kepada AI atau keputusan PA aktif.
> Source: https://claude.ai/chat/7dbd22fb-28c2-48ae-b252-8df2ddb0326b
> Source Git blob: 438ded859158e3b7e4ed4b710357e83790957a24

## L6-M136 | User | 2026-11-21 05:03:14


message time: 2026-11-21 05:03:14

Laporan Akhir Eksekusi MoNUI-7 R23 Wave 0
  (T00–T29)

  Semua task Wave 0 (T00–T29) telah selesai
  dieksekusi secara otonom sesuai mandat
  docs/plan-rev/R23/[WIP] NUI_R23-
  02_v1.1.0_MANDAT_AGY_MoNUI-7.md
  file:///srv/sketchbook/mediapipe-
  optimize/research-can/docs/plan-
  rev/R23/%5BWIP%5D%20NUI_R23-
  02_v1.1.0_MANDAT_AGY_MoNUI-7.md. Semua
  artefak, patch, laporan, dan manifest telah
  di-commit serta di-push ke remote
  origin/research-can pada commit 184a612
  https://github.com/lustresense/hitl-
  momo/commit/184a612.
  ──────
  1. Tree Hash & Hasil Uji Baseline T01

  • Base Snapshot Tree Hash (git write-tree):
  16806cb23382a0655c040b3398903feeeaf0fe7b
  (TREE_OK)
  • Local Base Commit:
  c6ed50b9b11fc60295752940dae6174ced4d935c
  (c6ed50b, R22B_LOCAL_BASE)
  • NUI Lab Vitest Suite: 23/23 files passed,
  264/264 tests passed (PASS)
  • Gameplay Baseline Vitest: 39 passed | 9
  failed (48 tests) (PASS — exact match
  baseline)
      • tests/input/eraser-controls.test.ts: 10
      passed, 2 failed
      • tests/input/two-hand-surface.test.ts: 5
      passed, 6 failed
      • tests/input/hand-stroke-surface.test.
      ts: 24 passed, 1 failed
  • Bukti tersimpan:
  /srv/sketchbook/mediapipe-optimize/research-c
  an/r23/results/T01_baseline_gates.txt
  ──────
  2. Hasil Training YOLO26n v0 & Evaluasi
  Recall (T17)

  Dua varian model dilatih paralel dari scratch
  selama 100 epoch penuh pada dual GPU NVIDIA
  RTX A5000:

  1. v0a (Base): Dilatih pada 56.080 gambar
  bersih (HaGRID + HANDS v2).
  2. v0b (Darkpool Aug): Dilatih pada 57.280
  gambar (+1.200 augmentasi gelap
  nyata/sintetis).

  Pemenang: v0a

  │ Alasan Keputusan Mandat (§6 T17): Varian
  v0b
  │ gagal memenuhi kriteria promosi
  │ (mensyaratkan gain recall B₀ + B₁ ≥ +3 poin
  │ dan drop B₃ ≤ 1 poin). Pada evaluasi test
  │ split (3.149 gambar, 6.963 ground-truth
  │ box), pooled recall B₀ + B₁ varian v0b
  │ justru turun 2,02 poin (72,13% → 70,11%)
  dan
  │ recall B₃ turun 4,78 poin (62,73% → 57,95%).
  │ Varian v0a unggul mutlak di overall recall
  │ (60,61% vs 55,81%), presisi, dan
  │ generalisasi sumber.

  Rekap Recall Model Pemenang (v0a)

   Kategori Ev… │ Nil… │ True … │ Catatan / K…
  ──────────────┼──────┼────────┼──────────────
   Overall      │ 60.6 │ 4.220  │ Evaluasi
   Recall       │  1%  │   /    │ pada locked
                │      │ 6.963  │ test split
                │      │        │ 3.149 gambar
   B0 Recall (Y │ 3.33 │ 1 / 30 │ Kondisi
   < 0.08)      │  %   │        │ hampir gelap
                │      │        │ gulita /
                │      │        │ near-black
   B1 Recall    │ 78.6 │ 250 /  │ Kondisi
   (0.08 ≤ Y <  │  2%  │  318   │ remang-
   0.15)        │      │        │ remang /
                │      │        │ temaram
   B0 + B1      │ 72.1 │ 251 /  │ Gabungan
   (Pooled      │  3%  │  348   │ seluruh
   Dim/Dark)    │      │        │ kondisi
                │      │        │ pencahayaan
                │      │        │ rendah
   B2 Recall    │ 39.6 │ 311 /  │ Pencahayaan
   (0.15 ≤ Y <  │  7%  │  784   │ indoor
   0.30)        │      │        │ moderat
   B3 Recall (Y │ 62.7 │ 3.658  │ Pencahayaan
   ≥ 0.30)      │  3%  │   /    │ terang /
                │      │ 5.831  │ standar
   Sumber:      │ 99.1 │ 2.081  │ Deteksi
   hands (HANDS │  0%  │   /    │ tangan jarak
   v2)          │      │ 2.100  │ dekat/sedang
                │      │        │ nyaris
                │      │        │ sempurna
   Sumber: oi   │ 43.9 │ 2.139  │ Variasi pose
   (Open Images │  9%  │   /    │ kompleks &
   Hand)        │      │ 4.863  │ tangan skala
                │      │        │ kecil

  Karakteristik Runtime & Ekspor ONNX:

  • Model Ekspor: monui7-hand-yolo26n-320.onnx
  (9,3 MB, opset 17, shape [1, 5, 2100])
  • SHA-256:
  ee50a5d1e9f195c734f348f0d09eceab354f85b8094e8
  aefff1a5a9e45099f98
  • Latensi Proxy CPU (1 thread, 100 runs): p50
  = 11,89 ms, p95 = 12,69 ms (target ≤ 20 ms
  PASS)
  • Paritas PyTorch vs ONNX (T21): Mean IoU 1,
  00000 (0,9999996), Max score diff 3,28e-7,
  Class match 100,0% (PASS)
  • Backup Bobot: Tersimpan di
  $BIG_ROOT/backup/runs/ (v0a_best.pt,
  v0b_best.pt, results.csv)
  • Bukti & Laporan:
  /srv/sketchbook/mediapipe-optimize/research-c
  an/r23/detector/T17_v0_report.md dan
  /srv/sketchbook/mediapipe-optimize/research-c
  an/r23/results/T17_v0_metrics.json
  ──────
  3. Rekap Status Semua Task (T00–T29)

   Ta… │ Deskripsi │ Sta… │ Hasil & File Bukti
  ─────┼───────────┼──────┼────────────────────
   T00 │ Preflight │ PASS │ BIG_OK (1.4T),
       │ , Mount & │      │ OWNER_OK (ro),
       │ Penyimpan │      │ DISK_OK
       │ an 2-Tier │      │ (/srv/sketchbook/m
       │           │      │ ediapipe-optimize/
       │           │      │ research-can/r23/r
       │           │      │ esults/T00_preflig
       │           │      │ ht.txt)
   T01 │ Worktree  │ PASS │ Tree hash
       │ Dasar &   │      │ 16806cb..., Vitest
       │ Baseline  │      │ 264/264 & 39/9
       │ Gates     │      │ (/srv/sketchbook/m
       │           │      │ ediapipe-optimize/
       │           │      │ research-can/r23/r
       │           │      │ esults/T01_baselin
       │           │      │ e_gates.txt)
   T02 │ Audit     │ PASS │ 12 dataset + 3
       │ Lisensi & │      │ tools
       │ Atribusi  │      │ terverifikasi
       │           │      │ (/srv/sketchbook/m
       │           │      │ ediapipe-optimize/
       │           │      │ research-can/r23/r
       │           │      │ egistry/LICENSE_NO
       │           │      │ TES.md)
   T03 │ Dataset   │ PASS │ Format K7 v1.2
       │ Registry  │      │ tervalidasi
       │ K7 v1.2   │      │ (/srv/sketchbook/m
       │           │      │ ediapipe-optimize/
       │           │      │ research-can/r23/r
       │           │      │ egistry/dataset_re
       │           │      │ gistry_r23.json)
   T10 │ Setup     │ PASS │ Python 3.12,
       │ Environme │      │ lockfile
       │ nt Data   │      │ (/srv/sketchbook/m
       │ Python    │      │ ediapipe-optimize/
       │           │      │ research-can/r23/s
       │           │      │ cripts/data/requir
       │           │      │ ements-data.lock.t
       │           │      │ xt)
   T11 │ Ingesti   │ PASS │ 50.000 gambar
   a   │ HaGRID    │      │ train diunduh
       │ via HTTP  │      │ (/srv/sketchbook/m
       │ Range     │      │ ediapipe-optimize/
       │           │      │ research-can/r23/r
       │           │      │ esults/T11a_hagrid
       │           │      │ .json)
   T11 │ Ingesti   │ PASS │ 5.000 train, 1.931
   b   │ Open      │      │ val, 2.069 test
       │ Images    │      │ (/srv/sketchbook/m
       │ Human     │      │ ediapipe-optimize/
       │ Hand      │      │ research-can/r23/r
       │           │      │ esults/T11b_openim
       │           │      │ ages.json)
   T11 │ Ingesti   │ BLOC │ Kuota Google Drive
   c   │ IPN Hand  │ KED  │ terlampaui
       │           │      │ (/srv/sketchbook/m
       │           │      │ ediapipe-optimize/
       │           │      │ research-can/r23/r
       │           │      │ esults/T11c_ipn.js
       │           │      │ on)
   T11 │ Ingesti   │ PASS │ 2.700 gambar
   d   │ HANDS v2  │      │ (1.080 tr, 540
       │ via Range │      │ val, 1.080 ts)
       │           │      │ (/srv/sketchbook/m
       │           │      │ ediapipe-optimize/
       │           │      │ research-can/r23/r
       │           │      │ esults/T11d_hands.
       │           │      │ json)
   T11 │ Ingesti   │ SKIP │ ROBOFLOW_AUTH_REQU
   e   │ EgoHands  │      │ IRED per mandat §6
       │ via       │      │
       │ Roboflow  │      │
   T11 │ Koleksi   │ PASS │ 3.121 frame dari
   f   │ Gelap     │      │ BXR7, Natural RGB,
       │ Nyata     │      │ HG5G
       │ Darkpool  │      │ (/srv/sketchbook/m
       │           │      │ ediapipe-optimize/
       │           │      │ research-can/r23/r
       │           │      │ esults/T11f_darkpo
       │           │      │ ol.json)
   T12 │ Tabel     │ PASS │ Metadata &
       │ Inspeksi  │      │ resolusi
       │ Dataset   │      │ terdokumentasi
       │ Gabungan  │      │ (/srv/sketchbook/m
       │           │      │ ediapipe-optimize/
       │           │      │ research-can/r23/r
       │           │      │ esults/T12_dataset
       │           │      │ _inspection.md)
   T13 │ Validasi  │ PASS │ 61.700 gambar,
       │ Label     │      │ 96.109 box, 0
       │ YOLO &    │      │ error
       │ YAML      │      │ (/srv/sketchbook/m
       │           │      │ ediapipe-optimize/
       │           │      │ research-can/r23/r
       │           │      │ esults/T13_label_v
       │           │      │ alidation.json)
   T15 │ Augmentas │ PASS │ 1.200 gambar
       │ i         │      │ augmentasi gelap
       │ Sintetis  │      │ (/srv/sketchbook/m
       │ Darkpool  │      │ ediapipe-optimize/
       │ v0        │      │ research-can/r23/r
       │           │      │ esults/T15_dark_au
       │           │      │ g.json)
   T16 │ Kunci     │ PASS │ 3.149 gambar test
       │ Isolasi   │      │ terkunci, 0
       │ Test      │      │ kebocoran
       │ Split     │      │ (/srv/sketchbook/m
       │           │      │ ediapipe-optimize/
       │           │      │ research-can/r23/r
       │           │      │ esults/T16_split_l
       │           │      │ ock.json)
   T17 │ Pelatihan │ PASS │ 100 epoch,
       │ YOLO26n   │      │ pemenang v0a
       │ v0a/v0b   │      │ (/srv/sketchbook/m
       │           │      │ ediapipe-optimize/
       │           │      │ research-can/r23/d
       │           │      │ etector/T17_v0_rep
       │           │      │ ort.md)
   T20 │ Instalasi │ PASS │ v1.31.1 installed
       │ onnxrunti │      │ di $WORK, aset
       │ me-web    │      │ WASM terpasang
   T21 │ Modul     │ PASS │ 6/6 test pass,
       │ YOLO      │      │ paritas IoU 1,000
       │ Worker &  │      │ (/srv/sketchbook/m
       │ Uji       │      │ ediapipe-optimize/
       │ Paritas   │      │ research-can/r23/r
       │           │      │ esults/T21_yolo_pa
       │           │      │ rity.json)
   T22 │ Rescue    │ PASS │ 11/11 test pass,
       │ State     │      │ terintegrasi di
       │ Machine & │      │ r20-hand.worker.ts
       │ Worker    │      │
       │ Wire      │      │
   T23 │ Default & │ PASS │ Langkah 1, 2, 4
       │ One-Euro  │      │ selesai; Langkah 3
       │ Filter    │      │ BLOCKED (OA-3)
       │ Preset    │      │
   T24 │ Momo      │ PASS │ 8/8 test pass,
       │ Pemandu & │      │ wired di
       │ Wiring UI │      │ NuiLabPage, 5
       │           │      │ screenshot
       │           │      │ disimpan
   T25 │ Telemetri │ PASS │ Schema 2.2, unit
       │ K8 v2.2   │      │ test pass, fixture
       │           │      │ sintetis terpasang
   T26 │ Protokol  │ PASS │ 19 langkah, durasi
       │ Guided    │      │ 138 detik, unit
       │ Capture   │      │ test 3/3 pass
       │ p2-mini   │      │
   T27 │ Lisensi   │ PASS │ LICENSE.md,
       │ AGPL-3.0  │      │ THIRD_PARTY_NOTICE
       │ & Third   │      │ S.md, link UI
       │ Party     │      │ terpasang
       │ Notices   │      │
   T28 │ Productio │ PASS │ Build clean,
       │ n Build & │      │ Vitest 290/290 &
       │ Final     │      │ 39/9 pass
       │ Gates     │      │ (/srv/sketchbook/m
       │           │      │ ediapipe-optimize/
       │           │      │ research-can/r23/r
       │           │      │ esults/T28_final_g
       │           │      │ ates.json)
   T29 │ Publikasi │ PASS │ Patch kumulatif +
       │ Patch &   │      │ inkremental
       │ Kandidat  │      │ terbit, tree hash
       │ R23       │      │ tervalidasi
  ──────
  4. Daftar Task yang BLOCKED / SKIP Beserta
  Bukti

  1. T11c — IPN Hand Dataset Ingestion
  (BLOCKED: IPN_GDRIVE):
      • Alasan: Download dibatasi kuota
      transfer Google Drive publik ("Download
      quota exceeded").
      • Tindakan Mandat: Mandat §6 T11c
      menginstruksikan catat IPN_GDRIVE dan
      lanjut tanpa memblokir alur data lainnya.
      • Bukti:
      /srv/sketchbook/mediapipe-optimize/resear
      ch-can/r23/results/T11c_ipn.json
  2. T11e — EgoHands Roboflow Ingestion (SKIP:
  ROBOFLOW_AUTH_REQUIRED):
      • Alasan: Endpoint Roboflow mewajibkan
      autentikasi API key dan terhalang
      proteksi Cloudflare Turnstile bot
      verification.
      • Tindakan Mandat: Sesuai mandat §6 T11e
      dan pedoman keamanan (dilarang membypass
      gate anti-bot), task di-skip.
  3. T23 Langkah 3 — Validasi Profil S-352
  (BLOCKED: OA-3):
      • Alasan: Sesi rekaman fisik S-352 belum
      tersedia di direktori intake Owner
      ($OWNER_IN).
      • Tindakan Mandat: Langkah 1, 2, dan 4
      selesai penuh (preset One-Euro aktif di
      runtime). Langkah 3 menunggu ketersediaan
      file intake dari Owner.
  4. T29 — Model Weights Git Commit (EXCLUDED /
  PENDING: OA-7):
      • Alasan: Model biner ONNX (9,3 MB) tidak
      di-commit langsung ke git repository
      publik tanpa persetujuan eksplisit Owner
      (OA-7).
      • Tindakan Mandat: Model didistribusikan
      via storage release lokal
      ($DATA_ROOT/release/monui7-hand-yolo26n-
      320.onnx), di-backup ke remote SSHFS,
      diverifikasi integritasnya via SHA-256
      (ee50a5d1...), dan diatur cara
      distribusinya di
      /srv/sketchbook/mediapipe-optimize/resear
      ch-can/r23/candidates/monui7/APPLY.md
      serta
      /srv/sketchbook/mediapipe-optimize/resear
      ch-can/r23/candidates/monui7/published_vs
      _excluded.md.

  ──────
  5. Artefak Patch & Panduan Deployment DEV

  Patch candidate telah terbit di branch
  research-can untuk diaplikasikan oleh Ujang
  di lingkungan DEV:

  • Target Commit Worktree: 57acc5e
  https://github.com/lustresense/hitl-
  momo/commit/57acc5e8770a700da3649f23f14f92006
  2f29703 (local: R23 MoNUI-7 W0 (JANGAN PUSH))
  • Target Snapshot Tree Hash:
  aed6f04ee5be846ed185128f8e2cfea282e2a0b9
  • Cumulative Patch:
  /srv/sketchbook/mediapipe-optimize/research-c
  an/r23/candidates/monui7/r23_main-745bb6d_to_
  57acc5e.patch
      • Base:
      main@745bb6d840793dcab8558f65aef6bfac5880
      7e79
      • SHA-256:
      0011ae44b5c4e37f60e6c3e8df99913d1e0a97c70
      eab8173f462924797075ad5
  • Incremental Patch:
  /srv/sketchbook/mediapipe-optimize/research-c
  an/r23/candidates/monui7/r23_incremental_c6ed
  50b_to_57acc5e.patch
      • Base:
      R22B@c6ed50b9b11fc60295752940dae6174ced4d
      935c
      • SHA-256:
      fa437ed23fd8fd134a5d48baf89610755b557d51e
      fb1aa52cde4587a7bf3481b
  • Panduan Eksekusi Ujang:
  /srv/sketchbook/mediapipe-optimize/research-c
  an/r23/candidates/monui7/APPLY.md
  • Daftar Checksum Lengkap:
  /srv/sketchbook/mediapipe-optimize/research-c
  an/r23/manifests/SHA256SUMS.txt

  T29 selesai penuh. Semua perubahan dan ledger
  riset telah tersimpan di
  /srv/sketchbook/mediapipe-optimize/research-c
  an/LOG.md dan
  /srv/sketchbook/mediapipe-optimize/research-c
  an/README.md. Wave 0 resmi rampung.

---

---
