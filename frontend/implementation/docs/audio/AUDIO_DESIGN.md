# Audio design (v3, after two rounds of Owner feedback)

**History.** v1 (synthetic tonal sounds and a synthetic soundtrack) was rejected: it did not sound like a sketchbook. v2 over-corrected from research into near silence (no music, most events muted) and was rejected too: the mandate is **a sound for every interaction and an adaptive soundtrack per scene**. v3 follows the mandate and uses the research only for *how* sounds should sound and be mixed. Research with sources: [`AUDIO_DESIGN_RESEARCH.md`](AUDIO_DESIGN_RESEARCH.md) (its "default to silence" advice conflicts with the mandate and was NOT applied; its advice on timbre, repetition, loudness and no reward-bias was).

## Rules
1. **Every real game interaction has a sound** (84 events, none muted), except per-frame/hover signals, which never sound (mandate).
2. **Sketchbook timbres only**: real recordings of pencil, eraser, paper, pages, cards, cardboard, wood, cloth, air, water, a clock/pen click, a wooden ruler, a stamp; a few single soft acoustic notes (kalimba, celesta, glockenspiel, wind chimes) for success moments. No synth, no beeps, no FM bells, no game-show stingers.
3. **Soft and varied, not loud and repetitive**: 2-6 recorded variants per frequent sound (never the same one twice in a row), +-30-80 cents pitch jitter on frequent ones, per-event cooldowns (60 ms-6 s), voice caps, high-pass at 100-150 Hz, low-pass at 3.5-9 kHz so nothing is shrill, peaks around -9 to -18 dBFS before the bus (about -12 to -22 after), the pencil/eraser loops follow the pen speed.
4. **Soundtrack**: one soft human-made acoustic CC0 track per scene (guitar, piano, kalimba, harp), crossfaded, resuming where it left off, ducked under stamps and stingers. The drawing/decision scene gets the sparsest track (`bgm.focus`) so nothing pulls attention while the student thinks. Beds: a barely audible real room tone / field breeze.
5. **No voice for Momo**: her sounds are cloth/paper flaps, air swishes and tiny taps only. **HITL is neutral**: accept, correct and override play the same asset; the Top-3 reveal is the same for any confidence.
6. **Truthful**: win/stamp/stinger only after a real win; placement sound only on a successful commit; refused actions get the dull cardboard knock.
7. **Sound is never the only feedback**; mute/volume are always available (master / music / effects, `M`).
8. Safety valve: more than 60 one-shots in a minute (never reached in normal play) are dropped.

## Sound palette (real CC0 sources in `AUDIO_ASSET_MANIFEST.md`)
| Interaction | Sound |
|---|---|
| UI tap, toggles, tool select, mission | wooden taps, pen-cap clicks, small clock/metronome ticks, a soft celesta note for the idea bulb |
| drawing / erasing | real pencil on paper, eraser rub loops (two pencil recordings alternate per stroke) |
| clear sheet, redo/undo | paper crumple, paper slides |
| bubbles and rings appear | a tiny pop / tick |
| rings (NUI) | soft tick when a target is lit, soft scratch while holding, wooden tap on commit, paper rustle on release / tracking cues (rate-limited) |
| Momo | cloth flaps, air swishes, tiny taps; no voice |
| book curl, open level, leave tutorial | real page turns (4 recordings) |
| tutorial cards | cards dealt, cardboard/paper unfolds, small stamps |
| level select ribbons | shuffled cards, finger-tap notches (pitched up per notch), rubber-band rebound, celesta on unlock |
| story, camera rise, Dream blast/iris | wind swell, cloth swishes |
| submit / reveal / decide | pencil put down, paper slide, card on wood (identical for all decisions) |
| sticker appear / throw / shrink | peel, swish, paper tear |
| place / land / fall | card snap + thud, soft thuds, falling wind |
| Thinman | six tiptoe steps, cloth swish jump, pack/pillow landings, ruler twang when poked |
| fail | dull knock + soft vibraphone sting |
| win | rubber stamp + glockenspiel note, wind chimes, vibraphone jingle |
| ending | flutter, thud, splash/bloop, chimes, book closing + ukulele end |

## What is still NOT known
Nobody except the Owner has heard these combinations; choices come from descriptions, tags and measurements. Levels and mappings are cheap to retune: `tools/audio-foley/foley_spec.json` (cuts, filters, levels), `foley_music_spec.json` (tracks, loop windows, loudness), `src/audio/registry/events.ts` (which sound where), `scenes.ts` (music per scene). The Owner's list of "this one is wrong" is the fastest route to a good result.
