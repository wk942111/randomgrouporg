'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { copyText, csvCell } from '@/utils/download';
import {
  CHAR_TYPES,
  DEFAULT_OPTIONS,
  MAX_COUNT,
  MAX_LENGTH,
  MAX_WORDS,
  MIN_COUNT,
  MIN_LENGTH,
  MIN_WORDS,
  QUICK_LENGTHS,
  SEPARATOR_CHARS,
  SEPARATOR_IDS,
  SYMBOLS,
  analyzePassword,
  generatePasswords,
  type CharType,
  type PasswordMode,
  type PasswordOptions,
  type StrengthLevel,
} from './passwordLogic';

const FILE_NAME = 'random_passwords';

const TYPE_SAMPLES: Record<CharType, string> = {
  upper: 'A–Z',
  lower: 'a–z',
  digits: '0–9',
  symbols: `${SYMBOLS.slice(0, 6)}…`,
};

const STRENGTH_STYLE: Record<
  StrengthLevel,
  { bar: string; badge: string; width: string }
> = {
  weak: {
    bar: 'bg-red-500',
    badge: 'bg-red-50 text-red-700 border-red-200',
    width: 'w-1/4',
  },
  fair: {
    bar: 'bg-amber-500',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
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

/** 统一使用阿拉伯数字 0–9 格式化熵值，与生成结果保持一致 */
function formatBits(locale: string, bits: number): string {
  const rounded = Math.round(bits * 10) / 10;
  const fractionDigits = Number.isInteger(rounded) ? 0 : 1;
  return new Intl.NumberFormat(locale, {
    numberingSystem: 'latn',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(rounded);
}

/** 字符密码按类别轻微着色，方便肉眼区分数字、符号与字母 */
function renderHighlightedPassword(value: string, isPassphrase: boolean) {
  if (isPassphrase) return value;
  return Array.from(value).map((char, index) => {
    if (char >= '0' && char <= '9') {
      return (
        <span key={index} className="text-primary-700">
          {char}
        </span>
      );
    }
    if (!((char >= 'a' && char <= 'z') || (char >= 'A' && char <= 'Z'))) {
      return (
        <span key={index} className="text-amber-700">
          {char}
        </span>
      );
    }
    return <span key={index}>{char}</span>;
  });
}

interface CheckboxProps {
  label: string;
  sample?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function Checkbox({ label, sample, checked, onChange }: CheckboxProps) {
  return (
    <label className="flex cursor-pointer items-start gap-2 text-sm text-neutral-700">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 accent-primary-600"
      />
      <span className="min-w-0">
        <span dir="auto" className="block">
          {label}
        </span>
        {sample && (
          <span dir="ltr" className="block font-mono text-xs text-neutral-500">
            {sample}
          </span>
        )}
      </span>
    </label>
  );
}

export function PasswordGenerator() {
  const t = useTranslations('tools.passwordGenerator.ui');
  const locale = useLocale();
  const sliderId = useId();

  // 密码仅保存在组件内存状态中，绝不持久化到浏览器存储或发送到网络
  const [options, setOptions] = useState<PasswordOptions>(DEFAULT_OPTIONS);
  const [results, setResults] = useState<string[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const analysis = useMemo(() => analyzePassword(options), [options]);
  const hasError = analysis.error !== null;

  const generate = () => {
    setCopiedIndex(null);
    setResults(hasError ? [] : generatePasswords(options));
  };

  // 挂载后及每次修改设置时即时重新生成，确保结果与强度条实时同步
  useEffect(generate, [options, hasError]);

  useEffect(
    () => () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    },
    []
  );

  const update = (patch: Partial<PasswordOptions>) =>
    setOptions((previous) => ({ ...previous, ...patch }));

  const handleCopyOne = async (index: number) => {
    const value = results[index];
    if (!value) return;
    const isSuccess = await copyText(value);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    setCopiedIndex(isSuccess ? index : null);
    copyTimerRef.current = window.setTimeout(() => setCopiedIndex(null), 2000);
  };

  const getText = () => results.join('\n');
  const getCsv = () =>
    [
      [t('csvIndex'), t('csvPassword'), t('csvEntropy')].map(csvCell).join(','),
      ...results.map((value, index) =>
        [
          String(index + 1),
          value,
          t('bits', { bits: formatBits(locale, analysis.entropyBits) }),
        ]
          .map(csvCell)
          .join(',')
      ),
    ].join('\n');

  const isPassphrase = options.mode === 'passphrase';
  const strengthStyle = STRENGTH_STYLE[analysis.strength];

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div className="grid gap-6 lg:grid-cols-5 lg:gap-x-8">
        {/* 左侧设置区 */}
        <div className="min-w-0 space-y-5 lg:col-span-2">
          <OptionToggle<PasswordMode>
            label={t('modeLabel')}
            value={options.mode}
            onChange={(mode) => update({ mode })}
            options={[
              { value: 'password', label: t('modePassword') },
              { value: 'passphrase', label: t('modePassphrase') },
            ]}
          />

          {!isPassphrase ? (
            <>
              {/* 长度滑块 + 快捷长度按钮 */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor={sliderId} className="text-sm font-medium text-neutral-700">
                    {t('lengthLabel')}
                  </label>
                  <span
                    dir="ltr"
                    className="rounded-md bg-primary-50 px-2.5 py-0.5 font-mono text-sm font-semibold tabular-nums text-primary-700"
                  >
                    {options.length}
                  </span>
                </div>
                <input
                  id={sliderId}
                  type="range"
                  min={MIN_LENGTH}
                  max={MAX_LENGTH}
                  value={options.length}
                  onChange={(event) => update({ length: Number(event.target.value) })}
                  className="h-2 w-full cursor-pointer accent-primary-600"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span dir="ltr" className="text-xs text-neutral-400 tabular-nums">
                    {MIN_LENGTH}–{MAX_LENGTH}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_LENGTHS.map((len) => {
                      const isActive = options.length === len;
                      return (
                        <button
                          key={len}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() => update({ length: len })}
                          className={`rounded-full border px-2.5 py-1 text-xs font-medium tabular-nums transition-colors ${
                            isActive
                              ? 'border-primary-600 bg-primary-600 text-white'
                              : 'border-neutral-200 text-neutral-700 hover:border-primary-300 hover:text-primary-700'
                          }`}
                        >
                          {len}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 字符集开关 */}
              <fieldset className="space-y-2.5">
                <legend className="text-sm font-medium text-neutral-700">
                  {t('charsetLabel')}
                </legend>
                <div className="grid grid-cols-2 gap-3">
                  {CHAR_TYPES.map((type) => (
                    <Checkbox
                      key={type}
                      label={t(`types.${type}`)}
                      sample={TYPE_SAMPLES[type]}
                      checked={options[type]}
                      onChange={(checked) => update({ [type]: checked })}
                    />
                  ))}
                </div>
                <p dir="auto" className="text-xs text-neutral-500">
                  {t('atLeastOneHint')}
                </p>
              </fieldset>

              <Checkbox
                label={t('excludeAmbiguous')}
                sample="0 O 1 l I"
                checked={options.excludeAmbiguous}
                onChange={(excludeAmbiguous) => update({ excludeAmbiguous })}
              />
            </>
          ) : (
            <>
              {/* 词组密码设置 */}
              <NumberStepper
                label={t('wordCountLabel', { min: MIN_WORDS, max: MAX_WORDS })}
                value={options.wordCount}
                onChange={(wordCount) => update({ wordCount: Math.round(wordCount) })}
                min={MIN_WORDS}
                max={MAX_WORDS}
              />

              <fieldset className="space-y-2">
                <legend className="text-sm font-medium text-neutral-700">
                  {t('separatorLabel')}
                </legend>
                <div className="flex flex-wrap gap-2">
                  {SEPARATOR_IDS.map((id) => {
                    const isActive = options.separator === id;
                    const preview = SEPARATOR_CHARS[id] === ' ' ? '␣' : SEPARATOR_CHARS[id];
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => update({ separator: id })}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors ${
                          isActive
                            ? 'border-primary-600 bg-primary-600 text-white'
                            : 'border-neutral-200 text-neutral-700 hover:border-primary-300 hover:text-primary-700'
                        }`}
                      >
                        <span>{t(`separators.${id}`)}</span>
                        <code
                          dir="ltr"
                          className={`font-mono text-xs ${
                            isActive ? 'text-primary-100' : 'text-neutral-500'
                          }`}
                        >
                          {preview}
                        </code>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="space-y-3">
                <Checkbox
                  label={t('capitalizeWords')}
                  sample="Amber-River"
                  checked={options.capitalize}
                  onChange={(capitalize) => update({ capitalize })}
                />
                <Checkbox
                  label={t('includeNumber')}
                  sample="River42"
                  checked={options.includeNumber}
                  onChange={(includeNumber) => update({ includeNumber })}
                />
              </div>
            </>
          )}

          {/* 批量生成数量 */}
          <NumberStepper
            label={t('countLabel', { max: MAX_COUNT })}
            value={options.count}
            onChange={(count) => update({ count: Math.round(count) })}
            min={MIN_COUNT}
            max={MAX_COUNT}
          />

          {hasError && (
            <p
              role="alert"
              dir="auto"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {t('errorNoCharset')}
            </p>
          )}

          <button
            type="button"
            onClick={generate}
            disabled={hasError}
            className="btn btn-primary w-full sm:w-auto disabled:opacity-50"
          >
            {t('generateButton')}
          </button>
        </div>

        {/* 右侧结果区 */}
        <div className="min-w-0 space-y-4 lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
            {results.length > 0 && (
              <ResultToolbar
                getText={getText}
                getCsv={getCsv}
                fileName={FILE_NAME}
                labels={{
                  copy: results.length === 1 ? t('copyOne') : t('copyAll'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          {/* 强度条与实时熵值 */}
          {!hasError && (
            <div className="rounded-lg border border-neutral-200 bg-white p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-neutral-500">
                    {t('strengthLabel')}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${strengthStyle.badge}`}
                  >
                    {t(`strength.${analysis.strength}`)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-600 tabular-nums">
                  <span>
                    {t('entropyLabel')}:{' '}
                    <strong className="font-semibold text-neutral-900">
                      {t('bits', { bits: formatBits(locale, analysis.entropyBits) })}
                    </strong>
                  </span>
                  <span>
                    {isPassphrase
                      ? t('wordlistSize', { size: analysis.poolSize })
                      : t('charsetSize', { size: analysis.poolSize })}
                  </span>
                </div>
              </div>
              <div
                className="h-2 w-full overflow-hidden rounded-full bg-neutral-100"
                role="progressbar"
                aria-label={t('strengthLabel')}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={
                  analysis.strength === 'weak'
                    ? 25
                    : analysis.strength === 'fair'
                    ? 50
                    : analysis.strength === 'strong'
                    ? 75
                    : 100
                }
              >
                <div
                  className={`h-full rounded-full transition-all duration-300 ${strengthStyle.bar} ${strengthStyle.width}`}
                />
              </div>
            </div>
          )}

          {/* 生成结果展示 */}
          <div
            className="min-h-[220px] rounded-lg bg-neutral-50 p-3 sm:p-4"
            aria-live={results.length <= 5 ? 'polite' : 'off'}
          >
            {results.length === 1 ? (
              <div className="flex min-h-[190px] flex-col items-center justify-center gap-4 text-center">
                <div className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-5 shadow-sm">
                  <code
                    dir="ltr"
                    className="block break-all font-mono text-lg font-semibold leading-relaxed text-neutral-900 sm:text-2xl"
                  >
                    {renderHighlightedPassword(results[0], isPassphrase)}
                  </code>
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyOne(0)}
                    className="btn btn-primary py-2 px-5 text-sm"
                  >
                    {copiedIndex === 0 ? t('copied') : t('copyOne')}
                  </button>
                  <button
                    type="button"
                    onClick={generate}
                    className="btn btn-secondary py-2 px-5 text-sm"
                  >
                    {t('regenerateButton')}
                  </button>
                </div>
              </div>
            ) : results.length > 1 ? (
              <ol className="max-h-96 space-y-2 overflow-y-auto">
                {results.map((value, index) => (
                  <li
                    key={index}
                    className="flex items-center gap-2 sm:gap-3 rounded-lg bg-white px-3 py-2.5 shadow-sm"
                  >
                    <span
                      dir="ltr"
                      className="w-5 shrink-0 text-xs font-medium text-neutral-400 tabular-nums"
                    >
                      {index + 1}
                    </span>
                    <code
                      dir="ltr"
                      className="min-w-0 flex-1 break-all text-left font-mono text-sm text-neutral-900 sm:text-base"
                    >
                      {renderHighlightedPassword(value, isPassphrase)}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopyOne(index)}
                      aria-label={
                        copiedIndex === index
                          ? undefined
                          : t('copyItemLabel', { number: index + 1 })
                      }
                      className="shrink-0 rounded-md px-2.5 py-1 text-xs sm:text-sm font-medium text-primary-700 hover:bg-primary-50"
                    >
                      {copiedIndex === index ? t('copied') : t('copyOne')}
                    </button>
                  </li>
                ))}
              </ol>
            ) : (
              <p
                dir="auto"
                className="flex min-h-[190px] items-center justify-center text-center text-neutral-400"
              >
                {t('empty')}
              </p>
            )}
          </div>

          <p dir="auto" className="text-xs text-neutral-500">
            {t('privacyNote')}
          </p>
        </div>
      </div>
    </div>
  );
}
