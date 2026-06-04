import type { CombatOutput } from "../domain/types/Combat";
import type { LocalMatchState } from "../domain/types/Match";
import type { MinionInstance } from "../domain/types/Minion";

export type GameAction =
  | { type: "BUY_MINION"; payload: { shopIndex: number } }
  | { type: "SELL_MINION"; payload: { instanceId: string } }
  | { type: "REROLL_SHOP"; payload?: undefined }
  | { type: "FREEZE_SHOP"; payload: { frozen: boolean } }
  | { type: "UPGRADE_TAVERN"; payload?: undefined }
  | { type: "MOVE_MINION"; payload: { side: "player" | "opponent"; from: number; to: number } }
  | { type: "UPDATE_MINION"; payload: { instanceId: string; patch: Partial<MinionInstance> } }
  | { type: "PLAY_MINION"; payload: { handIndex: number } }
  | { type: "CHOOSE_DISCOVER"; payload: { optionIndex: number } }
  | { type: "NEXT_TURN"; payload?: undefined }
  | { type: "DEBUG_ADD_GOLD"; payload: { amount: number; increaseMax?: boolean } }
  | { type: "SIMULATE_COMBAT"; payload?: undefined };

export interface GameRuntimePort {
  createMatch(seed?: number): Promise<LocalMatchState>;
  applyAction(state: LocalMatchState, action: GameAction): Promise<LocalMatchState>;
  simulateCombat(state: LocalMatchState): Promise<CombatOutput>;
}
