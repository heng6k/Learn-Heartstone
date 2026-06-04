import { describe, expect, it } from "vitest";
import type { MinionDefinition } from "../../types/Minion";
import { createMinionPool } from "../MinionPool";
import { createSeededRng } from "../rng";

function definition(overrides: Partial<MinionDefinition>): MinionDefinition {
  return {
    id: "tier1-a",
    cardId: "TIER1_A",
    dbfId: 1,
    name: "Tier 1 A",
    tavernTier: 1,
    baseAttack: 1,
    baseHealth: 1,
    tribes: ["NONE"],
    keywords: [],
    inPool: 1,
    poolCount: 2,
    ...overrides
  };
}

const definitions: MinionDefinition[] = [
  definition({ id: "tier1-a", cardId: "TIER1_A", dbfId: 1, tavernTier: 1, poolCount: 2 }),
  definition({ id: "tier1-b", cardId: "TIER1_B", dbfId: 2, tavernTier: 1, poolCount: 1 }),
  definition({ id: "tier3-a", cardId: "TIER3_A", dbfId: 3, tavernTier: 3, poolCount: 4 }),
  definition({ id: "out-of-pool", cardId: "OUT", dbfId: 4, tavernTier: 1, inPool: 0, poolCount: 0 })
];

describe("minion pool", () => {
  it("initializes in-pool minions with definition pool counts", () => {
    const pool = createMinionPool(definitions);

    expect(pool.remaining("tier1-a")).toBe(2);
    expect(pool.remaining("tier1-b")).toBe(1);
    expect(pool.remaining("tier3-a")).toBe(4);
    expect(pool.remaining("out-of-pool")).toBe(0);
    expect(pool.remaining("unknown")).toBe(0);
  });

  it("occupies and releases copies without exceeding the definition pool count", () => {
    const pool = createMinionPool(definitions);

    pool.occupy("tier1-a", 2);
    expect(pool.remaining("tier1-a")).toBe(0);

    pool.release("tier1-a");
    expect(pool.remaining("tier1-a")).toBe(1);

    pool.release("tier1-a", 10);
    expect(pool.remaining("tier1-a")).toBe(2);
  });

  it("throws when occupying more copies than remain", () => {
    const pool = createMinionPool(definitions);

    pool.occupy("tier1-b");

    expect(() => pool.occupy("tier1-b")).toThrow("Insufficient minion copies");
    expect(() => pool.occupy("unknown")).toThrow("Insufficient minion copies");
  });

  it("ignores release calls for out-of-pool or unknown ids", () => {
    const pool = createMinionPool(definitions);

    pool.release("out-of-pool", 5);
    pool.release("unknown", 5);

    expect(pool.remaining("out-of-pool")).toBe(0);
    expect(pool.remaining("unknown")).toBe(0);
  });

  it("draws only available in-pool minions at or below the tavern tier", () => {
    const pool = createMinionPool(definitions);
    const shop = pool.drawShop(1, 10, createSeededRng(3));

    expect(shop).toHaveLength(3);
    expect(shop.every((minion) => minion.inPool === 1 && minion.tavernTier <= 1)).toBe(true);
    expect(shop.some((minion) => minion.id === "tier3-a")).toBe(false);
    expect(pool.remaining("tier1-a")).toBe(0);
    expect(pool.remaining("tier1-b")).toBe(0);
  });

  it("occupies one copy for each drawn shop minion", () => {
    const pool = createMinionPool(definitions);

    const [picked] = pool.drawShop(3, 1, createSeededRng(7));

    expect(pool.remaining(picked.id)).toBe(picked.poolCount - 1);
  });

  it("returns an immutable snapshot copy of current counts", () => {
    const pool = createMinionPool(definitions);
    pool.occupy("tier1-a");

    const snapshot = pool.snapshot();
    snapshot["tier1-a"] = 99;

    expect(pool.remaining("tier1-a")).toBe(1);
    expect(pool.snapshot()["tier1-a"]).toBe(1);
  });
});
