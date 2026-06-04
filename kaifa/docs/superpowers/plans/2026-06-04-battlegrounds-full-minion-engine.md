# Battlegrounds Full Minion Engine Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the demo minion engine with a real 279-minion Battlegrounds tavern/training engine that supports 1-7 tavern tiers, pool counts, gold progression, triples, golden minions, event hooks, basic combat, and Chinese UI text.

**Architecture:** Add a typed data layer that imports the prepared minion JSON into `src/data`, then build deterministic tavern rules around a pool ledger instead of slicing `sampleMinions`. Keep complex minion effects behind an effect registry so unimplemented effects degrade to text-only while basic keywords and core game flow remain playable.

**Tech Stack:** React 18, TypeScript, Zustand, Vite, Vitest, local JSON data, no new runtime dependencies.

---

## File Structure

Create:

- `src/data/battlegroundsMinions.json` - copied/generated minion data used by the app.
- `src/domain/data/minionMappers.ts` - maps Chinese JSON fields to internal `Tribe` and `Keyword` values.
- `src/domain/data/minionCatalog.ts` - exports `allMinions`, lookup helpers, and tier filters.
- `src/domain/engine/rng.ts` - deterministic seeded RNG.
- `src/domain/engine/tavernRules.ts` - tavern tier, shop size, gold, and upgrade constants.
- `src/domain/engine/MinionPool.ts` - pool ledger for 12-copy minion availability.
- `src/domain/engine/TripleEngine.ts` - triple detection and golden generation.
- `src/domain/engine/EffectSystem.ts` - event types, effect context, registry runner.
- `src/domain/engine/CombatEngine.ts` - basic attack loop and keyword handling.
- `src/domain/engine/__tests__/minionCatalog.test.ts`
- `src/domain/engine/__tests__/tavernRules.test.ts`
- `src/domain/engine/__tests__/minionPool.test.ts`
- `src/domain/engine/__tests__/matchEngine.tavern.test.ts`
- `src/domain/engine/__tests__/tripleEngine.test.ts`
- `src/domain/engine/__tests__/combatEngine.test.ts`
- `docs/implementation/battlegrounds-engine-guide.md` - final explanation for future adjustment.

Modify:

- `src/domain/types/Minion.ts` - add `ALL`, more keywords, card metadata, pool tracking.
- `src/domain/types/Tavern.ts` - add discover/debug/tavern flow fields if needed.
- `src/domain/types/Match.ts` - add discover state and phase support if needed.
- `src/ports/GameRuntimePort.ts` - add `NEXT_TURN`, `CHOOSE_DISCOVER`, `DEBUG_ADD_GOLD`.
- `src/domain/engine/sampleData.ts` - replace demo data exports with catalog-backed helpers or remove direct use.
- `src/domain/engine/MatchEngine.ts` - refactor create/reroll/buy/sell/play/upgrade/next-turn around new services.
- `src/adapters/local/LocalConfigAdapter.ts` - return real minion catalog.
- `src/ui/viewModels/MinionViewModel.ts` - fix Chinese labels and render real text/tribes.
- `src/ui/viewModels/TavernViewModel.ts` - fix Chinese text and 1-7 tier display.
- `src/ui/components/Tavern/TavernControls.tsx` - max tier 7 and debug gold control.
- `src/ui/components/Tavern/ShopPanel.tsx` - fix Chinese text and optional effect tooltip.
- `src/ui/components/MinionCard/MinionCard.tsx` - display real effect text and golden state cleanly.
- `src/store/useGameStore.ts` - expose next turn, choose discover, debug gold actions.

This repository is not currently a git repository, so commit steps are replaced by checkpoint notes. If a `.git` directory is later added, convert each checkpoint into a commit.

---

### Task 1: Copy Prepared Minion JSON Into App Data

**Files:**

- Create: `src/data/battlegroundsMinions.json`
- Test: `src/domain/engine/__tests__/minionCatalog.test.ts`

- [ ] **Step 1: Copy the prepared JSON**

Run from `D:\Users\heng\Desktop\0000\222\jiaocheng\kaifa`:

```powershell
New-Item -ItemType Directory -Force -Path .\src\data | Out-Null
Copy-Item -Path '..\数据\酒馆战棋随从信息总表.json' -Destination '.\src\data\battlegroundsMinions.json' -Force
```

Expected: `src/data/battlegroundsMinions.json` exists and contains `"count": 279`.

- [ ] **Step 2: Write the failing catalog test**

