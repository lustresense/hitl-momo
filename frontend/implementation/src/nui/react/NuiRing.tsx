"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, type CSSProperties, type KeyboardEvent, type MouseEvent } from "react";
import { OwnerIcon, type OwnerIconName } from "@/src/components/ui/owner-icons";
import { ringAriaLabel } from "@/src/domain/copy/nui";
import { useControlMode } from "@/src/features/shared/control-mode";
import { RING_SVG_RADIUS_PX } from "../core/constants";
import type { TargetMode } from "../core/types";
import { useNuiStatus } from "./NuiProvider";
import { useNuiTarget } from "./useNuiTarget";

const RING_RADIUS = RING_SVG_RADIUS_PX;
const RING_CIRC = (2 * Math.PI * RING_RADIUS).toFixed(4);

export interface NuiRingHandle {
  reset(): void;
  element(): HTMLElement | null;
}

export interface NuiRingProps {
  label: string;
  holdMs?: number;
  mode?: TargetMode;
  onFire?: () => void;
  disabled?: boolean;
  icon?: OwnerIconName;
  ctaIcon?: "camera" | "pointer" | "play" | "check" | "sparkle" | "throw" | "redraw" | "pin" | "retry" | "move";
  className?: string;
  style?: CSSProperties;
  testId?: string;
  group?: string;
  /** Reset otomatis setelah menembak (berguna untuk harness berulang). */
  autoResetMs?: number;
}

const preventContext = (e: MouseEvent<HTMLDivElement>): void => {
  e.preventDefault();
};

type NuiRingCtaIcon = NonNullable<NuiRingProps["ctaIcon"]>;
const CTA_ICONS: Record<NuiRingCtaIcon, OwnerIconName> = {
  camera: "camera",
  pointer: "arrow-up-right",
  play: "play",
  check: "check",
  sparkle: "star",
  throw: "pull-down",
  redraw: "retry",
  pin: "place",
  retry: "retry",
  move: "move-object",
};
const FREE_HAND_SUB = "Cubit di sini";

interface GestureRingProps {
  label: string;
  holdMs?: number;
  mode: TargetMode;
  onFire?: () => void;
  disabled: boolean;
  icon: OwnerIconName;
  className?: string;
  style?: CSSProperties;
  testId: string;
  group?: string;
  handAttached: boolean;
}

/**
 * Ring gestur (`thumb-confirm`). Dipisah sebagai komponen sendiri supaya
 * `useNuiTarget` selalu mendaftar ke elemen + `fillRef` yang benar-benar
 * dirender saat mode gestur aktif (bukan elemen pointer yang sudah dilepas).
 */
const GestureRing = forwardRef<NuiRingHandle, GestureRingProps>(function GestureRing(
  { label, holdMs, mode, onFire, disabled, icon, className, style, testId, group, handAttached },
  forwardedRef,
) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const fillRef = useRef<SVGCircleElement | null>(null);
  const firedByHoldRef = useRef(false);

  const target = useNuiTarget(rootRef, {
    label,
    holdMs,
    mode,
    disabled,
    fillRef,
    badge: false,
    group,
    trackState: false,
    onFire: () => {
      firedByHoldRef.current = true;
      onFire?.();
    },
  });

  const handleNonCamClick = (e: MouseEvent<HTMLDivElement>) => {
    if (disabled || handAttached) return;
    e.stopPropagation();
    if (firedByHoldRef.current) {
      firedByHoldRef.current = false;
      return;
    }
    onFire?.();
  };

  const handleNonCamKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled || handAttached) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      e.stopPropagation();
      if (e.repeat) return;
      if (firedByHoldRef.current) {
        firedByHoldRef.current = false;
        return;
      }
      onFire?.();
    }
  };

  useImperativeHandle(
    forwardedRef,
    () => ({
      reset: () => target.reset(),
      element: () => rootRef.current,
    }),
    [target],
  );

  const classes = ["thumb-confirm", disabled ? "is-disabled" : "", className ?? ""].filter(Boolean).join(" ");

  return (
    <div
      ref={rootRef}
      className={classes}
      style={style}
      role="progressbar"
      tabIndex={disabled ? undefined : 0}
      aria-label={ringAriaLabel(label)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      data-testid={testId}
      onPointerDown={() => {
        firedByHoldRef.current = false;
      }}
      onClick={handleNonCamClick}
      onKeyDown={handleNonCamKeyDown}
      onContextMenu={preventContext}
    >
      <span className="thumb-confirm__face">
        <svg className="thumb-confirm__ring" viewBox="0 0 72 72" aria-hidden="true">
          <circle className="thumb-confirm__track" cx="36" cy="36" r={RING_RADIUS} />
          <circle
            ref={fillRef}
            className="thumb-confirm__fill"
            cx="36"
            cy="36"
            r={RING_RADIUS}
            strokeDasharray={RING_CIRC}
            strokeDashoffset={RING_CIRC}
            transform="rotate(-90 36 36)"
          />
        </svg>
        <span className="thumb-confirm__thumb">
          <OwnerIcon name={icon} size={30} />
        </span>
      </span>
      <span className="thumb-confirm__label">{label}</span>
    </div>
  );
});

