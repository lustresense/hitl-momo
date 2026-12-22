"use client";

import type { RefObject } from "react";
import { COVER_GATE_COPY } from "@/src/domain/copy/cover";
import { parseBubbleSegments } from "@/src/features/shared";
import type { CoverCameraStatus, GateNudge, GateState } from "./cover-machine";

export interface CameraConsentGateProps {
  readonly gateState: GateState;
  readonly gateNudge: GateNudge;
  readonly cameraStatus: CoverCameraStatus;
  readonly cameraError: string | null;
  readonly visible: boolean;
  readonly gateRef?: RefObject<HTMLDivElement>;
  readonly onToggleCheck?: (checked: boolean) => void;
  readonly onConfirmGo?: () => void;
  readonly onStartCamera?: () => void;
  readonly onFallbackContinue: () => void;
}

/**
 * Gelembung chat tidur Momo di kiri papan pilihan mode (Revisi #3 Style 2.0):
 * ringkas & bersih — tombol Kamera / Pointer berada di papan oranye yang ditiduri Momo.
 */
export function CameraConsentGate({
  gateState,
  gateNudge,
  cameraStatus,
  cameraError,
  visible,
  gateRef,
}: CameraConsentGateProps) {
  const cameraFailed = cameraStatus === "denied" || cameraStatus === "unavailable";
  const mumbleText = cameraFailed
    ? `${cameraError ? `${cameraError} ` : ""}${COVER_GATE_COPY.cameraDeniedMumble}`
    : gateNudge === "unchecked"
      ? COVER_GATE_COPY.flashUnchecked
      : gateNudge === "need-go"
        ? COVER_GATE_COPY.flashNeedContinue
        : COVER_GATE_COPY.mumbleLines[gateState];

  return (
    <div
      ref={gateRef}
      id="gate"
      className={visible ? "show is-bubble-only" : "is-bubble-only"}
      role="group"
      aria-label={COVER_GATE_COPY.gateAriaLabel}
      aria-hidden={!visible || undefined}
      data-state={String(gateState)}
      data-side="left"
      data-nui-off="true"
      data-testid="r83-camera-gate"
    >
      <div className="speaker">{COVER_GATE_COPY.speakerName}</div>
      <div id="gate-mumble" aria-live="polite" data-testid="r83-gate-mumble">
        {parseBubbleSegments(mumbleText).map((seg, idx) =>
          seg.bold ? <strong key={idx}>{seg.text}</strong> : seg.text,
        )}
      </div>
    </div>
  );
}