Create `src/domain/engine/__tests__/minionCatalog.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { allMinions, getMinionsForTier } from "../../data/minionCatalog";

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

  it("maps golden metadata onto each loaded minion", () => {
    const first = allMinions[0];
    expect(first.golden).toBeDefined();
    expect(first.golden?.cardId).toMatch(/_G$/);
    expect(first.golden?.baseAttack).toBeGreaterThanOrEqual(first.baseAttack);
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run:

```powershell
npm run test -- src/domain/engine/__tests__/minionCatalog.test.ts
```

Expected: FAIL because `src/domain/data/minionCatalog.ts` does not exist.

- [ ] **Step 4: Checkpoint**

Record in the work log: "Task 1 test added; catalog implementation pending."

---

### Task 2: Extend Minion Types and Add Catalog Mapper

**Files:**

- Modify: `src/domain/types/Minion.ts`
- Create: `src/domain/data/minionMappers.ts`
- Create: `src/domain/data/minionCatalog.ts`
- Test: `src/domain/engine/__tests__/minionCatalog.test.ts`

- [ ] **Step 1: Extend minion types**

Modify `src/domain/types/Minion.ts` so the core exported types include these values:

```ts
export type Keyword =
  | "TAUNT"
  | "DIVINE_SHIELD"
  | "POISONOUS"
  | "VENOMOUS"
  | "REBORN"
  | "DEATHRATTLE"
  | "BATTLECRY"
  | "WINDFURY"
  | "CLEAVE"
  | "MAGNETIC"
  | "AVENGE"
  | "START_OF_COMBAT"
  | "END_OF_TURN"
  | "RALLY"
  | "SPELLCRAFT"
  | "TRIGGER"
  | "BLOOD_GEM"
  | "DISCOVER"
  | "REFRESH"
  | "PASS";

export type Tribe =
  | "BEAST"
  | "MURLOC"
  | "MECH"
  | "DEMON"
  | "DRAGON"
  | "PIRATE"
  | "ELEMENTAL"
  | "QUILBOAR"
  | "UNDEAD"
  | "NAGA"
  | "ALL"
  | "NONE";

export type PoolSource = "POOL" | "COPY" | "DISCOVER" | "SUMMON" | "DEBUG";

export interface GoldenMinionDefinition {
  cardId: string;
  dbfId: number;
  baseAttack: number;
  baseHealth: number;
  keywords: Keyword[];
  text?: string;
}
```

Update `MinionDefinition` with:

```ts
cardId: string;
dbfId: number;
inPool: 0 | 1;
poolCount: number;
golden?: GoldenMinionDefinition;
imagePath?: string;
```

Update `MinionInstance` with:

```ts
cardId: string;
poolSource: PoolSource;
poolCopiesHeld: number;
text?: string;
```

- [ ] **Step 2: Create Chinese mapper**

Create `src/domain/data/minionMappers.ts`:

```ts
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
  tribes: string[];
  keywords: string[];
  text?: string;
  goldenDbfId?: number;
  golden?: RawGoldenMinion;
}

const tribeMap: Record<string, Tribe> = {
  野兽: "BEAST",
  鱼人: "MURLOC",
  机械: "MECH",
  恶魔: "DEMON",
  龙: "DRAGON",
  海盗: "PIRATE",
  元素: "ELEMENTAL",
  野猪人: "QUILBOAR",
  亡灵: "UNDEAD",
  纳迦: "NAGA",
  全部种族: "ALL",
  中立: "NONE"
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
  传递: "PASS"
};

export function mapTribes(raw: string[]): Tribe[] {
  const mapped = raw.map((tribe) => tribeMap[tribe] ?? "NONE");
  return mapped.length ? mapped : ["NONE"];
}

export function mapKeywords(raw: string[] = []): Keyword[] {
  return Array.from(new Set(raw.map((keyword) => keywordMap[keyword]).filter(Boolean)));
}

