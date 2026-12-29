"use client";

import gsap from "gsap";
import type { MomoExpression } from "@/src/components/momo/momo-engine";
import { COVER_GATE_COPY } from "@/src/domain/copy/cover";
import {
  applySpotlightState,
  computePreWakePerch,
  setMomoCenterPose,
  type CoverTimelineRefs,
} from "./cover-dom-layout";
import { computeNameParkingPose, INTRO_MOMO_SCALE, type CoverLayout } from "./cover-layout";
import type { CoverAction } from "./cover-machine";

const smooth01 = (t: number): number => {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
};
const bz = (a: number, b: number, c: number, d: number, u: number): number => {
  const v = 1 - u;
  return v * v * v * a + 3 * v * v * u * b + 3 * v * u * u * c + u * u * u * d;
};
const bzd = (a: number, b: number, c: number, d: number, u: number): number => {
  const v = 1 - u;
  return 3 * v * v * (b - a) + 6 * v * u * (c - b) + 3 * u * u * (d - c);
};

export interface CoverPhaseTimelineCallbacks {
  readonly reduced: boolean;
  readonly dispatch: (action: CoverAction) => void;
  readonly onMomoMood: (mood: MomoExpression, opts?: { flap?: boolean; wave?: boolean }) => void;
  readonly onWakeBubble?: (text: string | null) => void;
  readonly setPipMode: (pip: boolean) => void;
  readonly setMorphing: (morphing: boolean) => void;
  readonly setBookRevealed: (revealed: boolean) => void;
  readonly curlObj: { progress: number };
}

/** Kuning star ring burst di titik slap (`v18.4:3097-3103`). */
export function triggerBurstAt(burstEl: HTMLElement | null, x: number, y: number): void {
  if (!burstEl) return;
  gsap.killTweensOf(burstEl);
  gsap.set(burstEl, { left: x, top: y, opacity: 1, scale: 0.3 });
  gsap.to(burstEl, { scale: 1.55, opacity: 0, duration: 0.42, ease: "power2.out" });
}

/** Recoil elastis Momo saat kena slap pensil/stiker (`v18.4:3106-3115`). */
export function recoilMomoFromSlap(
  momoEl: HTMLElement | null,
  dirX = -1,
): void {
  if (!momoEl) return;
  const target = momoEl.querySelector<HTMLElement>(".momo-art") ?? momoEl;
  const sign = dirX >= 0 ? 1 : -1;
  gsap.fromTo(
    target,
    { x: sign * 15, rotation: sign * 11, scaleX: 1.13, scaleY: 0.87 },
    {
      x: 0,
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
      duration: 0.34,
      ease: "elastic.out(1, 0.55)",
      overwrite: "auto",
      clearProps: "transform",
    },
  );
}

/**
 * Animasi 6-beat slap pensil `.st-title-pencil` (`v18.4:3118-3165`).
 * 1. wind-up 0.28s -> 2. fast swing 0.14s power4.in -> 3. impact burst + recoil + onImpact
 * -> 4. hit-stop 0.055s -> 5. rebound 0.34s -> 6. settle home 0.58s.
 */
