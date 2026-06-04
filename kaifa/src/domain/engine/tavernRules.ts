export const MIN_TAVERN_TIER = 1;
export const MAX_TAVERN_TIER = 7;

const SHOP_SIZE_BY_TIER: Record<number, number> = {
  1: 3,
  2: 4,
  3: 4,
  4: 5,
  5: 5,
  6: 6,
  7: 6
};

const UPGRADE_COST_BY_TIER: Record<number, number> = {
  1: 5,
  2: 7,
  3: 8,
  4: 9,
  5: 10,
  6: 11
};

export function getShopSize(tier: number): number {
  return SHOP_SIZE_BY_TIER[tier] ?? SHOP_SIZE_BY_TIER[MIN_TAVERN_TIER];
}

export function getUpgradeCost(tier: number): number {
  const cost = UPGRADE_COST_BY_TIER[tier];
  if (cost === undefined) {
    throw new Error("酒馆等级已满");
  }

  return cost;
}

export function getMaxGoldForRound(round: number): number {
  return Math.min(10, 2 + Math.max(1, round));
}

export function decrementUpgradeCost(cost: number): number {
  return Math.max(0, cost - 1);
}
