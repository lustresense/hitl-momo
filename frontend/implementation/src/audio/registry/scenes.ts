import type { SceneConfig } from "../types";

/**
 * Scene -> background music + ambience. One human-made acoustic CC0 track per scene (guitar/piano/harp/kalimba, soft, low in the
 * mix), crossfaded on scene change; the drawing/decision scene gets the sparsest track so nothing pulls attention while the
 * student thinks. Ambience is a very quiet real room tone or breeze under it. Music keeps playing when a scene asks for the same
 * track (no restart) and resumes near where it left off.
 */
export const AUDIO_SCENES = {
  dream: { track: "bgm.dream", amb: null, fadeInS: 3, fadeOutS: 2, warm: ["group:core", "bgm.cover"] },
  cover: { track: "bgm.cover", amb: "amb.room", fadeInS: 2.5, fadeOutS: 2, warm: ["bgm.tutorial"] },
  tutorial: { track: "bgm.tutorial", amb: "amb.room", fadeInS: 2, fadeOutS: 2, warm: ["bgm.levels"] },
  levels: { track: "bgm.levels", amb: null, fadeInS: 2, fadeOutS: 2, warm: ["bgm.story"] },
  story: { track: "bgm.story", amb: "amb.breeze", fadeInS: 2.5, fadeOutS: 2, warm: ["bgm.focus"] },
  canvas: { track: "bgm.focus", amb: "amb.room", fadeInS: 3, fadeOutS: 2 },
  world1: { track: "bgm.l1", amb: "amb.breeze", fadeInS: 2.5, fadeOutS: 2 },
  world2: { track: "bgm.l2", amb: "amb.breeze", fadeInS: 2.5, fadeOutS: 2 },
  world3: { track: "bgm.l3", amb: "amb.breeze", fadeInS: 2.5, fadeOutS: 2 },
  ending: { track: "bgm.ending", amb: "amb.breeze", fadeInS: 3, fadeOutS: 3 },
  silence: { track: null, amb: null, fadeOutS: 1 },
} as const satisfies Record<string, SceneConfig>;

export type AudioSceneId = keyof typeof AUDIO_SCENES;
