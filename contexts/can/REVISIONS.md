# REVISIONS — daftar revisi Owner dan progresnya

## R-BT1211 — 2026-12-11/15 — Revisi Blackbox Testing, Brosur Interaktif Momo, & Bimbingan Prof Tri Budi · Versi: `0.37.0-alpha` (di-push ke `main`)
Sumber: `contexts/can/meetings/blackbox-testing-2026-12-11/2026-12-11_rekap-masalah-prioritas-dan-verbatim-testing.md` (`M-051` & `M-052`; `R-D1209` `0.36.0-alpha` tetap utuh; sudah di-push ke `main`).

| ID | Prioritas | Pekerjaan | Status di preview DEV (`0.37.0-alpha`) | Keterangan / next step |
|---|---|---|---|---|
| R-BT1211-01 | P0 | Kendali Thinman di World: Opsi 1 tombol layar `Kiri/Kanan/Lompat` + Opsi 2 joystick lebih longgar (`JOY_BASE=0.70`, `JOY_SPAN_PX=65`, `TAP_JUMP_MS=350`, `TAP_MAX_MOVE_PX=26`, `JOY_FLICK_UP_PX=24`, flick mengunci tap) | **SELESAI (PUSHED `0.37.0-alpha`)** | `GameplayHud.tsx`, `world.css`, `constants.ts`, `joystick.ts`; terverifikasi vitest & Chromium E2E `beforeX: 56.57 -> afterX: 121.57`; webcam/tablet fisik NOT_TESTED |
| R-BT1211-02 | P0 | Lepas cubit lebih cepat (`150 -> 35 ms`, `frameDt`, cooldown `80 ms`), filter 1€ ringan (`BETA=0.025`, `BETA_PINCH=0.018`, `NIB_BETA=0.022`), adaptasi kursor cermin cam tanpa multi `drop-shadow` + 1 Momo alert + DreamLoader Opsi 2 | **SELESAI (PUSHED `0.37.0-alpha`)** | `R-D1209` tetap utuh; vitest NUI/hand/mirror/dream-loader lulus & `verify_dev_ui.py` PASS; uji kamera fisik NOT_TESTED |
| R-BT1211-03 | P0 | UI tutorial & pilihan (`Ulangi jalan` / `Tebak ulang` / `Gambar lagi` + sorot zona Aturan B, laci krem horizontal `r83-bubble--rec` borderless + brosur bifold tanpa paragraf dengan Momo terbang interaktif di sisi luar `.tut-play`, ringkas copy & perlambat baca `2300–4600 ms`, Kartu 3 wajib 4 alat tanpa `Maju`, `DreamLoader` Opsi 2) | **SELESAI (PUSHED `0.37.0-alpha`)** | `#gate`, `DreamLoader`, no emoji, no `()` UI terjaga; vitest `tutorial-screen`/`canvas-screen`/`world-panels` lulus + E2E Kartu 3 tanpa `Maju` terverifikasi screenshot |
| R-BT1211-04 | P0 | Bug kamera hitam saat tab ditutup lalu link terakhir dibuka ulang & track tiba-tiba berakhir | **SELESAI (PUSHED `0.37.0-alpha`)** | `r83_cam_wanted` di `sessionStorage` + `localStorage`, liveness `ended` track di `shared-stream.ts`, `pageshow`/`visibilitychange`, warning `.r83-pip-alert` di `#cam-pip`; E2E reopen tab terverifikasi |
| R-BT1211-05 | P1 | Deteksi Thinman *stuck* >= `3,5 detik` tertahan objek sendiri (`< 18 px`) | **SELESAI (PUSHED `0.37.0-alpha`)** | `integrated-scene.ts` -> `useWorldRuntime.ts` -> `WorldScreen.tsx` memunculkan pesan Momo & menyorot tombol `Geser benda`/`Gambar lagi` |
| R-BT1211-06 | P1 | Posisi alat kanvas aman dari tepi *backlight* + lock 5 pita vertikal toolbar kanan + badge pinch `.nui-badge` di kiri luar pil tools + penanda visual `gesture-pinch-drag` | **SELESAI (PUSHED `0.37.0-alpha`)** | `.draw-tools` di `right: 26px`, `resolveToolbarSnap` (`44 px` magnet kiri, tahan overshoot kanan, `220 ms` hold, hysteresis `6 px`), ikon `gesture-pinch-drag`; vitest & E2E 5 slot PASS |
| R-BT1211-07 | P2 | Jalur **Mouse / Sentuh / Tablet** mulus sebagai *fallback* resmi Prof Tri Budi | **SIAP DI DEV; BUTUH UJI TABLET/SMP** | D-pad sentuh/pointer, fallback klik kanvas/tutorial/world aktif saat kamera OFF; verifikasi perangkat tablet nyata NOT_TESTED |
| R-BT1211-08 | P2 | Sinkronisasi hasil ke Bu Hesti & dokumentasi Bab 4 PA (Iterasi 1 Blackbox vs Iterasi 2 revisi + opsi penyesuaian judul bila disepakati) | **BELUM (PEKERJAAN DOKUMEN PA)** | Menunggu kelulusan uji DEV/lapangan oleh Owner -> `D-20261211-03` |

