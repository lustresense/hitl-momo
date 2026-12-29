import gsap from "gsap";
import { POND_EXIT_X, POND_X, sampleGroundY } from "./end-walker";
import {
  createHeroSideRenderer as createBaseHeroSideRenderer,
  type HeroMotionState,
  type HeroSideRenderer as BaseHeroSideRenderer,
} from "./hero-side-renderer";
import {
  createThinmanFrontRig,
  extractThinmanFrontParts,
  type ThinmanFrontParts,
  type ThinmanFrontRig,
} from "./thinman-front-rig";
import {
  LAKE_IMAGE_TOP_OFFSET,
  PROTO_POND_FRAC_X,
  PROTO_POND_FRAC_Y,
  createPondFxCanvas,
} from "./pond-fx-canvas";

export type HeroSideAction = "parachute" | "stand";

export interface HeroSideRenderer extends BaseHeroSideRenderer {
  play(action: HeroSideAction): void;
}

function buildParachuteSvg(parts: ThinmanFrontParts): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${parts.viewBox}" width="${parts.width}" height="${parts.height}" overflow="visible" role="img" aria-label="Thinman"><style>${parts.styleCss}</style><g class="ch"><g class="rg"><g class="bd"><path d="${parts.legL}"/><path d="${parts.legR}"/><path d="${parts.footL}"/><path d="${parts.footR}"/><g class="up"><g class="aLo" transform="rotate(150 ${parts.pL})"><g class="aL"><path d="${parts.armL}"/><path class="hnd" transform="${parts.hndLTransform}" d="${parts.hndPath}"/></g></g><g class="aRo" transform="rotate(-150 ${parts.pR})"><g class="aR"><path d="${parts.armR}"/><path class="hnd" transform="${parts.hndRTransform}" d="${parts.hndPath}"/></g></g><path class="fill" d="${parts.torsoD}"/><g class="hn"><g class="hd"><ellipse class="fill" ${parts.headAttrs}/><g class="eyes"><ellipse class="eye dot" ${parts.eyeLAttrs}/><ellipse class="eye dot" ${parts.eyeRAttrs}/></g></g></g></g></g></g></g></svg>`;
}

function mountSafeSvg(container: HTMLElement, svgMarkup: string): void {
  if (typeof DOMParser === "undefined") {
    container.replaceChildren();
    return;
  }
  const doc = new DOMParser().parseFromString(svgMarkup, "image/svg+xml");
  const svgRoot = doc.documentElement;
  if (!svgRoot || svgRoot.tagName.toLowerCase() === "parsererror") {
    container.replaceChildren();
    return;
  }
  container.replaceChildren(container.ownerDocument.importNode(svgRoot, true));
}

/**
 * Extended Ending hero renderer: delegates side-view walk/dive/stand to `hero-side-renderer.ts`
 * and adds `play("parachute")` with raised overhead arms holding the parachute risers.
 */
export function createHeroSideRenderer(
  heroEl: HTMLElement,
  artEl: HTMLElement,
): HeroSideRenderer {
  const base = createBaseHeroSideRenderer(heroEl, artEl);
  let activeAction: HeroSideAction | null = null;
  let cachedParachuteSvg: string | null = null;

  return {
    place(px, py) {
      base.place(px, py);
    },
    update(st, dt, terminal) {
      activeAction = null;
      base.update(st, dt, terminal);
    },
    stand(face) {
      activeAction = "stand";
      base.stand(face);
    },
    play(action) {
      if (action === "stand") {
        activeAction = "stand";
        base.stand(1);
        return;
      }
      if (activeAction === "parachute") return;
      activeAction = "parachute";
      if (!cachedParachuteSvg) {
        cachedParachuteSvg = buildParachuteSvg(extractThinmanFrontParts());
      }
      heroEl.classList.remove("flip");
      mountSafeSvg(artEl, cachedParachuteSvg);
    },
  };
}

export {
  createThinmanFrontRig,
  extractThinmanFrontParts,
  type HeroMotionState,
  type ThinmanFrontParts,
  type ThinmanFrontRig,
};

export interface PondDiveParams {
  readonly heroEl: HTMLElement;
  readonly pondEl: HTMLElement;
  readonly fxLayer: HTMLElement;
  readonly worldEl: HTMLElement;
  readonly heroRenderer: HeroSideRenderer;
  readonly startX: number;
  readonly onFollowCam: (x: number) => void;
  readonly onSplash?: () => void;
  readonly onAlive?: () => void;
  readonly onCelebrate?: () => void;
}

