"use client";

import { useEffect, useMemo, useRef } from "react";
import type { DragRelative } from "../core";
import { DRAG_START_PX } from "../core/constants";
import { useNui } from "./NuiProvider";

export interface UseDragRelativeOptions {
  enabled?: boolean;
  threshold?: number;
  ignore?: string;
  when?: () => boolean;
  onStart?: () => void;
  onMove?: (dx: number, dy: number) => void;
  onEnd?: () => void;
}

export interface UseDragRelativeHandle {
  dragging(): boolean;
}

/**
 * Hook wrapper tarik relatif (aturan C, ambang default 12 px). Nol state per frame.
 * Mendukung mode NUI kamera/sim DAN mode mouse/sentuh murni saat NUI non-aktif.
 */
export function useDragRelative(options: UseDragRelativeOptions = {}): UseDragRelativeHandle {
  const controller = useNui();
  const { enabled = true, threshold, ignore } = options;

  const onStartRef = useRef(options.onStart);
  onStartRef.current = options.onStart;
  const onMoveRef = useRef(options.onMove);
  onMoveRef.current = options.onMove;
  const onEndRef = useRef(options.onEnd);
  onEndRef.current = options.onEnd;
  const whenRef = useRef(options.when);
  whenRef.current = options.when;
  const dragRef = useRef<DragRelative | null>(null);
  const mouseDraggingRef = useRef(false);

  useEffect(() => {
    if (!enabled) return;
    const handle = controller.dragRelative({
      threshold,
      ignore,
      when: () => (whenRef.current ? whenRef.current() : true),
      onStart: () => onStartRef.current?.(),
      onMove: (dx, dy) => onMoveRef.current?.(dx, dy),
      onEnd: () => onEndRef.current?.(),
    });
    dragRef.current = handle;

    // Native mouse/touch fallback when pure mouse mode is active (!handAttached && !simOn)
    const effThreshold = threshold !== undefined && Number.isFinite(threshold) && threshold > 0 ? threshold : DRAG_START_PX;
    let grab: { id: number; x: number; y: number } | null = null;
    mouseDraggingRef.current = false;

    const isIgnored = (target: EventTarget | null): boolean => {
      if (!ignore || !(target instanceof Element)) return false;
      return Boolean(target.closest(ignore));
    };

    const isPureMouseMode = (): boolean => {
      const st = controller.getStatus();
      return !st.handAttached && !st.simOn;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!isPureMouseMode()) return;
      if (e.button !== 0) return;
      if (whenRef.current && !whenRef.current()) return;
      if (isIgnored(e.target)) return;
      grab = { id: e.pointerId, x: e.clientX, y: e.clientY };
      mouseDraggingRef.current = false;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!grab || e.pointerId !== grab.id) return;
      if (!isPureMouseMode()) {
        if (mouseDraggingRef.current) {
          mouseDraggingRef.current = false;
          onEndRef.current?.();
        }
        grab = null;
        return;
      }
      const dx = e.clientX - grab.x;
      const dy = e.clientY - grab.y;
      if (!mouseDraggingRef.current) {
        if (Math.hypot(dx, dy) < effThreshold) return;
        mouseDraggingRef.current = true;
        onStartRef.current?.();
      }
      onMoveRef.current?.(dx, dy);
    };

    const endMouseDrag = (e: PointerEvent) => {
      if (!grab || e.pointerId !== grab.id) return;
      grab = null;
      if (!mouseDraggingRef.current) return;
      mouseDraggingRef.current = false;
      onEndRef.current?.();
    };

    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", endMouseDrag);
    window.addEventListener("pointercancel", endMouseDrag);

    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", endMouseDrag);
      window.removeEventListener("pointercancel", endMouseDrag);
      if (mouseDraggingRef.current) {
        mouseDraggingRef.current = false;
        onEndRef.current?.();
      }
      handle.destroy();
      if (dragRef.current === handle) dragRef.current = null;
    };
  }, [controller, enabled, threshold, ignore]);

  return useMemo<UseDragRelativeHandle>(
    () => ({
      dragging: () => (dragRef.current?.dragging() ?? false) || mouseDraggingRef.current,
    }),
    [],
  );
}