export function launchPencilBoop(
  pencilEl: HTMLElement | null,
  momoEl: HTMLElement | null,
  burstEl: HTMLElement | null,
  onImpact: () => void,
  reduced = false,
): gsap.core.Timeline | null {
  if (!pencilEl || !momoEl || reduced) {
    onImpact();
    return null;
  }
  const pRect = pencilEl.getBoundingClientRect();
  const mRect = momoEl.getBoundingClientRect();
  if (pRect.width <= 0 || mRect.width <= 0) {
    onImpact();
    return null;
  }

  const prevZ = pencilEl.style.zIndex;
  pencilEl.style.zIndex = "50";
  const curDx = parseFloat(pencilEl.dataset.dx || "0") || 0;
  const curDy = parseFloat(pencilEl.dataset.dy || "0") || 0;
  const hitDx = curDx + (mRect.left + mRect.width * 0.52) - (pRect.left + pRect.width * 0.5);
  const hitDy = curDy + (mRect.top + mRect.height * 0.34) - (pRect.top + pRect.height * 0.5);
  const dirX = hitDx >= curDx ? 1 : -1;
  const windDx = curDx - dirX * 42;
  const windDy = curDy + 24;
  const bounceDx = hitDx - dirX * 108;
  const bounceDy = hitDy - 72;

  const proxy = { x: curDx, y: curDy, rot: 0, sx: 1, sy: 1 };
  const applyProxy = () => {
    pencilEl.dataset.dx = proxy.x.toFixed(1);
    pencilEl.dataset.dy = proxy.y.toFixed(1);
    pencilEl.style.transform = `translate3d(${proxy.x.toFixed(1)}px, ${proxy.y.toFixed(1)}px, 0) rotate(${proxy.rot.toFixed(1)}deg) scale(${proxy.sx.toFixed(3)}, ${proxy.sy.toFixed(3)})`;
  };

  return gsap
    .timeline({
      onComplete: () => {
        pencilEl.dataset.dx = "0";
        pencilEl.dataset.dy = "0";
        pencilEl.style.transform = "";
        pencilEl.style.zIndex = prevZ;
      },
    })
    .to(proxy, {
      x: windDx,
      y: windDy,
      rot: -dirX * 48,
      sx: 1.12,
      sy: 0.94,
      duration: 0.28,
      ease: "power2.out",
      onUpdate: applyProxy,
    })
    .to(
      proxy,
      {
        x: hitDx,
        y: hitDy,
        rot: dirX * 68,
        sx: 1.32,
        sy: 0.86,
        duration: 0.14,
        ease: "power4.in",
        onUpdate: applyProxy,
      },
      "+=0.04",
    )
    .call(() => {
      triggerBurstAt(burstEl, mRect.left + mRect.width * 0.5, mRect.top + mRect.height * 0.34);
      onImpact();
      recoilMomoFromSlap(momoEl, dirX);
    })
    .to(proxy, {
      rot: dirX * 78,
      sx: 0.92,
      sy: 1.14,
      duration: 0.055,
      ease: "power1.out",
      onUpdate: applyProxy,
    })
    .to(proxy, {
      x: bounceDx,
      y: bounceDy,
      rot: -dirX * 42,
      sx: 1.06,
      sy: 0.98,
      duration: 0.34,
      ease: "power3.out",
      onUpdate: applyProxy,
    })
    .to(proxy, {
      x: 0,
      y: 0,
      rot: 0,
      sx: 1,
      sy: 1,
      duration: 0.58,
      ease: "power2.inOut",
      onUpdate: applyProxy,
    });
}

function addCameraLaunchToTimeline(
  tl: gsap.core.Timeline,
  refs: CoverTimelineRefs,
  layout: CoverLayout,
  perch: ReturnType<typeof computePreWakePerch>,
  momoPose: { x: number; y: number; s: number; r: number },
  syncMomo: () => void,
): void {
  const cam = refs.camera.current;
  if (cam) {
    // FLIP expand camera card cleanly from perch top
    tl.fromTo(
      cam,
      { left: layout.cX, top: perch.camTop, width: layout.cardW, height: layout.smallH },
      {
        left: layout.cX,
        top: layout.bigY,
        width: layout.cardW,
        height: layout.largeH,
        duration: 0.52,
        ease: "back.out(1.25)",
      },
      0,
    );
  }
  const launchProxy = { tau: 0 };
  tl.to(
    momoPose,
    {
      x: perch.momoCX,
      y: perch.momoCY + 12,
      s: perch.momoScale * 0.93,
      r: 0,
      duration: 0.06,
      ease: "power2.in",
      onUpdate: syncMomo,
    },
    0,
  )
    .to(
      launchProxy,
      {
        tau: 1,
        duration: 0.42,
        ease: "none",
        onUpdate: () => {
          const tSec = launchProxy.tau * 0.42;
          momoPose.x = perch.momoCX - 28 * launchProxy.tau;
          momoPose.y = perch.momoCY + 12 - (2600 * tSec - 0.5 * 4100 * tSec * tSec);
          momoPose.s = perch.momoScale * (1.14 - 0.08 * smooth01(launchProxy.tau / 0.6));
          momoPose.r =
            -22 * smooth01(launchProxy.tau / 0.45) + 34 * smooth01((launchProxy.tau - 0.45) / 0.55);
          syncMomo();
          if (refs.momo.current && cam) {
            const mb = refs.momo.current.getBoundingClientRect().bottom;
            const ct = cam.getBoundingClientRect().top;
            if (mb > 0 && ct > 0 && mb <= ct - 4) refs.momo.current.style.zIndex = "35";
          }
        },
      },
      0.06,
    )
    .call(
      () => {
        if (refs.momo.current) refs.momo.current.style.zIndex = "35";
      },
      undefined,
      0.35,
    );
}

