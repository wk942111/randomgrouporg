'use client';

interface Option<T extends string> {
  value: T;
  label: string;
}

interface OptionToggleProps<T extends string> {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
}

/** 分段按钮式单选 */
export function OptionToggle<T extends string>({
  label,
  value,
  options,
  onChange,
}: OptionToggleProps<T>) {
  return (
    <fieldset className="min-w-0 max-w-full space-y-2">
      <legend className="block text-sm font-medium text-neutral-700 break-words">{label}</legend>
      <div className="inline-flex max-w-full flex-wrap rounded-lg border border-neutral-200 bg-neutral-50 p-1 gap-1">
        {options.map((option) => {
          const isActive = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => onChange(option.value)}
              className={`max-w-full break-words px-3 sm:px-4 py-2 text-sm rounded-md transition-colors ${
                isActive
                  ? 'bg-white text-primary-700 shadow-sm font-medium'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
