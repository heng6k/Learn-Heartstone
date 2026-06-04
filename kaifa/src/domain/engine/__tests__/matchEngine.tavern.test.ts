import { describe, expect, it } from "vitest";
import { allMinions } from "../../data/minionCatalog";
import { MatchEngine } from "../MatchEngine";

describe("MatchEngine tavern flow", () => {
  it("creates a match with real tier-1 minions and 3 gold", () => {
    const state = MatchEngine.createMatch(42);

    expect(state.player.tavern.tier).toBe(1);
    expect(state.player.tavern.gold).toBe(3);
    expect(state.player.tavern.maxGold).toBe(3);
    expect(state.player.tavern.shop).toHaveLength(3);
    expect(state.player.tavern.shop.every((minion) => minion.tavernTier <= 1)).toBe(true);
    expect(state.player.tavern.shop.every((minion) => allMinions.some((definition) => definition.id === minion.definitionId))).toBe(true);
    expect(state.player.tavern.pool).toBeDefined();
  });

  it("rerolls a tiered shop and spends 1 gold", () => {
    const state = MatchEngine.createMatch(7);
    const next = MatchEngine.rerollShop(state);

    expect(next.player.tavern.gold).toBe(2);
    expect(next.player.tavern.shop).toHaveLength(3);
    expect(next.player.tavern.shop.every((minion) => minion.tavernTier <= 1)).toBe(true);
    expect(next.player.tavern.searchPlan.goldSpentOnRerollThisTurn).toBe(1);
  });

  it("keeps bought minions occupied in the shared pool and returns sold copies", () => {
    const state = MatchEngine.createMatch(11);
    const target = state.player.tavern.shop[0];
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

    expect(frozenNext.player.tavern.shop.map((minion) => minion.instanceId)).toEqual(
      frozen.player.tavern.shop.map((minion) => minion.instanceId)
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
