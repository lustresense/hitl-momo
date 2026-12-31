"use client";
import { createContext, useContext, type ReactNode } from "react";
export type ControlMode = "cam" | "pointer";
export const CONTROL_MODE_STORAGE_KEY = "r83_control_mode";
/** Reads the persisted control mode (cam = gesture UI, pointer = web UI) if available. */
export function readSavedControlMode(): ControlMode | null {
  if (typeof window === "undefined") return null;
  for (const store of [window.sessionStorage, window.localStorage]) {
    try {
      const value = store.getItem(CONTROL_MODE_STORAGE_KEY);
      if (value === "cam" || value === "pointer") return value;
    } catch {
      /* storage may be unavailable */
    }
  }
  return null;
}
export function writeSavedControlMode(mode: ControlMode): void {
  if (typeof window === "undefined") return;
  for (const store of [window.sessionStorage, window.localStorage]) {
    try {
      store.setItem(CONTROL_MODE_STORAGE_KEY, mode);
    } catch {
      /* storage may be unavailable */
    }
  }
}
const ControlModeContext = createContext<ControlMode>("pointer");
export function ControlModeProvider({
  mode,
  children,
}: {
  readonly mode: ControlMode;
  readonly children: ReactNode;
}) {
  return <ControlModeContext.Provider value={mode}>{children}</ControlModeContext.Provider>;
}
export function useControlMode(): ControlMode {
  return useContext(ControlModeContext);
}
/** Camera mode always renders gesture UI; pointer mode only when a NUI source is active. */
export function isGestureUi(mode: ControlMode, nuiActive = false): boolean {
  return mode === "cam" || nuiActive;
}
