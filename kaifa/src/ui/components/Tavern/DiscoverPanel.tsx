import type { DiscoverState } from "../../../domain/types/Tavern";
import { toMinionViewModel } from "../../viewModels/MinionViewModel";
import { MinionCard } from "../MinionCard/MinionCard";

interface DiscoverPanelProps {
  discover?: DiscoverState;
  selectedId?: string;
  onChoose: (index: number) => void;
  onSelect: (id: string) => void;
  onEdit: (id: string) => void;
}

export function DiscoverPanel({ discover, selectedId, onChoose, onSelect, onEdit }: DiscoverPanelProps) {
  if (!discover) return null;

  return (
    <section className="dock-panel discover-panel">
      <header className="dock-header">三连奖励：发现 {discover.rewardTier} 级随从</header>
      <div className="card-row">
        {discover.options.map((minion, index) => (
          <div className="shop-card" key={minion.instanceId}>
            <MinionCard minion={toMinionViewModel(minion, selectedId)} compact onSelect={onSelect} onEdit={onEdit} />
            <button className="buy-button" onClick={() => onChoose(index)}>
              选择
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
