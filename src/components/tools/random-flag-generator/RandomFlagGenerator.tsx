'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { FlagSvg } from '@/components/tools/random-flag-generator/FlagSvg';
import { NumberStepper } from '@/components/tools/shared/NumberStepper';
import { OptionToggle } from '@/components/tools/shared/OptionToggle';
import { ResultToolbar } from '@/components/tools/shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  WORLD_FLAGS,
  createQuizRound,
  drawRandomFlags,
  filterFlags,
  getInitialShowcaseFlags,
  type FlagColor,
  type FlagContinent,
  type FlagPattern,
  type QuizRound,
  type WorldFlagRecord,
} from '@/utils/worldFlags';

type ToolMode = 'explore' | 'quiz';

const CONTINENTS: Array<FlagContinent | 'all'> = [
  'all',
  'africa',
  'asia',
  'europe',
  'northAmerica',
  'southAmerica',
  'oceania',
];

const COLORS: Array<{ value: FlagColor | 'all'; swatch?: string }> = [
  { value: 'all' },
  { value: 'red', swatch: '#CE1126' },
  { value: 'blue', swatch: '#0038A8' },
  { value: 'green', swatch: '#007A3D' },
  { value: 'yellow', swatch: '#FCD116' },
  { value: 'white', swatch: '#FFFFFF' },
  { value: 'black', swatch: '#111111' },
];

const PATTERNS: Array<FlagPattern | 'all'> = [
  'all',
  'tricolor',
  'cross',
  'starCrescent',
  'stripes',
  'emblem',
];

const BEST_STREAK_STORAGE_KEY = 'rg_flag_quiz_best_streak_v1';

