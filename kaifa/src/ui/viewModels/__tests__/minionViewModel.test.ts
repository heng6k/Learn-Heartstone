import { describe, expect, it } from "vitest";
import type { MinionInstance } from "../../../domain/types/Minion";
import { toMinionViewModel } from "../MinionViewModel";

function minion(overrides: Partial<MinionInstance> = {}): MinionInstance {
  return {
    instanceId: "m-1",
    definitionId: "d-1",
    cardId: "CARD_1",
    name: "测试随从",
    attack: 3,
    health: 4,
    maxHealth: 4,
    tavernTier: 2,
    tribes: ["BEAST"],
    keywords: ["BATTLECRY", "VENOMOUS", "DIVINE_SHIELD"],
    text: "战吼：获得烈毒。",
    golden: false,
    owner: "player",
    enchantments: [],
    counters: {},
    canAttack: true,
    attacksThisCombat: 0,
    poolSource: "POOL",
    poolCopiesHeld: 1,
    ...overrides
  };
}

describe("MinionViewModel", () => {
  it("maps current keywords to Chinese labels and exposes effect text", () => {
    const view = toMinionViewModel(minion());

    expect(view.keywords.map((keyword) => keyword.label)).toEqual(["战吼", "烈毒", "圣盾"]);
    expect(view.effectText).toBe("战吼：获得烈毒。");
  });

  it("marks golden and damaged minions", () => {
    const view = toMinionViewModel(minion({ golden: true, health: 1 }));

    expect(view.golden).toBe(true);
    expect(view.damaged).toBe(true);
  });
});
