import type { CombatLogEntry, CombatOutput } from "./Combat";
import type { MinionInstance } from "./Minion";
import type { SearchTarget, TavernState } from "./Tavern";

export interface SearchHint {
  type: "CAN_HIT" | "CANNOT_HIT" | "LOW_GOLD" | "LEVEL_UP_FIRST" | "FREEZE_VALUE" | "STOP_ROLLING";
  message: string;
  severity: "info" | "warning" | "good";
}

export interface LocalPlayerState {
  heroId?: string;
  health: number;
  armor: number;
  tavern: TavernState;
  board: MinionInstance[];
}

export interface LocalOpponentState {
  name: string;
  heroId?: string;
  health: number;
  armor: number;
  tavernTier: number;
  board: MinionInstance[];
  editable: boolean;
}

export interface LocalMatchState {
  mode: "TAVERN_PRACTICE" | "COMBAT_SANDBOX" | "SCENARIO";
  phase: "EDITING" | "TAVERN" | "COMBAT" | "RESULT";
  round: number;
  seed: number;
  player: LocalPlayerState;
  opponent: LocalOpponentState;
  recruitHints: SearchHint[];
  combatLog: CombatLogEntry[];
  lastResult?: CombatOutput;
}

export interface TeachingScenario {
  id: string;
  name: string;
  description: string;
  tags: string[];
  seed: number;
  match: LocalMatchState;
  expectedFocus?: string[];
}

export type { SearchTarget };
