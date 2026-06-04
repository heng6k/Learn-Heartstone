import { describe, expect, it } from "vitest";
import type { MinionInstance } from "../../types/Minion";
import { simulateBasicCombat } from "../CombatEngine";
import { MatchEngine } from "../MatchEngine";
import { createMinion } from "../sampleData";

function withStats(minion: MinionInstance, attack: number, health: number): MinionInstance {
  return { ...minion, attack, health, maxHealth: health };
}

describe("CombatEngine", () => {
  it("respects taunt targeting", () => {
    const attacker = withStats(createMinion("bg35_801", "player", "a"), 10, 10);
    const taunt = { ...withStats(createMinion("bg35_801", "opponent", "t"), 1, 1), keywords: ["TAUNT" as const] };
    const other = withStats(createMinion("bg35_801", "opponent", "o"), 1, 10);

    const result = simulateBasicCombat([attacker], [other, taunt], 1);

    expect(result.log.some((entry) => entry.detail.includes(taunt.instanceId))).toBe(true);
    expect(result.finalOpponentBoard.some((minion) => minion.instanceId === taunt.instanceId)).toBe(false);
  });

  it("stops with a safety limit", () => {
    const a = withStats(createMinion("bg35_801", "player", "a"), 0, 10);
    const b = withStats(createMinion("bg35_801", "opponent", "b"), 0, 10);

    const result = simulateBasicCombat([a], [b], 1, 10);

    expect(result.safetyStopped).toBe(true);
    expect(result.steps).toBe(10);
  });

  it("MatchEngine delegates combat simulation to CombatEngine", () => {
    const state = MatchEngine.createMatch(12);
    const withBoards = {
      ...state,
      player: { ...state.player, board: [withStats(createMinion("bg35_801", "player", "p"), 5, 5)] },
      opponent: { ...state.opponent, board: [withStats(createMinion("bg35_801", "opponent", "o"), 1, 1)] }
    };

    const result = MatchEngine.simulateCombat(withBoards);

    expect(result.log[0].title).toBe("攻击");
    expect(result.winner).toBe("player");
  });
});
