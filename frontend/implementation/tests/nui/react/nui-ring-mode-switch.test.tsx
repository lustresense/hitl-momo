// @vitest-environment jsdom
import { useEffect } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ControlModeProvider } from "@/src/features/shared/control-mode";
import {
  NuiProvider,
  NuiRing,
  TestSource,
  useNui,
  type HandDetector,
  type HandFrame,
  type NuiController,
  type NuiRingHandle,
} from "@/src/nui";

class StubDetector implements HandDetector {
  start = vi.fn(async () => undefined);
  stop = vi.fn();
  subscribe(_cb: (frame: HandFrame) => void): () => void {
    return () => {};
  }
}

function mockRect(el: HTMLElement, rect: { left: number; top: number; width: number; height: number }): void {
  Object.defineProperty(el, "getBoundingClientRect", {
    configurable: true,
    value: () => ({
      ...rect,
      right: rect.left + rect.width,
      bottom: rect.top + rect.height,
      x: rect.left,
      y: rect.top,
      toJSON: () => ({}),
    }),
  });
}

function ControllerProbe({ onReady }: { onReady: (controller: NuiController) => void }) {
  const controller = useNui();
  useEffect(() => {
    onReady(controller);
  }, [controller, onReady]);
  return null;
}

describe("NuiRing pointer/gesture mode registration", () => {
  afterEach(() => {
    cleanup();
    document.body.innerHTML = "";
    document.documentElement.className = "";
  });

  it("fires on click from the plain pointer fallback when no hand or sim is attached", () => {
    let now = 0;
    const ts = new TestSource(() => now);
    const onFire = vi.fn();
    render(
      <NuiProvider testSource={ts} clock={() => now} autoSim={false}>
        <NuiRing label="Lanjut" holdMs={300} mode="any" onFire={onFire} testId="ring-pointer" />
      </NuiProvider>,
    );

    const btn = screen.getByTestId("ring-pointer");
    expect(btn.tagName).toBe("BUTTON");
    expect(btn.classList.contains("r83-nui-btn")).toBe(true);
    expect(btn.closest(".r83-pointer-ring")).toBeNull();
    expect(btn.closest(".thumb-confirm")).toBeNull();
    expect(screen.queryByTestId("ring-pointer")?.parentElement?.querySelector(".r83-pointer-ring")).toBeNull();
    expect(btn.getAttribute("data-nui-off")).toBe("true");
    expect(btn.querySelector("svg")).toBeNull();
    expect(btn.getAttribute("aria-label")).toBe("Lanjut, cubit dan tahan");

    fireEvent.click(btn);
    expect(onFire).toHaveBeenCalledTimes(1);
  });

  it("renders the compact pointer button with a CTA icon and never the big orange ring", () => {
    const ts = new TestSource(() => 0);
    const onFire = vi.fn();
    render(
      <NuiProvider testSource={ts} autoSim={false}>
        <NuiRing label="Lempar" holdMs={300} ctaIcon="throw" onFire={onFire} testId="ring-pointer-icon" />
      </NuiProvider>,
    );
    const btn = screen.getByTestId("ring-pointer-icon");
    expect(btn.className).toContain("r83-nui-btn");
    expect(btn.querySelector(".r83-nui-btn__icon svg")).not.toBeNull();
    expect(document.querySelector(".r83-pointer-ring")).toBeNull();
    fireEvent.click(btn);
    expect(onFire).toHaveBeenCalledTimes(1);
  });

  it("keeps the orange free-hand ring in cam mode without a gesture, with a hand-camera sub label", () => {
    const ts = new TestSource(() => 0);
    const onFire = vi.fn();
    render(
      <ControlModeProvider mode="cam">
        <NuiProvider testSource={ts} autoSim={false}>
          <NuiRing label="Taruh di sini" holdMs={300} onFire={onFire} testId="ring-cam-freehand" />
        </NuiProvider>
      </ControlModeProvider>,
    );
    const btn = screen.getByTestId("ring-cam-freehand");
    expect(btn.tagName).toBe("BUTTON");
    expect(btn.closest(".r83-pointer-ring")).not.toBeNull();
    expect(btn.closest(".r83-nui-btn")).toBeNull();
    expect(btn.closest(".thumb-confirm")).toBeNull();
    const sub = btn.closest(".r83-pointer-ring")?.querySelector(".r83-pointer-ring__sub");
    expect(sub?.textContent).toBe("Cubit di sini");
    expect(btn.closest(".r83-pointer-ring")?.textContent).not.toContain("Klik buat lanjut");
    fireEvent.click(btn);
    expect(onFire).toHaveBeenCalledTimes(1);
  });

  it("uses the gesture ring in cam mode once a gesture source is active", () => {
    const ts = new TestSource(() => 0);
    render(
      <ControlModeProvider mode="cam">
        <NuiProvider testSource={ts} autoSim>
          <NuiRing label="Ayo" holdMs={300} testId="ring-cam-gesture" />
        </NuiProvider>
      </ControlModeProvider>,
    );
    const ring = screen.getByTestId("ring-cam-gesture");
    expect(ring.classList.contains("thumb-confirm")).toBe(true);
    expect(ring.querySelector(".thumb-confirm__thumb svg")).not.toBeNull();
    expect(document.querySelector(".r83-pointer-ring")).toBeNull();
  });

  it("registers the gesture ring after hand attach, updates its fill, and fires after hold", async () => {
    let now = 0;
    const ts = new TestSource(() => now);
    const detector = new StubDetector();
    const onFire = vi.fn();
    const handleRef: { current: NuiRingHandle | null } = { current: null };
    let ctrl: NuiController | null = null;

    render(
      <NuiProvider testSource={ts} clock={() => now} autoSim={false}>
        <ControllerProbe onReady={(c) => { ctrl = c; }} />
        <NuiRing
          ref={(h) => {
            handleRef.current = h;
          }}
          label="Lanjut"
          holdMs={500}
          mode="any"
          onFire={onFire}
          testId="ring-gesture"
        />
      </NuiProvider>,
    );

    // Starts as compact pointer button in pointer mode (no hand, sim off).
    expect(screen.getByTestId("ring-gesture").tagName).toBe("BUTTON");
    expect(handleRef.current?.element()?.classList.contains("r83-nui-btn")).toBe(true);

    // Hand attaches later: gesture ring mounts and must register itself + its fill circle.
    act(() => {
      ctrl?.setHandDetector(detector);
    });
    const ringEl = screen.getByTestId("ring-gesture");
    expect(ringEl.classList.contains("thumb-confirm")).toBe(true);
    expect(ringEl.classList.contains("r83-pointer-ring")).toBe(false);
    expect(ringEl.classList.contains("r83-nui-btn")).toBe(false);
    expect(ringEl.classList.contains("nui-target")).toBe(true);
    expect(handleRef.current?.element()).toBe(ringEl);
    const fill = ringEl.querySelector<SVGCircleElement>(".thumb-confirm__fill");
    expect(fill).not.toBeNull();
    mockRect(ringEl, { left: 100, top: 100, width: 72, height: 72 });

    // Mid-hold: progress writes to the newly mounted gesture ring/fill.
    act(() => {
      now = 100;
      ts.push({ t: now, x: 600, y: 400, inFrame: true, pinch: true });
      ctrl?.stepNow(now);
      for (let i = 0; i < 4; i++) {
        now += 50;
        ctrl?.stepNow(now);
      }
    });
    const midProgress = Number(ringEl.getAttribute("aria-valuenow"));
    expect(midProgress).toBeGreaterThan(0);
    expect(midProgress).toBeLessThan(100);
    expect(fill?.style.strokeDashoffset).not.toBe("");
    expect(onFire).not.toHaveBeenCalled();

    // Complete the hold: fires exactly once.
    act(() => {
      for (let i = 0; i < 10; i++) {
        now += 50;
        ctrl?.stepNow(now);
      }
      ts.push({ t: now, x: 600, y: 400, inFrame: true, pinch: false });
      ctrl?.stepNow(now);
    });
    await Promise.resolve();
    expect(onFire).toHaveBeenCalledTimes(1);

    // Detaching the hand returns to the pointer fallback.
    act(() => {
      ctrl?.setHandDetector(null);
    });
    expect(screen.getByTestId("ring-gesture").tagName).toBe("BUTTON");
    expect(handleRef.current?.element()?.classList.contains("r83-nui-btn")).toBe(true);
  });

  it("re-arms after autoResetMs={0} and fires again on the same mounted ring instance", async () => {
    let now = 0;
    const ts = new TestSource(() => now);
    const detector = new StubDetector();
    const onFire = vi.fn();
    let ctrl: NuiController | null = null;

    render(
      <NuiProvider testSource={ts} clock={() => now} autoSim={false}>
        <ControllerProbe onReady={(c) => { ctrl = c; }} />
        <NuiRing label="Lanjut" holdMs={500} mode="any" autoResetMs={0} onFire={onFire} testId="ring-rearm" />
      </NuiProvider>,
    );

    act(() => {
      ctrl?.setHandDetector(detector);
    });
    const ringEl = screen.getByTestId("ring-rearm");
    expect(ringEl.classList.contains("thumb-confirm")).toBe(true);
    const fill = ringEl.querySelector<SVGCircleElement>(".thumb-confirm__fill");
    expect(fill).not.toBeNull();
    mockRect(ringEl, { left: 100, top: 100, width: 72, height: 72 });

    const flushReset = async () => {
      await act(async () => {
        await Promise.resolve();
      });
    };

    // Hold #1: fire, then the ring auto-resets while the pinch is still held.
    act(() => {
      now = 100;
      ts.push({ t: now, x: 600, y: 400, inFrame: true, pinch: true });
      ctrl?.stepNow(now);
      for (let i = 0; i < 12; i++) {
        now += 50;
        ctrl?.stepNow(now);
      }
    });
    await flushReset();
    expect(onFire).toHaveBeenCalledTimes(1);
    expect(ringEl.getAttribute("aria-valuenow")).toBe("0");
    expect(ringEl.classList.contains("nui-fired")).toBe(false);
    expect(ringEl.classList.contains("is-confirmed")).toBe(false);

    // Release pinch, let the target age past TARGET_MIN_AGE_MS, then hold #2.
    act(() => {
      ts.push({ t: now, x: 600, y: 400, inFrame: true, pinch: false });
      ctrl?.stepNow(now);
      now += 50;
      ctrl?.stepNow(now);
    });

    const midBefore = now;
    act(() => {
      now = midBefore + 50;
      ts.push({ t: now, x: 600, y: 400, inFrame: true, pinch: true });
      ctrl?.stepNow(now);
      for (let i = 0; i < 4; i++) {
        now += 50;
        ctrl?.stepNow(now);
      }
    });
    const midProgress = Number(ringEl.getAttribute("aria-valuenow"));
    expect(midProgress).toBeGreaterThan(0);
    expect(midProgress).toBeLessThan(100);
    expect(fill?.style.strokeDashoffset).not.toBe("");
    expect(onFire).toHaveBeenCalledTimes(1);

    // Complete hold #2: fires again on the same mounted ring.
    act(() => {
      for (let i = 0; i < 12; i++) {
        now += 50;
        ctrl?.stepNow(now);
      }
    });
    await flushReset();
    expect(onFire).toHaveBeenCalledTimes(2);

    // Release and hold #3 to prove the loop keeps re-arming.
    act(() => {
      ts.push({ t: now, x: 600, y: 400, inFrame: true, pinch: false });
      ctrl?.stepNow(now);
      now += 50;
      ctrl?.stepNow(now);
      now += 50;
      ts.push({ t: now, x: 600, y: 400, inFrame: true, pinch: true });
      ctrl?.stepNow(now);
      for (let i = 0; i < 12; i++) {
        now += 50;
        ctrl?.stepNow(now);
      }
    });
    await flushReset();
    expect(onFire).toHaveBeenCalledTimes(3);
  });

  it("consumes the post-hold click once and does not swallow the next real pointer click", async () => {
    let now = 0;
    const ts = new TestSource(() => now);
    const onFire = vi.fn();
    let ctrl: NuiController | null = null;

    render(
      <NuiProvider testSource={ts} clock={() => now} autoSim>
        <ControllerProbe onReady={(c) => { ctrl = c; }} />
        <NuiRing label="Lanjut" holdMs={200} mode="any" autoResetMs={0} onFire={onFire} testId="ring-click" />
      </NuiProvider>,
    );

    const ringEl = screen.getByTestId("ring-click");
    expect(ringEl.classList.contains("thumb-confirm")).toBe(true);
    mockRect(ringEl, { left: 100, top: 100, width: 72, height: 72 });

    act(() => {
      now = 100;
      ts.push({ t: now, x: 600, y: 400, inFrame: true, pinch: true });
      ctrl?.stepNow(now);
      for (let i = 0; i < 6; i++) {
        now += 50;
        ctrl?.stepNow(now);
      }
    });
    await act(async () => {
      await Promise.resolve();
    });
    expect(onFire).toHaveBeenCalledTimes(1);

    // Release click from the same gesture is swallowed once.
    fireEvent.click(ringEl);
    expect(onFire).toHaveBeenCalledTimes(1);

    // The next real pointer interaction clears the hold guard and fires on click.
    fireEvent.pointerDown(ringEl);
    fireEvent.click(ringEl);
    expect(onFire).toHaveBeenCalledTimes(2);
  });
});
