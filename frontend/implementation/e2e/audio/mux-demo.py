#!/usr/bin/env python3
"""Encode, sync-check and mux the demo clips recorded by record-demo.mjs into ONE mp4 (M-047).

  python3 e2e/audio/mux-demo.py DEMO_DIR OUT.mp4 CLIP[:Title card text] [CLIP[:Title] ...]

For every clip: frames (CDP screencast) -> H.264 1080p 30 fps; audio = the game's own mixer output recorded in the browser
(stereo Opus) -> placed on the picture timeline using the recorded wall-clock start; the white-flash + ui.notice marker is
detected in the files themselves to MEASURE the residual audio/video offset (reported, not assumed). Clips are joined with
short title cards that state what each part is. Nothing is dubbed after the fact: no music or SFX file is added in this step.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
demo = Path(sys.argv[1])
out = Path(sys.argv[2])
clips = [a.split(":", 1) + [""] for a in sys.argv[3:]]
clips = [(c[0], c[1]) for c in clips]


def run(*a, **k):
    return subprocess.run(a, check=True, capture_output=True, text=True, **k)


def decode_wav(src: Path, dst: Path):
    run("ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(dst))


def read_wav(p: Path):
    import wave

    with wave.open(str(p)) as w:
        n, ch, sr = w.getnframes(), w.getnchannels(), w.getframerate()
        raw = w.readframes(n)
    x = np.frombuffer(raw, dtype="<i2").astype(np.float32) / 32768.0
    return x.reshape(-1, ch), sr


report = {"clips": []}
parts = []
for name, title in clips:
    meta = json.loads((demo / f"{name}.json").read_text())
    vid = demo / f"{name}.video.mp4"
    x11 = meta.get("mode") == "x11"
    if vid.exists() and not __import__("os").environ.get("FORCE"):
        pass  # already encoded (set FORCE=1 to redo)
    elif x11:
        run("ffmpeg", "-y", "-loglevel", "error", "-i", meta["x11Path"], "-vf", "fps=30,scale=1920:1080:flags=lanczos,format=yuv420p", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", str(vid))
    else:
        fr = Path(meta["framesDir"])
        run("ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(fr / "list.txt"), "-vf", "fps=30,scale=1920:1080:flags=lanczos,format=yuv420p", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", str(vid))
    wav = demo / f"{name}.audio.wav"
    decode_wav(demo / f"{name}.audio.webm", wav)
    audio, sr = read_wav(wav)
    if not x11:
        t0_video = meta["firstFrameEpoch"]  # epoch seconds of the first picture
        audio_t0 = meta["recStartedAt"] / 1000.0 - t0_video  # where audio sample 0 sits on the picture timeline
        marker_video = meta["markerRealMs"] / 1000.0 - t0_video  # when the flash was triggered, on the picture timeline
    # detect the flash in the encoded video (first frame with mean luma > 235) and the onset of the marker sound in the audio
    luma = run("ffprobe", "-v", "error", "-f", "lavfi", "-i", f"movie={vid},fps=30,signalstats", "-show_entries", "frame_tags=lavfi.signalstats.YAVG", "-of", "csv=p=0").stdout.split()
    ys = np.array([float(v.rstrip(",")) for v in luma if v.strip(",")])
    # limited-range white is ~235; look only around the time the marker was fired (the first page paint can be white too)
    exp = (meta["markerRealMs"] - meta["videoSpawnEpoch"]) / 1000.0 if x11 else marker_video
    lo_f, hi_f = int(max(0, exp - 1.5) * 30), int((exp + 1.5) * 30)
    hits = np.flatnonzero(ys[lo_f:hi_f] > 225) + lo_f
    flash_video = float(hits[0] / 30.0) if hits.size else None
    if x11:
        # screen grab has no shared clock with the browser: anchor the audio on the flash seen in the picture; the marker sound
        # is scheduled in the same tick as the flash, so audio time `markerAtAudioMs` coincides with the flash frame
        audio_t0 = flash_video - meta["markerAtAudioMs"] / 1000.0
        marker_video = flash_video
    env = np.sqrt(np.convolve(audio.mean(axis=1) ** 2, np.ones(240) / 240, mode="same"))
    lo = max(0, int((marker_video - audio_t0 - 0.05) * sr))
    seg = env[lo : lo + int(1.5 * sr)]
    on = np.flatnonzero(seg > 10 ** (-48 / 20))
    onset_audio = float((lo + on[0]) / sr + audio_t0) if on.size else None
    off_ms = None if (flash_video is None or onset_audio is None) else round((onset_audio - flash_video) * 1000)
    peak = float(np.max(np.abs(audio)))
    dur_v = float(run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(vid)).stdout)
    report["clips"].append({"clip": name, "videoSeconds": round(dur_v, 2), "audioSeconds": round(len(audio) / sr, 2), "audioStartOnPictureTimelineS": round(audio_t0, 3),
                            "flashInVideoS": flash_video, "markerSoundOnsetOnPictureTimelineS": onset_audio, "residualOffsetMs_audioMinusVideo": off_ms,
                            "audioPeakDbfs": round(20 * np.log10(max(peak, 1e-9)), 2), "stereo": audio.shape[1] == 2,
                            "silentFraction": round(float(np.mean(env < 10 ** (-60 / 20))), 3)})
    # place the audio on the picture timeline (pad the front / trim the front) and cut to the video length
    shifted = demo / f"{name}.audio.aligned.wav"
    if audio_t0 >= 0:
        pad = np.zeros((int(round(audio_t0 * sr)), 2), dtype=np.float32)
        a2 = np.concatenate([pad, audio])
    else:
        a2 = audio[int(round(-audio_t0 * sr)) :]
    need = int(round(dur_v * sr))
    a2 = a2[:need] if len(a2) >= need else np.concatenate([a2, np.zeros((need - len(a2), 2), dtype=np.float32)])
    import wave

    with wave.open(str(shifted), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((np.clip(a2, -1, 1) * 32767).astype("<i2").tobytes())
    clip_mp4 = demo / f"{name}.muxed.mp4"
    run("ffmpeg", "-y", "-loglevel", "error", "-i", str(vid), "-i", str(shifted), "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2", "-shortest", str(clip_mp4))
    if title:
        card = demo / f"{name}.card.mp4"
        txt = title.replace("'", "").replace(":", " -")
        run("ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "color=c=0xf6f0e4:s=1920x1080:d=3:r=30", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", "3",
            "-vf", f"drawtext=fontfile={FONT}:text='{txt}':fontcolor=0x111111:fontsize=48:x=(w-text_w)/2:y=(h-text_h)/2", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", str(card))
        parts.append(card)
    parts.append(clip_mp4)

lst = demo / "concat.txt"
lst.write_text("\n".join(f"file '{p}'" for p in parts))
run("ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(out))
probe = json.loads(run("ffprobe", "-v", "error", "-show_entries", "stream=codec_name,width,height,r_frame_rate,channels,sample_rate,duration", "-show_entries", "format=duration,size", "-of", "json", str(out)).stdout)
report["final"] = probe
(demo / "mux-report.json").write_text(json.dumps(report, indent=1))
print(json.dumps(report, indent=1))
