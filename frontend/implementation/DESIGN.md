# Sketchbook Universe — Official Style 2.0 Design System

> Documentation baseline: **0.39.1-alpha** (docs-only; implementation baseline `0.39.0-alpha`, source `e784c36`).

This document describes the active **Style 2.0** visual system used by `frontend/implementation/`.
For historical context on earlier explorations (Style 1.0, transitional `r8.3` / neobrutalist base, and external interaction references), see `contexts/can/DECISIONS.md` (`D-20261217-01`).

## Visual Identity (Style 2.0)
- **Theme:** Tactile paper-cutout sketchbook (warm cream dot-grid paper, authentic cover fiber texture, soft warm drop-shadows, borderless cutout surfaces, sage-leaf & warm orange accents).
- **Scope Attribute:** `[data-ui="style-2"]`
- **Fonts:** Self-hosted in `public/fonts/` and declared in `app/styles/200-style2-fonts.css`:
  - Display / hero headings: `Bowlby One` (`BowlbyOne-Regular.woff2`)
  - Body / UI copy & panel headings: `Hanken Grotesk` (`HankenGrotesk-Variable.woff2`)
- **Core Tokens (`app/styles/201-style2-tokens.css` & `app/styles/202-style2-surfaces.css`):**
  - Paper surface: `#fffaf0` (`--nb-paper`), `#f7f5ea` (`--paper`), `#ffffff` (`--lc-pill`)
  - Ink: `#111111` (`--nb-ink` / `--lc-ink`), `#23211d` (`--ink`)
  - Primary accent: `#ef7a37` (`--nb-orange`), `#df6930` (`--orange`), `#ba4c10` (`--nb-orange-deep`)
  - Secondary sage/leaf: `#c8d9a4` (`--nb-leaf`), `#eff3db` (`--nb-leaf-soft`), `#4a8c1f` (`--green-strong`)
  - Paper-cutout shadows: `--lc-sh`, `--lc-sh-sm`

## Canonical Architecture
- **Entry Shell:** `src/app/SketchbookApp.tsx` -> `src/app/R83SketchbookShell.tsx` (`data-ui="style-2"`)
- **Screens & Co-located CSS:** `src/features/{cover,tutorial,level-select,canvas,world,ending,shared}/`
- **Official Momo Mascot (DO NOT use static `public/assets/momo.svg`):**
  - `src/components/momo/MomoAvatar.tsx`
  - `src/components/momo/momo-engine.ts` (GSAP + dynamic SVG `viewBox="0 0 1389 2058"`)
  - `src/components/momo/momo-art.ts` (official kite paths & tail joints)
  - `src/components/momo/momo-wing.ts`
  - Style 2.0 paper-cutout skin: `app/styles/202-style2-surfaces.css` §12 + `src/features/shared/PaperOverlay.tsx`
  - Stage & speech bubble: `src/features/shared/MomoStage.tsx`, `src/features/shared/R83Bubble.tsx`
- **Global Shared Stylesheets (`app/globals.css`):**
  - `app/styles/200-style2-fonts.css`
  - `app/styles/201-style2-tokens.css`
  - `app/styles/202-style2-surfaces.css`
  - `app/styles/203-style2-nui.css`
  - `app/styles/204-style2-momo.css`

## Rules
- **Single-Layer Style 2.0 (No Legacy Neobrutalist Fallbacks):** Never re-introduce hard ink-border / offset-shadow neobrutalist base rules or `:where(...)` override layers. Edit the canonical Style 2.0 stylesheets directly.
- **Performance Guardrails:** No live fullscreen SVG `<filter>`, no `mix-blend-mode` on fullscreen overlays, no new `backdrop-filter`.
