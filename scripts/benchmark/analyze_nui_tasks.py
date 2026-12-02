#!/usr/bin/env python3
"""Analisis hasil Uji Tugas Interaksi Tangan (`/nui-lab/tasks`, schema `nui-task-bench/1`).

Masukan: satu atau lebih berkas CSV atau JSON hasil tombol "Unduh semua data" di `/nui-lab/tasks`.
Keluaran (di folder --out):
  - ringkasan.md        tabel siap tempel ke buku: per tugas x kondisi cahaya x jarak x YOLO
  - ringkasan.csv       angka yang sama dalam CSV
  - grafik_*.png        grafik tingkat keberhasilan dan waktu (bila matplotlib terpasang)

Pemakaian:
  python3 scripts/benchmark/analyze_nui_tasks.py data/nui-task-bench_*.csv --out hasil-benchmark

Hanya pustaka standar Python; matplotlib opsional untuk grafik.
Tidak ada angka yang dibuat-buat: setiap sel berasal dari baris percobaan di berkas masukan.
"""
from __future__ import annotations

import argparse
import csv
import json
import math
import pathlib
import statistics
import sys
from collections import defaultdict

SCHEMA = "nui-task-bench/1"
KIND_LABEL = {
    "L1_DIRECT": "Tingkat 1 (langsung)",
    "L2_ZONE": "Tingkat 2 (zona)",
    "L3_CURSOR": "Tingkat 3 (kursor telapak)",
    "CANCEL": "Batal sebelum penuh",
    "IDLE": "Tangan diam",
    "BYSTANDER": "Tangan orang lain",
}
KIND_ORDER = list(KIND_LABEL)
NUM_FIELDS = {
    "trialIndex", "distanceCm", "targetZone", "firedZone", "targetXPct", "targetYPct", "holdMs", "timeToFireMs",
    "holdStarts", "handPresentPct", "twoHandsPct", "detectHz", "cursorJitterPx", "lowLightPct", "rescuePct", "durationMs",
}


def _num(v):
    if v is None or v == "":
        return None
    try:
        f = float(v)
        return f if math.isfinite(f) else None
    except (TypeError, ValueError):
        return None


def load_rows(paths: list[pathlib.Path]) -> list[dict]:
    rows: list[dict] = []
    seen: set[tuple] = set()
    for p in paths:
        if p.suffix.lower() == ".json":
            data = json.loads(p.read_text(encoding="utf-8"))
            items = data.get("rows", []) if isinstance(data, dict) else data
        else:
            with p.open(newline="", encoding="utf-8") as fh:
                items = list(csv.DictReader(fh))
        for r in items:
            if r.get("schema") != SCHEMA:
                continue
            r = dict(r)
            for k in NUM_FIELDS:
                r[k] = _num(r.get(k))
            r["yoloEnabled"] = str(r.get("yoloEnabled")).lower() in ("true", "1")
            key = (r.get("sessionId"), r.get("trialIndex"))
            if key in seen:  # CSV dan JSON dari sesi yang sama tidak dihitung dua kali
                continue
            seen.add(key)
            rows.append(r)
    return rows


def _median(xs):
    xs = [x for x in xs if x is not None]
    return statistics.median(xs) if xs else None


def _p95(xs):
    xs = sorted(x for x in xs if x is not None)
    if not xs:
        return None
    k = max(0, math.ceil(0.95 * len(xs)) - 1)
    return xs[k]


def _mean(xs):
    xs = [x for x in xs if x is not None]
    return statistics.fmean(xs) if xs else None


def _wilson(k: int, n: int, z: float = 1.96):
    """Selang kepercayaan 95% Wilson untuk proporsi (lebih jujur dari +-  normal saat n kecil)."""
    if n == 0:
        return (None, None)
    p = k / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return (max(0.0, c - h) * 100, min(1.0, c + h) * 100)


