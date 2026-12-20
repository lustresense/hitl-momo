"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useOptionalNui } from "@/src/nui/react";

export const HAND_REACQUIRE_DEBOUNCE_MS = 900;
export const HAND_REACQUIRE_COPY =
  "Tangannya kurang jelas nih! Coba buka 5 jarimu menghadap kamera sebentar biar aku bisa lihat lagi, ya.";

export interface HandReacquireAlertState {
  readonly active: boolean;
  readonly message: string;
}

const DEFAULT_ALERT: HandReacquireAlertState = {
  active: false,
  message: HAND_REACQUIRE_COPY,
};

const HandReacquireAlertContext = createContext<HandReacquireAlertState>(DEFAULT_ALERT);

export interface HandReacquireAlertProviderProps {
  readonly enabled: boolean;
  readonly children: ReactNode;
}

/**
 * Tracks debounced hand-loss reacquire alert at shell level so the single screen
 * `<MomoStage>` + `<SpeechBubble>` flies cleanly to top-center without spawning a second Momo.
 */
export function HandReacquireAlertProvider({ enabled, children }: HandReacquireAlertProviderProps) {
  const nui = useOptionalNui();
  const [needsOpenPose, setNeedsOpenPose] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!nui || !enabled) {
      setNeedsOpenPose(false);
      return;
    }
    const sync = () => {
      const next = Boolean(nui.getStatus().handNeedsOpenPose);
      setNeedsOpenPose((prev) => (prev === next ? prev : next));
    };
    sync();
    return nui.subscribeStatus(sync);
  }, [nui, enabled]);

  useEffect(() => {
    if (!enabled || !needsOpenPose) {
      setActive(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setActive(true);
    }, HAND_REACQUIRE_DEBOUNCE_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [enabled, needsOpenPose]);

  const value = useMemo<HandReacquireAlertState>(
    () => (active ? { active: true, message: HAND_REACQUIRE_COPY } : DEFAULT_ALERT),
    [active],
  );

  return <HandReacquireAlertContext.Provider value={value}>{children}</HandReacquireAlertContext.Provider>;
}

export function useHandReacquireAlert(): HandReacquireAlertState {
  return useContext(HandReacquireAlertContext);
}
