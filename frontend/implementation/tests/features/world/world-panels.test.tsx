// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StageArtwork } from "@/src/components/stage-preview/StageArtwork";
import { LEVELS } from "@/src/domain/levels";
import { WORLD_COPY, WORLD_LEVEL_COPY, formatWorldFailReason } from "@/src/domain/copy/world";
import { CreationStore } from "@/src/game/creation-store";
import type { FlowController, FlowStateSnapshot } from "@/src/app/state-machine";
import { SpeechBubble, type SpeechBubbleHandle } from "@/src/features/shared/SpeechBubble";
import type { GameController } from "@/src/game/game-controller";
import { ControlModeProvider } from "@/src/features/shared/control-mode";
import {
  FailPanel,
  GameplayHud,
  Placement,
  SuccessPanel,
  WorldIntroOverlay,
  WorldScreen,
  buildIntroBeats,
} from "@/src/features/world";
import { NuiProvider, TestSource, useNui, type NuiController } from "@/src/nui";
import { useEffect, useRef, type ReactNode, type RefObject } from "react";

const mockGameHandles = vi.hoisted(() => ({
  instances: [] as Array<{
    setInput: ReturnType<typeof vi.fn>;
    setPlacement: ReturnType<typeof vi.fn>;
    commitPlacementAt: ReturnType<typeof vi.fn>;
    rotate: ReturnType<typeof vi.fn>;
    retry: ReturnType<typeof vi.fn>;
    reposition: ReturnType<typeof vi.fn>;
    unmount: ReturnType<typeof vi.fn>;
    callbacks?: {
      onOutcome: (o: "success" | "fail", reason?: string) => void;
      onFallComplete: () => void;
      onCommitPlacement: () => void;
      onReposition: () => void;
    };
    canvas?: HTMLCanvasElement;
  }>,
}));

vi.mock("@/src/game/game-controller", () => ({
  GameController: class MockGameController {
    setInput = vi.fn();
    setPlacement = vi.fn(() => true);
    commitPlacementAt = vi.fn(() => true);
    rotate = vi.fn(() => true);
    retry = vi.fn();
    reposition = vi.fn();
    unmount = vi.fn();
    onFallComplete = vi.fn();
    selectCreation = vi.fn(() => true);

    async mount(
      canvas: HTMLCanvasElement,
      _level: unknown,
      _behavior: unknown,
      _finalLabel: string,
      _drawingInput: unknown,
      onOutcome: (o: "success" | "fail", reason?: string) => void,
      onFallComplete: () => void,
      onCommitPlacement: () => void,
      onReposition: () => void,
    ) {
      canvas.dataset.objectX = "240";
      canvas.dataset.objectY = "180";
      canvas.dataset.objectWidth = "80";
      canvas.dataset.objectHeight = "20";
      mockGameHandles.instances.push({
        setInput: this.setInput,
        setPlacement: this.setPlacement,
        commitPlacementAt: this.commitPlacementAt,
        rotate: this.rotate,
        retry: this.retry,
        reposition: this.reposition,
        unmount: this.unmount,
        callbacks: { onOutcome, onFallComplete, onCommitPlacement, onReposition },
        canvas,
      });
    }
  },
}));

function mockRect(el: Element, rect: { left: number; top: number; width: number; height: number }): void {
  Object.defineProperty(el, "getBoundingClientRect", {
    configurable: true,
    value: () => ({
      left: rect.left,
      top: rect.top,
      right: rect.left + rect.width,
      bottom: rect.top + rect.height,
      width: rect.width,
      height: rect.height,
      x: rect.left,
      y: rect.top,
      toJSON: () => ({}),
    }),
  });
}

function NuiHarness({
  children,
  onReady,
  ts,
  clock,
}: {
  children: ReactNode;
  onReady: (c: NuiController) => void;
  ts: TestSource;
  clock: () => number;
}) {
  return (
    <div data-ui="style-2">
      <NuiProvider testSource={ts} clock={clock}>
        <ControllerCapture onReady={onReady} />
        {children}
      </NuiProvider>
    </div>
  );
}

function ControllerCapture({ onReady }: { onReady: (c: NuiController) => void }) {
  const ctrl = useNui();
  useEffect(() => {
    onReady(ctrl);
  }, [ctrl, onReady]);
  return null;
}

