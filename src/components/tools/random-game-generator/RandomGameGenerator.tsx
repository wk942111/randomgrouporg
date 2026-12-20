'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { copyText, csvCell } from '@/utils/download';
import {
  buildGameShareUrl,
  CURATED_GAMES,
  decodeGameBacklogToken,
  DURATION_BUCKETS,
  encodeGameBacklogToken,
  GAME_CATEGORIES,
  gameShareHash,
  parseBacklogText,
  PLATFORM_FORMATS,
  PLAYER_BUCKETS,
  type CuratedGame,
  type DurationBucket,
  type GameCategory,
  type PlatformFormat,
  type PlayerBucket,
} from '@/utils/gameLibraryData';
import { randomInt, shuffle } from '@/utils/random';

type PickerMode = 'curated' | 'backlog';
type FilterOption<T extends string> = 'all' | T;

interface PoolCandidate {
  id: string;
  title: string;
  source: 'curated' | 'custom';
  weight: number;
  category?: GameCategory;
  playerRange?: string;
  durationMins?: string;
  formats?: readonly PlatformFormat[];
}

interface PickedGame extends PoolCandidate {
  step: number;
  sharePct: number;
}

const STORAGE_BACKLOG_KEY = 'randomGameGenerator.backlog.v1';
const STORAGE_PLAYED_KEY = 'randomGameGenerator.played.v1';

const MAX_DRAWS = 10;
const ROLL_TICKS = 6;
const ROLL_INTERVAL_MS = 55;
const POW2_21 = 0x200000;
const POW2_32 = 0x100000000;
const POW2_53 = 0x20000000000000;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** 53-bit uniform random float in [0, 1) built from Web Crypto randomInt */
function randomUnitFloat53(): number {
  const high = randomInt(POW2_21);
  const low = randomInt(POW2_32);
  return (high * POW2_32 + low) / POW2_53;
}

/** Draw k unique candidates using Fisher-Yates (uniform) or sequential re-normalized weighted sampling */
function drawCandidates(
  candidates: readonly PoolCandidate[],
  count: number
): PickedGame[] {
  if (candidates.length === 0 || count <= 0) return [];
  const k = Math.min(count, candidates.length);
  const allUnitWeights = candidates.every((item) => item.weight === 1);

  if (allUnitWeights) {
    const shuffled = shuffle(candidates).slice(0, k);
    const pct = 100 / candidates.length;
    return shuffled.map((item, idx) => ({
      ...item,
      step: idx + 1,
      sharePct: pct,
    }));
  }

  const remaining = [...candidates];
  const picked: PickedGame[] = [];

  for (let step = 0; step < k; step++) {
    let totalWeight = 0;
    for (let i = 0; i < remaining.length; i++) {
      totalWeight += remaining[i].weight;
    }
    const target = randomUnitFloat53() * totalWeight;
    let cumulative = 0;
    let chosenIdx = remaining.length - 1;
    for (let i = 0; i < remaining.length; i++) {
      cumulative += remaining[i].weight;
      if (target < cumulative) {
        chosenIdx = i;
        break;
      }
    }
    const chosen = remaining[chosenIdx];
    picked.push({
      ...chosen,
      step: step + 1,
      sharePct: totalWeight > 0 ? (chosen.weight / totalWeight) * 100 : 0,
    });
    remaining.splice(chosenIdx, 1);
  }

  return picked;
}

