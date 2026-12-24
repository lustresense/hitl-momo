# Sketchbook Universe — Official Style 2.0 Design System

> Documentation baseline: **0.40.18-alpha** (`dev-can`).
> **Single source of truth:** Baca [**docs/design/VISUAL-STYLE.md**](../../docs/design/VISUAL-STYLE.md) dan [**docs/design/MOMO.md**](../../docs/design/MOMO.md) sebelum mengubah UI, CSS, `DreamLoader`, atau Momo. Bila dokumen berbeda dengan kode aktual, **kode yang menang** lalu dokumen diperbarui.

Dokumen ini adalah ringkasan cepat arsitektur Style 2.0 di `frontend/implementation/` yang merujuk langsung ke dua acuan kanonik di root repo. Untuk riwayat keputusan penamaan (`D-20261217-01`), lihat [`contexts/can/DECISIONS.md`](../../contexts/can/DECISIONS.md).

## Visual Identity (ringkas — detail di `docs/design/VISUAL-STYLE.md`)
- **Tema:** Buku sketsa potongan kertas berwarna (hangat, bersih, ramah anak, tanpa border terlihat pada permukaan UI, bayangan lembut paper-cutout).
- **Scope Attribute:** `[data-ui="style-2"]`
- **Fonts (`app/styles/fonts.css`, self-hosted di `public/fonts/`):** `Bowlby One` (`--font-head`) dan `Hanken Grotesk` (`--font-body`, 400–900).
- **Tokens (`app/styles/tokens.css`):** warna kertas (`--nb-paper`, `--nb-bg`), tinta (`--nb-ink`), oranye (`--nb-orange`, `--nb-orange-press`, `--nb-orange-deep`), hijau (`--nb-green`, `--nb-green-press`, `--nb-leaf`, `--nb-leaf-soft`, `--lc-deep-green`), kuning (`--nb-yellow`), langit (`--nb-sky`), bahaya (`--nb-danger`).
- **Permukaan & bayangan (`app/styles/surfaces.css`):** `.nb-btn`, `--lc-sh`, `--lc-sh-sm`, `--su-paper-texture`.

## Canonical Architecture (File Aktual)
- **Entry Shell:** `src/app/SketchbookApp.tsx` → `src/app/SketchbookShell.tsx` (`data-ui="style-2"`)
- **Screens & Colocated CSS:** `src/features/{cover,tutorial,level-select,canvas,world,ending,shared}/`
- **Momo Mascot (detail wajib di `docs/design/MOMO.md`):**
  - `src/components/momo/MomoAvatar.tsx`, `momo-engine.ts`, `momo-art.ts`, `momo-wing.ts` (layang-layang SVG `viewBox="0 0 1389 2058"`, **tanpa outline**, warna ditanam di SVG — tanpa `#2E0D06` / `#380C02`).
  - Wrapper & balon: `src/features/shared/MomoStage.tsx` (class `.s2-momo`, bukan `.r83-momo`) dan `src/features/shared/SpeechBubble.tsx`.
  - Pengecualian loader: `src/components/onboarding/DreamLoader.tsx` (warna harus identik).
  - Penjaga otomatis: `tests/features/shared/momo-style-2.test.ts`.
- **Global Shared Stylesheets (`app/globals.css`, urutan cascade deterministik):**
  1. `app/styles/fonts.css` — font self-hosted
  2. `app/styles/tokens.css` — token warna, ruang, gerak
  3. `app/styles/surfaces.css` — permukaan UI bersama (tombol, kartu, overlay kertas)
  4. `app/styles/nui.css` — tampilan kursor & cincin NUI
  5. `app/styles/momo.css` — **hanya** posisi, ukuran, dan balon Momo (`.s2-momo`, `#momo`)
  6. `app/styles/momo-character.css` — **satu-satunya** file CSS yang boleh mengatur tampilan/bayangan (`filter`) Momo
  7. `app/styles/thinman.css` — gaya karakter Thinman (Dual-Version Sketchbook & Alive)

## Rules
- **Replace, Don't Layer:** Jangan menumpuk override CSS, feature flag gaya, atau varian maskot lama (`110-r83-*`, `200-style2-*`, `r83-momo`, neobrutalisme).
- **Zero CSS Patching on Momo:** Dilarang menimpa `fill`, `stroke`, atau `filter` Momo di luar `app/styles/momo-character.css`.
- **Performance Guardrails:** Hindari live fullscreen SVG `<filter>`, `mix-blend-mode` pada overlay fullscreen, dan `backdrop-filter` baru.

## Dokumen Terkait
- [`docs/design/VISUAL-STYLE.md`](../../docs/design/VISUAL-STYLE.md) — spesifikasi penuh Style 2.0
- [`docs/design/MOMO.md`](../../docs/design/MOMO.md) — rig, fisika, 22 ekspresi, dan resep adegan Momo
- [`frontend/implementation/AGENTS.md`](AGENTS.md) — SOP implementasi frontend CAN
- [`frontend/implementation/docs/execution/ARCHITECTURE_ACTUAL.md`](docs/execution/ARCHITECTURE_ACTUAL.md) — arsitektur aktual kode
- [`AGENTS.md`](../../AGENTS.md) — aturan root & routing lintas-owner
