"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import type { GameplayScreenProps } from "@/src/features/shared/screen-types";
import type { MomoExpression } from "@/src/components/momo/momo-engine";
import { SketchbookStageLayer } from "./SketchbookStageLayer";
import { CloudBand } from "@/src/components/ui/SkyBackdrop";
import { WORLD_COPY, formatWorldFailReason, normalizeWorldStage } from "@/src/domain/copy/world";
import { recordCompletedStage } from "@/src/app/level-progress";
import { BubbleDialogueFooter } from "@/src/features/shared/BubbleDialogueFooter";
import { useControlMode } from "@/src/features/shared/control-mode";
import { MomoStage, type MomoStageHandle } from "@/src/features/shared/MomoStage";
import { SpeechBubble, type SpeechBubbleHandle } from "@/src/features/shared/SpeechBubble";
import { collectScreenObstacles, padRect, resolveSafeMomoSpot } from "@/src/features/shared/momo-safe-flight";
import { SkipBar } from "@/src/features/shared/SkipBar";
import { ScreenFrame } from "@/src/features/shared/ScreenFrame";
import type { AnchorName } from "@/src/features/shared/bubble-placement";
import { NuiProvider, useOptionalNui } from "@/src/nui";
import { FailPanel } from "./FailPanel";
import { FallFxOverlay } from "./FallFxOverlay";
import { WorldVectorLayer, type WorldVectorLayerHandle } from "./WorldVectorLayer";
import { GameplayHud } from "./GameplayHud";
import { Placement } from "./Placement";
import { PostPlaceGate, getPostPlaceBubbleSpec, type PostPlaceMode } from "./PostPlaceGate";
import { DEFAULT_WORLD_BOUNDS } from "./placement-controller";
import { SKY_TRANSITION_DURATIONS, computeSkyTransitionSpec } from "./sky-transition";
import { SuccessPanel, type SuccessFooterState } from "./SuccessPanel";
import { useWorldRuntime } from "./useWorldRuntime";
import { useWorldSkip } from "./useWorldSkip";
import { mapWorldMood, prefersReducedMotion, useIsoLayoutEffect } from "./world-ui-helpers";
import "./world.css";

interface BubbleState {
  readonly anchor: AnchorName;
  readonly mood: MomoExpression;
  readonly text: string;
}

