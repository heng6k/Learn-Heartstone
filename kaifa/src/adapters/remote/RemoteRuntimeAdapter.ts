import type { ApplyActionResponseDto } from "../../api/dto/MatchDto";
import type { ApiClient } from "../../api/ApiClient";
import { MatchMapper } from "../mappers/MatchMapper";
import type { CombatOutput } from "../../domain/types/Combat";
import type { LocalMatchState } from "../../domain/types/Match";
import type { GameAction, GameRuntimePort } from "../../ports/GameRuntimePort";

export class RemoteRuntimeAdapter implements GameRuntimePort {
  constructor(private readonly api: ApiClient) {}

  async createMatch(seed?: number): Promise<LocalMatchState> {
    const response = await this.api.post<ApplyActionResponseDto>("/trainer/matches", {
      mode: "TAVERN_PRACTICE",
      seed,
      configVersion: "demo-v1"
    });
    return MatchMapper.fromMatchDto(response.match);
  }

  async applyAction(state: LocalMatchState, action: GameAction): Promise<LocalMatchState> {
    const request = MatchMapper.toActionRequestDto(state, action);
    const response = await this.api.post<ApplyActionResponseDto>("/trainer/matches/actions", request);
    return MatchMapper.fromMatchDto(response.match);
  }

  async simulateCombat(_state: LocalMatchState): Promise<CombatOutput> {
    throw new Error("RemoteRuntimeAdapter.simulateCombat 尚未启用");
  }
}
