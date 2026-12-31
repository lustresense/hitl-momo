"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { env } from "@/src/config/env";
import { WORLD_COPY } from "@/src/domain/copy/world";
import { useControlMode } from "@/src/features/shared/control-mode";
import type { GameController } from "@/src/game/game-controller";
import type { CreationStore } from "@/src/game/creation-store";
import { footprintOf, type TurnDirection } from "@/src/game/runtime/creations";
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
const PLACEMENT_HINT_CAM = "Cubit lalu geser = pindah · tahan diam = Taruh di sini";
const HOVER_MARGIN_PX = 28;
interface HoverCandidate {
  readonly id: string;
  readonly label: string;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly kind: "pending" | "committed";
}
export interface PlacementProps {
  readonly active: boolean;
  readonly canvasRef: RefObject<HTMLCanvasElement | null>;
  readonly worldRef: RefObject<HTMLDivElement | null>;
  readonly overlayHost?: HTMLElement | null;
  readonly gameRef: RefObject<GameController | null>;
  readonly bubbleRef: RefObject<SpeechBubbleHandle | null>;
  readonly creations?: CreationStore;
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
export function Placement({ active, canvasRef, worldRef, overlayHost, gameRef, bubbleRef, creations, onExit, onRedraw }: PlacementProps) {
  const nui = useOptionalNui();
  const camGestureUi = useControlMode() === "cam";
  const isPureMouse = !nui?.getStatus().handAttached && !nui?.getStatus().simOn;
  const [ringVisible, setRingVisible] = useState(false);
  const [draggingUi, setDraggingUi] = useState(false);
  const [illegalError, setIllegalError] = useState("");
  const [hover, setHover] = useState<HoverCandidate | null>(null);
  const illegalErrorRef = useRef("");
  const hoverRef = useRef<HoverCandidate | null>(null);
  const hoverKeyRef = useRef("");
  const draggingRef = useRef(false);
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const ctrlRef = useRef<PlacementController | null>(null);
  const lastValidRef = useRef<PlacementPoint>({ x: 360, y: 200 });
  const boxRef = useRef<PlacementBox>({ w: 80, h: 20 });
  const surfaceRef = useRef<{ width: number; height: number }>({ width: DEFAULT_WORLD_BOUNDS.width, height: DEFAULT_WORLD_BOUNDS.height });
  const boxElRef = useRef<HTMLDivElement | null>(null);
  const ringHostRef = useRef<HTMLDivElement | null>(null);
  const visualDegRef = useRef(0);
  const subQuarterDegRef = useRef(0);
  const dragScaleRef = useRef(1);
  const rotTweenRef = useRef<gsap.core.Tween | null>(null);

  const setIllegalOnce = useCallback((msg: string) => {
    if (illegalErrorRef.current !== msg) {
      illegalErrorRef.current = msg;
      setIllegalError(msg);
    }
  }, []);

  const clearHover = useCallback(() => {
    hoverRef.current = null;
    if (hoverKeyRef.current !== "") {
      hoverKeyRef.current = "";
      setHover(null);
    }
  }, []);
  const findHoverCandidate = useCallback((clientX: number, clientY: number): HoverCandidate | null => {
    const canvas = canvasRef.current;
    const worldEl = worldRef.current;
    let rect = worldEl?.getBoundingClientRect() ?? null;
    if (!rect || rect.width <= 0 || rect.height <= 0) {
      const cr = canvas?.getBoundingClientRect() ?? null;
      rect = cr && cr.width > 0 && cr.height > 0 ? cr : null;
    }
    const width = rect ? rect.width : surfaceRef.current.width;
    const height = rect ? rect.height : surfaceRef.current.height;
    if (!(width > 0) || !(height > 0)) return null;
    const left = rect ? rect.left : 0;
    const top = rect ? rect.top : 0;
    const sx = width / DEFAULT_WORLD_BOUNDS.width;
    const sy = height / DEFAULT_WORLD_BOUNDS.height;
    const pendingId = canvas?.dataset.objectId ?? "";
    const live = readLiveBox(canvas);
    let best: HoverCandidate | null = null;
    let bestDist = Infinity;
    const consider = (candidate: HoverCandidate) => {
      const l = left + candidate.x * sx;
      const t = top + candidate.y * sy;
      const r = l + candidate.w * sx;
      const b = t + candidate.h * sy;
      const dx = clientX < l ? l - clientX : clientX > r ? clientX - r : 0;
      const dy = clientY < t ? t - clientY : clientY > b ? clientY - b : 0;
      if (dx > HOVER_MARGIN_PX || dy > HOVER_MARGIN_PX) return;
      const dist = Math.hypot(dx, dy);
      if (dist < bestDist) {
        bestDist = dist;
        best = candidate;
      }
    };
    consider({ id: pendingId || "__pending__", label: "", x: live.pos.x, y: live.pos.y, w: live.box.w, h: live.box.h, kind: "pending" });
    if (creations) {
      for (const item of creations.snapshot()) {
        if (item.id === pendingId) continue;
        const box = footprintOf(item);
        consider({ id: item.id, label: item.label, x: box.x, y: box.y, w: box.w, h: box.h, kind: "committed" });
      }
    }
    return best;
  }, [canvasRef, creations, worldRef]);
  const updateHover = useCallback((clientX: number, clientY: number) => {
    if (draggingRef.current) return;
    const next = findHoverCandidate(clientX, clientY);
    const key = next ? `${next.kind}|${next.id}|${next.x}|${next.y}|${next.w}|${next.h}` : "";
    if (key === hoverKeyRef.current) return;
    hoverKeyRef.current = key;
    hoverRef.current = next;
    setHover(next);
  }, [findHoverCandidate]);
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
      draggingRef.current = false;
      pointerRef.current = null;
      hoverRef.current = null;
      hoverKeyRef.current = "";
      setHover(null);
      rotTweenRef.current?.kill();
      rotTweenRef.current = null;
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
      rotTweenRef.current?.kill();
      rotTweenRef.current = null;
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
      draggingRef.current = true;
      let target = hoverRef.current;
      if ((!target || target.kind !== "committed") && pointerRef.current) {
        const near = findHoverCandidate(pointerRef.current.x, pointerRef.current.y);
        if (near?.kind === "committed") target = near;
      }
      if (target?.kind === "committed") {
        const pendingId = canvasRef.current?.dataset.objectId ?? "";
        if (target.id !== pendingId && (gameRef.current?.selectCreation?.(target.id) ?? false)) {
          const ds = canvasRef.current?.dataset;
          if (ds && ds.objectId !== target.id) {
            ds.objectId = target.id;
            ds.objectX = String(target.x);
            ds.objectY = String(target.y);
            ds.objectWidth = String(target.w);
            ds.objectHeight = String(target.h);
          }
          clearHover();
        }
      }
      clearHover();
      rotTweenRef.current?.kill();
      rotTweenRef.current = null;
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
      draggingRef.current = false;
    },
  });
  useEffect(() => {
    if (!active || typeof window === "undefined") return;
    const onPointerMove = (e: Event) => {
      const me = e as MouseEvent;
      pointerRef.current = { x: me.clientX, y: me.clientY };
      updateHover(me.clientX, me.clientY);
    };
    const onLeave = () => {
      pointerRef.current = null;
      clearHover();
    };
    const unsubFrame = nui?.subscribeFrame((frame) => {
      if (!frame.inFrame) {
        pointerRef.current = null;
        clearHover();
        return;
      }
      const prev = pointerRef.current;
      pointerRef.current = { x: frame.x, y: frame.y };
      if (prev && prev.x === frame.x && prev.y === frame.y) return;
      updateHover(frame.x, frame.y);
    });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("mousemove", onPointerMove, { passive: true });
    window.addEventListener("blur", onLeave);
    window.addEventListener("pointerleave", onLeave);
    document.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("mousemove", onPointerMove);
      window.removeEventListener("blur", onLeave);
      window.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("mouseleave", onLeave);
      unsubFrame?.();
      clearHover();
    };
  }, [active, clearHover, nui, updateHover]);

  const handleRotate = useCallback(
    (dir: TurnDirection, stepDeg: 15 | 90 = 90) => {
      if (!active || ctrlRef.current?.getState().dragging) return;
      rotTweenRef.current?.kill();
      rotTweenRef.current = null;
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
          const tween = gsap.to(animObj, {
            rot: wrappedSub,
            duration: 0.2,
            ease: "back.out(2)",
            onUpdate: () => {
              applyBoxDomGpu(boxElRef.current, lastValidRef.current, boxRef.current, surfaceRef.current, dragScaleRef.current, animObj.rot);
            },
            onComplete: () => {
              if (rotTweenRef.current === tween) rotTweenRef.current = null;
            },
          });
          rotTweenRef.current = tween;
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
      {!camGestureUi ? (
        <div className="r83-world-actions" data-nui-off="true">
          <button type="button" className="nb-btn" data-testid="r83-place-exit" aria-label={WORLD_COPY.gameplay.exitAriaLabel} onClick={onExit}>{WORLD_COPY.gameplay.exitLabel}</button>
          <button type="button" className="nb-btn" data-testid="r83-place-rotate" onClick={() => handleRotate(1)}>{WORLD_COPY.gameplay.rotateLabel}</button>
          <button type="button" className="nb-btn" data-testid="r83-place-redraw" onClick={onRedraw}>{WORLD_COPY.gameplay.redrawLabel}</button>
        </div>
      ) : null}
      {illegalError ? <div className="k-chip bad r83-place-error" role="status" data-testid="r83-place-error">{illegalError}</div> : null}
      {ringVisible ? (
        <div ref={ringHostRef} className="r83-ring-pinned" data-testid="r83-place-ring-host">
          <NuiRing label={WORLD_COPY.placement.placeRingLabel} ctaIcon="pin" holdMs={PLACE_RING_HOLD_MS} mode="any" testId="r83-place-ring" onFire={handleCommit} />
        </div>
      ) : null}
      <div className="r83-hint top tr" role="note" data-testid="r83-place-hint" style={{ opacity: 1 }}>{camGestureUi ? PLACEMENT_HINT_CAM : isPureMouse ? "Seret gambar untuk memindah · Putar pakai scroll atau tombol Putar" : WORLD_COPY.placement.hint}</div>
    </>
  );

  const pendingId = canvasRef.current?.dataset.objectId ?? "";
  const hoveredPending = hover?.kind === "pending";
  const hoveredCommitted = hover && hover.kind === "committed" && !draggingUi && hover.id !== pendingId ? hover : null;
  return (
    <>
      <div className="actors r83-place-actors" aria-hidden="true">
        {hoveredCommitted ? (
          <div
            key={`${hoveredCommitted.id}|${hoveredCommitted.x}|${hoveredCommitted.y}|${hoveredCommitted.w}|${hoveredCommitted.h}`}
            className="r83-place-hover"
            data-testid="r83-place-hover"
            data-object-id={hoveredCommitted.id}
            style={{
              left: `${(hoveredCommitted.x / DEFAULT_WORLD_BOUNDS.width) * 100}%`,
              top: `${(hoveredCommitted.y / DEFAULT_WORLD_BOUNDS.height) * 100}%`,
              width: `${(hoveredCommitted.w / DEFAULT_WORLD_BOUNDS.width) * 100}%`,
              height: `${(hoveredCommitted.h / DEFAULT_WORLD_BOUNDS.height) * 100}%`,
            }}
          >
            <span className="r83-place-hover__label r83-vec-label" data-testid="r83-place-hover-label">{hoveredCommitted.label}</span>
          </div>
        ) : null}
        <div ref={boxElRef} className={`r83-place-box obj fresh${draggingUi || hoveredPending ? " sel" : ""}${illegalError ? " bad" : ""}`} data-testid="r83-placement-box" />
      </div>
      {overlayHost ? createPortal(overlays, overlayHost) : overlays}
    </>
  );
}
