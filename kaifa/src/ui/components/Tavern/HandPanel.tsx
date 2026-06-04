import type { MinionInstance } from "../../../domain/types/Minion";
import { toMinionViewModel } from "../../viewModels/MinionViewModel";
import { EmptyState } from "../common/EmptyState";
import { MinionCard } from "../MinionCard/MinionCard";

interface HandPanelProps {
  minions: MinionInstance[];
  selectedId?: string;
  onPlay: (index: number) => void;
  onSelect: (id: string) => void;
  onEdit: (id: string) => void;
}

export function HandPanel({ minions, selectedId, onPlay, onSelect, onEdit }: HandPanelProps) {
  return (
    <section className="dock-panel">
      <header className="dock-header">手牌</header>
      <div className="card-row">
        {minions.length ? (
          minions.map((minion, index) => (
            <div className="shop-card" key={minion.instanceId}>
              <MinionCard minion={toMinionViewModel(minion, selectedId)} compact onSelect={onSelect} onEdit={onEdit} />
              <button className="buy-button" onClick={() => onPlay(index)}>
                打出
              </button>
            </div>
          ))
        ) : (
          <EmptyState text="暂无手牌" />
        )}
      </div>
    </section>
  );
}
