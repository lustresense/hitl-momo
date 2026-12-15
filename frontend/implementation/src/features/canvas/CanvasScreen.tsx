"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { DrawingFlowScreenProps } from "@/src/features/shared/screen-types";
import { CANVAS_COPY } from "@/src/domain/copy/canvas";
import { getMissionConfigForLevel } from "@/src/domain/mission-config";
import {
  MomoStage,
  R83Bubble,
  ScreenFrame,
  type AnchorName,
  type MomoStageHandle,
  type R83BubbleHandle,
} from "@/src/features/shared";
import { R83SkipBar } from "@/src/features/shared/R83SkipBar";
import { CanvasCursor, HandLegend } from "@/src/nui/react";
import { GuessPanel, type GuessSubMode } from "./GuessPanel";
import { GuessRing } from "./GuessRing";
import { MissionBulb } from "./MissionBulb";
import { ObjectRecommendationChips } from "./ObjectRecommendationChips";
import { StickerStage } from "./StickerStage";
import { Toolbar } from "./Toolbar";
import { resolveCanvasMomoVisual, useCanvasBridge } from "./useCanvasBridge";
import "./canvas.css";

/** Level yang sudah pernah menampilkan rekomendasi awal di kanvas pada sesi ini (tidak diulang di gambar ke-2+). */
const seenRecommendationLevels = new Set<string>();

/** Khusus pengujian: reset daftar level yang sudah melihat rekomendasi awal kanvas. */
export function resetCanvasRecommendationsForTest(): void {
  seenRecommendationLevels.clear();
}

const GUESS_HINT =
  "Dekatkan tangan ke pilihan (yang dekat menyala) · cubit dan tahan = pilih · tombol 1 2 3 = pilih langsung";
const STICKER_HINT =
  "Cubit lalu sentil ke atas = Lempar · atau dekatkan tangan ke pilihan, cubit dan tahan · G = Gambar lagi";

function ignoreRefused(action: () => void): void {
  try {
    action();
  } catch {
    // Refused by FlowController phase guard or DecisionError.
  }
}

/**
 * Layar kanvas r8.3 (drop-in untuk `DrawingFlowScreenProps`).
 * Layar kanvas aktif (menggantikan `DrawingScreen` lama): 5 alat, hapus segmen O-7,
 * idle 1000 ms (O-14), nol gumam/prediksi sementara (O-13), Top-3 HITL & stiker sentil.
 */
