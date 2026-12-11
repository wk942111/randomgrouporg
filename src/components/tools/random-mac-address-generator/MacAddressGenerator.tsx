'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { copyText, csvCell } from '@/utils/download';
import { randomInt } from '@/utils/random';

type BitPreset = 'laa' | 'uaa' | 'custom';
type MacFormat = 'colon' | 'hyphen' | 'cisco' | 'plain';
type CaseMode = 'upper' | 'lower';
type MacBytes = readonly [number, number, number, number, number, number];
type OuiBytes = readonly [number, number, number];

const MIN_COUNT = 1;
const MAX_COUNT = 100;
const DEFAULT_COUNT = 5;
const LIVE_MAX_COUNT = 5;
const FILE_NAME = 'random_mac_addresses';
const DEFAULT_CUSTOM_OUI = '00:1A:2B';

const BIT_PRESETS: readonly BitPreset[] = ['laa', 'uaa', 'custom'];
const MAC_FORMATS: readonly MacFormat[] = ['colon', 'hyphen', 'cisco', 'plain'];

const SAMPLE_OUIS: readonly { id: 'laa' | 'qemu' | 'vmware' | 'hyperv'; prefix: string }[] = [
  { id: 'laa', prefix: '02:00:00' },
  { id: 'qemu', prefix: '52:54:00' },
  { id: 'vmware', prefix: '00:50:56' },
  { id: 'hyperv', prefix: '00:15:5D' },
];

const ZERO_MAC_KEY = '000000000000';
const BROADCAST_MAC_KEY = 'FFFFFFFFFFFF';

function parseOuiPrefix(raw: string): OuiBytes | null {
  const cleaned = raw.trim().replace(/[:\-.\s]/g, '');
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return null;
  return [
    Number.parseInt(cleaned.slice(0, 2), 16),
    Number.parseInt(cleaned.slice(2, 4), 16),
    Number.parseInt(cleaned.slice(4, 6), 16),
  ];
}

function getFirstByteFlags(byte0: number) {
  return {
    isLocal: (byte0 & 0x02) !== 0,
    isMulticast: (byte0 & 0x01) !== 0,
    secondNibble: (byte0 & 0x0f).toString(16).toUpperCase(),
  };
}

function generateFirstByte(preset: BitPreset, customOui: OuiBytes | null): number {
  if (preset === 'laa') {
    // IEEE 802 LAA Unicast: U/L bit = 1 (0x02), I/G bit = 0 (unicast) -> 2nd hex nibble in {2,6,A,E}
    return (randomInt(64) << 2) | 0x02;
  }
  if (preset === 'uaa') {
    // IEEE 802 UAA Unicast: U/L bit = 0, I/G bit = 0 (clears multicast & local bits) -> 2nd hex nibble in {0,4,8,C}
    return randomInt(64) << 2;
  }
  return customOui ? customOui[0] : 0x02;
}

function generateMacBatch(
  count: number,
  preset: BitPreset,
  customOui: OuiBytes | null
): MacBytes[] {
  if (preset === 'custom' && !customOui) return [];

  const targetCount = Math.min(MAX_COUNT, Math.max(MIN_COUNT, Math.round(count)));
  const seen = new Set<string>();
  const batch: MacBytes[] = [];
  const maxAttempts = targetCount * 30;

  for (let attempt = 0; attempt < maxAttempts && batch.length < targetCount; attempt++) {
    const b0 = generateFirstByte(preset, customOui);
    const b1 = preset === 'custom' && customOui ? customOui[1] : randomInt(256);
    const b2 = preset === 'custom' && customOui ? customOui[2] : randomInt(256);
    const b3 = randomInt(256);
    const b4 = randomInt(256);
    const b5 = randomInt(256);

    const bytes: MacBytes = [b0, b1, b2, b3, b4, b5];
    const key = bytes.map((b) => b.toString(16).padStart(2, '0').toUpperCase()).join('');

    if (key === ZERO_MAC_KEY || key === BROADCAST_MAC_KEY || seen.has(key)) {
      continue;
    }

    seen.add(key);
    batch.push(bytes);
  }

  return batch;
}

