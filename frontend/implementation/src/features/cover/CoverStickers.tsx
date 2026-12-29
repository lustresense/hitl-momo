"use client";

import gsap from "gsap";
import {
  useEffect,
  useRef,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";

export interface CoverStickersProps {
  readonly visible: boolean;
  readonly momoRef: RefObject<HTMLElement>;
  readonly momoSleeping: boolean;
  readonly onBoopSleepingMomo?: () => void;
}

interface CloudStickerSpec {
  readonly id: string;
  readonly className: string;
  readonly name: string;
  readonly strokeWidth: number;
  readonly style: CSSProperties;
}

interface ImageStickerSpec {
  readonly id: string;
  readonly className: string;
  readonly name: string;
  readonly src: string;
  readonly style: CSSProperties;
}

const CLOUD_PATH =
  "M62,118 C36,118 18,99 23,79 C27,60 49,51 69,55 C84,27 128,23 149,51 C173,49 193,68 191,90 C189,109 169,118 145,118 Z";

const CLOUD_STICKERS: readonly CloudStickerSpec[] = [
  {
    id: "st-cloud-left",
    className: "st-cloud-left",
    name: "Stiker Awan Kiri",
    strokeWidth: 20,
    style: { "--base-rot": "-2deg", "--hover-rot": "-6deg", "--drag-rot": "5deg" } as CSSProperties,
  },
  {
    id: "st-cloud-right",
    className: "st-cloud-right",
    name: "Stiker Awan Kanan",
    strokeWidth: 20,
    style: { "--base-rot": "2deg", "--hover-rot": "6deg", "--drag-rot": "-5deg", "--flip-x": "-1" } as CSSProperties,
  },
  {
    id: "st-cloud-small",
    className: "st-cloud-small",
    name: "Stiker Awan Kecil",
    strokeWidth: 22,
    style: { "--base-rot": "-2deg", "--hover-rot": "-6deg", "--drag-rot": "4deg" } as CSSProperties,
  },
];

const IMAGE_STICKERS: readonly ImageStickerSpec[] = [
  {
    id: "st-arch-tl",
    className: "st-arch-tl",
    name: "Stiker Arch Ochre",
    src: "/assets/cover/arch-tl.png",
    style: { "--base-rot": "165deg", "--hover-rot": "172deg", "--drag-rot": "158deg" } as CSSProperties,
  },
  {
    id: "st-star-ml",
    className: "st-star-ml",
    name: "Stiker Bintang Terakota",
    src: "/assets/cover/star-ml.png",
    style: { "--base-rot": "-8deg", "--hover-rot": "-15deg", "--drag-rot": "10deg" } as CSSProperties,
  },
  {
    id: "st-squiggle-ml",
    className: "st-squiggle-ml",
    name: "Stiker Ombak Terakota",
    src: "/assets/cover/squiggle-ml.png",
    style: { "--base-rot": "-5deg", "--hover-rot": "-10deg", "--drag-rot": "6deg" } as CSSProperties,
  },
  {
    id: "st-ribbon-tr",
    className: "st-ribbon-tr",
    name: "Stiker Pita Sage",
    src: "/assets/cover/ribbon-tr.png",
    style: { "--base-rot": "6deg", "--hover-rot": "11deg", "--drag-rot": "-4deg" } as CSSProperties,
  },
  {
    id: "st-sun-tr",
    className: "st-sun-tr",
    name: "Stiker Matahari Ochre",
    src: "/assets/cover/sun-tr.png",
    style: { "--base-rot": "0deg", "--hover-rot": "8deg", "--drag-rot": "-8deg" } as CSSProperties,
  },
  {
    id: "st-arch-mr",
    className: "st-arch-mr",
    name: "Stiker Cincin Ochre",
    src: "/assets/cover/arch-tl.png",
    style: { "--base-rot": "-145deg", "--hover-rot": "-136deg", "--drag-rot": "-154deg" } as CSSProperties,
  },
  {
    id: "st-sun-br",
    className: "st-sun-br",
    name: "Stiker Dot Ochre",
    src: "/assets/cover/sun-tr.png",
    style: { "--base-rot": "12deg", "--hover-rot": "20deg", "--drag-rot": "-6deg" } as CSSProperties,
  },
];

interface ActiveDrag {
  readonly pointerId: number;
  readonly el: HTMLDivElement;
  readonly startX: number;
  readonly startY: number;
  lastX: number;
  lastY: number;
  lastT: number;
  vx: number;
  vy: number;
  readonly origDx: number;
  readonly origDy: number;
  moved: boolean;
  hitMomo: boolean;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function rectsOverlap(a: DOMRect, b: DOMRect): boolean {
  return !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom);
}

function prefersReducedMotion(): boolean {
  return false;
}

/** 10 floating die-cut stickers di pinggir sampul (`v18.4:1981-2043`), draggable dengan inertia lembut & parallax latar. */
export function CoverStickers({
  visible,
  momoRef,
  momoSleeping,
  onBoopSleepingMomo,
}: CoverStickersProps) {
  const topZRef = useRef(30);
  const activeDragRef = useRef<ActiveDrag | null>(null);
  const glideTweensRef = useRef<Map<HTMLElement, gsap.core.Tween>>(new Map());
  const momoSleepingRef = useRef(momoSleeping);
  const boopCbRef = useRef(onBoopSleepingMomo);

  useEffect(() => {
    momoSleepingRef.current = momoSleeping;
  }, [momoSleeping]);

  useEffect(() => {
    boopCbRef.current = onBoopSleepingMomo;
  }, [onBoopSleepingMomo]);

  useEffect(() => {
    const tweens = glideTweensRef.current;
    return () => {
      tweens.forEach((tw) => tw.kill());
      tweens.clear();
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !visible) return;
    if (prefersReducedMotion()) return;

    const parallaxEl = document.getElementById("scenery-parallax");
    if (!parallaxEl) return;

    const onPointerMove = (e: PointerEvent) => {
      if (activeDragRef.current) return;
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const rx = (e.clientX / vw - 0.5) * -10;
      const ry = (e.clientY / vh - 0.5) * -6;
      parallaxEl.style.transform = `translate(${rx.toFixed(1)}px, ${ry.toFixed(1)}px)`;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      parallaxEl.style.transform = "";
    };
  }, [visible]);

  const checkMomoBoop = (el: HTMLElement): boolean => {
    if (!momoSleepingRef.current || !momoRef.current) return false;
    return rectsOverlap(el.getBoundingClientRect(), momoRef.current.getBoundingClientRect());
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!visible || e.button !== 0) return;
    const el = e.currentTarget;
    e.preventDefault();

    const prevTween = glideTweensRef.current.get(el);
    if (prevTween) {
      prevTween.kill();
      glideTweensRef.current.delete(el);
    }

    topZRef.current += 1;
    el.style.zIndex = String(topZRef.current);

    const origDx = parseFloat(el.dataset.dx || "0") || 0;
    const origDy = parseFloat(el.dataset.dy || "0") || 0;

    if (typeof el.setPointerCapture === "function") {
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // Pointer capture may fail in synthetic test events
      }
    }

    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    activeDragRef.current = {
      pointerId: e.pointerId,
      el,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      lastT: now,
      vx: 0,
      vy: 0,
      origDx,
      origDy,
      moved: false,
      hitMomo: false,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = activeDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId || drag.el !== e.currentTarget) return;

    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    const dt = Math.max(8, now - drag.lastT);
    drag.vx = (e.clientX - drag.lastX) / dt;
    drag.vy = (e.clientY - drag.lastY) / dt;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
    drag.lastT = now;

    const deltaX = e.clientX - drag.startX;
    const deltaY = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(deltaX, deltaY) > 3) {
      drag.moved = true;
      drag.el.classList.add("is-dragging");
    }

    const nx = drag.origDx + deltaX;
    const ny = drag.origDy + deltaY;
    drag.el.dataset.dx = nx.toFixed(1);
    drag.el.dataset.dy = ny.toFixed(1);
    drag.el.style.transform = `translate3d(${nx.toFixed(1)}px, ${ny.toFixed(1)}px, 0)`;

    if (momoSleepingRef.current) {
      const touching = checkMomoBoop(drag.el);
      if (touching && !drag.hitMomo) {
        drag.hitMomo = true;
        boopCbRef.current?.();
      } else if (!touching) {
        drag.hitMomo = false;
      }
    }
  };

  const finishDrag = (e: ReactPointerEvent<HTMLDivElement>, allowInertia: boolean) => {
    const drag = activeDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId || drag.el !== e.currentTarget) return;

    const { el, moved, vx, vy } = drag;
    let hitDuringGlide = drag.hitMomo;
    el.classList.remove("is-dragging");
    activeDragRef.current = null;

    if (!moved) return;

    const speed = Math.hypot(vx, vy);
    if (allowInertia && !prefersReducedMotion() && speed > 0.4) {
      const curDx = parseFloat(el.dataset.dx || "0") || 0;
      const curDy = parseFloat(el.dataset.dy || "0") || 0;
      const glideX = clamp(vx * 110, -180, 180);
      const glideY = clamp(vy * 110, -140, 140);
      const proxy = { x: curDx, y: curDy };
      const tween = gsap.to(proxy, {
        x: curDx + glideX,
        y: curDy + glideY,
        duration: 0.36,
        ease: "power3.out",
        onUpdate: () => {
          el.dataset.dx = proxy.x.toFixed(1);
          el.dataset.dy = proxy.y.toFixed(1);
          el.style.transform = `translate3d(${proxy.x.toFixed(1)}px, ${proxy.y.toFixed(1)}px, 0)`;
          if (!hitDuringGlide && checkMomoBoop(el)) {
            hitDuringGlide = true;
            boopCbRef.current?.();
          }
        },
        onComplete: () => {
          glideTweensRef.current.delete(el);
        },
      });
      glideTweensRef.current.set(el, tween);
    } else if (!hitDuringGlide && checkMomoBoop(el)) {
      boopCbRef.current?.();
    }
  };

  return (
    <div
      className={visible ? "cover-sticker-stage" : "cover-sticker-stage is-hidden"}
      id="sticker-stage"
      aria-hidden="true"
      data-testid="r83-cover-stickers"
      data-nui-off="true"
    >
      {CLOUD_STICKERS.map((sticker) => (
        <div
          key={sticker.id}
          className={`nb-sticker ${sticker.className}`}
          data-name={sticker.name}
          data-nui-off="true"
          style={sticker.style}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(e) => finishDrag(e, true)}
          onPointerCancel={(e) => finishDrag(e, false)}
          onLostPointerCapture={(e) => finishDrag(e, false)}
        >
          <svg
            className="nb-sticker-art"
            viewBox="0 0 220 142"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d={CLOUD_PATH}
              fill="#ffffff"
              stroke="#ffffff"
              strokeWidth={sticker.strokeWidth}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <path d={CLOUD_PATH} fill="#d6dcd8" />
            <path
              d="M76,58 C88,38 119,35 135,51"
              stroke="#e7ece8"
              strokeWidth="6"
              strokeLinecap="round"
              opacity="0.7"
            />
          </svg>
        </div>
      ))}

      {IMAGE_STICKERS.map((sticker) => (
        <div
          key={sticker.id}
          className={`nb-sticker ${sticker.className}`}
          data-name={sticker.name}
          data-nui-off="true"
          style={sticker.style}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(e) => finishDrag(e, true)}
          onPointerCancel={(e) => finishDrag(e, false)}
          onLostPointerCapture={(e) => finishDrag(e, false)}
        >
          <img
            className="nb-sticker-art"
            src={sticker.src}
            alt=""
            draggable={false}
            decoding="async"
          />
        </div>
      ))}
    </div>
  );
}
