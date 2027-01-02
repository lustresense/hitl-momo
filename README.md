# Sketchbook Universe

> **Versi aktif:** `0.41.0-alpha` · **Update terakhir:** `2027-01-02` (`main` @ `c919f7ff` oleh **Can**).
> - **Branch:** `main` = aktif bersama Can + Dias · `dev-can` = branch kerja pribadi Can (jangan dipakai/di-push agent lain).
> - **Baru di siklus terakhir:** rekonsiliasi `DECISIONS.md` (`D-20270102-01..07`); `0.41.0-alpha` (mode Hybrid `/onboarding`, `/onboarding/point`, `/onboarding/cam`, UI gestur, koreografi `/levels`); `bd6dc8a1` (`/survei` MEEGA+ 45 butir + `/admin/survei`, `/final`, admin Style 2.0).
> - **Sync pending lintas-tim:** `OutcomeBody.behavior` `"neutral"` (`backend/app/classroom.py`), `EXPORT_COLUMNS` & flag swap `difficulty.py` (`backend/app/reports.py`), duplikat `"PR-04"` (`backend/survei/schema.py`), dan penyegaran `contexts/dias/NOW.md`.
> - **Detail cepat:** [`NOW.md`](NOW.md) · [`CHANGELOG.md`](CHANGELOG.md) · [`DECISIONS.md`](contexts/can/DECISIONS.md) · [`contexts/dias/NOW.md`](contexts/dias/NOW.md)

Game belajar AI untuk siswa SMP kelas 7–9. Siswa menggambar objek, AI menebak (Top-3 + tingkat keyakinan), lalu **siswa yang memutuskan**: terima (`Accept`), koreksi (`Correct`), atau ganti (`Override`). Keputusan itu menentukan perilaku objek di dunia game 2D. Guru memantau keputusan siswa lewat dashboard.

- **Client-Side Game Siswa (Can):** `frontend/implementation/` — UI **Style 2.0** (`[data-ui="style-2"]`), Momo outline-free, game engine KAPLAY 3001, MediaPipe WASM lokal.
- **Server-Side Backend, ML, & Admin (Dias):** `backend/`, `weights/`, `train/`, `frontend/admin/`.
- **Kontrak & Deploy (Can dan Dias):** `contracts/`, `deploy/`, `docker-compose.yml`.

## Peta Pemilik & Status Aktif

| Area | Folder utama | Pembaruan terakhir yang tercatat | Status / pending | Router agent |
|---|---|---|---|---|
| **Can** (Game siswa) | `frontend/implementation/` | `2027-01-02` (`c919f7ff` `DECISIONS.md`), `2026-12-31` (`0.41.0-alpha`) | Mode Hybrid cam/pointer & `/final` jalan; copy Pointer bocor & label AI `FailPanel` belum dirapikan; webcam/tablet fisik `NOT_TESTED` | [`contexts/can/AGENTS.md`](contexts/can/AGENTS.md) |
| **Dias** (Backend, ML, Admin) | `backend/`, `weights/`, `train/`, `frontend/admin/` | `2026-12-29` (`bd6dc8a1` `backend/survei/` & admin Style 2.0); `contexts/dias/NOW.md` masih `2026-11-19` | `OutcomeBody.behavior` `"neutral"`, `EXPORT_COLUMNS` + flag swap `difficulty.py`, cek duplikat `"PR-04"` di `schema.py` | [`contexts/dias/AGENTS.md`](contexts/dias/AGENTS.md) |
| **Bersama** | `contracts/`, `deploy/`, `README.md`, `NOW.md`, `VERSION`, `CHANGELOG.md` | `2027-01-02` (snapshot status root) | Sinkronisasi kontrak `"neutral"` & build Docker penuh (`NOT_TESTED`) | [`AGENTS.md`](AGENTS.md) |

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
4. **Konsekuensi.** Pada 20 kelas model Dias (`DIAS_BEHAVIOR`): **`solid`** (6 benda) menjadi pijakan, **`danger`** (8 benda) menjadi rintangan, dan **`neutral`** (6 benda) menjadi hiasan tembus. Setelah Level 3, siswa masuk penutup Pusat Halaman (`/final`, alias `/ending`) dan dapat mengisi survei MEEGA+ 45 butir (`/survei`).

| Level | Fokus |
|---|---|
| 1 — Jembatan Pertama | Hubungan gambar, prediksi, dan konsekuensi (termasuk pengenalan alat kanvas) |
| 2 — Menara Lipatan | Membandingkan Top-3 tebakan dan tingkat keyakinan |
| 3 — Lorong Kabut Penghapus | Validasi kritis dan menolak prediksi AI yang keliru |

## Peta Folder Monorepo

```text
frontend/implementation/   Game siswa (Can): Next.js 14 static export, Style 2.0, KAPLAY 3001, MediaPipe WASM, `/final`, `/survei` (`survei/`)
frontend/admin/            Dashboard guru & admin (Dias): Next.js, Style 2.0, termasuk `/admin/survei`
backend/                   FastAPI, SQLite, inferensi model (`app/`) & API survei MEEGA+ (`survei/`) (Dias)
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

Nama panggilan diketik di `DreamLoader` tanpa STT maupun penggaris (`D-20261126-03`). Sistem memakai strategi input **Hybrid** (`D-20261231-01`, `D-20270102-01`): `/onboarding` chooser Plang Mode, **`/onboarding/point`** (alias `/onboarding/pointer`) untuk mode Pointer/Mouse/Sentuh (tombol ringkas; kartu kamera oranye polos), dan **`/onboarding/cam`** untuk mode Kamera MediaPipe NUI opsional. Alur utama langsung masuk `/levels`; tiga kartu tutorial (`/onboarding/card`) tersedia opsional lewat `Latihan Gestur` (`D-20270102-03`).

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