## R-D1209 — 2026-12-09/10 — Daftar benda di Kartu 2 + perbaikan hand tracking (permintaan Dias) · Versi: 0.36.0-alpha (`main`)
| ID | Pekerjaan | Status | Bukti / next step |
|---|---|---|---|
| R-D1209-01 | Daftar 20 benda yang dikenal model (dari `DIAS_CATALOG` + `DIAS_BEHAVIOR`) dipindah ke **Kartu 2** (aman di bawah badge aman, bahaya di bawah badge bahaya, zona baru "Hiasan"). Tutorial kembali **3 kartu** (versi 4 kartu di 0.35.0 dibatalkan) | SELESAI-BELUM-KAMERA; **BUTUH REVIEW CAN** | Jumlah kartu sesuai D-20261126-04 lagi, tapi Kartu 2 kini menyebut pisau/pedang di samping contoh duri dan menambah zona Hiasan. Vitest tutorial 7/7, headless OK |
| R-D1209-02 | Kursor tangan global (cincin) tampil di semua layar saat tidak menggambar (`CanvasCursor global` di `NuiProvider`) | SELESAI-BELUM-KAMERA; **BUTUH REVIEW CAN** | Cek kesesuaian dengan aturan kursor/ring D-20261126-06 |
| R-D1209-03 | Garis gambar loncat/belok: pena ikut pusat telapak (bukan MCP5 + control box), filter halus lebih kuat saat mencubit, satu-dua frame loncatan dibuang | SELESAI-BELUM-KAMERA | Konstanta di `src/nui/core/constants.ts`; tes hand-source/pointer/nib diperbarui |
| R-D1209-04 | Tangan hilang sampai keluar kamera: owner guard worker kini melepas setelah 350 ms tak cocok + lompatan 0.3; flip tangan kiri/kanan dengan satu tangan tidak mengunci; tangan rileks boleh diambil ulang | SELESAI-BELUM-KAMERA | `tests/nui-lab/owner-guard-release.test.ts` 3/3 |
| R-D1209-05 | Cubit kadang tidak terbaca: ambang masuk 0.30→0.34, cooldown 250→150 ms, rasio cubit pakai jarak 3D | SELESAI-BELUM-KAMERA | `tests/nui/hand/pinch-detector.test.ts` |
| R-D1209-06 | Lempar stiker ke dunia patah-patah: tekstur Thinman 8x→3x (17 frame 1664x3128 px ≈350 MB → ≈50 MB) dan mesin KAPLAY dimuat lebih dulu saat stiker tampil | SELESAI-BELUM-DIUKUR | Visual Thinman di dunia belum dilihat di browser; perlu cek ketajaman + kelancaran di laptop sekolah (R-SP-06) |

Bukti gabungan (0.36.0-alpha): typecheck 0 error, lint bersih, `next build` PASS; Vitest 1786 lulus / 25 gagal = sama persis dengan baseline (11 file lama). E2E r83-flow, webcam fisik dan laptop sekolah: NOT_TESTED.

## R-SP — 2026-12-02 — Revisi sidang progres (2 dari 4 sidang)
Sumber: `contexts/can/meetings/sidang-progres/` (transkrip + catatan revisi). Sidang berikutnya: evaluasi (April 2027), lalu seminar hasil (Juni 2027).
| ID | Pekerjaan | Status | Bukti / next step |
|---|---|---|---|
| R-SP-01 | Benchmark performa dan akurasi gestur NUI masuk buku (Penguji 1) | ALAT SIAP, DATA BELUM | `/nui-lab/tasks` + perekam `/nui-lab`; analisis `scripts/benchmark/analyze_nui_tasks.py`; butuh sesi webcam fisik |
| R-SP-02 | Foto asli setup pengujian menggantikan ilustrasi Gambar 4.6 (Penguji 2) | BELUM | Ambil pada sesi benchmark |
| R-SP-03 | Data hasil uji dan tingkat keberhasilan masuk buku (Penguji 2) | ALAT SIAP, DATA BELUM | Tingkat keberhasilan per tingkat interaksi dari `/nui-lab/tasks` (ground truth per percobaan); jangan isi dari perkiraan |
| R-SP-04 | Selaraskan klaim YOLO: di sidang disebut aktif; di main mati bawaan (`NEXT_PUBLIC_MONUI_YOLO`, ONNX tidak ada di `public/models`) | KEPUTUSAN OWNER | Aktifkan di build uji dan ukur, atau tulis "ada di kode, mati bawaan" |
| R-SP-05 | Masukkan DreamLoader (cold start MediaPipe + nama panggilan) ke alur layar buku | BELUM | `components/onboarding/DreamLoader.tsx` |
| R-SP-06 | Optimasi lag gameplay | BELUM | Disebut di sidang; belum ada profil kinerja |

## R-R83 — 2026-11-26 s.d. 2026-12-09 — Migrasi & Pembersihan UI r8.3 · Versi: 0.34.0-alpha (`ujang-monorepo`)
| ID | Pekerjaan | Status | Bukti / next step |
|---|---|---|---|
| R-R83-01 | UI r8.3 jadi UI tunggal (hapus shell/CSS lama & `NEXT_PUBLIC_UI_R83`); nama panggilan diketik di DreamLoader tanpa `NameStep`/penggaris/`stt-lab` (`0.34.0-alpha`) | SELESAI-BELUM-KAMERA | Pembersihan `r83-cleanup` + hapus total `NameStep`/`stt-lab` dari sampul (`/onboarding/cam` -> `/onboarding/card`), `typecheck`/`lint`/`next build` 28/28 & Edge headless PASS; webcam fisik `NOT_TESTED` (D-20261126-01/-03/-04) |
| R-R83-02 | "Lewati" per adegan seperti sandbox + Alt+Q; hasil tidak disimpan | SELESAI | D-20261126-02 |
| R-R83-03 | Saklar tampil/sembunyi (admin, skrip, panduan) | SELESAI; klik halaman admin NOT_TESTED | `docs/SKIP_BUTTON.md`; sisi Dias perlu review |
| R-R83-04 | Revisi lanjutan Owner (batch 2026-12-09: balik posisi gate TNC hijau ke kiri & kartu kamera oranye + Momo ke kanan tanpa timpa CSS; batch lain seperti Thinman HD, taruh benda, kontrol, ring ending) | SEBAGIAN (`2026-12-09` sampul selesai di kode; revisi gameplay lain tetap terbuka) | Layout sampul terverifikasi di `typecheck`/`lint`/Vitest/build + Edge headless desktop; item revisi gameplay lain tetap terbuka & webcam fisik `NOT_TESTED` |
| R-R83-05 | Uji webcam dan gestur fisik | NOT_TESTED | wajib sebelum uji siswa |
| R-R83-06 | Selaraskan mekanisme, ikon dan petunjuk ring dengan tiga tingkat interaksi; kursor diarahkan dan ditahan pada target ring; tools kanvas dikecualikan | Desain disetujui; implementasi belum terbukti | D-20261126-06 |

Bukti gabungan (kode di `64248dc`): tsc 0 error; lint 0 warning; unit tanpa kegagalan baru (38 kegagalan bawaan main; satu tes tampilan lama tidak stabil saat jalan paralel); tes backend 21/21; E2E r83-flow 42/42 (sebelum Alt+Q); telusur penuh hanya dengan Alt+Q sampai ending; cek data skip vs manual dengan model asli. Webcam fisik, klik halaman admin, dan E2E tampilan lama: NOT_TESTED.

