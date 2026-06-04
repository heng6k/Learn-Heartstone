import type { MinionDto } from "./MinionDto";

export interface MatchDto {
  matchId: string;
  mode: string;
  phase: string;
  round: number;
  seed: number;
  playerBoard: MinionDto[];
  opponentBoard: MinionDto[];
}

export interface ApplyActionResponseDto {
  serverSeq: number;
  match: MatchDto;
  logs: unknown[];
  warnings: string[];
}
