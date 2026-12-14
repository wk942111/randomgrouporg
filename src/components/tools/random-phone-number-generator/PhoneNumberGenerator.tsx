'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { NumberStepper } from '@/components/tools/shared/NumberStepper';
import { ResultToolbar } from '@/components/tools/shared/ResultToolbar';
import { copyText, csvCell, downloadText } from '@/utils/download';
import {
  DEFAULT_COUNT,
  DEFAULT_GENERIC_PATTERN,
  GENERIC_QUICK_PATTERNS,
  MAX_COUNT,
  MIN_COUNT,
  PHONE_REGION_PRESETS,
  generatePhoneBatch,
  parseGenericPattern,
  type CappedNotice,
  type GeneratedPhoneItem,
  type PhoneFormatId,
  type PhoneRegionId,
} from './phonePresets';

const LIVE_MAX_COUNT = 10;
const FILE_NAME = 'test_phone_numbers';

const FORMAT_OPTIONS: readonly PhoneFormatId[] = [
  'e164',
  'international',
  'national',
  'digits',
];

export function PhoneNumberGenerator() {
  const t = useTranslations('tools.randomPhoneNumberGenerator.ui');
  const locale = useLocale();
  const patternInputId = useId();

  const [regionId, setRegionId] = useState<PhoneRegionId>('us');
  const [format, setFormat] = useState<PhoneFormatId>('international');
  const [count, setCount] = useState<number>(DEFAULT_COUNT);
  const [unique, setUnique] = useState<boolean>(true);
  const [genericPattern, setGenericPattern] = useState<string>(DEFAULT_GENERIC_PATTERN);

  const [results, setResults] = useState<GeneratedPhoneItem[]>([]);
  const [cappedNotice, setCappedNotice] = useState<CappedNotice | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const parsedGeneric = useMemo(
    () => parseGenericPattern(genericPattern),
    [genericPattern]
  );
  const isGenericActive = regionId === 'generic';
  const genericError = isGenericActive && parsedGeneric === null;

  const activePreset = useMemo(
    () =>
      PHONE_REGION_PRESETS.find((preset) => preset.id === regionId) ??
      PHONE_REGION_PRESETS[0],
    [regionId]
  );

  const runGenerate = () => {
    setCopiedIndex(null);
    if (genericError) {
      setResults([]);
      setCappedNotice(null);
      return;
    }
    const next = generatePhoneBatch({
      regionId,
      format,
      count,
      unique,
      parsedGeneric,
    });
    setResults(next.items);
    setCappedNotice(next.cappedNotice);
  };

  useEffect(() => {
    runGenerate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [regionId, format, count, unique, genericPattern]);

  useEffect(
    () => () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    },
    []
  );

  const handleCopyOne = async (index: number) => {
    const target = results[index];
    if (!target) return;
    const ok = await copyText(target.display);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    setCopiedIndex(ok ? index : null);
    if (ok) {
      copyTimerRef.current = window.setTimeout(() => setCopiedIndex(null), 2000);
    }
  };

  const getText = () => results.map((item) => item.display).join('\n');

  const getCsv = () =>
    [
      [
        t('csvIndex'),
        t('csvFormatted'),
        t('csvE164'),
        t('csvRegion'),
        t('csvRegulator'),
      ]
        .map(csvCell)
        .join(','),
      ...results.map((item, idx) =>
        [
          String(idx + 1),
          item.display,
          item.e164,
          t(`regions.${item.regionId}.label`),
          item.regulator,
        ]
          .map(csvCell)
          .join(',')
      ),
    ].join('\n');

  const handleExportJson = () => {
    const payload = results.map((item, idx) => ({
      index: idx + 1,
      formatted: item.display,
      e164: item.e164,
      international: item.international,
      national: item.national,
      digits: item.digits,
      region: item.regionId,
      countryCode: item.countryCode,
      regulator: item.regulator,
      fictionalTestOnly: true,
    }));
    downloadText(
      `${FILE_NAME}.json`,
      JSON.stringify(payload, null, 2),
      'application/json'
    );
  };

  const poolSizeDisplay = useMemo(() => {
    const fmt = (val: number) => new Intl.NumberFormat(locale).format(val);
    if (regionId === 'generic') {
      return parsedGeneric ? fmt(parsedGeneric.poolSize) : '—';
    }
    return activePreset.poolSize !== null ? fmt(activePreset.poolSize) : '—';
  }, [locale, regionId, parsedGeneric, activePreset]);

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-5">
      {/* 顶部醒目安全合规测试声明徽章 */}
      <div
        role="note"
        className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/90 px-3.5 py-3 text-amber-950 min-w-0"
      >
        <span
          aria-hidden="true"
          className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-200 text-xs font-bold text-amber-900"
        >
          !
        </span>
        <div className="min-w-0 space-y-0.5">
          <p dir="auto" className="text-xs sm:text-sm font-semibold break-words">
            {t('safetyBannerTitle')}
          </p>
          <p dir="auto" className="text-xs text-amber-900/90 break-words leading-relaxed">
            {t('safetyBannerBody')}
          </p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* 左侧配置面板 */}
        <div className="w-full lg:w-2/5 space-y-5 min-w-0">
          <fieldset className="space-y-2 min-w-0">
            <legend className="block text-sm font-medium text-neutral-700 break-words">
              {t('regionLabel')}
            </legend>
            <div className="grid grid-cols-1 gap-2 min-w-0">
              {PHONE_REGION_PRESETS.map((preset) => {
                const isActive = preset.id === regionId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setRegionId(preset.id)}
                    className={`min-w-0 w-full rounded-lg border px-3 py-2 text-start transition-colors ${
                      isActive
                        ? 'border-primary-600 bg-primary-50 text-primary-900'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5 min-w-0">
                      <span dir="auto" className="text-sm font-medium break-words">
                        {t(`regions.${preset.id}.label`)}
                      </span>
                      <span
                        dir="ltr"
                        className={`rounded px-1.5 py-0.5 text-[11px] font-mono tabular-nums shrink-0 ${
                          isActive
                            ? 'bg-primary-100 text-primary-800'
                            : 'bg-neutral-100 text-neutral-600'
                        }`}
                      >
                        {preset.regulator}
                      </span>
                    </div>
                    <span
                      dir="ltr"
                      className="mt-0.5 block font-mono text-xs tabular-nums text-neutral-500 break-all"
                    >
                      {preset.pattern}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {isGenericActive && (
            <div className="space-y-2 min-w-0 rounded-lg border border-neutral-200 bg-neutral-50/70 p-3.5">
              <label
                htmlFor={patternInputId}
                dir="auto"
                className="block text-sm font-medium text-neutral-700 break-words"
              >
                {t('customPatternLabel')}
              </label>
              <input
                id={patternInputId}
                type="text"
                dir="ltr"
                value={genericPattern}
                onChange={(event) => setGenericPattern(event.target.value)}
                placeholder={DEFAULT_GENERIC_PATTERN}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                aria-invalid={genericError}
                className={`input-field font-mono text-sm bg-white tabular-nums ${
                  genericError
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                    : ''
                }`}
              />
              {genericError ? (
                <p role="alert" dir="auto" className="text-xs text-red-700 break-words">
                  {t('customPatternError')}
                </p>
              ) : (
                parsedGeneric && (
                  <p dir="auto" className="text-xs text-neutral-600 break-words">
                    {t('customPatternInfo', {
                      digits: parsedGeneric.totalDigits,
                      pool: new Intl.NumberFormat(locale).format(parsedGeneric.poolSize),
                    })}
                  </p>
                )
              )}

              <div className="flex flex-wrap gap-1.5 pt-1">
                {GENERIC_QUICK_PATTERNS.map((example) => (
                  <button
                    key={example}
                    type="button"
                    dir="ltr"
                    onClick={() => setGenericPattern(example)}
                    className={`rounded-md border px-2 py-1 font-mono text-xs tabular-nums transition-colors ${
                      genericPattern.trim() === example
                        ? 'border-primary-600 bg-primary-50 text-primary-700 font-medium'
                        : 'border-neutral-200 bg-white text-neutral-600 hover:border-primary-300'
                    }`}
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          )}

          <fieldset className="space-y-2 min-w-0">
            <legend className="block text-sm font-medium text-neutral-700 break-words">
              {t('formatLabel')}
            </legend>
            <div className="grid grid-cols-2 gap-2 min-w-0">
              {FORMAT_OPTIONS.map((opt) => {
                const isActive = opt === format;
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setFormat(opt)}
                    className={`min-w-0 rounded-lg border px-2.5 py-2 text-start transition-colors ${
                      isActive
                        ? 'border-primary-600 bg-primary-50 text-primary-800'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
                    }`}
                  >
                    <span dir="auto" className="block text-xs sm:text-sm font-medium break-words">
                      {t(`formats.${opt}.label`)}
                    </span>
                    <span
                      dir="ltr"
                      className="mt-0.5 block font-mono text-[11px] tabular-nums text-neutral-500 break-all"
                    >
                      {t(`formats.${opt}.sample`)}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <NumberStepper
            label={t('countLabel', { max: MAX_COUNT })}
            value={count}
            onChange={(val) => setCount(Math.round(val))}
            min={MIN_COUNT}
            max={MAX_COUNT}
            hint={t('countHint')}
          />

          <label className="flex items-start gap-2 text-sm text-neutral-700 cursor-pointer">
            <input
              type="checkbox"
              checked={unique}
              onChange={(event) => setUnique(event.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 accent-primary-600"
            />
            <span dir="auto" className="min-w-0 break-words">
              {t('uniqueLabel')}
            </span>
          </label>

          <button
            type="button"
            onClick={runGenerate}
            disabled={genericError}
            className="btn btn-primary w-full disabled:opacity-50"
          >
            {t('generateButton')}
          </button>

          <p
            dir="auto"
            className="text-xs sm:text-sm text-neutral-500 pt-2 border-t border-neutral-100 break-words"
          >
            {t('clusterHint')}{' '}
            <LocalizedLink
              href="/random-uuid-generator"
              className="text-primary-700 underline underline-offset-2"
            >
              {t('clusterUuidLink')}
            </LocalizedLink>
            {' · '}
            <LocalizedLink
              href="/random-string-generator"
              className="text-primary-700 underline underline-offset-2"
            >
              {t('clusterStringLink')}
            </LocalizedLink>
          </p>
        </div>

        {/* 右侧结果展示面板 */}
        <div className="w-full lg:w-3/5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {t('resultsTitle')}{' '}
              {results.length > 0 && (
                <span dir="ltr" className="text-sm font-normal text-neutral-500 tabular-nums">
                  ({results.length})
                </span>
              )}
            </h2>
            {results.length > 0 && (
              <div className="flex flex-wrap gap-2">
                <ResultToolbar
                  getText={getText}
                  getCsv={getCsv}
                  fileName={FILE_NAME}
                  labels={{
                    copy: t('copyAll'),
                    copied: t('copied'),
                    exportTxt: t('exportTxt'),
                    exportCsv: t('exportCsv'),
                  }}
                />
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="btn btn-secondary text-sm py-2 px-4"
                >
                  {t('exportJson')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setResults([]);
                    setCappedNotice(null);
                  }}
                  className="btn btn-secondary text-sm py-2 px-4 hover:text-red-600"
                >
                  {t('clearButton')}
                </button>
              </div>
            )}
          </div>

          {cappedNotice && (
            <p
              role="status"
              dir="auto"
              className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs sm:text-sm text-amber-900 break-words"
            >
              {t('dedupCappedNotice', {
                requested: cappedNotice.requested,
                generated: cappedNotice.generated,
                poolSize: cappedNotice.poolSize,
              })}
            </p>
          )}

          <div
            className="max-h-[460px] min-h-[260px] overflow-y-auto rounded-lg bg-neutral-50 p-3 border border-neutral-100"
            aria-live={results.length <= LIVE_MAX_COUNT ? 'polite' : 'off'}
          >
            {results.length > 0 ? (
              <ol className="space-y-2 min-w-0">
                {results.map((item, index) => (
                  <li
                    key={`${item.e164}-${index}`}
                    className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-sm min-w-0"
                  >
                    <span
                      dir="ltr"
                      className="shrink-0 w-6 text-xs font-mono tabular-nums text-neutral-400 select-none"
                    >
                      {index + 1}.
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyOne(index)}
                      title={t('copyOneHint')}
                      className="min-w-0 flex-1 text-start rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                    >
                      <code
                        dir="ltr"
                        className="inline-block font-mono text-sm sm:text-base font-medium tabular-nums text-neutral-900 break-all"
                      >
                        <bdi dir="ltr">{item.display}</bdi>
                      </code>
                    </button>
                    <span
                      dir="ltr"
                      className="hidden sm:inline-block shrink-0 rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-neutral-500"
                    >
                      {item.regulator}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyOne(index)}
                      aria-label={t('copyItemLabel', { number: index + 1 })}
                      className="shrink-0 rounded-md border border-neutral-200 px-2.5 py-1 text-xs font-medium text-neutral-600 hover:border-primary-300 hover:text-primary-700 transition-colors"
                    >
                      {copiedIndex === index ? t('copied') : t('copyOne')}
                    </button>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="flex h-[230px] items-center justify-center text-center px-4">
                <p dir="auto" className="text-sm text-neutral-500 break-words">
                  {genericError ? t('customPatternError') : t('empty')}
                </p>
              </div>
            )}
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 min-w-0">
            <div className="rounded-lg border border-neutral-100 bg-neutral-50/70 px-3 py-2.5 min-w-0">
              <dt dir="auto" className="text-xs text-neutral-500 break-words">
                {t('statRegion')}
              </dt>
              <dd dir="auto" className="mt-0.5 text-sm font-semibold text-neutral-900 break-words">
                {t(`regions.${regionId}.shortLabel`)}{' '}
                <bdi dir="ltr" className="font-mono text-xs text-neutral-500">
                  ({activePreset.regulator})
                </bdi>
              </dd>
            </div>
            <div className="rounded-lg border border-neutral-100 bg-neutral-50/70 px-3 py-2.5 min-w-0">
              <dt dir="auto" className="text-xs text-neutral-500 break-words">
                {t('statFormat')}
              </dt>
              <dd dir="auto" className="mt-0.5 text-sm font-semibold text-neutral-900 break-words">
                {t(`formats.${format}.label`)}
              </dd>
            </div>
            <div className="rounded-lg border border-neutral-100 bg-neutral-50/70 px-3 py-2.5 min-w-0">
              <dt dir="auto" className="text-xs text-neutral-500 break-words">
                {t('statPoolSize')}
              </dt>
              <dd
                dir="ltr"
                className="mt-0.5 text-sm font-semibold font-mono tabular-nums text-neutral-900"
              >
                {poolSizeDisplay}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
