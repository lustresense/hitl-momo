"""Unit & integration tests for backend/survei (stdlib unittest)."""

import csv
import io
import os
import shutil
import sqlite3
import tempfile
import unittest
from pathlib import Path

from fastapi import FastAPI
from fastapi.testclient import TestClient

try:
    from backend.app import auth as app_auth
    from backend.app import db as app_db
    from backend.survei import db as survei_db
    from backend.survei import router as survei_router
    from backend.survei.schema import (
        CSV_COLUMNS,
        PX_CODES,
        SURVEY_ITEMS,
        USABILITY_CODES,
    )
except ImportError:
    from app import auth as app_auth
    from app import db as app_db
    from survei import db as survei_db
    from survei import router as survei_router
    from survei.schema import (
        CSV_COLUMNS,
        PX_CODES,
        SURVEY_ITEMS,
        USABILITY_CODES,
    )


def _make_valid_payload(**overrides):
    answers = {code: 4 for code in (*USABILITY_CODES, *PX_CODES)}
    answers["EV-01"] = ["Cek & pilih tebakan Momo"]
    answers["EV-03"] = "Gambar bisa jatuh jadi benda nyata!"
    answers["EV-04"] = "Tombol hapus dibesarin sedikit."
    payload = {
        "respondent_name": "Budi",
        "school_name": "SMPN 1 Surabaya",
        "school_id": 1,
        "grade": "Kelas 8",
        "game_frequency": "Sering",
        "cover_mode": "Pointer: Mouse atau Sentuh",
        "progress_reached": "Tamat sampai Pusat Halaman",
        "answers": answers,
    }
    payload.update(overrides)
    return payload


