"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  MomoAvatar,
  type MomoAvatarHandle,
} from "@/src/components/momo/MomoAvatar";
import type { MomoExpression } from "@/src/components/momo/momo-engine";
import {
  DOCK_3_SLOTS,
  EnvelopeDeck,
  PEEK_FAN_SLOTS,
  SPOTLIGHT_01_SLOTS,
  type EnvelopeElements,
  type EnvelopePhase,
} from "./EnvelopeDeck";
import { SurveiCardForm, type PaperStageElements } from "./SurveiCardForm";
import {
  STORAGE_KEY,
  SURVEY_PARTS,
  buildSubmissionPayload,
  buildSurveyCsv,
  getFirstIncompletePartIndex,
  getMissingQuestionsForPart,
  validateSubmissionAnswers,
  type SchoolOption,
  type SurveyAnswerValue,
  type SurveyAnswers,
} from "./questions";
import { fetchSchools, submitSurvey } from "./survei-api";
import "./survei.css";

const INTRO_LINES: ReadonlyArray<{
  text: string;
  expr: MomoExpression;
  btn: string;
}> = [
  { text: "Hai, ketemu lagi nih sama aku!", expr: "Senang", btn: "Lanjut" },
  {
    text: "Kamu udah selesai main Sketchbook Universe, kan?",
    expr: "SenyumMulai",
    btn: "Udah dong!",
  },
  {
    text: "Bantu aku isi survei singkat yuk, biar dunia ini makin seru!",
    expr: "Semangat",
    btn: "Boleh!",
  },
  {
    text: "Aku bawa amplop isi 4 lembar. Buka pelan-pelan dan isi sesuai urutan ya!",
    expr: "Senang",
    btn: "Ayo, buka!",
  },
];

const FINALE_LINES: ReadonlyArray<{
  text: string;
  expr: MomoExpression;
  btn: string;
}> = [
  {
    text: "Hai, terima kasih banyak ya udah bantu isi survei Sketchbook Universe!",
    expr: "Semangat",
    btn: "Lanjut",
  },
  {
    text: "Semua 4 lembar jawabanmu udah rapi masuk amplop. Sampai ketemu lagi di petualangan berikutnya!",
    expr: "Senang",
    btn: "Sampai jumpa!",
  },
];

const SLURP_START = [
  { x: -78, y: -162, rotation: -10, scale: 0.96 },
  { x: -26, y: -174, rotation: -3, scale: 0.96 },
  { x: 26, y: -174, rotation: 3, scale: 0.96 },
  { x: 78, y: -162, rotation: 10, scale: 0.96 },
] as const;

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function getViewport() {
  if (typeof window === "undefined") return { vw: 1280, vh: 720 };
  return { vw: window.innerWidth, vh: window.innerHeight };
}

function getCenterCoords() {
  const { vw, vh } = getViewport();
  const scale = vw < 480 ? Math.min(0.84, (vw - 28) / 400) : 1;
  return {
    x: Math.round((vw - 400) / 2),
    y: Math.round((vh - 256) / 2 + 52),
    scale,
  };
}

function getDockCoords() {
  const { vw, vh } = getViewport();
  if (vw <= 1120) {
    const scale = 0.42;
    return {
      x: Math.round(vw / 2 - 200),
      y: Math.round(vh + 76),
      scale,
    };
  }
  const scale = 0.36;
  const w = 400 * scale;
  const h = 256 * scale;
  return {
    x: Math.round(vw - 24 - w / 2 - 200),
    y: Math.round(vh - 22 - h / 2 - 128),
    scale,
  };
}

function getMomoCenterCoords() {
  const { vw, vh } = getViewport();
  const bw = Math.min(410, vw - 32);
  const cw = Math.max(vw <= 640 ? 172 : 210, bw);
  const totalH = (vw <= 640 ? 230 : 282) + 128;
  return {
    x: Math.round((vw - cw) / 2),
    y: Math.max(62, Math.round((vh - totalH) / 2)),
  };
}

function getMomoPullCoords() {
  const { vw, vh } = getViewport();
  if (vw <= 1120) {
    return {
      x: Math.round((vw - 84) / 2),
      y: Math.max(240, Math.round(vh - 178)),
    };
  }
  const envLeft = (vw - 400) / 2;
  return {
    x: Math.max(24, Math.round(envLeft - 244)),
    y: Math.max(240, Math.round(vh - 252)),
  };
}

function getMomoSideCoords(forPhase: EnvelopePhase) {
  const { vw, vh } = getViewport();
  if (vw <= 1120) {
    if (forPhase === "expanded") {
      const momoW = vw <= 640 ? 102 : 118;
      const momoH = vw <= 640 ? 136 : 158;
      return {
        x: Math.round((vw - momoW) / 2),
        y: Math.round(vh - momoH + 14),
      };
    }
    const c = getCenterCoords();
    const rowW = Math.min(vw - 24, 326);
    const yAboveEnv = Math.max(66, Math.round(c.y - 132));
    return {
      x: Math.max(12, Math.round((vw - rowW) / 2)),
      y: yAboveEnv,
    };
  }
  if (forPhase === "closed" || forPhase === "opening" || forPhase === "ready-01") {
    const envLeft = (vw - 400) / 2;
    return {
      x: Math.max(24, Math.round(envLeft - 268)),
      y: Math.round(vh * 0.25),
    };
  }
  const paperW = Math.min(720, vw * 0.94);
  const leftSpace = (vw - paperW) / 2;
  return {
    x: Math.max(20, Math.round((leftSpace - 176) / 2)),
    y: Math.round(vh * 0.24),
  };
}

