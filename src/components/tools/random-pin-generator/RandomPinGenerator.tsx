'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { ResultToolbar } from '../shared/ResultToolbar';
import { copyText } from '@/utils/download';
import {
  DEFAULT_PIN_OPTIONS,
  MAX_COUNT,
  MAX_LENGTH,
  MAX_UNIQUE_LENGTH,
  MIN_COUNT,
  MIN_LENGTH,
  QUICK_LENGTHS,
  analyzePinSpace,
  formatBits,
  formatCombinations,
  generatePins,
  type PinOptions,
  type PinStrengthLevel,
} from './pinLogic';

const FILE_NAME = 'random_pins';

const STRENGTH_STYLE: Record<
  PinStrengthLevel,
  { bar: string; badge: string; width: string }
> = {
  basic: {
    bar: 'bg-amber-500',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    width: 'w-1/4',
  },
  standard: {
    bar: 'bg-sky-500',
    badge: 'bg-sky-50 text-sky-800 border-sky-200',
    width: 'w-2/4',
  },
  strong: {
    bar: 'bg-accent-500',
    badge: 'bg-accent-50 text-accent-800 border-accent-200',
    width: 'w-3/4',
  },
  veryStrong: {
    bar: 'bg-primary-600',
    badge: 'bg-primary-50 text-primary-800 border-primary-200',
    width: 'w-full',
  },
};

