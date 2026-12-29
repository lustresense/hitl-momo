"""SQLite storage layer for Sketchbook Universe MEEGA+ survey responses."""

import json
import os
import sqlite3
import threading
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, Iterator, List, Optional, Tuple

from .schema import PX_CODES, USABILITY_CODES

_DEFAULT_DB_PATH = Path(__file__).resolve().parents[1] / "data" / "survei.sqlite"

SURVEI_SCHEMA = """
CREATE TABLE IF NOT EXISTS survey_submissions (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at        TEXT NOT NULL,
    respondent_name   TEXT NOT NULL,
    school_id         INTEGER,
    school_name       TEXT NOT NULL,
    grade             TEXT NOT NULL,
    game_frequency    TEXT NOT NULL,
    cover_mode        TEXT NOT NULL,
    progress_reached  TEXT NOT NULL,
    answers_json      TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_survey_school_id ON survey_submissions(school_id);
CREATE INDEX IF NOT EXISTS idx_survey_school_name ON survey_submissions(school_name);
CREATE INDEX IF NOT EXISTS idx_survey_grade ON survey_submissions(grade);
CREATE INDEX IF NOT EXISTS idx_survey_cover_mode ON survey_submissions(cover_mode);
CREATE INDEX IF NOT EXISTS idx_survey_created_at ON survey_submissions(created_at);
"""

_INIT_LOCK = threading.Lock()
_INITIALIZED_PATHS = set()


def get_survei_db_path() -> Path:
    env_path = os.getenv("SURVEI_DB_PATH")
    if env_path and env_path.strip():
        return Path(env_path.strip())
    return _DEFAULT_DB_PATH


def _open_connection(db_path: Path) -> sqlite3.Connection:
    db_path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(db_path), timeout=10.0, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode = WAL")
    conn.execute("PRAGMA busy_timeout = 5000")
    return conn


def init_survei_db(db_path: Optional[Path] = None) -> Path:
    target = Path(db_path) if db_path is not None else get_survei_db_path()
    resolved = str(target.resolve())
    with _INIT_LOCK:
        target.parent.mkdir(parents=True, exist_ok=True)
        conn = _open_connection(target)
        try:
            conn.executescript(SURVEI_SCHEMA)
            conn.commit()
        finally:
            conn.close()
        _INITIALIZED_PATHS.add(resolved)
    return target


def _ensure_initialized(db_path: Path) -> None:
    resolved = str(db_path.resolve())
    if resolved not in _INITIALIZED_PATHS or not db_path.exists():
        init_survei_db(db_path)


@contextmanager
def connect_survei(db_path: Optional[Path] = None) -> Iterator[sqlite3.Connection]:
    target = Path(db_path) if db_path is not None else get_survei_db_path()
    _ensure_initialized(target)
    conn = _open_connection(target)
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def get_survei_db() -> Iterator[sqlite3.Connection]:
    """FastAPI dependency: one SQLite connection per request."""
    with connect_survei() as conn:
        yield conn


