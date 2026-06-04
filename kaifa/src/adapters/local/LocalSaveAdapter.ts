import type { LocalMatchState, TeachingScenario } from "../../domain/types/Match";
import type { AutoSaveData, SavePort } from "../../ports/SavePort";

const AUTO_SAVE_KEY = "battleground-trainer:auto-save";
const SCENARIOS_KEY = "battleground-trainer:scenarios";
const AUTO_SAVE_VERSION = 2;

export class LocalSaveAdapter implements SavePort {
  async saveAuto(match: LocalMatchState): Promise<void> {
    const data: AutoSaveData = {
      version: AUTO_SAVE_VERSION,
      savedAt: Date.now(),
      match
    };
    localStorage.setItem(AUTO_SAVE_KEY, JSON.stringify(data));
  }

  async loadAuto(): Promise<AutoSaveData | undefined> {
    const raw = localStorage.getItem(AUTO_SAVE_KEY);
    if (!raw) return undefined;
    try {
      const parsed = JSON.parse(raw) as AutoSaveData;
      return parsed.version === AUTO_SAVE_VERSION ? parsed : undefined;
    } catch {
      return undefined;
    }
  }

  async saveScenario(scenario: TeachingScenario): Promise<void> {
    const scenarios = await this.loadScenarios();
    const next = [scenario, ...scenarios.filter((item) => item.id !== scenario.id)];
    localStorage.setItem(SCENARIOS_KEY, JSON.stringify(next));
  }

  async loadScenarios(): Promise<TeachingScenario[]> {
    const raw = localStorage.getItem(SCENARIOS_KEY);
    if (!raw) return [];
    try {
      return JSON.parse(raw) as TeachingScenario[];
    } catch {
      return [];
    }
  }
}