function formatMac(bytes: MacBytes, format: MacFormat, caseMode: CaseMode): string {
  const parts = bytes.map((b) => b.toString(16).padStart(2, '0'));
  let formatted: string;
  if (format === 'colon') {
    formatted = parts.join(':');
  } else if (format === 'hyphen') {
    formatted = parts.join('-');
  } else if (format === 'cisco') {
    formatted = `${parts[0]}${parts[1]}.${parts[2]}${parts[3]}.${parts[4]}${parts[5]}`;
  } else {
    formatted = parts.join('');
  }
  return caseMode === 'upper' ? formatted.toUpperCase() : formatted.toLowerCase();
}

function formatOui(bytes: OuiBytes, format: MacFormat, caseMode: CaseMode): string {
  const parts = bytes.map((b) => b.toString(16).padStart(2, '0'));
  let joined: string;
  if (format === 'hyphen') {
    joined = parts.join('-');
  } else if (format === 'cisco') {
    joined = `${parts[0]}${parts[1]}.${parts[2]}`;
  } else if (format === 'plain') {
    joined = parts.join('');
  } else {
    joined = parts.join(':');
  }
  return caseMode === 'upper' ? joined.toUpperCase() : joined.toLowerCase();
}

const SAMPLE_BYTES: MacBytes = [0xaa, 0xbb, 0xcc, 0xdd, 0xee, 0xff];

