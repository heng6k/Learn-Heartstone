import type { GameAction } from "../../ports/GameRuntimePort";
import { allMinions } from "../data/minionCatalog";
import type { CombatOutput } from "../types/Combat";
import type { LocalMatchState } from "../types/Match";
import type { BoardSide, MinionInstance } from "../types/Minion";
import type { DiscoverState, ShopSlot } from "../types/Tavern";
import { simulateBasicCombat } from "./CombatEngine";
import { type GameEventType, runEffects } from "./EffectSystem";
import { createMinionPool } from "./MinionPool";
import { createSeededRng } from "./rng";
import { createMinion } from "./sampleData";
import {
  decrementUpgradeCost,
  getMaxGoldForRound,
  getShopSize,
  getUpgradeCost,
  MAX_TAVERN_TIER
} from "./tavernRules";
import { findTripleCandidate } from "./TripleEngine";

const BOARD_LIMIT = 7;
const HAND_LIMIT = 10;
const BUY_COST = 3;
const REROLL_COST = 1;
const SELL_VALUE = 1;

function addRecruitLog(
  state: LocalMatchState,
  message: string,
  type: LocalMatchState["player"]["tavern"]["recruitLog"][number]["type"],
  goldBefore: number,
  goldAfter: number
): LocalMatchState {
  const nextSeq = state.player.tavern.recruitLog.length + 1;
  return {
    ...state,
    player: {
      ...state.player,
      tavern: {
        ...state.player.tavern,
        recruitLog: [...state.player.tavern.recruitLog, { seq: nextSeq, round: state.round, type, message, goldBefore, goldAfter }]
      }
    }
  };
}

function moveItem<T>(items: T[], from: number, to: number): T[] {
  const next = [...items];
  const [item] = next.splice(from, 1);
  if (!item) return items;
  next.splice(to, 0, item);
  return next;
}

function cloneForOwner(minion: MinionInstance, owner: BoardSide, suffix: string): MinionInstance {
  return { ...minion, owner, instanceId: `${owner}-${minion.definitionId}-${suffix}` };
}

function createShopFromPool(
  poolSnapshot: Record<string, number> | undefined,
  tier: number,
  size: number,
  seed: number,
  suffix: string
): { shop: ShopSlot[]; pool: Record<string, number> } {
  const pool = createMinionPool(allMinions, poolSnapshot);
  const definitions = pool.drawShop(tier, size, createSeededRng(seed));
  return {
    shop: definitions.map((definition, index) =>
      createMinion(definition.id, "player", `${suffix}-${index}`, { poolSource: "POOL", poolCopiesHeld: 1 })
    ),
    pool: pool.snapshot()
  };
}

function releaseShopToPool(state: LocalMatchState): Record<string, number> {
  const pool = createMinionPool(allMinions, state.player.tavern.pool);
  for (const minion of state.player.tavern.shop) {
    if (!minion) continue;
    if (minion.poolCopiesHeld > 0) pool.release(minion.definitionId, minion.poolCopiesHeld);
  }
  return pool.snapshot();
}

function releaseMinionToPool(state: LocalMatchState, minion: MinionInstance): Record<string, number> {
  const pool = createMinionPool(allMinions, state.player.tavern.pool);
  if (minion.poolCopiesHeld > 0) pool.release(minion.definitionId, minion.poolCopiesHeld);
  return pool.snapshot();
}

function runGameEvent(state: LocalMatchState, type: GameEventType, source?: MinionInstance): LocalMatchState {
  return runEffects({
    state,
    source,
    event: { type, source },
    rng: createSeededRng(state.seed + state.round * 4099 + state.player.tavern.recruitLog.length)
  });
}

function createTripleDiscover(state: LocalMatchState, suffix: string): DiscoverState {
  const rewardTier = Math.min(MAX_TAVERN_TIER, state.player.tavern.tier + 1);
  const exactTier = allMinions.filter((definition) => definition.inPool === 1 && definition.tavernTier === rewardTier);
  const candidates = exactTier.length >= 3 ? exactTier : allMinions.filter((definition) => definition.inPool === 1 && definition.tavernTier <= rewardTier);
  const rng = createSeededRng(state.seed + state.round * 7919 + state.player.tavern.recruitLog.length);
  const remaining = [...candidates];
  const options: MinionInstance[] = [];

  while (options.length < 3 && remaining.length > 0) {
    const index = rng.nextInt(remaining.length);
    const [definition] = remaining.splice(index, 1);
    options.push(createMinion(definition.id, "player", `discover-${suffix}-${options.length}`, { poolSource: "DISCOVER", poolCopiesHeld: 0 }));
  }

  return { source: "TRIPLE", rewardTier, options };
}

