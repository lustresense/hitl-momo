import { CharacterAnimationAdapter } from "@/src/game/character/character-animation-adapter";
import type { GameTerminalPhase } from "@/src/game/character/character-types";
import { worldPercentX, worldPercentY } from "./end-camera";

const ADAPTER_VELOCITY_SCALE = 2.6;

export interface HeroMotionState {
  readonly vx: number;
  readonly vy: number;
  readonly on: boolean;
  readonly face: 1 | -1;
}

export interface HeroSideRenderer {
  place(px: number, py: number): void;
  update(st: HeroMotionState, dt: number, terminal?: GameTerminalPhase): void;
  stand(face?: 1 | -1): void;
}

function mountTrustedSvg(container: HTMLElement, svgMarkup: string): void {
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
 * Side-view Thinman SVG renderer for Ending Danau (parachute & lake walk/dive phases).
 * Uses DOMParser + replaceChildren (zero innerHTML sink).
 */
export function createHeroSideRenderer(
  heroEl: HTMLElement,
  artEl: HTMLElement,
): HeroSideRenderer {
  const adapter = new CharacterAnimationAdapter({ variant: "A" });
  let currentFace: 1 | -1 = 1;

  return {
    place(px, py) {
      heroEl.style.left = `${worldPercentX(px)}%`;
      heroEl.style.top = `${worldPercentY(py)}%`;
    },
    update(st, dt, terminal) {
      adapter.update(
        {
          x: 0,
          y: 0,
          vx: st.vx * ADAPTER_VELOCITY_SCALE,
          vy: st.vy * ADAPTER_VELOCITY_SCALE,
          grounded: st.on,
          facing: st.face,
          terminalPhase: terminal,
        },
        dt,
      );
      mountTrustedSvg(artEl, adapter.renderSvg(st.face));
      currentFace = st.face;
      heroEl.classList.toggle("flip", st.face < 0);
    },
    stand(face = currentFace) {
      currentFace = face;
      adapter.reset();
      adapter.update({ x: 0, y: 0, vx: 0, vy: 0, grounded: true, facing: face }, 0.016);
      mountTrustedSvg(artEl, adapter.renderSvg(face));
      heroEl.classList.toggle("flip", face < 0);
    },
  };
}
