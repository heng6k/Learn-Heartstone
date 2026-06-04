import type { MinionInstance } from "./Minion";

export interface CombatLogEntry {
  seq: number;
  title: string;
  detail: string;
  actorId?: string;
  targetId?: string;
  severity: "normal" | "good" | "warning";
}

export interface CombatInput {
  seed: number;
  playerBoard: MinionInstance[];
  opponentBoard: MinionInstance[];
  rulesVersion: string;
}

export interface CombatOutput {
  winner: "player" | "opponent" | "draw";
  finalPlayerBoard: MinionInstance[];
  finalOpponentBoard: MinionInstance[];
  log: CombatLogEntry[];
  steps: number;
  safetyStopped: boolean;
}
