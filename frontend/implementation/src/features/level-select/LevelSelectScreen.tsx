"use client";

import { useEffect, useRef, useState } from "react";
import type { LevelEntryScreenProps } from "@/src/features/shared/screen-types";
import { PageEdgeWalkers } from "@/src/features/level-select/PageEdgeWalkers";
import { OwnerIcon } from "@/src/components/ui/owner-icons";
import { LEVEL_SELECT_COPY } from "@/src/domain/copy/levels";
import { LEVELS, type LevelDefinition } from "@/src/domain/levels";
import { normalizeWorldStage } from "@/src/domain/copy/world";
import { SketchbookStageLayer } from "@/src/features/world/SketchbookStageLayer";
import { MomoStage, SpeechBubble, ScreenFrame, type MomoStageHandle } from "@/src/features/shared";
import { HOLD_MS_DEFAULT, HandLegend, NuiProvider, NuiRing, useOptionalNui } from "@/src/nui";
import { RibbonSlot } from "./RibbonSlot";
import { initialGuideMomoPose, useRibbonShelf } from "./useRibbonShelf";
import { useControlMode, isGestureUi } from "@/src/features/shared/control-mode";
import "./level-select.css";

export interface LevelSelectScreenProps extends LevelEntryScreenProps {
  /** Tahap yang sudah selesai (opsional; default membaca `isStageCompleted` dari level-progress). */
  readonly completedStages?: ReadonlySet<number>;
  /** Nama siswa opsional untuk konsistensi shell alur r8.3. */
  readonly studentName?: string;
  /** Override daftar level (opsional; default memakai `LEVELS` dari domain). */
  readonly levels?: readonly LevelDefinition[];
  /** Override tahap yang baru terbuka (opsional; default memakai `consumeFreshUnlock()`). */
  readonly freshUnlockStage?: number | null;
  /** Pintu opsional menuju `/onboarding/card` (Latihan Gestur). */
  readonly onOpenTutorial?: () => void;
  /** True saat masuk dari sampul: Momo terbang masuk dari kanan ke kiri setelah buku terbuka. */
  readonly enterFromRight?: boolean;
}

function computeSpiralRingCount(vw: number): number {
  return Math.max(12, Math.min(34, Math.round(vw / 68)));
}

