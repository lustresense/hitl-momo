import { describe, expect, it } from "vitest";
import {
  CSV_COLUMNS, HOLD, TASK_BENCH_SCHEMA, buildProtocol, jitterPx, judgeTrial, makeRng, specFor, summarize, toCsv,
  type TrialRecord,
} from "@/src/components/nui-lab/tasks/task-protocol";

const base: Omit<TrialRecord, "kind" | "outcome" | "trialIndex" | "timeToFireMs"> = {
  schema: TASK_BENCH_SCHEMA, sessionId: "S1", subject: "P1", lighting: "normal", distanceCm: 50, yoloEnabled: false,
  targetZone: null, firedZone: null, targetXPct: null, targetYPct: null, holdMs: 1000, holdStarts: 1,
  handPresentPct: 100, twoHandsPct: 0, detectHz: 30, cursorJitterPx: null, lowLightPct: 0, rescuePct: 0,
  startedAtIso: "2026-12-02T00:00:00.000Z", durationMs: 2000,
};

describe("task protocol", () => {
  it("is deterministic for a seed and covers every kind", () => {
    const a = buildProtocol({ repetitions: 5, guardRepetitions: 2, seed: 7 });
    const b = buildProtocol({ repetitions: 5, guardRepetitions: 2, seed: 7 });
    expect(a).toEqual(b);
    expect(a.filter((t) => t.kind === "L1_DIRECT")).toHaveLength(5);
    expect(a.filter((t) => t.kind === "L2_ZONE")).toHaveLength(5);
    expect(a.filter((t) => t.kind === "L3_CURSOR")).toHaveLength(5);
    expect(a.filter((t) => t.kind === "CANCEL")).toHaveLength(5);
    expect(a.filter((t) => t.kind === "IDLE")).toHaveLength(2);
    expect(a.filter((t) => t.kind === "BYSTANDER")).toHaveLength(2);
    expect(a.slice(-4).every((t) => t.kind === "IDLE" || t.kind === "BYSTANDER")).toBe(true);
  });

  it("uses the game hold durations", () => {
    const rng = makeRng(1);
    const o = { zoneCount: 3 as const, guardDurationMs: 30000 };
    expect(specFor("L1_DIRECT", rng, o).holdMs).toBe(HOLD.action);
    expect(specFor("L2_ZONE", rng, o).holdMs).toBe(HOLD.decision);
    expect(specFor("L3_CURSOR", rng, o).holdMs).toBe(HOLD.decision);
  });

  it("keeps requested zones inside the zone count", () => {
    const p = buildProtocol({ repetitions: 40, zoneCount: 2, kinds: ["L2_ZONE"], seed: 3 });
    expect(p.every((t) => t.zoneCount === 2 && t.targetZone !== undefined && t.targetZone >= 0 && t.targetZone < 2)).toBe(true);
  });

  it("judges outcomes per task kind", () => {
    const z = specFor("L2_ZONE", () => 0.5, { zoneCount: 3, guardDurationMs: 1 });
    expect(z.targetZone).toBe(1);
    expect(judgeTrial(z, { fired: true, firedZone: 1, holdStarts: 1, timedOut: false })).toBe("success");
    expect(judgeTrial(z, { fired: true, firedZone: 0, holdStarts: 1, timedOut: false })).toBe("wrong_target");
    expect(judgeTrial(z, { fired: false, firedZone: null, holdStarts: 0, timedOut: true })).toBe("timeout");
    const c = specFor("CANCEL", () => 0, { zoneCount: 3, guardDurationMs: 1 });
    expect(judgeTrial(c, { fired: false, firedZone: null, holdStarts: 1, timedOut: false })).toBe("success");
    expect(judgeTrial(c, { fired: true, firedZone: null, holdStarts: 1, timedOut: false })).toBe("false_trigger");
    expect(judgeTrial(c, { fired: false, firedZone: null, holdStarts: 0, timedOut: true })).toBe("timeout");
    const i = specFor("IDLE", () => 0, { zoneCount: 3, guardDurationMs: 1 });
    expect(judgeTrial(i, { fired: false, firedZone: null, holdStarts: 0, timedOut: true })).toBe("success");
    expect(judgeTrial(i, { fired: true, firedZone: null, holdStarts: 1, timedOut: false })).toBe("false_trigger");
  });

  it("computes jitter only with enough samples", () => {
    expect(jitterPx([{ x: 0, y: 0 }])).toBeNull();
    const pts = Array.from({ length: 20 }, (_, k) => ({ x: k % 2 === 0 ? 0 : 2, y: 0 }));
    expect(jitterPx(pts)).toBeCloseTo(1, 5);
  });

  it("summarizes success rate and median time, ignoring skipped trials", () => {
    const rows: TrialRecord[] = [
      { ...base, trialIndex: 0, kind: "L1_DIRECT", outcome: "success", timeToFireMs: 1200 },
      { ...base, trialIndex: 1, kind: "L1_DIRECT", outcome: "success", timeToFireMs: 1400 },
      { ...base, trialIndex: 2, kind: "L1_DIRECT", outcome: "timeout", timeToFireMs: null },
      { ...base, trialIndex: 3, kind: "L1_DIRECT", outcome: "skipped", timeToFireMs: null },
    ];
    const [s] = summarize(rows);
    expect(s?.n).toBe(3);
    expect(s?.success).toBe(2);
    expect(s?.successPct).toBeCloseTo(66.667, 2);
    expect(s?.medianTimeMs).toBe(1300);
  });

  it("writes a CSV with a stable header", () => {
    const csv = toCsv([{ ...base, trialIndex: 0, kind: "L1_DIRECT", outcome: "success", timeToFireMs: 1000.12345 }]);
    const [head, row] = csv.trim().split("\n");
    expect(head).toBe(CSV_COLUMNS.join(","));
    expect(row).toContain("L1_DIRECT");
    expect(row).toContain("1000.123");
  });
});
