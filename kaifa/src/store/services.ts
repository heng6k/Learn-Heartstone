import { GameApplicationService } from "../application/GameApplicationService";
import { LocalRuntimeAdapter } from "../adapters/local/LocalRuntimeAdapter";
import { LocalSaveAdapter } from "../adapters/local/LocalSaveAdapter";

export const gameApplicationService = new GameApplicationService(
  new LocalRuntimeAdapter(),
  new LocalSaveAdapter()
);
