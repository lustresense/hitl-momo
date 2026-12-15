// @vitest-environment jsdom
import { useEffect, useRef } from "react";
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { classifySurfaceRgb, detectCursorSurface, isPointInCamPip } from "@/src/nui/react/cursor-surface";
import { CanvasCursor, NuiProvider, useNui, type HandDetector, type HandFrame, type HandLandmark, type NuiController } from "@/src/nui";

class FakeDetector implements HandDetector {
  private readonly subs = new Set<(f: HandFrame) => void>();
  async start() {}
  stop() {}
  subscribe(cb: (f: HandFrame) => void) { this.subs.add(cb); return () => { this.subs.delete(cb); }; }
  emit(frame: HandFrame) { for (const cb of this.subs) cb(frame); }
}

function makeHand(x: number, y: number, open: boolean): HandLandmark[] {
  const pts: HandLandmark[] = Array.from({ length: 21 }, () => ({ x, y, z: 0 }));
  pts[0] = { x, y: y + 0.1, z: 0 };
  pts[9] = { x, y, z: 0 };
  pts[4] = { x: open ? x - 0.14 : x, y: y - 0.05, z: 0 };
  pts[8] = { x: open ? x + 0.06 : x, y: open ? y - 0.14 : y - 0.05, z: 0 };
  pts[12] = { x, y: y - 0.15, z: 0 };
  pts[16] = { x: x - 0.04, y: y - 0.14, z: 0 };
  pts[20] = { x: x - 0.08, y: y - 0.12, z: 0 };
  return pts;
}

function Probe({ onReady }: { onReady: (c: NuiController) => void }) {
  const c = useNui();
  useEffect(() => { onReady(c); }, [c, onReady]);
  return null;
}

describe("CanvasCursor mirror-cam hand icon & absence hiding", () => {
  afterEach(() => {
    cleanup();
    document.body.innerHTML = "";
    document.documentElement.className = "";
  });

  it("renders open/pinch hand SVG icons in global mode and hides completely when hand leaves (no center standby)", () => {
    let now = 0;
    const detector = new FakeDetector();
    let ctrl: NuiController | null = null;

    render(
      <NuiProvider autoSim={false} clock={() => now} handDetector={detector}>
        <Probe onReady={(c) => { ctrl = c; }} />
      </NuiProvider>,
    );

    // No hand detected yet -> global cursor must not appear
    expect(document.querySelector('[data-testid="r83-hand-cursor"]')).toBeNull();

    // Open hand locks on -> shows global cursor with open hand SVG visible
    act(() => {
      now = 20;
      detector.emit({ t: now, videoWidth: 1280, videoHeight: 720, hands: [makeHand(0.5, 0.45, true)] });
      ctrl?.stepNow(now);
      now = 40;
      detector.emit({ t: now, videoWidth: 1280, videoHeight: 720, hands: [makeHand(0.5, 0.45, true)] });
      ctrl?.stepNow(now);
    });

    const cursor = screen.getByTestId("r83-hand-cursor");
    expect(cursor.style.display).toBe("block");
    const icons = cursor.querySelectorAll<HTMLElement>(".hc-ring .hc-hand");
    expect(icons).toHaveLength(2);
    expect(icons[0]?.style.display).toBe("block");
    expect(icons[1]?.style.display).toBe("none");

    // Pinch (2 frames per R1_PINCH_ENTER_FRAMES) -> toggles to pinch hand icon
    act(() => {
      now = 60;
      detector.emit({ t: now, videoWidth: 1280, videoHeight: 720, hands: [makeHand(0.5, 0.45, false)] });
      ctrl?.stepNow(now);
      now = 80;
      detector.emit({ t: now, videoWidth: 1280, videoHeight: 720, hands: [makeHand(0.5, 0.45, false)] });
      ctrl?.stepNow(now);
    });
    expect(cursor.classList.contains("is-pinch")).toBe(true);
    expect(icons[0]?.style.display).toBe("none");
    expect(icons[1]?.style.display).toBe("block");

    // Hand leaves camera past T_gap (600ms) -> cursor disappears completely (display: none)
    act(() => {
      now = 700;
      detector.emit({ t: now, videoWidth: 1280, videoHeight: 720, hands: [] });
      ctrl?.stepNow(now);
    });
    expect(cursor.style.display).toBe("none");
  });

  it("treats pointer-events:none #cam-pip rect as dark surface non-paper", () => {
    const pip = document.createElement("div");
    pip.id = "cam-pip";
    pip.getBoundingClientRect = () => ({
      left: 14, top: 640, right: 180, bottom: 780, width: 166, height: 140, x: 14, y: 640,
      toJSON: () => ({}),
    });
    document.body.appendChild(pip);
    expect(isPointInCamPip(80, 700)).toBe(true);
    expect(isPointInCamPip(500, 300)).toBe(false);
    expect(detectCursorSurface(80, 700)).toBe("dark");
  });

  it("classifies sketchbook R8.3 surfaces for adaptive cursor contrast", () => {
    expect(classifySurfaceRgb(247, 245, 234)).toBe("light");
    expect(classifySurfaceRgb(200, 217, 164)).toBe("green-light");
    expect(classifySurfaceRgb(74, 140, 31)).toBe("green-dark");
    expect(classifySurfaceRgb(239, 122, 55)).toBe("orange");
    expect(classifySurfaceRgb(30, 33, 38)).toBe("dark");
  });

  it("hides canvas-mode CanvasCursor when no hand is present and !simOn", () => {
    let now = 0;
    const detector = new FakeDetector();
    let ctrl: NuiController | null = null;

    function Scene() {
      const paperRef = useRef<HTMLDivElement | null>(null);
      return (
        <>
          <Probe onReady={(c) => { ctrl = c; }} />
          <div ref={paperRef} className="sk-wrap" />
          <CanvasCursor paperRef={paperRef} />
        </>
      );
    }

    render(
      <NuiProvider autoSim={false} initialCanvasMode clock={() => now} handDetector={detector}>
        <Scene />
      </NuiProvider>,
    );

    expect(document.querySelector('[data-testid="r83-canvas-cursor"]')).toBeNull();

    act(() => {
      now = 20;
      detector.emit({ t: now, videoWidth: 1280, videoHeight: 720, hands: [makeHand(0.5, 0.5, true)] });
      ctrl?.stepNow(now);
      now = 40;
      detector.emit({ t: now, videoWidth: 1280, videoHeight: 720, hands: [makeHand(0.5, 0.5, true)] });
      ctrl?.stepNow(now);
    });

    const canvasCursor = screen.getByTestId("r83-canvas-cursor");
    expect(canvasCursor.style.display).toBe("block");

    act(() => {
      now = 700;
      detector.emit({ t: now, videoWidth: 1280, videoHeight: 720, hands: [] });
      ctrl?.stepNow(now);
    });
    expect(canvasCursor.style.display).toBe("none");
  });
});
