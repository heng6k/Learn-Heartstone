import rawPayload from "../../data/battlegroundsMinions.json";
import type { MinionDefinition } from "../types/Minion";
import { toMinionDefinition, type RawBattlegroundsMinion } from "./minionMappers";

interface RawPayload {
  count: number;
  minions: RawBattlegroundsMinion[];
}

const payload = rawPayload as RawPayload;

export const allMinions: MinionDefinition[] = payload.minions.map(toMinionDefinition);

export const minionById = new Map(allMinions.map((minion) => [minion.id, minion]));
export const minionByCardId = new Map(allMinions.map((minion) => [minion.cardId, minion]));

export function getMinionDefinition(id: string): MinionDefinition {
  const definition = minionById.get(id);
  if (!definition) throw new Error(`随从定义不存在：${id}`);
  return definition;
}

export function getMinionsForTier(tier: number): MinionDefinition[] {
  return allMinions.filter((minion) => minion.inPool === 1 && minion.tavernTier <= tier);
}
