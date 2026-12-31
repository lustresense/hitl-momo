import { sourceToPhysics } from './stage-transform';
import { OBJECT_LIMITS_SOURCE } from './object-limits';

export interface Point { x: number; y: number }
/** Top-left axis-aligned rectangle. */
export interface Rect extends Point { w: number; h: number }
export interface StageGeometry {
  stage: 1 | 2 | 3;
  sceneIndex: 1 | 2 | 3;
  source: { width: number; height: number };
  world: { width: number; height: number };
  platforms: Array<Rect & { id: string }>;
  hazards: Array<Rect & { id: string }>;
  /** Foot anchor; existing 24x40 physics body stays unchanged. */
  spawn: Point;
  goal: Rect;
  /** The plank every object used to be (80 x 12 source units); still the box of a drawing without usable ink. */
  object: { w: number; h: number };
  /** Largest and smallest box a drawing can fill in this level, in physics units (see object-limits.ts). */
  objectLimits: { maxW: number; maxH: number; minW: number; minH: number };
  killY: number;
}
export const STAGE_SOURCE = { width: 490, height: 325 } as const;
export const STAGE_WORLD = { width: 800, height: 450 } as const;

/**
 * Style 2.0 Sketchbook WebP Stage Geometry (1200x675 16:9 cutouts mapped 1:1 to 800x450 physics world):
 * - Stage 1 (`stage_1_cutout.webp`): left grass cliff (0..260, y=296), central spike pit (262..584, y=400),
 *   right grass cliff (586..800, y=286) with "Lanjut ke Level 2" signpost goal at x=704.
 * - Stage 2 (`stage_2_cutout.webp`): 4 ascending stepped pillars (y=286, 250, 209, 175) separated by 3 spike pits,
 *   ending at "Lanjut ke Level 3" signpost goal at x=706. Gaps 1 and 3 are wider than a running jump can clear.
 * - Stage 3 (`stage_3_cutout.webp`): left start cliff (0..162, y=373), spike pit 1 (164..346, y=424),
 *   middle chimney building (348..442, y=224), spike pit 2 (444..626, y=424),
 *   wooden "Terjun Payung" balcony platform (560..658, y=126) beside the right tower wall (628..738, y=118),
 *   goal at "Terjun Payung" signpost (x=596, y=126).
 */
export function getStageGeometry(stage: 1 | 2 | 3): StageGeometry {
  const g: StageGeometry = {
    stage, sceneIndex: stage, source: { ...STAGE_SOURCE }, world: { ...STAGE_WORLD },
    platforms: [], hazards: [], spawn: { x: 0, y: 0 },
    goal: { x: 0, y: 0, w: 0, h: 0 }, object: { w: 0, h: 0 },
    objectLimits: { maxW: 0, maxH: 0, minW: 0, minH: 0 }, killY: 0,
  };
  const scale = Math.max(g.world.width / g.source.width, g.world.height / g.source.height);
  const platform = (id: string, x: number, y: number, w: number, h: number) =>
    g.platforms.push({ id: `stage-${stage}-${id}`, x, y, w, h });
  const hazard = (id: string, x: number, y: number, w: number, h: number) =>
    g.hazards.push({ id: `stage-${stage}-${id}`, x, y, w, h });
  const goalAt = (cx: number, footY: number): Rect => ({
    x: cx - 20,
    y: footY - 40,
    w: 40,
    h: 40,
  });

  switch (stage) {
    case 1:
      platform('left-cliff', 0, 296, 260, 154);
      platform('right-cliff', 586, 286, 214, 164);
      hazard('spike-pit', 262, 400, 322, 50);
      g.spawn = { x: 72, y: 296 };
      g.goal = goalAt(704, 286);
      break;
    case 2:
      // Gap 1 (193..285) and gap 3 (515..611) are wider than a running jump can clear, so the level
      // needs minDrawings = 2 steps; gap 2 stays jumpable. Pillar caps and spike pits keep the art bounds.
      platform('pillar-1', 0, 286, 193, 164);
      platform('pillar-2', 285, 250, 85, 200);
      platform('pillar-3', 432, 209, 83, 241);
      platform('pillar-4', 611, 175, 189, 275);
      hazard('spike-pit-1', 210, 392, 58, 58);
      hazard('spike-pit-2', 372, 392, 58, 58);
      hazard('spike-pit-3', 536, 392, 54, 58);
      g.spawn = { x: 72, y: 286 };
      g.goal = goalAt(706, 175);
      break;
    case 3:
      platform('left-cliff', 0, 373, 162, 77);
      platform('chimney-building', 348, 224, 94, 226);
      platform('balcony-ledge', 560, 126, 98, 14);
      platform('right-tower', 628, 118, 110, 332);
      hazard('spike-pit-1', 164, 424, 182, 26);
      hazard('spike-pit-2', 444, 424, 182, 26);
      g.spawn = { x: 68, y: 373 };
      g.goal = goalAt(596, 126);
      break;
  }
  g.object = { w: 80 * scale, h: 12 * scale };
  const limits = OBJECT_LIMITS_SOURCE[stage];
  g.objectLimits = {
    maxW: limits.maxW * scale,
    maxH: limits.maxH * scale,
    minW: limits.minW * scale,
    minH: limits.minH * scale,
  };
  g.killY = sourceToPhysics({ x: 0, y: 350 }, g).y;
  return g;
}
