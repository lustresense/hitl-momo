# Audio benchmark: before vs after (M-047)

Method: the same r8.3 flow (`/tmp` harness `perf_run.cjs`, real mouse/keyboard, mock prediction) against two static exports built with identical flags (`NEXT_PUBLIC_PREDICTION_MODE=mock NEXT_PUBLIC_DEV_TOOLS=1`): **BASE** = `main` @ `901e3c9`, **AFTER** = this branch. Headless Chromium (software GL, null audio sink), 1280x720, run back-to-back on the same machine; medians over 4 rounds (RSS: 2 rounds, sampled via `ps` over all Chromium processes). Evidence class: BROWSER (headless). **Not** measured: real GPU/webcam/headphones/school devices (NOT_TESTED), real output latency.

## Per-phase (median BASE -> AFTER)

| phase | FPS | frame ms p95 | long tasks (>50 ms) | main-thread busy % | JS heap MB | browser RSS MB |
|---|---|---|---|---|---|---|
| dream_nickname_idle | 54.1 -> 57.4 | 33.3 -> 16.8 | 0.0 -> 0.0 | 38.1 -> 36.7 | 6.9 -> 6.8 | 715.0 -> 713.0 |
| cover_asleep | 59.9 -> 59.8 | 16.8 -> 16.8 | 0.0 -> 0.0 | 12.4 -> 12.6 | 5.8 -> 6.1 | 700.0 -> 821.5 |
| tutorial_card1_idle | 60.0 -> 60.0 | 16.7 -> 16.7 | 0.0 -> 0.0 | 13.5 -> 14.1 | 7.0 -> 7.0 | 748.5 -> 814.0 |
| level_select_idle | 59.9 -> 60.0 | 16.8 -> 16.8 | 0.0 -> 0.0 | 11.7 -> 10.7 | 8.1 -> 8.4 | 734.5 -> 805.0 |
| world_intro | 60.0 -> 60.0 | 16.7 -> 16.7 | 0.0 -> 0.0 | 12.1 -> 11.4 | 8.3 -> 8.4 | 771.5 -> 858.0 |
| canvas_drawing_active | 60.0 -> 59.8 | 16.8 -> 16.8 | 0.0 -> 0.0 | 27.8 -> 29.4 | 8.6 -> 9.0 | 773.5 -> 857.0 |
| prediction_top3_idle | 59.9 -> 60.0 | 16.7 -> 16.8 | 0.0 -> 0.0 | 16.0 -> 16.1 | 9.7 -> 10.1 | 766.5 -> 847.5 |
| world_falling_placing | 12.0 -> 12.0 | 100.0 -> 100.1 | 60.5 -> 61.0 | 100.6 -> 100.8 | 17.5 -> 15.8 | 1449.5 -> 1526.5 |
| world_scene_active | 12.8 -> 12.8 | 100.0 -> 100.0 | 51.5 -> 52.0 | 101.1 -> 101.1 | 18.0 -> 18.8 | 1448.0 -> 1528.5 |

The world phases run at about 12 FPS in BOTH builds in this headless software-GL sandbox (about 100 % main thread): a property of the sandbox renderer, not of audio. No phase shows an FPS, frame-time or long-task change attributable to audio; main-thread busy differs by at most a few points within run-to-run noise (canvas drawing: 27 -> 28-32 %).

## Transfer and size

- Whole-journey wire bytes (Dream -> world level 1, lazy audio included): BASE 18.61 MiB -> AFTER 21.89 MiB; requests 31 -> 123. Of the +3.3 MiB, ogg = 3.22 MiB (loaded per scene), JS +70 KiB.
- **Before the first gesture (cold load to the nickname screen): 19,367,323 B, 0 audio bytes, 0 audio requests** (`audio-bench.mjs`). Audio is only fetched after the first real user gesture, per scene.
- Audio library on disk: 104 files, 4.39 MiB (`AUDIO_ASSET_MANIFEST.md`): music 3.7 MiB, stingers 0.2, ambience 0.2, SFX 0.28.

## Audio engine micro-benchmarks (`e2e/audio/audio-bench.mjs`, headless null sink)

| metric | value |
|---|---|
| gesture -> AudioContext running | 204 ms |
| unlock -> first music track playing (fetch + decode + schedule) | 154 ms |
| `emit()` call cost (400 calls, hot path incl. cooldown drops) | p50 < 0.1 ms, p95 < 0.1 ms, max 0.6 ms (timer resolution 0.1 ms) |
| reported `baseLatency` / `outputLatency` (null sink) | 10 ms / 32 ms (real devices NOT_TESTED) |
| long tasks during a deliberately abusive burst of 6 scene changes in 1 s | 0 in 4 of 5 runs; one run showed a single 86 ms task (decode/GC, not reproduced in 3 repeats) |
| decoded buffer memory after unlock + warm-up (33 buffers) | 48.6 MB |
| decoded buffer memory at world level 1 (84 buffers) | 64.3 MB |

## Memory (honest finding)

Browser RSS is **about +120 MB** from the cover onward and +70-95 MB later in the journey (BASE ~700-770 MB, AFTER ~810-860 MB in this environment). Roughly half is decoded PCM (stereo music loops 15-23 MB each, at most 2 kept: current + warmed next; ambience 6 MB each, at most 2; SFX ~20 MB for all groups loaded by world level 1); the rest is Web Audio / Opus decode overhead and audio threads. JS heap is unchanged (+0-1 MB). Possible reductions (not done): do not warm the next music track (-15-23 MB, music starts ~0.2-0.5 s after a scene change instead of ready), mono ambience beds (-6 MB), evict SFX groups on leaving their scene. A long-session (> 30 min) memory soak was NOT run.

## Verdict against the mandate's targets

- CPU / FPS / frame time / long tasks: no measurable regression in this sandbox (within noise). 
- Cold wire before first gesture: unchanged (+0 audio bytes; JS +70 KiB over the journey). 
- RAM: **regression of ~+120 MB RSS** (real, documented above); acceptable only if target devices have headroom: NOT_TESTED on school hardware. 
- detectHz (hand detector rate) was not measurable here (no webcam): NOT_TESTED; the audio engine does no work on the NUI per-frame path (ring sounds are driven by class mutations on edges).

## Loudness calibration (balancing)
First defaults (master 0.8, music 0.6; bus gains 0.55/0.9/0.75/0.5) measured **-38.8 LUFS** for music alone in the capture: too quiet for laptop speakers. Recalibrated to master 0.9, music 0.8, sfx 0.9 and bus gains music 0.9 / sfx 1.0 / ui 0.9 / amb 0.8: music alone **-27.5 LUFS**, whole demo **-25.2 LUFS integrated (LRA 7.8 LU), peak -3.65 dBFS**, no clipping (safety limiter + peaks under 0 dBFS). Subjective balance between music and effects is NOT_TESTED.
