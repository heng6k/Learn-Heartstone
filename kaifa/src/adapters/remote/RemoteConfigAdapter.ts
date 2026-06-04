import type { ApiClient } from "../../api/ApiClient";
import type { ConfigDto } from "../../api/dto/ConfigDto";
import type { ConfigPort, TrainerConfig } from "../../ports/ConfigPort";

export class RemoteConfigAdapter implements ConfigPort {
  constructor(private readonly api: ApiClient) {}

  async loadConfig(version = "demo-v1"): Promise<TrainerConfig> {
    const dto = await this.api.get<ConfigDto>(`/config/battlegrounds?version=${version}`);
    return {
      version: dto.version,
      minions: []
    };
  }
}
