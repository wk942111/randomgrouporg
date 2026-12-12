'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { copyText, csvCell } from '@/utils/download';
import {
  DEFAULT_BYTES,
  DEFAULT_COUNT,
  HEX_PRESETS,
  MAX_BYTES,
  MAX_COUNT,
  MIN_BYTES,
  MIN_COUNT,
  clampBatchCount,
  clampByteLength,
  computeHexMetrics,
  formatHexBytes,
  generateHexBatchBytes,
  type HexCase,
  type HexPrefix,
  type HexSeparator,
} from '@/utils/hexRandom';

const FILE_NAME = 'random_hex';

const CASE_OPTIONS: readonly HexCase[] = ['lower', 'upper'];
const PREFIX_OPTIONS: readonly HexPrefix[] = ['none', '0x'];
const SEPARATOR_OPTIONS: readonly HexSeparator[] = ['none', 'space', 'colon', 'hyphen4'];

export function HexGenerator() {
  const t = useTranslations('tools.hexGenerator.ui');

  const [byteLength, setByteLength] = useState<number>(DEFAULT_BYTES);
  const [count, setCount] = useState<number>(DEFAULT_COUNT);
  const [letterCase, setLetterCase] = useState<HexCase>('lower');
  const [prefix, setPrefix] = useState<HexPrefix>('none');
  const [separator, setSeparator] = useState<HexSeparator>('none');
  const [rawBatch, setRawBatch] = useState<Uint8Array[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const copyTimerRef = useRef<number | null>(null);

  const generateBatch = useCallback((targetBytes: number, targetCount: number) => {
    const safeBytes = clampByteLength(targetBytes);
    const safeCount = clampBatchCount(targetCount);
    setCopiedIndex(null);
    setRawBatch(generateHexBatchBytes(safeBytes, safeCount));
  }, []);

  useEffect(() => {
    generateBatch(byteLength, count);
  }, [byteLength, count, generateBatch]);

  useEffect(
    () => () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    },
    []
  );

  const metrics = useMemo(() => computeHexMetrics(byteLength), [byteLength]);

  const formattedValues = useMemo(
    () => rawBatch.map((bytes) => formatHexBytes(bytes, { letterCase, prefix, separator })),
    [rawBatch, letterCase, prefix, separator]
  );

  const handleCopyOne = async (index: number) => {
    const target = formattedValues[index];
    if (!target) return;
    const isSuccess = await copyText(target);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    setCopiedIndex(isSuccess ? index : null);
    copyTimerRef.current = window.setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleCodeClick = (index: number) => {
    const selected = typeof window !== 'undefined' ? window.getSelection()?.toString() : '';
    if (selected) return;
    void handleCopyOne(index);
  };

  const getText = () => formattedValues.join('\n');

  const getCsv = () =>
    [
      [t('csvIndex'), t('csvBits'), t('csvBytes'), t('csvHex')].map(csvCell).join(','),
      ...formattedValues.map((value, index) =>
        [String(index + 1), String(metrics.bits), String(metrics.bytes), value].map(csvCell).join(',')
      ),
    ].join('\n');

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="grid gap-6 lg:grid-cols-5 lg:gap-8">
        {/* 左侧控制区 */}
        <div className="min-w-0 space-y-5 lg:col-span-2">
          <fieldset className="min-w-0 space-y-2">
            <legend dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
              {t('presetLabel')}
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {HEX_PRESETS.map((preset) => {
                const isActive = byteLength === preset.bytes;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setByteLength(preset.bytes)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                      isActive
                        ? 'border-primary-500 bg-primary-50 text-primary-700 shadow-sm'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
                    }`}
                  >
                    <span dir="ltr" className="tabular-nums">
                      {t(`presets.${preset.id}`)}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <NumberStepper
            label={t('byteLengthLabel', { min: MIN_BYTES, max: MAX_BYTES })}
            value={byteLength}
            onChange={(next) => setByteLength(clampByteLength(next))}
            min={MIN_BYTES}
            max={MAX_BYTES}
            hint={t('byteLengthHint', { bits: metrics.bits, chars: metrics.hexChars })}
          />

          <NumberStepper
            label={t('countLabel', { min: MIN_COUNT, max: MAX_COUNT })}
            value={count}
            onChange={(next) => setCount(clampBatchCount(next))}
            min={MIN_COUNT}
            max={MAX_COUNT}
          />

          <OptionToggle
            label={t('caseLabel')}
            value={letterCase}
            options={CASE_OPTIONS.map((c) => ({ value: c, label: t(`cases.${c}`) }))}
            onChange={setLetterCase}
          />

          <OptionToggle
            label={t('prefixLabel')}
            value={prefix}
            options={PREFIX_OPTIONS.map((p) => ({ value: p, label: t(`prefixes.${p}`) }))}
            onChange={setPrefix}
          />

          <OptionToggle
            label={t('separatorLabel')}
            value={separator}
            options={SEPARATOR_OPTIONS.map((s) => ({ value: s, label: t(`separators.${s}`) }))}
            onChange={setSeparator}
          />

          <button
            type="button"
            onClick={() => generateBatch(byteLength, count)}
            className="btn btn-primary w-full sm:w-auto"
          >
            {t('generateButton')}
          </button>

          <div className="space-y-1.5 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 text-xs text-neutral-600">
            <p dir="auto" className="font-medium text-neutral-800 break-words">
              {t('csprngBadge')}
            </p>
            <p dir="auto" className="break-words">
              {t('privacyNote')}
            </p>
          </div>
        </div>

        {/* 右侧结果区 */}
        <div className="min-w-0 space-y-4 lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {t('resultsTitle')}
            </h2>
            {formattedValues.length > 0 && (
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
            )}
          </div>

          {/* 实时熵与规格状态条 */}
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2 min-w-0">
            <div className="rounded-lg border border-neutral-200 bg-neutral-50/70 px-3 py-2 min-w-0">
              <dt dir="auto" className="text-xs text-neutral-500 break-words">
                {t('metricBits')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-sm font-semibold text-neutral-900 tabular-nums break-words">
                {metrics.bits}
              </dd>
            </div>
            <div className="rounded-lg border border-neutral-200 bg-neutral-50/70 px-3 py-2 min-w-0">
              <dt dir="auto" className="text-xs text-neutral-500 break-words">
                {t('metricBytes')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-sm font-semibold text-neutral-900 tabular-nums break-words">
                {metrics.bytes} B
              </dd>
            </div>
            <div className="rounded-lg border border-neutral-200 bg-neutral-50/70 px-3 py-2 min-w-0">
              <dt dir="auto" className="text-xs text-neutral-500 break-words">
                {t('metricChars')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-sm font-semibold text-neutral-900 tabular-nums break-words">
                {metrics.hexChars}
              </dd>
            </div>
            <div className="rounded-lg border border-primary-100 bg-primary-50/50 px-3 py-2 min-w-0">
              <dt dir="auto" className="text-xs text-primary-700 break-words">
                {t('metricSpace')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-semibold text-primary-900 font-mono break-all">
                {metrics.spacePower16} = {metrics.spacePower2}
              </dd>
              <dd dir="ltr" className="text-[11px] text-primary-700/80 font-mono break-all">
                {metrics.approxDecimal}
              </dd>
            </div>
          </dl>

          <div
            aria-live="polite"
            className="max-h-[28rem] min-h-[16rem] overflow-y-auto rounded-lg bg-neutral-50 p-2.5 sm:p-3"
          >
            {formattedValues.length > 0 ? (
              <ol className="space-y-2">
                {formattedValues.map((hexValue, index) => (
                  <li
                    key={`${index}-${hexValue}`}
                    className="flex items-start sm:items-center gap-2 sm:gap-3 rounded-lg bg-white px-2.5 sm:px-3 py-2 shadow-sm transition-colors hover:bg-primary-50/30 min-w-0"
                  >
                    <span
                      dir="ltr"
                      className="w-6 shrink-0 pt-0.5 sm:pt-0 text-end font-mono text-xs tabular-nums text-neutral-400"
                    >
                      {index + 1}
                    </span>
                    <code
                      dir="ltr"
                      onClick={() => handleCodeClick(index)}
                      className="min-w-0 flex-1 cursor-pointer select-all break-all text-left font-mono text-xs min-[360px]:text-sm text-neutral-900"
                    >
                      {hexValue}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopyOne(index)}
                      aria-label={
                        copiedIndex === index ? undefined : t('copyItemLabel', { number: index + 1 })
                      }
                      className="shrink-0 rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs sm:text-sm font-medium text-primary-700 transition-colors hover:border-primary-300 hover:bg-primary-50"
                    >
                      {copiedIndex === index ? t('copied') : t('copyOne')}
                    </button>
                  </li>
                ))}
              </ol>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
