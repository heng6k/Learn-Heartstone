import type { Keyword } from "../../../domain/types/Minion";

const keywordOptions: Array<{ value: Keyword; label: string }> = [
  { value: "TAUNT", label: "嘲讽" },
  { value: "DIVINE_SHIELD", label: "圣盾" },
  { value: "POISONOUS", label: "剧毒" },
  { value: "REBORN", label: "复生" },
  { value: "DEATHRATTLE", label: "亡语" }
];

interface KeywordPickerProps {
  value: Keyword[];
  onChange: (value: Keyword[]) => void;
}

export function KeywordPicker({ value, onChange }: KeywordPickerProps) {
  return (
    <div className="picker-grid">
      {keywordOptions.map((option) => (
        <label key={option.value} className="checkbox-pill">
          <input
            type="checkbox"
            checked={value.includes(option.value)}
            onChange={(event) => {
              onChange(event.target.checked ? [...value, option.value] : value.filter((item) => item !== option.value));
            }}
          />
          <span>{option.label}</span>
        </label>
      ))}
    </div>
  );
}
