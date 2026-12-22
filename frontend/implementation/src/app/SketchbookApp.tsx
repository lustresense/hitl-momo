"use client";

/**
 * Root Sketchbook Universe application entry point.
 * r8.3 is the sole official UI shell.
 */
import { SketchbookShell, type InitialShellVariant } from "./SketchbookShell";

export interface SketchbookAppProps {
  readonly initialVariant?: InitialShellVariant;
}

export function SketchbookApp({ initialVariant }: SketchbookAppProps = {}) {
  return <SketchbookShell initialVariant={initialVariant} />;
}
