#!/usr/bin/env python3
"""Cut real CC0 foley recordings into the game's audio assets (no synthesis).

  python tools/audio-foley/build_foley.py [--src DIR_WITH_FOLEY_MANIFEST]

Inputs : tools/audio-foley/foley_spec.json, raw/<soundid>_*.{ogg,mp3} (CC0 Freesound previews, provenance in sources.json)
Outputs: public/audio/{sfx,amb}/<file>.ogg (Opus 48 kHz), public/audio/manifest.json, src/audio/registry/assets.generated.ts
Per asset: decode -> trim leading silence -> take N s / onset -> high-pass + low-pass -> fades -> peak (one-shots) or RMS (loops)
level -> Opus. Loops are made seamless with an equal-power crossfade of the tail into the head.
"""
import hashlib, json, subprocess, sys, tempfile, wave
from datetime import date
from pathlib import Path

import numpy as np
from scipy import signal

HERE = Path(__file__).resolve().parent
IMPL = HERE.parent.parent
SR = 48000
spec = json.loads((HERE / "foley_spec.json").read_text())["assets"]
src_meta = json.loads((HERE / "sources.json").read_text())


def decode(path, mono):
    with tempfile.TemporaryDirectory() as d:
        out = Path(d) / "x.wav"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(path), "-ar", str(SR), "-ac", "1" if mono else "2", "-c:a", "pcm_f32le", str(out)], check=True)
        import scipy.io.wavfile as wf
        _, x = wf.read(str(out))
    return x.astype(np.float64)


def env_db(x, win=0.005):
    m = np.abs(x if x.ndim == 1 else x.max(axis=1))
    n = max(1, int(win * SR))
    e = np.sqrt(np.convolve(m ** 2, np.ones(n) / n, mode="same"))
    return 20 * np.log10(np.maximum(e, 1e-9))


def auto_trim(x, rel_db=-38.0, keep=0.004):
    e = env_db(x)
    th = e.max() + rel_db
    idx = np.flatnonzero(e > th)
    if idx.size == 0:
        return x
    lo = max(0, idx[0] - int(keep * SR))
    return x[lo:]


def onset_start(x, k):
    """start sample of the k-th strike: rising edges of the 5 ms envelope separated by >= 120 ms."""
    e = env_db(x)
    th = e.max() - 22
    above = e > th
    starts, last = [], -10 ** 9
    for i in np.flatnonzero(above & ~np.concatenate([[False], above[:-1]])):
        if i - last > 0.12 * SR:
            starts.append(i); last = i
    if not starts:
        return 0
    return max(0, starts[min(k, len(starts) - 1)] - int(0.004 * SR))


def filt(x, hp, lp):
    sos = []
    if hp: sos.append(signal.butter(2, hp, "highpass", fs=SR, output="sos"))
    if lp: sos.append(signal.butter(2, lp, "lowpass", fs=SR, output="sos"))
    for s in sos:
        x = signal.sosfiltfilt(s, x, axis=0)
    return x


def fades(x, fin, fout):
    n = x.shape[0]
    g = np.ones(n)
    a, b = int(fin * SR), int(fout * SR)
    if a: g[:a] = np.linspace(0, 1, a) ** 1.5
    if b: g[-b:] = np.linspace(1, 0, b) ** 1.5
    return x * (g if x.ndim == 1 else g[:, None])


