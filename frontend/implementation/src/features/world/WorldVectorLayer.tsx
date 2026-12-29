"use client";

import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import {
  ThinmanRig,
  createThinmanController,
  type ThinmanAction,
  type ThinmanController,
  type ThinmanDirection,
  type ThinmanVariant,
} from "@/src/components/thinman";
import type { WorldCreation } from "@/src/game/creation-store";
import type { CharacterKeyframeFrameId } from "@/src/game/character/character-runtime-bridge";
import { footprintOf } from "@/src/game/runtime/creations";
import { rasterizeCreationShape } from "@/src/game/runtime/shape-collider";
import type { WorldVisualSyncState } from "@/src/game/runtime/types";
import { generateSketchSvg } from "@/src/game/sketch-renderer";

const WORLD_W = 800;
const WORLD_H = 450;
const THINMAN_CANONICAL_H = 230;
/** Canonical Thinman visual height in 800x450 world units (matches WorldIntroOverlay ThinmanArt 1:1). */
const THINMAN_WORLD_H = 44;

const FACING_CLASSES = ["facing-front", "facing-left", "facing-right"] as const;

export function mapFrameToAction(
  frameId: CharacterKeyframeFrameId,
  prevAction: ThinmanAction | null,
): ThinmanAction {
  if (frameId.startsWith("WALK_")) return "walk";
  switch (frameId) {
    case "RISE":
    case "APEX":
      return "jump";
    case "FALL":
      return "fall";
    case "LAND":
      // Keep walking momentum across brief landing frames instead of snapping rigid
      return prevAction === "walk" || prevAction === "jump" ? "walk" : "idle";
    case "WIN":
      return "idle";
    default:
      return "idle";
  }
}

function buildCreationFillSvg(item: WorldCreation): string {
  if (!item.drawingInput?.strokes?.length) return "";
  const box = footprintOf(item);
  const { rects } = rasterizeCreationShape(item);
  if (!rects.length) return "";
  const opacity = item.behavior === "unresolved" || item.behavior === "neutral" ? 0.045 : 0.1;
  const shapes = rects
    .map(
      (r) =>
        `<rect x="${r.x.toFixed(1)}" y="${r.y.toFixed(1)}" width="${r.w.toFixed(1)}" height="${r.h.toFixed(1)}" fill="rgba(30,33,38,${opacity})" />`,
    )
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${box.w} ${box.h}" preserveAspectRatio="none" aria-hidden="true">${shapes}</svg>`;
}

interface CreationSvgData {
  readonly id: string;
  readonly boxW: number;
  readonly boxH: number;
  readonly rawW: number;
  readonly rawH: number;
  readonly angle: number;
  readonly opacity: number;
  readonly warning: boolean;
  readonly label: string;
  readonly inkSvg: string;
  readonly fillSvg: string;
}

function buildCreationSvgData(item: WorldCreation): CreationSvgData {
  const box = footprintOf(item);
  const inkSvg = generateSketchSvg(item.drawingInput, {
    width: item.w,
    height: item.h,
    behavior: item.behavior,
    label: item.label,
    pixelScale: 1,
    frame: "none",
  });
  return {
    id: item.id,
    boxW: box.w,
    boxH: box.h,
    rawW: item.w,
    rawH: item.h,
    angle: item.angle ?? 0,
    opacity: item.behavior === "unresolved" || item.behavior === "neutral" ? 0.48 : 1,
    warning: item.behavior === "danger",
    label: item.label,
    inkSvg,
    fillSvg: buildCreationFillSvg(item),
  };
}

function CreationVectorGraphic({ data, showLabel }: { readonly data: CreationSvgData; readonly showLabel: boolean }) {
  const sideways = data.angle === 90 || data.angle === 270;
  const innerStyle = sideways
    ? {
        width: `${(data.rawW / data.boxW) * 100}%`,
        height: `${(data.rawH / data.boxH) * 100}%`,
        left: "50%",
        top: "50%",
        transform: `translate(-50%, -50%) rotate(${data.angle}deg)`,
      }
    : data.angle === 180
      ? {
          width: "100%",
          height: "100%",
          left: "0",
          top: "0",
          transform: "rotate(180deg)",
        }
      : {
          width: "100%",
          height: "100%",
          left: "0",
          top: "0",
        };

  return (
    <>
      {data.fillSvg ? (
        <div
          className="r83-vec-creation__fill"
          dangerouslySetInnerHTML={{ __html: data.fillSvg }}
        />
      ) : null}
      <div
        className="r83-vec-creation__ink"
        style={{ ...innerStyle, opacity: data.opacity }}
        dangerouslySetInnerHTML={{ __html: data.inkSvg }}
      />
      {showLabel ? (
        <div className={`r83-vec-label${data.warning ? " is-warn" : ""}`}>
          {data.warning ? <span className="r83-vec-label__bang" aria-hidden="true">!</span> : null}
          <span>{data.label}</span>
        </div>
      ) : null}
    </>
  );
}

export interface WorldVectorLayerHandle {
  sync(state: WorldVisualSyncState): void;
}

