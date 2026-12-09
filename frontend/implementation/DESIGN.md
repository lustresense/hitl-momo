# Sketchbook Universe — Official r8.3 Design System

This document describes the active **r8.3 (Sketchbook Universe)** visual system used by `frontend/implementation/`.

## Visual Identity
- **Theme:** Paper-craft sketchbook / bold neobrutalism (warm cream dot-grid paper, soft cut-out shadows, high-contrast ink borders, orange & sage-green accents).
- **Fonts:** Self-hosted in `public/fonts/` and declared in `app/styles/110-r83-fonts.css`:
  - Display / headings: `Bowlby One` (`BowlbyOne-Regular.woff2`)
  - Body / UI copy: `Hanken Grotesk` (`HankenGrotesk-Variable.woff2`)
- **Core Tokens (`app/styles/111-r83-tokens.css`):**
  - Paper surface: `#fffaf0` (`--nb-paper`), `#f7f5ea` (`--paper`)
  - Ink: `#111111` (`--ink-strong` / `--nb-ink`), `#23211d` (`--ink`)
  - Primary accent: `#ef7a37` (`--nb-orange`), `#df6930` (`--orange`)
  - Secondary sage/leaf: `#c8d9a4` (`--nb-leaf`), `#4a8c1f` (`--green-strong`)

## Canonical Architecture
- **Entry Shell:** `src/app/SketchbookApp.tsx` -> `src/app/R83SketchbookShell.tsx`
- **Screens & Co-located CSS:** `src/features/{cover,tutorial,level-select,canvas,world,ending,shared}/`
- **Official Momo Mascot (DO NOT use static `public/assets/momo.svg`):**
  - `src/components/momo/MomoAvatar.tsx`
  - `src/components/momo/momo-engine.ts` (GSAP + dynamic SVG `viewBox="0 0 1389 2058"`)
  - `src/components/momo/momo-art.ts` (official kite paths & tail joints)
  - `src/components/momo/momo-wing.ts`
  - Stage & speech bubble: `src/features/shared/MomoStage.tsx`, `src/features/shared/R83Bubble.tsx`
- **Global Shared Stylesheets (`app/globals.css`):**
  - `app/styles/110-r83-fonts.css`
  - `app/styles/111-r83-tokens.css`
  - `app/styles/112-r83-paper.css`
  - `app/styles/113-r83-nui.css`
  - `app/styles/114-r83-momo.css`

## Rules
- **Replace, Don't Layer:** Never add new numbered CSS override files or `!important` hacks on top of old styles. Edit the canonical stylesheet or use co-located feature CSS / CSS Modules (`*.module.css`).