function resolvePlayerTriples(state: LocalMatchState): LocalMatchState {
  const candidate = findTripleCandidate([...state.player.tavern.hand, ...state.player.board]);
  if (!candidate) return state;

  const materials: MinionInstance[] = [];
  const nextHand: MinionInstance[] = [];
  const nextBoard: MinionInstance[] = [];
  const takeMaterial = (minion: MinionInstance) =>
    minion.definitionId === candidate && !minion.golden && materials.length < 3;

  for (const minion of state.player.tavern.hand) {
    if (takeMaterial(minion)) materials.push(minion);
    else nextHand.push(minion);
  }

  for (const minion of state.player.board) {
    if (takeMaterial(minion)) materials.push(minion);
    else nextBoard.push(minion);
  }

  if (materials.length < 3) return state;

  const poolCopiesHeld = materials.reduce((sum, minion) => sum + minion.poolCopiesHeld, 0);
  const golden = createMinion(candidate, "player", `triple-${state.round}-${state.player.tavern.recruitLog.length + 1}`, {
    golden: true,
    poolSource: poolCopiesHeld > 0 ? "POOL" : "COPY",
    poolCopiesHeld
  });

  let next: LocalMatchState;
  if (nextHand.length < HAND_LIMIT) {
    next = {
      ...state,
      player: {
        ...state.player,
        board: nextBoard,
        tavern: {
          ...state.player.tavern,
          hand: [...nextHand, golden],
          discover: createTripleDiscover(state, `${state.round}-${state.player.tavern.recruitLog.length + 1}`)
        }
      }
    };
  } else if (nextBoard.length < BOARD_LIMIT) {
    next = {
      ...state,
      player: {
        ...state.player,
        board: [...nextBoard, golden],
        tavern: {
          ...state.player.tavern,
          hand: nextHand,
          discover: createTripleDiscover(state, `${state.round}-${state.player.tavern.recruitLog.length + 1}`)
        }
      }
    };
  } else {
    return state;
  }

  return addRecruitLog(next, `三连合成 ${golden.name}`, "TRIPLE", state.player.tavern.gold, state.player.tavern.gold);
}

export class MatchEngine {
  static createMatch(seed = 12345): LocalMatchState {
    const initial = createShopFromPool(undefined, 1, getShopSize(1), seed, "shop-1");

    return {
      mode: "TAVERN_PRACTICE",
      phase: "TAVERN",
      round: 1,
      seed,
      player: {
        health: 30,
        armor: 0,
        tavern: {
          tier: 1,
          gold: getMaxGoldForRound(1),
          maxGold: getMaxGoldForRound(1),
          upgradeCost: getUpgradeCost(1),
          frozen: false,
          shop: initial.shop,
          hand: [],
          pool: initial.pool,
          searchPlan: {
            targets: [],
            goldSpentOnRerollThisTurn: 0,
            hitsThisTurn: []
          },
          recruitLog: []
        },
        board: []
      },
      opponent: {
        name: "训练对手",
        health: 30,
        armor: 0,
        tavernTier: 1,
        editable: true,
        board: []
      },
      recruitHints: [{ type: "CAN_HIT", message: "当前商店有可购买随从，可先补齐战场。", severity: "info" }],
      combatLog: []
    };
  }

  static applyAction(state: LocalMatchState, action: GameAction): LocalMatchState {
    switch (action.type) {
      case "BUY_MINION":
        return this.buyMinion(state, action.payload.shopIndex);
      case "SELL_MINION":
        return this.sellMinion(state, action.payload.instanceId);
      case "REROLL_SHOP":
        return this.rerollShop(state);
      case "FREEZE_SHOP":
        return this.freezeShop(state, action.payload.frozen);
      case "UPGRADE_TAVERN":
        return this.upgradeTavern(state);
      case "MOVE_MINION":
        return this.moveMinion(state, action.payload.side, action.payload.from, action.payload.to);
      case "UPDATE_MINION":
        return this.updateMinion(state, action.payload.instanceId, action.payload.patch);
      case "PLAY_MINION":
        return this.playMinion(state, action.payload.handIndex);
      case "CHOOSE_DISCOVER":
        return this.chooseDiscover(state, action.payload.optionIndex);
      case "NEXT_TURN":
        return this.nextTurn(state);
      case "DEBUG_ADD_GOLD":
        return this.debugAddGold(state, action.payload.amount, action.payload.increaseMax);
      case "SIMULATE_COMBAT": {
        const result = this.simulateCombat(state);
        return { ...state, phase: "RESULT", combatLog: result.log, lastResult: result };
      }
      default:
        return state;
    }
  }