def insert_submission(
    conn: sqlite3.Connection,
    *,
    respondent_name: str,
    school_id: Optional[int],
    school_name: str,
    grade: str,
    game_frequency: str,
    cover_mode: str,
    progress_reached: str,
    answers: Dict[str, Any],
) -> Tuple[int, str]:
    created_at = datetime.now(timezone.utc).isoformat()
    answers_json = json.dumps(answers, ensure_ascii=False)
    cur = conn.execute(
        """
        INSERT INTO survey_submissions (
            created_at,
            respondent_name,
            school_id,
            school_name,
            grade,
            game_frequency,
            cover_mode,
            progress_reached,
            answers_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            created_at,
            respondent_name,
            school_id,
            school_name,
            grade,
            game_frequency,
            cover_mode,
            progress_reached,
            answers_json,
        ),
    )
    return int(cur.lastrowid), created_at


def _row_to_dict(row: sqlite3.Row) -> Dict[str, Any]:
    answers = json.loads(row["answers_json"])
    return {
        "id": row["id"],
        "created_at": row["created_at"],
        "respondent_name": row["respondent_name"],
        "school_id": row["school_id"],
        "school_name": row["school_name"],
        "grade": row["grade"],
        "game_frequency": row["game_frequency"],
        "cover_mode": row["cover_mode"],
        "progress_reached": row["progress_reached"],
        "answers": answers,
    }


def query_submissions(
    conn: sqlite3.Connection,
    *,
    school_id: Optional[int] = None,
    school_name: Optional[str] = None,
    grade: Optional[str] = None,
    cover_mode: Optional[str] = None,
    forced_school_id: Optional[int] = None,
) -> List[Dict[str, Any]]:
    clauses: List[str] = []
    params: List[Any] = []

    if forced_school_id is not None:
        clauses.append("school_id = ?")
        params.append(forced_school_id)
    if school_id is not None:
        clauses.append("school_id = ?")
        params.append(school_id)
    if school_name is not None and school_name.strip():
        clauses.append("school_name = ?")
        params.append(school_name.strip())
    if grade is not None and grade.strip():
        clauses.append("grade = ?")
        params.append(grade.strip())
    if cover_mode is not None and cover_mode.strip():
        clauses.append("cover_mode = ?")
        params.append(cover_mode.strip())

    where_sql = f" WHERE {' AND '.join(clauses)}" if clauses else ""
    sql = f"""
        SELECT
            id,
            created_at,
            respondent_name,
            school_id,
            school_name,
            grade,
            game_frequency,
            cover_mode,
            progress_reached,
            answers_json
        FROM survey_submissions{where_sql}
        ORDER BY created_at DESC, id DESC
    """
    rows = conn.execute(sql, tuple(params)).fetchall()
    return [_row_to_dict(r) for r in rows]


def list_response_schools(
    conn: sqlite3.Connection,
    *,
    forced_school_id: Optional[int] = None,
) -> List[str]:
    if forced_school_id is not None:
        rows = conn.execute(
            "SELECT DISTINCT school_name FROM survey_submissions WHERE school_id = ? ORDER BY school_name ASC",
            (forced_school_id,),
        ).fetchall()
    else:
        rows = conn.execute(
            "SELECT DISTINCT school_name FROM survey_submissions ORDER BY school_name ASC"
        ).fetchall()
    return [str(r["school_name"]) for r in rows]


def compute_summary(items: List[Dict[str, Any]]) -> Dict[str, Any]:
    if not items:
        return {
            "avg_usability": None,
            "avg_player_experience": None,
            "avg_overall": None,
            "by_grade": {},
            "by_cover_mode": {},
        }

    u_vals: List[int] = []
    px_vals: List[int] = []
    by_grade: Dict[str, int] = {}
    by_cover_mode: Dict[str, int] = {}

    for item in items:
        grade = item["grade"]
        by_grade[grade] = by_grade.get(grade, 0) + 1
        mode = item["cover_mode"]
        by_cover_mode[mode] = by_cover_mode.get(mode, 0) + 1

        answers = item.get("answers") or {}
        for code in USABILITY_CODES:
            val = answers.get(code)
            if isinstance(val, int) and not isinstance(val, bool):
                u_vals.append(val)
        for code in PX_CODES:
            val = answers.get(code)
            if isinstance(val, int) and not isinstance(val, bool):
                px_vals.append(val)

    all_vals = u_vals + px_vals
    avg_u = round(sum(u_vals) / len(u_vals), 2) if u_vals else None
    avg_px = round(sum(px_vals) / len(px_vals), 2) if px_vals else None
    avg_all = round(sum(all_vals) / len(all_vals), 2) if all_vals else None

    return {
        "avg_usability": avg_u,
        "avg_player_experience": avg_px,
        "avg_overall": avg_all,
        "by_grade": by_grade,
        "by_cover_mode": by_cover_mode,
    }
