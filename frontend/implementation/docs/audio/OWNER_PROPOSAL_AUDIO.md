# Draft proposal for Owner decision: game audio (v2)

Status: **DRAFT, not approved.** Not `DECISIONS.md`. Work done under mandate M-047 on `claude-monorepo`; nothing merged to `main`.

## What changed after your feedback
v1 (synthetic tonal sounds, a looping soundtrack, a sound on almost every action; about 33 sounds per minute) was "too annoying and not sketchbook-like". v2 is rebuilt from research (`AUDIO_DESIGN_RESEARCH.md`, `AUDIO_DESIGN.md`): real CC0 recordings of pencil, eraser, pages, cards, stamp and wood; **no music**; most events silent; a hard budget of 12 audible sounds per minute (measured 8.4 per minute on the test journey). Momo has no voice; HITL decisions sound identical; the game is fully playable muted.

## Decisions requested
1. **Approve game audio as a product feature** (new D-ID) with the principles in `AUDIO_DESIGN.md`.
2. **Which sounds stay.** `AUDIO_DESIGN.md` lists every audible event. Tell me which to drop or keep after listening; each is one line in `src/audio/registry/events.ts` (silent or not) and one level number in `tools/audio-foley/foley_spec.json`.
3. **Music: none (recommended) or optional phrases.** A search found CC0/PD acoustic candidates but none could be verified as truly recorded (most are sampled/VST) and research advises against music while students draw or read. If you want a few quiet phrases (cover, ending), the most trustworthy lead is a real studio piano (Open Goldberg Variations, CC0); say so and I will add it as a rare phrase.
4. **Audio control** placement/glyph (leaf pill top-left, self-drawn speaker glyph, mouse/touch/`M`; the locked icon set has no speaker).
5. **Defaults** master 0.9, music 0.8 (only the bed uses it), effects 0.9, not muted.
6. **First-gesture rule:** browsers need a real click/key first; hand pinches cannot unlock audio.

## NOT_TESTED
Listening on real school laptop speakers with several students at once (the decisive test); headphones; webcam together with audio; Safari/iOS; long sessions.
