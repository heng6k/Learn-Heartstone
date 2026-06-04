import type { MinionDefinition } from "../types/Minion";
import type { Rng } from "./rng";

export interface MinionPool {
  remaining(definitionId: string): number;
  occupy(definitionId: string, copies?: number): void;
  release(definitionId: string, copies?: number): void;
  drawShop(tier: number, size: number, rng: Rng): MinionDefinition[];
  snapshot(): Record<string, number>;
}

export function createMinionPool(definitions: MinionDefinition[], initial?: Record<string, number>): MinionPool {
  const definitionsById = new Map(definitions.map((definition) => [definition.id, definition]));
  const counts: Record<string, number> = {};

  for (const definition of definitions) {
    if (definition.inPool !== 1) continue;

    const initialCount = initial?.[definition.id];
    counts[definition.id] = initialCount === undefined ? definition.poolCount : Math.min(definition.poolCount, Math.max(0, initialCount));
  }

  function remaining(definitionId: string): number {
    return counts[definitionId] ?? 0;
  }

  function occupy(definitionId: string, copies = 1): void {
    const current = remaining(definitionId);
    if (current < copies) {
      throw new Error(`Insufficient minion copies: ${definitionId}`);
    }

    counts[definitionId] = current - copies;
  }

  function release(definitionId: string, copies = 1): void {
    const definition = definitionsById.get(definitionId);
    if (!definition || definition.inPool !== 1) return;

    counts[definitionId] = Math.min(definition.poolCount, remaining(definitionId) + copies);
  }

  function drawShop(tier: number, size: number, rng: Rng): MinionDefinition[] {
    const drawn: MinionDefinition[] = [];

    for (let index = 0; index < size; index += 1) {
      const candidates = definitions.filter(
        (definition) => definition.inPool === 1 && definition.tavernTier <= tier && remaining(definition.id) > 0
      );
      if (candidates.length === 0) break;

      const picked = rng.pick(candidates);
      occupy(picked.id);
      drawn.push(picked);
    }

    return drawn;
  }

  return {
    remaining,
    occupy,
    release,
    drawShop,
    snapshot: () => ({ ...counts })
  };
}
