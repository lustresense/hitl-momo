# Can — Agent SOP and Documentation Router

Mandatory for any AI agent or fresh session working on **Can's** scope (student UI/UX, Momo, gameplay, drawing, HITL interface, NUI, `frontend/implementation/`). Always start from root [`AGENTS.md`](../../AGENTS.md). All paths below are relative to repository root.

## Mandatory Reading Order (Before Planning or Editing)

1. `contexts/can/SOUL.md` — Can's working policy, *Cermin Jujur*, anti-hallucination rules, and Tone of Voice.
2. `contexts/can/DECISIONS.md` — product decisions (`Aktif`, `Direvisi`, `Dicabut`, `Belum dikunci`). AI suggestions never self-approve product features.
3. `contexts/can/SOURCE_OF_TRUTH.md` — authority hierarchy and monorepo path map.
4. Live work snapshots (always verify against actual Git SHA and source): `contexts/can/NOW.md`, root `NOW.md`, `contexts/can/SESSION_HANDOFF.md`, `contexts/can/REVISIONS.md`, `contexts/can/WORKING_CONTEXT.md`, `contexts/can/PROJECT_MEMORY.md`, `contexts/can/project/OWNER_MANDATES.md`.
5. Team & rules: `contexts/can/docs/team/TEAM_OPERATING_MODEL.md`, `ROLE_PROTOCOL.md`, and the 6 files in `contexts/can/.agents/rules/*.md`. Load task-relevant `contexts/can/.agents/skills/*/SKILL.md` only when needed.
6. **Before ANY UI, CSS, `DreamLoader`, or Momo edit:** read [`docs/design/VISUAL-STYLE.md`](../../docs/design/VISUAL-STYLE.md), [`docs/design/MOMO.md`](../../docs/design/MOMO.md), and [`.agents/skills/sketchbook-style-2/SKILL.md`](../../.agents/skills/sketchbook-style-2/SKILL.md).
7. **Before frontend coding:** read `frontend/implementation/AGENTS.md`, `frontend/implementation/README.md`, `frontend/implementation/docs/execution/ARCHITECTURE_ACTUAL.md`, and `frontend/implementation/docs/execution/RUN_GUIDE.md`. Historical handoffs live in `docs/history/frontend-docs/execution-handoffs/` (non-active reference only, e.g., old NUI lab auto-lock notes).

Before substantial edits, briefly state branch/SHA, scope, controlling decision IDs, permissions, and evidence gaps. Audit-only request = zero edits.

## Scope & Core Product Invariants

- **Can owns:** student UI, canvas, drawing flow, Top-3/confidence **display**, Accept/Correct/Override UI, Redraw (recovery only, **not** a 4th decision), NUI, 2D KAPLAY game, Momo text bubbles (no voice/NLP/LLM). Target: SMP grades 7–9. Hierarchy: Interaksi → Gameplay/Storyline → Edukasi.
- **Dias owns:** model/prediction/confidence generation, backend, database, logging storage, training, dashboard/admin. Cross-scope changes require `contexts/dias/AGENTS.md` + `contracts/` + coordination.
- **Active branches:** `main` is the active shared branch for all agents (push and merge here; Dias gets Can's work from `main`). `dev-can` is Can's personal development branch — never edit, commit, or push to `dev-can` unless Can explicitly asks. Other branches: `devclaude-can`, `research-can`. Edit, commit, push, merge, and deploy are separate permissions.
- **Identity:** commit as `Farchan Deano Muhammad <230010308+lustresense@users.noreply.github.com>` with zero AI attribution trailers.
- **No competing docs:** never treat `docs/history/` as active instructions. After authorized changes, reconcile affected docs (`NOW.md`, `SESSION_HANDOFF.md`, `REVISIONS.md`, `OWNER_MANDATES.md`, `ARCHITECTURE_ACTUAL.md`, `RUN_GUIDE.md`, `VERSION`, `CHANGELOG.md`). Update `DECISIONS.md` only with explicit Can approval (`SOUL.md` §6).
- **Visual consistency & visual fixes:** the single source of truth is [`docs/design/VISUAL-STYLE.md`](../../docs/design/VISUAL-STYLE.md) and [`docs/design/MOMO.md`](../../docs/design/MOMO.md). Every UI/CSS/visual change or bug fix must follow those docs (Style 2.0 tokens, surfaces, motion, Momo rules); if code and docs disagree, code wins for the fix, then update both docs in the same change.
- **Quality gates:** `npm run typecheck`, `npm run lint`, relevant Vitest suites (including `momo-style-2.test.ts` & `style-2-guard.test.ts`), `NEXT_PUBLIC_TEST_HOOKS=0 npm run build`, screenshots for UI changes, and `python3 scripts/verify_agent_bootstrap.py`. Report `NOT_TESTED` honestly (e.g., physical webcam).
