# Audio coverage matrix (v3: every interaction has a sound)

All 84 registered events have a sound (`tests/audio/registry.test.ts` fails if any event is empty or muted). Hover and per-frame signals have no event on purpose. Per-event trigger locations (file:line) are in [`coverage/int1-onboarding.md`](coverage/int1-onboarding.md), [`coverage/int2-canvas.md`](coverage/int2-canvas.md), [`coverage/int3-world-ending.md`](coverage/int3-world-ending.md); what each event sounds like is decided in `src/audio/registry/events.ts` (summary table in [`AUDIO_DESIGN.md`](AUDIO_DESIGN.md)). Evidence: UNIT_ONLY + BROWSER_E2E (headless, null sink); NOT_TESTED: listening, webcam, headphones, school devices, Safari.

| Scene | Music (soft acoustic CC0) | Bed | Interactions covered |
|---|---|---|---|
| Dream loader | `bgm.dream` | none | nickname tap, model ready/failed, bubbles, blast, iris, Momo rise |
| Cover | `bgm.cover` | room tone | checkbox toggle, Lanjut tap, refused camera toggle, camera status, wake flutter, Momo moods/flaps/hops/waves, ring appears, book curl |
| Tutorial | `bgm.tutorial` | room tone | cards dealt, flip, unfold, fold, stamp, exit page turn, walk steps/jump/goal, tool select, drawing loops, clear, tool tick, rings |
| Level select | `bgm.levels` | none | ribbons drop, pull notches, armed, launch page turn, rebound, locked knock, unlock |
| Story intro | `bgm.story` | breeze | level-intro jingle, Momo fly-in, spotlight, camera rise, ring |
| Canvas, prediction, HITL, sticker | `bgm.focus` (sparsest) | room tone | tool select, undo/redo/clear, pencil/eraser loops, mission, finish ring, empty-drawing knock, submit, reveal, decide (identical), other/redraw, provider error, sticker peel/throw/shrink |
| World | `bgm.l1/l2/l3` | breeze | fall, land, grab, rotate, place, refused, rise, Thinman steps/jump/land, hazard, abyss, goal stamp, win chimes + jingle, fail sting, fail panel |
| Ending | `bgm.ending` (studio piano) | breeze | chute, descent wind, touchdown, pond jump/splash/sink/glints/exit, recap cards, poke twang, closing book + jingle |
| Rings everywhere (NUI) | n/a | n/a | lit tick (rate-limited), hold scratch, commit tap, release rustle, tracking-lost/found (rate-limited) |
| Chrome | n/a | n/a | skip bar click, audio control feedback, route notice knock |

## Limits
Real hand tracking with sound, headphones, school devices, Safari, and any listening judgement: NOT_TESTED.