describe("world copy, StageArtwork label prop, and panels (jsdom)", () => {
  beforeEach(() => {
    mockGameHandles.instances.length = 0;
  });

  afterEach(() => {
    vi.useRealTimers();
    cleanup();
    document.body.innerHTML = "";
    document.documentElement.className = "";
  });

  it("StageArtwork keeps default 'Bab' signpost text and supports optional 'Level 2'/'Level 3' label", () => {
    const { container: cDefault } = render(<StageArtwork scene={1} gameplay />);
    expect([...cDefault.querySelectorAll("tspan")].map((t) => t.textContent)).toEqual(["Lanjut ke", "Bab 2"]);

    const { container: c1 } = render(<StageArtwork scene={1} gameplay nextStageLabel="Level 2" />);
    expect([...c1.querySelectorAll("tspan")].map((t) => t.textContent)).toEqual(["Lanjut ke", "Level 2"]);

    const { container: c2 } = render(<StageArtwork scene={2} gameplay nextStageLabel="Level 3" />);
    expect([...c2.querySelectorAll("tspan")].map((t) => t.textContent)).toEqual(["Lanjut ke", "Level 3"]);
  });

  it("uses 'Level' across r8.3 world copy and preserves 'kena duri' fail reason (O-8 & Lampiran B)", () => {
    expect(WORLD_LEVEL_COPY[1].title).toBe("Level 1 · Jembatan Pertama");
    expect(WORLD_LEVEL_COPY[2].title).toBe("Level 2 · Menara Lipatan");
    expect(WORLD_LEVEL_COPY[3].title).toBe("Level 3 · Lorong Kabut Penghapus");
    expect(WORLD_COPY.win.unlockedChip(1)).toBe("Level 2 terbuka");
    expect(WORLD_COPY.win.unlockedChip(2)).toBe("Level 3 terbuka");
    expect(WORLD_COPY.win.unlockedChip(3)).toBe("Pusat Halaman terbuka");
    expect(WORLD_COPY.placement.placeRingLabel).toBe("Taruh di sini");
    expect(formatWorldFailReason("Jatuh ke lantai duri!", "Thinman")).toBe(
      "Thinman menyentuh duri. Coba bikin jalur aman di atasnya.",
    );
    expect(formatWorldFailReason("Jatuh ke jurang!", "Thinman")).toContain("belum sampai ke seberang");
    expect(formatWorldFailReason("Menyentuh objek berbahaya (kaktus)!", "Thinman")).toContain("celaka");
  });

  it("WorldIntroOverlay groups beats like intro.js, shows .r83-hint immediately, hides skip in production, and supports devTools skip", () => {
    vi.useFakeTimers();
    const beats = buildIntroBeats(1, "Thinman");
    expect(beats).toHaveLength(3);
    expect(beats[0]).toMatchObject({ kind: "story", focus: "thinman" });
    expect(beats[1]).toMatchObject({ kind: "story", focus: "ahead" });
    expect(beats[2]).toMatchObject({ kind: "nudge", focus: "ahead" });

    let now = 0;
    const ts = new TestSource(() => now);
    let nuiCtrl: NuiController | null = null;
    const onReveal = vi.fn();
    const onFinish = vi.fn();

    render(
      <NuiHarness ts={ts} clock={() => now} onReady={(c) => { nuiCtrl = c; }}>
        <WorldIntroOverlay level={LEVELS[0]!} characterDisplayName="Thinman" onReveal={onReveal} onFinish={onFinish} />
      </NuiHarness>,
    );

    const introEl = screen.getByTestId("r83-world-intro");
    expect(introEl).toBeTruthy();
    expect(introEl.getAttribute("data-phase")).toBe("drop");
    expect(screen.getByTestId("r83-intro-dim")).toBeTruthy();
    expect(screen.getByTestId("r83-intro-title").textContent).toBe("Level 1 · Jembatan Pertama");

    const hint = screen.getByRole("note");
    expect(hint.classList.contains("r83-hint")).toBe(true);
    expect(hint.style.opacity).toBe("1");
    expect(hint.textContent).toBe(WORLD_COPY.intro.hint);
    expect(screen.queryByTestId("r83-intro-skip")).toBeNull();

    cleanup();
    render(
      <NuiHarness ts={ts} clock={() => now} onReady={(c) => { nuiCtrl = c; }}>
        <WorldIntroOverlay
          level={LEVELS[0]!}
          characterDisplayName="Thinman"
          devTools
          onReveal={onReveal}
          onFinish={onFinish}
        />
      </NuiHarness>,
    );

    fireEvent.click(screen.getByTestId("r83-intro-skip"));
    // Like the sandbox, the camera still rises, only about 7x faster.
    expect(onFinish).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(450); });
    expect(onReveal).toHaveBeenCalledTimes(1);
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(nuiCtrl).not.toBeNull();
  });

  it("FailPanel registers 3 Rule B targets (1000 ms) inside SpeechBubble and triggers chosen recovery", async () => {
    vi.useFakeTimers();
    let now = 0;
    const ts = new TestSource(() => now);
    let ctrl: NuiController | null = null;
    const onRetry = vi.fn();
    const onReposition = vi.fn();
    const onRedraw = vi.fn();

    render(
      <NuiHarness ts={ts} clock={() => now} onReady={(c) => { ctrl = c; }}>
        <SpeechBubble
          text="Thinman kena duri. Cari jalan yang lebih aman."
          visible
          anchor="mid"
          getMomoRect={() => ({ left: 100, top: 200, right: 240, bottom: 400, width: 140, height: 200 })}
          extra={<FailPanel onRetry={onRetry} onReposition={onReposition} onRedraw={onRedraw} />}
        />
      </NuiHarness>,
    );

    const retryBtn = screen.getByTestId("r83-fail-retry");
    const placeBtn = screen.getByTestId("r83-fail-place");
    const drawBtn = screen.getByTestId("r83-fail-draw");
    mockRect(retryBtn, { left: 100, top: 200, width: 120, height: 48 });
    mockRect(placeBtn, { left: 240, top: 200, width: 120, height: 48 });
    mockRect(drawBtn, { left: 380, top: 200, width: 120, height: 48 });

    act(() => {
      now = 50;
      ts.push({ t: now, x: 290, y: 224, inFrame: true, pinch: false });
      ctrl?.stepNow(now);
    });
    expect(placeBtn.dataset.nui).toBe("B");
    expect(placeBtn.classList.contains("nui-lit")).toBe(true);

    // Pinch and hold for 1000 ms in <= 50 ms steps (dt capped at 50 ms)
    act(() => {
      now = 100;
      ts.push({ t: now, x: 290, y: 224, inFrame: true, pinch: true });
      ctrl?.stepNow(now);
      for (let i = 1; i <= 21; i++) {
        now += 50;
        ts.push({ t: now, x: 290, y: 224, inFrame: true, pinch: true });
        ctrl?.stepNow(now);
      }
    });
    await act(async () => {
      await Promise.resolve();
    });
    expect(onReposition).toHaveBeenCalledTimes(1);
    expect(onRetry).not.toHaveBeenCalled();
    expect(onRedraw).not.toHaveBeenCalled();
  });

  it("SuccessPanel records win immediately, shows Level N+1 chip, and fires 'Lanjut' ring (1000 ms)", async () => {
    vi.useFakeTimers();
    let now = 0;
    const ts = new TestSource(() => now);
    let ctrl: NuiController | null = null;
    const onWin = vi.fn();
    const onContinue = vi.fn();
    const lines: string[] = [];

    function SuccessHost() {
      const bubbleRef = useRef<SpeechBubbleHandle | null>(null);
      return (
        <>
          <SpeechBubble
            ref={bubbleRef}
            text={lines.at(-1) ?? "Menang"}
            visible
            anchor="side"
            getMomoRect={() => ({ left: 80, top: 200, right: 240, bottom: 440, width: 160, height: 240 })}
          />
          <SuccessPanel
            stage={1}
            characterDisplayName="Thinman"
            bubbleRef={bubbleRef}
            onWin={onWin}
            onLineChange={(l) => lines.push(l)}
            onContinue={onContinue}
          />
        </>
      );
    }

    render(
      <NuiHarness ts={ts} clock={() => now} onReady={(c) => { ctrl = c; }}>
        <SuccessHost />
      </NuiHarness>,
    );

    expect(onWin).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("r83-win-unlocked").textContent).toBe("Level 2 terbuka");
    expect(screen.queryByTestId("r83-win-continue")).toBeNull();

    // Manual advance via Lanjut -> (no auto-pass timer)
    expect(screen.queryByTestId("r83-win-continue")).toBeNull();
    const nextBtn = screen.getByTestId("r83-win-next");
    for (let guard = 0; guard < 10 && !nextBtn.classList.contains("is-hidden"); guard++) {
      fireEvent.click(nextBtn);
    }
    expect(lines.at(-1)).toBe("Level 2 sudah kebuka!");
    const ring = screen.getByTestId("r83-win-continue");
    mockRect(ring, { left: 320, top: 360, width: 96, height: 112 });

    act(() => {
      now = 50;
      ts.push({ t: now, x: 100, y: 100, inFrame: true, pinch: false });
      ctrl?.stepNow(now);
      now = 100;
      ts.push({ t: now, x: 100, y: 100, inFrame: true, pinch: true });
      ctrl?.stepNow(now);
      for (let i = 1; i <= 21; i++) {
        now += 50;
        ts.push({ t: now, x: 100, y: 100, inFrame: true, pinch: true });
        ctrl?.stepNow(now);
      }
    });
    await act(async () => {
      await Promise.resolve();
    });
    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  it("Placement drags relatively (12 px threshold), shows 'Taruh di sini' after 700 ms, and commits at 1500 ms", async () => {
    vi.useFakeTimers();
    let now = 0;
    const ts = new TestSource(() => now);
    let ctrl: NuiController | null = null;
    const setPlacement = vi.fn(() => true);
    const commitPlacementAt = vi.fn(() => true);
    const rotate = vi.fn(() => true);

    function PlacementHost() {
      const canvasRef = useRef<HTMLCanvasElement | null>(null);
      const worldRef = useRef<HTMLDivElement | null>(null);
      const bubbleRef = useRef<SpeechBubbleHandle | null>(null);
      const gameRef = useRef({
        setPlacement,
        commitPlacementAt,
        rotate,
      } as unknown as GameController);

      useEffect(() => {
        if (canvasRef.current) {
          canvasRef.current.dataset.objectX = "200";
          canvasRef.current.dataset.objectY = "150";
          canvasRef.current.dataset.objectWidth = "80";
          canvasRef.current.dataset.objectHeight = "20";
        }
      }, []);

      return (
        <div ref={worldRef}>
          <canvas ref={canvasRef} width={800} height={450} />
          <Placement
            active
            canvasRef={canvasRef}
            worldRef={worldRef}
            gameRef={gameRef}
            bubbleRef={bubbleRef}
            onExit={vi.fn()}
            onRedraw={vi.fn()}
          />
        </div>
      );
    }

    render(
      <NuiHarness ts={ts} clock={() => now} onReady={(c) => { ctrl = c; }}>
        <PlacementHost />
      </NuiHarness>,
    );

    // Before 700 ms, ring is not shown
    expect(screen.queryByTestId("r83-place-ring")).toBeNull();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(700);
    });
    const ring = screen.getByTestId("r83-place-ring");
    expect(ring.textContent).toContain("Taruh di sini");

    // Drag >= 12 px closes ring and invokes setPlacement
    act(() => {
      now = 100;
      ts.push({ t: now, x: 400, y: 300, inFrame: true, pinch: true });
      now = 120;
      ts.push({ t: now, x: 440, y: 320, inFrame: true, pinch: true });
    });
    expect(setPlacement).toHaveBeenCalled();
    expect(screen.queryByTestId("r83-place-ring")).toBeNull();

    // Release -> 700 ms later ring reappears -> hold 1500 ms commits
    act(() => {
      now = 200;
      ts.push({ t: now, x: 440, y: 320, inFrame: true, pinch: false });
      ctrl?.stepNow(now);
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(700);
    });
    const ring2 = screen.getByTestId("r83-place-ring");
    mockRect(ring2, { left: 320, top: 200, width: 96, height: 112 });

    act(() => {
      now = 950;
      ts.push({ t: now, x: 120, y: 120, inFrame: true, pinch: true });
      ctrl?.stepNow(now);
      for (let i = 1; i <= 31; i++) {
        now += 50;
        ts.push({ t: now, x: 120, y: 120, inFrame: true, pinch: true });
        ctrl?.stepNow(now);
      }
    });
    await act(async () => {
      await Promise.resolve();
    });
    expect(commitPlacementAt).toHaveBeenCalledTimes(1);
  });

  it("Placement highlights nearby committed objects on hover and drags the picked object via selectCreation", async () => {
    vi.useFakeTimers();
    let now = 0;
    const ts = new TestSource(() => now);
    const creations = new CreationStore();
    creations.upsert({
      id: "committed-1",
      label: "Tangga",
      behavior: "solid",
      drawingInput: null,
      x: 120,
      y: 100,
      w: 80,
      h: 20,
    });
    const setPlacement = vi.fn(() => true);
    const commitPlacementAt = vi.fn(() => true);
    const rotate = vi.fn(() => true);
    let canvasEl: HTMLCanvasElement | null = null;
    const selectCreation = vi.fn((id: string) => {
      if (id !== "committed-1") return false;
      if (canvasEl) {
        canvasEl.dataset.objectId = id;
        canvasEl.dataset.objectX = "120";
        canvasEl.dataset.objectY = "100";
        canvasEl.dataset.objectWidth = "80";
        canvasEl.dataset.objectHeight = "20";
      }
      return true;
    });

    function PlacementHoverHost() {
      const canvasRef = useRef<HTMLCanvasElement | null>(null);
      const worldRef = useRef<HTMLDivElement | null>(null);
      const bubbleRef = useRef<SpeechBubbleHandle | null>(null);
      const gameRef = useRef({ setPlacement, commitPlacementAt, rotate, selectCreation } as unknown as GameController);
      return (
        <div ref={worldRef} data-testid="hover-world">
          <canvas
            ref={(el) => {
              canvasRef.current = el;
              canvasEl = el;
            }}
            data-object-id="pending-1"
            data-object-x="400"
            data-object-y="200"
            data-object-width="80"
            data-object-height="20"
            width={800}
            height={450}
          />
          <Placement
            active
            canvasRef={canvasRef}
            worldRef={worldRef}
            gameRef={gameRef}
            bubbleRef={bubbleRef}
            creations={creations}
            onExit={vi.fn()}
            onRedraw={vi.fn()}
          />
        </div>
      );
    }

    render(
      <NuiHarness ts={ts} clock={() => now} onReady={() => undefined}>
        <PlacementHoverHost />
      </NuiHarness>,
    );
    mockRect(screen.getByTestId("hover-world"), { left: 0, top: 0, width: 800, height: 450 });

    const movePointer = (x: number, y: number) => {
      act(() => {
        window.dispatchEvent(new MouseEvent("pointermove", { clientX: x, clientY: y }));
      });
    };

    movePointer(125, 105);
    const hoverBox = screen.getByTestId("r83-place-hover");
    expect(hoverBox.getAttribute("data-object-id")).toBe("committed-1");
    expect(screen.getByTestId("r83-place-hover-label").textContent).toBe("Tangga");
    expect(hoverBox.classList.contains("r83-place-hover")).toBe(true);

    // Moving away clears the hover highlight.
    movePointer(700, 400);
    expect(screen.queryByTestId("r83-place-hover")).toBeNull();

    // Hover again, then pinch-drag: starts by selecting the committed object.
    movePointer(125, 105);
    expect(screen.getByTestId("r83-place-hover")).toBeTruthy();
    act(() => {
      // Advance past the NUI source-arbiter 500 ms exclusivity window after mouse hover.
      now = 600;
      ts.push({ t: now, x: 125, y: 105, inFrame: true, pinch: true });
      now = 620;
      ts.push({ t: now, x: 150, y: 125, inFrame: true, pinch: true });
    });
    expect(selectCreation).toHaveBeenCalledWith("committed-1");
    expect(setPlacement).toHaveBeenLastCalledWith(145, 120);
    expect(document.querySelector("canvas")?.dataset.objectId).toBe("committed-1");
    expect(screen.queryByTestId("r83-place-hover")).toBeNull();
    expect(screen.getByTestId("r83-placement-box").classList.contains("sel")).toBe(true);

    act(() => {
      now = 640;
      ts.push({ t: now, x: 150, y: 125, inFrame: true, pinch: false });
    });
  });

  it("GameplayHud forwards joystick analog axis + tap jump and keyboard arrows to GameController.setInput", () => {
    vi.useFakeTimers();
    let now = 0;
    const ts = new TestSource(() => now);
    const setInput = vi.fn();
    const onExit = vi.fn();
    const onReposition = vi.fn();
    const onRedraw = vi.fn();

    function HudHost() {
      const gameRef = useRef({ setInput } as unknown as GameController);
      return (
        <GameplayHud
          active
          stage={1}
          outcome={null}
          gameRef={gameRef}
          onExit={onExit}
          onReposition={onReposition}
          onRedraw={onRedraw}
        />
      );
    }

    render(
      <NuiHarness ts={ts} clock={() => now} onReady={() => undefined}>
        <HudHost />
      </NuiHarness>,
    );

    expect(screen.queryByTestId("r83-world-hand-legend")).toBeNull();

    // Joystick move +24 px -> axis = 0.70 + (10 / 65) * 0.65 = 0.80
    act(() => {
      now = 100;
      ts.push({ t: now, x: 300, y: 300, inFrame: true, pinch: true });
      now = 150;
      ts.push({ t: now, x: 324, y: 300, inFrame: true, pinch: true });
    });
    const lastJoy = setInput.mock.calls.at(-1)?.[0];
    expect(lastJoy.right).toBe(true);
    expect(lastJoy.left).toBe(false);
    expect(lastJoy.axis).toBeCloseTo(0.8, 5);

    act(() => {
      now = 450;
      ts.push({ t: now, x: 369, y: 300, inFrame: true, pinch: false });
    });

    // Keyboard arrows
    fireEvent.keyDown(window, { code: "ArrowLeft" });
    expect(setInput.mock.calls.at(-1)?.[0]).toEqual({ left: true, right: false, jump: false, axis: -1 });
    fireEvent.keyDown(window, { code: "ArrowUp" });
    expect(setInput.mock.calls.at(-1)?.[0]).toEqual({ left: true, right: false, jump: true, axis: -1 });
    fireEvent.keyUp(window, { code: "ArrowLeft" });
    fireEvent.keyUp(window, { code: "ArrowUp" });

    // On-screen D-pad controls (Kiri, Kanan, Lompat)
    expect(screen.getByTestId("r83-world-dpad")).toBeTruthy();
    fireEvent.pointerDown(screen.getByTestId("r83-ctrl-right"));
    expect(setInput.mock.calls.at(-1)?.[0]).toEqual({ left: false, right: true, jump: false, axis: 1 });
    fireEvent.pointerDown(screen.getByTestId("r83-ctrl-jump"));
    expect(setInput.mock.calls.at(-1)?.[0]).toEqual({ left: false, right: true, jump: true, axis: 1 });
    fireEvent.pointerUp(screen.getByTestId("r83-ctrl-jump"));
    fireEvent.pointerUp(screen.getByTestId("r83-ctrl-right"));
    expect(setInput.mock.calls.at(-1)?.[0]).toEqual({ left: false, right: false, jump: false, axis: 0 });

    // Action buttons
    fireEvent.click(screen.getByTestId("r83-world-reposition"));
    expect(onReposition).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByTestId("r83-world-redraw"));
    expect(onRedraw).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByTestId("r83-world-exit"));
    expect(onExit).toHaveBeenCalledTimes(1);
  });

  it("WorldScreen acts as a drop-in GameplayScreenProps root connecting KAPLAY, FallFx, Placement, GameplayHud, and outcomes", async () => {
    const controller = {
      drawingInput: null,
      recordGameplayAttempt: vi.fn(),
      completeFall: vi.fn(),
      commitPlacement: vi.fn(),
      repositionObject: vi.fn(),
      recordGameplayRetry: vi.fn(),
      requestRedraw: vi.fn(),
      reportGameplayOutcome: vi.fn(),
    } as unknown as FlowController;

    const snapshot: FlowStateSnapshot = {
      phase: "falling",
      levelId: LEVELS[0]!.levelId,
      attemptId: "att-1",
      hasPrediction: true,
      decision: { type: "accept", finalLabel: "Tangga", sourceRank: 1 },
      behavior: "solid",
      cyclesCompleted: 0,
      redrawCount: 0,
      placingObject: { label: "Tangga", behavior: "solid" },
    };

    const creations = new CreationStore();
    const onCreationsChange = vi.fn();
    const onBumpDrawingRevision = vi.fn();
    const onBackToLevels = vi.fn();
    const onWon = vi.fn();

    const { rerender } = render(
      <WorldScreen
        level={LEVELS[0]!}
        snapshot={snapshot}
        phase="falling"
        controller={controller}
        characterDisplayName="Thinman"
        creations={creations}
        onCreationsChange={onCreationsChange}
        onBumpDrawingRevision={onBumpDrawingRevision}
        onBackToLevels={onBackToLevels}
        onWon={onWon}
      />,
    );

    await act(async () => {
      await Promise.resolve();
    });
    expect(screen.getByTestId("r83-world-stage")).toBeTruthy();
    expect(screen.getByTestId("r83-fall-fx")).toBeTruthy();
    expect(mockGameHandles.instances).toHaveLength(1);

    // Transition to placing -> gameplay -> fail outcome
    rerender(
      <WorldScreen
        level={LEVELS[0]!}
        snapshot={{ ...snapshot, phase: "placing" }}
        phase="placing"
        controller={controller}
        characterDisplayName="Thinman"
        creations={creations}
        onCreationsChange={onCreationsChange}
        onBumpDrawingRevision={onBumpDrawingRevision}
        onBackToLevels={onBackToLevels}
        onWon={onWon}
      />,
    );
    expect(screen.getByTestId("r83-placement-box")).toBeTruthy();

    rerender(
      <WorldScreen
        level={LEVELS[0]!}
        snapshot={{ ...snapshot, phase: "gameplay" }}
        phase="gameplay"
        controller={controller}
        characterDisplayName="Thinman"
        creations={creations}
        onCreationsChange={onCreationsChange}
        onBumpDrawingRevision={onBumpDrawingRevision}
        onBackToLevels={onBackToLevels}
        onWon={onWon}
      />,
    );
    expect(screen.getByTestId("r83-hud-level").textContent).toBe("Level 1 · Jembatan Pertama");

    act(() => {
      mockGameHandles.instances[0]!.callbacks!.onOutcome("fail", "Jatuh ke lantai duri!");
    });
    expect(screen.getByTestId("r83-fail-panel")).toBeTruthy();
    expect(screen.getByTestId("r83-fail-retry").textContent).toBe("Ulangi jalan");
    expect(controller.recordGameplayAttempt).toHaveBeenCalledWith("fail");
  });

  it("cam mode WorldIntroOverlay renders gesture-only footer and leaves the bubble non-clickable", () => {
    vi.useFakeTimers();
    let now = 0;
    const ts = new TestSource(() => now);
    const { container } = render(
      <ControlModeProvider mode="cam">
        <NuiHarness ts={ts} clock={() => now} onReady={() => undefined}>
          <WorldIntroOverlay level={LEVELS[0]!} characterDisplayName="Thinman" onReveal={vi.fn()} onFinish={vi.fn()} />
        </NuiHarness>
      </ControlModeProvider>,
    );

    expect(screen.getByRole("note").textContent).toBe(WORLD_COPY.intro.hint);
    const nextRing = screen.getByTestId("r83-intro-next");
    expect(nextRing.tagName).not.toBe("BUTTON");
    expect(nextRing.getAttribute("role")).toBe("progressbar");
    expect(container.querySelector(".r83-dialogue-foot.is-gesture")).not.toBeNull();
    const introDots = container.querySelector(".r83-dialogue-dots");
    expect(introDots).not.toBeNull();
    expect(introDots!.querySelectorAll("i")).toHaveLength(3);
    expect(introDots!.querySelectorAll("i")[0]!.classList.contains("is-on")).toBe(true);
    expect(introDots!.querySelectorAll("i")[1]!.classList.contains("is-on")).toBe(false);
    expect(container.querySelector(".r83-dialogue-next")).toBeNull();
    expect(container.querySelector(".r83-bubble")?.classList.contains("is-clickable-step")).toBe(false);

    fireEvent.click(nextRing);
    expect(introDots!.querySelectorAll("i")[1]!.classList.contains("is-on")).toBe(true);
    expect(introDots!.querySelectorAll("i")[0]!.classList.contains("is-on")).toBe(false);

    for (let guard = 0; guard < 10 && screen.queryByTestId("r83-intro-next"); guard++) {
      fireEvent.click(screen.getByTestId("r83-intro-next"));
    }
    expect(screen.queryByTestId("r83-intro-next")).toBeNull();
    expect(container.querySelector(".r83-dialogue-foot")).toBeNull();
    expect(screen.getByTestId("r83-intro-understand")).toBeTruthy();
  });

  it("cam mode SuccessPanel uses gesture-only hint and renders only the continue ring on the final win step", () => {
    vi.useFakeTimers();
    let now = 0;
    const ts = new TestSource(() => now);
    const onWin = vi.fn();
    const onContinue = vi.fn();
    const lines: string[] = [];

    function SuccessCamHost() {
      const bubbleRef = useRef<SpeechBubbleHandle | null>(null);
      return (
        <>
          <SpeechBubble
            ref={bubbleRef}
            text={lines.at(-1) ?? "Menang"}
            visible
            anchor="side"
            getMomoRect={() => ({ left: 80, top: 200, right: 240, bottom: 440, width: 160, height: 240 })}
          />
          <SuccessPanel
            stage={1}
            characterDisplayName="Thinman"
            bubbleRef={bubbleRef}
            onWin={onWin}
            onLineChange={(l) => lines.push(l)}
            onContinue={onContinue}
          />
        </>
      );
    }

    const { container } = render(
      <ControlModeProvider mode="cam">
        <NuiHarness ts={ts} clock={() => now} onReady={() => undefined}>
          <SuccessCamHost />
        </NuiHarness>
      </ControlModeProvider>,
    );

    const hint = screen.getByRole("note");
    expect(hint.textContent).toContain("Cubit dan tahan");
    expect(hint.textContent).not.toContain("Enter");
    const winDots = container.querySelector(".r83-dialogue-dots");
    expect(winDots).not.toBeNull();
    expect(winDots!.querySelectorAll("i")).toHaveLength(3);
    expect(winDots!.querySelectorAll("i")[0]!.classList.contains("is-on")).toBe(true);
    expect(winDots!.querySelectorAll("i")[1]!.classList.contains("is-on")).toBe(false);
    expect(container.querySelector(".r83-dialogue-next")).toBeNull();
    expect(screen.getByTestId("r83-win-next").tagName).not.toBe("BUTTON");

    for (let guard = 0; guard < 10 && screen.queryByTestId("r83-win-next"); guard++) {
      fireEvent.click(screen.getByTestId("r83-win-next"));
    }
    expect(lines.at(-1)).toBe("Level 2 sudah kebuka!");
    expect(screen.queryByTestId("r83-win-next")).toBeNull();
    expect(screen.getByTestId("r83-win-continue").getAttribute("role")).toBe("progressbar");
    expect(container.querySelector(".r83-dialogue-foot")).toBeNull();
  });

  it("cam mode GameplayHud hides web d-pad/actions and shows a gesture-only hint", () => {
    vi.useFakeTimers();
    let now = 0;
    const ts = new TestSource(() => now);
    const gameRef = { current: { setInput: vi.fn() } } as unknown as RefObject<GameController>;

    render(
      <ControlModeProvider mode="cam">
        <NuiHarness ts={ts} clock={() => now} onReady={() => undefined}>
          <GameplayHud
            active
            stage={1}
            outcome={null}
            gameRef={gameRef}
            onExit={vi.fn()}
            onReposition={vi.fn()}
            onRedraw={vi.fn()}
          />
        </NuiHarness>
      </ControlModeProvider>,
    );

    expect(screen.queryByTestId("r83-world-dpad")).toBeNull();
    expect(screen.queryByTestId("r83-gameplay-actions")).toBeNull();
    expect(screen.queryByTestId("r83-world-exit")).toBeNull();
    expect(screen.queryByTestId("r83-ctrl-left")).toBeNull();
    const hint = screen.getByRole("note");
    expect(hint.textContent).toContain("Cubit lalu geser");
    expect(hint.textContent).not.toContain("Spasi");
    expect(hint.textContent).not.toContain("Tombol arah");
  });

  it("cam mode FailPanel ignores mouse clicks but still fires gesture targets", () => {
    vi.useFakeTimers();
    let now = 0;
    const ts = new TestSource(() => now);
    let ctrl: NuiController | null = null;
    const onRetry = vi.fn();
    const onReposition = vi.fn();
    const onRedraw = vi.fn();

    render(
      <ControlModeProvider mode="cam">
        <NuiHarness ts={ts} clock={() => now} onReady={(c) => { ctrl = c; }}>
          <FailPanel onRetry={onRetry} onReposition={onReposition} onRedraw={onRedraw} />
        </NuiHarness>
      </ControlModeProvider>,
    );

    const retryBtn = screen.getByTestId("r83-fail-retry");
    mockRect(retryBtn, { left: 100, top: 200, width: 120, height: 48 });
    fireEvent.click(retryBtn);
    fireEvent.click(screen.getByTestId("r83-fail-draw"));
    expect(onRetry).not.toHaveBeenCalled();
    expect(onReposition).not.toHaveBeenCalled();
    expect(onRedraw).not.toHaveBeenCalled();

    act(() => {
      now = 50;
      ts.push({ t: now, x: 150, y: 224, inFrame: true, pinch: false });
      ctrl?.stepNow(now);
      now = 100;
      ts.push({ t: now, x: 150, y: 224, inFrame: true, pinch: true });
      ctrl?.stepNow(now);
      for (let i = 1; i <= 21; i++) {
        now += 50;
        ts.push({ t: now, x: 150, y: 224, inFrame: true, pinch: true });
        ctrl?.stepNow(now);
      }
    });
    return (async () => {
      await act(async () => {
        await Promise.resolve();
      });
      expect(onRetry).toHaveBeenCalledTimes(1);
      expect(onReposition).not.toHaveBeenCalled();
      expect(onRedraw).not.toHaveBeenCalled();
    })();
  });

  it("cam mode Placement hides web action buttons and shows a gesture-only placement hint", async () => {
    vi.useFakeTimers();
    let now = 0;
    const ts = new TestSource(() => now);
    const setPlacement = vi.fn(() => true);
    const commitPlacementAt = vi.fn(() => true);
    const rotate = vi.fn(() => true);

    function PlacementCamHost() {
      const canvasRef = useRef<HTMLCanvasElement | null>(null);
      const worldRef = useRef<HTMLDivElement | null>(null);
      const bubbleRef = useRef<SpeechBubbleHandle | null>(null);
      const gameRef = useRef({
        setPlacement,
        commitPlacementAt,
        rotate,
      } as unknown as GameController);

      useEffect(() => {
        if (canvasRef.current) {
          canvasRef.current.dataset.objectX = "200";
          canvasRef.current.dataset.objectY = "150";
          canvasRef.current.dataset.objectWidth = "80";
          canvasRef.current.dataset.objectHeight = "20";
        }
      }, []);

      return (
        <div ref={worldRef}>
          <canvas ref={canvasRef} width={800} height={450} />
          <Placement
            active
            canvasRef={canvasRef}
            worldRef={worldRef}
            gameRef={gameRef}
            bubbleRef={bubbleRef}
            onExit={vi.fn()}
            onRedraw={vi.fn()}
          />
        </div>
      );
    }

    const { container } = render(
      <ControlModeProvider mode="cam">
        <NuiHarness ts={ts} clock={() => now} onReady={() => undefined}>
          <PlacementCamHost />
        </NuiHarness>
      </ControlModeProvider>,
    );

    expect(container.querySelector(".r83-world-actions")).toBeNull();
    expect(screen.queryByTestId("r83-place-exit")).toBeNull();
    expect(screen.queryByTestId("r83-place-rotate")).toBeNull();
    expect(screen.queryByTestId("r83-place-redraw")).toBeNull();
    const hint = screen.getByTestId("r83-place-hint");
    expect(hint.textContent).toContain("Cubit lalu geser");
    expect(hint.textContent).not.toContain("R = putar");
    expect(hint.textContent).not.toContain("scroll");

    await act(async () => {
      await vi.advanceTimersByTimeAsync(700);
    });
    expect(screen.getByTestId("r83-place-ring")).toBeTruthy();
  });

  it("cam mode WorldScreen success bubble is not clickable and final win step has only the continue ring", async () => {
    const controller = {
      drawingInput: null,
      recordGameplayAttempt: vi.fn(),
      completeFall: vi.fn(),
      commitPlacement: vi.fn(),
      repositionObject: vi.fn(),
      recordGameplayRetry: vi.fn(),
      requestRedraw: vi.fn(),
      reportGameplayOutcome: vi.fn(),
    } as unknown as FlowController;

    const snapshot: FlowStateSnapshot = {
      phase: "gameplay",
      levelId: LEVELS[0]!.levelId,
      attemptId: "att-cam-win",
      hasPrediction: true,
      decision: { type: "accept", finalLabel: "Tangga", sourceRank: 1 },
      behavior: "solid",
      cyclesCompleted: 0,
      redrawCount: 0,
      placingObject: { label: "Tangga", behavior: "solid" },
    };

    const creations = new CreationStore();
    const onWon = vi.fn();

    render(
      <ControlModeProvider mode="cam">
        <WorldScreen
          level={LEVELS[0]!}
          snapshot={snapshot}
          phase="gameplay"
          controller={controller}
          characterDisplayName="Thinman"
          creations={creations}
          onCreationsChange={vi.fn()}
          onBumpDrawingRevision={vi.fn()}
          onBackToLevels={vi.fn()}
          onWon={onWon}
        />
      </ControlModeProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });
    act(() => {
      mockGameHandles.instances[0]!.callbacks!.onOutcome("success");
    });
    await act(async () => {
      await Promise.resolve();
    });

    const bubble = document.querySelector<HTMLElement>(".r83-bubble");
    expect(bubble?.classList.contains("is-clickable-step")).toBe(false);
    const winDots = document.querySelector(".r83-dialogue-dots");
    expect(winDots).not.toBeNull();
    expect(winDots!.querySelectorAll("i")).toHaveLength(3);
    expect(winDots!.querySelectorAll("i")[0]!.classList.contains("is-on")).toBe(true);
    expect(document.querySelector(".r83-dialogue-next")).toBeNull();
    expect(screen.queryByTestId("r83-world-dpad")).toBeNull();
    expect(screen.queryByTestId("r83-gameplay-actions")).toBeNull();

    const textBefore = bubble?.querySelector(".r83-bubble__text")?.textContent;
    fireEvent.click(bubble!);
    expect(bubble?.querySelector(".r83-bubble__text")?.textContent).toBe(textBefore);

    for (let guard = 0; guard < 10 && screen.queryByTestId("r83-win-next"); guard++) {
      fireEvent.click(screen.getByTestId("r83-win-next"));
    }
    expect(screen.queryByTestId("r83-win-next")).toBeNull();
    expect(screen.getByTestId("r83-win-continue").getAttribute("role")).toBe("progressbar");
    expect(onWon).toHaveBeenCalledTimes(1);
  });

  it("world.css delegates shared .sticker .sheet/.tape to surfaces.css without legacy ink borders and stays scoped under [data-ui='style-2']", () => {
    const css = readFileSync(resolve(process.cwd(), "src/features/world/world.css"), "utf8");
    const surfacesCss = readFileSync(resolve(process.cwd(), "app/styles/surfaces.css"), "utf8");
    expect(css).not.toMatch(/mix-blend-mode\s*:/i);
    expect(css).not.toMatch(/backdrop-filter\s*:/i);
    expect(surfacesCss).toContain('[data-ui="style-2"] .sticker .sheet');
    expect(surfacesCss).toContain('[data-ui="style-2"] .sticker .tape');
    expect(css).not.toContain('.sticker .sheet');
    expect(css).not.toContain('.sticker .tape');
    expect(css).not.toMatch(/box-shadow:\s*8px 8px 0 var\(--nb-ink\)/);
    const clean = css
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/@(keyframes|media)[^{]*\{([\s\S]*?\})\s*\}/g, "");
    const headers = [...clean.matchAll(/([^{}]+)\{/g)].map((m) => m[1]!.trim()).filter(Boolean);
    expect(headers.length).toBeGreaterThan(0);
    for (const block of headers) {
      for (const sel of block.split(",").map((s) => s.trim()).filter(Boolean)) {
        expect(sel).toContain('[data-ui="style-2"]');
      }
    }
  });
});