## R17-NUI — 2026-11-17 — REV4 NUI Lab lima/tiga jari, pinch, swipe, R&D (0.24.0-alpha, UNIT + DATASET)
| ID | Pekerjaan | Status | Bukti / next step |
|---|---|---|---|
| R17-01 | Diagnostik pengembang di NUI Lab | SELESAI (lab) | `lab-diag-*` rows, tes page. Webcam NOT_TESTED |
| R17-02 | Lima jari tidak terbaca lalu Hapus | SELESAI (lab) | jempol lateral beraspek + penghapus segmen; DATASET `palm` 54.7%→100%, `four` 84.4%→0.2% |
| R17-03 | Undo/Redo geser (lab, kandidat) | SELESAI (lab) | FSM + 22 tes. Mapping belum dikunci Owner |
| R17-04 | Tiga jari terbaca empat | SELESAI (lab) | `three` count-3 16.8%→98.3% |
| R17-05 | Pinch prematur | SELESAI (lab) | 0 titik tinta pada jempol 0.4-0.6 span (baseline 34) |
| RD-01..RD-05 | R&D dataset, perekam, heuristik, pilot, A/B | DATASET selesai; webcam NOT_TESTED; IPN landmark BLOCKED | `frontend/implementation/docs/nui-rd/` |
| RD-06 | Switch A/B classifier di lab | TIDAK DIMULAI | butuh footage webcam lolos RD-05 |

## R17-AGENT — 2026-11-17 — Universal cross-agent SOP (STATIC_ONLY)
| ID | Pekerjaan | Status/bukti |
|---|---|---|
| R17-AGENT-01 | Root AGENTS route CAN/DIAS/shared; pastikan file SOP benar-benar dibaca dan izin Git per task | Source dokumentasi di main; verifikasi fresh-agent belum dilakukan |
| R17-AGENT-02 | Perbaiki enam CAN rules Antigravity + root workspace rule dan sumber/path yang masih lama | Source diperbarui, harus diuji di Antigravity |
| R17-AGENT-03 | Perbarui portable handoff lintas akun tanpa menjadikan chat memory sebagai source of truth | `contexts/can/SESSION_HANDOFF.md`; perlu disiplin update tiap sesi |
| R17-AGENT-04 | Validasi routing Codex/Claude/Antigravity, checker, versioning dan tes aplikasi bila berubah | BLOKIR: belum ada runtime code-server/agent session; jangan klaim PASS |


## R16-NUI 2026-11-16 — Auto-Lock & Gesture UX Lab 0.22.0-alpha (STATIC_ONLY)
| ID | Mandat / Scope | Status | Bukti / next step |
|---|---|---|---|
| R16-NUI-05 | P0 tampilan alasan tracking/gesture ditolak, pinch ratio, finger states, ink gate, mode classifier baseline/experiment. | JALAN | Source NUI Lab + test regresi, butuh npm + webcam nyata. |
| R16-NUI-06 | P1 auto acquire ketika kamera kembali kosong dan satu tangan stabil; tahan takeover background dan ambiguity, fresh actions ketika sesi berubah. | JALAN | FullFrameHandLock state & 12 V8 synthetic cases PASS, belum tes MediaPipe/browser. |
| R16-NUI-07 | P2 classifier pinch/3 jari **hanya mode lab**, cursor independen dari tinta; gameplay mapping tidak berubah. | JALAN | Opt-in experimentalRobust + ratio telemetry + tests source; butuh A/B footage nyata. |
| R16-NUI-08 | P3/P4 pengumpulan dataset opt-in dan retraining lightweight classifier, benchmark. | BELUM DIMULAI | Belum ada data berizin maupun runtime untuk training; jangan unduh ke bundle siswa. |

## R16-NUI 2026-11-16 — Integrasi lab ke `main` (Owner, STATIC_ONLY)
| ID | Mandat | Status | Evidensi berikutnya |
|---|---|---|---|
| R16-NUI-01 | Route `/nui-lab`, `/nui-lab/gesture`, `/nui-lab/canvas` disajikan dari frontend `main` pada domain tunnel Ujang. | JALAN | Source static App Router; direct refresh HTTPS harus diuji Ujang. |
| R16-NUI-02 | Gesture harus sama dengan game, Hapus 5 jari dan bukan kepalan. | JALAN | Shared gesture router/pipeline disalin dari ujang 0.20.0-alpha, unit/runtime belum dieksekusi. |
| R16-NUI-03 | Canvas lab memakai hand cursor, pinch, stroke smoothing, delete/undo/redo, camera preview, Momo dan fallback pointer. | JALAN | Source UI + pipeline; tes webcam fisik dan pergerakan di tepi kamera belum dilakukan. |
| R16-NUI-04 | Owner mengunci satu tangan di seluruh frame, jangan face-region cropping dalam lab. | JALAN | `FullFrameHandLock` tanpa face ROI dan manual relock; belum identitas biometrik atau anti-switch mutlak. |


Berkas ini adalah **daftar tugas hidup** untuk revisi yang diminta Owner (CAN). Tujuannya: kalau satu sesi AI berhenti (limit, error), sesi atau agent lain bisa langsung melanjutkan dari sini.

Pembagian peran berkas:

| Berkas | Isi | Pertanyaan yang dijawab |
|---|---|---|
| `DECISIONS.md` | Keputusan produk yang sudah disahkan Owner | "Apa yang sudah diputuskan?" |
| `REVISIONS.md` (ini) | Setiap revisi Owner, dijabarkan jelas dari ucapan/STT, dengan status kerja | "Apa yang diminta, sudah sampai mana, apa langkah berikutnya?" |
| `../../CHANGELOG.md` (root) | Perubahan teknis per commit/versi | "Apa yang berubah di kode?" |
| `NOW.md` | Ringkasan keadaan terbaru, satu halaman | "Kondisi sekarang seperti apa?" |
| `project/OWNER_MANDATES.md` | Instruksi Owner dalam kata-katanya sendiri | "Owner persisnya bilang apa?" |

