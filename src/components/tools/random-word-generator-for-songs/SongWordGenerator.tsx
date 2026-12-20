'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { shuffle } from '@/utils/random';
import { copyText, csvCell, downloadText } from '@/utils/download';
import {
  SONG_DIFFICULTIES,
  SONG_MOODS,
  buildFilteredSongPool,
  type SongDifficulty,
  type SongMood,
  type SongWordEntry,
} from '@/utils/songWordData';

type GeneratorMode = 'party' | 'songwriting';
type CustomMode = 'none' | 'mix' | 'only';
type TimerOption = 10 | 15 | 30;
type BatchSize = 1 | 3 | 5;
type HistoryOutcome = 'hit' | 'skip' | 'prompt';

interface TeamScore {
  id: string;
  name: string;
  score: number;
}

interface HistoryRecord {
  id: string;
  round: number;
  mode: GeneratorMode;
  entry: SongWordEntry;
  outcome: HistoryOutcome;
  teamName?: string;
}

const TIMER_OPTIONS: readonly TimerOption[] = [10, 15, 30];
const BATCH_OPTIONS: readonly BatchSize[] = [1, 3, 5];

function parseCustomWords(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  const parts = raw
    .split(/[\r\n,，;；]+/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  for (const part of parts) {
    const key = part.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(part);
    }
  }
  return result;
}

