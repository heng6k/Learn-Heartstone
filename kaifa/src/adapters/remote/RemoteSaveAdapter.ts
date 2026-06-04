import type { LocalMatchState, TeachingScenario } from "../../domain/types/Match";
import type { AutoSaveData, SavePort } from "../../ports/SavePort";

export class RemoteSaveAdapter implements SavePort {
  async saveAuto(_match: LocalMatchState): Promise<void> {
    throw new Error("RemoteSaveAdapter 尚未启用");
  }

  async loadAuto(): Promise<AutoSaveData | undefined> {
    return undefined;
  }

  async saveScenario(_scenario: TeachingScenario): Promise<void> {
    throw new Error("RemoteSaveAdapter 尚未启用");
  }

  async loadScenarios(): Promise<TeachingScenario[]> {
    return [];
  }
}
