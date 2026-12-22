"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { env } from "@/src/config/env";
import { WORLD_COPY } from "@/src/domain/copy/world";
import type { GameController } from "@/src/game/game-controller";
import type { TurnDirection } from "@/src/game/runtime/creations";
import type { SpeechBubbleHandle } from "@/src/features/shared/SpeechBubble";
import { NuiRing, useDragRelative, useOptionalNui } from "@/src/nui";
import {
  DEFAULT_WORLD_BOUNDS,
  PLACEMENT_DRAG_START_PX,
  PLACE_RING_HOLD_MS,
  createPlacementController,
  screenDeltaToWorldDelta,
  type PlacementBox,
  type PlacementController,
  type PlacementPoint,
} from "./placement-controller";
import { elementRect, prefersReducedMotion, useIsoLayoutEffect, usePinnedRingPosition } from "./world-ui-helpers";

const ROTATE_STEP_DEG = 15;

export interface PlacementProps {
  readonly active: boolean;
  readonly canvasRef: RefObject<HTMLCanvasElement | null>;
  readonly worldRef: RefObject<HTMLDivElement | null>;
  readonly overlayHost?: HTMLElement | null;
  readonly gameRef: RefObject<GameController | null>;
  readonly bubbleRef: RefObject<SpeechBubbleHandle | null>;
  readonly onExit: () => void;
  readonly onRedraw: () => void;
}

function readLiveBox(canvas: HTMLCanvasElement | null): { pos: PlacementPoint; box: PlacementBox } {
  const ds = canvas?.dataset;
  const x = Number(ds?.objectX);
  const y = Number(ds?.objectY);
  const w = Number(ds?.objectWidth);
  const h = Number(ds?.objectHeight);
  return {
    pos: { x: Number.isFinite(x) ? x : 360, y: Number.isFinite(y) ? y : 200 },
    box: { w: Number.isFinite(w) && w > 0 ? w : 80, h: Number.isFinite(h) && h > 0 ? h : 20 },
  };
}

/**
 * Applies box dimensions (only when size changes) and GPU-composited translate3d position
 * using the cached surface size (0 layout reads, 0 left/top layout reflow during drag).
 */