  static buyMinion(state: LocalMatchState, shopIndex: number): LocalMatchState {
    const tavern = state.player.tavern;
    const target = tavern.shop[shopIndex];
    if (!target) throw new Error("目标商店槽位不存在");
    if (tavern.gold < BUY_COST) throw new Error("金币不足");
    if (tavern.hand.length >= HAND_LIMIT) throw new Error("手牌已满");

    const goldBefore = tavern.gold;
    const nextShop = [...tavern.shop];
    nextShop[shopIndex] = null;
    const next: LocalMatchState = {
      ...state,
      player: {
        ...state.player,
        tavern: {
          ...tavern,
          gold: tavern.gold - BUY_COST,
          shop: nextShop,
          hand: [...tavern.hand, target]
        }
      }
    };
    const logged = addRecruitLog(next, `购买 ${target.name}`, "BUY", goldBefore, goldBefore - BUY_COST);
    return resolvePlayerTriples(runGameEvent(logged, "ON_BUY", target));
  }

  static sellMinion(state: LocalMatchState, instanceId: string): LocalMatchState {
    const target = state.player.board.find((item) => item.instanceId === instanceId);
    if (!target) throw new Error("要出售的随从不在玩家战场");

    const goldBefore = state.player.tavern.gold;
    const goldAfter = Math.min(state.player.tavern.maxGold, goldBefore + SELL_VALUE);
    const nextPool = releaseMinionToPool(state, target);
    const next: LocalMatchState = {
      ...state,
      player: {
        ...state.player,
        board: state.player.board.filter((item) => item.instanceId !== instanceId),
        tavern: {
          ...state.player.tavern,
          gold: goldAfter,
          pool: nextPool
        }
      }
    };
    const logged = addRecruitLog(next, `出售 ${target.name}`, "SELL", goldBefore, goldAfter);
    return runGameEvent(logged, "ON_SELL", target);
  }

  static chooseDiscover(state: LocalMatchState, optionIndex: number): LocalMatchState {
    const discover = state.player.tavern.discover;
    if (!discover) throw new Error("当前没有可选择的发现奖励");
    const option = discover.options[optionIndex];
    if (!option) throw new Error("发现奖励选项不存在");
    if (state.player.tavern.hand.length >= HAND_LIMIT) throw new Error("手牌已满，无法领取发现奖励");

    const next: LocalMatchState = {
      ...state,
      player: {
        ...state.player,
        tavern: {
          ...state.player.tavern,
          hand: [...state.player.tavern.hand, option],
          discover: undefined
        }
      }
    };
    return addRecruitLog(next, `发现 ${option.name}`, "DISCOVER", state.player.tavern.gold, state.player.tavern.gold);
  }

  static rerollShop(state: LocalMatchState): LocalMatchState {
    const tavern = state.player.tavern;
    if (tavern.gold < REROLL_COST) throw new Error("金币不足，无法刷新");

    const goldBefore = tavern.gold;
    const releasedPool = releaseShopToPool(state);
    const drawn = createShopFromPool(
      releasedPool,
      tavern.tier,
      getShopSize(tavern.tier),
      state.seed + state.round * 101 + goldBefore,
      `reroll-${state.round}-${goldBefore}`
    );
    const next: LocalMatchState = {
      ...state,
      player: {
        ...state.player,
        tavern: {
          ...tavern,
          gold: goldBefore - REROLL_COST,
          shop: drawn.shop,
          pool: drawn.pool,
          frozen: false,
          searchPlan: {
            ...tavern.searchPlan,
            goldSpentOnRerollThisTurn: tavern.searchPlan.goldSpentOnRerollThisTurn + REROLL_COST
          }
        }
      }
    };
    const logged = addRecruitLog(next, "刷新酒馆", "REROLL", goldBefore, goldBefore - REROLL_COST);
    return runGameEvent(logged, "ON_REROLL");
  }

  static freezeShop(state: LocalMatchState, frozen: boolean): LocalMatchState {
    return {
      ...state,
      player: {
        ...state.player,
        tavern: {
          ...state.player.tavern,
          frozen
        }
      }
    };
  }

  static upgradeTavern(state: LocalMatchState): LocalMatchState {
    const tavern = state.player.tavern;
    if (tavern.tier >= MAX_TAVERN_TIER) throw new Error("酒馆等级已满");
    if (tavern.gold < tavern.upgradeCost) throw new Error("金币不足，无法升级");

    const goldBefore = tavern.gold;
    const nextTier = tavern.tier + 1;
    const nextUpgradeCost = nextTier >= MAX_TAVERN_TIER ? 0 : getUpgradeCost(nextTier);
    const next: LocalMatchState = {
      ...state,
      player: {
        ...state.player,
        tavern: {
          ...tavern,
          tier: nextTier,
          gold: goldBefore - tavern.upgradeCost,
          upgradeCost: nextUpgradeCost
        }
      }
    };
    return addRecruitLog(next, `升级到 ${nextTier} 本`, "LEVEL_UP", goldBefore, goldBefore - tavern.upgradeCost);
  }