function WorldScreenInner({
  level,
  snapshot,
  phase,
  controller,
  characterDisplayName,
  creations,
  onCreationsChange,
  onBumpDrawingRevision,
  onBackToLevels,
  onWon,
  devTools = false,
  onDemoAttempt,
}: GameplayScreenProps) {
  const stage = normalizeWorldStage(level.stage);
  const rootRef = useRef<HTMLElement | null>(null);
  const [overlayHost, setOverlayHost] = useState<HTMLElement | null>(null);
  const setRootNode = useCallback((el: HTMLElement | null) => {
    rootRef.current = el;
    setOverlayHost(el);
  }, []);
  const cameraRef = useRef<HTMLDivElement | null>(null);
  const nearRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const worldRef = useRef<HTMLDivElement | null>(null);
  const vectorLayerRef = useRef<WorldVectorLayerHandle | null>(null);
  const momoRef = useRef<MomoStageHandle | null>(null);
  const bubbleRef = useRef<SpeechBubbleHandle | null>(null);

  const runtime = useWorldRuntime({
    canvasRef, level, snapshot, controller, creations,
    onCreationsChange, onBumpDrawingRevision, onBackToLevels,
    onVisualSync: (visual) => vectorLayerRef.current?.sync(visual),
  });

  const [winLine, setWinLine] = useState("");
  const [winFooter, setWinFooter] = useState<SuccessFooterState | null>(null);
  const controlMode = useControlMode();
  const camGestureUi = controlMode === "cam";
  const [postPlaceMode, setPostPlaceMode] = useState<PostPlaceMode>("none");
  const [isDescending, setIsDescending] = useState(false);
  const [riseBubbleHidden, setRiseBubbleHidden] = useState(false);
  const didInitialDescentRef = useRef(false);
  const descendCtxRef = useRef<gsap.Context | null>(null);
  const prevPhaseRef = useRef(phase);
  const cameFromRepositionRef = useRef(false);
  const risingActionRef = useRef<"createAnother" | "redraw">("createAnother");
  const lastEscortAtRef = useRef(0);
  const lastPlayerYRef = useRef<number | null>(null);
  const firstDragDemoDoneRef = useRef(false);
  const momoFlightSeqRef = useRef(0);
  const [momoFlapKey, setMomoFlapKey] = useState(0);
  const [momoPointKey, setMomoPointKey] = useState(0);
  const [momoPointSide, setMomoPointSide] = useState<"left" | "right">("left");
  const [bubble, setBubble] = useState<BubbleState>(() => ({
    anchor: "corner",
    mood: mapWorldMood("Semangat"),
    text: WORLD_COPY.placement.fallingBubble,
  }));

  const handleReposition = useCallback(() => {
    cameFromRepositionRef.current = true;
    runtime.reposition();
  }, [runtime]);

  const handleStartRising = useCallback((action: "createAnother" | "redraw" = "createAnother") => {
    risingActionRef.current = action;
    setRiseBubbleHidden(false);
    setMomoFlapKey((k) => k + 1);
    setPostPlaceMode("rising");
  }, []);

  const descendToWorld = useCallback((withSticker = false) => {
    const root = rootRef.current;
    const cam = cameraRef.current;
    const near = nearRef.current;
    if (!root || !cam) return;
    descendCtxRef.current?.revert();
    if (prefersReducedMotion()) {
      gsap.set(cam, { clearProps: "transform" });
      if (near) gsap.set(near, { opacity: 0, clearProps: "transform" });
      setIsDescending(false);
      return;
    }
    const vh = typeof window !== "undefined" ? window.innerHeight || 720 : 720;
    const spec = computeSkyTransitionSpec("descend", { viewportHeight: vh, withSticker });
    const dur = spec.camera.durationS;
    setIsDescending(true);
    descendCtxRef.current = gsap.context(() => {
      gsap.fromTo(
        cam,
        { y: vh * 2, force3D: true },
        {
          y: 0,
          duration: dur,
          ease: spec.camera.ease,
          force3D: true,
          onComplete: () => {
            setIsDescending(false);
            gsap.set(cam, { clearProps: "transform" });
          },
        },
      );
      if (near && !spec.skipNearClouds) {
        if (withSticker) {
          // Continue upward cloud momentum right from StickerStage throwClouds without flashing to 0
          gsap.set(near, { y: vh * 0.14, opacity: 0.82 });
          gsap.to(near, { y: -vh * 1.05, duration: dur, ease: "power2.out" });
          gsap.to(near, { opacity: 0, duration: dur * 0.72, delay: dur * 0.22, ease: "power2.in" });
        } else {
          gsap.set(near, { y: vh * 0.95, opacity: 0 });
          gsap.to(near, { y: -vh * 0.95, duration: dur, ease: "power1.inOut" });
          gsap.to(near, {
            keyframes: [
              { opacity: 0.78, duration: dur * 0.22 },
              { opacity: 0.78, duration: dur * 0.5 },
              { opacity: 0, duration: dur * 0.28 },
            ],
          });
        }
      }
    }, root);
  }, []);

  useEffect(() => () => {
    descendCtxRef.current?.revert();
    descendCtxRef.current = null;
  }, []);

  useIsoLayoutEffect(() => {
    if (didInitialDescentRef.current) return;
    didInitialDescentRef.current = true;
    if (phase === "falling") {
      descendToWorld(true);
    }
  }, [phase, descendToWorld]);
  const handleRiseComplete = useCallback(() => {
    if (risingActionRef.current === "redraw") runtime.redraw();
    else runtime.createAnother();
  }, [runtime]);
  const handleStartPlay = useCallback(() => setPostPlaceMode("none"), []);
  const worldSkip = useWorldSkip({
    stage, phase, postPlaceMode, runtime, canvasRef, attemptId: snapshot.attemptId, onDemoAttempt,
    onStartRising: () => handleStartRising("createAnother"), onRiseComplete: handleRiseComplete,
    onStartPlay: handleStartPlay,
  });

  useEffect(() => {
    const prevPhase = prevPhaseRef.current;
    prevPhaseRef.current = phase;
    if (phase === "falling") cameFromRepositionRef.current = false;
    if (phase !== "gameplay" || runtime.outcome !== null) {
      setPostPlaceMode((cur) => (cur === "rising" && phase === "gameplay" && runtime.outcome === "fail" ? cur : "none"));
      return;
    }
    if (prevPhase === "placing") {
      if (cameFromRepositionRef.current) {
        cameFromRepositionRef.current = false;
        setPostPlaceMode("reposition-ready");
        return;
      }
      const placedCount = Math.max(1, creations.snapshot().length);
      const minDrawings = level.minDrawings ?? 2;
      setPostPlaceMode(placedCount < minDrawings ? "need-more" : "ready-play");
    }
  }, [phase, runtime.outcome, creations, level.minDrawings]);

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    const cam = cameraRef.current;
    const near = nearRef.current;
    if (!root || !cam) return;
    if (postPlaceMode !== "rising") {
      setRiseBubbleHidden(false);
      return;
    }
    const dur = SKY_TRANSITION_DURATIONS.nextRiseS;
    const vh = typeof window !== "undefined" ? window.innerHeight || 720 : 720;
    if (prefersReducedMotion()) {
      const hideId = window.setTimeout(() => setRiseBubbleHidden(true), 120);
      return () => { window.clearTimeout(hideId); };
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(cam, { y: 0, force3D: true }, { y: vh * 2, duration: dur, ease: "power3.inOut", force3D: true });
      if (near) {
        gsap.set(near, { y: -vh * 1.1, opacity: 0 });
        gsap.to(near, { y: vh * 1.1, duration: dur, ease: "power2.inOut" });
        gsap.to(near, {
          keyframes: [
            { opacity: 0.9, duration: dur * 0.22, ease: "power2.out" },
            { opacity: 0.85, duration: dur * 0.5, ease: "none" },
            { opacity: 0, duration: dur * 0.28, ease: "power2.in" },
          ],
        });
      }
    }, root);
    const hideId = window.setTimeout(() => setRiseBubbleHidden(true), Math.round(dur * 1000));
    return () => { window.clearTimeout(hideId); ctx.revert(); };
  }, [postPlaceMode]);

  useEffect(() => {
    if (postPlaceMode === "rising") {
      momoFlightSeqRef.current += 1;
      void momoRef.current?.moveTo("corner", 1700);
      setBubble(getPostPlaceBubbleSpec("rising", 1, level.minDrawings ?? 2, stage, characterDisplayName));
      return;
    }
    const flySafe = (desiredX: number, desiredY: number, focusPoint?: { x: number; y: number }, durMs = 680) => {
      if (typeof window === "undefined") return;
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 720;
      const mBase = momoRef.current?.base() ?? { w: 176, h: 261 };
      const tm = canvasRef.current ? (() => {
        const px = Number(canvasRef.current?.dataset.playerX);
        const py = Number(canvasRef.current?.dataset.playerY);
        const rect = canvasRef.current?.getBoundingClientRect();
        if (!rect || !Number.isFinite(px) || !Number.isFinite(py)) return null;
        const scale = Number(canvasRef.current?.dataset.worldScale) || Math.min(rect.width / DEFAULT_WORLD_BOUNDS.width, rect.height / DEFAULT_WORLD_BOUNDS.height);
        const ox = Number(canvasRef.current?.dataset.worldOffsetX) || (rect.width - DEFAULT_WORLD_BOUNDS.width * scale) / 2;
        const oy = Number(canvasRef.current?.dataset.worldOffsetY) || (rect.height - DEFAULT_WORLD_BOUNDS.height * scale) / 2;
        return { left: rect.left + ox + px * scale, top: rect.top + oy + py * scale, width: 24 * scale, height: 40 * scale };
      })() : null;
      const extra = tm ? [padRect({ ...tm, right: tm.left + tm.width, bottom: tm.top + tm.height }, 72, 56)] : [];
      const spot = resolveSafeMomoSpot({
        vp: { w: vw, h: vh },
        momoBase: mBase,
        bubbleSize: { w: 300, h: 86 },
        desired: { x: desiredX, y: desiredY, scale: 0.62, preferredBubbleSide: desiredX < vw * 0.45 ? "left" : "right" },
        focusPoint,
        obstacles: collectScreenObstacles(extra),
      });
      setMomoPointSide(spot.pointSide);
      setMomoFlapKey((k) => k + 1);
      const seq = ++momoFlightSeqRef.current;
      void momoRef.current?.flyToPoint({ x: spot.x, y: spot.y, s: spot.s }, durMs).then(() => {
        if (seq === momoFlightSeqRef.current) momoRef.current?.squash();
      });
    };

    if (runtime.outcome === "fail") {
      momoFlightSeqRef.current += 1;
      void momoRef.current?.moveTo("mid", 650);
      setBubble({ anchor: "mid", mood: mapWorldMood("Berpikir"), text: formatWorldFailReason(runtime.failReason, characterDisplayName) });
      return;
    }
    if (runtime.outcome === "success") {
      momoFlightSeqRef.current += 1;
      void momoRef.current?.moveTo("side", 800);
      setBubble({ anchor: "side", mood: mapWorldMood("Bangga"), text: winLine || WORLD_COPY.win.lines(stage, characterDisplayName)[0]! });
      return;
    }
    const vw = typeof window !== "undefined" ? window.innerWidth || 1280 : 1280;
    const vh = typeof window !== "undefined" ? window.innerHeight || 720 : 720;
    if (phase === "falling") {
      flySafe(vw * 0.14, vh * 0.2, undefined, 950);
      setBubble({ anchor: "corner", mood: mapWorldMood("Semangat"), text: WORLD_COPY.placement.fallingBubble });
    } else if (phase === "placing") {
      flySafe(vw * 0.14, vh * 0.18, undefined, 680);
      setBubble({ anchor: "corner", mood: mapWorldMood("Semangat"), text: WORLD_COPY.placement.landedBubble });
    } else if (postPlaceMode !== "none") {
      flySafe(vw * 0.15, vh * 0.22, undefined, 680);
      const placedCount = Math.max(1, creations.snapshot().length);
      setBubble(getPostPlaceBubbleSpec(postPlaceMode, placedCount, level.minDrawings ?? 2, stage, characterDisplayName));
    } else if (runtime.stuck) {
      flySafe(vw * 0.72, vh * 0.18, { x: vw - 110, y: 40 }, 620);
      setMomoPointKey((k) => k + 1);
      setBubble({ anchor: "corner", mood: mapWorldMood("Berpikir"), text: WORLD_COPY.gameplay.stuckBubble(characterDisplayName) });
    } else {
      flySafe(vw * 0.14, vh * 0.18, undefined, 680);
      setBubble({ anchor: "corner", mood: mapWorldMood("Semangat"), text: WORLD_COPY.gameplay.playBubble(characterDisplayName) });
    }
  }, [phase, postPlaceMode, runtime.outcome, runtime.failReason, runtime.stuck, characterDisplayName, stage, winLine, creations, level.minDrawings]);

  useEffect(() => {
    if (phase !== "gameplay" || postPlaceMode !== "none" || runtime.outcome !== null) return;
    const id = window.setInterval(() => {
      const now = performance.now();
      const canvas = canvasRef.current;
      if (!canvas) return;
      const px = Number(canvas.dataset.playerX);
      const py = Number(canvas.dataset.playerY);
      const rect = canvas.getBoundingClientRect();
      if (!Number.isFinite(px) || !Number.isFinite(py) || rect.width <= 0) return;
      if (lastPlayerYRef.current !== null && py - lastPlayerYRef.current < -8) {
        setMomoFlapKey((k) => k + 1);
      }
      lastPlayerYRef.current = py;
      if (now - lastEscortAtRef.current < 2500) return;
      const xRatio = px / DEFAULT_WORLD_BOUNDS.width;
      const zoneX = xRatio < 0.35 ? rect.width * 0.16 : xRatio < 0.7 ? rect.width * 0.44 : rect.width * 0.64;
      const scale = Number(canvas.dataset.worldScale) || Math.min(rect.width / DEFAULT_WORLD_BOUNDS.width, rect.height / DEFAULT_WORLD_BOUNDS.height);
      const ox = Number(canvas.dataset.worldOffsetX) || (rect.width - DEFAULT_WORLD_BOUNDS.width * scale) / 2;
      const oy = Number(canvas.dataset.worldOffsetY) || (rect.height - DEFAULT_WORLD_BOUNDS.height * scale) / 2;
      const tmRect = { left: rect.left + ox + px * scale, top: rect.top + oy + py * scale, width: 24 * scale, height: 40 * scale };
      const spot = resolveSafeMomoSpot({
        vp: { w: window.innerWidth || 1280, h: window.innerHeight || 720 },
        momoBase: momoRef.current?.base() ?? { w: 176, h: 261 },
        bubbleSize: { w: 280, h: 78 },
        desired: { x: rect.left + zoneX, y: Math.max(96, window.innerHeight * 0.17), scale: 0.6 },
        focusPoint: { x: tmRect.left + tmRect.width / 2, y: tmRect.top + tmRect.height / 2 },
        obstacles: collectScreenObstacles([padRect({ ...tmRect, right: tmRect.left + tmRect.width, bottom: tmRect.top + tmRect.height }, 72, 56)]),
      });
      if (Math.hypot(spot.x - (momoRef.current?.pose().x ?? 0), spot.y - (momoRef.current?.pose().y ?? 0)) > 64) {
        lastEscortAtRef.current = now;
        setMomoPointSide(spot.pointSide);
        momoFlightSeqRef.current += 1;
        void momoRef.current?.flyToPoint({ x: spot.x, y: spot.y, s: spot.s }, 750);
      }
    }, 1200);
    return () => window.clearInterval(id);
  }, [phase, postPlaceMode, runtime.outcome]);

  useEffect(() => {
    if (stage !== 1 || phase !== "placing" || runtime.outcome !== null) return;
    if (firstDragDemoDoneRef.current || creations.snapshot().length > 0) return;
    if (typeof window === "undefined") return;
    firstDragDemoDoneRef.current = true;
    let cancelled = false;
    let demoTween: gsap.core.Timeline | null = null;
    const cancelDemo = () => {
      cancelled = true;
      demoTween?.kill();
    };
    window.addEventListener("pointerdown", cancelDemo, { once: true });
    const startTimer = window.setTimeout(() => {
      if (cancelled) return;
      const canvas = canvasRef.current;
      const game = runtime.gameRef.current;
      if (!canvas || !game) return;
      const rect = canvas.getBoundingClientRect();
      const ox0 = Number(canvas.dataset.objectX);
      const oy0 = Number(canvas.dataset.objectY);
      const ow = Number(canvas.dataset.objectWidth) || 80;
      const oh = Number(canvas.dataset.objectHeight) || 24;
      if (!Number.isFinite(ox0) || !Number.isFinite(oy0) || rect.width <= 0) return;
      const scale = Number(canvas.dataset.worldScale) || Math.min(rect.width / DEFAULT_WORLD_BOUNDS.width, rect.height / DEFAULT_WORLD_BOUNDS.height);
      const offX = Number(canvas.dataset.worldOffsetX) || (rect.width - DEFAULT_WORLD_BOUNDS.width * scale) / 2;
      const offY = Number(canvas.dataset.worldOffsetY) || (rect.height - DEFAULT_WORLD_BOUNDS.height * scale) / 2;
      const targetX = Math.min(DEFAULT_WORLD_BOUNDS.width - ow - 20, Math.max(ox0 + 130, 355));
      const targetY = Math.max(40, Math.min(oy0 + 24, 248));
      const toScreen = (wx: number, wy: number) => ({
        x: rect.left + offX + (wx + ow * 0.5) * scale,
        y: rect.top + offY + Math.max(24, wy - 36) * scale,
      });
      const pStart = toScreen(ox0, oy0);
      const pEnd = toScreen(targetX, targetY);
      setBubble({ anchor: "corner", mood: mapWorldMood("Semangat"), text: "Kamu bisa geser ini ke sini!" });
      setMomoFlapKey((k) => k + 1);
      const startSeq = ++momoFlightSeqRef.current;
      void momoRef.current?.flyToPoint({ x: pStart.x, y: pStart.y, s: 0.56 }, 520).then(() => {
        if (cancelled || startSeq !== momoFlightSeqRef.current) return;
        const proxy = { x: ox0, y: oy0 };
        demoTween = gsap.timeline({
          onComplete: () => {
            if (cancelled) return;
            game.setPlacement(ox0, oy0);
            const vw = window.innerWidth || 1280;
            const vh = window.innerHeight || 720;
            setBubble({ anchor: "corner", mood: mapWorldMood("Semangat"), text: WORLD_COPY.placement.landedBubble });
            momoFlightSeqRef.current += 1;
            void momoRef.current?.flyToPoint({ x: vw * 0.14, y: vh * 0.18, s: 0.62 }, 620);
          },
        });
        demoTween.to(proxy, {
          x: targetX,
          y: targetY,
          duration: 0.9,
          ease: "power2.inOut",
          onStart: () => {
            momoFlightSeqRef.current += 1;
            void momoRef.current?.flyToPoint({ x: pEnd.x, y: pEnd.y, s: 0.56 }, 900);
          },
          onUpdate: () => { if (!cancelled) game.setPlacement(proxy.x, proxy.y); },
        });
        demoTween.to({}, { duration: 0.45 });
        demoTween.to(proxy, {
          x: ox0,
          y: oy0,
          duration: 0.65,
          ease: "power2.inOut",
          onUpdate: () => { if (!cancelled) game.setPlacement(proxy.x, proxy.y); },
        });
      });
    }, 420);
    return () => {
      window.clearTimeout(startTimer);
      window.removeEventListener("pointerdown", cancelDemo);
      cancelDemo();
    };
  }, [stage, phase, runtime.outcome, runtime.gameRef, creations]);

  const getThinmanRect = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const px = Number(canvas.dataset.playerX);
    const py = Number(canvas.dataset.playerY);
    if (!Number.isFinite(px) || !Number.isFinite(py)) return null;
    const pw = Number(canvas.dataset.playerWidth) || 24;
    const ph = Number(canvas.dataset.playerHeight) || 40;
    const scale = Number(canvas.dataset.worldScale) || Math.min(rect.width / DEFAULT_WORLD_BOUNDS.width, rect.height / DEFAULT_WORLD_BOUNDS.height);
    const offsetX = Number(canvas.dataset.worldOffsetX) || (rect.width - DEFAULT_WORLD_BOUNDS.width * scale) / 2;
    const offsetY = Number(canvas.dataset.worldOffsetY) || (rect.height - DEFAULT_WORLD_BOUNDS.height * scale) / 2;
    return {
      left: rect.left + offsetX + px * scale,
      top: rect.top + offsetY + py * scale,
      width: pw * scale,
      height: ph * scale,
    };
  }, []);

  useIsoLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (runtime.outcome !== "fail" || !canvas || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.to(canvas, {
        keyframes: [
          { x: 8, duration: 0.06 },
          { x: -7, duration: 0.08 },
          { x: 5, duration: 0.08 },
          { x: -3, duration: 0.08 },
          { x: 1.5, duration: 0.08 },
          { x: 0, duration: 0.1 },
        ],
        ease: "sine.inOut",
      });
    }, canvas);
    return () => {
      ctx.revert();
      gsap.set(canvas, { x: 0 });
    };
  }, [runtime.outcome]);

  if (!snapshot.behavior || !snapshot.decision) return null;

  const isRising = postPlaceMode === "rising";

  return (
    <section
      ref={setRootNode}
      className="r83-world-root paper"
      data-testid="r83-world-stage"
      data-phase={phase}
      data-postplace={postPlaceMode}
      data-outcome={runtime.outcome ?? "none"}
      aria-label={WORLD_COPY.gameplay.sceneLabel(stage)}
    >
      <div
        ref={cameraRef}
        className={isRising ? "intro-camera r83-world-camera is-rising" : isDescending ? "intro-camera r83-world-camera is-descending" : "intro-camera r83-world-camera"}
        data-testid="r83-world-camera"
      >
        <div className="cam-screen sky-top" />
        <div className="cam-screen band"><CloudBand layer="far" /></div>
        <div className="cam-screen world-screen">
          <div className="stage" data-l={stage}>
            <div ref={worldRef} className="world">
              <SketchbookStageLayer stage={stage} paused={isRising} />
              <canvas
                ref={canvasRef}
                width={800}
                height={450}
                className="r83-world-canvas"
                data-testid="r83-game-canvas"
                aria-label={`Dunia ${characterDisplayName} 2D`}
              />
              <WorldVectorLayer ref={vectorLayerRef} />
              <FallFxOverlay phase={phase} canvasRef={canvasRef} />
              <Placement
                active={phase === "placing" && runtime.outcome === null}
                canvasRef={canvasRef}
                worldRef={worldRef}
                overlayHost={overlayHost}
                gameRef={runtime.gameRef}
                bubbleRef={bubbleRef}
                creations={creations}
                onExit={onBackToLevels}
                onRedraw={runtime.redraw}
              />
            </div>
          </div>
        </div>
      </div>

      <div ref={nearRef} className={isRising || isDescending ? "intro-near on" : "intro-near"} data-testid="r83-world-near-clouds" aria-hidden="true">
        <CloudBand layer="near" />
      </div>

      <PostPlaceGate
        mode={postPlaceMode}
        stage={stage}
        bubbleRef={bubbleRef}
        onStartRising={() => handleStartRising("createAnother")}
        onRiseComplete={handleRiseComplete}
        onStartPlay={handleStartPlay}
      />
      <GameplayHud
        active={phase === "gameplay" && postPlaceMode === "none"}
        stage={stage}
        outcome={runtime.outcome}
        stuck={runtime.stuck}
        gameRef={runtime.gameRef}
        onExit={onBackToLevels}
        onReposition={handleReposition}
        onRedraw={() => handleStartRising("createAnother")}
      />
      {runtime.outcome === "success" ? (
        <SuccessPanel
          stage={stage}
          characterDisplayName={characterDisplayName}
          bubbleRef={bubbleRef}
          onWin={() => { recordCompletedStage(level.stage); onWon?.(); }}
          onLineChange={setWinLine}
          onFooterStateChange={setWinFooter}
          onContinue={runtime.finishWin}
        />
      ) : null}

      {runtime.error ? (
        <div className="k-chip bad r83-place-error" role="alert" data-testid="r83-world-error">
          {runtime.error}
        </div>
      ) : null}

      <MomoStage
        ref={momoRef}
        at={phase === "falling" ? "side" : "corner"}
        expression={stage === 3 && runtime.outcome !== "success" ? "Khawatir" : bubble.mood}
        fog={level.stage === 2 ? 0.22 : 0}
        className={stage === 3 ? "s2-momo--under-smoke" : undefined}
        flapKey={momoFlapKey}
        pointKey={momoPointKey}
        pointSide={momoPointSide}
        gazeTarget={getThinmanRect}
      />

      <SpeechBubble
        ref={bubbleRef}
        text={bubble.text}
        visible={!riseBubbleHidden}
        anchor={bubble.anchor}
        momoRef={momoRef}
        className={[
          stage === 3 ? "is-smoked" : "",
          runtime.outcome === "success" && winFooter && !winFooter.isFinalStep && !camGestureUi ? "is-clickable-step" : "",
        ].filter(Boolean).join(" ") || undefined}
        onClick={
          runtime.outcome === "success" && winFooter && !winFooter.isFinalStep && !camGestureUi
            ? winFooter.onNext
            : undefined
        }
        extra={
          runtime.outcome === "fail" && !isRising ? (
            <FailPanel
              onRetry={runtime.retry}
              onReposition={handleReposition}
              onRedraw={() => handleStartRising("redraw")}
            />
          ) : runtime.outcome === "success" && winFooter ? (
            <BubbleDialogueFooter
              stepIndex={winFooter.stepIndex}
              totalSteps={winFooter.totalSteps}
              isFinalStep={winFooter.isFinalStep}
              onNext={winFooter.onNext}
              testId="r83-win-next"
            />
          ) : undefined
        }
      />
      <SkipBar visible={devTools} align="right" label={worldSkip.label} onSkip={worldSkip.skip} />
    </section>
  );
}

/** Akar komposisi layar dunia r8.3 drop-in menerima `GameplayScreenProps`. */
export function WorldScreen(props: GameplayScreenProps) {
  const existingNui = useOptionalNui();
  const frame = (
    <ScreenFrame variant="page" testId="r83-world-screen">
      <WorldScreenInner {...props} />
    </ScreenFrame>
  );
  return existingNui ? frame : <NuiProvider devTools={Boolean(props.devTools)}>{frame}</NuiProvider>;
}
