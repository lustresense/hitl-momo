"use client";

import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState } from "react";
import gsap from "gsap";
import type { MomoExpression } from "@/src/components/momo/momo-engine";
import { TUTORIAL_COPY, getTutorialCards } from "@/src/domain/copy/tutorial";
import type { CanvasToolId } from "@/src/features/canvas";
import type { AnchorName, BubbleSide } from "@/src/features/shared/bubble-placement";
import type { MomoStageHandle } from "@/src/features/shared/MomoStage";
import {
  buildCloseCardTimeline,
  buildDealTimeline,
  buildExitTimeline,
  buildOpenCardTimeline,
  forceOpenCardDom,
  resetCardsForDeal,
  type TutorialDomRefs,
} from "./tutorial-animations";
import {
  CARD_READ_MS,
  TUTORIAL_BUBBLE_HIDE_MS,
  TUTORIAL_CARD_INDICES,
  TUTORIAL_MOMO_GREET_MS,
  TUTORIAL_MOMO_INTRO_MS,
  TUTORIAL_TIMING,
  cardPhase,
  cardRestTransform,
  computeTutorialLayout,
  createTutorialFlowState,
  speechLineDelayMs,
  tutorialFlowReducer,
  type CardIndex,
  type R83TutorialLayout,
} from "./tutorial-machine";
import {
  computeMomoSpotForTarget,
  getTutorialCardBeats,
  type TutorialMomoBeat,
  type TutorialMomoTarget,
} from "./tutorial-momo-choreo";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function runChoreoBeats(
  beats: readonly TutorialMomoBeat[],
  onBeat: (beat: TutorialMomoBeat) => void,
  onDone?: () => void,
): () => void {
  let alive = true;
  const timers: Array<ReturnType<typeof setTimeout>> = [];
  const wait = (ms: number) =>
    new Promise<void>((r) => {
      timers.push(setTimeout(() => { if (alive) r(); }, ms));
    });
  void (async () => {
    for (let k = 0; k < beats.length && alive; k++) {
      const beat = beats[k]!;
      onBeat(beat);
      if (k < beats.length - 1) await wait(speechLineDelayMs(beat.line));
    }
    if (alive) onDone?.();
  })();
  return () => {
    alive = false;
    for (const id of timers) clearTimeout(id);
  };
}

function runSpeechLines(
  lines: readonly string[],
  onLine: (line: string) => void,
  onDone?: () => void,
): () => void {
  let alive = true;
  const timers: Array<ReturnType<typeof setTimeout>> = [];
  const wait = (ms: number) =>
    new Promise<void>((r) => {
      timers.push(setTimeout(() => { if (alive) r(); }, ms));
    });
  void (async () => {
    for (let k = 0; k < lines.length && alive; k++) {
      onLine(lines[k]!);
      if (k < lines.length - 1) await wait(speechLineDelayMs(lines[k]!));
    }
    if (alive) onDone?.();
  })();
  return () => {
    alive = false;
    for (const id of timers) clearTimeout(id);
  };
}

export interface UseTutorialTimelineOptions {
  readonly characterName: string;
  readonly studentName?: string;
  readonly fromName?: boolean;
  readonly initialCard?: CardIndex;
  readonly onStart: () => void;
}

