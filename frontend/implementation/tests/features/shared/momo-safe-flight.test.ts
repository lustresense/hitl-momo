import { describe, expect, it } from "vitest";
import { computeTutorialLayout } from "@/src/features/tutorial/tutorial-machine";
import { makeRect, padRect, rectIntersectionArea, resolveSafeMomoSpot } from "@/src/features/shared/momo-safe-flight";

describe("resolveSafeMomoSpot (0% overlap guarantee)", () => {
  it("avoids active tutorial card rect on every Desktop & Tablet viewport (Paket 5)", () => {
    for (const [w, h] of [[1920, 1080], [1366, 668], [1280, 616], [1024, 768], [820, 1180]] as const) {
      const l = computeTutorialLayout(w, h);
      const cardRect = makeRect((w - l.gw) / 2, l.cy - l.oh / 2, l.gw, l.oh);
      const res = resolveSafeMomoSpot({
        vp: { w, h },
        momoBase: { w: 176, h: 261 },
        bubbleSize: { w: 232, h: 76 },
        desired: { x: w * 0.14, y: l.cy - l.oh * 0.2, scale: 0.58, preferredBubbleSide: "down" },
        focusPoint: { x: cardRect.left + l.gw * 0.25, y: l.cy },
        obstacles: [padRect(cardRect, 14)],
      });
      expect(res.overlapArea).toBe(0);
      expect(rectIntersectionArea(res.momoRect, cardRect)).toBe(0);
      if (res.bubbleRect) {
        expect(rectIntersectionArea(res.bubbleRect, cardRect)).toBe(0);
      }
    }
  });

  it("auto-evades an active drawing bounding box and toolbar on Canvas", () => {
    const vp = { w: 1280, h: 720 };
    const toolbar = makeRect(1130, 120, 130, 440);
    const activeStroke = makeRect(60, 460, 320, 220);
    const res = resolveSafeMomoSpot({
      vp,
      momoBase: { w: 176, h: 261 },
      bubbleSize: { w: 300, h: 80 },
      desired: { x: 140, y: 580, scale: 0.62 },
      obstacles: [padRect(toolbar, 12), padRect(activeStroke, 24)],
    });
    expect(res.overlapArea).toBe(0);
    expect(rectIntersectionArea(res.momoRect, activeStroke)).toBe(0);
  });
});