function applyBoxDomGpu(
  el: HTMLDivElement | null,
  pos: PlacementPoint,
  box: PlacementBox,
  surface: { width: number; height: number },
  scale: number,
  rotationDeg: number,
): void {
  if (!el) return;
  const wPct = `${(box.w / DEFAULT_WORLD_BOUNDS.width) * 100}%`;
  const hPct = `${(box.h / DEFAULT_WORLD_BOUNDS.height) * 100}%`;
  if (el.style.width !== wPct) el.style.width = wPct;
  if (el.style.height !== hPct) el.style.height = hPct;
  const tx = (pos.x / DEFAULT_WORLD_BOUNDS.width) * surface.width;
  const ty = (pos.y / DEFAULT_WORLD_BOUNDS.height) * surface.height;
  el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale}) rotate(${rotationDeg}deg)`;
}

/**
 * Penempatan benda r8.3 (port `place.js`): tarik relatif (ambang 12 px, clamp panggung),
 * diam `PLACE_RING_DELAY_MS` (700 ms) memunculkan ring "Taruh di sini" (1500 ms).
 */
export function Placement({ active, canvasRef, worldRef, overlayHost, gameRef, bubbleRef, onExit, onRedraw }: PlacementProps) {
  const nui = useOptionalNui();
  const isPureMouse = !nui?.getStatus().handAttached && !nui?.getStatus().simOn;
  const [ringVisible, setRingVisible] = useState(false);
  const [draggingUi, setDraggingUi] = useState(false);
  const [illegalError, setIllegalError] = useState("");
  const illegalErrorRef = useRef("");

  const ctrlRef = useRef<PlacementController | null>(null);
  const lastValidRef = useRef<PlacementPoint>({ x: 360, y: 200 });
  const boxRef = useRef<PlacementBox>({ w: 80, h: 20 });
  const surfaceRef = useRef<{ width: number; height: number }>({ width: DEFAULT_WORLD_BOUNDS.width, height: DEFAULT_WORLD_BOUNDS.height });
  const boxElRef = useRef<HTMLDivElement | null>(null);
  const ringHostRef = useRef<HTMLDivElement | null>(null);
  const visualDegRef = useRef(0);
  const subQuarterDegRef = useRef(0);
  const dragScaleRef = useRef(1);

  const setIllegalOnce = useCallback((msg: string) => {
    if (illegalErrorRef.current !== msg) {
      illegalErrorRef.current = msg;
      setIllegalError(msg);
    }
  }, []);

  const measureSurface = useCallback(() => {
    const r = worldRef.current?.getBoundingClientRect() ?? canvasRef.current?.getBoundingClientRect();
    if (r && r.width > 0 && r.height > 0) {
      surfaceRef.current = { width: r.width, height: r.height };
    }
    return surfaceRef.current;
  }, [worldRef, canvasRef]);

  const paintBox = useCallback((pos: PlacementPoint, box: PlacementBox) => {
    applyBoxDomGpu(boxElRef.current, pos, box, surfaceRef.current, dragScaleRef.current, subQuarterDegRef.current);
  }, []);

  useIsoLayoutEffect(() => {
    if (!active) {
      setRingVisible(false);
      setDraggingUi(false);
      setIllegalOnce("");
      visualDegRef.current = 0;
      subQuarterDegRef.current = 0;
      dragScaleRef.current = 1;
      if (boxElRef.current) {
        gsap.killTweensOf(boxElRef.current);
        boxElRef.current.dataset.rotationDeg = "0";
      }
      ctrlRef.current?.dispose();
      ctrlRef.current = null;
      return;
    }

    measureSurface();
    const live = readLiveBox(canvasRef.current);
    lastValidRef.current = live.pos;
    boxRef.current = live.box;
    visualDegRef.current = 0;
    subQuarterDegRef.current = 0;
    dragScaleRef.current = 1;
    if (boxElRef.current) boxElRef.current.dataset.rotationDeg = "0";
    paintBox(live.pos, live.box);

    const onResize = () => {
      measureSurface();
      paintBox(lastValidRef.current, boxRef.current);
    };
    window.addEventListener("resize", onResize);

    const ctrl = createPlacementController({ initial: live.pos, box: live.box, bounds: DEFAULT_WORLD_BOUNDS });
    ctrlRef.current = ctrl;
    const unsub = ctrl.subscribe((s) => {
      setRingVisible(s.ringVisible);
      setDraggingUi(s.dragging);
    });
    ctrl.markLanded(live.pos.x, live.pos.y, live.box);

    if (env.testHooksEnabled && typeof window !== "undefined") {
      window.__skbMovePlacement = (x: number, y: number) => {
        measureSurface();
        const currentBox = readLiveBox(canvasRef.current).box;
        if (gameRef.current?.setPlacement(x, y)) {
          lastValidRef.current = { x, y };
          boxRef.current = currentBox;
          ctrl.setResolvedPosition(x, y);
          paintBox({ x, y }, currentBox);
          setIllegalOnce("");
        } else {
          setIllegalOnce(WORLD_COPY.placement.illegalPlacement);
        }
      };
    }

    return () => {
      window.removeEventListener("resize", onResize);
      unsub();
      ctrl.dispose();
      if (ctrlRef.current === ctrl) ctrlRef.current = null;
    };
  }, [active, canvasRef, gameRef, measureSurface, paintBox, setIllegalOnce]);

  const tryMoveRuntime = useCallback(
    (target: PlacementPoint) => {
      const game = gameRef.current;
      const commit = (p: PlacementPoint) => {
        lastValidRef.current = p;
        ctrlRef.current?.setResolvedPosition(p.x, p.y);
        paintBox(p, boxRef.current);
      };
      if (!game) {
        commit(target);
        return;
      }
      const prev = lastValidRef.current;
      if (game.setPlacement(target.x, target.y)) {
        commit(target);
        setIllegalOnce("");
      } else if (game.setPlacement(target.x, prev.y)) {
        commit({ x: target.x, y: prev.y });
      } else if (game.setPlacement(prev.x, target.y)) {
        commit({ x: prev.x, y: target.y });
      }
    },
    [gameRef, paintBox, setIllegalOnce],
  );

  useDragRelative({
    enabled: active,
    threshold: PLACEMENT_DRAG_START_PX,
    ignore: "[data-nui-off],button,a,.thumb-confirm",
    onStart: () => {
      measureSurface();
      const live = readLiveBox(canvasRef.current);
      lastValidRef.current = live.pos;
      boxRef.current = live.box;
      dragScaleRef.current = 1.04;
      setIllegalOnce("");
      paintBox(live.pos, live.box);
      ctrlRef.current?.beginDrag(live.pos.x, live.pos.y, live.box);
    },
    onMove: (screenDx, screenDy) => {
      const delta = screenDeltaToWorldDelta(screenDx, screenDy, surfaceRef.current, DEFAULT_WORLD_BOUNDS);
      const next = ctrlRef.current?.moveByDelta(delta.dx, delta.dy);
      if (next) tryMoveRuntime(next);
    },
    onEnd: () => {
      dragScaleRef.current = 1;
      paintBox(lastValidRef.current, boxRef.current);
      ctrlRef.current?.endDrag();
    },
  });

  const handleRotate = useCallback(
    (dir: TurnDirection, stepDeg: 15 | 90 = 90) => {
      if (!active || ctrlRef.current?.getState().dragging) return;
      measureSurface();
      const boxEl = boxElRef.current;
      const nextSub = stepDeg === 90 ? 0 : subQuarterDegRef.current + dir * ROTATE_STEP_DEG;
      const crossedQuarter = stepDeg === 90 || nextSub >= 90 || nextSub <= -90;
      if (crossedQuarter && !gameRef.current?.rotate(dir)) {
        setIllegalOnce(WORLD_COPY.placement.illegalPlacement);
        return;
      }
      if (crossedQuarter) {
        const live = readLiveBox(canvasRef.current);
        lastValidRef.current = live.pos;
        boxRef.current = live.box;
      }
      const wrappedSub = stepDeg === 90 ? 0 : nextSub >= 90 ? nextSub - 90 : nextSub <= -90 ? nextSub + 90 : nextSub;
      subQuarterDegRef.current = wrappedSub;
      visualDegRef.current = (visualDegRef.current + dir * stepDeg + 360) % 360;
      if (boxEl) {
        boxEl.dataset.rotationDeg = String(visualDegRef.current);
        const startRot = crossedQuarter ? wrappedSub - dir * stepDeg : wrappedSub;
        const animObj = { rot: startRot };
        if (prefersReducedMotion() || startRot === wrappedSub) {
          paintBox(lastValidRef.current, boxRef.current);
        } else {
          gsap.to(animObj, {
            rot: wrappedSub,
            duration: 0.2,
            ease: "back.out(2)",
            onUpdate: () => {
              applyBoxDomGpu(boxElRef.current, lastValidRef.current, boxRef.current, surfaceRef.current, dragScaleRef.current, animObj.rot);
            },
          });
        }
      }
      setIllegalOnce("");
      ctrlRef.current?.notifyRotated(lastValidRef.current, boxRef.current);
    },
    [active, canvasRef, gameRef, measureSurface, paintBox, setIllegalOnce],
  );

  useEffect(() => {
    if (!active || typeof window === "undefined") return;
    const onKeyDown = (e: KeyboardEvent) => {
      const t = e.target;
      if (t instanceof Element && t.closest("input,textarea,select,[contenteditable]")) return;
      if (e.key === "r" || e.key === "R") handleRotate(e.shiftKey ? -1 : 1, ROTATE_STEP_DEG);
    };
    const worldEl = worldRef.current;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      handleRotate(e.deltaY > 0 ? 1 : -1, ROTATE_STEP_DEG);
    };
    window.addEventListener("keydown", onKeyDown);
    worldEl?.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      worldEl?.removeEventListener("wheel", onWheel);
    };
  }, [active, handleRotate, worldRef]);

  const handleCommit = useCallback(() => {
    const live = readLiveBox(canvasRef.current);
    if (!(gameRef.current?.commitPlacementAt(live.pos.x, live.pos.y) ?? false)) {
      setIllegalOnce(WORLD_COPY.placement.illegalPlacement);
      ctrlRef.current?.markLanded(live.pos.x, live.pos.y, live.box);
    }
  }, [canvasRef, gameRef, setIllegalOnce]);

  const getObjectAnchorRect = useCallback(
    () => elementRect(boxElRef.current) ?? elementRect(canvasRef.current),
    [canvasRef],
  );
  usePinnedRingPosition(ringHostRef, {
    enabled: active && ringVisible,
    side: "side",
    getAnchorRect: getObjectAnchorRect,
    bubbleRef,
    anchorIsBubble: false,
  });

  if (!active) return null;

  const overlays = (
    <>
      <div className="r83-world-actions" data-nui-off="true">
        <button type="button" className="nb-btn" data-testid="r83-place-exit" aria-label={WORLD_COPY.gameplay.exitAriaLabel} onClick={onExit}>{WORLD_COPY.gameplay.exitLabel}</button>
        <button type="button" className="nb-btn" data-testid="r83-place-rotate" onClick={() => handleRotate(1)}>{WORLD_COPY.gameplay.rotateLabel}</button>
        <button type="button" className="nb-btn" data-testid="r83-place-redraw" onClick={onRedraw}>{WORLD_COPY.gameplay.redrawLabel}</button>
      </div>
      {illegalError ? <div className="k-chip bad r83-place-error" role="status" data-testid="r83-place-error">{illegalError}</div> : null}
      {ringVisible ? (
        <div ref={ringHostRef} className="r83-ring-pinned" data-testid="r83-place-ring-host">
          <NuiRing label={WORLD_COPY.placement.placeRingLabel} ctaIcon="pin" holdMs={PLACE_RING_HOLD_MS} mode="any" testId="r83-place-ring" onFire={handleCommit} />
        </div>
      ) : null}
      <div className="r83-hint top tr" role="note" data-testid="r83-place-hint" style={{ opacity: 1 }}>{isPureMouse ? "Seret gambar untuk memindah · Putar pakai scroll atau tombol Putar" : WORLD_COPY.placement.hint}</div>
    </>
  );

  return (
    <>
      <div className="actors" aria-hidden="true">
        <div ref={boxElRef} className={`r83-place-box obj fresh${draggingUi ? " sel" : ""}${illegalError ? " bad" : ""}`} data-testid="r83-placement-box" />
      </div>
      {overlayHost ? createPortal(overlays, overlayHost) : overlays}
    </>
  );
}
