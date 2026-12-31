## Unreleased - migrasi DEV

- Sertakan model Dias DEV dan label dalam weights; dokumentasikan routing dan migrasi.

# CHANGELOG — Sketchbook Universe Engineering

Satu-satunya changelog engineering yang aktif. **Entri terbaru ada di atas.** Riwayat lama (versi 0.0.x, sebelum monorepo) ada di `docs/history/can/implementation-CHANGELOG.md` dan tidak diubah. Arsip changelog sebelum skema versi ada di lampiran paling bawah.

## Skema versi

Format: **`MAJOR.MINOR.PATCH-alpha`** (tanpa nomor `.N`).

| Bagian | Naik kapan |
|---|---|
| `MAJOR` | Tetap `0` sampai Owner memutuskan lain. |
| `MINOR` | Push yang menambah fitur atau membawa batch revisi Owner. `PATCH` kembali ke 0. |
| `PATCH` | Push yang hanya memperbaiki, menguji, atau mendokumentasikan. |
| `-alpha` | Masih dalam pengembangan. Semua versi sekarang `-alpha`. |
| `-beta` | Hanya jika **Owner** menyatakan build aman diuji dengan pengguna. |
| tanpa label | Rilis, hanya jika **Owner** menyatakan PA selesai. |

Aturan:
- Setiap push ke `claude-monorepo` = satu versi dan satu entri. Setiap perubahan yang diterima, termasuk hasil worker yang di-push lead, dapat versi sendiri.
- AI tidak mengubah label `-beta` atau label rilis.
- Penomoran dimulai dari `0.1.0-alpha` (push pertama monorepo, `fe73df3`). Versi `0.2.0` dari `package.json` lama tidak dipakai lagi.
- Cara membaca, contoh: `0.6.2-alpha` = versi dev (alpha) dari paket fitur ke-6 (`0.6`), patch ke-2 sesudah paket itu (`.2`).
- Setiap entri berisi: versi, tanggal (tanggal push), tipe (Fitur / Perbaikan / Dokumen / Tes), Sumber (pesan Owner, ID REVISIONS R10-xx/R11-xx, atau mandat M-0xx), perubahan, commit, dan bukti.
- `contexts/can/REVISIONS.md`: `· Versi:` menunjuk versi tempat baris itu berada, memakai pemetaan di bawah.
- `frontend/implementation/package.json` memakai versi terbaru di daftar ini.

### Pemetaan versi lama ke baru

Versi `-alpha.N` lama dipetakan ke versi baru dari push terakhir grup lama (kolom "Commit terakhir" di tabel lama).

| Versi lama | Versi baru | Commit terakhir |
|---|---|---|
| 0.3.0-alpha.1 | 0.1.1-alpha | `0a2c4ed` |
| 0.3.0-alpha.2 | 0.2.1-alpha | `777e181` |
| 0.3.0-alpha.3 | 0.3.0-alpha | `1b880fa` |
| 0.4.0-alpha.1 | 0.6.2-alpha | `66e9cb6` |
| 0.4.0-alpha.2 | 0.10.1-alpha | `286471a` |
| 0.5.0-alpha.1 | 0.11.3-alpha | `5d3fb2d` |
| 0.5.0-alpha.2 | 0.12.1-alpha | `462ecdf` |

## Daftar versi

| Versi | Tanggal | Tipe | Commit |
|---|---|---|---|
| 0.41.0-alpha | 2026-12-31 | Fitur | `(0.41.0-alpha)` |
| 0.40.21-alpha | 2026-12-24 | Dokumen | `(0.40.21-alpha)` |
| 0.40.20-alpha | 2026-12-24 | Perbaikan | `(0.40.20-alpha)` |
| 0.40.19-alpha | 2026-12-24 | Perbaikan | `(0.40.19-alpha)` |
| 0.40.18-alpha | 2026-12-24 | Perbaikan | `(0.40.18-alpha)` |
| 0.40.17-alpha | 2026-12-22 | Perbaikan | `(0.40.17-alpha)` |
| 0.40.16-alpha | 2026-12-21 | Perbaikan | `(0.40.16-alpha)` |
| 0.40.15-alpha | 2026-12-21 | Perbaikan | `(0.40.15-alpha)` |
| 0.40.14-alpha | 2026-12-21 | Perbaikan | `(0.40.14-alpha)` |
| 0.40.13-alpha | 2026-12-21 | Perbaikan | `(0.40.13-alpha)` |
| 0.40.12-alpha | 2026-12-21 | Perbaikan | `(0.40.12-alpha)` |
| 0.40.11-alpha | 2026-12-21 | Perbaikan | `(0.40.11-alpha)` |
| 0.40.10-alpha | 2026-12-21 | Fitur | `(0.40.10-alpha)` |
| 0.40.9-alpha | 2026-12-21 | Dokumen | `(0.40.9-alpha)` |
| 0.40.8-alpha | 2026-12-21 | Perbaikan | `(0.40.8-alpha)` |
| 0.40.7-alpha | 2026-12-21 | Fitur | `(0.40.7-alpha)` |
| 0.40.6-alpha | 2026-12-21 | Perbaikan | `(0.40.6-alpha)` |
| 0.40.5-alpha | 2026-12-21 | Perbaikan | `(0.40.5-alpha)` |
| 0.40.4-alpha | 2026-12-20 | Perbaikan | `(0.40.4-alpha)` |
| 0.40.3-alpha | 2026-12-20 | Perbaikan | `(0.40.3-alpha)` |
| 0.40.2-alpha | 2026-12-20 | Perbaikan | `(0.40.2-alpha)` |
| 0.40.1-alpha | 2026-12-20 | Perbaikan | `(0.40.1-alpha)` |
| 0.40.0-alpha | 2026-12-20 | Fitur | `(0.40.0-alpha)` |
| 0.39.1-alpha | 2026-12-17 | Dokumen | `(0.39.1-alpha)` |
| 0.39.0-alpha | 2026-12-16 | Fitur | `(0.39.0-alpha)` |
| 0.38.0-alpha | 2026-12-15 | Fitur | `(0.38.0-alpha)` |
| 0.37.0-alpha | 2026-12-15 | Fitur | `(0.37.0-alpha)` |
| 0.36.1-alpha | 2026-12-14 | Dokumen | `(0.36.1-alpha)` |
| 0.36.0-alpha | 2026-12-10 | Perbaikan | `(0.36.0-alpha)` |
| 0.35.0-alpha | 2026-12-09 | Fitur | `(0.35.0-alpha)` |
| 0.34.0-alpha | 2026-12-09 | Perbaikan | `(0.34.0-alpha)` |
| 0.33.0-alpha | 2026-12-02 | Fitur | `(0.33.0-alpha)` |
| 0.32.2-alpha | 2026-12-02 | Dokumen | `(0.32.2-alpha)` |
| 0.32.1-alpha | 2026-11-26 | Dokumen | `(0.32.1-alpha)` |
| 0.32.0-alpha | 2026-11-26 | Fitur | `(0.32.0-alpha)` |
| 0.31.0-alpha | 2026-11-26 | Fitur | `(0.31.0-alpha)` |
| 0.30.3-alpha | 2026-11-26 | Dokumen | `(0.30.3-alpha)` |
| 0.30.2-alpha | 2026-11-26 | Dokumen | `(0.30.2-alpha)` |
| 0.30.1-alpha | 2026-11-25 | Dokumen | `(0.30.1-alpha)` |
| 0.30.0-alpha | 2026-11-25 | Fitur | `(0.30.0-alpha)` |
| 0.29.6-alpha | 2026-11-25 | Perbaikan | `(0.29.6-alpha)` |
| 0.29.5-alpha | 2026-11-25 | Dokumen | `(0.29.5-alpha)` |
| 0.29.4-alpha | 2026-11-25 | Dokumen | `(0.29.4-alpha)` |
| 0.29.1-alpha | 2026-11-19 | Perbaikan | `(0.29.1-alpha)` |
| 0.29.0-alpha | 2026-11-19 | Fitur | `(0.29.0-alpha)` |
| 0.28.1-alpha | 2026-11-19 | Fitur | `(0.28.1-alpha)` |
| 0.28.0-alpha | 2026-11-19 | Fitur | `(0.28.0-alpha)` |
| 0.27.0-alpha | 2026-11-19 | Fitur | `(0.27.0-alpha)` |
| 0.26.0-alpha | 2026-11-18 | Fitur | `(0.26.0-alpha)` |
| 0.25.0-alpha | 2026-11-18 | Fitur | `(0.25.0-alpha)` |
| 0.24.1-alpha | 2026-11-17 | Dokumen | `(0.24.1-alpha)` |
| 0.24.0-alpha | 2026-11-17 | Fitur | `(0.24.0-alpha)` |
| 0.23.1-alpha | 2026-11-17 | Dokumen | `(0.23.1-alpha)` |
| 0.23.0-alpha | 2026-11-17 | Dokumen | `(0.23.0-alpha)` |
| 0.22.0-alpha | 2026-11-16 | Fitur | `(0.22.0-alpha)` |
| 0.21.0-alpha | 2026-11-16 | Fitur | `(0.21.0-alpha)` |
| 0.19.1-alpha | 2026-11-16 | Dokumen | `(0.19.1-alpha)` |
| 0.19.0-alpha | 2026-11-16 | Fitur | `(0.19.0-alpha)` |
| 0.18.2-alpha | 2026-11-16 | Perbaikan | `(0.18.2-alpha)` |
| 0.18.1-alpha | 2026-11-15 | Perbaikan | `(0.18.1-alpha)` |
| 0.18.0-alpha | 2026-11-15 | Fitur | `(0.18.0-alpha)` |
| 0.17.1-alpha | 2026-11-15 | Dokumen | `(0.17.1-alpha)` |
| 0.17.0-alpha | 2026-11-15 | Fitur | `(0.17.0-alpha)` |
| 0.16.1-alpha | 2026-11-15 | Perbaikan | `(0.16.1-alpha)` |
| 0.16.0-alpha | 2026-11-15 | Fitur | `(0.16.0-alpha)` |
| 0.15.8-alpha | 2026-11-15 | Perbaikan | `(0.15.8-alpha)` |
| 0.15.7-alpha | 2026-11-15 | Perbaikan | `(0.15.7-alpha)` |
| 0.15.6-alpha | 2026-11-14 | Perbaikan | `(0.15.6-alpha)` |
| 0.15.5-alpha | 2026-11-14 | Perbaikan | `(0.15.5-alpha)` |
| 0.15.4-alpha | 2026-11-13 | Perbaikan | `(0.15.4-alpha)` |
| 0.15.3-alpha | 2026-11-12 | Perbaikan | `(0.15.3-alpha)` |
| 0.15.2-alpha | 2026-11-12 | Dokumen | `(0.15.2-alpha)` |
| 0.15.1-alpha | 2026-11-12 | Tes | `(0.15.1-alpha)` |
| 0.15.0-alpha | 2026-11-12 | Fitur | `(0.15.0-alpha)` |
| 0.14.3-alpha | 2026-11-12 | Perbaikan | `(0.14.3-alpha)` |
| 0.14.2-alpha | 2026-11-12 | Perbaikan | `(0.14.2-alpha)` |
| 0.14.1-alpha | 2026-11-12 | Tes | `(0.14.1-alpha)` |
| 0.14.0-alpha | 2026-11-12 | Fitur | `(0.14.0-alpha)` |
| 0.13.0-alpha | 2026-11-12 | Fitur | `(0.13.0-alpha)` |
| 0.12.9-alpha | 2026-11-12 | Perbaikan | `(0.12.9-alpha)` |
| 0.12.8-alpha | 2026-11-12 | Perbaikan | `(0.12.8-alpha)` |
| 0.12.7-alpha | 2026-11-12 | Perbaikan | `(0.12.7-alpha)` |
| 0.12.6-alpha | 2026-11-12 | Dokumen | `(0.12.6-alpha)` |
| 0.12.5-alpha | 2026-11-12 | Dokumen | `(0.12.5-alpha)` |
| 0.12.4-alpha | 2026-11-12 | Dokumen | `(0.12.4-alpha)` |
| 0.12.3-alpha | 2026-11-12 | Dokumen | `(0.12.3-alpha)` |
| 0.12.2-alpha | 2026-11-12 | Dokumen | `385715b` |
| 0.12.1-alpha | 2026-11-12 | Tes | `462ecdf` |
| 0.12.0-alpha | 2026-11-12 | Fitur | `a8e913e` |
| 0.11.15-alpha | 2026-11-12 | Perbaikan | `d121628` |
| 0.11.14-alpha | 2026-11-12 | Dokumen | `003e4a2` |
| 0.11.13-alpha | 2026-11-12 | Dokumen | `b2eafd7` |
| 0.11.12-alpha | 2026-11-12 | Perbaikan | `2e4dff7` |
| 0.11.11-alpha | 2026-11-12 | Dokumen | `083b2f5` |
| 0.11.10-alpha | 2026-11-12 | Dokumen | `8458ead` |
| 0.11.9-alpha | 2026-11-12 | Tes | `b27490c` |
| 0.11.8-alpha | 2026-11-12 | Dokumen | `62870b5` |
| 0.11.7-alpha | 2026-11-12 | Perbaikan | `d278c5e` |
| 0.11.6-alpha | 2026-11-12 | Perbaikan | `6786b80` |
| 0.11.5-alpha | 2026-11-12 | Perbaikan | `ba5c895` |
| 0.11.4-alpha | 2026-11-12 | Dokumen | `bcb154a` |
| 0.11.3-alpha | 2026-11-12 | Perbaikan | `5d3fb2d` |
| 0.11.2-alpha | 2026-11-12 | Dokumen | `7ca3a2d` |
| 0.11.1-alpha | 2026-11-12 | Perbaikan | `7558c05` |
| 0.11.0-alpha | 2026-11-12 | Fitur | `c4d1988`, `d4a6497` |
| 0.10.2-alpha | 2026-11-12 | Dokumen | `9c87e0f` |
| 0.10.1-alpha | 2026-11-11 | Dokumen | `286471a` |
| 0.10.0-alpha | 2026-11-11 | Fitur | `af84c71` |
| 0.9.0-alpha | 2026-11-11 | Fitur | `308b125` |
| 0.8.0-alpha | 2026-11-11 | Fitur | `3d7ddab` |
| 0.7.1-alpha | 2026-11-11 | Tes | `47eadbb` |
| 0.7.0-alpha | 2026-11-11 | Fitur | `a4bf4e7` |
| 0.6.6-alpha | 2026-11-11 | Dokumen | `3f93fd6` |
| 0.6.5-alpha | 2026-11-11 | Dokumen | `0fa6b85` |
| 0.6.4-alpha | 2026-11-11 | Dokumen | `108cb1a` |
| 0.6.3-alpha | 2026-11-11 | Dokumen | `b6b9374` |
| 0.6.2-alpha | 2026-11-11 | Tes | `66e9cb6` |
| 0.6.1-alpha | 2026-11-11 | Perbaikan | `f16b99a` |
| 0.6.0-alpha | 2026-11-11 | Fitur | `80cdba2` |
| 0.5.1-alpha | 2026-11-11 | Tes | `8d27afc` |
| 0.5.0-alpha | 2026-11-11 | Fitur | `408a180` |
| 0.4.3-alpha | 2026-11-11 | Tes | `c54082a` |
| 0.4.2-alpha | 2026-11-11 | Dokumen | `b015c94` |
| 0.4.1-alpha | 2026-11-11 | Perbaikan | `43e4cc3` |
| 0.4.0-alpha | 2026-11-11 | Fitur | `64c4160` (dengan WIP `f8afb71`, `9b80137`) |
| 0.3.0-alpha | 2026-11-09 | Fitur | `1b880fa` (dengan `9ba76d2`) |
| 0.2.1-alpha | 2026-11-09 | Perbaikan | `777e181` |
| 0.2.0-alpha | 2026-11-09 | Fitur | `dd46572` |
| 0.1.1-alpha | 2026-11-09 | Dokumen | `0a2c4ed` (dengan `05b3558`) |
| 0.1.0-alpha | 2026-11-09 | Fitur | `fe73df3` |

---

## 0.41.0-alpha — 2026-12-31 — Fitur

**Sumber:** Owner 2026-12-31 / batch revisi cam-pointer, gestur, level guide

