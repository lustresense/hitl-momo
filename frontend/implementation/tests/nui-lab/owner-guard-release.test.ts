import { describe, expect, it } from "vitest";
import { WorkerOwnerGuard, type WorkerPoint3 } from "@/src/components/nui-lab/bench/worker/worker-owner-guard";

function handAt(wx: number, wy: number, size = 0.2): WorkerPoint3[] {
  return Array.from({ length: 21 }, (_, i) => ({
    x: wx + (i === 0 ? 0 : ((i % 5) / 4) * size),
    y: wy + (i === 0 ? 0 : (Math.floor(i / 5) / 4) * size),
    z: 0,
  }));
}
const RIGHT = [{ categoryName: "Right", score: 0.95 }];

/** Game config (Dias 2026-12-10): a stuck owner hold must release while the hand stays in frame. */
describe("WorkerOwnerGuard fixed-2 release of a stuck owner", () => {
  it("without unmatchedResetMs a fast move is held forever (the old bug)", () => {
    const g = new WorkerOwnerGuard({ enabled: true, policy: "fixed-2", fixedNumHands: 2, lockConfirmFrames: 2 });
    for (let t = 0; t < 100; t += 33) g.afterDetect([handAt(0.3, 0.5)], RIGHT, t);
    let res = g.afterDetect([handAt(0.7, 0.5)], RIGHT, 133);
    for (let t = 166; t < 2000; t += 33) res = g.afterDetect([handAt(0.7, 0.5)], RIGHT, t);
    expect(res.landmarks).toHaveLength(0);
  });

  it("with unmatchedResetMs=350 the same hand is tracked again after the hold", () => {
    const g = new WorkerOwnerGuard({
      enabled: true, policy: "fixed-2", fixedNumHands: 2, lockConfirmFrames: 2, unmatchedResetMs: 350,
    });
    for (let t = 0; t < 100; t += 33) g.afterDetect([handAt(0.3, 0.5)], RIGHT, t);
    let res = g.afterDetect([handAt(0.7, 0.5)], RIGHT, 133);
    expect(res.landmarks).toHaveLength(0);
    for (let t = 166; t < 800; t += 33) res = g.afterDetect([handAt(0.7, 0.5)], RIGHT, t);
    expect(res.landmarks.length).toBeGreaterThan(0);
  });

  it("a handedness flip with only one hand in view does not freeze the owner", () => {
    const g = new WorkerOwnerGuard({ enabled: true, policy: "fixed-2", fixedNumHands: 2, lockConfirmFrames: 2 });
    for (let t = 0; t < 100; t += 33) g.afterDetect([handAt(0.5, 0.5)], RIGHT, t);
    const res = g.afterDetect([handAt(0.51, 0.5)], [{ categoryName: "Left", score: 0.95 }], 133);
    expect(res.landmarks.length).toBeGreaterThan(0);
  });
});