/** Peluncuran instan Momo saat kamera diminta (`camera-on` + `requesting`), mulai tepat dari `perch`. */
export function runCameraRequestLaunch(
  refs: CoverTimelineRefs,
  layout: CoverLayout,
  onMomoMood: (mood: MomoExpression, opts?: { flap?: boolean; wave?: boolean }) => void,
  onWakeBubble?: (text: string | null) => void,
): void {
  const perch = computePreWakePerch(layout);
  onMomoMood("Kaget", { flap: true });
  onWakeBubble?.(COVER_GATE_COPY.wakeKagetCamera);
  const momoPose = { x: perch.momoCX, y: perch.momoCY, s: perch.momoScale, r: 3 };
  const syncMomo = () =>
    setMomoCenterPose(refs.momo.current, momoPose.x, momoPose.y, momoPose.s, momoPose.r, layout);
  syncMomo();
  addCameraLaunchToTimeline(gsap.timeline(), refs, layout, perch, momoPose, syncMomo);
}

/**
 * Mode Pointer (`v18.4:2846-2923, 3097-3165`):
 * 6-beat `.st-title-pencil` slap -> `#boop-burst` + recoil + `"Aduh!"`
 * -> grounded `naturalWakeMomo` hop + full synced wake bubble progression -> `WAKE_DONE`.
 */
