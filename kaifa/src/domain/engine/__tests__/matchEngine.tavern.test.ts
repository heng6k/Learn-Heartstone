import { describe, expect, it } from "vitest";
import { allMinions } from "../../data/minionCatalog";
import type { MinionInstance } from "../../types/Minion";
import { MatchEngine } from "../MatchEngine";
import { createMinion } from "../sampleData";

function isMinion(slot: MinionInstance | null): slot is MinionInstance {
  return slot !== null;
}

function shopMinions(state: ReturnType<typeof MatchEngine.createMatch>): MinionInstance[] {
  return state.player.tavern.shop.filter(isMinion);
}

describe("MatchEngine tavern flow", () => {
  it("creates a match with real tier-1 minions and 3 gold", () => {
    const state = MatchEngine.createMatch(42);

    expect(state.player.tavern.tier).toBe(1);
    expect(state.player.tavern.gold).toBe(3);
    expect(state.player.tavern.maxGold).toBe(3);
    expect(state.player.tavern.shop).toHaveLength(3);
    expect(shopMinions(state).every((minion) => minion.tavernTier <= 1)).toBe(true);
    expect(shopMinions(state).every((minion) => allMinions.some((definition) => definition.id === minion.definitionId))).toBe(true);
    expect(state.player.tavern.pool).toBeDefined();
  });

  it("keeps shop slot positions after buying and refills them on reroll", () => {
    const state = MatchEngine.createMatch(5);
    const secondBefore = state.player.tavern.shop[1]?.instanceId;

    const bought = MatchEngine.buyMinion(state, 0);

    expect(bought.player.tavern.shop).toHaveLength(3);
    expect(bought.player.tavern.shop[0]).toBeNull();
    expect(bought.player.tavern.shop[1]?.instanceId).toBe(secondBefore);

    const rerolled = MatchEngine.rerollShop(MatchEngine.debugAddGold(bought, 1));

    expect(rerolled.player.tavern.shop).toHaveLength(3);
    expect(rerolled.player.tavern.shop.every(Boolean)).toBe(true);
  });

  it("rerolls a tiered shop and spends 1 gold", () => {
    const state = MatchEngine.createMatch(7);
    const next = MatchEngine.rerollShop(state);

    expect(next.player.tavern.gold).toBe(2);
    expect(next.player.tavern.shop).toHaveLength(3);
    expect(shopMinions(next).every((minion) => minion.tavernTier <= 1)).toBe(true);
    expect(next.player.tavern.searchPlan.goldSpentOnRerollThisTurn).toBe(1);
  });

  it("changes the first shop slot across repeated rerolls when the slot is not bought", () => {
    let state = MatchEngine.debugAddGold(MatchEngine.createMatch(7), 10, true);
    const firstSlotIds: string[] = [];

    for (let index = 0; index < 5; index += 1) {
      state = MatchEngine.rerollShop(state);
      const firstSlot = state.player.tavern.shop[0];
      if (!firstSlot) throw new Error("expected first shop slot to be filled after reroll");
      firstSlotIds.push(firstSlot.definitionId);
    }

    expect(new Set(firstSlotIds).size).toBeGreaterThan(1);
  });

  it("keeps bought minions occupied in the shared pool and returns sold copies", () => {
    const state = MatchEngine.createMatch(11);
    const target = state.player.tavern.shop[0];
    if (!target) throw new Error("expected first shop slot");
    const before = state.player.tavern.pool[target.definitionId];

    const bought = MatchEngine.buyMinion(state, 0);
    expect(bought.player.tavern.hand[0].definitionId).toBe(target.definitionId);
    expect(bought.player.tavern.pool[target.definitionId]).toBe(before);

    const played = MatchEngine.playMinion(bought, 0);
    const playedMinion = played.player.board[played.player.board.length - 1];
    const sold = MatchEngine.sellMinion(played, playedMinion.instanceId);

    expect(sold.player.tavern.pool[target.definitionId]).toBe(before + target.poolCopiesHeld);
    expect(sold.player.tavern.gold).toBe(1);
  });

  it("caps sell gold at maxGold and returns golden pool copies", () => {
    const definition = allMinions.find((minion) => minion.golden)!;
    const golden = createMinion(definition.id, "player", "golden-sell", { golden: true, poolCopiesHeld: 3 });
    const state = {
      ...MatchEngine.createMatch(14),
      player: {
        ...MatchEngine.createMatch(14).player,
        board: [golden],
        tavern: {
          ...MatchEngine.createMatch(14).player.tavern,
          gold: 3,
          maxGold: 3,
          pool: { ...MatchEngine.createMatch(14).player.tavern.pool, [definition.id]: 6 }
        }
      }
    };

    const sold = MatchEngine.sellMinion(state, golden.instanceId);

    expect(sold.player.tavern.gold).toBe(3);
    expect(sold.player.tavern.pool[definition.id]).toBe(9);
  });

  it("creates and chooses triple discover rewards without occupying the pool", () => {
    const definition = allMinions.find((minion) => minion.golden)!;
    const state = MatchEngine.createMatch(15);
    const withMaterials = {
      ...state,
      player: {
        ...state.player,
        board: [createMinion(definition.id, "player", "a"), createMinion(definition.id, "player", "b")],
        tavern: {
          ...state.player.tavern,
          hand: [createMinion(definition.id, "player", "c")]
        }
      }
    };

    const tripled = MatchEngine.playMinion(withMaterials, 0);

    expect(tripled.player.tavern.discover?.options).toHaveLength(3);
    expect(tripled.player.tavern.discover?.options.every((option) => option.poolSource === "DISCOVER")).toBe(true);

    const option = tripled.player.tavern.discover!.options[0];
    const before = tripled.player.tavern.pool[option.definitionId] ?? 0;
    const chosen = MatchEngine.chooseDiscover(tripled, 0);

    expect(chosen.player.tavern.discover).toBeUndefined();
    expect(chosen.player.tavern.hand.some((minion) => minion.instanceId === option.instanceId)).toBe(true);
    expect(chosen.player.tavern.pool[option.definitionId] ?? 0).toBe(before);
  });

  it("supports upgrades through tavern tier 7", () => {
    let state = MatchEngine.createMatch(13);

    for (let tier = 1; tier < 7; tier += 1) {
      state = MatchEngine.debugAddGold(state, 99);
      state = MatchEngine.upgradeTavern(state);
      expect(state.player.tavern.tier).toBe(tier + 1);
    }

    expect(state.player.tavern.tier).toBe(7);
    expect(() => MatchEngine.upgradeTavern(state)).toThrow("酒馆等级已满");
  });

  it("starts the next turn with growing max gold and a fresh shop unless frozen", () => {
    const state = MatchEngine.createMatch(21);
    const next = MatchEngine.nextTurn(state);

    expect(next.round).toBe(2);
    expect(next.player.tavern.maxGold).toBe(4);
    expect(next.player.tavern.gold).toBe(4);
    expect(next.player.tavern.upgradeCost).toBe(4);
    expect(next.player.tavern.shop).toHaveLength(3);

    const frozen = MatchEngine.freezeShop(state, true);
    const frozenNext = MatchEngine.nextTurn(frozen);

    expect(frozenNext.player.tavern.shop.map((minion) => minion?.instanceId)).toEqual(
      frozen.player.tavern.shop.map((minion) => minion?.instanceId)
    );
    expect(frozenNext.player.tavern.frozen).toBe(false);
  });

  it("applies NEXT_TURN and DEBUG_ADD_GOLD actions", () => {
    const state = MatchEngine.createMatch(31);
    const withGold = MatchEngine.applyAction(state, { type: "DEBUG_ADD_GOLD", payload: { amount: 5, increaseMax: true } });

    expect(withGold.player.tavern.gold).toBe(8);
    expect(withGold.player.tavern.maxGold).toBe(8);

    const next = MatchEngine.applyAction(withGold, { type: "NEXT_TURN" });
    expect(next.round).toBe(2);
  });
});
