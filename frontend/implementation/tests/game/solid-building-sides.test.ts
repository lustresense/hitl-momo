/**
 * Walls and tops of Style 2.0 Sketchbook WebP Stage 1-3 platforms must stop the player
 * cleanly without pass-through from either side or from above.
 */
import { describe, expect, it } from "vitest";
import { getStageGeometry, type Rect } from "@/src/game/stage-geometry";
import { PLAYER_HEIGHT, PLAYER_WIDTH } from "@/src/game/runtime/constants";
import { StageBody, playerPenetration, polyFrom, type Input, type Poly } from "./kaplay-body-model";

const NONE: Input = { left: false, right: false, jump: false };
const RIGHT: Input = { left: false, right: true, jump: false };
const LEFT: Input = { left: true, right: false, jump: false };
const EPS = 0.5;

const rectPoly = (r: Rect): Poly =>
  polyFrom([
    [r.x, r.y],
    [r.x + r.w, r.y],
    [r.x + r.w, r.y + r.h],
    [r.x, r.y + r.h],
  ]);

function worstOverlap(x: number, y: number, solids: Array<{ id: string; poly: Poly }>): { depth: number; name: string } {
  let worst = { depth: 0, name: "" };
  for (const s of solids) {
    const d = playerPenetration(x, y, s.poly);
    if (d > worst.depth) worst = { depth: d, name: s.id };
  }
  return worst;
}

describe("Style 2.0 Stage 1-3 solid platform collision (zero pass-through)", () => {
  for (const stage of [1, 2, 3] as const) {
    it(`stage ${stage}: walking into exposed left/right faces stops cleanly at the wall`, () => {
      const g = getStageGeometry(stage);
      const solids = g.platforms.map((p) => ({ id: p.id, poly: rectPoly(p) }));

      for (const p of g.platforms) {
        const testY = Math.min(p.y + 8, g.world.height - PLAYER_HEIGHT - 2);
        // Approach left face from the left
        const startLeft = { x: p.x - PLAYER_WIDTH - 20, y: testY };
        if (startLeft.x >= 0 && worstOverlap(startLeft.x, startLeft.y, solids).depth <= EPS) {
          const body = new StageBody(startLeft, g.platforms);
          for (let i = 0; i < 60; i++) {
            body.step(RIGHT);
            const ov = worstOverlap(body.x, body.y, solids);
            expect(ov.depth, `${p.id} left-face step ${i} vs ${ov.name}`).toBeLessThanOrEqual(EPS);
          }
        }
        // Approach right face from the right
        const startRight = { x: p.x + p.w + 20, y: testY };
        if (startRight.x + PLAYER_WIDTH <= g.world.width && worstOverlap(startRight.x, startRight.y, solids).depth <= EPS) {
          const body = new StageBody(startRight, g.platforms);
          for (let i = 0; i < 60; i++) {
            body.step(LEFT);
            const ov = worstOverlap(body.x, body.y, solids);
            expect(ov.depth, `${p.id} right-face step ${i} vs ${ov.name}`).toBeLessThanOrEqual(EPS);
          }
        }
      }
    });

    it(`stage ${stage}: dropping onto each platform lands cleanly on its top surface`, () => {
      const g = getStageGeometry(stage);
      const solids = g.platforms.map((p) => ({ id: p.id, poly: rectPoly(p) }));

      for (const p of g.platforms) {
        if (p.w < PLAYER_WIDTH + 4) continue;
        const start = { x: p.x + p.w / 2 - PLAYER_WIDTH / 2, y: Math.max(0, p.y - PLAYER_HEIGHT - 24) };
        if (worstOverlap(start.x, start.y, solids).depth > EPS) continue;
        const body = new StageBody(start, g.platforms);
        for (let i = 0; i < 90; i++) {
          body.step(NONE);
          const ov = worstOverlap(body.x, body.y, solids);
          expect(ov.depth, `${p.id} drop step ${i} vs ${ov.name}`).toBeLessThanOrEqual(EPS);
        }
        expect(body.y + PLAYER_HEIGHT).toBeCloseTo(p.y, 0);
      }
    });
  }
});
