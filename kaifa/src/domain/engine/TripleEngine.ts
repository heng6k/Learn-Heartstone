import type { BoardSide, MinionInstance, PoolSource } from "../types/Minion";
import { createMinion } from "./sampleData";

export interface TripleResult {
  remaining: MinionInstance[];
  golden: MinionInstance;
}

export function findTripleCandidate(items: MinionInstance[]): string | undefined {
  const counts = new Map<string, number>();
  for (const item of items) {
    if (item.golden) continue;
    counts.set(item.definitionId, (counts.get(item.definitionId) ?? 0) + 1);
  }

  return Array.from(counts.entries()).find(([, count]) => count >= 3)?.[0];
}

export function resolveTriple(items: MinionInstance[], definitionId: string, owner: BoardSide, suffix = "triple"): TripleResult {
  const materials: MinionInstance[] = [];
  const remaining: MinionInstance[] = [];

  for (const item of items) {
    if (item.definitionId === definitionId && !item.golden && materials.length < 3) {
      materials.push(item);
    } else {
      remaining.push(item);
    }
  }

  if (materials.length < 3) throw new Error("三连材料不足");

  const poolCopiesHeld = materials.reduce((sum, item) => sum + item.poolCopiesHeld, 0);
  const poolSource: PoolSource = poolCopiesHeld > 0 ? "POOL" : "COPY";
  const golden = createMinion(definitionId, owner, `golden-${suffix}`, {
    golden: true,
    poolSource,
    poolCopiesHeld
  });

  return { remaining, golden };
}