class TestSurveiAPI(unittest.TestCase):
    def setUp(self):
        self.tmpdir = Path(tempfile.mkdtemp(prefix="survei_test_"))
        self.main_db_path = self.tmpdir / "momo.sqlite"
        self.survei_db_path = self.tmpdir / "survei.sqlite"

        self._orig_survei_env = os.environ.get("SURVEI_DB_PATH")
        self._orig_main_db_path = app_db.DB_PATH

        os.environ["SURVEI_DB_PATH"] = str(self.survei_db_path)
        app_db.DB_PATH = self.main_db_path

        app_db.init_db()
        survei_db.init_survei_db()

        with app_db.connect() as conn:
            conn.execute("INSERT INTO schools (id, name, address) VALUES (1, 'SMPN 1 Surabaya', 'Jl. Pacar')")
            conn.execute("INSERT INTO schools (id, name, address) VALUES (2, 'SMPN 2 Sidoarjo', 'Jl. Diponegoro')")
            conn.execute(
                "INSERT INTO users (id, email, name, password_hash, role, school_id) VALUES (1, 'admin@test.local', 'Admin', 'hash', 'admin', NULL)"
            )
            conn.execute(
                "INSERT INTO users (id, email, name, password_hash, role, school_id) VALUES (2, 'guru1@test.local', 'Guru 1', 'hash', 'guru', 1)"
            )
            self.admin_token = app_auth.create_session(conn, 1)
            self.guru1_token = app_auth.create_session(conn, 2)

        self.app = FastAPI()
        self.app.include_router(survei_router)
        self.client = TestClient(self.app)

    def tearDown(self):
        app_db.DB_PATH = self._orig_main_db_path
        if self._orig_survei_env is None:
            os.environ.pop("SURVEI_DB_PATH", None)
        else:
            os.environ["SURVEI_DB_PATH"] = self._orig_survei_env
        shutil.rmtree(self.tmpdir, ignore_errors=True)

    def test_canonical_item_count(self):
        self.assertEqual(len(SURVEY_ITEMS), 45)
        self.assertEqual(len(USABILITY_CODES), 11)
        self.assertEqual(len(PX_CODES), 24)
        self.assertEqual(len(CSV_COLUMNS), 46)  # waktu + sekolah + 44 proto items

    def test_get_schools_public(self):
        res = self.client.get("/api/survei/schools")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(
            res.json(),
            [
                {"id": 1, "name": "SMPN 1 Surabaya"},
                {"id": 2, "name": "SMPN 2 Sidoarjo"},
            ],
        )

    def test_submit_valid_single_mode_defaults_ev02(self):
        res = self.client.post("/api/survei/submissions", json=_make_valid_payload())
        self.assertEqual(res.status_code, 201)
        body = res.json()
        self.assertIsInstance(body["id"], int)
        self.assertIn("created_at", body)

        # Verify WAL mode is active
        conn = sqlite3.connect(str(self.survei_db_path))
        mode = conn.execute("PRAGMA journal_mode").fetchone()[0]
        conn.close()
        self.assertEqual(mode.lower(), "wal")

        # Verify EV-02 default
        admin_res = self.client.get(
            "/api/survei/admin/responses",
            headers={"Authorization": f"Bearer {self.admin_token}"},
        )
        self.assertEqual(admin_res.status_code, 200)
        data = admin_res.json()
        self.assertEqual(data["total"], 1)
        self.assertEqual(data["items"][0]["answers"]["EV-02"], "Cuma pakai satu mode")
        self.assertEqual(data["summary"]["avg_usability"], 4.0)
        self.assertEqual(data["summary"]["avg_player_experience"], 4.0)

    def test_submit_both_modes_requires_ev02(self):
        bad = _make_valid_payload(cover_mode="Cobain dua-duanya")
        res = self.client.post("/api/survei/submissions", json=bad)
        self.assertEqual(res.status_code, 422)

        good = _make_valid_payload(cover_mode="Cobain dua-duanya")
        good["answers"]["EV-02"] = "Dua-duanya nyaman"
        res_ok = self.client.post("/api/survei/submissions", json=good)
        self.assertEqual(res_ok.status_code, 201)

    def test_validation_rejects_missing_school_and_bad_likert(self):
        no_school = _make_valid_payload(school_name="   ")
        self.assertEqual(self.client.post("/api/survei/submissions", json=no_school).status_code, 422)

        bad_grade = _make_valid_payload(grade="Kelas 10")
        self.assertEqual(self.client.post("/api/survei/submissions", json=bad_grade).status_code, 422)

        bad_u = _make_valid_payload()
        bad_u["answers"]["U-01"] = 6
        self.assertEqual(self.client.post("/api/survei/submissions", json=bad_u).status_code, 422)

        bool_px = _make_valid_payload()
        bool_px["answers"]["PX-01"] = True
        self.assertEqual(self.client.post("/api/survei/submissions", json=bool_px).status_code, 422)

        empty_ev01 = _make_valid_payload()
        empty_ev01["answers"]["EV-01"] = []
        self.assertEqual(self.client.post("/api/survei/submissions", json=empty_ev01).status_code, 422)

        long_ev03 = _make_valid_payload()
        long_ev03["answers"]["EV-03"] = "a" * 2001
        self.assertEqual(self.client.post("/api/survei/submissions", json=long_ev03).status_code, 422)

    def test_admin_responses_auth_and_guru_isolation(self):
        # Unauthenticated blocked
        self.assertEqual(self.client.get("/api/survei/admin/responses").status_code, 401)
        self.assertEqual(self.client.get("/api/survei/admin/export.csv").status_code, 401)

        # Insert 1 response for school 1, 1 for school 2
        self.client.post("/api/survei/submissions", json=_make_valid_payload(school_id=1, school_name="SMPN 1 Surabaya", grade="Kelas 7"))
        p2 = _make_valid_payload(school_id=2, school_name="SMPN 2 Sidoarjo", grade="Kelas 9", respondent_name="Siti")
        for code in USABILITY_CODES:
            p2["answers"][code] = 2
        self.client.post("/api/survei/submissions", json=p2)

        # Admin sees both
        adm = self.client.get(
            "/api/survei/admin/responses",
            headers={"Authorization": f"Bearer {self.admin_token}"},
        )
        self.assertEqual(adm.status_code, 200)
        self.assertEqual(adm.json()["total"], 2)
        self.assertEqual(adm.json()["summary"]["avg_usability"], 3.0)

        # Admin filter by grade
        adm_g9 = self.client.get(
            "/api/survei/admin/responses?grade=Kelas+9",
            headers={"Authorization": f"Bearer {self.admin_token}"},
        )
        self.assertEqual(adm_g9.json()["total"], 1)
        self.assertEqual(adm_g9.json()["items"][0]["respondent_name"], "Siti")

        # Guru 1 only sees school 1 even when passing school_id=2
        g1 = self.client.get(
            "/api/survei/admin/responses",
            headers={"Authorization": f"Bearer {self.guru1_token}"},
        )
        self.assertEqual(g1.status_code, 200)
        self.assertEqual(g1.json()["total"], 1)
        self.assertEqual(g1.json()["items"][0]["school_id"], 1)
        self.assertEqual(g1.json()["schools"], ["SMPN 1 Surabaya"])

        g1_cross = self.client.get(
            "/api/survei/admin/responses?school_id=2",
            headers={"Authorization": f"Bearer {self.guru1_token}"},
        )
        self.assertEqual(g1_cross.status_code, 200)
        self.assertEqual(g1_cross.json()["total"], 0)

    def test_csv_export_bom_headers_and_formula_protection(self):
        payload = _make_valid_payload(
            respondent_name="=CMD|'/C calc'!A0",
            school_name="+SMPN Bahaya",
        )
        payload["answers"]["EV-03"] = "-1+1"
        payload["answers"]["EV-04"] = "@SUM(A1:A2)"
        self.assertEqual(self.client.post("/api/survei/submissions", json=payload).status_code, 201)

        res = self.client.get(
            "/api/survei/admin/export.csv",
            headers={"Authorization": f"Bearer {self.admin_token}"},
        )
        self.assertEqual(res.status_code, 200)
        self.assertEqual(
            res.headers["content-disposition"],
            'attachment; filename="data-survei-sketchbook.csv"',
        )
        self.assertTrue(res.content.startswith(b"\xef\xbb\xbf"))

        text = res.content.decode("utf-8-sig")
        rows = list(csv.reader(io.StringIO(text)))
        self.assertEqual(rows[0], CSV_COLUMNS)
        self.assertEqual(len(rows), 2)
        row = dict(zip(rows[0], rows[1]))
        self.assertEqual(row["sekolah"], "'+SMPN Bahaya")
        self.assertEqual(row["PR-01"], "'=CMD|'/C calc'!A0")
        self.assertEqual(row["EV-03"], "'-1+1")
        self.assertEqual(row["EV-04"], "'@SUM(A1:A2)")


if __name__ == "__main__":
    unittest.main()