Aturan isi:
- Satu baris = satu revisi yang bisa dicek. Tulis maksud Owner dalam kalimat jelas; ejaan STT dibetulkan (contoh: "Finman" dari STT = **Thinman**).
- Status: `SELESAI` (kode + test + bukti), `SELESAI-BELUM-KAMERA` (lulus test dan browser mouse, belum dicoba kamera fisik), `JALAN` (sedang dikerjakan), `BELUM`, `TERTUNDA` (Owner menunda), `BLOKIR` (butuh pihak lain).
- Jangan menghapus revisi. Revisi yang batal diberi status `BATAL` beserta alasannya.
- Kamera fisik tidak ada di sandbox AI. Semua gestur diuji dengan landmark sintetis atau mouse. Uji kamera asli wajib dilakukan Owner sebelum pameran.

## Koreksi terbaru 2026-11-15 — PRD REV-B04 opsi B
- **Owner menegaskan B04-004:** waving hand harus diganti; implementasi PRD yang diminta adalah kamera ON setelah stream playable, bukan wave cover. Status kode `JALAN / STATIC_ONLY` pada batch 0.18.1-alpha, belum ada runtime proof.
- **Regresi yang harus dijaga:** camera card Claude, Card 1 telunjuk, Card 3 `0.17.1-alpha`, Momo intro, PIP morph dan jempol tetap. WaveTracker standalone tetap untuk penelitian NUI, bukan cover gate.
- **Pengujian:** permission denied, stale request OFF saat prompt, video.play gagal, fallback pointer, satu wake saja, tombol jempol setelah seluruh bubble, cover→PIP→ruler.
 
## R-2026-11-16 — gameplay: collider, kenyamanan, papan petunjuk, satu kata "Bab" (dikerjakan dari `main`)

| ID | Permintaan Owner | Status | Bukti / next step |
|---|---|---|---|
| R16-01 | Collider objek siswa sama dengan yang terlihat (opsi 1: hitbox mengikuti gambar). | SELESAI-BELUM-KAMERA | `src/game/runtime/footprint.ts`, `object-limits.ts`; `ink-footprint.test.ts`; overlay `scratchpad/audit-game`; perjalanan Bab 1-3 menang di percobaan pertama |
| R16-02 | Objek tidak boleh menimpa Thinman di titik awal atau bendera. | SELESAI | `rules.ts` `spawnBodyOf`; `placement-spawn-goal.test.ts` |
| R16-03 | Duri tidak mematikan di sudut kosong kotaknya. | SELESAI | `hazardZone` 12%; tes di `ink-footprint.test.ts` |
| R16-04 | Bab 1, 2, 3 tetap bisa diselesaikan dengan objek ukuran gambar (min 2 objek, 1 objek tidak cukup). | SELESAI-BELUM-KAMERA | `level-plans.json`, `level1/2-footprint.test.ts`, `level-solvability.test.ts`; `normal-journey` L1-L3 PASS |
| R16-05 | Papan petunjuk akhir bab: hanya panah, teks enak dibaca dan tidak terpotong. | SELESAI | `StageArtwork.tsx`; `e2e/signpost-shot.mjs`; `stage-artwork.test.tsx` |
| R16-06 | Hanya tiga bab: pratinjau tidak lagi 03/04 melainkan 01/03 s/d 03/03. | SELESAI | `StagePreview.tsx`; `stage-preview-three.test.tsx` |
| R16-07 | Satu kata konsisten: "Bab" (bukan Level) di semua teks siswa. | SELESAI | `tutorial-script.ts`, `guide-script.ts`, `canvas-focus.ts`, `DecisionPanel.tsx`, `level-summary.ts`, `DrawingScreen.tsx`, `LevelRibbonBookmark.tsx` |
| R16-08 | `main` bisa di-build lagi (deklarasi `coverDone` hilang di `a18a6e8`). | SELESAI | `cd7978e` (0.18.2-alpha) |
| R16-09 | Momo tidur muncul lagi di kanan bawah bila halaman di-refresh di tengah bab (temuan, belum dicek di perangkat Owner). | BELUM | Muncul saat skrip tes me-reload; di alur normal tidak muncul |
| R16-10 | 12 tes unit merah milik UI Ujang di `main` (`components.test`, `tutorial-pinch`, `gesture-mode`, `global-camera-lifecycle`). | MENUNGGU | Merah sejak `a18a6e8`, tidak diubah oleh pekerjaan gameplay |

## R-2026-11-15 — REV-B04 (GAS Owner, build 0.17.1-alpha)

| ID | Permintaan Owner | Status | Bukti/next step |
|---|---|---|---|
| REV-B04-001 | Intro DreamLoader halus, model prewarm sebelum 80%, Momo mencapai awan di 90%, gagal tidak berpura-pura ready. | JALAN | Patch `DreamLoader.tsx/.css`, `landmarker-warmup.ts`; STATIC_ONLY. Ujang perlu cold/warm browser FPS dan readiness trace. |
| REV-B04-002 | Root loader menuju `/onboarding/cam`, cover React lama dan bubble Momo konsisten. | JALAN | Static route cam, `replaceState` pada loader completion, CSS bubble lokal; static-host direct load dan screenshot QA BELUM DIUJI. Kamera card Claude tidak diubah desainnya. |
| REV-B04-003 | Wave fail/face distraction dan model cold-start off/on. | JALAN | `WaveTracker` diagnostic counters, single-owner return/cache 30 detik dengan cleanup dan error-close; tests ditambahkan/dikoreksi. Threshold wave tidak diubah sebelum kamera fisik. |
| REV-B04-004 | Owner memilih opsi B dari PRD. Kamera OFF + Momo tidur; ON dan stream playable membangunkan Momo, tanpa wave cover. | JALAN | Koreksi source/test 0.18.1-alpha, D-20261115-03, M-035. STATIC_ONLY, Ujang wajib typecheck/unit/build/browser dan webcam. |

**Baseline:** `ujang-monorepo` 24e17c4 (`0.17.1-alpha`). **Bukti:** GitHub source only, bukan hasil browser/E2E/webcam, bukan deployment. **Handoff:** `frontend/implementation/docs/execution/REV-B04-0.18.0-alpha.md`.

