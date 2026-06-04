import { describe, expect, it } from "vitest";
import type { MinionDto } from "../../../api/dto/MinionDto";
import { fromMinionDto } from "../../../adapters/mappers/MinionMapper";
import rawPayload from "../../../data/battlegroundsMinions.json";
import { allMinions, getMinionsForTier } from "../../data/minionCatalog";
import { mapKeywords, mapTribes, toMinionDefinition, type RawBattlegroundsMinion } from "../../data/minionMappers";
import type { MinionInstance } from "../../types/Minion";

interface RawTestMinion {
  tribes?: string[];
  keywords?: string[];
  inPool?: number;
  poolCount?: number;
  golden?: {
    keywords?: string[];
  };
}

const rawMinions = (rawPayload as { minions: RawTestMinion[] }).minions;
const validRawMinion = rawMinions[0] as RawBattlegroundsMinion;

describe("minion catalog", () => {
  it("loads the full current Battlegrounds minion pool", () => {
    expect(allMinions).toHaveLength(279);
    expect(allMinions.every((minion) => minion.inPool === 0 || minion.inPool === 1)).toBe(true);
    expect(allMinions.filter((minion) => minion.inPool === 1).every((minion) => minion.poolCount === 12)).toBe(true);
  });

  it("filters minions by tavern tier", () => {
    expect(getMinionsForTier(1).every((minion) => minion.tavernTier <= 1)).toBe(true);
    expect(getMinionsForTier(3).every((minion) => minion.tavernTier <= 3)).toBe(true);
    expect(getMinionsForTier(7)).toHaveLength(allMinions.filter((minion) => minion.inPool === 1).length);
  });

  it("maps Chinese tribes and keywords to internal values", () => {
    expect(mapTribes(["野兽", "鱼人", "机械", "恶魔", "龙", "海盗", "元素", "野猪人", "亡灵", "纳迦", "全部种族", "中立"])).toEqual([
      "BEAST",
      "MURLOC",
      "MECH",
      "DEMON",
      "DRAGON",
      "PIRATE",
      "ELEMENTAL",
      "QUILBOAR",
      "UNDEAD",
      "NAGA",
      "ALL",
      "NONE"
    ]);
    expect(
      mapKeywords([
        "嘲讽",
        "圣盾",
        "剧毒",
        "烈毒",
        "复生",
        "亡语",
        "战吼",
        "风怒",
        "磁力",
        "复仇",
        "战斗开始时",
        "回合结束时",
        "进击",
        "塑造法术",
        "触发效果",
        "鲜血宝石",
        "发现",
        "刷新",
        "传递",
        "光环",
        "吞食",
        "酒馆法术",
        "抉择",
        "隐藏亡语",
        "潜行"
      ])
    ).toEqual([
      "TAUNT",
      "DIVINE_SHIELD",
      "POISONOUS",
      "VENOMOUS",
      "REBORN",
      "DEATHRATTLE",
      "BATTLECRY",
      "WINDFURY",
      "MAGNETIC",
      "AVENGE",
      "START_OF_COMBAT",
      "END_OF_TURN",
      "RALLY",
      "SPELLCRAFT",
      "TRIGGER",
      "BLOOD_GEM",
      "DISCOVER",
      "REFRESH",
      "PASS",
      "AURA",
      "DEVOUR",
      "TAVERN_SPELL",
      "CHOOSE_ONE",
      "HIDDEN_DEATHRATTLE",
      "STEALTH"
    ]);
  });

  it("fails loudly for unknown Chinese tribes and keywords", () => {
    expect(() => mapTribes(["未知种族"])).toThrow("Unknown tribe");
    expect(() => mapKeywords(["未知关键词"])).toThrow("Unknown keyword");
  });

  it("maps every raw tribe and keyword present in the local JSON", () => {
    const rawTribes = Array.from(new Set(rawMinions.flatMap((minion) => minion.tribes ?? [])));
    const rawKeywords = Array.from(new Set(rawMinions.flatMap((minion) => [...(minion.keywords ?? []), ...(minion.golden?.keywords ?? [])])));

    expect(rawTribes.length).toBeGreaterThan(0);
    expect(rawKeywords.length).toBeGreaterThan(0);
    expect(() => mapTribes(rawTribes)).not.toThrow();
    expect(() => mapKeywords(rawKeywords)).not.toThrow();
  });

  it("stores explicit local pool metadata in the copied JSON", () => {
    expect(rawMinions.every((minion) => minion.inPool === 1)).toBe(true);
    expect(rawMinions.every((minion) => minion.poolCount === 12)).toBe(true);
  });

  it("requires valid raw pool metadata when mapping minions", () => {
    const { inPool: _missingInPool, poolCount: _poolCount, ...withoutInPool } = validRawMinion;
    const { poolCount: _missingPoolCount, ...withoutPoolCount } = validRawMinion;

    expect(() => toMinionDefinition(withoutInPool as RawBattlegroundsMinion)).toThrow("Invalid inPool");
    expect(() => toMinionDefinition(withoutPoolCount as RawBattlegroundsMinion)).toThrow("Invalid poolCount");
    expect(() => toMinionDefinition({ ...validRawMinion, inPool: 2 as 0 | 1 })).toThrow("Invalid inPool");
    expect(() => toMinionDefinition({ ...validRawMinion, poolCount: "12" as unknown as number })).toThrow("Invalid poolCount");
    expect(() => toMinionDefinition({ ...validRawMinion, inPool: 1, poolCount: 0 })).toThrow("Invalid poolCount");
    expect(toMinionDefinition({ ...validRawMinion, inPool: 0, poolCount: 0 }).poolCount).toBe(0);
  });

  it("rejects fractional poolCount values", () => {
    expect(() => toMinionDefinition({ ...validRawMinion, poolCount: 12.5 })).toThrow("Invalid poolCount");
  });

  it("maps real loaded minion data for dragon tribe and divine shield keyword", () => {
    const dragon = allMinions.find((minion) => minion.tribes.includes("DRAGON"));
    const divineShield = allMinions.find((minion) => minion.keywords.includes("DIVINE_SHIELD"));

    expect(dragon).toBeDefined();
    expect(dragon?.tribes).toContain("DRAGON");
    expect(divineShield).toBeDefined();
    expect(divineShield?.keywords).toContain("DIVINE_SHIELD");
  });

  it("maps golden metadata onto each loaded minion", () => {
    const first = allMinions[0];
    expect(first.golden).toBeDefined();
    expect(first.golden?.cardId).toMatch(/_G$/);
    expect(first.golden?.baseAttack).toBeGreaterThanOrEqual(first.baseAttack);
    expect(first.golden?.baseHealth).toBeGreaterThanOrEqual(first.baseHealth);
    expect(first.golden?.keywords).toEqual(first.keywords);
    expect(first.golden?.text).toBeTruthy();
  });

  it("includes pool and source metadata on minion instances", () => {
    const definition = allMinions[0];
    const instance: MinionInstance = {
      instanceId: "test-instance",
      definitionId: definition.id,
      cardId: definition.cardId,
      name: definition.name,
      attack: definition.baseAttack,
      health: definition.baseHealth,
      maxHealth: definition.baseHealth,
      tavernTier: definition.tavernTier,
      tribes: definition.tribes,
      keywords: definition.keywords,
      text: definition.text,
      golden: false,
      owner: "player",
      enchantments: [],
      counters: {},
      canAttack: true,
      attacksThisCombat: 0,
      poolSource: "POOL",
      poolCopiesHeld: 1
    };

    expect(instance.cardId).toBe(definition.cardId);
    expect(instance.poolSource).toBe("POOL");
    expect(instance.poolCopiesHeld).toBe(1);
    expect(instance.text).toBe(definition.text);
  });

  it("maps minion DTOs through catalog definitions and known flags", () => {
    const definition = allMinions.find((minion) => minion.keywords.includes("DIVINE_SHIELD"))!;
    const dto: MinionDto = {
      id: "dto-instance",
      defId: definition.id,
      atk: 99,
      hp: 88,
      maxHp: 88,
      tier: definition.tavernTier,
      flags: ["GOLDEN", "DIVINE_SHIELD"]
    };

    const minion = fromMinionDto(dto, "opponent");

    expect(minion.definitionId).toBe(definition.id);
    expect(minion.cardId).toBe(definition.cardId);
    expect(minion.name).toBe(definition.name);
    expect(minion.tribes).toEqual(definition.tribes);
    expect(minion.text).toBe(definition.text);
    expect(minion.keywords).toEqual(["DIVINE_SHIELD"]);
    expect(minion.golden).toBe(true);
    expect(minion.owner).toBe("opponent");
  });

  it("fails loudly for unknown minion DTO keyword flags", () => {
    const definition = allMinions.find((minion) => minion.keywords.includes("DIVINE_SHIELD"))!;
    const dto: MinionDto = {
      id: "dto-instance",
      defId: definition.id,
      atk: 99,
      hp: 88,
      maxHp: 88,
      tier: definition.tavernTier,
      flags: ["DIVINE_SHIELD", "NOT_A_KEYWORD"]
    };

    expect(() => fromMinionDto(dto)).toThrow("Unknown keyword flag");
  });
});