export function RandomPinGenerator() {
  const t = useTranslations('tools.randomPinGenerator.ui');
  const locale = useLocale();
  const lengthSliderId = useId();

  // PIN 码仅保留在内存状态中，绝不写入 localStorage 或发送至网络
  const [options, setOptions] = useState<PinOptions>(DEFAULT_PIN_OPTIONS);
  const [pins, setPins] = useState<string[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const analysis = useMemo(() => analyzePinSpace(options), [options]);
  const noRepeatDisabled = options.length > MAX_UNIQUE_LENGTH;

  useEffect(() => {
    setCopiedIndex(null);
    setPins(generatePins(options));
  }, [options]);

  useEffect(
    () => () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    },
    []
  );

  const update = (patch: Partial<PinOptions>) => {
    setOptions((prev) => {
      const next = { ...prev, ...patch };
      if (next.length > MAX_UNIQUE_LENGTH && next.noRepeatedDigits) {
        next.noRepeatedDigits = false;
      }
      return next;
    });
  };

  const regenerate = () => {
    setCopiedIndex(null);
    setPins(generatePins(options));
  };

  const handleCopyOne = async (index: number) => {
    const value = pins[index];
    if (!value) return;
    const ok = await copyText(value);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    setCopiedIndex(ok ? index : null);
    copyTimerRef.current = window.setTimeout(() => setCopiedIndex(null), 1800);
  };

  const getText = () => pins.join('\n');

  const strengthStyle = STRENGTH_STYLE[analysis.strength];
  const pinFontSizeClass =
    options.length >= 10
      ? 'text-base sm:text-xl tracking-wider'
      : options.length >= 8
        ? 'text-lg sm:text-2xl tracking-[0.14em]'
        : 'text-2xl sm:text-3xl tracking-[0.18em]';

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div className="grid gap-6 lg:grid-cols-5 lg:gap-x-8">
        {/* 左侧配置区 */}
        <div className="min-w-0 space-y-5 lg:col-span-2">
          {/* PIN 长度选择（快捷预设 + 3–12 自定义滑块） */}
          <div className="min-w-0 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={lengthSliderId}
                dir="auto"
                className="text-sm font-medium text-neutral-700 break-words"
              >
                {t('lengthLabel')}
              </label>
              <span
                dir="ltr"
                className="rounded-md bg-primary-50 px-2.5 py-0.5 font-mono text-sm font-semibold tabular-nums text-primary-700"
              >
                {t('lengthBadge', { length: options.length })}
              </span>
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label={t('quickLengthsLabel')}>
              {QUICK_LENGTHS.map((preset) => {
                const isActive = options.length === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => update({ length: preset })}
                    className={`flex-1 min-w-[4.5rem] rounded-lg border px-3 py-2 text-sm font-semibold tabular-nums transition-colors ${
                      isActive
                        ? 'border-primary-600 bg-primary-600 text-white'
                        : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-primary-300 hover:text-primary-700'
                    }`}
                  >
                    {t('quickLengthOption', { length: preset })}
                  </button>
                );
              })}
            </div>

            <input
              id={lengthSliderId}
              type="range"
              min={MIN_LENGTH}
              max={MAX_LENGTH}
              value={options.length}
              onChange={(event) => update({ length: Number(event.target.value) })}
              className="h-2 w-full cursor-pointer accent-primary-600"
            />
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span dir="ltr" className="tabular-nums">{MIN_LENGTH}</span>
              <span dir="auto" className="text-neutral-500">{t('customLengthHint')}</span>
              <span dir="ltr" className="tabular-nums">{MAX_LENGTH}</span>
            </div>
          </div>

          {/* 批量生成数量（1–50） */}
          <NumberStepper
            label={t('batchCountLabel')}
            value={options.count}
            onChange={(count) => update({ count })}
            min={MIN_COUNT}
            max={MAX_COUNT}
          />

          {/* 安全过滤开关 */}
          <fieldset className="min-w-0 space-y-2.5">
            <legend dir="auto" className="text-sm font-medium text-neutral-700 break-words">
              {t('filtersLegend')}
            </legend>

            <div className="space-y-2">
              <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-neutral-200 bg-neutral-50/70 px-3 py-2.5 text-sm text-neutral-700 hover:border-primary-300 transition-colors">
                <input
                  type="checkbox"
                  checked={options.allowLeadingZero}
                  onChange={(event) => update({ allowLeadingZero: event.target.checked })}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 accent-primary-600"
                />
                <span className="min-w-0 flex-1">
                  <span dir="auto" className="block font-medium text-neutral-800 break-words">
                    {t('allowLeadingZeroLabel')}
                  </span>
                  <span dir="auto" className="block text-xs text-neutral-500 break-words">
                    {t('allowLeadingZeroHint')}
                  </span>
                </span>
              </label>

              <label
                className={`flex items-start gap-2.5 rounded-lg border px-3 py-2.5 text-sm transition-colors ${
                  noRepeatDisabled
                    ? 'cursor-not-allowed border-neutral-200/70 bg-neutral-100/70 text-neutral-400'
                    : 'cursor-pointer border-neutral-200 bg-neutral-50/70 text-neutral-700 hover:border-primary-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={options.noRepeatedDigits}
                  disabled={noRepeatDisabled}
                  onChange={(event) => update({ noRepeatedDigits: event.target.checked })}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 accent-primary-600 disabled:opacity-50"
                />
                <span className="min-w-0 flex-1">
                  <span
                    dir="auto"
                    className={`block font-medium break-words ${
                      noRepeatDisabled ? 'text-neutral-500' : 'text-neutral-800'
                    }`}
                  >
                    {t('noRepeatedDigitsLabel')}
                  </span>
                  <span dir="auto" className="block text-xs text-neutral-500 break-words">
                    {noRepeatDisabled ? t('noRepeatedDigitsLimitNote') : t('noRepeatedDigitsHint')}
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-neutral-200 bg-neutral-50/70 px-3 py-2.5 text-sm text-neutral-700 hover:border-primary-300 transition-colors">
                <input
                  type="checkbox"
                  checked={options.noSequential}
                  onChange={(event) => update({ noSequential: event.target.checked })}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 accent-primary-600"
                />
                <span className="min-w-0 flex-1">
                  <span dir="auto" className="block font-medium text-neutral-800 break-words">
                    {t('noSequentialLabel')}
                  </span>
                  <span dir="auto" className="block text-xs text-neutral-500 break-words">
                    {t('noSequentialHint')}
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-neutral-200 bg-neutral-50/70 px-3 py-2.5 text-sm text-neutral-700 hover:border-primary-300 transition-colors">
                <input
                  type="checkbox"
                  checked={options.excludeCommonWeak}
                  onChange={(event) => update({ excludeCommonWeak: event.target.checked })}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 accent-primary-600"
                />
                <span className="min-w-0 flex-1">
                  <span dir="auto" className="block font-medium text-neutral-800 break-words">
                    {t('excludeWeakLabel')}
                  </span>
                  <span dir="auto" className="block text-xs text-neutral-500 break-words">
                    {t('excludeWeakHint')}
                  </span>
                </span>
              </label>
            </div>
          </fieldset>

          {/* 刷新重新生成按钮 */}
          <button
            type="button"
            onClick={regenerate}
            className="btn btn-primary w-full"
          >
            {t('generateButton')}
          </button>
        </div>

        {/* 右侧结果与组合空间/熵分析区 */}
        <div className="min-w-0 space-y-4 lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {t('resultsTitle')}
            </h2>
            {pins.length > 0 && (
              <ResultToolbar
                getText={getText}
                fileName={FILE_NAME}
                labels={{
                  copy: t('copyAll'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                }}
              />
            )}
          </div>

          {/* 实时组合空间与信息熵面板 */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3.5 sm:p-4 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                {t('entropyMeterHeading')}
              </span>
              <span
                dir="auto"
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${strengthStyle.badge}`}
              >
                {t(`strength.${analysis.strength}`)}
              </span>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-200">
              <div
                className={`h-full rounded-full transition-all duration-300 ${strengthStyle.bar} ${strengthStyle.width}`}
              />
            </div>

            <dl className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5">
              <div className="rounded-lg border border-neutral-200/80 bg-white px-3 py-2 min-w-0">
                <dt dir="auto" className="text-xs text-neutral-500 break-words">
                  {t('combinationsLabel')}
                </dt>
                <dd
                  dir="ltr"
                  className="mt-0.5 font-mono text-base sm:text-lg font-bold text-primary-700 tabular-nums break-words"
                >
                  {formatCombinations(locale, analysis.effectiveCombinations)}
                </dd>
                <p dir="ltr" className="mt-0.5 font-mono text-[11px] text-neutral-500 tabular-nums break-words">
                  {analysis.noRepeatApplied
                    ? options.allowLeadingZero
                      ? `P(10, ${options.length})`
                      : `9 × P(9, ${options.length - 1})`
                    : options.allowLeadingZero
                      ? `10^${options.length}`
                      : `9 × 10^${options.length - 1}`}
                </p>
              </div>

              <div className="rounded-lg border border-neutral-200/80 bg-white px-3 py-2 min-w-0">
                <dt dir="auto" className="text-xs text-neutral-500 break-words">
                  {t('entropyLabel')}
                </dt>
                <dd
                  dir="ltr"
                  className="mt-0.5 font-mono text-base sm:text-lg font-bold text-neutral-900 tabular-nums"
                >
                  {t('bitsValue', { bits: formatBits(locale, analysis.entropyBits) })}
                </dd>
                <p dir="ltr" className="mt-0.5 font-mono text-[11px] text-neutral-500 tabular-nums break-words">
                  log₂(N) · {options.length} {t('digitsUnit')}
                </p>
              </div>
            </dl>
          </div>

          {/* PIN 码结果网格 / 单条大字卡 */}
          <div aria-live="polite" className="min-w-0">
            {pins.length === 0 ? (
              <div className="rounded-xl border border-dashed border-neutral-200 p-6 text-center text-sm text-neutral-500">
                <p dir="auto">{t('emptyState')}</p>
              </div>
            ) : pins.length === 1 ? (
              <button
                type="button"
                onClick={() => handleCopyOne(0)}
                aria-label={`${t('copyOne')}: ${pins[0]}`}
                className="group w-full rounded-2xl border border-neutral-200 bg-white px-4 py-8 text-center shadow-sm hover:border-primary-300 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 min-w-0"
              >
                <span
                  dir="ltr"
                  className={`block font-mono font-bold text-neutral-900 tabular-nums break-all ${
                    options.length >= 10
                      ? 'text-2xl sm:text-4xl tracking-widest'
                      : 'text-3xl sm:text-5xl tracking-[0.24em]'
                  }`}
                >
                  {pins[0]}
                </span>
                <span
                  dir="auto"
                  className={`mt-3 inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    copiedIndex === 0
                      ? 'border-primary-600 bg-primary-600 text-white'
                      : 'border-neutral-200 bg-neutral-50 text-neutral-600 group-hover:border-primary-300 group-hover:text-primary-700'
                  }`}
                >
                  {copiedIndex === 0 ? t('copied') : t('clickToCopy')}
                </span>
              </button>
            ) : (
              <ul className="grid grid-cols-1 min-[440px]:grid-cols-2 gap-2.5 min-w-0">
                {pins.map((pin, index) => {
                  const isCopied = copiedIndex === index;
                  return (
                    <li key={`${index}-${pin}`} className="min-w-0">
                      <button
                        type="button"
                        onClick={() => handleCopyOne(index)}
                        aria-label={`${t('copyOne')}: ${pin}`}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-3 text-start shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 min-w-0 ${
                          isCopied
                            ? 'border-primary-500 bg-primary-50/50'
                            : 'border-neutral-200 bg-white hover:border-primary-300'
                        }`}
                      >
                        <span className="flex min-w-0 flex-1 items-center gap-2">
                          <span
                            dir="ltr"
                            className="inline-flex h-5 min-w-[1.5rem] shrink-0 items-center justify-center rounded bg-neutral-100 px-1.5 font-mono text-xs font-medium text-neutral-500 tabular-nums"
                          >
                            {index + 1}
                          </span>
                          <code
                            dir="ltr"
                            className={`font-mono font-bold text-neutral-900 tabular-nums break-all ${pinFontSizeClass}`}
                          >
                            {pin}
                          </code>
                        </span>
                        <span
                          dir="auto"
                          className={`shrink-0 rounded-md border px-2 py-1 text-xs font-medium ${
                            isCopied
                              ? 'border-primary-600 bg-primary-600 text-white'
                              : 'border-neutral-200 bg-neutral-50 text-neutral-600'
                          }`}
                        >
                          {isCopied ? t('copied') : t('copyOne')}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <p dir="auto" className="text-xs text-neutral-500 break-words">
            {t('privacyNote')}
          </p>
        </div>
      </div>
    </div>
  );
}
