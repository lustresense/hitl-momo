# Audio QA report (v2, branch `claude-monorepo`)

Evidence classes: UNIT_ONLY, BROWSER_E2E (headless Chromium, null sink), STATIC_ONLY, **NOT_TESTED**. v1 of this report described the first (rejected) soundtrack design and is superseded.

## Gates (frontend/implementation)
| Gate | Result |
|---|---|
| `npx tsc --noEmit` | clean |
| `npx next lint` | no warnings or errors |
| `npx vitest run` (full) | 2893 passed, 37 failed; the 37 failures are **identical by name** to the baseline on `main` @ `901e3c9` (pre-existing) |
| `NEXT_PUBLIC_TEST_HOOKS=0 NEXT_PUBLIC_PREDICTION_MODE=mock npm run build` | exit 0; `/dev/audio` prerenders only "tidak tersedia" |
| `e2e/audio/audio-e2e.mjs` (DEV_TOOLS build) | 39/39 checks |
| `tools/audio-foley/build_foley.py` | 27 assets from 26 verified-CC0 recordings, 381 KiB |

## What the E2E proves (BROWSER_E2E, headless)
No AudioContext and no audio bytes before the first gesture; unlock about 200 ms after it; scene -> bed mapping for every screen (room tone, none on tutorial/canvas, breeze in the world) and never a music track; **19 audible one-shots in a 136 s journey = 8.4 per minute (v1: 33 per minute)**; deliberately silent events (bubbles, Momo motion, rings, steps) produce nothing; one `hitl.submit`/`hitl.reveal`/`hitl.decide` per decision; mute drops sounds at the gate and persists; hidden tab suspends and drops sounds; blocked asset files are recorded (<= 3 attempts) without page errors; rapid scene bursts never stack more than 3 slots; the pencil loop starts only for a valid stroke and stops after it.
Unit tests (`tests/audio`, 54): budget cap, silent rules, loop variants alternating, restraint guards (at most 26 sounding events, no music kind, no scene with music), registry checks (every event asset exists, no orphan assets, no voice-like names, HITL assets shared), NUI bridge debouncing.

## NOT_TESTED (the important part)
- **Whether it sounds right.** Nobody has listened except the Owner, whose first verdict on v1 was negative. v2 choices rest on research and recording descriptions/measurements, not on listening. Level balance between the pencil loops, page turns, stamp and beds is a first guess (research targets: main foley peaks about -6 dBFS, beds 18-20 dB lower).
- Real hand tracking with audio, headphones, school laptop speakers with several students at once, Safari/iOS (Opus-in-Ogg), sessions over 30 minutes, a real level win in a browser.

## Known issues
- Pre-existing in the harness: the first drawn stroke after entering the canvas is not registered on the baseline either; a single mouse press-hold did not commit the "Taruh di sini" ring (keyboard Enter-hold does); not compared against baseline for the ring.
- One 86 ms long task appeared in 1 of 5 runs of a deliberately abusive 6-scene-change burst (decode/GC); 0 in 4 runs; v2 decodes far less.
