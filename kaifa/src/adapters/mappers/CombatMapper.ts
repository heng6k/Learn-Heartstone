import type { CombatOutputDto } from "../../api/dto/CombatDto";
import type { CombatOutput } from "../../domain/types/Combat";

export const CombatMapper = {
  fromDto(dto: CombatOutputDto): CombatOutput {
    return {
      winner: dto.winner,
      finalPlayerBoard: [],
      finalOpponentBoard: [],
      log: [],
      steps: dto.steps,
      safetyStopped: dto.safetyStopped
    };
  }
};
