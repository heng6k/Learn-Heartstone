import { RotateCcw, Save, Swords } from "lucide-react";
import { useGameStore } from "../../store/useGameStore";
import { IconButton } from "../components/common/IconButton";
import { SegmentedControl } from "../components/common/SegmentedControl";

export function TopToolbar() {
  const match = useGameStore((state) => state.match);
  const loading = useGameStore((state) => state.loading);
  const error = useGameStore((state) => state.error);
  const createNewMatch = useGameStore((state) => state.createNewMatch);
  const setSeed = useGameStore((state) => state.setSeed);
  const simulateCombat = useGameStore((state) => state.simulateCombat);

  return (
    <header className="top-toolbar">
      <div className="brand-block">
        <strong>酒馆战棋教学训练器</strong>
        <span>UI 底层适配版</span>
      </div>
      <SegmentedControl
        value="tavern"
        options={[
          { value: "tavern", label: "酒馆练习" },
          { value: "combat", label: "战斗沙盒" },
          { value: "scenario", label: "教学局面" }
        ]}
        onChange={() => undefined}
      />
      <label className="seed-input">
        seed
        <input value={match.seed} onChange={(event) => setSeed(Number(event.target.value))} />
      </label>
      <div className="toolbar-spacer" />
      {error ? <div className="toolbar-error">{error}</div> : null}
      <IconButton icon={<RotateCcw size={16} />} label="新局面" disabled={loading} onClick={createNewMatch} />
      <IconButton icon={<Save size={16} />} label="已自动保存" disabled />
      <IconButton icon={<Swords size={16} />} label="模拟战斗" disabled={loading} onClick={simulateCombat} />
    </header>
  );
}