export function runPointerSpringWakeTimeline(
  refs: CoverTimelineRefs,
  layout: CoverLayout,
  cb: CoverPhaseTimelineCallbacks,
): void {
  cb.setPipMode(false);
  cb.setMorphing(false);
  const perch = computePreWakePerch(layout);
  const momoPose = { x: perch.momoCX, y: perch.momoCY, s: perch.momoScale, r: 3 };
  const syncMomo = () =>
    setMomoCenterPose(refs.momo.current, momoPose.x, momoPose.y, momoPose.s, momoPose.r, layout);
  syncMomo();

  if (cb.reduced) {
    if (refs.momo.current) refs.momo.current.style.zIndex = "35";
    setMomoCenterPose(refs.momo.current, layout.w * 0.5, layout.h * 0.355, INTRO_MOMO_SCALE, 0, layout);
    cb.onWakeBubble?.(null);
    cb.onMomoMood("Senang", { wave: true });
    cb.dispatch({ type: "WAKE_DONE" });
    return;
  }

  const startNaturalWake = () => {
    cb.onMomoMood("Kaget", { flap: true });
    cb.onWakeBubble?.(COVER_GATE_COPY.wakeKagetPointer);
    const wakeTl = gsap.timeline({ onComplete: () => cb.dispatch({ type: "WAKE_DONE" }) });

    // Grounded hop (v18.4:2858-2865)
    wakeTl
      .to(
        momoPose,
        {
          x: perch.momoCX,
          y: perch.momoCY + 7,
          s: perch.momoScale * 0.96,
          r: -3.5,
          duration: 0.16,
          ease: "power2.in",
          onUpdate: syncMomo,
        },
        0,
      )
      .to(momoPose, {
        x: perch.momoCX,
        y: perch.momoCY - 12,
        s: perch.momoScale * 1.03,
        r: 2,
        duration: 0.42,
        ease: "power2.out",
        onUpdate: syncMomo,
      })
      .to(momoPose, {
        x: perch.momoCX,
        y: perch.momoCY - 6,
        s: perch.momoScale,
        r: 0,
        duration: 0.58,
        ease: "sine.out",
        onUpdate: syncMomo,
      });

    // Unhurried, realistic sleepy wake progression synced with #gate bubble (v18.4:2868-2923)
    wakeTl
      .call(
        () => {
          cb.onMomoMood("Grumbel");
          cb.onWakeBubble?.(COVER_GATE_COPY.wakeGrumbel);
        },
        undefined,
        1.85,
      )
      .call(() => cb.onMomoMood("Datar"), undefined, 3.75)
      .call(
        () => {
          cb.onMomoMood("Menguap");
          cb.onWakeBubble?.(null);
        },
        undefined,
        5.35,
      )
      .call(() => cb.onMomoMood("MelekDikit"), undefined, 7.95)
      .call(() => cb.onWakeBubble?.(COVER_GATE_COPY.wakeMelek), undefined, 8.5)
      .call(() => cb.onMomoMood("SenyumMulai"), undefined, 10.05)
      .call(() => cb.onWakeBubble?.(null), undefined, 10.55)
      .to({}, { duration: 0.01 }, 10.95);
  };

  launchPencilBoop(
    refs.doodlePencil.current,
    refs.momo.current,
    refs.boopBurst.current,
    startNaturalWake,
    cb.reduced,
  );
}

/**
 * Mode Kamera (`v18.4:2784-2845`):
 * FLIP expand `#camera` + parabolic `launchCameraMomo` mulai tepat dari `perch` (zero jump!)
 * -> synced wake bubbles (`"Waaah!"` -> `"Hmm… siapa sih…"` -> Menguap hide -> MelekDikit -> `"Eh, ada orang…"` -> Senang wave)
 * -> morph camera card to PIP -> `WAKE_DONE`.
 */
export function runWakePhaseTimeline(
  refs: CoverTimelineRefs,
  layout: CoverLayout,
  cb: CoverPhaseTimelineCallbacks,
  startOffsetSec = 0,
): void {
  cb.setPipMode(false);
  cb.setMorphing(false);
  const perch = computePreWakePerch(layout);
  cb.onMomoMood("Kaget", startOffsetSec > 0 ? undefined : { flap: true });
  cb.onWakeBubble?.(COVER_GATE_COPY.wakeKagetCamera);
  const momoPose = { x: perch.momoCX, y: perch.momoCY, s: perch.momoScale, r: 3 };
  const syncMomo = () =>
    setMomoCenterPose(refs.momo.current, momoPose.x, momoPose.y, momoPose.s, momoPose.r, layout);
  syncMomo();
  const cam = refs.camera.current;

  if (cb.reduced) {
    if (cam) gsap.set(cam, { left: layout.pipX, top: layout.pipY, width: layout.pipW, height: layout.pipH });
    if (refs.momo.current) refs.momo.current.style.zIndex = "35";
    setMomoCenterPose(refs.momo.current, layout.w * 0.5, layout.h * 0.355, INTRO_MOMO_SCALE, 0, layout);
    cb.onWakeBubble?.(null);
    cb.setPipMode(true);
    cb.onMomoMood("Senang", { wave: true });
    cb.dispatch({ type: "WAKE_DONE" });
    return;
  }

  const tl = gsap.timeline({ onComplete: () => cb.dispatch({ type: "WAKE_DONE" }) });
  addCameraLaunchToTimeline(tl, refs, layout, perch, momoPose, syncMomo);

  tl.call(() => cb.onMomoMood("Grumbel"), undefined, 0.48)
    .to(
      momoPose,
      {
        x: perch.momoCX,
        y: perch.momoCY - 22,
        s: perch.momoScale,
        r: 0,
        duration: 0.72,
        ease: "power3.out",
        onUpdate: syncMomo,
      },
      0.48,
    )
    .call(
      () => {
        cb.onMomoMood("Grumbel");
        cb.onWakeBubble?.(COVER_GATE_COPY.wakeGrumbel);
      },
      undefined,
      1.95,
    )
    .call(() => cb.onMomoMood("Datar"), undefined, 3.85)
    .call(
      () => {
        cb.onMomoMood("Menguap");
        cb.onWakeBubble?.(null);
      },
      undefined,
      5.45,
    )
    .call(() => cb.onMomoMood("MelekDikit"), undefined, 8.05)
    .call(() => cb.onWakeBubble?.(COVER_GATE_COPY.wakeMelek), undefined, 8.6)
    .call(() => cb.onMomoMood("SenyumMulai"), undefined, 10.15)
    .call(() => cb.onWakeBubble?.(null), undefined, 10.65)
    .to({}, { duration: 0.01 }, 11.05);

  if (startOffsetSec > 0) {
    tl.seek(Math.min(startOffsetSec, 0.9), false);
  }
}

