// @vitest-environment jsdom
import React, { useEffect } from "react";
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Toolbar } from "@/src/features/canvas";
import {
  TOOLBAR_MAGNET_LEFT_PX,
  TOOLBAR_SNAP_HYSTERESIS_PX,
  TOOLBAR_TOOL_HOLD_MS,
  resolveToolbarSnap,
} from "@/src/nui/core";
import { CanvasCursor, NuiProvider, TestSource, useNui, type NuiController } from "@/src/nui";

function mockRect(el: HTMLElement, r: { left: number; top: number; width: number; height: number }): void {
  Object.defineProperty(el, "getBoundingClientRect", {
    configurable: true,
    value: () => ({
      ...r,
      right: r.left + r.width,
      bottom: r.top + r.height,
      x: r.left,
      y: r.top,
      toJSON: () => ({}),
    }),
  });
}

function CanvasModeProbe({ onReady }: { onReady: (ctrl: NuiController) => void }) {
  const ctrl = useNui();
  useEffect(() => {
    ctrl.setCanvasMode(true);
    onReady(ctrl);
  }, [ctrl, onReady]);
  return null;
}

describe("Right toolbar 5-band snap lock (resolveToolbarSnap + CanvasCursor + Toolbar)", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("divides vertical .draw-tools into 5 bands, snaps inside left magnet & right viewport edge, and obeys hysteresis", () => {
    render(<Toolbar activeTool="pencil" variant="canvas" testId="r83-draw-toolbar" />);
    const tb = screen.getByTestId("r83-draw-toolbar");
    // Toolbar box: left 1180..1260, top 100..500 (5 vertical slots of 80px each)
    mockRect(tb, { left: 1180, top: 100, width: 80, height: 400 });
    const ids = ["pencil", "eraser", "undo", "redo", "clear"] as const;
    ids.forEach((id, idx) => {
      mockRect(screen.getByTestId(`r83-tool-${id}`), { left: 1184, top: 100 + idx * 80 + 6, width: 72, height: 68 });
    });

    // Outside left magnet -> null
    expect(resolveToolbarSnap(1180 - TOOLBAR_MAGNET_LEFT_PX - 5, 300)).toBeNull();

    // Inside left magnet -> snaps directly to center of each 1/5 vertical slot (gliding up & down)
    const glideX = 1180 - TOOLBAR_MAGNET_LEFT_PX + 8;
    const picked = [120, 210, 295, 380, 470].map((y) => resolveToolbarSnap(glideX, y)?.toolId);
    expect(picked).toEqual(["pencil", "eraser", "undo", "redo", "clear"]);

    // Far past right edge (hand overshoots edge / backlight) stays locked!
    const undoSnap = resolveToolbarSnap(1400, 295);
    expect(undoSnap?.toolId).toBe("undo");
    expect(undoSnap?.slotIndex).toBe(2);
    expect(undoSnap?.snapPoint).toEqual({ x: 1220, y: 300 });

    // Hysteresis keeps previous slot within +-6px across 180px divider between slot 0 & 1
    expect(resolveToolbarSnap(glideX, 180 + TOOLBAR_SNAP_HYSTERESIS_PX - 1, 0)?.toolId).toBe("pencil");
    expect(resolveToolbarSnap(glideX, 180 + TOOLBAR_SNAP_HYSTERESIS_PX + 2, 0)?.toolId).toBe("eraser");

    // Zero-size jsdom containers safely return null so button mocks still work
    mockRect(tb, { left: 0, top: 0, width: 0, height: 0 });
    expect(resolveToolbarSnap(glideX, 295)).toBeNull();
  });

  it("snaps CanvasCursor visual hover to right toolbar and fires Mundur via 220ms pinch in magnet strip", async () => {
    let now = 0;
    const ts = new TestSource(() => now);
    let ctrl: NuiController | null = null;
    const onSelectTool = vi.fn();

    render(
      <NuiProvider testSource={ts} clock={() => now}>
        <CanvasModeProbe onReady={(c) => { ctrl = c; }} />
        <CanvasCursor tool="pencil" />
        <Toolbar activeTool="pencil" variant="canvas" testId="r83-draw-toolbar" onSelectTool={onSelectTool} />
      </NuiProvider>,
    );

    const tb = screen.getByTestId("r83-draw-toolbar");
    mockRect(tb, { left: 1180, top: 100, width: 80, height: 400 });
    const ids = ["pencil", "eraser", "undo", "redo", "clear"] as const;
    ids.forEach((id, idx) => {
      mockRect(screen.getByTestId(`r83-tool-${id}`), { left: 1184, top: 100 + idx * 80 + 6, width: 72, height: 68 });
    });

    // Move hand into left magnet adjacent to slot 2 (Mundur at y=295) without touching button rect
    act(() => {
      now = 300;
      ts.push({ t: now, x: 1148, y: 295, inFrame: true, pinch: false });
      ctrl?.stepNow(now);
    });

    const cursor = screen.getByTestId("r83-canvas-cursor");
    expect(cursor.dataset.toolbarSnap).toBe("2");
    expect(screen.getByTestId("r83-tool-undo").classList.contains("nui-point-hover")).toBe(true);
    expect(screen.getByTestId("r83-tool-undo").querySelector(":scope > .nui-badge")).not.toBeNull();

    // Pinch inside the left magnet fires undo in TOOLBAR_TOOL_HOLD_MS (220ms)
    act(() => {
      now = 350;
      ts.push({ t: now, x: 1148, y: 295, inFrame: true, pinch: true });
      for (let i = 0; i < 6; i++) {
        now += Math.ceil(TOOLBAR_TOOL_HOLD_MS / 5);
        ctrl?.stepNow(now);
      }
    });
    await act(async () => {
      await Promise.resolve();
    });
    expect(onSelectTool).toHaveBeenCalledWith("undo");
  });
});
