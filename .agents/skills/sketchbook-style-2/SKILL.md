---
name: sketchbook-style-2
description: >-
  Official Style 2.0 Sketchbook Universe visual design system and Momo mascot rules
  for hitl-momo (frontend/implementation/). Covers tokens, self-hosted fonts, borderless
  paper-cutout shadows, [data-ui="style-2"] scoping, single-file CSS (momo-character.css
  vs momo.css), outline-free Momo SVG rig, and anti-regression guard tests. Trigger
  whenever editing UI, CSS, DreamLoader, MomoAvatar, MomoStage, or visual previews.
---

# Sketchbook Universe — Style 2.0 & Momo Mascot

Single source of truth untuk seluruh UI siswa di `frontend/implementation/` (`[data-ui="style-2"]`).
Sebelum mengedit UI, CSS, `DreamLoader`, atau Momo, **selalu baca**:
- [`docs/design/VISUAL-STYLE.md`](../../../docs/design/VISUAL-STYLE.md)
- [`docs/design/MOMO.md`](../../../docs/design/MOMO.md)

Bila dokumen berbeda dengan kode aktual, **kode yang menang**, lalu dokumen diperbarui.

## Aturan Wajib

1. **Style 2.0 penuh (0% gaya lama):** Permukaan UI (tombol, kartu, balon, pill) tanpa border hitam tebal dan tanpa hard-offset shadow 0-blur; gunakan bayangan lembut `--lc-sh` / `--lc-sh-sm`, font `Bowlby One` (`--font-head`) & `Hanken Grotesk` (`--font-body`), serta token `app/styles/tokens.css`.
2. **Pengecualian ilustrasi dunia:** `app/styles/thinman.css` boleh bergaris karena Thinman adalah ilustrasi gambar tangan di buku sketsa (`VISUAL-STYLE.md` §1).
3. **Satu Momo saja:** `frontend/implementation/src/components/momo/` (`MomoAvatar.tsx`, `momo-engine.ts`, `momo-art.ts`, `momo-wing.ts`). Satu-satunya pengecualian: loader SVG di `src/components/onboarding/DreamLoader.tsx` dengan warna identik.
4. **Momo tanpa outline:** Nol `#2E0D06` atau `#380C02`. Warna ditanam di SVG; dilarang menimpa `fill`/`stroke`/`filter` Momo di luar `app/styles/momo-character.css`.
5. **Satu urusan satu pemilik CSS:**
   - `app/styles/momo-character.css` — satu-satunya pemilik tampilan & bayangan Momo.
   - `app/styles/momo.css` — hanya posisi, ukuran, dan balon Momo (wrapper class `.s2-momo`).
   - Jangan membawa `momo-standalone.js` (khusus prototipe eksternal) ke dalam repo.
6. **Replace, Don't Layer:** Ganti di tempat; jangan menumpuk file override, feature flag gaya, atau menyalin aset lama dari `docs/history/`.
7. **Guard Tests wajib lulus:**
   - `tests/features/shared/momo-style-2.test.ts`
   - `tests/features/shared/style-2-guard.test.ts`
8. **Verifikasi visual:** Ambil screenshot perubahan UI/Momo dan bandingkan dengan Momo di cover sebelum mengklaim selesai (`MOMO.md` §0.7 & §12).
