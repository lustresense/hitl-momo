"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import type { DrawingFlowScreenProps } from "@/src/features/shared/screen-types";
import { CANVAS_COPY } from "@/src/domain/copy/canvas";
import { getMissionConfigForLevel } from "@/src/domain/mission-config";
import { takeFirstCorrectionRelief, type MomoBeat } from "@/src/domain/momo-script";
import {
  collectScreenObstacles,
  MomoStage,
  padRect,
  poseRect,
  SpeechBubble,
  rectIntersectionArea,
  resolveSafeMomoSpot,
  ScreenFrame,
  type AnchorName,
  type MomoStageHandle,
  type SpeechBubbleHandle,
} from "@/src/features/shared";
import { SkipBar } from "@/src/features/shared/SkipBar";
import { SketchbookSmokeCanvas } from "@/src/features/shared/SketchbookSmokeCanvas";
import { CanvasCursor, HandLegend } from "@/src/nui/react";
import { prefersReducedMotion } from "@/src/features/world/world-ui-helpers";
import { GuessPanel, type GuessSubMode } from "./GuessPanel";
import { GuessRing } from "./GuessRing";
import { MissionBulb } from "./MissionBulb";
import { ObjectRecommendationChips } from "./ObjectRecommendationChips";
import { StickerStage } from "./StickerStage";
import { Toolbar } from "./Toolbar";
import { useLevel1ToolGuide } from "./useLevel1ToolGuide";
import { resolveCanvasMomoVisual, useCanvasBridge } from "./useCanvasBridge";
import { useControlMode, isGestureUi } from "@/src/features/shared/control-mode";
import "./canvas.css";

/** Level yang sudah pernah menampilkan rekomendasi awal di kanvas pada sesi ini (tidak diulang di gambar ke-2+). */
const seenRecommendationLevels = new Set<string>();

