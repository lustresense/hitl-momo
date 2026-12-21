"use client";
/**
 * R9 easter egg: after the closing, Thinman (walking on his own) and Momo stroll together along the page edge
 * of the level list. Decorative only; shown only once the student finished Level 3.
 */
import { ThinmanArt } from "../../components/ui/ThinmanArt";
import { MomoAvatar } from "../../components/momo/MomoAvatar";

export function PageEdgeWalkers() {
  return (
    <div className="page-edge-walkers" data-testid="page-edge-walkers" aria-hidden="true">
      <div className="page-edge-walkers__pair">
        <ThinmanArt action="walk" className="page-edge-walkers__thinman" />
        <MomoAvatar expression="Senang" height={64} className="page-edge-walkers__momo" />
      </div>
    </div>
  );
}
