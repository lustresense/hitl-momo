# NOW — Status Aktif Can (`dev-can`)

> Ringkas, newest-first. Histori sebelum 2026-12-24 diarsipkan di [`docs/history/can/legacy-memory/2026-12-24-status-memory-archive.md`](../../docs/history/can/legacy-memory/2026-12-24-status-memory-archive.md).

## 2026-12-24 — Pembenahan Total Docs Target, Karantina `docs/history/`, & Style 2.0 Penuh (`0.40.19-alpha`)
- **Keputusan terkunci:** `D-20261224-01` & `D-20261224-02` (`Aktif`), mandat `M-053`.
- **Dokumen & Arsip:** `frontend/implementation/DESIGN.md` dihapus permanen; `docs/design/VISUAL-STYLE.md` & `docs/design/MOMO.md` menjadi dua acuan tunggal; 10 dokumen basi & harness usang (`.ecc`, `tools/ai`, `.ops`, `.kilo`, `frontend/implementation/docs/` lama, `R22_*`) dikarantina ke `docs/history/`.
- **Skill & Router:** `.agents/skills/sketchbook-style-2/SKILL.md` dibuat, `style2-dev-stack` diperbarui, router `AGENTS.md` dipangkas, `contexts/dias/AGENTS.md` dirapikan strukturnya tanpa menyentuh arsitektur/kode Dias, edit bedah `SOUL.md` baris 1/8/57.
- **Visual Style 2.0:** sisa border hitam/hard-shadow/font asing/dead `.bm-brand` dibersihkan di layar siswa, `/preview/*`, dan `/nui-lab/*` (kecuali `thinman.css`), dikunci oleh `tests/features/shared/style-2-guard.test.ts`.

## 2026-12-24 — Momo Outline-Free & Style 2.0 Patch (`247252a3`, `0.40.18-alpha`)
- `momo-character.css` menjadi pemilik tunggal tampilan/bayangan Momo; `.s2-momo` aktif; guard test `momo-style-2.test.ts` lulus; `typecheck` 0 error, build `29/29`.

## Belum Teruji (`NOT_TESTED`)
- Webcam USB/laptop sekolah (cahaya rendah & *backlight*), tablet SMP, dan E2E live penuh bersama backend Dias.
