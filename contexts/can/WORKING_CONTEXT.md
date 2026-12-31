# Working Context — Can

> Konteks kerja ringkas untuk sesi baru. Log lama sebelum 2026-12-24 tersimpan di [`docs/history/can/legacy-memory/2026-12-24-status-memory-archive.md`](../../docs/history/can/legacy-memory/2026-12-24-status-memory-archive.md).

- **Repo & branch:** `lustresense/hitl-momo`; branch aktif bersama semua agent = `main`; `dev-can` = branch kerja pribadi Can (agent lain jangan push ke `dev-can`).
- **Stack game siswa (`frontend/implementation/`):** Next.js 14 (`output: "export"`), React 18, KAPLAY 3001, `@mediapipe/tasks-vision`, GSAP, Vitest, Node 22.
- **Sistem visual aktif:** **Style 2.0** (`[data-ui="style-2"]`) — acuan tunggal `docs/design/VISUAL-STYLE.md` & `docs/design/MOMO.md`, skill `.agents/skills/sketchbook-style-2/SKILL.md`.
- **Guard tests wajib:** `tests/features/shared/momo-style-2.test.ts` dan `tests/features/shared/style-2-guard.test.ts`.
- **Skrip repo penting:** `scripts/verify_agent_bootstrap.py` (cek 23 path + 7 rules), `scripts/bump_version.py` (single-version), `scripts/skip_button.py` (`docs/SKIP_BUTTON.md`).
- **Batas kerja:** tidak mengubah `backend/`, `frontend/admin/`, `train/`, `weights/`, `contracts/`, `deploy/`, atau `docs/migration/` tanpa koordinasi Dias.