export function SurveiApp() {
  const [answers, setAnswers] = useState<SurveyAnswers>({});
  const [hydrated, setHydrated] = useState(false);
  const [schools, setSchools] = useState<SchoolOption[]>([]);
  const [schoolsLoadFailed, setSchoolsLoadFailed] = useState(false);

  const [phase, setPhase] = useState<EnvelopePhase>("momo-intro");
  const [introStep, setIntroStep] = useState(0);
  const [finaleStep, setFinaleStep] = useState(0);
  const [activeCard, setActiveCard] = useState(0);
  const [envDocked, setEnvDocked] = useState(false);
  const [submissionId, setSubmissionId] = useState<number | null>(null);
  const [showFinaleBar, setShowFinaleBar] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [momoExpr, setMomoExpr] = useState<MomoExpression>("Senang");
  const [flapKey, setFlapKey] = useState(0);
  const [waveKey, setWaveKey] = useState(0);
  const [liveMessage, setLiveMessage] = useState("");
  const [isMobile, setIsMobile] = useState(false);
  const [isCompact, setIsCompact] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Bubble UI state
  const [bubbleMuted, setBubbleMuted] = useState(true);
  const [bubbleText, setBubbleText] = useState("");
  const [bubbleTyping, setBubbleTyping] = useState(false);
  const [bubbleFootVisible, setBubbleFootVisible] = useState(false);
  const [bubbleBtnLabel, setBubbleBtnLabel] = useState("Lanjut");
  const [showBubbleCsv, setShowBubbleCsv] = useState(false);
  const [dotCount, setDotCount] = useState(4);
  const [activeDot, setActiveDot] = useState(0);

  // Imperative refs for zero-jank GSAP timelines
  const envRef = useRef<EnvelopeElements>(null);
  const paperRef = useRef<PaperStageElements>(null);
  const momoClusterRef = useRef<HTMLDivElement>(null);
  const momoBtnRef = useRef<HTMLButtonElement>(null);
  const momoRef = useRef<MomoAvatarHandle>(null);
  const strPathRef = useRef<SVGPathElement>(null);
  const strTipRef = useRef<SVGCircleElement>(null);

  const phaseRef = useRef<EnvelopePhase>("momo-intro");
  phaseRef.current = phase;
  const activeCardRef = useRef(0);
  activeCardRef.current = activeCard;
  const reducedMotionRef = useRef(false);
  reducedMotionRef.current = reducedMotion;
  const answersRef = useRef<SurveyAnswers>({});
  answersRef.current = answers;

  const activeTlRef = useRef<gsap.core.Timeline | null>(null);
  const typeTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const momoPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const momoDraggedRef = useRef(false);
  const dragInfoRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);
  const didBootRef = useRef(false);

  // Kite-string helpers
  const hideKiteString = useCallback(() => {
    strPathRef.current?.setAttribute("opacity", "0");
    strTipRef.current?.setAttribute("opacity", "0");
  }, []);

  const updateKiteString = useCallback(
    (x1: number, y1: number, x2: number, y2: number, sag = 0, progress = 1) => {
      const path = strPathRef.current;
      const tip = strTipRef.current;
      if (!path || !tip) return;
      const p = clamp(progress, 0, 1);
      if (p <= 0.01) {
        path.setAttribute("opacity", "0");
        tip.setAttribute("opacity", "0");
        return;
      }
      const tx = x1 + (x2 - x1) * p;
      const ty = y1 + (y2 - y1) * p;
      const mx = (x1 + tx) / 2;
      const my = (y1 + ty) / 2 + sag * (1 - Math.abs(p - 0.5));
      path.setAttribute(
        "d",
        `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`,
      );
      path.setAttribute("opacity", "0.92");
      tip.setAttribute("cx", tx.toFixed(1));
      tip.setAttribute("cy", ty.toFixed(1));
      tip.setAttribute("opacity", "0.95");
    },
    [],
  );

  const getMomoStringOrigin = useCallback(() => {
    const fR = momoBtnRef.current?.querySelector<SVGGElement>(".fR");
    if (fR) {
      const wr = fR.getBoundingClientRect();
      if (wr.width > 2 && wr.height > 2) {
        return { x: wr.left + wr.width * 0.68, y: wr.top + wr.height * 0.56 };
      }
    }
    const r = momoBtnRef.current?.getBoundingClientRect();
    if (!r) return { x: 160, y: 200 };
    return { x: r.left + r.width * 0.86, y: r.top + r.height * 0.44 };
  }, []);

  // Bubble typewriter helpers
  const clearTypeTimer = useCallback(() => {
    if (typeTimerRef.current !== null) {
      clearInterval(typeTimerRef.current);
      typeTimerRef.current = null;
    }
  }, []);

  const hideBubble = useCallback(() => {
    clearTypeTimer();
    setBubbleMuted(true);
    setBubbleTyping(false);
    setBubbleFootVisible(false);
  }, [clearTypeTimer]);

  const setBubbleInstant = useCallback(
    (text: string) => {
      clearTypeTimer();
      setBubbleMuted(false);
      setBubbleTyping(false);
      setBubbleFootVisible(false);
      setBubbleText(text);
    },
    [clearTypeTimer],
  );

  const typeBubble = useCallback(
    (text: string, speed = 24, onDone?: () => void) => {
      clearTypeTimer();
      setBubbleMuted(false);
      setBubbleFootVisible(false);
      if (reducedMotionRef.current) {
        setBubbleText(text);
        setBubbleTyping(false);
        onDone?.();
        return;
      }
      setBubbleText("");
      setBubbleTyping(true);
      let i = 0;
      typeTimerRef.current = setInterval(() => {
        i += 1;
        setBubbleText(text.slice(0, i));
        if (i >= text.length) {
          clearTypeTimer();
          setBubbleTyping(false);
          onDone?.();
        }
      }, speed);
    },
    [clearTypeTimer],
  );

  const moveMomoTo = useCallback((coords: { x: number; y: number }, instant = false) => {
    momoPosRef.current = { x: coords.x, y: coords.y };
    const cluster = momoClusterRef.current;
    if (!cluster) return;
    if (!instant && !reducedMotionRef.current) {
      gsap.to(cluster, {
        x: coords.x,
        y: coords.y,
        duration: 0.9,
        ease: "power3.inOut",
        overwrite: "auto",
      });
    } else {
      gsap.set(cluster, { x: coords.x, y: coords.y });
    }
  }, []);

  // Media queries & viewport flags (reducedMotion locked false to preserve full 1:1 animation choreography)
  useEffect(() => {
    const syncViewport = () => {
      setIsMobile(window.innerWidth <= 640);
      setIsCompact(window.innerWidth <= 1120);
      setReducedMotion(false);
    };
    syncViewport();
    window.addEventListener("resize", syncViewport);
    return () => {
      window.removeEventListener("resize", syncViewport);
    };
  }, []);

  // Hydrate draft from localStorage after mount.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          setAnswers(parsed as SurveyAnswers);
        }
      }
    } catch {
      // Ignore corrupt draft
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist draft on every answer change.
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
    } catch {
      // Ignore storage quota errors
    }
  }, [answers, hydrated]);

  // Fetch school options from backend; keep free-text fallback if unavailable.
  useEffect(() => {
    const controller = new AbortController();
    fetchSchools(controller.signal)
      .then((list) => {
        setSchools(list);
        setSchoolsLoadFailed(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setSchoolsLoadFailed(true);
      });
    return () => controller.abort();
  }, []);

  // Intro step presenter
  const showIntroStep = useCallback(
    (stepIdx: number) => {
      const item = INTRO_LINES[stepIdx]!;
      setIntroStep(stepIdx);
      setActiveDot(stepIdx);
      setDotCount(INTRO_LINES.length);
      setShowBubbleCsv(false);
      setBubbleBtnLabel(item.btn);
      setMomoExpr(item.expr);
      if (stepIdx === 1) setFlapKey((k) => k + 1);
      typeBubble(item.text, 24, () => {
        setBubbleFootVisible(true);
      });
    },
    [typeBubble],
  );

  // Skip straight to open envelope stage if returning with draft answers
  const openEnvelopeInstant = useCallback(() => {
    const env = envRef.current;
    const paper = paperRef.current;
    const c = getCenterCoords();
    setPhase("ready-01");
    setShowFinaleBar(false);
    hideKiteString();
    if (env?.envAsm && env.envFlap && env.envShadow && env.envBody3d) {
      gsap.set(env.envAsm, { x: c.x, y: c.y, scale: c.scale, rotation: 0, opacity: 1 });
      gsap.set(env.envShadow, { scale: 1, opacity: 1 });
      gsap.set(env.envBody3d, { rotationX: 0, rotationY: 0, scaleX: 1, scaleY: 1 });
      gsap.set(env.envFlap, { rotationX: 180, z: 0, zIndex: 1 });
      env.applyStickerPeel(1);
      env.stickerStage?.classList.add("is-gone");
      env.cards.forEach((el, idx) => {
        if (!el) return;
        const spot = SPOTLIGHT_01_SLOTS[idx]!;
        gsap.set(el, {
          x: spot.x,
          y: spot.y,
          rotation: spot.rotation,
          scale: spot.scale,
          opacity: 1,
        });
      });
    }
    if (paper?.fullStack) {
      gsap.set(paper.fullStack, { opacity: 0, x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0, rotationX: 0 });
    }
    moveMomoTo(getMomoSideCoords("ready-01"), true);
    setMomoExpr("Senang");
    setBubbleInstant("Drafmu ketemu! Pilih kartu mana yang mau dilanjutin ya.");
  }, [hideKiteString, moveMomoTo, setBubbleInstant]);

  // Start Momo intro sequence
  const startMomoIntro = useCallback(
    (instant = false) => {
      activeTlRef.current?.kill();
      const cluster = momoClusterRef.current;
      const env = envRef.current;
      const paper = paperRef.current;
      if (cluster) gsap.killTweensOf(cluster);
      if (env) {
        gsap.killTweensOf(env.getPeelState());
        gsap.killTweensOf(
          [
            env.envAsm,
            env.envBody3d,
            env.envFlap,
            env.envShadow,
            env.envSeal,
            ...env.cards,
          ].filter(Boolean),
        );
      }
      if (paper?.fullStack) gsap.killTweensOf(paper.fullStack);
      if (paper?.fpSheet) gsap.killTweensOf(paper.fpSheet);
      if (paper?.underEls.length) gsap.killTweensOf(paper.underEls);

      momoDraggedRef.current = false;
      setEnvDocked(false);
      setPhase("momo-intro");
      setIntroStep(0);
      setActiveDot(0);
      setDotCount(INTRO_LINES.length);
      setShowBubbleCsv(false);
      setShowFinaleBar(false);
      hideKiteString();

      if (paper?.fullStack) {
        gsap.set(paper.fullStack, { opacity: 0 });
      }
      if (env?.envAsm) {
        gsap.set(env.envAsm, { opacity: 0 });
      }

      const mc = getMomoCenterCoords();
      if (!cluster) return;

      if (instant || reducedMotionRef.current) {
        gsap.set(cluster, { x: mc.x, y: mc.y, scale: 1, rotation: 0, opacity: 1 });
        momoPosRef.current = mc;
        setMomoExpr("Senang");
        setBubbleBtnLabel(INTRO_LINES[0]!.btn);
        setBubbleMuted(false);
        setBubbleTyping(false);
        setBubbleFootVisible(true);
        setBubbleText(INTRO_LINES[0]!.text);
        return;
      }

      gsap.set(cluster, { x: mc.x - 160, y: -240, scale: 1, rotation: 0, opacity: 0 });
      setBubbleMuted(true);
      setMomoExpr("Senang");
      const tl = gsap.timeline({
        onComplete: () => {
          setEnvDocked(true);
        },
      });
      activeTlRef.current = tl;
      tl.to(cluster, {
        x: mc.x,
        y: mc.y,
        opacity: 1,
        duration: 0.95,
        ease: "back.out(1.2)",
        onComplete: () => {
          momoPosRef.current = mc;
          setWaveKey((k) => k + 1);
          showIntroStep(0);
        },
      });
    },
    [hideKiteString, showIntroStep],
  );

  // Boot once hydrated — always play full opening choreography even with saved answers
  useEffect(() => {
    if (!hydrated || didBootRef.current) return;
    didBootRef.current = true;
    startMomoIntro(false);
  }, [hydrated, startMomoIntro]);

  // Phase 3: Spider-Man kite-string envelope yank & bounce landing
  const setClosedState = useCallback(
    (withDrop = false, skipMomoMove = false) => {
      activeTlRef.current?.kill();
      const env = envRef.current;
      const paper = paperRef.current;
      const cluster = momoClusterRef.current;
      setPhase("closed");
      setEnvDocked(false);
      setShowFinaleBar(false);
      hideKiteString();

      const c = getCenterCoords();
      if (env) {
        env.setPeelAngle(38);
        env.applyStickerPeel(0);
        env.stickerStage?.classList.remove("is-gone");
      }

      if (!skipMomoMove && cluster) {
        gsap.set(cluster, { scale: 1, rotation: 0, opacity: 1 });
        if (!momoDraggedRef.current) {
          moveMomoTo(
            withDrop ? getMomoPullCoords() : getMomoSideCoords("closed"),
            true,
          );
        }
      }
      setMomoExpr("SenyumMulai");

      if (!env?.envAsm || !env.envBody3d || !env.envFlap || !env.envShadow) return;

      gsap.killTweensOf([
        env.envAsm,
        env.envBody3d,
        env.envFlap,
        env.envShadow,
        ...env.cards.filter(Boolean),
      ]);
      if (paper?.fullStack) {
        gsap.set(paper.fullStack, {
          opacity: 0,
          scaleX: 1,
          scaleY: 1,
          x: 0,
          y: 0,
          rotation: 0,
          rotationX: 0,
        });
      }
      if (paper?.underEls.length) {
        gsap.set(paper.underEls, { opacity: 0 });
      }
      gsap.set(env.envFlap, {
        rotationX: 0,
        z: 0,
        zIndex: 20,
        transformPerspective: 1400,
      });
      gsap.set(env.cards.filter(Boolean), {
        x: 0,
        y: 0,
        rotation: 0,
        scale: 0.92,
        opacity: 0,
      });
      gsap.set(env.envBody3d, {
        rotationX: 0,
        rotationY: 0,
        y: 0,
        scaleX: 1,
        scaleY: 1,
        transformOrigin: "50% 100%",
      });
      if (env.envSeal) gsap.set(env.envSeal, { clearProps: "all" });

      if (withDrop && !reducedMotionRef.current && cluster) {
        hideBubble();
        gsap.set(env.envAsm, {
          x: c.x,
          y: -260,
          scale: c.scale,
          rotation: -6,
          opacity: 0,
        });
        gsap.set(env.envShadow, { scale: 0.4, opacity: 0 });

        const shoot = { p: 0 };
        const ret = { p: 1 };
        const targetX = c.x + 200;
        const tl = gsap.timeline();
        activeTlRef.current = tl;

        tl.call(
          () => {
            setMomoExpr("Semangat");
            setFlapKey((k) => k + 1);
            momoRef.current?.flickWing("right");
          },
          undefined,
          0,
        )
          .to(
            shoot,
            {
              p: 1,
              duration: 0.24,
              ease: "power2.out",
              onUpdate: () => {
                const o = getMomoStringOrigin();
                updateKiteString(o.x, o.y, targetX, -120, 14, shoot.p);
              },
            },
            0,
          )
          .to(
            cluster,
            {
              y: "+=14",
              rotation: -7,
              duration: 0.14,
              ease: "power2.out",
              yoyo: true,
              repeat: 1,
            },
            0.24,
          )
          .to(env.envAsm, { opacity: 1, duration: 0.12 }, 0.26)
          .to(
            env.envAsm,
            {
              y: c.y,
              duration: 0.56,
              ease: "power2.in",
              onUpdate: () => {
                const o = getMomoStringOrigin();
                const er = env.envAsm?.getBoundingClientRect();
                if (!er) return;
                updateKiteString(
                  o.x,
                  o.y,
                  er.left + er.width * 0.5,
                  er.top + er.height * 0.34,
                  8,
                  1,
                );
              },
            },
            0.26,
          )
          .to(env.envAsm, { rotation: 1.6, duration: 0.56, ease: "sine.in" }, 0.26)
          .to(
            env.envBody3d,
            { scaleY: 1.035, scaleX: 0.975, duration: 0.56, ease: "power2.in" },
            0.26,
          )
          .to(env.envShadow, { scale: 1.08, opacity: 1, duration: 0.56, ease: "power2.in" }, 0.26)
          .to(
            ret,
            {
              p: 0,
              duration: 0.2,
              ease: "power2.in",
              onUpdate: () => {
                const o = getMomoStringOrigin();
                const er = env.envAsm?.getBoundingClientRect();
                if (!er) return;
                updateKiteString(
                  o.x,
                  o.y,
                  er.left + er.width * 0.5,
                  er.top + er.height * 0.34,
                  6,
                  ret.p,
                );
              },
              onComplete: hideKiteString,
            },
            0.8,
          )
          .to(env.envBody3d, { scaleY: 0.9, scaleX: 1.07, duration: 0.08, ease: "power2.out" }, 0.82)
          .to(env.envBody3d, { scaleY: 1.02, scaleX: 0.99, duration: 0.14, ease: "sine.out" }, 0.9)
          .to(env.envAsm, { y: c.y - 26, rotation: -0.8, duration: 0.17, ease: "power2.out" }, 0.9)
          .to(env.envShadow, { scale: 0.9, duration: 0.17, ease: "power2.out" }, 0.9)
          .to(env.envAsm, { y: c.y, rotation: 0, duration: 0.17, ease: "power2.in" }, 1.07)
          .to(env.envShadow, { scale: 1, duration: 0.17, ease: "power2.in" }, 1.07)
          .to(env.envBody3d, { scaleY: 0.97, scaleX: 1.02, duration: 0.07, ease: "power1.out" }, 1.24)
          .to(env.envBody3d, { scaleY: 1, scaleX: 1, duration: 0.3, ease: "sine.out" }, 1.31)
          .call(
            () => {
              const guidePos = getMomoSideCoords("closed");
              setMomoExpr("Senang");
              setFlapKey((k) => k + 1);
              gsap.to(cluster, {
                x: guidePos.x,
                y: guidePos.y,
                rotation: 0,
                duration: 0.78,
                ease: "power3.inOut",
                onComplete: () => {
                  momoPosRef.current = guidePos;
                  setMomoExpr("SenyumMulai");
                  setBubbleInstant(
                    "Nah! Tap atau tahan & geser stiker oranyenya buat buka amplop ya!",
                  );
                },
              });
            },
            undefined,
            0.92,
          );
      } else {
        gsap.set(env.envAsm, {
          x: c.x,
          y: c.y,
          scale: c.scale,
          rotation: 0,
          opacity: 1,
        });
        gsap.set(env.envShadow, { scale: 1, opacity: 1 });
        setBubbleInstant(
          "Nah! Tap atau tahan & geser stiker oranyenya buat buka amplop ya!",
        );
      }
    },
    [
      getMomoStringOrigin,
      hideBubble,
      hideKiteString,
      moveMomoTo,
      setBubbleInstant,
      updateKiteString,
    ],
  );

  // Phase 2 -> 3: Zero-cut GSAP FLIP swoop from big intro center down to pull anchor
  const transitionFromIntroToEnvelope = useCallback(() => {
    if (phaseRef.current !== "momo-intro") return;
    if (reducedMotionRef.current || !momoClusterRef.current || !momoBtnRef.current) {
      setClosedState(false, false);
      return;
    }

    setPhase("transitioning");
    momoRef.current?.setGaze(null);
    hideBubble();
    setMomoExpr("Senang");
    setFlapKey((k) => k + 1);

    const cluster = momoClusterRef.current;
    const btn = momoBtnRef.current;
    const beforeRect = btn.getBoundingClientRect();

    // Pre-apply target layout class synchronously for exact FLIP measurement
    cluster.classList.add("is-side-mode", "is-env-stage");
    const pullPos = getMomoPullCoords();
    gsap.set(cluster, { x: pullPos.x, y: pullPos.y, scale: 1, rotation: 0, opacity: 1 });
    const afterRect = btn.getBoundingClientRect();

    const dx =
      beforeRect.left + beforeRect.width / 2 - (afterRect.left + afterRect.width / 2);
    const dy =
      beforeRect.top + beforeRect.height / 2 - (afterRect.top + afterRect.height / 2);
    const startScale = beforeRect.width / Math.max(1, afterRect.width);

    const tl = gsap.timeline();
    activeTlRef.current = tl;
    tl.fromTo(
      cluster,
      { x: pullPos.x + dx, y: pullPos.y + dy, scale: startScale, rotation: 0 },
      {
        x: pullPos.x,
        y: pullPos.y,
        scale: 1,
        rotation: 0,
        duration: 1.05,
        ease: "power2.inOut",
        onComplete: () => {
          momoPosRef.current = pullPos;
        },
      },
      0,
    )
      .to(
        cluster,
        {
          rotation: isCompact ? 4 : -6,
          duration: 0.46,
          ease: "sine.inOut",
          yoyo: true,
          repeat: 1,
        },
        0.05,
      )
      .call(() => setClosedState(true, true), undefined, 1.08);
  }, [hideBubble, isCompact, setClosedState]);

  // Phase 4: Peel fly-off + 3D flap overshoot + 2-stage fan -> Spotlight-01
  const peelOpenRevealAndSpotlight = useCallback(() => {
    if (phaseRef.current !== "closed") return;
    const env = envRef.current;
    if (!env?.envFlap || !env.envBody3d || !env.envSeal) return;

    activeTlRef.current?.progress(1);
    gsap.killTweensOf(env.getPeelState());
    setPhase("opening");
    if (reducedMotionRef.current) {
      openEnvelopeInstant();
      return;
    }

    const peelState = env.getPeelState();
    const peelObj = { p: peelState.p };
    const tl = gsap.timeline({
      onComplete: () => {
        setPhase("ready-01");
        setMomoExpr("Senang");
        setBubbleInstant("Ada 4 lembar nih! Mulai dari kartu 01 dulu ya.");
      },
    });
    activeTlRef.current = tl;

    const remDur = Math.max(0.16, (1 - peelObj.p) * 0.55);
    const liftAt = 0.11 + remDur;
    tl.to(env.envSeal, { scale: 0.95, rotation: 0, duration: 0.11, ease: "power2.out" }, 0)
      .to(env.envSeal, { scale: 1, duration: 0.18, ease: "power2.out" }, 0.11)
      .to(
        peelObj,
        {
          p: 0.86,
          duration: remDur,
          ease: "power2.in",
          onUpdate: () => env.applyStickerPeel(peelObj.p),
        },
        0.11,
      )
      .call(() => setMomoExpr("Kaget"), undefined, liftAt)
      .to(
        env.envSeal,
        {
          x: peelState.flyX,
          rotation: peelState.flyX >= 0 ? 125 : -125,
          duration: 0.52,
          ease: "power1.out",
        },
        liftAt,
      )
      .to(env.envSeal, { y: peelState.flyY, duration: 0.17, ease: "power2.out" }, liftAt)
      .to(env.envSeal, { y: 620, duration: 0.52, ease: "power2.in" }, liftAt + 0.17)
      .call(() => env.stickerStage?.classList.add("is-gone"), undefined, liftAt + 0.69)
      .to(
        env.envBody3d,
        { scaleY: 0.97, scaleX: 1.018, duration: 0.09, ease: "power2.out" },
        0.66,
      )
      .to(env.envBody3d, { scaleY: 1, scaleX: 1, duration: 0.3, ease: "sine.out" }, 0.75)
      .to(env.envFlap, { rotationX: 180, duration: 0.66, ease: "sine.inOut" }, 0.74)
      .to(env.envFlap, { rotationX: 171, duration: 0.12, ease: "sine.out" }, 1.4)
      .to(env.envFlap, { rotationX: 180, duration: 0.16, ease: "sine.in" }, 1.52)
      .set(env.envFlap, { z: 0, zIndex: 1 }, 1.07)
      .set(env.cards.filter(Boolean), { opacity: 1 }, 1.05);

    for (let i = 0; i < 4; i++) {
      const el = env.cards[i];
      if (!el) continue;
      const fan = PEEK_FAN_SLOTS[i]!;
      const at = 1.16 + i * 0.07;
      tl.to(el, { y: fan.y, scale: fan.scale, duration: 0.72, ease: "power3.out" }, at)
        .to(el, { x: fan.x, duration: 0.72, ease: "power2.inOut" }, at + 0.06)
        .to(el, { rotation: fan.rotation, duration: 0.74, ease: "back.out(2)" }, at + 0.14);
    }

    for (let i = 0; i < 4; i++) {
      const el = env.cards[i];
      if (!el) continue;
      const spot = SPOTLIGHT_01_SLOTS[i]!;
      const at = 2.35 + (3 - i) * 0.055;
      tl.to(el, { x: spot.x, duration: 0.7, ease: "power2.inOut" }, at)
        .to(
          el,
          { y: spot.y, duration: 0.7, ease: i === 0 ? "back.out(1.4)" : "power2.in" },
          at,
        )
        .to(el, { rotation: spot.rotation, scale: spot.scale, duration: 0.74, ease: "power2.out" }, at + 0.05);
    }
  }, [openEnvelopeInstant, setBubbleInstant]);

  const shakeCardOne = useCallback(() => {
    const c1 = envRef.current?.cards[0];
    setMomoExpr("Grumbel");
    setBubbleInstant("Eh, mulai dari kartu 01 dulu dong!");
    if (!c1 || reducedMotionRef.current) return;
    const baseX = SPOTLIGHT_01_SLOTS[0].x;
    const baseR = SPOTLIGHT_01_SLOTS[0].rotation;
    gsap.killTweensOf(c1, "x,rotation");
    gsap
      .timeline()
      .to(c1, { x: baseX - 11, rotation: baseR - 5, duration: 0.07, ease: "power1.out" })
      .to(c1, { x: baseX + 11, rotation: baseR + 5, duration: 0.09, ease: "power1.inOut" })
      .to(c1, { x: baseX - 7, rotation: baseR - 3, duration: 0.08, ease: "power1.inOut" })
      .to(c1, { x: baseX + 7, rotation: baseR + 3, duration: 0.08, ease: "power1.inOut" })
      .to(c1, { x: baseX, rotation: baseR, duration: 0.18, ease: "power2.out" });
  }, [setBubbleInstant]);

  const layoutDockedRemainingCards = useCallback(
    (tl: gsap.core.Timeline, targetIdx: number, startAt: number) => {
      const env = envRef.current;
      if (!env) return;
      let slotIdx = 0;
      for (let i = 0; i < 4; i++) {
        const el = env.cards[i];
        if (!el) continue;
        if (i === targetIdx) {
          tl.set(el, { opacity: 0, y: -140 }, startAt);
        } else {
          const ds = DOCK_3_SLOTS[slotIdx++]!;
          tl.to(
            el,
            {
              x: ds.x,
              y: ds.y,
              rotation: ds.rotation,
              scale: ds.scale,
              opacity: 1,
              duration: reducedMotionRef.current ? 0 : 1.0,
              ease: "power3.inOut",
            },
            startAt,
          );
        }
      }
    },
    [],
  );

  // Phase 5: Pull card out -> morph to full-paper-stage, or slide horizontally when switching sheets
  const pullCardToFullPaper = useCallback(
    (cardIdx: number) => {
      const prevIdx = activeCardRef.current;
      const alreadyExpanded = phaseRef.current === "expanded";
      if (alreadyExpanded && prevIdx === cardIdx) return;

      const env = envRef.current;
      const paper = paperRef.current;
      const cluster = momoClusterRef.current;
      if (!env?.envAsm || !env.envBody3d || !paper?.fullStack || !paper.fpSheet) return;

      if (cluster) gsap.set(cluster, { scale: 1, rotation: 0, opacity: 1 });
      if (!momoDraggedRef.current) {
        moveMomoTo(getMomoSideCoords("expanded"), reducedMotionRef.current);
      }
      setMomoExpr(cardIdx === 3 ? "Semangat" : "Senang");
      hideBubble();
      setSubmitError(null);

      activeTlRef.current?.kill();
      gsap.set(paper.fpSheet, { clearProps: "transform,opacity" });
      gsap.set(Array.from(paper.fpSheet.children), { clearProps: "opacity" });

      if (reducedMotionRef.current) {
        setActiveCard(cardIdx);
        setPhase("expanded");
        setEnvDocked(true);
        const dock = getDockCoords();
        gsap.set(paper.fullStack, { opacity: 1, x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0, rotationX: 0 });
        gsap.set(paper.underEls, { opacity: 1 });
        gsap.set(env.envAsm, { x: dock.x, y: dock.y, scale: dock.scale, rotation: 0, opacity: 1 });
        let sIdx = 0;
        for (let i = 0; i < 4; i++) {
          const el = env.cards[i];
          if (!el) continue;
          if (i === cardIdx) gsap.set(el, { opacity: 0 });
          else {
            const ds = DOCK_3_SLOTS[sIdx++]!;
            gsap.set(el, { x: ds.x, y: ds.y, rotation: ds.rotation, scale: ds.scale, opacity: 1 });
          }
        }
        return;
      }

      if (alreadyExpanded) {
        const dir = cardIdx > prevIdx ? 1 : -1;
        const tl = gsap.timeline();
        activeTlRef.current = tl;
        layoutDockedRemainingCards(tl, cardIdx, 0);
        gsap.set(paper.fpSheet, { transformOrigin: "50% 100%" });
        tl.to(
          paper.fpSheet,
          { x: -90 * dir, rotation: -5 * dir, opacity: 0, duration: 0.24, ease: "power2.in" },
          0,
        )
          .call(() => setActiveCard(cardIdx), undefined, 0.24)
          .fromTo(
            paper.fpSheet,
            { x: 70 * dir, y: 18, rotation: 3.5 * dir, opacity: 0 },
            {
              x: 0,
              y: 0,
              rotation: 0,
              opacity: 1,
              duration: 0.52,
              ease: "power3.out",
              clearProps: "transform",
              immediateRender: false,
            },
            0.25,
          );
        gsap.to(env.envBody3d, {
          y: -9,
          duration: 0.18,
          ease: "power2.out",
          yoyo: true,
          repeat: 1,
        });
        return;
      }

      const chosenEl = env.cards[cardIdx];
      const dock = getDockCoords();
      setActiveCard(cardIdx);
      setPhase("expanded");

      if (!chosenEl) return;
      const cardRect = chosenEl.getBoundingClientRect();
      gsap.set(paper.fullStack, {
        opacity: 1,
        x: 0,
        y: 0,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        rotationX: 0,
      });
      gsap.set(paper.underEls, { opacity: 0 });
      const targetRect = paper.fullStack.getBoundingClientRect();
      const startX =
        cardRect.left + cardRect.width / 2 - (targetRect.left + targetRect.width / 2);
      const startY =
        cardRect.top + cardRect.height / 2 - (targetRect.top + targetRect.height / 2);
      const startSX = Math.max(0.18, cardRect.width / Math.max(1, targetRect.width));
      const startSY = Math.max(0.22, cardRect.height / Math.max(1, targetRect.height));

      gsap.set(chosenEl, { opacity: 0 });

      const tl = gsap.timeline({
        onComplete: () => {
          setEnvDocked(true);
        },
      });
      activeTlRef.current = tl;
      tl.fromTo(paper.fullStack, { x: startX }, { x: 0, duration: 0.82, ease: "power2.inOut" }, 0)
        .fromTo(paper.fullStack, { y: startY }, { y: 0, duration: 0.82, ease: "power3.out" }, 0)
        .fromTo(
          paper.fullStack,
          { scaleX: startSX, scaleY: startSY },
          { scaleX: 1, scaleY: 1, duration: 0.84, ease: "power3.inOut" },
          0,
        )
        .fromTo(
          paper.fullStack,
          { rotation: -5, rotationX: -8 },
          { rotation: 0, rotationX: 0, duration: 0.95, ease: "back.out(1.8)" },
          0,
        )
        .fromTo(
          Array.from(paper.fpSheet.children),
          { opacity: 0 },
          { opacity: 1, duration: 0.3, stagger: 0.06, ease: "power1.out" },
          0.5,
        )
        .to(paper.underEls, { opacity: 1, duration: 0.35, ease: "power2.out" }, 0.6);

      layoutDockedRemainingCards(tl, cardIdx, 0.06);

      tl.to(env.envAsm, { x: dock.x, duration: 0.9, ease: "power2.inOut" }, 0.08)
        .to(env.envAsm, { y: dock.y, duration: 0.9, ease: "power2.in" }, 0.08)
        .to(env.envAsm, { scale: dock.scale, rotation: 0, duration: 0.9, ease: "power2.inOut" }, 0.08)
        .to(env.envBody3d, { rotationX: 0, rotationY: 0, duration: 0.5 }, 0.06)
        .to(env.envBody3d, { scaleY: 0.93, scaleX: 1.05, duration: 0.09, ease: "power2.out" }, 0.98)
        .to(env.envBody3d, { scaleY: 1, scaleX: 1, duration: 0.28, ease: "sine.out" }, 1.07);
    },
    [hideBubble, layoutDockedRemainingCards, moveMomoTo],
  );

  // Return expanded card smoothly back into its envelope slot
  const returnCardToEnvelope = useCallback(() => {
    const env = envRef.current;
    const paper = paperRef.current;
    if (
      phaseRef.current !== "expanded" ||
      !env?.envAsm ||
      !paper?.fullStack ||
      !paper.fpSheet
    ) {
      return;
    }

    if (reducedMotionRef.current) {
      openEnvelopeInstant();
      return;
    }

    activeTlRef.current?.kill();
    const idx = activeCardRef.current;
    const c = getCenterCoords();
    const spot = SPOTLIGHT_01_SLOTS[idx]!;
    const targetCenterX = c.x + 200 + spot.x * c.scale;
    const targetCenterY = c.y + 256 - 24 - 96 + spot.y * c.scale;
    const curRect = paper.fullStack.getBoundingClientRect();
    const dx = targetCenterX - (curRect.left + curRect.width / 2);
    const dy = targetCenterY - (curRect.top + curRect.height / 2);
    const endSX = (148 * spot.scale * c.scale) / Math.max(1, curRect.width);
    const endSY = (192 * spot.scale * c.scale) / Math.max(1, curRect.height);

    setPhase("returning");
    setEnvDocked(false);
    if (!momoDraggedRef.current) {
      moveMomoTo(getMomoSideCoords("ready-01"), false);
    }

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(paper.fullStack, {
          opacity: 0,
          x: 0,
          y: 0,
          scaleX: 1,
          scaleY: 1,
          rotation: 0,
          rotationX: 0,
        });
        const returningCard = env.cards[idx];
        if (returningCard) {
          gsap.set(returningCard, {
            x: spot.x,
            y: spot.y,
            rotation: spot.rotation,
            scale: spot.scale,
            opacity: 1,
          });
        }
        setPhase("ready-01");
        setMomoExpr("Senang");
        setBubbleInstant("Mau pilih kartu lagi? Pilih kartu yang mau kamu buka ya!");
      },
    });
    activeTlRef.current = tl;

    tl.to(Array.from(paper.fpSheet.children), { opacity: 0, duration: 0.22 }, 0)
      .to(paper.underEls, { opacity: 0, duration: 0.25, ease: "power2.in" }, 0)
      .to(paper.fullStack, { x: dx, duration: 0.9, ease: "power2.inOut" }, 0)
      .to(paper.fullStack, { y: dy, duration: 0.9, ease: "power2.in" }, 0)
      .to(
        paper.fullStack,
        { scaleX: endSX, scaleY: endSY, rotation: spot.rotation, rotationX: -4, duration: 0.9, ease: "power3.inOut" },
        0,
      )
      .to(env.envAsm, { x: c.x, duration: 0.9, ease: "power2.inOut" }, 0)
      .to(env.envAsm, { y: c.y, duration: 0.9, ease: "power2.out" }, 0)
      .to(env.envAsm, { scale: c.scale, rotation: 0, duration: 0.9, ease: "power2.inOut" }, 0);

    for (let i = 0; i < 4; i++) {
      if (i === idx) continue;
      const el = env.cards[i];
      if (!el) continue;
      const sp = SPOTLIGHT_01_SLOTS[i]!;
      tl.to(
        el,
        {
          x: sp.x,
          y: sp.y,
          rotation: sp.rotation,
          scale: sp.scale,
          opacity: 1,
          duration: 1.0,
          ease: "power3.inOut",
        },
        0,
      );
    }
  }, [moveMomoTo, openEnvelopeInstant, setBubbleInstant]);

  // Phase 7: Finale thank-you beat + kite-string yoink goodbye
  const showFinaleStep = useCallback(
    (stepIdx: number) => {
      const item = FINALE_LINES[stepIdx]!;
      setFinaleStep(stepIdx);
      setActiveDot(stepIdx);
      setDotCount(FINALE_LINES.length);
      setShowBubbleCsv(true);
      setBubbleBtnLabel(item.btn);
      setMomoExpr(item.expr);
      if (stepIdx === 0) setFlapKey((k) => k + 1);
      else setWaveKey((k) => k + 1);
      typeBubble(item.text, 24, () => {
        setBubbleFootVisible(true);
      });
    },
    [typeBubble],
  );

  const momoFlyAwayGoodbye = useCallback(() => {
    setPhase("goodbye");
    hideBubble();
    setMomoExpr("Semangat");
    setWaveKey((k) => k + 1);
    setFlapKey((k) => k + 1);

    const cluster = momoClusterRef.current;
    const envAsm = envRef.current?.envAsm;
    if (reducedMotionRef.current || !cluster || !envAsm) {
      setShowFinaleBar(true);
      return;
    }

    const { vw } = getViewport();
    const offX = vw + 40;
    const offY = -30;
    const shoot = { p: 0 };
    const tl = gsap.timeline();
    activeTlRef.current = tl;

    tl.to(
      cluster,
      {
        x: vw + 260,
        y: -320,
        rotation: 18,
        duration: 1.25,
        ease: "power2.in",
      },
      0,
    )
      .to(
        shoot,
        {
          p: 1,
          duration: 0.24,
          ease: "power2.out",
          onUpdate: () => {
            const er = envAsm.getBoundingClientRect();
            updateKiteString(
              offX,
              offY,
              er.left + er.width * 0.5,
              er.top + er.height * 0.52,
              -16,
              shoot.p,
            );
          },
        },
        1.52,
      )
      .to(envAsm, { rotation: 8, scale: "-=0.04", duration: 0.11, ease: "power2.out" }, 1.76)
      .to(
        envAsm,
        {
          x: vw + 180,
          y: -260,
          rotation: 26,
          duration: 0.56,
          ease: "power3.in",
          onUpdate: () => {
            const er = envAsm.getBoundingClientRect();
            updateKiteString(
              offX,
              offY,
              er.left + er.width * 0.5,
              er.top + er.height * 0.52,
              0,
              1,
            );
          },
          onComplete: () => {
            hideKiteString();
            setShowFinaleBar(true);
          },
        },
        1.88,
      );
  }, [hideBubble, hideKiteString, updateKiteString]);

  const playOutroFinale = useCallback(() => {
    activeTlRef.current?.kill();
    const env = envRef.current;
    const paper = paperRef.current;
    const cluster = momoClusterRef.current;
    const btn = momoBtnRef.current;
    const idx = activeCardRef.current;

    if (cluster) gsap.killTweensOf(cluster);
    if (env) {
      gsap.killTweensOf(env.getPeelState());
      gsap.killTweensOf(
        [
          env.envAsm,
          env.envBody3d,
          env.envFlap,
          env.envShadow,
          env.envSeal,
          ...env.cards,
        ].filter(Boolean),
      );
    }
    if (paper?.fullStack) gsap.killTweensOf(paper.fullStack);
    if (paper?.fpSheet) {
      gsap.killTweensOf(paper.fpSheet);
      gsap.killTweensOf(Array.from(paper.fpSheet.children));
    }
    if (paper?.underEls.length) gsap.killTweensOf(paper.underEls);

    momoDraggedRef.current = false;
    setEnvDocked(false);
    setPhase("slurping");
    setShowFinaleBar(false);

    const c = getCenterCoords();
    const envFinaleY = Math.min(getViewport().vh - 190, c.y + 82);
    const envFinaleScale = isMobile ? Math.min(0.66, c.scale * 0.8) : 0.78;
    const mc = getMomoCenterCoords();
    const momoFinaleY = Math.max(52, mc.y - 38);

    if (
      reducedMotionRef.current ||
      !env?.envAsm ||
      !env.envBody3d ||
      !env.envFlap ||
      !env.envSeal ||
      !paper?.fullStack ||
      !paper.fpSheet ||
      !cluster ||
      !btn
    ) {
      setPhase("finale");
      if (paper?.fullStack) gsap.set(paper.fullStack, { opacity: 0 });
      if (env?.envAsm) {
        gsap.set(env.envAsm, { x: c.x, y: envFinaleY, scale: envFinaleScale, opacity: 1 });
      }
      if (env?.envFlap) gsap.set(env.envFlap, { rotationX: 0, zIndex: 20 });
      env?.stickerStage?.classList.remove("is-gone");
      env?.setPeelAngle(38);
      env?.applyStickerPeel(0);
      env?.cards.forEach((el) => {
        if (el) gsap.set(el, { opacity: 0 });
      });
      moveMomoTo({ x: mc.x, y: momoFinaleY }, true);
      showFinaleStep(0);
      return;
    }

    const activeSlot = SLURP_START[idx]!;
    const stackRect = paper.fullStack.getBoundingClientRect();
    const envCenterY = c.y + 38;
    const targetCardCX = c.x + 200 + activeSlot.x * c.scale;
    const targetCardCY = envCenterY + 256 - 24 - 96 + activeSlot.y * c.scale;
    const dxCard = targetCardCX - (stackRect.left + stackRect.width / 2);
    const dyCard = targetCardCY - (stackRect.top + stackRect.height / 2);
    const endSX = (148 * activeSlot.scale * c.scale) / Math.max(1, stackRect.width);
    const endSY = (192 * activeSlot.scale * c.scale) / Math.max(1, stackRect.height);

    momoRef.current?.setGaze(null);
    hideBubble();
    const tl = gsap.timeline();
    activeTlRef.current = tl;

    // 1. Docked envelope glides smoothly back to center with the other 3 cards rising into slurp slots.
    tl.to(
      env.envAsm,
      { x: c.x, y: envCenterY, scale: c.scale, rotation: 0, opacity: 1, duration: 0.85, ease: "power3.inOut" },
      0,
    );
    for (let i = 0; i < 4; i++) {
      if (i === idx) continue;
      const el = env.cards[i];
      if (!el) continue;
      const st = SLURP_START[i]!;
      tl.to(
        el,
        { x: st.x, y: st.y, rotation: st.rotation, scale: st.scale, opacity: 1, duration: 0.72, ease: "back.out(1.2)" },
        0.22 + i * 0.04,
      );
    }

    // 2. Active sheet shrinks straight into its empty card slot.
    tl.to(paper.underEls, { opacity: 0, duration: 0.24, ease: "power2.in" }, 0.08)
      .to(Array.from(paper.fpSheet.children), { opacity: 0, duration: 0.22 }, 0.14)
      .to(
        paper.fullStack,
        {
          x: dxCard,
          y: dyCard,
          scaleX: endSX,
          scaleY: endSY,
          rotation: activeSlot.rotation,
          rotationX: -4,
          duration: 0.86,
          ease: "power3.inOut",
        },
        0.06,
      )
      .call(
        () => {
          const ac = env.cards[idx];
          if (ac) {
            gsap.set(ac, {
              x: activeSlot.x,
              y: activeSlot.y,
              rotation: activeSlot.rotation,
              scale: activeSlot.scale,
              opacity: 1,
            });
          }
          gsap.set(paper.fullStack, {
            opacity: 0,
            x: 0,
            y: 0,
            scaleX: 1,
            scaleY: 1,
            rotation: 0,
            rotationX: 0,
          });
        },
        undefined,
        0.92,
      );

    // 3. Slurp all 4 cards 04 -> 03 -> 02 -> 01 into the envelope!
    for (let k = 0; k < 4; k++) {
      const cardIdx = 3 - k;
      const el = env.cards[cardIdx];
      if (!el) continue;
      const at = 1.12 + k * 0.17;
      tl.to(el, { x: 0, rotation: 0, duration: 0.16, ease: "power2.inOut" }, at)
        .to(el, { y: 18, scale: 0.86, opacity: 0, duration: 0.26, ease: "power3.in" }, at + 0.06)
        .to(env.envBody3d, { scaleY: 0.965, scaleX: 1.025, duration: 0.07, ease: "power2.out" }, at + 0.24)
        .to(env.envBody3d, { scaleY: 1, scaleX: 1, duration: 0.16, ease: "sine.out" }, at + 0.31);
    }

    // 4. Fold flap shut + pop orange sticker seal back!
    tl.set(env.envFlap, { z: 10, zIndex: 20 }, 2.26)
      .to(env.envFlap, { rotationX: 0, duration: 0.58, ease: "sine.inOut" }, 2.08)
      .call(
        () => {
          env.stickerStage?.classList.remove("is-gone");
          env.setPeelAngle(38);
          env.applyStickerPeel(0);
          if (env.envSeal) {
            gsap.set(env.envSeal, { x: 0, y: 0, rotation: -12, scale: 1.38, opacity: 0 });
          }
        },
        undefined,
        2.62,
      )
      .to(env.envSeal, { scale: 1, rotation: 0, opacity: 1, duration: 0.34, ease: "back.out(1.8)" }, 2.64)
      .to(env.envBody3d, { scaleY: 0.94, scaleX: 1.04, duration: 0.09, ease: "power2.out" }, 2.74)
      .to(env.envBody3d, { scaleY: 1, scaleX: 1, duration: 0.28, ease: "sine.out" }, 2.83)
      .to(env.envAsm, { y: envFinaleY, scale: envFinaleScale, duration: 0.72, ease: "power3.inOut" }, 2.96)
      .call(
        () => {
          const bRect = btn.getBoundingClientRect();
          setPhase("finale");
          cluster.classList.remove("is-side-mode", "is-env-stage");
          gsap.set(cluster, { x: mc.x, y: momoFinaleY, scale: 1, rotation: 0, opacity: 1 });
          const aRect = btn.getBoundingClientRect();
          const fdx = bRect.left + bRect.width / 2 - (aRect.left + aRect.width / 2);
          const fdy = bRect.top + bRect.height / 2 - (aRect.top + aRect.height / 2);
          const fScale = bRect.width / Math.max(1, aRect.width);
          gsap.fromTo(
            cluster,
            { x: mc.x + fdx, y: momoFinaleY + fdy, scale: fScale, rotation: -6 },
            {
              x: mc.x,
              y: momoFinaleY,
              scale: 1,
              rotation: 0,
              duration: 0.88,
              ease: "power3.inOut",
              onComplete: () => {
                momoPosRef.current = { x: mc.x, y: momoFinaleY };
                showFinaleStep(0);
              },
            },
          );
        },
        undefined,
        2.98,
      );
  }, [hideBubble, isMobile, moveMomoTo, showFinaleStep]);

  // Global pointer tracking: Momo eye gaze + envelope 3D tilt parallax
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const p = phaseRef.current;
      const canTrackEyes = p === "opening" || p === "ready-01" || p === "expanded";
      if (e.pointerType !== "touch" && canTrackEyes && momoBtnRef.current) {
        const mr = momoBtnRef.current.getBoundingClientRect();
        const mx = mr.left + mr.width / 2;
        const my = mr.top + mr.height * 0.3;
        momoRef.current?.setGaze({
          x: (e.clientX - mx) * 0.1,
          y: (e.clientY - my) * 0.09,
        });
      } else {
        momoRef.current?.setGaze(null);
      }

      if (
        reducedMotionRef.current ||
        !envRef.current?.envBody3d ||
        p === "expanded" ||
        p === "returning" ||
        p === "slurping" ||
        p === "momo-intro" ||
        p === "transitioning" ||
        p === "goodbye"
      ) {
        return;
      }
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      gsap.to(envRef.current.envBody3d, {
        rotationY: nx * 6,
        rotationX: -ny * 4,
        duration: 0.45,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  // Keep envelope & Momo positioned cleanly on viewport resize
  useEffect(() => {
    const onResize = () => {
      const p = phaseRef.current;
      if (p === "goodbye") return;
      if (p === "finale") {
        const mc = getMomoCenterCoords();
        const momoFinaleY = Math.max(52, mc.y - 38);
        if (!momoDraggedRef.current) {
          moveMomoTo({ x: mc.x, y: momoFinaleY }, true);
        }
        const envAsm = envRef.current?.envAsm;
        if (envAsm) {
          const c = getCenterCoords();
          const envFinaleY = Math.min(getViewport().vh - 190, c.y + 82);
          const envFinaleScale = window.innerWidth <= 640 ? Math.min(0.66, c.scale * 0.8) : 0.78;
          gsap.set(envAsm, { x: c.x, y: envFinaleY, scale: envFinaleScale });
        }
        return;
      }
      if (!momoDraggedRef.current) {
        moveMomoTo(
          p === "momo-intro"
            ? getMomoCenterCoords()
            : getMomoSideCoords(p),
          true,
        );
      }
      const envAsm = envRef.current?.envAsm;
      if (!envAsm) return;
      if (p === "expanded") {
        const d = getDockCoords();
        gsap.set(envAsm, { x: d.x, y: d.y, scale: d.scale });
      } else if (p === "closed" || p === "opening" || p === "ready-01") {
        const c = getCenterCoords();
        gsap.set(envAsm, { x: c.x, y: c.y, scale: c.scale });
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [moveMomoTo]);

  // Cleanup timelines & timers on unmount
  useEffect(() => {
    return () => {
      activeTlRef.current?.kill();
      clearTypeTimer();
    };
  }, [clearTypeTimer]);

  // Free-draggable Momo handlers
  const handleMomoPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    dragInfoRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: momoPosRef.current.x,
      origY: momoPosRef.current.y,
      moved: false,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handleMomoPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = dragInfoRef.current;
    if (!d) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (Math.hypot(dx, dy) > 6) {
      d.moved = true;
      momoDraggedRef.current = true;
    }
    if (d.moved && momoClusterRef.current) {
      momoRef.current?.setExternalVelocity((e.movementX || 0) * 18, 0);
      const nx = clamp(d.origX + dx, -40, window.innerWidth - 120);
      const ny = clamp(d.origY + dy, 40, window.innerHeight - 140);
      momoPosRef.current = { x: nx, y: ny };
      gsap.set(momoClusterRef.current, { x: nx, y: ny });
    }
  };

  const handleMomoPointerUp = () => {
    momoRef.current?.setExternalVelocity(0, 0);
    if (dragInfoRef.current && !dragInfoRef.current.moved) {
      setFlapKey((k) => k + 1);
      setMomoExpr(phaseRef.current === "expanded" ? "Semangat" : "Senang");
    }
    dragInfoRef.current = null;
  };

  // Answer handlers & submission
  const handleAnswerChange = useCallback((code: string, value: SurveyAnswerValue) => {
    setAnswers((prev) => ({ ...prev, [code]: value }));
    setSubmitError(null);
  }, []);

  const handleMomoReact = useCallback(
    (expr: MomoExpression, say?: string, flap?: boolean) => {
      setMomoExpr(expr);
      if (say) setBubbleInstant(say);
      else hideBubble();
      if (flap) setFlapKey((k) => k + 1);
    },
    [hideBubble, setBubbleInstant],
  );

  const handleCardClick = useCallback(
    (idx: number) => {
      const p = phaseRef.current;
      if (p === "ready-01") {
        const card0Done = getMissingQuestionsForPart(0, answersRef.current).length === 0;
        if (idx === 0 || card0Done) pullCardToFullPaper(idx);
        else shakeCardOne();
      } else if (p === "expanded") {
        pullCardToFullPaper(idx);
      }
    },
    [pullCardToFullPaper, shakeCardOne],
  );

  const handleBubbleNext = useCallback(() => {
    if (phaseRef.current === "momo-intro") {
      if (introStep < INTRO_LINES.length - 1) showIntroStep(introStep + 1);
      else transitionFromIntroToEnvelope();
    } else if (phaseRef.current === "finale") {
      if (finaleStep < FINALE_LINES.length - 1) showFinaleStep(finaleStep + 1);
      else momoFlyAwayGoodbye();
    }
  }, [
    finaleStep,
    introStep,
    momoFlyAwayGoodbye,
    showFinaleStep,
    showIntroStep,
    transitionFromIntroToEnvelope,
  ]);

  const handleSubmitFinal = useCallback(async () => {
    const firstIncomplete = getFirstIncompletePartIndex(answersRef.current);
    if (firstIncomplete >= 0) {
      pullCardToFullPaper(firstIncomplete);
      const partName = SURVEY_PARTS[firstIncomplete]?.pita ?? "";
      setLiveMessage(`Masih ada pertanyaan wajib di bagian ${partName}.`);
      setMomoExpr("Grumbel");
      setBubbleInstant(
        `Eh, masih ada yang belum diisi di bagian ${partName}. Yuk dilengkapi dulu!`,
      );
      return;
    }

    const validation = validateSubmissionAnswers(answersRef.current);
    if (!validation.valid) {
      const firstErr =
        Object.values(validation.errors)[0] ?? "Periksa kembali jawabanmu.";
      setSubmitError(firstErr);
      setLiveMessage(firstErr);
      setMomoExpr("Khawatir");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    setMomoExpr("Berpikir");

    try {
      const payload = buildSubmissionPayload(answersRef.current, schools);
      const result = await submitSurvey(payload);
      setSubmissionId(result.id);
      setLiveMessage("Terima kasih! Jawaban survei berhasil dikirim.");
      playOutroFinale();
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Gagal mengirim jawaban. Jawabanmu tetap tersimpan aman, silakan coba lagi.";
      setSubmitError(message);
      setLiveMessage(message);
      setMomoExpr("Khawatir");
    } finally {
      setIsSubmitting(false);
    }
  }, [playOutroFinale, pullCardToFullPaper, schools, setBubbleInstant]);

  const handleDownloadCsv = useCallback(() => {
    const csv = buildSurveyCsv(answersRef.current);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "jawaban-sketchbook.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, []);

  const handleStartOver = useCallback(() => {
    setAnswers({});
    setSubmissionId(null);
    setFinaleStep(0);
    setSubmitError(null);
    setActiveCard(0);
    setShowFinaleBar(false);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
    startMomoIntro(false);
  }, [startMomoIntro]);

  const isMomoFocus = phase === "momo-intro" || phase === "finale";
  const isEnvDim = phase === "closed";
  const isReadingMode = phase === "expanded";
  const isSideMode =
    phase === "transitioning" ||
    phase === "closed" ||
    phase === "opening" ||
    phase === "ready-01" ||
    phase === "expanded" ||
    phase === "returning" ||
    phase === "slurping";
  const isEnvStage =
    phase === "transitioning" ||
    phase === "closed" ||
    phase === "opening" ||
    phase === "ready-01" ||
    phase === "returning" ||
    phase === "slurping";

  const momoHeight = isSideMode
    ? isMobile
      ? isEnvStage
        ? 112
        : 136
      : isCompact
        ? isEnvStage
          ? 112
          : 158
        : isEnvStage
          ? 196
          : 236
    : isMobile
      ? 246
      : 300;

  const rootClass = [
    "su-survei-root",
    isMomoFocus ? "is-momo-focus" : "",
    isEnvDim ? "is-env-dim" : "",
    isReadingMode ? "is-reading-mode" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const clusterClass = [
    "su-momo-cluster-fixed",
    isSideMode ? "is-side-mode" : "",
    isEnvStage ? "is-env-stage" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <main className={rootClass} data-ui="style-2">
      <div className="su-visually-hidden" aria-live="polite" role="status">
        {liveMessage}
      </div>

      {/* Paper grain overlay */}
      <div className="su-paper-overlay" aria-hidden="true" />

      {/* LAYER 0: Printed Gouache Sketchbook Scenery (proto:1132-1174) */}
      <svg
        className="su-scenery-svg"
        viewBox="0 0 1440 810"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <filter
            id="su-gouache-soft"
            x="-8%"
            y="-8%"
            width="116%"
            height="116%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.022"
              numOctaves={3}
              seed={11}
              result="edgeN"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="edgeN"
              scale={2.4}
              xChannelSelector="R"
              yChannelSelector="G"
              result="rough"
            />
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.018"
              numOctaves={4}
              seed={23}
              result="mottle"
            />
            <feColorMatrix
              in="mottle"
              type="matrix"
              values="0.08 0 0 0 0.94  0 0.08 0 0 0.94  0 0.08 0 0 0.92  0 0 0 0 1"
              result="softMottle"
            />
            <feBlend in="rough" in2="softMottle" mode="multiply" result="b1" />
            <feComposite in="b1" in2="rough" operator="in" />
          </filter>
          <filter
            id="su-gouache-cut"
            x="-10%"
            y="-10%"
            width="120%"
            height="120%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.042"
              numOctaves={3}
              seed={19}
              result="edgeN"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="edgeN"
              scale={2.8}
              xChannelSelector="R"
              yChannelSelector="G"
              result="rough"
            />
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.03"
              numOctaves={4}
              seed={7}
              result="mottle"
            />
            <feColorMatrix
              in="mottle"
              type="matrix"
              values="0.10 0 0 0 0.92  0 0.10 0 0 0.92  0 0.10 0 0 0.90  0 0 0 0 1"
              result="softMottle"
            />
            <feBlend in="rough" in2="softMottle" mode="multiply" result="b1" />
            <feComposite in="b1" in2="rough" operator="in" />
          </filter>
          <filter id="su-hill-lift" x="-8%" y="-12%" width="116%" height="128%">
            <feDropShadow
              dx={0}
              dy={-4}
              stdDeviation={7}
              floodColor="#2f5516"
              floodOpacity={0.1}
            />
          </filter>
        </defs>
        <g>
          <ellipse
            cx={720}
            cy={396}
            rx={465}
            ry={370}
            fill="#fbf3d7"
            opacity={0.72}
            filter="url(#su-gouache-soft)"
          />
          <path
            d="M-54,-28 C28,-52 146,-30 194,28 C238,80 214,154 150,184 C88,212 0,214 -48,162 C-88,118 -88,0 -54,-28 Z"
            fill="#d9e7bf"
            filter="url(#su-gouache-cut)"
          />
          <path
            d="M1226,-36 C1242,60 1310,124 1402,120 C1456,118 1486,84 1492,30 L1492,-40 Z"
            fill="#f1b088"
            opacity={0.86}
            filter="url(#su-gouache-cut)"
          />
          <path
            d="M-40,424 C14,400 84,424 102,478 C118,528 76,582 20,590 C-38,598 -74,544 -68,484 C-64,452 -58,432 -40,424 Z"
            fill="#f5de98"
            opacity={0.88}
            filter="url(#su-gouache-cut)"
          />
          <path
            d="M1376,342 C1412,318 1468,332 1492,376 C1514,416 1504,480 1460,502 C1418,524 1360,502 1344,458 C1328,414 1342,366 1376,342 Z"
            fill="#d5e5b7"
            opacity={0.9}
            filter="url(#su-gouache-cut)"
          />
          <g filter="url(#su-hill-lift)">
            <path
              d="M-40,636 C165,548 345,606 515,660 C705,718 905,710 1095,622 C1240,554 1365,548 1480,594 L1480,840 L-40,840 Z"
              fill="#e1ebc9"
              opacity={0.95}
              filter="url(#su-gouache-soft)"
            />
          </g>
          <g filter="url(#su-hill-lift)">
            <path
              d="M-40,710 C195,648 405,738 640,750 C885,764 1085,668 1310,694 C1395,704 1440,720 1480,736 L1480,840 L-40,840 Z"
              fill="#cde0a8"
              opacity={0.94}
              filter="url(#su-gouache-soft)"
            />
          </g>
          <path
            d="M98,778 C94,712 146,664 210,670 C268,676 308,722 304,782"
            fill="none"
            stroke="#f2cc63"
            strokeWidth={32}
            strokeLinecap="round"
            opacity={0.86}
            filter="url(#su-gouache-cut)"
          />
          <path
            d="M1202,702 C1246,664 1324,672 1360,718 C1392,760 1380,822 1330,842 L1180,842 C1162,796 1166,734 1202,702 Z"
            fill="#efb089"
            opacity={0.8}
            filter="url(#su-gouache-cut)"
          />
        </g>
      </svg>

      {/* LAYER 1: Dark radial scrim during intro/envelope focus */}
      <div id="momo-scrim" className="su-momo-scrim" aria-hidden="true" />

      {/* Spider-Man style thin green kite-string overlay */}
      <svg id="momo-string-svg" className="su-momo-string-svg" aria-hidden="true">
        <path
          ref={strPathRef}
          id="momo-string-path"
          className="su-momo-string-path"
          fill="none"
          strokeWidth="2.6"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          opacity="0"
        />
        <circle
          ref={strTipRef}
          id="momo-string-tip"
          className="su-momo-string-tip"
          r="4.2"
          opacity="0"
        />
      </svg>

      {/* Free-floating draggable Momo + green intro bubble */}
      <div
        ref={momoClusterRef}
        id="momo-cluster"
        className={clusterClass}
        aria-live="polite"
      >
        <button
          ref={momoBtnRef}
          type="button"
          id="momo-fly-btn"
          className="su-momo-fly-btn"
          aria-label="Tepuk atau geser Momo"
          title="Klik atau geser Momo!"
          onPointerDown={handleMomoPointerDown}
          onPointerMove={handleMomoPointerMove}
          onPointerUp={handleMomoPointerUp}
          onPointerCancel={handleMomoPointerUp}
        >
          <MomoAvatar
            ref={momoRef}
            className="s2-momo"
            expression={momoExpr}
            height={momoHeight}
            trackMotion
            flapKey={flapKey}
            waveKey={waveKey}
            label="Momo menemani pengisian survei"
          />
        </button>

        <div
          id="intro-bubble"
          className={`su-intro-bubble${bubbleMuted ? " is-muted" : ""}`}
        >
          <span className="su-intro-line-text">
            {bubbleText}
            {bubbleTyping && (
              <span className="su-typing-caret" aria-hidden="true" />
            )}
          </span>
          <div
            className={`su-intro-bubble-foot${bubbleFootVisible ? "" : " is-hidden"}`}
          >
            <div className="su-intro-dots" aria-hidden="true">
              {Array.from({ length: dotCount }).map((_, idx) => (
                <i
                  key={idx}
                  className={idx === activeDot ? "is-on" : undefined}
                />
              ))}
            </div>
            <div className="su-intro-btn-group">
              {showBubbleCsv && (
                <button
                  type="button"
                  className="su-intro-sub-btn"
                  onClick={handleDownloadCsv}
                >
                  Unduh CSV
                </button>
              )}
              <button
                type="button"
                className={`su-intro-next-btn${activeDot === dotCount - 1 ? " is-final" : ""}`}
                onClick={handleBubbleNext}
              >
                {bubbleBtnLabel}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Persistent fixed-viewport 3D kraft envelope + 4 cards */}
      <EnvelopeDeck
        ref={envRef}
        answers={answers}
        phase={phase}
        isDocked={envDocked}
        activeCard={activeCard}
        reducedMotion={reducedMotion}
        onRequestOpen={peelOpenRevealAndSpotlight}
        onCardClick={handleCardClick}
        onDockedClick={returnCardToEnvelope}
      />

      {/* Post-goodbye finale bar */}
      <div
        className={`su-finale-bar${showFinaleBar ? " is-show" : ""}`}
        aria-hidden={!showFinaleBar}
      >
        {submissionId !== null && (
          <span className="su-survei-progress-chip">
            Bukti #{submissionId}
          </span>
        )}
        <button
          type="button"
          className="su-fp-nav-btn is-primary"
          onClick={handleDownloadCsv}
        >
          Unduh Jawaban (CSV)
        </button>
        <button
          type="button"
          className="su-fp-nav-btn"
          onClick={handleStartOver}
        >
          Isi Ulang
        </button>
      </div>

      {/* Full expanded 3D paper stage */}
      <SurveiCardForm
        ref={paperRef}
        activeCard={activeCard}
        isActive={phase === "expanded" || phase === "returning"}
        isMobile={isMobile}
        answers={answers}
        schools={schools}
        schoolsLoadFailed={schoolsLoadFailed}
        isSubmitting={isSubmitting}
        submitError={submitError}
        onAnswerChange={handleAnswerChange}
        onSelectCard={pullCardToFullPaper}
        onBackToEnvelope={returnCardToEnvelope}
        onSubmitFinal={handleSubmitFinal}
        onMomoReact={handleMomoReact}
        onAnnounce={setLiveMessage}
      />
    </main>
  );
}
