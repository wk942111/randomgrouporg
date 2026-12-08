'use client';

import { useTranslations } from 'next-intl';
import { OptionToggle } from '../shared/OptionToggle';
import {
  CATEGORY_FILTERS,
  MODES,
  NAME_MAX_LENGTH,
  type CategoryFilter,
  type Mode,
  type Player,
} from './couplesQuestions';

export const ROUND_LENGTHS = [10, 20] as const;
export type RoundLength = (typeof ROUND_LENGTHS)[number];

interface RoundSetupProps {
  mode: Mode;
  names: [string, string];
  category: CategoryFilter;
  roundLength: RoundLength;
  /** 当前范围里没看过的题数与总题数 */
  newCount: number;
  totalCount: number;
  onModeChange: (mode: Mode) => void;
  onNameChange: (player: Player, name: string) => void;
  onCategoryChange: (category: CategoryFilter) => void;
  onRoundLengthChange: (length: RoundLength) => void;
  onResetSeen: () => void;
  onStart: () => void;
}

/** 开局设置：左边玩法和开始按钮，右边昵称、主题、题数（手机端排在开始按钮之后） */
export function RoundSetup({
  mode,
  names,
  category,
  roundLength,
  newCount,
  totalCount,
  onModeChange,
  onNameChange,
  onCategoryChange,
  onRoundLengthChange,
  onResetSeen,
  onStart,
}: RoundSetupProps) {
  const t = useTranslations('tools.wouldYouRatherCouples.ui');

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <div className="lg:w-1/2 min-w-0 space-y-4">
        <div role="group" aria-label={t('modeLabel')} className="space-y-2">
          {MODES.map((value) => {
            const isActive = value === mode;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={isActive}
                onClick={() => onModeChange(value)}
                className={`w-full rounded-xl border-2 px-4 py-2.5 text-start transition-colors ${
                  isActive
                    ? 'border-primary-600 bg-primary-50'
                    : 'border-neutral-200 bg-white hover:border-primary-300'
                }`}
              >
                <span
                  className={`block font-semibold ${isActive ? 'text-primary-700' : 'text-neutral-900'}`}
                >
                  {t(`modes.${value}.label`)}
                </span>
                <span className="block text-sm text-neutral-600">{t(`modes.${value}.description`)}</span>
              </button>
            );
          })}
        </div>
        <button type="button" onClick={onStart} className="btn btn-primary w-full text-lg">
          {t('startButton')}
        </button>
      </div>

      <div className="lg:w-1/2 min-w-0 space-y-6">
        {mode !== 'discuss' && (
          <fieldset className="space-y-2">
            <legend className="block text-sm font-medium text-neutral-700">{t('namesLabel')}</legend>
            <div className="grid grid-cols-2 gap-3">
              {([0, 1] as const).map((player) => (
                <input
                  key={player}
                  type="text"
                  dir="auto"
                  value={names[player]}
                  maxLength={NAME_MAX_LENGTH}
                  autoComplete="off"
                  aria-label={t(`defaultNames.${player === 0 ? 'first' : 'second'}`)}
                  placeholder={t(`defaultNames.${player === 0 ? 'first' : 'second'}`)}
                  onChange={(event) => onNameChange(player, event.target.value)}
                  className="input-field min-w-0"
                />
              ))}
            </div>
            <p className="text-sm text-neutral-500">{t('namesHint')}</p>
          </fieldset>
        )}

        <fieldset className="space-y-2">
          <legend className="block text-sm font-medium text-neutral-700">{t('categoryLabel')}</legend>
          <div className="flex flex-wrap gap-2">
            {CATEGORY_FILTERS.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={value === category}
                onClick={() => onCategoryChange(value)}
                className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${
                  value === category
                    ? 'bg-primary-600 border-primary-600 text-white'
                    : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
                }`}
              >
                {t(`categories.${value}`)}
              </button>
            ))}
          </div>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-sm text-neutral-500">
            <span>{t('newLeft', { count: newCount, total: totalCount })}</span>
            {newCount < totalCount && (
              <button
                type="button"
                onClick={onResetSeen}
                className="text-primary-600 underline underline-offset-2 hover:text-primary-700"
              >
                {t('resetSeen')}
              </button>
            )}
          </p>
        </fieldset>

        {mode !== 'discuss' && (
          <OptionToggle
            label={t('lengthLabel')}
            value={String(roundLength)}
            options={ROUND_LENGTHS.map((value) => ({ value: String(value), label: String(value) }))}
            onChange={(value) => onRoundLengthChange(value === '20' ? 20 : 10)}
          />
        )}
      </div>
    </div>
  );
}
