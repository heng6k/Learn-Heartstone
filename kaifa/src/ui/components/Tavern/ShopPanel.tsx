import type { ShopSlot } from "../../../domain/types/Tavern";
import { toMinionViewModel } from "../../viewModels/MinionViewModel";
import { EmptyState } from "../common/EmptyState";
import { MinionCard } from "../MinionCard/MinionCard";

interface ShopPanelProps {
  minions: ShopSlot[];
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
            <div className="shop-card" key={minion?.instanceId ?? `empty-shop-${index}`}>
              {minion ? (
                <>
                  <MinionCard minion={toMinionViewModel(minion, selectedId)} compact onSelect={onSelect} onEdit={onEdit} />
                  <button className="buy-button" onClick={() => onBuy(index)}>
                    购买 3
                  </button>
                </>
              ) : (
                <div className="empty-shop-slot">已购买</div>
              )}
            </div>
          ))
        ) : (
          <EmptyState text="商店为空" />
        )}
      </div>
    </section>
  );
}
