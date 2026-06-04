import type { CombatLogEntry } from "../../../domain/types/Combat";
import { EmptyState } from "../common/EmptyState";

interface CombatLogPanelProps {
  entries: CombatLogEntry[];
  onSelectEntry: (index: number) => void;
}

export function CombatLogPanel({ entries, onSelectEntry }: CombatLogPanelProps) {
  return (
    <section className="inspector-section">
      <h3>战斗日志</h3>
      {entries.length ? (
        <div className="log-list">
          {entries.map((entry, index) => (
            <button className={`log-entry log-${entry.severity}`} key={entry.seq} onClick={() => onSelectEntry(index)}>
              <span>{entry.seq}. {entry.title}</span>
              <small>{entry.detail}</small>
            </button>
          ))}
        </div>
      ) : (
        <EmptyState text="模拟后显示战斗日志" />
      )}
    </section>
  );
}
