import type { LocalMatchState, TeachingScenario } from "../domain/types/Match";

export interface AutoSaveData {
  version: number;
  savedAt: number;
  match: LocalMatchState;
}

export interface SavePort {
  saveAuto(match: LocalMatchState): Promise<void>;
  loadAuto(): Promise<AutoSaveData | undefined>;
  saveScenario(scenario: TeachingScenario): Promise<void>;
  loadScenarios(): Promise<TeachingScenario[]>;
}
