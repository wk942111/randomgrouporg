'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { createCountryNamer, flagEmoji } from '@/utils/countries';
import {
  BALKANS_MAGNIFIER_BOX,
  buildCapitalOptions,
  buildEuropeanQuizQueue,
  EUROPE_MAP_HEIGHT,
  EUROPE_MAP_WIDTH,
  EUROPE_REGION_VIEWBOXES,
  EUROPEAN_COUNTRIES,
  EUROPEAN_COUNTRY_MAP,
  getDeterministicInitialQueue,
  getEuropeRegionCounts,
  getFilteredEuropeanCountries,
  MICROSTATES_MAGNIFIER_BOX,
  type EuropeanCountry,
  type EuropeRegion,
  type EuropeViewBox,
} from '@/utils/europeanCountriesData';
import { shuffle } from '@/utils/random';

type QuizMode = 'clickMap' | 'capitalMatch';
type HeatStatus = 'first' | 'second' | 'third' | 'missed';
type MagnifierPreset = 'none' | 'balkans' | 'microstates';

interface AttemptRecord {
  code: string;
  attempts: number;
  status: HeatStatus;
  elapsedMs: number;
}

const REGIONS: readonly EuropeRegion[] = [
  'all',
  'northern',
  'western',
  'eastern',
  'southern',
];

const HEAT_FILL: Record<HeatStatus, string> = {
  first: '#10b981',
  second: '#facc15',
  third: '#f97316',
  missed: '#ef4444',
};

const HEAT_STROKE: Record<HeatStatus, string> = {
  first: '#047857',
  second: '#a16207',
  third: '#c2410c',
  missed: '#b91c1c',
};

