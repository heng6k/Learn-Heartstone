import type { MinionInstance } from "../../domain/types/Minion";
import { toMinionViewModel, type MinionViewModel } from "./MinionViewModel";

export interface BoardSlotViewModel {
  index: number;
  minion?: MinionViewModel;
}

export function toBoardSlots(minions: MinionInstance[], selectedId?: string): BoardSlotViewModel[] {
  return Array.from({ length: 7 }, (_, index) => ({
    index,
    minion: minions[index] ? toMinionViewModel(minions[index], selectedId) : undefined
  }));
}
