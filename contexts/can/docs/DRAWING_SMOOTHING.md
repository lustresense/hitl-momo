# Dokumentasi Smoothing Menggambar (Kamera & Pointer)

Dokumen ini mencatat arsitektur dan profil smoothing tinta aktif di aplikasi game siswa (`frontend/implementation/`) agar garis halus tanpa delay tarikan, dan tuning berikutnya tidak perlu menebak ulang angka.

## Profil Aktif Saat Ini

- **Kamera (`hand` / mid-air):** **3x** (3 pass Taubin zero-delay di renderer + filter kausal responsif)
- **Pointer (`mouse` / `touch`):** **8x** (8 pass Taubin zero-delay di renderer + filter kausal ringan)

Catatan: perubahan ini di-commit di atas branch kerja Can (`162bdb9b`, kini ter-merge ke `main`). Uji langsung di kamera fisik dan perangkat sentuh masih berstatus **NOT_TESTED**.

## Kenapa Arsitektur Ini Minim Delay

Filter kausal (`OneEuro1D` + `chase`) selalu tertinggal di belakang kursor saat tangan/mouse ditarik karena hanya membaca titik masa lalu. Pada setelan kausal berat sebelumnya (`pointer`: `0.35 / 0.0015 / tau 34 ms`), lag mencapai ~`42.2 px` dan lingkaran kecil `r = 40 px` menyusut ke `~26.8 px`.

Pendekatan aktif sekarang membagi tugas menjadi dua tahap:

1. **Tahap kausal ringan (saat menarik):** menjaga tinta tetap dekat dengan kursor sambil meredam getaran awal (`~11.9 px` lag pada pointer `600 px/s`, `~12.8 px` lag pada kamera `400 px/s`).
2. **Tahap Taubin zero-delay (saat menggambar ke canvas):** `smoothForPaint` di `canvas-render.ts` menjalankan penghalusan bolak-balik non-kausal (`lambda = 0.5`, `mu = -0.52`) dengan titik awal dan titik akhir terkunci. Karena memakai titik sebelum dan sesudah sekaligus, kurva mulus tanpa delay tarikan tambahan dan tanpa menyusutkan ukuran lingkaran (`~37.9 / 40 px`). Isi `StrokeStore` untuk prediksi AI tidak diubah.

## Lokasi Sumber Kebenaran

| Komponen | File | Fungsi |
|---|---|---|
| Semua konstanta filter & pass | `frontend/implementation/src/nui/core/constants.ts` | Satu-satunya tempat mengatur `R1_*` (kamera), `POINTER_STROKE_*` (mouse/touch), `CAM_RENDER_SMOOTH_PASSES`, dan `POINTER_RENDER_SMOOTH_PASSES` |
| Stabilizer kamera | `frontend/implementation/src/nui/sources/hand-source.ts`, `pointer-filter.ts`, `nib-filter.ts` | 1-Euro (`pointerFilter`) -> `softDeadzone` -> `chase` -> 1-Euro (`nibFilter`) |
| Stabilizer mouse/touch | `frontend/implementation/src/features/canvas/pointer-stroke-smoother.ts` | `OneEuro1D` ringan -> `chase` 6 ms -> jarak minimum titik `8 px` -> snap otomatis lompatan ekstrem `>= 120 px` |
| Integrasi kanvas | `frontend/implementation/src/features/canvas/canvas-controller.ts` | Memilih `CAM_RENDER_SMOOTH_PASSES` (`3`) untuk `hand` dan `POINTER_RENDER_SMOOTH_PASSES` (`8`) untuk `mouse`/`touch`, serta batch render per `requestAnimationFrame` |
| Penghalusan render Taubin | `frontend/implementation/src/features/canvas/canvas-render.ts` (`smoothForPaint`) | Taubin `0.5 / -0.52` pada stroke `>= 4` titik; titik awal dan akhir tetap persis |

## Angka Konstanta Aktif

### 1. Mode Kamera (`3x`)