## R-2026-11-15 — Pembaruan NUI dan disiplin sinkronisasi dokumentasi

| ID | Revisi Owner | Status | Bukti dan langkah berikutnya |
|---|---|---|---|
| R15-01 | Ikon gestur yang keliru diganti dengan artwork tangan buatan sendiri, konsisten untuk tutorial, penggaris, toolbar dan cincin. | JALAN | Kode commit `cebbaa4`, `GestureGlyph.tsx`, 6 glyph SVG. STATIC_ONLY, belum tes visual/siswa. D-20261115-01. |
| R15-02 | Card 1, Card 3 dan mapping gestur harus sesuai petunjuk visual terbaru. | JALAN | Card 1 sudut telunjuk; Card 3 cubit Coret, lima jari Hapus, satu jari Undo, dua jari Redo; sumber `gesture-mode.ts`. Konflik dengan D-20261110-06/07 BELUM DIKUNCI dalam D-20261115-02. Test source belum dieksekusi. |
| R15-03 | Momo memberikan fallback kamera tanpa maskot ganda dan NUI low-light/wave diperbaiki. | JALAN | `camera-assist-state.ts`, `MomoGuide.tsx`, FaceAnchor dan `/nui-lab`. STATIC_ONLY; butuh uji kamera fisik dan responsive. |
| R15-04 | BookFlip, loading, penggaris, kontrol gesture, NUI Lab tidak boleh mengalami regresi. | JALAN | Patch di 0.16.1 dan 0.17.0, pemeriksaan build/E2E belum tersedia. Jangan tandai SELESAI tanpa bukti. |
| R15-05 | Ujang memasang dependency dan deploy, Owner cukup membuka web. | BLOKIR | `frontend/implementation/requirements.txt` penjelas; dependency asli `package-lock.json`, `scripts/ujang-verify-web.sh`; handoff deploy `UJANG_HANDOFF_0.17.0-alpha.md`. Deploy belum terverifikasi. |
| R15-06 | Semua sesi AI yang mengubah repo harus baca `contexts/can/AGENTS.md` dan update MD terkait berdasarkan kategori produk/teknis. | JALAN | Mandat Owner M-033 tanggal 2026-11-15; audit sinkronisasi dokumentasi ini, cek commit docs dan jangan menyamakan source dengan runtime. |
## Cara melanjutkan (handoff)

- Repo ChatGPT yang dipakai Owner pada 15 November 2026 adalah `ujang-monorepo`; lokasi game `frontend/implementation/`. Owner melarang perubahan `main`. Aturan lama `claude-monorepo` hanya riwayat, bukan izin otomatis merge.
- Dokumen kerja revisi 2026-11-10: `docs/audit-2026-11-10/` (BIGPROMPT, PANDUAN-NUI, REVISI-NUI, RECONCILE, NUI-PLAN, NUI-RESULTS, MILESTONES-LOG).
- Gerbang sebelum commit: `npx tsc --noEmit`, `npx next lint`, `npx vitest run` (dari `frontend/implementation`).
- Uji browser (mouse, tanpa kamera): build `NEXT_PUBLIC_TEST_HOOKS=0 npm run build`, lalu satu per satu dengan `NO_VIDEO=1`: `e2e/recovery-paths.mjs`, `e2e/route-canvas.mjs`, `e2e/normal-journey.mjs`, `e2e/finish-thumb-flow.mjs`, `e2e/visual-tour.mjs`.
- Commit memakai identitas environment Owner, tanpa baris atribusi AI (lihat `AGENTS.md` root).

## R-2026-11-10 — Big prompt, PANDUAN NUI, REVISI-NUI

