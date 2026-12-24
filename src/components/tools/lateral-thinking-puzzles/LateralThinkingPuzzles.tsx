'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { shuffle } from '@/utils/random';
import {
  LATERAL_PUZZLES,
  PUZZLE_CATEGORIES,
  PUZZLE_DIFFICULTIES,
  TIMER_PRESET_MINUTES,
  type LateralPuzzle,
  type PuzzleCategory,
  type PuzzleDifficulty,
  type TimerPresetMinutes,
} from './puzzlesData';

type CategoryFilter = 'all' | PuzzleCategory;
type DifficultyFilter = 'all' | PuzzleDifficulty;
type SolutionState = 'locked' | 'confirming' | 'revealed';

interface QaTally {
  yes: number;
  no: number;
  irrelevant: number;
}

const STORAGE_KEY = 'rg_lateral_thinking_played_v1';

function readStoredPlayedIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validSet = new Set(LATERAL_PUZZLES.map((p) => p.id));
    return parsed.filter((id): id is string => typeof id === 'string' && validSet.has(id));
  } catch {
    return [];
  }
}

function writeStoredPlayedIds(ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota or private mode restrictions
  }
}

function formatTimer(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function LateralThinkingPuzzles() {
  const t = useTranslations('tools.lateralThinkingPuzzles.ui');

  const [category, setCategory] = useState<CategoryFilter>('all');
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('all');

  // Deck order (without-replacement Fisher-Yates shuffle on client)
  const [deckOrder, setDeckOrder] = useState<string[]>(() => LATERAL_PUZZLES.map((p) => p.id));
  const [currentId, setCurrentId] = useState<string>(LATERAL_PUZZLES[0].id);
  const [playedIds, setPlayedIds] = useState<string[]>([]);
  const [deckRecycledNotice, setDeckRecycledNotice] = useState(false);

  // Host card progressive hints & spoiler-locked solution
  const [revealedHints, setRevealedHints] = useState<number>(0);
  const [solutionState, setSolutionState] = useState<SolutionState>('locked');
  const [showHistory, setShowHistory] = useState(false);

  // Yes / No / Irrelevant Q&A tally
  const [tally, setTally] = useState<QaTally>({ yes: 0, no: 0, irrelevant: 0 });

  // Round countdown timer (3 / 5 / 10 min)
  const [timerMinutes, setTimerMinutes] = useState<TimerPresetMinutes>(5);
  const [secondsLeft, setSecondsLeft] = useState<number>(5 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Copy feedback
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied'>('idle');
  const copyTimerRef = useRef<number | null>(null);

  const puzzleById = useMemo(() => {
    const map = new Map<string, LateralPuzzle>();
    for (const p of LATERAL_PUZZLES) map.set(p.id, p);
    return map;
  }, []);

  // Client-only initialization: load saved played IDs and Fisher-Yates shuffle the deck
  useEffect(() => {
    const saved = readStoredPlayedIds();
    const shuffled = shuffle(LATERAL_PUZZLES.map((p) => p.id));
    setPlayedIds(saved);
    setDeckOrder(shuffled);
    const savedSet = new Set(saved);
    const firstUnplayed = shuffled.find((id) => !savedSet.has(id)) ?? shuffled[0];
    setCurrentId(firstUnplayed);

    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  // Countdown tick
  useEffect(() => {
    if (!timerRunning) return;
    if (secondsLeft <= 0) {
      setTimerRunning(false);
      return;
    }
    const intervalId = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [timerRunning, secondsLeft]);

  const filteredIds = useMemo(() => {
    return deckOrder.filter((id) => {
      const p = puzzleById.get(id);
      if (!p) return false;
      if (category !== 'all' && p.category !== category) return false;
      if (difficulty !== 'all' && p.difficulty !== difficulty) return false;
      return true;
    });
  }, [deckOrder, puzzleById, category, difficulty]);

  const playedSet = useMemo(() => new Set(playedIds), [playedIds]);

  const filteredPlayedCount = useMemo(
    () => filteredIds.filter((id) => playedSet.has(id)).length,
    [filteredIds, playedSet]
  );

  const currentPuzzle: LateralPuzzle = useMemo(() => {
    const match = puzzleById.get(currentId);
    if (match && filteredIds.includes(match.id)) return match;
    const fallbackId = filteredIds[0] ?? LATERAL_PUZZLES[0].id;
    return puzzleById.get(fallbackId) ?? LATERAL_PUZZLES[0];
  }, [currentId, filteredIds, puzzleById]);

  const resetRoundUI = useCallback(
    (resetTimerAlso = false) => {
      setRevealedHints(0);
      setSolutionState('locked');
      setTally({ yes: 0, no: 0, irrelevant: 0 });
      setCopyStatus('idle');
      if (resetTimerAlso) {
        setTimerRunning(false);
        setSecondsLeft(timerMinutes * 60);
      }
    },
    [timerMinutes]
  );

  const updatePlayed = useCallback((next: string[]) => {
    setPlayedIds(next);
    writeStoredPlayedIds(next);
  }, []);

  const markPuzzlePlayed = useCallback(
    (id: string) => {
      if (playedSet.has(id)) return;
      updatePlayed([...playedIds, id]);
    },
    [playedIds, playedSet, updatePlayed]
  );

  const toggleCurrentPlayed = useCallback(() => {
    if (playedSet.has(currentPuzzle.id)) {
      updatePlayed(playedIds.filter((id) => id !== currentPuzzle.id));
    } else {
      updatePlayed([...playedIds, currentPuzzle.id]);
    }
  }, [currentPuzzle.id, playedIds, playedSet, updatePlayed]);

  const handleDrawNext = useCallback(() => {
    if (filteredIds.length === 0) return;

    // Mark current puzzle as played when moving on
    const nextPlayed = playedSet.has(currentPuzzle.id)
      ? playedIds
      : [...playedIds, currentPuzzle.id];
    const nextPlayedSet = new Set(nextPlayed);

    const unplayedInFilter = filteredIds.filter(
      (id) => !nextPlayedSet.has(id) && id !== currentPuzzle.id
    );

    if (unplayedInFilter.length > 0) {
      updatePlayed(nextPlayed);
      setDeckRecycledNotice(false);
      setCurrentId(unplayedInFilter[0]);
      resetRoundUI(true);
      return;
    }

    // All puzzles in the active filter have been played: reshuffle & clear played flags for active filter
    const filteredSet = new Set(filteredIds);
    const remainingOtherPlayed = nextPlayed.filter((id) => !filteredSet.has(id));
    const reshuffled = shuffle(LATERAL_PUZZLES.map((p) => p.id));
    const freshFiltered = reshuffled.filter((id) => filteredSet.has(id));
    const nextPick =
      freshFiltered.find((id) => id !== currentPuzzle.id) ?? freshFiltered[0] ?? currentPuzzle.id;

    setDeckOrder(reshuffled);
    updatePlayed(remainingOtherPlayed);
    setDeckRecycledNotice(true);
    setCurrentId(nextPick);
    resetRoundUI(true);
  }, [currentPuzzle.id, filteredIds, playedIds, playedSet, resetRoundUI, updatePlayed]);

  const handleFilterCategory = (nextCat: CategoryFilter) => {
    setCategory(nextCat);
    setDeckRecycledNotice(false);
    const matching = deckOrder.filter((id) => {
      const p = puzzleById.get(id);
      if (!p) return false;
      if (nextCat !== 'all' && p.category !== nextCat) return false;
      if (difficulty !== 'all' && p.difficulty !== difficulty) return false;
      return true;
    });
    if (matching.length > 0 && !matching.includes(currentPuzzle.id)) {
      const firstUnplayed = matching.find((id) => !playedSet.has(id)) ?? matching[0];
      setCurrentId(firstUnplayed);
      resetRoundUI(false);
    }
  };

  const handleFilterDifficulty = (nextDiff: DifficultyFilter) => {
    setDifficulty(nextDiff);
    setDeckRecycledNotice(false);
    const matching = deckOrder.filter((id) => {
      const p = puzzleById.get(id);
      if (!p) return false;
      if (category !== 'all' && p.category !== category) return false;
      if (nextDiff !== 'all' && p.difficulty !== nextDiff) return false;
      return true;
    });
    if (matching.length > 0 && !matching.includes(currentPuzzle.id)) {
      const firstUnplayed = matching.find((id) => !playedSet.has(id)) ?? matching[0];
      setCurrentId(firstUnplayed);
      resetRoundUI(false);
    }
  };

  const handleResetHistory = () => {
    const reshuffled = shuffle(LATERAL_PUZZLES.map((p) => p.id));
    setDeckOrder(reshuffled);
    updatePlayed([]);
    setDeckRecycledNotice(false);
    const firstMatch =
      reshuffled.find((id) => {
        const p = puzzleById.get(id);
        if (!p) return false;
        if (category !== 'all' && p.category !== category) return false;
        if (difficulty !== 'all' && p.difficulty !== difficulty) return false;
        return true;
      }) ?? reshuffled[0];
    setCurrentId(firstMatch);
    resetRoundUI(true);
  };

  const handleSelectTimerPreset = (minutes: TimerPresetMinutes) => {
    setTimerMinutes(minutes);
    setTimerRunning(false);
    setSecondsLeft(minutes * 60);
  };

  const handleCopyScenario = async () => {
    const copyText = `${currentPuzzle.title}\n\n${currentPuzzle.scenario}`;
    try {
      await navigator.clipboard.writeText(copyText);
      setCopyStatus('copied');
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopyStatus('idle'), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const adjustTally = (key: keyof QaTally, delta: 1 | -1) => {
    setTally((prev) => ({
      ...prev,
      [key]: Math.max(0, prev[key] + delta),
    }));
  };

  const totalQuestions = tally.yes + tally.no + tally.irrelevant;
  const isCurrentPlayed = playedSet.has(currentPuzzle.id);
  const unplayedRemaining = Math.max(0, filteredIds.length - filteredPlayedCount);

  const difficultyBadgeClass: Record<PuzzleDifficulty, string> = {
    easy: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    medium: 'bg-amber-50 text-amber-800 border-amber-200',
    hard: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  };

  const playedPuzzlesList = useMemo(
    () =>
      playedIds
        .map((id) => puzzleById.get(id))
        .filter((p): p is LateralPuzzle => Boolean(p))
        .reverse(),
    [playedIds, puzzleById]
  );

  return (
    <div className="max-w-5xl mx-auto min-w-0 space-y-6">
      {/* Filter & Deck Status Bar */}
      <div className="card p-4 sm:p-5 bg-white min-w-0 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <span
            dir="auto"
            className="text-xs font-semibold uppercase tracking-wide text-neutral-500"
          >
            {t('categoryLabel')}
          </span>
          <span
            dir="auto"
            className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700"
          >
            <span>{t('deckStatus', { remaining: unplayedRemaining, total: filteredIds.length })}</span>
          </span>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label={t('categoryLabel')}>
          <button
            type="button"
            onClick={() => handleFilterCategory('all')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
              category === 'all'
                ? 'bg-primary-600 text-white border-primary-600'
                : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50'
            }`}
          >
            {t('categories.all')}
          </button>
          {PUZZLE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleFilterCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                category === cat
                  ? 'bg-primary-600 text-white border-primary-600'
                  : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50'
              }`}
            >
              {t(`categories.${cat}`)}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-neutral-100">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label={t('difficultyLabel')}
          >
            <span dir="auto" className="text-xs font-medium text-neutral-500 me-1">
              {t('difficultyLabel')}:
            </span>
            <button
              type="button"
              onClick={() => handleFilterDifficulty('all')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                difficulty === 'all'
                  ? 'bg-neutral-900 text-white border-neutral-900'
                  : 'bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-50'
              }`}
            >
              {t('difficulties.all')}
            </button>
            {PUZZLE_DIFFICULTIES.map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => handleFilterDifficulty(diff)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                  difficulty === diff
                    ? 'bg-neutral-900 text-white border-neutral-900'
                    : 'bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-50'
                }`}
              >
                {t(`difficulties.${diff}`)}
              </button>
            ))}
          </div>

          <span
            dir="auto"
            className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 border border-emerald-200"
          >
            {t('allAgesBadge')}
          </span>
        </div>
      </div>

      {deckRecycledNotice && (
        <div
          role="status"
          dir="auto"
          className="rounded-xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900"
        >
          {t('deckRecycledNotice')}
        </div>
      )}

      {/* Main Host Card Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start min-w-0">
        {/* Left / Primary: Host Mystery Card + Hints + Locked Solution */}
        <div className="lg:col-span-8 card p-4 sm:p-6 bg-white min-w-0 space-y-6">
          {/* Host Card Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-neutral-100 min-w-0">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span className="inline-flex items-center rounded-full bg-primary-50 border border-primary-200 px-2.5 py-0.5 text-xs font-semibold text-primary-700">
                {t('hostViewBadge')}
              </span>
              <span className="inline-flex items-center rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-700">
                {t(`categories.${currentPuzzle.category}`)}
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${difficultyBadgeClass[currentPuzzle.difficulty]}`}
              >
                {t(`difficulties.${currentPuzzle.difficulty}`)}
              </span>
              {isCurrentPlayed && (
                <span className="inline-flex items-center rounded-full bg-neutral-200 px-2.5 py-0.5 text-xs font-medium text-neutral-700">
                  {t('playedBadge')}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleCopyScenario}
              className="px-3 py-1.5 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-medium text-neutral-700 transition-colors"
            >
              {copyStatus === 'copied' ? t('copied') : t('copyScenarioButton')}
            </button>
          </div>

          {/* Mystery Scenario (Read Aloud to Players) */}
          <div aria-live="polite" className="space-y-3 min-w-0">
            <p
              dir="auto"
              className="text-xs font-semibold uppercase tracking-wide text-primary-600"
            >
              {t('scenarioLabel')}
            </p>
            <h2
              dir="auto"
              className="text-xl sm:text-2xl font-bold text-neutral-900 break-words"
            >
              {currentPuzzle.title}
            </h2>
            <div className="rounded-xl border border-primary-100 bg-primary-50/40 p-4 sm:p-5 min-w-0">
              <p
                dir="auto"
                className="text-base sm:text-lg leading-relaxed text-neutral-800 break-words"
              >
                {currentPuzzle.scenario}
              </p>
            </div>
            <p dir="auto" className="text-xs text-neutral-500">
              {t('hostReadAloudTip')}
            </p>
          </div>

          {/* Primary Draw & Played Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleDrawNext}
              className="btn btn-primary px-5 py-2.5 text-sm font-semibold"
            >
              {t('nextPuzzleButton')}
            </button>
            <button
              type="button"
              onClick={toggleCurrentPlayed}
              className="px-3.5 py-2.5 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-sm font-medium text-neutral-700 transition-colors"
            >
              {isCurrentPlayed ? t('unmarkPlayedButton') : t('markPlayedButton')}
            </button>
          </div>

          {/* 3-Level Progressive Hints */}
          <div className="space-y-3 pt-4 border-t border-neutral-100 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 dir="auto" className="text-sm font-semibold text-neutral-900">
                {t('hintsTitle')}
              </h3>
              <span dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                {revealedHints} / 3
              </span>
            </div>

            <div className="space-y-2.5">
              {currentPuzzle.hints.map((hintText, idx) => {
                const level = idx + 1;
                const isUnlocked = revealedHints >= level;
                const isNextUnlockable = revealedHints === idx;

                return (
                  <div
                    key={level}
                    className={`rounded-xl border p-3.5 min-w-0 transition-colors ${
                      isUnlocked
                        ? 'border-amber-200 bg-amber-50/60'
                        : 'border-neutral-200 bg-neutral-50/70'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        dir="auto"
                        className="text-xs font-semibold uppercase tracking-wide text-neutral-700"
                      >
                        {t('hintStepLabel', { level })}
                      </span>
                      {!isUnlocked && (
                        <button
                          type="button"
                          disabled={!isNextUnlockable}
                          onClick={() => setRevealedHints(level)}
                          className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors ${
                            isNextUnlockable
                              ? 'bg-white border-amber-300 text-amber-900 hover:bg-amber-50 cursor-pointer'
                              : 'bg-neutral-100 border-neutral-200 text-neutral-400 cursor-not-allowed'
                          }`}
                        >
                          {isNextUnlockable ? t('unlockHintButton', { level }) : t('hintLockedPrev')}
                        </button>
                      )}
                    </div>
                    {isUnlocked ? (
                      <p
                        dir="auto"
                        className="mt-2 text-sm leading-relaxed text-neutral-800 break-words"
                      >
                        {hintText}
                      </p>
                    ) : (
                      <p dir="auto" className="mt-1.5 text-xs text-neutral-500">
                        {t('hintHiddenPlaceholder')}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Spoiler-Locked Full Solution */}
          <div className="space-y-3 pt-4 border-t border-neutral-100 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 dir="auto" className="text-sm font-semibold text-neutral-900">
                {t('solutionTitle')}
              </h3>
              {solutionState === 'revealed' && (
                <button
                  type="button"
                  onClick={() => setSolutionState('locked')}
                  className="px-3 py-1 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-medium text-neutral-700"
                >
                  {t('relockSolutionButton')}
                </button>
              )}
            </div>

            {solutionState === 'locked' && (
              <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p dir="auto" className="text-sm text-neutral-600 break-words">
                  {t('solutionLockedNote')}
                </p>
                <button
                  type="button"
                  onClick={() => setSolutionState('confirming')}
                  className="shrink-0 px-4 py-2 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-100 text-sm font-semibold text-neutral-900 transition-colors"
                >
                  {t('unlockSolutionButton')}
                </button>
              </div>
            )}

            {solutionState === 'confirming' && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 space-y-3">
                <p dir="auto" className="text-sm font-medium text-amber-950 break-words">
                  {t('solutionConfirmPrompt')}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSolutionState('revealed');
                      markPuzzlePlayed(currentPuzzle.id);
                    }}
                    className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold transition-colors"
                  >
                    {t('confirmUnlockButton')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSolutionState('locked')}
                    className="px-4 py-2 rounded-lg border border-amber-300 bg-white hover:bg-amber-100/60 text-amber-950 text-sm font-medium transition-colors"
                  >
                    {t('cancelUnlockButton')}
                  </button>
                </div>
              </div>
            )}

            {solutionState === 'revealed' && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 sm:p-5 space-y-2">
                <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                  {t('solutionUnlockedBadge')}
                </span>
                <p
                  dir="auto"
                  className="text-sm sm:text-base leading-relaxed text-emerald-950 break-words"
                >
                  {currentPuzzle.solution}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar: Yes/No/Irrelevant Q&A Counter + Countdown Timer + Played History */}
        <div className="lg:col-span-4 space-y-6 min-w-0">
          {/* Yes / No / Irrelevant Q&A Counter */}
          <div className="card p-4 sm:p-5 bg-white min-w-0 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 dir="auto" className="text-sm font-semibold text-neutral-900">
                {t('qaCounterTitle')}
              </h3>
              <span
                dir="auto"
                className="text-xs font-medium text-neutral-500"
              >
                {t('qaTotalLabel', { count: totalQuestions })}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {/* YES */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-2.5 text-center space-y-2 min-w-0">
                <div dir="auto" className="text-xs font-semibold text-emerald-800 truncate">
                  {t('qaYes')}
                </div>
                <div
                  dir="ltr"
                  className="text-2xl font-bold text-emerald-700 tabular-nums"
                >
                  {tally.yes}
                </div>
                <div className="flex items-center justify-center gap-1">
                  <button
                    type="button"
                    onClick={() => adjustTally('yes', -1)}
                    aria-label={`${t('qaYes')} -1`}
                    className="w-7 h-7 rounded-md border border-emerald-200 bg-white text-emerald-800 text-sm font-bold hover:bg-emerald-100"
                  >
                    −
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustTally('yes', 1)}
                    aria-label={`${t('qaYes')} +1`}
                    className="w-7 h-7 rounded-md bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* NO */}
              <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-2.5 text-center space-y-2 min-w-0">
                <div dir="auto" className="text-xs font-semibold text-rose-800 truncate">
                  {t('qaNo')}
                </div>
                <div
                  dir="ltr"
                  className="text-2xl font-bold text-rose-700 tabular-nums"
                >
                  {tally.no}
                </div>
                <div className="flex items-center justify-center gap-1">
                  <button
                    type="button"
                    onClick={() => adjustTally('no', -1)}
                    aria-label={`${t('qaNo')} -1`}
                    className="w-7 h-7 rounded-md border border-rose-200 bg-white text-rose-800 text-sm font-bold hover:bg-rose-100"
                  >
                    −
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustTally('no', 1)}
                    aria-label={`${t('qaNo')} +1`}
                    className="w-7 h-7 rounded-md bg-rose-600 text-white text-sm font-bold hover:bg-rose-700"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* IRRELEVANT */}
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-2.5 text-center space-y-2 min-w-0">
                <div dir="auto" className="text-xs font-semibold text-neutral-700 truncate">
                  {t('qaIrrelevant')}
                </div>
                <div
                  dir="ltr"
                  className="text-2xl font-bold text-neutral-700 tabular-nums"
                >
                  {tally.irrelevant}
                </div>
                <div className="flex items-center justify-center gap-1">
                  <button
                    type="button"
                    onClick={() => adjustTally('irrelevant', -1)}
                    aria-label={`${t('qaIrrelevant')} -1`}
                    className="w-7 h-7 rounded-md border border-neutral-200 bg-white text-neutral-700 text-sm font-bold hover:bg-neutral-100"
                  >
                    −
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustTally('irrelevant', 1)}
                    aria-label={`${t('qaIrrelevant')} +1`}
                    className="w-7 h-7 rounded-md bg-neutral-700 text-white text-sm font-bold hover:bg-neutral-800"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setTally({ yes: 0, no: 0, irrelevant: 0 })}
              className="w-full py-1.5 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-medium text-neutral-600 transition-colors"
            >
              {t('qaResetButton')}
            </button>
          </div>

          {/* Round Countdown Timer */}
          <div className="card p-4 sm:p-5 bg-white min-w-0 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 dir="auto" className="text-sm font-semibold text-neutral-900">
                {t('timerTitle')}
              </h3>
              <div className="flex items-center gap-1" role="group" aria-label={t('timerTitle')}>
                {TIMER_PRESET_MINUTES.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => handleSelectTimerPreset(mins)}
                    className={`px-2 py-1 rounded-md text-xs font-medium border transition-colors ${
                      timerMinutes === mins
                        ? 'bg-primary-600 text-white border-primary-600'
                        : 'bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-50'
                    }`}
                  >
                    <span dir="ltr">{t('timerPresetMin', { minutes: mins })}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-neutral-200 bg-neutral-50 py-4 text-center">
              <div
                dir="ltr"
                className={`text-3xl sm:text-4xl font-extrabold font-mono tabular-nums ${
                  secondsLeft === 0 ? 'text-rose-600' : 'text-neutral-900'
                }`}
              >
                {formatTimer(secondsLeft)}
              </div>
              {secondsLeft === 0 && (
                <p dir="auto" className="mt-1 text-xs font-semibold text-rose-600">
                  {t('timerTimeUp')}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  if (secondsLeft === 0) {
                    setSecondsLeft(timerMinutes * 60);
                    setTimerRunning(true);
                  } else {
                    setTimerRunning((prev) => !prev);
                  }
                }}
                className="btn btn-primary py-2 px-3 text-xs sm:text-sm font-semibold"
              >
                {timerRunning ? t('timerPauseButton') : t('timerStartButton')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setSecondsLeft(timerMinutes * 60);
                }}
                className="py-2 px-3 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-xs sm:text-sm font-medium text-neutral-700 transition-colors"
              >
                {t('timerResetButton')}
              </button>
            </div>
          </div>

          {/* Played History & Deck Reset */}
          <div className="card p-4 sm:p-5 bg-white min-w-0 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 dir="auto" className="text-sm font-semibold text-neutral-900">
                {t('historyTitle')}
              </h3>
              <span dir="ltr" className="text-xs font-semibold text-neutral-500 tabular-nums">
                {playedIds.length} / {LATERAL_PUZZLES.length}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setShowHistory((prev) => !prev)}
                className="flex-1 py-1.5 px-3 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-medium text-neutral-700"
              >
                {showHistory ? t('hideHistoryButton') : t('showHistoryButton')}
              </button>
              <button
                type="button"
                onClick={handleResetHistory}
                className="py-1.5 px-3 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-medium text-neutral-700"
              >
                {t('resetDeckButton')}
              </button>
            </div>

            {showHistory && (
              <div className="pt-2 border-t border-neutral-100 max-h-56 overflow-y-auto space-y-1.5">
                {playedPuzzlesList.length === 0 ? (
                  <p dir="auto" className="text-xs text-neutral-500">
                    {t('historyEmpty')}
                  </p>
                ) : (
                  playedPuzzlesList.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setCategory('all');
                        setDifficulty('all');
                        setCurrentId(item.id);
                        resetRoundUI(false);
                      }}
                      className={`w-full text-start px-2.5 py-2 rounded-lg text-xs border transition-colors ${
                        item.id === currentPuzzle.id
                          ? 'border-primary-300 bg-primary-50 text-primary-900 font-semibold'
                          : 'border-neutral-100 bg-neutral-50 hover:bg-neutral-100 text-neutral-700'
                      }`}
                    >
                      <span dir="auto" className="block truncate">
                        {item.title}
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
