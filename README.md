# Sketchbook Universe

> Versi aktif: **`0.41.0-alpha`** (branch aktif: `main`; `dev-can` = branch kerja pribadi Can, jangan dipakai/di-push agent lain).

Game belajar AI untuk siswa SMP kelas 7–9. Siswa menggambar objek, AI menebak (Top-3 + tingkat keyakinan), lalu **siswa yang memutuskan**: terima (`Accept`), koreksi (`Correct`), atau ganti (`Override`). Keputusan itu menentukan perilaku objek di dunia game 2D. Guru memantau keputusan siswa lewat dashboard.

- **Client-Side Game Siswa (Can):** `frontend/implementation/` — UI **Style 2.0** (`[data-ui="style-2"]`), Momo outline-free, game engine KAPLAY 3001, MediaPipe WASM lokal.
- **Server-Side Backend, ML, & Admin (Dias):** `backend/`, `weights/`, `train/`, `frontend/admin/`.
- **Kontrak & Deploy (Can dan Dias):** `contracts/`, `deploy/`, `docker-compose.yml`.

Proyek Akhir Sarjana Terapan Teknologi Rekayasa Multimedia, PENS. Tim: **Farchan Deano Muhammad (Can)** dan **Muhammad Dias Al Izzat (Dias)**. Pembimbing: Dr. Tri Budi Santoso, S.T., M.T. dan Dr. Ing. Hestiasari Rante, S.T., M.Sc. Lisensi MIT (`LICENSE.md`).

## Mulai Cepat

- **Setup DEV full-stack** (Python 3.12, Node 22, Caddy 2, port 5555/5800/5802, model Dias): ikuti **[`SETUP.md`](SETUP.md)**.
- **Quickstart & runbook game siswa:** [`frontend/implementation/README.md`](frontend/implementation/README.md) dan [`RUN_GUIDE.md`](frontend/implementation/docs/execution/RUN_GUIDE.md).
- **Agen AI & sesi baru:** mulai dari **[`AGENTS.md`](AGENTS.md)** (`contexts/can/AGENTS.md` untuk Can, `contexts/dias/AGENTS.md` untuk Dias).
- **Desain visual & maskot tunggal (Style 2.0):** [`docs/design/VISUAL-STYLE.md`](docs/design/VISUAL-STYLE.md) dan [`docs/design/MOMO.md`](docs/design/MOMO.md).
- **Saklar tombol "Lewati" (`Alt+Q`):** [`docs/SKIP_BUTTON.md`](docs/SKIP_BUTTON.md).

## Alur Inti & Level

1. **Gambar.** Siswa menggambar objek di kanvas.
2. **AI menebak.** Model menampilkan Top-3 label + confidence lewat gelembung teks Momo.
3. **Siswa memutuskan.** `Accept`, `Correct`, atau `Override`. (`Redraw` = jalur pemulihan kembali ke kanvas, bukan keputusan keempat.)
4. **Konsekuensi.** Objek solid menjadi pijakan, bahaya menjadi rintangan di dunia 2D.

| Level | Fokus |
|---|---|
| 1 — Trust Build | Hubungan gambar, prediksi, dan konsekuensi |
| 2 — Ambiguity | Membandingkan Top-3 tebakan dan tingkat keyakinan |
| 3 — Override | Menolak prediksi AI yang keliru |

## Peta Folder Monorepo

