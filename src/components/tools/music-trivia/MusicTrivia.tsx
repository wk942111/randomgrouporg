'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { shuffle } from '@/utils/random';
import { copyText } from '@/utils/download';
import {
  MUSIC_DIFFICULTIES,
  MUSIC_ERAS,
  MUSIC_TOPICS,
  MUSIC_TRIVIA_BANK,
  type MusicDifficulty,
  type MusicEra,
  type MusicTopic,
  type MusicTriviaQuestion,
} from '@/utils/musicTriviaData';

type GameMode = 'solo' | 'party';
type DifficultyFilter = 'all' | MusicDifficulty;
type Stage = 'setup' | 'playing' | 'summary';

interface ShuffledOption {
  text: string;
  isCorrect: boolean;
}

interface ActiveQuestion {
  item: MusicTriviaQuestion;
  options: ShuffledOption[];
}

interface SoloAnswerRecord {
  question: MusicTriviaQuestion;
  chosenText: string;
  correctText: string;
  isCorrect: boolean;
}

interface Team {
  id: number;
  name: string;
  score: number;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const ROUND_SIZES = [5, 10, 15, 20] as const;
const TEAM_COUNTS = [2, 3, 4, 5, 6] as const;

export function MusicTrivia() {
  const t = useTranslations('tools.musicTrivia.ui');

  const [mode, setMode] = useState<GameMode>('solo');
  const [selectedTopics, setSelectedTopics] = useState<MusicTopic[]>([...MUSIC_TOPICS]);
  const [selectedEras, setSelectedEras] = useState<MusicEra[]>([...MUSIC_ERAS]);
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('all');
  const [roundSize, setRoundSize] = useState<number>(10);

  // Party host team state (2–6 teams)
  const [teamCount, setTeamCount] = useState<number>(3);
  const [teams, setTeams] = useState<Team[]>(() =>
    Array.from({ length: 6 }, (_, idx) => ({
      id: idx + 1,
      name: '',
      score: 0,
    }))
  );

  // Active game state
  const [stage, setStage] = useState<Stage>('setup');
  const [queue, setQueue] = useState<ActiveQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  // Solo state
  const [pickedOptionIdx, setPickedOptionIdx] = useState<number | null>(null);
  const [soloRecords, setSoloRecords] = useState<SoloAnswerRecord[]>([]);
  const [currentStreak, setCurrentStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);

  // Party host state
  const [showHostChoices, setShowHostChoices] = useState<boolean>(true);
  const [hostRevealed, setHostRevealed] = useState<boolean>(false);
  const [awardedTeamId, setAwardedTeamId] = useState<number | null>(null);

  // Summary UI state
  const [showReview, setShowReview] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const activeTeams = useMemo(() => teams.slice(0, teamCount), [teams, teamCount]);

  const filteredPool = useMemo(() => {
    return MUSIC_TRIVIA_BANK.filter((q) => {
      const topicOk = selectedTopics.includes(q.topic);
      const eraOk = selectedEras.includes(q.era);
      const diffOk = difficulty === 'all' || q.difficulty === difficulty;
      return topicOk && eraOk && diffOk;
    });
  }, [selectedTopics, selectedEras, difficulty]);

  const effectiveRoundSize = Math.min(roundSize, filteredPool.length);

  const getTeamDisplayName = (team: Team) => {
    const trimmed = team.name.trim();
    return trimmed.length > 0 ? trimmed : t('defaultTeamName', { number: team.id });
  };

  const toggleTopic = (topic: MusicTopic) => {
    setSelectedTopics((prev) => {
      if (prev.includes(topic)) {
        return prev.length === 1 ? prev : prev.filter((item) => item !== topic);
      }
      return [...prev, topic];
    });
  };

  const toggleEra = (era: MusicEra) => {
    setSelectedEras((prev) => {
      if (prev.includes(era)) {
        return prev.length === 1 ? prev : prev.filter((item) => item !== era);
      }
      return [...prev, era];
    });
  };

  const selectAllTopics = () => setSelectedTopics([...MUSIC_TOPICS]);
  const selectAllEras = () => setSelectedEras([...MUSIC_ERAS]);

  const updateTeamName = (id: number, name: string) => {
    setTeams((prev) => prev.map((team) => (team.id === id ? { ...team, name } : team)));
  };

  const adjustTeamScore = (id: number, delta: number) => {
    setTeams((prev) =>
      prev.map((team) =>
        team.id === id ? { ...team, score: Math.max(0, team.score + delta) } : team
      )
    );
    if (delta > 0) {
      setAwardedTeamId(id);
    }
  };

  const resetTeamScores = () => {
    setTeams((prev) => prev.map((team) => ({ ...team, score: 0 })));
    setAwardedTeamId(null);
  };

  const startRound = (keepScores = false) => {
    if (filteredPool.length === 0) return;

    const picked = shuffle(filteredPool).slice(0, Math.min(roundSize, filteredPool.length));
    const prepared: ActiveQuestion[] = picked.map((item) => {
      const tagged: ShuffledOption[] = item.options.map((text, idx) => ({
        text,
        isCorrect: idx === item.answerIndex,
      }));
      return {
        item,
        options: shuffle(tagged),
      };
    });

    setQueue(prepared);
    setCurrentIndex(0);
    setPickedOptionIdx(null);
    setSoloRecords([]);
    setCurrentStreak(0);
    setBestStreak(0);
    setHostRevealed(false);
    setAwardedTeamId(null);
    setShowReview(false);
    setCopied(false);

    if (mode === 'party' && !keepScores) {
      resetTeamScores();
    }

    setStage('playing');
  };

  const handleSoloPick = (optIdx: number) => {
    if (pickedOptionIdx !== null || !queue[currentIndex]) return;
    const current = queue[currentIndex];
    const chosen = current.options[optIdx];
    const correctOpt = current.options.find((o) => o.isCorrect);

    setPickedOptionIdx(optIdx);
    const isCorrect = Boolean(chosen?.isCorrect);

    setSoloRecords((prev) => [
      ...prev,
      {
        question: current.item,
        chosenText: chosen?.text ?? '',
        correctText: correctOpt?.text ?? current.item.options[current.item.answerIndex],
        isCorrect,
      },
    ]);

    if (isCorrect) {
      setCurrentStreak((prev) => {
        const next = prev + 1;
        setBestStreak((best) => Math.max(best, next));
        return next;
      });
    } else {
      setCurrentStreak(0);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 >= queue.length) {
      setStage('summary');
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    setPickedOptionIdx(null);
    setHostRevealed(false);
    setAwardedTeamId(null);
  };

  const soloCorrectCount = useMemo(
    () => soloRecords.filter((rec) => rec.isCorrect).length,
    [soloRecords]
  );

  const soloAccuracy = useMemo(() => {
    if (queue.length === 0) return 0;
    return Math.round((soloCorrectCount / queue.length) * 100);
  }, [soloCorrectCount, queue.length]);

  const sortedTeams = useMemo(() => {
    return [...activeTeams].sort((a, b) => b.score - a.score || a.id - b.id);
  }, [activeTeams]);

  const handleCopyScorecard = async () => {
    let text = '';
    if (mode === 'solo') {
      const topicSummary = MUSIC_TOPICS.map((topic) => {
        const items = soloRecords.filter((r) => r.question.topic === topic);
        if (items.length === 0) return null;
        const ok = items.filter((r) => r.isCorrect).length;
        return `- ${t(`topics.${topic}`)}: ${ok}/${items.length}`;
      })
        .filter((line): line is string => Boolean(line))
        .join('\n');

      text = [
        t('shareSoloHeader'),
        t('shareSoloScore', {
          score: soloCorrectCount,
          total: queue.length,
          accuracy: soloAccuracy,
          streak: bestStreak,
        }),
        topicSummary,
      ]
        .filter(Boolean)
        .join('\n');
    } else {
      const standings = sortedTeams
        .map((team, idx) => `#${idx + 1} ${getTeamDisplayName(team)}: ${team.score}`)
        .join('\n');
      text = [
        t('sharePartyHeader'),
        t('sharePartyMeta', { count: queue.length }),
        standings,
      ].join('\n');
    }

    const ok = await copyText(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const currentQ = queue[currentIndex];
  const progressPct =
    queue.length > 0 ? Math.round(((currentIndex + 1) / queue.length) * 100) : 0;

  return (
    <div className="space-y-5 min-w-0">
      {/* Mode Switcher */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
        <button
          type="button"
          onClick={() => {
            setMode('solo');
            setStage('setup');
          }}
          aria-pressed={mode === 'solo'}
          className={`rounded-xl border p-3.5 text-start transition-all min-w-0 ${
            mode === 'solo'
              ? 'border-primary-500 bg-primary-50/70 ring-1 ring-primary-500'
              : 'border-neutral-200 bg-white hover:border-neutral-300'
          }`}
        >
          <div dir="auto" className="font-semibold text-sm sm:text-base text-neutral-900 break-words">
            {t('modeSoloTitle')}
          </div>
          <p dir="auto" className="mt-1 text-xs text-neutral-600 break-words">
            {t('modeSoloDesc')}
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setMode('party');
            setStage('setup');
          }}
          aria-pressed={mode === 'party'}
          className={`rounded-xl border p-3.5 text-start transition-all min-w-0 ${
            mode === 'party'
              ? 'border-primary-500 bg-primary-50/70 ring-1 ring-primary-500'
              : 'border-neutral-200 bg-white hover:border-neutral-300'
          }`}
        >
          <div dir="auto" className="font-semibold text-sm sm:text-base text-neutral-900 break-words">
            {t('modePartyTitle')}
          </div>
          <p dir="auto" className="mt-1 text-xs text-neutral-600 break-words">
            {t('modePartyDesc')}
          </p>
        </button>
      </div>

      {/* SETUP STAGE */}
      {stage === 'setup' && (
        <div className="space-y-5 min-w-0">
          {/* Topics Multi-select */}
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="auto" className="text-sm font-semibold text-neutral-800">
                {t('topicsLabel')}
              </span>
              <button
                type="button"
                onClick={selectAllTopics}
                className="text-xs font-medium text-primary-600 hover:text-primary-700"
              >
                {t('selectAllButton')}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {MUSIC_TOPICS.map((topic) => {
                const active = selectedTopics.includes(topic);
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => toggleTopic(topic)}
                    aria-pressed={active}
                    className={`rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors break-words ${
                      active
                        ? 'border-primary-500 bg-primary-600 text-white'
                        : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    {t(`topics.${topic}`)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Eras Multi-select */}
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="auto" className="text-sm font-semibold text-neutral-800">
                {t('erasLabel')}
              </span>
              <button
                type="button"
                onClick={selectAllEras}
                className="text-xs font-medium text-primary-600 hover:text-primary-700"
              >
                {t('selectAllButton')}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {MUSIC_ERAS.map((era) => {
                const active = selectedEras.includes(era);
                return (
                  <button
                    key={era}
                    type="button"
                    onClick={() => toggleEra(era)}
                    aria-pressed={active}
                    className={`rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                      active
                        ? 'border-primary-500 bg-primary-600 text-white'
                        : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    <span dir={era === 'timeless' ? 'auto' : 'ltr'}>{t(`eras.${era}`)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difficulty & Round Length */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
            <div className="space-y-2 min-w-0">
              <span dir="auto" className="block text-sm font-semibold text-neutral-800">
                {t('difficultyLabel')}
              </span>
              <div className="flex flex-wrap gap-2">
                {(['all', ...MUSIC_DIFFICULTIES] as const).map((level) => {
                  const active = difficulty === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setDifficulty(level)}
                      aria-pressed={active}
                      className={`rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                        active
                          ? 'border-primary-500 bg-primary-50 text-primary-800 ring-1 ring-primary-500'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                      }`}
                    >
                      {t(`difficulties.${level}`)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 min-w-0">
              <span dir="auto" className="block text-sm font-semibold text-neutral-800">
                {t('roundLengthLabel')}
              </span>
              <div className="flex flex-wrap gap-2">
                {ROUND_SIZES.map((size) => {
                  const active = roundSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setRoundSize(size)}
                      aria-pressed={active}
                      className={`rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-medium tabular-nums transition-colors ${
                        active
                          ? 'border-primary-500 bg-primary-50 text-primary-800 ring-1 ring-primary-500'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                      }`}
                    >
                      <span dir="ltr">{size}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Party Host Teams Config */}
          {mode === 'party' && (
            <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 space-y-3 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span dir="auto" className="text-sm font-semibold text-neutral-900">
                  {t('partyTeamsHeading')}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span dir="auto" className="text-xs text-neutral-600">
                    {t('teamCountLabel')}
                  </span>
                  {TEAM_COUNTS.map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setTeamCount(cnt)}
                      aria-pressed={teamCount === cnt}
                      className={`h-7 w-7 rounded-md border text-xs font-semibold tabular-nums transition-colors ${
                        teamCount === cnt
                          ? 'border-primary-500 bg-primary-600 text-white'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      <span dir="ltr">{cnt}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 min-w-0">
                {activeTeams.map((team) => (
                  <label key={team.id} className="block min-w-0">
                    <span className="sr-only">
                      {t('defaultTeamName', { number: team.id })}
                    </span>
                    <input
                      type="text"
                      value={team.name}
                      onChange={(e) => updateTeamName(team.id, e.target.value)}
                      placeholder={t('defaultTeamName', { number: team.id })}
                      maxLength={32}
                      dir="auto"
                      className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Pool Status & Start Action */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 min-w-0">
            <div dir="auto" className="text-sm text-neutral-700 break-words">
              {filteredPool.length > 0 ? (
                <span>
                  {t('poolSummary', {
                    matching: filteredPool.length,
                    total: MUSIC_TRIVIA_BANK.length,
                    round: effectiveRoundSize,
                  })}
                </span>
              ) : (
                <span className="font-medium text-rose-600">{t('emptyPoolError')}</span>
              )}
            </div>

            <button
              type="button"
              disabled={filteredPool.length === 0}
              onClick={() => startRound(false)}
              className="btn-primary w-full sm:w-auto justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {t('startButton')}
            </button>
          </div>
        </div>
      )}

      {/* PLAYING STAGE */}
      {stage === 'playing' && currentQ && (
        <div aria-live="polite" className="space-y-4 min-w-0">
          {/* Progress Header */}
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span
                  dir="ltr"
                  className="rounded-full bg-primary-50 px-2.5 py-0.5 font-semibold text-primary-700 tabular-nums"
                >
                  {currentIndex + 1} / {queue.length}
                </span>
                <span
                  dir="auto"
                  className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 font-medium text-neutral-700"
                >
                  {t(`topics.${currentQ.item.topic}`)}
                </span>
                <span
                  dir="ltr"
                  className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 font-medium text-neutral-700 tabular-nums"
                >
                  {currentQ.item.yearLabel}
                </span>
                <span
                  dir="auto"
                  className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-medium text-amber-800"
                >
                  {t(`difficulties.${currentQ.item.difficulty}`)}
                </span>
              </div>

              {mode === 'solo' && (
                <div className="flex items-center gap-3 text-xs sm:text-sm font-semibold tabular-nums">
                  <span className="text-emerald-700">
                    {t('scoreBadge', { score: soloCorrectCount })}
                  </span>
                  <span className="text-primary-700">
                    {t('streakBadge', { streak: currentStreak })}
                  </span>
                </div>
              )}
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100">
              <div
                className="h-full rounded-full bg-primary-600 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Question Card */}
          <div className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-6 space-y-4 min-w-0">
            <h3
              dir="auto"
              className="text-base sm:text-xl font-bold leading-snug text-neutral-900 break-words"
            >
              {currentQ.item.question}
            </h3>

            {/* SOLO MODE OPTIONS */}
            {mode === 'solo' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
                {currentQ.options.map((opt, idx) => {
                  const isAnswered = pickedOptionIdx !== null;
                  const isSelected = pickedOptionIdx === idx;
                  let btnStyle =
                    'border-neutral-200 bg-white hover:border-primary-400 hover:bg-primary-50/40 text-neutral-900';
                  if (isAnswered) {
                    if (opt.isCorrect) {
                      btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-500';
                    } else if (isSelected && !opt.isCorrect) {
                      btnStyle = 'border-rose-500 bg-rose-50 text-rose-950 ring-1 ring-rose-500';
                    } else {
                      btnStyle = 'border-neutral-200 bg-neutral-50 text-neutral-500 opacity-75';
                    }
                  }

                  return (
                    <button
                      key={`${currentQ.item.id}-${idx}`}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSoloPick(idx)}
                      className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-start transition-all min-w-0 ${btnStyle}`}
                    >
                      <span
                        dir="ltr"
                        className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/20 bg-white/80 text-xs font-bold"
                      >
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span dir="auto" className="text-sm sm:text-base font-medium break-words">
                        {opt.text}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* PARTY HOST MODE CONTROLS */}
            {mode === 'party' && (
              <div className="space-y-3 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowHostChoices((prev) => !prev)}
                    className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-100"
                  >
                    {showHostChoices ? t('hideChoicesButton') : t('showChoicesButton')}
                  </button>

                  {!hostRevealed && (
                    <button
                      type="button"
                      onClick={() => setHostRevealed(true)}
                      className="rounded-lg bg-primary-600 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white hover:bg-primary-700"
                    >
                      {t('revealAnswerButton')}
                    </button>
                  )}
                </div>

                {showHostChoices && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 min-w-0">
                    {currentQ.options.map((opt, idx) => {
                      const highlight = hostRevealed && opt.isCorrect;
                      return (
                        <div
                          key={`${currentQ.item.id}-host-${idx}`}
                          className={`flex items-start gap-2.5 rounded-xl border p-3 min-w-0 ${
                            highlight
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                              : 'border-neutral-200 bg-neutral-50/70 text-neutral-800'
                          }`}
                        >
                          <span
                            dir="ltr"
                            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/20 bg-white text-xs font-bold"
                          >
                            {OPTION_LETTERS[idx]}
                          </span>
                          <span dir="auto" className="text-sm font-medium break-words">
                            {opt.text}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {!hostRevealed && (
                  <p dir="auto" className="text-xs text-neutral-500">
                    {t('hostHiddenHint')}
                  </p>
                )}
              </div>
            )}

            {/* Explanation Panel (Solo answered OR Party revealed) */}
            {((mode === 'solo' && pickedOptionIdx !== null) ||
              (mode === 'party' && hostRevealed)) && (
              <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-3.5 sm:p-4 space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span dir="auto" className="text-xs font-bold uppercase tracking-wide text-primary-800">
                    {t('answerLabel')}
                  </span>
                  <span dir="auto" className="text-sm font-bold text-neutral-900 break-words">
                    {currentQ.item.options[currentQ.item.answerIndex]}
                  </span>
                </div>
                <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
                  {currentQ.item.explanation}
                </p>
              </div>
            )}
          </div>

          {/* Live Party Scoreboard */}
          {mode === 'party' && (
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 sm:p-4 space-y-3 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 dir="auto" className="text-sm font-semibold text-neutral-900">
                  {t('scoreboardHeading')}
                </h4>
                <span dir="auto" className="text-xs text-neutral-500">
                  {t('scoreboardHint')}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 min-w-0">
                {activeTeams.map((team) => {
                  const justAwarded = awardedTeamId === team.id;
                  return (
                    <div
                      key={team.id}
                      className={`flex items-center justify-between gap-2 rounded-lg border bg-white p-2.5 min-w-0 ${
                        justAwarded ? 'border-emerald-400 ring-1 ring-emerald-400' : 'border-neutral-200'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div dir="auto" className="truncate text-sm font-semibold text-neutral-900">
                          {getTeamDisplayName(team)}
                        </div>
                        <div dir="ltr" className="text-xs font-bold text-primary-700 tabular-nums">
                          {t('pointsValue', { points: team.score })}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => adjustTeamScore(team.id, -1)}
                          aria-label={t('minusPointAria', { team: getTeamDisplayName(team) })}
                          className="h-8 w-8 rounded-md border border-neutral-200 bg-neutral-50 text-sm font-bold text-neutral-700 hover:bg-neutral-100"
                        >
                          <span dir="ltr">-1</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => adjustTeamScore(team.id, 1)}
                          aria-label={t('plusPointAria', { team: getTeamDisplayName(team) })}
                          className="h-8 w-8 rounded-md border border-emerald-500 bg-emerald-600 text-sm font-bold text-white hover:bg-emerald-700"
                        >
                          <span dir="ltr">+1</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Action Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setStage('setup')}
              className="rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
            >
              {t('changeFiltersButton')}
            </button>

            <button
              type="button"
              disabled={mode === 'solo' && pickedOptionIdx === null}
              onClick={handleNext}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {currentIndex + 1 >= queue.length ? t('finishButton') : t('nextButton')}
            </button>
          </div>
        </div>
      )}

      {/* SUMMARY SCORECARD STAGE */}
      {stage === 'summary' && (
        <div aria-live="polite" className="space-y-5 min-w-0">
          <div className="rounded-2xl border border-primary-200 bg-primary-50/50 p-4 sm:p-6 space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 dir="auto" className="text-lg sm:text-xl font-bold text-neutral-900 break-words">
                  {mode === 'solo' ? t('summarySoloTitle') : t('summaryPartyTitle')}
                </h3>
                <p dir="auto" className="mt-1 text-sm text-neutral-600 break-words">
                  {t('summarySubtitle', { count: queue.length })}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyScorecard}
                className="rounded-lg border border-primary-300 bg-white px-3.5 py-2 text-sm font-semibold text-primary-700 hover:bg-primary-50"
              >
                {copied ? t('copiedButton') : t('copyScorecardButton')}
              </button>
            </div>

            {mode === 'solo' ? (
              <div className="grid grid-cols-1 min-[400px]:grid-cols-3 gap-3 min-w-0">
                <div className="rounded-xl border border-neutral-200 bg-white p-3.5 min-w-0">
                  <div dir="auto" className="text-xs font-medium text-neutral-500">
                    {t('statScoreLabel')}
                  </div>
                  <div dir="ltr" className="mt-1 text-2xl font-bold text-primary-700 tabular-nums">
                    {soloCorrectCount} / {queue.length}
                  </div>
                </div>
                <div className="rounded-xl border border-neutral-200 bg-white p-3.5 min-w-0">
                  <div dir="auto" className="text-xs font-medium text-neutral-500">
                    {t('statAccuracyLabel')}
                  </div>
                  <div dir="ltr" className="mt-1 text-2xl font-bold text-emerald-700 tabular-nums">
                    {soloAccuracy}%
                  </div>
                </div>
                <div className="rounded-xl border border-neutral-200 bg-white p-3.5 min-w-0">
                  <div dir="auto" className="text-xs font-medium text-neutral-500">
                    {t('statBestStreakLabel')}
                  </div>
                  <div dir="ltr" className="mt-1 text-2xl font-bold text-neutral-900 tabular-nums">
                    {bestStreak}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2 min-w-0">
                {sortedTeams.map((team, idx) => (
                  <div
                    key={team.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border bg-white px-4 py-3 min-w-0 ${
                      idx === 0 ? 'border-amber-400 ring-1 ring-amber-400' : 'border-neutral-200'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        dir="ltr"
                        className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums ${
                          idx === 0
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-neutral-100 text-neutral-700'
                        }`}
                      >
                        #{idx + 1}
                      </span>
                      <span dir="auto" className="truncate font-semibold text-neutral-900">
                        {getTeamDisplayName(team)}
                      </span>
                    </div>
                    <span dir="ltr" className="shrink-0 font-bold text-primary-700 tabular-nums">
                      {t('pointsValue', { points: team.score })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Solo Review List Toggle */}
          {mode === 'solo' && soloRecords.length > 0 && (
            <div className="space-y-3 min-w-0">
              <button
                type="button"
                onClick={() => setShowReview((prev) => !prev)}
                className="text-sm font-semibold text-primary-700 hover:text-primary-800"
              >
                {showReview ? t('hideReviewButton') : t('showReviewButton')}
              </button>

              {showReview && (
                <div className="space-y-2.5 min-w-0">
                  {soloRecords.map((rec, idx) => (
                    <div
                      key={rec.question.id}
                      className="rounded-xl border border-neutral-200 bg-white p-3.5 space-y-1 min-w-0"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span dir="ltr" className="font-semibold text-neutral-500 tabular-nums">
                          Q{idx + 1} · {rec.question.yearLabel}
                        </span>
                        <span
                          dir="auto"
                          className={`rounded-full px-2 py-0.5 font-semibold ${
                            rec.isCorrect
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {rec.isCorrect ? t('reviewCorrect') : t('reviewWrong')}
                        </span>
                      </div>
                      <p dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                        {rec.question.question}
                      </p>
                      <p dir="auto" className="text-xs text-neutral-700 break-words">
                        <strong>{t('answerLabel')}</strong> {rec.correctText}
                      </p>
                      <p dir="auto" className="text-xs text-neutral-600 break-words">
                        {rec.question.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Post-game Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => startRound(mode === 'party')}
              className="btn-primary"
            >
              {mode === 'party' ? t('playAnotherRoundButton') : t('playAgainButton')}
            </button>
            {mode === 'party' && (
              <button
                type="button"
                onClick={() => startRound(false)}
                className="rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
              >
                {t('resetAndReplayButton')}
              </button>
            )}
            <button
              type="button"
              onClick={() => setStage('setup')}
              className="rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
            >
              {t('changeFiltersButton')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
