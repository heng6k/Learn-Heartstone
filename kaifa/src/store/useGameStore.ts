import { create } from "zustand";
import type { LocalMatchState } from "../domain/types/Match";
import type { MinionInstance } from "../domain/types/Minion";
import { MatchEngine } from "../domain/engine/MatchEngine";
import { gameApplicationService } from "./services";

interface GameStore {
  match: LocalMatchState;
  loading: boolean;
  error?: string;
  initialize: () => Promise<void>;
  createNewMatch: () => Promise<void>;
  setSeed: (seed: number) => Promise<void>;
  buyMinion: (shopIndex: number) => Promise<void>;
  chooseDiscover: (optionIndex: number) => Promise<void>;
  sellMinion: (instanceId: string) => Promise<void>;
  playMinion: (handIndex: number) => Promise<void>;
  rerollShop: () => Promise<void>;
  freezeShop: (frozen: boolean) => Promise<void>;
  upgradeTavern: () => Promise<void>;
  nextTurn: () => Promise<void>;
  debugAddGold: (amount: number, increaseMax?: boolean) => Promise<void>;
  moveMinion: (side: "player" | "opponent", from: number, to: number) => Promise<void>;
  updateMinion: (instanceId: string, patch: Partial<MinionInstance>) => Promise<void>;
  simulateCombat: () => Promise<void>;
  clearError: () => void;
}

async function runAction(
  set: (patch: Partial<GameStore> | ((state: GameStore) => Partial<GameStore>)) => void,
  get: () => GameStore,
  task: () => Promise<LocalMatchState>
) {
  set({ loading: true, error: undefined });
  try {
    const match = await task();
    set({ match, loading: false });
  } catch (error) {
    set({ loading: false, error: error instanceof Error ? error.message : "操作失败" });
  }
}

export const useGameStore = create<GameStore>((set, get) => ({
  match: MatchEngine.createMatch(),
  loading: false,

  initialize: async () => {
    await runAction(set, get, () => gameApplicationService.loadOrCreateMatch());
  },

  createNewMatch: async () => {
    await runAction(set, get, () => gameApplicationService.createNewMatch(Date.now() % 100000));
  },

  setSeed: async (seed: number) => {
    const next = { ...get().match, seed };
    set({ match: next });
  },

  buyMinion: async (shopIndex: number) => {
    await runAction(set, get, () => gameApplicationService.applyAction(get().match, { type: "BUY_MINION", payload: { shopIndex } }));
  },

  chooseDiscover: async (optionIndex: number) => {
    await runAction(set, get, () => gameApplicationService.applyAction(get().match, { type: "CHOOSE_DISCOVER", payload: { optionIndex } }));
  },

  sellMinion: async (instanceId: string) => {
    await runAction(set, get, () => gameApplicationService.applyAction(get().match, { type: "SELL_MINION", payload: { instanceId } }));
  },

  playMinion: async (handIndex: number) => {
    await runAction(set, get, () => gameApplicationService.applyAction(get().match, { type: "PLAY_MINION", payload: { handIndex } }));
  },

  rerollShop: async () => {
    await runAction(set, get, () => gameApplicationService.applyAction(get().match, { type: "REROLL_SHOP" }));
  },

  freezeShop: async (frozen: boolean) => {
    await runAction(set, get, () => gameApplicationService.applyAction(get().match, { type: "FREEZE_SHOP", payload: { frozen } }));
  },

  upgradeTavern: async () => {
    await runAction(set, get, () => gameApplicationService.applyAction(get().match, { type: "UPGRADE_TAVERN" }));
  },

  nextTurn: async () => {
    await runAction(set, get, () => gameApplicationService.applyAction(get().match, { type: "NEXT_TURN" }));
  },

  debugAddGold: async (amount: number, increaseMax = false) => {
    await runAction(set, get, () =>
      gameApplicationService.applyAction(get().match, { type: "DEBUG_ADD_GOLD", payload: { amount, increaseMax } })
    );
  },

  moveMinion: async (side: "player" | "opponent", from: number, to: number) => {
    await runAction(set, get, () => gameApplicationService.applyAction(get().match, { type: "MOVE_MINION", payload: { side, from, to } }));
  },

  updateMinion: async (instanceId: string, patch: Partial<MinionInstance>) => {
    await runAction(set, get, () => gameApplicationService.applyAction(get().match, { type: "UPDATE_MINION", payload: { instanceId, patch } }));
  },

  simulateCombat: async () => {
    await runAction(set, get, () => gameApplicationService.applyAction(get().match, { type: "SIMULATE_COMBAT" }));
  },

  clearError: () => set({ error: undefined })
}));
