"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import gsap from "gsap";
import { consumeFreshUnlock, isStageCompleted } from "@/src/app/level-progress";
import type { MomoExpression } from "@/src/components/momo/momo-engine";
import { LEVEL_SELECT_COPY, formatMomoLevelPrompt, type RibbonVisualState } from "@/src/domain/copy/levels";
import type { LevelDefinition } from "@/src/domain/levels";
import { collectScreenObstacles, resolveSafeMomoSpot, type BubbleSide, type MomoStageHandle } from "@/src/features/shared";
import { isChromeElement, useNui } from "@/src/nui";
import type { RibbonDomRefs } from "./RibbonSlot";
import {
  NOTCHES_TO_ARM, PULL_MAX, RIBBON_SHADOW_PX, SPRING_LOCKED_DURATION_S, SPRING_REBOUND_DURATION_S, STATUS_FLASH_MS, UNLOCK_DELAY_MS,
  createRibbonPullController, outerRibbonPath, ribbonRestLength, selectNearestRibbon, shelfLayout, stitchRibbonPath,
  type RibbonActivateResult, type RibbonPullMoveResult, type RibbonPullReleaseResult,
  type RibbonRectLike, type RibbonSlotMeta, type ShelfDims,
} from "./ribbon-pull";
import { applyBookCurl, prefersReducedMotion, playTick, useIsoLayoutEffect, useRibbonAnimations } from "./useRibbonAnimations";

const viewportSize = () => (typeof window === "undefined" ? { w: 1280, h: 720 } : { w: window.innerWidth, h: window.innerHeight });

export const MOMO_GUIDE_SCALE = 0.58;
export const MOMO_FOLLOW_SCALE = 0.58;
/** Posisi awal Momo saat layar Pilih Level pertama kali muncul: tengah layar sebagai pemandu, bukan pojok. */
export function initialGuideMomoPose(vw: number, vh: number): { x: number; y: number; s: number; r: number } {
  return { x: vw * 0.5, y: Math.min(vh * 0.6, vh - 244), s: MOMO_GUIDE_SCALE, r: 0 };
}

export interface ResolvedRibbonSlot {
  readonly level: LevelDefinition;
  readonly state: RibbonVisualState;
  readonly locked: boolean;
  readonly isNext: boolean;
  readonly unlocking: boolean;
  readonly restLength: number;
}

export interface UseRibbonShelfOptions {
  readonly rootRef: RefObject<HTMLDivElement | null>;
  readonly statusChipRef: RefObject<HTMLSpanElement | null>;
  readonly hintRef: RefObject<HTMLDivElement | null>;
  readonly momoRef: RefObject<MomoStageHandle | null>;
  readonly levels: readonly LevelDefinition[];
  readonly isLevelUnlocked: (stage: number) => boolean;
  readonly completedStages?: ReadonlySet<number>;
  readonly freshUnlockStage?: number | null;
  readonly studentName?: string;
  readonly entryHold: boolean;
  readonly enterFromRight?: boolean;
  readonly onSelectLevel: (level: LevelDefinition) => void;
}

