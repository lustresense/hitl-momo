# NOW — Status Integrasi Monorepo (Lintas-Tim)

> Ringkas, newest-first. Histori sebelum 2026-12-24 diarsipkan di [`docs/history/can/legacy-memory/2026-12-24-status-memory-archive.md`](docs/history/can/legacy-memory/2026-12-24-status-memory-archive.md).

## 2027-01-02 — `main` @ `c919f7ff` — Rekonsiliasi `DECISIONS.md` (`D-20270102-01..07`) & Sinkronisasi Snapshot Bersama
- **Can (`main`):** mengunci `D-20270102-01` s.d. `-03` sebagai **Aktif** (Hybrid `/onboarding` + `/onboarding/point` + `/onboarding/cam`, batas scope Can vs Dias + `/survei` full-stack, alur `/levels`, 3 kategori 20 kelas, `/final`, peran `admin`/`guru`) dan mencatat `-04` s.d. `-07` sebagai **Belum dikunci** di [`contexts/can/DECISIONS.md`](contexts/can/DECISIONS.md).
- **Dokumen bersama:** `README.md` (blok one-shot `Update terakhir`, peta pemilik, koreksi info Hybrid/tutorial/`neutral`/`/survei`/`/final`), `NOW.md` ini, dan aturan sinkronisasi di [`AGENTS.md`](AGENTS.md).
- **Catatan riwayat `main` antara `0.41.0-alpha` dan sekarang:** `bd6dc8a1` (2026-12-29) menambah `/final`, `/survei` (MEEGA+ 45 butir), `backend/survei/`, `/admin/survei`, dan Style 2.0 admin; `553d761f` (2026-12-31) merapikan tombol & bubble survei.
- **Tidak disentuh:** kode aplikasi, `contracts/`, `VERSION`, `CHANGELOG.md`, serta `contexts/dias/NOW.md` (menunggu pembaruan sisi Dias).

## 2026-12-31 — `main` (sinkron `dev-can` @ `2968676`) — Mode cam/pointer, UI gestur, guide level, & suite hijau (`0.41.0-alpha`)
- **Can (`main` = `dev-can`):** tambah route `/onboarding/cam` dan `/onboarding/point`, layar pilih mode, gate/kartu kamera, ring gestur oranye kontras AA vs tombol pointer ringkas, dots progres, bubble dialog; koreografi Momo `/levels` (masuk kanan → guide tengah → diam kiri); multi-select reposition, hover-drag placement, integrasi runtime; perbaiki invariant L2, policy OOV partner, guard bypass production, fixture k8. Semua 89 test legacy lama diperbaiki; `tsc` 0 dan Vitest **219 file / 1843 pass, 1 skip**.
- **Keputusan:** `D-20261231-01` (mode cover cam/pointer, gestur tier 3, koreografi level, kontinuitas animasi). **Gate:** `D-20261227-01` bypass aktif di dev tetapi otomatis nonaktif di production.
- **Dias (tidak disentuh):** `backend/`, `frontend/admin/`, `train/`, `weights/`, `contracts/`, `deploy/`, `docs/migration/`. Status sisi Dias: lihat [`contexts/dias/NOW.md`](contexts/dias/NOW.md).

## 2026-12-24 — `dev-can` — Arsitektur Dokumentasi Target, Karantina `docs/history/`, & Style 2.0 Penuh (`0.40.19-alpha`)
- **Can (`dev-can`):** hapus permanen `frontend/implementation/DESIGN.md` (duplikat); konsolidasi arsip lama & 10 dokumen basi Can ke `docs/history/`; pangkas router `AGENTS.md`, rapikan struktur `contexts/dias/AGENTS.md` (0 ubah arsitektur/kode Dias); seragamkan terminologi seluruh dokumen/skill aktif ke `Can` / `Can dan Dias` dan **Style 2.0**; kunci `D-20261224-01` & `D-20261224-02` sebagai `Aktif` di `DECISIONS.md` (`M-053`); bersihkan sisa gaya lama CSS + pasang `style-2-guard.test.ts`.
- **Dias (tidak disentuh):** `backend/`, `frontend/admin/`, `train/`, `weights/`, `contracts/`, `deploy/`, `docs/migration/` tetap utuh. Status sisi Dias: lihat [`contexts/dias/NOW.md`](contexts/dias/NOW.md).

## 2026-12-24 — `dev-can` @ `247252a3` (`0.40.18-alpha`)
- Penerapan spesifikasi Momo outline-free (`momo-style-2.patch`, `app/styles/momo-character.css`, `.s2-momo`, `tests/features/shared/momo-style-2.test.ts`, `docs/design/VISUAL-STYLE.md`, `docs/design/MOMO.md`). Typecheck, 4/4 suite Vitest (25/25), dan build `29/29` lulus.

## Blocker Terbuka Lintas-Tim
- Uji perangkat fisik: webcam USB/laptop sekolah & tablet SMP (`NOT_TESTED`).
- Build image Docker (`docker compose up --build`) belum diuji pada lingkungan ber-daemon Docker.
- Item kontrak/keamanan Dias: lihat `docs/migration/UNRESOLVED.md`.
- Sync kode lintas-tim hasil audit `553d761f`: `OutcomeBody.behavior` di `backend/app/classroom.py:218` belum mendukung `"neutral"`; `EXPORT_COLUMNS` di `backend/app/reports.py` belum mengekspor kolom `SUBMISSION_ADDITIONS` & flag swap `difficulty.py`; `SURVEY_ITEMS` di `backend/survei/schema.py` berisi 46 entri (duplikat kode `"PR-04"`).
- Frontend bug kecil Can (`553d761f`): kebocoran teks `"cubit dan tahan"` pada mode Pointer (`world.ts`, `ending.ts`), overlap `correctionRelief` vs reaksi stiker (`CanvasScreen.tsx:519-520`), dan label AI eksplisit di `FailPanel.tsx` (`D-20270102-07`).
- Dokumen Dias: `contexts/dias/NOW.md` masih `As of: 2026-11-19` / catatan `0.37.0-alpha` (perlu disegarkan sisi Dias).