| ID | Revisi (maksud Owner) | Status | Bukti / catatan |
|---|---|---|---|
| R10-01 | Hanya 3 level. Level 4 "Pembuktian" dihapus, tidak ada Bab 4 baru di game. | SELESAI | D-20261110-01; journey L1→L3 + ending lulus · Versi: 0.6.2-alpha |
| R10-02 | Animasi tidak dipercepat. Kartu, buka buku, Momo, kamera kembali ke durasi normal, juga saat reduced motion. | SELESAI | D-20261110-03 · Versi: 0.6.2-alpha |
| R10-03 | Momo tidur betul-betul animasi: napas, melayang, mengangguk, Zzz. Bukan gambar ditumpuk. | SELESAI-BELUM-KAMERA | `momo-engine.ts` · Versi: 0.6.2-alpha |
| R10-04 | Lambaian di cover membangunkan Momo: kedip, bangun, dadah, melayang ke tengah dan membesar. Tanpa teks kaku "Lambaikan tanganmu". | SELESAI-BELUM-KAMERA | Deteksi lambaian nyata (`wave-tracker.ts`), bukan timer · Versi: 0.6.2-alpha |
| R10-05 | Kamera cover besar di tengah, lalu mengecil dan pindah ke pojok (PIP). | SELESAI | Morph cover→PIP · Versi: 0.6.2-alpha |
| R10-06 | Teks cover: "Aku Momo, gambar satu-satunya yang hidup …", nama **Thinman** tebal; jempol "Aku mengerti" membuka buku. | SELESAI | Nama: Thinman (Owner 2026-11-11) · Versi: 0.6.2-alpha |
| R10-07 | Transisi buka buku ke atas terlihat jelas. | SELESAI | Versi: 0.6.2-alpha |
| R10-08 | Penggaris: hanya angka + penggaris; Momo di tengah dengan latar gelap lalu ke pojok; tanya "Benar ini nomor absenmu?" hanya setelah siswa menggeser; konfirmasi jempol. | SELESAI | Versi: 0.6.2-alpha |
| R10-09 | Kartu 1: seret Thinman dengan cubit sampai bendera (tidak jalan sendiri); cincin jempol muncul setelah sampai. | SELESAI-BELUM-KAMERA | Versi: 0.6.2-alpha |
| R10-10 | Kartu 2 tetap ada, jeda baca normal. | SELESAI | Versi: 0.6.2-alpha |
| R10-11 | Kartu 3: cubit = kuas, kepalan = penghapus ukuran tetap, dua jari = undo, telapak = redo; semua harus dicoba. | SELESAI-BELUM-KAMERA | Sisa kecil: ikon redo masih telapak terbelah · Versi: 0.6.2-alpha |
| R10-12 | Jeda baca 10 detik sebelum cincin jempol aktif; bukan lanjut otomatis. | SELESAI | Versi: 0.6.2-alpha |
| R10-13 | Pilih level: 3 level, siswa baru diarahkan ke Level 1. | SELESAI | Versi: 0.6.2-alpha |
| R10-14 | Level 1: gambar tidak diberi kotak lagi. | SELESAI | Versi: 0.6.2-alpha |
| R10-15 | Dialog Momo butuh jempol (bukan skip); Momo di pojok saat menggambar. | SELESAI | Versi: 0.6.2-alpha |
| R10-16 | Top-3 baru muncul setelah siswa menahan jempol "selesai"; idle 10 detik hanya membuat Momo bertanya. | SELESAI | D-20261110-02 · Versi: 0.6.2-alpha |
| R10-17 | Prediksi asli dari model Dias (REST), asal prediksi jujur, Accept/Correct/Override. | BLOKIR | Wiring siap. 20 kelas model Dias tidak ada yang cocok dengan benda level. Owner: "biar Dias yang adjust" (TERTUNDA) |
| R10-18 | Objek: cubit + cincin untuk pindah, lepas untuk taruh; lima jari diputar untuk rotasi (dua arah). | SELESAI-BELUM-KAMERA | D-20261110-08 · Versi: 0.6.2-alpha |
| R10-19 | "Gambar lagi" untuk recovery, gestur tidak bentrok. | SELESAI | recovery-paths 16/16 · Versi: 0.6.2-alpha |
| R10-20 | NUI penuh; fallback mouse/keyboard ada tapi tidak dipamerkan di awal; siswa tanpa kamera tidak terjebak. | SELESAI | Fix refresh tanpa kamera `f16b99a` · Versi: 0.6.2-alpha |
| R10-21 | NUI MediaPipe + One Euro + CLAHE + ONNX (opsional) dinilai sesuai PANDUAN. | JALAN | Lihat R11-03..R11-07 · Versi: 0.10.1-alpha |
| R10-22 | Level 3 lebih menantang, Momo bisa "halu" secara naratif, hasil model tidak direkayasa. | MENUNGGU OWNER | Audit `docs/audit-2026-11-10/L3-AUDIT.md`. Sesuai: kabut 0/0,4/0,9 dan menutup wajah Momo di L3; confidence model tidak diubah; mock berlabel demo. Kurang: (1) L3 hanya butuh 1 benda (`cyclesRequired` 1) sedangkan L2 butuh 2, jadi L3 tidak lebih menantang; (2) model asli belum bisa main (label map Dias, R10-17); (3) bukti L3 hanya mode demo; (4) D-20261027-01 (Kabut Penghapus) masih "Belum dikunci" · Versi: 0.12.1-alpha |
| R10-23 | Penutup: Thinman masuk portal dan hidup, Momo menjelaskan AI, rekap netral tanpa skor. | SELESAI | D-20261110-10 · Versi: 0.6.2-alpha |
| R10-24 | Kuis/survei setelah penutup, bisa dinyalakan/dimatikan admin. | SEBAGIAN | Flag di game ada; toggle di dashboard admin/backend baru usulan kontrak ke Dias · Versi: 0.6.2-alpha |
| R10-25 | Lead merencanakan, worker Haiku, Caveman hanya untuk jawaban ke Owner, Superpowers dipakai. | SELESAI | Cara kerja |

## R-2026-11-12 — revisi Owner dari perangkat asli (screenshot `docs/audit-2026-11-10/owner-2026-11-12-cover.webp`)

| ID | Revisi (maksud Owner) | Status | Bukti / catatan |
|---|---|---|---|
| R12-01 | Cover jangan polos: tetap ada tulisan judul (bukan hanya pita "Sketchbook Universe Present" dan kartu kamera). | SELESAI-BELUM-DICEK-BROWSER | Judul "Sketchbook Universe" di cover, di bawah pita dan di atas kartu kamera, di mode kamera dan tanpa kamera; tidak ikut ke PIP. · Versi: 0.12.9-alpha |
| R12-02 | Momo tidur di cover tidak beranimasi sama sekali di perangkat Owner (hanya diam, satu "z"). Harus benar-benar animasi tidur. | SELESAI-BELUM-DICEK-BROWSER | Akar masalah (screenshot Owner cocok dengan jalur "animasi dikurangi" Windows/browser): tiga huruf Zzz menumpuk jadi satu "z", dan gerak tidur dikecilkan ke 35 % sehingga tampak beku. Sekarang tidur tetap 60 %: napas, melayang, angguk, dan tiga Zzz naik. · Versi: 0.12.8-alpha |
| R12-03 | Perpindahan Momo antar layar tidak mulus; latar berganti sendiri sebelum transisi selesai (bug). | SELESAI-BELUM-DICEK-BROWSER | Latar cover tetap sampai buku membalik (dulu berubah saat kartu kamera mendarat di pojok). Momo cover memudar mulai di tengah balikan buku, layar berikutnya memudar masuk; tidak ada dua Momo. Level baru muncul di tengah balikan. Belum: perpindahan penggaris→kartu→level masih navigasi langsung. · Versi: 0.12.9-alpha · Sisa selesai 0.14.2-alpha: penggaris → kartu → level → dunia berpindah dengan balikan halaman buku; layar baru di tengah balikan; Momo lama memudar, Momo baru memudar masuk |
| R12-04 | Transisi "buku naik ke atas" jelek dan tidak sesuai; harus buka buku semi-3D dari bawah ke atas (M-019) yang halus. | SELESAI-BELUM-DICEK-BROWSER | `046484a`: engsel atas, rotateX dengan perspektif, bayangan menyapu, tebal kertas, 0,9 s; reduced motion durasi sama. · Versi: 0.12.7-alpha |
| R12-05 | Lambaian terlalu lama: deteksi otomatis begitu melambai, tapi akurat. Boleh tambah ONNX sedikit atau OpenCV untuk membatasi tangan siapa yang dipakai: jangan deteksi muka, jangan terganggu objek/orang lain. | SELESAI-BELUM-KAMERA | MediaPipe Face Detector (BlazeFace) menandai wajah pemain; kotak wajah tidak bisa jadi "tangan". Ditambah dukungan gestur vertikal turun-naik (sumbu Y) nyapa IRL 1 siklus langsung bangunkan Momo (wave-tracker.ts). · Versi: 0.15.3-alpha |
| R12-08 | Ikon lambaian tangan di cover screen melambai aktif bolak-balik sebagai ajakan gestur (visual affordance). | SELESAI-BELUM-DICEK-BROWSER | `101-onboarding.css`: keyframe `cover-wave-bye` rotasi -25° s/d +20° dengan `transform-box: fill-box` dan pivot pergelangan 50% 90%. · Versi: 0.15.3-alpha |
| R12-09 | Toleransi jarak jauh (50–80 cm) dan motion blur webcam laptop: fokus tangan tanpa terdistraksi benda/muka. | SELESAI-BELUM-DICEK-BROWSER | `hand-config.ts` tracking/presence confidence diturunkan ke 0.45; `primary-hand.ts` rasio ukuran tangan 1.7; BlazeFace memotong landmark wajah; tangan tunggal di-lock. · Versi: 0.15.3-alpha |
| R12-07 | Regresi: perjalanan normal gagal di Level 3 pada build terbaru (run20: area permainan hilang saat Momo bicara setelah menang; run21 bersih: tombol "Lempar" tidak muncul). Lulus di d278c5e. `main` tidak diperbarui sampai ini beres. | JALAN | Worker W-BISECT (bisect commit + perbaikan) |
| R12-06 | Cara kerja: worker Haiku effort high, lead push bila hasil sesuai; Dias mengikuti alur yang sama; aturan versi dan rilis disalin juga ke `contexts/can/` supaya tetap aman bila Dias mengubah aturan global. | SELESAI | `contexts/can/AGENTS.md` |

