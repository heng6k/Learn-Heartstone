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
