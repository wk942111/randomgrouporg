'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  buildShuffledTriviaQueue,
  DIFFICULTY_LEVELS,
  getFilteredSportsTrivia,
  SPORT_CATEGORIES,
  SPORTS_TRIVIA_BANK,
  type ShuffledTriviaCard,
  type SportCategory,
  type TriviaDifficulty,
} from '@/utils/sportsTriviaData';

type GameMode = 'party' | 'solo';
type TimerOption = 0 | 15 | 20 | 30;

interface TeamEntry {
  id: string;
  name: string;
  score: number;
}

interface SportStat {
  answered: number;
  correct: number;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const TIMER_OPTIONS: readonly TimerOption[] = [15, 20, 30, 0] as const;

function createEmptyStats(): Record<SportCategory, SportStat> {
  return {
    football: { answered: 0, correct: 0 },
    basketball: { answered: 0, correct: 0 },
    americanFootball: { answered: 0, correct: 0 },
    baseball: { answered: 0, correct: 0 },
    tennis: { answered: 0, correct: 0 },
    olympics: { answered: 0, correct: 0 },
    athleticsSwimming: { answered: 0, correct: 0 },
  };
}

export function SportsTrivia() {
  const t = useTranslations('tools.sportsTrivia.ui');

  const [mode, setMode] = useState<GameMode>('party');
  const [selectedSports, setSelectedSports] = useState<SportCategory[]>([...SPORT_CATEGORIES]);
  const [selectedDifficulties, setSelectedDifficulties] = useState<TriviaDifficulty[]>([
    ...DIFFICULTY_LEVELS,
  ]);

  // Queue state (no-repeat deck via Web Crypto Fisher-Yates)
  const [deck, setDeck] = useState<ShuffledTriviaCard[]>(() =>
    buildShuffledTriviaQueue(SPORTS_TRIVIA_BANK),
  );
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [revealed, setRevealed] = useState<boolean>(false);
  const [timedOut, setTimedOut] = useState<boolean>(false);
  const [deckFinished, setDeckFinished] = useState<boolean>(false);

  // Watch Party Scoreboard (2-6 teams)
  const [teams, setTeams] = useState<TeamEntry[]>([
    { id: 'team-1', name: t('defaultTeamName', { index: 1 }), score: 0 },
    { id: 'team-2', name: t('defaultTeamName', { index: 2 }), score: 0 },
    { id: 'team-3', name: t('defaultTeamName', { index: 3 }), score: 0 },
  ]);
  const [awardedTeamId, setAwardedTeamId] = useState<string | null>(null);

  // Solo Timed Streak state
  const [timerSeconds, setTimerSeconds] = useState<TimerOption>(20);
  const [timeLeft, setTimeLeft] = useState<number>(20);
  const [currentStreak, setCurrentStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);

  // Per-sport statistics & summary drawer
  const [sportStats, setSportStats] = useState<Record<SportCategory, SportStat>>(createEmptyStats);
  const [showStatsPanel, setShowStatsPanel] = useState<boolean>(false);

  const matchingQuestions = useMemo(
    () => getFilteredSportsTrivia(selectedSports, selectedDifficulties),
    [selectedSports, selectedDifficulties],
  );

  const currentCard: ShuffledTriviaCard | undefined = deck[currentIndex];

  const rebuildDeck = useCallback(
    (sports: readonly SportCategory[], difficulties: readonly TriviaDifficulty[], keepScores: boolean) => {
      const filtered = getFilteredSportsTrivia(sports, difficulties);
      const nextDeck = buildShuffledTriviaQueue(filtered);
      setDeck(nextDeck);
      setCurrentIndex(0);
      setSelectedOption(null);
      setRevealed(false);
      setTimedOut(false);
      setDeckFinished(false);
      setAwardedTeamId(null);
      setTimeLeft(timerSeconds);
      if (!keepScores) {
        setCurrentStreak(0);
        setBestStreak(0);
        setSportStats(createEmptyStats());
        setTeams((prev) => prev.map((team) => ({ ...team, score: 0 })));
        setShowStatsPanel(false);
      }
    },
    [timerSeconds],
  );

  // Solo countdown timer effect
  useEffect(() => {
    if (mode !== 'solo' || timerSeconds === 0 || revealed || deckFinished || !currentCard) {
      return;
    }
    if (timeLeft <= 0) {
      setTimedOut(true);
      setRevealed(true);
      setCurrentStreak(0);
      const sport = currentCard.question.sport;
      setSportStats((prev) => ({
        ...prev,
        [sport]: {
          answered: prev[sport].answered + 1,
          correct: prev[sport].correct,
        },
      }));
      return;
    }

    const handle = window.setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(handle);
  }, [mode, timerSeconds, timeLeft, revealed, deckFinished, currentCard]);

  const handleToggleSport = (sport: SportCategory) => {
    const exists = selectedSports.includes(sport);
    const next = exists
      ? selectedSports.length > 1
        ? selectedSports.filter((s) => s !== sport)
        : selectedSports
      : [...selectedSports, sport];
    if (next.length === selectedSports.length && exists) return;
    setSelectedSports(next);
    rebuildDeck(next, selectedDifficulties, true);
  };

  const handleSelectAllSports = () => {
    const all: SportCategory[] = [...SPORT_CATEGORIES];
    setSelectedSports(all);
    rebuildDeck(all, selectedDifficulties, true);
  };

  const handleToggleDifficulty = (diff: TriviaDifficulty) => {
    const exists = selectedDifficulties.includes(diff);
    const next = exists
      ? selectedDifficulties.length > 1
        ? selectedDifficulties.filter((d) => d !== diff)
        : selectedDifficulties
      : [...selectedDifficulties, diff];
    if (next.length === selectedDifficulties.length && exists) return;
    setSelectedDifficulties(next);
    rebuildDeck(selectedSports, next, true);
  };

  const handleModeChange = (nextMode: GameMode) => {
    setMode(nextMode);
    setSelectedOption(null);
    setRevealed(false);
    setTimedOut(false);
    setAwardedTeamId(null);
    setTimeLeft(timerSeconds);
  };

  const handleTimerChange = (seconds: TimerOption) => {
    setTimerSeconds(seconds);
    setTimeLeft(seconds);
  };

  const recordAnswerStat = (sport: SportCategory, isCorrect: boolean) => {
    setSportStats((prev) => ({
      ...prev,
      [sport]: {
        answered: prev[sport].answered + 1,
        correct: prev[sport].correct + (isCorrect ? 1 : 0),
      },
    }));
  };

  const handleSelectOption = (optionIndex: number) => {
    if (!currentCard || revealed || deckFinished) return;
    setSelectedOption(optionIndex);
    setRevealed(true);
    setTimedOut(false);

    const isCorrect = optionIndex === currentCard.correctIndex;
    recordAnswerStat(currentCard.question.sport, isCorrect);

    if (mode === 'solo') {
      if (isCorrect) {
        setCurrentStreak((prev) => {
          const next = prev + 1;
          setBestStreak((best) => Math.max(best, next));
          return next;
        });
      } else {
        setCurrentStreak(0);
      }
    }
  };

  const handleRevealPartyAnswer = () => {
    if (!currentCard || revealed || deckFinished) return;
    setRevealed(true);
    recordAnswerStat(currentCard.question.sport, true);
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 >= deck.length) {
      setDeckFinished(true);
      setShowStatsPanel(true);
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    setSelectedOption(null);
    setRevealed(false);
    setTimedOut(false);
    setAwardedTeamId(null);
    setTimeLeft(timerSeconds);
  };

  const handleResetSession = () => {
    rebuildDeck(selectedSports, selectedDifficulties, false);
  };

  // Team management (2-6 teams)
  const handleAddTeam = () => {
    if (teams.length >= 6) return;
    const nextIdx = teams.length + 1;
    setTeams((prev) => [
      ...prev,
      { id: `team-${Date.now()}-${nextIdx}`, name: t('defaultTeamName', { index: nextIdx }), score: 0 },
    ]);
  };

  const handleRemoveTeam = (id: string) => {
    if (teams.length <= 2) return;
    setTeams((prev) => prev.filter((team) => team.id !== id));
  };

  const handleRenameTeam = (id: string, name: string) => {
    setTeams((prev) => prev.map((team) => (team.id === id ? { ...team, name } : team)));
  };

  const handleAdjustScore = (id: string, delta: number, markAwarded = false) => {
    setTeams((prev) =>
      prev.map((team) =>
        team.id === id ? { ...team, score: Math.max(0, team.score + delta) } : team,
      ),
    );
    if (markAwarded) {
      setAwardedTeamId(id);
    }
  };

  const handleResetScores = () => {
    setTeams((prev) => prev.map((team) => ({ ...team, score: 0 })));
    setAwardedTeamId(null);
  };

  const totalAnswered = useMemo(
    () =>
      SPORT_CATEGORIES.reduce((sum, sport) => sum + sportStats[sport].answered, 0),
    [sportStats],
  );
  const totalCorrect = useMemo(
    () =>
      SPORT_CATEGORIES.reduce((sum, sport) => sum + sportStats[sport].correct, 0),
    [sportStats],
  );
  const overallAccuracy =
    totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  const rankedTeams = useMemo(
    () => [...teams].sort((a, b) => b.score - a.score),
    [teams],
  );

  const remainingCount = deckFinished ? 0 : Math.max(0, deck.length - currentIndex - 1);

  return (
    <div className="space-y-5 min-w-0">
      {/* Top Bar: Mode Switcher + Global Reset */}
      <div className="card p-4 sm:p-5 bg-white space-y-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
          <div
            role="tablist"
            aria-label={t('modeLabel')}
            className="inline-flex flex-wrap rounded-xl bg-neutral-100 p-1 gap-1 max-w-full"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'party'}
              onClick={() => handleModeChange('party')}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors break-words ${
                mode === 'party'
                  ? 'bg-white text-primary-700 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {t('modeParty')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'solo'}
              onClick={() => handleModeChange('solo')}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors break-words ${
                mode === 'solo'
                  ? 'bg-white text-primary-700 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {t('modeSolo')}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setShowStatsPanel((prev) => !prev)}
              className="px-3 py-1.5 rounded-lg border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-xs sm:text-sm font-medium text-neutral-700 transition-colors"
            >
              {showStatsPanel ? t('hideStatsButton') : t('showStatsButton')}
            </button>
            <button
              type="button"
              onClick={handleResetSession}
              className="px-3 py-1.5 rounded-lg border border-primary-200 bg-primary-50 hover:bg-primary-100 text-xs sm:text-sm font-semibold text-primary-700 transition-colors"
            >
              {t('resetAllButton')}
            </button>
          </div>
        </div>

        {/* Sport Category Multi-Select */}
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('sportsFilterLabel')}
            </span>
            <div className="flex items-center gap-2">
              <span dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                {t('poolCountBadge', { count: matchingQuestions.length, total: SPORTS_TRIVIA_BANK.length })}
              </span>
              {selectedSports.length < SPORT_CATEGORIES.length && (
                <button
                  type="button"
                  onClick={handleSelectAllSports}
                  className="text-xs font-semibold text-primary-600 hover:text-primary-700 underline underline-offset-2"
                >
                  {t('selectAllSports')}
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 min-w-0">
            {SPORT_CATEGORIES.map((sport) => {
              const active = selectedSports.includes(sport);
              return (
                <button
                  key={sport}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleToggleSport(sport)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium border transition-colors break-words ${
                    active
                      ? 'border-primary-500 bg-primary-600 text-white shadow-sm'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
                  }`}
                >
                  {t(`sports.${sport}`)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Difficulty & Solo Timer Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-neutral-100 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500 me-1">
              {t('difficultyLabel')}
            </span>
            {DIFFICULTY_LEVELS.map((diff) => {
              const active = selectedDifficulties.includes(diff);
              return (
                <button
                  key={diff}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleToggleDifficulty(diff)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
                    active
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
                  }`}
                >
                  {t(`difficulties.${diff}`)}
                </button>
              );
            })}
          </div>

          {mode === 'solo' && (
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500 me-1">
                {t('timerLabel')}
              </span>
              {TIMER_OPTIONS.map((sec) => {
                const active = timerSeconds === sec;
                return (
                  <button
                    key={sec}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleTimerChange(sec)}
                    className={`px-2 py-1 rounded-md text-xs font-semibold border transition-colors tabular-nums ${
                      active
                        ? 'border-primary-600 bg-primary-50 text-primary-700'
                        : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
                    }`}
                  >
                    <span dir="ltr">{sec === 0 ? t('timerOff') : `${sec}s`}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Main Content Grid: Question Arena + Side Panel (Party Scoreboard or Solo Streak HUD) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-w-0">
        {/* Question Card Column */}
        <div className="lg:col-span-8 min-w-0">
          <div
            aria-live="polite"
            className="card p-4 sm:p-6 bg-white space-y-5 min-w-0"
          >
            {deckFinished || !currentCard ? (
              <div className="py-6 text-center space-y-4 min-w-0">
                <div className="inline-flex items-center justify-center rounded-full bg-primary-50 px-4 py-1.5 text-sm font-semibold text-primary-700">
                  {t('deckCompleteBadge')}
                </div>
                <h3 dir="auto" className="text-xl font-bold text-neutral-900 break-words">
                  {t('deckCompleteTitle')}
                </h3>
                <p dir="auto" className="text-sm text-neutral-600 max-w-md mx-auto break-words">
                  {t('deckCompleteSummary', {
                    answered: totalAnswered,
                    correct: totalCorrect,
                    pct: overallAccuracy,
                  })}
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => rebuildDeck(selectedSports, selectedDifficulties, true)}
                    className="btn-primary px-5 py-2.5 text-sm font-semibold"
                  >
                    {t('reshuffleDeckButton')}
                  </button>
                  <button
                    type="button"
                    onClick={handleResetSession}
                    className="px-4 py-2.5 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-sm font-semibold text-neutral-700 transition-colors"
                  >
                    {t('resetAllButton')}
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Question Meta Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                    <span className="rounded-full bg-primary-50 border border-primary-200 px-2.5 py-0.5 text-xs font-semibold text-primary-700">
                      {t(`sports.${currentCard.question.sport}`)}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        currentCard.question.difficulty === 'easy'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : currentCard.question.difficulty === 'medium'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {t(`difficulties.${currentCard.question.difficulty}`)}
                    </span>
                    <span
                      dir="ltr"
                      className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-600"
                    >
                      {currentCard.question.tag}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span dir="ltr" className="text-xs font-semibold text-neutral-500 tabular-nums">
                      {t('questionProgress', {
                        current: currentIndex + 1,
                        total: deck.length,
                        remaining: remainingCount,
                      })}
                    </span>
                  </div>
                </div>

                {/* Solo Countdown Bar */}
                {mode === 'solo' && timerSeconds > 0 && (
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span dir="auto" className="text-neutral-500">
                        {t('timeRemainingLabel')}
                      </span>
                      <span
                        dir="ltr"
                        className={`tabular-nums ${
                          timeLeft <= 5 ? 'text-rose-600' : 'text-primary-700'
                        }`}
                      >
                        {timeLeft}s
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-neutral-100 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          timeLeft <= 5 ? 'bg-rose-500' : 'bg-primary-600'
                        }`}
                        style={{ width: `${Math.round((timeLeft / timerSeconds) * 100)}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Question Prompt */}
                <div className="rounded-xl bg-neutral-50 border border-neutral-200/80 p-4 sm:p-5 min-w-0">
                  <p
                    dir="ltr"
                    className="text-base sm:text-lg font-bold text-neutral-900 leading-snug break-words"
                  >
                    {currentCard.question.prompt}
                  </p>
                </div>

                {/* 4 Shuffled Options */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
                  {currentCard.options.map((optionText, idx) => {
                    const isCorrectOption = idx === currentCard.correctIndex;
                    const isPicked = idx === selectedOption;

                    let optionStyle =
                      'border-neutral-200 bg-white hover:border-primary-300 hover:bg-primary-50/40 text-neutral-800';
                    if (revealed) {
                      if (isCorrectOption) {
                        optionStyle =
                          'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-500';
                      } else if (isPicked && !isCorrectOption) {
                        optionStyle =
                          'border-rose-400 bg-rose-50 text-rose-950 ring-1 ring-rose-400';
                      } else {
                        optionStyle = 'border-neutral-200 bg-neutral-50/70 text-neutral-500';
                      }
                    }

                    return (
                      <button
                        key={`${currentCard.question.id}-opt-${idx}`}
                        type="button"
                        disabled={revealed}
                        onClick={() => handleSelectOption(idx)}
                        className={`flex items-start gap-2.5 rounded-xl border p-3 sm:p-3.5 text-start transition-colors min-w-0 ${optionStyle}`}
                      >
                        <span
                          dir="ltr"
                          className={`shrink-0 inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold tabular-nums ${
                            revealed && isCorrectOption
                              ? 'bg-emerald-600 text-white'
                              : revealed && isPicked && !isCorrectOption
                                ? 'bg-rose-600 text-white'
                                : 'bg-neutral-100 text-neutral-700'
                          }`}
                        >
                          {OPTION_LETTERS[idx]}
                        </span>
                        <span dir="ltr" className="text-sm font-medium leading-snug break-words min-w-0">
                          {optionText}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Action Footer or Explanation Box */}
                {!revealed ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 min-w-0">
                    <span dir="auto" className="text-xs text-neutral-500 break-words">
                      {mode === 'party' ? t('partyPromptHint') : t('soloPromptHint')}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {mode === 'party' && (
                        <button
                          type="button"
                          onClick={handleRevealPartyAnswer}
                          className="px-4 py-2 rounded-xl border border-primary-300 bg-primary-50 hover:bg-primary-100 text-xs sm:text-sm font-semibold text-primary-700 transition-colors"
                        >
                          {t('revealAnswerButton')}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleNextQuestion}
                        className="px-3.5 py-2 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-xs sm:text-sm font-medium text-neutral-600 transition-colors"
                      >
                        {t('skipQuestionButton')}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 rounded-xl border border-primary-200/80 bg-primary-50/40 p-4 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        dir="auto"
                        className={`text-sm font-bold ${
                          timedOut
                            ? 'text-rose-700'
                            : selectedOption === null || selectedOption === currentCard.correctIndex
                              ? 'text-emerald-700'
                              : 'text-rose-700'
                        }`}
                      >
                        {timedOut
                          ? t('statusTimeUp')
                          : selectedOption === null
                            ? t('statusRevealed')
                            : selectedOption === currentCard.correctIndex
                              ? t('statusCorrect')
                              : t('statusWrong')}
                      </span>

                      <button
                        type="button"
                        onClick={handleNextQuestion}
                        className="btn-primary px-4 py-2 text-xs sm:text-sm font-semibold"
                      >
                        {currentIndex + 1 >= deck.length
                          ? t('finishDeckButton')
                          : t('nextQuestionButton')}
                      </button>
                    </div>

                    <div className="space-y-1 min-w-0">
                      <p dir="auto" className="text-xs font-semibold uppercase tracking-wide text-primary-800">
                        {t('explanationHeading')}
                      </p>
                      <p dir="ltr" className="text-sm text-neutral-700 leading-relaxed break-words">
                        {currentCard.question.explanation}
                      </p>
                    </div>

                    {/* Quick Award Bar in Party Mode */}
                    {mode === 'party' && (
                      <div className="pt-2 border-t border-primary-200/60 space-y-2 min-w-0">
                        <p dir="auto" className="text-xs font-semibold text-neutral-600">
                          {t('quickAwardPrompt')}
                        </p>
                        <div className="flex flex-wrap gap-1.5 min-w-0">
                          {teams.map((team) => {
                            const awarded = awardedTeamId === team.id;
                            return (
                              <button
                                key={`award-${team.id}`}
                                type="button"
                                onClick={() => handleAdjustScore(team.id, 1, true)}
                                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors break-words ${
                                  awarded
                                    ? 'border-emerald-500 bg-emerald-600 text-white'
                                    : 'border-neutral-200 bg-white hover:border-primary-400 text-neutral-800'
                                }`}
                              >
                                <span dir="auto">{team.name}</span>{' '}
                                <span dir="ltr" className="tabular-nums">
                                  +1
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Side Column: Party Scoreboard OR Solo Streak HUD */}
        <div className="lg:col-span-4 min-w-0">
          {mode === 'party' ? (
            <div className="card p-4 sm:p-5 bg-white space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <h3 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                  {t('scoreboardTitle')}
                </h3>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={teams.length >= 6}
                    onClick={handleAddTeam}
                    className="px-2.5 py-1 rounded-lg border border-primary-200 bg-primary-50 text-xs font-semibold text-primary-700 hover:bg-primary-100 disabled:opacity-40"
                  >
                    {t('addTeamButton')}
                  </button>
                  <button
                    type="button"
                    onClick={handleResetScores}
                    className="px-2 py-1 rounded-lg border border-neutral-200 bg-white text-xs font-medium text-neutral-600 hover:bg-neutral-50"
                  >
                    {t('clearScoresButton')}
                  </button>
                </div>
              </div>

              <div className="space-y-2.5 min-w-0">
                {teams.map((team, idx) => (
                  <div
                    key={team.id}
                    className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-2.5 space-y-2 min-w-0"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <input
                        type="text"
                        dir="auto"
                        maxLength={28}
                        aria-label={t('teamNameAria', { index: idx + 1 })}
                        value={team.name}
                        onChange={(e) => handleRenameTeam(team.id, e.target.value)}
                        className="flex-1 min-w-0 rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-sm font-semibold text-neutral-900 focus:border-primary-500 focus:outline-none"
                      />
                      <span
                        dir="ltr"
                        className="shrink-0 min-w-[2.25rem] text-center rounded-lg bg-primary-600 px-2 py-1 text-sm font-bold text-white tabular-nums"
                      >
                        {team.score}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleAdjustScore(team.id, 1)}
                          className="px-2 py-1 rounded-md border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-xs font-bold text-emerald-700 tabular-nums"
                        >
                          <span dir="ltr">+1</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdjustScore(team.id, 2)}
                          className="px-2 py-1 rounded-md border border-primary-200 bg-primary-50 hover:bg-primary-100 text-xs font-bold text-primary-700 tabular-nums"
                        >
                          <span dir="ltr">+2</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdjustScore(team.id, -1)}
                          className="px-2 py-1 rounded-md border border-neutral-200 bg-white hover:bg-neutral-100 text-xs font-bold text-neutral-600 tabular-nums"
                        >
                          <span dir="ltr">-1</span>
                        </button>
                      </div>
                      {teams.length > 2 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveTeam(team.id)}
                          aria-label={t('removeTeamAria', { index: idx + 1 })}
                          className="text-xs font-medium text-neutral-400 hover:text-rose-600"
                        >
                          {t('removeTeamButton')}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <p dir="auto" className="text-xs text-neutral-500 break-words">
                {t('scoreboardHint')}
              </p>
            </div>
          ) : (
            <div className="card p-4 sm:p-5 bg-white space-y-4 min-w-0">
              <h3 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                {t('soloHudTitle')}
              </h3>
              <div className="grid grid-cols-2 gap-2.5 min-w-0">
                <div className="rounded-xl border border-primary-200 bg-primary-50/60 p-3 min-w-0">
                  <p dir="auto" className="text-xs font-medium text-primary-800 break-words">
                    {t('currentStreakLabel')}
                  </p>
                  <p dir="ltr" className="mt-1 text-2xl font-extrabold text-primary-700 tabular-nums">
                    {currentStreak}
                  </p>
                </div>
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 min-w-0">
                  <p dir="auto" className="text-xs font-medium text-amber-900 break-words">
                    {t('bestStreakLabel')}
                  </p>
                  <p dir="ltr" className="mt-1 text-2xl font-extrabold text-amber-700 tabular-nums">
                    {bestStreak}
                  </p>
                </div>
                <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 min-w-0">
                  <p dir="auto" className="text-xs font-medium text-neutral-600 break-words">
                    {t('accuracyLabel')}
                  </p>
                  <p dir="ltr" className="mt-1 text-xl font-bold text-neutral-900 tabular-nums">
                    {overallAccuracy}%
                  </p>
                </div>
                <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 min-w-0">
                  <p dir="auto" className="text-xs font-medium text-neutral-600 break-words">
                    {t('answeredLabel')}
                  </p>
                  <p dir="ltr" className="mt-1 text-xl font-bold text-neutral-900 tabular-nums">
                    {totalCorrect}/{totalAnswered}
                  </p>
                </div>
              </div>
              <p dir="auto" className="text-xs text-neutral-500 break-words">
                {t('soloHudHint')}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Breakdown by Sport Statistics Panel */}
      {showStatsPanel && (
        <div className="card p-4 sm:p-6 bg-white space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <h3 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
              {t('statsTitle')}
            </h3>
            <span dir="ltr" className="text-xs font-semibold text-neutral-500 tabular-nums">
              {totalCorrect}/{totalAnswered} ({overallAccuracy}%)
            </span>
          </div>

          {mode === 'party' && rankedTeams.some((team) => team.score > 0) && (
            <div className="rounded-xl border border-primary-100 bg-primary-50/40 p-3 space-y-2 min-w-0">
              <p dir="auto" className="text-xs font-semibold uppercase tracking-wide text-primary-800">
                {t('standingsTitle')}
              </p>
              <div className="flex flex-wrap gap-2 min-w-0">
                {rankedTeams.map((team, idx) => (
                  <div
                    key={`rank-${team.id}`}
                    className="inline-flex items-center gap-2 rounded-lg border border-primary-200/70 bg-white px-2.5 py-1 text-xs font-semibold text-neutral-800"
                  >
                    <span dir="ltr" className="text-primary-700 font-bold tabular-nums">
                      #{idx + 1}
                    </span>
                    <span dir="auto" className="break-words">
                      {team.name}
                    </span>
                    <span dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 tabular-nums">
                      {team.score}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 min-w-0">
            {SPORT_CATEGORIES.map((sport) => {
              const stat = sportStats[sport];
              const pct = stat.answered > 0 ? Math.round((stat.correct / stat.answered) * 100) : 0;
              return (
                <div
                  key={`stat-${sport}`}
                  className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-3 space-y-1.5 min-w-0"
                >
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <span dir="auto" className="text-xs font-semibold text-neutral-800 break-words">
                      {t(`sports.${sport}`)}
                    </span>
                    <span dir="ltr" className="text-xs font-bold text-primary-700 tabular-nums shrink-0">
                      {stat.correct}/{stat.answered}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-neutral-200 overflow-hidden">
                    <div
                      className="h-full bg-primary-600 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
