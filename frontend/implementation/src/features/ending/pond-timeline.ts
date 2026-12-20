import gsap from "gsap";
import { worldPercentX, worldPercentY } from "./end-camera";
import { POND_EXIT_X, POND_X, sampleGroundY } from "./end-walker";
import type { HeroSideRenderer } from "./hero-side-renderer";
import { createPondFxCanvas } from "./pond-fx-canvas";

export {
  createHeroSideRenderer,
  type HeroMotionState,
  type HeroSideRenderer,
} from "./hero-side-renderer";
export {
  createThinmanFrontRig,
  extractThinmanFrontParts,
  type ThinmanFrontParts,
  type ThinmanFrontRig,
} from "./thinman-front-rig";

export interface PondDiveParams {
  readonly heroEl: HTMLElement;
  readonly pondEl: HTMLElement;
  readonly fxLayer: HTMLElement;
  readonly worldEl: HTMLElement;
  readonly heroRenderer: HeroSideRenderer;
  readonly startX: number;
  readonly onFollowCam: (x: number) => void;
  readonly onAlive?: () => void;
}

/**
 * Koreografi GSAP danau Sketchbook Style 2.0:
 * lompat -> cipratan air + riak + gelembung -> tenggelam -> cahaya biru/oranye naik dari bawah ->
 * transformasi Alive (putih gaya Momo) -> meluncur kembali ke pulau rumput + bounce mendarat.
 */
export function runPondDiveSequence(
  params: PondDiveParams,
): { readonly promise: Promise<void>; readonly cancel: () => void } {
  const { heroEl, pondEl, fxLayer, worldEl, heroRenderer, startX, onFollowCam, onAlive } = params;
  let cancelled = false;
  const timers = new Set<ReturnType<typeof setTimeout>>();
  const tweens = new Set<gsap.core.Animation>();

  const cyu = sampleGroundY(POND_X);
  const fx = createPondFxCanvas({
    fxLayer,
    worldEl,
    pondFracX: worldPercentX(POND_X) / 100,
    pondFracY: worldPercentY(cyu) / 100,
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

  const arc = (
    from: readonly [number, number],
    to: readonly [number, number],
    dur: number,
    height: number,
    face: 1 | -1,
    onT?: (t: number) => void,
  ): Promise<void> =>
    new Promise((resolve) => {
      if (cancelled) {
        resolve();
        return;
      }
      const o = { t: 0 };
      const tween = gsap.to(o, {
        t: 1,
        duration: dur,
        ease: "none",
        onUpdate: () => {
          if (cancelled) return;
          const t = o.t;
          const x = from[0] + (to[0] - from[0]) * t;
          const y = from[1] + (to[1] - from[1]) * t - height * 4 * t * (1 - t);
          heroRenderer.place(x, y);
          heroRenderer.update(
            {
              vx: (to[0] - from[0]) / dur,
              vy: (to[1] - from[1]) / dur - (height * 4 * (1 - 2 * t)) / dur,
              on: false,
              face,
            },
            0.016,
          );
          onFollowCam(x);
          onT?.(t);
        },
        onComplete: () => {
          tweens.delete(tween);
          resolve();
        },
      });
      tweens.add(tween);
    });

  const cleanup = () => {
    gsap.ticker.remove(tickFx);
    fx.destroy();
  };

  const promise = (async () => {
    try {
      const u = (worldEl.offsetWidth || 490) / 490;

      // 1. Hop-dive into lake
      await arc([startX, sampleGroundY(startX)], [POND_X, cyu + 4], 0.85, 38, 1);
      if (cancelled) return;

      // 2. Waterline impact splash + ripples + underwater dissolve
      fx.triggerSplash();
      await tw(heroEl, { y: u * 20, scaleY: 0.55, opacity: 0, duration: 0.5, ease: "power2.in" });
      await sleep(520);
      if (cancelled) return;

      // 3. Inverted magic sky-blue + subtle Momo-orange light beam rises from below the lake
      fx.startBeam();
      tweens.add(
        gsap.to(pondEl, {
          filter: "drop-shadow(0 0 18px rgba(74, 168, 232, 0.55))",
          duration: 0.55,
          yoyo: true,
          repeat: 1,
        }),
      );
      await tw(fx.state, { beamAlpha: 1, beamRise: 1, duration: 0.65, ease: "power2.out" });
      if (cancelled) return;

      // 4. Transform into Alive (Versi 2: Momo-style white cutout) & levitate/glide back to island
      heroEl.classList.add("alive");
      onAlive?.();
      gsap.set(heroEl, {
        opacity: 1,
        y: 0,
        scaleY: 1,
        scale: 0.72,
        filter: "drop-shadow(0 0 14px rgba(130, 206, 248, 0.9))",
      });
      const lx = POND_EXIT_X;
      const ly = sampleGroundY(lx);
      tweens.add(
        gsap.to(fx.state, {
          beamAlpha: 0,
          beamRise: 0.35,
          duration: 0.78,
          delay: 0.45,
          ease: "power2.inOut",
        }),
      );
      await arc([POND_X, cyu], [lx, ly], 1.35, 68, -1, (t) => {
        gsap.set(heroEl, {
          scale: 0.72 + 0.28 * t,
          rotation: t < 0.75 ? Math.sin(t * Math.PI * 2) * 10 : 0,
        });
      });
      if (cancelled) return;

      // 5. Soft squash-and-stretch landing bounce on grass
      gsap.set(heroEl, { rotation: 0, scale: 1, filter: "none" });
      heroRenderer.place(lx, ly);
      heroRenderer.update({ vx: 0, vy: 0, on: true, face: -1 }, 0.016);
      await tw(heroEl, { scaleY: 0.88, scaleX: 1.08, duration: 0.14, ease: "sine.out" });
      await tw(heroEl, { scaleY: 1, scaleX: 1, duration: 0.28, ease: "elastic.out(1, 0.55)" });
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