const MIN_ZOOM = 1;
const MAX_ZOOM = 5;

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function formatTimer(totalSec: number): string {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function EuropeanCountriesQuiz() {
  const t = useTranslations('tools.europeanCountriesQuiz.ui');
  const locale = useLocale();
  const countryName = useMemo(() => createCountryNamer(locale), [locale]);

  const [mode, setMode] = useState<QuizMode>('clickMap');
  const [region, setRegion] = useState<EuropeRegion>('all');
  const [includeMicrostates, setIncludeMicrostates] = useState<boolean>(false);
  const [showHotspots, setShowHotspots] = useState<boolean>(true);
  const [magnifierPreset, setMagnifierPreset] = useState<MagnifierPreset>('none');

  // Deterministic initial queue for SSR hydration safety; shuffled on mount in useEffect.
  const [queue, setQueue] = useState<EuropeanCountry[]>(() =>
    getDeterministicInitialQueue('all', false)
  );
  const [capitalOptions, setCapitalOptions] = useState<EuropeanCountry[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [currentTries, setCurrentTries] = useState<number>(0);
  const [statusByCode, setStatusByCode] = useState<Record<string, HeatStatus>>({});
  const [records, setRecords] = useState<AttemptRecord[]>([]);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [finished, setFinished] = useState<boolean>(false);
  const [isRetestRun, setIsRetestRun] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{
    tone: 'neutral' | 'success' | 'warn' | 'error';
    text: string;
  }>({ tone: 'neutral', text: '' });
  const [revealCode, setRevealCode] = useState<string | null>(null);
  const [reviewFocusCode, setReviewFocusCode] = useState<string | null>(null);
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);

  // Camera zoom/pan state
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
  }>({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    origPanX: 0,
    origPanY: 0,
  });

  const questionStartRef = useRef<number>(0);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const clearPendingAdvance = useCallback(() => {
    if (advanceTimerRef.current !== null) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  // Shuffle on initial client mount only (avoids SSR hydration mismatch).
  useEffect(() => {
    setQueue(buildEuropeanQuizQueue('all', false));
    questionStartRef.current = Date.now();
  }, []);

  useEffect(() => {
    return () => clearPendingAdvance();
  }, [clearPendingAdvance]);

  // Live 1-second session timer while quiz is active
  useEffect(() => {
    if (finished) return;
    const timer = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [finished]);

  const activePool = useMemo(
    () => getFilteredEuropeanCountries(region, includeMicrostates),
    [region, includeMicrostates]
  );

  const activeCodeSet = useMemo(
    () => new Set(activePool.map((c) => c.code)),
    [activePool]
  );

  const regionCounts = useMemo(
    () => getEuropeRegionCounts(includeMicrostates),
    [includeMicrostates]
  );

  const currentTarget = !finished && currentIndex < queue.length ? queue[currentIndex] : null;

  // Compute shuffled 4 capital options inside useEffect whenever target changes in capitalMatch mode
  useEffect(() => {
    if (mode !== 'capitalMatch' || !currentTarget) {
      setCapitalOptions([]);
      return;
    }
    setCapitalOptions(buildCapitalOptions(currentTarget, activePool));
  }, [mode, currentTarget, activePool]);

  const baseBox: EuropeViewBox = useMemo(() => {
    if (magnifierPreset === 'balkans') return BALKANS_MAGNIFIER_BOX;
    if (magnifierPreset === 'microstates') return MICROSTATES_MAGNIFIER_BOX;
    return EUROPE_REGION_VIEWBOXES[region];
  }, [magnifierPreset, region]);

  const activeViewBox = useMemo<EuropeViewBox>(() => {
    const w = baseBox.w / zoom;
    const h = baseBox.h / zoom;
    const centerX = baseBox.x + baseBox.w / 2 + pan.x;
    const centerY = baseBox.y + baseBox.h / 2 + pan.y;
    const x = clamp(centerX - w / 2, -20, EUROPE_MAP_WIDTH - w + 20);
    const y = clamp(centerY - h / 2, -20, EUROPE_MAP_HEIGHT - h + 20);
    return { x, y, w, h };
  }, [baseBox, zoom, pan]);

  const resetCamera = useCallback(() => {
    setMagnifierPreset('none');
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const focusCountryOnMap = useCallback(
    (country: EuropeanCountry, targetZoom = 2.6) => {
      setMagnifierPreset('none');
      const regionBox = EUROPE_REGION_VIEWBOXES[region];
      const clampedZoom = clamp(targetZoom, MIN_ZOOM, MAX_ZOOM);
      const baseCenterX = regionBox.x + regionBox.w / 2;
      const baseCenterY = regionBox.y + regionBox.h / 2;
      setZoom(clampedZoom);
      setPan({
        x: country.cx - baseCenterX,
        y: country.cy - baseCenterY,
      });
    },
    [region]
  );

  const startSession = useCallback(
    (
      nextMode: QuizMode,
      nextRegion: EuropeRegion,
      nextIncludeMicrostates: boolean,
      customList?: EuropeanCountry[]
    ) => {
      clearPendingAdvance();
      const nextQueue =
        customList && customList.length > 0
          ? shuffle(customList)
          : buildEuropeanQuizQueue(nextRegion, nextIncludeMicrostates);

      setMode(nextMode);
      setRegion(nextRegion);
      setIncludeMicrostates(nextIncludeMicrostates);
      setQueue(nextQueue);
      setCurrentIndex(0);
      setCurrentTries(0);
      setStatusByCode({});
      setRecords([]);
      setStreak(0);
      setBestStreak(0);
      setElapsedSec(0);
      setFinished(false);
      setIsRetestRun(Boolean(customList && customList.length > 0));
      setRevealCode(null);
      setReviewFocusCode(null);
      setFeedback({ tone: 'neutral', text: '' });
      setMagnifierPreset('none');
      setZoom(1);
      setPan({ x: 0, y: 0 });
      questionStartRef.current = Date.now();
    },
    [clearPendingAdvance]
  );

  const commitQuestionResult = useCallback(
    (target: EuropeanCountry, attemptsUsed: number, status: HeatStatus, delayMs: number) => {
      const now = Date.now();
      const elapsedMs =
        questionStartRef.current > 0 ? Math.max(100, now - questionStartRef.current) : 1000;

      setStatusByCode((prev) => ({ ...prev, [target.code]: status }));
      setRecords((prev) => [
        ...prev,
        { code: target.code, attempts: attemptsUsed, status, elapsedMs },
      ]);

      if (status === 'first') {
        setStreak((prev) => {
          const next = prev + 1;
          setBestStreak((best) => Math.max(best, next));
          return next;
        });
      } else {
        setStreak(0);
      }

      clearPendingAdvance();
      advanceTimerRef.current = setTimeout(() => {
        setRevealCode(null);
        setCurrentTries(0);
        setCurrentIndex((prevIdx) => {
          const nextIdx = prevIdx + 1;
          if (nextIdx >= queue.length) {
            setFinished(true);
            return prevIdx;
          }
          questionStartRef.current = Date.now();
          return nextIdx;
        });
      }, delayMs);
    },
    [clearPendingAdvance, queue.length]
  );

  const handleGuessCode = useCallback(
    (guessedCode: string) => {
      if (finished || !currentTarget || revealCode !== null) return;

      const nextTries = currentTries + 1;
      const targetName = countryName(currentTarget.code);

      if (guessedCode === currentTarget.code) {
        const status: HeatStatus =
          nextTries === 1 ? 'first' : nextTries === 2 ? 'second' : 'third';
        setFeedback({
          tone: 'success',
          text:
            mode === 'capitalMatch'
              ? t('feedbackCapitalCorrect', {
                  country: targetName,
                  capital: currentTarget.capital,
                })
              : t('feedbackMapCorrect', {
                  country: targetName,
                  tries: nextTries,
                }),
        });
        setRevealCode(currentTarget.code);
        commitQuestionResult(currentTarget, nextTries, status, 700);
        return;
      }

      // Wrong guess
      setCurrentTries(nextTries);
      const guessedCountry = EUROPEAN_COUNTRY_MAP[guessedCode];
      const clickedName = countryName(guessedCode);
      const clickedCapital = guessedCountry?.capital ?? guessedCode;

      if (nextTries >= 3) {
        setFeedback({
          tone: 'error',
          text:
            mode === 'capitalMatch'
              ? t('feedbackCapitalMissed', {
                  country: targetName,
                  capital: currentTarget.capital,
                })
              : t('feedbackMapMissed', {
                  country: targetName,
                  clicked: clickedName,
                }),
        });
        setRevealCode(currentTarget.code);
        if (mode === 'clickMap') {
          focusCountryOnMap(
            currentTarget,
            Math.max(zoom, currentTarget.isMicrostate || currentTarget.isSmall ? 3.0 : 2.0)
          );
        }
        commitQuestionResult(currentTarget, 3, 'missed', 1500);
      } else {
        setFeedback({
          tone: 'warn',
          text:
            mode === 'capitalMatch'
              ? t('feedbackCapitalWrong', {
                  capital: clickedCapital,
                  remaining: 3 - nextTries,
                })
              : t('feedbackMapWrong', {
                  clicked: clickedName,
                  remaining: 3 - nextTries,
                }),
        });
      }
    },
    [
      finished,
      currentTarget,
      revealCode,
      currentTries,
      countryName,
      mode,
      t,
      commitQuestionResult,
      focusCountryOnMap,
      zoom,
    ]
  );

  const handleSkipCurrent = useCallback(() => {
    if (finished || !currentTarget || revealCode !== null) return;
    setFeedback({
      tone: 'error',
      text:
        mode === 'capitalMatch'
          ? t('feedbackCapitalSkipped', {
              country: countryName(currentTarget.code),
              capital: currentTarget.capital,
            })
          : t('feedbackMapSkipped', {
              country: countryName(currentTarget.code),
              capital: currentTarget.capital,
            }),
    });
    setRevealCode(currentTarget.code);
    focusCountryOnMap(
      currentTarget,
      Math.max(zoom, currentTarget.isMicrostate || currentTarget.isSmall ? 3.0 : 2.0)
    );
    commitQuestionResult(currentTarget, 3, 'missed', 1200);
  }, [
    finished,
    currentTarget,
    revealCode,
    mode,
    t,
    countryName,
    focusCountryOnMap,
    zoom,
    commitQuestionResult,
  ]);

  // Keyboard shortcuts 1–4 in Country–Capital Match mode
  useEffect(() => {
    if (mode !== 'capitalMatch' || finished || revealCode !== null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < capitalOptions.length) {
        handleGuessCode(capitalOptions[idx].code);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, finished, revealCode, capitalOptions, handleGuessCode]);

  // Pointer drag pan handlers
  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (zoom <= 1.05 && magnifierPreset === 'none') return;
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current.active || !svgRef.current) return;
    const dxPx = e.clientX - dragRef.current.startX;
    const dyPx = e.clientY - dragRef.current.startY;
    if (Math.abs(dxPx) > 4 || Math.abs(dyPx) > 4) {
      dragRef.current.moved = true;
    }
    const rect = svgRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const scaleX = activeViewBox.w / rect.width;
    const scaleY = activeViewBox.h / rect.height;
    setPan({
      x: dragRef.current.origPanX - dxPx * scaleX,
      y: dragRef.current.origPanY - dyPx * scaleY,
    });
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleCountryClick = (country: EuropeanCountry) => {
    if (dragRef.current.moved) {
      dragRef.current.moved = false;
      return;
    }
    if (finished) {
      setReviewFocusCode(country.code);
      return;
    }
    if (mode === 'capitalMatch') return;
    if (!activeCodeSet.has(country.code)) return;
    handleGuessCode(country.code);
  };

  const toggleMagnifier = (preset: Exclude<MagnifierPreset, 'none'>) => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setMagnifierPreset((prev) => (prev === preset ? 'none' : preset));
  };

  // Statistics
  const answeredCount = records.length;
  const firstTryCount = records.filter((r) => r.status === 'first').length;
  const secondTryCount = records.filter((r) => r.status === 'second').length;
  const thirdTryCount = records.filter((r) => r.status === 'third').length;
  const missedCount = records.filter((r) => r.status === 'missed').length;
  const solvedCount = firstTryCount + secondTryCount + thirdTryCount;
  const accuracyPct =
    answeredCount > 0 ? Math.round((solvedCount / answeredCount) * 100) : 0;

  const mistakeRecords = useMemo(
    () => records.filter((r) => r.status !== 'first'),
    [records]
  );

  const effectiveScale = EUROPE_MAP_WIDTH / activeViewBox.w;
  const strokeWidth = Number((1.1 / Math.sqrt(effectiveScale)).toFixed(2));
  const microPinRadius = Number((7.5 / Math.sqrt(effectiveScale)).toFixed(2));
  const smallPinRadius = Number((5.2 / Math.sqrt(effectiveScale)).toFixed(2));

  const regionLabel = (r: EuropeRegion): string => {
    switch (r) {
      case 'all':
        return t('regionAll');
      case 'northern':
        return t('regionNorthern');
      case 'western':
        return t('regionWestern');
      case 'eastern':
        return t('regionEastern');
      case 'southern':
        return t('regionSouthern');
    }
  };

  const handleRetryMistakes = () => {
    const retryCountries = mistakeRecords
      .map((r) => EUROPEAN_COUNTRY_MAP[r.code])
      .filter((c): c is EuropeanCountry => Boolean(c));
    if (retryCountries.length === 0) return;
    startSession(mode, region, includeMicrostates, retryCountries);
  };

  return (
    <div className="min-w-0 space-y-5">
      {/* Top Controls Card */}
      <div className="card p-3.5 sm:p-5 bg-white min-w-0 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5 min-w-0">
          {/* Mode selector */}
          <div
            className="flex flex-wrap gap-1.5 min-w-0"
            role="group"
            aria-label={t('modeLabel')}
          >
            {(
              [
                ['clickMap', t('modeClickMap')],
                ['capitalMatch', t('modeCapitalMatch')],
              ] as const
            ).map(([key, label]) => {
              const active = mode === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => startSession(key, region, includeMicrostates)}
                  dir="auto"
                  className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors break-words ${
                    active
                      ? 'bg-primary-600 text-white shadow-sm'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Microstates Independent Toggle + Restart */}
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <button
              type="button"
              role="switch"
              aria-checked={includeMicrostates}
              onClick={() => startSession(mode, region, !includeMicrostates)}
              dir="auto"
              className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors break-words ${
                includeMicrostates
                  ? 'border-amber-400 bg-amber-50 text-amber-900'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
              }`}
            >
              <span
                className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${
                  includeMicrostates ? 'bg-amber-500' : 'bg-neutral-300'
                }`}
              />
              <span>
                {includeMicrostates ? t('microstatesOn') : t('microstatesOff')}
              </span>
            </button>

            <button
              type="button"
              onClick={() => startSession(mode, region, includeMicrostates)}
              dir="auto"
              className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors"
            >
              {t('restartButton')}
            </button>
          </div>
        </div>

        {/* 4 European Subregions + Full Europe Filter */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2.5 border-t border-neutral-100 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            {REGIONS.map((r) => {
              const active = region === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => startSession(mode, r, includeMicrostates)}
                  dir="auto"
                  className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-neutral-900 text-white'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  {regionLabel(r)}{' '}
                  <span dir="ltr" className="opacity-75 tabular-nums">
                    ({regionCounts[r]})
                  </span>
                </button>
              );
            })}
          </div>
          {isRetestRun && (
            <span
              dir="auto"
              className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900"
            >
              {t('retestBadge')}
            </span>
          )}
        </div>
      </div>

      {/* Live Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 min-w-0">
        <div className="rounded-xl border border-neutral-200 bg-white p-3 min-w-0">
          <div dir="auto" className="text-xs font-medium text-neutral-500 break-words">
            {t('statProgress')}
          </div>
          <div
            dir="ltr"
            className="mt-0.5 text-lg sm:text-xl font-bold text-neutral-900 tabular-nums"
          >
            {answeredCount} / {queue.length}
          </div>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-3 min-w-0">
          <div dir="auto" className="text-xs font-medium text-neutral-500 break-words">
            {t('statTime')}
          </div>
          <div
            dir="ltr"
            className="mt-0.5 text-lg sm:text-xl font-bold text-neutral-900 tabular-nums"
          >
            {formatTimer(elapsedSec)}
          </div>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-3 min-w-0">
          <div dir="auto" className="text-xs font-medium text-neutral-500 break-words">
            {t('statAccuracy')}
          </div>
          <div
            dir="ltr"
            className="mt-0.5 text-lg sm:text-xl font-bold text-emerald-600 tabular-nums"
          >
            {accuracyPct}%
          </div>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-3 min-w-0">
          <div dir="auto" className="text-xs font-medium text-neutral-500 break-words">
            {t('statStreak')}
          </div>
          <div
            dir="ltr"
            className="mt-0.5 text-lg sm:text-xl font-bold text-primary-600 tabular-nums"
          >
            {streak}{' '}
            <span className="text-xs font-medium text-neutral-500">
              ({t('statBestShort', { best: bestStreak })})
            </span>
          </div>
        </div>
      </div>

      {/* Active Prompt Banner */}
      <div
        aria-live="polite"
        className={`rounded-2xl border p-4 sm:p-5 min-w-0 transition-colors ${
          finished
            ? 'border-emerald-200 bg-emerald-50/70'
            : feedback.tone === 'error'
              ? 'border-red-200 bg-red-50/70'
              : feedback.tone === 'warn'
                ? 'border-amber-200 bg-amber-50/70'
                : feedback.tone === 'success'
                  ? 'border-emerald-200 bg-emerald-50/70'
                  : 'border-primary-200 bg-primary-50/60'
        }`}
      >
        {!finished && currentTarget ? (
          <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
            <div className="min-w-0 space-y-1">
              <div
                dir="auto"
                className="text-xs font-semibold uppercase tracking-wide text-primary-700"
              >
                {mode === 'capitalMatch' ? t('promptCapitalLabel') : t('promptMapLabel')}
              </div>
              <div
                dir="auto"
                className="flex flex-wrap items-center gap-2 text-xl sm:text-3xl font-extrabold text-neutral-900 break-words"
              >
                <span aria-hidden="true">{flagEmoji(currentTarget.code)}</span>
                <span>{countryName(currentTarget.code)}</span>
                {currentTarget.isMicrostate && (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">
                    {t('microstateBadge')}
                  </span>
                )}
                {!currentTarget.isMicrostate && currentTarget.isBalkan && (
                  <span className="rounded-full bg-sky-100 px-2 py-0.5 text-xs font-semibold text-sky-900">
                    {t('balkanBadge')}
                  </span>
                )}
              </div>
              {feedback.text && (
                <p
                  dir="auto"
                  className={`text-xs sm:text-sm font-medium break-words ${
                    feedback.tone === 'error'
                      ? 'text-red-700'
                      : feedback.tone === 'warn'
                        ? 'text-amber-800'
                        : feedback.tone === 'success'
                          ? 'text-emerald-700'
                          : 'text-neutral-600'
                  }`}
                >
                  {feedback.text}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                dir="ltr"
                className="flex items-center gap-1 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-neutral-700"
                title={t('triesLeftAria')}
              >
                {[0, 1, 2].map((dotIdx) => (
                  <span
                    key={dotIdx}
                    className={`inline-block h-2.5 w-2.5 rounded-full ${
                      dotIdx < 3 - currentTries ? 'bg-emerald-500' : 'bg-neutral-200'
                    }`}
                  />
                ))}
                <span className="ms-1 tabular-nums">{3 - currentTries}/3</span>
              </div>
              <button
                type="button"
                onClick={handleSkipCurrent}
                disabled={revealCode !== null}
                dir="auto"
                className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs sm:text-sm font-semibold text-neutral-700 hover:bg-neutral-100 disabled:opacity-50 transition-colors"
              >
                {t('skipButton')}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
            <div className="min-w-0 space-y-1">
              <h2
                dir="auto"
                className="text-lg sm:text-2xl font-extrabold text-emerald-900 break-words"
              >
                {t('roundCompleteTitle')}
              </h2>
              <p dir="auto" className="text-sm text-emerald-800 break-words">
                {t('roundCompleteSummary', {
                  solved: solvedCount,
                  total: queue.length,
                  accuracy: accuracyPct,
                  time: formatTimer(elapsedSec),
                })}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {mistakeRecords.length > 0 && (
                <button
                  type="button"
                  onClick={handleRetryMistakes}
                  dir="auto"
                  className="rounded-lg bg-amber-600 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-amber-700 transition-colors"
                >
                  {t('retryMistakesButton', { count: mistakeRecords.length })}
                </button>
              )}
              <button
                type="button"
                onClick={() => startSession(mode, region, includeMicrostates)}
                dir="auto"
                className="rounded-lg bg-primary-600 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-primary-700 transition-colors"
              >
                {t('playAgainButton')}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Country–Capital Match 4-Choice Panel */}
      {mode === 'capitalMatch' && !finished && currentTarget && capitalOptions.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
          {capitalOptions.map((opt, idx) => {
            const isRevealedRight = revealCode === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                disabled={revealCode !== null}
                onClick={() => handleGuessCode(opt.code)}
                dir="auto"
                className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-start text-sm sm:text-base font-semibold transition-colors min-w-0 ${
                  isRevealedRight
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                    : 'border-neutral-200 bg-white text-neutral-900 hover:border-primary-400 hover:bg-primary-50/50'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0 break-words">
                  <span
                    dir="ltr"
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-neutral-100 text-xs font-bold text-neutral-600"
                  >
                    {idx + 1}
                  </span>
                  <span dir="ltr" className="break-words">
                    {opt.capital}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Interactive SVG Europe Map Card */}
      <div className="card p-3 sm:p-4 bg-white min-w-0 space-y-3">
        {/* Map Toolbar with Balkans & Microstate Magnifier Assist */}
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                setZoom((z) => clamp(Number((z * 1.4).toFixed(2)), MIN_ZOOM, MAX_ZOOM))
              }
              aria-label={t('zoomInAria')}
              className="rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs sm:text-sm font-bold text-neutral-800 hover:bg-neutral-100"
            >
              +
            </button>
            <button
              type="button"
              onClick={() => {
                setZoom((z) => {
                  const next = clamp(Number((z / 1.4).toFixed(2)), MIN_ZOOM, MAX_ZOOM);
                  if (next <= 1.05) setPan({ x: 0, y: 0 });
                  return next;
                });
              }}
              aria-label={t('zoomOutAria')}
              className="rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs sm:text-sm font-bold text-neutral-800 hover:bg-neutral-100"
            >
              −
            </button>
            <button
              type="button"
              onClick={resetCamera}
              dir="auto"
              className="rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-semibold text-neutral-700 hover:bg-neutral-100"
            >
              {t('resetViewButton')}
            </button>
            <span
              dir="ltr"
              className="text-xs font-medium text-neutral-500 tabular-nums px-1"
            >
              {effectiveScale.toFixed(1)}×
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={() => toggleMagnifier('balkans')}
              dir="auto"
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                magnifierPreset === 'balkans'
                  ? 'border-sky-500 bg-sky-50 text-sky-900'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
              }`}
            >
              {t('balkansZoomButton')}
            </button>
            {includeMicrostates && (
              <button
                type="button"
                onClick={() => toggleMagnifier('microstates')}
                dir="auto"
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  magnifierPreset === 'microstates'
                    ? 'border-amber-500 bg-amber-50 text-amber-900'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                }`}
              >
                {t('microstatesZoomButton')}
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowHotspots((v) => !v)}
              dir="auto"
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                showHotspots
                  ? 'border-primary-300 bg-primary-50 text-primary-800'
                  : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
              }`}
            >
              {showHotspots ? t('hotspotsOn') : t('hotspotsOff')}
            </button>
            {mode === 'capitalMatch' && currentTarget && !finished && (
              <button
                type="button"
                onClick={() =>
                  focusCountryOnMap(
                    currentTarget,
                    currentTarget.isMicrostate || currentTarget.isSmall ? 3.2 : 2.2
                  )
                }
                dir="auto"
                className="rounded-lg border border-primary-300 bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-800 hover:bg-primary-100"
              >
                {t('centerTargetButton')}
              </button>
            )}
          </div>
        </div>

        {/* SVG Canvas wrapped in dir="ltr" container for geographic fidelity */}
        <div
          dir="ltr"
          className="relative w-full overflow-hidden rounded-xl border border-sky-200 bg-sky-50/90 select-none"
        >
          <svg
            ref={svgRef}
            viewBox={`${activeViewBox.x} ${activeViewBox.y} ${activeViewBox.w} ${activeViewBox.h}`}
            className={`block w-full h-auto touch-manipulation ${
              zoom > 1.05 || magnifierPreset !== 'none'
                ? 'cursor-grab active:cursor-grabbing'
                : 'cursor-pointer'
            }`}
            role="img"
            aria-label={t('mapAriaLabel')}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
          >
            {/* Sea backdrop & subtle graticule */}
            <rect
              x={0}
              y={0}
              width={EUROPE_MAP_WIDTH}
              height={EUROPE_MAP_HEIGHT}
              fill="#e0f2fe"
            />
            <g stroke="#bae6fd" strokeWidth={0.7} strokeDasharray="4 4" opacity={0.75}>
              <line x1={0} y1={170} x2={EUROPE_MAP_WIDTH} y2={170} />
              <line x1={0} y1={340} x2={EUROPE_MAP_WIDTH} y2={340} />
              <line x1={0} y1={510} x2={EUROPE_MAP_WIDTH} y2={510} />
              <line x1={225} y1={0} x2={225} y2={EUROPE_MAP_HEIGHT} />
              <line x1={450} y1={0} x2={450} y2={EUROPE_MAP_HEIGHT} />
              <line x1={675} y1={0} x2={675} y2={EUROPE_MAP_HEIGHT} />
            </g>

            {/* Country Polygons */}
            {EUROPEAN_COUNTRIES.map((country) => {
              if (!country.path) return null;
              const inActivePool = activeCodeSet.has(country.code);
              const heat = statusByCode[country.code];
              const isCapitalHighlight =
                mode === 'capitalMatch' && !finished && currentTarget?.code === country.code;
              const isRevealed = revealCode === country.code;
              const isReviewFocus = finished && reviewFocusCode === country.code;
              const isHovered = hoveredCode === country.code;

              let fill = inActivePool ? '#f8fafc' : '#e2e8f0';
              let stroke = inActivePool ? '#64748b' : '#cbd5e1';

              if (heat) {
                fill = HEAT_FILL[heat];
                stroke = HEAT_STROKE[heat];
              }
              if (isCapitalHighlight) {
                fill = '#2563eb';
                stroke = '#1e3a8a';
              }
              if (isRevealed) {
                fill = '#0ea5e9';
                stroke = '#0369a1';
              }
              if (isReviewFocus) {
                fill = '#7c3aed';
                stroke = '#4c1d95';
              } else if (isHovered && inActivePool && !heat && !isCapitalHighlight) {
                fill = '#dbeafe';
                stroke = '#2563eb';
              }

              return (
                <path
                  key={country.code}
                  d={country.path}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={
                    isCapitalHighlight || isRevealed || isReviewFocus
                      ? strokeWidth * 2.1
                      : strokeWidth
                  }
                  strokeLinejoin="round"
                  opacity={inActivePool ? 1 : 0.42}
                  onClick={() => handleCountryClick(country)}
                  onMouseEnter={() => setHoveredCode(country.code)}
                  onMouseLeave={() =>
                    setHoveredCode((prev) => (prev === country.code ? null : prev))
                  }
                  className={
                    inActivePool ? 'transition-colors duration-150' : 'pointer-events-none'
                  }
                />
              );
            })}

            {/* Enlarged Clickable Hotspot Pins for Microstates & Small / Balkan Nations */}
            {EUROPEAN_COUNTRIES.map((country) => {
              if (!activeCodeSet.has(country.code)) return null;

              const heat = statusByCode[country.code];
              const isCapitalHighlight =
                mode === 'capitalMatch' && !finished && currentTarget?.code === country.code;
              const isRevealed = revealCode === country.code;
              const isReviewFocus = finished && reviewFocusCode === country.code;
              const isHovered = hoveredCode === country.code;

              const shouldRenderPin =
                country.isMicrostate ||
                (country.isSmall && showHotspots) ||
                isCapitalHighlight ||
                isRevealed ||
                isReviewFocus;

              if (!shouldRenderPin) return null;

              let fill = heat ? HEAT_FILL[heat] : country.isMicrostate ? '#fef3c7' : '#ffffff';
              let stroke = heat
                ? HEAT_STROKE[heat]
                : country.isMicrostate
                  ? '#b45309'
                  : '#334155';

              if (isCapitalHighlight) {
                fill = '#2563eb';
                stroke = '#ffffff';
              }
              if (isRevealed) {
                fill = '#0ea5e9';
                stroke = '#ffffff';
              }
              if (isReviewFocus) {
                fill = '#7c3aed';
                stroke = '#ffffff';
              } else if (isHovered && !heat && !isCapitalHighlight) {
                fill = '#bfdbfe';
                stroke = '#1d4ed8';
              }

              const baseR = country.isMicrostate ? microPinRadius : smallPinRadius;
              const r =
                isCapitalHighlight || isRevealed || isReviewFocus ? baseR * 1.35 : baseR;

              return (
                <g
                  key={`pin-${country.code}`}
                  onClick={() => handleCountryClick(country)}
                  onMouseEnter={() => setHoveredCode(country.code)}
                  onMouseLeave={() =>
                    setHoveredCode((prev) => (prev === country.code ? null : prev))
                  }
                  className="cursor-pointer"
                >
                  {/* Enlarged invisible hit-area circle for effortless mobile tapping */}
                  <circle cx={country.cx} cy={country.cy} r={r * 1.9} fill="transparent" />
                  {(isCapitalHighlight || isRevealed || isReviewFocus) && (
                    <circle
                      cx={country.cx}
                      cy={country.cy}
                      r={r * 2.0}
                      fill="none"
                      stroke={isReviewFocus ? '#7c3aed' : '#2563eb'}
                      strokeWidth={strokeWidth * 1.6}
                      opacity={0.8}
                    />
                  )}
                  <circle
                    cx={country.cx}
                    cy={country.cy}
                    r={r}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={strokeWidth * 1.2}
                  />
                </g>
              );
            })}
          </svg>

          {/* Subtle inspection tooltip when round is complete */}
          {finished && (hoveredCode || reviewFocusCode) && (
            <div
              dir="auto"
              className="pointer-events-none absolute bottom-2 start-2 rounded-lg bg-neutral-900/85 px-2.5 py-1 text-xs font-semibold text-white shadow"
            >
              {flagEmoji(hoveredCode ?? reviewFocusCode ?? 'FR')}{' '}
              {countryName(hoveredCode ?? reviewFocusCode ?? 'FR')} ·{' '}
              <span dir="ltr">
                {EUROPEAN_COUNTRY_MAP[hoveredCode ?? reviewFocusCode ?? 'FR']?.capital ?? ''}
              </span>
            </div>
          )}
        </div>

        {/* Heat Legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600 min-w-0">
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded-sm bg-emerald-500" />
              <span dir="auto">{t('legendFirst')}</span>
              <span dir="ltr" className="font-semibold tabular-nums">
                ({firstTryCount})
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded-sm bg-yellow-400" />
              <span dir="auto">{t('legendSecond')}</span>
              <span dir="ltr" className="font-semibold tabular-nums">
                ({secondTryCount})
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded-sm bg-orange-500" />
              <span dir="auto">{t('legendThird')}</span>
              <span dir="ltr" className="font-semibold tabular-nums">
                ({thirdTryCount})
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded-sm bg-red-500" />
              <span dir="auto">{t('legendMissed')}</span>
              <span dir="ltr" className="font-semibold tabular-nums">
                ({missedCount})
              </span>
            </span>
          </div>
          <span dir="auto" className="text-neutral-500">
            {t('panHint')}
          </span>
        </div>
      </div>

      {/* Automatic Mistake Review & Re-test Checklist */}
      {mistakeRecords.length > 0 && (
        <div className="card p-4 sm:p-5 bg-white min-w-0 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <div className="min-w-0">
              <h3
                dir="auto"
                className="text-base sm:text-lg font-bold text-neutral-900 break-words"
              >
                {t('reviewHeading', { count: mistakeRecords.length })}
              </h3>
              <p dir="auto" className="text-xs text-neutral-500 break-words">
                {t('reviewClickHint')}
              </p>
            </div>
            <button
              type="button"
              onClick={handleRetryMistakes}
              dir="auto"
              className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 transition-colors"
            >
              {t('retryMistakesButton', { count: mistakeRecords.length })}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 min-w-0">
            {mistakeRecords.map((rec) => {
              const c = EUROPEAN_COUNTRY_MAP[rec.code];
              if (!c) return null;
              const isFocused = reviewFocusCode === rec.code;
              return (
                <button
                  key={rec.code}
                  type="button"
                  onClick={() => {
                    setReviewFocusCode(rec.code);
                    focusCountryOnMap(c, c.isMicrostate || c.isSmall ? 3.2 : 2.3);
                  }}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-start text-xs sm:text-sm transition-colors min-w-0 ${
                    isFocused
                      ? 'border-violet-500 bg-violet-50 text-violet-950'
                      : 'border-neutral-200 bg-neutral-50/70 text-neutral-800 hover:bg-neutral-100'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: HEAT_FILL[rec.status] }}
                    />
                    <span aria-hidden="true" className="shrink-0">
                      {flagEmoji(rec.code)}
                    </span>
                    <span className="min-w-0 truncate">
                      <span dir="auto" className="font-semibold">
                        {countryName(rec.code)}
                      </span>
                      <span dir="ltr" className="ms-1.5 text-xs text-neutral-500">
                        · {c.capital}
                      </span>
                    </span>
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 text-xs text-neutral-500 tabular-nums"
                  >
                    {(rec.elapsedMs / 1000).toFixed(1)}s
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
