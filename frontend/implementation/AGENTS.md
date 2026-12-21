# CAN frontend implementation SOP

For Claude Code, Codex, Antigravity or any agent, start from **root `AGENTS.md`** and explicitly read `contexts/can/AGENTS.md`, including every mandatory bootstrap source it names. Do not assume nested files are loaded automatically.

Then read the CAN-approved product decisions (`contexts/can/DECISIONS.md`), `contexts/can/NOW.md`, `contexts/can/REVISIONS.md`, `contexts/can/SESSION_HANDOFF.md`, `docs/execution/ARCHITECTURE_ACTUAL.md`, `docs/execution/RUN_GUIDE.md`, and task-relevant actual code/tests. Use repository-root-relative paths for CAN contexts.

## Implementation invariants

- Visual system (orange/green, dots, outlines, shadows) remains Owner-governed. Do not redesign without the latest explicit Owner authorization.
- Frontend displays model Top-3/confidence, HITL choices and gameplay. DIAS owns classifier/model, backend/database, admin and training. Never fabricate REAL prediction, API, logs, database or dashboard.
- Preserve the active Style 2.0 NUI engine in `src/nui/`, camera permissions/lifecycle, fallback pointer and guarded UI. Old gesture-mode paths belong to legacy/lab unless actual current source proves shared usage; do not restore old product mappings. D-20261126-03 through -06: typed name, no product STT/ruler, three interaction levels; cursor-ring redesign remains unverified and canvas tools are unchanged. NUI tests with synthetic landmarks are NOT proof of real webcam accuracy or robustness. Keep existing `data-testid` identifiers and only enable `NEXT_PUBLIC_TEST_HOOKS=1` for tests.
- For relevant work run `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `NEXT_PUBLIC_TEST_HOOKS=0 npm run build`, and relevant `e2e/` flows, then real camera tests when hardware is available. Report blocked gates instead of invented PASS.
- Asked to show or hide the "Lewati" (skip) button? Follow root `docs/SKIP_BUTTON.md`: use the switch, do not delete the component. The rule lives in `src/config/skip-button.ts`.
- Audit-only requests must not edit. Editing, commit, push, merge and deploy are separate permissions. Ujang owns installation/deployment unless the user explicitly changes this. A branch instruction from a historical session is not current permission.

After changes reconcile task-relevant CAN mandates, REVISIONS, NOW/WORKING_CONTEXT, handoff, architecture/run guide, root VERSION/CHANGELOG per root SOP. Product `DECISIONS.md` only changes through explicit Owner approval.

## Official Style 2.0 UI & Mascot Canonical Paths (Replace, Don't Layer)

- **Single official UI:** **Style 2.0** (`[data-ui="style-2"]`, Sketchbook Universe; `D-20261217-01`) is the ONLY frontend UI. Legacy neobrutalism, `110-r83-*` / `lc.css` / `bold.css` override layers, pre-Style-2.0 screens, legacy CSS (`00`–`105`), legacy feature flag (`NEXT_PUBLIC_UI_R83`), `public/assets/momo.svg`, `public/assets/momo-placeholder/`, and `proto-html/` have been removed.
- **Replace, Don't Layer rule:** Never stack new UI screens, CSS override layers, or mascot variants on top of old ones behind a feature flag. Replace in place with strict single-owner CSS (zero cross-file overrides) and remove superseded files in the same change.
- **Canonical Shell & Screens:** `src/app/SketchbookApp.tsx` -> `src/app/SketchbookShell.tsx`, `src/app/routes.ts`, `src/app/hooks/useAppState.ts`, `src/features/{cover,tutorial,level-select,canvas,world,ending,shared}/`, `src/components/onboarding/DreamLoader.tsx`, `src/components/thinman/` (Dual-Version Sketchbook & Alive), `src/nui/runtime/`.
- **Canonical Momo Mascot (programmatic kite SVG):** `src/components/momo/MomoAvatar.tsx`, `momo-engine.ts`, `momo-art.ts`, `momo-wing.ts`, styled cleanly by `surfaces.css` §12 + `PaperOverlay.tsx`, plus stage/bubble wrappers `src/features/shared/MomoStage.tsx` and `src/features/shared/SpeechBubble.tsx`. Never use static placeholder SVGs or PNGs for Momo.
- **Canonical Stylesheets (Zero-Overlap):** `app/globals.css` imports ONLY `app/styles/fonts.css` through `thinman.css` via CSS Cascade Layers (`@layer`), plus colocated feature CSS (`cover.css`, `tutorial.css`, `level-select.css`, `canvas.css`, `world.css`, `ending.css`, `DreamLoader.css`).
