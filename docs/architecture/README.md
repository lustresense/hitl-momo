# Arsitektur Sketchbook Universe

> Baseline dokumentasi: **0.39.1-alpha** (docs-only; implementasi `0.39.0-alpha`, source `e784c36`). Verifikasi arsitektur bersumber pada source saat ini.

Dokumen ini menjelaskan bagaimana game siswa (Can) dan backend serta dashboard (Dias) tersambung. Tujuannya supaya satu orang bisa membaca ini dan paham bagian mana yang ia miliki, bagian mana yang milik orang lain, dan lewat apa keduanya berbicara.

Semua klaim di sini diperiksa terhadap kode di repo ini. Yang belum terbukti diberi tanda **belum terbukti**.

## 1. Gambaran besar

```mermaid
flowchart LR
    S["Browser siswa<br/>Game (Can)<br/>frontend/implementation"]
    T["Browser guru<br/>Dashboard (Dias)<br/>frontend/admin"]
    C["Caddy<br/>deploy/Caddyfile<br/>satu pintu masuk"]
    G["File statis game<br/>hasil next build"]
    A["Server dashboard<br/>Next.js standalone"]
    B["Backend FastAPI (Dias)<br/>backend/app"]
    M[("Model Keras<br/>weights/")]
    D[("SQLite<br/>backend/data/momo.sqlite")]

    S -->|"halaman, /predict, /api/*"| C
    T -->|"/admin, /api/*"| C
    C -->|"/"| G
    C -->|"/admin"| A
    C -->|"/api, /predict, /health"| B
    B --> M
    B --> D
```

Ada **satu backend HTTP**. Game dan dashboard adalah dua aplikasi browser yang sama-sama memanggil backend itu lewat REST. Tidak ada server Next.js untuk game: game dibangun sebagai file statis.

## 2. Siapa memiliki apa & Aturan Baku Client-Side vs Server-Side

| Lapisan (Istilah IT) | Folder | Penanggung jawab | Berjalan di | Aturan Penempatan |
|---|---|---|---|---|
| **Client — Presentation / UI (Style 2.0)** | `frontend/implementation/{app,src/features,src/components}/` | Can | browser siswa | Layar, Style 2.0 CSS (`[data-ui="style-2"]`), GSAP Momo & Thinman, tampilan Top-3/confidence |
| **Client — Game Engine / Simulation (60fps)** | `frontend/implementation/src/game/` | Can | browser siswa | Loop 60fps KAPLAY 3001, physics, collider, geometri stage |
| **Client — Edge Input / Perception** | `frontend/implementation/src/{nui,camera,input}/` | Can | browser siswa | Webcam & MediaPipe WASM (*client-side ML*), pointer/touch; **frame kamera dilarang dikirim ke server** |
| **Client — Domain & API Adapter** | `frontend/implementation/src/{domain,api,prediction,events}/` | Can | browser siswa | State machine HITL, outbox IndexedDB, HTTP client ke server |
| **Shared — Kontrak REST** | `contracts/` | Can dan Dias | tidak berjalan; dicek test dua sisi | Satu-satunya jembatan payload Client ↔ Server |
| **Server — API, Auth, ML Inference & DB** | `backend/`, `weights/`, `train/` | Dias | server (training manual terpisah) | Wajib di server untuk DB terpusat, auth/rahasia, inference Keras `/predict`, dan ekspor CSV/ZIP |
| **Client — Admin Dashboard** | `frontend/admin/` | Dias | browser guru, server Next.js | Web dashboard guru/admin (`/admin*`) |
| **Shared — Reverse proxy & deploy** | `deploy/`, `docker-compose.yml` | Can dan Dias | server | Satu origin di produksi |

> **Rule of thumb:** butuh 60fps, interaksi langsung, atau akses kamera/canvas → **Client** (`frontend/implementation/`). Butuh database bersama, auth/rahasia, atau model Keras → **Server** (`backend/`) lewat `contracts/`.

