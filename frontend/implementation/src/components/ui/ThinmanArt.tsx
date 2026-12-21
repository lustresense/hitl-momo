/**
 * Compatibility wrapper around the canonical pure HTML/CSS ThinmanRig.
 * Replaces legacy SVG raw HTML injection while keeping the existing
 * ThinmanArt props and .thinman-art hook intact for intro, tutorial, and walkers.
 * Runs gentle GSAP idle breathing/blinking by default when standing so Thinman never looks stiff.
 */
import type { CSSProperties } from "react";
import {
  ThinmanRig,
  type ThinmanAction,
  type ThinmanStaticPose,
  type ThinmanVariant,
} from "@/src/components/thinman";

export type ThinmanPose = ThinmanStaticPose;

export function ThinmanArt({
  pose = "stand",
  variant = "sketch",
  action,
  scale = 0.32,
  className,
  style,
}: {
  pose?: ThinmanPose;
  variant?: ThinmanVariant;
  action?: ThinmanAction;
  scale?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const resolvedAction = action ?? (pose === "stand" ? "idle" : undefined);
  const facing =
    resolvedAction === "walk" || resolvedAction === "run"
      ? "right"
      : pose === "stand" || pose === "ouch"
        ? "front"
        : "right";
  return (
    <span className={`thinman-art${className ? " " + className : ""}`} style={style} aria-hidden="true">
      <ThinmanRig variant={variant} facing={facing} pose={pose} action={resolvedAction} scale={scale} />
    </span>
  );
}
