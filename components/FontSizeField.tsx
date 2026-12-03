import { useId, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { clamp, TEXT_SIZE } from '../chart';

export default function FontSizeField({ label = '字号', value, fallback, onChange, onAutomatic, mixed = false,
  min = TEXT_SIZE.min, max = TEXT_SIZE.max }: {
  label?: string; value?: number; fallback: number; onChange: (size: number) => void;
  onAutomatic?: () => void; mixed?: boolean; min?: number; max?: number;
}) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const effective = clamp(Math.round(value ?? fallback), min, max);

  function step(amount: number) {
    setDraft(null);
    const next = clamp(effective + amount, min, max);
    if (mixed || next !== effective) onChange(next);
  }

  return <div className="font-size-field">
    <label htmlFor={id}>{label}</label>
    <div className="font-size-input">
      <input id={id} type="number" min={min} max={max} step={1} value={draft ?? (mixed ? '' : value ?? '')}
        placeholder={mixed ? '混合' : String(effective)}
        onChange={event => {
          const input = event.currentTarget;
          setDraft(input.value);
          const size = input.valueAsNumber;
          if (Number.isInteger(size) && size >= min && size <= max && (mixed || size !== value)) onChange(size);
        }}
        onBlur={event => {
          const input = event.currentTarget;
          if (draft === '' && !input.validity.badInput) onAutomatic?.();
          if (draft && Number.isFinite(input.valueAsNumber)) {
            const size = clamp(Math.round(input.valueAsNumber), min, max);
            if (mixed || size !== value) onChange(size);
          }
          setDraft(null);
        }} />
      <div className="font-size-buttons">
        <button type="button" title={`增大${label}`} aria-label={`增大${label}`}
          disabled={!mixed && effective >= max} onClick={() => step(1)}><ChevronUp size={13} aria-hidden="true" /></button>
        <button type="button" title={`减小${label}`} aria-label={`减小${label}`}
          disabled={!mixed && effective <= min} onClick={() => step(-1)}><ChevronDown size={13} aria-hidden="true" /></button>
      </div>
    </div>
  </div>;
}
