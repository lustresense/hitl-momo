# Repository Agent Entry Point — Sketchbook Universe

Universal entry point for **Can**, **Dias**, and any AI agent or fresh session (Antigravity, Claude Code, Codex, Helium, etc.). One monorepo, two clearly separated scopes: **Can** (student game) and **Dias** (backend, ML, admin). `contexts/` is the role context registry, **not** an archive.

**Mandatory:** Read and strictly obey the router and linked docs for the person you are assisting. Do not assume nested files or chat history are loaded automatically. If a required file cannot be opened, say so.

## 1. Routing & Mandatory Doc Compliance

1. First check branch and status: `git branch --show-current`, `git rev-parse HEAD`, `git status --short`. Confirm whether the task is read-only audit, edit, commit, push, merge, or deploy.
2. **Assisting Can / student game / UI / Momo / KAPLAY / NUI** (`frontend/implementation/`): open [`contexts/can/AGENTS.md`](contexts/can/AGENTS.md) and read its required docs **in full and in order** before editing.
3. **Assisting Dias / ML / backend / DB / admin** (`backend/`, `train/`, `weights/`, `frontend/admin/`): open [`contexts/dias/AGENTS.md`](contexts/dias/AGENTS.md) and follow its required reading order. Can's personal SOP (`SOUL.md`) is **not** Dias's policy.
4. **Shared work** (`contracts/`, `deploy/`, root `VERSION`, `CHANGELOG.md`): open **both** routers plus `contracts/README.md` and `contracts/API_INVENTORY.md`. Do not edit the other person's code or breaking contracts without coordination.
5. **Active branches:** `main` is the active shared branch for all agents (including Dias; push and merge here). `dev-can` is Can's personal development branch — do not edit, commit, or push to `dev-can` unless Can explicitly asks in that session. Other branches: `devclaude-can`, `research-can`. Old session permissions never carry over automatically.

## 2. Client-Side vs Server-Side Placement Rules

| Layer | Location | Scope | Placement Rule |
|---|---|---|---|
| Presentation / UI (Style 2.0) | `frontend/implementation/{app,src/features,src/components}/` | Can | Screens, Style 2.0 CSS, Momo & Thinman, Top-3/confidence display |
| Game Engine (60fps) | `frontend/implementation/src/game/` | Can | KAPLAY 3001 loop, physics, colliders, stage geometry |
| Edge Input / Perception | `frontend/implementation/src/{nui,camera,input}/` | Can | MediaPipe WASM (*client-side ML*), pointer/touch; **no camera frames sent to server** |
| Domain & API Adapter | `frontend/implementation/src/{domain,api,prediction,events}/` | Can | Flow state machine, IndexedDB outbox, REST client |
| Admin Dashboard | `frontend/admin/` | Dias | Teacher/admin web app (`/admin*`) |
| Server API, Auth, ML, DB | `backend/`, `weights/`, `train/` | Dias | Required for shared DB, auth/secrets, Keras `/predict`, CSV/ZIP export |
| Contracts & Proxy | `contracts/`, `deploy/Caddyfile*` | Can dan Dias | Only HTTP JSON bridge between Client and Server |

*Rule of thumb:* 60fps / direct input / canvas → **Client** (`frontend/implementation/`). Shared DB / auth / Keras model → **Server** (`backend/`).

## 3. Canonical Docs Map

| Need | Canonical Path |
|---|---|
| Can SOP & governance | `contexts/can/AGENTS.md` → `SOUL.md` → `DECISIONS.md` → `SOURCE_OF_TRUTH.md` |
| Can live state | `contexts/can/NOW.md`, `SESSION_HANDOFF.md`, `REVISIONS.md`, `WORKING_CONTEXT.md`, `PROJECT_MEMORY.md`, `project/OWNER_MANDATES.md` |
| Visual Style 2.0 & Momo | [`docs/design/VISUAL-STYLE.md`](docs/design/VISUAL-STYLE.md), [`docs/design/MOMO.md`](docs/design/MOMO.md), [`.agents/skills/sketchbook-style-2/SKILL.md`](.agents/skills/sketchbook-style-2/SKILL.md) |
| Frontend runbook & arch | `frontend/implementation/{AGENTS,README}.md`, `docs/execution/{ARCHITECTURE_ACTUAL,RUN_GUIDE}.md`, `.agents/skills/style2-dev-stack/SKILL.md` |
| Dias router & docs | `contexts/dias/AGENTS.md` → `README.md` → `NOW.md` |
| Shared overview / setup / arch | `README.md`, `SETUP.md`, `NOW.md`, `docs/architecture/README.md`, `docs/SKIP_BUTTON.md` |
| Versioning | Root `VERSION`, `CHANGELOG.md`, `scripts/bump_version.py` |
| Quarantine archive (NON-ACTIVE) | [`docs/history/README.md`](docs/history/README.md) — **do not read as active instructions** |

## 4. Evidence, Versioning & Separate Commit Identities

- Keep evidence classes honest (`STATIC_ONLY`, `NOT_TESTED`, `UNIT_ONLY`, `MOCK_MODEL`, `REAL_MODEL`, E2E, physical webcam). Never invent PASS.
- Single-version policy via `python3 scripts/bump_version.py` (check with `--check`). `CHANGELOG.md` tracks technical versions; `contexts/can/DECISIONS.md` tracks Can's product decisions.
- **Git commit identity (strictly separate, ZERO AI attribution trailers in either):**
  - **Can:** `git config user.name "Farchan Deano Muhammad"` & `git config user.email "230010308+lustresense@users.noreply.github.com"`
  - **Dias:** `git config user.name "MuhammadDias"` & `git config user.email "189782132+MuhammadDias@users.noreply.github.com"`
  - Never add `Co-Authored-By`, `Claude-Session`, or any AI attribution line.
- **Shared status sync:** Whenever a significant feature, contract, or decision update lands on `main`, update the top `Update terakhir` block in [`README.md`](README.md) (5–6 lines max, snapshot only) and add a newest-first entry in [`NOW.md`](NOW.md) (stating **who**, **what**, and **cross-team impact**) so both Can's and Dias's agents stay aligned. Keep full release history in `CHANGELOG.md`.
- Never force-push, leak secrets, commit `.env`/`*.sqlite`/student data, or touch the other person's code without approval.