/**
 * Ring ber-ikon cubit plek 1:1 `ui.js:122-125` + `hand.css`.
 * Progres SVG diisi langsung lewat ref (`strokeDashoffset`) di rAF: NOL React re-render per frame.
 */
export const NuiRing = forwardRef<NuiRingHandle, NuiRingProps>(function NuiRing(
  {
    label,
    holdMs,
    mode = "any",
    onFire,
    disabled = false,
    icon = "gesture-pinch",
    ctaIcon,
    className,
    style,
    testId = "r83-nui-ring",
    group,
    autoResetMs,
  },
  forwardedRef,
) {
  const nuiStatus = useNuiStatus();
  const controlMode = useControlMode();
  const gestureHandleRef = useRef<NuiRingHandle | null>(null);
  const pointerRootRef = useRef<HTMLElement | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const triggerFire = () => {
    onFire?.();
    if (autoResetMs === undefined || autoResetMs < 0) return;
    clearTimeout(resetTimerRef.current);
    resetTimerRef.current = undefined;
    if (autoResetMs === 0) {
      gestureHandleRef.current?.reset();
      return;
    }
    resetTimerRef.current = setTimeout(() => {
      gestureHandleRef.current?.reset();
      resetTimerRef.current = undefined;
    }, autoResetMs);
  };

  useEffect(
    () => () => {
      clearTimeout(resetTimerRef.current);
    },
    [],
  );

  useImperativeHandle(
    forwardedRef,
    () => ({
      reset: () => {
        clearTimeout(resetTimerRef.current);
        resetTimerRef.current = undefined;
        gestureHandleRef.current?.reset();
      },
      element: () => gestureHandleRef.current?.element() ?? pointerRootRef.current,
    }),
    [],
  );

  // Gesture sources (hand detector or hand-sim) always use the hold ring; pointer mode
  // otherwise renders a compact web button, and cam free-hand (no gesture active yet)
  // keeps the big orange press target with hand-camera guidance.
  const gestureActive = nuiStatus.handAttached || nuiStatus.simOn;
  if (!gestureActive && controlMode !== "cam") {
    const icon = ctaIcon ? CTA_ICONS[ctaIcon] : null;
    return (
      <button
        ref={(el) => {
          pointerRootRef.current = el;
        }}
        type="button"
        className={["r83-nui-btn", className ?? ""].filter(Boolean).join(" ")}
        style={style}
        data-nui-off="true"
        disabled={disabled}
        aria-label={ringAriaLabel(label)}
        data-testid={testId}
        onClick={(e) => {
          e.stopPropagation();
          if (disabled || nuiStatus.handAttached) return;
          triggerFire();
        }}
      >
        {icon ? <OwnerIcon name={icon} size={20} className="r83-nui-btn__icon" /> : null}
        <span className="r83-nui-btn__label">{label}</span>
      </button>
    );
  }

  if (!gestureActive) {
    return (
      <div
        ref={(el) => {
          pointerRootRef.current = el;
        }}
        className={["r83-pointer-ring", disabled ? "is-disabled" : "", className ?? ""].filter(Boolean).join(" ")}
        style={style}
        onContextMenu={preventContext}
      >
        <button
          type="button"
          className="r83-pointer-ring__btn"
          disabled={disabled}
          aria-label={ringAriaLabel(label)}
          data-testid={testId}
          onClick={(e) => {
            e.stopPropagation();
            if (disabled) return;
            triggerFire();
          }}
        >
          <svg className="r83-pointer-ring__svg" viewBox="0 0 110 110" aria-hidden="true">
            <circle className="r83-pointer-ring__track" cx="55" cy="55" r="50" />
            <circle className="r83-pointer-ring__progress" cx="55" cy="55" r="50" />
          </svg>
          <span className="r83-pointer-ring__label">{label}</span>
        </button>
        <span className="r83-pointer-ring__sub">{FREE_HAND_SUB}</span>
      </div>
    );
  }

  return (
    <GestureRing
      ref={gestureHandleRef}
      label={label}
      holdMs={holdMs}
      mode={mode}
      onFire={triggerFire}
      disabled={disabled}
      icon={icon}
      className={className}
      style={style}
      testId={testId}
      group={group}
      handAttached={nuiStatus.handAttached}
    />
  );
});
