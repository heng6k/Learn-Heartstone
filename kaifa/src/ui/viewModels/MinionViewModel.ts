import type { MinionInstance } from "../../domain/types/Minion";

export interface KeywordBadgeViewModel {
  key: string;
  label: string;
}

export interface MinionViewModel {
  instanceId: string;
  name: string;
  attackText: string;
  healthText: string;
  tavernTierText: string;
  tribesText: string;
  keywords: KeywordBadgeViewModel[];
  effectText?: string;
  golden: boolean;
  damaged: boolean;
  selected: boolean;
  draggable: boolean;
  source: MinionInstance;
}

const keywordLabels: Record<string, string> = {
  TAUNT: "嘲讽",
  DIVINE_SHIELD: "圣盾",
  POISONOUS: "剧毒",
  VENOMOUS: "烈毒",
  REBORN: "复生",
  DEATHRATTLE: "亡语",
  BATTLECRY: "战吼",
  WINDFURY: "风怒",
  CLEAVE: "顺劈",
  MAGNETIC: "磁力",
  AVENGE: "复仇",
  START_OF_COMBAT: "战斗开始时",
  END_OF_TURN: "回合结束时",
  RALLY: "进击",
  SPELLCRAFT: "塑造法术",
  TRIGGER: "触发效果",
  BLOOD_GEM: "鲜血宝石",
  DISCOVER: "发现",
  REFRESH: "刷新",
  PASS: "传递",
  AURA: "光环",
  DEVOUR: "吞食",
  TAVERN_SPELL: "酒馆法术",
  CHOOSE_ONE: "抉择",
  HIDDEN_DEATHRATTLE: "隐藏亡语",
  STEALTH: "潜行"
};

export function toMinionViewModel(minion: MinionInstance, selectedId?: string): MinionViewModel {
  return {
    instanceId: minion.instanceId,
    name: minion.name,
    attackText: String(minion.attack),
    healthText: String(minion.health),
    tavernTierText: `${minion.tavernTier} 本`,
    tribesText: minion.tribes.join(" / "),
    keywords: minion.keywords.map((keyword) => ({ key: keyword, label: keywordLabels[keyword] ?? keyword })),
    effectText: minion.text,
    golden: minion.golden,
    damaged: minion.health < minion.maxHealth,
    selected: minion.instanceId === selectedId,
    draggable: true,
    source: minion
  };
}
