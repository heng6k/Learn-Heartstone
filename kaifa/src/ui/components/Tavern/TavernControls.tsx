import { Coins, Plus, RefreshCw, SkipForward, Snowflake, TrendingUp } from "lucide-react";
import { IconButton } from "../common/IconButton";
import type { TavernState } from "../../../domain/types/Tavern";
import { MAX_TAVERN_TIER } from "../../../domain/engine/tavernRules";
import { toTavernViewModel } from "../../viewModels/TavernViewModel";

interface TavernControlsProps {
  tavern: TavernState;
  loading: boolean;
  onReroll: () => void;
  onFreeze: (frozen: boolean) => void;
  onUpgrade: () => void;
  onNextTurn: () => void;
  onDebugGold: () => void;
}

export function TavernControls({ tavern, loading, onReroll, onFreeze, onUpgrade, onNextTurn, onDebugGold }: TavernControlsProps) {
  const view = toTavernViewModel(tavern);
  return (
    <section className="tavern-controls">
      <div className="resource-pill">
        <Coins size={16} />
        <span>{view.goldText}</span>
      </div>
      <div className="resource-pill">{view.tierText}</div>
      <IconButton icon={<RefreshCw size={16} />} label="刷新" disabled={loading || tavern.gold < 1} onClick={onReroll} />
      <IconButton icon={<Snowflake size={16} />} label={view.frozenText} active={tavern.frozen} disabled={loading} onClick={() => onFreeze(!tavern.frozen)} />
      <IconButton icon={<TrendingUp size={16} />} label={view.upgradeText} disabled={loading || tavern.tier >= MAX_TAVERN_TIER || tavern.gold < tavern.upgradeCost} onClick={onUpgrade} />
      <IconButton icon={<SkipForward size={16} />} label="下回合" disabled={loading} onClick={onNextTurn} />
      <IconButton icon={<Plus size={16} />} label="+10 金币" disabled={loading} onClick={onDebugGold} />
    </section>
  );
}