**Perubahan:**
- Tambah mode cover cam vs pointer: /onboarding/cam, /onboarding/point, layar mode, gate, dan kartu kamera polos untuk pointer.
- Lengkapi UI gestur Style 2.0: NuiRing oranye kontras AA, tombol pointer ringkas, dots progres, bubble dialog, dan kontrol kamera.
- Tambah koreografi guide Momo di /levels, multi-select reposition, hover-drag placement, dan integrasi runtime.
- Perbaiki invariant solvabilitas Level 2, policy OOV partner, guard bypass rute production, dan fixture test.
- Hijaukan seluruh legacy test: 219 file / 1843 pass, 1 skip arsip ONNX; typecheck 0.

**Commit:** commit berjudul `(0.41.0-alpha)`

**Bukti:** npx tsc --noEmit exit 0; vitest 219 files pass / 1843 passed, 1 skipped; live Chromium cover cam+pointer, book curl, levels, canvas verified

---

## 0.40.21-alpha — 2026-12-24 — Dokumen

**Sumber:** Can 2026-12-24

**Perubahan:**
- Ganti istilah Owner menjadi Can pada docs/design/MOMO.md bagian 14.2.
- Perbaiki komentar referensi bubble di frontend/implementation/app/styles/momo.css ke MOMO.md bagian 14.

**Commit:** commit berjudul `(0.40.21-alpha)`

**Bukti:** guard tests momo-style-2 + style-2-guard; bump_version --check ok; perubahan teks dokumentasi dan komentar CSS saja

---

## 0.40.20-alpha — 2026-12-24 — Perbaikan

**Sumber:** Patch bubble-momo.zip / Can 2026-12-24

**Perubahan:**
- Samakan gaya semua bubble Momo (cover, kartu kamera, bubble bersama, tutorial) ke gradasi hijau, garis tipis, dan kata penting teks oranye tanpa blok latar menggunakan token --momo-bubble-* di app/styles/momo.css.
- Perbarui docs/design/MOMO.md (koreksi fakta dan bagian 14 bubble) dan docs/design/VISUAL-STYLE.md (cakupan seluruh game).

**Commit:** commit berjudul `(0.40.20-alpha)`

**Bukti:** typecheck PASS; lint PASS (7 pre-existing no-img-element warnings); vitest 1707 pass / 85 fail (identical failing names vs 634a66f8); guard tests 12/12 pass; build PASS; Playwright screenshots 7 views verified; e2e & physical webcam NOT_TESTED

---

## 0.40.19-alpha — 2026-12-24 — Perbaikan

**Sumber:** Can 2026-12-24 / Arsitektur target docs, karantina docs/history, Style 2.0 penuh (M-053; D-20261224-01/-02)

**Perubahan:**
- Arsitektur target docs, hapus permanen DESIGN.md, karantina arsip docs/history/, pangkas router AGENTS.md & tata contexts/dias/AGENTS.md (0 ubah arsitektur/kode Dias), terminologi Can/Can dan Dias, kunci D-20261224-01/-02 & M-053, bersihkan sisa gaya lama CSS + tambah style-2-guard.test.ts

**Commit:** commit berjudul `(0.40.19-alpha)`

**Bukti:** verify_agent_bootstrap.py OK (23 paths, 7 rules); 0 broken links & 0 active DESIGN.md links; typecheck 0 error; Vitest 11/12 (75/77) + 30/31 nui-lab (326/328) dengan style-2-guard.test.ts 5/5 & momo-style-2.test.ts 4/4 PASS (kegagalan baseline pra-ada: i2-integration L105/L203 & monui7-yolo ONNX opsional); next build 29/29; eslint guard test 0 warning; 6 screenshot headless Chrome diverifikasi; security-guidance 0 temuan; webcam fisik & tablet SMP NOT_TESTED

---

## 0.40.18-alpha — 2026-12-24 — Perbaikan

**Sumber:** Owner 2026-12-24 / paket sketchbook-style-2 (momo-style-2.patch)

