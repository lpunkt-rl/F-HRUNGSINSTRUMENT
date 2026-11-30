import { scale } from "../data/instrument";
import type { PillarId } from "../types";

export function Rating({
  name,
  value,
  onChange,
  tone,
}: {
  name: string;
  value: number | undefined;
  onChange: (value: number) => void;
  tone: PillarId;
}) {
  return (
    <div className={`rating tone-${tone}`} role="radiogroup" aria-label={name}>
      {scale.map((step) => (
        <label
          key={step.value}
          className={`rating__option${value === step.value ? " is-selected" : ""}`}
          title={`${step.value} – ${step.label}`}
        >
          <input
            type="radio"
            name={name}
            value={step.value}
            checked={value === step.value}
            onChange={() => onChange(step.value)}
            aria-label={`${step.value} – ${step.label}`}
          />
          <span>{step.value}</span>
        </label>
      ))}
    </div>
  );
}
