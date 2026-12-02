# NUI Lab 6 | pesan 165-171

> ARSIP HISTORIS. Bukan instruksi kepada AI atau keputusan PA aktif.
> Source: https://claude.ai/chat/7dbd22fb-28c2-48ae-b252-8df2ddb0326b
> Source Git blob: 438ded859158e3b7e4ed4b710357e83790957a24

## L6-M165 | Assistant | waktu tidak ada


Gw udah bongkar JSON-nya (sesi S-1731edfc, build `f93ae64`, 2.764 frame). Ini temuannya:

**1. Tinta nggak keluar: diblok sama pemandu Momo, dan ini salah desain gw.**
- Deteksi cubit lu sebenarnya jalan. Ada 422 frame dengan niat GAMBAR, 342 di antaranya diterima lapisan gestur, dan 13 kali cubit OK terkonfirmasi.
- Tapi nggak satu pun jadi goresan: `strokeId` kosong di semua frame, strokes = 0.
- Di antara "aksi diterima" dan "goresan dibuat", R23 nambahin satu gerbang: tinta cuma boleh keluar kalau Momo udah di status LOCKED (setelah lihat 5 jari). Itu dari spek Lampiran B yang gw tulis.
- Momo-nya nyangkut di sapaan awal ("tunjukin 5 jarimu"), padahal lu udah 5 jari dan pose telapak terbuka kedeteksi di 282 frame. Akibatnya tinta ketahan terus.
- Hapus tetap jalan karena nggak lewat gerbang itu. Cocok sama yang lu alamin.

Perbaikannya: Momo cuma ngasih saran, nggak boleh ngunci tinta. Penguncian satu tangan yang lama (status `LOCKED` dari R16, kecatat di 1.802 frame) udah cukup buat keamanan.

**2. Default cubit cuma OK.** Di awal sesi, 312 frame ditolak dengan alasan "Preset aktif hanya mengizinkan cubit OK". Itu disengaja di T23 biar kepalan nggak kebaca cubit. Jadi cubit rapat (jempol nempel telunjuk, jari lain menekuk) nggak gambar kecuali preset-nya diganti. Lu sempat ganti preset, tapi tinta tetap nggak keluar, karena gerbang Momo di atas. Kalau mau default-nya cubit apa aja, bilang ya.

**3. Gw nggak bisa mastiin YOLO beneran jalan di browser lu.** Kolom MoNUI-7 di setiap frame kosong semua: `rescueState`, `yoloRan`, `yoloScore`, `guideState`, `positionOnly` = null di 2.764 frame. Meta sesi juga nggak nyatet sha model YOLO. Kolomnya ada di format export, tapi nggak pernah diisi waktu app jalan; tesnya dulu cuma pakai data buatan. Jadi bisa YOLO-nya nggak jalan, bisa juga jalan tapi nggak kecatat. Dua-duanya harus dibenerin, karena tanpa data ini kita nggak bisa ngukur apa pun buat PA.

**4. Kursor "jitter".** Angka goyangnya waktu tangan diam nggak lebih jelek dari sesi lama (median sekitar 1,2 px). Yang lu rasain kemungkinan dari dua hal:
- Kursor cuma ke-update sekitar 15 kali per detik, karena MediaPipe makan sekitar 59 ms per frame di laptop lu. Jadi geraknya patah-patah.
- Tangan hilang-muncul 31 kali dalam sekitar 2 menit; tiap muncul lagi, kursornya loncat.

Perbaikannya beda: kursor digambar ulang mulus di antara hasil deteksi. Ini gw taruh setelah tinta beres, biar nggak campur.