| Konstanta | Nilai Aktif | Sebelumnya (kausal berat) | Baseline `0.36.0-alpha` | Baseline `0.37.0-alpha` |
|---|---:|---:|---:|---:|
| `R1_ONE_EURO_MIN_CUTOFF` | `1.2` | `0.9` | `1.0` | `1.2` |
| `R1_ONE_EURO_BETA` | `0.025` | `0.012` | `0.01` | `0.025` |
| `R1_ONE_EURO_MIN_CUTOFF_PINCH` | `1.2` | `0.6` | `0.7` | `1.0` |
| `R1_ONE_EURO_BETA_PINCH` | `0.018` | `0.005` | `0.004` | `0.018` |
| `R1_ONE_EURO_D_CUTOFF` | `1.0` | `1.0` | `1.0` | `1.0` |
| `R1_DEADZONE_PX` | `4` | `4` | `4` | `4` |
| `R1_DISPLAY_TAU_MS` | `16` | `50` | `35` | `35` |
| `R1_NIB_ONE_EURO_MIN_CUTOFF` | `1.2` | `0.7` | `1.0` | `1.2` |
| `R1_NIB_ONE_EURO_BETA` | `0.02` | `0.006` | `0.006` | `0.022` |
| `CAM_RENDER_SMOOTH_PASSES` | `3` | `1` (Laplacian) | `0` | `0` |
| `R1_PINCH_RELEASE_MIN_MS` | `35` | `35` | `150` | `35` |
| `R1_PINCH_COOLDOWN_MS` | `80` | `80` | `150` | `80` |

### 2. Mode Pointer Mouse / Sentuh (`8x`)

| Konstanta | Nilai Aktif (`8x`) | Sebelumnya (`5x`) | Kausal Berat Lama | Awal (`1x`) | Keterangan |
|---|---:|---:|---:|---:|---|
| `POINTER_STROKE_ONE_EURO_MIN_CUTOFF` | `0.9` | `1.4` | `0.35` | `1.8` | Cutoff minimum kausal |
| `POINTER_STROKE_ONE_EURO_BETA` | `0.006` | `0.01` | `0.0015` | `0.03` | Menahan getaran cepat saat menarik |
| `POINTER_STROKE_CHASE_TAU_MS` | `6` | `4` | `34` | `0` | Inersia halus tipis |
| `POINTER_STROKE_MIN_DIST_PX` | `8` | `6` | `6` | `0` | Jarak minimum (CSS px) antar titik stroke |
| `POINTER_RENDER_SMOOTH_PASSES` | `8` | `5` | `1` (Laplacian) | `0` | Pass Taubin zero-delay zero-shrink saat render |
| `POINTER_STROKE_SNAP_JUMP_PX` | `120` | `120` | `120` | `-` | Di `pointer-stroke-smoother.ts`; snap langsung untuk flick/lompatan ekstrem |

## Hasil Simulasi & Trade-off

- **Pointer `8x`:**
  - Lag turun dari `42.2 px` (kausal berat) ke `~11.9 px` pada kecepatan `600 px/s`.
  - Curvature wiggle sinus `125 Hz +-6 px` turun dari `0.880` (raw) ke `0.147` (mendekati kelengkungan sinus murni `~0.145`).
  - Rasio jitter horizontal di tahap `PointerStrokeSmoother` turun ke `0.123x` dari raw; lingkaran `r = 40 px` terjaga di `37.9 / 40`.
- **Kamera `3x`:** lag turun dari `41.2 px` ke `12.8 px` pada simulasi 20 fps kecepatan `400 px/s`, dengan penghalusan visual 3 pass Taubin tanpa menambah delay tarikan.
- *Trade-off:* karena `POINTER_STROKE_MIN_DIST_PX = 8`, sudut siku sangat kecil atau detail huruf mikro di bawah `8 px` menjadi lebih membulat. Pada kamera, titik mentah di `StrokeStore` lebih peka noise webcam (`0.515 px` vs `0.093 px` di simulasi) lalu dirapikan visual oleh 3 pass Taubin.

## Cara Menyesuaikan Lagi

1. Ubah konstanta di `frontend/implementation/src/nui/core/constants.ts`.
   - Ingin visual makin halus tanpa menambah delay: naikkan `CAM_RENDER_SMOOTH_PASSES` atau `POINTER_RENDER_SMOOTH_PASSES`.
   - Ingin terasa makin menempel/instan lagi: naikkan `MIN_CUTOFF`/`BETA` atau turunkan `DISPLAY_TAU_MS` / `POINTER_STROKE_CHASE_TAU_MS`.
2. Perbarui tes terkait bila konstanta `R1_*` berubah (`copy-constants.test.ts`, `pointer-filter.test.ts`, `nib-filter.test.ts`).
3. Jalankan `npm run typecheck`, `eslint --max-warnings 0`, Vitest (`canvas`, `nui/hand`, `copy-constants`, `hand-source`), lalu rebuild `frontend/implementation/out/` dalam mode `partner` dan hard-refresh (`Ctrl+Shift+R`).
4. Perbarui dokumen ini agar angka dan label profil tetap sinkron.
