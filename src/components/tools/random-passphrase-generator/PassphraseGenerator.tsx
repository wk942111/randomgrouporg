'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { copyText } from '@/utils/download';
import {
  CASE_FORMATS,
  DEFAULT_OPTIONS,
  MAX_COUNT,
  MAX_WORDS,
  MIN_COUNT,
  MIN_WORDS,
  QUICK_WORD_COUNTS,
  SEPARATOR_IDS,
  analyzePassphrase,
  generatePassphrases,
  type CaseFormat,
  type GeneratedPassphrase,
  type PassphraseOptions,
  type SeparatorId,
  type StrengthLevel,
} from '@/utils/passphrase';

const FILE_NAME = 'random_passphrases';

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

function formatBits(locale: string, bits: number): string {
  const rounded = Math.round(bits * 100) / 100;
  const isWhole = Math.abs(rounded - Math.round(rounded)) < 0.005;
  return new Intl.NumberFormat(locale, {
    numberingSystem: 'latn',
    minimumFractionDigits: isWhole ? 0 : 2,
    maximumFractionDigits: isWhole ? 0 : 2,
  }).format(rounded);
}

function renderPassphraseTokens(item: GeneratedPassphrase) {
  return item.tokens.map((token, idx) => {
    if (token.kind === 'separator') {
      return (
        <span key={idx} className="text-neutral-400">
          {token.text}
        </span>
      );
    }
    if (token.kind === 'extra') {
      return (
        <span key={idx} className="font-semibold text-primary-700">
          {token.text}
        </span>
      );
    }
    return <span key={idx}>{token.text}</span>;
  });
}

