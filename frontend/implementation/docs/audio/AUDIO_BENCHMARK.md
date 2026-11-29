# Audio benchmark (v2)

v1 numbers (RSS +120 MB, 33 sounds/min) described the rejected synthetic soundtrack and are superseded. Method for A/B: same r8.3 flow (`perf_run` harness, real mouse/keyboard, mock prediction), two static exports with identical flags (`NEXT_PUBLIC_PREDICTION_MODE=mock NEXT_PUBLIC_DEV_TOOLS=1`): BASE = `main` @ `901e3c9`, AFTER = this branch; headless Chromium, software GL, null audio sink. Evidence: BROWSER (headless). Webcam, headphones, school devices: NOT_TESTED.

## Engine micro-benchmarks (`e2e/audio/audio-bench.mjs`, 3 runs)
| metric | value |
|---|---|
| audio bytes before the first gesture | **0** (cold load unchanged) |
| gesture -> AudioContext running | 154-212 ms |
| unlock -> room-tone bed playing | 10-73 ms |
| `emit()` call cost (400 calls) | p50/p95 < 0.1 ms, max 0.5-0.7 ms (timer resolution 0.1 ms) |
| `baseLatency` / `outputLatency` (null sink) | 10 / 32 ms (real devices NOT_TESTED) |
| long tasks during a burst of 6 scene changes | 0 in 3 of 3 runs |
| decoded buffer memory after unlock + warm-up | **12.4 MB** (v1: 48.6 MB; 64 MB at world 1) |
| library size | 27 files, 381 KiB (v1: 104 files, 4.4 MiB) |

## Sound density
Audible one-shots on the 136 s E2E journey: 19 = **8.4 per minute** (v1: 33 per minute); budget cap 12 per minute enforced by the engine.

## A/B CPU / FPS / RSS
Medians of 2 back-to-back rounds, BASE -> AFTER (headless software GL; the world phases run at about 10 FPS in BOTH builds: sandbox renderer, not audio):

| phase | FPS | frame ms p95 | long tasks | main-thread busy % | JS heap MB | browser RSS MB |
|---|---|---|---|---|---|---|
| dream_nickname_idle | 54.2 -> 52.9 | 25.1 -> 33.3 | 0.0 -> 0.0 | 36.6 -> 35.2 | 7.0 -> 6.8 | 697.5 -> 706.5 |
| cover_asleep | 59.9 -> 59.8 | 16.7 -> 16.8 | 0.0 -> 0.0 | 11.2 -> 12.6 | 5.7 -> 6.0 | 689.0 -> 776.0 |
| tutorial_card1_idle | 59.7 -> 59.8 | 16.7 -> 16.8 | 0.0 -> 0.0 | 17.1 -> 13.8 | 6.8 -> 7.3 | 738.0 -> 769.0 |
| level_select_idle | 60.0 -> 60.0 | 16.8 -> 16.8 | 0.0 -> 0.0 | 12.0 -> 11.2 | 7.8 -> 8.3 | 723.0 -> 755.0 |
| world_intro | 59.9 -> 60.0 | 16.8 -> 16.7 | 0.0 -> 0.0 | 12.7 -> 11.9 | 8.2 -> 8.7 | 762.0 -> 795.5 |
| canvas_drawing_active | 59.6 -> 59.9 | 16.8 -> 16.8 | 0.5 -> 0.0 | 31.5 -> 27.9 | 9.2 -> 9.0 | 762.5 -> 794.0 |
| prediction_top3_idle | 59.9 -> 59.8 | 16.8 -> 16.7 | 0.0 -> 0.0 | 17.6 -> 15.8 | 9.1 -> 10.0 | 759.0 -> 786.5 |
| world_falling_placing | 10.3 -> 10.4 | 116.8 -> 116.8 | 52.0 -> 52.5 | 101.2 -> 101.4 | 20.8 -> 20.5 | 1442.0 -> 1483.0 |
| world_scene_active | 10.3 -> 10.5 | 116.7 -> 108.4 | 42.5 -> 42.5 | 100.9 -> 101.2 | 17.5 -> 15.6 | 1440.5 -> 1482.5 |

Whole journey wire bytes (Dream -> world 1): 18.61 -> 19.04 MiB (+0.43 MiB: 381 KiB of audio loaded lazily after the first gesture, JS +57 KiB); requests 31 -> 60.

**Verdict:** FPS, frame time, long tasks and JS heap unchanged within noise. Browser RSS is **+30 to +90 MB** (about +87 MB at the cover where the audio stack and first decodes start, about +30 MB later; v1 was +120 MB). The remaining cost is the Web Audio stack itself plus decoded buffers (12 MB). A soak test over 30 minutes was NOT run.
