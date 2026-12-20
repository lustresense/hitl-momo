"use client";

import { ENDING_COPY } from "@/src/domain/copy/ending";
import { ENDING_CLOUD_SPECS, SketchbookCloudsLayer } from "@/src/features/shared/SketchbookCloudsLayer";

export interface CenterArtProps {
  readonly className?: string;
}

/**
 * Ilustrasi Style 2.0 Pusat Halaman (Danau Sketchbook):
 * - Awan WebP bergerak konsisten ke kiri (selaras arah angin Stage 1-3)
 * - Latar pulau rumput & danau kertas (`stage_final_lake_cutout.webp`)
 */
export function CenterArt({ className }: CenterArtProps) {
  return (
    <div
      className={className ? `sb-ending-art ${className}` : "sb-ending-art"}
      role="img"
      aria-label={ENDING_COPY.centerArt.ariaLabel}
      data-testid="r83-ending-center-art"
    >
      <SketchbookCloudsLayer
        specs={ENDING_CLOUD_SPECS}
        layerClassName="sb-ending-clouds"
        imgClassName="sb-ending-cloud-img"
      />
      <img
        src="/assets/stages/stage_final_lake_cutout.webp"
        alt=""
        width={1200}
        height={675}
        decoding="async"
        fetchPriority="high"
        className="sb-ending-lake-bg"
        draggable={false}
      />
    </div>
  );
}
