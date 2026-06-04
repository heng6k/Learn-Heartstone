import { MatchEngine } from "../../domain/engine/MatchEngine";
import type { CombatOutput } from "../../domain/types/Combat";
import type { LocalMatchState } from "../../domain/types/Match";
import type { GameAction, GameRuntimePort } from "../../ports/GameRuntimePort";

export class LocalRuntimeAdapter implements GameRuntimePort {
  async createMatch(seed?: number): Promise<LocalMatchState> {
    return MatchEngine.createMatch(seed);
  }

  async applyAction(state: LocalMatchState, action: GameAction): Promise<LocalMatchState> {
    return MatchEngine.applyAction(state, action);
  }

  async simulateCombat(state: LocalMatchState): Promise<CombatOutput> {
    return MatchEngine.simulateCombat(state);
  }
}
