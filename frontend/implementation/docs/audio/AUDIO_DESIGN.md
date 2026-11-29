# Audio design (v2, after Owner feedback)

**Why a redesign.** The first version (v1: 104 synthesised sounds, a melodic soundtrack, a sound on almost every action, about 33 sounds per minute) was judged by the Owner as *too annoying and not sketchbook-like*. v1 was only ever checked with objective measurements; nobody had listened to it. v2 starts from research and uses real recordings. Research with sources: [`AUDIO_DESIGN_RESEARCH.md`](AUDIO_DESIGN_RESEARCH.md) (evidence labelled READ / SNIPPET / OPINION; many numbers are engineering judgement that needs a listening test).

## Principles (from the research)
1. **Default to silence.** "When in doubt, don't use sound" (Microsoft UI sound guidance). Every sound must have a job: confirm a physical action, mark a real page change, or mark the one milestone.
2. **Sound lives where the student touches the sketchbook.** Pencil, eraser, page, card, sticker, stamp, a wooden tap. Real, close, dry foley, no synth, no tonal chimes, no whooshes, no reward fanfares.
3. **Frequent actions get no sound.** Hover, rings filling and committing, bubbles, Momo's motion, footsteps, jumps, tutorial card flips, undo/redo, text appearing: silent.
4. **No continuous music.** Irrelevant background music and sound hurt retention and transfer during learning tasks (Moreno and Mayer 2000, snippet-level) and fatigues quickly. The only bed is a barely audible real room tone on calm screens and a soft breeze in the world; none while drawing, in tutorial cards, or on the decision screens.
5. **Budget.** The engine drops ordinary sounds beyond 12 audible one-shots per minute (design target 4-10). Measured on the E2E journey: **19 audible sounds in 136 s = 8.4 per minute (v1: 33 per minute)**.
6. **Momo has no voice.** Her only sound is a short real paper flutter at the cover wake. HITL decisions sound identical for accept, correct and override; the Top-3 reveal is the same for any confidence.
7. **Truthful.** The one reward (soft rubber-stamp thud) plays only after a real win; the placement tap only on a successful commit; refused actions get one dull cardboard knock, never repeated within 1.5 s.
8. **Sound is never the only channel.** Everything audible has a visible counterpart; the game is fully playable muted.

## Sound inventory (27 real recordings, CC0; `AUDIO_ASSET_MANIFEST.md`)
| Event | Sound (real source) | Rule |
|---|---|---|
| drawing (valid stroke) | pencil on paper loop, 2 recordings alternating per stroke | gain/rate follow pen speed, starts only after a real stroke, stops within 120 ms of the pen stopping |
| erasing | eraser on drafting paper loop | same |
| tool switch pencil/eraser | pen-cap click | cooldown 0.5 s, quiet |
| clear sheet | single paper crumple | cooldown 1.5 s |
| submit drawing | pencil put down (tiny tap) | once per submit |
| Top-3 reveal | a paper slides on wood | once, same for any confidence |
| decision (all three) | soft card laid on wood | identical for every decision |
| page change (book curl, open level, leave tutorial) | real page turns, 4 recordings | at most one per 2 s |
| tutorial cards laid | cards dealt on wood | once per deal |
| tutorial card done | small self-inking stamp | cooldown 1.5 s |
| sticker appears | sticky note peeled and placed | once |
| object placed | card snap, low-passed | only on a successful commit |
| object lands / ending touchdown | soft wooden desk thud | quiet |
| fail / wrong | dull cardboard knock | cooldown 1.5 s, no buzzer |
| level won (the one reward) | rubber stamp thud | only after a real win |
| ending: chute opens, last page | paper flutter, book closing | once each |
| refused action / provider problem | dull cardboard knock | cooldown 1.5-5 s |
| nickname, "Lanjut", retry | wooden tap (2 recordings) | major navigation only, cooldown 0.6 s |
| calm screens | real room tone bed | about -45 LUFS after mixing, fades 3 s |
| world | soft field breeze bed | same |

## Everything else is deliberately silent
`bubble.show`, all `nui.*` (hold, lit, commit, release, tracking cues), `ui.ring_in`, `ui.notice`, `ui.toggle_*`, `momo.*` except the cover flutter, `ribbon.*` except page turn, `card.flip/bifold/close`, `tool.undo/redo/tick`, `thinman.*`, `world.fall/rise`, `pond.*`, `dream.*`, `intro.spotlight`, `win.sparkle`, all jingles except the win stamp and the closing book. The code still emits these events (they mark real moments and keep the coverage matrix honest); their rule is `silent: true`.

## What is NOT known
Nobody (agent or Owner) has yet confirmed that these particular recordings sound right on laptop speakers; the choice rests on descriptions, tags and measurements. The decisive test is a listening session with the Owner and a few students on school-style laptop speakers. Everything is easy to retune in `tools/audio-foley/foley_spec.json` (levels, cuts) and `src/audio/registry/events.ts` (what plays).
