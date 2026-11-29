# Demo video (v2)

File (NOT in Git): `Sketchbook_Universe_Audio_Demo.mp4`, delivered through the session. 1920x1080, 30 fps, H.264 + AAC stereo 48 kHz. Made by `e2e/audio/record-demo.mjs` + `e2e/audio/mux-demo.py` from a `NEXT_PUBLIC_DEV_TOOLS=1` build.

## How (no mock-up, no post-hoc dubbing)
- Audio: the game's own mixer output captured in the page (dev recording tap -> `MediaRecorder`, stereo Opus). Nothing is added in the mux step.
- Picture: real screen capture (`ffmpeg x11grab`) of headed Chromium in an app window on a virtual display (720p, scaled to 1080p), driven by trusted mouse/keyboard input only.
- Sync marker (white flash + a game sound in the same tick) detected in the final file; offsets are reported by the script (about 50 ms or less).

## Contents
1. Real journey: Dream Loader -> cover -> tutorial -> level select -> story intro -> two draw/predict/decide/sticker/placement cycles -> gameplay -> fall -> fail panel -> retry.
2. `/ending` opened directly by its route.
3. Audio Lab: every audible sound once, the two drawing loops, and the two beds.

## Limits
720p upscaled; developer build (skip bar visible); mock prediction; mouse/keyboard (no webcam); headless null sink; **no human has judged how it sounds except by watching this file: that judgement is the point of sending it.**
