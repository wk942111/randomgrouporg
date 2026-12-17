'use client';

import { useState, useMemo, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { shuffle } from '@/utils/random';
import {
  DINOSAURS,
  HUMAN_HEIGHT_M,
  INITIAL_FEATURED_IDS,
  type Dinosaur,
  type DinosaurPeriod,
  type DinosaurDiet,
  type DinosaurClade,
  type DinosaurSize,
} from '@/utils/dinosaurData';

type FilterValue<T extends string> = 'all' | T;
type BatchCount = 1 | 3 | 6;
type QuizMaskMode = 'off' | 'diet' | 'period';

const BATCH_COUNTS: readonly BatchCount[] = [1, 3, 6];
const PERIOD_OPTIONS: readonly FilterValue<DinosaurPeriod>[] = ['all', 'triassic', 'jurassic', 'cretaceous'];
const DIET_OPTIONS: readonly FilterValue<DinosaurDiet>[] = ['all', 'carnivore', 'herbivore', 'omnivore'];
const CLADE_OPTIONS: readonly FilterValue<DinosaurClade>[] = [
  'all',
  'theropod',
  'sauropod',
  'ceratopsian',
  'stegosaur',
  'ankylosaur',
  'ornithopod',
];
const SIZE_OPTIONS: readonly FilterValue<DinosaurSize>[] = ['all', 'small', 'medium', 'large', 'giant'];
const QUIZ_OPTIONS: readonly QuizMaskMode[] = ['off', 'diet', 'period'];

const INITIAL_DINOSAURS: Dinosaur[] = INITIAL_FEATURED_IDS.map(
  (id) => DINOSAURS.find((d) => d.id === id) ?? DINOSAURS[0]
);

function escapeCsvCell(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function DinosaurGeneratorTool() {
  const t = useTranslations('tools.randomDinosaurGenerator.ui');

  const [period, setPeriod] = useState<FilterValue<DinosaurPeriod>>('all');
  const [diet, setDiet] = useState<FilterValue<DinosaurDiet>>('all');
  const [clade, setClade] = useState<FilterValue<DinosaurClade>>('all');
  const [size, setSize] = useState<FilterValue<DinosaurSize>>('all');
  const [count, setCount] = useState<BatchCount>(3);
  const [quizMask, setQuizMask] = useState<QuizMaskMode>('off');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [results, setResults] = useState<Dinosaur[]>(INITIAL_DINOSAURS);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const filteredPool = useMemo(() => {
    return DINOSAURS.filter((dino) => {
      if (period !== 'all' && dino.period !== period) return false;
      if (diet !== 'all' && dino.diet !== diet) return false;
      if (clade !== 'all' && dino.clade !== clade) return false;
      if (size !== 'all' && dino.size !== size) return false;
      return true;
    });
  }, [period, diet, clade, size]);

  const hasActiveFilters = period !== 'all' || diet !== 'all' || clade !== 'all' || size !== 'all';

  const handleGenerate = useCallback(
    (overridePool?: readonly Dinosaur[], overrideCount?: BatchCount) => {
      const pool = overridePool ?? filteredPool;
      const targetCount = overrideCount ?? count;
      if (pool.length === 0) {
        setResults([]);
        setRevealedIds({});
        return;
      }
      const picked = shuffle([...pool]).slice(0, Math.min(targetCount, pool.length));
      setResults(picked);
      setRevealedIds({});
    },
    [filteredPool, count]
  );

  const handleResetFilters = useCallback(() => {
    setPeriod('all');
    setDiet('all');
    setClade('all');
    setSize('all');
    const picked = shuffle([...DINOSAURS]).slice(0, count);
    setResults(picked);
    setRevealedIds({});
  }, [count]);

  const handleToggleReveal = useCallback((dinoId: string) => {
    setRevealedIds((prev) => ({ ...prev, [dinoId]: !prev[dinoId] }));
  }, []);

  const handleRevealAll = useCallback(() => {
    const next: Record<string, boolean> = {};
    for (const dino of results) {
      next[dino.id] = true;
    }
    setRevealedIds(next);
  }, [results]);

  const handleHideAll = useCallback(() => {
    setRevealedIds({});
  }, []);

  const formatWeight = useCallback(
    (weightKg: number): string => {
      if (weightKg >= 1000) {
        const tons = weightKg >= 10000 ? Math.round(weightKg / 1000).toString() : (weightKg / 1000).toFixed(1);
        return t('weightTons', { tons });
      }
      return t('weightKg', { kg: weightKg.toString() });
    },
    [t]
  );

  const buildPlainText = useCallback(
    (items: readonly Dinosaur[]): string => {
      return items
        .map((dino) => {
          const ratio = (dino.lengthM / HUMAN_HEIGHT_M).toFixed(1);
          return [
            `${dino.scientificName} (${dino.pronunciation})`,
            `${t('cardPeriod')}: ${t(`periods.${dino.period}`)} (${dino.mya})`,
            `${t('cardDiet')}: ${t(`diets.${dino.diet}`)}`,
            `${t('cardClade')}: ${t(`clades.${dino.clade}`)} (${t(`hipOrders.${dino.hipOrder}`)})`,
            `${t('cardSize')}: ${t('lengthMeters', { meters: dino.lengthM.toFixed(1) })} (${t('scaleRatio', { ratio })}) | ${formatWeight(dino.weightKg)}`,
            `${t('cardContinent')}: ${t(`continents.${dino.continent}`)}`,
            `${t('cardTrait')}: ${t(`traits.${dino.traitKey}`)}`,
          ].join('\n');
        })
        .join('\n\n---\n\n');
    },
    [t, formatWeight]
  );

  const buildCsvText = useCallback(
    (items: readonly Dinosaur[]): string => {
      const headers = [
        t('csvScientificName'),
        t('csvPronunciation'),
        t('cardPeriod'),
        t('csvTimeRange'),
        t('cardDiet'),
        t('cardClade'),
        t('csvHipOrder'),
        t('csvLengthM'),
        t('csvWeightKg'),
        t('cardContinent'),
        t('cardTrait'),
      ];
      const rows = items.map((dino) => [
        dino.scientificName,
        dino.pronunciation,
        t(`periods.${dino.period}`),
        dino.mya,
        t(`diets.${dino.diet}`),
        t(`clades.${dino.clade}`),
        t(`hipOrders.${dino.hipOrder}`),
        dino.lengthM.toFixed(1),
        String(dino.weightKg),
        t(`continents.${dino.continent}`),
        t(`traits.${dino.traitKey}`),
      ]);
      return [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
    },
    [t]
  );

  const triggerCopy = useCallback(async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  }, []);

  const triggerDownload = useCallback((content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }, []);

  const dietBadgeStyle = (d: DinosaurDiet): string => {
    if (d === 'carnivore') return 'bg-rose-50 text-rose-800 border-rose-200';
    if (d === 'herbivore') return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    return 'bg-amber-50 text-amber-800 border-amber-200';
  };

  const periodBadgeStyle = (p: DinosaurPeriod): string => {
    if (p === 'triassic') return 'bg-orange-50 text-orange-800 border-orange-200';
    if (p === 'jurassic') return 'bg-sky-50 text-sky-800 border-sky-200';
    return 'bg-violet-50 text-violet-800 border-violet-200';
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* 筛选与控制面板 */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span
              dir="auto"
              className="inline-flex items-center rounded-full bg-primary-50 border border-primary-200 px-3 py-1 text-xs sm:text-sm font-semibold text-primary-800 tabular-nums"
            >
              {t('poolStatus', { count: filteredPool.length, total: DINOSAURS.length })}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs sm:text-sm font-medium text-neutral-600 hover:text-primary-700 underline underline-offset-2 transition-colors"
              >
                {t('resetFilters')}
              </button>
            )}
          </div>

          {/* 卡片数量选择 */}
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span dir="auto" className="text-xs sm:text-sm font-medium text-neutral-600">
              {t('countLabel')}
            </span>
            <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5">
              {BATCH_COUNTS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setCount(n)}
                  aria-pressed={count === n}
                  className={`px-2.5 py-1 text-xs sm:text-sm font-semibold rounded-md transition-colors tabular-nums ${
                    count === n
                      ? 'bg-primary-600 text-white shadow-sm'
                      : 'text-neutral-700 hover:text-neutral-900'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 4 维精准筛选器 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 min-w-0">
          <label className="flex flex-col gap-1.5 min-w-0">
            <span dir="auto" className="text-xs font-semibold text-neutral-700">
              {t('filterPeriod')}
            </span>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value as FilterValue<DinosaurPeriod>)}
              className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            >
              {PERIOD_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 'all' ? t('allOption') : t(`periods.${opt}`)}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 min-w-0">
            <span dir="auto" className="text-xs font-semibold text-neutral-700">
              {t('filterDiet')}
            </span>
            <select
              value={diet}
              onChange={(e) => setDiet(e.target.value as FilterValue<DinosaurDiet>)}
              className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            >
              {DIET_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 'all' ? t('allOption') : t(`diets.${opt}`)}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 min-w-0">
            <span dir="auto" className="text-xs font-semibold text-neutral-700">
              {t('filterClade')}
            </span>
            <select
              value={clade}
              onChange={(e) => setClade(e.target.value as FilterValue<DinosaurClade>)}
              className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            >
              {CLADE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 'all' ? t('allOption') : t(`clades.${opt}`)}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 min-w-0">
            <span dir="auto" className="text-xs font-semibold text-neutral-700">
              {t('filterSize')}
            </span>
            <select
              value={size}
              onChange={(e) => setSize(e.target.value as FilterValue<DinosaurSize>)}
              className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            >
              {SIZE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 'all' ? t('allOption') : t(`sizes.${opt}`)}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* 课堂快问快答遮挡模式 + 生成/导出操作条 */}
        <div className="pt-3 border-t border-neutral-100 flex flex-col gap-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span dir="auto" className="text-xs sm:text-sm font-semibold text-neutral-700">
                {t('quizModeLabel')}
              </span>
              <div className="inline-flex flex-wrap rounded-lg border border-neutral-200 bg-neutral-50 p-0.5 gap-0.5">
                {QUIZ_OPTIONS.map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setQuizMask(mode);
                      setRevealedIds({});
                    }}
                    aria-pressed={quizMask === mode}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                      quizMask === mode
                        ? 'bg-neutral-900 text-white shadow-sm'
                        : 'text-neutral-700 hover:text-neutral-900'
                    }`}
                  >
                    {t(`quizModes.${mode}`)}
                  </button>
                ))}
              </div>
            </div>

            {quizMask !== 'off' && results.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleRevealAll}
                  className="rounded-lg border border-primary-200 bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-800 hover:bg-primary-100 transition-colors"
                >
                  {t('revealAll')}
                </button>
                <button
                  type="button"
                  onClick={handleHideAll}
                  className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
                >
                  {t('hideAll')}
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => handleGenerate()}
              disabled={filteredPool.length === 0}
              className="btn-primary flex-1 sm:flex-none min-w-[160px] px-5 py-2.5 text-sm sm:text-base font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {t('generateButton')}
            </button>

            {results.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => triggerCopy(buildPlainText(results), 'all')}
                  className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
                >
                  {copiedKey === 'all' ? t('copied') : t('copyAll')}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerDownload(
                      buildPlainText(results),
                      'random-dinosaurs.txt',
                      'text/plain;charset=utf-8'
                    )
                  }
                  className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
                >
                  {t('exportTxt')}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerDownload(
                      `\uFEFF${buildCsvText(results)}`,
                      'random-dinosaurs.csv',
                      'text/csv;charset=utf-8'
                    )
                  }
                  className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
                >
                  {t('exportCsv')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 结果展示区 */}
      <div aria-live="polite" className="min-w-0">
        {results.length === 0 ? (
          <div className="card p-6 bg-white text-center space-y-3">
            <p dir="auto" className="text-sm sm:text-base font-medium text-neutral-700">
              {t('emptyState')}
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-colors"
            >
              {t('resetFilters')}
            </button>
          </div>
        ) : (
          <div
            className={`grid gap-4 min-w-0 ${
              results.length === 1
                ? 'grid-cols-1'
                : results.length === 2
                  ? 'grid-cols-1 md:grid-cols-2'
                  : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {results.map((dino) => {
              const isRevealed = Boolean(revealedIds[dino.id]);
              const maskDiet = quizMask === 'diet' && !isRevealed;
              const maskPeriod = quizMask === 'period' && !isRevealed;

              const maxScaleM = Math.max(dino.lengthM, HUMAN_HEIGHT_M);
              const dinoPct = Math.max(8, Math.round((dino.lengthM / maxScaleM) * 100));
              const humanPct = Math.max(5, Math.round((HUMAN_HEIGHT_M / maxScaleM) * 100));
              const ratioText = (dino.lengthM / HUMAN_HEIGHT_M).toFixed(1);

              return (
                <article
                  key={dino.id}
                  className="card p-4 sm:p-5 bg-white flex flex-col justify-between gap-4 min-w-0 border border-neutral-200 hover:border-primary-300 transition-colors"
                >
                  <div className="space-y-3.5 min-w-0">
                    {/* 学名与读音 */}
                    <div className="flex items-start justify-between gap-2 min-w-0">
                      <div className="min-w-0">
                        <h3
                          dir="ltr"
                          className="text-lg sm:text-xl font-bold italic text-neutral-900 break-words text-start"
                        >
                          {dino.scientificName}
                        </h3>
                        <p
                          dir="ltr"
                          className="mt-0.5 text-xs font-mono text-neutral-500 break-words text-start"
                        >
                          {dino.pronunciation}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => triggerCopy(buildPlainText([dino]), dino.id)}
                        className="shrink-0 rounded-md border border-neutral-200 bg-neutral-50 px-2 py-1 text-xs font-medium text-neutral-600 hover:bg-neutral-100 transition-colors"
                      >
                        {copiedKey === dino.id ? t('copied') : t('copyCard')}
                      </button>
                    </div>

                    {/* 标签行：年代 / 食性 / 支系 */}
                    <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                      {maskPeriod ? (
                        <button
                          type="button"
                          onClick={() => handleToggleReveal(dino.id)}
                          className="inline-flex items-center rounded-full border border-dashed border-primary-400 bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-800 hover:bg-primary-100 transition-colors"
                        >
                          {t('clickToRevealPeriod')}
                        </button>
                      ) : (
                        <span
                          dir="auto"
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${periodBadgeStyle(dino.period)}`}
                        >
                          <span>{t(`periods.${dino.period}`)}</span>
                          <span dir="ltr" className="opacity-75 font-mono text-[11px]">
                            ({dino.mya})
                          </span>
                        </span>
                      )}

                      {maskDiet ? (
                        <button
                          type="button"
                          onClick={() => handleToggleReveal(dino.id)}
                          className="inline-flex items-center rounded-full border border-dashed border-primary-400 bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-800 hover:bg-primary-100 transition-colors"
                        >
                          {t('clickToRevealDiet')}
                        </button>
                      ) : (
                        <span
                          dir="auto"
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${dietBadgeStyle(dino.diet)}`}
                        >
                          {t(`diets.${dino.diet}`)}
                        </span>
                      )}

                      <span
                        dir="auto"
                        className="inline-flex items-center rounded-full border border-neutral-200 bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-700"
                      >
                        {t(`clades.${dino.clade}`)}
                      </span>
                    </div>

                    {/* 体长、体重与 1.75m 成年人身高可视化比例条 */}
                    <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3 space-y-2.5 min-w-0">
                      <div className="grid grid-cols-2 gap-2 min-w-0">
                        <div className="min-w-0">
                          <div dir="auto" className="text-[11px] font-medium text-neutral-500">
                            {t('cardLength')}
                          </div>
                          <div dir="ltr" className="text-sm font-bold text-neutral-900 tabular-nums text-start">
                            {t('lengthMeters', { meters: dino.lengthM.toFixed(1) })}
                          </div>
                        </div>
                        <div className="min-w-0">
                          <div dir="auto" className="text-[11px] font-medium text-neutral-500">
                            {t('cardWeight')}
                          </div>
                          <div dir="ltr" className="text-sm font-bold text-neutral-900 tabular-nums text-start">
                            {formatWeight(dino.weightKg)}
                          </div>
                        </div>
                      </div>

                      {/* 成年人 1.75m 比例尺 */}
                      <div className="space-y-1.5 pt-1 border-t border-neutral-200/70 min-w-0">
                        <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-600 min-w-0">
                          <span dir="auto" className="truncate font-medium">
                            {t('humanScaleTitle')}
                          </span>
                          <span dir="ltr" className="shrink-0 font-mono font-semibold text-primary-700 tabular-nums">
                            {t('scaleRatio', { ratio: ratioText })}
                          </span>
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center gap-2 min-w-0">
                            <span dir="auto" className="w-16 shrink-0 text-[11px] text-neutral-600 truncate">
                              {t('humanLabel')}
                            </span>
                            <div className="flex-1 h-2.5 rounded-full bg-neutral-200 overflow-hidden min-w-0">
                              <div
                                className="h-full rounded-full bg-neutral-500"
                                style={{ width: `${humanPct}%` }}
                              />
                            </div>
                            <span dir="ltr" className="w-11 shrink-0 text-[11px] font-mono text-neutral-600 text-end tabular-nums">
                              1.75m
                            </span>
                          </div>

                          <div className="flex items-center gap-2 min-w-0">
                            <span dir="ltr" className="w-16 shrink-0 text-[11px] font-medium text-primary-800 truncate text-start">
                              {dino.genus}
                            </span>
                            <div className="flex-1 h-2.5 rounded-full bg-neutral-200 overflow-hidden min-w-0">
                              <div
                                className="h-full rounded-full bg-primary-600"
                                style={{ width: `${dinoPct}%` }}
                              />
                            </div>
                            <span dir="ltr" className="w-11 shrink-0 text-[11px] font-mono text-primary-800 font-semibold text-end tabular-nums">
                              {dino.lengthM.toFixed(1)}m
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 发现大洲、骨盆目与标志性解剖特征 */}
                    <dl className="space-y-2 text-xs sm:text-sm min-w-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-1 border-b border-neutral-100 pb-1.5">
                        <dt dir="auto" className="font-medium text-neutral-500">
                          {t('cardContinent')}
                        </dt>
                        <dd dir="auto" className="font-semibold text-neutral-800">
                          {t(`continents.${dino.continent}`)}
                        </dd>
                      </div>
                      <div className="flex flex-wrap items-baseline justify-between gap-1 border-b border-neutral-100 pb-1.5">
                        <dt dir="auto" className="font-medium text-neutral-500">
                          {t('cardHipOrder')}
                        </dt>
                        <dd dir="auto" className="font-semibold text-neutral-800">
                          {t(`hipOrders.${dino.hipOrder}`)}
                        </dd>
                      </div>
                      <div className="space-y-1">
                        <dt dir="auto" className="font-medium text-neutral-500">
                          {t('cardTrait')}
                        </dt>
                        <dd dir="auto" className="text-neutral-700 leading-relaxed break-words">
                          {t(`traits.${dino.traitKey}`)}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* 课堂模式单卡翻开按钮 */}
                  {quizMask !== 'off' && (
                    <button
                      type="button"
                      onClick={() => handleToggleReveal(dino.id)}
                      className="w-full rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-xs font-semibold text-primary-800 hover:bg-primary-100 transition-colors"
                    >
                      {isRevealed ? t('hideCardAnswer') : t('revealCardAnswer')}
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
