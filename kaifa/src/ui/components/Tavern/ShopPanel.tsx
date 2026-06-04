import type { MinionInstance } from "../../../domain/types/Minion";
import { toMinionViewModel } from "../../viewModels/MinionViewModel";
import { EmptyState } from "../common/EmptyState";
import { MinionCard } from "../MinionCard/MinionCard";

interface ShopPanelProps {
  minions: MinionInstance[];
  selectedId?: string;
  onBuy: (index: number) => void;
  onSelect: (id: string) => void;
  onEdit: (id: string) => void;
}

export function ShopPanel({ minions, selectedId, onBuy, onSelect, onEdit }: ShopPanelProps) {
  return (
    <section className="dock-panel">
      <header className="dock-header">商店</header>
      <div className="card-row">
        {minions.length ? (
          minions.map((minion, index) => (
            <div className="shop-card" key={minion.instanceId}>
              <MinionCard minion={toMinionViewModel(minion, selectedId)} compact onSelect={onSelect} onEdit={onEdit} />
              <button className="buy-button" onClick={() => onBuy(index)}>
                购买 3
              </button>
            </div>
          ))
        ) : (
          <EmptyState text="商店为空" />
        )}
      </div>
    </section>
  );
}