function LevelSelectInner({
  entryHold,
  onSelectLevel,
  isLevelUnlocked,
  finished = false,
  completedStages,
  studentName,
  levels = LEVELS,
  freshUnlockStage,
  onOpenTutorial,
  enterFromRight = false,
}: LevelSelectScreenProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [spiralRingCount, setSpiralRingCount] = useState(20);
  useEffect(() => {
    const syncRings = () => setSpiralRingCount(computeSpiralRingCount(window.innerWidth || 1280));
    syncRings();
    window.addEventListener("resize", syncRings);
    return () => window.removeEventListener("resize", syncRings);
  }, []);
  const statusChipRef = useRef<HTMLSpanElement | null>(null);
  const hintRef = useRef<HTMLDivElement | null>(null);
  const momoRef = useRef<MomoStageHandle | null>(null);
  const innerLayerRef = useRef<HTMLElement | null>(null);
  const [previewStage, setPreviewStage] = useState<1 | 2 | 3>(1);

  const controlMode = useControlMode();
  const gestureUi = isGestureUi(controlMode);

  const shelf = useRibbonShelf({
    rootRef,
    statusChipRef,
    hintRef,
    momoRef,
    levels,
    isLevelUnlocked,
    completedStages,
    freshUnlockStage,
    studentName,
    entryHold,
    enterFromRight,
    onSelectLevel,
  });

  useEffect(() => {
    const next = shelf.resolvedSlots.find((s) => s.isNext)?.level.stage ?? shelf.resolvedSlots[0]?.level.stage ?? 1;
    setPreviewStage(normalizeWorldStage(next));
  }, [shelf.resolvedSlots]);

  const vw = typeof window === "undefined" ? 1280 : window.innerWidth || 1280;
  const vh = typeof window === "undefined" ? 720 : window.innerHeight || 720;
  const momoFrom = enterFromRight
    ? { x: vw + 96, y: vh * 0.44, s: 0.72, r: -26 }
    : initialGuideMomoPose(vw, vh);

  return (
    <ScreenFrame
      variant="page"
      testId="r83-level-select-screen"
      ariaLabel={LEVEL_SELECT_COPY.screenLabel}
    >
      <div
        ref={rootRef}
        className="level-ribbon-page bm-page"
        aria-label={LEVEL_SELECT_COPY.screenAriaLabel}
        data-entry-hold={entryHold ? "" : undefined}
      >
        <div className="bm-logo-slot" aria-hidden="true" />
        <section
          ref={innerLayerRef}
          className="level-inner-layer"
          aria-hidden="true"
          data-preview-stage={previewStage}
          style={{ clipPath: "inset(100%)" }}
        >
          <div className="bm-binding bm-binding--inner" aria-hidden="true">
            {Array.from({ length: spiralRingCount }, (_, idx) => (
              <i key={idx} />
            ))}
          </div>
          <SketchbookStageLayer stage={previewStage} paused />
        </section>
        <div className="levels-front-wrap">
        <div className="bm-binding" aria-hidden="true">
          {Array.from({ length: spiralRingCount }, (_, idx) => (
            <i key={idx} />
          ))}
        </div>

        <div className="bm-sheet">
        <div
          className="bm-shelf level-list"
          role="group"
          aria-label={LEVEL_SELECT_COPY.listAriaLabel}
          data-testid="r83-level-list"
        >
          {shelf.resolvedSlots.map((slot) => (
            <RibbonSlot
              key={slot.level.levelId}
              level={slot.level}
              state={slot.state}
              isNext={slot.isNext}
              unlocking={slot.unlocking}
              dims={shelf.dims}
              restLength={slot.restLength}
              registerRefs={shelf.registerRefs}
              onPointerEnter={(stage) => {
                setPreviewStage(normalizeWorldStage(stage));
                shelf.onPointerEnter(stage);
              }}
              onPointerDown={(stage, event) => {
                setPreviewStage(normalizeWorldStage(stage));
                shelf.onPointerDown(stage, event);
              }}
              onPointerMove={shelf.onPointerMove}
              onPointerUp={shelf.onPointerUp}
              onClick={shelf.onClick}
            />
          ))}
        </div>

        <div className="bm-foot">
          <h2 className="bm-title" data-testid="r83-level-title">
            <OwnerIcon name={shelf.allDone ? "star" : "pull-down"} size={22} />
            {shelf.allDone ? LEVEL_SELECT_COPY.footTitleAllDone : LEVEL_SELECT_COPY.footTitle}
          </h2>
          <div className="bm-status" role="status" aria-live="polite" data-testid="r83-level-status">
            {shelf.statusMessage ? (
              <span ref={statusChipRef} className="k-chip" data-testid="r83-level-status-chip">
                <OwnerIcon
                  name={shelf.statusMessage.toLowerCase().includes("selesaikan") || shelf.statusMessage.toLowerCase().includes("belum bisa") ? "lock" : "pull-down"}
                  size={14}
                />
                {shelf.statusMessage}
              </span>
            ) : null}
          </div>
        </div>
        </div>
        </div>
        <div className="bm-turn-shade" aria-hidden="true" />
        <div className="bm-burst-layer" aria-hidden="true" />
        <svg
          className="bm-curl-overlay"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <linearGradient id="lc-rib-or" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f39a64" />
              <stop offset="52%" stopColor="#ef7a37" />
              <stop offset="100%" stopColor="#e0672a" />
            </linearGradient>
            <linearGradient id="lc-rib-gr" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#93cc63" />
              <stop offset="52%" stopColor="#7fbf4a" />
              <stop offset="100%" stopColor="#6aab38" />
            </linearGradient>
            <linearGradient id="lc-rib-lk" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ddd8cb" />
              <stop offset="52%" stopColor="#cfc9bb" />
              <stop offset="100%" stopColor="#bdb6a5" />
            </linearGradient>
            <linearGradient id="bm-curl-back-grad" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ded9cc" />
              <stop offset="12%" stopColor="#ebe6da" />
              <stop offset="26%" stopColor="#fffaf0" />
              <stop offset="48%" stopColor="#f7f5ea" />
              <stop offset="78%" stopColor="#eee9da" />
              <stop offset="100%" stopColor="#dfdbce" />
            </linearGradient>
            <linearGradient id="bm-curl-bend-grad" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="rgba(49, 45, 38, 0.32)" />
              <stop offset="40%" stopColor="rgba(49, 45, 38, 0.08)" />
              <stop offset="100%" stopColor="rgba(49, 45, 38, 0)" />
            </linearGradient>
            <filter id="bm-curl-soft-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="7" />
            </filter>
          </defs>
          <path className="bm-curl-bend" fill="url(#bm-curl-bend-grad)" opacity="0" />
          <path className="bm-curl-shadow" fill="rgba(49, 45, 38, 0.14)" filter="url(#bm-curl-soft-shadow)" transform="translate(-8 -8)" opacity="0" />
          <path className="bm-curl-flap" fill="url(#bm-curl-back-grad)" opacity="0" />
        </svg>

        {finished && !entryHold ? <PageEdgeWalkers /> : null}
        <MomoStage
          ref={momoRef}
          at="corner"
          from={momoFrom}
          expression={shelf.momoExpression}
          flapKey={shelf.momoFlapKey}
          waveKey={shelf.momoWaveKey}
          pointKey={shelf.momoPointKey}
          pointSide={shelf.momoPointSide}
          gazeTarget={shelf.gazeTarget}
          hidden={entryHold}
        />
        <SpeechBubble
          momoRef={momoRef}
          anchor="strip"
          side={shelf.momoBubbleSide}
          maxWidth={260}
          text={shelf.bubbleText}
          visible={!entryHold && shelf.bubbleVisible}
          ariaLive="polite"
        />
        {!entryHold ? (
          <div ref={hintRef} className="r83-hint" role="note" data-testid="r83-level-hint">
            {gestureUi ? "Tunjuk jari ke pita · cubit & tarik ke bawah buat mulai" : LEVEL_SELECT_COPY.hint}
          </div>
        ) : null}
        {onOpenTutorial && !entryHold ? (
          gestureUi ? (
            <div className="bm-tutorial-ring">
              <NuiRing
                label="Latihan Gestur"
                holdMs={HOLD_MS_DEFAULT}
                mode="any"
                icon="book"
                onFire={onOpenTutorial}
                testId="r83-level-open-tutorial-ring"
              />
            </div>
          ) : (
            <button
              type="button"
              className="nb-btn bm-tutorial-btn"
              data-nui-off="true"
              data-testid="r83-level-open-tutorial"
              onClick={onOpenTutorial}
            >
              <OwnerIcon name="book" size={16} />
              Latihan Gestur
            </button>
          )
        ) : null}
      </div>
      {!entryHold ? <HandLegend /> : null}
    </ScreenFrame>
  );
}

/**
 * Layar Pilih Level r8.3 (rak pita bookmark pada tepi spiral).
 * Drop-in menerima `LevelEntryScreenProps` plus `completedStages` / `studentName`.
 */
export function LevelSelectScreen(props: LevelSelectScreenProps) {
  const hasParentNui = useOptionalNui() !== null;
  const content = <LevelSelectInner {...props} />;
  return hasParentNui ? content : <NuiProvider>{content}</NuiProvider>;
}
