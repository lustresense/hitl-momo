"use client";

import { useEffect, useRef, type RefObject } from "react";
import { createPortal } from "react-dom";
import { OwnerIcon } from "@/src/components/ui/owner-icons";
import {
  CHROME_SELECTOR,
  CURSOR_PENCIL_OFFSET_X,
  CURSOR_PENCIL_OFFSET_Y,
  CURSOR_PENCIL_SIZE_PX,
  ERASER_DIAMETER_PX,
  ERASER_RADIUS_PX,
  ERASER_STROKE_PX,
} from "../core/constants";
import { resolveToolbarSnap } from "../core/toolbar-snap";
import { detectCursorSurface, isPointInCamPip, type CursorSurfaceKind } from "./cursor-surface";
import { useNui, useNuiStatus } from "./NuiProvider";

/** PLAN Lampiran A & hand.css:18-19 (angka bersumber dari core/constants.ts). */
export const CURSOR_PENCIL_OFFSET = { x: CURSOR_PENCIL_OFFSET_X, y: CURSOR_PENCIL_OFFSET_Y } as const;
const HAND_ICON_SIZE_PX = 30;
const SURFACE_MOVE_STEP_PX = 4;
const ERASER_HALF_PX = ERASER_RADIUS_PX;
const ERASER_BORDER_PX = ERASER_STROKE_PX;
const FROZEN_COLOR = "#9a968c";
const FROZEN_OPACITY = "0.55";
const INK_COLOR = "var(--nb-ink, #1d1d1b)";

export type CanvasToolKind = "pencil" | "eraser";

export interface CanvasCursorProps {
  tool?: CanvasToolKind;
  /** Bila diberikan, pensil/hapus tampil saat di atas kertas; di luar kertas tampil kursor tangan mirror cam. */
  paperRef?: RefObject<HTMLElement | null>;
  testId?: string;
  /**
   * Global hand cursor: ikon tangan mirror seperti `PipHand` di kamera pada semua layar
   * non-kanvas. Langsung hilang (`display: none`) saat tangan tidak terdeteksi.
   */
  global?: boolean;
}

function isOverChrome(x: number, y: number): boolean {
  if (typeof document === "undefined" || typeof document.elementFromPoint !== "function") return false;
  const el = document.elementFromPoint(x, y);
  return el !== null && el.closest(CHROME_SELECTOR) !== null;
}

const NON_PAPER_SELECTOR =
  ".nui-target, button, .nb-toolbar, .draw-tools, .tut-tools, .drawing-corner, .mission-pop, .r83-bubble, .r83-guess-ring-host, #cam-pip";

function isOverPaper(x: number, y: number, paper: HTMLElement | null): boolean {
  if (isPointInCamPip(x, y)) return false;
  if (resolveToolbarSnap(x, y) !== null) return false;
  if (typeof document === "undefined" || typeof document.elementFromPoint !== "function") {
    return paper !== null;
  }
  const el = document.elementFromPoint(x, y);
  if (!el) return false;
  if (el.closest(NON_PAPER_SELECTOR)) return false;
  if (paper) return paper.contains(el);
  return el.closest(".sk-wrap") !== null;
}

/**
 * Kursor NUI R8.3 (global non-kanvas maupun mode kanvas):
 * - Di luar kertas / non-kanvas: ikon tangan (`gesture-open` / `gesture-pinch`) selaras cermin cam.
 * - Di atas kertas mode kanvas: ikon pensil / penghapus.
 * - Bila tangan tidak ada di frame (bukan di cam): sembunyi penuh (`display: none`), tidak pernah diam di tengah.
 */