**Tumpukan 3 lapis Game Engine KAPLAY ↔ Visual Style 2.0 (`WorldScreen.tsx`):**

```text
LAPIS 3 (Depan)   : WorldVectorLayer.tsx    — ThinmanRig (GSAP) & kreasi siswa + pill label Style 2.0
LAPIS 2 (Tengah)  : <canvas 800×450>        — KAPLAY 3001 latar transparan, physics 60fps, emit onVisualSync
LAPIS 1 (Belakang): SketchbookStageLayer.tsx — WebP Style 2.0 (stage_1..3_cutout.webp, awan, asap Stage 3)
```

**Logika gameplay ada di browser, bukan di server.** Server tidak menjalankan KAPLAY, physics, atau state machine. Server hanya menjawab tiga hal: prediksi gambar, identitas kelas dan siswa, dan penyimpanan hasil. Ini mengikuti keputusan produk Can (lihat `contexts/can/DECISIONS.md`). Memindahkan logika game ke server adalah keputusan produk yang belum diambil, dan KAPLAY tidak bisa berjalan di server (lihat `docs/migration/UNRESOLVED.md`, B1).

## 3. Alur utama: dari link kelas sampai dashboard

```mermaid
sequenceDiagram
    participant G as Game (browser siswa)
    participant O as Outbox (IndexedDB)
    participant B as Backend FastAPI
    participant DB as SQLite
    participant A as Dashboard guru

    G->>B: GET /api/join/{token}
    B-->>G: nama kelas (dan daftar nomor yang terpakai)
    G->>B: POST /api/join/{token}/students (nama panggilan, client_id)
    B->>DB: simpan siswa dan SHA-256 token sesi
    B-->>G: student_session_token (berlaku 8 jam)
    G->>B: POST /predict (stroke gambar)
    B-->>G: Top-3 label dan confidence dari model asli
    Note over G: Siswa memilih Accept, Correct, atau Override
    G->>O: simpan submission dengan submission_key
    O->>B: POST /api/submissions (Bearer token sesi)
    B->>DB: INSERT, unik per siswa dan submission_key
    B-->>O: 201 created atau 200 duplicate
    Note over G: Gameplay berjalan lokal di browser
    G->>O: simpan outcome (success atau fail)
    O->>B: PATCH /api/submissions/id/outcome (Bearer token sesi)
    A->>B: GET /api/classes/id/submissions (Bearer token guru)
    B-->>A: daftar jawaban per murid
```

Poin penting:

- **Prediksi tidak butuh login.** `/predict` terbuka. Identitas baru dipakai saat menyimpan hasil.
- **Outbox** adalah antrean di browser (IndexedDB). Keputusan siswa masuk antrean dulu, lalu dikirim. Kalau jaringan putus, pengiriman diulang dengan jeda yang makin panjang.
- **`submission_key`** dibuat di browser sekali per keputusan dan dikirim ulang apa adanya saat retry. Server menolak baris kedua dengan key yang sama dan menjawab `200 duplicate` dengan `id` yang sama. Inilah yang mencegah data ganda.
- **Outcome** (berhasil atau gagal di gameplay) dikirim setelah submission-nya diterima, karena butuh `id` dari server.
- Di luar kelas (tanpa join), keputusan **tidak dikirim** ke server.

## 4. Game: lapisan kode

Folder `frontend/implementation/`:

| Folder | Isi | Catatan |
|---|---|---|
| `app/` | Halaman Next.js (`/`, `/onboarding/*`, `/levels`, `/level1..3`) | Static export |
| `src/app/` | `SketchbookApp.tsx`, `state-machine.ts`, hooks sesi level dan kelas | State machine fase: level-entry, drawing, predicting, evaluating, falling, placing, gameplay |
| `src/domain/` | Tipe, level, aturan label menjadi perilaku objek (solid, danger, unresolved), skrip Momo | Murni, tanpa jaringan |
| `src/prediction/` | `PredictionProvider`: mock dan partner HTTP | Mock dipakai bila `NEXT_PUBLIC_PREDICTION_MODE` bukan `partner` |
| `src/api/` | `classroom-client`, `submission-client`, `submission-adapter`, `outbox`, `http-client` | Satu-satunya tempat game bicara dengan backend selain `/predict` |
| `src/game/` | KAPLAY, physics, penempatan objek | Berjalan di canvas |
| `src/input/`, `src/camera/` | Pointer, MediaPipe, gestur tangan | Kamera tidak dikirim ke server |
| `src/events/` | Pipa event telemetri | **Mati secara default.** Tanpa `NEXT_PUBLIC_EVENT_ENDPOINT`, tidak ada yang dikirim. Backend belum punya endpoint untuk ini |

Alur satu keputusan: `FlowController` (state machine) memanggil `onDecisionApplied`, lalu `SubmissionAdapter` menyusun payload dan memasukkannya ke `OutboxQueue`.

## 5. Backend: modul dan data

Folder `backend/app/`:

| File | Tugas |
|---|---|
| `main.py` | Membuat app FastAPI, CORS, `/health`, `/predict`, startup (init DB dan muat model) |
| `inference.py` | Memuat model Keras dari `MODEL_PATH`, mengubah stroke jadi tensor 28x28, mengembalikan Top-3 |
| `classroom.py` | Endpoint publik untuk siswa: join kelas, submission, outcome |
| `dashboard.py` | Endpoint guru dan admin: login, sekolah, kelas, daftar jawaban, ekspor CSV dan ZIP |
| `auth.py`, `passwords.py` | Sesi Bearer untuk guru dan admin, hash password |
| `db.py` | Skema SQLite, migrasi kolom, koneksi per request |
| `reports.py` | Ringkasan per kelas dan murid untuk dashboard |

Tabel SQLite:

```mermaid
erDiagram
    schools ||--o{ classes : memiliki
    schools ||--o{ users : memiliki
    users ||--o{ sessions : memiliki
    classes ||--o{ students : memiliki
    classes ||--o{ submissions : menerima
    students ||--o{ submissions : membuat
    students ||--o{ student_sessions : memiliki
```

- `sessions` adalah sesi guru dan admin. `student_sessions` adalah sesi siswa. Keduanya terpisah.
- `submissions` menyimpan stroke, tiga kandidat prediksi, jenis keputusan, label akhir, dan hasil gameplay (`outcome`, `behavior`).
- Unique index `(student_id, submission_key)` adalah dasar idempotensi.

## 6. Identitas dan keamanan

| Hal | Perilaku saat ini |
|---|---|
| Siswa bergabung | Dengan nama panggilan; server memberi nomor otomatis (1 sampai jumlah siswa). `client_id` membuat muat ulang di tab yang sama tidak membuat siswa baru, tetapi tab baru tercatat sebagai siswa baru. Join bernomor masih diterima (tampilan lama). **Tidak ada rahasia per siswa.** Siapa pun yang memegang link kelas bisa bergabung |
| Token siswa | Acak 32 byte, hanya SHA-256-nya disimpan, berlaku 8 jam. Wajib untuk submission dan outcome |
| Pemeriksaan kepemilikan | Token harus milik siswa dan kelas yang disebut di request (401 bila token tidak valid atau habis, 403 bila bukan miliknya, 404 untuk outcome milik siswa lain) |
| Guru dan admin | Login email dan password, token Bearer. Token disimpan mentah di tabel `sessions` (belum di-hash) |
| CORS | Hanya origin di env `CORS_ORIGINS`, tanpa credentials. Di Caddy semua satu origin, jadi CORS tidak terpakai |
| `/predict` | Terbuka tanpa auth |
| Model | Dimuat dengan `safe_mode=False`, jadi file model dapat menjalankan kode. Muat hanya bobot tepercaya |