export function useTutorialTimeline({
  characterName,
  studentName = "",
  fromName = true,
  initialCard = 0,
  onStart,
}: UseTutorialTimelineOptions) {
  const [flow, dispatch] = useReducer(tutorialFlowReducer, initialCard, createTutorialFlowState);
  const [openedCard, setOpenedCard] = useState<number>(-1);
  const [resizeKey, setResizeKey] = useState(0);
  const [hintText, setHintText] = useState("");
  const [momoAnchor, setMomoAnchor] = useState<AnchorName>(() => (initialCard > 0 ? "side" : "mid"));
  const [momoExpr, setMomoExpr] = useState<MomoExpression>("Senang");
  const [bubbleText, setBubbleText] = useState("");
  const [bubbleVisible, setBubbleVisible] = useState(false);
  const [bubbleSide, setBubbleSide] = useState<BubbleSide | undefined>(undefined);
  const [momoFlapKey, setMomoFlapKey] = useState(0);
  const [momoWaveKey, setMomoWaveKey] = useState(0);
  const [momoPointKey, setMomoPointKey] = useState(0);
  const [momoPointSide, setMomoPointSide] = useState<"left" | "right">("right");

  const tutRef = useRef<HTMLDivElement | null>(null);
  const shadeRef = useRef<HTMLDivElement | null>(null);
  const hintRef = useRef<HTMLDivElement | null>(null);
  const momoRef = useRef<MomoStageHandle | null>(null);
  const gazeElRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([null, null, null]);
  const flipRefs = useRef<Array<HTMLDivElement | null>>([null, null, null]);
  const playRefs = useRef<Array<HTMLElement | null>>([null, null, null]);
  const doneRefs = useRef<Array<HTMLSpanElement | null>>([null, null, null]);
  const domRefsRef = useRef<TutorialDomRefs>({ cardRefs, flipRefs, playRefs, doneRefs });
  const layoutRef = useRef<R83TutorialLayout>(computeTutorialLayout(1280, 720));
  const openedRef = useRef(-1);
  const walkStageRef = useRef(0);
  const [segment, setSegment] = useState<"intro" | CardIndex>("intro");
  const targetCardRef = useRef<CardIndex>(initialCard);
  const skipIntroRef = useRef<(() => void) | null>(null);
  const motionRef = useRef<{ timeline: gsap.core.Timeline | null; finish: () => void } | null>(null);
  const advancedRef = useRef(new Set<CardIndex>());
  const exitingRef = useRef(false);
  const momoFlightSeqRef = useRef(0);
  const onStartRef = useRef(onStart);
  onStartRef.current = onStart;

  const cards = getTutorialCards(characterName);
  const mountInitRef = useRef({ initialCard, fromName, studentName, characterName, cards });

  const gazeTarget = useCallback(() => {
    const el = gazeElRef.current;
    if (!el || !el.isConnected) return null;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 ? r : null;
  }, []);

  const flyMomoToTarget = useCallback(
    (
      target: TutorialMomoTarget,
      cardIdx: CardIndex,
      opts?: { ms?: number; action?: "point" | "flap" | "wave"; mood?: MomoExpression; focusEl?: HTMLElement | null },
    ) => {
      const vw = typeof window !== "undefined" ? window.innerWidth || 1280 : 1280;
      const vh = typeof window !== "undefined" ? window.innerHeight || 720 : 720;
      const cardEl = domRefsRef.current.cardRefs.current[cardIdx] ?? null;
      const spot = computeMomoSpotForTarget(target, cardEl, { w: vw, h: vh }, opts?.focusEl);
      gazeElRef.current = spot.gazeEl;
      setMomoAnchor("side");
      setBubbleSide(spot.bubbleSide);
      setMomoPointSide(spot.pointSide);
      if (opts?.mood) setMomoExpr(opts.mood);
      const act = opts?.action ?? "point";
      if (act === "wave") {
        setMomoWaveKey((k) => k + 1);
        setMomoFlapKey((k) => k + 1);
      } else if (act === "flap") {
        setMomoFlapKey((k) => k + 1);
        setMomoPointKey((k) => k + 1);
      } else {
        setMomoPointKey((k) => k + 1);
      }
      const seq = ++momoFlightSeqRef.current;
      void momoRef.current
        ?.flyToPoint({ x: spot.x, y: spot.y, s: spot.s }, opts?.ms ?? 680)
        .then(() => {
          if (seq === momoFlightSeqRef.current) momoRef.current?.squash();
        });
    },
    [],
  );

  const applyCssVars = useCallback((l: R83TutorialLayout) => {
    layoutRef.current = l;
    const tut = tutRef.current;
    if (!tut) return;
    tut.style.setProperty("--gw", `${l.gw}px`);
    tut.style.setProperty("--pw", `${l.pw}px`);
    tut.style.setProperty("--oh", `${l.oh}px`);
    tut.style.setProperty("--cy", `${l.cy}px`);
  }, []);

  const syncOpenedDom = useCallback((idx: CardIndex) => {
    forceOpenCardDom(domRefsRef.current, layoutRef.current, idx);
    openedRef.current = idx;
    setOpenedCard(idx);
    if (idx === 2) setResizeKey((k) => k + 1);
  }, []);

  useIsoLayoutEffect(() => {
    if (typeof window === "undefined") return;
    const onResize = () => {
      const l = computeTutorialLayout(window.innerWidth || 1280, window.innerHeight || 720);
      applyCssVars(l);
      if (openedRef.current >= 0) syncOpenedDom(openedRef.current as CardIndex);
      else {
        TUTORIAL_CARD_INDICES.forEach((j) => {
          const el = domRefsRef.current.cardRefs.current[j];
          if (el) gsap.set(el, cardRestTransform(j, l));
        });
      }
    };
    applyCssVars(computeTutorialLayout(window.innerWidth || 1280, window.innerHeight || 720));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [applyCssVars, syncOpenedDom]);

  useIsoLayoutEffect(() => {
    if (typeof window === "undefined") return;
    const init = mountInitRef.current;
    const l = computeTutorialLayout(window.innerWidth || 1280, window.innerHeight || 720);
    applyCssVars(l);
    let alive = true;
    let dealt = false;
    const timers: Array<ReturnType<typeof setTimeout>> = [];
    const wait = (ms: number) =>
      new Promise<void>((r) => {
        timers.push(setTimeout(() => { if (alive) r(); }, ms));
      });
    advancedRef.current = new Set();
    exitingRef.current = false;
    targetCardRef.current = init.initialCard;

    const deal = () => {
      if (!alive || dealt) return;
      dealt = true;
      skipIntroRef.current = null;
      setSegment(init.initialCard);
      dispatch({ type: "DEAL_STARTED" });
      setHintText(init.cards[init.initialCard]!.hint);
      if (init.initialCard === 0) {
        setBubbleText(TUTORIAL_COPY.dealStartLine);
        setMomoExpr("Senang");
        setBubbleVisible(true);
      }
      let opened = false;
      const onOpened = () => {
        if (!alive || opened) return;
        opened = true;
        syncOpenedDom(init.initialCard);
        dispatch({ type: "CARD_OPENED", index: init.initialCard });
      };
      const timeline = buildDealTimeline(domRefsRef.current, shadeRef.current, layoutRef.current, init.initialCard, onOpened);
      motionRef.current = { timeline, finish: onOpened };
    };

    const ctx = gsap.context(() => {
      resetCardsForDeal(domRefsRef.current, l);
      if (init.initialCard === 0) {
        skipIntroRef.current = () => {
          setBubbleVisible(false);
          dispatch({ type: "INTRO_TO_STRIP" });
          flyMomoToTarget("top-center", 0, { ms: 0, action: "flap" });
          deal();
        };
      }
      void (async () => {
        if (init.initialCard === 0) {
          setMomoAnchor("mid");
          setBubbleSide("left");
          setMomoFlapKey((k) => k + 1);
          momoFlightSeqRef.current += 1;
          await (init.fromName
            ? momoRef.current?.moveTo("mid", TUTORIAL_MOMO_INTRO_MS, -7)
            : momoRef.current?.moveTo("mid", 0));
          if (!alive || dealt) return;
          const nm = init.studentName.trim();
          setMomoExpr("Senang");
          setMomoWaveKey((k) => k + 1);
          momoRef.current?.squash();
          setBubbleText(
            nm ? TUTORIAL_COPY.introNamed(nm, init.characterName) : TUTORIAL_COPY.introAnon(init.characterName),
          );
          setBubbleVisible(true);
          await wait(TUTORIAL_MOMO_GREET_MS);
          if (!alive || dealt) return;
          setBubbleVisible(false);
          await wait(TUTORIAL_BUBBLE_HIDE_MS);
          if (!alive || dealt) return;
          dispatch({ type: "INTRO_TO_STRIP" });
          flyMomoToTarget("top-center", 0, { ms: TUTORIAL_MOMO_INTRO_MS, action: "flap", mood: "Semangat" });
          await wait(Math.round(TUTORIAL_MOMO_INTRO_MS * 0.65));
          if (!alive || dealt) return;
        } else {
          dispatch({ type: "INTRO_TO_STRIP" });
          flyMomoToTarget("top-center", init.initialCard, { ms: 0, action: "flap" });
        }

        deal();
      })();
    }, tutRef);

    return () => {
      alive = false;
      skipIntroRef.current = null;
      motionRef.current?.timeline?.kill();
      motionRef.current = null;
      for (const id of timers) clearTimeout(id);
      ctx.revert();
    };
  }, [applyCssVars, flyMomoToTarget, syncOpenedDom]);

  const openedIdx = flow.stage === "card-active" ? flow.activeCard : -1;
  const activeGate = openedIdx >= 0 ? flow.gates[openedIdx as CardIndex] : null;
  const practiceDoneForActive = activeGate ? activeGate.practiceDone : false;
  const momoDoneForActive = activeGate ? activeGate.momoDone : false;
  const closingForActive = activeGate ? activeGate.closing : false;
  const activePhase = activeGate ? cardPhase(activeGate) : "locked";

  const hasHint = Boolean(hintText);
  useIsoLayoutEffect(() => {
    const el = hintRef.current;
    if (!el || !hasHint) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.25, clearProps: "opacity" });
    }, el);
    return () => ctx.revert();
  }, [hasHint]);

  // Choreographed flying beats when each card opens
  useEffect(() => {
    if (flow.stage !== "card-active" || openedCard !== flow.activeCard || closingForActive) return;
    const idx = flow.activeCard;
    walkStageRef.current = 0;
    const doneLines = TUTORIAL_COPY.cardDoneMomoLines(idx, characterName);
    if (practiceDoneForActive && doneLines.length > 0) return;
    if (momoDoneForActive) return;
    const beats = getTutorialCardBeats(idx, characterName);
    setBubbleVisible(true);
    return runChoreoBeats(
      beats,
      (beat) => {
        setBubbleText(beat.line);
        flyMomoToTarget(beat.target, idx, { ms: 720, action: beat.action, mood: beat.mood });
      },
      doneLines.length === 0 ? () => dispatch({ type: "MOMO_DONE", index: idx }) : undefined,
    );
  }, [
    flow.stage,
    flow.activeCard,
    openedCard,
    practiceDoneForActive,
    momoDoneForActive,
    closingForActive,
    characterName,
    flyMomoToTarget,
  ]);

  // Celebration & swoop to CTA when Card 0 or Card 2 practice finishes
  useEffect(() => {
    if (flow.stage !== "card-active" || openedCard !== flow.activeCard || closingForActive || !practiceDoneForActive) return;
    const idx = flow.activeCard;
    const doneLines = TUTORIAL_COPY.cardDoneMomoLines(idx, characterName);
    if (doneLines.length === 0) return;
    setBubbleVisible(true);
    flyMomoToTarget("cta", idx, { ms: 660, action: "wave", mood: "Bangga" });
    return runSpeechLines(doneLines, (line) => setBubbleText(line), () => dispatch({ type: "MOMO_DONE", index: idx }));
  }, [flow.stage, flow.activeCard, openedCard, practiceDoneForActive, closingForActive, characterName, flyMomoToTarget]);

  // Timer baca kartu berjalan otomatis tanpa perlu tombol terkunci di dalam kartu
  useEffect(() => {
    if (flow.stage !== "card-active" || openedCard !== flow.activeCard || closingForActive) return;
    if (activePhase !== "reading") return;
    const idx = flow.activeCard;
    const id = setTimeout(() => {
      dispatch({ type: "READ_DONE", index: idx });
    }, CARD_READ_MS);
    return () => clearTimeout(id);
  }, [flow.stage, flow.activeCard, openedCard, closingForActive, activePhase]);

  // Card 1 (Safety) unlock: Momo swoops beside Lanjut ring and invites pinch
  useEffect(() => {
    if (flow.stage !== "card-active" || openedCard !== 1 || flow.activeCard !== 1 || closingForActive) return;
    if (activePhase !== "ackEligible") return;
    setBubbleText(TUTORIAL_COPY.card1UnlockedLine);
    setBubbleVisible(true);
    flyMomoToTarget("cta", 1, { ms: 640, action: "wave", mood: "Senang" });
  }, [flow.stage, flow.activeCard, openedCard, closingForActive, activePhase, flyMomoToTarget]);

  // Live interactive reactions during Card 0 Walk: Momo flies dynamically following Thinman progress & jump
  const handleWalkProgress = useCallback(
    (pct: number, manEl: HTMLElement | null) => {
      if (openedRef.current !== 0) return;
      if (manEl) gazeElRef.current = manEl;
      if (pct >= 22 && walkStageRef.current < 1) {
        walkStageRef.current = 1;
        setBubbleText(TUTORIAL_COPY.walkEncourageLine);
        setBubbleVisible(true);
        flyMomoToTarget("walk-mid", 0, { ms: 540, action: "flap", mood: "Semangat", focusEl: manEl });
      } else if (pct >= 58 && walkStageRef.current < 2) {
        walkStageRef.current = 2;
        flyMomoToTarget("flag", 0, { ms: 520, action: "wave", mood: "Bangga", focusEl: manEl });
      }
    },
    [flyMomoToTarget],
  );

  const handleWalkJump = useCallback(() => {
    if (openedRef.current !== 0) return;
    if (walkStageRef.current < 2) {
      setBubbleText(TUTORIAL_COPY.walkJumpLine);
      setBubbleVisible(true);
    }
    flyMomoToTarget("walk-jump", 0, { ms: 460, action: "wave", mood: "Semangat" });
  }, [flyMomoToTarget]);

  // Live interactive reactions during Card 2 Canvas & 5 Tools: flies left for drawing, right aligned to each tool button
  const handleToolEvent = useCallback(
    (tool: CanvasToolId, btnEl: HTMLElement | null) => {
      if (openedRef.current !== 2) return;
      setBubbleText(TUTORIAL_COPY.toolFeedback[tool]);
      setBubbleVisible(true);
      const target: TutorialMomoTarget = tool === "pencil" ? "paper" : "tools";
      flyMomoToTarget(target, 2, {
        ms: 540,
        action: tool === "pencil" ? "flap" : "point",
        mood: tool === "pencil" ? "Semangat" : "Senang",
        focusEl: btnEl,
      });
      if (btnEl) gazeElRef.current = btnEl;
    },
    [flyMomoToTarget],
  );

  const advanceFrom = useCallback(
    (idx: CardIndex) => {
      if (advancedRef.current.has(idx)) return;
      advancedRef.current.add(idx);
      dispatch({ type: "THUMB", index: idx });
      const clearOpened = () => {
        if (openedRef.current !== idx) return;
        openedRef.current = -1;
        setOpenedCard(-1);
      };
      if (idx < 2) {
        const nextIdx = (idx + 1) as CardIndex;
        targetCardRef.current = nextIdx;
        setBubbleVisible(false);
        setSegment(nextIdx);
        setHintText(cards[nextIdx]!.hint);
        flyMomoToTarget("top-center", nextIdx, { ms: 620, action: "flap", mood: "Semangat" });
        let opened = false;
        const onOpened = () => {
          if (opened) return;
          opened = true;
          syncOpenedDom(nextIdx);
          dispatch({ type: "CARD_OPENED", index: nextIdx });
        };
        const timeline = gsap
          .timeline()
          .add(buildCloseCardTimeline(domRefsRef.current, layoutRef.current, idx, clearOpened), 0)
          .add(
            buildOpenCardTimeline(domRefsRef.current, layoutRef.current, nextIdx, onOpened),
            TUTORIAL_TIMING.close.duration + TUTORIAL_TIMING.pause,
          );
        motionRef.current = { timeline, finish: onOpened };
        return;
      }
      exitingRef.current = true;
      setBubbleVisible(false);
      setHintText("");
      let left = false;
      const leave = () => {
        if (left) return;
        left = true;
        dispatch({ type: "EXIT_DONE" });
        onStartRef.current();
      };
      const timeline = buildExitTimeline(domRefsRef.current, shadeRef.current, layoutRef.current, clearOpened, leave);
      motionRef.current = { timeline, finish: leave };
    },
    [cards, flyMomoToTarget, syncOpenedDom],
  );

  const confirmCard = useCallback(
    (idx: CardIndex) => {
      if (cardPhase(flow.gates[idx]) !== "ackEligible") return;
      advanceFrom(idx);
    },
    [advanceFrom, flow.gates],
  );

  const flushMotion = useCallback(() => {
    const motion = motionRef.current;
    if (!motion) return;
    motionRef.current = null;
    motion.timeline?.progress(1).kill();
    motion.finish();
  }, []);

  const skip = useCallback(() => {
    if (skipIntroRef.current) {
      skipIntroRef.current();
      return;
    }
    if (exitingRef.current) {
      flushMotion();
      return;
    }
    const idx = targetCardRef.current;
    flushMotion();
    if (openedRef.current !== idx) syncOpenedDom(idx);
    dispatch({ type: "CARD_OPENED", index: idx });
    dispatch({ type: "MOMO_DONE", index: idx });
    dispatch({ type: "PRACTICE_DONE", index: idx });
    dispatch({ type: "READ_DONE", index: idx });
    advanceFrom(idx);
  }, [advanceFrom, flushMotion, syncOpenedDom]);

  const skipLabel = segment === "intro" ? "Kartu tutorial" : cards[segment]!.label;

  return {
    tutRef, shadeRef, hintRef, momoRef, cardRefs, flipRefs, playRefs, doneRefs,
    cards, flow, openedCard, resizeKey, hintText,
    momoAnchor, momoExpr, bubbleText, bubbleVisible, bubbleSide,
    momoFlapKey, momoWaveKey, momoPointKey, momoPointSide, gazeTarget,
    markPracticeDone: useCallback((index: CardIndex) => dispatch({ type: "PRACTICE_DONE", index }), []),
    markReadDone: useCallback((index: CardIndex) => dispatch({ type: "READ_DONE", index }), []),
    handleWalkProgress,
    handleWalkJump,
    handleToolEvent,
    confirmCard,
    skip,
    skipLabel,
  };
}
