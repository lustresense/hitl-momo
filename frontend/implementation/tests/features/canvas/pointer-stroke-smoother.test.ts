import { describe, expect, it } from "vitest";
import { CanvasController } from "@/src/features/canvas";
import { PointerStrokeSmoother } from "@/src/features/canvas/pointer-stroke-smoother";
import type { InputSample } from "@/src/nui/core/types";

function makeController(dpr = 1) {
  return new CanvasController({
    getMetrics: () => ({
      rect: { left: 0, top: 0, right: 1000, bottom: 600, width: 1000, height: 600 },
      canvasWidth: 1000 * dpr,
      canvasHeight: 600 * dpr,
      dpr,
    }),
  });
}

function sample(partial: Partial<InputSample> & { x: number; y: number }): InputSample {
  return {
    t: partial.t ?? 0,
    x: partial.x,
    y: partial.y,
    inFrame: partial.inFrame ?? true,
    pinch: partial.pinch ?? false,
    pinchStrength: partial.pinch ? 1 : 0,
    nib: partial.nib,
    source: partial.source ?? "mouse",
  };
}

function lateralDeviation(points: ReadonlyArray<{ x: number; y: number }>, targetY: number): number {
  return points.reduce((acc, p) => acc + Math.abs(p.y - targetY), 0) / Math.max(1, points.length);
}

describe("PointerStrokeSmoother (mouse/touch pencil stabilization)", () => {
  it("preserves exact start point, damps tremor, spaces micro-points, tracks without overshoot, and flushes exact endpoint", () => {
    const smoother = new PointerStrokeSmoother();
    const start = smoother.begin(100, 200, 0);
    expect(start).toEqual({ x: 100, y: 200 });

    const raw: Array<{ x: number; y: number }> = [{ x: 100, y: 200 }];
    const smoothed: Array<{ x: number; y: number }> = [start];
    for (let i = 1; i <= 12; i++) {
      const x = 100 + i * 20;
      const jitter = i % 2 === 0 ? 6 : -6;
      const y = 200 + jitter;
      raw.push({ x, y });
      const next = smoother.update(x, y, i * 16);
      if (next !== null) smoothed.push(next);
    }

    expect(lateralDeviation(smoothed, 200)).toBeLessThan(lateralDeviation(raw, 200) * 0.25);
    expect(smoothed[smoothed.length - 1]!.x).toBeLessThanOrEqual(raw[raw.length - 1]!.x);
    expect(smoother.finish()).toEqual(raw[raw.length - 1]);
    expect(smoother.finish()).toBeNull();
  });

  it("suppresses sub-threshold jitter bursts via minimum chord spacing while keeping exact endpoint", () => {
    const smoother = new PointerStrokeSmoother({ minDistPx: 4 });
    smoother.begin(100, 100, 0);
    const emitted: Array<{ x: number; y: number }> = [];
    for (let i = 1; i <= 10; i++) {
      const next = smoother.update(100 + (i % 2 === 0 ? 1.5 : -1.5), 100 + (i % 2 === 0 ? -1.5 : 1.5), i * 8);
      if (next !== null) emitted.push(next);
    }
    expect(emitted).toHaveLength(0);
    expect(smoother.finish()).toEqual({ x: 101.5, y: 98.5 });
  });

  it("flattens high-frequency 125Hz sine tremor drastically compared to raw points", () => {
    const smoother = new PointerStrokeSmoother();
    const first = smoother.begin(250, 350, 0);
    const out: Array<{ x: number; y: number }> = [first];
    const raw: Array<{ x: number; y: number }> = [{ x: 250, y: 350 }];
    for (let i = 1; i <= 60; i++) {
      const x = 250 + i * 10;
      const y = 350 + Math.sin(i * 0.2) * 80 + (i === 60 ? 0 : i % 2 === 0 ? 6 : -6);
      raw.push({ x, y });
      const next = smoother.update(x, y, i * 8);
      if (next !== null) out.push(next);
    }
    const end = smoother.finish();
    if (end) out.push(end);

    const avgCurvature = (pts: ReadonlyArray<{ x: number; y: number }>) => {
      let sum = 0;
      for (let i = 1; i < pts.length - 1; i++) {
        const a = pts[i - 1]!, b = pts[i]!, c = pts[i + 1]!;
        const v1x = b.x - a.x, v1y = b.y - a.y, v2x = c.x - b.x, v2y = c.y - b.y;
        sum += Math.abs((v1x * v2y - v1y * v2x) / ((Math.hypot(v1x, v1y) || 1) * (Math.hypot(v2x, v2y) || 1)));
      }
      return sum / Math.max(1, pts.length - 2);
    };
    expect(avgCurvature(out)).toBeLessThan(avgCurvature(raw) * 0.3);
  });

  it("smooths noisy mouse and touch strokes inside CanvasController and keeps endpoints exact", () => {
    for (const source of ["mouse", "touch"] as const) {
      const ctrl = makeController(2);
      const raw: Array<{ x: number; y: number }> = [];
      for (let i = 0; i <= 10; i++) {
        const x = 100 + i * 24;
        const y = 300 + (i === 0 || i === 10 ? 0 : i % 2 === 0 ? 8 : -8);
        raw.push({ x: x * 2, y: y * 2 });
        ctrl.feedSample(sample({ t: i * 16, x, y, pinch: true, source }));
      }
      ctrl.feedSample(sample({ t: 176, x: 340, y: 300, pinch: false, source }));

      const stroke = ctrl.store.getStrokes().completed[0]!;
      expect(stroke[0]).toEqual({ x: 200, y: 600 });
      expect(stroke[stroke.length - 1]).toEqual({ x: 680, y: 600 });
      expect(lateralDeviation(stroke, 600)).toBeLessThan(lateralDeviation(raw, 600) * 0.6);
    }
  });

  it("does not double-filter hand nib strokes", () => {
    const ctrl = makeController(1);
    const pts = [
      { x: 100, y: 200 },
      { x: 140, y: 220 },
      { x: 180, y: 180 },
    ];
    pts.forEach((p, i) => {
      ctrl.feedSample(sample({ t: i * 16, x: 0, y: 0, nib: p, pinch: true, source: "hand" }));
    });
    ctrl.feedSample(sample({ t: 64, x: 0, y: 0, nib: pts[2], pinch: false, source: "hand" }));
    const stroke = ctrl.store.getStrokes().completed[0]!;
    expect(stroke).toHaveLength(pts.length);
    pts.forEach((p, i) => {
      expect(stroke[i]!.x).toBeCloseTo(p.x, 6);
      expect(stroke[i]!.y).toBeCloseTo(p.y, 6);
    });
  });
});
