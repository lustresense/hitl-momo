# Project Memory — Can (Fakta Permanen)

> Hanya fakta lintas sesi yang masih berlaku. Riwayat lama ada di [`docs/history/can/legacy-memory/2026-12-24-status-memory-archive.md`](../../docs/history/can/legacy-memory/2026-12-24-status-memory-archive.md).

- **Proyek:** Sketchbook Universe (AI HITL) — Proyek Akhir D4 Teknologi Rekayasa Multimedia, PENS.
- **Tim:** **Can** (Farchan Deano Muhammad, `lustresense`) pegang game siswa & desain produk; **Dias** (Muhammad Dias Al Izzat, `MuhammadDias`) pegang model ML, backend FastAPI, SQLite, & dashboard admin.
- **Core loop:** Gambar → Top-3 + confidence → `Accept / Correct / Override` (`Redraw` = pemulihan) → dunia game 2D → log.
- **Target & level:** Siswa SMP kelas 7–9; 3 level (`Trust Build`, `Ambiguity`, `Override`).
- **Onboarding & Momo:** Nama panggilan diketik di `DreamLoader` (tanpa STT/penggaris); Momo adalah pendamping text-bubble tanpa suara/NLP/LLM; wujud Momo outline-free mengikuti `docs/design/MOMO.md`.
- **Arsitektur Client/Server:** UI Style 2.0, KAPLAY 60fps, & MediaPipe WASM berada di Client-Side (`frontend/implementation/`); DB terpusat, auth, Keras `/predict`, & ekspor berada di Server-Side (`backend/`) lewat `contracts/`.
- **Terminologi dokumen aktif:** selalu pakai `Can`, `Can dan Dias`, dan `Style 2.0`. Riwayat fase lama hanya disimpan di `contexts/can/DECISIONS.md` & `docs/history/`.
- **Identitas Git:** commit Can sebagai `Farchan Deano Muhammad <230010308+lustresense@users.noreply.github.com>`, Dias sebagai `MuhammadDias <189782132+MuhammadDias@users.noreply.github.com>`, nol AI co-author trailer.
- **PRE-BETA / PRODUCTION SECURITY GATE (D-20261227-01):** Bypass rute langsung `/level1`, `/level2`, `/level3`, dan `/canvas1..3` **aktif di dev/alpha** dan **otomatis nonaktif di production** lewat `DEV_LEVEL_ROUTE_BYPASS = process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_DEV_LEVEL_BYPASS !== "0"` (`frontend/implementation/src/app/level-progress.ts`, dipakai di `src/app/hooks/useAppState.ts` dan `useLevelSession.ts`). Sebelum naik ke **beta atau production**, pastikan env build production tidak mengaktifkan bypass, verifikasi `/level2` & `/level3` ter-redirect ke `/levels` saat level sebelumnya belum selesai, dan jalankan test dengan `NEXT_PUBLIC_DEV_LEVEL_BYPASS=0` (sudah diset di `vitest.config.ts`).
