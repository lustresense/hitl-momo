"use client";

import { useEffect, useState } from "react";
import { FAR_CLOUDS, NEAR_CLOUDS, scaleCloudWidth } from "@/src/features/world/sky-transition";

/**
 * Sketchbook WebP clouds for camera rise/descend transitions, matching the stage art direction
 * instead of thick-outlined cartoon SVG clouds. Decorative (aria-hidden).
 */
const SKETCHBOOK_CLOUD_SRCS = [
  "/assets/stages/cloud_1.webp",
  "/assets/stages/cloud_2.webp",
  "/assets/stages/cloud_3.webp",
  "/assets/stages/cloud_4.webp",
] as const;
const BASE_VIEWPORT_W = 1440;

function Cloud({ x, y, w, flip, variant }: { x: number; y: number; w: number; flip?: boolean; variant: number }) {
  const src = SKETCHBOOK_CLOUD_SRCS[variant % SKETCHBOOK_CLOUD_SRCS.length]!;
  return (
    <img
      src={src}
      alt=""
      draggable={false}
      decoding="async"
      className="sky-cloud"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        width: w,
        height: "auto",
        transform: flip ? "scaleX(-1)" : undefined,
      }}
      aria-hidden="true"
    />
  );
}

/** Far clouds hang in the band; near clouds are a separate layer so the camera move can rush them past. */
export function CloudBand({ layer }: { layer: "far" | "near" }) {
  const [viewportW, setViewportW] = useState(BASE_VIEWPORT_W);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const sync = () => setViewportW(window.innerWidth || BASE_VIEWPORT_W);
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, []);

  const clouds = layer === "far" ? FAR_CLOUDS : NEAR_CLOUDS;
  return (
    <div className={`cloud-band cloud-band--${layer}`} aria-hidden="true">
      {clouds.map((bp, idx) => (
        <Cloud
          key={`${layer}-${idx}`}
          x={bp.xPct}
          y={bp.yPct}
          w={scaleCloudWidth(bp.baseWidthPx, viewportW)}
          flip={bp.flip}
          variant={layer === "far" ? idx : idx + 2}
        />
      ))}
    </div>
  );
}
