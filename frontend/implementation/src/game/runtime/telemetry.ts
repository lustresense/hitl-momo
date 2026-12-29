/**
 * Writes the integrated scene's read-only telemetry to the canvas `data-*` attributes.
 * E2E tests and the owner's QA read these names; do not rename or reformat the values.
 */
import type { WorldCreation } from "../creation-store";
import type { StageGeometry } from "../stage-geometry";
import type { GamePhase, SceneObject } from "./types";
import type { PlayerObject } from "./world-setup";

export interface IntegratedTelemetrySource {
  canvas: HTMLCanvasElement;
  phase: GamePhase;
  settled: boolean;
  player: PlayerObject;
  /** The art of the object being placed (null when it no longer exists). */
  pendingArt: SceneObject | null;
  pending: WorldCreation;
  committed: ReadonlyMap<string, WorldCreation>;
  /** Deep copy of the committed creations (used if committedJson is not pre-serialized). */
  committedSnapshot?: WorldCreation[];
  committedJson?: string;
  geometry: StageGeometry;
  geometryJson?: string;
}

function setDataIfChanged(ds: DOMStringMap, key: string, value: string): void {
  if (ds[key] !== value) ds[key] = value;
}

export function writeIntegratedTelemetry(source: IntegratedTelemetrySource): void {
  const { canvas, phase, settled, player, pendingArt, pending, committed, committedSnapshot, committedJson, geometry, geometryJson } = source;
  const ds = canvas.dataset;
  setDataIfChanged(ds, "rendererMode", "integrated");
  setDataIfChanged(ds, "phase", phase);
  setDataIfChanged(ds, "playerX", String(player.pos.x));
  setDataIfChanged(ds, "playerY", String(player.pos.y));
  setDataIfChanged(ds, "playerFootX", String(player.pos.x + 12));
  setDataIfChanged(ds, "playerFootY", String(player.pos.y + 40));
  setDataIfChanged(ds, "playerWidth", "24");
  setDataIfChanged(ds, "playerHeight", "40");
  setDataIfChanged(ds, "playerVelocityX", String(player.vel?.x ?? 0));
  setDataIfChanged(ds, "playerVelocityY", String(player.vel?.y ?? 0));
  setDataIfChanged(ds, "grounded", String(Boolean(player.isGrounded?.())));
  setDataIfChanged(ds, "objectX", pendingArt?.pos?.x != null ? String(pendingArt.pos.x) : "0");
  setDataIfChanged(ds, "objectY", pendingArt?.pos?.y != null ? String(pendingArt.pos.y) : "0");
  setDataIfChanged(ds, "objectTargetY", String(pending.y));
  setDataIfChanged(ds, "objectWidth", String(pending.w));
  setDataIfChanged(ds, "objectHeight", String(pending.h));
  setDataIfChanged(ds, "objectId", pending.id);
  setDataIfChanged(ds, "objectCount", String(committed.size + (phase === "gameplay" || committed.has(pending.id) ? 0 : 1)));
  setDataIfChanged(ds, "committedCount", String(committed.size));
  setDataIfChanged(ds, "creations", committedJson ?? JSON.stringify(committedSnapshot ?? []));
  setDataIfChanged(ds, "geometry", geometryJson ?? JSON.stringify(geometry));
  setDataIfChanged(ds, "settled", String(settled));
}