export function useRibbonShelf(opts: UseRibbonShelfOptions) {
  const { rootRef, statusChipRef, hintRef, momoRef, levels, isLevelUnlocked, completedStages, freshUnlockStage, studentName, entryHold, enterFromRight = false, onSelectLevel } = opts;
  const nui = useNui();
  const [dims, setDims] = useState<ShelfDims>(() => { const v = viewportSize(); return shelfLayout(levels.length, v.w, v.h); });
  const [freshStage] = useState<number | null>(() => (freshUnlockStage !== undefined ? freshUnlockStage : consumeFreshUnlock()));
  const [revealed, setRevealed] = useState<boolean>(() => freshStage === null);
  const [statusMessage, setStatusMessage] = useState("");
  const [bubbleOverride, setBubbleOverride] = useState<string | null>(null);
  const [bubbleVisible, setBubbleVisible] = useState(!entryHold && !enterFromRight);
  const [guideDone, setGuideDone] = useState(false);
  const guideStartedRef = useRef(false);
  const [momoExpression, setMomoExpression] = useState<MomoExpression>("Senang");

  const refsByStage = useRef(new Map<number, RibbonDomRefs>());
  const lenMapRef = useRef(new Map<number, { length: number }>());
  const pendingLengths = useRef(new Map<number, number>());
  const rafPaintId = useRef<number>(0);
  const rafFeedbackId = useRef<number>(0);
  const pendingFeedbackRef = useRef<{
    status?: string;
    bubble?: string | null;
    expression?: MomoExpression;
    flap?: boolean;
  }>({});
  const statusTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const momoMoodTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const momoWaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const momoFlyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const guideSettleTimerRef = useRef<number | null>(null);
  const litStageRef = useRef<number | null>(null);
  const lastMomoSideRef = useRef<BubbleSide>("left");
  const momoPlacedRef = useRef(false);
  const enteredFromRightDoneRef = useRef(false);
  const dragModeRef = useRef<"none" | "nui" | "dom">("none");
  const [momoBubbleSide, setMomoBubbleSide] = useState<BubbleSide | undefined>(undefined);
  const [momoPointKey, setMomoPointKey] = useState(0);
  const [momoPointSide, setMomoPointSide] = useState<"left" | "right">("right");
  const [momoFlapKey, setMomoFlapKey] = useState(0);
  const [momoWaveKey, setMomoWaveKey] = useState(0);

  const resolvedSlots = useMemo<ResolvedRibbonSlot[]>(() => {
    const base = levels.map((level) => {
      const open = isLevelUnlocked(level.stage);
      const isFresh = freshStage === level.stage;
      const locked = !open || (isFresh && !revealed);
      const done = !locked && (completedStages ? completedStages.has(level.stage) : isStageCompleted(level.stage));
      const state: RibbonVisualState = locked ? "locked" : done ? "done" : "open";
      return { level, state, locked, unlocking: isFresh && revealed, restLength: ribbonRestLength(dims.h, locked) };
    });
    const nextStage = base.find((s) => !s.locked && s.state !== "done")?.level.stage ?? null;
    return base.map((s) => ({ ...s, isNext: !s.locked && nextStage === s.level.stage }));
  }, [levels, isLevelUnlocked, freshStage, revealed, completedStages, dims.h]);

  const slotMetas = useMemo<RibbonSlotMeta[]>(() => resolvedSlots.map((s) => ({ stage: s.level.stage, locked: s.locked, restLength: s.restLength })), [resolvedSlots]);
  const allDone = resolvedSlots.length > 0 && resolvedSlots.every((s) => s.state === "done");
  const nextStage = resolvedSlots.find((s) => s.isNext)?.level.stage ?? null;
  const defaultBubbleText = useMemo(
    () => formatMomoLevelPrompt({ freshStage, allDone, nextStage, studentName, totalLevels: levels.length }),
    [freshStage, allDone, nextStage, studentName, levels.length],
  );
  const restingBubbleText = useMemo(() => {
    if (freshStage) return `Level ${freshStage} sudah kebuka! Tarik pitanya ke bawah, ya!`;
    if (allDone) return LEVEL_SELECT_COPY.momoAllDone;
    const target = nextStage ?? levels[0]?.stage ?? 1;
    return `Mau buka **Level ${target}**? Tarik pitanya ke bawah!`;
  }, [freshStage, allDone, nextStage, levels]);
  const bubbleText = bubbleOverride ?? (guideDone ? restingBubbleText : defaultBubbleText);

  const scheduleFeedback = useCallback((patch: {
    status?: string;
    bubble?: string | null;
    expression?: MomoExpression;
    flap?: boolean;
  }) => {
    pendingFeedbackRef.current = {
      ...pendingFeedbackRef.current,
      ...patch,
      flap: Boolean(pendingFeedbackRef.current.flap || patch.flap),
    };
    if (rafFeedbackId.current || typeof window === "undefined") return;
    rafFeedbackId.current = window.requestAnimationFrame(() => {
      rafFeedbackId.current = 0;
      const next = pendingFeedbackRef.current;
      pendingFeedbackRef.current = {};
      if (next.status !== undefined) setStatusMessage(next.status);
      if (next.bubble !== undefined) setBubbleOverride(next.bubble);
      if (next.expression !== undefined) setMomoExpression(next.expression);
      if (next.flap) setMomoFlapKey((k) => k + 1);
    });
  }, []);

  const pullCtrlRef = useRef<ReturnType<typeof createRibbonPullController> | null>(null);
  if (!pullCtrlRef.current) pullCtrlRef.current = createRibbonPullController(slotMetas, nextStage ?? resolvedSlots[0]?.level.stage ?? null);
  const pullCtrl = pullCtrlRef.current;

  const registerRefs = useCallback((stage: number, refs: RibbonDomRefs) => {
    if (!refs.btn && !refs.slot) return;
    refsByStage.current.set(stage, refs);
    if (!lenMapRef.current.has(stage)) lenMapRef.current.set(stage, { length: 0 });
  }, []);

  const paintRibbon = useCallback((stage: number, length: number) => {
    const refs = refsByStage.current.get(stage);
    if (!refs?.btn) return;
    const lenObj = lenMapRef.current.get(stage) ?? { length };
    lenObj.length = length;
    lenMapRef.current.set(stage, lenObj);
    refs.btn.style.setProperty("--bm-len", `${length}px`);
    if (refs.svg) {
      const vb = `0 0 ${dims.w + RIBBON_SHADOW_PX} ${length + RIBBON_SHADOW_PX}`;
      refs.svg.setAttribute("width", String(dims.w + RIBBON_SHADOW_PX));
      refs.svg.setAttribute("height", String(length + RIBBON_SHADOW_PX));
      refs.svg.setAttribute("viewBox", vb);
    }
    const outer = outerRibbonPath(dims.w, length);
    refs.shadowPath?.setAttribute("d", outer);
    refs.bodyPath?.setAttribute("d", outer);
    refs.stitchPath?.setAttribute("d", stitchRibbonPath(dims.w, length));
  }, [dims.w]);

  const schedulePaint = useCallback((stage: number, length: number) => {
    pendingLengths.current.set(stage, length);
    if (rafPaintId.current || typeof window === "undefined") return;
    rafPaintId.current = window.requestAnimationFrame(() => {
      rafPaintId.current = 0;
      for (const [st, len] of pendingLengths.current) paintRibbon(st, len);
      pendingLengths.current.clear();
    });
  }, [paintRibbon]);

  const hideBubble = useCallback(() => setBubbleVisible(false), []);
  const handleLaunchMomo = useCallback(() => {
    setMomoFlapKey((k) => k + 1);
  }, []);
  const anims = useRibbonAnimations({
    rootRef, statusChipRef, hintRef, refsByStage, lenMapRef, shelfHeight: dims.h,
    entryHold, freshStage, revealed, statusMessage, paintRibbon, hideBubble, onLaunchMomo: handleLaunchMomo, onSelectLevel,
  });

  const clearGuideSettleTimer = useCallback(() => {
    clearTimeout(guideSettleTimerRef.current ?? undefined);
    guideSettleTimerRef.current = null;
  }, []);
  const runGuideChoreography = useCallback(() => {
    if (typeof window === "undefined" || entryHold || pullCtrl.getState().launching) return;
    if (guideStartedRef.current) return;
    guideStartedRef.current = true;
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 720;
    const targetStage = nextStage ?? levels[0]?.stage ?? 1;
    const start = initialGuideMomoPose(vw, vh);
    const guideSpot = {
      x: Math.round(start.x),
      y: Math.round(start.y),
      s: start.s,
      bubbleSide: "left" as BubbleSide,
      pointSide: "right" as const,
    };
    rootRef.current?.setAttribute("data-momo-mode", "guide");
    rootRef.current?.setAttribute("data-momo-stage", String(targetStage));
    const finishToLeft = () => {
      guideSettleTimerRef.current = null;
      if (pullCtrl.getState().launching) return;
      const base = momoRef.current?.base() ?? { w: 176, h: 261 };
      const rest = resolveSafeMomoSpot({
        vp: { w: vw, h: vh },
        momoBase: base,
        bubbleSize: { w: 260, h: 100 },
        desired: {
          x: Math.max(84, vw * 0.09),
          y: Math.max(120, vh * 0.24),
          scale: MOMO_FOLLOW_SCALE,
          preferredBubbleSide: "left",
        },
        obstacles: collectScreenObstacles(),
      });
      setMomoBubbleSide(rest.bubbleSide);
      setMomoPointSide(rest.pointSide);
      setMomoFlapKey((k) => k + 1);
      rootRef.current?.setAttribute("data-momo-mode", "follow");
      void momoRef.current?.flyToPoint({ x: rest.x, y: rest.y, s: rest.s }, 680).then(() => {
        if (pullCtrl.getState().launching) return;
        momoRef.current?.squash();
        setGuideDone(true);
        setBubbleVisible(true);
      });
    };
    const arriveCenter = () => {
      if (pullCtrl.getState().launching) return;
      setMomoBubbleSide(guideSpot.bubbleSide);
      setMomoPointSide(guideSpot.pointSide);
      setMomoWaveKey((k) => k + 1);
      momoRef.current?.squash();
      setBubbleVisible(true);
      clearGuideSettleTimer();
      guideSettleTimerRef.current = window.setTimeout(finishToLeft, 2800);
    };
    setMomoBubbleSide(guideSpot.bubbleSide);
    setMomoPointSide(guideSpot.pointSide);
    setBubbleVisible(false);
    if (enterFromRight && !enteredFromRightDoneRef.current) {
      enteredFromRightDoneRef.current = true;
      momoPlacedRef.current = true;
      setMomoFlapKey((k) => k + 1);
      void momoRef.current?.moveAlong(
        [
          { t: 0, x: vw + 96, y: vh * 0.44, s: 0.72, r: -26 },
          { t: 0.5, x: (vw + guideSpot.x) * 0.52, y: Math.max(guideSpot.y + 42, vh * 0.48), s: (0.72 + guideSpot.s) * 0.5, r: -18 },
          { t: 1, x: guideSpot.x, y: guideSpot.y, s: guideSpot.s, r: 0 },
        ],
        1100,
      ).then(arriveCenter);
    } else {
      momoPlacedRef.current = true;
      momoRef.current?.setPose({ x: guideSpot.x, y: guideSpot.y, s: guideSpot.s, r: 0 });
      arriveCenter();
    }
  }, [clearGuideSettleTimer, enterFromRight, entryHold, levels, momoRef, nextStage, pullCtrl, rootRef]);
  const applyLitDom = useCallback((litStage: number | null) => {
    for (const [st, refs] of refsByStage.current) refs.btn?.classList.toggle("nui-lit", st === litStage);
    litStageRef.current = litStage;
  }, []);

  const flashLocked = useCallback((stage: number, msg: string) => {
    setStatusMessage(msg);
    setMomoExpression("Kaget");
    if (momoMoodTimer.current) clearTimeout(momoMoodTimer.current);
    momoMoodTimer.current = setTimeout(() => {
      setMomoExpression("Senang");
      momoMoodTimer.current = null;
    }, 750);
    if (statusTimer.current) clearTimeout(statusTimer.current);
    statusTimer.current = setTimeout(() => { setStatusMessage(""); statusTimer.current = null; }, STATUS_FLASH_MS);
    anims.shakeLockedRibbon(stage);
  }, [anims]);

  const flashPullHint = useCallback((stage: number, restLength: number, msg: string, nudge = false) => {
    setStatusMessage(msg); setMomoExpression("Semangat");
    if (momoMoodTimer.current) { clearTimeout(momoMoodTimer.current); momoMoodTimer.current = null; }
    if (statusTimer.current) clearTimeout(statusTimer.current);
    statusTimer.current = setTimeout(() => { setStatusMessage(""); setMomoExpression("Senang"); statusTimer.current = null; }, STATUS_FLASH_MS);
    if (nudge) anims.nudgeUnlockedRibbon(stage, restLength);
  }, [anims]);

  const applyPullMove = useCallback((res: RibbonPullMoveResult | null) => {
    if (!res) return;
    const btn = refsByStage.current.get(res.stage)?.btn;
    const sheet = rootRef.current?.querySelector<HTMLElement>(".bm-sheet") ?? null;
    if (btn) {
      btn.dataset.pullProgress = res.progress.toFixed(3);
      if (!res.locked) {
        btn.dataset.notch = String(res.notch);
        btn.classList.toggle("is-armed", res.armed);
        const tensionRatio = Math.min(1, res.pull / PULL_MAX);
        gsap.set(btn, { rotateX: -5.5 * tensionRatio, transformOrigin: "50% 0%" });
        if (sheet) {
          gsap.set(sheet, { y: tensionRatio * 6, scale: 1 - tensionRatio * 0.008, transformOrigin: "50% 0%" });
        }
        applyBookCurl(rootRef.current, tensionRatio * 0.065);
        if (res.notchIncreased) {
          playTick(res.notch);
          if (!prefersReducedMotion()) {
            gsap.killTweensOf(btn, "scaleX");
            anims.trackTween(gsap.fromTo(btn, { scaleX: 1.045 }, { scaleX: 1, duration: 0.22, ease: "back.out(3)", transformOrigin: "50% 0%" }));
          }
        }
        if (res.armedChanged) {
          if (res.armed) {
            scheduleFeedback({
              expression: "Senang",
              flap: true,
              bubble: "Pas! **Lepas sekarang** biar pitanya mental kebuka!",
            });
          } else {
            scheduleFeedback({
              bubble: `Terus tarik **Level ${res.stage}** ke bawah sampai 4 takik!`,
            });
          }
        }
      }
    }
    schedulePaint(res.stage, res.length);
  }, [anims, rootRef, scheduleFeedback, schedulePaint]);

  const applyPullRelease = useCallback((rel: RibbonPullReleaseResult) => {
    if (rel.action === "none") return;
    if (momoFlyTimer.current) { clearTimeout(momoFlyTimer.current); momoFlyTimer.current = null; }
    const btn = refsByStage.current.get(rel.stage)?.btn, lenObj = lenMapRef.current.get(rel.stage);
    const sheet = rootRef.current?.querySelector<HTMLElement>(".bm-sheet") ?? null;
    const slot = resolvedSlots.find((s) => s.level.stage === rel.stage);
    if (btn) {
      btn.classList.remove("is-pulling");
      if (rel.action !== "launch") btn.classList.remove("is-armed");
      delete btn.dataset.notch;
      delete btn.dataset.pullProgress;
    }
    if (rafPaintId.current && typeof window !== "undefined") { window.cancelAnimationFrame(rafPaintId.current); rafPaintId.current = 0; }
    if (rafFeedbackId.current && typeof window !== "undefined") { window.cancelAnimationFrame(rafFeedbackId.current); rafFeedbackId.current = 0; }
    pendingFeedbackRef.current = {};
    pendingLengths.current.delete(rel.stage);
    if (btn) gsap.killTweensOf(btn);
    if (sheet) gsap.killTweensOf(sheet);
    if (rel.action === "launch" && slot) { paintRibbon(rel.stage, rel.fromLength); anims.launchRibbon(slot.level, rel.restLength); return; }
    if (btn) {
      anims.trackTween(gsap.to(btn, { rotateX: 0, duration: 0.55, ease: "elastic.out(1, 0.44)", clearProps: "transform" }));
    }
    if (sheet) {
      anims.trackTween(gsap.to(sheet, { y: 0, scale: 1, duration: 0.55, ease: "elastic.out(1, 0.44)", clearProps: "transform" }));
    }
    if (rel.action === "rebound") {
      const peekReset = { p: Math.min(0.065, (Math.max(0, rel.fromLength - rel.restLength) / PULL_MAX) * 0.065) };
      anims.trackTween(gsap.to(peekReset, {
        p: 0,
        duration: 0.42,
        ease: "power2.out",
        onUpdate: () => applyBookCurl(rootRef.current, peekReset.p),
        onComplete: () => applyBookCurl(rootRef.current, 0),
      }));
      setBubbleOverride(null);
    }
    if (lenObj && !prefersReducedMotion()) {
      lenObj.length = rel.fromLength;
      const isLocked = rel.action === "rebound-locked";
      anims.trackTween(gsap.to(lenObj, { length: rel.restLength, duration: isLocked ? SPRING_LOCKED_DURATION_S : SPRING_REBOUND_DURATION_S, ease: isLocked ? "elastic.out(1, 0.5)" : "elastic.out(1, 0.44)", onUpdate: () => paintRibbon(rel.stage, lenObj.length) }));
    } else paintRibbon(rel.stage, rel.restLength);
    if (rel.action === "rebound-locked" && rel.tugged) flashLocked(rel.stage, rel.message);
    if (rel.action === "rebound" && rel.fromLength - rel.restLength > 6) {
      flashPullHint(rel.stage, rel.restLength, LEVEL_SELECT_COPY.pullMoreHint, false);
    }
  }, [resolvedSlots, anims, flashLocked, flashPullHint, paintRibbon, rootRef]);

  const handleActivateResult = useCallback((res: RibbonActivateResult) => {
    if (res.action === "launch") { const slot = resolvedSlots.find((s) => s.level.stage === res.stage); if (slot) anims.autoPullRibbon(slot.level, slot.restLength); }
    else if (res.action === "locked") flashLocked(res.stage, res.message);
  }, [resolvedSlots, anims, flashLocked]);

  const readRects = useCallback((): RibbonRectLike[] => resolvedSlots.flatMap((s) => {
    const btn = refsByStage.current.get(s.level.stage)?.btn;
    if (!btn) return [];
    const r = btn.getBoundingClientRect();
    return [{ stage: s.level.stage, locked: s.locked, left: r.left, top: r.top, width: r.width || dims.w, height: r.height || s.restLength }];
  }), [resolvedSlots, dims.w]);

  useEffect(() => { pullCtrl.setSlots(slotMetas); applyLitDom(pullCtrl.getState().litStage); }, [pullCtrl, slotMetas, applyLitDom]);
  useIsoLayoutEffect(() => {
    for (const s of resolvedSlots) {
      if (s.unlocking) continue;
      const lenObj = lenMapRef.current.get(s.level.stage);
      if (lenObj) gsap.killTweensOf(lenObj);
      paintRibbon(s.level.stage, s.restLength);
    }
  }, [resolvedSlots, paintRibbon]);
  useEffect(() => {
    const onResize = () => { if (!pullCtrl.getState().launching) { const v = viewportSize(); setDims(shelfLayout(levels.length, v.w, v.h)); } };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [levels.length, pullCtrl]);
  useEffect(() => {
    setBubbleVisible(!entryHold && (!enterFromRight || enteredFromRightDoneRef.current));
    if (!entryHold) return;
    clearGuideSettleTimer();
    guideStartedRef.current = false;
    setGuideDone(false);
    setBubbleVisible(false);
    if (momoFlyTimer.current) { clearTimeout(momoFlyTimer.current); momoFlyTimer.current = null; }
    if (dragModeRef.current !== "none") {
      dragModeRef.current = "none";
      pullCtrl.endPull(true);
    }
    for (const refs of refsByStage.current.values()) {
      if (!refs.btn) continue;
      gsap.killTweensOf(refs.btn);
      refs.btn.classList.remove("is-pulling", "is-armed");
      delete refs.btn.dataset.notch;
      delete refs.btn.dataset.pullProgress;
      gsap.set(refs.btn, { clearProps: "transform" });
    }
    const entrySheet = rootRef.current?.querySelector<HTMLElement>(".bm-sheet") ?? null;
    if (entrySheet) {
      gsap.killTweensOf(entrySheet);
      gsap.set(entrySheet, { clearProps: "transform" });
    }
    applyBookCurl(rootRef.current, 0);
    pullCtrl.resetLaunch();
    momoPlacedRef.current = false;
    enteredFromRightDoneRef.current = false;
  }, [clearGuideSettleTimer, entryHold, enterFromRight, pullCtrl, rootRef]);
  useEffect(() => {
    if (entryHold || !revealed || typeof window === "undefined") return;
    const id = window.requestAnimationFrame(runGuideChoreography);
    return () => window.cancelAnimationFrame(id);
  }, [entryHold, revealed, enterFromRight, runGuideChoreography]);
  useEffect(() => {
    if (entryHold || freshStage === null || revealed) return;
    let alive = true, id = 0;
    void (async () => {
      if (alive) id = window.setTimeout(() => { if (alive) setRevealed(true); }, UNLOCK_DELAY_MS);
    })();
    return () => { alive = false; if (id) window.clearTimeout(id); };
  }, [entryHold, freshStage, revealed]);
  const nuiCbRef = useRef({ readRects, applyLitDom, applyPullMove, applyPullRelease, resolvedSlots, scheduleFeedback });
  nuiCbRef.current = { readRects, applyLitDom, applyPullMove, applyPullRelease, resolvedSlots, scheduleFeedback };

  useEffect(() => {
    if (entryHold) return;
    const init = nui.getFrame();
    let prevPinch = init.pinch;
    let lastX = init.x, lastY = init.y;
    const isHandSource = () => nui.getFrame().source === "hand" || nui.getStatus().activeSource === "hand";
    const pickStage = (x: number, y: number, useZones: boolean) => {
      const st = pullCtrl.getState();
      return selectNearestRibbon(nuiCbRef.current.readRects(), x, y, useZones ? viewportSize().w : undefined, useZones ? st.litStage : undefined)?.stage ?? st.litStage;
    };
    const hoverAt = (x: number, y: number, useZones: boolean) => {
      const st = pullCtrl.getState();
      if (!st.launching && !st.activeDrag) nuiCbRef.current.applyLitDom(pullCtrl.focusStage(pickStage(x, y, useZones)));
    };
    const unsubSample = nui.subscribeSample((sample, chrome) => {
      if (!Number.isFinite(sample.x) || !Number.isFinite(sample.y)) return;
      const blockedByChrome = chrome && sample.source !== "hand";
      if (sample.pinch && !prevPinch && !blockedByChrome && dragModeRef.current === "none") {
        const pt = sample.clickPoint ?? sample;
        const target = pickStage(pt.x, pt.y, isHandSource());
        const started = target !== null && pullCtrl.beginPull(target, sample.y) ? target : null;
        if (started !== null) {
          nuiCbRef.current.applyLitDom(started);
          dragModeRef.current = "nui";
          const lenObj = lenMapRef.current.get(started);
          if (lenObj) gsap.killTweensOf(lenObj);
          refsByStage.current.get(started)?.btn?.classList.add("is-pulling");
          const slot = nuiCbRef.current.resolvedSlots.find((s) => s.level.stage === started);
          if (slot?.locked) {
            nuiCbRef.current.scheduleFeedback({
              expression: "Kaget",
              bubble: `Ups, **Level ${started}** masih terkunci. Selesaikan Level ${started - 1} dulu ya!`,
            });
          } else {
            nuiCbRef.current.scheduleFeedback({
              bubble: `Terus tarik **Level ${started}** ke bawah sampai 4 takik!`,
            });
          }
        }
      } else if (sample.pinch && prevPinch && dragModeRef.current === "nui") nuiCbRef.current.applyPullMove(pullCtrl.movePull(sample.y));
      else if (!sample.pinch && prevPinch && dragModeRef.current === "nui") { dragModeRef.current = "none"; nuiCbRef.current.applyPullRelease(pullCtrl.endPull(false)); }
      else if (!sample.pinch && sample.inFrame && dragModeRef.current === "none") { lastX = sample.x; lastY = sample.y; hoverAt(sample.x, sample.y, isHandSource()); }
      prevPinch = sample.pinch;
    });
    const unsubFrame = nui.subscribeFrame((frame) => {
      if (dragModeRef.current === "nui" && frame.source === "hand" && frame.pinch) nuiCbRef.current.applyPullMove(pullCtrl.movePull(frame.y));
      else if (dragModeRef.current === "none" && frame.inFrame) {
        const moved = frame.x !== lastX || frame.y !== lastY;
        lastX = frame.x; lastY = frame.y;
        if (frame.source === "hand" || moved) hoverAt(frame.x, frame.y, frame.source === "hand");
      } else { lastX = frame.x; lastY = frame.y; }
    });
    return () => { unsubSample(); unsubFrame(); if (dragModeRef.current === "nui") { dragModeRef.current = "none"; nuiCbRef.current.applyPullRelease(pullCtrl.endPull(true)); } };
  }, [entryHold, nui, pullCtrl]);

  useEffect(() => {
    if (entryHold) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof Element && e.target.closest("input,textarea,select,[contenteditable]")) return;
      const res = pullCtrl.handleKeyDown(e.key);
      if (res.action === "ignored") return;
      e.preventDefault(); applyLitDom(res.stage);
      if (res.action === "focus") refsByStage.current.get(res.stage)?.btn?.focus({ preventScroll: true });
      else handleActivateResult(res);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [entryHold, pullCtrl, applyLitDom, handleActivateResult]);

  useEffect(() => {
    if (entryHold || typeof window === "undefined") return;
    momoWaveTimer.current = setTimeout(() => {
      setMomoWaveKey((k) => k + 1);
      momoWaveTimer.current = null;
    }, 420);
    return () => {
      if (momoWaveTimer.current) {
        clearTimeout(momoWaveTimer.current);
        momoWaveTimer.current = null;
      }
    };
  }, [entryHold]);

  useEffect(() => {
    if (entryHold) return;
    const momoEl = momoRef.current?.element();
    if (!momoEl) return;
    const handleMomoClick = () => {
      if (pullCtrl.getState().launching) return;
      setMomoWaveKey((k) => k + 1);
      setBubbleOverride("Halo! Tarik salah satu **pita level** ke bawah biar halamannya kebuka!");
    };
    momoEl.addEventListener("click", handleMomoClick);
    return () => momoEl.removeEventListener("click", handleMomoClick);
  }, [entryHold, momoRef, pullCtrl]);

  useEffect(() => () => {
    if (statusTimer.current) clearTimeout(statusTimer.current);
    if (momoMoodTimer.current) clearTimeout(momoMoodTimer.current);
    if (momoWaveTimer.current) clearTimeout(momoWaveTimer.current);
    if (momoFlyTimer.current) clearTimeout(momoFlyTimer.current);
    clearGuideSettleTimer();
    if (rafPaintId.current && typeof window !== "undefined") window.cancelAnimationFrame(rafPaintId.current);
    if (rafFeedbackId.current && typeof window !== "undefined") window.cancelAnimationFrame(rafFeedbackId.current);
    pullCtrl.resetLaunch();
  }, [clearGuideSettleTimer, pullCtrl]);

  const onPointerEnter = useCallback((stage: number) => {
    if (entryHold || dragModeRef.current !== "none" || pullCtrl.getState().launching) return;
    const slot = resolvedSlots.find((s) => s.level.stage === stage);
    if (!slot) return;
    applyLitDom(stage);
    if (!slot.locked) {
      setMomoPointKey((k) => k + 1);
      setBubbleOverride(`Mau buka **Level ${stage}**? Tarik pitanya ke bawah!`);
    } else {
      setBubbleOverride(`Ups, **Level ${stage}** terkunci. Selesaikan Level ${stage - 1} dulu!`);
    }
  }, [entryHold, pullCtrl, resolvedSlots, applyLitDom]);

  const onPointerDown = useCallback((stage: number, e: ReactPointerEvent<HTMLButtonElement>) => {
    if (entryHold || nui.getStatus().handAttached || (e.pointerType === "mouse" && e.button !== 0)) return;
    if (dragModeRef.current !== "none" || isChromeElement(e.target) || !pullCtrl.beginPull(stage, e.clientY, e.pointerId)) return;
    applyLitDom(stage);
    dragModeRef.current = "dom";
    const lenObj = lenMapRef.current.get(stage);
    if (lenObj) gsap.killTweensOf(lenObj);
    refsByStage.current.get(stage)?.btn?.classList.add("is-pulling");
    const slot = resolvedSlots.find((s) => s.level.stage === stage);
    if (slot?.locked) {
      setMomoExpression("Kaget");
      setBubbleOverride(`Ups, **Level ${stage}** masih terkunci. Selesaikan Level ${stage - 1} dulu ya!`);
    } else {
      setBubbleOverride(`Terus tarik **Level ${stage}** ke bawah sampai 4 takik!`);
    }
    try { e.currentTarget.setPointerCapture?.(e.pointerId); } catch { /* ignore */ }
  }, [entryHold, nui, pullCtrl, applyLitDom, resolvedSlots]);

  const onPointerMove = useCallback((_stage: number, e: ReactPointerEvent<HTMLButtonElement>) => {
    if (dragModeRef.current === "dom" && !nui.getStatus().handAttached) applyPullMove(pullCtrl.movePull(e.clientY, e.pointerId));
  }, [nui, pullCtrl, applyPullMove]);

  const onPointerUp = useCallback((_stage: number, e: ReactPointerEvent<HTMLButtonElement>, cancelled: boolean) => {
    if (dragModeRef.current !== "dom") return;
    dragModeRef.current = "none";
    const rel = pullCtrl.endPull(cancelled || nui.getStatus().handAttached, e.pointerId);
    applyPullRelease(rel);
    try { e.currentTarget.releasePointerCapture?.(e.pointerId); } catch { /* ignore */ }
  }, [nui, pullCtrl, applyPullRelease]);

  const onClick = useCallback((stage: number) => {
    if (entryHold || nui.getStatus().handAttached || pullCtrl.consumeSuppressedClick(stage)) return;
    applyLitDom(stage);
    const slot = resolvedSlots.find((s) => s.level.stage === stage);
    if (!slot) return;
    if (slot.locked) {
      handleActivateResult(pullCtrl.activate(stage));
      return;
    }
    // Wajib ditarik/drag ke bawah (mouse maupun NUI): klik biasa hanya memantul & memberi petunjuk.
    flashPullHint(stage, slot.restLength, LEVEL_SELECT_COPY.pullHint, true);
  }, [entryHold, nui, pullCtrl, resolvedSlots, applyLitDom, handleActivateResult, flashPullHint]);

  const gazeTarget = useCallback(() => (litStageRef.current ? refsByStage.current.get(litStageRef.current)?.btn?.getBoundingClientRect() ?? null : null), []);
  return { dims, resolvedSlots, allDone, bubbleText, bubbleVisible, momoExpression, momoBubbleSide, momoFlapKey, momoWaveKey, momoPointKey, momoPointSide, gazeTarget, statusMessage, registerRefs, onPointerEnter, onPointerDown, onPointerMove, onPointerUp, onClick };
}
