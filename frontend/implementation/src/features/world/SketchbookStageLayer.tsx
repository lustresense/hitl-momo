"use client";

import { SketchbookCloudsLayer, STAGE_CLOUD_SPECS } from "@/src/features/shared/SketchbookCloudsLayer";
import { SketchbookSmokeCanvas } from "@/src/features/shared/SketchbookSmokeCanvas";

export interface SketchbookStageLayerProps {
  readonly stage: 1 | 2 | 3;
  readonly paused?: boolean;
}

const STAGE_ART_SRC: Record<1 | 2 | 3, string> = {
  1: "/assets/stages/stage_1_cutout.webp",
  2: "/assets/stages/stage_2_cutout.webp",
  3: "/assets/stages/stage_3_cutout.webp",
};

const STAGE_ALT: Record<1 | 2 | 3, string> = {
  1: "Stage 1 Sketchbook: Jurang Duri",
  2: "Stage 2 Sketchbook: Pilar Bertingkat",
  3: "Stage 3 Sketchbook: Menara Cerobong Asap",
};

/**
 * Style 2.0 Sketchbook Stage Backdrop (Stages 1-3):
 * - Layer 1: Leftward-drifting WebP clouds (matching Stage 3 wind direction)
 * - Layer 2 (Stage 3 only): Organic charcoal-pencil chimney smoke tucked behind chimney mouth
 * - Layer 3: Crisp 16:9 paper-cutout WebP stage terrain & signposts
 */
export function SketchbookStageLayer({ stage, paused = false }: SketchbookStageLayerProps) {
  return (
    <div
      className="sb-stage-layer"
      data-testid="sb-stage-layer"
      data-stage={stage}
    >
      <SketchbookCloudsLayer specs={STAGE_CLOUD_SPECS} paused={paused} />

      {stage === 3 ? (
        <SketchbookSmokeCanvas
          mode="stage3"
          active
          paused={paused}
          className="sb-smoke-layer--stage3"
          testId="sb-stage3-chimney-smoke"
        />
      ) : null}

      <img
        src={STAGE_ART_SRC[stage]}
        alt={STAGE_ALT[stage]}
        width={1920}
        height={1080}
        decoding="async"
        fetchPriority="high"
        className="sb-stage-cutout"
        data-testid="sb-stage-cutout"
        draggable={false}
      />
    </div>
  );
}
