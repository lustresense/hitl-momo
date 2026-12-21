"use client";
/**
 * Interactive Momo Tool Guide for Level 1 Canvas.
 * Replaces the standalone tutorial-cards flow during onboarding (while keeping
 * `/onboarding/card` preserved in the repo) by letting Momo gently guide the
 * student through trying all 5 canvas tools right inside Level 1.
 *
 * Non-blocking: students can draw and submit ("Tebak Gambarku") at any time.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { CANVAS_COPY } from "@/src/domain/copy/canvas";
import type { CanvasToolId } from "./tools";

const TOOL_GUIDE_ORDER: readonly CanvasToolId[] = [
  "pencil",
  "eraser",
  "undo",
  "redo",
  "clear",
];

/** Session-level memory so the tool walkthrough only runs once per Level 1 session. */
let level1ToolGuideFinished = false;

/** For unit tests: reset the Level 1 tool guide session flag. */
export function resetLevel1ToolGuideForTest(): void {
  level1ToolGuideFinished = false;
}

export interface Level1ToolGuideState {
  readonly active: boolean;
  readonly usedTools: ReadonlySet<CanvasToolId>;
  readonly nextTool: CanvasToolId | null;
  readonly completed: boolean;
  readonly prompt: string | null;
  readonly markToolUsed: (tool: CanvasToolId) => void;
}

export function useLevel1ToolGuide(params: {
  readonly stage: number;
  readonly isDrawingLive: boolean;
  readonly cyclesCompleted: number;
  readonly hasInk: boolean;
}): Level1ToolGuideState {
  const { stage, isDrawingLive, cyclesCompleted, hasInk } = params;
  const eligible = stage === 1 && cyclesCompleted === 0 && !level1ToolGuideFinished;

  const [usedList, setUsedList] = useState<readonly CanvasToolId[]>([]);
  const [engaged, setEngaged] = useState(false);

  const markToolUsed = useCallback(
    (tool: CanvasToolId) => {
      if (!eligible) return;
      setEngaged(true);
      setUsedList((prev) => (prev.includes(tool) ? prev : [...prev, tool]));
    },
    [eligible],
  );

  // Silently credit "pencil" once the student draws ink on paper without overriding CANVAS_COPY.momo.cue.
  useEffect(() => {
    if (eligible && isDrawingLive && hasInk) {
      setUsedList((prev) => (prev.includes("pencil") ? prev : [...prev, "pencil"]));
    }
  }, [eligible, isDrawingLive, hasInk]);

  const usedTools = useMemo<ReadonlySet<CanvasToolId>>(() => new Set(usedList), [usedList]);

  const nextTool = useMemo<CanvasToolId | null>(() => {
    for (const tool of TOOL_GUIDE_ORDER) {
      if (!usedTools.has(tool)) return tool;
    }
    return null;
  }, [usedTools]);

  const completed = eligible && engaged && nextTool === null;

  useEffect(() => {
    if (stage === 1 && cyclesCompleted > 0) {
      level1ToolGuideFinished = true;
    }
  }, [stage, cyclesCompleted]);

  const active = eligible && isDrawingLive && engaged;

  const prompt = useMemo<string | null>(() => {
    if (!active) return null;
    if (nextTool) return CANVAS_COPY.level1Guide.steps[nextTool];
    return CANVAS_COPY.level1Guide.done;
  }, [active, nextTool]);

  return {
    active,
    usedTools,
    nextTool,
    completed,
    prompt,
    markToolUsed,
  };
}