```text
frontend/implementation/   Game siswa (Can): Next.js 14 static export, Style 2.0, KAPLAY 3001, MediaPipe WASM
frontend/admin/            Dashboard guru & admin (Dias): Next.js
backend/                   FastAPI, SQLite, inferensi model (Dias)
weights/                   Bobot model Keras & label (Dias)
train/                     Skrip training manual (Dias)
contracts/                 Kontrak REST: API_INVENTORY.md, openapi.json, fixtures/
deploy/                    Caddyfile & Caddyfile.dev
docker-compose.yml         Service backend, admin, web
tests/integration/         Test kontrak backend & probe runtime
.agents/                   Rule always-on & skill repo (sketchbook-style-2, style2-dev-stack)
contexts/can/              Governance, keputusan, riset, & status Can
contexts/dias/             Router, catatan, & status Dias
docs/design/               Acuan tunggal Style 2.0 (VISUAL-STYLE.md, MOMO.md)
docs/architecture/         Arsitektur end-to-end & aturan Client-Side vs Server-Side
docs/migration/            Laporan integrasi & migrasi Dias
docs/history/              Karantina arsip historis (bukan instruksi aktif)
Proposal/                  PDF proposal PA Can dan Dias
```

## Prasyarat

| Alat | Versi | Catatan |
|---|---|---|
| Node.js / npm | 22 (Dockerfile `node:20-alpine`) | Frontend game & admin |
| Python | 3.12 | Backend FastAPI, NumPy, TensorFlow (`backend/requirements.txt`) |
| Caddy | 2.10+ | Opsional, satu origin tanpa CORS di produksi |
| Docker Compose | `docker compose config` valid | Build image penuh belum diuji pada lingkungan tanpa daemon Docker |

## Kontrol Interaksi (Style 2.0)

Nama panggilan diketik di `DreamLoader` tanpa STT maupun penggaris (`D-20261126-03`). Momo memandu dengan text bubble; tiga kartu tutorial mendahului permainan.

| Interaksi | Desain |
|---|---|
| Tingkat 1 | Langsung cubit-tahan untuk satu aksi |
| Tingkat 2 | Arahkan tangan ke zona pilihan, lalu cubit-tahan |
| Tingkat 3 | Arahkan kursor ke target ring dan tahan |
| Kanvas & alat | Cubit-tahan-geser untuk menggambar; tunjuk lalu cubit untuk Pensil, Hapus, Mundur, Maju, Bersihkan |
| Gameplay | Cubit-geser kiri/kanan, cubit cepat/sentil atas untuk lompat; keyboard/tombol layar sebagai fallback |

## Ringkasan Pengujian

- **Game siswa (`frontend/implementation/`):** `npm run typecheck`, `npm run lint`, `npm test`, `NEXT_PUBLIC_TEST_HOOKS=0 npm run build`, plus guard tests `momo-style-2.test.ts` & `style-2-guard.test.ts`.
- **Admin (`frontend/admin/`):** `npm run typecheck`.
- **Backend & kontrak (root):** `python -m pytest tests/integration -q` dan `python backend/tests/blackbox.py ...`.
- **E2E & webcam fisik:** jalankan sesuai [`RUN_GUIDE.md`](frontend/implementation/docs/execution/RUN_GUIDE.md); webcam fisik & tablet SMP masih tercatat `NOT_TESTED`.

## Aturan Kerja Bersama

- Perubahan breaking di `contracts/` wajib koordinasi **Can dan Dias** beserta fixture & `openapi.json`.
- Perubahan UI/gameplay berada di scope **Can**; model, skema DB, dan dashboard berada di scope **Dias**.
- Jangan commit `.env`, `*.sqlite`, atau data siswa. Satu `CHANGELOG.md` di root (`scripts/bump_version.py`).
- Arsip historis disimpan di [`docs/history/README.md`](docs/history/README.md) dan **bukan** instruksi aktif.

## Dokumen Terkait

- Arsitektur sistem & aturan Client/Server: [`docs/architecture/README.md`](docs/architecture/README.md)
- Kontrak REST: [`contracts/API_INVENTORY.md`](contracts/API_INVENTORY.md)
- Status lintas-tim: [`NOW.md`](NOW.md)
- Migrasi Dias: [`docs/migration/dias-94120d4/PERUBAHAN-DAN-LANGKAH-SELANJUTNYA.md`](docs/migration/dias-94120d4/PERUBAHAN-DAN-LANGKAH-SELANJUTNYA.md)