export function toMinionDefinition(raw: RawBattlegroundsMinion): MinionDefinition {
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
    inPool: 1,
    poolCount: 12,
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
```

- [ ] **Step 3: Create catalog**

Create `src/domain/data/minionCatalog.ts`:

```ts
import rawPayload from "../../data/battlegroundsMinions.json";
import type { MinionDefinition } from "../types/Minion";
import { toMinionDefinition, type RawBattlegroundsMinion } from "./minionMappers";

interface RawPayload {
  count: number;
  minions: RawBattlegroundsMinion[];
}

const payload = rawPayload as RawPayload;

export const allMinions: MinionDefinition[] = payload.minions.map(toMinionDefinition);

export const minionById = new Map(allMinions.map((minion) => [minion.id, minion]));
export const minionByCardId = new Map(allMinions.map((minion) => [minion.cardId, minion]));

export function getMinionDefinition(id: string): MinionDefinition {
  const definition = minionById.get(id);
  if (!definition) throw new Error(`随从定义不存在：${id}`);
  return definition;
}

export function getMinionsForTier(tier: number): MinionDefinition[] {
  return allMinions.filter((minion) => minion.inPool === 1 && minion.tavernTier <= tier);
}
```

- [ ] **Step 4: Run catalog tests**

Run:

```powershell
npm run test -- src/domain/engine/__tests__/minionCatalog.test.ts
```

Expected: PASS.

- [ ] **Step 5: Run TypeScript build**

Run:

```powershell
npm run build
```

Expected: PASS.

- [ ] **Step 6: Checkpoint**

Record: "Real minion catalog loads 279 minions with mapped tribes, keywords, pool fields, and golden metadata."

---

### Task 3: Add Tavern Rules and Deterministic RNG

**Files:**

- Create: `src/domain/engine/rng.ts`
- Create: `src/domain/engine/tavernRules.ts`
- Test: `src/domain/engine/__tests__/tavernRules.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/domain/engine/__tests__/tavernRules.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { createSeededRng } from "../rng";
import { getMaxGoldForRound, getShopSize, getUpgradeCost, MAX_TAVERN_TIER } from "../tavernRules";

describe("tavern rules", () => {
  it("supports tavern tiers up to 7", () => {
    expect(MAX_TAVERN_TIER).toBe(7);
    expect(getShopSize(1)).toBe(3);
    expect(getShopSize(7)).toBe(6);
  });

  it("starts at 3 max gold and stops growing at 10", () => {
    expect(getMaxGoldForRound(1)).toBe(3);
    expect(getMaxGoldForRound(2)).toBe(4);
    expect(getMaxGoldForRound(8)).toBe(10);
    expect(getMaxGoldForRound(12)).toBe(10);
  });

  it("has configured upgrade costs for 1 through 6", () => {
    expect(getUpgradeCost(1)).toBe(5);
    expect(getUpgradeCost(6)).toBe(11);
    expect(() => getUpgradeCost(7)).toThrow("酒馆等级已满");
  });

  it("creates deterministic random values", () => {
    const a = createSeededRng(123);
    const b = createSeededRng(123);
    expect([a.nextInt(100), a.nextInt(100), a.nextInt(100)]).toEqual([b.nextInt(100), b.nextInt(100), b.nextInt(100)]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```powershell
npm run test -- src/domain/engine/__tests__/tavernRules.test.ts
```

Expected: FAIL because files do not exist.

- [ ] **Step 3: Implement RNG**

Create `src/domain/engine/rng.ts`:

```ts
export interface Rng {
  next(): number;
  nextInt(maxExclusive: number): number;
  pick<T>(items: T[]): T;
}

export function createSeededRng(seed: number): Rng {
  let state = seed >>> 0;
  const next = () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
  return {
    next,
    nextInt(maxExclusive: number) {
      if (maxExclusive <= 0) throw new Error("随机上限必须大于 0");
      return Math.floor(next() * maxExclusive);
    },
    pick<T>(items: T[]) {
      if (!items.length) throw new Error("无法从空列表中随机选择");
      return items[this.nextInt(items.length)];
    }
  };
}
```

- [ ] **Step 4: Implement tavern rules**

Create `src/domain/engine/tavernRules.ts`:

```ts
export const MIN_TAVERN_TIER = 1;
export const MAX_TAVERN_TIER = 7;

const SHOP_SIZE_BY_TIER: Record<number, number> = {
  1: 3,
  2: 4,
  3: 4,
  4: 5,
  5: 5,
  6: 6,
  7: 6
};

const UPGRADE_COST_BY_TIER: Record<number, number> = {
  1: 5,
  2: 7,
  3: 8,
  4: 9,
  5: 10,
  6: 11
};

export function getShopSize(tier: number): number {
  return SHOP_SIZE_BY_TIER[tier] ?? SHOP_SIZE_BY_TIER[1];
}

export function getUpgradeCost(tier: number): number {
  const cost = UPGRADE_COST_BY_TIER[tier];
  if (cost === undefined) throw new Error("酒馆等级已满");
  return cost;
}

export function getMaxGoldForRound(round: number): number {
  return Math.min(10, 2 + Math.max(1, round));
}

export function decrementUpgradeCost(cost: number): number {
  return Math.max(0, cost - 1);
}
```

- [ ] **Step 5: Run tests**

Run:

```powershell
npm run test -- src/domain/engine/__tests__/tavernRules.test.ts
```

Expected: PASS.

- [ ] **Step 6: Checkpoint**

Record: "Tavern constants and deterministic RNG implemented."

---

### Task 4: Implement Minion Pool Ledger

**Files:**

- Create: `src/domain/engine/MinionPool.ts`
- Test: `src/domain/engine/__tests__/minionPool.test.ts`

- [ ] **Step 1: Write failing pool tests**

Create `src/domain/engine/__tests__/minionPool.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { allMinions } from "../../data/minionCatalog";
import { createMinionPool } from "../MinionPool";
import { createSeededRng } from "../rng";

describe("minion pool", () => {
  it("initializes each in-pool minion with 12 copies", () => {
    const pool = createMinionPool(allMinions);
    const first = allMinions.find((minion) => minion.inPool === 1)!;
    expect(pool.remaining(first.id)).toBe(12);
  });

  it("does not offer out-of-tier minions", () => {
    const pool = createMinionPool(allMinions);
    const shop = pool.drawShop(1, 10, createSeededRng(1));
    expect(shop.every((minion) => minion.tavernTier <= 1)).toBe(true);
  });

  it("occupies and returns pool copies", () => {
    const pool = createMinionPool(allMinions);
    const first = allMinions.find((minion) => minion.inPool === 1)!;
    pool.occupy(first.id, 2);
    expect(pool.remaining(first.id)).toBe(10);
    pool.release(first.id, 1);
    expect(pool.remaining(first.id)).toBe(11);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```powershell
npm run test -- src/domain/engine/__tests__/minionPool.test.ts
```

Expected: FAIL because `MinionPool.ts` does not exist.

- [ ] **Step 3: Implement pool ledger**

Create `src/domain/engine/MinionPool.ts`:

```ts
import type { MinionDefinition } from "../types/Minion";
import type { Rng } from "./rng";

export interface MinionPool {
  remaining(definitionId: string): number;
  occupy(definitionId: string, copies?: number): void;
  release(definitionId: string, copies?: number): void;
  drawShop(tier: number, size: number, rng: Rng): MinionDefinition[];
  snapshot(): Record<string, number>;
}

export function createMinionPool(definitions: MinionDefinition[], initial?: Record<string, number>): MinionPool {
  const byId = new Map(definitions.map((definition) => [definition.id, definition]));
  const counts: Record<string, number> = {};
  for (const definition of definitions) {
    if (definition.inPool === 1) counts[definition.id] = initial?.[definition.id] ?? definition.poolCount;
  }

  function remaining(definitionId: string): number {
    return counts[definitionId] ?? 0;
  }

  function occupy(definitionId: string, copies = 1): void {
    const current = remaining(definitionId);
    if (current < copies) throw new Error(`卡池数量不足：${definitionId}`);
    counts[definitionId] = current - copies;
  }

  function release(definitionId: string, copies = 1): void {
    const definition = byId.get(definitionId);
    if (!definition || definition.inPool !== 1) return;
    counts[definitionId] = Math.min(definition.poolCount, remaining(definitionId) + copies);
  }

  function drawShop(tier: number, size: number, rng: Rng): MinionDefinition[] {
    const result: MinionDefinition[] = [];
    for (let index = 0; index < size; index += 1) {
      const candidates = definitions.filter((definition) => definition.inPool === 1 && definition.tavernTier <= tier && remaining(definition.id) > 0);
      if (!candidates.length) break;
      const picked = rng.pick(candidates);
      occupy(picked.id);
      result.push(picked);
    }
    return result;
  }

  return {
    remaining,
    occupy,
    release,
    drawShop,
    snapshot: () => ({ ...counts })
  };
}
```

- [ ] **Step 4: Run pool tests**

Run:

```powershell
npm run test -- src/domain/engine/__tests__/minionPool.test.ts
```

Expected: PASS.

- [ ] **Step 5: Checkpoint**

Record: "Pool ledger supports 12-copy availability, occupation, release, and tiered shop draws."

---

### Task 5: Refactor MatchEngine Tavern Flow

**Files:**

- Modify: `src/ports/GameRuntimePort.ts`
- Modify: `src/domain/types/Tavern.ts`
- Modify: `src/domain/types/Match.ts`
- Modify: `src/domain/engine/sampleData.ts`
- Modify: `src/domain/engine/MatchEngine.ts`
- Modify: `src/adapters/local/LocalConfigAdapter.ts`
- Test: `src/domain/engine/__tests__/matchEngine.tavern.test.ts`

- [ ] **Step 1: Write failing tavern tests**

Create `src/domain/engine/__tests__/matchEngine.tavern.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { MatchEngine } from "../MatchEngine";

describe("MatchEngine tavern flow", () => {
  it("creates a match with real tier-1 minions and 3 gold", () => {
    const state = MatchEngine.createMatch(42);
    expect(state.player.tavern.tier).toBe(1);
    expect(state.player.tavern.gold).toBe(3);
    expect(state.player.tavern.maxGold).toBe(3);
    expect(state.player.tavern.shop).toHaveLength(3);
    expect(state.player.tavern.shop.every((minion) => minion.tavernTier <= 1)).toBe(true);
  });

  it("rerolls using the current tier and deducts gold", () => {
    const state = MatchEngine.createMatch(42);
    const next = MatchEngine.rerollShop(state);
    expect(next.player.tavern.gold).toBe(2);
    expect(next.player.tavern.shop).toHaveLength(3);
    expect(next.player.tavern.shop.every((minion) => minion.tavernTier <= 1)).toBe(true);
  });

  it("supports debug gold without changing max gold unless requested", () => {
    const state = MatchEngine.createMatch(42);
    const next = MatchEngine.debugAddGold(state, 5, false);
    expect(next.player.tavern.gold).toBe(8);
    expect(next.player.tavern.maxGold).toBe(3);
  });

  it("advances turns with max gold growth capped at 10", () => {
    let state = MatchEngine.createMatch(42);
    for (let i = 0; i < 10; i += 1) state = MatchEngine.nextTurn(state);
    expect(state.player.tavern.maxGold).toBe(10);
    expect(state.player.tavern.gold).toBe(10);
  });

  it("does not upgrade past tier 7", () => {
    let state = MatchEngine.createMatch(42);
    for (let tier = 1; tier < 7; tier += 1) {
      state = { ...state, player: { ...state.player, tavern: { ...state.player.tavern, gold: 99 } } };
      state = MatchEngine.upgradeTavern(state);
    }
    expect(state.player.tavern.tier).toBe(7);
    expect(() => MatchEngine.upgradeTavern(state)).toThrow("酒馆等级已满");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```powershell
npm run test -- src/domain/engine/__tests__/matchEngine.tavern.test.ts
```

Expected: FAIL because `MatchEngine` still uses demo data and lacks `nextTurn` / `debugAddGold`.

- [ ] **Step 3: Extend action types**

Modify `src/ports/GameRuntimePort.ts` so `GameAction` includes:

```ts
| { type: "NEXT_TURN" }
| { type: "DEBUG_ADD_GOLD"; payload: { amount: number; increaseMax?: boolean } }
| { type: "CHOOSE_DISCOVER"; payload: { optionIndex: number } }
```

- [ ] **Step 4: Extend tavern state**

Modify `src/domain/types/Tavern.ts`:

```ts
export interface TavernState {
  tier: number;
  gold: number;
  maxGold: number;
  upgradeCost: number;
  frozen: boolean;
  shop: MinionInstance[];
  hand: MinionInstance[];
  pool: Record<string, number>;
  searchPlan: SearchPlanState;
  recruitLog: RecruitLogEntry[];
}
```

- [ ] **Step 5: Replace sample data helper with catalog-backed createMinion**

Modify `src/domain/engine/sampleData.ts`:

```ts
import { allMinions, getMinionDefinition } from "../data/minionCatalog";
import type { MinionDefinition, MinionInstance, PoolSource } from "../types/Minion";

export const sampleMinions: MinionDefinition[] = allMinions;

export function createMinion(definitionId: string, owner: "player" | "opponent", suffix: string, options?: { golden?: boolean; poolSource?: PoolSource; poolCopiesHeld?: number }): MinionInstance {
  const definition = getMinionDefinition(definitionId);
  const golden = options?.golden && definition.golden;
  return {
    instanceId: `${owner}-${definition.id}-${suffix}`,
    definitionId: definition.id,
    cardId: golden ? definition.golden!.cardId : definition.cardId,
    name: definition.name,
    attack: golden ? definition.golden!.baseAttack : definition.baseAttack,
    health: golden ? definition.golden!.baseHealth : definition.baseHealth,
    maxHealth: golden ? definition.golden!.baseHealth : definition.baseHealth,
    tavernTier: definition.tavernTier,
    tribes: definition.tribes,
    keywords: golden ? definition.golden!.keywords : definition.keywords,
    text: golden ? definition.golden!.text : definition.text,
    golden: Boolean(golden),
    owner,
    enchantments: [],
    counters: {},
    canAttack: true,
    attacksThisCombat: 0,
    poolSource: options?.poolSource ?? "POOL",
    poolCopiesHeld: options?.poolCopiesHeld ?? 1
  };
}
```

- [ ] **Step 6: Refactor MatchEngine around pool snapshots**

In `MatchEngine.ts`, replace demo initialization with:

```ts
const pool = createMinionPool(allMinions);
const rng = createSeededRng(seed);
const shopDefinitions = pool.drawShop(1, getShopSize(1), rng);
const shop = shopDefinitions.map((definition, index) => createMinion(definition.id, "player", `shop-${index}`, { poolSource: "POOL", poolCopiesHeld: 1 }));
```

Store `pool.snapshot()` into `tavern.pool`.

Update `rerollShop` to rebuild a `MinionPool` from `tavern.pool`, draw `getShopSize(tavern.tier)`, and save the new snapshot.

Update `buyMinion` so it does not release the bought minion to pool.

Update `sellMinion` so it releases `target.poolCopiesHeld` if `target.poolCopiesHeld > 0`.

Add:

```ts
static nextTurn(state: LocalMatchState): LocalMatchState
static debugAddGold(state: LocalMatchState, amount: number, increaseMax = false): LocalMatchState
```

- [ ] **Step 7: Update LocalConfigAdapter**

Modify `src/adapters/local/LocalConfigAdapter.ts`:

```ts
import { allMinions } from "../../domain/data/minionCatalog";
import type { ConfigPort, TrainerConfig } from "../../ports/ConfigPort";

export class LocalConfigAdapter implements ConfigPort {
  async loadConfig(version = "battlegrounds-current"): Promise<TrainerConfig> {
    return {
      version,
      minions: allMinions
    };
  }
}
```

- [ ] **Step 8: Run tavern tests**

Run:

```powershell
npm run test -- src/domain/engine/__tests__/matchEngine.tavern.test.ts
```

Expected: PASS.

- [ ] **Step 9: Run all tests and build**

Run:

```powershell
npm run test
npm run build
```

Expected: PASS.

- [ ] **Step 10: Checkpoint**

Record: "MatchEngine uses real minions, tiered shop draws, 1-7 upgrades, max gold growth, pool snapshots, and debug gold."

---

### Task 6: Add Triple and Golden Minion Logic

**Files:**

- Create: `src/domain/engine/TripleEngine.ts`
- Modify: `src/domain/types/Match.ts`
- Modify: `src/domain/engine/MatchEngine.ts`
- Test: `src/domain/engine/__tests__/tripleEngine.test.ts`

- [ ] **Step 1: Write failing triple tests**

Create `src/domain/engine/__tests__/tripleEngine.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { allMinions } from "../../data/minionCatalog";
import { createMinion } from "../sampleData";
import { resolveTriple } from "../TripleEngine";

describe("TripleEngine", () => {
  it("combines three non-golden copies into one golden copy", () => {
    const definition = allMinions.find((minion) => minion.golden)!;
    const copies = [
      createMinion(definition.id, "player", "a", { poolCopiesHeld: 1 }),
      createMinion(definition.id, "player", "b", { poolCopiesHeld: 1 }),
      createMinion(definition.id, "player", "c", { poolCopiesHeld: 1 })
    ];
    const result = resolveTriple(copies, definition.id, "player");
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
    const result = resolveTriple(copies, definition.id, "player");
    expect(result.golden.poolCopiesHeld).toBe(1);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```powershell
npm run test -- src/domain/engine/__tests__/tripleEngine.test.ts
```

Expected: FAIL because `TripleEngine.ts` does not exist.

- [ ] **Step 3: Implement TripleEngine**

Create `src/domain/engine/TripleEngine.ts`:

```ts
import type { BoardSide, MinionInstance } from "../types/Minion";
import { createMinion } from "./sampleData";

export interface TripleResult {
  remaining: MinionInstance[];
  golden: MinionInstance;
}

export function findTripleCandidate(items: MinionInstance[]): string | undefined {
  const counts = new Map<string, number>();
  for (const item of items) {
    if (item.golden) continue;
    counts.set(item.definitionId, (counts.get(item.definitionId) ?? 0) + 1);
  }
  return Array.from(counts.entries()).find(([, count]) => count >= 3)?.[0];
}

export function resolveTriple(items: MinionInstance[], definitionId: string, owner: BoardSide): TripleResult {
  const materials: MinionInstance[] = [];
  const remaining: MinionInstance[] = [];
  for (const item of items) {
    if (item.definitionId === definitionId && !item.golden && materials.length < 3) materials.push(item);
    else remaining.push(item);
  }
  if (materials.length < 3) throw new Error("三连材料不足");
  const poolCopiesHeld = materials.reduce((sum, item) => sum + item.poolCopiesHeld, 0);
  const golden = createMinion(definitionId, owner, `golden-${Date.now()}`, {
    golden: true,
    poolSource: poolCopiesHeld > 0 ? "POOL" : "COPY",
    poolCopiesHeld
  });
  return { remaining, golden };
}
```

- [ ] **Step 4: Integrate into MatchEngine**

After buy/play operations, combine hand + board for player and call `findTripleCandidate`. If found, resolve the triple and place the golden minion in hand.

Implementation rule:

- Prefer putting the golden minion into hand.
- If hand is full, put it on board if there is space.
- If both are full, leave materials unchanged and log a warning.

- [ ] **Step 5: Run tests**

Run:

```powershell
npm run test -- src/domain/engine/__tests__/tripleEngine.test.ts src/domain/engine/__tests__/matchEngine.tavern.test.ts
```

Expected: PASS.

- [ ] **Step 6: Checkpoint**

Record: "Triples produce golden minions and preserve pool copy accounting."

---

### Task 7: Add Effect System Scaffold

**Files:**

- Create: `src/domain/engine/EffectSystem.ts`
- Modify: `src/domain/engine/MatchEngine.ts`

- [ ] **Step 1: Create EffectSystem**

Create `src/domain/engine/EffectSystem.ts`:

```ts
import type { LocalMatchState } from "../types/Match";
import type { MinionInstance } from "../types/Minion";
import type { Rng } from "./rng";

export type GameEventType =
  | "ON_BUY"
  | "ON_SELL"
  | "ON_PLAY"
  | "BATTLECRY"
  | "DEATHRATTLE"
  | "START_OF_COMBAT"
  | "END_OF_TURN"
  | "START_OF_TURN"
  | "ON_REROLL"
  | "ON_SUMMON"
  | "ON_DAMAGE"
  | "ON_MINION_DIED";

export interface GameEvent {
  type: GameEventType;
  source?: MinionInstance;
  target?: MinionInstance;
}

export interface EffectContext {
  state: LocalMatchState;
  source?: MinionInstance;
  target?: MinionInstance;
  event: GameEvent;
  rng: Rng;
}

export type EffectHandler = (context: EffectContext) => LocalMatchState;

const effectRegistry: Record<string, EffectHandler> = {};

export function registerEffect(effectId: string, handler: EffectHandler): void {
  effectRegistry[effectId] = handler;
}

export function runEffects(context: EffectContext): LocalMatchState {
  const effectIds = context.source?.definitionId ? [context.source.definitionId] : [];
  return effectIds.reduce((state, effectId) => {
    const handler = effectRegistry[effectId];
    return handler ? handler({ ...context, state }) : state;
  }, context.state);
}
```

- [ ] **Step 2: Wire event calls into MatchEngine**

Call `runEffects` at the end of:

- buy -> `ON_BUY`
- sell -> `ON_SELL`
- play -> `ON_PLAY`
- play with battlecry -> `BATTLECRY`
- reroll -> `ON_REROLL`
- next turn -> `START_OF_TURN` and `END_OF_TURN`

- [ ] **Step 3: Run build**

Run:

```powershell
npm run build
```

Expected: PASS.

- [ ] **Step 4: Checkpoint**

Record: "Effect registry exists and core game actions dispatch events without breaking unimplemented effects."

---

### Task 8: Replace Combat Placeholder with Basic CombatEngine

**Files:**

- Create: `src/domain/engine/CombatEngine.ts`
- Modify: `src/domain/engine/MatchEngine.ts`
- Test: `src/domain/engine/__tests__/combatEngine.test.ts`

- [ ] **Step 1: Write failing combat tests**

Create `src/domain/engine/__tests__/combatEngine.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import type { MinionInstance } from "../../types/Minion";
import { simulateBasicCombat } from "../CombatEngine";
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
  });

  it("stops with a safety limit", () => {
    const a = withStats(createMinion("bg35_801", "player", "a"), 0, 10);
    const b = withStats(createMinion("bg35_801", "opponent", "b"), 0, 10);
    const result = simulateBasicCombat([a], [b], 1, 10);
    expect(result.safetyStopped).toBe(true);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```powershell
npm run test -- src/domain/engine/__tests__/combatEngine.test.ts
```

Expected: FAIL because `CombatEngine.ts` does not exist.

- [ ] **Step 3: Implement minimal CombatEngine**

Create `src/domain/engine/CombatEngine.ts` with:

```ts
import type { CombatLogEntry, CombatOutput } from "../types/Combat";
import type { MinionInstance } from "../types/Minion";
import { createSeededRng } from "./rng";

function isAlive(minion: MinionInstance): boolean {
  return minion.health > 0;
}

function chooseDefender(defenders: MinionInstance[], seed: number): MinionInstance {
  const taunts = defenders.filter((minion) => minion.keywords.includes("TAUNT"));
  const candidates = taunts.length ? taunts : defenders;
  return candidates[createSeededRng(seed).nextInt(candidates.length)];
}

export function simulateBasicCombat(playerBoard: MinionInstance[], opponentBoard: MinionInstance[], seed: number, safetyLimit = 200): CombatOutput {
  let player = playerBoard.map((minion) => ({ ...minion }));
  let opponent = opponentBoard.map((minion) => ({ ...minion }));
  const log: CombatLogEntry[] = [];
  let attackerSide: "player" | "opponent" = player.length >= opponent.length ? "player" : "opponent";
  let steps = 0;

  while (player.some(isAlive) && opponent.some(isAlive) && steps < safetyLimit) {
    steps += 1;
    const attackers = attackerSide === "player" ? player : opponent;
    const defenders = attackerSide === "player" ? opponent : player;
    const attacker = attackers.find(isAlive);
    if (!attacker) break;
    const defender = chooseDefender(defenders.filter(isAlive), seed + steps);
    defender.health -= attacker.attack;
    attacker.health -= defender.attack;
    log.push({
      seq: steps,
      title: "攻击",
      detail: `${attacker.instanceId} 攻击 ${defender.instanceId}`,
      actorId: attacker.instanceId,
      targetId: defender.instanceId,
      severity: "normal"
    });
    player = player.filter(isAlive);
    opponent = opponent.filter(isAlive);
    attackerSide = attackerSide === "player" ? "opponent" : "player";
  }

  const winner = player.length === opponent.length ? "draw" : player.length > opponent.length ? "player" : "opponent";
  return {
    winner,
    finalPlayerBoard: player,
    finalOpponentBoard: opponent,
    log,
    steps,
    safetyStopped: steps >= safetyLimit
  };
}
```

- [ ] **Step 4: Integrate MatchEngine.simulateCombat**

Replace the power-comparison placeholder in `MatchEngine.simulateCombat` with:

```ts
return simulateBasicCombat(state.player.board, state.opponent.board, state.seed + state.round);
```

- [ ] **Step 5: Run combat tests and build**

Run:

```powershell
npm run test -- src/domain/engine/__tests__/combatEngine.test.ts
npm run build
```

Expected: PASS.

- [ ] **Step 6: Checkpoint**

Record: "Combat placeholder replaced with basic deterministic attack loop."

---

### Task 9: Fix UI Text and Wire New Actions

**Files:**

- Modify: `src/ui/viewModels/MinionViewModel.ts`
- Modify: `src/ui/viewModels/TavernViewModel.ts`
- Modify: `src/ui/components/Tavern/TavernControls.tsx`
- Modify: `src/ui/components/Tavern/ShopPanel.tsx`
- Modify: `src/ui/components/MinionCard/MinionCard.tsx`
- Modify: `src/store/useGameStore.ts`

- [ ] **Step 1: Fix keyword labels**

In `MinionViewModel.ts`, replace mojibake labels with:

```ts
const keywordLabels: Record<string, string> = {
  TAUNT: "嘲讽",
  DIVINE_SHIELD: "圣盾",
  POISONOUS: "剧毒",
  VENOMOUS: "烈毒",
  REBORN: "复生",
  DEATHRATTLE: "亡语",
  BATTLECRY: "战吼",
  WINDFURY: "风怒",
  CLEAVE: "顺劈",
  MAGNETIC: "磁力",
  AVENGE: "复仇",
  START_OF_COMBAT: "战斗开始时",
  END_OF_TURN: "回合结束时",
  RALLY: "进击",
  SPELLCRAFT: "塑造法术",
  TRIGGER: "触发效果",
  BLOOD_GEM: "鲜血宝石",
  DISCOVER: "发现",
  REFRESH: "刷新",
  PASS: "传递"
};
```

Set tier display to:

```ts
tavernTierText: `${minion.tavernTier} 本`
```

- [ ] **Step 2: Fix tavern and shop Chinese text**

Replace UI mojibake in `TavernControls.tsx` and `ShopPanel.tsx`:

```tsx
<IconButton icon={<RefreshCw size={16} />} label="刷新" ... />
<button className="buy-button" onClick={() => onBuy(index)}>购买 3</button>
<header className="dock-header">商店</header>
<EmptyState text="商店为空" />
```

Use `MAX_TAVERN_TIER` instead of `6` for upgrade disabling.

- [ ] **Step 3: Add next turn and debug gold to store**

In `useGameStore.ts`, expose:

```ts
nextTurn: () => Promise<void>;
debugAddGold: (amount: number, increaseMax?: boolean) => Promise<void>;
```

Apply actions:

```ts
{ type: "NEXT_TURN" }
{ type: "DEBUG_ADD_GOLD", payload: { amount, increaseMax } }
```

- [ ] **Step 4: Build**

Run:

```powershell
npm run build
```

Expected: PASS and UI text source contains normal Chinese strings.

- [ ] **Step 5: Checkpoint**

Record: "UI shows normal Chinese text, real minion data, max tier 7, and debug gold action."

---

### Task 10: Final Verification and Implementation Guide

**Files:**

- Create: `docs/implementation/battlegrounds-engine-guide.md`

- [ ] **Step 1: Run all tests**

Run:

```powershell
npm run test
```

Expected: PASS.

- [ ] **Step 2: Run production build**

Run:

```powershell
npm run build
```

Expected: PASS.

- [ ] **Step 3: Write implementation guide**

Create `docs/implementation/battlegrounds-engine-guide.md` with these sections:

```md
# 酒馆战棋引擎实现说明

## 随从数据如何进入项目

说明 `src/data/battlegroundsMinions.json`、`minionMappers.ts`、`minionCatalog.ts` 的关系。

## 版本换卡如何调整

说明 `inPool` 使用 0/1 控制是否进入卡池，`poolCount` 控制初始数量。

## 升本和金币如何调整

说明 `tavernRules.ts` 中的 `MAX_TAVERN_TIER`、`SHOP_SIZE_BY_TIER`、`UPGRADE_COST_BY_TIER`、`getMaxGoldForRound`。

## 卡池数量如何工作

说明 `MinionPool.ts`、`poolCopiesHeld`、买入占用、出售归还、复制来源不计池。

## 三连和金色逻辑在哪里

说明 `TripleEngine.ts` 的检测和合成过程。

## 新增随从效果怎么做

说明在 `EffectSystem.ts` 注册 handler 的步骤。

## 基础战斗流程

说明 `CombatEngine.ts` 的攻击、目标选择、安全步数。

## 已实现与未实现

列出当前已实现：真实数据、刷新、升本、卡池、金币、三连、基础战斗。
列出仍为文本展示：大多数复杂随从效果、完整官方池、英雄、法术、任务、饰品。
```

- [ ] **Step 4: Run final build again**

Run:

```powershell
npm run build
```

Expected: PASS.

- [ ] **Step 5: Final checkpoint**

Record: "All planned implementation slices pass tests and build. Explain key modules to user."

---

## Plan Self-Review

Spec coverage:

- Full minion data: Task 1 and Task 2.
- `inPool` / `poolCount`: Task 2 and Task 4.
- 12-copy pool, sell return, copy exclusion: Task 4, Task 5, Task 6.
- Gold starts at 3, grows to 10, debug gold: Task 3, Task 5, Task 9.
- 1-7 tavern tiers and upgrade logic: Task 3 and Task 5.
- Triples and golden minions: Task 6.
- Event effect scaffold: Task 7.
- Basic combat: Task 8.
- Chinese UI and max tier UI: Task 9.
- Final explanation for future adjustment: Task 10.

Known deliberate limitation:

- The plan creates the effect system scaffold and basic combat keywords, but does not implement all 279 unique text effects in this first implementation pass. This matches the design document's risk section and keeps the work testable.

Placeholder scan:

- No placeholder markers or unspecified "write tests" steps are intended.
