import type { MatchDto } from "../../api/dto/MatchDto";
import type { LocalMatchState } from "../../domain/types/Match";
import type { GameAction } from "../../ports/GameRuntimePort";

export const MatchMapper = {
  toActionRequestDto(state: LocalMatchState, action: GameAction) {
    return {
      clientSeq: Date.now(),
      seed: state.seed,
      action
    };
  },

  fromMatchDto(_dto: MatchDto): LocalMatchState {
    throw new Error("Remote MatchDto mapper 尚未接入真实后端字段");
  }
};