function formatTimer(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function RandomFlagGenerator() {
  const t = useTranslations('tools.randomFlagGenerator.ui');

  const [mode, setMode] = useState<ToolMode>('explore');
  const [continent, setContinent] = useState<FlagContinent | 'all'>('all');
  const [color, setColor] = useState<FlagColor | 'all'>('all');
  const [pattern, setPattern] = useState<FlagPattern | 'all'>('all');
  const [drawCount, setDrawCount] = useState<number>(4);

  // Deterministic initial showcase to guarantee zero SSR hydration mismatch
  const [drawnFlags, setDrawnFlags] = useState<WorldFlagRecord[]>(() =>
    getInitialShowcaseFlags(4)
  );
  const [hasDrawnOnce, setHasDrawnOnce] = useState<boolean>(false);

  // Quiz state
  const [quizRound, setQuizRound] = useState<QuizRound | null>(null);
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [answeredCount, setAnsweredCount] = useState<number>(0);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [quizRunning, setQuizRunning] = useState<boolean>(false);

  const filteredPool = useMemo(
    () => filterFlags({ continent, color, pattern }),
    [continent, color, pattern]
  );

  // Load saved best streak on client mount safely
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(BEST_STREAK_STORAGE_KEY);
      if (saved) {
        const parsed = Number.parseInt(saved, 10);
        if (Number.isFinite(parsed) && parsed > 0) {
          setBestStreak(parsed);
        }
      }
    } catch {
      // Ignore storage access errors in private browsing modes
    }
  }, []);

  // Quiz session timer
  useEffect(() => {
    if (mode !== 'quiz' || !quizRunning) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode, quizRunning]);

  const handleDraw = () => {
    if (filteredPool.length === 0) {
      setDrawnFlags([]);
      setHasDrawnOnce(true);
      return;
    }
    const nextFlags = drawRandomFlags(filteredPool, drawCount);
    setDrawnFlags(nextFlags);
    setHasDrawnOnce(true);
  };

  const handleResetFilters = () => {
    setContinent('all');
    setColor('all');
    setPattern('all');
  };

  const startNextQuizRound = (excludeCode?: string) => {
    const nextRound = createQuizRound(filteredPool, excludeCode);
    setQuizRound(nextRound);
    setSelectedCode(null);
    setQuizRunning(true);
  };

  const handleModeChange = (nextMode: ToolMode) => {
    setMode(nextMode);
    if (nextMode === 'quiz' && !quizRound) {
      startNextQuizRound();
    }
  };

  const handleQuizAnswer = (optionCode: string) => {
    if (!quizRound || selectedCode !== null) return;
    setSelectedCode(optionCode);
    setAnsweredCount((prev) => prev + 1);

    if (optionCode === quizRound.target.code) {
      setCorrectCount((prev) => prev + 1);
      setStreak((prev) => {
        const nextStreak = prev + 1;
        if (nextStreak > bestStreak) {
          setBestStreak(nextStreak);
          try {
            window.localStorage.setItem(BEST_STREAK_STORAGE_KEY, String(nextStreak));
          } catch {
            // Ignore storage errors
          }
        }
        return nextStreak;
      });
    } else {
      setStreak(0);
    }
  };

  const handleResetQuiz = () => {
    setStreak(0);
    setCorrectCount(0);
    setAnsweredCount(0);
    setElapsedSeconds(0);
    startNextQuizRound();
  };

  const getExportText = () => {
    const header = t('exportSummary', { count: drawnFlags.length });
    const lines = drawnFlags.map(
      (flag, idx) =>
        `${idx + 1}. ${flag.name} (${flag.code}) — ${t('labelCapital')}: ${flag.capital} | ${t(
          `continents.${flag.continent}`
        )} | ${t('labelRatio')}: ${flag.ratio} | ${t(`patterns.${flag.pattern}`)}`
    );
    return [header, ...lines].join('\n');
  };

  const getExportCsv = () => {
    const header = [
      t('csvCode'),
      t('csvCountry'),
      t('csvCapital'),
      t('csvContinent'),
      t('csvPattern'),
      t('csvRatio'),
      t('csvColors'),
    ]
      .map(csvCell)
      .join(',');

    const rows = drawnFlags.map((flag) =>
      [
        flag.code,
        flag.name,
        flag.capital,
        t(`continents.${flag.continent}`),
        t(`patterns.${flag.pattern}`),
        flag.ratio,
        flag.colors.map((c) => t(`colors.${c}`)).join(' / '),
      ]
        .map(csvCell)
        .join(',')
    );

    return [header, ...rows].join('\n');
  };

  const effectiveDrawCount = Math.min(drawCount, Math.max(1, filteredPool.length));

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 pb-4">
        <OptionToggle<ToolMode>
          label={t('modeLabel')}
          value={mode}
          onChange={handleModeChange}
          options={[
            { value: 'explore', label: t('modeExplore') },
            { value: 'quiz', label: t('modeQuiz') },
          ]}
        />
        <div
          dir="auto"
          className="inline-flex items-center gap-2 rounded-lg border border-primary-100 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-800"
        >
          <span>{t('poolMatchCount', { matched: filteredPool.length, total: WORLD_FLAGS.length })}</span>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 min-w-0">
        {/* Left column: Filters & Controls */}
        <div className="w-full lg:w-2/5 min-w-0 space-y-5">
          {/* Continent Filter */}
          <div className="space-y-1.5 min-w-0">
            <label
              htmlFor="flag-continent-filter"
              dir="auto"
              className="block text-sm font-medium text-neutral-700"
            >
              {t('continentLabel')}
            </label>
            <select
              id="flag-continent-filter"
              value={continent}
              onChange={(event) => setContinent(event.target.value as FlagContinent | 'all')}
              className="input-field w-full text-sm"
            >
              {CONTINENTS.map((item) => (
                <option key={item} value={item}>
                  {t(`continents.${item}`)}
                </option>
              ))}
            </select>
          </div>

          {/* Pattern Filter */}
          <div className="space-y-1.5 min-w-0">
            <label
              htmlFor="flag-pattern-filter"
              dir="auto"
              className="block text-sm font-medium text-neutral-700"
            >
              {t('patternLabel')}
            </label>
            <select
              id="flag-pattern-filter"
              value={pattern}
              onChange={(event) => setPattern(event.target.value as FlagPattern | 'all')}
              className="input-field w-full text-sm"
            >
              {PATTERNS.map((item) => (
                <option key={item} value={item}>
                  {t(`patterns.${item}`)}
                </option>
              ))}
            </select>
          </div>

          {/* Primary Color Swatch Filter */}
          <fieldset className="space-y-2 min-w-0">
            <legend dir="auto" className="block text-sm font-medium text-neutral-700">
              {t('colorLabel')}
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {COLORS.map((item) => {
                const isActive = color === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setColor(item.value)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm transition-colors ${
                      isActive
                        ? 'border-primary-500 bg-primary-50 text-primary-800 font-medium shadow-sm'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                    }`}
                  >
                    {item.swatch && (
                      <span
                        aria-hidden="true"
                        className="inline-block h-3 w-3 rounded-full border border-neutral-300 shrink-0"
                        style={{ backgroundColor: item.swatch }}
                      />
                    )}
                    <span dir="auto">{t(`colors.${item.value}`)}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {mode === 'explore' ? (
            <div className="space-y-4 pt-1">
              <NumberStepper
                label={t('drawCountLabel')}
                value={drawCount}
                onChange={setDrawCount}
                min={1}
                max={20}
                hint={
                  filteredPool.length > 0 && filteredPool.length < drawCount
                    ? t('drawCountCappedHint', { count: filteredPool.length })
                    : t('drawCountHint')
                }
              />

              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleDraw}
                  disabled={filteredPool.length === 0}
                  className="btn btn-primary flex-1 min-w-[140px] disabled:opacity-50"
                >
                  {effectiveDrawCount === 1
                    ? t('drawOneButton')
                    : t('drawManyButton', { count: effectiveDrawCount })}
                </button>
                {(continent !== 'all' || color !== 'all' || pattern !== 'all') && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="btn btn-secondary text-sm"
                  >
                    {t('resetFiltersButton')}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4 pt-1">
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 space-y-3">
                <p dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  {t('quizScoreboardTitle')}
                </p>
                <dl className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-lg border border-neutral-200 bg-white p-2.5">
                    <dt dir="auto" className="text-xs text-neutral-500">
                      {t('quizStreakLabel')}
                    </dt>
                    <dd dir="ltr" className="mt-0.5 text-lg font-bold text-primary-700 tabular-nums">
                      {streak}
                    </dd>
                  </div>
                  <div className="rounded-lg border border-neutral-200 bg-white p-2.5">
                    <dt dir="auto" className="text-xs text-neutral-500">
                      {t('quizBestStreakLabel')}
                    </dt>
                    <dd dir="ltr" className="mt-0.5 text-lg font-bold text-neutral-900 tabular-nums">
                      {bestStreak}
                    </dd>
                  </div>
                  <div className="rounded-lg border border-neutral-200 bg-white p-2.5">
                    <dt dir="auto" className="text-xs text-neutral-500">
                      {t('quizTimerLabel')}
                    </dt>
                    <dd dir="ltr" className="mt-0.5 text-lg font-bold text-neutral-900 tabular-nums">
                      {formatTimer(elapsedSeconds)}
                    </dd>
                  </div>
                  <div className="rounded-lg border border-neutral-200 bg-white p-2.5">
                    <dt dir="auto" className="text-xs text-neutral-500">
                      {t('quizScoreLabel')}
                    </dt>
                    <dd dir="ltr" className="mt-0.5 text-lg font-bold text-neutral-900 tabular-nums">
                      {correctCount} / {answeredCount}
                    </dd>
                  </div>
                </dl>
              </div>

              {filteredPool.length < 4 && (
                <p dir="auto" className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                  {t('quizFallbackNotice')}
                </p>
              )}

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => startNextQuizRound(quizRound?.target.code)}
                  className="btn btn-primary flex-1 min-w-[140px]"
                >
                  {t('quizNextButton')}
                </button>
                <button
                  type="button"
                  onClick={handleResetQuiz}
                  className="btn btn-secondary text-sm"
                >
                  {t('quizResetButton')}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right column: Results / Quiz Arena */}
        <div
          aria-live="polite"
          className="w-full lg:w-3/5 min-w-0 rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 sm:p-5 space-y-4"
        >
          {mode === 'explore' ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
                    {hasDrawnOnce ? t('resultsHeading') : t('showcaseHeading')}
                  </h2>
                  <p dir="auto" className="text-xs text-neutral-500">
                    {hasDrawnOnce
                      ? t('resultsMeta', { count: drawnFlags.length })
                      : t('showcaseSubtitle')}
                  </p>
                </div>
                {drawnFlags.length > 0 && (
                  <ResultToolbar
                    getText={getExportText}
                    getCsv={getExportCsv}
                    fileName="random_flags"
                    labels={{
                      copy: t('copyButton'),
                      copied: t('copied'),
                      exportTxt: t('exportTxt'),
                      exportCsv: t('exportCsv'),
                    }}
                  />
                )}
              </div>

              {drawnFlags.length === 0 ? (
                <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-6 text-center space-y-3">
                  <p dir="auto" className="text-sm text-neutral-600">
                    {t('emptyFilterState')}
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="btn btn-secondary text-sm"
                  >
                    {t('resetFiltersButton')}
                  </button>
                </div>
              ) : (
                <div
                  className={`grid gap-4 ${
                    drawnFlags.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
                  }`}
                >
                  {drawnFlags.map((flag) => (
                    <article
                      key={flag.code}
                      className="rounded-xl border border-neutral-200 bg-white overflow-hidden shadow-sm flex flex-col min-w-0"
                    >
                      <div className="bg-neutral-100/80 border-b border-neutral-200 p-3 flex items-center justify-center">
                        <div
                          className={`overflow-hidden rounded border border-neutral-300/80 shadow-sm bg-white ${
                            flag.design.isSquare
                              ? 'w-32 sm:w-36 aspect-square'
                              : 'w-full max-w-[260px] aspect-[3/2]'
                          }`}
                        >
                          <FlagSvg flag={flag} className="w-full h-full block" />
                        </div>
                      </div>

                      <div className="p-3.5 space-y-2.5 flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 min-w-0">
                          <h3 dir="ltr" className="text-base font-semibold text-neutral-900 break-words">
                            {flag.name}
                          </h3>
                          <span
                            dir="ltr"
                            className="shrink-0 rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono font-semibold text-neutral-700"
                          >
                            {flag.code}
                          </span>
                        </div>

                        <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-neutral-600">
                          <div className="min-w-0">
                            <dt dir="auto" className="text-neutral-400">
                              {t('labelCapital')}
                            </dt>
                            <dd dir="ltr" className="font-medium text-neutral-800 break-words">
                              {flag.capital}
                            </dd>
                          </div>
                          <div className="min-w-0">
                            <dt dir="auto" className="text-neutral-400">
                              {t('labelContinent')}
                            </dt>
                            <dd dir="auto" className="font-medium text-neutral-800 break-words">
                              {t(`continents.${flag.continent}`)}
                            </dd>
                          </div>
                          <div className="min-w-0">
                            <dt dir="auto" className="text-neutral-400">
                              {t('labelRatio')}
                            </dt>
                            <dd dir="ltr" className="font-mono font-medium text-neutral-800">
                              {flag.ratio}
                            </dd>
                          </div>
                          <div className="min-w-0">
                            <dt dir="auto" className="text-neutral-400">
                              {t('labelPattern')}
                            </dt>
                            <dd dir="auto" className="font-medium text-neutral-800 break-words">
                              {t(`patterns.${flag.pattern}`)}
                            </dd>
                          </div>
                        </dl>

                        {/* Official color swatches + symbolism */}
                        <div className="pt-2 border-t border-neutral-100 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {flag.palette.map((hex, i) => (
                              <span
                                key={`${flag.code}-sw-${i}`}
                                title={hex}
                                className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 text-[11px] font-mono text-neutral-600"
                                dir="ltr"
                              >
                                <span
                                  aria-hidden="true"
                                  className="inline-block h-2.5 w-2.5 rounded-full border border-neutral-300"
                                  style={{ backgroundColor: hex }}
                                />
                                {hex}
                              </span>
                            ))}
                          </div>
                          <p dir="auto" className="text-xs text-neutral-500 break-words">
                            <span className="font-medium text-neutral-700">{t('labelSymbolism')}: </span>
                            {flag.meaningKeys.map((key) => t(`meanings.${key}`)).join(' · ')}
                          </p>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          ) : (
            /* Quiz Mode Arena */
            <div className="space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 dir="auto" className="text-lg font-medium text-neutral-900">
                  {t('quizHeading')}
                </h2>
                <span dir="auto" className="text-xs text-neutral-500">
                  {t('quizPromptHint')}
                </span>
              </div>

              {quizRound ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-6 flex flex-col items-center justify-center gap-3">
                    <div
                      className={`overflow-hidden rounded-md border border-neutral-300 shadow-sm bg-white ${
                        quizRound.target.design.isSquare
                          ? 'w-44 sm:w-52 aspect-square'
                          : 'w-full max-w-[300px] aspect-[3/2]'
                      }`}
                    >
                      <FlagSvg flag={quizRound.target} decorative className="w-full h-full block" />
                    </div>
                    <p dir="ltr" className="text-xs font-mono text-neutral-500">
                      {t('labelRatio')}: {quizRound.target.ratio}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {quizRound.options.map((option) => {
                      const isAnswered = selectedCode !== null;
                      const isTarget = option.code === quizRound.target.code;
                      const isSelected = option.code === selectedCode;

                      let buttonStyle =
                        'border-neutral-200 bg-white text-neutral-900 hover:border-primary-400 hover:bg-primary-50/40';
                      if (isAnswered) {
                        if (isTarget) {
                          buttonStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold';
                        } else if (isSelected) {
                          buttonStyle = 'border-rose-400 bg-rose-50 text-rose-900';
                        } else {
                          buttonStyle = 'border-neutral-200 bg-neutral-100/70 text-neutral-400';
                        }
                      }

                      return (
                        <button
                          key={option.code}
                          type="button"
                          disabled={isAnswered}
                          onClick={() => handleQuizAnswer(option.code)}
                          dir="ltr"
                          className={`rounded-xl border px-4 py-3 text-start text-sm transition-colors break-words ${buttonStyle}`}
                        >
                          {option.name}
                        </button>
                      );
                    })}
                  </div>

                  {selectedCode !== null && (
                    <div
                      className={`rounded-xl border p-3.5 text-sm space-y-2 ${
                        selectedCode === quizRound.target.code
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                          : 'border-rose-200 bg-rose-50 text-rose-900'
                      }`}
                    >
                      <p dir="auto" className="font-semibold">
                        {selectedCode === quizRound.target.code
                          ? t('quizCorrectFeedback', { country: quizRound.target.name })
                          : t('quizWrongFeedback', { country: quizRound.target.name })}
                      </p>
                      <p dir="auto" className="text-xs opacity-90">
                        {t('labelCapital')}: <span dir="ltr" className="font-medium">{quizRound.target.capital}</span> ·{' '}
                        {t(`continents.${quizRound.target.continent}`)} ·{' '}
                        {t(`patterns.${quizRound.target.pattern}`)}
                      </p>
                      <div>
                        <button
                          type="button"
                          onClick={() => startNextQuizRound(quizRound.target.code)}
                          className="btn btn-primary text-xs py-1.5 px-3"
                        >
                          {t('quizNextButton')}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
