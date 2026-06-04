interface MinionStatsProps {
  attack: string;
  health: string;
  damaged: boolean;
}

export function MinionStats({ attack, health, damaged }: MinionStatsProps) {
  return (
    <div className="minion-stats">
      <span className="stat attack">{attack}</span>
      <span className={`stat health ${damaged ? "is-damaged" : ""}`}>{health}</span>
    </div>
  );
}
