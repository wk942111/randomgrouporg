'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  countMatchingPositions,
  DEFAULT_PUZZLES,
  generateDailyPuzzle,
  generateRandomPuzzle,
  getDiffIndex,
  getNextHintWord,
  getUtcDateKey,
  solveCustomLadder,
  validateStep,
  type CustomSolveResult,
  type LadderMode,
  type TargetSteps,
  type WordLadderPuzzle,
  type WordLength,
} from '@/utils/wordLadderEngine';

const STATS_STORAGE_KEY = 'rg_word_ladder_stats_v1';

interface LadderStats {
  solved: number;
  optimalSolves: number;
}

const DEFAULT_STATS: LadderStats = {
  solved: 0,
  optimalSolves: 0,
};

const WORD_LENGTHS: readonly WordLength[] = [3, 4, 5];
const STEP_OPTIONS: readonly TargetSteps[] = [3, 4, 5, 6, 7];

const SOLVER_PRESETS: readonly { start: string; end: string }[] = [
  { start: 'cat', end: 'dog' },
  { start: 'cold', end: 'warm' },
  { start: 'flour', end: 'bread' },
];

function loadStats(): LadderStats {
  try {
    const raw = window.localStorage.getItem(STATS_STORAGE_KEY);
    if (!raw) return DEFAULT_STATS;
    const parsed = JSON.parse(raw) as Partial<LadderStats>;
    return {
      solved: typeof parsed.solved === 'number' && parsed.solved >= 0 ? parsed.solved : 0,
      optimalSolves:
        typeof parsed.optimalSolves === 'number' && parsed.optimalSolves >= 0
          ? parsed.optimalSolves
          : 0,
    };
  } catch {
    return DEFAULT_STATS;
  }
}

function saveStats(stats: LadderStats): void {
  try {
    window.localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage restrictions
  }
}

