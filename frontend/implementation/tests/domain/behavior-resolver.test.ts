import { describe, expect, it } from "vitest";
import { resolveBehavior } from "@/src/domain/behavior-resolver";
import { LEVELS } from "@/src/domain/levels";
import type { LevelContext } from "@/src/domain/types";

const LEVEL: LevelContext = {
  levelId: "test",
  stage: 1,
  cyclesRequired: 1,
  behaviorMap: { papan: "solid", batu: "danger" },
  vocabulary: ["papan", "batu", "tangga"],
  scene: { groundEndX: 100, gapStartX: 100, gapWidth: 50, goalX: 300 },
};

describe("behavior resolver (FR-09)", () => {
  it("maps configured Solid per level context", () => {
    const r = resolveBehavior("papan", LEVEL);
    expect(r.behavior).toBe("solid");
    expect(r.resolution).toEqual({ kind: "solid" });
  });

  it("maps configured Danger per level context", () => {
    const r = resolveBehavior("batu", LEVEL);
    expect(r.behavior).toBe("danger");
    expect(r.resolution).toEqual({ kind: "danger" });
  });

  it("controlled fallback for unresolved labels", () => {
    expect(resolveBehavior("tangga", LEVEL)).toEqual({
      behavior: "unresolved",
      resolution: { kind: "fallback", fallbackLabel: "objek-netral" },
    });
  });

  it("context-aware: same label differs across levels (no global semantics)", () => {
    const l2 = LEVELS.find((l) => l.levelId === "stage-2-ambiguity")!;
    expect(resolveBehavior("tangga", l2).behavior).toBe("solid");
    const inverted: LevelContext = { ...l2, behaviorMap: { ...l2.behaviorMap, tangga: "danger" } };
    expect(resolveBehavior("tangga", inverted).behavior).toBe("danger");
    expect(resolveBehavior("tangga", l2).behavior).toBe("solid");
  });

  it("Level 2 maps tangga as solid scaffold", () => {
    const l2 = LEVELS.find((l) => l.levelId === "stage-2-ambiguity")!;
    expect(resolveBehavior("tangga", l2).behavior).toBe("solid");
    expect(resolveBehavior("anak tangga", l2).behavior).toBe("solid");
    expect(resolveBehavior("kaktus", l2).behavior).toBe("danger");
  });
});