export function RandomGameGenerator() {
  const t = useTranslations('tools.randomGameGenerator.ui');

  const [mode, setMode] = useState<PickerMode>('curated');
  const [category, setCategory] = useState<FilterOption<GameCategory>>('all');
  const [players, setPlayers] = useState<FilterOption<PlayerBucket>>('all');
  const [duration, setDuration] = useState<FilterOption<DurationBucket>>('all');
  const [format, setFormat] = useState<FilterOption<PlatformFormat>>('all');

  const [backlogText, setBacklogText] = useState('');
  const [mergeCurated, setMergeCurated] = useState(false);
  const [excludePlayed, setExcludePlayed] = useState(true);
  const [playedIds, setPlayedIds] = useState<string[]>([]);
  const [drawCount, setDrawCount] = useState(1);

  const [results, setResults] = useState<PickedGame[]>([]);
  const [history, setHistory] = useState<PickedGame[]>([]);
  const [rollingPreview, setRollingPreview] = useState<string | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [shareStatus, setShareStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const [loadedFromShare, setLoadedFromShare] = useState(false);

  const timerRef = useRef<number | null>(null);
  const shareTimerRef = useRef<number | null>(null);

  // Hydrate shared backlog from private hash or localStorage draft
  useEffect(() => {
    const token = gameShareHash.read();
    if (token) {
      const decoded = decodeGameBacklogToken(token);
      if (decoded) {
        setBacklogText(decoded);
        setMode('backlog');
        setLoadedFromShare(true);
        gameShareHash.remember(token);
      } else {
        gameShareHash.forget();
      }
    } else {
      try {
        const savedBacklog = window.localStorage.getItem(STORAGE_BACKLOG_KEY);
        if (savedBacklog) setBacklogText(savedBacklog);
      } catch {
        // Ignore storage restrictions
      }
    }

    try {
      const savedPlayed = window.localStorage.getItem(STORAGE_PLAYED_KEY);
      if (savedPlayed) {
        const parsed: unknown = JSON.parse(savedPlayed);
        if (Array.isArray(parsed)) {
          setPlayedIds(parsed.filter((item): item is string => typeof item === 'string'));
        }
      }
    } catch {
      // Ignore storage restrictions
    }

    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (shareTimerRef.current !== null) window.clearTimeout(shareTimerRef.current);
    };
  }, []);

  useEffect(() => {
    try {
      if (backlogText.trim().length > 0) {
        window.localStorage.setItem(STORAGE_BACKLOG_KEY, backlogText);
      } else {
        window.localStorage.removeItem(STORAGE_BACKLOG_KEY);
      }
    } catch {
      // Ignore storage restrictions
    }
  }, [backlogText]);

  useEffect(() => {
    try {
      if (playedIds.length > 0) {
        window.localStorage.setItem(STORAGE_PLAYED_KEY, JSON.stringify(playedIds));
      } else {
        window.localStorage.removeItem(STORAGE_PLAYED_KEY);
      }
    } catch {
      // Ignore storage restrictions
    }
  }, [playedIds]);

  const filteredCurated: CuratedGame[] = useMemo(() => {
    return CURATED_GAMES.filter((game) => {
      if (category !== 'all' && game.category !== category) return false;
      if (players !== 'all' && !game.players.includes(players)) return false;
      if (duration !== 'all' && game.duration !== duration) return false;
      if (format !== 'all' && !game.formats.includes(format)) return false;
      return true;
    });
  }, [category, players, duration, format]);

  const parsedBacklog = useMemo(() => parseBacklogText(backlogText), [backlogText]);

  const totalBacklogWeight = useMemo(
    () => parsedBacklog.reduce((sum, entry) => sum + entry.weight, 0),
    [parsedBacklog]
  );

  const playedSet = useMemo(() => new Set(playedIds), [playedIds]);

  const activePool: PoolCandidate[] = useMemo(() => {
    const curatedCandidates: PoolCandidate[] = filteredCurated.map((game) => ({
      id: game.id,
      title: game.title,
      source: 'curated',
      weight: 1,
      category: game.category,
      playerRange: game.playerRange,
      durationMins: game.durationMins,
      formats: game.formats,
    }));

    const backlogCandidates: PoolCandidate[] = parsedBacklog.map((entry) => ({
      id: entry.id,
      title: entry.title,
      source: 'custom',
      weight: entry.weight,
    }));

    let combined: PoolCandidate[];
    if (mode === 'curated') {
      combined = curatedCandidates;
    } else if (mergeCurated) {
      const seenTitles = new Set(backlogCandidates.map((item) => item.title.toLowerCase()));
      combined = [
        ...backlogCandidates,
        ...curatedCandidates.filter((item) => !seenTitles.has(item.title.toLowerCase())),
      ];
    } else {
      combined = backlogCandidates;
    }

    if (!excludePlayed) return combined;
    return combined.filter((item) => !playedSet.has(item.id));
  }, [mode, filteredCurated, parsedBacklog, mergeCurated, excludePlayed, playedSet]);

  const totalBeforePlayed = useMemo(() => {
    if (mode === 'curated') return filteredCurated.length;
    if (!mergeCurated) return parsedBacklog.length;
    const seen = new Set(parsedBacklog.map((item) => item.title.toLowerCase()));
    const extra = filteredCurated.filter((item) => !seen.has(item.title.toLowerCase())).length;
    return parsedBacklog.length + extra;
  }, [mode, filteredCurated, parsedBacklog, mergeCurated]);

  const excludedInCurrentPool = Math.max(0, totalBeforePlayed - activePool.length);

  const handleResetFilters = () => {
    setCategory('all');
    setPlayers('all');
    setDuration('all');
    setFormat('all');
  };

  const handleLoadSample = () => {
    setBacklogText(t('sampleBacklog'));
    setLoadedFromShare(false);
    setShareStatus('idle');
  };

  const handleClearBacklog = () => {
    setBacklogText('');
    setLoadedFromShare(false);
    setShareStatus('idle');
    gameShareHash.forget();
  };

  const handleShareBacklog = async () => {
    const token = encodeGameBacklogToken(backlogText);
    if (!token) {
      setShareStatus('error');
      return;
    }
    gameShareHash.remember(token);
    const url = buildGameShareUrl(token);
    const ok = await copyText(url);
    setShareStatus(ok ? 'copied' : 'error');
    if (shareTimerRef.current !== null) window.clearTimeout(shareTimerRef.current);
    shareTimerRef.current = window.setTimeout(() => setShareStatus('idle'), 2500);
  };

  const handleResetPlayed = () => {
    setPlayedIds([]);
  };

  const handlePick = () => {
    if (activePool.length === 0 || isRolling) return;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);

    const finalPicks = drawCandidates(activePool, drawCount);
    const commitResults = () => {
      setResults(finalPicks);
      setHistory((prev) => [...finalPicks, ...prev].slice(0, 20));
      if (excludePlayed) {
        setPlayedIds((prev) => {
          const next = new Set(prev);
          finalPicks.forEach((item) => next.add(item.id));
          return Array.from(next);
        });
      }
      setRollingPreview(null);
      setIsRolling(false);
    };

    if (prefersReducedMotion() || activePool.length === 1) {
      commitResults();
      return;
    }

    setIsRolling(true);
    let tick = 0;
    const step = () => {
      const sample = activePool[randomInt(activePool.length)];
      setRollingPreview(sample.title);
      tick += 1;
      if (tick >= ROLL_TICKS) {
        commitResults();
        return;
      }
      timerRef.current = window.setTimeout(step, ROLL_INTERVAL_MS);
    };
    step();
  };

  const formatSharePct = (pct: number): string => {
    if (pct >= 10) return `${pct.toFixed(1)}%`;
    return `${pct.toFixed(2)}%`;
  };

  const getExportText = (): string => {
    const lines = results.map((item, idx) => {
      const details: string[] = [];
      if (item.category) details.push(t(`categories.${item.category}`));
      if (item.playerRange) details.push(`${item.playerRange}P`);
      if (item.durationMins) details.push(item.durationMins);
      if (item.source === 'custom') {
        details.push(t('weightBadge', { weight: item.weight, share: formatSharePct(item.sharePct) }));
      }
      return `${idx + 1}. ${item.title}${details.length > 0 ? ` (${details.join(' · ')})` : ''}`;
    });
    return [t('exportHeader'), ...lines].join('\n');
  };

  const getExportCsv = (): string => {
    const header = [
      t('csvRank'),
      t('csvTitle'),
      t('csvSource'),
      t('csvCategory'),
      t('csvPlayers'),
      t('csvDuration'),
      t('csvWeight'),
    ]
      .map(csvCell)
      .join(',');

    const rows = results.map((item, idx) =>
      [
        String(idx + 1),
        item.title,
        item.source === 'curated' ? t('sourceCurated') : t('sourceCustom'),
        item.category ? t(`categories.${item.category}`) : '-',
        item.playerRange ?? '-',
        item.durationMins ?? '-',
        String(item.weight),
      ]
        .map(csvCell)
        .join(',')
    );
    return [header, ...rows].join('\n');
  };

  const chipClass = (active: boolean) =>
    `max-w-full break-words rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
      active
        ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
        : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300 hover:text-primary-700'
    }`;

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-w-0">
        {/* Left column: Mode & Filters / Backlog editor */}
        <div className="lg:col-span-7 space-y-5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
            <OptionToggle
              label={t('modeLabel')}
              value={mode}
              onChange={(next) => {
                setMode(next);
                setShareStatus('idle');
              }}
              options={[
                { value: 'curated', label: t('modeCurated') },
                { value: 'backlog', label: t('modeBacklog') },
              ]}
            />
            <span
              dir="auto"
              className="inline-flex items-center rounded-full border border-primary-200 bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-800 tabular-nums"
            >
              {t('poolCountBadge', { count: activePool.length, total: totalBeforePlayed })}
            </span>
          </div>

          {mode === 'curated' ? (
            <div className="space-y-4 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 sm:p-4 min-w-0">
              {/* Category filter */}
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span dir="auto" className="text-xs sm:text-sm font-semibold text-neutral-700">
                    {t('categoryLabel')}
                  </span>
                  {(category !== 'all' ||
                    players !== 'all' ||
                    duration !== 'all' ||
                    format !== 'all') && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="text-xs font-medium text-primary-700 hover:text-primary-800 underline"
                    >
                      {t('resetFiltersButton')}
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    aria-pressed={category === 'all'}
                    onClick={() => setCategory('all')}
                    className={chipClass(category === 'all')}
                  >
                    {t('filterAll')}
                  </button>
                  {GAME_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={category === cat}
                      onClick={() => setCategory(cat)}
                      className={chipClass(category === cat)}
                    >
                      {t(`categories.${cat}`)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Player count filter */}
              <div className="space-y-2 min-w-0">
                <span dir="auto" className="block text-xs sm:text-sm font-semibold text-neutral-700">
                  {t('playersLabel')}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    aria-pressed={players === 'all'}
                    onClick={() => setPlayers('all')}
                    className={chipClass(players === 'all')}
                  >
                    {t('filterAll')}
                  </button>
                  {PLAYER_BUCKETS.map((bucket) => (
                    <button
                      key={bucket}
                      type="button"
                      aria-pressed={players === bucket}
                      onClick={() => setPlayers(bucket)}
                      className={chipClass(players === bucket)}
                    >
                      {t(`players.${bucket}`)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Session length filter */}
              <div className="space-y-2 min-w-0">
                <span dir="auto" className="block text-xs sm:text-sm font-semibold text-neutral-700">
                  {t('durationLabel')}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    aria-pressed={duration === 'all'}
                    onClick={() => setDuration('all')}
                    className={chipClass(duration === 'all')}
                  >
                    {t('filterAll')}
                  </button>
                  {DURATION_BUCKETS.map((bucket) => (
                    <button
                      key={bucket}
                      type="button"
                      aria-pressed={duration === bucket}
                      onClick={() => setDuration(bucket)}
                      className={chipClass(duration === bucket)}
                    >
                      {t(`durations.${bucket}`)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Device / format filter */}
              <div className="space-y-2 min-w-0">
                <span dir="auto" className="block text-xs sm:text-sm font-semibold text-neutral-700">
                  {t('formatLabel')}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    aria-pressed={format === 'all'}
                    onClick={() => setFormat('all')}
                    className={chipClass(format === 'all')}
                  >
                    {t('filterAll')}
                  </button>
                  {PLATFORM_FORMATS.map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      aria-pressed={format === fmt}
                      onClick={() => setFormat(fmt)}
                      className={chipClass(format === fmt)}
                    >
                      {t(`formats.${fmt}`)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 sm:p-4 min-w-0">
              {loadedFromShare && (
                <div
                  dir="auto"
                  className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs sm:text-sm text-emerald-800 break-words"
                >
                  {t('sharedLoadedNotice')}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="backlog-textarea"
                  dir="auto"
                  className="text-sm font-semibold text-neutral-800"
                >
                  {t('backlogInputLabel')}
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleLoadSample}
                    className="btn btn-secondary text-xs py-1.5 px-3"
                  >
                    {t('loadSampleButton')}
                  </button>
                  <button
                    type="button"
                    onClick={handleClearBacklog}
                    className="btn btn-secondary text-xs py-1.5 px-3"
                  >
                    {t('clearButton')}
                  </button>
                </div>
              </div>

              <textarea
                id="backlog-textarea"
                dir="auto"
                rows={7}
                value={backlogText}
                onChange={(e) => {
                  setBacklogText(e.target.value);
                  setShareStatus('idle');
                }}
                placeholder={t('backlogPlaceholder')}
                className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
              />

              <p dir="auto" className="text-xs text-neutral-600 break-words">
                {t('backlogWeightHint', {
                  count: parsedBacklog.length,
                  weight: Number(totalBacklogWeight.toFixed(2)),
                })}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="inline-flex items-start gap-2 text-xs sm:text-sm text-neutral-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={mergeCurated}
                    onChange={(e) => setMergeCurated(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span dir="auto" className="break-words">
                    {t('mergeCuratedLabel', { count: filteredCurated.length })}
                  </span>
                </label>

                <button
                  type="button"
                  onClick={handleShareBacklog}
                  disabled={parsedBacklog.length === 0}
                  className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3 disabled:opacity-50"
                >
                  {shareStatus === 'copied' ? t('shareCopied') : t('shareBacklogButton')}
                </button>
              </div>

              {shareStatus === 'error' && (
                <p dir="auto" className="text-xs text-rose-600 break-words">
                  {t('shareError')}
                </p>
              )}
            </div>
          )}

          {/* Draw controls: count, exclude played, and primary CTA */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1 min-w-0">
            <div className="space-y-3 min-w-0">
              <NumberStepper
                label={t('drawCountLabel')}
                value={drawCount}
                min={1}
                max={MAX_DRAWS}
                onChange={setDrawCount}
              />
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-neutral-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={excludePlayed}
                    onChange={(e) => setExcludePlayed(e.target.checked)}
                    className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span dir="auto" className="break-words">
                    {t('excludePlayedLabel')}
                  </span>
                </label>
                {playedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={handleResetPlayed}
                    className="text-xs font-medium text-primary-700 hover:text-primary-800 underline"
                  >
                    {t('resetPlayedButton', { count: playedIds.length })}
                  </button>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handlePick}
              disabled={activePool.length === 0 || isRolling}
              className="btn btn-primary w-full sm:w-auto px-6 py-3 text-base font-semibold disabled:opacity-50"
            >
              {isRolling
                ? t('rollingLabel')
                : drawCount > 1
                  ? t('pickManyButton', { count: Math.min(drawCount, Math.max(1, activePool.length)) })
                  : t('pickOneButton')}
            </button>
          </div>

          {activePool.length === 0 && (
            <div
              dir="auto"
              className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs sm:text-sm text-amber-900 break-words"
            >
              {excludedInCurrentPool > 0
                ? t('emptyAfterPlayed')
                : mode === 'backlog'
                  ? t('emptyBacklogPrompt')
                  : t('emptyFilterMatch')}
            </div>
          )}
        </div>

        {/* Right column: Result panel */}
        <div className="lg:col-span-5 flex flex-col gap-4 min-w-0">
          <div className="rounded-2xl border border-neutral-200 bg-neutral-50/70 p-4 sm:p-5 flex-1 flex flex-col gap-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <h2 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                {t('resultsHeading')}
              </h2>
              {results.length > 0 && (
                <ResultToolbar
                  getText={getExportText}
                  getCsv={getExportCsv}
                  fileName="random_games"
                  labels={{
                    copy: t('copyButton'),
                    copied: t('copied'),
                    exportTxt: t('exportTxt'),
                    exportCsv: t('exportCsv'),
                  }}
                />
              )}
            </div>

            <div aria-live="polite" className="flex-1 flex flex-col justify-center min-w-0">
              {isRolling && rollingPreview ? (
                <div className="rounded-xl border border-primary-200 bg-white p-6 text-center shadow-sm">
                  <p dir="auto" className="text-xs font-semibold uppercase tracking-wide text-primary-600">
                    {t('rollingLabel')}
                  </p>
                  <p
                    dir="auto"
                    className="mt-2 text-2xl font-extrabold text-neutral-900 break-words"
                  >
                    {rollingPreview}
                  </p>
                </div>
              ) : results.length > 0 ? (
                <ul className="space-y-3 min-w-0">
                  {results.map((item, idx) => (
                    <li
                      key={`${item.id}-${item.step}`}
                      className={`rounded-xl border p-3.5 sm:p-4 bg-white shadow-sm min-w-0 ${
                        idx === 0 ? 'border-primary-300 ring-1 ring-primary-100' : 'border-neutral-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 min-w-0">
                        <div className="min-w-0">
                          <span className="inline-block text-xs font-semibold text-primary-700 mb-0.5">
                            {results.length === 1 ? t('tonightPickLabel') : `#${idx + 1}`}
                          </span>
                          <p
                            dir="auto"
                            className="text-lg sm:text-xl font-bold text-neutral-900 break-words"
                          >
                            {item.title}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-md bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-600">
                          {item.source === 'curated' ? t('sourceCurated') : t('sourceCustom')}
                        </span>
                      </div>

                      <div className="mt-2.5 flex flex-wrap gap-1.5 text-xs">
                        {item.category && (
                          <span className="rounded-full bg-primary-50 px-2.5 py-0.5 font-medium text-primary-800">
                            {t(`categories.${item.category}`)}
                          </span>
                        )}
                        {item.playerRange && (
                          <span
                            dir="ltr"
                            className="rounded-full bg-neutral-100 px-2.5 py-0.5 font-medium text-neutral-700 tabular-nums"
                          >
                            {item.playerRange}P
                          </span>
                        )}
                        {item.durationMins && (
                          <span
                            dir="ltr"
                            className="rounded-full bg-neutral-100 px-2.5 py-0.5 font-medium text-neutral-700 tabular-nums"
                          >
                            {item.durationMins}
                          </span>
                        )}
                        {item.formats &&
                          item.formats.map((fmt) => (
                            <span
                              key={fmt}
                              className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-medium text-emerald-800"
                            >
                              {t(`formats.${fmt}`)}
                            </span>
                          ))}
                        {item.source === 'custom' && (
                          <span
                            dir="ltr"
                            className="rounded-full bg-amber-50 px-2.5 py-0.5 font-medium text-amber-800 tabular-nums"
                          >
                            {t('weightBadge', {
                              weight: item.weight,
                              share: formatSharePct(item.sharePct),
                            })}
                          </span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="rounded-xl border border-dashed border-neutral-300 bg-white/80 p-6 text-center min-w-0">
                  <p dir="auto" className="text-sm text-neutral-600 break-words">
                    {t('emptyState')}
                  </p>
                </div>
              )}
            </div>

            {history.length > results.length && (
              <div className="pt-3 border-t border-neutral-200 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span dir="auto" className="text-xs font-semibold text-neutral-600">
                    {t('recentHistoryLabel')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setHistory(results)}
                    className="text-xs text-neutral-500 hover:text-neutral-800 underline"
                  >
                    {t('clearHistoryButton')}
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {history.slice(results.length, results.length + 8).map((item, idx) => (
                    <span
                      key={`${item.id}-hist-${idx}`}
                      dir="auto"
                      className="max-w-full truncate rounded-md border border-neutral-200 bg-white px-2 py-0.5 text-xs text-neutral-600"
                    >
                      {item.title}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
