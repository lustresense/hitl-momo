import type { MutableRefObject } from "react";
import type { LevelDefinition } from "@/src/domain/levels";
import type { DrawingInput, ObjectBehavior } from "@/src/domain/types";
import type { DrawingSurface } from "@/src/input";
import type { FlowController, FlowStateSnapshot } from "@/src/app/state-machine";
import type { CreationStore, WorldCreation } from "@/src/game/creation-store";
import type { EndingChoice, EndingStage, LevelRecap } from "@/src/components/ending/ending-types";

export type ClassStatus = "none" | "joining" | "joined" | "failed";

export interface DrawingStamp {
  label: string;
  behavior: ObjectBehavior;
  drawingInput: DrawingInput | null;
  onThrow(): void;
  onRedraw(): void;
}

export interface DrawingFlowScreenProps {
  level: LevelDefinition;
  snapshot: FlowStateSnapshot;
  phase: "drawing" | "predicting" | "prediction-error" | "evaluating";
  controller: FlowController | null;
  providerMode: "mock" | "partner";
  surfaceRef: MutableRefObject<DrawingSurface | null>;
  drawingRevision: number;
  stamp?: DrawingStamp | null;
  missionOpen: boolean;
  onOpenMission: () => void;
  onCloseMission: () => void;
  onSubmit: () => void;
  onExit: () => void;
  devTools?: boolean;
  demoSampleIndex?: number;
  onDemoAttempt?: (attemptId: string) => void;
}

export interface LevelEntryScreenProps {
  entryHold: boolean;
  onSelectLevel: (level: LevelDefinition) => void;
  isLevelUnlocked: (stage: number) => boolean;
  finished?: boolean;
}

export interface GameplayScreenProps {
  level: LevelDefinition;
  snapshot: FlowStateSnapshot;
  phase: "falling" | "placing" | "gameplay";
  controller: FlowController;
  characterDisplayName: string;
  creations: CreationStore;
  onCreationsChange: (items: WorldCreation[]) => void;
  onBumpDrawingRevision: () => void;
  onBackToLevels: () => void;
  onWon?: () => void;
  readonly devTools?: boolean;
  readonly onDemoAttempt?: (attemptId: string) => void;
}

export interface CenterOfPageProps {
  recaps: LevelRecap[];
  onChoose: (choice: EndingChoice) => void;
  initialStage?: EndingStage;
  quizEnabled?: boolean;
}
