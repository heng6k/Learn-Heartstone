import type { Tribe } from "../../../domain/types/Minion";

const tribeOptions: Array<{ value: Tribe; label: string }> = [
  { value: "NONE", label: "无" },
  { value: "BEAST", label: "野兽" },
  { value: "MECH", label: "机械" },
  { value: "MURLOC", label: "鱼人" },
  { value: "DRAGON", label: "龙" }
];

interface TribePickerProps {
  value: Tribe[];
  onChange: (value: Tribe[]) => void;
}

export function TribePicker({ value, onChange }: TribePickerProps) {
  return (
    <select className="select-input" value={value[0] ?? "NONE"} onChange={(event) => onChange([event.target.value as Tribe])}>
      {tribeOptions.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
