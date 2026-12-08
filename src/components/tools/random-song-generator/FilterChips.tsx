'use client';

interface FilterChipsProps<T extends string | number> {
  anyLabel: string;
  options: readonly { value: T; label: string; count?: number }[];
  /** 空数组表示不限 */
  selected: readonly T[];
  onChange: (next: T[]) => void;
}

const chipClass = (isActive: boolean) =>
  `px-3 py-1.5 text-sm rounded-full border transition-colors ${
    isActive
      ? 'bg-primary-600 border-primary-600 text-white'
      : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
  }`;

/** 可多选的筛选按钮组，第一个按钮为“不限” */
export function FilterChips<T extends string | number>({
  anyLabel,
  options,
  selected,
  onChange,
}: FilterChipsProps<T>) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        aria-pressed={selected.length === 0}
        onClick={() => onChange([])}
        className={chipClass(selected.length === 0)}
      >
        {anyLabel}
      </button>
      {options.map(({ value, label, count }) => {
        const isActive = selected.includes(value);
        return (
          <button
            key={value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(isActive ? selected.filter((item) => item !== value) : [...selected, value])}
            className={chipClass(isActive)}
          >
            {label}
            {count !== undefined && <span className="text-xs opacity-70"> ({count})</span>}
          </button>
        );
      })}
    </div>
  );
}