**Perubahan:**
- Pasang momo-style-2.patch: tampilan Momo tanpa outline (warna ditanam di SVG momo-engine.ts dan DreamLoader.tsx, hapus tinta #2E0D06/#380C02), pisahkan app/styles/momo-character.css sebagai pemilik tunggal filter/bayangan Momo, ganti .r83-momo -> .s2-momo di sumber dan tes, tambah guard test tests/features/shared/momo-style-2.test.ts.
- Tambah acuan tunggal docs/design/VISUAL-STYLE.md dan docs/design/MOMO.md lalu silang-rujuk di AGENTS.md, contexts/can/AGENTS.md, frontend/implementation/AGENTS.md, frontend/implementation/DESIGN.md, ARCHITECTURE_ACTUAL.md, README.md, NOW.md, contexts/can/NOW.md, dan contexts/can/SESSION_HANDOFF.md.

**Commit:** commit berjudul `(0.40.18-alpha)`

**Bukti:** typecheck 0 error; vitest 4/4 suite (25/25 tes: momo-style-2, paper-overlay, hand-reacquire-alert, ending-screen); next build 29/29 (NEXT_PUBLIC_TEST_HOOKS=0); full suite, e2e/, dan kamera fisik NOT_TESTED

---

## 0.40.17-alpha — 2026-12-22 — Perbaikan

**Sumber:** can

**Perubahan:**
- 13 revisi review video CAN (morph DreamLoader ke kiri, /onboarding default, ikon CTA per aksi, anti-teleport/jitter transisi, posisi Momo & tombol kanvas, hide stroke di balik GuessPanel, awan WebP transisi & speed, demo drag Level 1, fix opacity tombol mouse, optimasi FPS gameplay, visual translusen objek neutral)

**Commit:** commit berjudul `(0.40.17-alpha)`

**Bukti:** tsc 0 error, Vitest cover/canvas/level-select/world/shared/camera-excl lulus, next build 29/29 (/onboarding)

---

## 0.40.16-alpha — 2026-12-21 — Perbaikan

**Sumber:** Owner 2026-12-21 / Thinman 1:1 Canonical Animation Fix

**Perubahan:**
- thinman.css: tambah flex: none (fix lebar gepeng 17px ke 43px), samakan tinggi kanonik 230px agar bayangan menempel kaki, hapus override CSS .facing .face non-kanonik, dan samakan highlight #ffffff pada .is-alive.
- thinman-controller.ts, integrated-scene.ts, WorldVectorLayer.tsx, WorldIntroOverlay.tsx, ThinmanArt.tsx, PageEdgeWalkers.tsx: selaraskan 1:1 timeline locomotion/jump/fall, ground state non-gameplay, skala 230px intro-gameplay, default facing walk/run, dan ganti loop 2-frame PageEdgeWalkers dengan ThinmanArt GSAP.

**Commit:** commit berjudul `(0.40.16-alpha)`

**Bukti:** npm run typecheck 0 error; Vitest 10/10 suite (51/51 tes lulus); NEXT_PUBLIC_TEST_HOOKS=0 npm run build 28/28; Chrome Playwright reducedMotion:reduce lulus (PLACE_IDLE/PLAY_IDLE w:43 h:70, PLAY_WALK_R1, PLAY_JUMP_R, PLAY_WALK_L)

---

## 0.40.15-alpha — 2026-12-21 — Perbaikan

**Sumber:** ujang-monorepo

**Perubahan:**
- Remove-reducedMotion-freeze-on-Thinman-locomotion_smooth-walk-jump-transitions_LAND-hysteresis

**Commit:** commit berjudul `(0.40.15-alpha)`

**Bukti:** Chrome-E2E-reducedMotion-PASS_typecheck-0_next-build-28-28

---

## 0.40.14-alpha — 2026-12-21 — Perbaikan

**Sumber:** ujang-monorepo

**Perubahan:**
- Thinman-1to1-walk-rig-and-proportion-parity_Momo-drop-shadow_pure-mouse-drag-drop

**Commit:** commit berjudul `(0.40.14-alpha)`

**Bukti:** Chrome-E2E-PASS_typecheck-0_vitest-16-16_next-build-28-28

---

## 0.40.13-alpha — 2026-12-21 — Perbaikan

**Sumber:** CAN

**Perubahan:**
- Perbaiki StrictMode canvas-controller agar gambar & penghapus 100% jalan di mode mouse murni
- Bersihkan UI gestur NUI (kursor tangan, badge, HandLegend, cincin cubit) di mode mouse/non-kamera
- Arahkan akhir onboarding/cover ke /levels tanpa layar nimpa di /load
- Ganti Thinman SVG 0.36 di gameplay WorldVectorLayer ke ThinmanRig dual-style (sketch/alive) dan pijakkan kaki Thinman plek di rumput
- Aktifkan drift awan halus tanpa reset ResizeObserver dan tingkatkan aset stage/awan/parasut ke WebP Full HD (1920x1080)

**Commit:** commit berjudul `(0.40.13-alpha)`

**Bukti:** BUILD_AND_TEST

---

## 0.40.12-alpha — 2026-12-21 — Perbaikan

**Sumber:** CAN

**Perubahan:**
- Perbaiki app/globals.css: hapus deklarasi @layer sebelum @import dan sintaks layer() agar Next.js 14 mem-bundle semua 6 stylesheet Style 2.0 (fonts, tokens, surfaces, nui, momo, thinman) tanpa fallback ke HTML polos

**Commit:** commit berjudul `(0.40.12-alpha)`

**Bukti:** BUILD_AND_TEST

---

## 0.40.11-alpha — 2026-12-21 — Perbaikan

**Sumber:** CAN

**Perubahan:**
- Verifikasi typecheck, Vitest, dan Next.js static export build di Windows; lengkapi hook toolGuide di CanvasScreen, pertahankan alert kamera terputus di #cam-pip, dan selaraskan assertion non-cam mode

**Commit:** commit berjudul `(0.40.11-alpha)`

**Bukti:** BUILD_AND_TEST

---

## 0.40.10-alpha — 2026-12-21 — Fitur

**Sumber:** CAN

**Perubahan:**
- Panduan interaktif Momo untuk semua alat di Level 1 Canvas & penyempurnaan story Level 1-3 (kartu tutorial tetap disimpan)

**Commit:** commit berjudul `(0.40.10-alpha)`

**Bukti:** STATIC_ONLY

---

## 0.40.9-alpha — 2026-12-21 — Dokumen

**Sumber:** CAN

**Perubahan:**
- Sinkronisasi ARCHITECTURE_ACTUAL.md, README.md, & AGENTS.md ke arsitektur 0.40.9-alpha

**Commit:** commit berjudul `(0.40.9-alpha)`

**Bukti:** STATIC_ONLY

---

## 0.40.8-alpha — 2026-12-21 — Perbaikan

**Sumber:** CAN

**Perubahan:**
- Promosi NUI runtime ke src/nui/runtime, konsolidasi folder fitur, & hapus duplikat vitest.config.mts

**Commit:** commit berjudul `(0.40.8-alpha)`

**Bukti:** STATIC_ONLY

---

## 0.40.7-alpha — 2026-12-21 — Fitur

**Sumber:** CAN

**Perubahan:**
- Integrasi Thinman Dual-Version (Sketchbook & Alive) pure HTML/CSS + GSAP & CSS Cascade Layers (@layer)

**Commit:** commit berjudul `(0.40.7-alpha)`

**Bukti:** STATIC_ONLY

---

## 0.40.6-alpha — 2026-12-21 — Perbaikan

**Sumber:** CAN

**Perubahan:**
- Hapus 327 file Tier 1 tak terpakai (~369,5 MB): evidence/video lama, log E2E lokal, dump telemetri, skrip scratch hardcode sandbox lama, dead code temporal-filter.ts (+ testnya), dan .gitkeep di frontend/implementation.

**Commit:** commit berjudul `(0.40.6-alpha)`

**Bukti:** STATIC_ONLY

---

## 0.40.5-alpha — 2026-12-21 — Perbaikan

**Sumber:** CAN

**Perubahan:**
- Restrukturisasi penuh src/components/nui-lab/ menjadi subfolder domain rapi (core/, gesture/ menggantikan r19/, bench/panels/, bench/worker/, bench/vision/, bench/tracking/, bench/storage/, tasks/) dengan pembaruan otomatis seluruh 55 file import & 0 broken import/URL.

**Commit:** commit berjudul `(0.40.5-alpha)`

**Bukti:** STATIC_ONLY

---

## 0.40.4-alpha — 2026-12-20 — Perbaikan

**Sumber:** CAN

**Perubahan:**
- Standardisasi penuh sisa penamaan CSS & modul implementation: app/styles/fonts.css..momo.css (hapus prefix 200-style2-*), hand-detector-bridge, hand-worker-warmup, useFlow, serta seluruh modul bench/ & r19/ (kebab-case murni) dengan verifikasi 0 broken import CSS/TS/Worker/aset.

**Commit:** commit berjudul `(0.40.4-alpha)`

**Bukti:** STATIC_ONLY

---

## 0.40.3-alpha — 2026-12-20 — Perbaikan

**Sumber:** CAN

**Perubahan:**
- Modularisasi & standardisasi penamaan folder implementation: ganti prefix internal R83/hf3 ke nama domain (SketchbookShell, CameraDock, routes, useAppState, useCameraLifecycle, camera-monitor, SpeechBubble, SkipBar, HandReacquireAlert), ekstrak SketchbookCloudsLayer, sketchbook-smoke-engine, hero-side-renderer, & pond-fx-canvas, bersihkan export usang di ending/index.ts dan backup WebP tak terpakai.

**Commit:** commit berjudul `(0.40.3-alpha)`

**Bukti:** STATIC_ONLY

---

## 0.40.2-alpha — 2026-12-20 — Perbaikan

**Sumber:** CAN

**Perubahan:**
- Audit modern-web-guidance & security-guidance: ganti innerHTML SVG di pond-timeline dengan DOMParser+replaceChildren, tambah width/height/decoding/fetchPriority di semua WebP stage & ending, hapus aria-label div non-role + fix pauseRef awan, tambah aktivasi keyboard NuiRing non-cam, dan tambah CSS containment pada layer stage/asap.

**Commit:** commit berjudul `(0.40.2-alpha)`

**Bukti:** STATIC_ONLY

---

## 0.40.1-alpha — 2026-12-20 — Perbaikan

**Sumber:** CAN / Non-Cam UX & Prototype Color Parity (feat/sketchbook-stages-v2)

**Perubahan:**
- Mode non-cam: menyembunyikan total #cam-pip (termasuk PipHand) di pojok kiri bawah saat kamera mati (R83SketchbookShell.tsx) serta menyembunyikan #hand-legend gestur kiri bawah (HandLegend.tsx).
- Mode non-cam: kursor native mouse selalu tampil (cursor: none hanya berlaku pada html.hand-live di 203-style2-nui.css), bebas klik langsung di semua tombol & NuiRing tanpa paksa cubit-tahan (nui-controller.ts, NuiRing.tsx).
- Paritas warna prototype: menyamakan fill Thinman Alive V2 di ending.css ke #fffaf0.

**Commit:** commit berjudul `(0.40.1-alpha)`

**Bukti:** STATIC_ONLY (audit diff, import, CSS single-owner, bump_version --check ok; build/vitest belum dijalankan sesuai instruksi Owner)

---

## 0.40.0-alpha — 2026-12-20 — Fitur

**Sumber:** CAN / Style 2.0 Sketchbook Stages V2 (branch feat/sketchbook-stages-v2 dari ujang-monorepo 0d1c820)

**Perubahan:**
- Fase 1: Menambahkan 11 aset WebP cutout Style 2.0 (stage 1-3, awan 1-4, parasut, danau final + masker air depan) ke public/assets/stages/, membangun SketchbookStageLayer.tsx dan SketchbookSmokeCanvas.tsx, serta menggantikan StageArtwork di WorldScreen dan WorldIntroOverlay.
- Fase 2: Menyelaraskan hitbox platform, duri, spawn, dan goal di stage-geometry.ts (800x450 16:9) tepat pada kontur piksel WebP Stage 1-3 serta memperbarui stage-geometry.test.ts, solid-building-sides.test.ts, creation-rotation.test.ts, level2-footprint.test.ts, dan e2e/lib/level-plans.json.
- Fase 3: Menambahkan pita asap arang ringan di sisi kiri CanvasScreen.tsx pada Level 3 (mode='canvas', >80% area gambar tetap bersih).
- Fase 4: Meng-upgrade Ending Danau Sketchbook (CenterArt.tsx, ParachuteScene.tsx, PondScene.tsx, pond-timeline.ts, usePondWalkerLoop.ts, ending.css) dengan masker air depan, ombak gambar tangan, FX cipratan/riak/gelembung/cahaya biru-oranye, serta transformasi Thinman V1 Sketchbook -> V2 Alive putih gaya Momo.

**Commit:** commit berjudul `(0.40.0-alpha)`

**Bukti:** STATIC_ONLY (audit aset 11/11 WebP, import TS/TSX, CSS scoping Style 2.0, verifikasi optik overlay hitbox Stage 1-3, simulasi kinematik 50Hz level-plans.json lulus; build/vitest/playwright belum dijalankan sesuai instruksi Owner)

---

## 0.39.1-alpha — 2026-12-17 — Dokumen

**Sumber:** Owner: sinkronisasi dokumentasi aktif Sketchbook Style 2.0, branch exp/style-2-on-0.39

**Perubahan:**
- Selaraskan baseline dokumentasi aktif ke Style 2.0 dan 0.39.1-alpha; rekonsiliasi CHANGELOG, README, konteks CAN, panduan arsitektur/desain/run, serta checkpoint tanpa mengubah arsip atau keputusan produk.

**Commit:** commit berjudul `(0.39.1-alpha)`

**Bukti:** HEAD e784c36 (Style 2.0); pemeriksaan dokumentasi aktif + scripts/bump_version.py --check sebelum perubahan; tidak ada tes aplikasi dijalankan untuk dokumentasi ini

---

## 0.39.0-alpha — 2026-12-16 — Fitur

**Sumber:** Riset Psikologi UX SMP 2024-2026 / Owner 2026-12-16

**Perubahan:**
- Gerbang kamera dan kartu kamera menyediakan pilihan Kamera 1-langkah (startCameraDirect) dan Mouse/Sentuh setara sejak awal (sekaligus membersihkan r83_cam_wanted agar kamera tidak auto-reconnect).
- Alur default melewati 3 kartu tutorial langsung ke Level 1 semi-tutorial (rute /onboarding/card tetap tersedia sebagai tombol opsional data-nui-off di Pilih Level).
- Seluruh durasi hold NUI (termasuk lokasi hardcoded) dan jeda tersembunyi (introDrawLocked, PostPlaceGate, useIntroTimeline) dipangkas, serta pesan gagal/rekap ditambah refleksi metakognitif HITL bebas kata penilaian.
- 26 ikon UI umum di owner-icons.data.ts diperbarui memakai path statis bergaya sketchbook (oreo-design/doodle-icons MIT) dengan tetap menjaga 9 ikon gestur NUI (6 aksen #E86435) dan seluruh invarian 48x48.

**Commit:** commit berjudul `(0.39.0-alpha)`

**Bukti:** tsc --noEmit 0 error, next lint 0 warning, Vitest 51/51 suite (341/341 tes lulus termasuk owner-icons.test.ts 6/6, cover, classroom-join, tutorial, level-select, world, ending, NUI core)

---

## 0.38.0-alpha — 2026-12-15 — Fitur

**Sumber:** Revisi Owner rev-from0.37.0.pdf, rev-from0.38.0.pdf, & penyelarasan final kartu Paket 5, /levels, aset vektor 0.36, & drag placement

**Perubahan:**
- Rekonsiliasi narasi Momo end-to-end tanpa kenalan dua kali, persistensi r83_student_name di sessionStorage, WorldIntroOverlay 3 beat, dan nol tanda kurung ().
- Kartu tutorial (/onboarding/card): dock bawah & animasi 3D flip/buka-tutup mempertahankan size potret oranye lama (46x57); saat terbuka kartu duduk presisi di tengah memakai visual wireframe Paket 5 (header hijau tipis judul kiri + 3 bar step kanan, badan dot-grid penuh tanpa tombol pil web, tekstur kertas & ikon asli 0.36, Kartu 2 Thinman statis + 20 benda inline dot + strip Hiasan, Kartu 3 lengkap 5 ikon alat SVG asli), Momo terbang interaktif multi-sisi mengikuti progres/lompatan Thinman & alat yang dipilih, dan ring confirm cubit 0.37.0 menyatu langsung di dalam bubble Momo.
- Transisi /levels -> /level1..3: lembaran kertas dot-grid .bm-sheet penuh terangkat mulus melewati ring spiral (yPercent -102, bayangan tepi bawah realistis) tanpa perspektif trapesium miring; responsif Desktop & Tablet (768px-2560px, 0.391:1, ground /level1 & /level3 mepet tepi layar).
- Kualitas aset tinggi (0.36) & drag placement halus: tambah WorldVectorLayer.tsx (Thinman 16 keyframe character-a-svg.ts, kreasi siswa generateSketchSvg, & pill label 100% vektor SVG tajam anti-burik di atas physics KAPLAY), cache committedBoxes/JSON di integrated-scene.ts & telemetry.ts, drag zero-reflow translate3d + cache surfaceRect di Placement.tsx, serta promosi GPU svg.art-svg anti-repaint feTurbulence.
- /canvas1..3 & HITL: kunci pensil/kursor selama instruksi awal Momo (1350 ms), fix permanen opacity bubble Momo (opacity 1), Top-3 GuessPanel bebas tabrak .r83-hint, dan optimasi compositor PERF-1..PERF-5 + momo-safe-flight.ts.

**Commit:** commit berjudul `(0.38.0-alpha)`

**Bukti:** bump_version.py --check OK (0.38.0-alpha), tsc 0 error, next lint 0 warning, Vitest R8.3 & runtime 27/27 (184/184), next build 28/28 (partner), & live Chromium E2E https://dev.momominum.tech (0 console/page/HTTP error, real Dias POST /predict HTTP 200)

---

## 0.37.0-alpha — 2026-12-15 — Fitur

**Sumber:** M-051 / M-052 / R-BT1211 / D-20261211-01..-02

**Perubahan:**
- DreamLoader Opsi 2 sapaan non-Zzz dan reaksi 2400 ms; satu Momo top-center alert; CanvasCursor adaptif cermin tanpa multi drop-shadow.
- Toolbar kanan 5-band snap lock (magnet 44 px, tahan overshoot, 220 ms, right 26 px), badge pinch .nui-badge ditempatkan di kiri luar pil tools agar tidak menumpuk kursor/ikon alat, dan lepaskan cubit lebih cepat (35 ms / cooldown 80 ms, filter 1-euro ringan).
- Kamera auto-reconnect lintas tutup-buka tab (session+localStorage, track ended liveness, pageshow/visibilitychange, alert #cam-pip).
- Saran gambar tiap level diubah ke laci krem horizontal menempel di bawah bubble Momo (tanpa kotak tombol per item), 3 kartu tutorial tetap berformat brosur bifold asli (proporsi & flip utuh) dengan daun kiri hanya langkah + headline + ring CTA (tanpa paragraf penjelasan/kotak teks), dan Momo aktif terbang bebas lintas target + bereaksi live saat jalan/lompat/pilih alat (Kartu 3 wajib 4 alat, Maju opsional).
- World D-pad Kiri/Kanan/Lompat (Opsi 1), joystick cubit lebih ringan (Opsi 2 + flick cegah double tap), dan detektor stuck 3,5 detik.

**Commit:** commit berjudul `(0.37.0-alpha)`

**Bukti:** bump_version --check OK (0.37.0-alpha), typecheck OK, lint 0, vitest 17/17 (121/121), next build 28/28 (partner), Chromium E2E live https://dev.momominum.tech (webcam/tablet fisik NOT_TESTED)

---

## 0.36.1-alpha — 2026-12-14 — Dokumen

**Sumber:** M-050 / Blackbox Testing & Bimbingan Prof (2026-12-11); D-20261211-01..-03 (Belum dikunci)

**Perubahan:**
- Arsipkan rekap masalah P0/P1/P2, catatan penjagaan 0.36.0-alpha Dias, dan transkrip verbatim testing/bimbingan Prof (2026-12-11) di contexts/can/meetings/blackbox-testing-2026-12-11/.
- Tambah usulan D-20261211-01 s.d. -03 (Belum dikunci) di contexts/can/DECISIONS.md, checklist R-BT1211 di REVISIONS.md, M-050 di OWNER_MANDATES.md, serta sinkronisasi NOW.md (root, CAN, DIAS) & SESSION_HANDOFF.md agar agen Can dan Dias paham tanpa mengubah kode terlebih dahulu.

**Commit:** commit berjudul `(0.36.1-alpha)`

**Bukti:** Arsip dokumen, DECISIONS/REVISIONS/NOW/OWNER_MANDATES, & versioning check (bump_version.py --check, verify_agent_bootstrap.py; kode app, build, & DEV tidak diubah)

---

## 0.36.0-alpha — 2026-12-10 — Perbaikan

**Sumber:** Dias 2026-12-10

**Perubahan:**
- Hand tracking: kursor global, garis lebih stabil, tangan tidak terkunci, cubit lebih peka; daftar benda pindah ke Kartu 2 (tutorial 3 kartu); lempar stiker lebih ringan (tekstur Thinman 3x, prefetch KAPLAY)

**Commit:** commit berjudul `(0.36.0-alpha)`

**Bukti:** tsc 0, lint bersih, build PASS, vitest 25 gagal = baseline; webcam NOT_TESTED

---

## 0.35.0-alpha — 2026-12-09 — Fitur

**Sumber:** Dias 2026-12-09

**Perubahan:**
- Tutorial game jadi 4 kartu: Kartu 3 'Apa yang bisa kamu gambar?' menampilkan 20 benda yang dikenal model per kelompok (aman/bahaya/hiasan). Butuh review Can (D-20261126-04 masih tiga kartu).

**Commit:** commit berjudul `(0.35.0-alpha)`

**Bukti:** typecheck+lint PASS; vitest tutorial 7/7; build PASS; 25 unit failures same as baseline; headless browser screenshot; E2E/webcam NOT_TESTED

---

## 0.34.0-alpha — 2026-12-09 — Perbaikan

**Sumber:** Owner 2026-12-09 (r8.3 single-source cleanup, balik posisi sampul, dan hapus alur nama sampul sesuai D-20261126-03)

**Perubahan:**
- Hapus sisa layar & CSS lama pra-r8.3 (NEXT_PUBLIC_UI_R83, LegacySketchbookApp, proto-html, aset momo lama) serta dead CSS nama/penggaris sampul agar r8.3 menjadi UI tunggal; balik posisi elemen sampul (gate hijau di kiri, kartu kamera oranye + Momo di kanan); dan hapus total fase SIAPA NAMAMU? / NameStep / stt-lab dari sampul sehingga setelah /onboarding/cam buku langsung menuju /onboarding/card (Tutorial 3 Kartu) sementara input nama tetap di DreamLoader (D-20261126-03).

**Commit:** commit berjudul `(0.34.0-alpha)`

**Bukti:** typecheck PASS (0 error); next lint PASS (0 warning); vitest subset cover+shared+nui-core+app 19/19 file (164/164 tes) PASS; NEXT_PUBLIC_TEST_HOOKS=0 next build 28/28 PASS; Edge headless /onboarding/cam ke /onboarding/card PASS; webcam fisik NOT_TESTED

---

## 0.33.0-alpha — 2026-12-02 — Fitur

**Sumber:** M-048 / R-SP-01, R-SP-03 / sidang progres 2026-12-02

**Perubahan:**
- NUI Lab: rute /nui-lab/tasks untuk uji tugas berperintah tiga tingkat interaksi dengan ground truth per percobaan, memakai MonuiHandDetector dan NuiEngine yang sama dengan game; ekspor CSV/JSON.
- scripts/benchmark/analyze_nui_tasks.py: tabel dan grafik tingkat keberhasilan untuk buku PA.

**Commit:** commit berjudul `(0.33.0-alpha)`

**Bukti:** tsc 0; lint 0; vitest nui-lab 327/328 (1 bawaan: ONNX tidak ada); py 2/2; build PASS; Chrome kamera palsu; webcam fisik NOT_TESTED

---

## 0.32.2-alpha — 2026-12-02 — Dokumen

**Sumber:** M-047 / sidang progres 2026-12-02

**Perubahan:**
- Arsip sidang progres: transkrip dan catatan revisi di contexts/can/meetings/sidang-progres/; tugas R-SP-01..06 di REVISIONS; mandat M-047.

**Commit:** commit berjudul `(0.32.2-alpha)`

**Bukti:** STATIC_ONLY (docs only)

---

## 0.32.1-alpha — 2026-11-26 — Dokumen

**Sumber:** Owner 2026-11-26 (versi dipecah per perubahan)

**Perubahan:**
- Keputusan D-20261126-01 (tampilan r8.3) dan D-20261126-02 (Lewati); dokumen CAN, README, arsitektur, dan panduan jalan diselaraskan.
- Seluruh isi workspace yang dilacak ikut dipublikasikan, termasuk log tes dan screenshot bukti.

**Commit:** commit berjudul `(0.32.1-alpha)`

**Bukti:** STATIC_ONLY; field versi konsisten.

---

## 0.32.0-alpha — 2026-11-26 — Fitur

**Sumber:** Owner 2026-11-26 (versi dipecah per perubahan)

**Perubahan:**
- UI r8.3 (migrasi sandbox) menjadi tampilan bawaan: nama panggilan, tanpa penggaris. Tampilan lama lewat NEXT_PUBLIC_UI_R83=0.
- Tombol Lewati mengikuti sandbox (satu tekanan satu adegan, termasuk kanvas) dan bisa dijalankan dengan Alt+Q; percobaan yang disentuh Lewati tidak dikirim ke server.
- npm run build:local untuk mencoba di laptop; perbaikan penutupan kartu tutorial.

**Commit:** commit berjudul `(0.32.0-alpha)`

**Bukti:** tsc 0; lint 0; vitest tanpa kegagalan baru (38 bawaan main); E2E r83-flow 42/42 (sebelum Alt+Q); telusur penuh hanya dengan Alt+Q sampai ending; cek data skip vs manual dengan model asli. Webcam fisik NOT_TESTED.

---

## 0.31.0-alpha — 2026-11-26 — Fitur

**Sumber:** Owner 2026-11-26 (versi dipecah per perubahan)

**Perubahan:**
- Backend: join kelas memakai nama panggilan (nomor opsional, client_id), aman untuk join serentak; role superadmin/admin menjadi admin/guru dengan backup otomatis dan backend/rollback_user_roles.py; penyesuaian muat model Keras.
- Saklar tombol Lewati: endpoint, tabel app_settings, halaman admin, scripts/skip_button.py, docs/SKIP_BUTTON.md, CORS PUT; kontrak API diselaraskan.
- 13 file penanda unduhan Windows (:Zone.Identifier) dihapus agar checkout di Windows berhasil.
- Diketahui: join bernomor dengan client_id yang sama membalas HTTP 500; tampilan r8.3 tidak mengirim nomor.

**Commit:** commit berjudul `(0.31.0-alpha)`

**Bukti:** Tes backend 21/21; API saklar 17/17; admin tsc dan build PASS. Perlu review Dias.

---

## 0.30.3-alpha — 2026-11-26 — Dokumen

**Sumber:** Dias 2026-11-26

**Perubahan:**
- Diagram: alur onboarding nyata (lambai tangan, nomor absen tanpa nama), Coba lagi + Lempar di Fase 2, 4 perilaku objek + penempatan + ending di Fase 3

**Commit:** commit berjudul `(0.30.3-alpha)`

**Bukti:** STATIC_ONLY; dicocokkan dengan kode main 8495201, dirender Playwright dan dicek visual

---

## 0.30.2-alpha — 2026-11-26 — Dokumen

**Sumber:** Dias 2026-11-26

**Perubahan:**
- Diagram Desain Sistem Global, Use Case, Userflow Fase 1-3 sesuai kode main (contexts/dias/design/system-diagrams/, sumber SVG + generator)

**Commit:** commit berjudul `(0.30.2-alpha)`

**Bukti:** STATIC_ONLY; diagram dirender dengan Playwright Chromium, dicek visual

---

## 0.30.1-alpha — 2026-11-25 — Dokumen

**Sumber:** Dias 2026-11-25

**Perubahan:**
- AGENTS.md: identitas commit git MuhammadDias (noreply), tanpa atribusi Claude di commit/PR

**Commit:** commit berjudul `(0.30.1-alpha)`

**Bukti:** docs-only; bump_version --check ok

---

## 0.30.0-alpha — 2026-11-25 — Fitur

**Sumber:** Dias 2026-11-25

**Perubahan:**
- AI_DIFFICULTY_ENABLED default 1 di kode (0 mematikan); SETUP.md tidak lagi menjalankan backend DEV dengan =0
- Admin: menu/judul 'Kesulitan AI' menjadi 'Level Kesulitan'; nama level 'Bab N' menjadi 'Level N' (level_id tetap)

**Commit:** commit berjudul `(0.30.0-alpha)`

**Bukti:** pytest tests/integration 21/21 (env kosong dan =1); admin tsc PASS; server DEV/deploy NOT_TESTED

---

## 0.29.6-alpha — 2026-11-25 — Perbaikan

**Sumber:** Owner: routing DEV dalam repo

**Perubahan:**
- Tambahkan Caddy DEV portabel sesuai route DEV aktif; dokumentasikan pemakaian dan batas STT.

**Commit:** commit berjudul `(0.29.6-alpha)`

**Bukti:** Caddy validate dan routing diuji lokal terisolasi

---

## 0.29.5-alpha — 2026-11-25 — Dokumen

**Sumber:** Owner: lengkapi setup clone main

**Perubahan:**
- Lengkapi prasyarat dan instalasi SETUP.md, luruskan lokasi model DEV.

**Commit:** commit berjudul `(0.29.5-alpha)`

**Bukti:** Python 3.12 install dan inferensi berhasil; npm ci dan build game/admin lulus; Caddy end-to-end belum diuji

---

## 0.29.4-alpha — 2026-11-25 — Dokumen

**Sumber:** Owner: sinkronisasi setup DEV dan monorepo

**Perubahan:**
- Perjelas model Dias, setup dan batas clone DEV di README.

**Commit:** commit berjudul `(0.29.4-alpha)`

**Bukti:** Backend integration 21 lulus; fixture 2 lulus; setup clone bersih belum diuji

---

## 0.29.1-alpha — 2026-11-19 — Perbaikan

**Sumber:** Instruksi Dias 2026-11-19: project harus berjalan; Can dan Dias menyetujui perubahan file kedua sisi; tulis dokumentasi perubahan dan langkah selanjutnya

**Perubahan:**
- classroom-e2e.mjs membandingkan label lewat label-map.ts; README root (env, tes, jalan lokal); UNRESOLVED catatan persetujuan; dokumen docs/migration/dias-94120d4/PERUBAHAN-DAN-LANGKAH-SELANJUTNYA.md

**Commit:** commit berjudul `(0.29.1-alpha)`

**Bukti:** E2E kelas penuh di browser (classroom-e2e.mjs) 19/19 REAL_MODEL dengan SEND_CONTEXT=1 dan AI_DIFFICULTY_ENABLED=1; backend pytest 21/21, verify_backend 20/20; game vitest penuh 2299 lulus / 22 gagal (8 file sama persis gagal di 68a7d9a, pra-migrasi); lint lulus; Docker/deploy/webcam NOT_TESTED

---

## 0.29.0-alpha — 2026-11-19 — Fitur

**Sumber:** Instruksi Dias 2026-11-19: Can dan Dias sepakat mengaktifkan tingkat kesulitan AI per level

**Perubahan:**
- Game mengirim levelId (NEXT_PUBLIC_PREDICTION_SEND_CONTEXT=1 di docker-compose.yml dan Dockerfile game); default level 0/40/70 aktif; CORS backend mengizinkan X-Contract-Version. DECISIONS.md tidak diubah.

**Commit:** commit berjudul `(0.29.0-alpha)`

**Bukti:** backend pytest tests/integration 21/21 (flag on/off); uvicorn: CORS preflight X-Contract-Version 200, body persis game untuk 3 level (nilai 0/40/70); game vitest tests/api+tests/prediction 164/164 dan next build 24/24 dengan SEND_CONTEXT=1; validator game menerima respons Bab 3. Docker/deploy/browser E2E NOT_TESTED

---

## 0.28.1-alpha — 2026-11-19 — Fitur

**Sumber:** Instruksi Dias 2026-11-19: 'kesulitan ai dinyalakan', dipilih 'backend saja dulu' (game/SEND_CONTEXT menunggu Can)

**Perubahan:**
- docker-compose.yml dan .env.example: AI_DIFFICULTY_ENABLED=1 untuk backend. /predict memakai jalur model mentah bila kesulitan efektif 0. Banner /admin/kesulitan menyatakan status aktif. Game tidak diubah.

**Commit:** commit berjudul `(0.28.1-alpha)`

**Bukti:** pytest tests/integration 20/20 dengan AI_DIFFICULTY_ENABLED kosong dan =1; uvicorn flag on: tanpa level / level mati = output model mentah, level 3 @70 menukar Top-1 (asli tetap rank 2); admin tsc+build

---

## 0.28.0-alpha — 2026-11-19 — Fitur

**Sumber:** Mandat Owner 2026-11-19: migrasi menyeluruh MuhammadDias/HITL@94120d4 ke monorepo (branch integration/dias-repo-migration-20261119, di-push ke main fast-forward atas instruksi Dias 2026-11-19)

**Perubahan:**
- Migrasi pekerjaan Dias v0.6-v0.8: script training 6 arsitektur + evaluasi/perbandingan, label model dari <model>.labels.json (fallback LEGACY_CATEGORIES), kesulitan AI per level (backend + halaman /admin/kesulitan) di balik flag AI_DIFFICULTY_ENABLED default mati, tes black-box, dokumen & bukti evaluasi Dias di contexts/dias, manifest per file docs/migration/dias-94120d4/

**Commit:** commit berjudul `(0.28.0-alpha)`

**Bukti:** pytest tests/integration 20/20; verify_backend.py 20/20 REAL_MODEL (model_4_mobilenetv2_best.keras); backend/tests/blackbox.py 10/10 via uvicorn lokal; frontend/admin tsc 0 + next build PASS; manifest 754/754 berstatus, 0 UNRESOLVED; frontend/implementation tidak diubah (NOT_TESTED)

---

## 0.27.0-alpha — 2026-11-19 — Fitur

**Sumber:** Owner 2026-11-19 R20 Fix + NUI Lab Physical Webcam Benchmark Recorder

**Perubahan:**
- Upgrade arsitektur recorder /nui-lab kompatibel dengan lab-recorder.ts menjadi sesi benchmark persisten IndexedDB multi-trial lintas /nui-lab, /nui-lab/gesture, /nui-lab/canvas, dan /nui-lab/diagnostics dengan gerbang consent eksplisit, recovery sesi interrupted saat reload/crash, peringatan kuota + penghitung droppedRecords/storageFailures, dashboard perbandingan per konfigurasi, serta ekspor 1 klik JSON+CSV langsung dari browser.
- Integrasikan kandidat R20 C4 (73,275 B) dan R20 C7 distilled (73,138 B) beserta baseline R19 C0 (122,768 B) dengan verifikasi SHA-256 fail-closed, Web Worker MediaPipe HandLandmarker 100% CPU-only dengan WorkerOwnerGuard anti-bystander, dan preprocessing low-light adaptif A4v2 (chroma-preserving Reinhard + motion-gated EMA + separable median-5) khusus ruang lingkup NUI Lab.
- Gameplay siswa, storyline, alur HITL, backend logic, contracts, DECISIONS.md, dan SOUL.md tidak diubah (hanya sinkronisasi metadata versi monorepo 0.27.0-alpha via bump_version.py).

**Commit:** commit berjudul `(0.27.0-alpha)`

**Bukti:** vitest tests/nui-lab 210/210 (17 files), owner-build-manifest 4/4, tsc 0 errors, lint 0 new warnings, build 24/24 static pages, Playwright Chromium CPU-only static-export E2E PASS (60 FPS delta 0, 0 LongTasks, 0 droppedRecords, reloadRecoveryShowsInterrupted=true, export reanalysis ok=true), CDP cold NUI Lab 10.46 MiB PASS; physical webcam NOT_TESTED

---

## 0.26.0-alpha — 2026-11-18 — Fitur

**Sumber:** research-can/r19/candidates + research-can/r19/models/r19_model_mlp.json

**Perubahan:**
- Integrasi R19 G4 Hybrid (G1 Geometry + G3 MLP [82-96-48-3] + PistolVirtualKeyFSM) sebagai satu-satunya engine NUI Lab; hapus R18 UX3 dan toggle Baseline/R17/R18; fail-closed model load; lifecycle guards visibilitychange+track-ended; virtual keyboard diagnostik Left/Jump/Right

**Commit:** commit berjudul `(0.26.0-alpha)`

**Bukti:** tests/nui-lab 195/195 passed; next build 24/24 pages; tsc exit 0; lint exit 0

---

## 0.25.0-alpha — 2026-11-18 — Fitur

**Sumber:** instruksi CAN 2026-11-18, integrasi R18 UX3 ke route existing NUI Lab (PR #6)

**Perubahan:**
- Menambahkan mode eksperimen R18 UX3 dengan bobot MLP terlatih IPN HandS pada `/nui-lab/gesture` dan `/nui-lab/canvas`, memakai kamera dan hand lock existing; tidak ada route R18 baru.
- Mengintegrasikan kandidat UX3 feature tracker, klasifikasi, dan action guard ke `LabAnalyzer` serta antarmuka pengujian. Tidak mengubah gameplay siswa atau model MediaPipe.
- Memperbaiki union mode recorder agar mendukung `r18`, yang sebelumnya menyebabkan TypeScript typecheck gagal.

**Commit:** commit berjudul `(0.25.0-alpha)`

**Bukti:** KATA-TOOL Ujang: setelah perbaikan recorder lokal typecheck PASS, build PASS, lint PASS dengan satu warning, tes NUI 172 PASS dan tes model sintetis 1 PASS. Full Vitest belum selesai (timeout exit 124); pengujian inference browser, webcam fisik, dampak canvas, dan deployment masih NOT_TESTED. Perbaikan recorder kini dicatat ke branch PR; tidak ada verifikasi ulang runner oleh editor GitHub.

---

## 0.24.1-alpha — 2026-11-17 — Dokumen

**Sumber:** NUI-REVISION R17-01 REV4 10.6 deliverables / Owner 2026-11-17

**Perubahan:**
- docs/nui-rd: jalur fungsi dan beda PR #5, penilaian IPN HandS training+audit, provenance label, rekomendasi (a)(b)(c) terpisah.

**Commit:** commit berjudul `(0.24.1-alpha)`

**Bukti:** dokumen saja; gate kode tidak berubah dari 0.24.0-alpha (tsc 0, lint 0, build 0, vitest set gagal identik baseline)

---

## 0.24.0-alpha — 2026-11-17 — Fitur

**Sumber:** NUI-REVISION 0.23.0-alpha R17-01 REV4 / Owner 2026-11-17

**Perubahan:**
- NUI Lab: jempol dinilai di koordinat lateral terkoreksi aspek (four 84.4% -> 0.2% erase-eligible, three terbaca 3 jari 16.8% -> 98.3% pada landmark nyata); game tidak berubah.
- NUI Lab: gerbang pinch 0.30/0.42 pada geometri terkoreksi aspek, penghapus memotong segmen antar titik, status Hapus jujur, Undo/Redo lab lewat FSM geser (kandidat uji, bukan keputusan).
- NUI Lab: panel diagnostik R17 dan perekam angka landmark opt-in lokal (tanpa video, tanpa unggah). Perbaikan komparator hand-lock (TS2363).
- R&D: skrip RD-01..RD-05 di scripts/nui-rd, pilot classifier landmark (LR/MLP kecil) PROMISING hanya pada dataset, tidak dipasang; weights tidak di Git; IPN HandS landmark BLOCKED (Drive quota); docs/nui-rd.

**Commit:** commit berjudul `(0.24.0-alpha)`

**Bukti:** tsc 0, next lint 0, vitest 2261/2283 (22 gagal pra-ada, himpunan identik dengan baseline bersih), next build 0; DATASET HaGRIDv2 50,607 baris uji / 3,707 subjek; webcam NOT_TESTED

---

## 0.23.1-alpha — 2026-11-17 — Dokumen

**Sumber:** Perintah Owner 2026-11-17: masukkan semua HTML prototipe welcome-flow2 ke main di frontend/implementation/proto-html, dirapikan

**Perubahan:**
- Folder baru frontend/implementation/proto-html: welcome-flow2 V5 (terbaru) dan arsip V1-V4, ditambah sandbox R20/R21 sebagai referensi, plus README berisi alur, audit aset repo, bukti, batas dan sha256. Tidak ada perubahan di app, src, public maupun build.

**Commit:** commit berjudul `(0.23.1-alpha)`

**Bukti:** STATIC_ONLY untuk folder ini (HTML standalone, bukan bagian build). Prototipe dijalankan di Chromium headless: 1440x900, 1024x768, 390x844, 375x667, error konsol 0, gerak diukur per frame. NOT_TESTED: perangkat nyata, webcam fisik, Safari/Firefox, npm run build/lint/test (tidak berubah).

---

## 0.23.0-alpha — 2026-11-17 — Dokumen / batch revisi Owner

**Sumber:** mandat CAN 17 November 2026 tentang universal agent SOP, root owner routing dan portable cross-account handoff (M-041, R17-AGENT-01..04).

**Perubahan:** Root/CAN/frontend AGENTS dan CAN SOURCE_OF_TRUTH menjadi routing tunggal lintas Codex, Antigravity dan Claude Code; struktur `contexts/` dipertahankan sebagai Owner Context Registry. Enam CAN rules diperbaiki frontmatter dan ditambah workspace root rule Antigravity. Handoff lintas akun baru, file lama ditandai historis. Status NOW/REVISIONS/OWNER_MANDATES diselaraskan. Izin branch dan auto-promotion lama tidak lagi dianggap izin permanen.

**Versi:** Minor 0.22.0 → 0.23.0 karena batch revisi Owner. Nomor 0.22.1 pada draft PR #5 **belum merge** dan perlu di-rebase/re-version secara terpisah sebelum integrasi. Metadata FastAPI dan admin diperbarui hanya untuk konsistensi satu versi global; tidak ada perubahan logika DIAS.

**Commit:** `docs(agents): universal CAN/DIAS routing (0.23.0-alpha)`.

**Bukti:** GitHub source review dan dokumentasi resmi vendor; `STATIC_ONLY / NOT_TESTED` untuk code-server check, runtime agent adherence, npm/Next browser, webcam atau deployment.

---

## 0.22.0-alpha — 2026-11-16 — Fitur

**Sumber:** Owner 16 November 2026 memerintahkan eksekusi hasil R&D NUI Lab Auto-Lock & Gesture UX, setelah menyetujui arah P0 observabilitas, P1 auto-reacquire, P2 eksperimen pinch/tiga-jari. Dokumen sumber: `RND-DATASET-ROBUST-GESTURE-LOCK-2026-11-16-REVISI-UX.md` (konteks chat, bukan otomatis perubahan proposal).

**Source implementasi:**
- `FullFrameHandLock` laboratorium dapat melepas sesi lama setelah kamera benar-benar kosong pada lebih dari satu deteksi dan melewati interval eksperimen; satu tangan baru diakuisisi otomatis setelah konsisten. Jika background hand tetap terlihat, tangan lain tidak dipromosikan. Crossing ambigu menahan aksi. Wrist/ukuran bukan autentikasi identitas.
- Setiap sesi akuisisi baru dan pemulihan track stale memperoleh epoch baru. Pipeline tinta dan command direset; tindakan Coret/Hapus/Undo/Redo butuh gestur yang dilepas lalu dilakukan lagi. Cursor tetap mengikuti tangan aktif.
- NUI Lab menampilkan pinch ratio, ambang normal dan folded-index, status lock, alasan penolakan, fingerprint **tidak digunakan**, finger-states dan alasan action gate. Toggle membandingkan classifier baseline dan aturan eksperimen tanpa mengubah model `hand_landmarker.task`.
- Opt-in eksperimen lab untuk tiga jari dengan ring hampir lurus (2D joint angle), folded-index pinch hysteresis. Default classifier game tidak berubah, mapping produk tetap pinch Coret, 5 jari Hapus, 1 jari Undo, 2 jari Redo; kepalan inert.
- Unit/regression fixtures baru menargetkan empty camera, bystander, overlapping hands, stale ownership, fresh pinch, eksperimen classifier, dan readout diagnostik.

**Batas bukti:** Pengujian JS V8 terisolasi terhadap logika lock (12 skenario sintetis PASS) bukan tes TypeScript/Vitest, lint, Next build atau webcam. GitHub connector tidak menjalankan npm maupun model MediaPipe asli. **STATIC_ONLY / NOT_TESTED** untuk integrasi browser, model dan deployment. Parameter 300 ms, 2 sampel kosong, 0.20/0.27 adalah parameter prototype, belum dikalibrasi.

**Tidak termasuk:** Swipe Undo/Redo (belum dikunci), pengumpulan raw video/dataset tanpa opt-in, training classifier offline atau retraining Hand Landmarker.

**Commit:** `feat(nui-lab): auto-reacquire and gesture observability (0.22.0-alpha)`.

---

## 0.21.0-alpha — 2026-11-16 — Fitur

**Sumber:** Instruksi Owner 16 November 2026 untuk menyatukan NUI Lab ke `main`, agar tunnel domain milik Ujang dapat mengakses `/nui-lab`, `/nui-lab/gesture` dan `/nui-lab/canvas` langsung. Koreksi mapping canvas game: Hapus = kelima jari, bukan fist.

**Integrasi non-destruktif:**
- Ambil 24 file UI/pipeline/test dari `ujang-monorepo` 4d9ebb0 di atas `main` 6e89a47; tidak menimpa 13 commit gameplay yang sudah lebih maju di `main`.
- App Router mengekspor hub, gesture, canvas, dan diagnostics dari `frontend/implementation/app/nui-lab`.
- Kedua workspace memakai MediaPipe, `LabAnalyzer`, `HandStrokePipeline`, cursor, mouse fallback, gesture HUD, Momo, dan hand-lock yang sama dengan source hasil rekonsiliasi. `FullFrameHandLock` berlaku khusus lab; tidak menyatakan biometrik atau kepastian setiap kondisi webcam.
- Mapping mode canvas: pinch Coret, lima jari Hapus, satu jari Undo, dua jari Redo. Kepalan bukan Hapus. Perubahan pada router/input pipeline juga memengaruhi canvas game agar konsisten.
- Tidak ada klaim webcam fisik, build, lint, atau tes browser yang dijalankan melalui GitHub connector. `STATIC_ONLY / NOT_TESTED`.

**Versi:** 0.21.0-alpha melanjutkan versi 0.20.0-alpha yang pernah dipakai `ujang-monorepo`, sambil mempertahankan riwayat `main` 0.19.1-alpha. Ujang harus menjalankan `scripts/bump_version.py --check` dan seluruh quality gate.

**Repo:** `main` | **Commit:** `feat(nui-lab): integrate gesture and canvas lab into main (0.21.0-alpha)`.

---

## 0.19.1-alpha — 2026-11-16 — Dokumen

**Sumber:** Owner 2026-11-16 (M-037), D-20261116-01

**Perubahan:**
- D-20261116-01 ditulis ke `DECISIONS.md` atas persetujuan eksplisit Owner: hitbox objek = kotak gambar, objek tidak menimpa Thinman/bendera, duri melukai di dalam gambar, papan satu panah, tiga bab, satu kata "Bab".
- Mandat M-037 dicatat; NOW menunjuk keputusan yang sudah sah.

**Commit:** commit berjudul `(0.19.1-alpha)`

**Bukti:** Dokumen saja; kode 0.19.0-alpha sudah diverifikasi di browser (journey 1-3, recovery 16/16, finish 12/12, route 15/15)

---

## 0.19.0-alpha — 2026-11-16 — Fitur

**Sumber:** Owner 2026-11-16 (M-036), REVISIONS R16-01..R16-07

**Perubahan:**
- Collider objek siswa = kotak gambarnya sendiri (proporsi dijaga, diperbesar sampai kotak terbesar bab): yang dilihat siswa sama dengan yang diinjak. Batas ukuran per bab di `object-limits.ts`.
- Objek tidak boleh menimpa titik awal Thinman atau bendera; objek bahaya (duri) melukai hanya di dalam gambar (zona 12% lebih kecil).
- Bab 1, 2, 3 disetel ulang untuk objek berukuran gambar (rencana e2e, tes keterselesaian: satu objek tidak pernah cukup); Bab 1 dan 2 memakai batas lebar lebih kecil (60 dan 50 satuan sumber).
- Papan petunjuk akhir bab: satu panah tanpa papan "Bab N selesai"; "Lanjut ke Bab 2/3" dan "Menuju Pusat Halaman"; teks selalu muat.
- Pratinjau panggung hanya 3 bab (01/03 sampai 03/03); semua teks siswa memakai kata "Bab", bukan "Level".
- Alat tes: collider-audit, signpost-shot, UNLOCK_ALL; harness mengabaikan log INFO MediaPipe; recovery bagian B disesuaikan.

**Commit:** commit berjudul `(0.19.0-alpha)`

**Bukti:** tsc bersih; vitest 2134 lulus, 13 gagal (12 UI Ujang merah sejak a18a6e8 + 1 flaky saat beban, lulus sendiri); browser mouse+keyboard (mock): normal-journey Bab 1-3 PASS, recovery 16/16, finish 12/12, route 15/15; overlay collider Bab 1-3; kamera fisik NOT_TESTED

---

## 0.18.2-alpha — 2026-11-16 — Perbaikan

**Sumber:** Owner 2026-11-16: kerja gameplay dari main (M-034); main sebelumnya tidak bisa di-build

**Perubahan:**
- GlobalCamera.tsx: deklarasi state `coverDone` hilang di `a18a6e8` (kesalahan penggabungan), sehingga `next build` gagal dengan TS2304. Dikembalikan.
- main = ujang-monorepo (a18a6e8, 0.18.1-alpha) di-fast-forward lebih dulu atas perintah Owner.

**Commit:** commit berjudul `(0.18.2-alpha)`

**Bukti:** tsc bersih; next lint 0 error (2 warning lama); vitest 2035 lulus, 12 gagal di 4 file UI yang sudah merah di a18a6e8 (components.test, tutorial-pinch, gesture-mode, global-camera-lifecycle)

---

## 0.18.1-alpha — 2026-11-15 — Perbaikan

**Sumber:** Keputusan eksplisit Owner 2026-11-15 untuk REV-B04-004, “wavinghand diganti” dan “PRD LU INI YANG LU IMPLEMENT”, setelah 0.18.0-alpha keliru mempertahankan wave sebagai syarat bangun Momo di cover. D-20261115-03, M-035.

**Perubahan:**
- `GlobalCamera` cover mempertahankan card kamera, PIP morph dan Momo existing, tetapi Momo kini bangun setelah user toggle kamera ON dan `getUserMedia` + `video.play()` berhasil. Tidak lagi meminta wave atau menampilkan wave ring/nudge di cover.
- Kamera izin ditolak, playback gagal, stale request/off tidak membangunkan Momo. Fallback tanpa kamera tetap ada. Intro Momo dengan bubble, gerakan sayap menyapa, jempol lanjut ke ruler tidak diganti.
- Unit/regression tests cover, cover order, choreography dan lifecycle diperbarui agar tidak lagi menyatakan wave sebagai kewajiban siswa. Engine WaveTracker standalone tidak dihapus dari riset/NUI.
- Menyelaraskan D-20261115-03, OWNER_MANDATES M-035, REV-B04, NOW/WORKING_CONTEXT/PROJECT_MEMORY, architecture/run guide dan handoff Ujang. B04-001..003 0.18.0-alpha dipertahankan, tidak diimplementasikan ulang.
- Global version menjadi 0.18.1-alpha. Ini patch bug kesesuaian keputusan, bukan batch fitur baru.

**Bukti:** GitHub `STATIC_ONLY`, file source dan tes disiapkan. **NOT_TESTED** untuk npm ci/typecheck/lint/Vitest/build, static browser/E2E, webcam nyata dan deployment. Ujang wajib memverifikasi sebelum publish tunnel dev.

---

## 0.18.0-alpha — 2026-11-15 — Fitur

**Sumber:** GAS Owner 2026-11-15 untuk PRD REV-B04, mengikuti tiket REV-0.17.1-alpha.md. Baseline ujang-monorepo SHA 24e17c4.

**Perubahan:**
- B04-001: DreamLoader menunda cold-start model sampai Momo selesai intro; status ready memberi gate 80%, animasi terpisah 90% mendekati awan dan 100% transisi; gagal punya retry dan skip pointer, bukan 100% sukses.
- B04-002: route statis /onboarding/cam dan replaceState dari root sesudah intro; MomoChat CSS responsif, tanpa mengganti kamera card React Claude.
- B04-003: cache single-owner HandLandmarker sehat selama idle maksimum 30 detik setelah wave tracker berhenti; stop stream tetap melepaskan track, error menutup model; diagnostic counters untuk investigasi primary-hand dan wave. Tidak ada tuning threshold spekulatif.
- B04-004 tetap belum dikunci. Kamera ON tidak otomatis membangunkan Momo; wave dan fallback saat ini tetap. Mapping gestur Card1/3 0.17.1-alpha tidak diubah.
- Regression tests untuk warmup/reuse dan lifecycle kamera serta dokumentasi Can/handoff Ujang diselaraskan.
- Global product version naik ke 0.18.0-alpha untuk batch revisi Owner, tanpa mengubah REST API_VERSION.

**Commit:** commit berjudul `(0.18.0-alpha)`.

**Bukti:** STATIC_ONLY. npm ci, tsc, lint, Vitest, Next build, static-host/Playwright, visual screenshots, FPS, webcam low-light/face and deployment NOT_TESTED. Ujang perlu menjalankan scripts/bump_version.py --check dan gate verifikasi. Hasil tes tidak boleh disebut PASS sebelum ada log nyata.

---

## 0.17.1-alpha — 2026-11-15 — Dokumen

**Sumber:** Owner 2026-11-15 (M-033), wajib membaca `contexts/can/AGENTS.md` sebelum implementasi dan merekonsiliasi semua dokumen terkait, tidak hanya versioning; tindak lanjut M-032/R15-01..06.

**Perubahan:**
- Sinkronisasi `contexts/can/DECISIONS.md` dengan D-20261115-01 (artwork ikon gestur asli, perintah eksplisit Owner) dan D-20261115-02 (konflik mapping kode Card 1/Card 3 dengan keputusan lama, masih Belum dikunci). Riwayat lama dipertahankan.
- Pembaruan `project/OWNER_MANDATES.md` M-032/033, `REVISIONS.md` R15-01..06 dengan status yang jujur, serta `NOW.md`, `WORKING_CONTEXT.md`, `PROJECT_MEMORY.md` dan peta `SOURCE_OF_TRUTH.md` Can.
- Penyelarasan panduan root, Can, dan frontend `AGENTS.md`, root `NOW.md`, dan panduan actual architecture/run/handoff. Perbaikan path lama menuju lokasi monorepo saat ini.
- `0.17.0-alpha` adalah patch source, bukan bukti runtime. Dokumentasi menyebut ketiadaan typecheck/lint/Vitest/build/E2E/webcam dan bukti deploy Ujang; `main` tetap tidak disentuh.
- Sinkronisasi versi global dokumen ke `0.17.1-alpha`, format tetap `-alpha`.

**Commit:** commit berjudul `(0.17.1-alpha)`

**Bukti:** STATIC_ONLY, dokumentasi GitHub dan SHA commit/source diverifikasi. Unit, integration, E2E, camera fisik, deployment, `scripts/bump_version.py --check` belum dijalankan dari runtime build. Tidak ada klaim PASS.

---

## 0.17.0-alpha — 2026-11-15 — Fitur

**Sumber:** Owner 2026-11-15, perbaikan bug Ujang Monorepo, ikon gestur custom, requirements frontend dan handoff deploy Ujang; menindaklanjuti REV-B03-001..006.

**Perubahan:**
- Katalog ikon tangan SVG original gesture-pinch/five/one/two/point-right/point-up ditambahkan dan dihubungkan ke toolbar, Card1/Card3, ruler, ring dan kontrol object; legacy Figma tidak dihapus.
- Card 3 menolak fist (termasuk saat tool Hapus dipilih), sedangkan open-palm dan split-palm lima jari menghapus; penanganan dibatasi ke mode tutorial, lengkap dengan regression test.
- Momo pada halaman yang sudah ada memberi recovery dan membesar saat kamera gagal, tanpa Momo kedua dan tanpa mengubah dialog/callback.
- BookFlip diperbaiki top hinge dan rotateX -180 agar konsisten dengan tes; perubahan playKey saat animasi aktif me-restart timeline.
- /nui-lab mengembalikan pilihan preprocessing semula saat dilepas supaya mode diagnostik tidak bocor ke gameplay.
- Frontend requirements.txt dokumenter, skrip npm ci/typecheck/lint/Vitest/build untuk Ujang, dan handoff browser-only deployment.

**Commit:** commit berjudul `(0.17.0-alpha)`

**Bukti:** STATIC_ONLY. Source, test dan dokumen dikirim melalui GitHub connector; dependency install, test, build, E2E, kamera fisik dan web deploy BELUM dijalankan. Ujang wajib verifikasi sebelum menayangkan.

---

## 0.16.1-alpha — 2026-11-15 — Perbaikan

**Sumber:** ZIP Owner REV-0.15.5-alpha (REV-B03-001 s/d REV-B03-006) dan NUI low-light/backlight/wave audit 2026-11-15.

**Perubahan:**
- FaceAnchor pixel box kini dinormalisasi memakai dimensi input MediaPipe aktual; regression RAW/CLAHE.
- NUI menguji backlight lewat luma pusat + frame, menyediakan RAW 320 sebanding dengan CLAHE 320, menampilkan indikasi backlight; parameter masih prototype.
- Wave progress dibatasi sampai enam sampel, NUI Lab mencatat waktu gerak vertikal.
- Card 1 memakai sudut telunjuk gameplay untuk berjalan/jump, bukan perpindahan tangan atau pinch; Card 3 router tidak lagi memakai fist di mode tutorial dan ikon netral tidak mengajarkan gestur lama.
- Hint ruler pindah ke badan oranye; DreamLoader tidak restart saat status atau callback berubah, morph timeline dibereskan saat unmount.
- Hasil audit dan daftar tiket yang masih perlu runtime QA di `frontend/implementation/docs/execution/REV-B03-NUI-0.16.1-alpha.md`.

**Commit:** commit berjudul `(0.16.1-alpha)`

**Bukti:** STATIC_ONLY. Typecheck, Vitest, build, browser, dan webcam fisik BELUM dijalankan di environment ChatGPT; wajib verifikasi sebelum klaim PASS.

---

## 0.16.0-alpha — 2026-11-15 — Fitur

**Sumber:** DreamLoader NUI warmup, morph fix, cover book inward, ruler body motion, camera off Momo, card1 pointing, card3 gestures end2end (REV-B03-001 s/d REV-B03-006)

**Perubahan:**
- DreamLoader refactored: ticker loop runs continuously, stateRef fixed (TDZ), real NUI warmup subscription, morph trigger on ready/failed, z-index 99999, initial layout centered, Momo position fixed; SketchbookApp finish navigates to "/"; useRouteSync removed history.replaceState

**Commit:** commit berjudul `(0.16.0-alpha)`

**Bukti:** vitest 30/30 pass (dream-loader, global-camera-cover, global-camera-wave-flow, landmarker-warmup), tsc clean

---

## 0.15.8-alpha — 2026-11-15 — Perbaikan

**Sumber:** mandat m20261114-132140-bcbd

**Perubahan:**
- Perbaiki ref stageRef dan TDZ state pada DreamLoader agar animasi terbang dan morphing aktif sempurna

**Commit:** commit berjudul `(0.15.8-alpha)`

**Bukti:** DreamLoader fix TDZ state & stageRef, vitest 56 passed, tsc clean

---

## 0.15.7-alpha — 2026-11-15 — Perbaikan

**Sumber:** mandat m20261114-132140-bcbd

**Perubahan:**
- Porting utuh DreamLoader UI template Momo Dream terbang dengan wing shear, top clouds, iris clipPath, dan morphing chat bubble

**Commit:** commit berjudul `(0.15.7-alpha)`

**Bukti:** DreamLoader porting utuh dari deepseek_html template, vitest + tsc exit 0

---

## 0.15.6-alpha — 2026-11-14 — Perbaikan

**Sumber:** mandat m20261114-132140-bcbd

**Perubahan:**
- Implementasi 6 tiket revisi Batch 003: cover buka buku ke dalam, petunjuk badan penggaris, momo proaktif kamera mati, card 1 telunjuk & lompat, card 3 gestur end-to-end, dream loader & warmup NUI

**Commit:** commit berjudul `(0.15.6-alpha)`

**Bukti:** 6/6 task dalang batch 003 verified

---

## 0.15.5-alpha — 2026-11-14 — Perbaikan

**Sumber:** mandat m20261114-065537-bcbd

**Perubahan:**
- Implementasi 6 tiket revisi Batch 002: cover chat & bg, ruler real-time & pinch icon, card 1 telunjuk & loncat, card 2 icon info/thumb, drawing smoothing Pencil Tool, remap gestur coret/hapus/undo/redo

**Commit:** commit berjudul `(0.15.5-alpha)`

**Bukti:** 6/6 task dalang verified, vitest/tsc clean

---

## 0.15.4-alpha — 2026-11-13 — Perbaikan

**Sumber:** 11 Tiket Revisi NUI Sketchbook Universe (REV-01 s/d REV-11)

**Perubahan:**
- 11 revisi NUI: wave delay/dissolve, momo wing seamless, ruler pinch halo, durasi kartu 3.3s, bifold choreo, kartu 3 gesture hand mode, ring bab di atas ribbon & hand glyph, tebakan momo drain immediate, animasi stiker stempel & lempar bawah terpusat, shared gesture stiker

**Commit:** commit berjudul `(0.15.4-alpha)`

**Bukti:** vitest camera, nui-lab, components passed 100%, tsc clean

---

## 0.15.3-alpha — 2026-11-12 — Perbaikan

**Sumber:** REVISIONS R12-05, R12-08, R12-09 / Owner 2026-11-12

**Perubahan:**
- Deteksi gestur vertikal turun-naik (Y-axis) di wave-tracker.ts (1 siklus sapaan langsung membangunkan Momo, suite tests/camera/wave-vertical.test.ts).
- Animasi waving hand ikon dinamis di cover screen (101-onboarding.css, rotasi -25 s/d +20 dengan transform-box: fill-box).
- Toleransi motion blur & jarak jauh webcam laptop (hand-config.ts confidence 0.45, primary-hand.ts rasio ukuran 1.7).
- Pemisahan tangan vs wajah via BlazeFace FaceDetector paralel (face-anchor.ts & primary-hand.ts anti false positive landmark muka).

**Commit:** commit berjudul `(0.15.3-alpha)`

**Bukti:** vitest 35/35 files (333/333 passed); tsc 0 error; next lint clean

---

## 0.15.2-alpha — 2026-11-12 — Dokumen

**Sumber:** REVISIONS R12-07

**Perubahan:**
- REVISIONS R12-07: regresi Level 3 di perjalanan normal dicatat; `main` ditahan sampai beres (commit `aed58b7`, versi ini menyusulkan nomor versinya).

**Commit:** commit berjudul `(0.15.2-alpha)`

**Bukti:** run20/run21 journey gagal di L3; d278c5e lulus (run16)

---

## 0.15.1-alpha — 2026-11-12 — Tes

**Sumber:** Stabilitas gerbang tes (M-031)

**Perubahan:**
- thumb-primary-hand memakai jam frame 33 ms dan gerbang deteksi di-reset tiap tes (sebelumnya gagal ±1 dari 6 run).
- drawing-momo-motion dan tutorial-pinch memakai fake timer dan jam GSAP terkendali; waktu jalan turun dari 9,7 s dan 17 s ke ±1,5 s.

**Commit:** commit berjudul `(0.15.1-alpha)`

**Bukti:** lead: 3 file 10/10 run berurutan hijau dan 3/3 saat vitest tests/components jalan paralel; tsc bersih

---

## 0.15.0-alpha — 2026-11-12 — Fitur

**Sumber:** REVISIONS R11-18, R12-05

**Perubahan:**
- /nui-lab menggambar wajah orang lain dengan kotak abu-abu.
- Pesan "Model wajah gagal dimuat" dibedakan dari "Wajah tidak terlihat".
- Statistik deteksi per model (tangan, wajah) dan porsi sibuk terukur.
- Uji lambaian di /nui-lab memakai aturan yang sama dengan game (`WaveSweep`), bukan salinan.

**Commit:** commit berjudul `(0.15.0-alpha)`

**Bukti:** vitest tests/camera + tests/nui-lab 330 lulus; tsc bersih; belum dibuka dengan kamera asli

---

## 0.14.3-alpha — 2026-11-12 — Perbaikan

**Sumber:** REVISIONS R11-13, R12-05

**Perubahan:**
- Deteksi wajah dan tangan berbagi satu batas beban: satu frame paling banyak satu deteksi, total sibuk tetap ≤ 50 %.
- Wajah paling banyak 4 kali per detik, mengalah ke tangan, tapi tetap dapat giliran paling lama tiap 500 ms.
- Statistik per model (tangan, wajah) dan porsi sibuk untuk /nui-lab.

**Commit:** commit berjudul `(0.14.3-alpha)`

**Bukti:** scheduler 22/22, face-anchor 12/12; tsc bersih; flake thumb-primary-hand sudah ada sebelum perubahan ini (1 dari 6 di versi sebelumnya)

---

## 0.14.2-alpha — 2026-11-12 — Perbaikan

**Sumber:** REVISIONS R12-03 (sisa)

**Perubahan:**
- Penggaris → kartu → daftar level → dunia berpindah dengan balikan halaman buku, bukan ganti langsung.
- Layar baru hanya muncul di tengah balikan; Momo lama memudar keluar dan Momo baru memudar masuk, tidak ada dua Momo.
- Durasi tetap penuh saat reduced motion (D-20261110-03).

**Commit:** commit berjudul `(0.14.2-alpha)`

**Bukti:** vitest tests/app 83 lulus; belum diuji di browser

---

## 0.14.1-alpha — 2026-11-12 — Tes

**Sumber:** Stabilitas gerbang tes (M-031)

**Perubahan:**
- Tes gestur penempatan memakai jam frame 33 ms dan gerbang deteksi di-reset tiap tes.
- Tes publish pembaca tangan memakai fake timer dan Date, jadi batas 500 ms tidak kedaluwarsa karena mesin sibuk.
- tutorial-pinch belum diubah (bergantung GSAP).

**Commit:** commit berjudul `(0.14.1-alpha)`

**Bukti:** placement 12/12, hand-readers 6/6; 5x berturut-turut tiap file sambil vitest tests/components jalan paralel: 15/15 hijau

---

## 0.14.0-alpha — 2026-11-12 — Fitur

**Sumber:** REVISIONS R11-08, R12-05; Owner M-031

**Perubahan:**
- `/nui-lab` menampilkan kotak wajah pemain dan area tangan pemain.
- Tiap tangan diberi alasan bila ditolak: diabaikan (jauh), wajah bukan tangan, di luar area pemain.
- Uji lambaian menampilkan jumlah balik arah dan memakai aturan lambaian baru.
- Aturan kerja M-031 (spawn worker paralel tanpa menunggu diingatkan, file tidak tumpang tindih) dicatat di `contexts/can/AGENTS.md`.

**Commit:** commit berjudul `(0.14.0-alpha)`

**Bukti:** vitest nui-lab 82 lulus; belum dibuka dengan kamera asli

---

## 0.13.0-alpha — 2026-11-12 — Fitur

**Sumber:** Owner 2026-11-12, REVISIONS R12-05

**Perubahan:**
- Lambaian dikenali lebih cepat (±1,5 kali balik arah, paling lama ±1,0 s), termasuk ayunan kecil.
- Wajah pemain ditandai dengan MediaPipe Face Detector (BlazeFace, 0,23 MB, paket yang sama, tanpa dependensi baru); hanya tangan di area wajah pemain yang dihitung.
- Wajah tidak bisa terbaca sebagai tangan; kepala menoleh dan tangan orang lain tidak dihitung sebagai lambaian.
- Model wajah ikut dimuat saat pemanasan setelah model tangan siap.

**Commit:** commit berjudul `(0.13.0-alpha)`

**Bukti:** vitest penuh 252 file / 1954 test lulus; tsc, eslint bersih; belum diuji dengan kamera asli

---

## 0.12.9-alpha — 2026-11-12 — Perbaikan

**Sumber:** Owner 2026-11-12 (screenshot perangkat asli), REVISIONS R12-01, R12-03

**Perubahan:**
- Judul "Sketchbook Universe" tampil di cover, di bawah pita dan di atas kartu kamera.
- Latar cover tetap sampai buku membalik; tidak lagi berganti saat kartu kamera mendarat di pojok.
- Momo cover memudar mulai di tengah balikan buku dan layar berikutnya memudar masuk; tidak ada dua Momo bersamaan.
- Level baru muncul di tengah balikan buku, bukan sebelumnya.

**Commit:** commit berjudul `(0.12.9-alpha)`

**Bukti:** vitest 6 file cover/handoff 33 lulus; tsc bersih di file ini; belum dilihat di browser

---

## 0.12.8-alpha — 2026-11-12 — Perbaikan

**Sumber:** Owner 2026-11-12 (screenshot perangkat asli), REVISIONS R12-02

**Perubahan:**
- Momo tidur tetap hidup saat animasi sistem dikurangi: napas, melayang, angguk 60 % (sebelumnya 35 %, tampak beku).
- Tiga huruf Zzz tidak lagi menumpuk menjadi satu "z"; masing-masing naik pelan.
- REVISIONS: status R12-02 dan R12-04.

**Commit:** commit berjudul `(0.12.8-alpha)`

**Bukti:** vitest momo-sleep-alive 7/7, momo-sleep-wake 17/17, reduced-motion 4/4; tsc bersih; belum dilihat di perangkat Owner

---

## 0.12.7-alpha — 2026-11-12 — Perbaikan

**Sumber:** Owner 2026-11-12, REVISIONS R12-04 (M-019)

**Perubahan:**
- Buka buku semi-3D: lembar berengsel di tepi atas naik ke atas dengan perspektif, tanpa miring ke samping.
- Bayangan lembut menyapu halaman di bawahnya; tebal kertas terlihat di tepi bawah; tanpa kilatan di awal.
- Reduced motion: durasi tetap 0,9 s, hanya bayangan yang diam.

**Commit:** commit berjudul `(0.12.7-alpha)`

**Bukti:** vitest BookFlip 13/13, 18 file cover/kamera 117 lulus; tsc bersih; tampilan belum dilihat di browser

---

## 0.12.6-alpha — 2026-11-12 — Dokumen

**Sumber:** Owner 2026-11-12 (screenshot perangkat asli), REVISIONS R12-01..06

**Perubahan:**
- REVISIONS: revisi R12-01..R12-06 (judul cover, animasi tidur Momo, transisi Momo dan latar, buka buku, lambaian cepat dan akurat, cara kerja).
- Salinan aturan versi dan rilis di `contexts/can/AGENTS.md` supaya tetap berlaku bila aturan global diubah.
- Screenshot Owner disimpan: `contexts/can/docs/audit-2026-11-10/owner-2026-11-12-cover.webp`.

**Commit:** commit berjudul `(0.12.6-alpha)`

**Bukti:** Dokumen saja

---

## 0.12.5-alpha — 2026-11-12 — Dokumen

**Sumber:** Owner 2026-11-12 (M-030), alur rilis

**Perubahan:**
- `main` digabung ke `claude-monorepo` sebelum rilis: `Proposal/` dan `LICENSE.md` dari main lama kini juga ada di `claude-monorepo`.
- Sesudah ini `main` diperbarui dengan fast-forward dari `claude-monorepo`.

**Commit:** commit berjudul `(0.12.5-alpha)`

**Bukti:** Tidak ada perubahan kode; gerbang terakhir: tsc, eslint, vitest 243/1894 lulus; e2e journey, recovery 16/16 lulus

---

## 0.12.4-alpha — 2026-11-12 — Dokumen

**Sumber:** Owner 2026-11-12 (M-030)

**Perubahan:**
- Versi global untuk seluruh repo: file `VERSION` di root; game, dashboard admin, dan backend memakai nomor yang sama.
- Skrip `scripts/bump_version.py` menaikkan versi dan menulis entri CHANGELOG di paling atas; `--check` memeriksa semua angka sama.
- Aturan wajib di `AGENTS.md` root: satu versi per push, agen memberi tahu versi ke Owner, kerja yang sudah hijau dibawa dari `claude-monorepo` ke `main` tanpa force push.
- Aturan ini juga dirujuk dari `contexts/can/AGENTS.md`; mandat M-030 dicatat.

**Commit:** commit berjudul `(0.12.4-alpha)`

**Bukti:** bump_version.py --check: ok

---

## 0.12.3-alpha — 2026-11-12 — Dokumen

**Sumber:** Owner 2026-11-12 (M-028, M-029)

**Perubahan:**
- Skema versi diganti menjadi `0.MINOR.PATCH-alpha` tanpa `.N`: satu versi per push, MINOR untuk fitur/paket revisi Owner, PATCH untuk perbaikan, tes, dan dokumen.
- Semua versi lama dinomori ulang (0.1.0-alpha s/d 0.12.2-alpha) dan disusun terbaru di atas.
- Tabel OWNER_MANDATES dibalik (terbaru di atas); M-028 dan M-029 dicatat.
- Catatan `· Versi:` di REVISIONS memakai nomor baru.

**Commit:** commit berjudul `(0.12.3-alpha)` di `claude-monorepo`

**Bukti:** Hash yang dikutip dicek dengan git cat-file; isi REVISIONS dan mandat sama kecuali nomor versi dan urutan.

---

## 0.12.2-alpha — 2026-11-12 — Dokumen

**Sumber:** Owner 2026-11-12: changelog wajib berversi (M-028).

**Perubahan:**
- CHANGELOG versi pertama dengan skema `-alpha.N`, berisi daftar versi dari push `claude-monorepo`; riwayat lama dilampirkan utuh.
- `frontend/implementation/package.json` diisi `0.5.0-alpha.2`; `contexts/can/REVISIONS.md` mencatat versi tiap baris.

**Commit:** `385715b`

**Bukti:** Tidak ada uji (dokumen).

---

## 0.12.1-alpha — 2026-11-12 — Tes

**Sumber:** REVISIONS R11-13 (gerbang uji tangan saat performa kamera).

**Perubahan:**
- Tes gameplay tangan memakai clock frame 33 ms. Gerbang inferensi bersama memakai anggaran waktu dinding, jadi frame cepat di mesin yang sibuk tidak membuat voting steering gagal.

**Commit:** `462ecdf`

**Bukti:** Jumlah tes tidak dicatat di commit (bukti di luar repo).

---

## 0.12.0-alpha — 2026-11-12 — Fitur

**Sumber:** REVISIONS R11-18 (`/nui-lab` menampilkan statistik deteksi dan delegate).

**Perubahan:**
- `/nui-lab` mendeteksi lewat gerbang bersama dan menampilkan Hz efektif, rata-rata inferensi, busy %, delegate (GPU / CPU / CPU tanpa GPU), alasan, dan status ganti delegate.

**Commit:** `a8e913e`

**Bukti:** Tidak ada uji tercatat di commit. Belum dibuka di browser (R11-08); kamera fisik belum diuji.

---

## 0.11.15-alpha — 2026-11-12 — Perbaikan

**Sumber:** REVISIONS R11-11 dan R11-16 (tata letak HP).

**Perubahan:**
- Pita "Mode demo" tidak lagi menutupi Momo pada lebar 640 px ke bawah.
- Layar penutup menyisakan 124 px supaya PIP kamera tidak menutupi kartu rekap.
- Hanya CSS; tampilan 1280×720 tidak berubah.

**Commit:** `d121628`

**Bukti:** Tes `narrow-layout-leftovers.test.ts` ditambahkan. Cek visual belum dilakukan.

---

## 0.11.14-alpha — 2026-11-12 — Dokumen

**Sumber:** REVISIONS R10-22 (audit Level 3, menunggu Owner).

**Perubahan:**
- Audit Level 3 terhadap brief Owner ditambahkan di `contexts/can/docs/audit-2026-11-10/L3-AUDIT.md`. Status R10-22 tetap MENUNGGU OWNER.

**Commit:** `003e4a2`

**Bukti:** Tidak ada uji (dokumen). Isi audit ada di `L3-AUDIT.md`.

---

## 0.11.13-alpha — 2026-11-12 — Dokumen

**Sumber:** REVISIONS R11-15.

**Perubahan:**
- Catatan urutan cincin cover di `REVISIONS.md` diperbaiki.

**Commit:** `b2eafd7`

**Bukti:** Tidak ada uji (dokumen).

---

## 0.11.12-alpha — 2026-11-12 — Perbaikan

**Sumber:** REVISIONS R11-15 (cek waktu cover mode kamera).

**Perubahan:**
- Cincin jempol cover menunggu empat kalimat Momo. Penanda "kalimat selesai" dari sapaan tidur ("Zzz...") di-reset saat Momo bangun. Sebelumnya cincin muncul sebelum kalimat selesai (2,1 detik di browser).
- Cincin bisa ditahan sekitar 7,8 detik, dengan keempat kalimat tampil berurutan.

**Commit:** `2e4dff7`

**Bukti:** Tes `global-camera-cover-order.test.tsx` ditambahkan. Angka 7,8 detik dari pesan commit; kamera fisik belum diuji.

---

## 0.11.11-alpha — 2026-11-12 — Dokumen

**Sumber:** REVISIONS R11-14 s/d R11-18 dan R10-22.

**Perubahan:**
- Baris R11-14 s/d R11-18 ditambahkan ke `REVISIONS.md`; audit R10-22 dicatat.

**Commit:** `083b2f5`

**Bukti:** Tidak ada uji (dokumen).

---

## 0.11.10-alpha — 2026-11-12 — Dokumen

**Sumber:** REVISIONS R11-12 (NUI mode kamera).

**Perubahan:**
- Status mode kamera NUI dan performa yang sudah diverifikasi di browser dicatat di `REVISIONS.md`.

**Commit:** `8458ead`

**Bukti:** Hasil browser ada di `contexts/can/REVISIONS.md` (R11-12, R11-13).

---

## 0.11.9-alpha — 2026-11-12 — Tes

**Sumber:** REVISIONS R11-12 (mode kamera tanpa tombol mouse).

**Perubahan:**
- Tur visual dengan kamera palsu (Chromium): tetap di mode kamera tanpa klik Mouse, membangunkan Momo dengan tahan cincin diam, sampai gameplay (bar gestur dan dial sudut). Layar setelahnya belum disambung.

**Commit:** `b27490c`

**Bukti:** Skrip `frontend/implementation/e2e/visual-tour-camera.mjs`; hasil di `contexts/can/REVISIONS.md` (R11-12).

---

## 0.11.8-alpha — 2026-11-12 — Dokumen

**Sumber:** M-027 (gabung ke `main`), REVISIONS R11-09.

**Perubahan:**
- Merge `claude-monorepo` ke `main` (`35e3da3`, tanpa force) dicatat untuk Dias.
- Mandat M-027 ditambahkan ke `OWNER_MANDATES.md`.

**Commit:** `62870b5`

**Bukti:** Tidak ada uji (dokumen).

---

## 0.11.7-alpha — 2026-11-12 — Perbaikan

**Sumber:** REVISIONS R11-13 (game melambat saat kamera nyala).

**Perubahan:**
- Software GPU (mis. SwiftShader) langsung memakai delegate CPU. GPU yang rata-rata di atas 120 ms selama 20 deteksi dibangun ulang sekali di CPU.
- Inferensi dibatasi 50 % waktu dinding, termasuk di batas bawah 8 Hz.
- Profil awal: 7,9 s dari 8 s intro level ada di `readPixels` MediaPipe pada GPU software.

**Commit:** `d278c5e`

**Bukti:** vitest 240 berkas / 1868 tes, tsc, eslint bersih (pesan commit). Tes baru: `gpu-probe.test.ts`, `hand-landmarker.test.ts`.

---

## 0.11.6-alpha — 2026-11-12 — Perbaikan

**Sumber:** REVISIONS R11-13.

**Perubahan:**
- Semua pembaca tangan lewat satu gerbang (`pollDetection`): paling banyak satu deteksi per frame video; inferensi dibatasi sekitar 35 % waktu dinding, batas bawah 8 Hz. Statistik lewat `getInferenceStats()`.
- Audit: tidak ada layar yang menjalankan dua detektor. Biaya awal berasal dari membaca setiap frame tanpa batas.

**Commit:** `6786b80`

**Bukti:** vitest 239 berkas / 1843 tes, tsc, eslint bersih (pesan commit). Tes baru: `inference-scheduler.test.ts`, `inference-budget-drivers.test.ts`.

---

## 0.11.5-alpha — 2026-11-12 — Perbaikan

**Sumber:** M-026 (mode kamera tanpa tombol), REVISIONS R11-12.

**Perubahan:**
- Ikon arah di bar gameplay (kiri, kanan, lompat) menerima tekan-diam, bukan hanya tombol. Siswa yang tangannya tidak terdeteksi tidak terjebak.

**Commit:** `ba5c895`

**Bukti:** Tidak ada uji tercatat di commit (bukti di luar repo).

---

## 0.11.4-alpha — 2026-11-12 — Dokumen

**Sumber:** REVISIONS R11-13.

**Perubahan:**
- Progres mode kamera dan tugas anggaran inferensi dicatat di `REVISIONS.md`.

**Commit:** `bcb154a`

**Bukti:** Tidak ada uji (dokumen).

---

## 0.11.3-alpha — 2026-11-12 — Perbaikan

**Sumber:** M-026 (mode kamera tanpa tombol mouse/touch), REVISIONS R11-12.

**Perubahan:**
- Mode kamera tidak menampilkan tombol mouse/touch dan tidak pernah terjebak.
- Cincin cover menerima tahan diam 1 detik (mouse/touch/Enter/Space) di mode kamera.
- Mode tangan tetap menjalankan pointer secara diam-diam, sehingga kartu 3 dan kanvas tidak buntu saat tangan tidak terdeteksi.

**Commit:** `5d3fb2d`

**Bukti:** vitest 235 berkas / 1820 tes, tsc, eslint bersih (pesan commit).

---

## 0.11.2-alpha — 2026-11-12 — Dokumen

**Sumber:** REVISIONS R11-08 dan R11-11.

**Perubahan:**
- Status `/nui-lab` dan perbaikan tata letak dicatat di `REVISIONS.md`.

**Commit:** `7ca3a2d`

**Bukti:** Tidak ada uji (dokumen).

---

## 0.11.1-alpha — 2026-11-12 — Perbaikan

**Sumber:** REVISIONS R11-08 (`/nui-lab`).

**Perubahan:**
- Komentar dan `eslint-disable` satu baris di `NuiLabPage.tsx`: penambahan counter ref memang disengaja. Tidak ada perubahan perilaku.

**Commit:** `7558c05`

**Bukti:** Tidak ada uji tercatat (perubahan komentar).

---

## 0.11.0-alpha — 2026-11-12 — Fitur

**Sumber:** M-026 (NUI mode kamera), REVISIONS R11-08 (`/nui-lab`) dan R11-11 (tata letak).

**Perubahan:**
- `/nui-lab`: halaman uji tersembunyi, tidak ditautkan dari alur siswa. Kamera menyala hanya setelah klik. Menampilkan landmark pemain, resolusi dan fps, p50/p95 inferensi, pose, jitter tinta mentah vs halus, timer lambaian, luma, dan saklar CLAHE.
- Tata letak HP (CSS): bubble Momo di rekap, kanvas di layar 390 px, PIP kamera, dan pita "Mode demo" (`c4d1988`).

**Commit:** `c4d1988`, `d4a6497`

**Bukti:** Belum dibuka di browser (R11-08); tata letak belum dicek visual (R11-11).

---

## 0.10.2-alpha — 2026-11-12 — Dokumen

**Sumber:** M-026 ("gausah onnx deh"), REVISIONS R11-07 (BATAL).

**Perubahan:**
- ONNX dibatalkan Owner. Kombinasi untuk pameran: MediaPipe + One Euro + CLAHE. Riset tetap di `ONNX-HAND-RESEARCH.md`.
- Celah NUI mode kamera dicatat sebagai pekerjaan terbuka.

**Commit:** `9c87e0f`

**Bukti:** Tidak ada uji (dokumen).

---

## 0.10.1-alpha — 2026-11-11 — Dokumen

**Sumber:** REVISIONS R11-03 s/d R11-06.

**Perubahan:**
- Status cover dan akurasi tangan diperbarui di `REVISIONS.md`.

**Commit:** `286471a`

**Bukti:** Tidak ada uji (dokumen).

---

## 0.10.0-alpha — 2026-11-11 — Fitur

**Sumber:** M-024 (NUI akurat, tidak mendeteksi tangan orang lain), REVISIONS R11-04.

**Perubahan:**
- Deteksi tangan dikunci ke tangan pemain: `numHands` 2, confidence 0,6, dan semua pembaca lewat `frameForDetection`.
- Tangan kecil/jauh diabaikan; tangan orang lain tidak merebut saat tangan pemain hilang sebentar.
- Nilai awal, belum diukur di kamera.

**Commit:** `af84c71`

**Bukti:** vitest 228 berkas / 1770 tes, tsc, eslint bersih (pesan commit). Belum diukur di kamera fisik.

---

## 0.9.0-alpha — 2026-11-11 — Fitur

**Sumber:** M-024 (cover maksimal 10 detik), REVISIONS R11-03 dan R11-06.

**Perubahan:**
- Cincin jempol cover siap ±7,8 detik setelah lambaian (sebelumnya 20,8 detik). Keempat kalimat Momo tetap utuh; kecepatan ketik cover 0,45×.
- Kamera diminta 720p, 24–60 fps (melawan motion blur), dengan percobaan ulang bila resolusi itu tidak didukung.

**Commit:** `308b125`

**Bukti:** Angka dari pesan commit (sintetis/browser). Belum diukur di kamera fisik (R11-03).

---

## 0.8.0-alpha — 2026-11-11 — Fitur

**Sumber:** M-024 (gambar tidak boleh bergetar), REVISIONS R11-05.

**Perubahan:**
- Tinta lebih stabil: One Euro dengan dead zone lunak. Getar diam 0,39 → 0,08 px, lag garis ±55 ms, overshoot 1 → 0,33 px.
- Nilai awal dari noise sintetis; perlu kalibrasi kamera.

**Commit:** `3d7ddab`

**Bukti:** Angka sintetis dari pesan commit (bukti di luar repo).

---

## 0.7.1-alpha — 2026-11-11 — Tes

**Sumber:** M-022 (tur visual mengikuti alur normal).

**Perubahan:**
- Tur visual mengikuti alur normal-journey: 19 layar.

**Commit:** `47eadbb`

**Bukti:** 19 screenshot PASS (pesan commit; bukti di luar repo). Skrip `frontend/implementation/e2e/visual-tour.mjs`.

---

## 0.7.0-alpha — 2026-11-11 — Fitur

**Sumber:** M-024 (anti motion blur dan ruangan gelap), REVISIONS R11-06.

**Perubahan:**
- CLAHE otomatis saat ruangan gelap (luma rata-rata di bawah 0,28): deteksi memakai frame CLAHE 320 px, selain itu frame asli.
- Nilai awal, belum diukur di kamera.

**Commit:** `a4bf4e7`

**Bukti:** 29 tes baru; CLAHE median ±2 ms pada 320×180 (pesan commit).

---

## 0.6.6-alpha — 2026-11-11 — Dokumen

**Sumber:** M-024 (ONNX dinilai dulu), REVISIONS R11-07.

**Perubahan:**
- Riset model tangan ONNX 21 titik (lisensi, ukuran) untuk kombinasi NUI.

**Commit:** `3f93fd6`

**Bukti:** `contexts/can/docs/audit-2026-11-10/ONNX-HAND-RESEARCH.md`.

---

## 0.6.5-alpha — 2026-11-11 — Dokumen

**Sumber:** M-025 (REVISIONS.md).

**Perubahan:**
- `contexts/can/REVISIONS.md` dibuat: daftar tugas revisi Owner dan statusnya. Baris di `NOW.md` dan `OWNER_MANDATES.md` ikut ditambah.

**Commit:** `0fa6b85`

**Bukti:** Tidak ada uji (dokumen).

---

## 0.6.4-alpha — 2026-11-11 — Dokumen

**Sumber:** M-023 (Owner menyetujui D-20261110-01..10), REVISIONS R11-01 dan R11-02.

**Perubahan:**
- D-20261110-01 s/d 10 disahkan Owner. D-20261111-01 (kirim data saat siswa memilih Top-3) ditambahkan.

**Commit:** `108cb1a`

**Bukti:** Tidak ada uji (dokumen). Keputusan di `contexts/can/DECISIONS.md`.

---

## 0.6.3-alpha — 2026-11-11 — Dokumen

**Sumber:** M-023 (jawaban Owner 2026-11-11).

**Perubahan:**
- Jawaban Owner atas pertanyaan terbuka dicatat di `MILESTONES-LOG.md`: nama Thinman tetap dengan H, data dikirim saat Top-3, promosi ke `main` ditunda.

**Commit:** `b6b9374`

**Bukti:** `contexts/can/docs/audit-2026-11-10/MILESTONES-LOG.md`.

---

## 0.6.2-alpha — 2026-11-11 — Tes

**Sumber:** M-022, REVISIONS R10-19 (recovery).

**Perubahan:**
- Jalur recovery mengikuti reposition baru dan alur lanjut; pengambilalihan otomatis setelah menang ditoleransi.

**Commit:** `66e9cb6`

**Bukti:** Browser: recovery 16/16, route-canvas 15/15 (pesan commit; bukti di luar repo).

---

## 0.6.1-alpha — 2026-11-11 — Perbaikan

**Sumber:** M-022, REVISIONS R10-20 (fallback mouse tetap ada).

**Perubahan:**
- Mode mouse tetap ada setelah refresh tanpa kamera. Kegagalan kamera diingat di `sessionStorage`, sehingga reload tidak mengurung siswa di mode kamera.
- Tahan diam (mouse/touch/Enter/Space) di mode kamera juga menyelesaikan cincin jempol.

**Commit:** `f16b99a`

**Bukti:** vitest 216 berkas / 1694 tes, tsc, eslint bersih (pesan commit).

---

## 0.6.0-alpha — 2026-11-11 — Fitur

**Sumber:** M-022 (Owner 2026-11-10), REVISIONS R10-18; D-20261110-08.

**Perubahan:**
- Rotasi ke dua arah: "Putar kiri/kanan" mengikuti arah putaran tangan; fallback Q/E untuk mode mouse.
- CSS intro kamera yang sudah mati dihapus.

**Commit:** `80cdba2`

**Bukti:** Tidak ada uji tercatat di commit (bukti di luar repo).

---

## 0.5.1-alpha — 2026-11-11 — Tes

**Sumber:** M-022, REVISIONS R10-19.

**Perubahan:**
- Uji e2e rute kanvas, refresh, dan Back: 14 dari 16 lulus. Dua gagal menunjukkan mode input tidak direset setelah refresh; diperbaiki di 0.6.1.

**Commit:** `8d27afc`

**Bukti:** 14/16 PASS, 2 FAIL (pesan commit; bukti di luar repo).

---

## 0.5.0-alpha — 2026-11-11 — Fitur

**Sumber:** M-022 (Owner 2026-11-10), REVISIONS R10-18; D-20261110-08.

**Perubahan:**
- Objek diputar dengan memutar telapak terbuka: ditahan sampai cincin penuh masuk mode putar; setiap ±45° putaran tangan = seperempat putaran objek. Telapak diam tidak memutar.
- Satu router gestur untuk kanvas dan tutorial; `CameraIntro` yang mati dihapus.

**Commit:** `408a180`

**Bukti:** vitest 215 berkas / 1677 tes, tsc, eslint bersih (pesan commit). Tes `tutorial-pinch` sekali timeout di bawah beban browser.

---

## 0.4.3-alpha — 2026-11-11 — Tes

**Sumber:** M-022 (pemulihan animasi, alur lengkap, NUI per mode).

**Perubahan:**
- Bukti browser setelah perubahan Owner 2026-11-10 (mouse fallback, tanpa kamera): finish flow 12/12; journey L1–L3 dan penutup PASS; recovery 14/16. Satu FAIL: "setelah Gambar ulang dengan label solid, level bisa dimenangkan".

**Commit:** `c54082a`

**Bukti:** `docs/migration/evidence/iter5/summary.txt`, `journey-evidence.json`, `finish-evidence.json`.

---

## 0.4.2-alpha — 2026-11-11 — Dokumen

**Sumber:** M-022 (PANDUAN NUI, REVISI-NUI-PA), REVISIONS R10-18.

**Perubahan:**
- Rencana NUI dan matriks hasil ditambahkan. Koreksi: rotasi objek lewat memutar telapak, bukan telapak diam.

**Commit:** `b015c94`

**Bukti:** `contexts/can/docs/audit-2026-11-10/NUI-PLAN.md`, `NUI-RESULTS.md`.

---

## 0.4.1-alpha — 2026-11-11 — Perbaikan

**Sumber:** M-022.

**Perubahan:**
- Fase fokus kanvas hanya sekali per level.
- Harness E2E menunggu kartu 3; E2E kelas mengikuti alur stiker.

**Commit:** `43e4cc3`

**Bukti:** Tidak ada uji tercatat di commit (lihat 0.4.0 dan 0.4.3).

---

## 0.4.0-alpha — 2026-11-11 — Fitur

**Sumber:** M-022 (big prompt Owner 2026-11-10, PANDUAN NUI, REVISI-NUI-PA), REVISIONS R10-01 s/d R10-24; keputusan draf D-20261110-01..10.

**Perubahan:**
- Hanya tiga level; Level 4 "Pembuktian" dihapus (R10-01). Animasi cerita dipulihkan dengan durasi normal (R10-02).
- Momo tidur (napas, mengambang, Zzz) dan bangun dengan dua kedipan. Cover dengan cincin progres lambaian; kamera mengecil ke PIP kiri bawah.
- Tutorial tiga kartu; penggaris mulai dari 1; pilih level dan Top-3 dengan jari + cincin; penempatan Taruh / Geser / Putar; penutup dengan portal dan rekap netral.
- Commit WIP `f8afb71` dan `9b80137` (ditandai "checkpoint, not pushed") ikut ter-push bersama `64c4160`.

**Commit:** `f8afb71`, `9b80137`, `64c4160`

**Bukti:** vitest 211 berkas / 1644 tes, tsc, eslint bersih; browser (mouse): finish flow 12/12. Journey dan recovery diulang setelah perbaikan harness (lihat 0.4.3). Kamera fisik belum diuji.

---

## 0.3.0-alpha — 2026-11-09 — Fitur

**Sumber:** M-021 (eksekusi PRD 0.0.16), D-20261105-23 dan D-20261105-24 (M-019, M-020).

**Perubahan:**
- Selesai gambar = tahan jempol 2 detik. Momo diam saat menggambar; tebakan dan Top-3 muncul setelah itu. Cincin jempol memakai pembaca tangan gambar yang sama.
- Klasifikasi pose: cubit tidak lagi terbaca kepal; histeresis dan voting 3 dari 5 frame; penghapus sebagian; ukuran dengan tangan kedua; roda mouse dan `[` `]`; tombol S/M/L.
- NUI untuk daftar level dan penutup (dwell dengan fallback mouse); gambar siswa tampil sebagai objek di dunia; alur E2E baru.
- Level 4 "Pembuktian" ditambahkan di sini dan dihapus lagi di 0.4.0.

**Commit:** `9ba76d2`, `1b880fa`

**Bukti:** `docs/migration/evidence/iter4/run6-summary.txt`: tsc 0, ESLint bersih, vitest 156 berkas / 1178 tes, build 0, recovery 16/16, finish flow 12/12, journey PASS. Classroom E2E 17/17 via Caddy (pesan commit).

---

## 0.2.1-alpha — 2026-11-09 — Perbaikan

**Sumber:** M-002 (audit kesiapan `main`); tidak ada ID R.

**Perubahan:**
- Audit `claude-monorepo` menemukan celah kehilangan data dan pengiriman; tiap perbaikan kode ditulis dengan tes lebih dulu.
- Outbox: `resume()` mengirim ulang job yang tertinggal di `sending`; `requeueUnauthorized()` mengirim ulang job yang kena 401 setelah join ulang.
- Repo: 253 berkas Can yang diabaikan `.gitignore` di-force-add; izin exec 26 berkas dipulihkan; `.dockerignore` game ditambahkan; README dan dokumen arsitektur ditulis ulang.
- Keamanan: `/predict` menolak gambar di atas 20.000 titik (422); sesi siswa kedaluwarsa dihapus saat join.
- Deploy: Caddy membatasi body request ke backend 1 MB (`deploy/Caddyfile`).

**Commit:** `777e181`

**Bukti:** Tidak tercatat angka uji di commit (bukti di luar repo).

---

## 0.2.0-alpha — 2026-11-09 — Fitur

**Sumber:** M-002 (kontrak classroom dan backend Dias).

**Perubahan:**
- Jalur kelas end-to-end: link kelas → join (token sesi) → `/predict` → Accept → `POST /api/submissions` → database → dashboard guru.
- Backend: join mengembalikan `student_session_token` (disimpan sebagai hash); submission dan outcome wajib Bearer; submission idempoten per siswa lewat `submission_key` (201 created / 200 duplicate); `PATCH /api/submissions/{id}/outcome` ditambahkan.
- Keamanan: CORS dari env `CORS_ORIGINS`, `allow_credentials=False` (sebelumnya `*` dengan credentials).
- Migrasi: kolom submission ditambahkan otomatis (`_migrate` di `backend/app/db.py`).
- Game: kontrak submission dan outbox pengiriman mengikuti backend.

**Commit:** `dd46572`

**Bukti:** `tests/integration/test_classroom_contract.py` (11 tes), `tests/integration/verify_backend.py` (20 probe, bobot asli), `frontend/implementation/e2e/classroom-e2e.mjs` (17 cek, langsung dan via Caddy), `docs/migration/evidence/classroom/`, `docs/migration/evidence/backend_verify.json`.

---

## 0.1.1-alpha — 2026-11-09 — Dokumen

**Sumber:** M-002 (struktur monorepo); instruksi Owner untuk berkas konteks infra (tanpa ID mandat).

**Perubahan:**
- `docs/INFRA_TUNNEL_AND_PORTS.md` (byte-identik dengan Can) dipindah ke `contexts/can/docs/`; status di SOURCE_MAP menjadi IMPORTED.

**Commit:** `05b3558`, `0a2c4ed`

**Bukti:** Tidak ada uji (dokumen).

---

## 0.1.0-alpha — 2026-11-09 — Fitur

**Sumber:** M-002 (implementer utama, integrasi monorepo), M-008 (identitas commit Owner).

**Perubahan:**
- Game Can dipindah ke `frontend/implementation/` (baseline `d4bbaec`). Backend, admin, train, weights, deploy, dan compose Dias masuk ke satu workspace.
- Router `contexts/can/` dan `contexts/dias/` dipisah; satu `CHANGELOG.md` aktif; changelog lama diarsipkan di `docs/history/`.
- `contracts/API_INVENTORY.md` dan `openapi.json` dari rute FastAPI; `docs/migration/` memuat peta sumber tiap berkas.
- REST client Bagian II dan outbox durable sudah ada di `can` sebelum monorepo (`1a3eb9f`).

**Commit:** `fe73df3`

**Bukti:** `docs/migration/SOURCE_MANIFEST.md` (peta sumber).

---

## Riwayat sebelum monorepo

- Can (versi lama 0.0.x): `docs/history/can/`. Label lama tidak dipakai lagi untuk nomor baru. PRD Revisi 0.0.16 diselesaikan di 0.3.0-alpha.
- Dias: `docs/history/dias/`.

---

## Lampiran: isi CHANGELOG sebelum skema versi (apa adanya, 2026-11-12)

Arsip pra-versi: isi di bawah ini adalah changelog sebelum skema versi. Disimpan utuh, tidak dipakai untuk penomoran baru.

Disalin utuh dari `CHANGELOG.md` di `462ecdf` supaya tidak ada catatan lama yang hilang saat disusun ulang per versi. Judul digeser satu tingkat.


### [Unreleased]

#### Can — Student Game: restorasi dan NUI (Owner 2026-11-10, big prompt + REVISI-NUI)
Draft keputusan: `contexts/can/docs/audit-2026-11-10/DECISIONS-DRAFT-2026-11-10.md`. Audit: `CAN-FRONTEND-AUDIT.md`, `NUI-AUDIT.md` di folder yang sama.
- Revert: Level 4 dihapus. Hanya tiga level; penutup setelah Bab 3.
- Restore: durasi kartu kembali ke `9f9d35d`; tutup kartu 1,0 s + jeda 1,1 s; `timeScale(6)` dan aturan `animation-duration:.01ms` dihapus. Reduced motion mengurangi amplitudo, tidak memotong durasi cerita.
- Momo: tidur bernapas, mengapung, miring; Zzz tiga huruf; bangun dengan dua kedipan; teks tebal; tidak ada skip efek ketik.
- Cover: cincin progres lambaian; kartu kamera mengecil ke PIP kiri bawah (juga tanpa kamera); Momo terbang ke tengah; cerita baru; jempol "Aku mengerti" membuka buku; warmup model tangan.
- Penggaris: mulai nomor 1; Momo fokus di tengah lalu ke kanan; pertanyaan hanya setelah digeser; pegangan 48×70; cubit untuk menggeser.
- Tutorial: brosur lebih besar; kartu 1 seret cubit ke bendera; cincin jempol terkunci dengan progres baca 10 s; kartu 3 semua alat dicoba dengan tangan, penghapus ukuran tetap.
- Pilih bab dengan 1/2/3 jari + cincin; intro level dengan latar gelap, Momo 290 px bergerak, naik awan 2,1 s; route kanvas `/canvas1..3`.
- Kanvas: fase fokus (sekali per level); hanya cubit menggores; telapak terbuka = maju; diam 10 s → Momo bertanya + indikator jempol menyala.
- Top-3 dan layar gagal: pilih dengan jari + cincin (tanpa kursor); jempol tidak memilih kandidat.
- Stiker di kanvas: "Lempar" (jempol) dan "Gambar lagi" (telapak); popup "Masukkan ke dunia" dihapus.
- Penempatan: Taruh (jempol), Geser (cubit), Putar 90° (telapak) dengan collider berputar. Kontrol Thinman dengan sudut telunjuk + speedometer.
- Penutup: portal, pesan Momo tentang AI, rekap netral, tempat kuis dengan flag (`contracts/QUIZ_TOGGLE_PROPOSAL.md`).
- Prediksi: pemetaan label model Dias ke tampilan Indonesia (`contracts/LABEL_MAP_PROPOSAL.md`); tebakan demo tidak dikirim ke data kelas; token siswa tidak dikirim ke endpoint prediksi.
- Input: `countExtendedFingers`, pose satu/tiga jari, router mode tunggal `src/input/gesture-mode.ts`, pembaca tangan bersama untuk tombol.

#### Can — Student Game
- Staging: game dipindah ke `frontend/implementation/` (baseline `d4bbaec`). Governance Can di `contexts/can/` (byte-preserved).
- Fix: outbox tidak pernah mengirim setelah enqueue. Sekarang `enqueue*` memicu proses, dan retry dijadwalkan setelah backoff (`tests/api/outbox-delivery.test.ts`).
- Fix: `submission-adapter` mengirim `join_token`, `student_id`, dan `candidates`. Tidak mengirim saat di luar kelas.
- Fix: parameter link `?kelas=` diterima (link dari dashboard).
- Contract: `submission-client.ts` mengikuti skema backend. Respons `{id, status}`. Outcome `PATCH`.
- Fix: konteks kelas dibaca lewat ref (`SketchbookApp.tsx`), bukan closure usang.
- Test: `tests/api/contract-fixtures.test.ts` memakai fixture bersama dengan backend.
- Fix: outbox `resume()` mengirim ulang job yang tertinggal di `sending`. `requeueUnauthorized()` mengirim ulang job yang diblokir 401 setelah join ulang. Outcome yang menunggu submission tidak lagi memutar loop.
- Fix: token kelas disimpan bersama sesi siswa (`classContextFrom`), jadi reload tanpa `?kelas=` tetap mengirim. Kegagalan kirim tidak jadi unhandled rejection di gameplay.
- Change (Owner 2026-11-09): selesai gambar = tahan jempol 2 detik. Momo diam selama menggambar, tebakan dan Top-3 baru muncul setelah itu. Menggantikan R11 (auto-ask setelah tangan diam dan tebakan sementara). Tombol Tebak tetap ada untuk mouse.
- Fix: klasifikasi pose tangan. Cubit tidak lagi terbaca kepal. Histeresis dan voting 3 dari 5 frame. Coretan tidak putus oleh hilang tracking di bawah 150 ms. Undo dan redo dilonggarkan untuk tangan anak.
- Feature: penghapus sebagian (kepal), ukuran diatur tangan kedua (cubit), roda mouse, `[` dan `]`, tombol S/M/L.
- Feature: kartu tutorial memakai cincin cubit. Kontras cincin jempol dan cubit diperbaiki.
- Feature: `DwellButton` (pilih dengan melayang ±1,2 detik) dan `hand-cursor-store`: satu pembaca tangan memberi kursor ke semua tombol. Dipakai di Top-3, keputusan, layar gagal, tombol sudut, Tebak, misi.
- Feature: panduan kontrol Thinman (kiri, kanan, lompat). Kontrol tangan otomatis di mode kamera.
- Fix: collider Level 2. Tiga gedung menjadi blok padat sampai dasar halaman. Pijakan bawah diperpanjang ke dinding (gambar ikut berubah).
- Feature: gambar asli siswa tampil sebagai objek di dunia, dengan label, tanpa kotak pembungkus.
- Revert: Level 4 "Pembuktian" (ditambah 2026-11-09) dihapus atas instruksi Owner 2026-11-10. Produk hanya tiga level; penutup setelah Bab 3.
- Fix: cincin selesai-gambar tertutup kartu kamera di kiri bawah. Dipindah ke kanan bawah.
- Change: UX chat Momo. Efek ketik bisa dilewati, `prefers-reduced-motion` dihormati, baris panjang dipecah.
- Staging: `frontend/implementation/Dockerfile` ditambahkan dari donor Dias (service `web` membutuhkannya).
- Staging: `frontend/implementation/.dockerignore` ditambahkan.
- Staging: path aset di `icon-gestures.test.tsx` dipindah ke `contexts/can/design/`.

#### Dias — Backend, Model, Admin
- Feature: join kelas mengembalikan `student_session_token` (SHA-256 disimpan di `student_sessions`).
- Feature: `POST /api/submissions` wajib Bearer token. Idempoten lewat `submission_key` (unique `(student_id, submission_key)`). Respons 201 `created` atau 200 `duplicate`.
- Feature: `PATCH /api/submissions/{id}/outcome` (sebelumnya tidak ada).
- Security: CORS dari env `CORS_ORIGINS`, `allow_credentials=False`. Sebelumnya `*` dengan credentials.
- Migrasi: kolom submission ditambahkan otomatis (`_migrate` di `db.py`).
- Compose: `CORS_ORIGINS` untuk backend.
- Security: sesi siswa kedaluwarsa dihapus saat join. `/predict` menolak gambar di atas 20.000 titik (422).
- Deploy: Caddy membatasi badan permintaan ke backend 1 MB.

#### Shared Integration
- Test: `tests/integration/test_classroom_contract.py` (11), `tests/integration/verify_backend.py` (20 probe runtime dengan bobot asli).
- Test: `frontend/implementation/e2e/classroom-e2e.mjs` (17 cek, langsung dan via Caddy).
- Kontrak: `contracts/fixtures/` dipakai dua sisi. `contracts/openapi.json` diekspor ulang (18 path). `API_INVENTORY.md` diperbarui.
- Audit: `docs/migration/PORT_AUDIT.md`. 50 file donor `PORT_NEEDED` dicek satu per satu.
- Bukti: `docs/migration/evidence/`.
- Known: `prediction_id` belum dihasilkan backend. Build image Docker belum dibuktikan (daemon tidak ada).

### Pre-monorepo history
- Can: `docs/history/can/`
- Dias: `docs/history/dias/`
