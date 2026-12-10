'use client';

import { useId } from 'react';

interface NumberStepperProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** 输入框下方的说明文字 */
  hint?: string;
}

/** 带 −/+ 按钮的数字输入框，输入值会被限制在 [min, max] 内 */
export function NumberStepper({
  label,
  value,
  onChange,
  min = Number.MIN_SAFE_INTEGER,
  max = Number.MAX_SAFE_INTEGER,
  step = 1,
  hint,
}: NumberStepperProps) {
  const id = useId();
  const clamp = (next: number) => Math.min(max, Math.max(min, next));

  return (
    <div className="min-w-0 space-y-2">
      <label htmlFor={id} className="block text-sm font-medium text-neutral-700 break-words">
        {label}
      </label>
      <div className="inline-flex max-w-full items-center rounded-lg border border-neutral-200 bg-white">
        <button
          type="button"
          onClick={() => onChange(clamp(value - step))}
          disabled={value <= min}
          className="px-3 py-2 text-neutral-600 hover:bg-neutral-50 disabled:opacity-40"
          aria-label="−"
        >
          −
        </button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={min === Number.MIN_SAFE_INTEGER ? undefined : min}
          max={max === Number.MAX_SAFE_INTEGER ? undefined : max}
          step={step}
          value={Number.isFinite(value) ? value : ''}
          onChange={(event) => {
            const next = Number(event.target.value);
            if (event.target.value !== '' && Number.isFinite(next)) onChange(clamp(next));
          }}
          className="w-20 sm:w-24 border-x border-neutral-200 py-2 text-center outline-none focus:bg-primary-50"
        />
        <button
          type="button"
          onClick={() => onChange(clamp(value + step))}
          disabled={value >= max}
          className="px-3 py-2 text-neutral-600 hover:bg-neutral-50 disabled:opacity-40"
          aria-label="+"
        >
          +
        </button>
      </div>
      {hint && <p className="text-sm text-neutral-500 break-words">{hint}</p>}
    </div>
  );
}
