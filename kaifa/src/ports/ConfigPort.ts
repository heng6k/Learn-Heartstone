import type { MinionDefinition } from "../domain/types/Minion";

export interface TrainerConfig {
  version: string;
  minions: MinionDefinition[];
}

export interface ConfigPort {
  loadConfig(version?: string): Promise<TrainerConfig>;
}
