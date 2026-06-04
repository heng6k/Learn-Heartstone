import type { Keyword, MinionDefinition, Tribe } from "../types/Minion";

interface RawGoldenMinion {
  cardId: string;
  dbfId: number;
  attack: number;
  health: number;
  text?: string;
  keywords?: string[];
}

export interface RawBattlegroundsMinion {
  id: string;
  cardId: string;
  dbfId: number;
  name: string;
  tavernTier: number;
  attack: number;
  health: number;
  tribes?: string[];
  keywords?: string[];
  text?: string;
  inPool: 0 | 1;
  poolCount: number;
  goldenDbfId?: number;
  golden?: RawGoldenMinion;
}

const tribeMap: Record<string, Tribe> = {
  中立: "NONE",
  亡灵: "UNDEAD",
  元素: "ELEMENTAL",
  恶魔: "DEMON",
  纳迦: "NAGA",
  机械: "MECH",
  海盗: "PIRATE",
  野兽: "BEAST",
  野猪人: "QUILBOAR",
  鱼人: "MURLOC",
  龙: "DRAGON",
  全部种族: "ALL"
};

const keywordMap: Record<string, Keyword> = {
  嘲讽: "TAUNT",
  圣盾: "DIVINE_SHIELD",
  剧毒: "POISONOUS",
  烈毒: "VENOMOUS",
  复生: "REBORN",
  亡语: "DEATHRATTLE",
  战吼: "BATTLECRY",
  风怒: "WINDFURY",
  顺劈: "CLEAVE",
  磁力: "MAGNETIC",
  复仇: "AVENGE",
  战斗开始时: "START_OF_COMBAT",
  回合结束时: "END_OF_TURN",
  进击: "RALLY",
  塑造法术: "SPELLCRAFT",
  触发效果: "TRIGGER",
  鲜血宝石: "BLOOD_GEM",
  发现: "DISCOVER",
  刷新: "REFRESH",
  传递: "PASS",
  光环: "AURA",
  吞食: "DEVOUR",
  酒馆法术: "TAVERN_SPELL",
  抉择: "CHOOSE_ONE",
  隐藏亡语: "HIDDEN_DEATHRATTLE",
  潜行: "STEALTH"
};

export function mapTribes(raw: string[] = []): Tribe[] {
  const mapped = raw.map((tribe) => {
    const mappedTribe = tribeMap[tribe];
    if (!mappedTribe) throw new Error(`Unknown tribe: ${tribe}`);
    return mappedTribe;
  });
  return mapped.length ? mapped : ["NONE"];
}

export function mapKeywords(raw: string[] = []): Keyword[] {
  return Array.from(
    new Set(
      raw.map((keyword) => {
        const mappedKeyword = keywordMap[keyword];
        if (!mappedKeyword) throw new Error(`Unknown keyword: ${keyword}`);
        return mappedKeyword;
      })
    )
  );
}

export function toMinionDefinition(raw: RawBattlegroundsMinion): MinionDefinition {
  if (raw.inPool !== 0 && raw.inPool !== 1) throw new Error(`Invalid inPool: ${raw.id}`);
  if (typeof raw.poolCount !== "number" || !Number.isFinite(raw.poolCount) || !Number.isInteger(raw.poolCount) || raw.poolCount < 0) {
    throw new Error(`Invalid poolCount: ${raw.id}`);
  }
  if (raw.inPool === 1 && raw.poolCount <= 0) throw new Error(`Invalid poolCount: ${raw.id}`);

  return {
    id: raw.id,
    cardId: raw.cardId,
    dbfId: raw.dbfId,
    name: raw.name,
    tavernTier: raw.tavernTier,
    baseAttack: raw.attack,
    baseHealth: raw.health,
    tribes: mapTribes(raw.tribes),
    keywords: mapKeywords(raw.keywords),
    text: raw.text,
    inPool: raw.inPool,
    poolCount: raw.poolCount,
    golden: raw.golden
      ? {
          cardId: raw.golden.cardId,
          dbfId: raw.golden.dbfId,
          baseAttack: raw.golden.attack,
          baseHealth: raw.golden.health,
          keywords: mapKeywords(raw.golden.keywords),
          text: raw.golden.text
        }
      : undefined,
    imagePath: `/assets/minions/${raw.cardId}.png`,
    effectIds: [raw.cardId]
  };
}