export function PassphraseGenerator() {
  const t = useTranslations('tools.passphraseGenerator.ui');
  const locale = useLocale();
  const wordSliderId = useId();

  // 口令仅保存在组件内存状态中，绝不写入 localStorage 或发送到任何网络接口
  const [options, setOptions] = useState<PassphraseOptions>(DEFAULT_OPTIONS);
  const [results, setResults] = useState<GeneratedPassphrase[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const analysis = useMemo(() => analyzePassphrase(options), [options]);

  const regenerate = (nextOptions: PassphraseOptions = options) => {
    setCopiedIndex(null);
    setResults(generatePassphrases(nextOptions));
  };

  useEffect(() => {
    setCopiedIndex(null);
    setResults(generatePassphrases(options));
  }, [options]);

  useEffect(
    () => () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    },
    []
  );

  const update = (patch: Partial<PassphraseOptions>) => {
    setOptions((prev) => ({ ...prev, ...patch }));
  };

  const handleCopyOne = async (index: number) => {
    const item = results[index];
    if (!item) return;
    const ok = await copyText(item.value);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    setCopiedIndex(ok ? index : null);
    copyTimerRef.current = window.setTimeout(() => setCopiedIndex(null), 2000);
  };

  const getText = () => results.map((item) => item.value).join('\n');

  const strengthStyle = STRENGTH_STYLE[analysis.strength];
  const strengthLabel = t(`strength.${analysis.strength}`);

  const separatorOptions = SEPARATOR_IDS.map((id) => ({
    value: id,
    label: t(`separators.${id}`),
  }));

  const caseOptions = CASE_FORMATS.map((fmt) => ({
    value: fmt,
    label: t(`caseFormats.${fmt}`),
  }));

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div className="grid gap-6 lg:grid-cols-5 lg:gap-x-8">
        {/* 左侧配置区 */}
        <div className="min-w-0 space-y-5 lg:col-span-2">
          {/* 词数滑块与快捷预设 */}
          <div className="min-w-0 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={wordSliderId}
                dir="auto"
                className="text-sm font-medium text-neutral-700 break-words"
              >
                {t('wordCountLabel')}
              </label>
              <span
                dir="ltr"
                className="rounded-md bg-primary-50 px-2.5 py-0.5 font-mono text-sm font-semibold tabular-nums text-primary-700"
              >
                {t('wordCountBadge', { count: options.wordCount })}
              </span>
            </div>
            <input
              id={wordSliderId}
              type="range"
              min={MIN_WORDS}
              max={MAX_WORDS}
              value={options.wordCount}
              onChange={(event) => update({ wordCount: Number(event.target.value) })}
              className="h-2 w-full cursor-pointer accent-primary-600"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="ltr" className="text-xs text-neutral-400 tabular-nums">
                {MIN_WORDS}–{MAX_WORDS}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_WORD_COUNTS.map((wordNum) => {
                  const isActive = options.wordCount === wordNum;
                  return (
                    <button
                      key={wordNum}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => update({ wordCount: wordNum })}
                      className={`rounded-full border px-2.5 py-1 text-xs font-medium tabular-nums transition-colors ${
                        isActive
                          ? 'border-primary-600 bg-primary-600 text-white'
                          : 'border-neutral-200 text-neutral-700 hover:border-primary-300 hover:text-primary-700'
                      }`}
                    >
                      {wordNum}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 分隔符选择 */}
          <OptionToggle<SeparatorId>
            label={t('separatorLabel')}
            value={options.separator}
            options={separatorOptions}
            onChange={(separator) => update({ separator })}
          />

          {/* 大小写格式 */}
          <OptionToggle<CaseFormat>
            label={t('caseFormatLabel')}
            value={options.caseFormat}
            options={caseOptions}
            onChange={(caseFormat) => update({ caseFormat })}
          />

          {/* 附加数字 / 符号增强 */}
          <fieldset className="min-w-0 space-y-2.5">
            <legend dir="auto" className="text-sm font-medium text-neutral-700 break-words">
              {t('extrasLabel')}
            </legend>
            <div className="space-y-2">
              <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-neutral-200 bg-neutral-50/70 px-3 py-2.5 text-sm text-neutral-700 hover:border-primary-300 transition-colors">
                <input
                  type="checkbox"
                  checked={options.appendDigit}
                  onChange={(event) => update({ appendDigit: event.target.checked })}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 accent-primary-600"
                />
                <span className="min-w-0 flex-1">
                  <span dir="auto" className="block font-medium text-neutral-800 break-words">
                    {t('appendDigitLabel')}
                  </span>
                  <span dir="ltr" className="block font-mono text-xs text-neutral-500">
                    0–9 · +3.32 bits
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-neutral-200 bg-neutral-50/70 px-3 py-2.5 text-sm text-neutral-700 hover:border-primary-300 transition-colors">
                <input
                  type="checkbox"
                  checked={options.appendSymbol}
                  onChange={(event) => update({ appendSymbol: event.target.checked })}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 accent-primary-600"
                />
                <span className="min-w-0 flex-1">
                  <span dir="auto" className="block font-medium text-neutral-800 break-words">
                    {t('appendSymbolLabel')}
                  </span>
                  <span dir="ltr" className="block font-mono text-xs text-neutral-500">
                    !@#$… · +4.00 bits
                  </span>
                </span>
              </label>
            </div>
          </fieldset>

          {/* 生成数量 */}
          <NumberStepper
            label={t('batchCountLabel')}
            value={options.count}
            onChange={(count) => update({ count })}
            min={MIN_COUNT}
            max={MAX_COUNT}
          />

          {/* 生成按钮 */}
          <button
            type="button"
            onClick={() => regenerate()}
            className="btn btn-primary w-full"
          >
            {t('generateButton')}
          </button>
        </div>

        {/* 右侧结果与熵值分析区 */}
        <div className="min-w-0 space-y-4 lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {t('resultsTitle')}
            </h2>
            {results.length > 0 && (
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

          {/* 实时香农信息熵与组合空间仪 */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3.5 sm:p-4 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                {t('entropyMeterHeading')}
              </span>
              <span
                dir="auto"
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${strengthStyle.badge}`}
              >
                {strengthLabel}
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
                  {t('entropyLabel')}
                </dt>
                <dd
                  dir="ltr"
                  className="mt-0.5 font-mono text-base sm:text-lg font-bold text-neutral-900 tabular-nums"
                >
                  {t('bitsValue', { bits: formatBits(locale, analysis.entropyBits) })}
                </dd>
                <p dir="ltr" className="mt-0.5 font-mono text-[11px] text-neutral-500 tabular-nums break-words">
                  {analysis.extraBits > 0
                    ? `${options.wordCount} × ${analysis.bitsPerWord} + ${formatBits(locale, analysis.extraBits)}`
                    : `${options.wordCount} × ${analysis.bitsPerWord} bits (${analysis.wordlistSize.toLocaleString('en-US')})`}
                </p>
              </div>

              <div className="rounded-lg border border-neutral-200/80 bg-white px-3 py-2 min-w-0">
                <dt dir="auto" className="text-xs text-neutral-500 break-words">
                  {t('combinationsLabel')}
                </dt>
                <dd
                  dir="ltr"
                  className="mt-0.5 font-mono text-base sm:text-lg font-bold text-primary-700 tabular-nums break-words"
                >
                  ≈ {analysis.combinationsFormatted}
                </dd>
                <p dir="ltr" className="mt-0.5 font-mono text-[11px] text-neutral-500 tabular-nums">
                  2^{formatBits(locale, analysis.entropyBits)}
                </p>
              </div>
            </dl>
          </div>

          {/* 口令结果列表 */}
          <div aria-live="polite" className="space-y-2.5 min-w-0">
            {results.length === 0 ? (
              <div className="rounded-xl border border-dashed border-neutral-200 p-6 text-center text-sm text-neutral-500">
                <p dir="auto">{t('emptyState')}</p>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {results.map((item, index) => {
                  const isCopied = copiedIndex === index;
                  return (
                    <li
                      key={`${index}-${item.value}`}
                      className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 rounded-xl border border-neutral-200 bg-white px-3.5 py-3 shadow-sm hover:border-primary-200 transition-colors min-w-0"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            dir="ltr"
                            className="inline-flex h-5 min-w-[1.5rem] shrink-0 items-center justify-center rounded bg-neutral-100 px-1.5 font-mono text-xs font-medium text-neutral-500 tabular-nums"
                          >
                            {index + 1}
                          </span>
                          <code
                            dir="ltr"
                            className="font-mono text-sm sm:text-base font-medium text-neutral-900 break-all select-all"
                          >
                            {renderPassphraseTokens(item)}
                          </code>
                        </div>
                        <p dir="auto" className="ps-8 text-xs text-neutral-400">
                          {t('charCount', { chars: item.charLength })}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCopyOne(index)}
                        className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                          isCopied
                            ? 'border-primary-600 bg-primary-600 text-white'
                            : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-primary-300 hover:text-primary-700'
                        }`}
                      >
                        {isCopied ? t('copied') : t('copyOne')}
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
