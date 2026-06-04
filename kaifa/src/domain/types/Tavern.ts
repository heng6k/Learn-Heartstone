import type { MinionInstance } from "./Minion";

export type ShopSlot = MinionInstance | null;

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
  type: "TURN_START" | "BUY" | "SELL" | "REROLL" | "FREEZE" | "LEVEL_UP" | "PLAY" | "TRIPLE" | "DISCOVER";
  message: string;
  goldBefore: number;
  goldAfter: number;
  payload?: Record<string, unknown>;
}

export interface DiscoverState {
  source: "TRIPLE";
  rewardTier: number;
  options: MinionInstance[];
}

export interface TavernState {
  tier: number;
  gold: number;
  maxGold: number;
  upgradeCost: number;
  frozen: boolean;
  shop: ShopSlot[];
  hand: MinionInstance[];
  pool: Record<string, number>;
  discover?: DiscoverState;
  searchPlan: SearchPlanState;
  recruitLog: RecruitLogEntry[];
}
