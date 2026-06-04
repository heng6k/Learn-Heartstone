export class EditorApplicationService {
  clampStat(value: number, min = 0, max = 999): number {
    return Math.max(min, Math.min(max, Number.isFinite(value) ? value : min));
  }
}
