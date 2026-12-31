import { useRef, type RefObject } from "react";
import gsap from "gsap";
import type { BookCurlHandle } from "./BookCurlTransition";
import {
  clampCover,
  computeCoverLayout,
  computeGatePlacement,
  computeNameParkingPose,
  INTRO_MOMO_SCALE,
  type CoverLayout,
} from "./cover-layout";
import type { CoverPhase } from "./cover-machine";

export interface CoverTimelineRefs {
  readonly root: RefObject<HTMLDivElement>;
  readonly hero: RefObject<HTMLDivElement>;
  readonly logoSlot: RefObject<HTMLDivElement>;
  readonly doodles: RefObject<HTMLDivElement>;
  readonly doodleBook: RefObject<HTMLDivElement>;
  readonly doodlePencil: RefObject<HTMLDivElement>;
  readonly momo: RefObject<HTMLDivElement>;
  readonly shadow: RefObject<HTMLDivElement>;
  readonly camera: RefObject<HTMLDivElement>;
  readonly gate: RefObject<HTMLDivElement>;
  readonly shade: RefObject<HTMLDivElement>;
  readonly spot: RefObject<HTMLDivElement>;
  readonly bubble: RefObject<HTMLDivElement>;
  readonly introDock: RefObject<HTMLDivElement>;
  readonly boopBurst: RefObject<HTMLDivElement>;
  readonly confirm: RefObject<HTMLDivElement>;
  readonly bookCurl: RefObject<BookCurlHandle>;
  readonly rulerPage: RefObject<HTMLDivElement>;
}

export function useCoverTimelineRefs(): CoverTimelineRefs {
  const root = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const logoSlot = useRef<HTMLDivElement>(null);
  const doodles = useRef<HTMLDivElement>(null);
  const doodleBook = useRef<HTMLDivElement>(null);
  const doodlePencil = useRef<HTMLDivElement>(null);
  const momo = useRef<HTMLDivElement>(null);
  const shadow = useRef<HTMLDivElement>(null);
  const camera = useRef<HTMLDivElement>(null);
  const gate = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const spot = useRef<HTMLDivElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const introDock = useRef<HTMLDivElement>(null);
  const boopBurst = useRef<HTMLDivElement>(null);
  const confirm = useRef<HTMLDivElement>(null);
  const bookCurl = useRef<BookCurlHandle>(null);
  const rulerPage = useRef<HTMLDivElement>(null);
  const bundle = useRef<CoverTimelineRefs>({
    root, hero, logoSlot, doodles, doodleBook, doodlePencil, momo, shadow, camera,
    gate, shade, spot, bubble, introDock, boopBurst, confirm, bookCurl, rulerPage,
  });
  return bundle.current;
}