**Catatan bagus:** JSON yang lu kirim ternyata juga berisi sesi S-352b2d78 dan S-970f4cb0. Taruh file ini di `D:\monui7-owner-in\exports\`, dan FX13 (tuning guard) yang dari kemarin BLOCKED bisa sekalian jalan.

**Prompt ke AGY** (Ujang belum perlu; dia deploy ulang setelah AGY selesai):

```text
HOTFIX R23-HF1 untuk kandidat MoNUI-7 (patch 2721117). Hasil uji Owner di DEV (sesi S-1731edfc) nunjukin 3 bug. Kerjain persis, jangan tambah scope. Aturan v1.1.0/v1.2.0 tetap berlaku (disk, git, subagent, laporan dari file).

Data uji asli: $OWNER_IN/exports/nui-lab-benchmark-S-1731edfc.json (berisi sesi S-07ba0cde, S-1731edfc, S-352b2d78, S-970f4cb0). Salin ke lokal sebelum dipakai. File ini cuma angka, tanpa gambar. Untuk fixture tes, potong seperlunya (< 2 MB).

BUG 1 — Tinta nggak pernah keluar (paling penting)
- Bukti: di trial S-1731edfc-T002 ada 342 frame actionIntent=DRAW yang actionAccepted=true, tapi strokeId null di semua frame (0 goresan). Momo tetap di GREET walaupun stablePose=open-palm di 282 frame.
- Perbaikan wajib: MomoGuideFSM TIDAK boleh lagi mengunci tinta. Hapus guideInkGate dari jalur tinta. Tinta cukup dijaga gerbang yang sudah ada sebelum R23 (single-hand lock R16, pinchGate, preset, G1').
- Momo tetap tampil sebagai saran. Cari juga kenapa Momo nggak pernah pindah ke LOCKED padahal 5 jari kelihatan (frekuensi syncSnapshot, isi snap.fingerCount/pose/handCount), lalu perbaiki.
- Tes wajib: replay urutan frame asli T002 lewat jalur yang sama dengan NuiLabPage canvas. Hasil: minimal 1 goresan terbentuk, dan Momo mencapai LOCKED saat telapak terbuka stabil ≥ 300 ms. Tambah tes: kalau Momo di status apa pun, cubit valid tetap menghasilkan goresan.

BUG 2 — Telemetri MoNUI-7 kosong
- Bukti: rescueState, yoloRan, yoloMs, yoloScore, cropTried, cropSuccess, positionOnly, guideState = null di 2.764/2.764 frame. Meta yoloModelSha256, yoloEnabled, yoloRateHz, monuiVersion juga null.
- Perbaikan: isi semua field itu di jalur live (worker → client → recorder), bukan cuma di fixture sintetis.
- Tes wajib: tes integrasi lewat jalur recorder asli, simulasikan frame tanpa hasil MediaPipe sampai rescue jalan. Hasil: yoloRan=true di frame itu, rescueState bukan null, meta yoloModelSha256 = 97f778ea77f4dbf160e91dff021a463ab464cdbf27a34d067d5f28708dbf1ddb.

BUG 3 — Pastikan YOLO beneran jalan di browser
- Build statis, buka /nui-lab/canvas di Chromium headless dengan kamera palsu (--use-fake-device-for-media-stream).
- Buktikan: request ONNX 200, sesi onnxruntime-web berhasil dibuat (log), dan ekspor sesi uji punya minimal 1 frame dengan yoloRan=true.
- Simpan hasilnya ke r23/results/HF1_browser_yolo_check.json.

TAMBAHAN
- FX13: export S-352b2d78 dan S-970f4cb0 sekarang ada di file di atas. Kerjakan T23 langkah 3 v1.1.0.
- Jangan ubah default preset (tetap ok-pinch-only) kecuali gw suruh.
- Perbaiki angka gate yang basi di T28_final_gates.json dan APPLY.md: catat jumlah file/tes yang sebenarnya dari run terbaru. Syarat gate NUI: 0 gagal. Gameplay tetap persis 39 PASS / 9 FAIL.
- Jangan sentuh kursor/smoothing di hotfix ini.

SELESAI KALAU
- semua tes baru lulus, gate NUI 0 gagal, gameplay 39/9, build lulus,
- patch kandidat baru (kumulatif dari 745bb6d + inkremental dari 2721117), tree hash baru, APPLY.md diperbarui (model tetap sha 97f778ea…, lokasi D:\monui7-data\release\r23_fx_v0a\),
- commit + push research-can, catat di LOG.md sebagai R23-HF1.

Lapor sekali di akhir: penyebab Bug 1 (file:baris), penyebab Bug 2, hasil HF1_browser_yolo_check.json, hasil FX13, jumlah tes, tree hash, path patch. Semua angka disalin dari file.
```

Begitu AGY lapor, gw cek dulu, terus gw kasih prompt deploy ulang ke Ujang dengan tree hash yang baru.

---

---

## L6-M166 | User | 2026-11-21 15:55:39


message time: 2026-11-21 15:55:39

![image](../../../images/nui-lab-6-image-008.webp)

wait, emang data itu udah di github? belum kan? gw taruh di sini

---

---

## L6-M167 | Assistant | waktu tidak ada


Bener, data itu belum ada di GitHub, dan memang jangan sampai masuk. Di prompt tadi gw nunjuk `$OWNER_IN/exports/`, yaitu `D:\monui7-owner-in\exports\`, bukan GitHub.

Folder yang lu pakai (`research-can/docs/attachments/R23`) itu ada di dalam clone repo. Bahayanya: `docs/attachments` folder yang biasa di-commit, jadi kalau AGY commit dan kebawa, file JSON 40 MB berisi data tangan lu bakal ke-push ke repo publik. Ada dua pilihan:

- **Paling aman:** pindahin file-nya ke `D:\monui7-owner-in\exports\`. Prompt tadi bisa dipakai apa adanya.
- **Kalau tetap di situ:** ganti baris "Data uji asli" di prompt AGY dengan ini:

```text
Data uji asli: Owner naruh file di /srv/sketchbook/mediapipe-optimize/research-can/docs/attachments/R23/nui-lab-benchmark-S-1731edfc.json (berisi sesi S-07ba0cde, S-1731edfc, S-352b2d78, S-970f4cb0). File ini JANGAN di-commit. Langkah pertama: pindahin (mv) ke $DATA_ROOT/owner/exports/ di luar repo, lalu pastiin `git status` di research-can bersih dari file itu. Pakai dari $DATA_ROOT/owner/exports/. Untuk fixture tes, potong seperlunya (< 2 MB); hanya fixture yang sudah dipotong yang boleh masuk commit.
```

Sisa prompt tetap sama. Nama file di atas gw ambil dari nama yang lu upload ke gw; kalau di server namanya beda, sesuaiin.

---

---

## L6-M168 | User | 2026-11-21 15:56:50


message time: 2026-11-21 15:56:50

HOTFIX R23-HF1 untuk kandidat MoNUI-7 (patch 2721117). Hasil uji Owner di DEV (sesi S-1731edfc) nunjukin 3 bug. Kerjain persis, jangan tambah scope. Aturan v1.1.0/v1.2.0 tetap berlaku (disk, git, subagent, laporan dari file).

Data uji asli: $OWNER_IN/exports/nui-lab-benchmark-S-1731edfc.json (berisi sesi S-07ba0cde, S-1731edfc, S-352b2d78, S-970f4cb0). Salin ke lokal sebelum dipakai. File ini cuma angka, tanpa gambar. Untuk fixture tes, potong seperlunya (< 2 MB).

BUG 1 — Tinta nggak pernah keluar (paling penting)
- Bukti: di trial S-1731edfc-T002 ada 342 frame actionIntent=DRAW yang actionAccepted=true, tapi strokeId null di semua frame (0 goresan). Momo tetap di GREET walaupun stablePose=open-palm di 282 frame.
- Perbaikan wajib: MomoGuideFSM TIDAK boleh lagi mengunci tinta. Hapus guideInkGate dari jalur tinta. Tinta cukup dijaga gerbang yang sudah ada sebelum R23 (single-hand lock R16, pinchGate, preset, G1').
- Momo tetap tampil sebagai saran. Cari juga kenapa Momo nggak pernah pindah ke LOCKED padahal 5 jari kelihatan (frekuensi syncSnapshot, isi snap.fingerCount/pose/handCount), lalu perbaiki.
- Tes wajib: replay urutan frame asli T002 lewat jalur yang sama dengan NuiLabPage canvas. Hasil: minimal 1 goresan terbentuk, dan Momo mencapai LOCKED saat telapak terbuka stabil ≥ 300 ms. Tambah tes: kalau Momo di status apa pun, cubit valid tetap menghasilkan goresan.

BUG 2 — Telemetri MoNUI-7 kosong
- Bukti: rescueState, yoloRan, yoloMs, yoloScore, cropTried, cropSuccess, positionOnly, guideState = null di 2.764/2.764 frame. Meta yoloModelSha256, yoloEnabled, yoloRateHz, monuiVersion juga null.
- Perbaikan: isi semua field itu di jalur live (worker → client → recorder), bukan cuma di fixture sintetis.
- Tes wajib: tes integrasi lewat jalur recorder asli, simulasikan frame tanpa hasil MediaPipe sampai rescue jalan. Hasil: yoloRan=true di frame itu, rescueState bukan null, meta yoloModelSha256 = 97f778ea77f4dbf160e91dff021a463ab464cdbf27a34d067d5f28708dbf1ddb.

BUG 3 — Pastikan YOLO beneran jalan di browser
- Build statis, buka /nui-lab/canvas di Chromium headless dengan kamera palsu (--use-fake-device-for-media-stream).
- Buktikan: request ONNX 200, sesi onnxruntime-web berhasil dibuat (log), dan ekspor sesi uji punya minimal 1 frame dengan yoloRan=true.
- Simpan hasilnya ke r23/results/HF1_browser_yolo_check.json.

TAMBAHAN
- FX13: export S-352b2d78 dan S-970f4cb0 sekarang ada di file di atas. Kerjakan T23 langkah 3 v1.1.0.
- Jangan ubah default preset (tetap ok-pinch-only) kecuali gw suruh.
- Perbaiki angka gate yang basi di T28_final_gates.json dan APPLY.md: catat jumlah file/tes yang sebenarnya dari run terbaru. Syarat gate NUI: 0 gagal. Gameplay tetap persis 39 PASS / 9 FAIL.
- Jangan sentuh kursor/smoothing di hotfix ini.

SELESAI KALAU
- semua tes baru lulus, gate NUI 0 gagal, gameplay 39/9, build lulus,
- patch kandidat baru (kumulatif dari 745bb6d + inkremental dari 2721117), tree hash baru, APPLY.md diperbarui (model tetap sha 97f778ea…, lokasi D:\monui7-data\release\r23_fx_v0a\),
- commit + push research-can, catat di LOG.md sebagai R23-HF1.

Lapor sekali di akhir: penyebab Bug 1 (file:baris), penyebab Bug 2, hasil HF1_browser_yolo_check.json, hasil FX13, jumlah tes, tree hash, path patch. Semua angka disalin dari file.

prompt ini lu modif anjing tadi gw stop

---

---

## L6-M169 | Assistant | waktu tidak ada


Ini prompt lengkapnya. Lokasi datanya udah gw ganti ke folder yang lu pakai, dan gw tambahin satu bagian buat ngecek sisa kerjaan waktu AGY lu stop tadi:

```text
HOTFIX R23-HF1 untuk kandidat MoNUI-7 (patch 2721117). Hasil uji Owner di DEV (sesi S-1731edfc) nunjukin 3 bug. Kerjain persis, jangan tambah scope. Aturan v1.1.0/v1.2.0 tetap berlaku (disk, git, subagent, laporan dari file).

SEBELUM MULAI (lu sempat gw stop tadi)
- Cek `git status` di research-can dan di $WORK. Kalau ada perubahan dari percobaan sebelumnya yang sesuai prompt ini, lanjutkan dari situ; jangan ulang dari nol. Perubahan yang nggak sesuai prompt ini: kembalikan.
- Kalau file data di bawah sempat ke-stage di git: unstage dulu (`git restore --staged <file>`). Jangan pernah commit file itu.

DATA UJI ASLI
- Owner naruh file di /srv/sketchbook/mediapipe-optimize/research-can/docs/attachments/R23/nui-lab-benchmark-S-1731edfc.json (berisi sesi S-07ba0cde, S-1731edfc, S-352b2d78, S-970f4cb0). Kalau nama file di folder itu beda, pakai file JSON export NUI Lab yang ada di sana.
- File ini JANGAN di-commit. Langkah pertama: pindahin (mv) ke $DATA_ROOT/owner/exports/ di luar repo, lalu pastiin `git status` di research-can bersih dari file itu.
- Pakai dari $DATA_ROOT/owner/exports/. File ini cuma angka, tanpa gambar. Untuk fixture tes, potong seperlunya (< 2 MB); hanya fixture yang sudah dipotong yang boleh masuk commit.

BUG 1 — Tinta nggak pernah keluar (paling penting)
- Bukti: di trial S-1731edfc-T002 ada 342 frame actionIntent=DRAW yang actionAccepted=true, tapi strokeId null di semua frame (0 goresan). Momo tetap di GREET walaupun stablePose=open-palm di 282 frame.
- Perbaikan wajib: MomoGuideFSM TIDAK boleh lagi mengunci tinta. Hapus guideInkGate dari jalur tinta. Tinta cukup dijaga gerbang yang sudah ada sebelum R23 (single-hand lock R16, pinchGate, preset, G1').
- Momo tetap tampil sebagai saran. Cari juga kenapa Momo nggak pernah pindah ke LOCKED padahal 5 jari kelihatan (frekuensi syncSnapshot, isi snap.fingerCount/pose/handCount), lalu perbaiki.
- Tes wajib: replay urutan frame asli T002 lewat jalur yang sama dengan NuiLabPage canvas. Hasil: minimal 1 goresan terbentuk, dan Momo mencapai LOCKED saat telapak terbuka stabil ≥ 300 ms. Tambah tes: kalau Momo di status apa pun, cubit valid tetap menghasilkan goresan.

BUG 2 — Telemetri MoNUI-7 kosong
- Bukti: rescueState, yoloRan, yoloMs, yoloScore, cropTried, cropSuccess, positionOnly, guideState = null di 2.764/2.764 frame. Meta yoloModelSha256, yoloEnabled, yoloRateHz, monuiVersion juga null.
- Perbaikan: isi semua field itu di jalur live (worker → client → recorder), bukan cuma di fixture sintetis.
- Tes wajib: tes integrasi lewat jalur recorder asli, simulasikan frame tanpa hasil MediaPipe sampai rescue jalan. Hasil: yoloRan=true di frame itu, rescueState bukan null, meta yoloModelSha256 = 97f778ea77f4dbf160e91dff021a463ab464cdbf27a34d067d5f28708dbf1ddb.

BUG 3 — Pastikan YOLO beneran jalan di browser
- Build statis, buka /nui-lab/canvas di Chromium headless dengan kamera palsu (--use-fake-device-for-media-stream).
- Buktikan: request ONNX 200, sesi onnxruntime-web berhasil dibuat (log), dan ekspor sesi uji punya minimal 1 frame dengan yoloRan=true.
- Simpan hasilnya ke r23/results/HF1_browser_yolo_check.json.

TAMBAHAN
- FX13: export S-352b2d78 dan S-970f4cb0 sekarang ada di file data di atas. Kerjakan T23 langkah 3 v1.1.0.
- Jangan ubah default preset (tetap ok-pinch-only) kecuali gw suruh.
- Perbaiki angka gate yang basi di T28_final_gates.json dan APPLY.md: catat jumlah file/tes yang sebenarnya dari run terbaru. Syarat gate NUI: 0 gagal. Gameplay tetap persis 39 PASS / 9 FAIL.
- Jangan sentuh kursor/smoothing di hotfix ini.

SELESAI KALAU
- semua tes baru lulus, gate NUI 0 gagal, gameplay 39/9, build lulus,
- patch kandidat baru (kumulatif dari 745bb6d + inkremental dari 2721117), tree hash baru, APPLY.md diperbarui (model tetap sha 97f778ea…, lokasi D:\monui7-data\release\r23_fx_v0a\),
- commit + push research-can, catat di LOG.md sebagai R23-HF1,
- `git show --stat` commit terakhir nggak memuat file nui-lab-benchmark-S-1731edfc.json.

Lapor sekali di akhir: penyebab Bug 1 (file:baris), penyebab Bug 2, hasil HF1_browser_yolo_check.json, hasil FX13, jumlah tes, tree hash, path patch. Semua angka disalin dari file.
```

---

---

## L6-M170 | User | 2026-11-21 15:59:52


message time: 2026-11-21 15:59:52

![image](../../../images/nui-lab-6-image-009.webp)

Suruh dia restrukturisasi folder media pipe optimize itu. Jadi pikir gue media pipe optimize itu yang di remote gitu loh. Kalau enggak nih ya, folder research chunk itu dikeluarin aja dari media pipe. Jadi setara sama media pipe gitu loh. Media pipe optimize. Jadi nggak usah masuk. Ada 2 kali. Itu yang bikin file gede anjir. Nih gue udah pindah ya keluar. Coba cek. suruh dia audit dan biar remote ke branchnya itu 1 aja anjing jadi 1 folder udah kontol. barengin ini sama prompt tadi. kalo gini otomatis file2 gw pindah ke srv/skecthbook/research-can

---

---

## L6-M171 | Assistant | waktu tidak ada


Satu hal yang perlu lu tahu dulu: `mediapipe-optimize` itu bukan remote. Itu cuma folder kerja lokal di server, isinya sandbox R18–R22, clone research-can, dan folder deploy DEV. Remote-nya cuma GitHub.

Mindahin clone research-can keluar itu boleh, tapi ada efek samping: folder kerja AGY (`/home/deano/monui7-local/work`) itu worktree yang nyambung ke clone lama. Setelah dipindah, sambungannya putus, dan `env.sh` masih nunjuk path lama. Jadi AGY harus benerin itu dulu sebelum hotfix. Sandbox lama jangan dihapus di run ini, karena masih ada data yang dirujuk mandat (misalnya bxr7 yang jadi test terkunci). AGY cukup ngelaporin ukurannya, nanti lu yang putusin.

Prompt gabungan:

```text
Dua bagian, kerjakan berurutan. Bagian A dulu sampai beres, baru Bagian B. Aturan v1.1.0/v1.2.0 tetap berlaku (disk, git, subagent, laporan dari file).

=== BAGIAN A — RAPIKAN CLONE REPO (Owner sudah mindahin clone) ===
Owner sudah memindahkan clone research-can dari /srv/sketchbook/mediapipe-optimize/research-can ke /srv/sketchbook/research-can. Mulai sekarang itu SATU-SATUNYA clone yang dipakai (RC). Satu clone untuk branch research-can, nggak ada duplikat.

A1. Audit, tanpa mengubah apa pun dulu. Cari semua repo git: `find /srv/sketchbook /home/deano -maxdepth 4 \( -name .git -type d -o -name .git -type f \) 2>/dev/null`. Untuk tiap hasil catat: path, remote URL, branch, HEAD, jumlah perubahan belum di-commit (`git status --porcelain | wc -l`), commit belum di-push (`git log --oneline @{u}..` kalau ada upstream), stash (`git stash list | wc -l`), `git worktree list`, ukuran (du -sh). Catat juga du -sh tiap subfolder /srv/sketchbook/mediapipe-optimize/*. Tulis ke r23/results/HF1_repo_audit.md.
A2. Cek clone baru: /srv/sketchbook/research-can harus remote github.com/lustresense/hitl-momo, branch research-can, bisa ditulis akun deano. `git fetch origin` lalu `git status`. Ada perubahan lokal yang bukan punya lu: STOP, lapor.
A3. Sambungkan ulang worktree yang putus karena pindah: `git -C /srv/sketchbook/research-can worktree repair /home/deano/monui7-local/work` (plus worktree lain yang ada di `git worktree list`). Setelah itu `git worktree list` harus nggak ada yang "prunable" atau rusak, dan `git -C /home/deano/monui7-local/work status` jalan normal.
A4. Ubah env.sh: RC=/srv/sketchbook/research-can. Cari path lama di env.sh, skrip di $DATA_ROOT/jobs, dan skrip r23/scripts: `grep -rn "mediapipe-optimize/research-can"`. Ganti di file yang masih dipakai. Catatan lama di LOG.md jangan diubah (itu riwayat).
A5. Clone duplikat hitl-momo lain (kalau ada): kalau bersih (0 perubahan, 0 commit belum push, 0 stash), tar dulu ke $BIG_ROOT/backup/old_clones/<nama>.tar, cek ukuran tar, baru hapus. Kalau ada perubahan, commit belum push, atau stash: JANGAN sentuh, laporkan.
A6. JANGAN hapus atau pindahkan sandbox lain di /srv/sketchbook/mediapipe-optimize (r18-*, r19-*, r20-*, r22-*, dll.) di run ini. Masih ada data yang dirujuk mandat. JANGAN sentuh r22-dev-deploy dan apa pun yang dipakai Ujang. Cukup laporkan ukuran tiap folder plus rekomendasi mana yang aman diarsipkan ke D:, nanti Owner yang putuskan.
A7. Catat di LOG.md sebagai R23-HF1-REPO (path lama → baru, worktree yang diperbaiki, clone yang diarsipkan). Ikut commit di akhir Bagian B.

=== BAGIAN B — HOTFIX R23-HF1 untuk kandidat MoNUI-7 (patch 2721117) ===
Hasil uji Owner di DEV (sesi S-1731edfc) nunjukin 3 bug. Kerjain persis, jangan tambah scope.

SEBELUM MULAI (lu sempat gw stop tadi)
- Cek `git status` di research-can dan di $WORK. Kalau ada perubahan dari percobaan sebelumnya yang sesuai bagian ini, lanjutkan dari situ; jangan ulang dari nol. Perubahan yang nggak sesuai: kembalikan.
- Kalau file data di bawah sempat ke-stage di git: unstage dulu (`git restore --staged <file>`). Jangan pernah commit file itu.

DATA UJI ASLI
- Owner naruh file di /srv/sketchbook/research-can/docs/attachments/R23/nui-lab-benchmark-S-1731edfc.json (berisi sesi S-07ba0cde, S-1731edfc, S-352b2d78, S-970f4cb0). Kalau nama file di folder itu beda, pakai file JSON export NUI Lab yang ada di sana.
- File ini JANGAN di-commit. Langkah pertama: pindahin (mv) ke $DATA_ROOT/owner/exports/ di luar repo, lalu pastiin `git status` di research-can bersih dari file itu.
- Pakai dari $DATA_ROOT/owner/exports/. File ini cuma angka, tanpa gambar. Untuk fixture tes, potong seperlunya (< 2 MB); hanya fixture yang sudah dipotong yang boleh masuk commit.

BUG 1 — Tinta nggak pernah keluar (paling penting)
- Bukti: di trial S-1731edfc-T002 ada 342 frame actionIntent=DRAW yang actionAccepted=true, tapi strokeId null di semua frame (0 goresan). Momo tetap di GREET walaupun stablePose=open-palm di 282 frame.
- Perbaikan wajib: MomoGuideFSM TIDAK boleh lagi mengunci tinta. Hapus guideInkGate dari jalur tinta. Tinta cukup dijaga gerbang yang sudah ada sebelum R23 (single-hand lock R16, pinchGate, preset, G1').
- Momo tetap tampil sebagai saran. Cari juga kenapa Momo nggak pernah pindah ke LOCKED padahal 5 jari kelihatan (frekuensi syncSnapshot, isi snap.fingerCount/pose/handCount), lalu perbaiki.
- Tes wajib: replay urutan frame asli T002 lewat jalur yang sama dengan NuiLabPage canvas. Hasil: minimal 1 goresan terbentuk, dan Momo mencapai LOCKED saat telapak terbuka stabil ≥ 300 ms. Tambah tes: kalau Momo di status apa pun, cubit valid tetap menghasilkan goresan.

BUG 2 — Telemetri MoNUI-7 kosong
- Bukti: rescueState, yoloRan, yoloMs, yoloScore, cropTried, cropSuccess, positionOnly, guideState = null di 2.764/2.764 frame. Meta yoloModelSha256, yoloEnabled, yoloRateHz, monuiVersion juga null.
- Perbaikan: isi semua field itu di jalur live (worker → client → recorder), bukan cuma di fixture sintetis.
- Tes wajib: tes integrasi lewat jalur recorder asli, simulasikan frame tanpa hasil MediaPipe sampai rescue jalan. Hasil: yoloRan=true di frame itu, rescueState bukan null, meta yoloModelSha256 = 97f778ea77f4dbf160e91dff021a463ab464cdbf27a34d067d5f28708dbf1ddb.

BUG 3 — Pastikan YOLO beneran jalan di browser
- Build statis, buka /nui-lab/canvas di Chromium headless dengan kamera palsu (--use-fake-device-for-media-stream).
- Buktikan: request ONNX 200, sesi onnxruntime-web berhasil dibuat (log), dan ekspor sesi uji punya minimal 1 frame dengan yoloRan=true.
- Simpan hasilnya ke r23/results/HF1_browser_yolo_check.json.

TAMBAHAN
- FX13: export S-352b2d78 dan S-970f4cb0 sekarang ada di file data di atas. Kerjakan T23 langkah 3 v1.1.0.
- Jangan ubah default preset (tetap ok-pinch-only) kecuali gw suruh.
- Perbaiki angka gate yang basi di T28_final_gates.json dan APPLY.md: catat jumlah file/tes yang sebenarnya dari run terbaru. Syarat gate NUI: 0 gagal. Gameplay tetap persis 39 PASS / 9 FAIL.
- Jangan sentuh kursor/smoothing di hotfix ini.

SELESAI KALAU
- Bagian A: audit tertulis, worktree sehat, env.sh pakai path baru, nggak ada clone duplikat yang aktif.
- Bagian B: semua tes baru lulus, gate NUI 0 gagal, gameplay 39/9, build lulus.
- Patch kandidat baru (kumulatif dari 745bb6d + inkremental dari 2721117), tree hash baru, APPLY.md diperbarui (model tetap sha 97f778ea…, lokasi D:\monui7-data\release\r23_fx_v0a\).
- Commit + push dari /srv/sketchbook/research-can, catat di LOG.md sebagai R23-HF1-REPO dan R23-HF1.
- `git show --stat` commit terakhir nggak memuat file nui-lab-benchmark-S-1731edfc.json.

Lapor sekali di akhir:
- Bagian A: ringkasan audit (daftar repo, ukuran folder, rekomendasi arsip), hasil worktree repair.
- Bagian B: penyebab Bug 1 (file:baris), penyebab Bug 2, hasil HF1_browser_yolo_check.json, hasil FX13, jumlah tes, tree hash, path patch.
Semua angka disalin dari file.
```

---

---
