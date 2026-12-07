'use client';

import { useTranslations } from 'next-intl';
import { LEVEL_FILTERS, type LevelFilter } from './ideas';

interface LevelPickerProps {
  value: LevelFilter;
  onChange: (value: LevelFilter) => void;
}

/** 难度单选（题目区和 30 天挑战共用） */
export function LevelPicker({ value, onChange }: LevelPickerProps) {
  const t = useTranslations('tools.drawingGenerator.ui');

  return (
    <fieldset className="space-y-2">
      <legend className="block text-sm font-medium text-neutral-700">{t('levelLabel')}</legend>
      <div className="flex flex-wrap gap-2">
        {LEVEL_FILTERS.map((level) => {
          const isActive = level === value;
          return (
            <button
              key={level}
              type="button"
              aria-pressed={isActive}
              onClick={() => onChange(level)}
              className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${
                isActive
                  ? 'bg-primary-600 border-primary-600 text-white'
                  : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
              }`}
            >
              {t(`levels.${level}`)}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