function WordTiles({
  word,
  target,
  prevWord,
  highlightMatches,
  variant = 'step',
}: {
  word: string;
  target: string;
  prevWord?: string;
  highlightMatches: boolean;
  variant?: 'start' | 'step' | 'target' | 'solved';
}) {
  const diffIdx = prevWord ? getDiffIndex(prevWord, word) : -1;

  return (
    <div dir="ltr" className="inline-flex items-center gap-1 sm:gap-1.5">
      {word.split('').map((ch, idx) => {
        const isMatch = highlightMatches && ch === target[idx];
        const isChanged = idx === diffIdx;

        let tileClass =
          'border-neutral-200 bg-white text-neutral-900';

        if (variant === 'solved') {
          tileClass = 'border-emerald-400 bg-emerald-50 text-emerald-800';
        } else if (variant === 'target') {
          tileClass = 'border-primary-300 bg-primary-50/70 text-primary-900';
        } else if (variant === 'start') {
          tileClass = isMatch
            ? 'border-emerald-300 bg-emerald-50/80 text-emerald-800'
            : 'border-neutral-300 bg-neutral-100 text-neutral-900';
        } else if (isMatch) {
          tileClass = 'border-emerald-300 bg-emerald-50 text-emerald-800';
        }

        const changedRing = isChanged ? 'ring-2 ring-primary-400 ring-offset-1' : '';

        return (
          <span
            key={idx}
            className={`inline-flex h-9 w-9 min-[380px]:h-10 min-[380px]:w-10 sm:h-11 sm:w-11 items-center justify-center rounded-lg border text-sm sm:text-base font-bold uppercase select-none transition-colors ${tileClass} ${changedRing}`}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
}

export function WordLadder() {
  const t = useTranslations('tools.wordLadder.ui');

  const [mode, setMode] = useState<LadderMode>('random');
  const [wordLength, setWordLength] = useState<WordLength>(4);
  const [targetSteps, setTargetSteps] = useState<TargetSteps>(4);
  const [puzzle, setPuzzle] = useState<WordLadderPuzzle>(DEFAULT_PUZZLES[4]);
  const [rungs, setRungs] = useState<string[]>([DEFAULT_PUZZLES[4].start]);
  const [inputValue, setInputValue] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [hintInfo, setHintInfo] = useState<{ word: string; pos: number } | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [highlightMatches, setHighlightMatches] = useState(true);
  const [showSolution, setShowSolution] = useState(false);
  const [copiedPath, setCopiedPath] = useState(false);
  const [utcDateKey, setUtcDateKey] = useState('');
  const [stats, setStats] = useState<LadderStats>(DEFAULT_STATS);
  const [recordedWin, setRecordedWin] = useState(false);

  // Custom BFS solver state
  const [solverStart, setSolverStart] = useState('cold');
  const [solverEnd, setSolverEnd] = useState('warm');
  const [solverResult, setSolverResult] = useState<CustomSolveResult>(() => ({
    status: 'ok',
    path: DEFAULT_PUZZLES[4].optimalPath,
  }));
  const [copiedSolver, setCopiedSolver] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setUtcDateKey(getUtcDateKey());
    setStats(loadStats());
  }, []);

  const currentWord = rungs[rungs.length - 1] ?? puzzle.start;
  const stepsTaken = Math.max(0, rungs.length - 1);
  const isSolved = currentWord === puzzle.end;
  const matchingCount = useMemo(
    () => countMatchingPositions(currentWord, puzzle.end),
    [currentWord, puzzle.end]
  );

  const loadPuzzle = useCallback((nextPuzzle: WordLadderPuzzle) => {
    setPuzzle(nextPuzzle);
    setRungs([nextPuzzle.start]);
    setInputValue('');
    setErrorMsg(null);
    setHintInfo(null);
    setHintsUsed(0);
    setShowSolution(false);
    setCopiedPath(false);
    setRecordedWin(false);
  }, []);

  const handleModeChange = useCallback(
    (nextMode: LadderMode) => {
      setMode(nextMode);
      setErrorMsg(null);
      setHintInfo(null);
      if (nextMode === 'daily') {
        const key = utcDateKey || getUtcDateKey();
        if (!utcDateKey) setUtcDateKey(key);
        loadPuzzle(generateDailyPuzzle(key, wordLength, targetSteps));
      } else if (nextMode === 'random') {
        loadPuzzle(generateRandomPuzzle(wordLength, targetSteps));
      }
    },
    [loadPuzzle, targetSteps, utcDateKey, wordLength]
  );

  const handleLengthChange = useCallback(
    (nextLen: WordLength) => {
      setWordLength(nextLen);
      if (mode === 'daily') {
        const key = utcDateKey || getUtcDateKey();
        if (!utcDateKey) setUtcDateKey(key);
        loadPuzzle(generateDailyPuzzle(key, nextLen, targetSteps));
      } else {
        loadPuzzle(generateRandomPuzzle(nextLen, targetSteps));
      }
    },
    [loadPuzzle, mode, targetSteps, utcDateKey]
  );

  const handleTargetStepsChange = useCallback(
    (nextSteps: TargetSteps) => {
      setTargetSteps(nextSteps);
      if (mode === 'daily') {
        const key = utcDateKey || getUtcDateKey();
        if (!utcDateKey) setUtcDateKey(key);
        loadPuzzle(generateDailyPuzzle(key, wordLength, nextSteps));
      } else {
        loadPuzzle(generateRandomPuzzle(wordLength, nextSteps));
      }
    },
    [loadPuzzle, mode, utcDateKey, wordLength]
  );

  const handleNewRandom = useCallback(() => {
    loadPuzzle(generateRandomPuzzle(wordLength, targetSteps));
  }, [loadPuzzle, targetSteps, wordLength]);

  const handleReset = useCallback(() => {
    setRungs([puzzle.start]);
    setInputValue('');
    setErrorMsg(null);
    setHintInfo(null);
    setHintsUsed(0);
    setShowSolution(false);
    setCopiedPath(false);
    setRecordedWin(false);
  }, [puzzle.start]);

  const handleSubmitStep = useCallback(
    (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      if (isSolved) return;

      const candidate = inputValue.trim().toLowerCase();
      const validation = validateStep(currentWord, candidate, rungs, puzzle.length);

      if (!validation.valid) {
        switch (validation.reason) {
          case 'chars':
            setErrorMsg(t('errorChars'));
            break;
          case 'length':
            setErrorMsg(t('errorLength', { length: puzzle.length }));
            break;
          case 'sameWord':
            setErrorMsg(t('errorSameWord'));
            break;
          case 'duplicate':
            setErrorMsg(t('errorDuplicate'));
            break;
          case 'notOneDiff':
            setErrorMsg(t('errorNotOneDiff'));
            break;
          case 'notInDict':
          default:
            setErrorMsg(t('errorNotInDict', { word: candidate.toUpperCase() }));
            break;
        }
        return;
      }

      const nextRungs = [...rungs, candidate];
      setRungs(nextRungs);
      setInputValue('');
      setErrorMsg(null);
      setHintInfo(null);

      if (candidate === puzzle.end && !recordedWin) {
        const finalSteps = nextRungs.length - 1;
        const nextStats: LadderStats = {
          solved: stats.solved + 1,
          optimalSolves:
            stats.optimalSolves + (finalSteps <= puzzle.optimalSteps && hintsUsed === 0 ? 1 : 0),
        };
        setStats(nextStats);
        saveStats(nextStats);
        setRecordedWin(true);
      } else {
        inputRef.current?.focus();
      }
    },
    [currentWord, hintsUsed, inputValue, isSolved, puzzle.end, puzzle.length, puzzle.optimalSteps, recordedWin, rungs, stats.optimalSolves, stats.solved, t]
  );

  const handleUndo = useCallback(() => {
    if (rungs.length <= 1) return;
    setRungs((prev) => prev.slice(0, -1));
    setErrorMsg(null);
    setHintInfo(null);
  }, [rungs.length]);

  const handleHint = useCallback(() => {
    if (isSolved) return;
    const nextWord = getNextHintWord(currentWord, puzzle.end, rungs);
    if (!nextWord) {
      setErrorMsg(t('errorNoHint'));
      return;
    }
    const diffPos = getDiffIndex(currentWord, nextWord) + 1;
    setHintInfo({ word: nextWord, pos: diffPos });
    setInputValue(nextWord.toUpperCase());
    setHintsUsed((prev) => prev + 1);
    setErrorMsg(null);
    inputRef.current?.focus();
  }, [currentWord, isSolved, puzzle.end, rungs, t]);

  const handleCopyPath = useCallback(async (path: readonly string[], isSolverCopy: boolean) => {
    const text = path.map((w) => w.toUpperCase()).join(' → ');
    try {
      await navigator.clipboard.writeText(text);
      if (isSolverCopy) {
        setCopiedSolver(true);
        window.setTimeout(() => setCopiedSolver(false), 1800);
      } else {
        setCopiedPath(true);
        window.setTimeout(() => setCopiedPath(false), 1800);
      }
    } catch {
      // Ignore clipboard failures
    }
  }, []);

  const handleSolveCustom = useCallback(
    (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      setCopiedSolver(false);
      setSolverResult(solveCustomLadder(solverStart, solverEnd));
    },
    [solverEnd, solverStart]
  );

  const handleSwapSolver = useCallback(() => {
    const nextStart = solverEnd;
    const nextEnd = solverStart;
    setSolverStart(nextStart);
    setSolverEnd(nextEnd);
    setSolverResult(solveCustomLadder(nextStart, nextEnd));
  }, [solverEnd, solverStart]);

  const handlePlaySolvedPair = useCallback(() => {
    if (solverResult.status !== 'ok' || solverResult.path.length < 2) return;
    const path = solverResult.path;
    const len = path[0].length as WordLength;
    setWordLength(len);
    const clampedSteps = Math.min(7, Math.max(3, path.length - 1)) as TargetSteps;
    setTargetSteps(clampedSteps);
    setMode('random');
    loadPuzzle({
      start: path[0],
      end: path[path.length - 1],
      length: len,
      optimalPath: path,
      optimalSteps: path.length - 1,
      mode: 'random',
    });
  }, [loadPuzzle, solverResult]);

  return (
    <div className="space-y-5 min-w-0">
      {/* Mode selector tabs */}
      <div
        role="tablist"
        aria-label={t('modeLabel')}
        className="flex flex-wrap gap-2 rounded-xl bg-neutral-100 p-1.5"
      >
        {(
          [
            { id: 'random', label: t('modeRandom') },
            { id: 'daily', label: t('modeDaily') },
            { id: 'solver', label: t('modeSolver') },
          ] as const
        ).map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleModeChange(tab.id)}
              className={`flex-1 min-w-[92px] rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold transition-all ${
                active
                  ? 'bg-white text-primary-700 shadow-sm ring-1 ring-neutral-200'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {mode !== 'solver' ? (
        <div className="space-y-5 min-w-0">
          {/* Configuration bar */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3.5 sm:p-4 space-y-3.5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Word length */}
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span dir="auto" className="text-xs font-semibold text-neutral-600">
                  {t('lengthLabel')}
                </span>
                <div className="inline-flex rounded-lg border border-neutral-200 bg-white p-0.5">
                  {WORD_LENGTHS.map((len) => {
                    const active = wordLength === len;
                    return (
                      <button
                        key={len}
                        type="button"
                        onClick={() => handleLengthChange(len)}
                        aria-pressed={active}
                        className={`rounded-md px-2.5 py-1 text-xs sm:text-sm font-semibold transition-colors ${
                          active
                            ? 'bg-primary-600 text-white'
                            : 'text-neutral-700 hover:bg-neutral-100'
                        }`}
                      >
                        <span dir="ltr">{len}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Target optimal steps */}
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span dir="auto" className="text-xs font-semibold text-neutral-600">
                  {t('stepsLabel')}
                </span>
                <div className="inline-flex rounded-lg border border-neutral-200 bg-white p-0.5">
                  {STEP_OPTIONS.map((step) => {
                    const active = targetSteps === step;
                    return (
                      <button
                        key={step}
                        type="button"
                        onClick={() => handleTargetStepsChange(step)}
                        aria-pressed={active}
                        className={`rounded-md px-2 sm:px-2.5 py-1 text-xs sm:text-sm font-semibold transition-colors ${
                          active
                            ? 'bg-primary-600 text-white'
                            : 'text-neutral-700 hover:bg-neutral-100'
                        }`}
                      >
                        <span dir="ltr">{step}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Secondary action row */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-neutral-200/70">
              <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-neutral-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={highlightMatches}
                  onChange={(e) => setHighlightMatches(e.target.checked)}
                  className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                />
                <span dir="auto">{t('highlightMatchesLabel')}</span>
              </label>

              <div className="flex flex-wrap items-center gap-2">
                {mode === 'daily' && utcDateKey ? (
                  <span
                    dir="ltr"
                    className="inline-flex items-center rounded-full bg-primary-50 border border-primary-200 px-2.5 py-1 text-xs font-semibold text-primary-700 tabular-nums"
                  >
                    UTC {utcDateKey}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleNewRandom}
                    className="rounded-lg bg-primary-600 px-3 py-1.5 text-xs sm:text-sm font-semibold text-white hover:bg-primary-700 transition-colors"
                  >
                    {t('newPuzzleButton')}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
                >
                  {t('resetButton')}
                </button>
              </div>
            </div>
          </div>

          {/* Puzzle summary bar */}
          <div className="rounded-xl border border-primary-200/80 bg-gradient-to-br from-primary-50/70 to-white p-3.5 sm:p-5 min-w-0 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p dir="auto" className="text-xs font-semibold uppercase tracking-wide text-primary-700">
                  {mode === 'daily' ? t('dailyBadge') : t('goalHeading')}
                </p>
                <div
                  dir="ltr"
                  className="mt-1 flex flex-wrap items-center gap-2 text-lg sm:text-2xl font-extrabold tracking-wider text-neutral-900"
                >
                  <span className="rounded-lg bg-white px-2.5 py-1 border border-neutral-200 shadow-sm">
                    {puzzle.start.toUpperCase()}
                  </span>
                  <span className="text-primary-500" aria-hidden="true">
                    →
                  </span>
                  <span className="rounded-lg bg-primary-600 px-2.5 py-1 text-white shadow-sm">
                    {puzzle.end.toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Compact counters */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <div className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-center">
                  <div dir="auto" className="text-[11px] text-neutral-500">
                    {t('optimalParLabel')}
                  </div>
                  <div dir="ltr" className="font-bold text-neutral-900 tabular-nums">
                    {puzzle.optimalSteps}
                  </div>
                </div>
                <div className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-center">
                  <div dir="auto" className="text-[11px] text-neutral-500">
                    {t('yourStepsLabel')}
                  </div>
                  <div dir="ltr" className="font-bold text-primary-700 tabular-nums">
                    {stepsTaken}
                  </div>
                </div>
                <div className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-center">
                  <div dir="auto" className="text-[11px] text-neutral-500">
                    {t('matchesLabel')}
                  </div>
                  <div dir="ltr" className="font-bold text-emerald-700 tabular-nums">
                    {matchingCount}/{puzzle.length}
                  </div>
                </div>
              </div>
            </div>

            {stats.solved > 0 && (
              <p dir="auto" className="text-xs text-neutral-600">
                {t('localStatsSummary', {
                  solved: stats.solved,
                  optimal: stats.optimalSolves,
                })}
              </p>
            )}
          </div>

          {/* Ladder board */}
          <div className="rounded-xl border border-neutral-200 bg-white p-3.5 sm:p-5 space-y-3 min-w-0">
            <div className="flex flex-col items-center space-y-2.5 min-w-0">
              {rungs.map((word, index) => {
                const isStart = index === 0;
                const isGoalReached = isSolved && index === rungs.length - 1;
                const prev = index > 0 ? rungs[index - 1] : undefined;
                return (
                  <div
                    key={`${word}-${index}`}
                    className="flex w-full max-w-sm items-center justify-between gap-2 rounded-lg px-2 py-1"
                  >
                    <span
                      dir="ltr"
                      className="w-8 shrink-0 text-xs font-semibold text-neutral-400 tabular-nums"
                    >
                      {isStart ? t('startTag') : `#${index}`}
                    </span>
                    <WordTiles
                      word={word}
                      target={puzzle.end}
                      prevWord={prev}
                      highlightMatches={highlightMatches}
                      variant={isGoalReached ? 'solved' : isStart ? 'start' : 'step'}
                    />
                    <span className="w-8 shrink-0 text-end text-xs font-medium text-emerald-700 tabular-nums" dir="ltr">
                      {countMatchingPositions(word, puzzle.end)}/{puzzle.length}
                    </span>
                  </div>
                );
              })}

              {/* Next step input form */}
              {!isSolved && (
                <form
                  onSubmit={handleSubmitStep}
                  className="w-full max-w-sm pt-2 border-t border-dashed border-neutral-200 space-y-2.5"
                >
                  <label htmlFor="word-ladder-input" dir="auto" className="block text-xs font-semibold text-neutral-700">
                    {t('nextWordLabel', {
                      prev: currentWord.toUpperCase(),
                      length: puzzle.length,
                    })}
                  </label>
                  <div className="flex items-stretch gap-2 min-w-0">
                    <input
                      ref={inputRef}
                      id="word-ladder-input"
                      type="text"
                      dir="ltr"
                      value={inputValue}
                      onChange={(e) => {
                        setInputValue(e.target.value.replace(/[^a-zA-Z]/g, '').slice(0, puzzle.length));
                        if (errorMsg) setErrorMsg(null);
                      }}
                      maxLength={puzzle.length}
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      placeholder={currentWord.toUpperCase()}
                      className="min-w-0 flex-1 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base font-bold uppercase tracking-widest text-neutral-900 placeholder:text-neutral-300 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                    />
                    <button
                      type="submit"
                      className="shrink-0 rounded-lg bg-primary-600 px-3.5 sm:px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-colors"
                    >
                      {t('submitButton')}
                    </button>
                  </div>
                </form>
              )}

              {/* Target rung pinned below while solving */}
              {!isSolved && (
                <div className="flex w-full max-w-sm items-center justify-between gap-2 rounded-lg border border-dashed border-primary-200 bg-primary-50/40 px-2 py-2 mt-1">
                  <span
                    dir="auto"
                    className="w-8 shrink-0 text-[11px] font-bold text-primary-700 truncate"
                  >
                    {t('goalTag')}
                  </span>
                  <WordTiles
                    word={puzzle.end}
                    target={puzzle.end}
                    highlightMatches={false}
                    variant="target"
                  />
                  <span className="w-8 shrink-0" aria-hidden="true" />
                </div>
              )}
            </div>

            {/* Live feedback region (validation / hint / victory) */}
            <div aria-live="polite" className="space-y-2.5 min-w-0">
              {errorMsg && (
                <div
                  role="alert"
                  dir="auto"
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs sm:text-sm font-medium text-red-700 break-words"
                >
                  {errorMsg}
                </div>
              )}

              {hintInfo && !isSolved && (
                <div
                  dir="auto"
                  className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs sm:text-sm text-amber-900 break-words"
                >
                  {t('hintBanner', {
                    position: hintInfo.pos,
                    word: hintInfo.word.toUpperCase(),
                  })}
                </div>
              )}

              {isSolved && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-3 min-w-0">
                  <div className="space-y-1">
                    <p dir="auto" className="text-base font-bold text-emerald-900">
                      {stepsTaken <= puzzle.optimalSteps
                        ? t('winOptimalTitle')
                        : t('winTitle')}
                    </p>
                    <p dir="auto" className="text-xs sm:text-sm text-emerald-800">
                      {t('winSummary', {
                        steps: stepsTaken,
                        optimal: puzzle.optimalSteps,
                        hints: hintsUsed,
                      })}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyPath(rungs, false)}
                      className="rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs sm:text-sm font-semibold text-emerald-800 hover:bg-emerald-100/70 transition-colors"
                    >
                      {copiedPath ? t('copiedButton') : t('copyPathButton')}
                    </button>
                    {mode === 'random' && (
                      <button
                        type="button"
                        onClick={handleNewRandom}
                        className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
                      >
                        {t('playNextButton')}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Assist action controls */}
            <div className="pt-3 border-t border-neutral-100 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleHint}
                disabled={isSolved}
                className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs sm:text-sm font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
              >
                {t('hintButton')}
              </button>
              <button
                type="button"
                onClick={handleUndo}
                disabled={rungs.length <= 1}
                className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-100 disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
              >
                {t('undoButton')}
              </button>
              <button
                type="button"
                onClick={() => setShowSolution((prev) => !prev)}
                className="rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-xs sm:text-sm font-semibold text-primary-700 hover:bg-primary-100/70 transition-colors"
              >
                {showSolution ? t('hideSolutionButton') : t('showSolutionButton')}
              </button>
            </div>

            {/* BFS shortest reference path panel */}
            {showSolution && (
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 space-y-2.5 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p dir="auto" className="text-xs sm:text-sm font-semibold text-neutral-800">
                    {t('bfsSolutionHeading', { steps: puzzle.optimalSteps })}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleCopyPath(puzzle.optimalPath, false)}
                    className="rounded-md border border-neutral-300 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
                  >
                    {copiedPath ? t('copiedButton') : t('copyPathButton')}
                  </button>
                </div>
                <div dir="ltr" className="flex flex-wrap items-center gap-1.5">
                  {puzzle.optimalPath.map((word, idx) => (
                    <span key={`${word}-${idx}`} className="inline-flex items-center gap-1.5">
                      <span
                        className={`rounded-md px-2 py-1 text-xs sm:text-sm font-bold uppercase tracking-wide ${
                          idx === 0 || idx === puzzle.optimalPath.length - 1
                            ? 'bg-primary-600 text-white'
                            : 'border border-neutral-200 bg-white text-neutral-800'
                        }`}
                      >
                        {word}
                      </span>
                      {idx < puzzle.optimalPath.length - 1 && (
                        <span className="text-neutral-400 text-xs" aria-hidden="true">
                          →
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Custom BFS Shortest-Path Solver View */
        <div className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-5 space-y-4 min-w-0">
          <div className="space-y-1">
            <h2 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900">
              {t('solverHeading')}
            </h2>
            <p dir="auto" className="text-xs sm:text-sm text-neutral-600">
              {t('solverSubtitle')}
            </p>
          </div>

          <form onSubmit={handleSolveCustom} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-2.5 items-end">
              <div className="min-w-0">
                <label htmlFor="solver-start" dir="auto" className="block text-xs font-semibold text-neutral-700 mb-1">
                  {t('solverStartLabel')}
                </label>
                <input
                  id="solver-start"
                  type="text"
                  dir="ltr"
                  value={solverStart}
                  onChange={(e) => setSolverStart(e.target.value.replace(/[^a-zA-Z]/g, '').slice(0, 5))}
                  maxLength={5}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="COLD"
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-base font-bold uppercase tracking-widest text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
              </div>

              <button
                type="button"
                onClick={handleSwapSolver}
                aria-label={t('solverSwapAria')}
                className="rounded-lg border border-neutral-300 bg-neutral-50 px-3 py-2 text-sm font-semibold text-neutral-700 hover:bg-neutral-100 transition-colors"
              >
                ⇄
              </button>

              <div className="min-w-0">
                <label htmlFor="solver-end" dir="auto" className="block text-xs font-semibold text-neutral-700 mb-1">
                  {t('solverEndLabel')}
                </label>
                <input
                  id="solver-end"
                  type="text"
                  dir="ltr"
                  value={solverEnd}
                  onChange={(e) => setSolverEnd(e.target.value.replace(/[^a-zA-Z]/g, '').slice(0, 5))}
                  maxLength={5}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="WARM"
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-base font-bold uppercase tracking-widest text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span dir="auto" className="text-xs text-neutral-500">
                  {t('solverPresetsLabel')}
                </span>
                {SOLVER_PRESETS.map((preset) => (
                  <button
                    key={`${preset.start}-${preset.end}`}
                    type="button"
                    onClick={() => {
                      setSolverStart(preset.start);
                      setSolverEnd(preset.end);
                      setSolverResult(solveCustomLadder(preset.start, preset.end));
                    }}
                    className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-1 text-xs font-semibold uppercase text-neutral-700 hover:bg-primary-50 hover:border-primary-200 hover:text-primary-700 transition-colors"
                  >
                    <span dir="ltr">
                      {preset.start} → {preset.end}
                    </span>
                  </button>
                ))}
              </div>

              <button
                type="submit"
                className="rounded-lg bg-primary-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-primary-700 transition-colors"
              >
                {t('solverButton')}
              </button>
            </div>
          </form>

          {/* Solver live result */}
          <div aria-live="polite" className="min-w-0">
            {solverResult.status === 'ok' ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-3 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p dir="auto" className="text-sm font-bold text-emerald-900">
                    {t('solverFoundHeading', { steps: solverResult.path.length - 1 })}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyPath(solverResult.path, true)}
                      className="rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100/70"
                    >
                      {copiedSolver ? t('copiedButton') : t('copyPathButton')}
                    </button>
                    <button
                      type="button"
                      onClick={handlePlaySolvedPair}
                      className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      {t('solverPlayButton')}
                    </button>
                  </div>
                </div>

                <div dir="ltr" className="flex flex-wrap items-center gap-1.5">
                  {solverResult.path.map((word, idx) => (
                    <span key={`${word}-${idx}`} className="inline-flex items-center gap-1.5">
                      <span
                        className={`rounded-md px-2.5 py-1 text-xs sm:text-sm font-bold uppercase tracking-wide ${
                          idx === 0 || idx === solverResult.path.length - 1
                            ? 'bg-emerald-600 text-white'
                            : 'border border-emerald-200 bg-white text-neutral-900'
                        }`}
                      >
                        {word}
                      </span>
                      {idx < solverResult.path.length - 1 && (
                        <span className="text-emerald-600 text-xs" aria-hidden="true">
                          →
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <div
                role="alert"
                dir="auto"
                className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-red-700 break-words"
              >
                {solverResult.status === 'lengthMismatch' && t('solverErrorMismatch')}
                {solverResult.status === 'invalidLength' && t('solverErrorLength')}
                {solverResult.status === 'startUnknown' &&
                  t('solverErrorUnknown', { word: solverStart.toUpperCase() })}
                {solverResult.status === 'endUnknown' &&
                  t('solverErrorUnknown', { word: solverEnd.toUpperCase() })}
                {solverResult.status === 'sameWord' && t('solverErrorSame')}
                {solverResult.status === 'noPath' && t('solverErrorNoPath')}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
