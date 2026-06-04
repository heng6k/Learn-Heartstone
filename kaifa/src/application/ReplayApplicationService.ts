import type { CombatLogEntry } from "../domain/types/Combat";

export class ReplayApplicationService {
  getEntry(log: CombatLogEntry[], index: number): CombatLogEntry | undefined {
    return log[Math.max(0, Math.min(index, log.length - 1))];
  }
}
