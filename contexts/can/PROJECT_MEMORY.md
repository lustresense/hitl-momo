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