## R-2026-11-11 — revisi hari ini

| ID | Revisi (maksud Owner) | Status | Bukti / catatan |
|---|---|---|---|
| R11-01 | Nama tokoh tetap **Thinman** (pakai H). "Finman" di pesan Owner = salah ketik STT. | SELESAI | D-20261111-01 · Versi: 0.10.1-alpha |
| R11-02 | Data dikirim ke backend saat siswa memilih di Top-3 (gestur 1/2/3, 4 = override) dan cincin konfirmasi penuh. Tidak perlu konfirmasi tambahan. Gestur 5 (gambar lagi) tidak mengirim. | SELESAI | Kode sudah begitu; D-20261111-01 · Versi: 0.10.1-alpha |
| R11-03 | Cover terlalu lama. Dari lambaian sampai cincin jempol maksimal 10 detik, lebih baik kurang (target kerja: ≤ 8 detik; sebelumnya 20,8 detik). Semua kalimat Momo tetap utuh. | SELESAI-BELUM-KAMERA | Cincin jempol siap 7,8 s setelah lambaian (sebelumnya 20,8 s); konfirmasi paling cepat ±8,8 s karena tahan 1 s. Keempat kalimat utuh, kecepatan ketik cover 0,45×. `308b125` · Versi: 0.10.1-alpha |
| R11-04 | Deteksi tangan harus akurat untuk pameran kampus: kunci ke tangan pemain, abaikan tangan orang lain di belakang. | SELESAI-BELUM-KAMERA | `af84c71`: numHands 2, confidence 0,6, tangan kecil/jauh diabaikan, kunci tangan pemain, tangan orang lain tidak bisa merebut saat tangan pemain hilang sesaat. Nilai awal, belum diukur di kamera · Versi: 0.10.1-alpha |
| R11-05 | Gambar tidak boleh bergetar dan goresan tidak putus-putus. | SELESAI-BELUM-KAMERA | `3d7ddab`: getar diam 0,39 → 0,08 px (sintetis), lag garis pelan ±55 ms. Hysteresis cubit sudah ada · Versi: 0.10.1-alpha |
| R11-06 | Tahan motion blur dan ruangan gelap (kamera 60 fps bila bisa, CLAHE saat gelap). | SELESAI-BELUM-KAMERA | Kamera minta 720p 24–60 fps (`308b125`); CLAHE otomatis saat gelap (`a4bf4e7`, ±2 ms/frame di sandbox) · Versi: 0.10.1-alpha |
| R11-07 | "Kombinasi" MediaPipe + filter + ONNX. ONNX dinilai dulu (model tangan 21 titik, lisensi, ukuran) sebelum dipasang. | BATAL | Owner 2026-11-12: "gausah onnx deh". Kombinasi untuk pameran = MediaPipe + One Euro + CLAHE. Riset tetap disimpan: `docs/audit-2026-11-10/ONNX-HAND-RESEARCH.md` · Versi: 0.11.3-alpha |
| R11-08 | Halaman uji NUI untuk Owner (FPS, getaran, waktu deteksi lambaian, CLAHE on/off) supaya bisa diukur di laptop sendiri sebelum pameran. | SELESAI-BELUM-KAMERA | `d4a6497`: `/nui-lab` (tidak ditautkan dari alur siswa). Buka: `npm run dev` → `http://localhost:3000/nui-lab` → "Nyalakan kamera". Belum dibuka di browser · Versi: 0.11.3-alpha |
| R11-09 | Gabungkan semua isi `claude-monorepo` ke `main` supaya Dias bekerja di `main`; pekerjaan AI tetap di-push ke `claude-monorepo`. | SELESAI | 2026-11-12: merge `35e3da3` (tanpa force; `Proposal/` dan `LICENSE.md` main lama tetap). Gabungan berikutnya ke `main` hanya atas perintah Owner · Versi: 0.12.1-alpha |
| R11-11 | Bug tata letak dari visual-tour: bubble Momo menutupi kartu bab di rekap; kanvas tampak kosong di layar sempit 390 px; PIP kamera menutupi tombol gameplay di layar sempit; pita "Mode demo" menutupi instruksi kartu. | SELESAI-BELUM-DICEK-VISUAL | `c4d1988` (CSS saja). Sisa: PIP menutupi kartu rekap di 390 px; pita "Mode demo" menutupi Momo di layar gambar/gameplay 390 px · Versi: 0.11.3-alpha |
| R11-12 | NUI penuh di mode kamera: Owner melihat tombol mouse/touch di screenshot. Mode kamera harus memakai afordans gestur (cincin jempol, ikon gestur di bar gameplay, 1/2/3 jari) sesuai REVISI-NUI §16–20; tombol hanya untuk cadangan tanpa kamera. | SELESAI-BELUM-KAMERA | Mode kamera (kamera palsu Chromium, `e2e/visual-tour-camera.mjs`, `b27490c`) jalan dari cover sampai L1 menang tanpa tombol mouse/keyboard: cincin lambaian, cincin jempol, Top-3 ikon 1/2/3/5 jari, bar gameplay ikon gestur + speedometer + panel "Pakai tanganmu". Semua kontrol juga menerima tekan diam-diam (`5d3fb2d`, `ba5c895`). Sisa: skrip tour belum lanjut setelah L1 (layar gagal, portal, rekap belum difoto) · Versi: 0.12.1-alpha |
| R11-13 | Game melambat berat saat kamera nyala (uji kamera palsu: ketik intro 120–160 s vs ±27 s; coretan mouse hilang). Deteksi MediaPipe sinkron di thread utama. Target: satu deteksi per frame untuk seluruh app, lewati frame otomatis bila deteksi lambat (min ±8/s). | SELESAI-BELUM-KAMERA | Profil CPU: 7,9 s dari 8 s di MediaPipe `readPixels` pada GPU software. `6786b80` (satu deteksi per frame, budget adaptif) + `d278c5e` (GPU software → CPU, batas 50%). Browser: label "CPU (tanpa GPU)", intro tidak macet, baris pertama Momo 3,3 s · Versi: 0.12.1-alpha |
| R11-14 | Tour mode kamera sampai akhir: layar gagal, portal, rekap, layar akhir difoto di mode kamera dan dicocokkan dengan REVISI-NUI. | JALAN | Worker W-TOUR2 · Versi: 0.12.1-alpha |
| R11-15 | Cek waktu cover di mode kamera (tercatat 2,1 s, sebelumnya 7,8 s): keempat kalimat Momo harus tetap tampil utuh sebelum cincin bisa ditahan. | SELESAI-BELUM-DICEK-BROWSER | Bug nyata: kalimat "Zzz..." (sapaan saat tidur) menyalakan penanda "kalimat selesai" dan tidak di-reset, jadi cincin muncul sebelum Momo selesai bicara. `2e4dff7`: di-reset saat bangun; cincin siap ±7,8 s dengan keempat kalimat utuh dan berurutan (jsdom). Ukur ulang di browser pada build berikutnya · Versi: 0.12.1-alpha |
| R11-16 | Tata letak HP sisa: pita "Mode demo" menutupi Momo di layar gambar/gameplay; kamera kecil menutupi kartu rekap. | JALAN | Worker W-LAYOUT2 · Versi: 0.12.1-alpha |
| R11-17 | Uji kelas penuh (backend + Caddy + dashboard) dengan kode terbaru. | JALAN | Worker W-CLASS · Versi: 0.12.1-alpha |
| R11-18 | `/nui-lab` menampilkan statistik deteksi (Hz, ms) dan delegate GPU/CPU yang baru. | JALAN | Worker W-LAB2 · Versi: 0.12.1-alpha |
| R11-10 | Berkas `REVISIONS.md` ini sebagai daftar tugas dan penjabaran revisi Owner. | SELESAI | Versi: 0.10.1-alpha |

