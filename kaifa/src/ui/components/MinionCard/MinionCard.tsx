import { KeywordBadges } from "./KeywordBadges";
import { MinionStats } from "./MinionStats";
import type { MinionViewModel } from "../../viewModels/MinionViewModel";

interface MinionCardProps {
  minion: MinionViewModel;
  compact?: boolean;
  onSelect?: (id: string) => void;
  onEdit?: (id: string) => void;
}

export function MinionCard({ minion, compact, onSelect, onEdit }: MinionCardProps) {
  return (
    <button
      className={`minion-card ${minion.golden ? "is-golden" : ""} ${minion.selected ? "is-selected" : ""} ${compact ? "is-compact" : ""}`}
      onClick={() => onSelect?.(minion.instanceId)}
      onDoubleClick={() => onEdit?.(minion.instanceId)}
    >
      <div className="minion-tier">{minion.tavernTierText}</div>
      <div className="minion-name">{minion.name}</div>
      <div className="minion-tribes">{minion.tribesText}</div>
      {minion.effectText ? <div className="minion-effect">{minion.effectText}</div> : null}
      <KeywordBadges keywords={minion.keywords} />
      <MinionStats attack={minion.attackText} health={minion.healthText} damaged={minion.damaged} />
    </button>
  );
}