export function SongWordGenerator() {
  const t = useTranslations('tools.songWordGenerator.ui');

  const [mode, setMode] = useState<GeneratorMode>('party');
  const [difficulty, setDifficulty] = useState<SongDifficulty | 'all'>('all');
  const [mood, setMood] = useState<SongMood | 'all'>('all');

  // Custom word list state
  const [customOpen, setCustomOpen] = useState(false);
  const [customText, setCustomText] = useState('');
  const [customWords, setCustomWords] = useState<string[]>([]);
  const [customMode, setCustomMode] = useState<CustomMode>('none');
  const [customError, setCustomError] = useState('');

  // Without-replacement shuffled deck
  const [deck, setDeck] = useState<SongWordEntry[]>(() =>
    shuffle(
      buildFilteredSongPool({
        difficulty: 'all',
        mood: 'all',
        customWords: [],
        customMode: 'none',
      }),
    ),
  );
  const [deckIndex, setDeckIndex] = useState(0);

  // Party mode state
  const [currentPartyWord, setCurrentPartyWord] = useState<SongWordEntry | null>(null);
  const [timerDuration, setTimerDuration] = useState<TimerOption>(10);
  const [timeLeft, setTimeLeft] = useState<number>(10);
  const [timerRunning, setTimerRunning] = useState(false);

  // Team scoreboard state
  const [teams, setTeams] = useState<TeamScore[]>(() => [
    { id: 'team-1', name: t('teamDefaultName', { index: 1 }), score: 0 },
    { id: 'team-2', name: t('teamDefaultName', { index: 2 }), score: 0 },
  ]);
  const [activeTeamId, setActiveTeamId] = useState<string>('team-1');
  const teamSeqRef = useRef(3);

  // Songwriting mode state
  const [batchSize, setBatchSize] = useState<BatchSize>(3);
  const [songwritingCards, setSongwritingCards] = useState<SongWordEntry[]>([]);

  // History & copy feedback
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [copied, setCopied] = useState(false);
  const historySeqRef = useRef(1);
  const copyTimerRef = useRef<number | null>(null);

  const remainingCount = Math.max(0, deck.length - deckIndex);
  const activeTeam = useMemo(
    () => teams.find((item) => item.id === activeTeamId) ?? teams[0],
    [teams, activeTeamId],
  );

  // Countdown tick
  useEffect(() => {
    if (!timerRunning) return;
    if (timeLeft <= 0) {
      setTimerRunning(false);
      return;
    }
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, timeLeft]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const rebuildDeck = (nextParams?: {
    difficulty?: SongDifficulty | 'all';
    mood?: SongMood | 'all';
    customWords?: string[];
    customMode?: CustomMode;
  }) => {
    const nextDifficulty = nextParams?.difficulty ?? difficulty;
    const nextMood = nextParams?.mood ?? mood;
    const nextCustomWords = nextParams?.customWords ?? customWords;
    const nextCustomMode = nextParams?.customMode ?? customMode;

    const pool = buildFilteredSongPool({
      difficulty: nextDifficulty,
      mood: nextMood,
      customWords: nextCustomWords,
      customMode: nextCustomMode,
    });
    setDeck(shuffle(pool));
    setDeckIndex(0);
    setCurrentPartyWord(null);
    setSongwritingCards([]);
    setTimerRunning(false);
    setTimeLeft(timerDuration);
  };

  const handleDifficultyChange = (next: SongDifficulty | 'all') => {
    setDifficulty(next);
    rebuildDeck({ difficulty: next });
  };

  const handleMoodChange = (next: SongMood | 'all') => {
    setMood(next);
    rebuildDeck({ mood: next });
  };

  const handleTimerDurationChange = (seconds: TimerOption) => {
    setTimerDuration(seconds);
    setTimeLeft(seconds);
    setTimerRunning(false);
  };

  const handleApplyCustom = (targetMode: 'mix' | 'only') => {
    const parsed = parseCustomWords(customText);
    if (parsed.length === 0) {
      setCustomError(t('customEmptyError'));
      return;
    }
    setCustomError('');
    setCustomWords(parsed);
    setCustomMode(targetMode);
    rebuildDeck({ customWords: parsed, customMode: targetMode });
  };

  const handleClearCustom = () => {
    setCustomText('');
    setCustomWords([]);
    setCustomMode('none');
    setCustomError('');
    rebuildDeck({ customWords: [], customMode: 'none' });
  };

  const handleLoadSampleCustom = () => {
    setCustomText(t('customSampleWords'));
    setCustomError('');
  };

  const drawNextPartyCard = (startTimer: boolean) => {
    if (deckIndex >= deck.length) {
      setCurrentPartyWord(null);
      setTimerRunning(false);
      return;
    }
    const nextCard = deck[deckIndex];
    setCurrentPartyWord(nextCard);
    setDeckIndex((prev) => prev + 1);
    setTimeLeft(timerDuration);
    setTimerRunning(startTimer);
  };

  const advanceTeamTurn = () => {
    if (teams.length <= 1) return;
    const idx = teams.findIndex((item) => item.id === activeTeam?.id);
    const nextIdx = idx >= 0 ? (idx + 1) % teams.length : 0;
    setActiveTeamId(teams[nextIdx].id);
  };

  const recordPartyOutcome = (outcome: 'hit' | 'skip') => {
    if (!currentPartyWord) return;
    const teamName = activeTeam?.name ?? t('teamDefaultName', { index: 1 });
    const round = historySeqRef.current;
    historySeqRef.current += 1;

    setHistory((prev) => [
      {
        id: `hist-${round}`,
        round,
        mode: 'party',
        entry: currentPartyWord,
        outcome,
        teamName,
      },
      ...prev,
    ]);

    if (outcome === 'hit' && activeTeam) {
      setTeams((prev) =>
        prev.map((team) =>
          team.id === activeTeam.id ? { ...team, score: team.score + 1 } : team,
        ),
      );
    }

    advanceTeamTurn();
    if (deckIndex < deck.length) {
      const nextCard = deck[deckIndex];
      setCurrentPartyWord(nextCard);
      setDeckIndex((prev) => prev + 1);
      setTimeLeft(timerDuration);
      setTimerRunning(true);
    } else {
      setCurrentPartyWord(null);
      setTimerRunning(false);
      setTimeLeft(timerDuration);
    }
  };

  const handleDrawSongwriting = () => {
    if (deckIndex >= deck.length) {
      setSongwritingCards([]);
      return;
    }
    const picked = deck.slice(deckIndex, deckIndex + batchSize);
    setSongwritingCards(picked);
    setDeckIndex((prev) => prev + picked.length);

    const newRecords: HistoryRecord[] = picked.map((entry) => {
      const round = historySeqRef.current;
      historySeqRef.current += 1;
      return {
        id: `hist-${round}`,
        round,
        mode: 'songwriting',
        entry,
        outcome: 'prompt',
      };
    });
    setHistory((prev) => [...newRecords.reverse(), ...prev]);
  };

  const handleAddTeam = () => {
    if (teams.length >= 8) return;
    const idx = teamSeqRef.current;
    teamSeqRef.current += 1;
    const newTeam: TeamScore = {
      id: `team-${idx}`,
      name: t('teamDefaultName', { index: teams.length + 1 }),
      score: 0,
    };
    setTeams((prev) => [...prev, newTeam]);
  };

  const handleRemoveTeam = (id: string) => {
    if (teams.length <= 1) return;
    const filtered = teams.filter((team) => team.id !== id);
    setTeams(filtered);
    if (activeTeamId === id && filtered.length > 0) {
      setActiveTeamId(filtered[0].id);
    }
  };

  const handleTeamNameChange = (id: string, name: string) => {
    setTeams((prev) => prev.map((team) => (team.id === id ? { ...team, name } : team)));
  };

  const handleResetScores = () => {
    setTeams((prev) => prev.map((team) => ({ ...team, score: 0 })));
    if (teams.length > 0) {
      setActiveTeamId(teams[0].id);
    }
  };

  const getDifficultyLabel = (diff: SongDifficulty): string => {
    if (diff === 'party') return t('difficultyParty');
    if (diff === 'imagery') return t('difficultyImagery');
    return t('difficultyAbstract');
  };

  const getMoodLabel = (m: SongMood): string => {
    const map: Record<SongMood, string> = {
      love: t('moodLove'),
      youth: t('moodYouth'),
      night: t('moodNight'),
      travel: t('moodTravel'),
      rock: t('moodRock'),
      healing: t('moodHealing'),
    };
    return map[m];
  };

  const getOutcomeLabel = (outcome: HistoryOutcome): string => {
    if (outcome === 'hit') return t('outcomeHit');
    if (outcome === 'skip') return t('outcomeSkip');
    return t('outcomePrompt');
  };

  const buildExportTxt = (): string => {
    const ordered = [...history].reverse();
    const lines = [t('txtHeader', { count: ordered.length }), ''];
    for (const item of ordered) {
      const teamPart = item.teamName ? ` [${item.teamName}]` : '';
      const rhymesPart =
        item.entry.rhymes.length > 0
          ? ` | ${t('rhymesLabel')}: ${item.entry.rhymes.join(', ')}`
          : '';
      lines.push(
        `#${item.round} ${item.entry.word} (${getOutcomeLabel(item.outcome)}${teamPart}) — ${getMoodLabel(item.entry.mood)} / ${getDifficultyLabel(item.entry.difficulty)}${rhymesPart} | ${item.entry.imageryPhrase}`,
      );
    }
    return lines.join('\n');
  };

  const handleCopyHistory = async () => {
    if (history.length === 0) return;
    const ok = await copyText(buildExportTxt());
    if (ok) {
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleExportTxt = () => {
    if (history.length === 0) return;
    downloadText('song-words-pack.txt', buildExportTxt(), 'text/plain');
  };

  const handleExportCsv = () => {
    if (history.length === 0) return;
    const ordered = [...history].reverse();
    const header = [
      t('csvRound'),
      t('csvMode'),
      t('csvWord'),
      t('csvDifficulty'),
      t('csvMood'),
      t('csvOutcome'),
      t('csvTeam'),
      t('csvRhymeFamily'),
      t('csvRhymes'),
      t('csvImagery'),
    ]
      .map(csvCell)
      .join(',');

    const rows = ordered.map((item) =>
      [
        String(item.round),
        item.mode === 'party' ? t('modeParty') : t('modeSongwriting'),
        item.entry.word,
        getDifficultyLabel(item.entry.difficulty),
        getMoodLabel(item.entry.mood),
        getOutcomeLabel(item.outcome),
        item.teamName ?? '',
        item.entry.rhymeFamily,
        item.entry.rhymes.join(' / '),
        item.entry.imageryPhrase,
      ]
        .map(csvCell)
        .join(','),
    );
    downloadText('song-words-pack.csv', [header, ...rows].join('\n'), 'text/csv');
  };

  const timerProgressPct = timerDuration > 0 ? Math.round((timeLeft / timerDuration) * 100) : 0;

  return (
    <div className="space-y-6 min-w-0">
      {/* Mode switcher & filters card */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
        {/* Dual-mode segmented control */}
        <div className="space-y-2 min-w-0">
          <span dir="auto" className="block text-sm font-semibold text-neutral-800">
            {t('modeLabel')}
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMode('party');
                setTimerRunning(false);
              }}
              aria-pressed={mode === 'party'}
              className={`rounded-xl border px-3.5 py-3 text-start transition-colors min-w-0 ${
                mode === 'party'
                  ? 'border-primary-500 bg-primary-50 text-primary-900 shadow-sm'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
              }`}
            >
              <div dir="auto" className="text-sm font-semibold break-words">
                {t('modeParty')}
              </div>
              <p dir="auto" className="mt-1 text-xs text-neutral-600 break-words">
                {t('modePartyHint')}
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('songwriting');
                setTimerRunning(false);
              }}
              aria-pressed={mode === 'songwriting'}
              className={`rounded-xl border px-3.5 py-3 text-start transition-colors min-w-0 ${
                mode === 'songwriting'
                  ? 'border-primary-500 bg-primary-50 text-primary-900 shadow-sm'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
              }`}
            >
              <div dir="auto" className="text-sm font-semibold break-words">
                {t('modeSongwriting')}
              </div>
              <p dir="auto" className="mt-1 text-xs text-neutral-600 break-words">
                {t('modeSongwritingHint')}
              </p>
            </button>
          </div>
        </div>

        {/* Difficulty & Mood filters */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 min-w-0">
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('difficultyLabel')}
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleDifficultyChange('all')}
                aria-pressed={difficulty === 'all'}
                className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium border transition-colors ${
                  difficulty === 'all'
                    ? 'border-primary-500 bg-primary-600 text-white'
                    : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                {t('difficultyAll')}
              </button>
              {SONG_DIFFICULTIES.map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => handleDifficultyChange(diff)}
                  aria-pressed={difficulty === diff}
                  className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium border transition-colors ${
                    difficulty === diff
                      ? 'border-primary-500 bg-primary-600 text-white'
                      : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  {getDifficultyLabel(diff)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('moodLabel')}
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleMoodChange('all')}
                aria-pressed={mood === 'all'}
                className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium border transition-colors ${
                  mood === 'all'
                    ? 'border-primary-500 bg-primary-600 text-white'
                    : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                {t('moodAll')}
              </button>
              {SONG_MOODS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleMoodChange(m)}
                  aria-pressed={mood === m}
                  className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium border transition-colors ${
                    mood === m
                      ? 'border-primary-500 bg-primary-600 text-white'
                      : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  {getMoodLabel(m)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Deck status & Custom list toggle */}
        <div className="pt-3 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-2.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span
              dir="auto"
              className="inline-flex items-center rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700 tabular-nums"
            >
              {t('deckStatus', { remaining: remainingCount, total: deck.length })}
            </span>
            {customMode !== 'none' && customWords.length > 0 && (
              <span
                dir="auto"
                className="inline-flex items-center rounded-full bg-primary-50 border border-primary-200 px-2.5 py-1 text-xs font-medium text-primary-700"
              >
                {t('customActiveBadge', { count: customWords.length })}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCustomOpen((prev) => !prev)}
              className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
            >
              {customOpen ? t('customToggleClose') : t('customToggleOpen')}
            </button>
            <button
              type="button"
              onClick={() => rebuildDeck()}
              className="rounded-lg border border-primary-200 bg-primary-50 px-3 py-1.5 text-xs sm:text-sm font-medium text-primary-700 hover:bg-primary-100 transition-colors"
            >
              {t('reshuffleButton')}
            </button>
          </div>
        </div>

        {/* Collapsible custom word list panel */}
        {customOpen && (
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3.5 sm:p-4 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="custom-song-words"
                dir="auto"
                className="text-xs sm:text-sm font-medium text-neutral-800"
              >
                {t('customLabel')}
              </label>
              <button
                type="button"
                onClick={handleLoadSampleCustom}
                className="text-xs font-medium text-primary-700 hover:underline"
              >
                {t('customSampleButton')}
              </button>
            </div>
            <textarea
              id="custom-song-words"
              dir="auto"
              rows={4}
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder={t('customPlaceholder')}
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
            />
            {customError && (
              <p dir="auto" role="alert" className="text-xs font-medium text-red-600">
                {customError}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleApplyCustom('mix')}
                className="rounded-lg bg-primary-600 px-3 py-1.5 text-xs sm:text-sm font-medium text-white hover:bg-primary-700 transition-colors"
              >
                {t('customModeMix')}
              </button>
              <button
                type="button"
                onClick={() => handleApplyCustom('only')}
                className="rounded-lg border border-primary-300 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-primary-700 hover:bg-primary-50 transition-colors"
              >
                {t('customModeOnly')}
              </button>
              {customMode !== 'none' && (
                <button
                  type="button"
                  onClick={handleClearCustom}
                  className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-600 hover:bg-neutral-100 transition-colors"
                >
                  {t('customClearButton')}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Main workspace: Party Mode OR Songwriting Mode */}
      {mode === 'party' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-w-0">
          {/* Left stage: Trigger Word + Countdown Timer */}
          <div className="lg:col-span-7 card p-4 sm:p-6 bg-white space-y-5 min-w-0">
            {/* Timer presets bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  {t('timerLabel')}
                </span>
                {TIMER_OPTIONS.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    dir="ltr"
                    onClick={() => handleTimerDurationChange(sec)}
                    aria-pressed={timerDuration === sec}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold border tabular-nums transition-colors ${
                      timerDuration === sec
                        ? 'border-primary-500 bg-primary-600 text-white'
                        : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    {t('timerSeconds', { seconds: sec })}
                  </button>
                ))}
              </div>

              {activeTeam && (
                <span
                  dir="auto"
                  className="inline-flex max-w-full items-center rounded-full bg-primary-50 border border-primary-200 px-3 py-1 text-xs font-semibold text-primary-800 break-words"
                >
                  {t('activeTurnBadge', { team: activeTeam.name })}
                </span>
              )}
            </div>

            {/* Stage display */}
            <div
              aria-live="polite"
              className="rounded-2xl border border-primary-100 bg-gradient-to-br from-primary-50/70 via-white to-neutral-50 p-5 sm:p-7 text-center space-y-4 min-w-0"
            >
              {currentPartyWord ? (
                <>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <span dir="auto" className="text-xs font-semibold uppercase tracking-wider text-primary-700">
                      {t('currentPromptLabel')}
                    </span>
                    <span
                      dir="auto"
                      className="rounded-full bg-white border border-neutral-200 px-2.5 py-0.5 text-xs font-medium text-neutral-700"
                    >
                      {getDifficultyLabel(currentPartyWord.difficulty)}
                    </span>
                    <span
                      dir="auto"
                      className="rounded-full bg-white border border-neutral-200 px-2.5 py-0.5 text-xs font-medium text-neutral-700"
                    >
                      {getMoodLabel(currentPartyWord.mood)}
                    </span>
                    {currentPartyWord.isCustom && (
                      <span
                        dir="auto"
                        className="rounded-full bg-primary-100 px-2.5 py-0.5 text-xs font-medium text-primary-800"
                      >
                        {t('customTag')}
                      </span>
                    )}
                  </div>

                  <div
                    dir="auto"
                    className="text-3xl sm:text-5xl font-extrabold tracking-tight text-neutral-900 break-words"
                  >
                    {currentPartyWord.word}
                  </div>

                  {/* Countdown visual */}
                  <div className="max-w-xs mx-auto space-y-2 pt-1">
                    <div className="flex items-center justify-center gap-2">
                      <span
                        dir="ltr"
                        className={`text-2xl sm:text-3xl font-bold tabular-nums ${
                          timeLeft === 0
                            ? 'text-red-600'
                            : timeLeft <= 3
                              ? 'text-amber-600'
                              : 'text-primary-700'
                        }`}
                      >
                        {t('timerSeconds', { seconds: timeLeft })}
                      </span>
                      {timeLeft === 0 && (
                        <span
                          dir="auto"
                          className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700"
                        >
                          {t('timerTimesUp')}
                        </span>
                      )}
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-200">
                      <div
                        className={`h-full transition-all duration-300 ${
                          timeLeft === 0
                            ? 'bg-red-500'
                            : timeLeft <= 3
                              ? 'bg-amber-500'
                              : 'bg-primary-600'
                        }`}
                        style={{ width: `${timerProgressPct}%` }}
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          if (timeLeft === 0) {
                            setTimeLeft(timerDuration);
                            setTimerRunning(true);
                          } else {
                            setTimerRunning((prev) => !prev);
                          }
                        }}
                        className="rounded-lg border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
                      >
                        {timerRunning ? t('timerPause') : t('timerStart')}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTimerRunning(false);
                          setTimeLeft(timerDuration);
                        }}
                        className="rounded-lg border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
                      >
                        {t('timerReset')}
                      </button>
                    </div>
                  </div>
                </>
              ) : remainingCount === 0 ? (
                <div className="py-6 space-y-3">
                  <div dir="auto" className="text-lg font-bold text-neutral-900">
                    {t('deckExhaustedTitle')}
                  </div>
                  <p dir="auto" className="text-sm text-neutral-600 max-w-md mx-auto">
                    {t('deckExhaustedHint')}
                  </p>
                  <button
                    type="button"
                    onClick={() => rebuildDeck()}
                    className="btn-primary px-4 py-2 text-sm font-semibold"
                  >
                    {t('reshuffleButton')}
                  </button>
                </div>
              ) : (
                <div className="py-8 space-y-3">
                  <p dir="auto" className="text-sm sm:text-base text-neutral-600 max-w-md mx-auto">
                    {t('emptyPartyState')}
                  </p>
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {!currentPartyWord ? (
                <button
                  type="button"
                  disabled={remainingCount === 0}
                  onClick={() => drawNextPartyCard(true)}
                  className="btn-primary px-5 py-2.5 text-sm sm:text-base font-semibold disabled:opacity-50"
                >
                  {t('drawWordButton')}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => recordPartyOutcome('hit')}
                    className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
                  >
                    {t('hitButton')}
                  </button>
                  <button
                    type="button"
                    onClick={() => recordPartyOutcome('skip')}
                    className="rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors"
                  >
                    {t('skipButton')}
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Right column: Multi-team scoreboard */}
          <div className="lg:col-span-5 card p-4 sm:p-6 bg-white space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 dir="auto" className="text-base font-bold text-neutral-900">
                {t('scoreboardTitle')}
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleAddTeam}
                  disabled={teams.length >= 8}
                  className="rounded-lg border border-primary-200 bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700 hover:bg-primary-100 disabled:opacity-50"
                >
                  {t('addTeamButton')}
                </button>
                <button
                  type="button"
                  onClick={handleResetScores}
                  className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-600 hover:bg-neutral-50"
                >
                  {t('resetScoresButton')}
                </button>
              </div>
            </div>

            <div className="space-y-2.5 min-w-0">
              {teams.map((team, idx) => {
                const isActive = activeTeam?.id === team.id;
                return (
                  <div
                    key={team.id}
                    className={`rounded-xl border p-2.5 sm:p-3 flex flex-wrap items-center gap-2 min-w-0 transition-colors ${
                      isActive
                        ? 'border-primary-400 bg-primary-50/60'
                        : 'border-neutral-200 bg-neutral-50/50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveTeamId(team.id)}
                      aria-label={t('selectTurnAria', { team: team.name })}
                      aria-pressed={isActive}
                      className={`h-5 w-5 shrink-0 rounded-full border-2 flex items-center justify-center ${
                        isActive ? 'border-primary-600 bg-primary-600' : 'border-neutral-300 bg-white'
                      }`}
                    >
                      {isActive && <span className="h-2 w-2 rounded-full bg-white" />}
                    </button>

                    <input
                      type="text"
                      dir="auto"
                      value={team.name}
                      aria-label={t('teamNameAria', { index: idx + 1 })}
                      onChange={(e) => handleTeamNameChange(team.id, e.target.value)}
                      className="min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 py-1 text-sm font-semibold text-neutral-900 focus:border-primary-300 focus:bg-white focus:outline-none"
                    />

                    <span
                      dir="ltr"
                      className="rounded-lg bg-white border border-neutral-200 px-2.5 py-1 text-sm font-bold text-primary-700 tabular-nums shrink-0"
                    >
                      {team.score}
                    </span>

                    {teams.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveTeam(team.id)}
                        aria-label={t('removeTeamAria', { team: team.name })}
                        className="rounded-lg px-2 py-1 text-xs font-medium text-neutral-500 hover:bg-neutral-200/70 hover:text-neutral-800 shrink-0"
                      >
                        ×
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Songwriting Inspiration Mode */
        <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                {t('batchSizeLabel')}
              </span>
              {BATCH_OPTIONS.map((size) => (
                <button
                  key={size}
                  type="button"
                  dir="ltr"
                  onClick={() => setBatchSize(size)}
                  aria-pressed={batchSize === size}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold border tabular-nums transition-colors ${
                    batchSize === size
                      ? 'border-primary-500 bg-primary-600 text-white'
                      : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={remainingCount === 0}
              onClick={handleDrawSongwriting}
              className="btn-primary px-5 py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              {t('generateInspirationButton')}
            </button>
          </div>

          <div aria-live="polite" className="min-w-0">
            {songwritingCards.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 min-w-0">
                {songwritingCards.map((card) => (
                  <article
                    key={card.id}
                    className="rounded-2xl border border-primary-100 bg-gradient-to-b from-primary-50/50 to-white p-4 space-y-3 min-w-0"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2 min-w-0">
                      <h3 dir="auto" className="text-2xl font-extrabold text-neutral-900 break-words">
                        {card.word}
                      </h3>
                      <span
                        dir="ltr"
                        className="rounded-md bg-primary-100 px-2 py-0.5 text-xs font-mono font-semibold text-primary-800 shrink-0"
                      >
                        {card.rhymeFamily}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      <span
                        dir="auto"
                        className="rounded-full bg-white border border-neutral-200 px-2.5 py-0.5 text-xs font-medium text-neutral-700"
                      >
                        {getMoodLabel(card.mood)}
                      </span>
                      <span
                        dir="auto"
                        className="rounded-full bg-white border border-neutral-200 px-2.5 py-0.5 text-xs font-medium text-neutral-700"
                      >
                        {getDifficultyLabel(card.difficulty)}
                      </span>
                    </div>

                    <div className="space-y-1.5 min-w-0">
                      <span dir="auto" className="block text-xs font-semibold text-neutral-500">
                        {t('rhymesLabel')}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {card.rhymes.map((rhyme) => (
                          <span
                            key={rhyme}
                            dir="auto"
                            className="rounded-lg bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-800"
                          >
                            {rhyme}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-neutral-100 space-y-1 min-w-0">
                      <span dir="auto" className="block text-xs font-semibold text-neutral-500">
                        {t('imageryLabel')}
                      </span>
                      <p dir="auto" className="text-sm text-neutral-800 leading-relaxed break-words">
                        {card.imageryPhrase}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            ) : remainingCount === 0 ? (
              <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-6 text-center space-y-3">
                <div dir="auto" className="text-base font-bold text-neutral-900">
                  {t('deckExhaustedTitle')}
                </div>
                <p dir="auto" className="text-sm text-neutral-600 max-w-md mx-auto">
                  {t('deckExhaustedHint')}
                </p>
                <button
                  type="button"
                  onClick={() => rebuildDeck()}
                  className="btn-primary px-4 py-2 text-sm font-semibold"
                >
                  {t('reshuffleButton')}
                </button>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50/70 p-8 text-center">
                <p dir="auto" className="text-sm sm:text-base text-neutral-600 max-w-lg mx-auto">
                  {t('emptySongwritingState')}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Session history replay & export */}
      <div className="card p-4 sm:p-6 bg-white space-y-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <h3 dir="auto" className="text-base font-bold text-neutral-900">
              {t('historyTitle')}
            </h3>
            <span
              dir="auto"
              className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-600 tabular-nums"
            >
              {t('historyCount', { count: history.length })}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={history.length === 0}
              onClick={handleCopyHistory}
              className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-40"
            >
              {copied ? t('copied') : t('copyButton')}
            </button>
            <button
              type="button"
              disabled={history.length === 0}
              onClick={handleExportTxt}
              className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-40"
            >
              {t('exportTxt')}
            </button>
            <button
              type="button"
              disabled={history.length === 0}
              onClick={handleExportCsv}
              className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-40"
            >
              {t('exportCsv')}
            </button>
            {history.length > 0 && (
              <button
                type="button"
                onClick={() => setHistory([])}
                className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-500 hover:bg-neutral-50"
              >
                {t('clearHistoryButton')}
              </button>
            )}
          </div>
        </div>

        {history.length === 0 ? (
          <p dir="auto" className="text-sm text-neutral-500">
            {t('historyEmpty')}
          </p>
        ) : (
          <ul className="divide-y divide-neutral-100 max-h-80 overflow-y-auto min-w-0">
            {history.map((item) => (
              <li
                key={item.id}
                className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-sm min-w-0"
              >
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span
                    dir="ltr"
                    className="text-xs font-mono text-neutral-400 tabular-nums shrink-0"
                  >
                    #{item.round}
                  </span>
                  <span dir="auto" className="font-semibold text-neutral-900 break-words">
                    {item.entry.word}
                  </span>
                  <span
                    dir="auto"
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      item.outcome === 'hit'
                        ? 'bg-emerald-50 text-emerald-700'
                        : item.outcome === 'skip'
                          ? 'bg-neutral-100 text-neutral-600'
                          : 'bg-primary-50 text-primary-700'
                    }`}
                  >
                    {getOutcomeLabel(item.outcome)}
                  </span>
                  {item.teamName && (
                    <span dir="auto" className="text-xs text-neutral-600 break-words">
                      {item.teamName}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-500 min-w-0">
                  <span dir="ltr" className="font-mono text-neutral-600">
                    {item.entry.rhymeFamily}
                  </span>
                  <span>·</span>
                  <span dir="auto" className="truncate max-w-[200px] sm:max-w-xs">
                    {item.entry.imageryPhrase}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
