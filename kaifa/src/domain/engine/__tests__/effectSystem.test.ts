import { describe, expect, it } from "vitest";
import { allMinions } from "../../data/minionCatalog";
import { createSeededRng } from "../rng";
import { createMinion } from "../sampleData";
import { registerEffect, runEffects } from "../EffectSystem";
import { MatchEngine } from "../MatchEngine";

describe("EffectSystem", () => {
  it("runs a registered handler for the source definition id", () => {
    const definition = allMinions[0];
    const source = createMinion(definition.id, "player", "effect");
    const state = MatchEngine.createMatch(101);

    registerEffect(definition.id, ({ state: current }) => MatchEngine.debugAddGold(current, 2));

    const next = runEffects({
      state,
      source,
      event: { type: "ON_BUY", source },
      rng: createSeededRng(1)
    });

    expect(next.player.tavern.gold).toBe(state.player.tavern.gold + 2);
  });

  it("returns the original state when no source effect is registered", () => {
    const state = MatchEngine.createMatch(102);
    const source = createMinion(allMinions[1].id, "player", "no-effect");

    const next = runEffects({
      state,
      source,
      event: { type: "ON_SELL", source },
      rng: createSeededRng(2)
    });

    expect(next).toBe(state);
  });
});
