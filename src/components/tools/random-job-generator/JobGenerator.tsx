'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { ResultToolbar } from '../shared/ResultToolbar';
import { copyText, csvCell, downloadText } from '@/utils/download';
import { shuffle } from '@/utils/random';
import { JobCard } from './JobCard';
import {
  JOB_CATEGORIES,
  JOBS_PER_CATEGORY,
  MODERN_CATEGORIES,
  TOTAL_JOBS,
  drawJobs,
  parseJobs,
  type JobBank,
  type JobCategory,
  type JobItem,
  type ResultJob,
} from './jobs';

const MIN_COUNT = 1;
const MAX_COUNT = 20;
const DEFAULT_COUNT = 5;
const FAVORITES_STORAGE_KEY = 'randomgroup:job-generator:favorites';

/** 随机职业生成器交互组件 */
export function JobGenerator() {
  const t = useTranslations('tools.jobGenerator.ui');
  const excludeDrawnId = useId();

  const allJobs = useMemo(
    () => parseJobs(t.raw('jobs') as JobBank),
    // 文案在当前页面生命周期内固定
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const jobsById = useMemo(() => {
    const map = new Map<string, JobItem>();
    allJobs.forEach((job) => map.set(job.id, job));
    return map;
  }, [allJobs]);

  const [selectedCategories, setSelectedCategories] = useState<JobCategory[]>([...JOB_CATEGORIES]);
  const [count, setCount] = useState(DEFAULT_COUNT);
  const [excludeDrawn, setExcludeDrawn] = useState(false);

  const [results, setResults] = useState<ResultJob[]>([]);
  const [drawnIds, setDrawnIds] = useState<ReadonlySet<string>>(() => new Set<string>());
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [favoritesCopied, setFavoritesCopied] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const favCopyTimerRef = useRef<number>();

  useEffect(() => () => window.clearTimeout(favCopyTimerRef.current), []);

  // 挂载后生成初始 5 个职业并恢复本地收藏，避免服务端与客户端水合不一致
  useEffect(() => {
    const { results: initial } = drawJobs(allJobs, DEFAULT_COUNT, []);
    setResults(initial);

    try {
      const saved = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(
            (id): id is string => typeof id === 'string' && jobsById.has(id)
          );
          setFavoriteIds(Array.from(new Set(valid)));
        }
      }
    } catch {
      // 隐私模式或禁用本地存储时忽略异常
    }
  }, [allJobs, jobsById]);

  const persistFavorites = (nextIds: string[]) => {
    setFavoriteIds(nextIds);
    try {
      if (nextIds.length > 0) {
        window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(nextIds));
      } else {
        window.localStorage.removeItem(FAVORITES_STORAGE_KEY);
      }
    } catch {
      // 忽略本地存储写入异常
    }
  };

  const categoryPool = useMemo(() => {
    if (selectedCategories.length === 0) return [];
    const allowed = new Set<JobCategory>(selectedCategories);
    return allJobs.filter((job) => allowed.has(job.category));
  }, [allJobs, selectedCategories]);

  const availablePool = useMemo(
    () => (excludeDrawn ? categoryPool.filter((job) => !drawnIds.has(job.id)) : categoryPool),
    [categoryPool, excludeDrawn, drawnIds]
  );

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);
  const favoriteJobs = useMemo(
    () =>
      favoriteIds
        .map((id) => jobsById.get(id))
        .filter((job): job is JobItem => job !== undefined),
    [favoriteIds, jobsById]
  );

  const lockedCount = results.filter((job) => job.locked).length;
  const allSelected = selectedCategories.length === JOB_CATEGORIES.length;
  const isModernOnlySelected =
    selectedCategories.length === MODERN_CATEGORIES.length &&
    MODERN_CATEGORIES.every((cat) => selectedCategories.includes(cat));

  const categoryLabel = (category: JobCategory) => t(`categories.${category}`);

  const toggleCategory = (category: JobCategory) => {
    setNotice(null);
    setSelectedCategories((current) =>
      current.includes(category)
        ? current.filter((item) => item !== category)
        : JOB_CATEGORIES.filter((item) => item === category || current.includes(item))
    );
  };

  const selectAllCategories = () => {
    setNotice(null);
    setSelectedCategories([...JOB_CATEGORIES]);
  };

  const selectModernCategories = () => {
    setNotice(null);
    setSelectedCategories([...MODERN_CATEGORIES]);
  };

  const handleGenerate = () => {
    if (selectedCategories.length === 0) {
      setNotice(t('errorNoField'));
      return;
    }
    if (lockedCount >= count) {
      setResults(results.filter((job) => job.locked).slice(0, count));
      setNotice(t('errorAllLocked'));
      return;
    }

    const lockedIds = new Set(results.filter((job) => job.locked).map((job) => job.id));
    const usable = availablePool.filter((job) => !lockedIds.has(job.id));

    if (usable.length === 0) {
      setNotice(t('errorPoolExhausted'));
      return;
    }

    const { results: nextResults, newlyDrawn } = drawJobs(usable, count, results);
    setResults(nextResults);

    if (excludeDrawn && newlyDrawn.length > 0) {
      setDrawnIds((prev) => {
        const next = new Set(prev);
        newlyDrawn.forEach((job) => next.add(job.id));
        return next;
      });
    }

    setNotice(
      nextResults.length < count
        ? t('errorNotEnough', { count: nextResults.length, requested: count })
        : null
    );
  };

  const handleReplace = (index: number) => {
    if (selectedCategories.length === 0) {
      setNotice(t('errorNoField'));
      return;
    }
    const shownIds = new Set(results.map((job) => job.id));
    const candidates = availablePool.filter((job) => !shownIds.has(job.id));
    if (candidates.length === 0) {
      setNotice(t('errorReplaceNone'));
      return;
    }
    const [replacement] = shuffle(candidates);
    setNotice(null);
    setResults(results.map((job, i) => (i === index ? { ...replacement, locked: false } : job)));
    if (excludeDrawn) {
      setDrawnIds((prev) => {
        const next = new Set(prev);
        next.add(replacement.id);
        return next;
      });
    }
  };

  const handleToggleLock = (index: number) => {
    setNotice(null);
    setResults(results.map((job, i) => (i === index ? { ...job, locked: !job.locked } : job)));
  };

  const handleToggleFavorite = (jobId: string) => {
    if (favoriteSet.has(jobId)) {
      persistFavorites(favoriteIds.filter((id) => id !== jobId));
    } else {
      persistFavorites([...favoriteIds, jobId]);
    }
  };

  const handleClear = () => {
    setResults([]);
    setNotice(null);
  };

  const handleResetDrawn = () => {
    setDrawnIds(new Set());
    setNotice(null);
  };

  const formatJobsPlainText = (items: readonly JobItem[]): string => {
    if (items.length === 0) return '';
    if (items.length === 1) {
      const item = items[0];
      return `${item.name} (${categoryLabel(item.category)}) — ${item.description}`;
    }
    return items
      .map(
        (item, index) =>
          `${index + 1}. ${item.name} (${categoryLabel(item.category)}) — ${item.description}`
      )
      .join('\n');
  };

  const formatJobsCsv = (items: readonly JobItem[]): string => {
    const header = [t('csvJob'), t('csvField'), t('csvDescription')].map(csvCell).join(',');
    const rows = items.map((item) =>
      [item.name, categoryLabel(item.category), item.description].map(csvCell).join(',')
    );
    return [header, ...rows].join('\n');
  };

  const handleCopyFavorites = async () => {
    if (favoriteJobs.length === 0) return;
    const ok = await copyText(formatJobsPlainText(favoriteJobs));
    if (!ok) return;
    setFavoritesCopied(true);
    window.clearTimeout(favCopyTimerRef.current);
    favCopyTimerRef.current = window.setTimeout(() => setFavoritesCopied(false), 1800);
  };

  const presetButtonClass = (isActive: boolean) =>
    `px-3 py-1.5 text-sm rounded-full border transition-colors ${
      isActive
        ? 'bg-primary-600 border-primary-600 text-white font-medium'
        : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
    }`;

  const chipButtonClass = (isActive: boolean) =>
    `px-3 py-1.5 text-sm rounded-full border transition-colors text-start ${
      isActive
        ? 'bg-primary-50 border-primary-300 text-primary-700 font-medium'
        : 'bg-white border-neutral-200 text-neutral-500 hover:border-primary-300'
    }`;

  const linkClass = 'text-primary-600 hover:text-primary-700 underline underline-offset-2';

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置区 */}
        <div className="lg:w-2/5 space-y-6 min-w-0">
          <fieldset className="space-y-3">
            <legend className="block text-sm font-medium text-neutral-700">
              {t('fieldsLabel')}
            </legend>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={allSelected}
                onClick={selectAllCategories}
                className={presetButtonClass(allSelected)}
              >
                {t('allFields')}
              </button>
              <button
                type="button"
                aria-pressed={isModernOnlySelected}
                onClick={selectModernCategories}
                className={presetButtonClass(isModernOnlySelected)}
              >
                {t('modernOnly')}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {JOB_CATEGORIES.map((category) => {
                const isActive = selectedCategories.includes(category);
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => toggleCategory(category)}
                    className={chipButtonClass(isActive)}
                  >
                    <span dir="auto">{categoryLabel(category)}</span>{' '}
                    <span className="text-xs opacity-70 tabular-nums">({JOBS_PER_CATEGORY})</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <NumberStepper
            label={t('countLabel', { max: MAX_COUNT })}
            value={count}
            onChange={(next) => {
              setCount(Math.round(next));
              setNotice(null);
            }}
            min={MIN_COUNT}
            max={MAX_COUNT}
            hint={t('countHint', { max: MAX_COUNT })}
          />

          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <input
                id={excludeDrawnId}
                type="checkbox"
                checked={excludeDrawn}
                onChange={(event) => {
                  const checked = event.target.checked;
                  setExcludeDrawn(checked);
                  if (checked && results.length > 0) {
                    setDrawnIds((prev) => {
                      const next = new Set(prev);
                      results.forEach((job) => next.add(job.id));
                      return next;
                    });
                  }
                  setNotice(null);
                }}
                className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
              />
              <label
                htmlFor={excludeDrawnId}
                dir="auto"
                className="text-sm font-medium text-neutral-700 break-words"
              >
                {t('excludeDrawnLabel')}
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-neutral-500">
              <span dir="auto">
                {t('availableCount', { count: availablePool.length, total: TOTAL_JOBS })}
              </span>
              {excludeDrawn && drawnIds.size > 0 && (
                <button type="button" onClick={handleResetDrawn} className={linkClass}>
                  {t('resetDrawnButton')}
                </button>
              )}
            </div>
          </div>

          {notice && (
            <p
              role="alert"
              dir="auto"
              className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900 break-words"
            >
              {notice}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleGenerate}
              className="btn btn-primary flex-1 sm:flex-none"
            >
              {results.length > 0 ? t('regenerateButton') : t('generateButton')}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="btn btn-secondary flex-1 sm:flex-none hover:text-red-600"
            >
              {t('clearButton')}
            </button>
          </div>
        </div>

        {/* 结果区 */}
        <div className="lg:w-3/5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
            {results.length > 0 && (
              <ResultToolbar
                getText={() => formatJobsPlainText(results)}
                getCsv={() => formatJobsCsv(results)}
                fileName="random_jobs"
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          <div
            className="min-h-[300px] bg-neutral-50 rounded-lg p-3 sm:p-4"
            aria-live="polite"
          >
            {results.length > 0 ? (
              <ol className={`grid gap-3 ${results.length > 1 ? 'sm:grid-cols-2' : ''}`}>
                {results.map((job, index) => (
                  <li key={index} className="min-w-0">
                    <JobCard
                      job={job}
                      categoryLabel={categoryLabel(job.category)}
                      isLarge={results.length === 1}
                      isFavorite={favoriteSet.has(job.id)}
                      labels={{
                        copy: t('copyJob'),
                        copied: t('copied'),
                        favorite: favoriteSet.has(job.id)
                          ? t('unfavoriteJob')
                          : t('favoriteJob'),
                        replace: t('replaceJob'),
                        lock: job.locked ? t('unlockJob') : t('lockJob'),
                      }}
                      onToggleFavorite={() => handleToggleFavorite(job.id)}
                      onReplace={() => handleReplace(index)}
                      onToggleLock={() => handleToggleLock(index)}
                    />
                  </li>
                ))}
              </ol>
            ) : (
              <div className="h-[268px] flex items-center justify-center text-center text-neutral-400 px-4">
                {t('empty')}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-neutral-500">
            <p dir="auto" className="break-words">
              {t('actionsHint')}
            </p>
            {lockedCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  setNotice(null);
                  setResults(results.map((job) => ({ ...job, locked: false })));
                }}
                className={linkClass}
              >
                {t('unlockAll')}
              </button>
            )}
          </div>

          {favoriteJobs.length > 0 && (
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-neutral-900">
                  {t('favoritesTitle', { count: favoriteJobs.length })}
                </h3>
                <div className="flex flex-wrap gap-3 text-xs">
                  <button type="button" onClick={handleCopyFavorites} className={linkClass}>
                    {favoritesCopied ? t('copied') : t('copyFavorites')}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadText('favorite_jobs.txt', formatJobsPlainText(favoriteJobs))
                    }
                    className={linkClass}
                  >
                    {t('exportTxt')}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadText(
                        'favorite_jobs.csv',
                        formatJobsCsv(favoriteJobs),
                        'text/csv'
                      )
                    }
                    className={linkClass}
                  >
                    {t('exportCsv')}
                  </button>
                  <button
                    type="button"
                    onClick={() => persistFavorites([])}
                    className="text-neutral-500 hover:text-red-600 underline underline-offset-2"
                  >
                    {t('clearFavorites')}
                  </button>
                </div>
              </div>
              <ul className="flex flex-wrap gap-2">
                {favoriteJobs.map((job) => (
                  <li key={job.id} className="max-w-full">
                    <button
                      type="button"
                      onClick={() => handleToggleFavorite(job.id)}
                      title={t('unfavoriteJob')}
                      dir="auto"
                      className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1 text-sm text-neutral-800 hover:border-neutral-300"
                    >
                      <span className="truncate">{job.name}</span>
                      <span aria-hidden="true" className="text-neutral-400 shrink-0">
                        ×
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
