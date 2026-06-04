import type { BoardSlotViewModel } from "../../viewModels/BoardViewModel";
import { MinionCard } from "../MinionCard/MinionCard";

interface BoardSlotProps {
  slot: BoardSlotViewModel;
  onSelect: (id: string) => void;
  onEdit: (id: string) => void;
}

export function BoardSlot({ slot, onSelect, onEdit }: BoardSlotProps) {
  return (
    <div className="board-slot">
      {slot.minion ? (
        <MinionCard minion={slot.minion} onSelect={onSelect} onEdit={onEdit} />
      ) : (
        <div className="empty-slot">槽位 {slot.index + 1}</div>
      )}
    </div>
  );
}
