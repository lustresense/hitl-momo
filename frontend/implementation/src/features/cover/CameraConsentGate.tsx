"use client";

import type { RefObject } from "react";
import { COVER_GATE_COPY } from "@/src/domain/copy/cover";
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
 * Gerbang izin kamera 1-langkah & setara (`[P2]`):
 * menampilkan catatan privasi lokal + dua pilihan langsung sejak awal ("Mulai pakai Kamera" & "Main pakai Mouse / Sentuh").
 * Chrome murni (`[data-nui-off]`): mouse/sentuh tetap bekerja sebelum NUI aktif.
 */
export function CameraConsentGate({
  gateState,
  gateNudge,
  cameraStatus,
  cameraError,
  visible,
  gateRef,
  onConfirmGo,
  onStartCamera,
  onFallbackContinue,
}: CameraConsentGateProps) {
  const cameraFailed = cameraStatus === "denied" || cameraStatus === "unavailable";
  const cameraOpening = cameraStatus === "requesting";
  const mumbleText = cameraFailed
    ? `${cameraError ? `${cameraError} ` : ""}${COVER_GATE_COPY.cameraDeniedMumble}`
    : gateNudge === "unchecked"
      ? COVER_GATE_COPY.flashUnchecked
      : gateNudge === "need-go"
        ? COVER_GATE_COPY.flashNeedContinue
        : COVER_GATE_COPY.mumbleLines[gateState];

  const handlePrimaryClick = () => {
    if (onStartCamera) onStartCamera();
    else onConfirmGo?.();
  };

  return (
    <div
      ref={gateRef}
      id="gate"
      className={visible ? "show" : undefined}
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
        {mumbleText}
      </div>

      <div className="gate-note-collapse">
        <div className="gate-note-collapse__inner">
          <div className="gate-note">
            <div className="gate-note__title">{COVER_GATE_COPY.noteTitle}</div>
            <p>{COVER_GATE_COPY.noteBody}</p>
          </div>
        </div>
      </div>

      <button
        type="button"
        id="gate-go"
        className="nb-btn primary gate-go"
        data-icon="camera"
        data-nui-off="true"
        data-testid="r83-gate-go"
        disabled={cameraOpening}
        onClick={handlePrimaryClick}
      >
        {cameraOpening
          ? COVER_GATE_COPY.cameraOpeningLabel
          : cameraFailed
            ? COVER_GATE_COPY.retryCameraLabel
            : COVER_GATE_COPY.startCameraLabel}
      </button>

      <button
        type="button"
        className="nb-btn gate-fallback"
        data-icon="pointer"
        data-nui-off="true"
        data-testid="r83-camera-fallback-btn"
        onClick={onFallbackContinue}
      >
        {COVER_GATE_COPY.cameraFallbackButton}
      </button>
    </div>
  );
}
