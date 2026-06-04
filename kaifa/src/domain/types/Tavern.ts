import type { MinionInstance } from "./Minion";

export interface SearchTarget {
  definitionId: string;
  priority: "HIGH" | "MEDIUM" | "LOW";
  desiredCopies: number;
}

export interface SearchPlanState {
  targets: SearchTarget[];
  goldSpentOnRerollThisTurn: number;
  hitsThisTurn: string[];
}

export interface RecruitLogEntry {
  seq: number;
  round: number;
  type: "TURN_START" | "BUY" | "SELL" | "REROLL" | "FREEZE" | "LEVEL_UP" | "PLAY" | "TRIPLE";
  message: string;
  goldBefore: number;
  goldAfter: number;
  payload?: Record<string, unknown>;
}

export interface TavernState {
  tier: number;
  gold: number;
  maxGold: number;
  upgradeCost: number;
  frozen: boolean;
  shop: MinionInstance[];
  hand: MinionInstance[];
  pool: Record<string, number>;
  searchPlan: SearchPlanState;
  recruitLog: RecruitLogEntry[];
}