export function CanvasCursor({ tool = "pencil", paperRef, testId = "r83-canvas-cursor", global = false }: CanvasCursorProps) {
  const controller = useNui();
  const status = useNuiStatus();

  const rootRef = useRef<HTMLDivElement | null>(null);
  const handRef = useRef<HTMLSpanElement | null>(null);
  const handOpenRef = useRef<HTMLSpanElement | null>(null);
  const handPinchRef = useRef<HTMLSpanElement | null>(null);
  const pencilRef = useRef<HTMLSpanElement | null>(null);
  const eraserRef = useRef<HTMLSpanElement | null>(null);
  const hoveredTargetRef = useRef<HTMLElement | null>(null);
  const lastSurfacePosRef = useRef<{ x: number; y: number } | null>(null);
  const lastSurfaceRef = useRef<CursorSurfaceKind>("light");
  const prevSnapSlotRef = useRef<number | null>(null);
  const toolRef = useRef<CanvasToolKind>(tool);
  toolRef.current = tool;

  const active = global
    ? !status.canvasMode && (status.activeSource === "hand" || status.ownerActive)
    : status.canvasMode && (status.simOn || status.activeSource === "hand" || status.ownerActive);

  useEffect(() => {
    if (!active) return;
    const clearHoveredTarget = () => {
      hoveredTargetRef.current?.classList.remove("nui-point-hover");
      hoveredTargetRef.current = null;
    };
    const syncHandIcon = (pinched: boolean) => {
      if (handOpenRef.current) handOpenRef.current.style.display = pinched ? "none" : "block";
      if (handPinchRef.current) handPinchRef.current.style.display = pinched ? "block" : "none";
    };
    const syncSurface = (root: HTMLDivElement, sx: number, sy: number) => {
      const prevPos = lastSurfacePosRef.current;
      if (
        prevPos &&
        Math.abs(sx - prevPos.x) < SURFACE_MOVE_STEP_PX &&
        Math.abs(sy - prevPos.y) < SURFACE_MOVE_STEP_PX
      ) {
        return;
      }
      lastSurfacePosRef.current = { x: sx, y: sy };
      const next = detectCursorSurface(sx, sy);
      if (next !== lastSurfaceRef.current || !root.dataset.surface) {
        lastSurfaceRef.current = next;
        root.dataset.surface = next;
      }
    };
    const hideCursor = (root: HTMLDivElement) => {
      clearHoveredTarget();
      prevSnapSlotRef.current = null;
      lastSurfacePosRef.current = null;
      root.style.display = "none";
      root.classList.remove("is-pinch", "is-lost");
      delete root.dataset.frozen;
      delete root.dataset.surface;
      delete root.dataset.toolbarSnap;
    };
    const applyFrame = (frame: ReturnType<typeof controller.getFrame>) => {
      const root = rootRef.current;
      if (!root) return;
      const paper = paperRef?.current ?? null;
      const drawingHandNib =
        frame.source === "hand" && toolRef.current === "pencil" && frame.pinch ? frame.nib : null;
      let cx = frame.x;
      let cy = frame.y;
      let over = false;
      const pinched = frame.down || frame.pinch;
      const lost = frame.frozen;

      if (global) {
        if (!frame.inFrame || frame.source !== "hand" || !frame.ownerActive) {
          hideCursor(root);
          return;
        }
        root.style.display = "block";
        root.style.transform = `translate(${cx}px, ${cy}px)`;
        root.classList.toggle("is-pinch", pinched);
        root.classList.toggle("is-lost", lost);
        if (lost) root.dataset.frozen = "true";
        else delete root.dataset.frozen;
        syncSurface(root, cx, cy);
        if (handRef.current) handRef.current.style.display = "block";
        syncHandIcon(pinched);
        return;
      }

      const missingHand = frame.source === "hand" && !frame.ownerActive;
      const canSnap = frame.inFrame && !missingHand && (!pinched || prevSnapSlotRef.current !== null);
      const snap = canSnap ? resolveToolbarSnap(cx, cy, prevSnapSlotRef.current) : null;

      if (frame.inFrame && !missingHand) {
        if (snap) {
          prevSnapSlotRef.current = snap.slotIndex;
          cx = snap.snapPoint.x;
          cy = snap.snapPoint.y;
          over = false;
        } else {
          prevSnapSlotRef.current = null;
          if (drawingHandNib !== null && isOverPaper(drawingHandNib.x, drawingHandNib.y, paper)) {
            cx = drawingHandNib.x;
            cy = drawingHandNib.y;
            over = true;
          } else {
            over = isOverPaper(cx, cy, paper);
          }
        }
      } else {
        prevSnapSlotRef.current = null;
      }
      if (!frame.inFrame || missingHand || (!snap && frame.source !== "hand" && isOverChrome(cx, cy))) {
        hideCursor(root);
        return;
      }

      root.style.display = "block";
      root.style.transform = `translate(${cx}px, ${cy}px)`;
      root.classList.toggle("is-pinch", pinched);
      root.classList.toggle("is-lost", lost);
      if (lost) root.dataset.frozen = "true";
      else delete root.dataset.frozen;
      if (snap) root.dataset.toolbarSnap = String(snap.slotIndex);
      else delete root.dataset.toolbarSnap;

      if (over) {
        clearHoveredTarget();
      } else if (snap) {
        const el = snap.buttonEl;
        if (el !== hoveredTargetRef.current) {
          hoveredTargetRef.current?.classList.remove("nui-point-hover");
          el.classList.add("nui-point-hover");
          hoveredTargetRef.current = el;
        }
      } else if (typeof document !== "undefined" && typeof document.elementFromPoint === "function") {
        const el = document.elementFromPoint(cx, cy)?.closest<HTMLElement>('.nui-target[data-nui="D"]') ?? null;
        if (el !== hoveredTargetRef.current) {
          hoveredTargetRef.current?.classList.remove("nui-point-hover");
          el?.classList.add("nui-point-hover");
          hoveredTargetRef.current = el;
        }
      } else {
        clearHoveredTarget();
      }

      const isEraser = toolRef.current === "eraser";
      if (handRef.current) handRef.current.style.display = over ? "none" : "block";
      if (!over) {
        syncSurface(root, cx, cy);
        syncHandIcon(pinched);
      } else {
        delete root.dataset.surface;
      }
      if (pencilRef.current) {
        pencilRef.current.style.display = over && !isEraser ? "block" : "none";
        pencilRef.current.style.color = lost ? FROZEN_COLOR : INK_COLOR;
        pencilRef.current.style.opacity = lost ? FROZEN_OPACITY : "1";
      }
      if (eraserRef.current) {
        eraserRef.current.style.display = over && isEraser ? "grid" : "none";
        eraserRef.current.style.borderStyle = pinched ? "solid" : "dashed";
        eraserRef.current.style.borderColor = lost
          ? FROZEN_COLOR
          : pinched
            ? "var(--nb-orange, #ef7a37)"
            : INK_COLOR;
        eraserRef.current.style.color = lost ? FROZEN_COLOR : INK_COLOR;
        eraserRef.current.style.opacity = lost ? FROZEN_OPACITY : "1";
      }
    };
    const unsub = controller.subscribeFrame(applyFrame);
    applyFrame(controller.getFrame());
    return () => {
      unsub();
      clearHoveredTarget();
    };
  }, [active, controller, paperRef, global]);

  if (!active) return null;

  const cursorNode = (
    <div
      ref={rootRef}
      id="hand-cursor"
      data-global={global ? "true" : undefined}
      aria-hidden="true"
      data-testid={testId}
      style={{
        position: "fixed",
        left: 0,
        top: 0,
        width: 0,
        height: 0,
        zIndex: 10000,
        pointerEvents: "none",
        display: "none",
      }}
    >
      <span ref={handRef} className="hc-ring">
        <span ref={handOpenRef} className="hc-hand" style={{ display: "block" }}>
          <OwnerIcon name="gesture-open" size={HAND_ICON_SIZE_PX} />
        </span>
        <span ref={handPinchRef} className="hc-hand" style={{ display: "none" }}>
          <OwnerIcon name="gesture-pinch" size={HAND_ICON_SIZE_PX} />
        </span>
      </span>
      <span
        ref={pencilRef}
        className="r83-cursor-pencil"
        style={{
          display: "none",
          position: "absolute",
          left: `${CURSOR_PENCIL_OFFSET.x}px`,
          top: `${CURSOR_PENCIL_OFFSET.y}px`,
          width: `${CURSOR_PENCIL_SIZE_PX}px`,
          height: `${CURSOR_PENCIL_SIZE_PX}px`,
          color: "var(--nb-ink, #1d1d1b)",
        }}
      >
        <OwnerIcon name="pencil-fine" size={CURSOR_PENCIL_SIZE_PX} />
      </span>
      <span
        ref={eraserRef}
        className="r83-cursor-eraser"
        style={{
          display: "none",
          placeItems: "center",
          position: "absolute",
          left: `-${ERASER_HALF_PX}px`,
          top: `-${ERASER_HALF_PX}px`,
          width: `${ERASER_DIAMETER_PX}px`,
          height: `${ERASER_DIAMETER_PX}px`,
          boxSizing: "border-box",
          borderRadius: "50%",
          borderWidth: `${ERASER_BORDER_PX}px`,
          borderStyle: "dashed",
          borderColor: "var(--nb-ink, #1d1d1b)",
          background: "color-mix(in srgb, var(--nb-paper, #fffaf0) 45%, transparent)",
          color: "var(--nb-ink, #1d1d1b)",
        }}
      >
        <OwnerIcon name="tool-eraser" size={28} />
      </span>
    </div>
  );

  if (typeof document !== "undefined") {
    const portalHost = document.querySelector('[data-ui="style-2"]') ?? document.body;
    if (portalHost) return createPortal(cursorNode, portalHost);
  }
  return cursorNode;
}
