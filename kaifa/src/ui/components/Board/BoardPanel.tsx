import { BoardSideHeader } from "./BoardSideHeader";
import { BoardSlot } from "./BoardSlot";
import type { BoardSide } from "../../../domain/types/Minion";
import type { BoardSlotViewModel } from "../../viewModels/BoardViewModel";

interface BoardPanelProps {
  side: BoardSide;
  title: string;
  health: number;
  armor: number;
  slots: BoardSlotViewModel[];
  onSelect: (id: string) => void;
  onEdit: (id: string) => void;
}

export function BoardPanel({ side, title, health, armor, slots, onSelect, onEdit }: BoardPanelProps) {
  const count = slots.filter((slot) => slot.minion).length;
  return (
    <section className={`board-panel board-${side}`}>
      <BoardSideHeader title={title} health={health} armor={armor} count={count} />
      <div className="board-grid">
        {slots.map((slot) => (
          <BoardSlot key={slot.index} slot={slot} onSelect={onSelect} onEdit={onEdit} />
        ))}
      </div>
    </section>
  );
}
