# Sketchbook Universe — Team Operating Model (Can)

```text
                           CAN
             PRODUCT, DESIGN & FRONTEND LEAD
                     FINAL APPROVER
                            │
        ┌───────────────────┴───────────────────┐
        │                                       │
        ▼                                       ▼
    R&D / DESIGN                            IT TEAM
(Discussion / Visual R&D)           (Orchestrator & Workers)
        │                                       │
        ▼                                       ▼
DECISIONS.md & docs/design/*       frontend/implementation/ + tests
```

## Can

Product, visual direction, student UX, and frontend lead for Sketchbook Universe (`frontend/implementation/`, `contexts/can/`):
- defines goals and chooses direction;
- approves substantive product/research decisions (`contexts/can/DECISIONS.md`);
- approves visual direction (`docs/design/VISUAL-STYLE.md`, `docs/design/MOMO.md`);
- accepts/rejects R&D and IT proposals.

## Dias (Partner Scope — Separate Router)

Model/ML inference, training, FastAPI backend, SQLite database, and admin dashboard (`backend/`, `weights/`, `train/`, `frontend/admin/`, `contexts/dias/`). Cross-scope changes coordinate via `contracts/` and both routers (`contexts/can/AGENTS.md` and `contexts/dias/AGENTS.md`).

## AI Agent Roles

- **Discussion / R&D AI:** product reasoning, UX/gameplay critique, research synthesis. Does not pretend to hold local repo state.
- **IT Orchestrator:** direct session (Antigravity, Claude Code, Codex, Helium, etc.) inspecting real code, executing or delegating bounded tasks, verifying, and reconciling docs.
- **IT Worker:** explicitly delegated `ROLE: WORKER` executing bounded file scope and reporting results; cannot alter governance or approve product decisions.

## Shared Operational Flow (Active)

The repository itself is the single shared workspace (legacy `.ops/inbox/*` is archived in `docs/history/can/ops-archive/`):
- Approved product decisions → `contexts/can/DECISIONS.md`
- Visual & mascot specs → `docs/design/VISUAL-STYLE.md` & `docs/design/MOMO.md`
- Live status & cross-session continuity → `contexts/can/NOW.md` & `contexts/can/SESSION_HANDOFF.md`
- Active engineering docs → `frontend/implementation/docs/execution/{ARCHITECTURE_ACTUAL,RUN_GUIDE}.md`
- Version log → root `VERSION` & `CHANGELOG.md`