## Belum diuji (wajib Owner/tim di perangkat asli)

- Kamera fisik + MediaPipe: lambaian, jempol, cubit, kepalan, dua jari, telapak, putar lima jari, sudut telunjuk.
- Ruang pameran: cahaya redup, banyak orang di belakang pemain, tangan anak, tangan kiri.
- Alur kelas penuh (backend + Caddy + dashboard) dengan kode terbaru.

## R19-NUI 2026-11-18 — R19 G4 Hybrid sebagai satu-satunya engine NUI Lab (0.26.0-alpha)
| ID | Pekerjaan | Status | Bukti / next step |
|---|---|---|---|
| R19-01 | G4 Hybrid = G1 Geometry + G3 MLP [82→96→48→3] + PistolVirtualKeyFSM sebagai engine tunggal NUI Lab | SELESAI (UNIT + BUILD; WEBCAM NOT_TESTED) | `tests/nui-lab` 195/195, build 24/24, tsc 0 errors |
| R19-02 | Hapus semua toggle Baseline/R17/R18 dari UI NUI Lab | SELESAI | NuiLabPage.tsx, tidak ada `mode diagnostik lama`, tidak ada silent fallback |
| R19-03 | Fail-closed model load dengan error bahasa Indonesia + retry | SELESAI | `role="alert" data-testid="r19-model-error"`, `data-testid="r19-retry-model"` |
| R19-04 | Lifecycle guards: visibilitychange → releaseAll, track ended → releaseAll | SELESAI | 8 tes r19-loader, 25 tes nui-lab-page |
| R19-05 | Virtual keyboard diagnostik Left/Jump/Right (tidak menggerakkan Thinman) | SELESAI | testid `vk-left`, `vk-jump`, `vk-right`, data-active |
| R19-06 | /nui-lab landing: passive camera API, zero getUserMedia on mount | SELESAI | data-testid="nui-lab-landing", tes nui-lab-page |
| R19-07 | /nui-lab/diagnostics: render NuiLabPage gesture bersih (no server redirect) | SELESAI | static export compatible, page.tsx langsung render |
| R19-08 | Pistol geometry R19: telunjuk arah, jempol lipat=READY, buka=PRESS, RIGHT/LEFT/UP/DIAGONAL/DOWN | SELESAI | pistol_geometry.ts, pistol_fsm.ts, 12 tes r19-pistol-e2e |
| R19-09 | Canvas Lab R19: pinch draw, 5-finger erase, swipe undo/redo, pistol read-only | SELESAI | lab-analyzer.ts 1050 baris, 25 tes lab-analyzer |
| R19-10 | Model card R19 → lihat research-can/r19/models/MODEL_CARD.md | SELESAI (research-can) | sha256 c6130bd5…, 122,768 B |
| R19-11 | Webcam fisik | NOT_TESTED | Harus diuji Owner di perangkat nyata sebelum pameran |