export function setMomoCenterPose(
  el: HTMLElement | null,
  x: number,
  y: number,
  s: number,
  r: number,
  layout: CoverLayout,
): void {
  if (!el) return;
  el.style.left = "0px";
  el.style.top = "0px";
  el.style.width = `${layout.mW}px`;
  el.style.height = `${layout.mH}px`;
  el.style.transformOrigin = "50% 50%";
  el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) translate(-50%,-50%) rotate(${r.toFixed(2)}deg) scale(${Math.max(0.015, s).toFixed(4)})`;
}

/** Menyelaraskan visibilitas spotlight & gelembung sampul secara langsung (aman dari cleanup `ctx.revert()`). */
export function applySpotlightState(
  refs: CoverTimelineRefs,
  shadeOpacity: number,
  spotOpacity: number,
  bubbleOpacity: number,
): void {
  if (refs.shade.current) gsap.set(refs.shade.current, { opacity: shadeOpacity });
  if (refs.spot.current) gsap.set(refs.spot.current, { opacity: spotOpacity });
  if (refs.bubble.current) {
    gsap.set(
      refs.bubble.current,
      bubbleOpacity > 0 ? { opacity: bubbleOpacity, y: 0, scale: 1 } : { opacity: bubbleOpacity },
    );
  }
}

export function computePreWakePerch(layout: CoverLayout): {
  momoCX: number;
  momoCY: number;
  momoTop: number;
  momoVisH: number;
  momoScale: number;
  camTop: number;
  camBottom: number;
} {
  return {
    momoCX: layout.mCX,
    momoCY: layout.mCY,
    momoTop: layout.mY,
    momoVisH: layout.mH,
    momoScale: 1,
    camTop: layout.smallY,
    camBottom: layout.smallY + layout.smallH,
  };
}

/** Mengatur tampilan awal/resize elemen sampul berdasarkan viewport. */
export function applyCoverDomLayout(
  refs: CoverTimelineRefs,
  ph: CoverPhase,
  layout: CoverLayout = computeCoverLayout(1024, 768),
  opts: { readonly keepMomoPose?: boolean } = {},
): void {
  const { w, h } = layout;
  const preWake = ph === "sleep" || ph === "gate" || ph === "camera-on";
  const perch = computePreWakePerch(layout);
  const cam = refs.camera.current;
  if (cam) {
    if (preWake) gsap.set(cam, { left: layout.cX, top: perch.camTop, width: layout.cardW, height: layout.smallH });
    else if (ph !== "wake") gsap.set(cam, { left: layout.pipX, top: layout.pipY, width: layout.pipW, height: layout.pipH });
  }
  if (refs.shadow.current) {
    refs.shadow.current.style.left = `${layout.mCX - 60}px`;
    refs.shadow.current.style.top = `${perch.camTop - 6}px`;
  }
  if (refs.spot.current) {
    refs.spot.current.style.left = `${Math.round(layout.midCX)}px`;
    refs.spot.current.style.top = `${Math.round(layout.midCY)}px`;
  }
  if (refs.bubble.current) {
    const insideDock = Boolean(refs.bubble.current.closest("#intro-chat-dock, .intro-chat-dock"));
    if (insideDock) {
      refs.bubble.current.style.left = "";
      refs.bubble.current.style.top = "";
    } else {
      refs.bubble.current.style.left = `${layout.dialogLeft}px`;
      refs.bubble.current.style.top = `${layout.dialogTop}px`;
    }
    refs.bubble.current.style.setProperty("--tail-x", layout.mobile ? "45%" : "24%");
    refs.bubble.current.style.setProperty("--tail-y", "42%");
  }
  if (refs.confirm.current) {
    const confirmInsideDock = Boolean(refs.confirm.current.closest("#intro-chat-dock, .intro-chat-dock"));
    if (confirmInsideDock) {
      refs.confirm.current.style.left = "";
      refs.confirm.current.style.top = "";
    } else {
      const bubbleEl = refs.bubble.current;
      const bubbleW = bubbleEl?.offsetWidth || Math.min(340, w - 32);
      const bubbleH = bubbleEl?.offsetHeight ?? 0;
      const maxTop = h - (layout.mobile ? 110 : 124);
      const desiredTop = bubbleH > 0
        ? Math.round(layout.dialogTop + bubbleH + 20)
        : layout.dialogTop + (layout.mobile ? 151 : 175);
      refs.confirm.current.style.left = `${Math.round(layout.dialogLeft + bubbleW / 2 - 62)}px`;
      refs.confirm.current.style.top = `${Math.min(maxTop, desiredTop)}px`;
    }
  }
  if (preWake && refs.momo.current) {
    refs.momo.current.style.zIndex = "3";
    setMomoCenterPose(refs.momo.current, perch.momoCX, perch.momoCY, perch.momoScale, 3, layout);
  } else if ((ph === "intro" || ph === "ayo") && refs.momo.current) {
    refs.momo.current.style.zIndex = "35";
    if (!opts.keepMomoPose) {
      const centerCX = w * 0.5;
      const centerCY = h * 0.355;
      setMomoCenterPose(refs.momo.current, centerCX, centerCY, INTRO_MOMO_SCALE, 0, layout);
    }
  } else if (ph === "handoff" && refs.momo.current) {
    refs.momo.current.style.zIndex = "38";
    const park = computeNameParkingPose(layout);
    setMomoCenterPose(refs.momo.current, park.x, park.y, park.s, 0, layout);
  }

  const heroEl = refs.hero.current;
  if (heroEl && (preWake || ph === "book-curl")) {
    heroEl.classList.remove("tight-k", "tight-all");
    const slotRect = refs.logoSlot.current?.getBoundingClientRect();
    if (layout.FL && cam) {
      const camBottom = (preWake && cam.getBoundingClientRect().height > 0 ? cam.getBoundingClientRect().bottom : perch.camBottom) + 9;
      const logoTop = slotRect && slotRect.height > 0 ? slotRect.top : h - 122;
      const totalSpan = Math.max(120, logoTop - camBottom);
      const targetGap = clampCover(totalSpan * 0.145, 32, 68);
      const maxHeroH = Math.max(84, totalSpan - targetGap * 2);
      const maxHeroW = Math.max(300, w * 0.84);
      const l1El = heroEl.querySelector<HTMLElement>(".l1");
      const l2El = heroEl.querySelector<HTMLElement>(".title-line-2");
      const measureContentW = (): number => {
        let maxW = l2El?.getBoundingClientRect().width ?? 0;
        if (l1El && typeof document !== "undefined" && typeof document.createRange === "function") {
          const range = document.createRange();
          range.selectNodeContents(l1El);
          const rect = typeof range.getBoundingClientRect === "function"
            ? range.getBoundingClientRect()
            : l1El.getBoundingClientRect();
          maxW = Math.max(maxW, rect.width);
        }
        return maxW;
      };
      let fs = clampCover(Math.min(w * 0.125, maxHeroH * 0.62), 48, 180);
      for (let i = 0; i < 48; i++) {
        heroEl.style.setProperty("--fs", `${fs.toFixed(1)}px`);
        const fitsH = heroEl.offsetHeight <= 0 || heroEl.offsetHeight <= maxHeroH;
        const cw = measureContentW();
        const fitsW = cw <= 0 || cw <= maxHeroW;
        if ((fitsH && fitsW) || fs <= 48) break;
        fs = Math.max(48, fs * 0.97);
      }
      // Vertically center optical bounds of the two wordmark lines between #camera (incl. shadow) and .logo-slot
      heroEl.style.top = `${Math.round(camBottom + (totalSpan - heroEl.offsetHeight) / 2)}px`;
      const l1Rect = l1El?.getBoundingClientRect();
      const l2SpanRect = heroEl.querySelector<HTMLElement>(".l2")?.getBoundingClientRect();
      if (l1Rect && l2SpanRect && l1Rect.height > 0 && l2SpanRect.height > 0) {
        const opticalTopGap = l1Rect.top - camBottom;
        const opticalBotGap = logoTop - l2SpanRect.bottom;
        const shift = (opticalBotGap - opticalTopGap) / 2;
        const currentTop = parseFloat(heroEl.style.top) || 0;
        heroEl.style.top = `${Math.round(currentTop + shift)}px`;
      }
    } else if (preWake && refs.momo.current) {
      const mRect = refs.momo.current.getBoundingClientRect();
      const mTop = mRect.height > 0 ? mRect.top : layout.mY;
      const logoBottom = slotRect && slotRect.height > 0 ? slotRect.bottom : 74;
      let fs = clampCover(w * 0.105, 40, 280);
      let top = 0;
      for (let i = 0; i < 40; i++) {
        heroEl.style.setProperty("--fs", `${fs}px`);
        top = mTop + fs * 0.26 - heroEl.offsetHeight;
        if (heroEl.offsetHeight <= 0 || top >= logoBottom + clampCover(fs * 0.1, 14, 40) || fs <= 40) break;
        fs = Math.max(40, fs * 0.97);
      }
      heroEl.style.top = `${Math.round(top)}px`;
    }
  }

  if (preWake || ph === "wake") {
    applyGateDomLayout(refs, layout);
  }
}

/** Mengatur ukuran & posisi `#gate` tepat di sebelah kiri Momo (1:1 v18.4:269-319). */
export function applyGateDomLayout(
  refs: CoverTimelineRefs,
  layout: CoverLayout,
): void {
  const gateEl = refs.gate.current;
  if (!gateEl) return;
  const heroEl = refs.hero.current;
  const { h } = layout;
  const perch = computePreWakePerch(layout);
  const bubbleOnly = gateEl.classList.contains("is-bubble-only");

  if (bubbleOnly) {
    gateEl.style.width = "";
  }
  const gh = gateEl.offsetHeight || (bubbleOnly ? 72 : 190);
  const heroBottom = heroEl?.getBoundingClientRect().bottom || 120;
  const gp = computeGatePlacement(layout, gh, heroBottom);

  let gw = Math.min(352, gp.width);
  if (bubbleOnly) {
    gw = gateEl.offsetWidth || Math.min(334, gp.width);
  } else {
    gateEl.style.width = `${gw}px`;
  }

  const headY = perch.momoTop + perch.momoVisH * 0.28;
  const gateLeft = gp.side === "left"
    ? Math.round(Math.max(12, layout.cX - 18 - gw))
    : Math.round((layout.w - gw) / 2);
  const gateTop = gp.side === "left" && layout.FL
    ? bubbleOnly
      ? Math.round(clampCover(headY - gh / 2, 16, h - gh - 16))
      : Math.round(clampCover(headY - 40, 16, h - gh - 16))
    : gp.top;
  const tailY = gp.side === "left" && layout.FL
    ? Math.round(clampCover(headY - gateTop, 24, Math.max(25, gh - 24)))
    : gp.tailY;

  gateEl.dataset.side = gp.side;
  gateEl.style.left = `${gateLeft}px`;
  gateEl.style.top = `${gateTop}px`;
  if (tailY !== undefined) gateEl.style.setProperty("--tail-y", `${tailY}px`);
  if (gp.tailX !== undefined) gateEl.style.setProperty("--tail-x", `${gp.tailX}%`);
  heroEl?.classList.toggle("tight-k", gp.tightK);
  heroEl?.classList.toggle("tight-all", gp.tightAll);
}
