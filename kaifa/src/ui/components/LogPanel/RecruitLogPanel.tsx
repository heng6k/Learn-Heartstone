import type { RecruitLogEntry } from "../../../domain/types/Tavern";
import { EmptyState } from "../common/EmptyState";

interface RecruitLogPanelProps {
  entries: RecruitLogEntry[];
}

export function RecruitLogPanel({ entries }: RecruitLogPanelProps) {
  return (
    <section className="inspector-section">
      <h3>准备阶段日志</h3>
      {entries.length ? (
        <div className="log-list">
          {entries.map((entry) => (
            <div className="log-entry" key={entry.seq}>
              <span>{entry.seq}. {entry.message}</span>
              <small>金币 {entry.goldBefore} -&gt; {entry.goldAfter}</small>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState text="购买、刷新、升级后记录操作" />
      )}
    </section>
  );
}
