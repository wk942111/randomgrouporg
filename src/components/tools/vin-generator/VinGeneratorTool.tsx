'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  VIN_MODEL_YEAR_OPTIONS,
  createDefaultSampleVin,
  formatVinsAsCsv,
  formatVinsAsJson,
  formatVinsAsTxt,
  generateVinBatch,
  parseAndValidateVin,
  sanitizeCustomWmi,
  type VinDecodedRegion,
  type VinRecord,
  type VinRegionPreset,
} from '@/utils/vin';

type ActiveTab = 'generate' | 'validate';

const COUNT_PRESETS = [1, 5, 10, 25, 50, 100] as const;

const REGION_PRESET_KEYS: readonly VinRegionPreset[] = [
  'test',
  'northAmerica',
  'europe',
  'asia',
  'any',
];

function triggerDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function VinGeneratorTool() {
  const t = useTranslations('tools.vinGenerator.ui');

  const defaultSample = useMemo(() => createDefaultSampleVin(), []);
  const invalidSampleVin = useMemo(() => {
    const wrongCheck = defaultSample.checkDigit === '0' ? '1' : '0';
    return `${defaultSample.wmi}${defaultSample.vds}${wrongCheck}${defaultSample.yearCode}${defaultSample.plantCode}${defaultSample.serialNumber}`;
  }, [defaultSample]);

  const [activeTab, setActiveTab] = useState<ActiveTab>('generate');
  const [regionPreset, setRegionPreset] = useState<VinRegionPreset>('test');
  const [yearOption, setYearOption] = useState<string>('random');
  const [customWmi, setCustomWmi] = useState<string>('');
  const [batchCount, setBatchCount] = useState<number>(5);
  const [records, setRecords] = useState<VinRecord[]>([defaultSample]);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [validatorInput, setValidatorInput] = useState<string>(defaultSample.vin);

  const activeRecord = records[selectedIndex] ?? records[0] ?? defaultSample;
  const validation = useMemo(() => parseAndValidateVin(validatorInput), [validatorInput]);

  const regionLabel = (region: VinDecodedRegion): string => {
    switch (region) {
      case 'northAmerica':
        return t('decodedRegionNorthAmerica');
      case 'europe':
        return t('decodedRegionEurope');
      case 'asia':
        return t('decodedRegionAsia');
      case 'africa':
        return t('decodedRegionAfrica');
      case 'oceania':
        return t('decodedRegionOceania');
      case 'southAmerica':
        return t('decodedRegionSouthAmerica');
      default:
        return t('decodedRegionUnknown');
    }
  };

  const presetLabel = (preset: VinRegionPreset): string => {
    switch (preset) {
      case 'test':
        return t('regionTest');
      case 'northAmerica':
        return t('regionNorthAmerica');
      case 'europe':
        return t('regionEurope');
      case 'asia':
        return t('regionAsia');
      case 'any':
        return t('regionAny');
    }
  };

  const handleGenerate = () => {
    const parsedYear = yearOption === 'random' ? 'random' : Number(yearOption);
    const nextBatch = generateVinBatch(batchCount, {
      regionPreset,
      year: parsedYear,
      customWmi,
    });
    setRecords(nextBatch);
    setSelectedIndex(0);
    setCopiedId(null);
  };

  const handleCopyText = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const handleInspectVin = (vin: string) => {
    setValidatorInput(vin);
    setActiveTab('validate');
  };

  const handleCountInput = (raw: string) => {
    const parsed = Number.parseInt(raw, 10);
    if (Number.isNaN(parsed)) {
      setBatchCount(1);
      return;
    }
    setBatchCount(Math.min(100, Math.max(1, parsed)));
  };

  return (
    <div className="space-y-5 min-w-0">
      {/* Testing-only compliance notice */}
      <div
        role="note"
        className="rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs sm:text-sm text-amber-900 min-w-0"
      >
        <p dir="auto" className="break-words leading-relaxed">
          <strong className="font-semibold">{t('disclaimerBadge')}: </strong>
          {t('disclaimerText')}
        </p>
      </div>

      {/* Mode Switcher Tabs */}
      <div
        role="tablist"
        aria-label={t('modeTabsLabel')}
        className="grid grid-cols-2 gap-2 rounded-xl bg-neutral-100 p-1 min-w-0"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'generate'}
          onClick={() => setActiveTab('generate')}
          className={`rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold transition-colors break-words ${
            activeTab === 'generate'
              ? 'bg-white text-primary-700 shadow-sm'
              : 'text-neutral-600 hover:text-neutral-900'
          }`}
        >
          <span dir="auto">{t('tabGenerate')}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'validate'}
          onClick={() => setActiveTab('validate')}
          className={`rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold transition-colors break-words ${
            activeTab === 'validate'
              ? 'bg-white text-primary-700 shadow-sm'
              : 'text-neutral-600 hover:text-neutral-900'
          }`}
        >
          <span dir="auto">{t('tabValidate')}</span>
        </button>
      </div>

      {activeTab === 'generate' ? (
        <div className="space-y-5 min-w-0">
          {/* Controls Panel */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 min-w-0">
            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="vin-region-select"
                dir="auto"
                className="block text-xs font-semibold text-neutral-700"
              >
                {t('regionLabel')}
              </label>
              <select
                id="vin-region-select"
                value={regionPreset}
                onChange={(e) => setRegionPreset(e.target.value as VinRegionPreset)}
                className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              >
                {REGION_PRESET_KEYS.map((key) => (
                  <option key={key} value={key}>
                    {presetLabel(key)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="vin-year-select"
                dir="auto"
                className="block text-xs font-semibold text-neutral-700"
              >
                {t('yearLabel')}
              </label>
              <select
                id="vin-year-select"
                value={yearOption}
                onChange={(e) => setYearOption(e.target.value)}
                className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              >
                <option value="random">{t('yearRandom')}</option>
                {VIN_MODEL_YEAR_OPTIONS.map((opt) => (
                  <option key={opt.year} value={String(opt.year)}>
                    {`${opt.year} (${opt.code})`}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="vin-custom-wmi"
                dir="auto"
                className="block text-xs font-semibold text-neutral-700"
              >
                {t('customWmiLabel')}
              </label>
              <input
                id="vin-custom-wmi"
                type="text"
                dir="ltr"
                maxLength={3}
                value={customWmi}
                onChange={(e) => setCustomWmi(sanitizeCustomWmi(e.target.value))}
                placeholder={t('customWmiPlaceholder')}
                className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-mono uppercase text-neutral-900 placeholder:font-sans placeholder:normal-case placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>

            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="vin-count-input"
                dir="auto"
                className="block text-xs font-semibold text-neutral-700"
              >
                {t('countLabel')}
              </label>
              <input
                id="vin-count-input"
                type="number"
                dir="ltr"
                min={1}
                max={100}
                value={batchCount}
                onChange={(e) => handleCountInput(e.target.value)}
                className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-mono tabular-nums text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>
          </div>

          {/* Quick count presets + Generate button */}
          <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              <span dir="auto" className="text-xs text-neutral-500 me-1">
                {t('quickCountLabel')}
              </span>
              {COUNT_PRESETS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setBatchCount(n)}
                  dir="ltr"
                  className={`rounded-md border px-2.5 py-1 text-xs font-mono font-medium tabular-nums transition-colors ${
                    batchCount === n
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              className="w-full sm:w-auto rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 active:bg-primary-800 transition-colors"
            >
              <span dir="auto">{t('generateButton', { count: batchCount })}</span>
            </button>
          </div>

          {/* Highlighted Active VIN Card (aria-live polite) */}
          <div
            aria-live="polite"
            className="rounded-2xl border border-primary-200 bg-gradient-to-br from-primary-50/60 to-white p-4 sm:p-5 space-y-4 min-w-0"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <span
                dir="auto"
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800"
              >
                {t('isoValidBadge')}
              </span>
              <span dir="auto" className="text-xs text-neutral-600">
                {t('checkDigitFormula', {
                  sum: activeRecord.weightedSum,
                  remainder: activeRecord.remainder,
                  digit: activeRecord.checkDigit,
                })}
              </span>
            </div>

            {/* Segmented 17-character display */}
            <div className="overflow-x-auto pb-1">
              <div
                dir="ltr"
                className="inline-flex items-center gap-1 font-mono text-base sm:text-xl font-bold tracking-wider"
              >
                <span
                  title={t('segWmi')}
                  className="rounded-lg border border-sky-200 bg-sky-50 px-2 py-1 text-sky-900"
                >
                  {activeRecord.wmi}
                </span>
                <span
                  title={t('segVds')}
                  className="rounded-lg border border-indigo-200 bg-indigo-50 px-2 py-1 text-indigo-900"
                >
                  {activeRecord.vds}
                </span>
                <span
                  title={t('segCheckDigit')}
                  className="rounded-lg border-2 border-emerald-500 bg-emerald-100 px-2.5 py-1 text-emerald-950 shadow-sm"
                >
                  {activeRecord.checkDigit}
                </span>
                <span
                  title={t('segYear')}
                  className="rounded-lg border border-amber-200 bg-amber-50 px-2 py-1 text-amber-900"
                >
                  {activeRecord.yearCode}
                </span>
                <span
                  title={t('segPlant')}
                  className="rounded-lg border border-purple-200 bg-purple-50 px-2 py-1 text-purple-900"
                >
                  {activeRecord.plantCode}
                </span>
                <span
                  title={t('segSerial')}
                  className="rounded-lg border border-neutral-200 bg-neutral-100 px-2 py-1 text-neutral-900"
                >
                  {activeRecord.serialNumber}
                </span>
              </div>
            </div>

            {/* Segment legend strip */}
            <dl className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs min-w-0">
              <div className="rounded-lg border border-sky-200/80 bg-white px-2.5 py-2 min-w-0">
                <dt dir="auto" className="text-neutral-500 truncate">
                  {t('segWmiShort')}
                </dt>
                <dd dir="ltr" className="mt-0.5 font-mono font-semibold text-sky-900">
                  {activeRecord.wmi}
                </dd>
                <dd dir="auto" className="text-[11px] text-neutral-500 truncate">
                  {regionLabel(activeRecord.region)}
                </dd>
              </div>

              <div className="rounded-lg border border-indigo-200/80 bg-white px-2.5 py-2 min-w-0">
                <dt dir="auto" className="text-neutral-500 truncate">
                  {t('segVdsShort')}
                </dt>
                <dd dir="ltr" className="mt-0.5 font-mono font-semibold text-indigo-900">
                  {activeRecord.vds}
                </dd>
                <dd dir="ltr" className="text-[11px] text-neutral-500">
                  4–8
                </dd>
              </div>

              <div className="rounded-lg border border-emerald-300 bg-emerald-50/50 px-2.5 py-2 min-w-0">
                <dt dir="auto" className="text-emerald-800 font-medium truncate">
                  {t('segCheckShort')}
                </dt>
                <dd dir="ltr" className="mt-0.5 font-mono font-bold text-emerald-900">
                  {activeRecord.checkDigit}
                </dd>
                <dd dir="ltr" className="text-[11px] text-emerald-700">
                  #9 (mod 11)
                </dd>
              </div>

              <div className="rounded-lg border border-amber-200/80 bg-white px-2.5 py-2 min-w-0">
                <dt dir="auto" className="text-neutral-500 truncate">
                  {t('segYearShort')}
                </dt>
                <dd dir="ltr" className="mt-0.5 font-mono font-semibold text-amber-900">
                  {`${activeRecord.yearCode} (${activeRecord.modelYear})`}
                </dd>
                <dd dir="ltr" className="text-[11px] text-neutral-500">
                  #10
                </dd>
              </div>

              <div className="rounded-lg border border-purple-200/80 bg-white px-2.5 py-2 min-w-0">
                <dt dir="auto" className="text-neutral-500 truncate">
                  {t('segPlantShort')}
                </dt>
                <dd dir="ltr" className="mt-0.5 font-mono font-semibold text-purple-900">
                  {activeRecord.plantCode}
                </dd>
                <dd dir="ltr" className="text-[11px] text-neutral-500">
                  #11
                </dd>
              </div>

              <div className="rounded-lg border border-neutral-200 bg-white px-2.5 py-2 min-w-0">
                <dt dir="auto" className="text-neutral-500 truncate">
                  {t('segSerialShort')}
                </dt>
                <dd dir="ltr" className="mt-0.5 font-mono font-semibold text-neutral-900">
                  {activeRecord.serialNumber}
                </dd>
                <dd dir="ltr" className="text-[11px] text-neutral-500">
                  12–17
                </dd>
              </div>
            </dl>

            {/* Primary actions for active VIN */}
            <div className="flex flex-wrap items-center gap-2 pt-1 min-w-0">
              <button
                type="button"
                onClick={() => handleCopyText(activeRecord.vin, 'active')}
                className="rounded-lg border border-primary-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-primary-700 hover:bg-primary-50 transition-colors"
              >
                <span dir="auto">
                  {copiedId === 'active' ? t('copied') : t('copySingle')}
                </span>
              </button>
              <button
                type="button"
                onClick={() => handleInspectVin(activeRecord.vin)}
                className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
              >
                <span dir="auto">{t('inspectButton')}</span>
              </button>
            </div>
          </div>

          {/* Batch Results & Export Bar */}
          <div className="space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <h3 dir="auto" className="text-sm font-semibold text-neutral-800">
                {t('batchHeading', { count: records.length })}
              </h3>
              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                <button
                  type="button"
                  onClick={() => handleCopyText(formatVinsAsTxt(records), 'all')}
                  className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
                >
                  <span dir="auto">
                    {copiedId === 'all' ? t('copied') : t('copyAll')}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerDownload(formatVinsAsTxt(records), 'test-vins.txt', 'text/plain;charset=utf-8')
                  }
                  className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
                >
                  <span dir="auto">{t('exportTxt')}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerDownload(formatVinsAsCsv(records), 'test-vins.csv', 'text/csv;charset=utf-8')
                  }
                  className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
                >
                  <span dir="auto">{t('exportCsv')}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerDownload(
                      formatVinsAsJson(records),
                      'test-vins.json',
                      'application/json;charset=utf-8',
                    )
                  }
                  className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
                >
                  <span dir="auto">{t('exportJson')}</span>
                </button>
              </div>
            </div>

            <div className="max-h-72 overflow-y-auto rounded-xl border border-neutral-200 divide-y divide-neutral-100 bg-white">
              {records.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <div
                    key={item.vin}
                    className={`flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs sm:text-sm transition-colors ${
                      isSelected ? 'bg-primary-50/60' : 'hover:bg-neutral-50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedIndex(idx)}
                      className="flex items-center gap-2.5 text-start min-w-0 flex-1"
                    >
                      <span
                        dir="ltr"
                        className="w-6 text-xs font-mono text-neutral-400 tabular-nums shrink-0"
                      >
                        {idx + 1}.
                      </span>
                      <span dir="ltr" className="font-mono font-semibold text-neutral-900 tracking-wide">
                        <span>{item.vin.slice(0, 8)}</span>
                        <span className="mx-0.5 rounded bg-emerald-100 px-1 text-emerald-800">
                          {item.checkDigit}
                        </span>
                        <span>{item.vin.slice(9)}</span>
                      </span>
                      <span
                        dir="ltr"
                        className="hidden sm:inline-block rounded bg-neutral-100 px-1.5 py-0.5 text-[11px] font-mono text-neutral-600"
                      >
                        {item.modelYear}
                      </span>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopyText(item.vin, item.vin)}
                        className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
                      >
                        <span dir="auto">
                          {copiedId === item.vin ? t('copied') : t('copyShort')}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleInspectVin(item.vin)}
                        className="rounded-md border border-primary-200 bg-primary-50/60 px-2 py-1 text-xs font-medium text-primary-700 hover:bg-primary-100/70"
                      >
                        <span dir="auto">{t('parseShort')}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Validator & Field Parser Tab */
        <div className="space-y-5 min-w-0">
          <div className="space-y-2 min-w-0">
            <label
              htmlFor="vin-validator-input"
              dir="auto"
              className="block text-xs font-semibold text-neutral-700"
            >
              {t('validatorInputLabel')}
            </label>
            <div className="flex flex-col sm:flex-row gap-2 min-w-0">
              <input
                id="vin-validator-input"
                type="text"
                dir="ltr"
                maxLength={24}
                value={validatorInput}
                onChange={(e) => setValidatorInput(e.target.value)}
                placeholder={t('validatorInputPlaceholder')}
                className="flex-1 min-w-0 rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm sm:text-base font-mono uppercase tracking-wider text-neutral-900 placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
              <button
                type="button"
                onClick={() => setValidatorInput('')}
                className="rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors shrink-0"
              >
                <span dir="auto">{t('clearButton')}</span>
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-0.5 min-w-0">
              <button
                type="button"
                onClick={() => setValidatorInput(activeRecord.vin)}
                className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-1 text-xs font-medium text-emerald-800 hover:bg-emerald-100/70"
              >
                <span dir="auto">{t('loadValidSample')}</span>
              </button>
              <button
                type="button"
                onClick={() => setValidatorInput(invalidSampleVin)}
                className="rounded-lg border border-rose-200 bg-rose-50/70 px-2.5 py-1 text-xs font-medium text-rose-800 hover:bg-rose-100/70"
              >
                <span dir="auto">{t('loadInvalidSample')}</span>
              </button>
            </div>
          </div>

          {/* Live Validation Status Banner */}
          <div aria-live="polite" className="space-y-4 min-w-0">
            {validation.normalized.length === 0 ? (
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-600">
                <p dir="auto">{t('statusEmpty')}</p>
              </div>
            ) : validation.isCheckDigitValid ? (
              <div className="rounded-xl border border-emerald-300 bg-emerald-50/80 p-4 space-y-1.5 min-w-0">
                <p dir="auto" className="text-sm sm:text-base font-bold text-emerald-900 break-words">
                  {t('statusValidTitle')}
                </p>
                <p dir="auto" className="text-xs sm:text-sm text-emerald-800 break-words">
                  {t('statusValidDetail', {
                    sum: validation.weightedSum ?? 0,
                    remainder: validation.remainder ?? 0,
                    digit: validation.expectedCheckDigit ?? '',
                  })}
                </p>
              </div>
            ) : validation.isStructurallyValid ? (
              <div className="rounded-xl border border-rose-300 bg-rose-50/80 p-4 space-y-1.5 min-w-0">
                <p dir="auto" className="text-sm sm:text-base font-bold text-rose-900 break-words">
                  {t('statusCheckMismatchTitle')}
                </p>
                <p dir="auto" className="text-xs sm:text-sm text-rose-800 break-words">
                  {t('statusCheckMismatchDetail', {
                    actual: validation.actualCheckDigit,
                    expected: validation.expectedCheckDigit ?? '',
                    sum: validation.weightedSum ?? 0,
                    remainder: validation.remainder ?? 0,
                  })}
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-amber-300 bg-amber-50/80 p-4 space-y-1.5 min-w-0">
                <p dir="auto" className="text-sm sm:text-base font-bold text-amber-900 break-words">
                  {t('statusFormatErrorTitle')}
                </p>
                <ul className="list-disc ps-5 text-xs sm:text-sm text-amber-900 space-y-1">
                  {!validation.hasValidLength && (
                    <li dir="auto">{t('errorLength', { length: validation.length })}</li>
                  )}
                  {validation.forbiddenChars.length > 0 && (
                    <li dir="auto">
                      {t('errorForbiddenChars', {
                        chars: validation.forbiddenChars.join(', '),
                      })}
                    </li>
                  )}
                  {validation.invalidChars.length > 0 && (
                    <li dir="auto">
                      {t('errorInvalidChars', {
                        chars: validation.invalidChars.join(', '),
                      })}
                    </li>
                  )}
                </ul>
              </div>
            )}

            {/* 6-Segment Field Parser Grid */}
            {validation.normalized.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 min-w-0">
                <div className="rounded-xl border border-sky-200 bg-white p-3.5 min-w-0">
                  <p dir="auto" className="text-xs font-semibold text-sky-800">
                    {t('parseWmiTitle')}
                  </p>
                  <p dir="ltr" className="mt-1 font-mono text-lg font-bold text-neutral-900">
                    {validation.wmi || '—'}
                  </p>
                  <p dir="auto" className="mt-1 text-xs text-neutral-600 break-words">
                    {t('parseRegionPrefix')}: {regionLabel(validation.region)}
                  </p>
                </div>

                <div className="rounded-xl border border-indigo-200 bg-white p-3.5 min-w-0">
                  <p dir="auto" className="text-xs font-semibold text-indigo-800">
                    {t('parseVdsTitle')}
                  </p>
                  <p dir="ltr" className="mt-1 font-mono text-lg font-bold text-neutral-900">
                    {validation.vds || '—'}
                  </p>
                  <p dir="auto" className="mt-1 text-xs text-neutral-600 break-words">
                    {t('parseVdsHint')}
                  </p>
                </div>

                <div
                  className={`rounded-xl border p-3.5 min-w-0 ${
                    validation.isCheckDigitValid
                      ? 'border-emerald-300 bg-emerald-50/40'
                      : validation.isStructurallyValid
                        ? 'border-rose-300 bg-rose-50/40'
                        : 'border-neutral-200 bg-white'
                  }`}
                >
                  <p dir="auto" className="text-xs font-semibold text-neutral-800">
                    {t('parseCheckTitle')}
                  </p>
                  <p dir="ltr" className="mt-1 font-mono text-lg font-bold text-neutral-900">
                    {validation.actualCheckDigit || '—'}
                    {validation.expectedCheckDigit !== null &&
                      validation.actualCheckDigit !== validation.expectedCheckDigit && (
                        <span className="ms-2 text-xs font-semibold text-rose-700">
                          {`→ ${validation.expectedCheckDigit}`}
                        </span>
                      )}
                  </p>
                  <p dir="auto" className="mt-1 text-xs text-neutral-600 break-words">
                    {validation.expectedCheckDigit !== null
                      ? t('parseCheckExpected', { expected: validation.expectedCheckDigit })
                      : t('parseCheckPending')}
                  </p>
                </div>

                <div className="rounded-xl border border-amber-200 bg-white p-3.5 min-w-0">
                  <p dir="auto" className="text-xs font-semibold text-amber-800">
                    {t('parseYearTitle')}
                  </p>
                  <p dir="ltr" className="mt-1 font-mono text-lg font-bold text-neutral-900">
                    {validation.yearCode || '—'}
                  </p>
                  <p dir="auto" className="mt-1 text-xs text-neutral-600 break-words">
                    {validation.possibleYears.length > 0
                      ? validation.resolvedYear !== null
                        ? t('parseYearResolved', {
                            year: validation.resolvedYear,
                            cycle: validation.possibleYears.join(' / '),
                          })
                        : t('parseYearCycle', {
                            cycle: validation.possibleYears.join(' / '),
                          })
                      : t('parseYearInvalid')}
                  </p>
                </div>

                <div className="rounded-xl border border-purple-200 bg-white p-3.5 min-w-0">
                  <p dir="auto" className="text-xs font-semibold text-purple-800">
                    {t('parsePlantTitle')}
                  </p>
                  <p dir="ltr" className="mt-1 font-mono text-lg font-bold text-neutral-900">
                    {validation.plantCode || '—'}
                  </p>
                  <p dir="auto" className="mt-1 text-xs text-neutral-600 break-words">
                    {t('parsePlantHint')}
                  </p>
                </div>

                <div className="rounded-xl border border-neutral-200 bg-white p-3.5 min-w-0">
                  <p dir="auto" className="text-xs font-semibold text-neutral-800">
                    {t('parseSerialTitle')}
                  </p>
                  <p dir="ltr" className="mt-1 font-mono text-lg font-bold text-neutral-900">
                    {validation.serialNumber || '—'}
                  </p>
                  <p dir="auto" className="mt-1 text-xs text-neutral-600 break-words">
                    {t('parseSerialHint')}
                  </p>
                </div>
              </div>
            )}

            {/* Per-position Weight Calculation Table */}
            {validation.breakdown.length > 0 && (
              <div className="space-y-2 min-w-0">
                <h3 dir="auto" className="text-xs sm:text-sm font-semibold text-neutral-800">
                  {t('weightMatrixTitle')}
                </h3>
                <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-neutral-200 bg-neutral-50">
                        <th scope="col" className="px-2 py-1.5 text-start font-semibold text-neutral-700 whitespace-nowrap">
                          {t('matrixPos')}
                        </th>
                        {validation.breakdown.map((cell) => (
                          <th
                            key={`p-${cell.position}`}
                            scope="col"
                            dir="ltr"
                            className={`px-2 py-1.5 text-start font-mono font-semibold ${
                              cell.position === 9
                                ? 'bg-emerald-50 text-emerald-800'
                                : 'text-neutral-600'
                            }`}
                          >
                            {cell.position}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      <tr>
                        <th scope="row" dir="auto" className="px-2 py-1.5 text-start font-medium text-neutral-700 whitespace-nowrap">
                          {t('matrixChar')}
                        </th>
                        {validation.breakdown.map((cell) => (
                          <td
                            key={`c-${cell.position}`}
                            dir="ltr"
                            className={`px-2 py-1.5 text-start font-mono font-bold ${
                              cell.position === 9
                                ? 'bg-emerald-50 text-emerald-900'
                                : cell.transliterated === null
                                  ? 'bg-rose-50 text-rose-700'
                                  : 'text-neutral-900'
                            }`}
                          >
                            {cell.char}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <th scope="row" dir="auto" className="px-2 py-1.5 text-start font-medium text-neutral-700 whitespace-nowrap">
                          {t('matrixValue')}
                        </th>
                        {validation.breakdown.map((cell) => (
                          <td
                            key={`v-${cell.position}`}
                            dir="ltr"
                            className="px-2 py-1.5 text-start font-mono text-neutral-700 tabular-nums"
                          >
                            {cell.transliterated ?? '×'}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <th scope="row" dir="auto" className="px-2 py-1.5 text-start font-medium text-neutral-700 whitespace-nowrap">
                          {t('matrixWeight')}
                        </th>
                        {validation.breakdown.map((cell) => (
                          <td
                            key={`w-${cell.position}`}
                            dir="ltr"
                            className="px-2 py-1.5 text-start font-mono text-neutral-600 tabular-nums"
                          >
                            {cell.weight}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <th scope="row" dir="auto" className="px-2 py-1.5 text-start font-medium text-neutral-700 whitespace-nowrap">
                          {t('matrixProduct')}
                        </th>
                        {validation.breakdown.map((cell) => (
                          <td
                            key={`m-${cell.position}`}
                            dir="ltr"
                            className="px-2 py-1.5 text-start font-mono text-neutral-800 tabular-nums"
                          >
                            {cell.product ?? '—'}
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
