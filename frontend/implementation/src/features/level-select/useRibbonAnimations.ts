"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, type MutableRefObject, type RefObject } from "react";
import gsap from "gsap";
import type { LevelDefinition } from "@/src/domain/levels";
import { computeCurlFrame } from "@/src/features/cover/book-curl-math";
import type { MomoStageHandle } from "@/src/features/shared";
import type { RibbonDomRefs } from "./RibbonSlot";
import { ARM_THRESHOLD_PX, NOTCHES_TO_ARM, NOTCH_PX, PULL_MAX } from "./ribbon-layout";

export const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export const prefersReducedMotion = (): boolean => false;

const PAPER_BURST_TOKENS = [
  "var(--nb-orange)",
  "var(--nb-green)",
  "var(--nb-yellow)",
  "var(--nb-leaf)",
  "var(--nb-paper)",
  "var(--nb-orange-press)",
] as const;

let sharedAudioCtx: AudioContext | null = null;

export function isSystemReducedMotion(): boolean {
  return false;
}

export function applyBookCurl(root: HTMLElement | null, progress: number): void {
  if (!root || typeof window === "undefined") return;
  const frontWrap = root.querySelector<HTMLElement>(".levels-front-wrap") ?? root.querySelector<HTMLElement>(".bm-sheet");
  const innerLayer = root.querySelector<HTMLElement>(".level-inner-layer");
  const curlSvg = root.querySelector<SVGSVGElement>(".bm-curl-overlay") ?? null;
  const curlFlap = curlSvg?.querySelector<SVGPathElement>(".bm-curl-flap") ?? null;
  const curlShadow = curlSvg?.querySelector<SVGPathElement>(".bm-curl-shadow") ?? null;
  const curlBend = curlSvg?.querySelector<SVGPathElement>(".bm-curl-bend") ?? null;
  const curlBackGrad = curlSvg?.querySelector<SVGLinearGradientElement>("#bm-curl-back-grad") ?? null;
  const curlBendGrad = curlSvg?.querySelector<SVGLinearGradientElement>("#bm-curl-bend-grad") ?? null;

  const vw = Math.max(1, window.innerWidth || 1280);
  const vh = Math.max(1, window.innerHeight || 720);
  const frame = computeCurlFrame(progress, vw, vh);
  if (frontWrap) {
    if (progress >= 0.9995) {
      frontWrap.style.clipPath = `path("${frame.frontClipD}")`;
      frontWrap.style.visibility = "hidden";
    } else {
      frontWrap.style.visibility = "";
      frontWrap.style.clipPath = progress <= 0.0005 ? "none" : `path("${frame.frontClipD}")`;
    }
  }
  if (innerLayer) {
    innerLayer.style.clipPath = progress <= 0.0005 ? "inset(100%)" : frame.rulerClipPath;
  }
  curlFlap?.setAttribute("d", frame.flapD);
  curlFlap?.setAttribute("opacity", String(frame.flapOpacity));
  curlShadow?.setAttribute("d", frame.flapD);
  curlShadow?.setAttribute("opacity", String(frame.shadowOpacity));
  curlBend?.setAttribute("d", frame.frontClipD);
  curlBend?.setAttribute("opacity", String(frame.bendOpacity));
  if (curlBackGrad) {
    curlBackGrad.setAttribute("x1", String(frame.curlBackGrad.x1));
    curlBackGrad.setAttribute("y1", String(frame.curlBackGrad.y1));
    curlBackGrad.setAttribute("x2", String(frame.curlBackGrad.x2));
    curlBackGrad.setAttribute("y2", String(frame.curlBackGrad.y2));
  }
  if (curlBendGrad) {
    curlBendGrad.setAttribute("x1", String(frame.greenBendGrad.x1));
    curlBendGrad.setAttribute("y1", String(frame.greenBendGrad.y1));
    curlBendGrad.setAttribute("x2", String(frame.greenBendGrad.x2));
    curlBendGrad.setAttribute("y2", String(frame.greenBendGrad.y2));
  }
}

