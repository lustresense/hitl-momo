"""Tes skrip analisis dengan data sintetis buatan tes (bukan data benchmark asli)."""
import csv
import pathlib
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import analyze_nui_tasks as A  # noqa: E402

COLS = ["schema", "sessionId", "trialIndex", "subject", "lighting", "distanceCm", "yoloEnabled", "kind", "targetZone",
        "firedZone", "targetXPct", "targetYPct", "holdMs", "outcome", "timeToFireMs", "holdStarts", "handPresentPct",
        "twoHandsPct", "detectHz", "cursorJitterPx", "lowLightPct", "rescuePct", "startedAtIso", "durationMs"]


def _row(i, kind, outcome, t=None, light="normal"):
    return {"schema": A.SCHEMA, "sessionId": "S1", "trialIndex": i, "subject": "P1", "lighting": light, "distanceCm": 50,
            "yoloEnabled": "false", "kind": kind, "targetZone": "", "firedZone": "", "targetXPct": "", "targetYPct": "",
            "holdMs": 1000, "outcome": outcome, "timeToFireMs": "" if t is None else t, "holdStarts": 1,
            "handPresentPct": 90, "twoHandsPct": 0, "detectHz": 28, "cursorJitterPx": "", "lowLightPct": 0, "rescuePct": 0,
            "startedAtIso": "2026-12-02T00:00:00Z", "durationMs": 2000}


def test_summary_and_outputs():
    with tempfile.TemporaryDirectory() as d:
        d = pathlib.Path(d)
        src = d / "in.csv"
        rows = [_row(0, "L1_DIRECT", "success", 1000), _row(1, "L1_DIRECT", "success", 2000),
                _row(2, "L1_DIRECT", "timeout"), _row(3, "L1_DIRECT", "skipped"),
                _row(4, "L2_ZONE", "wrong_target", 2500)]
        with src.open("w", newline="") as fh:
            w = csv.DictWriter(fh, fieldnames=COLS)
            w.writeheader()
            w.writerows(rows)
        loaded = A.load_rows([src, src])  # dobel masukan tidak dihitung dua kali
        assert len(loaded) == 5
        s = A.summarize(loaded)
        l1 = next(x for x in s if x["kind"] == "L1_DIRECT")
        assert l1["n"] == 3 and l1["berhasil"] == 2
        assert abs(l1["berhasil_pct"] - 66.6667) < 0.01
        assert abs(l1["median_waktu_s"] - 1.5) < 1e-9
        l2 = next(x for x in s if x["kind"] == "L2_ZONE")
        assert l2["salah_target"] == 1 and l2["berhasil"] == 0
        assert A.main([str(src), "--out", str(d / "out")]) == 0
        md = (d / "out" / "ringkasan.md").read_text(encoding="utf-8")
        assert "Tingkat 1 (langsung)" in md and "66,7%" in md


def test_wilson_bounds():
    lo, hi = A._wilson(20, 20)
    assert 80 < lo < 100 and hi == 100
    assert A._wilson(0, 0) == (None, None)


if __name__ == "__main__":
    test_summary_and_outputs()
    test_wilson_bounds()
    print("ok")
