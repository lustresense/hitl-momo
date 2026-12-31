# Session Handoff — Can
> Satu checkpoint aktif terbaru untuk estafet antar sesi/agent. Histori lama ada di [`docs/history/can/legacy-memory/2026-12-24-status-memory-archive.md`](../../docs/history/can/legacy-memory/2026-12-24-status-memory-archive.md).
- **Branch aktif bersama:** `main` (sinkron dengan `dev-can` @ `2968676`). `dev-can` = branch kerja pribadi Can — agent lain jangan push ke sana. Cabang lain: `devclaude-can`, `research-can`.
- **Versi:** `0.41.0-alpha` (sebelumnya `0.40.19-alpha`).
- **Scope selesai:** Mode cover cam/pointer (`/onboarding/cam`, `/onboarding/point`), UI gestur Style 2.0 (`NuiRing` oranye kontras AA vs tombol pointer ringkas, dots progres, bubble dialog), koreografi Momo `/levels` (masuk kanan → guide tengah → diam kiri), multi-select reposition & hover-drag placement, invariant Level 2, policy OOV partner, guard bypass production (`D-20261231-01`, `D-20261227-01`), 89 legacy test diperbaiki.
- **Verifikasi terakhir:** `npx tsc --noEmit` exit 0; Vitest **219 file / 1843 pass, 1 skip**; live Chromium cover cam+pointer, book curl, `/levels`, canvas; `python scripts/verify_agent_bootstrap.py` OK; `python scripts/bump_version.py --check` ok `0.41.0-alpha`.
- **File belum di-commit:** kosong setelah commit/push batch ini (cek `git status`).
- **Aturan penting untuk sesi berikutnya:**
  1. Mulai dari root [`AGENTS.md`](../../AGENTS.md) → [`contexts/can/AGENTS.md`](AGENTS.md).
  2. Sebelum edit UI/CSS/`DreamLoader`/Momo: baca `docs/design/VISUAL-STYLE.md`, `docs/design/MOMO.md`, dan `.agents/skills/sketchbook-style-2/SKILL.md`.
  3. Jangan baca `docs/history/` sebagai instruksi aktif.
  4. Commit Can: `Farchan Deano Muhammad <230010308+lustresense@users.noreply.github.com>`, nol AI co-author trailer.
- **Belum teruji:** webcam fisik, tablet SMP, dan build image Docker (`NOT_TESTED`).
- **Langkah berikutnya:** jalankan uji lapangan webcam/tablet SMP (`R-BT1211-07`), sinkronisasi Bab 4 PA (`R-BT1211-08`), dan review daftar item Dias di `docs/migration/UNRESOLVED.md`.
