import { describe, expect, it } from 'vitest';
import { getStageGeometry, type Point, type Rect, type StageGeometry } from '@/src/game/stage-geometry';

const scale = 800 / 490;
const offsetY = (450 - 325 * scale) / 2;

const expectRect = (actual: Rect, expected: Rect) => {
  for (const key of ['x', 'y', 'w', 'h'] as const) {
    expect(actual[key], key).toBeCloseTo(expected[key]);
  }
};

describe('stage geometry contract (Style 2.0 Sketchbook WebP 16:9)', () => {
  it.each([1, 2, 3] as const)('maps stage %i into the 800x450 physics world with a grounded foot spawn', (stage) => {
    const g: StageGeometry = getStageGeometry(stage);
    const foot: Point = g.spawn;
    expect(g.stage).toBe(stage);
    expect(g.sceneIndex).toBe(stage);
    expect(g.source).toEqual({ width: 490, height: 325 });
    expect(g.world).toEqual({ width: 800, height: 450 });
    expect(
      g.platforms.some((p) => foot.x >= p.x && foot.x <= p.x + p.w && Math.abs(foot.y - p.y) < 0.001),
    ).toBe(true);
    expect(g.object.w).toBeCloseTo(80 * scale);
    expect(g.object.h).toBeCloseTo(12 * scale);
    expect(g.killY).toBeGreaterThan(g.world.height);
    expect(g.killY).toBeCloseTo(350 * scale + offsetY);
    expect(new Set([...g.platforms, ...g.hazards].map((p) => p.id)).size).toBe(
      g.platforms.length + g.hazards.length,
    );
  });

  it('keeps level 1 grass cliffs separate over the central spike pit with signpost goal', () => {
    const g = getStageGeometry(1);
    expect(g.platforms).toHaveLength(2);
    expectRect(g.platforms[0]!, { x: 0, y: 290, w: 260, h: 160 });
    expectRect(g.platforms[1]!, { x: 586, y: 282, w: 214, h: 168 });
    expect(g.hazards).toHaveLength(1);
    expectRect(g.hazards[0]!, { x: 262, y: 400, w: 322, h: 50 });
    expectRect(g.goal, { x: 684, y: 242, w: 40, h: 40 });
    expect(g.object.w).toBeLessThan(g.platforms[1]!.x - g.platforms[0]!.w);
  });

  it('keeps level 2 four ascending stepped pillars and three spike pits cleanly separated', () => {
    const g = getStageGeometry(2);
    const expectedPlatforms: Record<string, Rect> = {
      'pillar-1': { x: 0, y: 282, w: 208, h: 168 },
      'pillar-2': { x: 270, y: 248, w: 100, h: 202 },
      'pillar-3': { x: 432, y: 207, w: 102, h: 243 },
      'pillar-4': { x: 592, y: 175, w: 208, h: 275 },
    };
    expect(g.platforms).toHaveLength(4);
    for (const [id, r] of Object.entries(expectedPlatforms)) {
      const platform = g.platforms.find((p) => p.id === `stage-2-${id}`);
      expect(platform, id).toBeDefined();
      expectRect(platform!, r);
    }
    expect(g.hazards).toHaveLength(3);
    expectRect(g.hazards[0]!, { x: 210, y: 392, w: 58, h: 58 });
    expectRect(g.hazards[1]!, { x: 372, y: 392, w: 58, h: 58 });
    expectRect(g.hazards[2]!, { x: 536, y: 392, w: 54, h: 58 });
    expectRect(g.goal, { x: 686, y: 135, w: 40, h: 40 });
  });

  it('keeps level 3 cliff, chimney building, wooden Terjun Payung balcony, right tower, and two spike pits', () => {
    const g = getStageGeometry(3);
    const expectedPlatforms: Record<string, Rect> = {
      'left-cliff': { x: 0, y: 369, w: 162, h: 81 },
      'chimney-building': { x: 348, y: 224, w: 94, h: 226 },
      'balcony-ledge': { x: 560, y: 126, w: 98, h: 14 },
      'right-tower': { x: 628, y: 118, w: 110, h: 332 },
    };
    expect(g.platforms).toHaveLength(4);
    for (const [id, r] of Object.entries(expectedPlatforms)) {
      const platform = g.platforms.find((p) => p.id === `stage-3-${id}`);
      expect(platform, id).toBeDefined();
      expectRect(platform!, r);
    }
    expect(g.hazards).toHaveLength(2);
    expectRect(g.hazards[0]!, { x: 164, y: 424, w: 182, h: 26 });
    expectRect(g.hazards[1]!, { x: 444, y: 424, w: 182, h: 26 });
    expectRect(g.goal, { x: 576, y: 86, w: 40, h: 40 });
  });

  it.each([1, 2, 3] as const)('keeps stage %i platforms and hazards non-overlapping and within world bounds', (stage) => {
    const g = getStageGeometry(stage);
    for (const p of g.platforms) {
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x + p.w).toBeLessThanOrEqual(g.world.width);
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(p.y + p.h).toBeLessThanOrEqual(g.world.height);
    }
    for (const h of g.hazards) {
      for (const p of g.platforms) {
        const overlaps = h.x < p.x + p.w && h.x + h.w > p.x && h.y < p.y + p.h && h.y + h.h > p.y;
        expect(overlaps, `${h.id} vs ${p.id}`).toBe(false);
      }
    }
  });
});