export function MacAddressGenerator() {
  const t = useTranslations('tools.macAddressGenerator.ui');
  const ouiInputId = useId();

  const [preset, setPreset] = useState<BitPreset>('laa');
  const [customOuiText, setCustomOuiText] = useState<string>(DEFAULT_CUSTOM_OUI);
  const [format, setFormat] = useState<MacFormat>('colon');
  const [caseMode, setCaseMode] = useState<CaseMode>('upper');
  const [count, setCount] = useState<number>(DEFAULT_COUNT);
  const [rawResults, setRawResults] = useState<MacBytes[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const parsedCustomOui = useMemo(() => parseOuiPrefix(customOuiText), [customOuiText]);
  const isCustomInvalid = preset === 'custom' && parsedCustomOui === null;
  const customFlags = useMemo(
    () => (parsedCustomOui ? getFirstByteFlags(parsedCustomOui[0]) : null),
    [parsedCustomOui]
  );

  const regenerate = useCallback(() => {
    setCopiedIndex(null);
    if (preset === 'custom' && parsedCustomOui === null) {
      setRawResults([]);
      return;
    }
    setRawResults(generateMacBatch(count, preset, parsedCustomOui));
  }, [count, preset, parsedCustomOui]);

  useEffect(() => {
    regenerate();
  }, [regenerate]);

  useEffect(
    () => () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    },
    []
  );

  const formattedResults = useMemo(
    () => rawResults.map((bytes) => formatMac(bytes, format, caseMode)),
    [rawResults, format, caseMode]
  );

  const handleCopyOne = async (index: number) => {
    const value = formattedResults[index];
    if (!value) return;
    const isSuccess = await copyText(value);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    setCopiedIndex(isSuccess ? index : null);
    if (isSuccess) {
      copyTimerRef.current = window.setTimeout(() => setCopiedIndex(null), 2000);
    }
  };

  const getText = () => formattedResults.join('\n');

  const getCsv = () => {
    const header = [t('csvIndex'), t('csvMac'), t('csvOui'), t('csvScope')].map(csvCell).join(',');
    const rows = rawResults.map((bytes, index) => {
      const mac = formattedResults[index];
      const oui = formatOui([bytes[0], bytes[1], bytes[2]], format, caseMode);
      const flags = getFirstByteFlags(bytes[0]);
      const scope = `${flags.isLocal ? t('scopeLaa') : t('scopeUaa')} / ${
        flags.isMulticast ? t('castMulticast') : t('castUnicast')
      }`;
      return [String(index + 1), mac, oui, scope].map(csvCell).join(',');
    });
    return [header, ...rows].join('\n');
  };

  const activeBitSummary = (() => {
    if (preset === 'laa') return t('bitSummaryLaa');
    if (preset === 'uaa') return t('bitSummaryUaa');
    if (!customFlags) return t('bitSummaryInvalid');
    return `${customFlags.isLocal ? t('scopeLaa') : t('scopeUaa')} · ${
      customFlags.isMulticast ? t('castMulticast') : t('castUnicast')
    }`;
  })();

  const entropySummary = preset === 'custom' ? t('entropy24') : t('entropy46');

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="grid gap-6 lg:grid-cols-5 lg:gap-x-8">
        {/* Left control panel */}
        <div className="min-w-0 space-y-5 lg:col-span-2">
          {/* First-byte bit rule preset */}
          <fieldset className="min-w-0 space-y-2">
            <legend dir="auto" className="text-sm font-medium text-neutral-700 break-words">
              {t('presetLabel')}
            </legend>
            <div className="space-y-2">
              {BIT_PRESETS.map((item) => {
                const isActive = preset === item;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setPreset(item)}
                    className={`w-full rounded-lg border px-3.5 py-2.5 text-start transition-colors min-w-0 ${
                      isActive
                        ? 'border-primary-600 bg-primary-50/70 text-primary-900 shadow-sm'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span dir="auto" className="text-sm font-semibold break-words">
                        {t(`presets.${item}.title`)}
                      </span>
                      <span
                        dir="ltr"
                        className={`rounded-full px-2 py-0.5 font-mono text-xs font-medium ${
                          isActive
                            ? 'bg-primary-100 text-primary-800'
                            : 'bg-neutral-100 text-neutral-600'
                        }`}
                      >
                        {t(`presets.${item}.badge`)}
                      </span>
                    </div>
                    <p dir="auto" className="mt-1 text-xs text-neutral-600 break-words">
                      {t(`presets.${item}.hint`)}
                    </p>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Custom OUI Prefix Input */}
          {preset === 'custom' && (
            <div className="min-w-0 space-y-2.5 rounded-lg border border-neutral-200 bg-neutral-50/70 p-3.5">
              <label
                htmlFor={ouiInputId}
                dir="auto"
                className="block text-sm font-medium text-neutral-700 break-words"
              >
                {t('customOuiLabel')}
              </label>
              <input
                id={ouiInputId}
                type="text"
                dir="ltr"
                value={customOuiText}
                maxLength={14}
                placeholder="00:1A:2B"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                onChange={(event) => setCustomOuiText(event.target.value)}
                className="input-field bg-white font-mono text-sm"
              />
              <p dir="auto" className="text-xs text-neutral-500 break-words">
                {t('customOuiHint')}
              </p>

              {/* Quick sample OUIs */}
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {SAMPLE_OUIS.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => setCustomOuiText(sample.prefix)}
                    className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-xs text-neutral-700 hover:border-primary-300 hover:text-primary-700 transition-colors"
                  >
                    <span dir="auto" className="font-medium">
                      {t(`sampleOuis.${sample.id}`)}
                    </span>
                    <code dir="ltr" className="font-mono text-neutral-500">
                      {sample.prefix}
                    </code>
                  </button>
                ))}
              </div>

              {isCustomInvalid ? (
                <p
                  role="alert"
                  dir="auto"
                  className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 break-words"
                >
                  {t('customOuiError')}
                </p>
              ) : (
                parsedCustomOui &&
                customFlags && (
                  <div className="space-y-1">
                    <p
                      dir="auto"
                      className="rounded-md border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-xs text-emerald-900 break-words"
                    >
                      <span className="font-medium">{t('customOuiParsedLabel')}: </span>
                      <code dir="ltr" className="font-mono font-semibold">
                        {formatOui(parsedCustomOui, format, caseMode)}
                      </code>
                      <span> · </span>
                      <span>
                        {customFlags.isLocal ? t('scopeLaa') : t('scopeUaa')} ·{' '}
                        {customFlags.isMulticast ? t('castMulticast') : t('castUnicast')}
                      </span>
                    </p>
                    {customFlags.isMulticast && (
                      <p dir="auto" className="text-xs text-amber-700 break-words">
                        {t('multicastWarning')}
                      </p>
                    )}
                  </div>
                )
              )}
            </div>
          )}

          {/* Display Format Selector */}
          <fieldset className="min-w-0 space-y-2">
            <legend dir="auto" className="text-sm font-medium text-neutral-700 break-words">
              {t('formatLabel')}
            </legend>
            <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2">
              {MAC_FORMATS.map((fmt) => {
                const isActive = format === fmt;
                const sample = formatMac(SAMPLE_BYTES, fmt, caseMode);
                return (
                  <button
                    key={fmt}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setFormat(fmt)}
                    className={`min-w-0 rounded-lg border px-3 py-2 text-start transition-colors ${
                      isActive
                        ? 'border-primary-600 bg-primary-50/70 text-primary-900 shadow-sm'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300'
                    }`}
                  >
                    <span dir="auto" className="block text-xs font-medium break-words">
                      {t(`formats.${fmt}`)}
                    </span>
                    <code
                      dir="ltr"
                      className="mt-0.5 block truncate font-mono text-xs text-neutral-500"
                    >
                      {sample}
                    </code>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Case & Quantity */}
          <div className="flex flex-wrap items-start gap-x-6 gap-y-4">
            <OptionToggle
              label={t('caseLabel')}
              value={caseMode}
              onChange={setCaseMode}
              options={[
                { value: 'upper', label: t('caseUpper') },
                { value: 'lower', label: t('caseLower') },
              ]}
            />
            <NumberStepper
              label={t('countLabel', { max: MAX_COUNT })}
              value={count}
              onChange={(next) => setCount(Math.min(MAX_COUNT, Math.max(MIN_COUNT, Math.round(next))))}
              min={MIN_COUNT}
              max={MAX_COUNT}
            />
          </div>

          <button
            type="button"
            onClick={regenerate}
            disabled={isCustomInvalid}
            className="btn btn-primary w-full sm:w-auto disabled:opacity-50"
          >
            {t('generateButton')}
          </button>
        </div>

        {/* Right result panel */}
        <div className="min-w-0 space-y-4 lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {t('resultsTitle')}
            </h2>
            {formattedResults.length > 0 && (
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

          {/* Fixed-height scrollable result list */}
          <div
            className="h-80 sm:h-96 overflow-y-auto rounded-lg bg-neutral-50 p-3"
            aria-live={formattedResults.length <= LIVE_MAX_COUNT ? 'polite' : 'off'}
          >
            {formattedResults.length > 0 ? (
              <ol className="space-y-2">
                {formattedResults.map((mac, index) => (
                  <li
                    key={`${mac}-${index}`}
                    className="flex items-center gap-2 sm:gap-3 rounded-lg bg-white px-3 py-2 shadow-sm min-w-0"
                  >
                    <span
                      dir="ltr"
                      className="w-7 shrink-0 text-xs font-medium tabular-nums text-neutral-400"
                    >
                      #{index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyOne(index)}
                      aria-label={t('copyItemLabel', { mac })}
                      className="min-w-0 flex-1 text-start focus:outline-none focus:text-primary-700"
                    >
                      <code
                        dir="ltr"
                        className="inline-block max-w-full break-all font-mono text-sm sm:text-base font-medium text-neutral-900 hover:text-primary-700 transition-colors"
                      >
                        {mac}
                      </code>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyOne(index)}
                      aria-label={
                        copiedIndex === index ? t('copied') : t('copyItemLabel', { mac })
                      }
                      className="shrink-0 rounded-md px-2.5 py-1 text-xs sm:text-sm font-medium text-primary-700 hover:bg-primary-50 transition-colors"
                    >
                      {copiedIndex === index ? t('copied') : t('copyOne')}
                    </button>
                  </li>
                ))}
              </ol>
            ) : (
              <p
                dir="auto"
                className="flex h-full items-center justify-center text-center text-sm text-neutral-500 px-4 break-words"
              >
                {isCustomInvalid ? t('customOuiError') : t('empty')}
              </p>
            )}
          </div>

          {/* Live technical stats */}
          <dl className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-3">
            <div className="min-w-0 rounded-lg border border-neutral-200 px-3 py-2">
              <dt dir="auto" className="text-xs text-neutral-500 break-words">
                {t('statCountLabel')}
              </dt>
              <dd dir="auto" className="mt-0.5 text-sm font-semibold tabular-nums text-neutral-900 break-words">
                {t('statCountValue', { count: formattedResults.length })}
              </dd>
            </div>
            <div className="min-w-0 rounded-lg border border-neutral-200 px-3 py-2">
              <dt dir="auto" className="text-xs text-neutral-500 break-words">
                {t('statRuleLabel')}
              </dt>
              <dd dir="auto" className="mt-0.5 text-sm font-semibold text-neutral-900 break-words">
                {activeBitSummary}
              </dd>
            </div>
            <div className="min-w-0 rounded-lg border border-neutral-200 px-3 py-2">
              <dt dir="auto" className="text-xs text-neutral-500 break-words">
                {t('statEntropyLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-sm font-semibold tabular-nums text-neutral-900 break-words">
                {entropySummary}
              </dd>
            </div>
          </dl>

          <p dir="auto" className="text-xs text-neutral-500 break-words">
            {t('localPrivacyNote')}
          </p>
        </div>
      </div>
    </div>
  );
}
