'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, downloadText } from '@/utils/download';
import {
  ANIMAL_CATEGORIES,
  DIFFICULTY_LEVELS,
  QUIZ_MODES,
  drawShuffledDeck,
  filterAnimalQuestions,
  shuffleMcqOptions,
  type AnimalCategory,
  type AnimalTriviaQuestion,
  type CategoryFilter,
  type DifficultyFilter,
  type QuizMode,
  type ShuffledMcqOption,
  type TeamFormatFilter,
} from '@/utils/animalTriviaData';

interface MissedEntry {
  questionId: string;
  category: AnimalCategory;
  difficulty: 'family' | 'advanced';
  question: string;
  chosenAnswer: string;
  correctAnswer: string;
  explanation: string;
}

interface TeamScore {
  id: number;
  name: string;
  score: number;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const TEAM_COUNT_OPTIONS = [2, 3, 4, 5, 6] as const;

export function AnimalTrivia() {
  const t = useTranslations('tools.animalTrivia.ui');

  const [mode, setMode] = useState<QuizMode>('mcq');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('all');
  const [teamFormat, setTeamFormat] = useState<TeamFormatFilter>('mixed');

  const [deck, setDeck] = useState<AnimalTriviaQuestion[]>([]);
  const [deckIndex, setDeckIndex] = useState(0);
  const [mcqOptions, setMcqOptions] = useState<ShuffledMcqOption[]>([]);

  const [selectedMcqIdx, setSelectedMcqIdx] = useState<number | null>(null);
  const [selectedBool, setSelectedBool] = useState<boolean | null>(null);
  const [revealed, setRevealed] = useState(false);

  const [answeredCount, setAnsweredCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [missedEntries, setMissedEntries] = useState<MissedEntry[]>([]);

  const [teamCount, setTeamCount] = useState<number>(3);
  const [teams, setTeams] = useState<TeamScore[]>([
    { id: 1, name: '', score: 0 },
    { id: 2, name: '', score: 0 },
    { id: 3, name: '', score: 0 },
  ]);
  const [activeTeamIndex, setActiveTeamIndex] = useState(0);
  const [pointAwardedThisRound, setPointAwardedThisRound] = useState(false);

  const [copiedReview, setCopiedReview] = useState(false);
  const [reshuffledNotice, setReshuffledNotice] = useState(false);
  const copyTimerRef = useRef<number>();

  const activeFormat: TeamFormatFilter = mode === 'team' ? teamFormat : mode;

  const filteredPool = useMemo(
    () =>
      filterAnimalQuestions({
        category,
        difficulty,
        format: activeFormat,
      }),
    [category, difficulty, activeFormat]
  );

  const buildNewDeck = useCallback((pool: readonly AnimalTriviaQuestion[]) => {
    const nextDeck = drawShuffledDeck(pool);
    setDeck(nextDeck);
    setDeckIndex(0);
    setSelectedMcqIdx(null);
    setSelectedBool(null);
    setRevealed(false);
    setPointAwardedThisRound(false);
    setMcqOptions(nextDeck.length > 0 ? shuffleMcqOptions(nextDeck[0]) : []);
  }, []);

  useEffect(() => {
    buildNewDeck(filteredPool);
  }, [filteredPool, buildNewDeck]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== undefined) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const currentQuestion = deck[deckIndex] ?? null;
  const isAnswered =
    revealed || selectedMcqIdx !== null || selectedBool !== null;

  const isCurrentCorrect = useMemo(() => {
    if (!currentQuestion) return false;
    if (currentQuestion.format === 'mcq') {
      if (selectedMcqIdx === null) return false;
      return Boolean(mcqOptions[selectedMcqIdx]?.isCorrect);
    }
    if (selectedBool === null) return false;
    return selectedBool === currentQuestion.correctBool;
  }, [currentQuestion, mcqOptions, selectedBool, selectedMcqIdx]);

  const getTeamDisplayName = useCallback(
    (team: TeamScore) => team.name.trim() || t('defaultTeamName', { index: team.id }),
    [t]
  );

  const handleTeamCountChange = (nextCount: number) => {
    setTeamCount(nextCount);
    setTeams((prev) => {
      const next: TeamScore[] = [];
      for (let i = 0; i < nextCount; i++) {
        next.push(prev[i] ?? { id: i + 1, name: '', score: 0 });
      }
      return next;
    });
    setActiveTeamIndex((prev) => (prev >= nextCount ? 0 : prev));
  };

  const handleTeamNameChange = (idx: number, value: string) => {
    setTeams((prev) =>
      prev.map((team, i) => (i === idx ? { ...team, name: value } : team))
    );
  };

  const adjustTeamScore = (idx: number, delta: number) => {
    setTeams((prev) =>
      prev.map((team, i) =>
        i === idx ? { ...team, score: Math.max(0, team.score + delta) } : team
      )
    );
  };

  const recordAnswerOutcome = (
    question: AnimalTriviaQuestion,
    correct: boolean,
    chosenLabel: string,
    correctLabel: string
  ) => {
    setAnsweredCount((c) => c + 1);
    if (correct) {
      setCorrectCount((c) => c + 1);
      setStreak((s) => {
        const next = s + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
      if (mode === 'team' && !pointAwardedThisRound) {
        adjustTeamScore(activeTeamIndex, 1);
        setPointAwardedThisRound(true);
      }
    } else {
      setStreak(0);
      setMissedEntries((prev) => {
        if (prev.some((item) => item.questionId === question.id)) return prev;
        return [
          {
            questionId: question.id,
            category: question.category,
            difficulty: question.difficulty,
            question: question.question,
            chosenAnswer: chosenLabel,
            correctAnswer: correctLabel,
            explanation: question.explanation,
          },
          ...prev,
        ];
      });
    }
  };

  const handleSelectMcq = (idx: number) => {
    if (!currentQuestion || isAnswered) return;
    const option = mcqOptions[idx];
    if (!option) return;
    const correctOption = mcqOptions.find((item) => item.isCorrect);
    setSelectedMcqIdx(idx);
    setRevealed(true);
    recordAnswerOutcome(
      currentQuestion,
      option.isCorrect,
      option.label,
      correctOption?.label ?? ''
    );
  };

  const handleSelectBool = (value: boolean) => {
    if (!currentQuestion || isAnswered) return;
    setSelectedBool(value);
    setRevealed(true);
    const chosenLabel = value ? t('trueLabel') : t('falseLabel');
    const correctLabel = currentQuestion.correctBool ? t('trueLabel') : t('falseLabel');
    recordAnswerOutcome(
      currentQuestion,
      value === currentQuestion.correctBool,
      chosenLabel,
      correctLabel
    );
  };

  const handleRevealOnly = () => {
    if (!currentQuestion || isAnswered) return;
    setRevealed(true);
  };

  const handleNextQuestion = () => {
    if (deck.length === 0) return;
    setReshuffledNotice(false);
    if (mode === 'team') {
      setActiveTeamIndex((prev) => (prev + 1) % teams.length);
    }

    const nextIdx = deckIndex + 1;
    if (nextIdx < deck.length) {
      const nextQuestion = deck[nextIdx];
      setDeckIndex(nextIdx);
      setSelectedMcqIdx(null);
      setSelectedBool(null);
      setRevealed(false);
      setPointAwardedThisRound(false);
      setMcqOptions(shuffleMcqOptions(nextQuestion));
    } else {
      const reshuffled = drawShuffledDeck(filteredPool);
      setDeck(reshuffled);
      setDeckIndex(0);
      setSelectedMcqIdx(null);
      setSelectedBool(null);
      setRevealed(false);
      setPointAwardedThisRound(false);
      setMcqOptions(reshuffled.length > 0 ? shuffleMcqOptions(reshuffled[0]) : []);
      setReshuffledNotice(true);
    }
  };

  const handleResetSession = () => {
    setAnsweredCount(0);
    setCorrectCount(0);
    setStreak(0);
    setBestStreak(0);
    setMissedEntries([]);
    setReshuffledNotice(false);
    setTeams((prev) => prev.map((team) => ({ ...team, score: 0 })));
    setActiveTeamIndex(0);
    buildNewDeck(filteredPool);
  };

  const accuracyPct =
    answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  const buildReviewCardText = () => {
    const lines: string[] = [
      t('reviewExportTitle'),
      t('reviewExportSummary', {
        answered: answeredCount,
        correct: correctCount,
        percent: accuracyPct,
        missed: missedEntries.length,
      }),
      '',
    ];

    if (missedEntries.length === 0) {
      lines.push(t('reviewEmptyExport'));
    } else {
      missedEntries.forEach((entry, idx) => {
        lines.push(`${idx + 1}. [${t(`categories.${entry.category}`)} | ${t(`difficulties.${entry.difficulty}`)}]`);
        lines.push(`Q: ${entry.question}`);
        lines.push(`${t('reviewYourAnswer')}: ${entry.chosenAnswer}`);
        lines.push(`${t('reviewCorrectAnswer')}: ${entry.correctAnswer}`);
        lines.push(`${t('reviewExplanation')}: ${entry.explanation}`);
        lines.push('');
      });
    }

    if (mode === 'team') {
      lines.push(t('teamScoreboardTitle'));
      teams.forEach((team) => {
        lines.push(`- ${getTeamDisplayName(team)}: ${team.score}`);
      });
    }

    return lines.join('\n').trim() + '\n';
  };

  const handleCopyReview = async () => {
    const ok = await copyText(buildReviewCardText());
    if (ok) {
      setCopiedReview(true);
      if (copyTimerRef.current !== undefined) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopiedReview(false), 2000);
    }
  };

  const handleExportTxt = () => {
    downloadText('animal-trivia-review-cards.txt', buildReviewCardText(), 'text/plain');
  };

  const getCorrectAnswerLabel = (question: AnimalTriviaQuestion): string => {
    if (question.format === 'mcq' && question.options && question.correctIndex !== undefined) {
      return question.options[question.correctIndex];
    }
    return question.correctBool ? t('trueLabel') : t('falseLabel');
  };

  const pillBase =
    'rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-colors break-words text-start';
  const pillActive = 'border-primary-600 bg-primary-600 text-white shadow-sm';
  const pillIdle =
    'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300 hover:bg-primary-50/50';

  return (
    <div className="space-y-6 min-w-0">
      {/* 1. Mode & Filter Controls */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
        {/* Quiz Mode Switcher */}
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('modeLabel')}
            </span>
            <span dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
              {t('poolCount', { count: filteredPool.length })}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {QUIZ_MODES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                aria-pressed={mode === m}
                dir="auto"
                className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all text-start break-words ${
                  mode === m
                    ? 'border-primary-600 bg-primary-50 text-primary-800 ring-1 ring-primary-600'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300'
                }`}
              >
                {t(`modes.${m}`)}
              </button>
            ))}
          </div>
        </div>

        {/* Category Pills (6 animal groups + All) */}
        <div className="space-y-2 min-w-0">
          <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
            {t('categoryLabel')}
          </span>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCategory('all')}
              aria-pressed={category === 'all'}
              dir="auto"
              className={`${pillBase} ${category === 'all' ? pillActive : pillIdle}`}
            >
              {t('categories.all')}
            </button>
            {ANIMAL_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                aria-pressed={category === cat}
                dir="auto"
                className={`${pillBase} ${category === cat ? pillActive : pillIdle}`}
              >
                {t(`categories.${cat}`)}
              </button>
            ))}
          </div>
        </div>

        {/* Difficulty & Team Format Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 border-t border-neutral-100 min-w-0">
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('difficultyLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(['all', ...DIFFICULTY_LEVELS] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setDifficulty(level)}
                  aria-pressed={difficulty === level}
                  dir="auto"
                  className={`${pillBase} ${difficulty === level ? pillActive : pillIdle}`}
                >
                  {t(`difficulties.${level}`)}
                </button>
              ))}
            </div>
          </div>

          {mode === 'team' && (
            <div className="space-y-2 min-w-0">
              <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
                {t('teamFormatLabel')}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(['mixed', 'mcq', 'tf'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setTeamFormat(fmt)}
                    aria-pressed={teamFormat === fmt}
                    dir="auto"
                    className={`${pillBase} ${teamFormat === fmt ? pillActive : pillIdle}`}
                  >
                    {t(`teamFormats.${fmt}`)}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Team Scoreboard Setup (Visible in Team Quiz Mode) */}
        {mode === 'team' && (
          <div className="rounded-xl border border-primary-100 bg-primary-50/40 p-3.5 sm:p-4 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="auto" className="text-sm font-semibold text-primary-950">
                {t('teamScoreboardTitle')}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <span dir="auto" className="text-xs text-neutral-600">
                  {t('teamCountLabel')}
                </span>
                {TEAM_COUNT_OPTIONS.map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => handleTeamCountChange(count)}
                    aria-pressed={teamCount === count}
                    dir="ltr"
                    className={`h-7 w-7 rounded-md border text-xs font-bold tabular-nums transition-colors ${
                      teamCount === count
                        ? 'border-primary-600 bg-primary-600 text-white'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300'
                    }`}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-3 gap-2.5 min-w-0">
              {teams.map((team, idx) => {
                const isActive = idx === activeTeamIndex;
                return (
                  <div
                    key={team.id}
                    className={`rounded-lg border p-2.5 transition-all min-w-0 ${
                      isActive
                        ? 'border-primary-500 bg-white shadow-sm ring-1 ring-primary-500'
                        : 'border-neutral-200 bg-white/80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 min-w-0">
                      <input
                        type="text"
                        value={team.name}
                        onChange={(e) => handleTeamNameChange(idx, e.target.value)}
                        placeholder={t('defaultTeamName', { index: team.id })}
                        aria-label={t('defaultTeamName', { index: team.id })}
                        dir="auto"
                        className="w-full min-w-0 rounded border border-transparent bg-transparent px-1 py-0.5 text-sm font-semibold text-neutral-900 focus:border-primary-300 focus:bg-neutral-50 focus:outline-none"
                      />
                      <span
                        dir="ltr"
                        className="shrink-0 rounded-md bg-primary-100 px-2 py-0.5 text-sm font-bold text-primary-800 tabular-nums"
                      >
                        {team.score}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
                      <button
                        type="button"
                        onClick={() => setActiveTeamIndex(idx)}
                        dir="auto"
                        className={`rounded px-2 py-0.5 text-xs font-medium transition-colors ${
                          isActive
                            ? 'bg-primary-600 text-white'
                            : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                        }`}
                      >
                        {isActive ? t('activeTurnBadge') : t('setTurnButton')}
                      </button>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => adjustTeamScore(idx, -1)}
                          aria-label={`${getTeamDisplayName(team)} -1`}
                          dir="ltr"
                          className="h-6 w-6 rounded border border-neutral-200 bg-neutral-50 text-xs font-bold text-neutral-700 hover:bg-neutral-100"
                        >
                          -1
                        </button>
                        <button
                          type="button"
                          onClick={() => adjustTeamScore(idx, 1)}
                          aria-label={`${getTeamDisplayName(team)} +1`}
                          dir="ltr"
                          className="h-6 w-6 rounded border border-emerald-200 bg-emerald-50 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                        >
                          +1
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 2. Live Question Stage */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
        {currentQuestion ? (
          <>
            {/* Card Metadata Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                <span
                  dir="auto"
                  className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-700"
                >
                  {t(`categories.${currentQuestion.category}`)}
                </span>
                <span
                  dir="auto"
                  className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-700"
                >
                  {t(`difficulties.${currentQuestion.difficulty}`)}
                </span>
                <span
                  dir="auto"
                  className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800"
                >
                  {currentQuestion.format === 'mcq' ? t('badgeMcq') : t('badgeTf')}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span dir="ltr" className="text-xs font-semibold text-neutral-500 tabular-nums">
                  {t('questionProgress', {
                    current: deckIndex + 1,
                    total: deck.length,
                  })}
                </span>
              </div>
            </div>

            {mode === 'team' && teams[activeTeamIndex] && (
              <div className="rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-2 text-xs sm:text-sm font-medium text-primary-900 break-words" dir="auto">
                {t('currentTurnBanner', { team: getTeamDisplayName(teams[activeTeamIndex]) })}
              </div>
            )}

            {reshuffledNotice && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800" dir="auto">
                {t('deckReshuffledNotice')}
              </div>
            )}

            {/* Question Text & Species Context */}
            <div className="space-y-2 min-w-0">
              <p
                dir="auto"
                className="text-lg sm:text-xl font-bold leading-snug text-neutral-900 break-words"
              >
                {currentQuestion.question}
              </p>
              <p dir="auto" className="text-xs font-medium text-neutral-500">
                {t('speciesContextLabel')}:{' '}
                <span dir="ltr" className="italic text-neutral-700">
                  {currentQuestion.speciesHint}
                </span>
              </p>
            </div>

            {/* Answer Buttons */}
            {currentQuestion.format === 'mcq' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
                {mcqOptions.map((option, idx) => {
                  const isPicked = selectedMcqIdx === idx;
                  let buttonStyle =
                    'border-neutral-200 bg-white text-neutral-800 hover:border-primary-400 hover:bg-primary-50/40';
                  if (isAnswered) {
                    if (option.isCorrect) {
                      buttonStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-500';
                    } else if (isPicked) {
                      buttonStyle = 'border-rose-500 bg-rose-50 text-rose-950 ring-1 ring-rose-500';
                    } else {
                      buttonStyle = 'border-neutral-200 bg-neutral-50 text-neutral-500 opacity-75';
                    }
                  }

                  return (
                    <button
                      key={`${currentQuestion.id}-${option.originalIndex}`}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectMcq(idx)}
                      className={`flex items-start gap-2.5 rounded-xl border p-3 text-start transition-all min-w-0 ${buttonStyle}`}
                    >
                      <span
                        dir="ltr"
                        className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-neutral-100 text-xs font-bold text-neutral-700"
                      >
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span dir="auto" className="text-sm sm:text-base font-medium break-words min-w-0">
                        {option.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 min-w-0">
                {([true, false] as const).map((boolVal) => {
                  const isPicked = selectedBool === boolVal;
                  const isRightChoice = currentQuestion.correctBool === boolVal;
                  let buttonStyle =
                    'border-neutral-200 bg-white text-neutral-800 hover:border-primary-400 hover:bg-primary-50/40';
                  if (isAnswered) {
                    if (isRightChoice) {
                      buttonStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-500';
                    } else if (isPicked) {
                      buttonStyle = 'border-rose-500 bg-rose-50 text-rose-950 ring-1 ring-rose-500';
                    } else {
                      buttonStyle = 'border-neutral-200 bg-neutral-50 text-neutral-500 opacity-75';
                    }
                  }

                  return (
                    <button
                      key={String(boolVal)}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectBool(boolVal)}
                      dir="auto"
                      className={`rounded-xl border px-4 py-3.5 text-center text-base font-bold transition-all break-words ${buttonStyle}`}
                    >
                      {boolVal ? t('trueLabel') : t('falseLabel')}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Biology Fun-Fact Explanation (aria-live polite) */}
            <div aria-live="polite" className="min-w-0">
              {isAnswered && (
                <div
                  className={`rounded-xl border p-4 space-y-2 min-w-0 ${
                    selectedMcqIdx === null && selectedBool === null
                      ? 'border-primary-200 bg-primary-50/60'
                      : isCurrentCorrect
                      ? 'border-emerald-200 bg-emerald-50/70'
                      : 'border-rose-200 bg-rose-50/70'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      dir="auto"
                      className={`text-sm font-bold ${
                        selectedMcqIdx === null && selectedBool === null
                          ? 'text-primary-900'
                          : isCurrentCorrect
                          ? 'text-emerald-800'
                          : 'text-rose-800'
                      }`}
                    >
                      {selectedMcqIdx === null && selectedBool === null
                        ? t('revealedStatus')
                        : isCurrentCorrect
                        ? t('correctStatus')
                        : t('incorrectStatus')}
                    </span>
                    <span dir="auto" className="text-xs font-semibold text-neutral-700 break-words">
                      {t('reviewCorrectAnswer')}: {getCorrectAnswerLabel(currentQuestion)}
                    </span>
                  </div>
                  <p dir="auto" className="text-sm leading-relaxed text-neutral-800 break-words">
                    <strong className="font-semibold text-neutral-900">{t('biologyFactLabel')}: </strong>
                    {currentQuestion.explanation}
                  </p>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-neutral-100">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="btn btn-primary text-sm"
                  dir="auto"
                >
                  {t('nextQuestionButton')}
                </button>
                {!isAnswered && (
                  <button
                    type="button"
                    onClick={handleRevealOnly}
                    className="rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
                    dir="auto"
                  >
                    {t('revealAnswerButton')}
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={handleResetSession}
                className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
                dir="auto"
              >
                {t('resetSessionButton')}
              </button>
            </div>
          </>
        ) : (
          <p dir="auto" className="text-sm text-neutral-500">
            {t('loadingDeck')}
          </p>
        )}
      </div>

      {/* 3. Session Stats & Wrong-Answer Review Card Exporter */}
      <div className="card p-4 sm:p-6 bg-white space-y-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900">
            {t('reviewPanelTitle')}
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyReview}
              className="rounded-lg border border-primary-200 bg-primary-50 px-3 py-1.5 text-xs sm:text-sm font-semibold text-primary-700 hover:bg-primary-100 transition-colors"
              dir="auto"
            >
              {copiedReview ? t('copiedLabel') : t('copyReviewButton')}
            </button>
            <button
              type="button"
              onClick={handleExportTxt}
              className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs sm:text-sm font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors"
              dir="auto"
            >
              {t('exportTxtButton')}
            </button>
          </div>
        </div>

        {/* Numeric Session Strip */}
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 min-w-0">
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 min-w-0">
            <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
              {t('statAnswered')}
            </dt>
            <dd dir="ltr" className="mt-1 text-lg font-bold text-neutral-900 tabular-nums">
              {answeredCount}
            </dd>
          </div>
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 min-w-0">
            <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
              {t('statAccuracy')}
            </dt>
            <dd dir="ltr" className="mt-1 text-lg font-bold text-emerald-700 tabular-nums">
              {accuracyPct}%
            </dd>
          </div>
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 min-w-0">
            <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
              {t('statStreak')}
            </dt>
            <dd dir="ltr" className="mt-1 text-lg font-bold text-primary-700 tabular-nums">
              {streak} ({bestStreak})
            </dd>
          </div>
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 min-w-0">
            <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
              {t('statMissed')}
            </dt>
            <dd dir="ltr" className="mt-1 text-lg font-bold text-rose-700 tabular-nums">
              {missedEntries.length}
            </dd>
          </div>
        </dl>

        {/* Missed Questions Review List */}
        {missedEntries.length === 0 ? (
          <p dir="auto" className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50/60 p-4 text-sm text-neutral-600">
            {t('reviewEmptyState')}
          </p>
        ) : (
          <ul className="space-y-2.5 min-w-0">
            {missedEntries.map((entry) => (
              <li
                key={entry.questionId}
                className="rounded-xl border border-rose-100 bg-rose-50/40 p-3.5 space-y-1.5 min-w-0"
              >
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span dir="auto" className="rounded bg-white px-2 py-0.5 font-semibold text-neutral-700 border border-neutral-200">
                    {t(`categories.${entry.category}`)}
                  </span>
                  <span dir="auto" className="rounded bg-white px-2 py-0.5 text-neutral-600 border border-neutral-200">
                    {t(`difficulties.${entry.difficulty}`)}
                  </span>
                </div>
                <p dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                  {entry.question}
                </p>
                <p dir="auto" className="text-xs text-rose-700 break-words">
                  {t('reviewYourAnswer')}: <span className="font-medium">{entry.chosenAnswer}</span>
                </p>
                <p dir="auto" className="text-xs text-emerald-800 break-words">
                  {t('reviewCorrectAnswer')}: <span className="font-semibold">{entry.correctAnswer}</span>
                </p>
                <p dir="auto" className="text-xs leading-relaxed text-neutral-700 break-words">
                  {entry.explanation}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
