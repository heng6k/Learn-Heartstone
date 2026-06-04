import { describe, expect, it } from "vitest";
import { createSeededRng } from "../rng";
import {
  decrementUpgradeCost,
  getMaxGoldForRound,
  getShopSize,
  getUpgradeCost,
  MAX_TAVERN_TIER,
  MIN_TAVERN_TIER
} from "../tavernRules";

describe("tavern rules", () => {
  it("supports tavern tiers from 1 through 7 with configured shop sizes", () => {
    expect(MIN_TAVERN_TIER).toBe(1);
    expect(MAX_TAVERN_TIER).toBe(7);
    expect([1, 2, 3, 4, 5, 6, 7].map(getShopSize)).toEqual([3, 4, 4, 5, 5, 6, 6]);
  });

  it("starts at 3 max gold and stops growing at 10", () => {
    expect(getMaxGoldForRound(1)).toBe(3);
    expect(getMaxGoldForRound(2)).toBe(4);
    expect(getMaxGoldForRound(8)).toBe(10);
    expect(getMaxGoldForRound(12)).toBe(10);
  });

  it("has configured upgrade costs for tiers 1 through 6 and rejects max tier upgrades", () => {
    expect([1, 2, 3, 4, 5, 6].map(getUpgradeCost)).toEqual([5, 7, 8, 9, 10, 11]);
    expect(() => getUpgradeCost(7)).toThrow("酒馆等级已满");
  });

  it("decrements upgrade costs without going below zero", () => {
    expect(decrementUpgradeCost(11)).toBe(10);
    expect(decrementUpgradeCost(1)).toBe(0);
    expect(decrementUpgradeCost(0)).toBe(0);
  });

  it("creates deterministic random values", () => {
    const first = createSeededRng(123);
    const second = createSeededRng(123);

    expect([first.next(), first.next(), first.next()]).toEqual([second.next(), second.next(), second.next()]);
  });

  it("creates deterministic integers and picks", () => {
    const first = createSeededRng(2026);
    const second = createSeededRng(2026);
    const items = ["alpha", "beta", "gamma", "delta"];

    expect([first.nextInt(100), first.nextInt(100), first.pick(items)]).toEqual([
      second.nextInt(100),
      second.nextInt(100),
      second.pick(items)
    ]);
  });

  it("throws clear Chinese errors for invalid random operations", () => {
    const rng = createSeededRng(1);

    expect(() => rng.nextInt(0)).toThrow("随机上限必须大于 0");
    expect(() => rng.nextInt(-1)).toThrow("随机上限必须大于 0");
    expect(() => rng.pick([])).toThrow("无法从空列表中随机选择");
  });
});
