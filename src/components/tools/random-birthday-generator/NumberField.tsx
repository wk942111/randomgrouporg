'use client';

import { useId, useState } from 'react';

interface NumberFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}

/**
 * 紧凑的整数输入框。输入过程中允许暂时超出范围（例如输入 1985 时先出现 1），
 * 有效时立即生效，离开输入框时再限制到 [min, max]。
 */
export function NumberField({ label, value, min, max, onChange }: NumberFieldProps) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);

  const handleChange = (text: string) => {
    setDraft(text);
    const next = Number(text);
    if (text !== '' && Number.isInteger(next) && next >= min && next <= max) onChange(next);
  };

  const handleBlur = () => {
    const next = Math.round(Number(draft));
    if (draft && Number.isFinite(next)) onChange(Math.min(max, Math.max(min, next)));
    setDraft(null);
  };

  return (
    <div className="min-w-0 flex flex-col justify-end gap-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-neutral-700 break-words">
        {label}
      </label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        step={1}
        value={draft ?? value}
        onChange={(event) => handleChange(event.target.value)}
        onBlur={handleBlur}
        className="w-full min-w-0 rounded-lg border border-neutral-200 bg-white px-3 py-2 tabular-nums outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
      />
    </div>
  );
}
