import type { SearchHint } from "../../../domain/types/Match";

interface SearchPlanPanelProps {
  hints: SearchHint[];
}

export function SearchPlanPanel({ hints }: SearchPlanPanelProps) {
  return (
    <section className="inspector-section">
      <h3>准备阶段提示</h3>
      <div className="hint-list">
        {hints.map((hint, index) => (
          <div className={`hint hint-${hint.severity}`} key={`${hint.type}-${index}`}>
            {hint.message}
          </div>
        ))}
      </div>
    </section>
  );
}
