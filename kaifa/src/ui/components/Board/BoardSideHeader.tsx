interface BoardSideHeaderProps {
  title: string;
  health: number;
  armor: number;
  count: number;
}

export function BoardSideHeader({ title, health, armor, count }: BoardSideHeaderProps) {
  return (
    <header className="board-header">
      <div>
        <h2>{title}</h2>
        <span>{count}/7 随从</span>
      </div>
      <div className="board-health">
        <span>生命 {health}</span>
        <span>护甲 {armor}</span>
      </div>
    </header>
  );
}