/**
 * Koreografi GSAP danau Sketchbook Style 2.0 (1:1 dengan `proto:2005-2111`):
 * vertical hop (-142) -> vertical plunge (+155) -> splash -> 0.22s dissolve -> 1.07s wait ->
 * beam eruption + onAlive() + vertical beam levitation (115 -> -215, rot -6) ->
 * glide left (1.55s) + beam fade (0.72s) -> drop (0.45s) -> squash/stretch ->
 * celebration hop (-18 -> bounce.out) + onCelebrate().
 */
export function runPondDiveSequence(
  params: PondDiveParams,
): { readonly promise: Promise<void>; readonly cancel: () => void } {
  const {
    heroEl,
    pondEl,
    fxLayer,
    worldEl,
    heroRenderer,
    startX,
    onFollowCam,
    onSplash,
    onAlive,
    onCelebrate,
  } = params;
  let cancelled = false;
  const timers = new Set<ReturnType<typeof setTimeout>>();
  const tweens = new Set<gsap.core.Animation>();

  const reduced =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const cyu = sampleGroundY(POND_X);
  const lx = POND_EXIT_X;
  const ly = sampleGroundY(lx);

  if (reduced) {
    heroEl.classList.remove("is-rising");
    heroEl.classList.add("alive", "is-alive");
    onAlive?.();
    gsap.set(heroEl, { opacity: 1, x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, filter: "none" });
    heroRenderer.place(lx, ly);
    heroRenderer.update({ vx: 0, vy: 0, on: true, face: -1 }, 0.016);
    onFollowCam(lx);
    onCelebrate?.();
    return {
      promise: Promise.resolve(),
      cancel: () => {
        cancelled = true;
      },
    };
  }

  // Selaras offset top: 10% pada stage_final_water_front.webp (0.752 + 0.10 = 0.852)
  const fx = createPondFxCanvas({
    fxLayer,
    worldEl,
    pondFracX: PROTO_POND_FRAC_X,
    pondFracY: PROTO_POND_FRAC_Y + LAKE_IMAGE_TOP_OFFSET,
  });

  const tickFx = (_t: number, ms: number) => {
    if (cancelled) return;
    fx.tick(Math.max(0.001, Math.min(ms, 50) / 1000));
  };
  gsap.ticker.add(tickFx);

  const sleep = (ms: number): Promise<void> =>
    new Promise((resolve) => {
      if (cancelled) {
        resolve();
        return;
      }
      const id = setTimeout(() => {
        timers.delete(id);
        resolve();
      }, ms);
      timers.add(id);
    });

  const tw = (target: gsap.TweenTarget, vars: gsap.TweenVars): Promise<void> =>
    new Promise((resolve) => {
      if (cancelled) {
        resolve();
        return;
      }
      const tween = gsap.to(target, {
        ...vars,
        onComplete: () => {
          tweens.delete(tween);
          resolve();
        },
      });
      tweens.add(tween);
    });

  const cleanup = () => {
    gsap.ticker.remove(tickFx);
    heroEl.classList.remove("is-rising");
    fx.destroy();
  };

  const promise = (async () => {
    try {
      // Scale proto pixel deltas relative to reference height (~562px)
      const hRef = worldEl.offsetHeight || 562;
      const ys = hRef / 562;

      heroEl.classList.remove("alive", "is-alive", "is-rising");
      heroRenderer.place(POND_X, cyu);
      onFollowCam(POND_X);

      // 1. Vertical hop (y: -142, 0.18s power2.out) shifting horizontally toward POND_X
      const hopStart = { x: startX };
      tweens.add(
        gsap.to(hopStart, {
          x: POND_X,
          duration: 0.18,
          ease: "power2.out",
          onUpdate: () => {
            if (cancelled) return;
            heroRenderer.place(hopStart.x, cyu);
            onFollowCam(hopStart.x);
          },
        }),
      );
      heroRenderer.update({ vx: 120, vy: -260, on: false, face: 1 }, 0.016);
      await tw(heroEl, { y: -142 * ys, rotation: 3, duration: 0.18, ease: "power2.out" });
      if (cancelled) return;

      // 2. Straight vertical plunge (y: 155, 0.62s power2.in, scaleY: 1.08, scaleX: 0.93)
      heroRenderer.update({ vx: 0, vy: 320, on: false, face: 1 }, 0.016);
      const plungePromise = tw(heroEl, {
        y: 155 * ys,
        rotation: 0,
        duration: 0.62,
        ease: "power2.in",
      });
      tweens.add(
        gsap.to(heroEl, { scaleY: 1.08, scaleX: 0.93, duration: 0.3, ease: "power1.in" }),
      );

      // Waterline impact ~0.35s into plunge -> splash + Momo flap + 0.22s dissolve
      await sleep(350);
      if (cancelled) return;
      fx.triggerSplash();
      onSplash?.();
      await tw(heroEl, { opacity: 0, duration: 0.22, ease: "power2.out" });
      await plungePromise;
      if (cancelled) return;

      // 3. Underwater pause before magic beam erupts (proto: 3.28 -> 4.35 = 1.07s)
      await sleep(1070);
      if (cancelled) return;

      // 4. Inverted magic beam eruption -> onAlive() + .is-alive + .is-rising (z-index: 22 above water!)
      heroEl.classList.add("alive", "is-alive", "is-rising");
      onAlive?.();
      fx.startBeam();
      tweens.add(
        gsap.to(pondEl, {
          filter: "drop-shadow(0 0 18px rgba(74, 168, 232, 0.55))",
          duration: 0.55,
          yoyo: true,
          repeat: 1,
        }),
      );
      tweens.add(
        gsap.to(fx.state, { beamAlpha: 1, beamRise: 1, duration: 0.65, ease: "power2.out" }),
      );

      // Vertical beam levitation (unit.y: 115 -> -215, rotation: -6, 1.55s power2.out)
      heroRenderer.place(POND_X, cyu);
      heroRenderer.update({ vx: 0, vy: -80, on: false, face: -1 }, 0.016);
      gsap.set(heroEl, {
        x: 0,
        y: 115 * ys,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 0,
        filter: "drop-shadow(0 0 14px rgba(130, 206, 248, 0.9))",
      });
      tweens.add(
        gsap.to(heroEl, { opacity: 1, duration: 0.32, ease: "power1.out" }),
      );
      await tw(heroEl, {
        y: -215 * ys,
        rotation: -6,
        duration: 1.55,
        ease: "power2.out",
      });
      if (cancelled) return;

      // 5. Glide left (1.55s sine.inOut) while beam fades (0.72s power2.inOut)
      tweens.add(
        gsap.to(fx.state, {
          beamAlpha: 0,
          beamRise: 0.35,
          duration: 0.72,
          ease: "power2.inOut",
        }),
      );
      const glidePos = { x: POND_X, y: cyu };
      const glidePromise = new Promise<void>((resolve) => {
        const tween = gsap.to(glidePos, {
          x: lx,
          y: ly,
          duration: 1.55,
          ease: "sine.inOut",
          onUpdate: () => {
            if (cancelled) return;
            heroRenderer.place(glidePos.x, glidePos.y);
            onFollowCam(glidePos.x);
          },
          onComplete: () => {
            tweens.delete(tween);
            resolve();
          },
        });
        tweens.add(tween);
      });
      await tw(heroEl, { y: -185 * ys, rotation: 7, duration: 0.75, ease: "sine.inOut" });
      if (cancelled) return;
      await tw(heroEl, { y: -155 * ys, rotation: 0, duration: 0.8, ease: "sine.inOut" });
      await glidePromise;
      if (cancelled) return;

      // 6. Drop onto grass (0.45s power2.in)
      heroRenderer.place(lx, ly);
      await tw(heroEl, { y: 0, rotation: 0, duration: 0.45, ease: "power2.in" });
      if (cancelled) return;
      heroEl.classList.remove("is-rising");

      // 7. Landing squash & stretch on grass
      gsap.set(heroEl, { filter: "none" });
      heroRenderer.update({ vx: 0, vy: 0, on: true, face: -1 }, 0.016);
      await tw(heroEl, { scaleY: 0.88, scaleX: 1.08, duration: 0.14, ease: "sine.out" });
      await tw(heroEl, { scaleY: 1, scaleX: 1, duration: 0.28, ease: "elastic.out(1, 0.55)" });
      if (cancelled) return;

      // 8. Celebration hop (y: -18, 0.20s -> bounce.out 0.24s) + Momo "Semangat" + flap() + wave
      onCelebrate?.();
      await tw(heroEl, { y: -18 * ys, duration: 0.2, ease: "power2.out" });
      await tw(heroEl, { y: 0, duration: 0.24, ease: "bounce.out" });
      await sleep(320);
    } finally {
      cleanup();
    }
  })();

  return {
    promise,
    cancel: () => {
      cancelled = true;
      for (const id of timers) clearTimeout(id);
      timers.clear();
      for (const t of tweens) t.kill();
      tweens.clear();
      cleanup();
    },
  };
}
