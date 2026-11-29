# Audio Redesign Research: Sketchbook Universe

TASK_ID: AUDIO-RESEARCH-DESIGN. Date: 2026-11-29. Read-only research, no repo changes.

Evidence labels used throughout:
- **[READ]** = I fetched the page and read the text.
- **[SNIPPET]** = only a search-result summary was available (page blocked or not opened). Treat as a lead, not proof.
- **[OPINION]** = my engineering judgement or inference, not a sourced fact.
- **[NOT FOUND]** = I searched and could not find a usable source. I do not fill these gaps from memory.

---

## TL;DR: 10 rules

1. **Default to silence.** Microsoft's UI guide says "When in doubt, don't use sound" and "The ideal sound effect is one that users barely notice, but they would miss if it were absent." [READ] Every sound needs a stated job (confirm, inform, or physically ground an action).
2. **Frequent actions get quieter or no sound.** "The more often a sound is played, the less obtrusive it should be" (Microsoft [READ]). "The more often an interaction happens, the less intrusive that sound or haptic should be" (Google Design [READ]).
3. **Use sounds that match the visual material.** A sketchbook should sound like pencil, paper, cardboard and wood: short, dry, noisy-transient foley. Google moved the Pixel shutter toward a real camera sound because it was "more minimal, less intrusive" [READ]. Microsoft lists real-world "foley" feedback as a legitimate pattern [READ].
4. **No melodic loop under thinking or drawing.** Irrelevant background music and sound reduced retention and transfer in controlled lessons (Moreno and Mayer 2000 [SNIPPET]). Background-music meta-analyses show no overall benefit and some harm to reading and memory (Kämpfe et al. [SNIPPET]). Silence or near-silent room tone is the safe default for tutorial cards, reading and drawing.
5. **If music exists, make it rare and sparse.** Examples: Alba kept music scarce, tied to quest events, so ambience could "breathe" [READ]. A children's-app postmortem removed score from a tutorial because it "nearly always got in the way" [READ]. Use short acoustic phrases with long silences, not a loop.
6. **Cap repeats.** Never play the same sound more than 2 times in a row (Microsoft [READ]). For a burst of related events, sound only the first one. Use 3 to 5 recorded variants plus small pitch/gain jitter for any sound that can repeat.
7. **Drop reward and praise chimes.** One kids' audio postmortem cut generic "well done" style prompts because they slowed play [READ]. In an educational game, a bright reward sound for every action is exactly the annoying, tonal, game-show feel the Owner rejected. Use quiet foley confirmation, and reserve one slightly warmer sound for real milestones.
8. **Sound is never the only channel.** Apple HIG and Microsoft both say so [READ]. The class may have the sound off or muted, and many mobile players mute (see section 2.5).
9. **Design for laptop speakers in a shared room.** Small speakers roll off around 150 to 250 Hz [SNIPPET], and classrooms are noisy (~60 dBA measured in studies [SNIPPET]). Keep energy in the 500 Hz to 5 kHz band (Microsoft recommends 600 Hz to 2 kHz for UI sounds [READ]), keep levels low and even, and expose a visible mute/volume control.
10. **Dry and small, not wet and large.** Close, dry foley with a very short room tail (RT60 roughly 0.2 to 0.4 s) [OPINION], so it sounds like a desk and not a cathedral and does not smear in a reverberant classroom.

---

## 1. How sketchbook / paper / hand-drawn games sound

### 1.0 Honest evidence status

The research tools gave me detailed, readable sources for only some of the games the brief named. Direct, quotable audio-design statements exist for Monument Valley, Alba, Samorost/Machinarium (partial), Gris (partial, snippet), and a children's-app audio postmortem. For the following I found **no usable source on their sound design** and I do not invent any: Florence SFX, Tengami, Paper Mario/TTYD, Kirby and the Rainbow Curse, Cut the Rope, Fe, Bad North, Sky (beyond credits), Toca Boca, Khan Academy Kids, Procreate/Notability feedback sounds, Mushroom 11, Duolingo (no primary source; the one article found was not authoritative) [NOT FOUND]. "What does Tengami's paper sound like" is therefore unanswered by evidence.

### 1.1 What the sources do say

