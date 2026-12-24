'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, downloadText } from '@/utils/download';
import {
  DIFFICULTY_LEVELS,
  QUIZ_MODES,
  SCIENCE_DISCIPLINES,
  SOLO_LENGTHS,
  computeDisciplineStats,
  drawWithoutReplacementDeck,
  filterScienceQuestions,
  shuffleScienceOptions,
  type AnswerRecord,
  type DifficultyFilter,
  type DifficultyLevel,
  type QuizMode,
  type ScienceDiscipline,
  type ScienceTriviaQuestion,
  type ShuffledScienceOption,
  type SoloLength,
} from './scienceTriviaData';

interface MissedEntry {
  questionId: string;
  discipline: ScienceDiscipline;
  difficulty: DifficultyLevel;
  topicTag: string;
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

const DISCIPLINE_BADGE_STYLES: Record<ScienceDiscipline, string> = {
  physics: 'bg-sky-50 text-sky-800 border-sky-200',
  chemistry: 'bg-violet-50 text-violet-800 border-violet-200',
  biology: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  astronomy: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  earthScience: 'bg-amber-50 text-amber-800 border-amber-200',
};

const DISCIPLINE_BAR_STYLES: Record<ScienceDiscipline, string> = {
  physics: 'bg-sky-500',
  chemistry: 'bg-violet-500',
  biology: 'bg-emerald-500',
  astronomy: 'bg-indigo-500',
  earthScience: 'bg-amber-500',
};

export function ScienceTrivia() {
  const t = useTranslations('tools.scienceTrivia.ui');

  const [mode, setMode] = useState<QuizMode>('solo');
  const [soloLength, setSoloLength] = useState<SoloLength>(10);
  const [selectedDisciplines, setSelectedDisciplines] = useState<ScienceDiscipline[]>([
    ...SCIENCE_DISCIPLINES,
  ]);
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('all');

  const [deck, setDeck] = useState<ScienceTriviaQuestion[]>([]);
  const [deckIndex, setDeckIndex] = useState(0);
  const [options, setOptions] = useState<ShuffledScienceOption[]>([]);

  const [selectedOptionIdx, setSelectedOptionIdx] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [roundFinished, setRoundFinished] = useState(false);
  const [reshuffledNotice, setReshuffledNotice] = useState(false);

  const [answerRecords, setAnswerRecords] = useState<AnswerRecord[]>([]);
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

  const [copiedNotes, setCopiedNotes] = useState(false);
  const copyTimerRef = useRef<number>();

  const filteredPool = useMemo(
    () =>
      filterScienceQuestions({
        disciplines: selectedDisciplines,
        difficulty,
      }),
    [selectedDisciplines, difficulty]
  );

  const startFreshSession = useCallback(
    (pool: readonly ScienceTriviaQuestion[], nextMode: QuizMode, nextSoloLength: SoloLength) => {
      const nextDeck = drawWithoutReplacementDeck(
        pool,
        nextMode === 'solo' ? nextSoloLength : undefined
      );
      setDeck(nextDeck);
      setDeckIndex(0);
      setOptions(nextDeck.length > 0 ? shuffleScienceOptions(nextDeck[0]) : []);
      setSelectedOptionIdx(null);
      setRevealed(false);
      setRoundFinished(false);
      setReshuffledNotice(false);
      setPointAwardedThisRound(false);
      setAnswerRecords([]);
      setStreak(0);
      setBestStreak(0);
      setMissedEntries([]);
    },
    []
  );

  useEffect(() => {
    startFreshSession(filteredPool, mode, soloLength);
  }, [filteredPool, mode, soloLength, startFreshSession]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== undefined) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const currentQuestion = deck[deckIndex] ?? null;
  const isAnswered = revealed || selectedOptionIdx !== null;
  const isCurrentCorrect =
    selectedOptionIdx !== null && Boolean(options[selectedOptionIdx]?.isCorrect);

  const answeredCount = answerRecords.length;
  const correctCount = useMemo(
    () => answerRecords.filter((r) => r.correct).length,
    [answerRecords]
  );
  const accuracyPercent =
    answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  const disciplineStats = useMemo(
    () => computeDisciplineStats(answerRecords),
    [answerRecords]
  );

  const allDisciplinesSelected = selectedDisciplines.length === SCIENCE_DISCIPLINES.length;

  const toggleDiscipline = (discipline: ScienceDiscipline) => {
    setSelectedDisciplines((prev) => {
      if (prev.length === SCIENCE_DISCIPLINES.length) {
        return [discipline];
      }
      if (prev.includes(discipline)) {
        const remaining = prev.filter((item) => item !== discipline);
        return remaining.length === 0 ? [...SCIENCE_DISCIPLINES] : remaining;
      }
      return [...prev, discipline];
    });
  };

  const selectAllDisciplines = () => {
    setSelectedDisciplines([...SCIENCE_DISCIPLINES]);
  };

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

  const handleSelectOption = (idx: number) => {
    if (!currentQuestion || isAnswered) return;
    const chosen = options[idx];
    if (!chosen) return;
    const correctOption = options.find((opt) => opt.isCorrect);

    setSelectedOptionIdx(idx);
    setRevealed(true);
    setReshuffledNotice(false);

    setAnswerRecords((prev) => [
      ...prev,
      {
        questionId: currentQuestion.id,
        discipline: currentQuestion.discipline,
        difficulty: currentQuestion.difficulty,
        correct: chosen.isCorrect,
      },
    ]);

    if (chosen.isCorrect) {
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
        if (prev.some((entry) => entry.questionId === currentQuestion.id)) return prev;
        return [
          {
            questionId: currentQuestion.id,
            discipline: currentQuestion.discipline,
            difficulty: currentQuestion.difficulty,
            topicTag: currentQuestion.topicTag,
            question: currentQuestion.question,
            chosenAnswer: chosen.label,
            correctAnswer: correctOption?.label ?? '',
            explanation: currentQuestion.explanation,
          },
          ...prev,
        ];
      });
    }
  };

  const handleRevealFactCard = () => {
    if (!currentQuestion || isAnswered) return;
    setRevealed(true);
  };

  const handleNextQuestion = () => {
    if (deck.length === 0) return;

    if (mode === 'solo' && deckIndex + 1 >= deck.length) {
      setRoundFinished(true);
      return;
    }

    if (deckIndex + 1 < deck.length) {
      const nextIdx = deckIndex + 1;
      setDeckIndex(nextIdx);
      setOptions(shuffleScienceOptions(deck[nextIdx]));
      setSelectedOptionIdx(null);
      setRevealed(false);
      setPointAwardedThisRound(false);
      setReshuffledNotice(false);
      if (mode === 'team') {
        setActiveTeamIndex((prev) => (prev + 1) % teams.length);
      }
      return;
    }

    // Team mode exhausted deck -> reshuffle without replacement
    const nextDeck = drawWithoutReplacementDeck(filteredPool);
    setDeck(nextDeck);
    setDeckIndex(0);
    setOptions(nextDeck.length > 0 ? shuffleScienceOptions(nextDeck[0]) : []);
    setSelectedOptionIdx(null);
    setRevealed(false);
    setPointAwardedThisRound(false);
    setReshuffledNotice(true);
    if (mode === 'team') {
      setActiveTeamIndex((prev) => (prev + 1) % teams.length);
    }
  };

  const handleResetAll = () => {
    startFreshSession(filteredPool, mode, soloLength);
    if (mode === 'team') {
      setTeams((prev) => prev.map((team) => ({ ...team, score: 0 })));
      setActiveTeamIndex(0);
    }
  };

  const buildReviewNotesText = () => {
    const lines: string[] = [
      t('exportTitle'),
      t('exportSummary', {
        answered: answeredCount,
        correct: correctCount,
        percent: accuracyPercent,
        missed: missedEntries.length,
      }),
      '',
      t('exportBreakdownHeading'),
    ];

    disciplineStats.forEach((stat) => {
      const name = t(`disciplines.${stat.discipline}`);
      if (stat.answered === 0) {
        lines.push(`- ${name}: 0/0 (-)`);
      } else {
        lines.push(`- ${name}: ${stat.correct}/${stat.answered} (${stat.percent}%)`);
      }
    });

    if (mode === 'team') {
      lines.push('', t('exportTeamHeading'));
      teams.forEach((team) => {
        lines.push(`- ${getTeamDisplayName(team)}: ${team.score}`);
      });
    }

    lines.push('', t('exportMissedHeading'));
    if (missedEntries.length === 0) {
      lines.push(t('exportNoMissed'));
    } else {
      missedEntries.forEach((entry, index) => {
        lines.push(
          `${index + 1}. [${t(`disciplines.${entry.discipline}`)} · ${t(`difficulties.${entry.difficulty}`)} · ${entry.topicTag}]`,
          `Q: ${entry.question}`,
          `${t('reviewYourAnswer')}: ${entry.chosenAnswer}`,
          `${t('reviewCorrectAnswer')}: ${entry.correctAnswer}`,
          `${t('reviewExplanation')}: ${entry.explanation}`,
          ''
        );
      });
    }

    return lines.join('\n').trim();
  };

  const handleCopyNotes = async () => {
    const ok = await copyText(buildReviewNotesText());
    if (ok) {
      setCopiedNotes(true);
      if (copyTimerRef.current !== undefined) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopiedNotes(false), 2000);
    }
  };

  const handleExportTxt = () => {
    downloadText('science-trivia-review-notes.txt', buildReviewNotesText());
  };

  const isLastSoloQuestion = mode === 'solo' && deck.length > 0 && deckIndex + 1 >= deck.length;
  const activeTeam = teams[activeTeamIndex] ?? teams[0];

  return (
    <div className="space-y-6 min-w-0">
      {/* 1. Control Panel: Mode, Round Length, 5 Discipline Tags, 3 Difficulty Tiers */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
        {/* Quiz Mode + Pool Counter */}
        <div className="space-y-2.5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <span dir="auto" className="text-sm font-semibold text-neutral-800 break-words">
              {t('modeLabel')}
            </span>
            <span
              dir="auto"
              className="inline-flex items-center rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-medium text-primary-700 border border-primary-200 tabular-nums"
            >
              {t('poolCount', { count: filteredPool.length })}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 min-w-0">
            {QUIZ_MODES.map((m) => {
              const active = mode === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  aria-pressed={active}
                  dir="auto"
                  className={`rounded-xl border px-3.5 py-2.5 text-sm font-semibold text-start transition-colors break-words ${
                    active
                      ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                      : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  {t(`modes.${m}`)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Solo Round Length (10 or 20 questions) */}
        {mode === 'solo' && (
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span dir="auto" className="text-xs font-semibold text-neutral-600 break-words">
              {t('roundLengthLabel')}
            </span>
            {SOLO_LENGTHS.map((len) => {
              const active = soloLength === len;
              return (
                <button
                  key={len}
                  type="button"
                  onClick={() => setSoloLength(len)}
                  aria-pressed={active}
                  dir="auto"
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-primary-600 bg-primary-50 text-primary-700'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  {t('roundLengthOption', { count: len })}
                </button>
              );
            })}
            {filteredPool.length > 0 && filteredPool.length < soloLength && (
              <span dir="auto" className="text-xs text-amber-700 break-words">
                {t('cappedPoolHint', { count: filteredPool.length })}
              </span>
            )}
          </div>
        )}

        {/* 5 Science Discipline Filter Tags (Multi-Select) */}
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span dir="auto" className="text-xs font-semibold text-neutral-600 break-words">
              {t('disciplineLabel')}
            </span>
            <span dir="auto" className="text-xs text-neutral-500 break-words">
              {t('multiSelectHint')}
            </span>
          </div>
          <div className="flex flex-wrap gap-2 min-w-0">
            <button
              type="button"
              onClick={selectAllDisciplines}
              aria-pressed={allDisciplinesSelected}
              dir="auto"
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors break-words ${
                allDisciplinesSelected
                  ? 'border-primary-600 bg-primary-600 text-white'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
              }`}
            >
              {t('disciplines.all')}
            </button>
            {SCIENCE_DISCIPLINES.map((disc) => {
              const active = !allDisciplinesSelected && selectedDisciplines.includes(disc);
              return (
                <button
                  key={disc}
                  type="button"
                  onClick={() => toggleDiscipline(disc)}
                  aria-pressed={selectedDisciplines.includes(disc)}
                  dir="auto"
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors break-words ${
                    active
                      ? 'border-primary-600 bg-primary-50 text-primary-800'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  {t(`disciplines.${disc}`)}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3 Difficulty Tiers */}
        <div className="space-y-2 min-w-0">
          <span dir="auto" className="block text-xs font-semibold text-neutral-600 break-words">
            {t('difficultyLabel')}
          </span>
          <div className="flex flex-wrap gap-2 min-w-0">
            {(['all', ...DIFFICULTY_LEVELS] as const).map((tier) => {
              const active = difficulty === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setDifficulty(tier)}
                  aria-pressed={active}
                  dir="auto"
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors break-words ${
                    active
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  {t(`difficulties.${tier}`)}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Classroom Team Buzzer Scoreboard (Team Mode Only) */}
      {mode === 'team' && (
        <div className="card p-4 sm:p-6 bg-white space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
            <h2 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
              {t('teamScoreboardTitle')}
            </h2>
            <div className="flex flex-wrap items-center gap-1.5">
              <span dir="auto" className="text-xs font-medium text-neutral-600">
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
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  {count}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 min-w-0">
            {teams.map((team, idx) => {
              const isActive = idx === activeTeamIndex;
              return (
                <div
                  key={team.id}
                  className={`rounded-xl border p-3 space-y-2.5 min-w-0 transition-colors ${
                    isActive
                      ? 'border-primary-500 bg-primary-50/50 ring-1 ring-primary-300'
                      : 'border-neutral-200 bg-neutral-50/60'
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
                      className="min-w-0 flex-1 rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-sm font-semibold text-neutral-900 focus:border-primary-500 focus:outline-none"
                    />
                    <span
                      dir="ltr"
                      className="shrink-0 rounded-lg bg-white border border-neutral-200 px-2.5 py-1 text-base font-bold text-primary-700 tabular-nums"
                    >
                      {team.score}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTeamIndex(idx)}
                      dir="auto"
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                        isActive
                          ? 'bg-primary-600 text-white'
                          : 'bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      {isActive ? t('activeBuzzerBadge') : t('selectBuzzerButton')}
                    </button>

                    <div className="flex items-center gap-1" dir="ltr">
                      <button
                        type="button"
                        onClick={() => adjustTeamScore(idx, -1)}
                        aria-label="-1"
                        className="h-7 w-8 rounded-md border border-neutral-200 bg-white text-xs font-bold text-neutral-700 hover:bg-neutral-100"
                      >
                        -1
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustTeamScore(idx, 1)}
                        aria-label="+1"
                        className="h-7 w-8 rounded-md border border-emerald-200 bg-emerald-50 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                      >
                        +1
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {activeTeam && (
            <div
              dir="auto"
              className="rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-2 text-xs sm:text-sm font-medium text-primary-900 break-words"
            >
              {t('activeBuzzerBanner', { team: getTeamDisplayName(activeTeam) })}
            </div>
          )}
        </div>
      )}

      {/* 3. Main Quiz Arena / End-of-Round Summary */}
      <div
        aria-live="polite"
        className="card p-4 sm:p-6 bg-white space-y-5 min-w-0"
      >
        {roundFinished ? (
          <div className="space-y-4 text-center py-4 min-w-0">
            <span
              dir="auto"
              className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800"
            >
              {t('roundCompleteBadge')}
            </span>
            <h2 dir="auto" className="text-xl sm:text-2xl font-bold text-neutral-900 break-words">
              {t('roundCompleteTitle', {
                correct: correctCount,
                total: deck.length,
                percent: accuracyPercent,
              })}
            </h2>
            <p dir="auto" className="text-sm text-neutral-600 max-w-xl mx-auto break-words">
              {t('roundCompleteSubtitle')}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleResetAll}
                className="btn-primary text-sm"
              >
                {t('playAgainButton')}
              </button>
              <button
                type="button"
                onClick={handleCopyNotes}
                className="btn-secondary text-sm"
              >
                {copiedNotes ? t('copiedLabel') : t('copyNotesButton')}
              </button>
              <button
                type="button"
                onClick={handleExportTxt}
                className="btn-secondary text-sm"
              >
                {t('exportTxtButton')}
              </button>
            </div>
          </div>
        ) : currentQuestion ? (
          <>
            {/* Question Header & Progress */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                <span
                  dir="auto"
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${DISCIPLINE_BADGE_STYLES[currentQuestion.discipline]}`}
                >
                  {t(`disciplines.${currentQuestion.discipline}`)}
                </span>
                <span
                  dir="auto"
                  className="inline-flex items-center rounded-full border border-neutral-200 bg-neutral-100 px-2.5 py-0.5 text-xs font-semibold text-neutral-700"
                >
                  {t(`difficulties.${currentQuestion.difficulty}`)}
                </span>
                <span
                  dir="auto"
                  className="inline-flex items-center rounded-full border border-neutral-200 bg-white px-2.5 py-0.5 text-xs font-medium text-neutral-600"
                >
                  {currentQuestion.topicTag}
                </span>
              </div>

              <span
                dir="ltr"
                className="text-xs sm:text-sm font-bold text-neutral-500 tabular-nums shrink-0"
              >
                {t('questionProgress', {
                  current: deckIndex + 1,
                  total: deck.length,
                })}
              </span>
            </div>

            {reshuffledNotice && (
              <div
                dir="auto"
                className="rounded-lg border border-primary-200 bg-primary-50 px-3 py-2 text-xs font-medium text-primary-800 break-words"
              >
                {t('deckReshuffledNotice')}
              </div>
            )}

            {/* Question Prompt */}
            <p
              dir="auto"
              className="text-base sm:text-lg font-semibold leading-relaxed text-neutral-900 break-words"
            >
              {currentQuestion.question}
            </p>

            {/* 4 Shuffled Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
              {options.map((option, idx) => {
                const isSelected = selectedOptionIdx === idx;
                let stateClass =
                  'border-neutral-200 bg-white text-neutral-800 hover:border-primary-400 hover:bg-primary-50/40';

                if (isAnswered) {
                  if (option.isCorrect) {
                    stateClass = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                  } else if (isSelected && !option.isCorrect) {
                    stateClass = 'border-rose-400 bg-rose-50 text-rose-950';
                  } else {
                    stateClass = 'border-neutral-200 bg-neutral-50/70 text-neutral-500';
                  }
                }

                return (
                  <button
                    key={`${currentQuestion.id}-${option.originalIndex}`}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(idx)}
                    className={`flex items-start gap-2.5 rounded-xl border p-3 text-start transition-colors min-w-0 ${stateClass}`}
                  >
                    <span
                      dir="ltr"
                      className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/20 bg-white/80 text-xs font-bold"
                    >
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span dir="auto" className="text-sm font-medium leading-snug break-words min-w-0">
                      {option.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Science Fact Explanation Card */}
            {isAnswered && (
              <div
                className={`rounded-xl border p-4 space-y-2 min-w-0 ${
                  selectedOptionIdx === null
                    ? 'border-sky-200 bg-sky-50/70'
                    : isCurrentCorrect
                      ? 'border-emerald-200 bg-emerald-50/70'
                      : 'border-rose-200 bg-rose-50/70'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    dir="auto"
                    className={`text-sm font-bold ${
                      selectedOptionIdx === null
                        ? 'text-sky-900'
                        : isCurrentCorrect
                          ? 'text-emerald-800'
                          : 'text-rose-800'
                    }`}
                  >
                    {selectedOptionIdx === null
                      ? t('factRevealedStatus')
                      : isCurrentCorrect
                        ? t('correctStatus')
                        : t('incorrectStatus')}
                  </span>
                  <span
                    dir="auto"
                    className="text-xs font-semibold uppercase tracking-wide text-neutral-600"
                  >
                    {t('factCardLabel')}
                  </span>
                </div>
                <p
                  dir="auto"
                  className="text-sm leading-relaxed text-neutral-800 break-words"
                >
                  {currentQuestion.explanation}
                </p>
              </div>
            )}

            {/* Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {!isAnswered ? (
                  <button
                    type="button"
                    onClick={handleRevealFactCard}
                    className="btn-secondary text-sm"
                  >
                    {t('revealFactButton')}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="btn-primary text-sm"
                  >
                    {isLastSoloQuestion ? t('finishRoundButton') : t('nextQuestionButton')}
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleResetAll}
                className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-neutral-600 hover:bg-neutral-50 transition-colors"
              >
                {t('resetSessionButton')}
              </button>
            </div>
          </>
        ) : (
          <p dir="auto" className="text-sm text-neutral-500 text-center py-6">
            {t('loadingDeck')}
          </p>
        )}
      </div>

      {/* 4. 5-Discipline Accuracy Distribution & Missed Questions Study Panel */}
      <div className="card p-4 sm:p-6 bg-white space-y-6 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
          <h2 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
            {t('analyticsPanelTitle')}
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyNotes}
              className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors"
            >
              {copiedNotes ? t('copiedLabel') : t('copyNotesButton')}
            </button>
            <button
              type="button"
              onClick={handleExportTxt}
              className="rounded-lg border border-primary-200 bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-100 transition-colors"
            >
              {t('exportTxtButton')}
            </button>
          </div>
        </div>

        {/* Summary Stat Strip */}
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
            <dd dir="ltr" className="mt-1 text-lg font-bold text-primary-700 tabular-nums">
              {accuracyPercent}%
            </dd>
          </div>
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 min-w-0">
            <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
              {t('statStreak')}
            </dt>
            <dd dir="ltr" className="mt-1 text-lg font-bold text-emerald-700 tabular-nums">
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

        {/* 5-Discipline Accuracy Distribution */}
        <div className="space-y-3 min-w-0">
          <h3 dir="auto" className="text-sm font-bold text-neutral-800 break-words">
            {t('disciplineBreakdownTitle')}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 min-w-0">
            {disciplineStats.map((stat) => (
              <div
                key={stat.discipline}
                className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 space-y-2 min-w-0"
              >
                <div className="flex items-center justify-between gap-1.5 min-w-0">
                  <span
                    dir="auto"
                    className="text-xs font-semibold text-neutral-800 truncate"
                  >
                    {t(`disciplines.${stat.discipline}`)}
                  </span>
                  <span
                    dir="ltr"
                    className="text-xs font-bold text-neutral-700 tabular-nums shrink-0"
                  >
                    {stat.percent !== null ? `${stat.percent}%` : '—'}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-200">
                  <div
                    className={`h-full rounded-full transition-all ${DISCIPLINE_BAR_STYLES[stat.discipline]}`}
                    style={{ width: `${stat.percent ?? 0}%` }}
                  />
                </div>
                <p dir="ltr" className="text-[11px] font-medium text-neutral-500 tabular-nums">
                  {stat.correct} / {stat.answered}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Missed Questions Review List */}
        <div className="space-y-3 min-w-0">
          <h3 dir="auto" className="text-sm font-bold text-neutral-800 break-words">
            {t('missedListTitle')}
          </h3>
          {missedEntries.length === 0 ? (
            <p
              dir="auto"
              className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50/60 p-4 text-sm text-neutral-500 break-words"
            >
              {t('reviewEmptyState')}
            </p>
          ) : (
            <ul className="space-y-3 min-w-0">
              {missedEntries.map((entry) => (
                <li
                  key={entry.questionId}
                  className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-3.5 space-y-2 min-w-0"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      dir="auto"
                      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${DISCIPLINE_BADGE_STYLES[entry.discipline]}`}
                    >
                      {t(`disciplines.${entry.discipline}`)}
                    </span>
                    <span
                      dir="auto"
                      className="inline-flex items-center rounded-full border border-neutral-200 bg-white px-2 py-0.5 text-[11px] font-medium text-neutral-600"
                    >
                      {t(`difficulties.${entry.difficulty}`)}
                    </span>
                    <span dir="auto" className="text-[11px] text-neutral-500">
                      {entry.topicTag}
                    </span>
                  </div>
                  <p dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                    {entry.question}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                    <p dir="auto" className="text-rose-700 break-words">
                      <span className="font-semibold">{t('reviewYourAnswer')}:</span>{' '}
                      {entry.chosenAnswer}
                    </p>
                    <p dir="auto" className="text-emerald-700 break-words">
                      <span className="font-semibold">{t('reviewCorrectAnswer')}:</span>{' '}
                      {entry.correctAnswer}
                    </p>
                  </div>
                  <p dir="auto" className="text-xs leading-relaxed text-neutral-600 break-words">
                    <span className="font-semibold text-neutral-700">
                      {t('reviewExplanation')}:
                    </span>{' '}
                    {entry.explanation}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