export function CanvasScreen({
  level,
  snapshot,
  phase,
  controller,
  providerMode,
  surfaceRef,
  drawingRevision,
  stamp = null,
  missionOpen,
  onOpenMission,
  onCloseMission,
  onSubmit,
  devTools = false,
  demoSampleIndex = 0,
  onDemoAttempt,
}: DrawingFlowScreenProps) {
  const paperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const momoRef = useRef<MomoStageHandle | null>(null);
  const bubbleRef = useRef<R83BubbleHandle | null>(null);

  const [guessSubMode, setGuessSubMode] = useState<GuessSubMode>("top3");
  const [returnedToTop3, setReturnedToTop3] = useState(false);
  const [stickerThrowing, setStickerThrowing] = useState(false);
  const [introRecDismissed, setIntroRecDismissed] = useState(() =>
    seenRecommendationLevels.has(level.levelId) || snapshot.cyclesCompleted > 0 || drawingRevision > 0,
  );

  const recommendedObjects = useMemo(() => {
    const mission = getMissionConfigForLevel(level);
    return mission.examples.length > 0 ? mission.examples : level.catalog;
  }, [level]);

  const isCanvasPage = phase === "drawing" && !stamp;
  const isDrawingLive = isCanvasPage && !missionOpen;
  const { nui, canvasCtrl, ctrlState } = useCanvasBridge({
    levelId: level.levelId,
    cyclesCompleted: snapshot.cyclesCompleted,
    drawingRevision,
    isDrawingLive,
    isCanvasMode: isCanvasPage,
    paperRef,
    canvasRef,
    surfaceRef,
  });

  useEffect(() => {
    const alreadyDone = seenRecommendationLevels.has(level.levelId) || snapshot.cyclesCompleted > 0 || drawingRevision > 0;
    setIntroRecDismissed(alreadyDone);
  }, [level.levelId, snapshot.cyclesCompleted, drawingRevision]);

  useEffect(() => {
    if (!introRecDismissed && (ctrlState.hasInk || phase !== "drawing" || Boolean(stamp))) {
      seenRecommendationLevels.add(level.levelId);
      setIntroRecDismissed(true);
    }
  }, [introRecDismissed, ctrlState.hasInk, phase, stamp, level.levelId]);

  useEffect(() => {
    setGuessSubMode("top3");
    setReturnedToTop3(false);
  }, [phase, snapshot.attemptId]);

  useEffect(() => {
    setStickerThrowing(false);
  }, [stamp, phase, snapshot.attemptId]);

  const showFirstRecommendation =
    isCanvasPage && !introRecDismissed && !ctrlState.hasInk && recommendedObjects.length > 0;
  const targetAnchor: AnchorName = phase === "drawing" && !stamp ? "corner" : "side";
  const [momoFlapKey, setMomoFlapKey] = useState(0);
  const [momoWaveKey, setMomoWaveKey] = useState(0);
  const [momoPointKey, setMomoPointKey] = useState(0);
  const [momoPointSide, setMomoPointSide] = useState<"left" | "right">("right");

  useEffect(() => {
    if (showFirstRecommendation) {
      const vw = typeof window !== "undefined" ? window.innerWidth || 1280 : 1280;
      const vh = typeof window !== "undefined" ? window.innerHeight || 720 : 720;
      setMomoFlapKey((k) => k + 1);
      setMomoWaveKey((k) => k + 1);
      void momoRef.current
        ?.flyToPoint(
          { x: Math.max(76, Math.min(132, vw * 0.085)), y: Math.max(96, Math.min(150, vh * 0.16)), s: 0.66 },
          650,
          6,
        )
        .then(() => momoRef.current?.squash());
      return;
    }
    setMomoFlapKey((k) => k + 1);
    void momoRef.current?.moveTo(targetAnchor, 700, targetAnchor === "side" ? 6 : -6).then(() => {
      momoRef.current?.squash();
    });
  }, [targetAnchor, showFirstRecommendation]);

  useEffect(() => {
    if (isDrawingLive && ctrlState.hasInk && ctrlState.idleReady) {
      setMomoFlapKey((k) => k + 1);
      setMomoPointSide("right");
      setMomoPointKey((k) => k + 1);
    }
  }, [isDrawingLive, ctrlState.hasInk, ctrlState.idleReady]);

  useEffect(() => {
    if (stamp) {
      setMomoWaveKey((k) => k + 1);
      momoRef.current?.squash();
    }
  }, [stamp]);

  const gazeTarget = useCallback(() => {
    if (typeof document === "undefined") return null;
    if (missionOpen) {
      const pop = document.querySelector<HTMLElement>('[data-testid="r83-mission-popover"]');
      if (pop && !pop.hidden) return pop.getBoundingClientRect();
    }
    if (isDrawingLive && ctrlState.hasInk && ctrlState.idleReady) {
      const ring = document.querySelector<HTMLElement>(".r83-guess-ring-host");
      if (ring) return ring.getBoundingClientRect();
    }
    if (stamp) {
      const st = document.querySelector<HTMLElement>('[data-testid="r83-sticker-stage"]');
      if (st) return st.getBoundingClientRect();
    }
    return paperRef.current?.getBoundingClientRect() ?? null;
  }, [missionOpen, isDrawingLive, ctrlState.hasInk, ctrlState.idleReady, stamp]);
  const prediction = controller?.prediction ?? null;
  const momoVisual = resolveCanvasMomoVisual({
    stamp,
    phase,
    level,
    prediction,
    providerMode,
    feedback: controller?.feedback ?? null,
    ctrlState,
    guessSubMode,
    returnedToTop3,
    showFirstRecommendation,
  });

  /** "Lewati" saat Momo masih menebak: keputusan #1 diambil begitu tebakan muncul. */
  const autoAcceptRef = useRef(false);
  useEffect(() => {
    if (!autoAcceptRef.current || phase === "predicting") return;
    autoAcceptRef.current = false;
    if (phase === "evaluating") ignoreRefused(() => controller?.decideAccept());
  }, [phase, controller]);

  /** Percobaan yang disentuh "Lewati" bukan karya/keputusan murid: tandai agar tidak dikirim ke server. */
  const markDemoAttempt = () => {
    const attemptId = controller?.getSnapshot?.().attemptId ?? snapshot.attemptId;
    if (attemptId) onDemoAttempt?.(attemptId);
  };

  const skipLabel = `Level ${level.stage} · ${stamp ? "Stiker" : phase === "drawing" ? "Canvas" : "Tebakan"}`;
  const handleSkip = () => {
    if (stamp) {
      stamp.onThrow();
      return;
    }
    if (phase === "drawing") {
      if (missionOpen) onCloseMission();
      if (!canvasCtrl.getState().hasInk) canvasCtrl.drawDemoSample(demoSampleIndex % 2 === 0 ? "plank" : "block");
      onSubmit();
      markDemoAttempt();
      return;
    }
    if (phase === "predicting") {
      markDemoAttempt();
      autoAcceptRef.current = true;
      return;
    }
    if (phase === "evaluating") {
      markDemoAttempt();
      ignoreRefused(() => controller?.decideAccept());
      return;
    }
    void controller?.retryPrediction();
  };

  const handleRedraw = useCallback(() => {
    ignoreRefused(() => {
      if (phase === "prediction-error") controller?.redrawFromError();
      else controller?.requestRedraw("evaluation");
    });
  }, [controller, phase]);

  const showGuessPanel = !stamp && (phase === "predicting" || phase === "evaluating" || phase === "prediction-error");
  const hideForThrow = Boolean(stamp) && stickerThrowing;
  const hintText = stamp ? STICKER_HINT : phase !== "drawing" ? GUESS_HINT : CANVAS_COPY.hint;

  return (
    <ScreenFrame variant="page" testId="r83-canvas-screen" ariaLabel={CANVAS_COPY.screenLabel(level.stage)}>
      {nui && isCanvasPage && <CanvasCursor tool={ctrlState.activeTool} paperRef={paperRef} />}
      {!stamp && (
        <div ref={paperRef} className="sk-wrap" id="skw" data-testid="r83-paper-wrap">
          <canvas
            ref={canvasRef}
            width={1280}
            height={720}
            className="r83-draw-canvas"
            aria-label={CANVAS_COPY.canvasAriaLabel}
            data-testid="r83-draw-canvas"
          />
        </div>
      )}
      <MissionBulb
        level={level}
        open={missionOpen}
        hidden={Boolean(stamp) || phase !== "drawing"}
        onToggle={() => (missionOpen ? onCloseMission() : onOpenMission())}
      />
      <Toolbar
        activeTool={ctrlState.activeTool}
        disabled={!isDrawingLive}
        hidden={Boolean(stamp) || phase !== "drawing"}
        onSelectTool={(tool) => canvasCtrl.selectTool(tool)}
      />
      <GuessRing
        visible={isDrawingLive && ctrlState.hasInk && ctrlState.idleReady}
        getDrawingRect={() => canvasCtrl.getDrawingViewportRect()}
        bubbleRef={bubbleRef}
        onSubmit={onSubmit}
      />
      <MomoStage
        ref={momoRef}
        at="corner"
        expression={momoVisual.expression}
        fog={momoVisual.fog}
        flapKey={momoFlapKey}
        waveKey={momoWaveKey}
        pointKey={momoPointKey}
        pointSide={momoPointSide}
        gazeTarget={gazeTarget}
      />
      <R83Bubble
        ref={bubbleRef}
        anchor={targetAnchor}
        momoRef={momoRef}
        text={momoVisual.text}
        visible={!hideForThrow}
        className={showFirstRecommendation ? "r83-bubble--rec" : undefined}
      >
        {showGuessPanel ? (
          <GuessPanel
            phase={phase as "predicting" | "evaluating" | "prediction-error"}
            prediction={prediction}
            errorDetail={controller?.errorDetail ?? null}
            providerMode={providerMode}
            level={level}
            drawingInput={controller?.drawingInput ?? null}
            subMode={guessSubMode}
            onSubModeChange={(next) => {
              if (next === "top3" && guessSubMode === "other") setReturnedToTop3(true);
              setGuessSubMode(next);
            }}
            onAccept={() => ignoreRefused(() => controller?.decideAccept())}
            onCorrect={(rank) => ignoreRefused(() => controller?.decideCorrect(rank))}
            onOverride={(label) => ignoreRefused(() => controller?.decideOverride(label))}
            onRedraw={handleRedraw}
            onRetry={() => {
              void controller?.retryPrediction();
            }}
          />
        ) : showFirstRecommendation ? (
          <ObjectRecommendationChips items={recommendedObjects} testId="r83-canvas-rec-chips" />
        ) : null}
      </R83Bubble>
      {stamp && (
        <StickerStage
          key={snapshot.attemptId ?? stamp.label}
          stamp={stamp}
          bubbleRef={bubbleRef}
          onThrowStart={() => setStickerThrowing(true)}
        />
      )}
      {!hideForThrow && (
        <div className="r83-hint" role="note" style={{ opacity: 1 }}>
          {hintText}
        </div>
      )}
      {nui && <HandLegend />}
      <R83SkipBar visible={devTools} label={skipLabel} onSkip={handleSkip} />
    </ScreenFrame>
  );
}