/**
 * Transisi 3-Tahap Sekuensial 3D Book Curl (`v18.4:3870-4051`):
 * - Stage 1 (`0.08–1.83s`): buku tetap tertutup (`progress = 0`) sementara Momo kite-bank keluar ke kanan off-screen.
 * - Stage 2 (`1.93–3.58s`): SETELAH Stage 1 selesai penuh, 3D book curl terbuka sempurna.
 * - Stage 3: `BOOK_CURL_DONE` setelah curl selesai 100%.
 */
export function runBookCurlPhaseTimeline(
  refs: CoverTimelineRefs,
  layout: CoverLayout,
  cb: CoverPhaseTimelineCallbacks,
): void {
  cb.setPipMode(true);
  const startCX = layout.w * 0.5;
  const startCY = layout.h * 0.355;
  const momoPose = { x: startCX, y: startCY, s: INTRO_MOMO_SCALE, r: 0 };
  const syncMomo = () =>
    setMomoCenterPose(refs.momo.current, momoPose.x, momoPose.y, momoPose.s, momoPose.r, layout);
  const targetPose = computeNameParkingPose(layout);

  if (cb.reduced) {
    applySpotlightState(refs, 0, 0, 0);
    [refs.confirm.current, refs.hero.current, refs.shadow.current, refs.introDock.current].forEach(
      (el) => {
        if (el) gsap.set(el, { opacity: 0 });
      },
    );
    cb.setBookRevealed(true);
    if (refs.momo.current) refs.momo.current.style.zIndex = "38";
    refs.bookCurl.current?.resize();
    refs.bookCurl.current?.applyProgress(1);
    setMomoCenterPose(refs.momo.current, targetPose.x, targetPose.y, targetPose.s, 0, layout);
    cb.dispatch({ type: "BOOK_CURL_DONE" });
    return;
  }

  // Keep book strictly closed during Stage 1
  cb.setBookRevealed(false);
  cb.curlObj.progress = 0;
  refs.bookCurl.current?.resize();
  refs.bookCurl.current?.applyProgress(0);
  if (refs.momo.current) refs.momo.current.style.zIndex = "35";
  syncMomo();
  if (refs.confirm.current) gsap.set(refs.confirm.current, { opacity: 1, y: 0, scale: 1 });

  const outC1 = { x: startCX + (layout.w - startCX) * 0.38, y: startCY - Math.min(76, layout.h * 0.095) };
  const outC2 = { x: layout.w * 0.9, y: startCY - Math.min(18, layout.h * 0.02) };
  const outP3 = { x: layout.w + 220, y: startCY + Math.min(28, layout.h * 0.04) };
  const outProxy = { tau: 0 };

  const outStart = 0.08;
  const outDur = 1.24; // 0.08 -> 1.32s: crisp yet smooth kite glide out
  const curlStart = 1.34; // strictly AFTER Stage 1 completes
  const curlDur = 1.42; // 1.34 -> 2.76s

  const tl = gsap.timeline({ onComplete: () => cb.dispatch({ type: "BOOK_CURL_DONE" }) });

  if (refs.introDock.current) {
    tl.to(refs.introDock.current, { opacity: 0, y: 16, duration: 0.34, ease: "power2.inOut" }, 0);
  }
  if (refs.bubble.current) tl.to(refs.bubble.current, { opacity: 0, y: 6, duration: 0.32, ease: "power2.inOut" }, 0);
  if (refs.confirm.current) tl.to(refs.confirm.current, { opacity: 0, scale: 0.94, duration: 0.3, ease: "power2.inOut" }, 0);
  if (refs.hero.current) tl.to(refs.hero.current, { opacity: 0, duration: 0.44, ease: "power2.inOut" }, 0.08);
  if (refs.shadow.current) tl.to(refs.shadow.current, { opacity: 0, duration: 0.44, ease: "power2.inOut" }, 0.08);
  if (refs.shade.current) tl.to(refs.shade.current, { opacity: 0, duration: 0.58, ease: "power2.inOut" }, 0.08);
  if (refs.spot.current) tl.to(refs.spot.current, { opacity: 0, duration: 0.58, ease: "power2.inOut" }, 0.08);

  // STAGE 1: Momo kite-banks out right off-screen smoothly while book stays closed
  tl.call(() => cb.onMomoMood("Semangat", { flap: true }), undefined, outStart)
    .to(
      outProxy,
      {
        tau: 1,
        duration: outDur,
        ease: "power1.inOut",
        onUpdate: () => {
          const tau = outProxy.tau;
          const x = bz(startCX, outC1.x, outC2.x, outP3.x, tau);
          const y = bz(startCY, outC1.y, outC2.y, outP3.y, tau);
          const hd =
            (Math.atan2(
              bzd(startCX, outC1.x, outC2.x, outP3.x, tau),
              -bzd(startCY, outC1.y, outC2.y, outP3.y, tau),
            ) *
              180) /
            Math.PI;
          const bump = Math.sin(Math.PI * Math.min(1, tau / 0.24));
          const blend = smooth01((tau - 0.1) / 0.6);
          const bankClamped = Math.max(-22, Math.min(28, hd * 0.42));
          momoPose.x = x - 14 * bump;
          momoPose.y = y - 10 * bump;
          momoPose.s = INTRO_MOMO_SCALE * (1 + 0.04 * bump) * (1 - 0.28 * smooth01((tau - 0.72) / 0.28));
          momoPose.r = -8 * bump * (1 - blend) + bankClamped * blend;
          syncMomo();
        },
      },
      outStart,
    )
    // STAGE 2: Strictly AFTER Stage 1 finishes, open 3D book curl completely
    .call(
      () => {
        cb.curlObj.progress = 0;
        refs.bookCurl.current?.resize();
        refs.bookCurl.current?.applyProgress(0);
        if (refs.momo.current) {
          refs.momo.current.style.zIndex = "38";
          gsap.set(refs.momo.current, { opacity: 0 });
          setMomoCenterPose(refs.momo.current, targetPose.x, targetPose.y, targetPose.s, 0, layout);
        }
        cb.setBookRevealed(true);
      },
      undefined,
      curlStart,
    )
    .to(
      cb.curlObj,
      {
        progress: 1,
        duration: curlDur,
        ease: "power2.inOut",
        onUpdate: () => refs.bookCurl.current?.applyProgress(cb.curlObj.progress),
      },
      curlStart,
    );
}
