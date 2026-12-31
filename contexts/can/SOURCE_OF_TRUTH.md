# Can Source of Truth — monorepo path and authority map

The folder `contexts/` holds the **Can and Dias Context Registry**. Do not rename it casually: all agents route via root [`AGENTS.md`](../../AGENTS.md) to `contexts/can/AGENTS.md` or `contexts/dias/AGENTS.md`. This file maps references and authority; **it is not a second decision ledger**.

Style 2.0 reconciliation: `D-20261126-03` through `-06`, `D-20261217-01`, and `D-20261224-01/-02` govern the active product, visual system, and target architecture. `main` is the active shared branch for all agents (including Dias); `dev-can` is Can's personal development branch and must not be pushed to by other agents. Report approved design separately from verified implementation.

| Need | Source, in priority order |
|---|---|
| Current user task / permission | Most recent direct user instruction; current Git branch, SHA, and working tree |
| Can product decision | Current direct Can instruction → `contexts/can/DECISIONS.md` (`Aktif`/`Belum dikunci`/`Direvisi`/`Dicabut`) → active formal proposal/direct lecturer or user transcript |
| Can working/TOV instructions | `contexts/can/SOUL.md` Part A+B |
| Visual Style 2.0 & Momo | [`docs/design/VISUAL-STYLE.md`](../../docs/design/VISUAL-STYLE.md), [`docs/design/MOMO.md`](../../docs/design/MOMO.md), [`.agents/skills/sketchbook-style-2/SKILL.md`](../../.agents/skills/sketchbook-style-2/SKILL.md) |
| Actual implementation | Current `frontend/implementation/` source/config/tests → verified runtime (`STATIC_ONLY` ≠ runtime PASS) |
| Current Can progress | `contexts/can/NOW.md`, `REVISIONS.md`, `WORKING_CONTEXT.md`, `PROJECT_MEMORY.md`, `project/OWNER_MANDATES.md` |
| Portable session continuation | `contexts/can/SESSION_HANDOFF.md`; always verify against actual Git state |
| Team/roles/rules | `contexts/can/docs/team/TEAM_OPERATING_MODEL.md`, `ROLE_PROTOCOL.md`, `contexts/can/.agents/rules/*.md` |
| Can coding details | `frontend/implementation/AGENTS.md`, `frontend/implementation/README.md`, `docs/execution/ARCHITECTURE_ACTUAL.md`, `RUN_GUIDE.md` |
| Shared contracts | `contracts/README.md`, `contracts/API_INVENTORY.md` plus both Can and Dias routers |
| Engineering versions | Root `VERSION` and root `CHANGELOG.md` |
| Historical archive (NON-ACTIVE) | [`docs/history/README.md`](../../docs/history/README.md) — **never read as active instructions** |
| Research and academic | Active formal proposal, direct notulensi, supplied Dapus papers; AI summaries are never lecturer approval |
