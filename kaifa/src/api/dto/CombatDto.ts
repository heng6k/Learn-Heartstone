import type { MinionDto } from "./MinionDto";

export interface CombatOutputDto {
  winner: "player" | "opponent" | "draw";
  finalPlayerBoard: MinionDto[];
  finalOpponentBoard: MinionDto[];
  log: unknown[];
  steps: number;
  safetyStopped: boolean;
}
