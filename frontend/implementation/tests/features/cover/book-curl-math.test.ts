import { describe, expect, it } from "vitest";
import {
  clipPolygon,
  computeCloseCurlFrame,
  computeCurlFrame,
  type CurlPoint,
} from "@/src/features/cover/book-curl-math";

const ZERO_GRAD = { x1: 0, y1: 0, x2: 0, y2: 0 };

describe("book-curl-math", () => {
  describe("computeCloseCurlFrame", () => {
    it("returns empty cover clip and zero opacities at p=0 (and below threshold)", () => {
      for (const p of [-0.25, 0, 0.001]) {
        const frame = computeCloseCurlFrame(p, 1280, 720);
        expect(frame.coverClipD).toBe("M0,0 L0,0 L0,0 Z");
        expect(frame.flapD).toBe("");
        expect(frame.flapOpacity).toBe(0);
        expect(frame.shadowOpacity).toBe(0);
        expect(frame.creaseOpacity).toBe(0);
        expect(frame.curlBackGrad).toEqual(ZERO_GRAD);
        expect(frame.creaseGrad).toEqual(ZERO_GRAD);
      }
    });

    it("returns full viewport clip and zero opacities at p=1 (and above threshold)", () => {
      for (const p of [0.999, 1, 1.5]) {
        const frame = computeCloseCurlFrame(p, 1280, 720);
        expect(frame.coverClipD).toBe("M0,0 L1280,0 L1280,720 L0,720 Z");
        expect(frame.flapD).toBe("");
        expect(frame.flapOpacity).toBe(0);
        expect(frame.shadowOpacity).toBe(0);
        expect(frame.creaseOpacity).toBe(0);
        expect(frame.curlBackGrad).toEqual(ZERO_GRAD);
        expect(frame.creaseGrad).toEqual(ZERO_GRAD);
      }
    });

    it("computes curved crease clip, flap path, opacities, and gradients at p=0.5", () => {
      const frame = computeCloseCurlFrame(0.5, 1280, 720);
      expect(frame.coverClipD).toContain("M ");
      expect(frame.coverClipD).toContain("Q ");
      expect(frame.coverClipD.endsWith("Z")).toBe(true);

      expect(frame.flapD).toContain("M ");
      expect(frame.flapD).toContain("Q ");
      expect(frame.flapD).toContain("L ");
      expect(frame.flapD.endsWith("Z")).toBe(true);

      // sin(0.5 * PI) = 1 -> flapOpacity clamped to 1, shadow = 0.58, crease = 0.85
      expect(frame.flapOpacity).toBe(1);
      expect(frame.shadowOpacity).toBe(0.58);
      expect(frame.creaseOpacity).toBe(0.85);

      expect(frame.curlBackGrad).not.toEqual(ZERO_GRAD);
      expect(frame.creaseGrad).not.toEqual(ZERO_GRAD);
      expect(frame.curlBackGrad.x1).toBeGreaterThan(frame.curlBackGrad.x2);
      expect(frame.creaseGrad.x1).toBeGreaterThan(frame.creaseGrad.x2);
    });

    it("handles desktop (1280x720), mobile (375x812), and degenerate (1x1) viewports without NaN", () => {
      const viewports: Array<readonly [number, number]> = [
        [1280, 720],
        [375, 812],
        [1, 1],
      ];

      for (const [w, h] of viewports) {
        for (const p of [0, 0.25, 0.5, 0.75, 1]) {
          const frame = computeCloseCurlFrame(p, w, h);
          expect(frame.coverClipD).not.toContain("NaN");
          expect(frame.flapD).not.toContain("NaN");
          expect(Number.isFinite(frame.flapOpacity)).toBe(true);
          expect(Number.isFinite(frame.shadowOpacity)).toBe(true);
          expect(Number.isFinite(frame.creaseOpacity)).toBe(true);
          expect(frame.flapOpacity).toBeGreaterThanOrEqual(0);
          expect(frame.flapOpacity).toBeLessThanOrEqual(1);
          expect(frame.shadowOpacity).toBeGreaterThanOrEqual(0);
          expect(frame.shadowOpacity).toBeLessThanOrEqual(1);
          expect(frame.creaseOpacity).toBeGreaterThanOrEqual(0);
          expect(frame.creaseOpacity).toBeLessThanOrEqual(1);
          for (const v of [
            frame.curlBackGrad.x1,
            frame.curlBackGrad.y1,
            frame.curlBackGrad.x2,
            frame.curlBackGrad.y2,
            frame.creaseGrad.x1,
            frame.creaseGrad.y1,
            frame.creaseGrad.x2,
            frame.creaseGrad.y2,
          ]) {
            expect(Number.isFinite(v)).toBe(true);
          }
        }
      }
    });

    it("matches clipPolygon keepNegative polarity for cover vs peeled halves", () => {
      const rect: readonly CurlPoint[] = [
        { x: 0, y: 0 },
        { x: 100, y: 0 },
        { x: 100, y: 100 },
        { x: 0, y: 100 },
      ];
      const distFn = (pt: CurlPoint) => pt.x - 40;
      const inside = clipPolygon(rect, distFn, true);
      const outside = clipPolygon(rect, distFn, false);

      expect(inside.length).toBe(4);
      expect(outside.length).toBe(4);
      expect(inside.every((pt) => pt.x <= 40.001)).toBe(true);
      expect(outside.every((pt) => pt.x >= 39.999)).toBe(true);
      expect(inside.filter((pt) => pt.onCrease)).toHaveLength(2);
      expect(outside.filter((pt) => pt.onCrease)).toHaveLength(2);
    });
  });

  describe("computeCurlFrame (regression guard)", () => {
    it("keeps open-curl boundary and midpoint geometry intact", () => {
      const start = computeCurlFrame(0, 1280, 720);
      expect(start.frontVisible).toBe(true);
      expect(start.frontClipD).toBe("M0,0 L1280,0 L1280,720 L0,720 Z");
      expect(start.flapOpacity).toBe(0);

      const mid = computeCurlFrame(0.5, 1280, 720);
      expect(mid.frontVisible).toBe(true);
      expect(mid.flapD).toContain("Q ");
      expect(mid.flapOpacity).toBe(1);

      const end = computeCurlFrame(1, 1280, 720);
      expect(end.frontVisible).toBe(false);
      expect(end.rulerClipPath).toBe("none");
      expect(end.flapOpacity).toBe(0);
    });
  });
});
