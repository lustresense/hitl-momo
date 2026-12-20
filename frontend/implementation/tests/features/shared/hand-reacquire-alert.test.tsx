// @vitest-environment jsdom
import { useEffect, useRef } from "react";
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HandReacquireAlertProvider, HAND_REACQUIRE_COPY, HAND_REACQUIRE_DEBOUNCE_MS, MomoStage, SpeechBubble, type MomoStageHandle } from "@/src/features/shared";
import { NuiProvider, useNui, type HandDetector, type HandFrame, type HandLandmark, type NuiController } from "@/src/nui";

class FakeDetector implements HandDetector {
  private readonly subs = new Set<(f: HandFrame) => void>();
  async start() {}
  stop() {}
  subscribe(cb: (f: HandFrame) => void) { this.subs.add(cb); return () => { this.subs.delete(cb); }; }
  emit(frame: HandFrame) { for (const cb of this.subs) cb(frame); }
}

function closedHand(): HandLandmark[] {
  const pts: HandLandmark[] = Array.from({ length: 21 }, (_, i) => ({ x: 0.4 + i * 0.002, y: 0.5, z: 0 }));
  pts[4] = { x: 0.42, y: 0.48, z: 0 };
  pts[8] = { x: 0.42, y: 0.48, z: 0 };
  return pts;
}

function Probe({ onReady }: { onReady: (c: NuiController) => void }) {
  const c = useNui();
  useEffect(() => { onReady(c); }, [c, onReady]);
  return null;
}

function SingleMomoScene({ text = "Halo dunia" }: { text?: string }) {
  const momoRef = useRef<MomoStageHandle | null>(null);
  return (
    <>
      <MomoStage ref={momoRef} at="corner" expression="Tenang" />
      <SpeechBubble ref={useRef(null)} text={text} anchor="corner" momoRef={momoRef} />
    </>
  );
}

describe("Unified single-Momo top-center hand reacquire alert", () => {
  afterEach(() => {
    vi.useRealTimers();
    cleanup();
    document.body.innerHTML = "";
  });

  it("flies the single MomoStage + SpeechBubble to top-center without spawning a second Momo", () => {
    vi.useFakeTimers();
    let now = 0;
    const detector = new FakeDetector();
    let ctrl: NuiController | null = null;

    render(
      <NuiProvider autoSim={false} clock={() => now} handDetector={detector}>
        <Probe onReady={(c) => { ctrl = c; }} />
        <HandReacquireAlertProvider enabled>
          <SingleMomoScene text="Gambar tangga dulu ya" />
        </HandReacquireAlertProvider>
      </NuiProvider>,
    );

    expect(document.querySelectorAll(".r83-momo")).toHaveLength(1);
    expect(document.querySelectorAll(".r83-bubble")).toHaveLength(1);
    expect(document.querySelector('[data-testid="r83-hand-reacquire-nudge"]')).toBeNull();
    expect(screen.getByRole("status").textContent).toContain("Gambar tangga dulu ya");

    // Emit un-locked closed hand so handNeedsOpenPose becomes true
    act(() => {
      now = 50;
      detector.emit({ t: now, videoWidth: 1280, videoHeight: 720, hands: [closedHand()] });
      ctrl?.stepNow(now);
    });

    // Before debounce elapsed -> stays normal
    act(() => { vi.advanceTimersByTime(HAND_REACQUIRE_DEBOUNCE_MS - 50); });
    expect(document.querySelector(".r83-momo")?.getAttribute("data-anchor")).toBe("corner");

    // After debounce -> same single Momo + bubble switch to top-center alert
    act(() => { vi.advanceTimersByTime(100); });
    expect(document.querySelectorAll(".r83-momo")).toHaveLength(1);
    expect(document.querySelectorAll(".r83-bubble")).toHaveLength(1);
    expect(document.querySelector(".r83-momo")?.getAttribute("data-anchor")).toBe("top");
    expect(document.querySelector(".r83-momo")?.getAttribute("data-hand-alert")).toBe("true");
    const bubble = screen.getByRole("status");
    expect(bubble.getAttribute("data-side")).toBe("down");
    expect(bubble.getAttribute("data-anchor")).toBe("top");
    expect(bubble.textContent).toContain(HAND_REACQUIRE_COPY);

    // Clear handNeedsOpenPose (no hands -> needsOpenPose false) -> immediately reverts cleanly
    act(() => {
      now = 1500;
      detector.emit({ t: now, videoWidth: 1280, videoHeight: 720, hands: [] });
      ctrl?.stepNow(now);
    });
    expect(document.querySelector(".r83-momo")?.getAttribute("data-anchor")).toBe("corner");
    expect(document.querySelector(".r83-momo")?.getAttribute("data-hand-alert")).toBeNull();
    expect(screen.getByRole("status").textContent).toContain("Gambar tangga dulu ya");
  });
});
