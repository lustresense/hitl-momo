# REVISIONS — Daftar Revisi Aktif Can
> Hanya memuat item yang masih aktif/terbuka. Daftar revisi yang sudah selesai sebelum 2026-12-24 diarsipkan di [`docs/history/can/legacy-memory/2026-12-24-status-memory-archive.md`](../../docs/history/can/legacy-memory/2026-12-24-status-memory-archive.md).
## R-CAM31 — 2026-12-31 — Mode cam/pointer, UI gestur, guide `/levels`, & suite hijau (`0.41.0-alpha`, `main`)
- Status: diterapkan dan di-push ke `main` (`2968676`).
- Bukti: `npx tsc --noEmit` exit 0; Vitest 219 file / 1843 pass, 1 skip; live Chromium (fake camera) cover cam/pointer, book curl, `/levels`, canvas. Webcam fisik & pinch fisik: `NOT_TESTED`.
## R-DOCS24 — 2026-12-24 — Arsitektur Target Docs, Karantina `docs/history/`, & Style 2.0 Penuh (`0.40.19-alpha`, `dev-can`)
- Status: diterapkan pada batch ini (`M-053`, `D-20261224-01`, `D-20261224-02`).

## Item Terbuka dari Pengujian Lapangan & Review
| ID | Prioritas | Item | Status |
|---|---|---|---|
| R-BT1211-07 | P2 | Uji jalur **Mouse / Sentuh / Tablet** pada perangkat tablet SMP nyata (`D-20261211-03`) | `NOT_TESTED` di tablet fisik |
| R-BT1211-08 | P2 | Sinkronisasi hasil revisi ke Bu Hesti & dokumentasi Bab 4 PA (termasuk opsi judul PA) | Menunggu dokumen PA |
| R-D1209-01 | Review | Review daftar benda di Kartu 2 (pisau/pedang & zona Hiasan) dan kursor global `R-D1209-02` | Perlu review Can |
| R-D1209-06 | Ukur | Ukur ketajaman & kelancaran Thinman 3x di laptop sekolah | `NOT_TESTED` di laptop sekolah |
| R-CAM-01 | P0 | Uji webcam USB/laptop sekolah untuk kondisi *low-light* / *backlight* / *false-trigger* | `NOT_TESTED` |
