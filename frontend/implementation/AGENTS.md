# Can Frontend Implementation SOP

Start from root [`AGENTS.md`](../../AGENTS.md) and [`contexts/can/AGENTS.md`](../../contexts/can/AGENTS.md) (read their required docs in full). Then read `docs/execution/ARCHITECTURE_ACTUAL.md`, `docs/execution/RUN_GUIDE.md`, and task-relevant code/tests.

## Mandatory Style 2.0 & Architecture Rules

- **Single UI system:** **Style 2.0** (`[data-ui="style-2"]`) is the only official UI across student screens, `/preview/*`, and `/nui-lab/*`. Always read [`docs/design/VISUAL-STYLE.md`](../../docs/design/VISUAL-STYLE.md) and [`docs/design/MOMO.md`](../../docs/design/MOMO.md) before editing UI, CSS, `DreamLoader`, or Momo.
- **Replace, Don't Layer:** Edit in place. No CSS override layers, no style feature flags, no hard-offset 0-blur shadows, no thick dark ink UI borders, no legacy webfonts (`Inter`/`Plus Jakarta Sans`). Exception: `app/styles/thinman.css` (hand-drawn illustration lines per `VISUAL-STYLE.md` §1).
- **One Momo:** `src/components/momo/` (`MomoAvatar.tsx`, `momo-engine.ts`, `momo-art.ts`, `momo-wing.ts`); loader copy in `src/components/onboarding/DreamLoader.tsx` with identical colors. Outline-free, zero `#2E0D06`/`#380C02`, appearance owned solely by `app/styles/momo-character.css`; wrapper class `.s2-momo` and position/bubble in `app/styles/momo.css`.
- **4 Client Layers:** Presentation (`app/`, `src/features/`, `src/components/`), Game Engine (`src/game/`, KAPLAY 3001), Edge Input (`src/nui/`, `src/camera/`, `src/input/` — no camera frames sent to server), Domain/API (`src/domain/`, `src/api/`, `src/prediction/`, `src/events/`).
- **Data & safety:** Never fabricate `REAL` predictions, logs, or API responses. Keep `data-testid` attributes intact; only enable `NEXT_PUBLIC_TEST_HOOKS=1` for tests. Skip button toggle follows [`docs/SKIP_BUTTON.md`](../../docs/SKIP_BUTTON.md) (`src/config/skip-button.ts`) — do not delete the button.

## Verification Gates

Run inside `frontend/implementation/`: `npm run typecheck`, `npm run lint`, relevant Vitest suites (always include `tests/features/shared/momo-style-2.test.ts` and `tests/features/shared/style-2-guard.test.ts`), and `NEXT_PUBLIC_TEST_HOOKS=0 npm run build`. Capture screenshots for UI/Momo edits. Report `NOT_TESTED` honestly (e.g., physical webcam).