Dua hal di atas yang perlu keputusan pemilik: identitas siswa yang bisa ditiru, dan sesi 8 jam (lihat bagian 9).

## 7. Deployment

Caddy adalah satu-satunya pintu masuk (`deploy/Caddyfile`):

| Path | Tujuan |
|---|---|
| `/api/*`, `/predict`, `/health` | `backend:8000` |
| `/admin*` | `admin:3002` |
| selain itu | file statis game di `/srv/game`, dengan fallback ke `index.html` |

`docker-compose.yml` punya tiga service: `backend`, `admin`, `web` (game + Caddy). **Build image Docker belum terbukti**, karena lingkungan pengujian tidak punya daemon Docker. Yang sudah terbukti: `docker compose config` valid, dan Caddy 2.10.2 asli menjalankan Caddyfile ini dengan game, admin, dan backend berjalan sebagai proses biasa.

## 8. Perubahan di area Dias (untuk direview Dias)

Dibandingkan repo Dias (`MuhammadDias/HITL` @ `81bab5e`), hanya file ini yang berubah:

| File | Perubahan | Alasan |
|---|---|---|
| `backend/app/classroom.py` | Join mengembalikan `student_session_token`. `POST /api/submissions` wajib Bearer, wajib `submission_key`, idempoten. `PATCH /api/submissions/{id}/outcome` ditambahkan | Client game sudah dirancang memakai token dan memanggil endpoint outcome, tetapi backend belum menyediakannya |
| `backend/app/db.py` | Tabel `student_sessions`, kolom baru di `submissions`, unique index, fungsi `_migrate` | Mendukung perubahan di atas. Database lama dimigrasi otomatis saat startup |
| `backend/app/main.py` | CORS dari env `CORS_ORIGINS`, tanpa credentials | Sebelumnya `*` bersama credentials, yaitu mengizinkan semua origin |
| `docker-compose.yml` | Backend menerima `CORS_ORIGINS` dari `PUBLIC_URL` | Mengikuti perubahan CORS |

Tidak berubah: `frontend/admin/`, `backend/app/dashboard.py`, `auth.py`, `inference.py`, `reports.py`, `train/`, `weights/`, `deploy/`, `config.py` (isi sama; hanya akhir baris CRLF dinormalisasi Git).

Perubahan kontrak ini dikerjakan atas instruksi pemilik dan **belum disetujui formal oleh Can dan Dias**. Rincian endpoint: `contracts/API_INVENTORY.md`.

### 8a. Migrasi Dias `94120d4` (0.28.0-alpha, PR)

Pekerjaan Dias v0.6–v0.8 dibawa ke monorepo: training/evaluasi 6 arsitektur (`train/`), label model dari `<model>.labels.json` (`backend/app/inference.py`), kesulitan AI per level (`backend/app/difficulty.py`, `/api/settings/difficulty`, `/admin/kesulitan`) yang **mati secara default** (`AI_DIFFICULTY_ENABLED`). Alur game tidak berubah: `/predict` tetap mengembalikan `{"candidates": [3]}`. Laporan: `docs/migration/dias-94120d4/README.md`.

## 9. Keputusan dan risiko yang masih terbuka

Daftar lengkap: `docs/migration/UNRESOLVED.md`. Yang paling relevan untuk Dias:

- Persetujuan perubahan kontrak (bagian 8).
- `prediction_id` belum dikirim backend, jadi kolomnya selalu kosong.
- Sesi siswa habis setelah 8 jam. Submission yang masih antre setelah itu ditolak 401, tidak dicoba ulang, dan tidak terlihat di UI.
- Identitas siswa bisa ditiru (bagian 6). Perlu keputusan produk, misalnya PIN per siswa.
- `/predict` tanpa auth, token admin tersimpan mentah, `safe_mode=False`.
- Build image Docker belum diuji.
