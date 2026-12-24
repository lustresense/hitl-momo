# Session Handoff — Can (`dev-can`)

> Satu checkpoint aktif terbaru untuk estafet antar sesi/agent. Histori lama ada di [`docs/history/can/legacy-memory/2026-12-24-status-memory-archive.md`](../../docs/history/can/legacy-memory/2026-12-24-status-memory-archive.md).

- **Branch aktif:** `dev-can` (branch stabil: `main`; cabang lain: `devclaude-can`, `research-can`).
- **Versi:** `0.40.19-alpha` (basis sebelum batch: `247252a3`, `0.40.18-alpha`).
- **Scope selesai:** Konsolidasi arsitektur target dokumentasi, penghapusan `DESIGN.md`, karantina `docs/history/`, pemangkasan router `AGENTS.md`, penataan `contexts/dias/AGENTS.md` (0 ubah arsitektur/kode Dias), kunci `D-20261224-01/-02` & `M-053`, pembersihan sisa gaya lama CSS + `style-2-guard.test.ts`.
- **File belum di-commit:** kosong setelah commit/push batch ini (cek `git status`).
- **Aturan penting untuk sesi berikutnya:**
  1. Mulai dari root [`AGENTS.md`](../../AGENTS.md) → [`contexts/can/AGENTS.md`](AGENTS.md).
  2. Sebelum edit UI/CSS/`DreamLoader`/Momo: baca `docs/design/VISUAL-STYLE.md`, `docs/design/MOMO.md`, dan `.agents/skills/sketchbook-style-2/SKILL.md`.
  3. Jangan baca `docs/history/` sebagai instruksi aktif.
  4. Commit Can: `Farchan Deano Muhammad <230010308+lustresense@users.noreply.github.com>`, nol AI co-author trailer.
- **Belum teruji:** webcam fisik, tablet SMP, dan build image Docker (`NOT_TESTED`).
- **Langkah berikutnya:** jalankan uji lapangan webcam/tablet SMP (`R-BT1211-07`), sinkronisasi Bab 4 PA (`R-BT1211-08`), dan review daftar item Dias di `docs/migration/UNRESOLVED.md`.
