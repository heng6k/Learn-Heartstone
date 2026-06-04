interface NumberStepperProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
}

export function NumberStepper({ label, value, min = 0, max = 999, onChange }: NumberStepperProps) {
  const clamp = (next: number) => Math.max(min, Math.min(max, next));
  return (
    <label className="number-stepper">
      <span>{label}</span>
      <div>
        <button onClick={() => onChange(clamp(value - 1))}>-</button>
        <input value={value} onChange={(event) => onChange(clamp(Number(event.target.value)))} />
        <button onClick={() => onChange(clamp(value + 1))}>+</button>
      </div>
    </label>
  );
}
