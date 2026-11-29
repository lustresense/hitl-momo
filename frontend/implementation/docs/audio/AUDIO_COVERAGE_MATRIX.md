# Audio coverage matrix (v2: restraint)

v2 sounds only where the student touches the sketchbook; everything else is a registered event with `silent: true` (docs: [`AUDIO_DESIGN.md`](AUDIO_DESIGN.md)). Evidence classes: UNIT_ONLY, BROWSER_E2E (headless, null sink), STATIC_ONLY, NOT_TESTED. Per-event trigger locations (file:line) remain in [`coverage/int1-onboarding.md`](coverage/int1-onboarding.md), [`coverage/int2-canvas.md`](coverage/int2-canvas.md), [`coverage/int3-world-ending.md`](coverage/int3-world-ending.md); those tables describe where events are EMITTED; whether an event is audible is decided only by `src/audio/registry/events.ts`.

| Screen | Bed | Audible (real foley) | Deliberately silent (event still emitted) |
|---|---|---|---|
| Dream loader | room tone | nickname submit: wooden tap | model ready/failed, bubbles, blast, iris |
| Cover | room tone | Lanjut/fallback: wooden tap; refused camera toggle: cardboard knock; wake: one paper flutter; book curl: real page turn | checkbox, camera status, Momo moods/flaps/hops/waves, ring appearance, greeting lines |
| Tutorial | none | cards laid on wood; each card done: small stamp; leaving: page turn; pencil/eraser loops while drawing; tool click; clear: crumple | card flips/folds, walk steps and jumps, undo/redo, tool tick, rings |
| Level select | room tone | opening a level: page turn; locked ribbon: knock | ribbon drop, notches, armed, rebound, unlock, hover |
| Story intro | room tone | none | spotlight, Momo fly-in, camera rise, intro jingle |
| Canvas, prediction, HITL, sticker | none | pencil/eraser loops (valid strokes only); tool click; clear; submit: pencil put down; reveal: paper slide; decision: card on wood (identical for all three); sticker: peel; empty drawing: knock | mission toggle, rings, undo/redo, "other" and redraw, sticker throw/shrink, provider error shows one knock |
| World | soft breeze | object lands: soft thud; placed: card snap (only on success); refused: knock; fail: dull knock; WIN: rubber-stamp thud | fall, rise, grab, rotate, steps, jumps, land variants, abyss, goal contact, sparkle, jingles |
| Ending | room tone | chute opens: flutter; touchdown: soft thud; recap card: laid (first of a burst); closing: book closes | pond sounds, descent bed, poke, wave |
| Rings (NUI) everywhere | n/a | none | hold, lit, commit, release, tracking cues (the ring itself is the feedback) |

## Honest limits
Real hand tracking with audio, headphones, school devices, Safari and any listening judgement: NOT_TESTED. Event timing was checked in headless Chromium only.
