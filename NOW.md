# NOW — Status Integrasi Monorepo (Lintas-Tim)

> Ringkas, newest-first. Histori sebelum 2026-12-24 diarsipkan di [`docs/history/can/legacy-memory/2026-12-24-status-memory-archive.md`](docs/history/can/legacy-memory/2026-12-24-status-memory-archive.md).

## 2026-12-24 — `dev-can` — Arsitektur Dokumentasi Target, Karantina `docs/history/`, & Style 2.0 Penuh (`0.40.19-alpha`)
- **Can (`dev-can`):** hapus permanen `frontend/implementation/DESIGN.md` (duplikat); konsolidasi arsip lama & 10 dokumen basi Can ke `docs/history/`; pangkas router `AGENTS.md`, rapikan struktur `contexts/dias/AGENTS.md` (0 ubah arsitektur/kode Dias); seragamkan terminologi seluruh dokumen/skill aktif ke `Can` / `Can dan Dias` dan **Style 2.0**; kunci `D-20261224-01` & `D-20261224-02` sebagai `Aktif` di `DECISIONS.md` (`M-053`); bersihkan sisa gaya lama CSS + pasang `style-2-guard.test.ts`.
- **Dias (tidak disentuh):** `backend/`, `frontend/admin/`, `train/`, `weights/`, `contracts/`, `deploy/`, `docs/migration/` tetap utuh. Status sisi Dias: lihat [`contexts/dias/NOW.md`](contexts/dias/NOW.md).

## 2026-12-24 — `dev-can` @ `247252a3` (`0.40.18-alpha`)
- Penerapan spesifikasi Momo outline-free (`momo-style-2.patch`, `app/styles/momo-character.css`, `.s2-momo`, `tests/features/shared/momo-style-2.test.ts`, `docs/design/VISUAL-STYLE.md`, `docs/design/MOMO.md`). Typecheck, 4/4 suite Vitest (25/25), dan build `29/29` lulus.

## Blocker Terbuka Lintas-Tim
- Uji perangkat fisik: webcam USB/laptop sekolah & tablet SMP (`NOT_TESTED`).
- Build image Docker (`docker compose up --build`) belum diuji pada lingkungan ber-daemon Docker.
- Item kontrak/keamanan Dias: lihat `docs/migration/UNRESOLVED.md`.
