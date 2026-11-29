import type { SceneConfig } from "../types";

/**
 * Scene -> ambience. No continuous music: research (docs/audio/AUDIO_DESIGN.md) found melodic background loops hurt
 * concentration during drawing/reading and fatigue quickly, and the Owner rejected the first soundtrack. The only bed is a very
 * quiet REAL room tone on calm screens (and a soft outdoor breeze in the world), at least ~20 dB below the foley. Drawing,
 * tutorial cards and the decision screens have no bed at all, so the pencil and the page are the only sounds.
 */
export const AUDIO_SCENES = {
  dream: { track: null, amb: "amb.room", fadeInS: 3, fadeOutS: 2, warm: ["group:core"] },
  cover: { track: null, amb: "amb.room", fadeInS: 3, fadeOutS: 2 },
  tutorial: { track: null, amb: null, fadeOutS: 2 },
  levels: { track: null, amb: "amb.room", fadeInS: 3, fadeOutS: 2 },
  story: { track: null, amb: "amb.room", fadeInS: 3, fadeOutS: 2 },
  canvas: { track: null, amb: null, fadeOutS: 2 },
  world1: { track: null, amb: "amb.breeze", fadeInS: 3, fadeOutS: 2 },
  world2: { track: null, amb: "amb.breeze", fadeInS: 3, fadeOutS: 2 },
  world3: { track: null, amb: "amb.breeze", fadeInS: 3, fadeOutS: 2 },
  ending: { track: null, amb: "amb.room", fadeInS: 3, fadeOutS: 3 },
  silence: { track: null, amb: null, fadeOutS: 1 },
} as const satisfies Record<string, SceneConfig>;

export type AudioSceneId = keyof typeof AUDIO_SCENES;