function getLazyAudioContext(): AudioContext | null {
  if (typeof window === "undefined" || isSystemReducedMotion()) return null;
  try {
    const Ctor =
      window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new Ctor();
    }
    if (sharedAudioCtx.state === "suspended") {
      sharedAudioCtx.resume().catch(() => undefined);
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

export function playTick(notch: number): void {
  const ctx = getLazyAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(340 + notch * 95, now);
    osc.frequency.exponentialRampToValueAtTime(180 + notch * 50, now + 0.045);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  } catch {
    // Silent fallback when audio cannot play.
  }
}

function playSnapUpDor(): void {
  const ctx = getLazyAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(360, now + 0.26);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.52);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.54);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.56);

    const foldSize = Math.floor(ctx.sampleRate * 0.58);
    const foldBuf = ctx.createBuffer(1, foldSize, ctx.sampleRate);
    const foldData = foldBuf.getChannelData(0);
    for (let i = 0; i < foldSize; i++) {
      foldData[i] = (Math.random() * 2 - 1) * Math.sin((i / foldSize) * Math.PI) * 0.45;
    }
    const fold = ctx.createBufferSource();
    fold.buffer = foldBuf;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(720, now);
    filter.frequency.exponentialRampToValueAtTime(1750, now + 0.34);
    filter.frequency.exponentialRampToValueAtTime(980, now + 0.56);
    filter.Q.value = 1.25;
    const sGain = ctx.createGain();
    sGain.gain.setValueAtTime(0.001, now);
    sGain.gain.linearRampToValueAtTime(0.11, now + 0.16);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
    fold.connect(filter).connect(sGain).connect(ctx.destination);
    fold.start(now);
    fold.stop(now + 0.6);
  } catch {
    // Silent fallback when audio cannot play.
  }
}

function playPageCurlRustle(): void {
  const ctx = getLazyAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.62);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * 0.35;
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(850, now);
    filter.frequency.exponentialRampToValueAtTime(2400, now + 0.52);
    filter.Q.value = 1.35;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.1, now + 0.14);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    noise.connect(filter).connect(nGain).connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.62);
  } catch {
    // Silent fallback when audio cannot play.
  }
}

function spawnPaperBurst(burstLayer: HTMLElement | null, originX: number, originY: number): void {
  if (!burstLayer || isSystemReducedMotion()) return;
  burstLayer.replaceChildren();
  const count = 12;
  for (let i = 0; i < count; i++) {
    const shard = document.createElement("span");
    shard.className = "bm-paper-shard";
    const isStrip = i % 3 === 0;
    const w = isStrip ? 12 + Math.random() * 8 : 7 + Math.random() * 6;
    const h = isStrip ? 4 + Math.random() * 3 : w;
    shard.style.width = `${w}px`;
    shard.style.height = `${h}px`;
    shard.style.left = `${originX}px`;
    shard.style.top = `${originY}px`;
    shard.style.background = PAPER_BURST_TOKENS[i % PAPER_BURST_TOKENS.length] ?? "var(--nb-orange)";
    shard.style.borderRadius = isStrip ? "4px" : "2px";
    burstLayer.appendChild(shard);

    const spread = -Math.PI * 0.85 + (Math.PI * 0.7 * (i + 0.5)) / count + (Math.random() - 0.5) * 0.2;
    const dist = 48 + Math.random() * 105;
    const dx = Math.cos(spread) * dist;
    const dy = Math.sin(spread) * dist * 0.75 - 18;
    gsap.fromTo(
      shard,
      { x: 0, y: 0, scale: 0.45, rotation: Math.random() * 40, opacity: 0.85 },
      {
        x: dx,
        y: dy,
        scale: 0.75 + Math.random() * 0.35,
        rotation: (Math.random() - 0.5) * 190,
        opacity: 0,
        duration: 0.85 + Math.random() * 0.35,
        ease: "power2.out",
        onComplete: () => shard.remove(),
      },
    );
  }
}