/** Khusus pengujian: reset daftar level yang sudah melihat rekomendasi awal kanvas. */
export function resetCanvasRecommendationsForTest(): void {
  seenRecommendationLevels.clear();
}

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const GUESS_HINT =
  "Arahkan tangan ke pilihan · cubit dan tahan = pilih · angka 1 2 3 = pilih cepat";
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
  const bubbleRef = useRef<SpeechBubbleHandle | null>(null);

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
  const [introDrawLocked, setIntroDrawLocked] = useState<boolean>(
    () => isCanvasPage && !seenRecommendationLevels.has(level.levelId) && snapshot.cyclesCompleted === 0 && drawingRevision === 0,
  );

  useEffect(() => {
    const shouldLock =
      isCanvasPage && !seenRecommendationLevels.has(level.levelId) && snapshot.cyclesCompleted === 0 && drawingRevision === 0;
    if (!shouldLock) {
      setIntroDrawLocked(false);
      return;
    }
    setIntroDrawLocked(true);
    const id = window.setTimeout(() => {
      setIntroDrawLocked(false);
      setMomoFlapKey((k) => k + 1);
    }, 800);
    return () => window.clearTimeout(id);
  }, [isCanvasPage, level.levelId, snapshot.cyclesCompleted, drawingRevision]);

  useIsoLayoutEffect(() => {
    const paper = paperRef.current;
    if (!paper || typeof window === "undefined" || phase !== "drawing" || stamp) return;
    if (prefersReducedMotion()) {
      gsap.set(paper, { opacity: 1, y: 0 });
      return;
    }
    const screenRoot = paper.closest<HTMLElement>('[data-testid="r83-canvas-screen"]');
    const ctx = gsap.context(() => {
      gsap.fromTo(
        paper,
        { opacity: 0, y: -28 },
        { opacity: 1, y: 0, duration: 0.52, ease: "power3.out", clearProps: "transform" },
      );
      if (screenRoot) {
        const ui = screenRoot.querySelectorAll(".draw-tools, .drawing-corner");
        const hint = screenRoot.querySelector(".r83-hint");
        if (ui.length) {
          gsap.fromTo(
            ui,
            { opacity: 0, y: -14 },
            { opacity: 1, y: 0, duration: 0.44, delay: 0.1, stagger: 0.06, ease: "power3.out", clearProps: "transform" },
          );
        }
        if (hint) {
          gsap.fromTo(
            hint,
            { y: 10 },
            { y: 0, duration: 0.36, delay: 0.14, ease: "power2.out", clearProps: "transform" },
          );
        }
      }
    }, screenRoot ?? paper);
    return () => ctx.revert();
  }, [level.levelId, drawingRevision, phase, stamp]);

  const isDrawingLive = isCanvasPage && !missionOpen && !introDrawLocked;
  const controlMode = useControlMode();
  const { nui, canvasCtrl, ctrlState } = useCanvasBridge({
    levelId: level.levelId,
    cyclesCompleted: snapshot.cyclesCompleted,
    drawingRevision,
    isDrawingLive,
    isCanvasMode: isCanvasPage && !introDrawLocked,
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

  const toolGuide = useLevel1ToolGuide({
    stage: level.stage,
    isDrawingLive,
    cyclesCompleted: snapshot.cyclesCompleted,
    hasInk: ctrlState.hasInk,
  });

  const showFirstRecommendation =
    isCanvasPage && !introRecDismissed && !ctrlState.hasInk && recommendedObjects.length > 0;
  const targetAnchor: AnchorName = phase === "drawing" && !stamp ? "corner" : "side";
  const [momoFlapKey, setMomoFlapKey] = useState(0);
  const [momoWaveKey, setMomoWaveKey] = useState(0);
  const [momoPointKey, setMomoPointKey] = useState(0);
  const [momoPointSide, setMomoPointSide] = useState<"left" | "right">("right");
  const [quietWhileDrawing, setQuietWhileDrawing] = useState(false);
  const [correctionRelief, setCorrectionRelief] = useState<MomoBeat | null>(null);
  const brushPointRef = useRef<{ x: number; y: number } | null>(null);
  const lastEvadeAtRef = useRef(0);
  const reliefTimersRef = useRef<number[]>([]);
  const momoFlightSeqRef = useRef(0);

  useEffect(() => () => {
    for (const id of reliefTimersRef.current) window.clearTimeout(id);
    reliefTimersRef.current = [];
  }, []);

  useEffect(() => {
    if (!stamp) setCorrectionRelief(null);
  }, [stamp]);

  const triggerCorrectionRelief = useCallback(() => {
    const beats = takeFirstCorrectionRelief();
    if (!beats || beats.length === 0) return;
    for (const id of reliefTimersRef.current) window.clearTimeout(id);
    reliefTimersRef.current = [];
    setCorrectionRelief(beats[0]!);
    if (beats[1]) reliefTimersRef.current.push(window.setTimeout(() => setCorrectionRelief(beats[1]!), 750));
    if (beats[2]) reliefTimersRef.current.push(window.setTimeout(() => setCorrectionRelief(beats[2]!), 1500));
    reliefTimersRef.current.push(window.setTimeout(() => setCorrectionRelief(null), 2300));
  }, []);

  const isGuessingPhase = !stamp && (phase === "predicting" || phase === "evaluating" || phase === "prediction-error");

  const flySafeCanvas = useCallback((desiredX: number, desiredY: number, scale = 0.64, durMs = 640) => {
    if (typeof window === "undefined") return;
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 720;
    const mBase = momoRef.current?.base() ?? { w: 176, h: 261 };
    const ink = canvasCtrl.getDrawingViewportRect();
    const extra = ink ? [padRect(ink, 44)] : [];
    const spot = resolveSafeMomoSpot({
      vp: { w: vw, h: vh },
      momoBase: mBase,
      bubbleSize: isGuessingPhase
        ? { w: 460, h: 420 }
        : { w: showFirstRecommendation ? 420 : 300, h: showFirstRecommendation ? 130 : 80 },
      desired: { x: desiredX, y: desiredY, scale, preferredBubbleSide: desiredX < vw * 0.5 ? "left" : "right" },
      focusPoint: ink ? { x: (ink.left + ink.right) / 2, y: (ink.top + ink.bottom) / 2 } : undefined,
      obstacles: collectScreenObstacles(extra),
    });
    setMomoPointSide(spot.pointSide);
    const seq = ++momoFlightSeqRef.current;
    void momoRef.current?.flyToPoint({ x: spot.x, y: spot.y, s: spot.s }, durMs, 6).then(() => {
      if (seq === momoFlightSeqRef.current) momoRef.current?.squash();
    });
  }, [canvasCtrl, isGuessingPhase, showFirstRecommendation]);

  useEffect(() => {
    const vw = typeof window !== "undefined" ? window.innerWidth || 1280 : 1280;
    const vh = typeof window !== "undefined" ? window.innerHeight || 720 : 720;
    if (showFirstRecommendation) {
      setMomoFlapKey((k) => k + 1);
      setMomoWaveKey((k) => k + 1);
      flySafeCanvas(Math.max(76, Math.min(132, vw * 0.085)), Math.max(96, Math.min(150, vh * 0.16)), 0.64, 650);
      return;
    }
    setMomoFlapKey((k) => k + 1);
    if (targetAnchor === "side") {
      flySafeCanvas(Math.max(76, Math.min(132, vw * 0.085)), Math.max(96, Math.min(150, vh * 0.16)), isGuessingPhase ? 0.66 : 0.64, 650);
    } else {
      flySafeCanvas(Math.max(76, Math.min(132, vw * 0.085)), Math.max(96, Math.min(150, vh * 0.16)), 0.64, 650);
    }
  }, [targetAnchor, isGuessingPhase, showFirstRecommendation, flySafeCanvas]);

  // Auto-quiet bubble after > 1.2s active drawing + live brush gaze + auto-evade approaching strokes
  useEffect(() => {
    if (!isDrawingLive) {
      setQuietWhileDrawing(false);
      brushPointRef.current = null;
      return;
    }
    let quietTimer: number | null = null;
    let activeDraw = false;
    const armQuiet = () => {
      if (quietTimer !== null) return;
      quietTimer = window.setTimeout(() => {
        quietTimer = null;
        if (activeDraw) setQuietWhileDrawing(true);
      }, 1200);
    };
    const clearQuiet = () => {
      activeDraw = false;
      if (quietTimer !== null) { window.clearTimeout(quietTimer); quietTimer = null; }
      setQuietWhileDrawing(false);
    };
    let lastEvadeCheckAt = 0;
    const maybeEvade = (px: number, py: number) => {
      const now = performance.now();
      if (now - lastEvadeAtRef.current < 480 || now - lastEvadeCheckAt < 180) return;
      lastEvadeCheckAt = now;
      const mHandle = momoRef.current;
      if (!mHandle) return;
      const mRect = poseRect(mHandle.pose(), mHandle.base());
      const ink = canvasCtrl.getDrawingViewportRect();
      const nearBrush = Math.hypot(px - mHandle.pose().x, py - mHandle.pose().y) < Math.max(mRect.width, mRect.height) * 0.6 + 48;
      const nearInk = ink ? rectIntersectionArea(mRect, padRect(ink, 48)) > 0 : false;
      if (!nearBrush && !nearInk) return;
      lastEvadeAtRef.current = now;
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 720;
      setMomoFlapKey((k) => k + 1);
      flySafeCanvas(Math.max(72, Math.min(120, vw * 0.075)), Math.max(84, Math.min(128, vh * 0.13)), 0.6, 480);
    };

    const canvas = canvasRef.current;
    const onDown = (e: PointerEvent) => { activeDraw = true; brushPointRef.current = { x: e.clientX, y: e.clientY }; armQuiet(); maybeEvade(e.clientX, e.clientY); };
    const onMove = (e: PointerEvent) => { if (!activeDraw) return; brushPointRef.current = { x: e.clientX, y: e.clientY }; maybeEvade(e.clientX, e.clientY); };
    const onUp = () => clearQuiet();
    canvas?.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    const unsubNui = nui?.subscribeSample((sample, chrome) => {
      if (!sample.inFrame) return;
      brushPointRef.current = { x: sample.x, y: sample.y };
      if (sample.pinch && !chrome && ctrlState.activeTool === "pencil") {
        activeDraw = true;
        armQuiet();
        maybeEvade(sample.x, sample.y);
      } else if (!sample.pinch && activeDraw) {
        clearQuiet();
      }
    });
    return () => {
      clearQuiet();
      unsubNui?.();
      canvas?.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [isDrawingLive, nui, canvasCtrl, ctrlState.activeTool, flySafeCanvas]);

  useEffect(() => {
    setQuietWhileDrawing(false);
  }, [ctrlState.activeTool, ctrlState.idleReady]);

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
    const bp = brushPointRef.current;
    if (bp) return { left: bp.x - 8, top: bp.y - 8, right: bp.x + 8, bottom: bp.y + 8, width: 16, height: 16 } as DOMRect;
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
  const bubbleClasses = [
    showFirstRecommendation ? "r83-bubble--rec" : "",
    level.stage === 3 ? "is-smoked" : "",
  ].filter(Boolean).join(" ") || undefined;
  const nuiStatus = nui?.getStatus() ?? { handAttached: false, simOn: false };
  const isGestureMode = isGestureUi(controlMode, nuiStatus.handAttached || nuiStatus.simOn);
  const hintText = isGestureMode
    ? (stamp ? STICKER_HINT : phase !== "drawing" ? GUESS_HINT : CANVAS_COPY.hint)
    : (stamp ? "Klik Lempar untuk menjatuhkan benda · atau klik Gambar lagi" : phase !== "drawing" ? "Klik pilihan jawabanmu · angka 1 2 3 = pilih cepat" : "Klik & geser di kertas untuk menggambar · Z = Mundur · X = Maju");

  return (
    <ScreenFrame variant="page" testId="r83-canvas-screen" ariaLabel={CANVAS_COPY.screenLabel(level.stage)}>
      {nui && isCanvasPage && !introDrawLocked && <CanvasCursor tool={ctrlState.activeTool} paperRef={paperRef} />}
      {!stamp && (
        <div ref={paperRef} className="sk-wrap" id="skw" data-testid="r83-paper-wrap" style={showGuessPanel ? { visibility: "hidden", opacity: 0, pointerEvents: "none" } : undefined}>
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
      {level.stage === 3 && !stamp ? (
        <SketchbookSmokeCanvas
          mode="canvas"
          active
          className="sb-smoke-layer--canvas"
          testId="sb-canvas-l3-smoke"
        />
      ) : null}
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
        usedTools={toolGuide.usedTools}
        onSelectTool={(tool) => {
          toolGuide.markToolUsed(tool);
          canvasCtrl.selectTool(tool);
        }}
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
        from={
          typeof window !== "undefined" && !prefersReducedMotion()
            ? { x: (window.innerWidth || 1280) + 140, y: (window.innerHeight || 720) * 0.34, s: 0.72, r: -16 }
            : undefined
        }
        expression={correctionRelief ? correctionRelief.mood : momoVisual.expression}
        fog={level.stage === 2 ? 0.22 : 0}
        flapKey={momoFlapKey}
        waveKey={momoWaveKey}
        pointKey={momoPointKey}
        pointSide={momoPointSide}
        gazeTarget={gazeTarget}
      />
      <SpeechBubble
        ref={bubbleRef}
        anchor={targetAnchor}
        momoRef={momoRef}
        text={
          correctionRelief
            ? correctionRelief.line
            : introDrawLocked && showFirstRecommendation
              ? CANVAS_COPY.momo.recommendIntro(level.stage)
              : toolGuide.prompt ?? momoVisual.text
        }
        visible={!hideForThrow && !quietWhileDrawing}
        className={bubbleClasses}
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
            onCorrect={(rank) => { triggerCorrectionRelief(); ignoreRefused(() => controller?.decideCorrect(rank)); }}
            onOverride={(label) => { triggerCorrectionRelief(); ignoreRefused(() => controller?.decideOverride(label)); }}
            onRedraw={handleRedraw}
            onRetry={() => {
              void controller?.retryPrediction();
            }}
          />
        ) : showFirstRecommendation ? (
          <ObjectRecommendationChips items={recommendedObjects} testId="r83-canvas-rec-chips" />
        ) : null}
      </SpeechBubble>
      {stamp && (
        <StickerStage
          key={snapshot.attemptId ?? stamp.label}
          stamp={stamp}
          bubbleRef={bubbleRef}
          onThrowStart={() => {
            setMomoFlapKey((k) => k + 1);
            setStickerThrowing(true);
          }}
        />
      )}
      {!hideForThrow && (
        <div className="r83-hint" role="note" style={{ opacity: 1 }}>
          {hintText}
        </div>
      )}
      {nui && <HandLegend />}
      <SkipBar visible={devTools} label={skipLabel} onSkip={handleSkip} />
    </ScreenFrame>
  );
}
