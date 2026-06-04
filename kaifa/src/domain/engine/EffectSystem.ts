import type { LocalMatchState } from "../types/Match";
import type { MinionInstance } from "../types/Minion";
import type { Rng } from "./rng";

export type GameEventType =
  | "ON_BUY"
  | "ON_SELL"
  | "ON_PLAY"
  | "BATTLECRY"
  | "DEATHRATTLE"
  | "START_OF_COMBAT"
  | "END_OF_TURN"
  | "START_OF_TURN"
  | "ON_REROLL"
  | "ON_SUMMON"
  | "ON_DAMAGE"
  | "ON_MINION_DIED";

export interface GameEvent {
  type: GameEventType;
  source?: MinionInstance;
  target?: MinionInstance;
}

export interface EffectContext {
  state: LocalMatchState;
  source?: MinionInstance;
  target?: MinionInstance;
  event: GameEvent;
  rng: Rng;
}

export type EffectHandler = (context: EffectContext) => LocalMatchState;

const effectRegistry: Record<string, EffectHandler> = {};

export function registerEffect(effectId: string, handler: EffectHandler): void {
  effectRegistry[effectId] = handler;
}

export function runEffects(context: EffectContext): LocalMatchState {
  const effectIds = context.source?.definitionId ? [context.source.definitionId] : [];
  return effectIds.reduce((state, effectId) => {
    const handler = effectRegistry[effectId];
    return handler ? handler({ ...context, state }) : state;
  }, context.state);
}