export interface WorldVectorLayerProps {
  readonly thinmanVariant?: ThinmanVariant;
}

interface StructureSnapshot {
  readonly version: number;
  readonly pendingItem: WorldCreation | null;
  readonly pendingVisible: boolean;
  readonly committed: readonly WorldCreation[];
}

/**
 * Pure HTML/CSS Dual-Version ThinmanRig (Style 2.0) with live GSAP animation controller and
 * crisp vector student creations above the KAPLAY physics canvas.
 * Matches WorldIntroOverlay Thinman proportion 1:1 with 0 React re-renders per frame.
 */
export const WorldVectorLayer = forwardRef<WorldVectorLayerHandle, WorldVectorLayerProps>(
  function WorldVectorLayer({ thinmanVariant = "sketch" }, ref) {
    const hostRef = useRef<HTMLDivElement | null>(null);
    const thinmanElRef = useRef<HTMLDivElement | null>(null);
    const thinmanInnerRef = useRef<HTMLDivElement | null>(null);
    const thinmanRigElRef = useRef<HTMLElement | null>(null);
    const lastRigScaleRef = useRef<string>("");
    const thinmanCtrlRef = useRef<ThinmanController | null>(null);
    const pendingElRef = useRef<HTMLDivElement | null>(null);

    const hostSizeRef = useRef({ w: WORLD_W, h: WORLD_H });
    const lastActionRef = useRef<ThinmanAction | null>(null);
    const lastFacingRef = useRef<ThinmanDirection | null>(null);
    const idleHoldSinceRef = useRef<number>(0);
    const airHoldSinceRef = useRef<number>(0);
    const lastVersionRef = useRef(-1);
    const lastPendingVisibleRef = useRef<boolean | null>(null);
    const lastStateRef = useRef<WorldVisualSyncState | null>(null);

    const [structure, setStructure] = useState<StructureSnapshot>({
      version: -1,
      pendingItem: null,
      pendingVisible: false,
      committed: [],
    });

    const isAlive = thinmanVariant === "alive";

    // Mount smooth GSAP ThinmanController once on the ThinmanRig element
    useEffect(() => {
      const rigEl = thinmanInnerRef.current?.querySelector<HTMLElement>(".character-thinman") ?? null;
      thinmanRigElRef.current = rigEl;
      lastRigScaleRef.current = "";
      if (!rigEl) return;
      const ctrl = createThinmanController(rigEl, { alive: isAlive });
      thinmanCtrlRef.current = ctrl;
      const initialAction = lastActionRef.current ?? "idle";
      const initialDir = lastFacingRef.current ?? "right";
      lastActionRef.current = initialAction;
      lastFacingRef.current = initialDir;
      ctrl.play(initialAction, initialDir);
      return () => {
        ctrl.destroy();
        if (thinmanCtrlRef.current === ctrl) thinmanCtrlRef.current = null;
      };
    }, [isAlive, thinmanVariant]);

    const applyLiveTransforms = (state: WorldVisualSyncState) => {
      const { w: hostW, h: hostH } = hostSizeRef.current;
      const sx = hostW / WORLD_W;
      const sy = hostH / WORLD_H;

      const tmEl = thinmanElRef.current;
      const tmInner = thinmanInnerRef.current;
      if (tmEl && tmInner) {
        const p = state.player;
        const leftPx = (p.x + p.offsetX) * sx;
        const topPx = (p.y + p.offsetY) * sy;
        const wPct = `${(p.width / WORLD_W) * 100}%`;
        const hPct = `${(p.height / WORLD_H) * 100}%`;
        if (tmEl.style.width !== wPct) tmEl.style.width = wPct;
        if (tmEl.style.height !== hPct) tmEl.style.height = hPct;
        tmEl.style.transform = `translate3d(${leftPx.toFixed(2)}px, ${topPx.toFixed(2)}px, 0)`;
        if (tmEl.style.opacity !== "1") tmEl.style.opacity = "1";

        const rigEl = thinmanRigElRef.current ?? tmInner.querySelector<HTMLElement>(".character-thinman");
        if (rigEl) {
          thinmanRigElRef.current = rigEl;
          // Exact 1:1 proportion with WorldIntroOverlay (THINMAN_WORLD_H = 44 world units)
          const targetH = Math.max(24, THINMAN_WORLD_H * sy);
          const rigScale = (targetH / THINMAN_CANONICAL_H).toFixed(4);
          if (lastRigScaleRef.current !== rigScale) {
            lastRigScaleRef.current = rigScale;
            rigEl.style.transform = `scale(${rigScale})`;
          }

          const nextDir: ThinmanDirection =
            p.frameId === "WIN" ? "front" : p.facing === -1 ? "left" : "right";
          const rawAction: ThinmanAction =
            state.phase !== "gameplay" ? "idle" : mapFrameToAction(p.frameId, lastActionRef.current);
          let nextAction = rawAction;
          const now = typeof performance !== "undefined" ? performance.now() : Date.now();
          // ~80ms airborne hysteresis when moving walk -> jump across stepped hand-drawn colliders
          if (lastActionRef.current === "walk" && rawAction === "jump") {
            if (airHoldSinceRef.current === 0) {
              airHoldSinceRef.current = now;
              nextAction = "walk";
            } else if (now - airHoldSinceRef.current < 80) {
              nextAction = "walk";
            }
          } else {
            airHoldSinceRef.current = 0;
          }
          // 110ms hysteresis when dropping from walk -> idle so tiny physics bumps don't snap legs straight
          if (lastActionRef.current === "walk" && rawAction === "idle") {
            if (idleHoldSinceRef.current === 0) {
              idleHoldSinceRef.current = now;
              nextAction = "walk";
            } else if (now - idleHoldSinceRef.current < 110) {
              nextAction = "walk";
            }
          } else {
            idleHoldSinceRef.current = 0;
          }
          const facingChanged = lastFacingRef.current !== nextDir;
          if (lastActionRef.current !== nextAction || facingChanged) {
            lastActionRef.current = nextAction;
            lastFacingRef.current = nextDir;
            rigEl.classList.remove(...FACING_CLASSES);
            rigEl.classList.add(`facing-${nextDir}`);
            thinmanCtrlRef.current?.play(nextAction, nextDir);
          } else if (!rigEl.classList.contains(`facing-${nextDir}`)) {
            rigEl.classList.remove(...FACING_CLASSES);
            rigEl.classList.add(`facing-${nextDir}`);
          }
        }
      }

      const pendEl = pendingElRef.current;
      if (pendEl) {
        if (state.pending.visible) {
          const box = footprintOf(state.pending.item);
          const px = state.pending.x * sx;
          const py = state.pending.y * sy;
          pendEl.style.width = `${(box.w / WORLD_W) * 100}%`;
          pendEl.style.height = `${(box.h / WORLD_H) * 100}%`;
          pendEl.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0)`;
          pendEl.style.opacity = "1";
        } else {
          pendEl.style.opacity = "0";
        }
      }
    };

    useEffect(() => {
      const host = hostRef.current;
      if (!host) return;
      const updateSize = () => {
        const r = host.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          hostSizeRef.current = { w: r.width, h: r.height };
          if (lastStateRef.current) applyLiveTransforms(lastStateRef.current);
        }
      };
      updateSize();
      if (typeof ResizeObserver !== "undefined") {
        const ro = new ResizeObserver(updateSize);
        ro.observe(host);
        return () => ro.disconnect();
      }
      window.addEventListener("resize", updateSize);
      return () => window.removeEventListener("resize", updateSize);
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        sync(state: WorldVisualSyncState) {
          lastStateRef.current = state;
          applyLiveTransforms(state);
          if (
            state.structureVersion !== lastVersionRef.current ||
            state.pending.visible !== lastPendingVisibleRef.current
          ) {
            lastVersionRef.current = state.structureVersion;
            lastPendingVisibleRef.current = state.pending.visible;
            setStructure({
              version: state.structureVersion,
              pendingItem: state.pending.item,
              pendingVisible: state.pending.visible,
              committed: state.committed,
            });
          }
        },
      }),
      [],
    );

    useEffect(() => {
      if (lastStateRef.current) applyLiveTransforms(lastStateRef.current);
    }, [structure]);

    const committedVisuals = useMemo(
      () =>
        structure.committed.map((item) => ({
          item,
          box: footprintOf(item),
          data: buildCreationSvgData(item),
        })),
      [structure.committed],
    );

    const pendingVisual = useMemo(
      () => (structure.pendingItem ? buildCreationSvgData(structure.pendingItem) : null),
      [structure.pendingItem],
    );

    return (
      <div ref={hostRef} className="r83-world-vector" aria-hidden="true" data-testid="r83-world-vector">
        {committedVisuals.map(({ item, box, data }) => (
          <div
            key={`${item.id}-${item.angle ?? 0}`}
            className="r83-vec-creation is-committed"
            style={{
              left: `${(box.x / WORLD_W) * 100}%`,
              top: `${(box.y / WORLD_H) * 100}%`,
              width: `${(box.w / WORLD_W) * 100}%`,
              height: `${(box.h / WORLD_H) * 100}%`,
            }}
          >
            <CreationVectorGraphic data={data} showLabel={false} />
          </div>
        ))}

        <div
          ref={pendingElRef}
          className="r83-vec-creation is-pending"
          style={{ opacity: structure.pendingVisible ? 1 : 0 }}
        >
          <div className="r83-vec-creation__fx" data-testid="r83-pending-fx">
            {pendingVisual ? <CreationVectorGraphic data={pendingVisual} showLabel /> : null}
          </div>
        </div>

        <div
          ref={thinmanElRef}
          className="r83-vec-thinman"
          data-thinman-variant={thinmanVariant}
          style={{ opacity: 0 }}
        >
          <div ref={thinmanInnerRef} className="r83-vec-thinman__inner">
            <ThinmanRig variant={thinmanVariant} alive={isAlive} facing={lastFacingRef.current ?? "right"} />
          </div>
        </div>
      </div>
    );
  },
);
