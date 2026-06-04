import type { CombatLogEntry } from "../../domain/types/Combat";

export interface TimelineEntryViewModel {
  seq: number;
  title: string;
  detail: string;
  actorId?: string;
  targetId?: string;
  severity: "normal" | "good" | "warning";
}

export function toTimelineEntries(entries: CombatLogEntry[]): TimelineEntryViewModel[] {
  return entries.map((entry) => ({ ...entry }));
}
