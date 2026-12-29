"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";

export type IntroThoughtKind = "thinman" | "danau" | null;

export interface IntroThoughtBubbleProps {
  readonly kind: IntroThoughtKind;
}

/**
 * DreamLoader-style Thinman & Danau Ajaib thought bubble floating upper-right of centered Momo
 * (`v18.4:2273-2316, 3587-3625`).
 */
export function IntroThoughtBubble({ kind }: IntroThoughtBubbleProps) {
  const bubbleRef = useRef<HTMLDivElement>(null);
  const floatTweenRef = useRef<gsap.core.Tween | null>(null);
  const show = Boolean(kind);
  const isDanau = kind === "danau";

  useEffect(() => {
    const el = bubbleRef.current;
    if (!el || typeof window === "undefined") return;

    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (floatTweenRef.current) {
      floatTweenRef.current.kill();
      floatTweenRef.current = null;
    }
    gsap.killTweensOf(el);

    if (show) {
      if (reduced) {
        gsap.set(el, { opacity: 1, scale: 1, y: 0 });
        return;
      }
      gsap.fromTo(
        el,
        { opacity: 0, scale: 0.68, y: 12 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.46,
          ease: "back.out(1.65)",
          onComplete: () => {
            floatTweenRef.current = gsap.to(el, {
              y: -7,
              duration: 1.7,
              yoyo: true,
              repeat: -1,
              ease: "sine.inOut",
            });
          },
        },
      );
    } else {
      gsap.to(el, {
        opacity: 0,
        scale: 0.82,
        y: 8,
        duration: reduced ? 0.01 : 0.24,
        ease: "power2.in",
      });
    }

    return () => {
      if (floatTweenRef.current) {
        floatTweenRef.current.kill();
        floatTweenRef.current = null;
      }
      gsap.killTweensOf(el);
    };
  }, [show]);

  return (
    <div
      ref={bubbleRef}
      className="intro-thought-bubble"
      id="intro-thought-bubble"
      aria-hidden="true"
      data-kind={kind ?? undefined}
      data-testid="r83-intro-thought"
    >
      <div className="thought-cloud-card">
        <svg
          className={`thought-thinman-svg${isDanau ? " thought-svg-hidden" : ""}`}
          id="thought-svg-thinman"
          viewBox="0 0 130 96"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M8 78 L46 78 L53 72 L57 82 L63 77 L66 86 L8 86 Z" fill="#f3ecd8" stroke="#312d26" strokeWidth="2" strokeLinejoin="round" />
          <path d="M92 78 L122 78 L122 86 L88 86 L92 78 Z" fill="#f3ecd8" stroke="#312d26" strokeWidth="2" strokeLinejoin="round" />
          <path d="M68 83 L84 83" stroke="#b6ab96" strokeWidth="1.8" strokeDasharray="3 3" strokeLinecap="round" />
          <g id="thought-thinman-fig">
            <ellipse cx="36" cy="76" rx="11" ry="2.6" fill="rgba(49,45,38,0.16)" />
            <path d="M33 56 L30 74 M39 56 L42 74" stroke="#2c2924" strokeWidth="3.2" strokeLinecap="round" />
            <rect x="29.5" y="34" width="13" height="24" rx="6.5" fill="#fffaf0" stroke="#2c2924" strokeWidth="2.6" />
            <path d="M30 41 Q21 37 18 28" stroke="#2c2924" strokeWidth="3" strokeLinecap="round" />
            <path d="M42 41 Q51 44 55 37" stroke="#2c2924" strokeWidth="3" strokeLinecap="round" />
            <circle cx="36" cy="22" r="10.5" fill="#fffaf0" stroke="#2c2924" strokeWidth="2.6" />
            <circle cx="33.2" cy="21.5" r="1.7" fill="#2c2924" />
            <circle cx="39.2" cy="21.5" r="1.7" fill="#2c2924" />
          </g>
          <path d="M55 15 L59 11 M58 21 L64 20 M52 10 L53 5" stroke="#e4551b" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
        <svg
          className={`thought-danau-svg${!isDanau ? " thought-svg-hidden" : ""}`}
          id="thought-svg-danau"
          viewBox="0 0 130 96"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <ellipse cx="66" cy="64" rx="46" ry="22" fill="#d8f0f6" opacity="0.72" />
          <path d="M12 66 Q32 54 64 56 Q96 58 118 66 L118 84 L12 84 Z" fill="#c8d9a4" />
          <ellipse cx="65" cy="68" rx="42" ry="15" fill="#63bdd8" stroke="#2f7e99" strokeWidth="2.2" />
          <ellipse cx="65" cy="67" rx="30" ry="9" fill="#9de2f5" opacity="0.8" />
          <path d="M46 67 Q58 63 72 67 M56 72 Q68 69 80 72" stroke="#fffaf0" strokeWidth="2" strokeLinecap="round" />
          <path d="M65 24 L67.5 31 L74.5 33.5 L67.5 36 L65 43 L62.5 36 L55.5 33.5 L62.5 31 Z" fill="#ef7a37" />
          <path d="M38 36 L39.5 40 L43.5 41.5 L39.5 43 L38 47 L36.5 43 L32.5 41.5 L36.5 40 Z" fill="#f2b84b" />
          <path d="M93 33 L94.5 37 L98.5 38.5 L94.5 40 L93 44 L91.5 40 L87.5 38.5 L91.5 37 Z" fill="#7fbf4a" />
          <circle cx="51" cy="49" r="2.2" fill="#fffaf0" />
          <circle cx="81" cy="47" r="2.5" fill="#fffaf0" />
        </svg>
        <span className="thought-cloud-label" id="thought-cloud-label">
          {isDanau ? "Danau Ajaib" : "Thinman"}
        </span>
      </div>
    </div>
  );
}
