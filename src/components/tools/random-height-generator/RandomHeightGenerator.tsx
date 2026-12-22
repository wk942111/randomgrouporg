'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { copyText, csvCell, downloadText } from '@/utils/download';
import {
  ABS_MAX_CM,
  ABS_MIN_CM,
  HEIGHT_PRESETS,
  MAX_BATCH_COUNT,
  cmToFeetInches,
  cmToMeters,
  formatCm,
  formatSignedDeltaCm,
  generateHeightBatch,
  getPresetConfig,
  type GeneratedHeightSample,
  type HeightBatchResult,
  type HeightPresetId,
  type ProfileGroup,
  type SamplingEngine,
} from '@/utils/heightGenerator';

type PrimaryUnit = 'metric' | 'imperial';

const HUMAN_PRESETS = HEIGHT_PRESETS.filter((p) => p.group === 'human');
const FANTASY_PRESETS = HEIGHT_PRESETS.filter((p) => p.group === 'fantasy');
const QUICK_COUNTS = [1, 5, 10, 25, 100] as const;

interface SilhouetteItem {
  id: string;
  label: string;
  cm: number;
  imperial: string;
  isReference?: boolean;
  isSelected?: boolean;
}

/** Minimalist human figure SVG scaled proportionally to height from a shared ground line */
function HeightSilhouetteRuler({
  items,
  maxScaleCm,
  title,
  subtitle,
}: {
  items: SilhouetteItem[];
  maxScaleCm: number;
  title: string;
  subtitle: string;
}) {
  const safeMax = Math.max(100, Math.ceil(maxScaleCm / 20) * 20);
  const ticks = [safeMax, Math.round(safeMax * 0.75), Math.round(safeMax * 0.5), Math.round(safeMax * 0.25), 0];

  return (
    <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 sm:p-4 min-w-0 space-y-3">
      <div className="min-w-0">
        <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
          {title}
        </h3>
        <p dir="auto" className="text-xs text-neutral-500 break-words mt-0.5">
          {subtitle}
        </p>
      </div>

      <div dir="ltr" className="overflow-x-auto pb-1">
        <div className="relative min-w-[260px] h-52 flex items-end gap-2 sm:gap-4 pt-6 pb-8 pl-12 pr-2 bg-white rounded-lg border border-neutral-200">
          {/* Horizontal gridlines and cm/ft ruler scale */}
          {ticks.map((tickCm) => {
            const bottomPct = (tickCm / safeMax) * 100;
            const fi = cmToFeetInches(tickCm);
            return (
              <div
                key={tickCm}
                className="pointer-events-none absolute left-0 right-0 flex items-center"
                style={{ bottom: `calc(2rem + ${bottomPct * 0.76}%)` }}
              >
                <span className="w-11 pr-1.5 text-right text-[10px] font-mono text-neutral-400 tabular-nums leading-none">
                  {tickCm}
                </span>
                <div
                  className={`flex-1 border-t ${
                    tickCm === 0 ? 'border-neutral-400' : 'border-dashed border-neutral-200'
                  }`}
                />
                {tickCm > 0 && tickCm === safeMax && (
                  <span className="hidden sm:inline pl-1.5 text-[10px] font-mono text-neutral-400 tabular-nums">
                    {fi.formatted}
                  </span>
                )}
              </div>
            );
          })}

          {/* Proportional silhouettes */}
          <div className="relative z-10 flex w-full h-full items-end justify-around gap-1.5 sm:gap-3">
            {items.map((item) => {
              const heightPct = Math.max(12, Math.min(100, (item.cm / safeMax) * 100));
              const fillClass = item.isReference
                ? 'text-neutral-400'
                : item.isSelected
                  ? 'text-primary-600'
                  : 'text-sky-600/85';
              const badgeClass = item.isReference
                ? 'bg-neutral-100 text-neutral-600 border-neutral-200'
                : item.isSelected
                  ? 'bg-primary-50 text-primary-700 border-primary-200 font-semibold'
                  : 'bg-sky-50 text-sky-700 border-sky-200';

              return (
                <div
                  key={item.id}
                  className="flex flex-col items-center justify-end h-full min-w-[40px] max-w-[78px] flex-1"
                >
                  <span
                    className={`mb-1 rounded border px-1 py-0.5 text-[10px] font-mono tabular-nums leading-none whitespace-nowrap ${badgeClass}`}
                  >
                    {item.cm.toFixed(0)}cm
                  </span>
                  <div
                    className="flex items-end justify-center w-full transition-all duration-300"
                    style={{ height: `${heightPct * 0.76}%` }}
                  >
                    <svg
                      viewBox="0 0 40 100"
                      className={`h-full w-auto max-w-full ${fillClass}`}
                      aria-hidden="true"
                    >
                      <circle cx="20" cy="11" r="8.5" fill="currentColor" />
                      <path
                        d="M11 23 C11 21 14 20 20 20 C26 20 29 21 29 23 L32 54 C32.3 56.5 29.5 57.5 28 55.5 L26 35 L25.5 58 L27.5 96 C27.6 98.5 24 99.5 23 96.5 L20.5 64 L19.5 64 L17 96.5 C16 99.5 12.4 98.5 12.5 96 L14.5 58 L14 35 L12 55.5 C10.5 57.5 7.7 56.5 8 54 Z"
                        fill="currentColor"
                      />
                    </svg>
                  </div>
                  <span className="mt-1.5 text-[10px] text-neutral-600 font-medium truncate max-w-full text-center leading-tight">
                    {item.label}
                  </span>
                  <span className="text-[9px] font-mono text-neutral-400 tabular-nums leading-tight">
                    {item.imperial}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export function RandomHeightGenerator() {
  const t = useTranslations('tools.randomHeightGenerator.ui');

  const [engine, setEngine] = useState<SamplingEngine>('normal');
  const [group, setGroup] = useState<ProfileGroup>('human');
  const [presetId, setPresetId] = useState<HeightPresetId>('adultMale');
  const [meanCm, setMeanCm] = useState<number>(175.5);
  const [sdCm, setSdCm] = useState<number>(7.1);
  const [minCm, setMinCm] = useState<number>(145);
  const [maxCm, setMaxCm] = useState<number>(215);
  const [count, setCount] = useState<number>(6);
  const [primaryUnit, setPrimaryUnit] = useState<PrimaryUnit>('metric');

  const [result, setResult] = useState<HeightBatchResult | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number>(1);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isCopied, setIsCopied] = useState<boolean>(false);

  const applyPreset = useCallback((id: HeightPresetId) => {
    const cfg = getPresetConfig(id);
    setPresetId(cfg.id);
    setGroup(cfg.group);
    setMeanCm(cfg.meanCm);
    setSdCm(cfg.sdCm);
    setMinCm(cfg.minCm);
    setMaxCm(cfg.maxCm);
    setErrorMessage('');
  }, []);

  const handleGroupChange = useCallback(
    (nextGroup: ProfileGroup) => {
      setGroup(nextGroup);
      if (nextGroup === 'human') {
        applyPreset('adultMale');
      } else if (nextGroup === 'fantasy') {
        applyPreset('elf');
      } else {
        setPresetId('custom');
      }
    },
    [applyPreset]
  );

  const runGenerate = useCallback(
    (override?: {
      engine?: SamplingEngine;
      meanCm?: number;
      sdCm?: number;
      minCm?: number;
      maxCm?: number;
      count?: number;
    }) => {
      const e = override?.engine ?? engine;
      const mu = override?.meanCm ?? meanCm;
      const sd = override?.sdCm ?? sdCm;
      const lo = override?.minCm ?? minCm;
      const hi = override?.maxCm ?? maxCm;
      const n = override?.count ?? count;

      if (!Number.isFinite(lo) || !Number.isFinite(hi) || lo < ABS_MIN_CM || hi > ABS_MAX_CM) {
        setErrorMessage(t('errorRangeBounds', { min: ABS_MIN_CM, max: ABS_MAX_CM }));
        return;
      }
      if (lo >= hi) {
        setErrorMessage(t('errorMinMax'));
        return;
      }
      if (e === 'normal') {
        if (!Number.isFinite(mu) || mu < lo || mu > hi) {
          setErrorMessage(t('errorMeanInsideRange'));
          return;
        }
        if (!Number.isFinite(sd) || sd <= 0 || sd > 200) {
          setErrorMessage(t('errorSdInvalid'));
          return;
        }
      }

      setErrorMessage('');
      const batch = generateHeightBatch({
        engine: e,
        meanCm: mu,
        sdCm: sd,
        minCm: lo,
        maxCm: hi,
        count: n,
      });
      setResult(batch);
      setSelectedIndex(1);
    },
    [count, engine, maxCm, meanCm, minCm, sdCm, t]
  );

  // Run one initial client-side generation after mount (avoids SSR hydration mismatch)
  useEffect(() => {
    runGenerate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedSample: GeneratedHeightSample | null = useMemo(() => {
    if (!result || result.samples.length === 0) return null;
    return result.samples.find((s) => s.index === selectedIndex) ?? result.samples[0];
  }, [result, selectedIndex]);

  const silhouetteItems: SilhouetteItem[] = useMemo(() => {
    if (!result || result.samples.length === 0) return [];
    const avgFi = cmToFeetInches(result.referenceMeanCm);
    const list: SilhouetteItem[] = [
      {
        id: 'ref-avg',
        label: t('rulerAvgLabel'),
        cm: result.referenceMeanCm,
        imperial: avgFi.formatted,
        isReference: true,
      },
    ];

    const previewSamples = result.samples.slice(0, 5);
    if (
      selectedSample &&
      !previewSamples.some((s) => s.index === selectedSample.index)
    ) {
      previewSamples[previewSamples.length - 1] = selectedSample;
    }

    for (const s of previewSamples) {
      list.push({
        id: `sample-${s.index}`,
        label: `#${s.index}`,
        cm: s.cm,
        imperial: s.imperial,
        isSelected: selectedSample?.index === s.index,
      });
    }
    return list;
  }, [result, selectedSample, t]);

  const maxSilhouetteCm = useMemo(() => {
    if (silhouetteItems.length === 0) return 200;
    return Math.max(...silhouetteItems.map((i) => i.cm)) * 1.1;
  }, [silhouetteItems]);

  const buildCopyText = useCallback(() => {
    if (!result) return '';
    return result.samples
      .map(
        (s) =>
          `#${s.index}  ${formatCm(s.cm)} (${s.meters}) | ${s.imperial} | P${s.percentile}`
      )
      .join('\n');
  }, [result]);

  const buildCsvText = useCallback(() => {
    if (!result) return '';
    const header = [
      t('csvIndex'),
      t('csvCm'),
      t('csvMeters'),
      t('csvImperial'),
      t('csvPercentile'),
      t('csvDelta'),
    ]
      .map(csvCell)
      .join(',');
    const rows = result.samples.map((s) =>
      [
        String(s.index),
        s.cm.toFixed(1),
        (s.cm / 100).toFixed(2),
        s.imperial,
        `P${s.percentile}`,
        formatSignedDeltaCm(s.deltaFromMeanCm),
      ]
        .map(csvCell)
        .join(',')
    );
    return [header, ...rows].join('\n');
  }, [result, t]);

  const buildJsonText = useCallback(() => {
    if (!result) return '';
    const payload = {
      engine: result.engine,
      preset: presetId,
      referenceMeanCm: result.referenceMeanCm,
      referenceSdCm: result.referenceSdCm,
      boundsCm: { min: result.minCm, max: result.maxCm },
      stats: {
        count: result.stats.count,
        meanCm: result.stats.meanCm,
        medianCm: result.stats.medianCm,
        minCm: result.stats.minCm,
        maxCm: result.stats.maxCm,
        sdCm: result.stats.sdCm,
      },
      samples: result.samples.map((s) => ({
        index: s.index,
        cm: s.cm,
        meters: Number((s.cm / 100).toFixed(2)),
        feet: s.feet,
        inches: s.inches,
        imperial: s.imperial,
        percentile: s.percentile,
        deltaFromMeanCm: s.deltaFromMeanCm,
      })),
    };
    return JSON.stringify(payload, null, 2);
  }, [presetId, result]);

  const handleCopy = async () => {
    const ok = await copyText(buildCopyText());
    if (ok) {
      setIsCopied(true);
      window.setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const activePresets = group === 'human' ? HUMAN_PRESETS : group === 'fantasy' ? FANTASY_PRESETS : [];
  const maxBinCount = useMemo(() => {
    if (!result || result.stats.bins.length === 0) return 1;
    return Math.max(1, ...result.stats.bins.map((b) => b.count));
  }, [result]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 min-w-0">
      {/* Left column: sampling configuration */}
      <div className="lg:col-span-5 card p-4 sm:p-5 bg-white min-w-0 space-y-5">
        <OptionToggle
          label={t('engineLabel')}
          value={engine}
          onChange={(next) => {
            setEngine(next);
            setErrorMessage('');
          }}
          options={[
            { value: 'normal', label: t('engineNormal') },
            { value: 'uniform', label: t('engineUniform') },
          ]}
        />

        <OptionToggle
          label={t('profileGroupLabel')}
          value={group}
          onChange={handleGroupChange}
          options={[
            { value: 'human', label: t('groupHuman') },
            { value: 'fantasy', label: t('groupFantasy') },
            { value: 'custom', label: t('groupCustom') },
          ]}
        />

        {activePresets.length > 0 && (
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
              {t('presetLabel')}
            </span>
            <div className="grid grid-cols-2 gap-2 min-w-0">
              {activePresets.map((preset) => {
                const isSelected = presetId === preset.id;
                const fi = cmToFeetInches(preset.meanCm);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => applyPreset(preset.id)}
                    className={`rounded-xl border px-3 py-2.5 text-start transition-colors min-w-0 ${
                      isSelected
                        ? 'border-primary-500 bg-primary-50/80 text-primary-900 shadow-sm'
                        : 'border-neutral-200 bg-neutral-50/50 text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
                    }`}
                  >
                    <div dir="auto" className="text-xs sm:text-sm font-semibold break-words">
                      {t(`presets.${preset.id}`)}
                    </div>
                    <div
                      dir="ltr"
                      className="mt-0.5 text-[11px] font-mono text-neutral-500 tabular-nums truncate"
                    >
                      {engine === 'normal'
                        ? `μ ${preset.meanCm} cm (${fi.formatted})`
                        : `${preset.minCm}–${preset.maxCm} cm`}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Distribution parameters */}
        <div className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-3.5 space-y-3 min-w-0">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-600 break-words">
              {engine === 'normal' ? t('paramsNormalTitle') : t('paramsUniformTitle')}
            </span>
            <span dir="ltr" className="text-[11px] font-mono text-neutral-500 tabular-nums">
              {cmToFeetInches(minCm).formatted}–{cmToFeetInches(maxCm).formatted}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 min-w-0">
            {engine === 'normal' && (
              <>
                <label className="min-w-0 space-y-1">
                  <span dir="auto" className="block text-xs font-medium text-neutral-700 break-words">
                    {t('meanLabel')}
                  </span>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.5"
                    min={ABS_MIN_CM}
                    max={ABS_MAX_CM}
                    value={meanCm}
                    onChange={(e) => {
                      setMeanCm(Number(e.target.value));
                      setPresetId('custom');
                    }}
                    dir="ltr"
                    className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-2 text-sm font-mono tabular-nums text-neutral-900 focus:border-primary-500 focus:outline-none"
                  />
                </label>
                <label className="min-w-0 space-y-1">
                  <span dir="auto" className="block text-xs font-medium text-neutral-700 break-words">
                    {t('sdLabel')}
                  </span>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.5"
                    min={0.5}
                    max={200}
                    value={sdCm}
                    onChange={(e) => {
                      setSdCm(Number(e.target.value));
                      setPresetId('custom');
                    }}
                    dir="ltr"
                    className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-2 text-sm font-mono tabular-nums text-neutral-900 focus:border-primary-500 focus:outline-none"
                  />
                </label>
              </>
            )}

            <label className="min-w-0 space-y-1">
              <span dir="auto" className="block text-xs font-medium text-neutral-700 break-words">
                {t('minLabel')}
              </span>
              <input
                type="number"
                inputMode="decimal"
                step="1"
                min={ABS_MIN_CM}
                max={ABS_MAX_CM}
                value={minCm}
                onChange={(e) => {
                  setMinCm(Number(e.target.value));
                  setPresetId('custom');
                }}
                dir="ltr"
                className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-2 text-sm font-mono tabular-nums text-neutral-900 focus:border-primary-500 focus:outline-none"
              />
            </label>
            <label className="min-w-0 space-y-1">
              <span dir="auto" className="block text-xs font-medium text-neutral-700 break-words">
                {t('maxLabel')}
              </span>
              <input
                type="number"
                inputMode="decimal"
                step="1"
                min={ABS_MIN_CM}
                max={ABS_MAX_CM}
                value={maxCm}
                onChange={(e) => {
                  setMaxCm(Number(e.target.value));
                  setPresetId('custom');
                }}
                dir="ltr"
                className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-2 text-sm font-mono tabular-nums text-neutral-900 focus:border-primary-500 focus:outline-none"
              />
            </label>
          </div>
        </div>

        {/* Batch size and unit preference */}
        <div className="space-y-3 min-w-0">
          <NumberStepper
            label={t('countLabel')}
            value={count}
            onChange={setCount}
            min={1}
            max={MAX_BATCH_COUNT}
            hint={t('countHint')}
          />
          <div className="flex flex-wrap gap-1.5" dir="ltr">
            {QUICK_COUNTS.map((qty) => (
              <button
                key={qty}
                type="button"
                onClick={() => setCount(qty)}
                className={`rounded-md border px-2.5 py-1 text-xs font-mono tabular-nums transition-colors ${
                  count === qty
                    ? 'border-primary-500 bg-primary-50 text-primary-700 font-semibold'
                    : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
                }`}
              >
                ×{qty}
              </button>
            ))}
          </div>
        </div>

        <OptionToggle
          label={t('primaryUnitLabel')}
          value={primaryUnit}
          onChange={setPrimaryUnit}
          options={[
            { value: 'metric', label: t('unitMetric') },
            { value: 'imperial', label: t('unitImperial') },
          ]}
        />

        {errorMessage && (
          <p
            role="alert"
            dir="auto"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs sm:text-sm text-rose-700 break-words"
          >
            {errorMessage}
          </p>
        )}

        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => runGenerate()}
            className="btn btn-primary flex-1 min-w-[140px] justify-center"
          >
            {count === 1 ? t('generateOneButton') : t('generateBatchButton', { count })}
          </button>
          <button
            type="button"
            onClick={() => {
              setResult(null);
              setErrorMessage('');
            }}
            className="btn btn-secondary"
          >
            {t('clearButton')}
          </button>
        </div>
      </div>

      {/* Right column: live results, silhouette ruler, histogram, and exportable table */}
      <div
        aria-live="polite"
        className="lg:col-span-7 card p-4 sm:p-5 bg-white min-w-0 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <h2 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
            {t('resultsHeading')}
          </h2>

          {result && result.samples.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3"
              >
                {isCopied ? t('copied') : t('copyButton')}
              </button>
              <button
                type="button"
                onClick={() => downloadText('random_heights.csv', buildCsvText(), 'text/csv')}
                className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3"
              >
                {t('exportCsv')}
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadText('random_heights.json', buildJsonText(), 'application/json')
                }
                className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3"
              >
                {t('exportJson')}
              </button>
            </div>
          )}
        </div>

        {!result || !selectedSample ? (
          <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50/60 px-4 py-12 text-center">
            <p dir="auto" className="text-sm text-neutral-500 break-words">
              {t('emptyState')}
            </p>
          </div>
        ) : (
          <div className="space-y-5 min-w-0">
            {/* Spotlight single sample card */}
            <div className="rounded-2xl border border-primary-200 bg-gradient-to-br from-primary-50/70 via-white to-sky-50/60 p-4 sm:p-5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-primary-700">
                  {t('spotlightLabel', { index: selectedSample.index })}
                </span>
                <span
                  dir="ltr"
                  className="inline-flex items-center gap-1.5 rounded-full border border-primary-200 bg-white px-2.5 py-0.5 text-xs font-semibold font-mono text-primary-700 tabular-nums"
                >
                  P{selectedSample.percentile} · {formatSignedDeltaCm(selectedSample.deltaFromMeanCm)}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1 min-w-0" dir="ltr">
                {primaryUnit === 'metric' ? (
                  <>
                    <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 font-mono tabular-nums">
                      {formatCm(selectedSample.cm)}
                    </span>
                    <span className="text-lg sm:text-xl font-bold text-primary-700 font-mono tabular-nums">
                      {selectedSample.imperial}
                    </span>
                    <span className="text-sm font-mono text-neutral-500 tabular-nums">
                      ({selectedSample.meters})
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 font-mono tabular-nums">
                      {selectedSample.imperial}
                    </span>
                    <span className="text-lg sm:text-xl font-bold text-primary-700 font-mono tabular-nums">
                      {formatCm(selectedSample.cm)}
                    </span>
                    <span className="text-sm font-mono text-neutral-500 tabular-nums">
                      ({selectedSample.meters})
                    </span>
                  </>
                )}
              </div>

              <p dir="auto" className="mt-2 text-xs sm:text-sm text-neutral-600 break-words">
                {t('percentileSummary', {
                  percentile: selectedSample.percentile,
                  mean: `${result.referenceMeanCm.toFixed(1)} cm (${cmToFeetInches(result.referenceMeanCm).formatted})`,
                })}
              </p>
            </div>

            {/* Visual Silhouette Comparison Ruler */}
            <HeightSilhouetteRuler
              items={silhouetteItems}
              maxScaleCm={maxSilhouetteCm}
              title={t('rulerTitle')}
              subtitle={t('rulerSubtitle')}
            />

            {/* Batch Statistics & Distribution Histogram */}
            {result.samples.length > 1 && (
              <div className="space-y-4 min-w-0">
                <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 min-w-0">
                  <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 min-w-0">
                    <dt dir="auto" className="text-xs text-neutral-500 break-words">
                      {t('statMean')}
                    </dt>
                    <dd dir="ltr" className="mt-1 text-sm font-bold font-mono text-neutral-900 tabular-nums">
                      {result.stats.meanCm.toFixed(1)} cm
                    </dd>
                    <dd dir="ltr" className="text-[11px] font-mono text-neutral-500 tabular-nums">
                      {cmToFeetInches(result.stats.meanCm).formatted}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 min-w-0">
                    <dt dir="auto" className="text-xs text-neutral-500 break-words">
                      {t('statMin')}
                    </dt>
                    <dd dir="ltr" className="mt-1 text-sm font-bold font-mono text-neutral-900 tabular-nums">
                      {result.stats.minCm.toFixed(1)} cm
                    </dd>
                    <dd dir="ltr" className="text-[11px] font-mono text-neutral-500 tabular-nums">
                      {cmToFeetInches(result.stats.minCm).formatted}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 min-w-0">
                    <dt dir="auto" className="text-xs text-neutral-500 break-words">
                      {t('statMax')}
                    </dt>
                    <dd dir="ltr" className="mt-1 text-sm font-bold font-mono text-neutral-900 tabular-nums">
                      {result.stats.maxCm.toFixed(1)} cm
                    </dd>
                    <dd dir="ltr" className="text-[11px] font-mono text-neutral-500 tabular-nums">
                      {cmToFeetInches(result.stats.maxCm).formatted}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 min-w-0">
                    <dt dir="auto" className="text-xs text-neutral-500 break-words">
                      {t('statSd')}
                    </dt>
                    <dd dir="ltr" className="mt-1 text-sm font-bold font-mono text-neutral-900 tabular-nums">
                      ±{result.stats.sdCm.toFixed(1)} cm
                    </dd>
                    <dd dir="ltr" className="text-[11px] font-mono text-neutral-500 tabular-nums">
                      {cmToMeters(result.stats.medianCm)} med
                    </dd>
                  </div>
                </dl>

                {/* Histogram */}
                <div className="rounded-xl border border-neutral-200 bg-white p-3.5 sm:p-4 min-w-0 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                      {t('histogramTitle')}
                    </h3>
                    <span dir="ltr" className="text-xs font-mono text-neutral-500 tabular-nums">
                      n = {result.stats.count}
                    </span>
                  </div>
                  <div dir="ltr" className="grid gap-1.5 items-end h-32 pt-4" style={{ gridTemplateColumns: `repeat(${result.stats.bins.length}, minmax(0, 1fr))` }}>
                    {result.stats.bins.map((bin, idx) => {
                      const pctHeight = Math.max(6, Math.round((bin.count / maxBinCount) * 100));
                      return (
                        <div key={`${bin.minCm}-${idx}`} className="flex flex-col items-center justify-end h-full min-w-0">
                          <span className="text-[10px] font-mono text-neutral-600 tabular-nums mb-1">
                            {bin.count}
                          </span>
                          <div className="w-full flex-1 flex items-end">
                            <div
                              className="w-full rounded-t-md bg-primary-500/85 transition-all duration-300"
                              style={{ height: `${pctHeight}%` }}
                              title={`${bin.minCm}–${bin.maxCm} cm: ${bin.count} (${bin.pct}%)`}
                            />
                          </div>
                          <span className="mt-1.5 text-[9px] sm:text-[10px] font-mono text-neutral-500 tabular-nums truncate max-w-full">
                            {Math.round(bin.minCm)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Generated samples table */}
            <div className="space-y-2 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                  {t('samplesTableTitle', { count: result.samples.length })}
                </h3>
                <span dir="auto" className="text-xs text-neutral-500">
                  {t('samplesClickHint')}
                </span>
              </div>
              <div className="overflow-x-auto max-h-72 overflow-y-auto rounded-xl border border-neutral-200">
                <table className="w-full text-xs sm:text-sm">
                  <thead className="sticky top-0 bg-neutral-50 border-b border-neutral-200 z-10">
                    <tr>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-600">
                        #
                      </th>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-600">
                        {t('colMetric')}
                      </th>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-600">
                        {t('colImperial')}
                      </th>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-600">
                        {t('colPercentile')}
                      </th>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-600">
                        {t('colDelta')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {result.samples.map((sample) => {
                      const isActive = sample.index === selectedSample.index;
                      return (
                        <tr
                          key={sample.index}
                          onClick={() => setSelectedIndex(sample.index)}
                          className={`cursor-pointer transition-colors ${
                            isActive ? 'bg-primary-50/70' : 'hover:bg-neutral-50'
                          }`}
                        >
                          <td dir="ltr" className="px-2.5 py-2 font-mono text-neutral-500 tabular-nums">
                            {sample.index}
                          </td>
                          <td dir="ltr" className="px-2.5 py-2 font-mono font-semibold text-neutral-900 tabular-nums whitespace-nowrap">
                            {sample.cm.toFixed(1)} cm{' '}
                            <span className="font-normal text-neutral-400">({sample.meters})</span>
                          </td>
                          <td dir="ltr" className="px-2.5 py-2 font-mono text-neutral-800 tabular-nums whitespace-nowrap">
                            {sample.imperial}
                          </td>
                          <td dir="ltr" className="px-2.5 py-2 whitespace-nowrap">
                            <span className="rounded bg-primary-50 px-1.5 py-0.5 font-mono text-xs font-semibold text-primary-700 tabular-nums">
                              P{sample.percentile}
                            </span>
                          </td>
                          <td dir="ltr" className="px-2.5 py-2 font-mono text-neutral-600 tabular-nums whitespace-nowrap">
                            {formatSignedDeltaCm(sample.deltaFromMeanCm)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
