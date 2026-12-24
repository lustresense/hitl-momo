# Dias — Agent SOP and Documentation Router

Mandatory for any AI agent or fresh session assisting **Dias** or touching `backend/`, `frontend/admin/`, `train/`, `weights/`, or backend `deploy/`. Always start from root [`AGENTS.md`](../../AGENTS.md).

## Mandatory Reading Order (Before Planning or Editing)

1. Root [`AGENTS.md`](../../AGENTS.md) — shared workspace rules and Client-Side vs Server-Side boundaries.
2. [`contexts/dias/README.md`](README.md) — verified Dias source map and local setup.
3. [`contexts/dias/NOW.md`](NOW.md) — current status, evidence, and blockers.
4. `contracts/README.md` and `contracts/API_INVENTORY.md` — before touching any endpoint, payload, or schema.
5. Relevant live source, tests, model config, and deploy files (`backend/`, `frontend/admin/`, `train/`, `weights/`, `deploy/`).

## Scope, Rules & Commit Identity

- **Scope:** FastAPI, model inference and training, model weights/labels, SQLite database, classroom persistence, teacher/admin dashboard, backend deployment.
- **Separate SOP:** `contexts/can/SOUL.md` is **not** Dias's operating policy; do not apply Can's personal rules to Dias's tasks.
- **Boundaries:** Preserve manual training workflows and genuine model/version metadata. Changes affecting the student game or shared API contracts require coordination with **Can** (`contexts/can/AGENTS.md`).
- **Commit identity:** set `git config user.name "MuhammadDias"` and `git config user.email "189782132+MuhammadDias@users.noreply.github.com"`. Never add `Co-Authored-By` or any AI attribution line.

Dias has no personal AI instruction file in the source repository. This router was structured from the source tree; Dias may replace it with an official instruction file, which should be imported and referenced rather than overwritten.
