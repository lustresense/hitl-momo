"use client";
/**
 * Canonical pure HTML/CSS Connected Thinman Rig (Style 2.0).
 * Supports both visual versions from thinman_dual_animations.html:
 *   - "sketch" (default): Sketchbook Style with warm ink & cross-hatching
 *   - "alive": Alive / Momo Style 2.0 lineless monochrome paper-cutout
 * Zero SVG, zero raw HTML injection, zero joint gaps.
 */
import { useEffect, useRef, type CSSProperties } from "react";
import { createThinmanController, type ThinmanAction } from "./thinman-controller";

export type ThinmanVariant = "sketch" | "alive";
export type ThinmanFacing = "front" | "left" | "right" | "back";
export type ThinmanStaticPose = "stand" | "walkA" | "walkB" | "hop" | "ouch";

export interface ThinmanRigProps {
  variant?: ThinmanVariant;
  alive?: boolean;
  facing?: ThinmanFacing;
  pose?: ThinmanStaticPose;
  action?: ThinmanAction;
  withParachute?: boolean;
  scale?: number;
  className?: string;
  style?: CSSProperties;
}

const POSE_CLASS: Record<ThinmanStaticPose, string> = {
  stand: "",
  walkA: "pose-walk-a",
  walkB: "pose-walk-b",
  hop: "pose-hop",
  ouch: "pose-ouch",
};

export function ThinmanRig({
  variant = "sketch",
  alive,
  facing = "front",
  pose = "stand",
  action,
  withParachute = false,
  scale,
  className,
  style,
}: ThinmanRigProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const isAlive = alive ?? variant === "alive";

  useEffect(() => {
    if (!action || !rootRef.current) return;
    const ctrl = createThinmanController(rootRef.current, { alive: isAlive });
    ctrl.play(action, facing);
    return () => ctrl.destroy();
  }, [action, facing, isAlive]);

  const classes = [
    "character-thinman",
    isAlive ? "is-alive" : "",
    `facing-${facing}`,
    !action ? POSE_CLASS[pose] : "",
    withParachute ? "has-parachute" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  const mergedStyle: CSSProperties = scale
    ? { transform: `scale(${scale})`, ...style }
    : { ...style };

  return (
    <div ref={rootRef} className={classes} style={mergedStyle} aria-hidden="true">
      <div className="thinman-shadow" />
      <div className="thinman-unit">
        {withParachute ? (
          <img
            className="thinman-parachute-img"
            src="/assets/stages/parachute.webp"
            width={169}
            height={144}
            decoding="async"
            alt=""
          />
        ) : null}
        <div className="thinman-rig">
          <div className="head">
            <div className="face">
              <div className="eye left" />
              <div className="eye right" />
            </div>
          </div>
          <div className="torso" />
          <div className="arm left">
            <div className="upper-arm">
              <div className="forearm">
                <div className="hand" />
              </div>
            </div>
          </div>
          <div className="arm right">
            <div className="upper-arm">
              <div className="forearm">
                <div className="hand" />
              </div>
            </div>
          </div>
          <div className="leg left">
            <div className="thigh">
              <div className="shin">
                <div className="foot" />
              </div>
            </div>
          </div>
          <div className="leg right">
            <div className="thigh">
              <div className="shin">
                <div className="foot" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
