/**
 * Compatibility wrapper around the canonical pure HTML/CSS ThinmanRig.
 * Replaces legacy SVG dangerouslySetInnerHTML while keeping the existing
 * ThinmanArt props and .thinman-art hook intact for intro, tutorial, and walkers.
 */
import type { CSSProperties } from "react";
import {
  ThinmanRig,
  type ThinmanStaticPose,
  type ThinmanVariant,
} from "@/src/components/thinman";

export type ThinmanPose = ThinmanStaticPose;

export function ThinmanArt({
  pose = "stand",
  variant = "sketch",
  className,
  style,
}: {
  pose?: ThinmanPose;
  variant?: ThinmanVariant;
  className?: string;
  style?: CSSProperties;
}) {
  const facing = pose === "stand" || pose === "ouch" ? "front" : "right";
  return (
    <span className={`thinman-art${className ? " " + className : ""}`} style={style} aria-hidden="true">
      <ThinmanRig variant={variant} facing={facing} pose={pose} scale={0.32} />
    </span>
  );
}