export interface RibbonAnimationContext {
  readonly rootRef: RefObject<HTMLDivElement | null>;
  readonly statusChipRef: RefObject<HTMLSpanElement | null>;
  readonly hintRef: RefObject<HTMLDivElement | null>;
  readonly momoRef?: RefObject<MomoStageHandle | null>;
  readonly refsByStage: MutableRefObject<Map<number, RibbonDomRefs>>;
  readonly lenMapRef: MutableRefObject<Map<number, { length: number }>>;
  readonly shelfHeight: number;
  readonly entryHold: boolean;
  readonly freshStage: number | null;
  readonly revealed: boolean;
  readonly statusMessage: string;
  readonly paintRibbon: (stage: number, length: number) => void;
  readonly hideBubble: () => void;
  readonly onLaunchMomo?: () => void;
  readonly onSelectLevel: (level: LevelDefinition) => void;
}

/**
 * Mengelola seluruh timeline/tween GSAP pada layar Pilih Level secara idempoten (StrictMode + `ctx.revert()`).
 */
export function useRibbonAnimations({
  rootRef,
  statusChipRef,
  hintRef,
  momoRef,
  refsByStage,
  lenMapRef,
  shelfHeight,
  entryHold,
  freshStage,
  revealed,
  statusMessage,
  paintRibbon,
  hideBubble,
  onLaunchMomo,
  onSelectLevel,
}: RibbonAnimationContext) {
  const activeTweens = useRef(new Set<gsap.core.Animation>());
  const launchTlRef = useRef<gsap.core.Timeline | null>(null);
  const abortLaunchRef = useRef<(() => void) | null>(null);

  const trackTween = useCallback(<T extends gsap.core.Animation>(anim: T, onDone?: () => void): T => {
    activeTweens.current.add(anim);
    // Preserve the animation's own onComplete (e.g. curl-peek reset) instead of replacing it.
    const prevOnComplete: (() => void) | undefined = anim.eventCallback("onComplete") ?? undefined;
    anim.eventCallback("onComplete", () => {
      activeTweens.current.delete(anim);
      prevOnComplete?.();
      onDone?.();
    });
    return anim;
  }, []);

  useIsoLayoutEffect(() => {
    if (entryHold || typeof window === "undefined") return;
    const ctx = gsap.context(() => {
      if (isSystemReducedMotion()) {
        gsap.set(".bm-slot", { opacity: 1, y: 0, scaleY: 1 });
        if (hintRef.current) gsap.set(hintRef.current, { opacity: 1, y: 0 });
        return;
      }
      gsap.from(".bm-slot", {
        y: -46,
        scaleY: 0.92,
        opacity: 0,
        duration: 0.48,
        stagger: 0.06,
        ease: "back.out(1.6)",
        transformOrigin: "50% 0%",
        clearProps: "transform,opacity",
      });
      if (hintRef.current) {
        gsap.fromTo(hintRef.current, { y: 6, opacity: 0.85 }, { y: 0, opacity: 1, duration: 0.25, ease: "power2.out" });
      }
    }, rootRef);
    return () => ctx.revert();
  }, [entryHold, rootRef, hintRef]);

  useIsoLayoutEffect(() => {
    if (!revealed || freshStage === null || entryHold) return;
    const refs = refsByStage.current.get(freshStage);
    const lenObj = lenMapRef.current.get(freshStage);
    if (!refs?.btn || !lenObj) return;
    const ctx = gsap.context(() => {
      gsap
        .timeline()
        .to(refs.btn, { x: -6, duration: 0.06 })
        .to(refs.btn, { x: 6, duration: 0.07 })
        .to(refs.btn, { x: -4, duration: 0.06 })
        .to(refs.btn, { x: 0, duration: 0.06 });
      const from = Math.round(shelfHeight * 0.66);
      paintRibbon(freshStage, from);
      gsap.to(lenObj, {
        length: shelfHeight,
        duration: 0.9,
        ease: "elastic.out(1, 0.45)",
        onUpdate: () => paintRibbon(freshStage, lenObj.length),
      });
    }, rootRef);
    return () => ctx.revert();
  }, [revealed, freshStage, entryHold, shelfHeight, paintRibbon, rootRef, refsByStage, lenMapRef]);

  useIsoLayoutEffect(() => {
    if (!statusMessage || !statusChipRef.current) return;
    const ctx = gsap.context(() => {
      if (statusChipRef.current) {
        gsap.fromTo(statusChipRef.current, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3 });
      }
    }, rootRef);
    return () => ctx.revert();
  }, [statusMessage, statusChipRef, rootRef]);

  useEffect(() => {
    const tweens = activeTweens.current;
    return () => {
      for (const anim of tweens) anim.kill();
      tweens.clear();
      abortLaunchRef.current?.();
      launchTlRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!entryHold) return;
    if (launchTlRef.current) {
      launchTlRef.current.kill();
      abortLaunchRef.current?.();
    }
  }, [entryHold]);

  const launchRibbon = useCallback(
    (level: LevelDefinition, restLength: number) => {
      if (launchTlRef.current) return;
      const refs = refsByStage.current.get(level.stage);
      const lenObj = lenMapRef.current.get(level.stage);
      if (!refs?.btn || !lenObj) {
        hideBubble();
        onSelectLevel(level);
        return;
      }
      // Re-render React (mis. flapKey Momo) dapat mengosongkan refs lama; pegang node DOM secara lokal.
      const btnEl = refs.btn;
      const slotEl = refs.slot;
      const root = rootRef.current;
      const frontWrap = root?.querySelector<HTMLElement>(".levels-front-wrap") ?? null;
      const sheet = root?.querySelector<HTMLElement>(".bm-sheet") ?? null;
      const shade = root?.querySelector<HTMLElement>(".bm-turn-shade") ?? null;
      const burstLayer = root?.querySelector<HTMLElement>(".bm-burst-layer") ?? null;
      const momoEl = root?.querySelector<HTMLElement>(".s2-momo") ?? null;
      const ringClip = slotEl?.querySelector<HTMLElement>(".bm-ring-clip") ?? null;

      const allSlots = root ? Array.from(root.querySelectorAll<HTMLElement>(".bm-slot")) : [];
      for (const item of allSlots) item.classList.add("is-launching");
      const pickedIdx = allSlots.findIndex((s) => s.contains(btnEl));
      const rect = btnEl.getBoundingClientRect();
      const burstX = rect.left + rect.width / 2;
      const burstY = rect.top + 24;
      const startPeek = Math.min(0.065, (Math.max(0, lenObj.length - restLength) / PULL_MAX) * 0.065);
      const reduced = isSystemReducedMotion();

      // Hentikan tween yang bertabrakan (drag notch, pegas peek, hint) sebelum timeline peluncuran mulai.
      gsap.killTweensOf(lenObj);
      for (const target of [btnEl, sheet, shade, hintRef.current, ringClip, momoEl]) {
        if (target) gsap.killTweensOf(target);
      }
      for (const item of allSlots) {
        const ribbonEl = item.querySelector<HTMLElement>(".bm-ribbon");
        if (ribbonEl) gsap.killTweensOf(ribbonEl);
      }
      btnEl.classList.remove("is-pulling");
      btnEl.classList.add("is-armed");
      delete btnEl.dataset.pullProgress;
      delete btnEl.dataset.notch;
      gsap.set(btnEl, { scaleX: 1 });

      // Hentikan flight rAF internal MomoStage agar tidak menimpa tween GSAP peluncuran tiap frame.
      const momoHandle = momoRef?.current;
      const livePose = momoHandle?.pose() ?? null;
      if (momoHandle && livePose) momoHandle.setPose(livePose);

      const abortLaunch = () => {
        launchTlRef.current = null;
        abortLaunchRef.current = null;
        for (const item of allSlots) item.classList.remove("is-launching");
        if (shade) gsap.set(shade, { clearProps: "opacity" });
        if (hintRef.current) gsap.set(hintRef.current, { clearProps: "opacity,transform" });
        if (ringClip) gsap.set(ringClip, { clearProps: "transform" });
        if (sheet) {
          sheet.classList.remove("is-turning");
          gsap.set(sheet, { clearProps: "transform" });
        }
        for (const ribbon of root?.querySelectorAll<HTMLElement>(".bm-ribbon") ?? []) {
          gsap.set(ribbon, { clearProps: "transform" });
        }
        btnEl.classList.remove("is-armed", "is-pulling");
        delete btnEl.dataset.pullProgress;
        delete btnEl.dataset.notch;
        if (slotEl) gsap.set(slotEl, { clearProps: "zIndex" });
        if (burstLayer) {
          for (const shard of Array.from(burstLayer.children)) gsap.killTweensOf(shard);
          burstLayer.replaceChildren();
        }
        applyBookCurl(root, 0);
        if (momoEl) gsap.set(momoEl, { opacity: 1 });
        if (momoHandle && livePose) momoHandle.setPose(livePose);
        lenObj.length = restLength;
        paintRibbon(level.stage, restLength);
      };

      const tl = gsap.timeline();
      launchTlRef.current = tl;

      // 1) Brief unified spring anticipation (0.09s): ribbon + book corner dip together.
      tl.to(
        lenObj,
        {
          length: lenObj.length + 8,
          duration: 0.09,
          ease: "power2.out",
          onUpdate: () => paintRibbon(level.stage, lenObj.length),
        },
        0,
      );
      tl.to(
        btnEl,
        {
          rotateX: -7.5,
          transformOrigin: "50% 0%",
          duration: 0.09,
          ease: "power2.out",
        },
        0,
      );
      if (sheet) {
        tl.to(
          sheet,
          {
            y: 8,
            scale: 0.99,
            duration: 0.09,
            ease: "power2.out",
          },
          0,
        );
      }

      // 2) Simultaneous launch at 0.10s ("Pita & Buku Mental Bareng").
      tl.add(() => {
        playSnapUpDor();
        playPageCurlRustle();
        spawnPaperBurst(burstLayer, burstX, burstY);
        onLaunchMomo?.();
        hideBubble();
      }, 0.1);

      if (hintRef.current) {
        tl.to(hintRef.current, { opacity: 0, y: -10, scale: 0.96, duration: 0.28, ease: "power2.out" }, 0.1);
      }
      if (ringClip) {
        tl.to(ringClip, { scale: 1.18, y: -5, duration: 0.18, ease: "power2.out" }, 0.1).to(
          ringClip,
          { scale: 1, y: 0, duration: 0.34, ease: "sine.inOut", clearProps: "transform" },
          0.28,
        );
      }

      // Ribbon recoil back up to natural length.
      tl.to(
        lenObj,
        {
          length: Math.max(150, restLength * 0.86),
          duration: 0.34,
          ease: "back.out(1.7)",
          onUpdate: () => paintRibbon(level.stage, lenObj.length),
        },
        0.1,
      );

      if (slotEl) {
        gsap.set(slotEl, { zIndex: 9 });
      }

      // Ribbon spring up with the turning page impulse (holds rotateX: 14, y: -12 through curl completion 1.28s).
      tl.to(
        btnEl,
        {
          rotateX: 28,
          y: -22,
          scaleX: 1.03,
          transformOrigin: "50% 0%",
          duration: 0.26,
          ease: "power2.out",
        },
        0.1,
      ).to(
        btnEl,
        {
          rotateX: 14,
          y: -12,
          scaleX: 1,
          transformOrigin: "50% 0%",
          duration: 0.38,
          ease: "sine.inOut",
        },
        0.36,
      );

      // Book sheet spring up into the 3D curl impulse.
      if (sheet) {
        tl.add(() => sheet.classList.add("is-turning"), 0.1);
        tl.to(sheet, { y: -14, scale: 1.008, duration: 0.22, ease: "power2.out" }, 0.1).to(
          sheet,
          { y: 0, scale: 1, duration: 0.45, ease: "sine.out" },
          0.32,
        );
      }

      if (shade) {
        tl.to(shade, { opacity: 0.55, duration: 0.22, ease: "power1.out" }, 0.1).to(
          shade,
          { opacity: 0, duration: 0.48, ease: "power1.in" },
          0.34,
        );
      }

      // Neighbor ribbons ride the upward snap breeze with staggered delay.
      allSlots.forEach((item, idx) => {
        if (idx === pickedIdx) return;
        const siblingBtn = item.querySelector<HTMLElement>(".bm-ribbon");
        if (!siblingBtn) return;
        const distIdx = pickedIdx >= 0 ? Math.abs(idx - pickedIdx) : 1;
        const dir = idx < pickedIdx ? -1 : 1;
        const delay = 0.12 + distIdx * 0.04;
        tl.to(
          siblingBtn,
          {
            rotateX: 14,
            y: -8,
            rotation: dir * 2.4,
            transformOrigin: "50% 0%",
            duration: 0.26,
            ease: "power2.out",
          },
          delay,
        ).to(
          siblingBtn,
          {
            rotateX: 0,
            y: 0,
            rotation: 0,
            duration: 0.44,
            ease: "sine.inOut",
            clearProps: "transform",
          },
          delay + 0.26,
        );
      });

      // Quadratic Bezier curved Momo fly-out synced with 3D book curl.
      if (momoEl) {
        if (reduced) {
          tl.to(momoEl, { opacity: 0, duration: 0.2, ease: "power1.out" }, 0.1);
        } else {
          const vw = window.innerWidth || 1280;
          const vh = window.innerHeight || 720;
          const livePose = momoRef?.current?.pose?.();
          const liveRect = momoEl.getBoundingClientRect();
          const baseX = livePose && Number.isFinite(livePose.x) ? livePose.x : liveRect.left + liveRect.width / 2;
          const baseY = livePose && Number.isFinite(livePose.y) ? livePose.y : liveRect.top + liveRect.height / 2;
          const baseS = livePose && Number.isFinite(livePose.s) ? Math.max(0.015, livePose.s) : (Number(gsap.getProperty(momoEl, "scaleX")) || 1);
          const baseR = livePose && Number.isFinite(livePose.r) ? livePose.r : 0;
          const smooth01 = (v: number) => {
            const c = Math.max(0, Math.min(1, v));
            return c * c * (3 - 2 * c);
          };
          gsap.set(momoEl, {
            left: 0,
            top: 0,
            x: baseX,
            y: baseY,
            xPercent: -50,
            yPercent: -50,
            rotation: baseR,
            scaleX: baseS,
            scaleY: baseS,
            transformOrigin: "50% 50%",
          });
          const prog = { t: 0 };
          tl.to(
            momoEl,
            {
              y: baseY + 14,
              xPercent: -50,
              yPercent: -50,
              scaleX: baseS * 1.08,
              scaleY: baseS * 0.9,
              duration: 0.08,
              ease: "power2.out",
            },
            0,
          ).to(
            prog,
            {
              t: 1,
              duration: 1.05,
              ease: "sine.in",
              onUpdate: () => {
                const t = prog.t;
                const p1x = vw * 0.34;
                const p1y = -vh * 0.46;
                const p2x = vw * 1.06;
                const p2y = -vh * 0.22;
                const inv = 1 - t;
                const dx = 2 * inv * t * p1x + t * t * p2x;
                const dy = 2 * inv * t * p1y + t * t * p2y;
                const bump = Math.sin(t * Math.PI);
                const blend = smooth01((t - 0.18) / 0.45);
                const rot = baseR + -16 * bump * (1 - blend) + 46 * smooth01((t - 0.08) / 0.55);
                const scale = 1 - 0.18 * t;
                const opacity = t > 0.84 ? Math.max(0, (1 - t) / 0.16) : 1;
                gsap.set(momoEl, {
                  x: baseX + dx,
                  y: baseY + dy,
                  xPercent: -50,
                  yPercent: -50,
                  rotation: rot,
                  scaleX: baseS * scale,
                  scaleY: baseS * scale,
                  opacity,
                });
              },
            },
            0.08,
          );
        }
      }

      // 3D diagonal book page curl starting from live drag peek (startPeek).
      const curlState = { p: startPeek };
      tl.to(
        curlState,
        {
          p: 1,
          duration: reduced ? 0.28 : 1.18,
          ease: "power2.inOut",
          onUpdate: () => applyBookCurl(root, curlState.p),
          onComplete: () => {
            launchTlRef.current = null;
            abortLaunchRef.current = null;
            applyBookCurl(root, 1);
            if (frontWrap) {
              frontWrap.style.visibility = "hidden";
            }
            if (sheet) {
              sheet.classList.remove("is-turning");
              gsap.set(sheet, { clearProps: "transform" });
            }
            for (const item of allSlots) item.classList.remove("is-launching");
            btnEl.classList.remove("is-armed");
            if (slotEl) gsap.set(slotEl, { clearProps: "zIndex" });
            gsap.set(btnEl, { clearProps: "transform" });
            hideBubble();
            onSelectLevel(level);
          },
        },
        0.1,
      );

      abortLaunchRef.current = abortLaunch;
      trackTween(tl);
    },
    [rootRef, hintRef, momoRef, refsByStage, lenMapRef, hideBubble, onLaunchMomo, onSelectLevel, paintRibbon, trackTween],
  );

  const autoPullRibbon = useCallback(
    (level: LevelDefinition, restLength: number) => {
      const lenObj = lenMapRef.current.get(level.stage);
      const refs = refsByStage.current.get(level.stage);
      if (!lenObj) {
        launchRibbon(level, restLength);
        return;
      }
      gsap.killTweensOf(lenObj);
      const root = rootRef.current;
      const sheet = root?.querySelector<HTMLElement>(".bm-sheet") ?? null;
      let prevNotch = 0;
      const targetLen = restLength + ARM_THRESHOLD_PX;
      const btnEl = refs?.btn ?? null;
      if (btnEl) {
        gsap.killTweensOf(btnEl);
        btnEl.classList.add("is-pulling");
        gsap.to(btnEl, {
          rotateX: -5.5,
          transformOrigin: "50% 0%",
          duration: 0.44,
          ease: "power2.inOut",
        });
      }
      const tween = gsap.to(lenObj, {
        length: targetLen,
        duration: 0.44,
        ease: "power2.inOut",
        onUpdate: () => {
          paintRibbon(level.stage, lenObj.length);
          const pulled = Math.max(0, lenObj.length - restLength);
          const ratio = Math.min(1, pulled / PULL_MAX);
          if (sheet) {
            gsap.set(sheet, { y: ratio * 6, scale: 1 - ratio * 0.008, transformOrigin: "50% 0%" });
          }
          applyBookCurl(root, ratio * 0.065);
          const notch = Math.min(NOTCHES_TO_ARM, Math.floor(pulled / NOTCH_PX));
          if (notch > prevNotch) {
            prevNotch = notch;
            if (btnEl) btnEl.dataset.notch = String(notch);
            playTick(notch);
          }
        },
      });
      trackTween(tween, () => {
        btnEl?.classList.add("is-armed");
        launchRibbon(level, restLength);
      });
    },
    [rootRef, refsByStage, lenMapRef, launchRibbon, paintRibbon, trackTween],
  );

  const nudgeUnlockedRibbon = useCallback(
    (stage: number, restLength: number) => {
      const lenObj = lenMapRef.current.get(stage);
      const refs = refsByStage.current.get(stage);
      if (!lenObj || !refs?.btn) return;
      gsap.killTweensOf(lenObj);
      lenObj.length = restLength;
      trackTween(
        gsap
          .timeline()
          .to(lenObj, {
            length: restLength + 28,
            duration: 0.14,
            ease: "power2.out",
            onUpdate: () => paintRibbon(stage, lenObj.length),
          })
          .to(lenObj, {
            length: restLength,
            duration: 0.55,
            ease: "elastic.out(1, 0.45)",
            onUpdate: () => paintRibbon(stage, lenObj.length),
          }),
      );
    },
    [lenMapRef, refsByStage, paintRibbon, trackTween],
  );

  const shakeLockedRibbon = useCallback(
    (stage: number) => {
      const btn = refsByStage.current.get(stage)?.btn;
      if (!btn) return;
      gsap.killTweensOf(btn);
      trackTween(
        gsap
          .timeline()
          .to(btn, { x: -7, duration: 0.06 })
          .to(btn, { x: 7, duration: 0.07 })
          .to(btn, { x: -4, duration: 0.06 })
          .to(btn, { x: 0, duration: 0.06 }),
      );
    },
    [refsByStage, trackTween],
  );

  return useMemo(
    () => ({ trackTween, launchRibbon, autoPullRibbon, nudgeUnlockedRibbon, shakeLockedRibbon }),
    [trackTween, launchRibbon, autoPullRibbon, nudgeUnlockedRibbon, shakeLockedRibbon],
  );
}