**Monument Valley (ustwo), sound designer Stafford Bawler** [READ, MCV interview: https://mcvuk.com/development-news/heard-about-the-sounds-of-monument-valley]
- Brief was audio that is "light, ambient, positive and uplifting."
- He started with realistic material sounds ("stone-dragging sounds for large slabs of marble"), then found he was "chasing my tail" and moved to something "more abstract", including tonal sounds. Object and ambient sounds became "very musical and harmonious"; "the more we went on, the less we wanted audio realism."
- **Important counter-evidence to our direction:** an acclaimed, calm, craft-style game ended up with *tonal, musical* sound effects. So "tonal = bad" is not a universal rule. What makes Monument Valley work is that its world is abstract/architectural, and its sounds are soft and sparse. Our world is a *physical sketchbook*; the Owner explicitly rejected the tonal result. This supports foley for us but should be stated as our situation, not a law. [OPINION]
- Monument Valley 2 composer Todd Baker described deliberately blunting the musicality of navigation pings to match the story's mood [SNIPPET search result summary; page https://audiokinetic.com/en/blog/behind-the-beautiful-sound-of-monument-valley-2-with-todd-baker returned 403].

**Alba: A Wildlife Adventure (ustwo), sound designer at Cassini Sound** [READ: https://www.cassinisound.com/casestudy-alba]
- Music was "deliberately limited": "plenty of space to let the environmental ambiences 'breath'", and most music is tied to "the quest events."
- Ambience built as regional "biomes" (forest, beach, town...), layered, and the designer avoided hard single-ear panning to stay "realistic."
- Real recordings were preferred; faked human imitations "didn't stand up to the real deal."
- No UI-sound information on that page.

**Samorost 3 / Machinarium (Amanita Design)** [READ: https://gamedeveloper.com/audio/how-i-samorost-3-i-s-stunning-soundtrack-came-together]
- Jakub Dvorský: "live instruments are more evocative, warmer, detailed"; "In graphics we use textures photographed from real surfaces ... the same principle applies" to music and sound design; "the sound design has to fit perfectly with the visual style."
- A search summary also attributed to him "music ... almost non existent most of the time" but I could not find that line on any page I opened, so I do **not** rely on it [UNVERIFIED].
- A different article quotes the Machinarium music as "very calm and very soothing and very soft" [READ: https://www.gamedeveloper.com/game-platforms/interview-amanita-design-s-dvorsky-on-i-machinarium-i-s-eerie-adventure].

**Gris (Nomada Studio)** [SNIPPET, from sound designer Rubén Rincón's post, https://medium.com/@rubenrincon/gris-eng-873e9a3fa374; page returned 403]
- Minimalism as the reference for sound; music was the main storytelling vehicle; more cinematic effects (low hits, whooshes) used only in specific scenes.
- Reported integrated loudness around -26/-25 LUFS with short-term values between -39 and -18 LUFS. That is a *quiet, wide-dynamic-range* mix. Single secondary report; verify before citing as fact.

**Florence (Mountains)** [READ: https://gamedeveloper.com/audio/designing-i-florence-i-to-convey-the-ineffable-feeling-of-being-in-love]
- The article is only about music: each character has one signature instrument (cello, piano), intent was "intimacy." It says nothing about SFX or silence. Useful only as support for *few, intimate, acoustic instruments* rather than layered synth.

**Sky: Children of the Light** [SNIPPET]: audio team of three, music developed very early and helps shape the design. No sparse/silence details found.

**Toca Boca / Sago Mini** [SNIPPET]: Toca says music is written per app; no sound-effect philosophy found. [NOT FOUND]

**Duolingo** [NOT FOUND as a primary source]. The only audio-specific article (https://soundcy.com/article/what-does-duolingo-sound-like) [READ] is a marketing-style guide with an uncited "20% better retention" claim and internal inconsistencies, so it is not evidence. Do not copy Duolingo's bright reward-chime model without better evidence; for learning content, see section 2.

### 1.2 Synthesis (what the acclaimed examples share) [OPINION grounded in the above]
- Music is *rationed* (Alba, the preschool postmortem) or soft/instrumental/acoustic (Florence, Samorost).
- Real-world textures are the preferred raw material for hand-crafted worlds (Dvorský; Alba's real recordings).
- Quiet mixes with wide dynamic range (Gris), not constantly loud.
- Counter-example: Monument Valley's tonal SFX show restraint, not timbre alone, is what prevents annoyance.

---

## 2. Principles for not annoying or fatiguing people

### 2.1 UI sound guidance from platform owners

**Microsoft Windows UX sound guide** [READ: https://learn.microsoft.com/en-us/windows/win32/uxguide/vis-sound] (written for Windows 7, "much of the guidance still applies"). This is the single most useful source because it is concrete:
- "Use sound with restraint ... When in doubt, don't use sound."
- Ask: Is there a clear benefit? Would users *miss* it if absent? Are there "frequent, loud, jarring sounds"? Are users likely to turn the volume down?
- "Users will turn off their sound completely if they become annoyed by frequent, repetitive, jarring, disrupting, poorly designed sounds."
- Desirable characteristics: mid-to-high frequency (600 Hz to 2 kHz), **short (less than one second)**, soft or moderate, meaningful, pleasant, non-verbal, non-repetitive. Avoid low frequencies (they "travel farther, are harder to locate, and can be alarming").
- "Don't repeat a sound more than two times consecutively." "For a consecutive sequence of related sound events, play a sound only on the first event."
- Frequent sounds should be "slightly softer"; important ones (completions/failures) slightly louder; "Don't assume that sounds need to be loud and jarring."
- "Consider not assigning sounds to frequently occurring events by default."
- Soft fade-in/out on sound edges to avoid jarring percussive effects (Windows' own aesthetic: light, pure, airy tones). Note this is a *different* aesthetic from foley and shows pure tones can be used non-annoyingly if very soft and rare; it does not contradict the foley direction for our theme but is a caution against claiming "pure tones are always annoying." [OPINION]
- Lists "Sound effect" as a pattern where sounds "sound as though the user is manipulating a real-world, physical object ... sometimes referred to as foley."

**Google Design, "Good Vibrations" (Material sound/haptics)** [READ: https://design.google/library/ux-sound-haptic-material-design]
- "Does this action need sound or haptics, and why?" Sound needs "a good reason from the user's point of view."
- "Not every button you press ... results in a haptic or sound." Silence is like negative space: "Overusing sound and haptics takes away from moments that we want to highlight."
- "The more often an interaction happens, the less intrusive that sound or haptic should be."
- Real-world cues are easier to learn (Pixel shutter made more like a real shutter: "more minimal, less intrusive").
- Expressive, melodic sounds everywhere "often comes at the expense of the user experience."
- Keep it a consistent system. Offer users options.

**Material Design sound pages** [SNIPPET only; m2.material.io pages did not render for the fetch tool]: silence is as important as sound; sound should be reserved for strategic moments; each sound should reflect its importance in the hierarchy; sound should provide reassurance and call for action only when needed. Pages: https://m2.material.io/design/sound/applying-sound-to-ui.html, https://m2.material.io/design/sound/about-sound.html.

**Apple HIG, Playing audio** [READ: https://developer.apple.com/design/human-interface-guidelines/playing-audio.md]
- When a device is on silent, people want nonessential sounds silenced, explicitly including "keyboard clicks, sound effects, game soundtracks." So game audio must respect mute and system volume.
- System volume governs final output; the app may only adjust relative internal levels.
- Avoid communicating important information with sound alone (visionOS section, stated as true "on every platform").
- "Consider varying sounds that people could perceive as repetitive over time", e.g. randomizing pitch and volume rather than creating many files. Their example is subtle variation of keyboard sounds.
- Microsoft Fluent: the Fluent site has no sound principles; Microsoft Design articles say quieter sounds are often the most effective and sound is not unlimited-capacity information [SNIPPET, https://microsoft.design/articles/the-sound-of-innovation-how-audio-designers-are-redefining-digital-experiences/ and https://medium.com/microsoft-design/beyond-vision-sound-design-as-sensory-design-3259a8ca59ea (403)].

### 2.2 Repetition and fatigue
- Sources agree frequent sounds cause fatigue and should be quieter, shorter, and varied (Microsoft, Google, Apple above) [READ].
- Variation practice [SNIPPET, community/forum/patent summaries; no authoritative count]: record roughly 4+ variants for frequent sounds, or use one sound with small pitch/volume jitter. Heavy pitch randomization can sound unnatural and shifts timbre; some sounds should stay consistent so they are recognizable. AAA example: The Secret World averages ~150 files per monster; one team tracked a per-sound "nuisance score." No source gives a magic number.
- Music repetition: a 2025 York PhD thesis states excessive music repetition is a documented cause of listener fatigue and reduced immersion [SNIPPET: https://etheses.whiterose.ac.uk/id/eprint/38684/1/Worrall%20PhD%20Thesis%202025.pdf]. It is a thesis introduction claim, not a measured threshold.
- Preschool game postmortem [READ: https://gamedeveloper.com/audio/re-imagining-the-sound-of-pre-school-games]: cues that re-triggered when kids tapped an object repeatedly were a problem they designed to avoid; they set "clearly defined moments for listening (non-interactive)" versus interaction; sound effects became the lead only during interaction; "music mute button" always available; random "well done!" prompts cut for slowing play; music removed in the first tutorial; music "gets out of the way" of dialogue.

### 2.3 Learning, cognitive load, and extraneous audio
- **Coherence principle** (Mayer): people learn better when extraneous material is excluded. Moreno and Mayer 2000 (JEP 92(1)): in narrated animation lessons, added background music and sounds led to worse retention and transfer, with sound effects hurting in the second experiment; explained as auditory channel overload [SNIPPET; PDF at https://tecfa.unige.ch/tecfa/teaching/methodo/Moreno_Mayer00.pdf could not be text-extracted]. Coherence effect sizes commonly cited around d = 0.86 to 0.97 [SNIPPET, Mayer handouts/Cambridge chapter; unverified numbers].
- 2023 Frontiers review of 63 redundancy studies treats unrelated background music as "seductive details" (irrelevant material that competes for working memory) but reports no music-specific effect sizes [READ: https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2023.1148035/full].
- **Counter-evidence (be honest):** background music is not uniformly harmful.
  - Kämpfe, Sedlmeier and Renkewitz (2011) meta-analysis: overall null, but music disrupts reading and has small detrimental memory effects; results based on few studies and called tentative [SNIPPET via secondary summaries; DOI 10.1177/0305735610376261].
  - 2017 Frontiers mini-review: "no clear pattern of results"; complexity of the task matters; in one study performance declined from silence to simple to complex music [READ: https://www.frontiersin.org/articles/10.3389/fpsyg.2017.01991/full].
  - A 2023 music-education meta-analysis found a small positive mean effect (d about 0.31) of background music [SNIPPET: https://journals.sagepub.com/doi/full/10.1177/03057356231153070 (403)], and a study of 72 five/six-year-olds found music helped touchscreen novices learn clock time but not experienced children [SNIPPET: https://scholars.unf.edu/en/publications/childrens-learning-through-touchscreen-games-the-role-of-backgrou/].
  - Net: music may raise motivation or mood; for reading, instruction and complex thinking the safest evidence-based position is *none or very low and non-melodic*. [OPINION]
- No direct controlled study was found on sound effects as seductive details in a 12 to 15 year old drawing/educational game [NOT FOUND]. The nearest applicable theory is coherence. Also, children's-TV research linking sound effects to *attention* is not the same as learning benefit [SNIPPET].
- "No reward bias": I found no source on reward-chime bias in education specifically [NOT FOUND]. The decision to avoid constant reward tones is therefore [OPINION], supported indirectly by the praise-removal in the preschool postmortem [READ] and by coherence.

### 2.4 Classroom context
- ANSI S12.60 caps average unoccupied-classroom background noise at 35 dBA, recommends reverberation time under about 0.4 to 0.7 s and signal-to-noise > +15 dB for speech; occupied classrooms are often far louder (field measurements of ~60 dBA, SNR between -7 and +5 dB) [SNIPPET: https://www.frontiersin.org/journals/built-environment/articles/10.3389/fbuil.2021.688395/pdf, https://cris.unibo.it/retrieve/handle/11585/1019190/33e4d814-f460-4b18-91ee-a0c2e10de207/2025_Tardini%20et%20al_Survey%20of%20national%20target%20values%20on%20classroom%20acoustics.pdf]. A "WHO 35 dB" attribution seen on ArchDaily is unconfirmed.
- Implication [OPINION]: with 20 to 40 students each producing sounds, the *sum* of everyone's feedback becomes the annoyance. Per-student loudness must be low and sparse, sounds must be non-tonal (many identical pitched chimes at once create clashing pitches), and the teacher must be able to mute globally.
- Small speakers: bass roll-off starts around 150 to 250 Hz, with high-end roll-off starting near 7 kHz on a measured laptop [SNIPPET: patents, bass-test site, Framework forum]; low "thud" energy below about 150 Hz is wasted.
- Headphones assumed off (per brief). Preschool postmortem applied -5 dB gain on headphones and measured -23 LUFS (speaker) / -28 LUFS (headphones) [READ].

### 2.5 Do students even hear it?
- 2013 analytics (Appington via TouchArcade/Destructoid): 73% of mobile gamers had volume at 10%+ [SNIPPET: https://toucharcade.com/2013/11/05/73-of-mobile-gamers-play-with-the-sound-on/].
- 2022 TapResearch survey of 2,400 reported >91% play with sound off [SNIPPET: https://blog.tapresearch.com/how-sound-preferences-impact-player-engagement; I could not open the page]. Sources conflict sharply; both are low-quality for a school setting. Conclusion: the game must be fully playable and understandable muted [OPINION].

---

## 3. Numeric guidance an engineer can use

Numbers marked "sourced" come from the cited page; others are **[OPINION] starting values to tune by listening in a real classroom-like test (laptop speakers, 4 to 8 people playing at once)**.

### 3.1 Event budget (how often sound may play)
| Parameter | Value | Basis |
|---|---|---|
| Max length of UI/foley one-shot | under 1 s; typical 80 to 400 ms | sourced (Microsoft) |
| Same sound repeated consecutively | max 2, then suppress or swap variant | sourced (Microsoft) |
| Related burst (e.g. several cards, many strokes) | sound the first only | sourced (Microsoft) |
| Per-sound-class cooldown | 250 to 400 ms (frequent classes 600 ms+) | opinion |
| Concurrent foley voices | max 2 (drawing layer counts as 1) | opinion |
| Audible discrete sound events per minute during normal play | target 4 to 10; hard cap about 15 | opinion |
| Frequent-event default | silent or near-silent | sourced principle (Microsoft, Google); numbers opinion |
| Variants for any sound that can fire more than ~5 times per session | 3 to 5 recordings plus small pitch/gain jitter (see note) | opinion |

Note on variation: keep pitch jitter small (about ±3 to 5%, roughly ±50 to 80 cents) and gain jitter about ±1.5 dB; recorded variants beat heavy pitch shifting because heavy shifting sounds unnatural [SNIPPET patent/forum]; Apple endorses pitch/volume randomization [READ].

### 3.2 Which events deserve a sound vs silence [OPINION, applying Microsoft/Google tests: "would the user miss it?"]
- **Sound**: direct physical manipulation (drawing stroke, erase, dragging a paper object), page/scene transitions the player caused, picking up / placing an item, confirming a submit, a genuine milestone (once), an error that needs attention (soft, not buzzy).
- **Silence**: hover, focus, simple button taps that already show a state change, tab/menu browsing, text appearing, tutorial card advance after the first time, Momo idle/animation loops, ambient mascot motion, timers, scores ticking, every correct/incorrect micro-feedback, streak messages, anything that happens repeatedly in a short time.
- Wrong answers: quiet, short, non-buzz soft thud/paper sound; never a descending "sad" tone. Microsoft warns against "buzzing, crashing" [READ]. Visual feedback carries the message.

### 3.3 Loudness targets
No authoritative standard exists for this exact product type. Reference points found:
- PlayStation mobile/portable guidance: -18 LUFS integrated (±2 LU) [SNIPPET via Audiokinetic: https://audiokinetic.com/en/blog/loudness-and-frequency-response-on-popular-smart-phones]; Meta standalone: -16 LUFS [SNIPPET: https://developers.meta.com/horizon/documentation/unity/audio-loudness-meter-overview/]; Audiokinetic phone testing found samples performed well around -16 LKFS [SNIPPET].
- Mobile games are advised to use a *lower* loudness range so quiet moments stay audible [READ: https://designingsound.org/2013/02/20/different-loudness-ranges-for-console-and-mobile-games]; their reference ranges are 5 to 10 LU (low) up to 15 to 20 LU (high).
- Children's app postmortem: -23 LUFS speaker, -28 LUFS headphones, -5 dB on headphone detection [READ].
- Gris reportedly -26/-25 LUFS integrated [SNIPPET].
- A UI -14 to -18 / music -18 to -22 / ambience -22 to -28 LUFS table exists but has no clear provenance [SNIPPET]; I would not use it.

Recommended starting points for this game [OPINION]. Because the game is mostly silent with sparse foley, measure with short-term LUFS or simply peak/RMS of the one-shots, not integrated loudness of a mostly empty session:
- Foley one-shots (the "main" sound): about -22 to -18 LUFS short-term, peak at most -6 dBFS. Frequent classes (pencil stroke) about 4 to 6 dB below page-turn/confirm sounds.
- Milestone sound (rare): at most 3 dB above ordinary foley.
- Room tone / ambience bed (if used, non-drawing screens only): roughly -45 to -38 LUFS, i.e. at least 18 to 20 dB below foley; it should be noticed only when it stops.
- Music (if used at all): at most -30 to -26 LUFS during its phrases, ducked fully during tutorial/reading cards; at least 10 dB below foley.
- Master volume default about 60 to 70%, always user-adjustable with one-tap mute that persists.
- High-pass everything at about 120 to 150 Hz (laptop speakers cannot reproduce it, Microsoft says low frequencies are alarming) and ease off above about 9 kHz to avoid harsh hiss. [OPINION supported by the speaker roll-off snippets above]

### 3.4 Music
- Density: none to extremely sparse. Rule of thumb [OPINION]: no more than ~25 to 30% of session time with any pitched music, in phrases of 20 to 45 s followed by at least 60 to 120 s of silence/room tone.
- Instrument palette if used: one or two soft acoustic sources (felt piano, nylon guitar, kalimba is the exact timbre the Owner rejected so avoid it, brushed percussion on cardboard) with slow, non-hooky material, no strong beat, no repeating melodic motif. Supported by Alba's "space for ambience", Florence's single-instrument intimacy, and Dvorský's preference for live, real instruments [READ].
- Loop length: avoid short loops. If a bed is unavoidable, use a non-melodic bed at least 90 to 120 s long with randomized start and crossfade (or assemble from several sparse stems on random timers) [OPINION]. Repetition fatigue is documented, no numeric threshold found.
- During drawing/thinking/reading: **no music**. Basis: coherence principle, Kämpfe meta-analysis, tutorial finding in the preschool postmortem [SNIPPETs and READ above]; Owner confirmation of annoyance.
- Silence as a design tool: explicit in Google ("negative space"), Microsoft, Material [READ/SNIPPET]. Moments of silence make the few sounds heard feel like a response, not noise.

### 3.5 Timbre, pitch, and space
- Timbre [OPINION, partly supported]: choose short noisy-transient acoustic sounds (friction, thud, rustle, click). Avoid pure sine, bell, FM tine, and glassy chimes: they are pitched, so they (a) clash when many students trigger them with different pitches, (b) read as game-show/reward rather than sketchbook, (c) carry in a room. Caveat: Windows and Monument Valley show soft pure/tonal sounds can work when rare and gentle [READ]; the problem here is frequency of use plus theme mismatch.
- Pitch: mid-range content (about 500 Hz to 4 kHz for the body of foley; Microsoft 600 Hz to 2 kHz for UI tones) [READ]. No bass thumps.
- Envelope: fast attack OK for foley (it's naturally transient) but avoid harsh "click" spikes; fade tails about 30 to 80 ms so nothing pops. Microsoft: soft edges prevent "abrupt, jarring, percussive" results [READ].
- Reverb: very small and dry. Use a short early-reflection "desk/room" impulse (RT60 about 0.2 to 0.4 s, wet about 5 to 12%) or none [OPINION]. Rationale: classroom guidelines want RT under about 0.4 to 0.7 s [SNIPPET]; a long tail muddies when many students play. Windows uses "echo, reverb, and equalization to attain a natural, ambient feel" [READ] but that is for pure tones.
- Stereo: keep most foley near center, with at most mild panning toward the action; do not hard-pan [Alba avoids hard panning, READ].
- Transitions: sound changes should follow visual transitions, with fades matched (Microsoft [READ]).

---

## 4. Recommended sound palette for Sketchbook Universe

Principle [OPINION]: **sound lives where the player physically touches the sketchbook.** Everything else is silent. Source all sounds from real recordings (close-mic, dry, low-noise-floor), edited short, normalized, with 3 to 5 variants for any sound that can repeat. No synth.

### 4.1 Foley palette (23 sounds)
Priority: P1 = ship first, P2 = if budget allows.

| # | Sound (real source) | When it plays | Rules / limits | Pri |
|---|---|---|---|---|
| 1 | Pencil scratch on paper, soft stroke loop (continuous, 2 to 3 variants) | While the student is actually drawing; pitch/gain follows stroke speed | Gate by stroke speed; fade out within 80 ms when the pen stops; very quiet (frequent class); silent if speed is below threshold | P1 |
| 2 | Pencil tap / dot (single dab) | Single point placed, stamp-like dot | Cooldown 300 ms; 3 variants | P2 |
| 3 | Eraser rub on paper (short) | Erase tool stroke | Gate like #1; quieter than #1 | P1 |
| 4 | Pencil put down / small wooden click | Submit or "done drawing" confirmation | Once per submit | P1 |
| 5 | Page turn (single leaf, medium) | Changing scene/level/page | Max 1 per transition; never repeated within 1.5 s | P1 |
| 6 | Page flutter (short, light) | Skipping several pages or skipping to the end | Rare | P2 |
| 7 | Paper slide / soft drag (short) | A card or note sliding into view | Only for first appearance of a card per screen | P1 |
| 8 | Paper slide out (short, lighter) | Card dismissed | Optional; may share #7 reversed | P2 |
| 9 | Soft paper rustle (crumple, very low gain) | Sticky note / tutorial card pops open | Only for large card; not for small bubbles | P2 |
| 10 | Sticker peel (short) | A sticker/object being collected or attached | Once per collect; milestone-level only | P1 |
| 11 | Sticker press-down (soft pat) | Sticker placed | Pair with #10, may play alone | P1 |
| 12 | Soft wooden tap (pencil body on desk) | Primary button press that changes screen (Start, Next) | Only major navigation, not every button | P1 |
| 13 | Cardboard tap (hollower, dull) | Selecting a choice card/answer | Silent on hover; cooldown 300 ms | P1 |
| 14 | Cardboard flap (very short) | Folded page opening or flap reveal | Rare | P2 |
| 15 | Paper fold crease (short sharp-soft crackle) | Folded page unfolding/folding (core visual motif) | Max 1 per fold | P1 |
| 16 | Rubber stamp thud (dull, no ring) | Stage/lesson complete (the one "reward") | Once per completed stage; at most 3 dB above other foley | P1 |
| 17 | Marker/pen cap click | Toggle pen/eraser tool | Once per tool switch | P2 |
| 18 | Ruler/pencil rolling on desk (tiny) | Momo kite landing or small "drop in" physical event | Rare, decorative only if it informs motion | P2 |
| 19 | Soft "wrong" cue: dull cardboard thud plus tiny scratch-out pencil mark | Incorrect answer | Very short (<250 ms), low gain; never repeats more than twice in a row | P1 |
| 20 | Gentle rubbing / graphite smudge (short) | A drawn line is auto-cleaned or snaps to a shape | Rare | P2 |
| 21 | Paper kite flutter (fabric/paper flap, 2 variants) | Momo appears or reacts at scripted story beats only | Never loops; never on idle; max a few times per session | P2 |
| 22 | Room tone (quiet small room with faint paper air, no hiss) | Menu/story/title screens only, fade in over 2 s | Level 18 to 20 dB below foley; silent during drawing/reading | P2 |
| 23 | Rare acoustic phrase (felt piano/nylon guitar, 20 to 45 s, non-melodic motif) | Start-up, between-chapter, ending only | See 3.4; skip entirely if testing shows annoyance | P2 |

### 4.2 What to keep silent
- Hover, focus, ripple, selection-highlight, scrolling, tooltips.
- Tutorial card text appearing or advancing within a sequence (only the first card entrance may rustle).
- Momo idle animation and any looped mascot motion; Momo never makes voice/chirp sounds (consistent with "never speaks").
- Timers, counters, scores, progress bars filling.
- Streaks, repeated right/wrong inside one question, auto-hints.
- Whooshes for transitions (replace with page-turn or nothing).
- Typewriter text blips.

### 4.3 What must be removed (from the current build, based on the brief)
- Kalimba/marimba/bell/FM-tine tones and tonal chimes on actions.
- Synthetic whooshes.
- The melodic looping soundtrack.
- "A sound on almost every action"; replace with the silent/sound tests in 3.2.
- Any reward fanfare/jingle per correct action (only #16 for stage complete).
- Pitch-scale "success ladders" (rising notes on consecutive correct answers).

### 4.4 Music approach and justification
Recommended: **no continuous music. Optional, very quiet room tone on non-interactive screens only, plus at most one short, sparse, non-melodic acoustic phrase at chapter boundaries.** Silence during drawing, reading tutorial cards, and thinking. Justification: coherence principle and background-music meta-analyses (2.3), documented repetition fatigue (2.2), shared classroom with many students (2.4), mute-prone audiences (2.5), Alba/preschool postmortem precedent for rationed music (1.1), and the Owner's direct feedback. Honest limit: no study tested drawing tasks for 12 to 15 year olds specifically; some evidence shows mild music benefit for mood/young novices, so a very quiet, non-melodic bed in the menu is low-risk. [OPINION]

### 4.5 Implementation notes for the engineer
- Provide persistent mute and volume (default ~60 to 70%); respect browser autoplay (no sound before a user gesture).
- Treat sound as an enhancement: every feedback must also be visible (Microsoft/Apple).
- Add a central rate limiter: per-class cooldown, 2-in-a-row cap, and "burst collapse" (sound first of burst only).
- Add a dev "sound audit" log counting audible events per minute during a playtest to enforce the 4 to 10/min target.
- Test on actual school laptop speakers and with several browser tabs playing at once, and listen for the 30-minute fatigue test, not 30 seconds.
- Source licensing: record your own or use CC0/commercial foley libraries; I did not verify any library.

---

## 5. Uncertainty and next checks
- Strongest sourced material: Microsoft Windows sound guide, Google Design "Good Vibrations", Apple HIG playing-audio, Alba case study, children's preschool postmortem, Monument Valley interview, 2017 and 2023 Frontiers reviews.
- Snippet-only (verify before quoting): Moreno and Mayer details, Kämpfe findings, coherence effect sizes, loudness figures for PlayStation/Meta/Gris, classroom acoustic numbers, laptop speaker cutoffs, mute-rate statistics.
- Not found: sound-design detail for Florence SFX, Tengami, Paper Mario, Kirby Rainbow Curse, Cut the Rope, Fe, Bad North, Sky SFX, Toca Boca, Khan Academy Kids, Procreate/Notability, Mushroom 11, Duolingo (primary).
- Most numeric values in section 3 and the palette are engineering judgement. The decisive step is a listening test with the Owner and a small group of students on laptop speakers.
- Suggested follow-ups: read Moreno and Mayer 2000 PDF text locally (file saved at /root/.claude/projects/-home-user-hitl-momo/70f1ddc5-ed67-5bfc-8173-b01b43d2907b/tool-results/webfetch-1795939012049-vrmuvl.pdf), Kämpfe PDF (saved at /root/.claude/projects/-home-user-hitl-momo/70f1ddc5-ed67-5bfc-8173-b01b43d2907b/tool-results/webfetch-1795939022793-fd27bn.pdf), and the full Material sound pages in a normal browser.

## Source list (all URLs referenced)
- https://learn.microsoft.com/en-us/windows/win32/uxguide/vis-sound
- https://design.google/library/ux-sound-haptic-material-design
- https://m2.material.io/design/sound/applying-sound-to-ui.html
- https://m2.material.io/design/sound/about-sound.html
- https://developer.apple.com/design/human-interface-guidelines/playing-audio.md
- https://mcvuk.com/development-news/heard-about-the-sounds-of-monument-valley
- https://audiokinetic.com/en/blog/behind-the-beautiful-sound-of-monument-valley-2-with-todd-baker
- https://www.cassinisound.com/casestudy-alba
- https://gamedeveloper.com/audio/how-i-samorost-3-i-s-stunning-soundtrack-came-together
- https://www.gamedeveloper.com/game-platforms/interview-amanita-design-s-dvorsky-on-i-machinarium-i-s-eerie-adventure
- https://gamedeveloper.com/audio/designing-i-florence-i-to-convey-the-ineffable-feeling-of-being-in-love
- https://medium.com/@rubenrincon/gris-eng-873e9a3fa374
- https://gamedeveloper.com/audio/re-imagining-the-sound-of-pre-school-games
- https://soundcy.com/article/what-does-duolingo-sound-like
- https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2023.1148035/full
- https://www.frontiersin.org/articles/10.3389/fpsyg.2017.01991/full
- https://tecfa.unige.ch/tecfa/teaching/methodo/Moreno_Mayer00.pdf
- https://journals.sagepub.com/doi/full/10.1177/03057356231153070
- https://scholars.unf.edu/en/publications/childrens-learning-through-touchscreen-games-the-role-of-backgrou/
- https://Www.Gwern.net/doc/music/music-distraction/2011-kampfe.pdf
- https://designingsound.org/2013/02/20/different-loudness-ranges-for-console-and-mobile-games
- https://audiokinetic.com/en/blog/loudness-and-frequency-response-on-popular-smart-phones
- https://developers.meta.com/horizon/documentation/unity/audio-loudness-meter-overview/
- https://www.frontiersin.org/journals/built-environment/articles/10.3389/fbuil.2021.688395/pdf
- https://cris.unibo.it/retrieve/handle/11585/1019190/33e4d814-f460-4b18-91ee-a0c2e10de207/2025_Tardini%20et%20al_Survey%20of%20national%20target%20values%20on%20classroom%20acoustics.pdf
- https://etheses.whiterose.ac.uk/id/eprint/38684/1/Worrall%20PhD%20Thesis%202025.pdf
- https://toucharcade.com/2013/11/05/73-of-mobile-gamers-play-with-the-sound-on/
- https://blog.tapresearch.com/how-sound-preferences-impact-player-engagement
- https://microsoft.design/articles/the-sound-of-innovation-how-audio-designers-are-redefining-digital-experiences/
