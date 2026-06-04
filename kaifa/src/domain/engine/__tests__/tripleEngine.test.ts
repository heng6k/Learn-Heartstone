import { describe, expect, it } from "vitest";
import { allMinions } from "../../data/minionCatalog";
import { MatchEngine } from "../MatchEngine";
import { createMinion } from "../sampleData";
import { findTripleCandidate, resolveTriple } from "../TripleEngine";

describe("TripleEngine", () => {
  it("combines three non-golden copies into one golden copy", () => {
    const definition = allMinions.find((minion) => minion.golden)!;
    const copies = [
      createMinion(definition.id, "player", "a", { poolCopiesHeld: 1 }),
      createMinion(definition.id, "player", "b", { poolCopiesHeld: 1 }),
      createMinion(definition.id, "player", "c", { poolCopiesHeld: 1 })
    ];

    const result = resolveTriple(copies, definition.id, "player", "test");

    expect(result.remaining).toHaveLength(0);
    expect(result.golden.golden).toBe(true);
    expect(result.golden.cardId).toBe(definition.golden!.cardId);
    expect(result.golden.poolCopiesHeld).toBe(3);
  });

  it("does not count copied cards as pool-held copies", () => {
    const definition = allMinions.find((minion) => minion.golden)!;
    const copies = [
      createMinion(definition.id, "player", "a", { poolCopiesHeld: 1 }),
      createMinion(definition.id, "player", "b", { poolCopiesHeld: 0, poolSource: "COPY" }),
      createMinion(definition.id, "player", "c", { poolCopiesHeld: 0, poolSource: "COPY" })
    ];

    const result = resolveTriple(copies, definition.id, "player", "copy-test");

    expect(result.golden.poolCopiesHeld).toBe(1);
    expect(result.golden.poolSource).toBe("POOL");
  });

  it("finds only non-golden triple candidates", () => {
    const definition = allMinions.find((minion) => minion.golden)!;
    const items = [
      createMinion(definition.id, "player", "a"),
      createMinion(definition.id, "player", "b"),
      createMinion(definition.id, "player", "g", { golden: true })
    ];

    expect(findTripleCandidate(items)).toBeUndefined();
    expect(findTripleCandidate([...items, createMinion(definition.id, "player", "c")])).toBe(definition.id);
  });

  it("MatchEngine resolves a triple across hand and board into hand", () => {
    const definition = allMinions.find((minion) => minion.golden)!;
    const state = MatchEngine.createMatch(55);
    const withMaterials = {
      ...state,
      player: {
        ...state.player,
        board: [createMinion(definition.id, "player", "board-a"), createMinion(definition.id, "player", "board-b")],
        tavern: {
          ...state.player.tavern,
          hand: [createMinion(definition.id, "player", "hand-c")]
        }
      }
    };

    const next = MatchEngine.playMinion(withMaterials, 0);

    expect(next.player.board.some((minion) => minion.definitionId === definition.id && !minion.golden)).toBe(false);
    expect(next.player.tavern.hand).toHaveLength(1);
    expect(next.player.tavern.hand[0].golden).toBe(true);
    expect(next.player.tavern.hand[0].poolCopiesHeld).toBe(3);
  });
});