def summarize(rows: list[dict]) -> list[dict]:
    groups: dict[tuple, list[dict]] = defaultdict(list)
    for r in rows:
        if r.get("outcome") == "skipped":
            continue
        groups[(r["kind"], r["lighting"], r["distanceCm"], r["yoloEnabled"])].append(r)
    out = []
    for (kind, light, dist, yolo), rs in groups.items():
        n = len(rs)
        ok = sum(1 for r in rs if r["outcome"] == "success")
        lo, hi = _wilson(ok, n)
        times = [r["timeToFireMs"] for r in rs if r["outcome"] == "success"]
        out.append({
            "tugas": KIND_LABEL.get(kind, kind), "kind": kind, "cahaya": light, "jarak_cm": int(dist) if dist else None,
            "yolo": "menyala" if yolo else "mati", "n": n, "berhasil": ok,
            "berhasil_pct": ok / n * 100 if n else None, "ci95_bawah": lo, "ci95_atas": hi,
            "salah_target": sum(1 for r in rs if r["outcome"] == "wrong_target"),
            "habis_waktu": sum(1 for r in rs if r["outcome"] == "timeout"),
            "terpicu_tak_sengaja": sum(1 for r in rs if r["outcome"] == "false_trigger"),
            "median_waktu_s": (_median(times) or 0) / 1000 if times else None,
            "p95_waktu_s": (_p95(times) or 0) / 1000 if times else None,
            "tangan_terlihat_pct": _mean([r["handPresentPct"] for r in rs]),
            "deteksi_hz": _mean([r["detectHz"] for r in rs]),
            "getar_kursor_px": _mean([r["cursorJitterPx"] for r in rs]),
            "penerang_aktif_pct": _mean([r["lowLightPct"] for r in rs]),
            "rescue_aktif_pct": _mean([r["rescuePct"] for r in rs]),
        })
    out.sort(key=lambda d: (KIND_ORDER.index(d["kind"]) if d["kind"] in KIND_ORDER else 99, d["cahaya"], d["jarak_cm"] or 0, d["yolo"]))
    return out


def _fmt(v, nd=1, suffix=""):
    return "-" if v is None else f"{v:.{nd}f}{suffix}".replace(".", ",")


def write_markdown(summary: list[dict], rows: list[dict], path: pathlib.Path) -> None:
    sessions = sorted({r["sessionId"] for r in rows})
    subjects = sorted({r["subject"] for r in rows})
    lines = [
        "# Ringkasan Uji Tugas Interaksi Tangan",
        "",
        f"Sumber: {len(rows)} percobaan dari {len(sessions)} sesi, subjek {', '.join(subjects)}. Percobaan yang dilewati tidak dihitung.",
        "Selang 95% memakai metode Wilson. Angka koma memakai format Indonesia.",
        "",
        "## Tingkat keberhasilan per tugas",
        "",
        "| Tugas | Cahaya | Jarak | YOLO | n | Berhasil | Selang 95% | Salah target | Habis waktu | Terpicu tak sengaja | Median waktu | p95 waktu |",
        "|---|---|---|---|---|---|---|---|---|---|---|---|",
    ]
    for s in summary:
        lines.append(
            f"| {s['tugas']} | {s['cahaya']} | {s['jarak_cm']} cm | {s['yolo']} | {s['n']} | {_fmt(s['berhasil_pct'], 1, '%')} | "
            f"{_fmt(s['ci95_bawah'], 1)}–{_fmt(s['ci95_atas'], 1, '%')} | {s['salah_target']} | {s['habis_waktu']} | "
            f"{s['terpicu_tak_sengaja']} | {_fmt(s['median_waktu_s'], 2, ' s')} | {_fmt(s['p95_waktu_s'], 2, ' s')} |"
        )
    lines += [
        "",
        "## Kinerja pelacak selama tugas",
        "",
        "| Tugas | Cahaya | Jarak | YOLO | Tangan terlihat | Laju deteksi | Penerang aktif | Rescue aktif | Getar kursor diam |",
        "|---|---|---|---|---|---|---|---|---|",
    ]
    for s in summary:
        lines.append(
            f"| {s['tugas']} | {s['cahaya']} | {s['jarak_cm']} cm | {s['yolo']} | {_fmt(s['tangan_terlihat_pct'], 1, '%')} | "
            f"{_fmt(s['deteksi_hz'], 1, ' Hz')} | {_fmt(s['penerang_aktif_pct'], 1, '%')} | {_fmt(s['rescue_aktif_pct'], 1, '%')} | "
            f"{_fmt(s['getar_kursor_px'], 1, ' px')} |"
        )
    lines.append("")
    path.write_text("\n".join(lines), encoding="utf-8")


