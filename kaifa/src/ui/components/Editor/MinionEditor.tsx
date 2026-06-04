import type { MinionInstance } from "../../../domain/types/Minion";
import { EmptyState } from "../common/EmptyState";
import { KeywordPicker } from "./KeywordPicker";
import { NumberStepper } from "./NumberStepper";
import { TribePicker } from "./TribePicker";

interface MinionEditorProps {
  minion?: MinionInstance;
  onUpdate: (id: string, patch: Partial<MinionInstance>) => void;
  onSell?: (id: string) => void;
}

export function MinionEditor({ minion, onUpdate, onSell }: MinionEditorProps) {
  if (!minion) {
    return <EmptyState text="选择一个随从后编辑数值和关键词" />;
  }

  return (
    <section className="inspector-section">
      <h3>随从编辑</h3>
      <div className="editor-title">{minion.name}</div>
      <NumberStepper label="攻击" value={minion.attack} onChange={(attack) => onUpdate(minion.instanceId, { attack })} />
      <NumberStepper label="生命" value={minion.health} min={1} onChange={(health) => onUpdate(minion.instanceId, { health })} />
      <NumberStepper label="最大生命" value={minion.maxHealth} min={1} onChange={(maxHealth) => onUpdate(minion.instanceId, { maxHealth })} />
      <label className="field-label">
        种族
        <TribePicker value={minion.tribes} onChange={(tribes) => onUpdate(minion.instanceId, { tribes })} />
      </label>
      <div className="field-label">
        关键词
        <KeywordPicker value={minion.keywords} onChange={(keywords) => onUpdate(minion.instanceId, { keywords })} />
      </div>
      <label className="checkbox-line">
        <input type="checkbox" checked={minion.golden} onChange={(event) => onUpdate(minion.instanceId, { golden: event.target.checked })} />
        金色随从
      </label>
      {minion.owner === "player" && onSell ? (
        <button className="danger-button" onClick={() => onSell(minion.instanceId)}>
          出售随从
        </button>
      ) : null}
    </section>
  );
}
