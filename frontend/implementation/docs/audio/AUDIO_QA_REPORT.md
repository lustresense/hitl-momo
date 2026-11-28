# Audio QA report (M-047, branch `claude-monorepo`)

Evidence classes: UNIT_ONLY, BROWSER_E2E (headless Chromium, null sink), STATIC_ONLY, NOT_TESTED. Commit SHA of the verified tree is in the final report and `CHANGELOG.md`.

## Gates (frontend/implementation)
| Gate | Result |
|---|---|
| `npx tsc --noEmit` | clean |
| `npx next lint` | no warnings or errors |
| `npx vitest run` (full) | 2887 passed, 38 failed. 37 are **identical by name** to the baseline on `main` @ `901e3c9` (pre-existing: eraser/two-hand, GlobalCamera, behavior resolver, three-level geometry, YOLO model sha, env-factory). The 38th, `stage-input-chip` "a hand that leaves the frame...", failed once under full-suite load and passes 3/3 alone (timing-sensitive, unrelated to audio; an earlier full run had exactly the 37). All audio tests pass. |
| `NEXT_PUBLIC_TEST_HOOKS=0 NEXT_PUBLIC_PREDICTION_MODE=mock npm run build` | exit 0; `/dev/audio` prerenders only "tidak tersedia" |
| Audio browser E2E `e2e/audio/audio-e2e.mjs` (DEV_TOOLS build) | 37/37 checks |
| Audio micro-benchmarks `e2e/audio/audio-bench.mjs` | see `AUDIO_BENCHMARK.md` |
| Python asset build `tools/audio-gen/build_all.py` | 104 assets, QA issues: 0 |

## Requirement checklist (mandate section 13)
- Full journey Dream -> ending: journey to world level 1 + gameplay fail path in one run (E2E and demo); `/ending` route and Audio Lab separately. Not run: Level 2/3 gameplay, a real level win.
- Cold start / warm start: before any gesture 0 audio bytes, state idle; after the first gesture audio running in about 200 ms, first music about 160 ms later (BROWSER_E2E).
- Dev skip: `ui.skip` + `audio.interrupt()` fade scene-bound sounds; forced wins are silent (UNIT_ONLY).
- NUI feedback: ring bridge with debounce/burst limiter (UNIT_ONLY); eight `nui.commit` for eight real holds in E2E (BROWSER_E2E). Real hand tracking NOT_TESTED.
- Rapid input: 40 `ui.tap` in one tick -> 1 sound; 8 scene changes within 1 s x3 -> exactly 1 music track afterwards, never more than 3 slots (BROWSER_E2E + mutation-checked unit tests).
- Tracking loss: one soft cue only after a >= 700 ms dropout (UNIT_ONLY).
- Draw/erase/undo/redo/clear: loops start only for valid strokes and stop after the stroke / safety stop; tool sounds only on real change (UNIT_ONLY + BROWSER_E2E for the pencil loop).
- Three HITL decisions: single shared `hitl.decide`, `hitl.reveal` (UNIT_ONLY + registry test); one decision -> one `hitl.decide` in E2E.
- Placement / gameplay / fail / retry: demo journey; success path not played (Audio Lab only).
- Pause / mute / volume / tab background: mute drops at the gate and persists locally; hidden tab suspends and drops sounds; resume works (BROWSER_E2E).
- Asset load failure: blocked music + SFX files -> failure recorded, <= 3 attempts, game continues, no page error (BROWSER_E2E).
- No duplicate BGM: max 2 slots during normal changes (BROWSER_E2E); no stale scene-bound SFX (UNIT_ONLY).
- No clipping: demo peak -3.65 dBFS; every asset peak/true-peak checked in the build (`AUDIO_ASSET_MANIFEST.md`).
- No regression vs baseline: CPU/FPS/frame time/long tasks within noise; **RAM +~120 MB RSS** (documented, a real cost); cold wire unchanged before the first gesture.

## Known issues and risks
- Subjective quality of every sound and track: NOT_TESTED. Synthetic instruments may sound MIDI-like; quiet textures (shakers, ticks) may be inaudible on laptop speakers (`MUSIC_DESIGN.md` section 5).
- RAM: about +120 MB browser RSS from the cover onward (decoded PCM + audio stack). Mitigation options listed in `AUDIO_BENCHMARK.md`.
- In the E2E harness a single mouse press-hold did not commit the "Taruh di sini" placement ring, and the first drawn stroke after entering the canvas was not registered (the latter also on the baseline build). Keyboard Enter-hold committed. Not compared against the baseline for the placement ring: NOT_TESTED whether pre-existing.
- First `ui.tap` at the very first gesture may be dropped if the context is still waking up (grace window 300 ms).
- Safari/iOS Opus-in-Ogg decode: NOT_TESTED (silent degrade by design).
- KAPLAY's own AudioContext is closed 1.5 s after creation (it decodes a built-in sound in its constructor); `backgroundAudio: true` avoids suspend/resume errors on the closed context.
- Audio control position/glyph need Owner approval (`OWNER_PROPOSAL_AUDIO.md`).