def write_csv(summary: list[dict], path: pathlib.Path) -> None:
    if not summary:
        path.write_text("", encoding="utf-8")
        return
    with path.open("w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=list(summary[0].keys()))
        w.writeheader()
        w.writerows(summary)


def write_charts(summary: list[dict], out: pathlib.Path) -> list[str]:
    try:
        import matplotlib
        matplotlib.use("Agg")
        import matplotlib.pyplot as plt
    except ImportError:
        return []
    made = []
    main = [s for s in summary if s["kind"] in ("L1_DIRECT", "L2_ZONE", "L3_CURSOR")]
    if main:
        conds = sorted({(s["cahaya"], s["jarak_cm"], s["yolo"]) for s in main})
        kinds = [k for k in ("L1_DIRECT", "L2_ZONE", "L3_CURSOR") if any(s["kind"] == k for s in main)]
        fig, ax = plt.subplots(figsize=(9, 4.8))
        w = 0.8 / max(1, len(conds))
        for i, c in enumerate(conds):
            vals, errs_lo, errs_hi = [], [], []
            for k in kinds:
                s = next((x for x in main if x["kind"] == k and (x["cahaya"], x["jarak_cm"], x["yolo"]) == c), None)
                v = s["berhasil_pct"] if s else 0
                vals.append(v or 0)
                errs_lo.append((v or 0) - (s["ci95_bawah"] or 0) if s else 0)
                errs_hi.append((s["ci95_atas"] or 0) - (v or 0) if s else 0)
            xs = [j + i * w for j in range(len(kinds))]
            ax.bar(xs, vals, width=w, yerr=[errs_lo, errs_hi], capsize=3, label=f"{c[0]}, {c[1]} cm, YOLO {c[2]}")
        ax.set_xticks([j + w * (len(conds) - 1) / 2 for j in range(len(kinds))])
        ax.set_xticklabels([KIND_LABEL[k] for k in kinds])
        ax.set_ylim(0, 105)
        ax.set_ylabel("Tingkat keberhasilan (%)")
        ax.legend(fontsize=8, frameon=False)
        ax.spines[["top", "right"]].set_visible(False)
        fig.tight_layout()
        fig.savefig(out / "grafik_keberhasilan.png", dpi=200)
        plt.close(fig)
        made.append("grafik_keberhasilan.png")
    return made


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("inputs", nargs="+", type=pathlib.Path)
    ap.add_argument("--out", type=pathlib.Path, default=pathlib.Path("hasil-benchmark"))
    a = ap.parse_args(argv)
    rows = load_rows(a.inputs)
    if not rows:
        print(f"Tidak ada baris dengan schema {SCHEMA} di berkas masukan.", file=sys.stderr)
        return 1
    a.out.mkdir(parents=True, exist_ok=True)
    summary = summarize(rows)
    write_markdown(summary, rows, a.out / "ringkasan.md")
    write_csv(summary, a.out / "ringkasan.csv")
    charts = write_charts(summary, a.out)
    print(f"{len(rows)} percobaan dibaca. Hasil di {a.out}/: ringkasan.md, ringkasan.csv" + (", " + ", ".join(charts) if charts else " (grafik dilewati: matplotlib tidak terpasang)"))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