  static nextTurn(state: LocalMatchState): LocalMatchState {
    const nextRound = state.round + 1;
    const maxGold = getMaxGoldForRound(nextRound);
    const tavern = state.player.tavern;
    const nextUpgradeCost = decrementUpgradeCost(tavern.upgradeCost);
    const shopState = tavern.frozen
      ? { shop: tavern.shop, pool: tavern.pool }
      : createShopFromPool(
          releaseShopToPool(state),
          tavern.tier,
          getShopSize(tavern.tier),
          state.seed + nextRound * 997,
          `turn-${nextRound}`
        );

    const afterEndOfTurn = runGameEvent(state, "END_OF_TURN");
    const next: LocalMatchState = {
      ...afterEndOfTurn,
      round: nextRound,
      phase: "TAVERN",
      player: {
        ...afterEndOfTurn.player,
        tavern: {
          ...tavern,
          gold: maxGold,
          maxGold,
          upgradeCost: nextUpgradeCost,
          frozen: false,
          shop: shopState.shop,
          pool: shopState.pool,
          searchPlan: {
            ...tavern.searchPlan,
            goldSpentOnRerollThisTurn: 0,
            hitsThisTurn: []
          }
        }
      },
      combatLog: [],
      lastResult: undefined
    };
    const logged = addRecruitLog(next, `第 ${nextRound} 回合开始`, "TURN_START", tavern.gold, maxGold);
    return runGameEvent(logged, "START_OF_TURN");
  }

  static debugAddGold(state: LocalMatchState, amount: number, increaseMax = false): LocalMatchState {
    const goldBefore = state.player.tavern.gold;
    const nextGold = Math.max(0, goldBefore + amount);
    return {
      ...state,
      player: {
        ...state.player,
        tavern: {
          ...state.player.tavern,
          gold: nextGold,
          maxGold: increaseMax ? Math.max(0, state.player.tavern.maxGold + amount) : state.player.tavern.maxGold
        }
      }
    };
  }

  static moveMinion(state: LocalMatchState, side: BoardSide, from: number, to: number): LocalMatchState {
    if (side === "player") {
      return { ...state, player: { ...state.player, board: moveItem(state.player.board, from, to) } };
    }
    return { ...state, opponent: { ...state.opponent, board: moveItem(state.opponent.board, from, to) } };
  }

  static updateMinion(state: LocalMatchState, instanceId: string, patch: Partial<MinionInstance>): LocalMatchState {
    const update = (items: MinionInstance[]) => items.map((item) => (item.instanceId === instanceId ? { ...item, ...patch } : item));
    const updateShop = (items: ShopSlot[]) => items.map((item) => (item?.instanceId === instanceId ? { ...item, ...patch } : item));
    return {
      ...state,
      player: {
        ...state.player,
        board: update(state.player.board),
        tavern: { ...state.player.tavern, hand: update(state.player.tavern.hand), shop: updateShop(state.player.tavern.shop) }
      },
      opponent: { ...state.opponent, board: update(state.opponent.board) }
    };
  }

  static playMinion(state: LocalMatchState, handIndex: number): LocalMatchState {
    const hand = state.player.tavern.hand;
    const target = hand[handIndex];
    if (!target) throw new Error("目标手牌不存在");
    if (state.player.board.length >= BOARD_LIMIT) throw new Error("战场已满");

    const nextHand = [...hand];
    nextHand.splice(handIndex, 1);
    const played = cloneForOwner(target, "player", `play-${state.round}-${handIndex}`);
    const next: LocalMatchState = {
      ...state,
      player: {
        ...state.player,
        board: [...state.player.board, played],
        tavern: { ...state.player.tavern, hand: nextHand }
      }
    };
    const logged = addRecruitLog(next, `打出 ${target.name}`, "PLAY", state.player.tavern.gold, state.player.tavern.gold);
    const afterPlay = runGameEvent(logged, "ON_PLAY", played);
    const afterBattlecry = played.keywords.includes("BATTLECRY") ? runGameEvent(afterPlay, "BATTLECRY", played) : afterPlay;
    return resolvePlayerTriples(afterBattlecry);
  }

  static simulateCombat(state: LocalMatchState): CombatOutput {
    const combatState = runGameEvent(state, "START_OF_COMBAT");
    return simulateBasicCombat(combatState.player.board, combatState.opponent.board, combatState.seed + combatState.round);
  }
}
