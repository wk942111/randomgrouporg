'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { createCountryNamer, flagEmoji } from '@/utils/countries';
import { copyText } from '@/utils/download';
import {
  AFRICA_MAP_HEIGHT,
  AFRICA_MAP_WIDTH,
  AFRICA_SCOPES,
  AFRICA_SUBREGIONS,
  AFRICA_VIEWBOXES,
  AFRICAN_COUNTRIES,
  AFRICAN_COUNTRY_MAP,
  buildAfricanQuizQueue,
  buildChoiceOptions,
  formatDuration,
  matchesAfricaScope,
  SUBREGION_COUNTS,
  type AfricaCountry,
  type AfricaScope,
  type AfricaSubregion,
  type AfricaViewBox,
} from '@/utils/africanCountriesData';

type QuizMode = 'clickMap' | 'identifyHighlighted' | 'capitalMatch';
type HeatStatus = 'first' | 'second' | 'third' | 'missed';
type RoundLength = 10 | 20 | 0; // 0 = all countries in scope

interface QuestionRecord {
  code: string;
  subregion: AfricaSubregion;
  attempts: number;
  hintsUsed: number;
  status: HeatStatus;
  elapsedMs: number;
}

const HEAT_FILL: Record<HeatStatus, string> = {
  first: '#10b981', // emerald-500
  second: '#facc15', // yellow-400
  third: '#f97316', // orange-500
  missed: '#ef4444', // red-500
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

export function AfricanCountriesQuiz() {
  const t = useTranslations('tools.africanCountriesQuiz.ui');
  const locale = useLocale();
  const countryName = useMemo(() => createCountryNamer(locale), [locale]);

  const [mode, setMode] = useState<QuizMode>('clickMap');
  const [scope, setScope] = useState<AfricaScope>('all');
  const [lengthOption, setLengthOption] = useState<RoundLength>(0);
  const [showBubbles, setShowBubbles] = useState<boolean>(true);
  const [projectorMode, setProjectorMode] = useState<boolean>(false);

  // Deterministic initial queue for SSR hydration safety; shuffled in useEffect on mount.
  const [queue, setQueue] = useState<AfricaCountry[]>(() => [...AFRICAN_COUNTRIES]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [currentTries, setCurrentTries] = useState<number>(0);
  const [hintLevel, setHintLevel] = useState<number>(0);
  const [statusByCode, setStatusByCode] = useState<Record<string, HeatStatus>>({});
  const [records, setRecords] = useState<QuestionRecord[]>([]);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [finished, setFinished] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [copiedReport, setCopiedReport] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{
    tone: 'neutral' | 'success' | 'warn' | 'error';
    text: string;
  }>({ tone: 'neutral', text: '' });
  const [revealCode, setRevealCode] = useState<string | null>(null);
  const [reviewFocusCode, setReviewFocusCode] = useState<string | null>(null);
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);

  // Camera state (zoom + pan)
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

  // Client-only initial shuffle and start timestamp
  useEffect(() => {
    setQueue(buildAfricanQuizQueue('all', 0));
    questionStartRef.current = Date.now();
  }, []);

  useEffect(() => {
    return () => clearPendingAdvance();
  }, [clearPendingAdvance]);

  // Live single-session timer (pauses automatically when finished)
  useEffect(() => {
    if (finished) return;
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [finished]);

  const currentTarget = !finished && currentIndex < queue.length ? queue[currentIndex] : null;

  // Choice options for Identify Silhouette and Country-Capital Match modes
  const choiceOptions = useMemo<AfricaCountry[]>(() => {
    if (mode === 'clickMap' || !currentTarget) return [];
    return buildChoiceOptions(currentTarget, scope);
  }, [mode, currentTarget, scope]);

  // In choice modes, Hint 3 narrows 4 options down to 2 (keeps target + 1 distractor)
  const eliminatedCodes = useMemo<Set<string>>(() => {
    if (mode === 'clickMap' || hintLevel < 3 || !currentTarget) return new Set();
    const wrongCodes = choiceOptions
      .filter((c) => c.code !== currentTarget.code)
      .slice(0, 2)
      .map((c) => c.code);
    return new Set(wrongCodes);
  }, [mode, hintLevel, currentTarget, choiceOptions]);

  const baseBox: AfricaViewBox = AFRICA_VIEWBOXES[scope];

  const activeViewBox = useMemo<AfricaViewBox>(() => {
    const w = baseBox.w / zoom;
    const h = baseBox.h / zoom;
    const centerX = baseBox.x + baseBox.w / 2 + pan.x;
    const centerY = baseBox.y + baseBox.h / 2 + pan.y;
    const x = clamp(centerX - w / 2, -20, AFRICA_MAP_WIDTH - w + 20);
    const y = clamp(centerY - h / 2, -20, AFRICA_MAP_HEIGHT - h + 20);
    return { x, y, w, h };
  }, [baseBox, zoom, pan]);

  const resetCamera = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const focusCountryOnMap = useCallback(
    (country: AfricaCountry, targetZoom = 2.4) => {
      const clampedZoom = clamp(targetZoom, MIN_ZOOM, MAX_ZOOM);
      const baseCenterX = baseBox.x + baseBox.w / 2;
      const baseCenterY = baseBox.y + baseBox.h / 2;
      setZoom(clampedZoom);
      setPan({
        x: country.cx - baseCenterX,
        y: country.cy - baseCenterY,
      });
    },
    [baseBox]
  );

  const scopeLabel = useCallback(
    (s: AfricaScope): string => {
      switch (s) {
        case 'all':
          return t('scopeAll');
        case 'north':
          return t('scopeNorth');
        case 'west':
          return t('scopeWest');
        case 'central':
          return t('scopeCentral');
        case 'east':
          return t('scopeEast');
        case 'southern':
          return t('scopeSouthern');
      }
    },
    [t]
  );

  const startSession = useCallback(
    (
      nextMode: QuizMode,
      nextScope: AfricaScope,
      nextLength: RoundLength,
      customList?: AfricaCountry[]
    ) => {
      clearPendingAdvance();
      const scopeCount = SUBREGION_COUNTS[nextScope];
      const normalizedLength: RoundLength =
        scopeCount <= 10 ? 0 : nextLength;
      const nextQueue =
        customList && customList.length > 0
          ? customList
          : buildAfricanQuizQueue(nextScope, normalizedLength);

      setMode(nextMode);
      setScope(nextScope);
      setLengthOption(normalizedLength);
      setQueue(nextQueue);
      setCurrentIndex(0);
      setCurrentTries(0);
      setHintLevel(0);
      setStatusByCode({});
      setRecords([]);
      setStreak(0);
      setBestStreak(0);
      setFinished(false);
      setElapsedSeconds(0);
      setCopiedReport(false);
      setRevealCode(null);
      setReviewFocusCode(null);
      setFeedback({ tone: 'neutral', text: '' });
      setZoom(1);
      setPan({ x: 0, y: 0 });
      questionStartRef.current = Date.now();
    },
    [clearPendingAdvance]
  );

  const commitQuestionResult = useCallback(
    (
      target: AfricaCountry,
      attemptsUsed: number,
      hintsUsedCount: number,
      status: HeatStatus,
      delayMs: number
    ) => {
      const now = Date.now();
      const elapsedMs = Math.max(
        100,
        questionStartRef.current > 0 ? now - questionStartRef.current : 1000
      );

      setStatusByCode((prev) => ({ ...prev, [target.code]: status }));
      setRecords((prev) => [
        ...prev,
        {
          code: target.code,
          subregion: target.subregion,
          attempts: attemptsUsed,
          hintsUsed: hintsUsedCount,
          status,
          elapsedMs,
        },
      ]);

      if (status === 'first' && hintsUsedCount === 0) {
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
        setHintLevel(0);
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

      if (guessedCode === currentTarget.code) {
        const status: HeatStatus =
          nextTries === 1 ? 'first' : nextTries === 2 ? 'second' : 'third';
        setFeedback({
          tone: 'success',
          text:
            mode === 'capitalMatch'
              ? t('feedbackCorrectCapital', {
                  country: countryName(currentTarget.code),
                  capital: currentTarget.capital,
                })
              : t('feedbackCorrect', {
                  country: countryName(currentTarget.code),
                  tries: nextTries,
                }),
        });
        setRevealCode(currentTarget.code);
        commitQuestionResult(currentTarget, nextTries, hintLevel, status, 700);
        return;
      }

      setCurrentTries(nextTries);
      const guessedCountry = AFRICAN_COUNTRY_MAP[guessedCode];
      const clickedLabel =
        mode === 'capitalMatch' && guessedCountry
          ? guessedCountry.capital
          : countryName(guessedCode);
      const targetName = countryName(currentTarget.code);

      if (nextTries >= 3) {
        setFeedback({
          tone: 'error',
          text:
            mode === 'capitalMatch'
              ? t('feedbackMissedCapital', {
                  country: targetName,
                  capital: currentTarget.capital,
                })
              : t('feedbackMissed', {
                  country: targetName,
                  clicked: clickedLabel,
                }),
        });
        setRevealCode(currentTarget.code);
        if (mode === 'clickMap') {
          focusCountryOnMap(currentTarget, Math.max(zoom, currentTarget.isSmall ? 2.8 : 1.9));
        }
        commitQuestionResult(currentTarget, 3, hintLevel, 'missed', 1500);
      } else {
        setFeedback({
          tone: 'warn',
          text: t('feedbackWrongTryAgain', {
            clicked: clickedLabel,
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
      mode,
      t,
      countryName,
      hintLevel,
      commitQuestionResult,
      focusCountryOnMap,
      zoom,
    ]
  );

  const handleRequestHint = useCallback(() => {
    if (finished || !currentTarget || revealCode !== null || hintLevel >= 3) return;
    const nextHint = hintLevel + 1;
    setHintLevel(nextHint);

    if (nextHint === 1) {
      setFeedback({
        tone: 'neutral',
        text: t('hintSubregionText', {
          subregion: scopeLabel(currentTarget.subregion),
        }),
      });
    } else if (nextHint === 2) {
      const neighborNames = currentTarget.neighbors
        .slice(0, 4)
        .map((code) => countryName(code))
        .join(', ');
      setFeedback({
        tone: 'neutral',
        text: currentTarget.isIsland
          ? t('hintIslandNearText', { neighbors: neighborNames })
          : t('hintNeighborsText', { neighbors: neighborNames }),
      });
    } else {
      setFeedback({
        tone: 'warn',
        text:
          mode === 'clickMap'
            ? t('hintPulseMapText')
            : t('hintPulseChoiceText'),
      });
      if (mode === 'clickMap') {
        focusCountryOnMap(currentTarget, Math.max(zoom, currentTarget.isSmall ? 2.6 : 1.8));
      }
    }
  }, [
    finished,
    currentTarget,
    revealCode,
    hintLevel,
    t,
    scopeLabel,
    countryName,
    mode,
    focusCountryOnMap,
    zoom,
  ]);

  const handleSkipCurrent = useCallback(() => {
    if (finished || !currentTarget || revealCode !== null) return;
    setFeedback({
      tone: 'error',
      text:
        mode === 'capitalMatch'
          ? t('feedbackSkippedCapital', {
              country: countryName(currentTarget.code),
              capital: currentTarget.capital,
            })
          : t('feedbackSkipped', { country: countryName(currentTarget.code) }),
    });
    setRevealCode(currentTarget.code);
    focusCountryOnMap(currentTarget, Math.max(zoom, currentTarget.isSmall ? 2.8 : 1.9));
    commitQuestionResult(currentTarget, 3, hintLevel, 'missed', 1200);
  }, [
    finished,
    currentTarget,
    revealCode,
    mode,
    t,
    countryName,
    focusCountryOnMap,
    zoom,
    hintLevel,
    commitQuestionResult,
  ]);

  // Keyboard shortcuts 1-4 in Identify & Capital Match modes
  useEffect(() => {
    if (mode === 'clickMap' || finished || revealCode !== null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < choiceOptions.length) {
        const option = choiceOptions[idx];
        if (!eliminatedCodes.has(option.code)) {
          handleGuessCode(option.code);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, finished, revealCode, choiceOptions, eliminatedCodes, handleGuessCode]);

  // Pointer pan handlers on SVG
  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (zoom <= 1.05) return;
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

  const handleCountryClick = (country: AfricaCountry) => {
    if (dragRef.current.moved) {
      dragRef.current.moved = false;
      return;
    }
    if (finished) {
      setReviewFocusCode(country.code);
      return;
    }
    if (mode !== 'clickMap') {
      return;
    }
    if (!matchesAfricaScope(country, scope)) {
      return;
    }
    handleGuessCode(country.code);
  };

  // Stats computation
  const answeredCount = records.length;
  const firstTryCount = records.filter((r) => r.status === 'first').length;
  const secondTryCount = records.filter((r) => r.status === 'second').length;
  const thirdTryCount = records.filter((r) => r.status === 'third').length;
  const missedCount = records.filter((r) => r.status === 'missed').length;
  const solvedCount = firstTryCount + secondTryCount + thirdTryCount;
  const totalHintsUsed = records.reduce((acc, r) => acc + r.hintsUsed, 0);
  const accuracyPct =
    answeredCount > 0 ? Math.round((solvedCount / answeredCount) * 100) : 0;
  const avgSec =
    answeredCount > 0
      ? (
          records.reduce((acc, item) => acc + item.elapsedMs, 0) /
          answeredCount /
          1000
        ).toFixed(1)
      : '0.0';

  const mistakeRecords = useMemo(
    () => records.filter((r) => r.status !== 'first' || r.hintsUsed >= 3),
    [records]
  );

  // Subregion breakdown for completion report card
  const subregionBreakdown = useMemo(() => {
    return AFRICA_SUBREGIONS.map((sub) => {
      const subRecords = records.filter((r) => r.subregion === sub);
      const subSolved = subRecords.filter((r) => r.status !== 'missed').length;
      return {
        subregion: sub,
        total: subRecords.length,
        solved: subSolved,
        pct: subRecords.length > 0 ? Math.round((subSolved / subRecords.length) * 100) : 0,
      };
    }).filter((item) => item.total > 0);
  }, [records]);

  const masteryTierLabel = useMemo(() => {
    if (accuracyPct >= 95 && totalHintsUsed <= 2) return t('tierMaster');
    if (accuracyPct >= 80) return t('tierCartographer');
    if (accuracyPct >= 60) return t('tierNavigator');
    return t('tierExplorer');
  }, [accuracyPct, totalHintsUsed, t]);

  const activeNeighborSet = useMemo<Set<string>>(() => {
    if (!currentTarget || hintLevel < 2 || finished) return new Set();
    return new Set(currentTarget.neighbors);
  }, [currentTarget, hintLevel, finished]);

  const pinRadius = useMemo(() => {
    const base = scope === 'all' ? 7.2 : 5.4;
    return Number((base / Math.sqrt(zoom)).toFixed(2));
  }, [scope, zoom]);

  const strokeWidth = useMemo(() => {
    const base = scope === 'all' ? 1.15 : 0.85;
    return Number((base / Math.sqrt(zoom)).toFixed(2));
  }, [scope, zoom]);

  const handleRetryMistakes = () => {
    const retryCountries = mistakeRecords
      .map((r) => AFRICAN_COUNTRY_MAP[r.code])
      .filter((c): c is AfricaCountry => Boolean(c));
    if (retryCountries.length === 0) return;
    startSession(mode, scope, lengthOption, retryCountries);
  };

  const handleCopyReport = async () => {
    const reportText = t('reportCopyText', {
      scope: scopeLabel(scope),
      solved: solvedCount,
      total: queue.length,
      accuracy: accuracyPct,
      time: formatDuration(elapsedSeconds),
      avg: avgSec,
      hints: totalHintsUsed,
      tier: masteryTierLabel,
    });
    const ok = await copyText(reportText);
    if (ok) {
      setCopiedReport(true);
      setTimeout(() => setCopiedReport(false), 2000);
    }
  };

  const inspectedCountry =
    finished && (hoveredCode || reviewFocusCode)
      ? AFRICAN_COUNTRY_MAP[hoveredCode ?? reviewFocusCode ?? '']
      : null;

  return (
    <div
      className={`min-w-0 space-y-5 ${
        projectorMode ? 'rounded-2xl border-2 border-primary-300 bg-white p-3 sm:p-5 shadow-lg' : ''
      }`}
    >
      {/* Top Controls Bar */}
      <div className="card p-3.5 sm:p-5 bg-white min-w-0 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          {/* 3 Quiz Modes */}
          <div className="flex flex-wrap gap-1.5 min-w-0" role="group" aria-label={t('modeLabel')}>
            {(
              [
                ['clickMap', t('modeClickMap')],
                ['identifyHighlighted', t('modeIdentify')],
                ['capitalMatch', t('modeCapital')],
              ] as const
            ).map(([key, label]) => {
              const active = mode === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => startSession(key, scope, lengthOption)}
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

          {/* Projector + Restart */}
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setProjectorMode((p) => !p)}
              dir="auto"
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                projectorMode
                  ? 'border-primary-600 bg-primary-50 text-primary-700'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
              }`}
            >
              {projectorMode ? t('projectorExit') : t('projectorEnter')}
            </button>
            <button
              type="button"
              onClick={() => startSession(mode, scope, lengthOption)}
              dir="auto"
              className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors"
            >
              {t('restartButton')}
            </button>
          </div>
        </div>

        {/* 5 Subregions + All 54 Filter & Round Length */}
        {!projectorMode && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-neutral-100 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              {AFRICA_SCOPES.map((s) => {
                const active = scope === s;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => startSession(mode, s, lengthOption)}
                    dir="auto"
                    className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-neutral-900 text-white'
                        : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                    }`}
                  >
                    {scopeLabel(s)}{' '}
                    <span dir="ltr" className="opacity-75 tabular-nums">
                      ({SUBREGION_COUNTS[s]})
                    </span>
                  </button>
                );
              })}
            </div>

            {SUBREGION_COUNTS[scope] > 10 && (
              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                <span dir="auto" className="text-xs font-medium text-neutral-500">
                  {t('roundLengthLabel')}:
                </span>
                {([10, 20, 0] as const)
                  .filter((len) => len === 0 || len < SUBREGION_COUNTS[scope])
                  .map((len) => {
                    const active = lengthOption === len;
                    return (
                      <button
                        key={len}
                        type="button"
                        onClick={() => startSession(mode, scope, len)}
                        dir="auto"
                        className={`rounded-md px-2 py-1 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-primary-100 text-primary-800 border border-primary-300'
                            : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                        }`}
                      >
                        {len === 0
                          ? t('lengthAll', { count: SUBREGION_COUNTS[scope] })
                          : String(len)}
                      </button>
                    );
                  })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Live Stats Strip (Progress, Accuracy, Elapsed Timer, Streak) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 min-w-0">
        <div className="rounded-xl border border-neutral-200 bg-white p-3 min-w-0">
          <div dir="auto" className="text-xs font-medium text-neutral-500 break-words">
            {t('statProgress')}
          </div>
          <div dir="ltr" className="mt-0.5 text-lg sm:text-xl font-bold text-neutral-900 tabular-nums">
            {answeredCount} / {queue.length}
          </div>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-3 min-w-0">
          <div dir="auto" className="text-xs font-medium text-neutral-500 break-words">
            {t('statAccuracy')}
          </div>
          <div dir="ltr" className="mt-0.5 text-lg sm:text-xl font-bold text-emerald-600 tabular-nums">
            {accuracyPct}%
          </div>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-3 min-w-0">
          <div dir="auto" className="text-xs font-medium text-neutral-500 break-words">
            {t('statTimer')}
          </div>
          <div dir="ltr" className="mt-0.5 text-lg sm:text-xl font-bold text-neutral-900 tabular-nums">
            {formatDuration(elapsedSeconds)}{' '}
            <span className="text-xs font-medium text-neutral-500">({avgSec}s)</span>
          </div>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-3 min-w-0">
          <div dir="auto" className="text-xs font-medium text-neutral-500 break-words">
            {t('statStreak')}
          </div>
          <div dir="ltr" className="mt-0.5 text-lg sm:text-xl font-bold text-primary-600 tabular-nums">
            {streak}{' '}
            <span className="text-xs font-medium text-neutral-500">
              ({t('statBestShort', { best: bestStreak })})
            </span>
          </div>
        </div>
      </div>

      {/* Active Prompt Banner OR Completion Report Card */}
      <div
        aria-live="polite"
        className={`rounded-2xl border p-4 sm:p-5 min-w-0 transition-colors ${
          finished
            ? 'border-emerald-300 bg-emerald-50/70'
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
              <div dir="auto" className="text-xs font-semibold uppercase tracking-wide text-primary-700">
                {mode === 'clickMap'
                  ? t('promptClickLabel')
                  : mode === 'identifyHighlighted'
                    ? t('promptIdentifyLabel')
                    : t('promptCapitalLabel')}
              </div>

              {mode === 'identifyHighlighted' ? (
                <h2
                  dir="auto"
                  className={`font-extrabold text-neutral-900 break-words ${
                    projectorMode ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-2xl'
                  }`}
                >
                  {t('promptIdentifyQuestion')}
                </h2>
              ) : (
                <h2
                  dir="auto"
                  className={`flex flex-wrap items-center gap-2 font-extrabold text-neutral-900 break-words ${
                    projectorMode ? 'text-2xl sm:text-4xl' : 'text-xl sm:text-3xl'
                  }`}
                >
                  <span aria-hidden="true">{flagEmoji(currentTarget.code)}</span>
                  <span>{countryName(currentTarget.code)}</span>
                  {currentTarget.isIsland && (
                    <span className="rounded-full bg-sky-100 px-2 py-0.5 text-xs font-semibold text-sky-800">
                      {t('islandNationBadge')}
                    </span>
                  )}
                  {currentTarget.isSmall && !currentTarget.isIsland && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                      {t('smallNationBadge')}
                    </span>
                  )}
                </h2>
              )}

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
                          : 'text-neutral-700'
                  }`}
                >
                  {feedback.text}
                </p>
              )}
            </div>

            {/* Tries Indicator + 3-Stage Progressive Hint + Skip */}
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
                onClick={handleRequestHint}
                disabled={revealCode !== null || hintLevel >= 3}
                dir="auto"
                className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs sm:text-sm font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-50 transition-colors"
              >
                {t('hintButton', { used: hintLevel })}
              </button>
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
          /* Full 54-Country / Subregion Completion Report Card */
          <div className="space-y-4 min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-3 min-w-0">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 dir="auto" className="text-lg sm:text-2xl font-extrabold text-emerald-950 break-words">
                    {queue.length === 54 ? t('full54CompleteTitle') : t('roundCompleteTitle')}
                  </h2>
                  <span
                    dir="auto"
                    className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white"
                  >
                    {masteryTierLabel}
                  </span>
                </div>
                <p dir="auto" className="text-sm text-emerald-900 break-words">
                  {t('roundCompleteSummary', {
                    solved: solvedCount,
                    total: queue.length,
                    accuracy: accuracyPct,
                    time: formatDuration(elapsedSeconds),
                    avg: avgSec,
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
                  onClick={handleCopyReport}
                  dir="auto"
                  className="rounded-lg border border-emerald-400 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-emerald-900 hover:bg-emerald-50 transition-colors"
                >
                  {copiedReport ? t('copiedReportButton') : t('copyReportButton')}
                </button>
                <button
                  type="button"
                  onClick={() => startSession(mode, scope, lengthOption)}
                  dir="auto"
                  className="rounded-lg bg-primary-600 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-primary-700 transition-colors"
                >
                  {t('playAgainButton')}
                </button>
              </div>
            </div>

            {/* Report Card Key Metrics & Subregion Breakdown */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 min-w-0">
              <div className="rounded-xl bg-white/90 border border-emerald-200 p-2.5 min-w-0">
                <div dir="auto" className="text-xs text-neutral-500">{t('reportFirstTry')}</div>
                <div dir="ltr" className="text-base font-bold text-emerald-700 tabular-nums">
                  {firstTryCount} / {queue.length}
                </div>
              </div>
              <div className="rounded-xl bg-white/90 border border-emerald-200 p-2.5 min-w-0">
                <div dir="auto" className="text-xs text-neutral-500">{t('reportTotalTime')}</div>
                <div dir="ltr" className="text-base font-bold text-neutral-900 tabular-nums">
                  {formatDuration(elapsedSeconds)}
                </div>
              </div>
              <div className="rounded-xl bg-white/90 border border-emerald-200 p-2.5 min-w-0">
                <div dir="auto" className="text-xs text-neutral-500">{t('reportHintsUsed')}</div>
                <div dir="ltr" className="text-base font-bold text-amber-700 tabular-nums">
                  {totalHintsUsed}
                </div>
              </div>
              <div className="rounded-xl bg-white/90 border border-emerald-200 p-2.5 min-w-0">
                <div dir="auto" className="text-xs text-neutral-500">{t('reportBestStreak')}</div>
                <div dir="ltr" className="text-base font-bold text-primary-700 tabular-nums">
                  {bestStreak}
                </div>
              </div>
            </div>

            {subregionBreakdown.length > 1 && (
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 min-w-0">
                {subregionBreakdown.map((item) => (
                  <div
                    key={item.subregion}
                    className="rounded-xl bg-white/90 border border-emerald-200/80 px-3 py-2 min-w-0"
                  >
                    <div dir="auto" className="text-xs font-semibold text-neutral-700 truncate">
                      {scopeLabel(item.subregion)}
                    </div>
                    <div dir="ltr" className="mt-0.5 text-sm font-bold text-emerald-700 tabular-nums">
                      {item.solved}/{item.total} ({item.pct}%)
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 4-Choice Panel for Identify Highlighted & Country-Capital Match Modes */}
      {mode !== 'clickMap' && !finished && currentTarget && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
          {choiceOptions.map((opt, idx) => {
            const isRevealedRight = revealCode === opt.code;
            const isEliminated = eliminatedCodes.has(opt.code);
            return (
              <button
                key={opt.code}
                type="button"
                disabled={revealCode !== null || isEliminated}
                onClick={() => handleGuessCode(opt.code)}
                dir="auto"
                className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-start text-sm sm:text-base font-semibold transition-colors min-w-0 ${
                  isRevealedRight
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                    : isEliminated
                      ? 'border-neutral-200 bg-neutral-100 text-neutral-400 line-through opacity-55'
                      : 'border-neutral-200 bg-white text-neutral-900 hover:border-primary-400 hover:bg-primary-50/50'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0 break-words">
                  <span
                    dir="ltr"
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-neutral-100 text-xs font-bold text-neutral-600"
                  >
                    {idx + 1}
                  </span>
                  {mode === 'identifyHighlighted' ? (
                    <>
                      <span aria-hidden="true" className="shrink-0">
                        {flagEmoji(opt.code)}
                      </span>
                      <span className="break-words">{countryName(opt.code)}</span>
                    </>
                  ) : (
                    <span dir="auto" className="break-words">
                      {opt.capital}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Interactive SVG Africa Vector Map Card */}
      <div className="card p-3 sm:p-4 bg-white min-w-0 space-y-3">
        {/* Map toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                setZoom((z) => clamp(Number((z * 1.35).toFixed(2)), MIN_ZOOM, MAX_ZOOM))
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
                  const next = clamp(Number((z / 1.35).toFixed(2)), MIN_ZOOM, MAX_ZOOM);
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
            <span dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums px-1">
              {zoom.toFixed(1)}×
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowBubbles((v) => !v)}
              dir="auto"
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                showBubbles
                  ? 'border-primary-300 bg-primary-50 text-primary-800'
                  : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
              }`}
            >
              {showBubbles ? t('bubblesOn') : t('bubblesOff')}
            </button>
            {mode !== 'clickMap' && currentTarget && !finished && (
              <button
                type="button"
                onClick={() =>
                  focusCountryOnMap(currentTarget, currentTarget.isSmall ? 2.8 : 1.9)
                }
                dir="auto"
                className="rounded-lg border border-primary-300 bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-800 hover:bg-primary-100"
              >
                {t('centerTargetButton')}
              </button>
            )}
          </div>
        </div>

        {/* Dedicated Africa SVG Canvas wrapped in dir="ltr" */}
        <div
          dir="ltr"
          className="relative w-full overflow-hidden rounded-xl border border-sky-200 bg-sky-50/90 select-none"
        >
          <svg
            ref={svgRef}
            viewBox={`${activeViewBox.x} ${activeViewBox.y} ${activeViewBox.w} ${activeViewBox.h}`}
            className={`block w-full h-auto max-h-[620px] touch-manipulation ${
              zoom > 1.05 ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
            }`}
            role="img"
            aria-label={t('mapAriaLabel')}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
          >
            {/* Ocean background + Equator & Tropics reference lines */}
            <rect x={0} y={0} width={AFRICA_MAP_WIDTH} height={AFRICA_MAP_HEIGHT} fill="#e0f2fe" />
            <g stroke="#bae6fd" strokeWidth={0.8} strokeDasharray="4 4" opacity={0.8}>
              {/* Equator (0° lat -> y=348.7) */}
              <line x1={0} y1={348.7} x2={AFRICA_MAP_WIDTH} y2={348.7} />
              {/* Tropic of Cancer (23.4°N -> y=144.7) */}
              <line x1={0} y1={144.7} x2={AFRICA_MAP_WIDTH} y2={144.7} />
              {/* Tropic of Capricorn (-23.4°S -> y=552.7) */}
              <line x1={0} y1={552.7} x2={AFRICA_MAP_WIDTH} y2={552.7} />
              {/* Prime Meridian (0° lon -> x=233.2) */}
              <line x1={233.2} y1={0} x2={233.2} y2={AFRICA_MAP_HEIGHT} />
            </g>

            {/* Country Polygons */}
            {AFRICAN_COUNTRIES.map((country) => {
              if (!country.path) return null;
              const inScope = matchesAfricaScope(country, scope);
              const heat = statusByCode[country.code];
              const isModeHighlighted =
                mode !== 'clickMap' &&
                !finished &&
                currentTarget?.code === country.code;
              const isRevealed = revealCode === country.code;
              const isReviewFocus = finished && reviewFocusCode === country.code;
              const isHovered = hoveredCode === country.code;
              const isHintSubregion =
                !finished &&
                hintLevel >= 1 &&
                currentTarget?.subregion === country.subregion &&
                !heat &&
                !isModeHighlighted;
              const isHintNeighbor =
                !finished &&
                hintLevel >= 2 &&
                activeNeighborSet.has(country.code) &&
                !heat &&
                !isModeHighlighted;
              const isHintPulseTarget =
                !finished &&
                hintLevel >= 3 &&
                mode === 'clickMap' &&
                currentTarget?.code === country.code;

              let fill = inScope ? '#f8fafc' : '#e2e8f0';
              let stroke = inScope ? '#64748b' : '#cbd5e1';

              if (isHintSubregion && inScope) {
                fill = '#fef9c3';
                stroke = '#ca8a04';
              }
              if (isHintNeighbor) {
                fill = '#fde68a';
                stroke = '#d97706';
              }
              if (heat) {
                fill = HEAT_FILL[heat];
                stroke = HEAT_STROKE[heat];
              }
              if (isModeHighlighted) {
                fill = '#2563eb';
                stroke = '#1e3a8a';
              }
              if (isHintPulseTarget) {
                fill = '#f59e0b';
                stroke = '#b45309';
              }
              if (isRevealed) {
                fill = '#0ea5e9';
                stroke = '#0369a1';
              }
              if (isReviewFocus) {
                fill = '#7c3aed';
                stroke = '#4c1d95';
              } else if (isHovered && inScope && !heat && !isModeHighlighted && !isHintPulseTarget) {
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
                    isModeHighlighted || isRevealed || isReviewFocus || isHintPulseTarget
                      ? strokeWidth * 2
                      : strokeWidth
                  }
                  strokeLinejoin="round"
                  opacity={inScope ? 1 : 0.4}
                  onClick={() => handleCountryClick(country)}
                  onMouseEnter={() => setHoveredCode(country.code)}
                  onMouseLeave={() =>
                    setHoveredCode((prev) => (prev === country.code ? null : prev))
                  }
                  className={inScope ? 'transition-colors duration-150' : 'pointer-events-none'}
                />
              );
            })}

            {/* Enlarged Clickable Bubble Hotspots for Island & Small Nations + Pulsing Hint Beacon */}
            {AFRICAN_COUNTRIES.map((country) => {
              const inScope = matchesAfricaScope(country, scope);
              if (!inScope) return null;

              const heat = statusByCode[country.code];
              const isModeHighlighted =
                mode !== 'clickMap' &&
                !finished &&
                currentTarget?.code === country.code;
              const isRevealed = revealCode === country.code;
              const isReviewFocus = finished && reviewFocusCode === country.code;
              const isHintPulseTarget =
                !finished &&
                hintLevel >= 3 &&
                mode === 'clickMap' &&
                currentTarget?.code === country.code;
              const isHintNeighbor =
                !finished &&
                hintLevel >= 2 &&
                activeNeighborSet.has(country.code);
              const isHovered = hoveredCode === country.code;

              const shouldRenderBubble =
                !country.path ||
                (country.isSmall && showBubbles) ||
                isModeHighlighted ||
                isRevealed ||
                isReviewFocus ||
                isHintPulseTarget;

              if (!shouldRenderBubble) return null;

              let fill = heat ? HEAT_FILL[heat] : '#ffffff';
              let stroke = heat ? HEAT_STROKE[heat] : '#1e293b';

              if (isHintNeighbor && !heat) {
                fill = '#fde68a';
                stroke = '#d97706';
              }
              if (isHovered && !heat && !isModeHighlighted) {
                fill = '#dbeafe';
                stroke = '#2563eb';
              }
              if (isModeHighlighted) {
                fill = '#2563eb';
                stroke = '#ffffff';
              }
              if (isHintPulseTarget) {
                fill = '#f59e0b';
                stroke = '#ffffff';
              }
              if (isRevealed) {
                fill = '#0ea5e9';
                stroke = '#ffffff';
              }
              if (isReviewFocus) {
                fill = '#7c3aed';
                stroke = '#ffffff';
              }

              const r =
                isModeHighlighted || isRevealed || isReviewFocus || isHintPulseTarget
                  ? pinRadius * 1.35
                  : pinRadius;

              return (
                <g
                  key={`bubble-${country.code}`}
                  onClick={() => handleCountryClick(country)}
                  onMouseEnter={() => setHoveredCode(country.code)}
                  onMouseLeave={() =>
                    setHoveredCode((prev) => (prev === country.code ? null : prev))
                  }
                  className="cursor-pointer"
                >
                  {/* Generous transparent touch target for mobile fingers */}
                  <circle cx={country.cx} cy={country.cy} r={r * 1.85} fill="transparent" />

                  {/* Outer highlight / pulsing ring */}
                  {(isModeHighlighted || isRevealed || isReviewFocus || isHintPulseTarget) && (
                    <circle
                      cx={country.cx}
                      cy={country.cy}
                      r={r * 2.15}
                      fill="none"
                      stroke={
                        isHintPulseTarget
                          ? '#f59e0b'
                          : isReviewFocus
                            ? '#7c3aed'
                            : '#2563eb'
                      }
                      strokeWidth={strokeWidth * 1.8}
                      opacity={0.85}
                      className={isHintPulseTarget ? 'animate-pulse' : undefined}
                    />
                  )}

                  {/* Soft island halo */}
                  {country.isIsland && (
                    <circle
                      cx={country.cx}
                      cy={country.cy}
                      r={r * 1.45}
                      fill="none"
                      stroke="#0284c7"
                      strokeWidth={strokeWidth * 0.9}
                      strokeDasharray="2 2"
                      opacity={0.65}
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

          {/* Post-game Inspection Overlay (Country + Official Capital) */}
          {inspectedCountry && (
            <div
              dir="auto"
              className="pointer-events-none absolute bottom-2 start-2 rounded-lg bg-neutral-900/90 px-3 py-1.5 text-xs font-semibold text-white shadow"
            >
              {flagEmoji(inspectedCountry.code)} {countryName(inspectedCountry.code)} ·{' '}
              {inspectedCountry.capital}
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

      {/* Automatic Mistake Collection & Click-to-Focus Review Panel */}
      {mistakeRecords.length > 0 && (
        <div className="card p-4 sm:p-5 bg-white min-w-0 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <h3 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
              {t('reviewHeading', { count: mistakeRecords.length })}
            </h3>
            <span dir="auto" className="text-xs text-neutral-500">
              {t('reviewClickHint')}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 min-w-0">
            {mistakeRecords.map((rec) => {
              const c = AFRICAN_COUNTRY_MAP[rec.code];
              if (!c) return null;
              const isFocused = reviewFocusCode === rec.code;
              return (
                <button
                  key={rec.code}
                  type="button"
                  onClick={() => {
                    setReviewFocusCode(rec.code);
                    focusCountryOnMap(c, c.isSmall ? 2.9 : 2.1);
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
                      </span>{' '}
                      <span dir="auto" className="text-xs text-neutral-500">
                        ({c.capital})
                      </span>
                    </span>
                  </span>
                  <span dir="ltr" className="shrink-0 text-xs text-neutral-500 tabular-nums">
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