def stable_window(x, win):
    """start of the window whose 100 ms RMS varies least (no bumps, clicks or voices): a clean steady stretch for a loop."""
    n = int(win * SR)
    if x.shape[0] <= n:
        return 0
    m = np.abs(x if x.ndim == 1 else x.mean(axis=1))
    blk = int(0.1 * SR)
    r = np.sqrt(np.add.reduceat(m[: (len(m) // blk) * blk] ** 2, np.arange(0, (len(m) // blk) * blk, blk)) / blk)
    r = 20 * np.log10(np.maximum(r, 1e-9))
    per = n // blk
    best, bs = 1e9, 0
    for s in range(0, len(r) - per, 2):
        w = r[s : s + per]
        score = np.std(w) + 0.3 * (w.max() - np.median(w))
        if score < best:
            best, bs = score, s
    return bs * blk


def xfade_loop(x, xf):
    n = int(xf * SR)
    head, tail = x[:n], x[-n:]
    t = np.linspace(0, np.pi / 2, n)
    fo, fi = np.cos(t), np.sin(t)
    if x.ndim == 2:
        fo, fi = fo[:, None], fi[:, None]
    blended = tail * fo + head * fi
    return np.concatenate([blended, x[n:-n]], axis=0)


def to_db(v):
    return 20 * np.log10(max(v, 1e-9))


def write_wav(p, x):
    with wave.open(str(p), "wb") as w:
        x = np.clip(x, -1, 1)
        w.setnchannels(1 if x.ndim == 1 else 2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())


def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def ebur(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    import re
    g = lambda pat: (lambda m: float(m[-1]) if m else None)(re.findall(pat, r))
    return g(r"I:\s+(-?[\d.]+)\s+LUFS"), g(r"Peak:\s+(-?[\d.]+)\s+dBFS")


recs = []
for a in spec:
    sid = str(a["src"])
    meta = src_meta[sid]
    raw = HERE / "raw" / meta["file"]
    stereo = False  # everything is mono: classroom laptop speakers are mono-ish and it halves decoded RAM
    x = decode(raw, mono=True)
    x = auto_trim(x)
    if a["kind"] == "sfx":
        if "start" in a:
            s0 = int(a["start"] * SR)
        else:
            s0 = onset_start(x, a.get("onset", 0)) if a.get("onset") is not None and (a.get("onset", 0) > 0 or a["id"] in ("thud.hit", "ui.denied") or a["id"].startswith(("step_", "finger.", "card.tap_a")) or a["id"] in ("step_e", "step_f")) else 0
        x = x[s0 : s0 + int(a["len"] * SR)]
    else:
        s0 = stable_window(x, a["win"] + a["xfade"])
        x = x[s0 : s0 + int((a["win"] + a["xfade"]) * SR)]
    x = filt(x, a.get("hp", 120), a.get("lp", 8000))
    x = x - np.mean(x, axis=0)
    if a["kind"] == "sfx":
        x = fades(x, 0.003, a.get("fade_out", 0.06))
        pk = np.max(np.abs(x))
        x = x * (10 ** (a["peak_db"] / 20) / max(pk, 1e-9))
        sub, kbps, group, bus = "sfx", 40, "core", "ui" if a["id"].startswith(("ui.", "tool.", "hitl.")) else "sfx"
    else:
        x = xfade_loop(x, a["xfade"])
        rms = np.sqrt(np.mean(x ** 2))
        x = x * (10 ** (a["rms_db"] / 20) / max(rms, 1e-9))
        x = np.tanh(x / 0.12) * 0.12 if a['kind'] == 'sfxloop' else x  # soft-limit stray clicks (keeps the steady texture, tames spikes)
        x = np.clip(x, -0.9, 0.9)
        sub, kbps, group = ("sfx", 48, "core") if a["kind"] == "sfxloop" else ("amb", 40, "amb")
        bus = "sfx" if a["kind"] == "sfxloop" else "amb"
    file = a["id"].replace(".", "_")
    ogg = IMPL / "public" / "audio" / sub / f"{file}.ogg"
    ogg.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as d:
        w = Path(d) / "a.wav"; write_wav(w, x)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(w), "-c:a", "libopus", "-b:a", f"{kbps}k", "-vbr", "on", "-application", "audio", str(ogg)], check=True)
    lufs, tp = ebur(ogg)
    recs.append({"id": a["id"], "file": f"audio/{sub}/{file}.ogg", "kind": a["kind"], "group": group, "bus": bus, "loop": a["kind"] != "sfx",
                 "channels": 2 if stereo else 1, "sampleRate": SR, "duration": round(x.shape[0] / SR, 3), "bytes": ogg.stat().st_size, "sha256": sha(ogg),
                 "lufsI": lufs, "truePeakDb": tp, "peakDecoded": round(float(np.max(np.abs(x))), 4),
                 "source": {"freesoundId": a["src"], "page": meta["page"], "author": meta["author"], "title": meta["title"], "licence": meta["licence"], "licenceUrl": meta["licenceUrl"], "rawFile": f"tools/audio-foley/raw/{meta['file']}", "rawSha256": sha(raw)},
                 "processing": {k: v for k, v in a.items() if k not in ("id", "src", "kind")}, "created": date.today().isoformat()})
    print(f"ok {a['id']:<16} {recs[-1]['duration']:>6.2f}s {recs[-1]['bytes']:>7}B LUFS {lufs} tp {tp}  <- fs{a['src']} ({meta['author']})")


# ---------------------------------------------------------------- music beds and stingers (human-made CC0 music)
mspec = json.loads((HERE / "foley_music_spec.json").read_text())["assets"]
msrc = json.loads((HERE / "music_sources.json").read_text())


def lufs_of(x):
    with tempfile.TemporaryDirectory() as d:
        w = Path(d) / "m.wav"; write_wav(w, x)
        r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(w), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
        import re
        v = re.findall(r"I:\s+(-?[\d.]+)\s+LUFS", r)
        return float(v[-1]) if v else -40.0


for a in mspec:
    meta = msrc[a["src"]]
    raw = HERE / "raw_music" / meta["file"]
    x = decode(raw, mono=True)  # mono: halves decoded RAM (a 75 s track = 14 MB instead of 29 MB)
    s0 = int(a.get("start", 0) * SR)
    if a["kind"] == "music":
        n = int((a["win"] + a["xfade"]) * SR)
        x = x[s0 : s0 + n]
        x = filt(x, 60, 12000)
        x = x - np.mean(x, axis=0)
        x = fades(x, 0.01, 0.0)
        x = xfade_loop(x, a["xfade"])
        g = 10 ** ((a["lufs"] - lufs_of(x)) / 20)
        x = x * g
        pk = np.max(np.abs(x))
        if pk > 0.89:
            x = x * (0.89 / pk)
        sub, kbps, group, bus, loop = "music", 44, "music", "music", True
    else:
        x = x[s0 : s0 + int(a["len"] * SR)]
        x = filt(x, 80, 12000)
        x = x - np.mean(x, axis=0)
        x = fades(x, 0.004, a.get("fade_out", 0.5))
        x = x * (10 ** (a["peak_db"] / 20) / max(np.max(np.abs(x)), 1e-9))
        sub, kbps, group, bus, loop = "music", 64, "music", "music", False
    file = a["id"].replace(".", "_")
    ogg = IMPL / "public" / "audio" / sub / f"{file}.ogg"
    ogg.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as d:
        w = Path(d) / "a.wav"; write_wav(w, x)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(w), "-c:a", "libopus", "-b:a", f"{kbps}k", "-vbr", "on", "-application", "audio", str(ogg)], check=True)
    lufs, tp = ebur(ogg)
    recs.append({"id": a["id"], "file": f"audio/{sub}/{file}.ogg", "kind": a["kind"], "group": group, "bus": bus, "loop": loop, "channels": 1, "sampleRate": SR,
                 "duration": round(x.shape[0] / SR, 3), "bytes": ogg.stat().st_size, "sha256": sha(ogg), "lufsI": lufs, "truePeakDb": tp, "peakDecoded": round(float(np.max(np.abs(x))), 4),
                 "source": {"freesoundId": a["src"], "page": meta["page"], "author": meta["author"], "title": meta["title"], "licence": meta["licence"], "licenceUrl": "https://creativecommons.org/publicdomain/zero/1.0/", "rawFile": f"(not in Git, re-download from page) {meta['file']}", "rawSha256": sha(raw)},
                 "processing": {k: v for k, v in a.items() if k not in ("id", "src", "kind")}, "created": date.today().isoformat()})
    print(f"ok {a['id']:<22} {recs[-1]['duration']:>7.2f}s {recs[-1]['bytes']:>8}B LUFS {lufs} tp {tp}  <- {a['src']} ({meta['author']})")

recs.sort(key=lambda r: r["id"])
out = IMPL / "public" / "audio"
(out / "manifest.json").write_text(json.dumps({"version": 2, "generator": "tools/audio-foley/build_foley.py", "licence": "Real recordings released under Creative Commons Zero 1.0 (public domain dedication) by their authors on Freesound; edited (trim, filter, level, fades, loop crossfade) in this repository. Distributed under the repository licence for the edited assets.", "totalBytes": sum(r["bytes"] for r in recs), "assets": recs}, indent=1, ensure_ascii=False))
lines = ["/* GENERATED by tools/audio-foley/build_foley.py. Do not edit by hand. */", "", 'export type AssetKind = "sfx" | "sfxloop" | "amb" | "music" | "stinger";', 'export type AssetBus = "sfx" | "ui" | "music" | "amb";',
         "export interface AssetMeta { readonly id: string; readonly url: string; readonly kind: AssetKind; readonly group: string; readonly bus: AssetBus; readonly loop: boolean; readonly channels: 1 | 2; readonly duration: number; readonly bytes: number; readonly lufsI: number | null; }", "", "export const AUDIO_ASSETS = {"]
for r in recs:
    lines.append(f'  "{r["id"]}": {{ id: "{r["id"]}", url: "/{r["file"]}", kind: "{r["kind"]}", group: "{r["group"]}", bus: "{r["bus"]}", loop: {str(r["loop"]).lower()}, channels: {r["channels"]}, duration: {r["duration"]}, bytes: {r["bytes"]}, lufsI: {r["lufsI"] if r["lufsI"] is not None else "null"} }},')
lines += ["} as const satisfies Record<string, AssetMeta>;", "", "export type AudioAssetId = keyof typeof AUDIO_ASSETS;", ""]
(IMPL / "src" / "audio" / "registry" / "assets.generated.ts").write_text("\n".join(lines))
print(f"assets: {len(recs)} total {sum(r['bytes'] for r in recs)/1024:.0f} KiB")
