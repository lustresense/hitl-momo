"""FastAPI router for Sketchbook Universe MEEGA+ survey endpoints."""

import csv
import io
import sqlite3
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, Query, status
from fastapi.responses import Response

if __package__ == "backend.survei":
    from backend.app.auth import current_user
    from backend.app.db import get_db
else:
    from app.auth import current_user
    from app.db import get_db

from .db import (
    compute_summary,
    get_survei_db,
    insert_submission,
    list_response_schools,
    query_submissions,
)
from .schema import (
    CSV_COLUMNS,
    EV02_DEFAULT_SINGLE_MODE,
    PX_CODES,
    SchoolOption,
    SurveySubmissionIn,
    SurveySubmissionOut,
    USABILITY_CODES,
)

router = APIRouter(prefix="/api/survei", tags=["survei"])

_FORMULA_PREFIXES = ("=", "+", "-", "@", "\t", "\r")


def _sanitize_csv_cell(value: Any) -> str:
    if value is None:
        text = ""
    elif isinstance(value, list):
        text = "; ".join(str(v) for v in value)
    else:
        text = str(value)
    if text and text[0] in _FORMULA_PREFIXES:
        text = "'" + text
    return text


def _build_csv_bytes(items: List[Dict[str, Any]]) -> bytes:
    buf = io.StringIO()
    writer = csv.writer(buf, quoting=csv.QUOTE_ALL, lineterminator="\r\n")
    writer.writerow(CSV_COLUMNS)
    for item in items:
        answers = item.get("answers") or {}
        row = [
            item.get("created_at", ""),
            item.get("school_name", ""),
            item.get("respondent_name", ""),
            item.get("grade", ""),
            item.get("game_frequency", ""),
            item.get("cover_mode", ""),
            item.get("progress_reached", ""),
            *[answers.get(code, "") for code in USABILITY_CODES],
            *[answers.get(code, "") for code in PX_CODES],
            answers.get("EV-01", []),
            answers.get("EV-02", EV02_DEFAULT_SINGLE_MODE),
            answers.get("EV-03", ""),
            answers.get("EV-04", ""),
        ]
        writer.writerow([_sanitize_csv_cell(cell) for cell in row])
    return ("\ufeff" + buf.getvalue()).encode("utf-8")


def _resolve_guru_scope(user: sqlite3.Row) -> tuple[bool, Optional[int]]:
    """Return (is_empty_scope, forced_school_id) for role-based filtering."""
    if user["role"] == "guru":
        if user["school_id"] is None:
            return True, None
        return False, int(user["school_id"])
    return False, None


@router.get("/schools", response_model=List[SchoolOption])
def list_schools(conn: sqlite3.Connection = Depends(get_db)) -> List[Dict[str, Any]]:
    rows = conn.execute("SELECT id, name FROM schools ORDER BY name ASC").fetchall()
    return [{"id": int(r["id"]), "name": str(r["name"])} for r in rows]


@router.post(
    "/submissions",
    response_model=SurveySubmissionOut,
    status_code=status.HTTP_201_CREATED,
)
def submit_survey(
    payload: SurveySubmissionIn,
    conn: sqlite3.Connection = Depends(get_survei_db),
) -> Dict[str, Any]:
    row_id, created_at = insert_submission(
        conn,
        respondent_name=payload.respondent_name,
        school_id=payload.school_id,
        school_name=payload.school_name,
        grade=payload.grade,
        game_frequency=payload.game_frequency,
        cover_mode=payload.cover_mode,
        progress_reached=payload.progress_reached,
        answers=payload.answers,
    )
    return {"id": row_id, "created_at": created_at}


@router.get("/admin/responses")
def list_responses(
    school_id: Optional[int] = Query(default=None, ge=1),
    school_name: Optional[str] = Query(default=None),
    grade: Optional[str] = Query(default=None),
    cover_mode: Optional[str] = Query(default=None),
    user: sqlite3.Row = Depends(current_user),
    conn: sqlite3.Connection = Depends(get_survei_db),
) -> Dict[str, Any]:
    empty_scope, forced_school_id = _resolve_guru_scope(user)
    if empty_scope:
        return {
            "total": 0,
            "schools": [],
            "items": [],
            "summary": compute_summary([]),
        }

    items = query_submissions(
        conn,
        school_id=school_id,
        school_name=school_name,
        grade=grade,
        cover_mode=cover_mode,
        forced_school_id=forced_school_id,
    )
    schools = list_response_schools(conn, forced_school_id=forced_school_id)
    return {
        "total": len(items),
        "schools": schools,
        "items": items,
        "summary": compute_summary(items),
    }


@router.get("/admin/export.csv")
def export_responses_csv(
    school_id: Optional[int] = Query(default=None, ge=1),
    school_name: Optional[str] = Query(default=None),
    grade: Optional[str] = Query(default=None),
    cover_mode: Optional[str] = Query(default=None),
    user: sqlite3.Row = Depends(current_user),
    conn: sqlite3.Connection = Depends(get_survei_db),
) -> Response:
    empty_scope, forced_school_id = _resolve_guru_scope(user)
    if empty_scope:
        items: List[Dict[str, Any]] = []
    else:
        items = query_submissions(
            conn,
            school_id=school_id,
            school_name=school_name,
            grade=grade,
            cover_mode=cover_mode,
            forced_school_id=forced_school_id,
        )

    csv_bytes = _build_csv_bytes(items)
    return Response(
        content=csv_bytes,
        media_type="text/csv; charset=utf-8",
        headers={
            "Content-Disposition": 'attachment; filename="data-survei-sketchbook.csv"'
        },
    )
