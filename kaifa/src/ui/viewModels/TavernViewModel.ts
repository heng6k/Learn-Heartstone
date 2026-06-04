import type { TavernState } from "../../domain/types/Tavern";
import { MAX_TAVERN_TIER } from "../../domain/engine/tavernRules";

export interface TavernViewModel {
  tierText: string;
  goldText: string;
  upgradeText: string;
  frozenText: string;
}

export function toTavernViewModel(tavern: TavernState): TavernViewModel {
  return {
    tierText: `${tavern.tier} 本`,
    goldText: `${tavern.gold}/${tavern.maxGold}`,
    upgradeText: tavern.tier >= MAX_TAVERN_TIER ? "已满级" : `升级 ${tavern.upgradeCost}`,
    frozenText: tavern.frozen ? "已冻结" : "未冻结"
  };
}
