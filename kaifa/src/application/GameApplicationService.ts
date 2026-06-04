import type { GameAction, GameRuntimePort } from "../ports/GameRuntimePort";
import type { SavePort } from "../ports/SavePort";
import type { LocalMatchState } from "../domain/types/Match";

export class GameApplicationService {
  constructor(
    private readonly runtime: GameRuntimePort,
    private readonly savePort: SavePort
  ) {}

  async createNewMatch(seed?: number): Promise<LocalMatchState> {
    const next = await this.runtime.createMatch(seed);
    await this.savePort.saveAuto(next);
    return next;
  }

  async loadOrCreateMatch(): Promise<LocalMatchState> {
    const saved = await this.savePort.loadAuto();
    if (saved?.match) return saved.match;
    return this.createNewMatch();
  }

  async applyAction(state: LocalMatchState, action: GameAction): Promise<LocalMatchState> {
    const next = await this.runtime.applyAction(state, action);
    await this.savePort.saveAuto(next);
    return next;
  }
}
