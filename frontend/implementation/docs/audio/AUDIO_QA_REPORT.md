# Audio QA report (v3, branch `claude-monorepo`)

Evidence classes: UNIT_ONLY, BROWSER_E2E (headless Chromium, null sink), STATIC_ONLY, **NOT_TESTED**. Earlier reports (v1 synthetic, v2 near-silent) are superseded.

## Gates (frontend/implementation)
| Gate | Result |
|---|---|
| `npx tsc --noEmit` | clean |
| `npx next lint` | no warnings or errors |
| `npx vitest run` (full) | 2894 passed, 37 failed; the 37 failures are **identical by name** to the baseline on `main` @ `901e3c9` (pre-existing) |
| `NEXT_PUBLIC_TEST_HOOKS=0 NEXT_PUBLIC_PREDICTION_MODE=mock npm run build` | exit 0; `/dev/audio` prerenders only "tidak tersedia" |
| `e2e/audio/audio-e2e.mjs` (DEV_TOOLS build) | 38/38 checks |
| `tools/audio-foley/build_foley.py` | 95 assets (81 sound effects/loops/beds, 10 music tracks, 4 stingers), all from verified-CC0 sources, 5.5 MiB |

## What the E2E proves (BROWSER_E2E, headless)
No AudioContext and no audio bytes before the first gesture; unlock about 200 ms after it; scene -> music/bed mapping for every screen (dream, cover, tutorial, levels, story, canvas, world 1) with exactly one music track audible and at most 2 slots during crossfades; the sparse `bgm.focus` stays through drawing, prediction and decision (no restart); 88 of 101 emitted events played (the rest were legitimate cooldowns/locked); one `hitl.submit`/`reveal`/`decide` per decision; ring commits sound; mute drops at the gate and persists; hidden tab suspends and drops sounds; blocked music/SFX files are recorded (<= 3 attempts) without page errors; rapid scene bursts never stack more than 3 slots; the pencil loop starts only for a valid stroke and stops after it.
Unit tests (`tests/audio`, 55): every event has a sound (none muted), every scene has a music track, no hover/per-frame events, no orphan assets, HITL assets shared, loop variants alternate, 60/min safety valve, NUI bridge debouncing, crossfade slot cap.

## NOT_TESTED (the important part)
- **Whether it sounds right.** The Owner rejected v1 and v2 by ear; v3 is built from real recordings and human-made music chosen from descriptions, tags and measurements, not from listening. Mix balance (music vs effects vs beds) is a first guess: music alone about -32 LUFS, main effects peak about -12 to -22 dBFS.
- Real hand tracking with audio, headphones, school laptop speakers, Safari/iOS (Opus-in-Ogg), sessions over 30 minutes, a real level win in a browser.

## Known issues / costs
- **Memory:** each decoded 100 s stereo music track is about 38 MB; up to 2 are kept (current + warmed next), so decoded audio reaches 60-80 MB. Options: shorter loop windows (`win` in `foley_music_spec.json`), mono decode.
- Loop points of the music are crossfaded excerpts of full tracks (3-8 s equal-power crossfade), not authored loops; an awkward seam is possible.
- Some music sources are sampled/VST libraries by human composers, not live recordings (stated per track in `music_sources.json`); a few Freesound sources are lossy previews.
- Pre-existing in the harness: the first drawn stroke after entering the canvas is not registered on the baseline either; a single mouse press-hold did not commit the "Taruh di sini" ring (keyboard Enter-hold does).
