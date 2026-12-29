import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { timelines, createdTweens } = vi.hoisted(() => {
  interface RecordedCall {
    method: "to" | "fromTo" | "set" | "add";
    target: unknown;
    vars?: Record<string, unknown>;
  }
  interface RecordedTimeline {
    opts: Record<string, unknown> | undefined;
    calls: RecordedCall[];
    killed: boolean;
    to: (target: unknown, vars: Record<string, unknown>) => RecordedTimeline;
    fromTo: (target: unknown, fromVars: Record<string, unknown>, toVars: Record<string, unknown>) => RecordedTimeline;
    set: (target: unknown, vars: Record<string, unknown>) => RecordedTimeline;
    add: (child: unknown) => RecordedTimeline;
    kill: () => void;
  }
  const tls: RecordedTimeline[] = [];
  const tweens: RecordedCall[] = [];
  return { timelines: tls, createdTweens: tweens };
});

vi.mock("gsap", () => {
  const makeTimeline = (opts?: Record<string, unknown>) => {
    const tl = {
      opts,
      calls: [] as Array<{ method: "to" | "fromTo" | "set" | "add"; target: unknown; vars?: Record<string, unknown> }>,
      killed: false,
      to(target: unknown, vars: Record<string, unknown>) {
        tl.calls.push({ method: "to", target, vars });
        createdTweens.push({ method: "to", target, vars });
        return tl;
      },
      fromTo(target: unknown, _fromVars: Record<string, unknown>, toVars: Record<string, unknown>) {
        tl.calls.push({ method: "fromTo", target, vars: toVars });
        createdTweens.push({ method: "fromTo", target, vars: toVars });
        return tl;
      },
      set(target: unknown, vars: Record<string, unknown>) {
        tl.calls.push({ method: "set", target, vars });
        return tl;
      },
      add(child: unknown) {
        tl.calls.push({ method: "add", target: child });
        return tl;
      },
      kill() {
        tl.killed = true;
      },
    };
    timelines.push(tl);
    return tl;
  };

  return {
    default: {
      timeline: vi.fn(makeTimeline),
      set: vi.fn(),
      killTweensOf: vi.fn(),
    },
  };
});

import { createThinmanController } from "@/src/components/thinman/thinman-controller";
import { mapFrameToAction } from "@/src/features/world/WorldVectorLayer";

function createThinmanDom(): HTMLElement {
  const root = document.createElement("div");
  root.className = "character-thinman facing-front";
  root.innerHTML = `
    <div class="thinman-shadow"></div>
    <div class="thinman-unit">
      <img class="thinman-parachute-img" alt="" />
      <div class="thinman-rig">
        <div class="head">
          <div class="face">
            <div class="eye left"></div>
            <div class="eye right"></div>
          </div>
        </div>
        <div class="torso"></div>
        <div class="arm left"><div class="upper-arm"><div class="forearm"><div class="hand"></div></div></div></div>
        <div class="arm right"><div class="upper-arm"><div class="forearm"><div class="hand"></div></div></div></div>
        <div class="leg left"><div class="thigh"><div class="shin"><div class="foot"></div></div></div></div>
        <div class="leg right"><div class="thigh"><div class="shin"><div class="foot"></div></div></div></div>
      </div>
    </div>
  `;
  return root;
}

describe("Thinman Sketchbook lore lock (T04)", () => {
  beforeEach(() => {
    timelines.length = 0;
    createdTweens.length = 0;
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("maps WIN frame to idle instead of wave", () => {
    expect(mapFrameToAction("WIN", null)).toBe("idle");
    expect(mapFrameToAction("WIN", "walk")).toBe("idle");
    expect(mapFrameToAction("WALK_01", "idle")).toBe("walk");
    expect(mapFrameToAction("RISE", "idle")).toBe("jump");
    expect(mapFrameToAction("APEX", "jump")).toBe("jump");
    expect(mapFrameToAction("FALL", "jump")).toBe("fall");
    expect(mapFrameToAction("LAND", "walk")).toBe("walk");
    expect(mapFrameToAction("LAND", "idle")).toBe("idle");
  });

  it("keeps Sketchbook idle (alive=false default) completely static with blink only", () => {
    const root = createThinmanDom();
    const ctrl = createThinmanController(root);
    expect(root.classList.contains("is-alive")).toBe(false);

    ctrl.play("idle", "front");
    const repeatingTimelines = timelines.filter((tl) => tl.opts?.repeat === -1);
    expect(repeatingTimelines).toHaveLength(0);

    // Blink still fires autonomously after the scheduled delay
    const beforeBlink = timelines.length;
    vi.advanceTimersByTime(6000);
    const eyeCalls = createdTweens.filter(
      (c) => c.target && (c.target as NodeListOf<HTMLElement>).length === 2,
    );
    expect(timelines.length).toBeGreaterThan(beforeBlink);
    expect(eyeCalls.length).toBeGreaterThanOrEqual(2);

    ctrl.destroy();
  });

  it("blocks wave when alive=false and falls back to static idle", () => {
    const root = createThinmanDom();
    const ctrl = createThinmanController(root, { alive: false });

    ctrl.play("wave", "right");
    const repeatingTimelines = timelines.filter((tl) => tl.opts?.repeat === -1);
    expect(repeatingTimelines).toHaveLength(0);

    const armR = root.querySelector(".arm.right");
    const waveRaises = createdTweens.filter(
      (c) => c.target === armR && typeof c.vars?.rotation === "number" && Math.abs(c.vars.rotation) > 90,
    );
    expect(waveRaises).toHaveLength(0);

    ctrl.destroy();
  });

  it("allows user/physics locomotion (walk, run, jump, fall, parachute) when alive=false", () => {
    const root = createThinmanDom();
    const ctrl = createThinmanController(root, { alive: false });

    for (const action of ["walk", "run", "fall", "parachute"] as const) {
      timelines.length = 0;
      ctrl.play(action, "right");
      expect(timelines.some((tl) => tl.opts?.repeat === -1)).toBe(true);
    }

    timelines.length = 0;
    ctrl.play("jump", "right");
    expect(timelines.length).toBeGreaterThan(0);

    ctrl.destroy();
  });

  it("enables .is-alive, breathing idle, and wave when alive=true or toggled via setAlive", () => {
    const root = createThinmanDom();
    const ctrl = createThinmanController(root, { alive: true });
    expect(root.classList.contains("is-alive")).toBe(true);

    ctrl.play("idle", "front");
    expect(timelines.some((tl) => tl.opts?.repeat === -1 && tl.opts?.yoyo === true)).toBe(true);

    timelines.length = 0;
    createdTweens.length = 0;
    ctrl.play("wave", "right");
    expect(timelines.some((tl) => tl.opts?.repeat === -1)).toBe(true);

    const armR = root.querySelector(".arm.right");
    const waveRaises = createdTweens.filter(
      (c) => c.target === armR && typeof c.vars?.rotation === "number" && Math.abs(c.vars.rotation) > 90,
    );
    expect(waveRaises.length).toBeGreaterThan(0);

    // Toggling back to Sketchbook removes .is-alive and stops expressive wave
    timelines.length = 0;
    ctrl.setAlive(false);
    expect(root.classList.contains("is-alive")).toBe(false);
    expect(timelines.some((tl) => tl.opts?.repeat === -1)).toBe(false);

    ctrl.destroy();
  });
});
