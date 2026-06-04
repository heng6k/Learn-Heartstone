import { allMinions, getMinionDefinition } from "../data/minionCatalog";
import type { BoardSide, MinionDefinition, MinionInstance, PoolSource } from "../types/Minion";

export const sampleMinions: MinionDefinition[] = allMinions;

interface CreateMinionOptions {
  golden?: boolean;
  poolSource?: PoolSource;
  poolCopiesHeld?: number;
}

export function createMinion(
  definitionId: string,
  owner: BoardSide,
  suffix: string,
  options: CreateMinionOptions = {}
): MinionInstance {
  const definition = getMinionDefinition(definitionId);
  const goldenDefinition = options.golden ? definition.golden : undefined;

  return {
    instanceId: `${owner}-${definition.id}-${suffix}`,
    definitionId: definition.id,
    cardId: goldenDefinition?.cardId ?? definition.cardId,
    name: definition.name,
    attack: goldenDefinition?.baseAttack ?? definition.baseAttack,
    health: goldenDefinition?.baseHealth ?? definition.baseHealth,
    maxHealth: goldenDefinition?.baseHealth ?? definition.baseHealth,
    tavernTier: definition.tavernTier,
    tribes: definition.tribes,
    keywords: goldenDefinition?.keywords ?? definition.keywords,
    text: goldenDefinition?.text ?? definition.text,
    golden: Boolean(goldenDefinition),
    owner,
    enchantments: [],
    counters: {},
    canAttack: true,
    attacksThisCombat: 0,
    poolSource: options.poolSource ?? "POOL",
    poolCopiesHeld: options.poolCopiesHeld ?? 1
  };
}
