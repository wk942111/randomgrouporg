'use client';

import { useId } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { DICE_SIDES } from '../dice-roller/diceUtils';
import { signed } from './d20Rules';
import {
  EMPTY_FORMULA,
  MAX_FORMULA_MODIFIER,
  MAX_SIDES,
  MAX_TOTAL_DICE,
  MIN_SIDES,
  addDie,
  doubleDice,
  formatFormula,
  formulaStats,
  poolCount,
  removeDie,
  totalDice,
  type Formula,
  type ParseResult,
} from './diceFormula';
import { formatNumber } from './formatNumber';

/** 骰池为空时掷的公式 */
export const FALLBACK_FORMULA = '1d20';

interface PoolControlsProps {
  text: string;
  parsed: ParseResult;
  isRolling: boolean;
  onTextChange: (text: string) => void;
  onRoll: () => void;
  onCritical: (formula: Formula) => void;
}

/** “骰池”标签页：公式输入框与骰子按钮双向同步，以公式文本为唯一数据源 */
export function PoolControls({ text, parsed, isRolling, onTextChange, onRoll, onCritical }: PoolControlsProps) {
  const t = useTranslations('tools.dndDiceRoller.ui');
  const locale = useLocale();
  const inputId = useId();
  const hintId = useId();

  const isEmpty = text.trim() === '';
  const hasError = !isEmpty && !parsed.ok;
  // 出错时为 null，此时禁用骰子按钮，避免覆盖用户正在输入的公式
  const formula = isEmpty ? EMPTY_FORMULA : parsed.ok ? parsed.formula : null;
  const criticalFormula = !isEmpty && formula ? doubleDice(formula) : null;

  const update = (next: Formula) =>
    onTextChange(next.dice.length === 0 ? '' : formatFormula(next));

  const hint = () => {
    if (isEmpty) return t('formulaHint');
    if (!parsed.ok) {
      const { error } = parsed;
      switch (error.code) {
        case 'unexpected':
          return t('errors.unexpected', { text: error.text });
        case 'keep':
          return t('errors.keep', { text: error.text, count: error.count });
        case 'diceCount':
          return t('errors.diceCount', { max: MAX_TOTAL_DICE });
        case 'sides':
          return t('errors.sides', { min: MIN_SIDES, max: MAX_SIDES });
        case 'modifier':
          return t('errors.modifier', { max: MAX_FORMULA_MODIFIER });
        default:
          return t(`errors.${error.code}`);
      }
    }
    const stats = formulaStats(parsed.formula);
    return t('rangeLine', {
      min: stats.min,
      max: stats.max,
      average: formatNumber(locale, stats.average),
    });
  };

  const changeModifier = (delta: number) => {
    if (!formula) return;
    // 空骰池默认掷 d20，此时调整修正值等于掷 1d20 加修正值
    const base = formula.dice.length > 0 ? formula : addDie(EMPTY_FORMULA, 20);
    update({ ...base, modifier: base.modifier + delta });
  };
  const canChangeModifier = (delta: number) =>
    formula !== null && Math.abs(formula.modifier + delta) <= MAX_FORMULA_MODIFIER;

  const stepButton =
    'w-10 sm:w-12 h-10 sm:h-11 touch-manipulation text-xl text-neutral-700 hover:bg-neutral-50 disabled:opacity-40 disabled:hover:bg-transparent';

  return (
    <div className="space-y-3">
      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (!hasError) onRoll();
        }}
      >
        <div className="space-y-1">
          <label htmlFor={inputId} className="sr-only">
            {t('formulaLabel')}
          </label>
          <div className="relative" dir="ltr">
            <input
              id={inputId}
              type="text"
              value={text}
              onChange={(event) => onTextChange(event.target.value)}
              placeholder={FALLBACK_FORMULA}
              maxLength={120}
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              aria-invalid={hasError}
              aria-describedby={hintId}
              className={`input-field pr-12 font-mono text-lg ${hasError ? 'border-red-400' : ''}`}
            />
            {!isEmpty && (
              <button
                type="button"
                onClick={() => onTextChange('')}
                aria-label={t('clearPool')}
                title={t('clearPool')}
                className="absolute inset-y-0 right-0 w-12 text-2xl leading-none text-neutral-400 hover:text-red-600"
              >
                ×
              </button>
            )}
          </div>
          <p
            id={hintId}
            dir="auto"
            className={`min-h-[2.5rem] text-sm break-words ${hasError ? 'text-red-600' : 'text-neutral-500'}`}
          >
            {hint()}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 sm:gap-3">
          <button
            type="submit"
            disabled={isRolling || hasError}
            className="btn btn-primary flex-[3] min-w-[7rem] px-3 text-center leading-tight break-words hyphens-auto disabled:opacity-60"
          >
            {isRolling ? t('rolling') : t('rollButton')}
          </button>
          <button
            type="button"
            onClick={() => criticalFormula && onCritical(criticalFormula)}
            disabled={isRolling || !criticalFormula || totalDice(criticalFormula) > MAX_TOTAL_DICE}
            title={t('critHint')}
            className="btn btn-secondary flex-[2] min-w-[5.5rem] px-2 text-sm text-center leading-tight break-words hyphens-auto disabled:opacity-50"
          >
            {t('critButton')}
          </button>
        </div>
      </form>

      <div className="grid grid-cols-4 gap-1.5 sm:gap-2" dir="ltr">
        {DICE_SIDES.map((value) => {
          const sides = Number(value);
          const die = `d${value}`;
          const count = formula ? poolCount(formula, sides) : 0;
          return (
            <div
              key={value}
              className={`min-w-0 rounded-lg border overflow-hidden ${value === '100' ? 'col-span-2' : ''} ${
                count > 0 ? 'border-primary-400 bg-primary-50' : 'border-neutral-200 bg-white'
              }`}
            >
              <button
                type="button"
                onClick={() => formula && update(addDie(formula, sides))}
                disabled={!formula || totalDice(formula) >= MAX_TOTAL_DICE}
                aria-label={t('addDie', { die })}
                className={`w-full h-14 touch-manipulation text-base min-[360px]:text-lg sm:text-xl font-bold hover:bg-primary-100 disabled:opacity-50 ${
                  count > 0 ? 'text-primary-700' : 'text-neutral-800'
                }`}
              >
                {die}
              </button>
              <div className="flex items-center border-t border-neutral-200 h-9 bg-white">
                <button
                  type="button"
                  onClick={() => formula && update(removeDie(formula, sides))}
                  disabled={count === 0}
                  aria-label={t('removeDie', { die })}
                  className="flex-1 min-w-0 h-full touch-manipulation text-lg text-neutral-700 hover:bg-neutral-50 disabled:opacity-30"
                >
                  −
                </button>
                <span className="flex-1 min-w-0 text-center text-sm font-semibold tabular-nums text-neutral-700">{count}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <span className="min-w-0 text-sm font-medium text-neutral-700 break-words">{t('modifierLabel')}</span>
        <div className="inline-flex max-w-full items-center rounded-lg border border-neutral-200 bg-white shrink-0" dir="ltr">
          <button
            type="button"
            onClick={() => changeModifier(-1)}
            disabled={!canChangeModifier(-1)}
            aria-label={t('decreaseModifier')}
            className={stepButton}
          >
            −
          </button>
          <span className="w-12 sm:w-14 text-center font-semibold tabular-nums" aria-live="polite">
            {signed(formula?.modifier ?? 0)}
          </span>
          <button
            type="button"
            onClick={() => changeModifier(1)}
            disabled={!canChangeModifier(1)}
            aria-label={t('increaseModifier')}
            className={stepButton}
          >
            +
          </button>
        </div>
      </div>
      <p className="text-sm text-neutral-500">{t('critHint')}</p>
    </div>
  );
}
