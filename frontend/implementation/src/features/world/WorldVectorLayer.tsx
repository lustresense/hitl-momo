"use client";

import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { ThinmanRig, type ThinmanVariant } from "@/src/components/thinman";
import type { WorldCreation } from "@/src/game/creation-store";
import type { CharacterKeyframeFrameId } from "@/src/game/character/character-runtime-bridge";
import { footprintOf } from "@/src/game/runtime/creations";
import { rasterizeCreationShape } from "@/src/game/runtime/shape-collider";
import type { WorldVisualSyncState } from "@/src/game/runtime/types";
import { generateSketchSvg } from "@/src/game/sketch-renderer";

const WORLD_W = 800;
const WORLD_H = 450;
const THINMAN_CANONICAL_H = 219;

const POSE_CLASSES = ["pose-walk-a", "pose-walk-b", "pose-hop", "pose-ouch"] as const;
const FACING_CLASSES = ["facing-front", "facing-left", "facing-right"] as const;

function mapFrameToPoseClass(frameId: CharacterKeyframeFrameId): string | null {
  switch (frameId) {
    case "WALK_0":
    case "WALK_1":
    case "WALK_2":
    case "WALK_3":
      return "pose-walk-a";
    case "WALK_4":
    case "WALK_5":
    case "WALK_6":
    case "WALK_7":
      return "pose-walk-b";
    case "RISE":
    case "APEX":
    case "FALL":
      return "pose-hop";
    case "CROUCH":
    case "FAIL":
      return "pose-ouch";
    default:
      return null;
  }
}

function buildCreationFillSvg(item: WorldCreation): string {
  if (!item.drawingInput?.strokes?.length) return "";
  const box = footprintOf(item);
  const { rects } = rasterizeCreationShape(item);
  if (!rects.length) return "";
  const opacity = item.behavior === "unresolved" ? 0.055 : 0.1;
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
    opacity: item.behavior === "unresolved" ? 0.55 : 1,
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
 * Pure HTML/CSS Dual-Version ThinmanRig (Style 2.0) and crisp vector student creations above the
 * KAPLAY physics canvas. Updates positions & poses purely via DOM transforms/classes with 0 React re-renders per frame.
 */
export const WorldVectorLayer = forwardRef<WorldVectorLayerHandle, WorldVectorLayerProps>(
  function WorldVectorLayer({ thinmanVariant = "sketch" }, ref) {
    const hostRef = useRef<HTMLDivElement | null>(null);
    const thinmanElRef = useRef<HTMLDivElement | null>(null);
    const thinmanInnerRef = useRef<HTMLDivElement | null>(null);
    const pendingElRef = useRef<HTMLDivElement | null>(null);

    const hostSizeRef = useRef({ w: WORLD_W, h: WORLD_H });
    const lastFrameIdRef = useRef<CharacterKeyframeFrameId | null>(null);
    const lastFacingRef = useRef<string | null>(null);
    const lastVersionRef = useRef(-1);
    const lastPendingVisibleRef = useRef<boolean | null>(null);
    const lastStateRef = useRef<WorldVisualSyncState | null>(null);

    const [structure, setStructure] = useState<StructureSnapshot>({
      version: -1,
      pendingItem: null,
      pendingVisible: false,
      committed: [],
    });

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
        tmEl.style.width = `${(p.width / WORLD_W) * 100}%`;
        tmEl.style.height = `${(p.height / WORLD_H) * 100}%`;
        tmEl.style.transform = `translate3d(${leftPx.toFixed(2)}px, ${topPx.toFixed(2)}px, 0)`;
        tmEl.style.opacity = "1";

        const rigEl = tmInner.querySelector<HTMLElement>(".character-thinman");
        if (rigEl) {
          const targetH = Math.max(24, p.height * sy);
          const rigScale = targetH / THINMAN_CANONICAL_H;
          rigEl.style.transform = `scale(${rigScale.toFixed(4)})`;

          const nextFacing =
            p.frameId === "WIN" ? "facing-front" : p.facing === -1 ? "facing-left" : "facing-right";
          if (lastFacingRef.current !== nextFacing) {
            lastFacingRef.current = nextFacing;
            rigEl.classList.remove(...FACING_CLASSES);
            rigEl.classList.add(nextFacing);
          }

          if (lastFrameIdRef.current !== p.frameId) {
            lastFrameIdRef.current = p.frameId;
            rigEl.classList.remove(...POSE_CLASSES);
            const poseCls = mapFrameToPoseClass(p.frameId);
            if (poseCls) rigEl.classList.add(poseCls);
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

    // Re-apply pending transform right after structure commits a new pending DOM node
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
          {pendingVisual ? <CreationVectorGraphic data={pendingVisual} showLabel /> : null}
        </div>

        <div
          ref={thinmanElRef}
          className="r83-vec-thinman"
          data-thinman-variant={thinmanVariant}
          style={{ opacity: 0 }}
        >
          <div ref={thinmanInnerRef} className="r83-vec-thinman__inner">
            <ThinmanRig variant={thinmanVariant} facing="right" pose="stand" />
          </div>
        </div>
      </div>
    );
  },
);
