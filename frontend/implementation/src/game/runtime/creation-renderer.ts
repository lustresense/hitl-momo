/**
 * Renders one WorldCreation inside KAPLAY: the student's own ink (rasterised once, rotated about
 * the box centre on quarter turns), the small secondary label chip below it, and when committed
 * either a solid static collider or a hazard.
 */
import type { KAPLAYCtx } from "kaplay";
import type { WorldCreation } from "../creation-store";
import { createArtPlanCache, footprintOf, INK_PIXEL_SCALE, LABEL_FONT_SIZE } from "./creations";
import { rectArea } from "./kaplay-helpers";
import { rasterizeCreationShape, shapeRectsForCreation } from "./shape-collider";
import type { SceneObject } from "./types";

const INK: readonly [number, number, number] = [24, 24, 24];
const PAPER: readonly [number, number, number] = [255, 250, 240];
const WARN: readonly [number, number, number] = [239, 122, 55];
const FILL_TINT: readonly [number, number, number] = [30, 33, 38];
const FILL_TINT_OPACITY = 0.1;

export interface CreationRendererOptions {
  /** Use stroke-rasterised shape colliders (O-6 / P7b) instead of a single bounding rectangle. */
  shapeCollider?: boolean;
  /** Skip KAPLAY WebGL visuals when crisp SVG vector layer renders creations above the canvas. */
  hideCanvasArt?: boolean;
}

/**
 * Returns a function that adds a creation to the scene. Plans are memoised per renderer so
 * re-selecting or committing an object does not re-fit its strokes.
 */
export function createCreationRenderer(
  k: KAPLAYCtx,
  labelFont: string,
  isDestroyed: () => boolean,
  options: CreationRendererOptions = {},
) {
  const planFor = createArtPlanCache();
  const useShape = Boolean(options.shapeCollider ?? true);
  const hideCanvasArt = Boolean(options.hideCanvasArt);

  return function drawCreation(item: WorldCreation, committed: boolean): SceneObject {
    const box = footprintOf(item);
    const art = k.add([
      k.pos(item.x, item.y),
      "creation",
      { creationId: item.id, label: item.label, creationBehavior: item.behavior },
    ]);
    // Draw order sorts by the z property (the same value z() sets). Behind Thinman, so the
    // student always sees the character stand on or jump over the object.
    Object.assign(art, { z: -1 });

    if (!hideCanvasArt) {
      const plan = planFor(item);
      // Faint interior/stroke fill matching world.js:48 (`rgba(30,33,38,.10)`) behind the ink, with zero collider impact.
      if (item.drawingInput?.strokes?.length) {
        const fillRects = rasterizeCreationShape(item).rects;
        const fillOpacity = FILL_TINT_OPACITY * plan.inkOpacity;
        for (const r of fillRects) {
          art.add([
            k.rect(r.w, r.h),
            k.pos(r.x, r.y),
            k.color(FILL_TINT[0], FILL_TINT[1], FILL_TINT[2]),
            k.opacity(fillOpacity),
          ]);
        }
      }

      // Label pill below the object while placing (`!committed`), matching world.js:53 & level.css:13-14.
      const { label } = plan;
      if (!committed) {
        const pill = label.warning ? WARN : PAPER;
        const chip = art.add([
          k.rect(label.width, label.height, { radius: 7 }),
          k.pos(Math.round((box.w - label.width) / 2), box.h + 4),
          k.color(pill[0], pill[1], pill[2]),
          k.outline(2, k.rgb(INK[0], INK[1], INK[2])),
        ]);
        if (label.warning) chip.add([k.text("!", { size: 12, font: labelFont }), k.pos(6, 2), k.color(INK[0], INK[1], INK[2])]);
        chip.add([
          k.text(label.text, { size: LABEL_FONT_SIZE, font: labelFont }),
          k.pos(label.warning ? 19 : 7, 3),
          k.color(INK[0], INK[1], INK[2]),
        ]);
      }

      // The student's own ink, rasterised once per object at its 0 degree size.
      const spriteName = `creation-ink-${item.id}`;
      const inkAsset = k.loadSprite(spriteName, plan.inkUri);
      const angle = item.angle ?? 0;
      const inkPlacement =
        angle === 0
          ? [k.pos(0, 0)]
          : [k.anchor("center"), k.pos(box.w / 2, box.h / 2), k.rotate(angle)];
      void inkAsset.then(() => {
        if (!isDestroyed() && (!art.exists || art.exists())) {
          art.add([
            k.sprite(spriteName),
            ...inkPlacement,
            k.scale(1 / INK_PIXEL_SCALE),
            k.opacity(plan.inkOpacity),
          ]);
        }
      });
    }

    if (committed && (item.behavior === "solid" || item.behavior === "danger")) {
      const colliders = shapeRectsForCreation(item, { useShape });
      const isSolid = item.behavior === "solid";
      if (colliders.length <= 1) {
        const r = colliders[0] ?? { x: 0, y: 0, w: box.w, h: box.h };
        art.use(k.area({ shape: new k.Rect(k.vec2(r.x, r.y), r.w, r.h) }));
        if (isSolid) art.use(k.body({ isStatic: true }));
        else art.use("hazard");
      } else {
        for (const r of colliders) {
          art.add([
            k.pos(r.x, r.y),
            rectArea(k, r.w, r.h),
            isSolid ? k.body({ isStatic: true }) : "hazard",
            { creationId: item.id, label: item.label, creationBehavior: item.behavior },
          ]);
        }
      }
    }
    return art;
  };
}
