'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import { randomInt } from '@/utils/random';
import {
  CARD_CATEGORY_COUNT,
  EXCLUDED_STANDARD_LETTERS,
  FULL_ALPHABET_LETTERS,
  PACK_COUNTS,
  STANDARD_DIE_LETTERS,
  TIMER_PRESETS_SECONDS,
  drawScattergoriesCard,
  getInitialCard,
  pickReplacementCategory,
  rollScattergoriesLetter,
  type LetterDieMode,
  type ScattergoriesCategory,
  type ScattergoriesPackId,
} from '@/utils/scattergoriesData';

type ItemScoreState = 'unmarked' | 'valid' | 'alliteration' | 'duplicate';

interface CardItem extends ScattergoriesCategory {
  scoreState: ItemScoreState;
  isCustom?: boolean;
}

interface PlayerEntry {
  id: string;
  name: string;
  score: number;
  alliterationBonuses: number;
  roundScores: number[];
}

interface SavedRound {
  id: string;
  roundNumber: number;
  letter: string;
  dieMode: LetterDieMode;
  pack: ScattergoriesPackId;
  cardPoints: number;
  categories: { text: string; scoreState: ItemScoreState }[];
  playerSummary: string;
  savedAt: string;
}

const PLAYERS_STORAGE_KEY = 'scattergoriesListGenerator.players.v1';
const HISTORY_STORAGE_KEY = 'scattergoriesListGenerator.history.v1';
const MAX_HISTORY_ROUNDS = 24;
const ROLL_ANIMATION_STEPS = 8;
const ROLL_STEP_MS = 55;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function pointsForState(state: ItemScoreState): number {
  if (state === 'valid') return 1;
  if (state === 'alliteration') return 2;
  return 0;
}

function playWebAudioTone(kind: 'tick' | 'finish'): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playBeep = (freq: number, startOffset: number, duration: number, peakGain: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'finish' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + startOffset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    if (kind === 'tick') {
      playBeep(660, 0, 0.09, 0.08);
    } else {
      playBeep(880, 0, 0.16, 0.14);
      playBeep(1046.5, 0.18, 0.24, 0.14);
      playBeep(1318.5, 0.44, 0.34, 0.12);
    }

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1000);
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy
  }
}

function toCardItems(categories: ScattergoriesCategory[]): CardItem[] {
  return categories.map((cat) => ({
    ...cat,
    scoreState: 'unmarked',
  }));
}

export function ScattergoriesGenerator() {
  const t = useTranslations('tools.scattergoriesListGenerator.ui');

  const [dieMode, setDieMode] = useState<LetterDieMode>('standard20');
  const [pack, setPack] = useState<ScattergoriesPackId>('classic');
  const [letter, setLetter] = useState<string>('S');
  const [isRollingDie, setIsRollingDie] = useState<boolean>(false);
  const [roundNumber, setRoundNumber] = useState<number>(1);
  const [cardItems, setCardItems] = useState<CardItem[]>(() => toCardItems(getInitialCard('classic')));

  // Inline category editing state
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingText, setEditingText] = useState<string>('');

  // Presentation / full-card view
  const [isPresentationMode, setIsPresentationMode] = useState<boolean>(false);

  // Countdown timer state
  const [timerPreset, setTimerPreset] = useState<number>(120);
  const [secondsLeft, setSecondsLeft] = useState<number>(120);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [timerFinished, setTimerFinished] = useState<boolean>(false);

  // Multiplayer scoreboard
  const [players, setPlayers] = useState<PlayerEntry[]>([
    { id: 'p-1', name: 'Player 1', score: 0, alliterationBonuses: 0, roundScores: [] },
    { id: 'p-2', name: 'Player 2', score: 0, alliterationBonuses: 0, roundScores: [] },
  ]);
  const [newPlayerName, setNewPlayerName] = useState<string>('');

  // Multi-round history
  const [history, setHistory] = useState<SavedRound[]>([]);
  const [savedNotice, setSavedNotice] = useState<boolean>(false);

  const dieTimerRef = useRef<number | null>(null);
  const hasHydratedRef = useRef<boolean>(false);

  // Hydrate players & history from localStorage on client mount
  useEffect(() => {
    try {
      const savedPlayers = window.localStorage.getItem(PLAYERS_STORAGE_KEY);
      if (savedPlayers) {
        const parsed = JSON.parse(savedPlayers) as PlayerEntry[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setPlayers(parsed);
        }
      } else {
        setPlayers([
          { id: 'p-1', name: t('defaultPlayer1'), score: 0, alliterationBonuses: 0, roundScores: [] },
          { id: 'p-2', name: t('defaultPlayer2'), score: 0, alliterationBonuses: 0, roundScores: [] },
        ]);
      }

      const savedHistory = window.localStorage.getItem(HISTORY_STORAGE_KEY);
      if (savedHistory) {
        const parsedHistory = JSON.parse(savedHistory) as SavedRound[];
        if (Array.isArray(parsedHistory)) {
          setHistory(parsedHistory.slice(0, MAX_HISTORY_ROUNDS));
        }
      }
    } catch {
      // Ignore storage access errors in private mode
    } finally {
      hasHydratedRef.current = true;
    }
  }, [t]);

  useEffect(() => {
    if (!hasHydratedRef.current) return;
    try {
      window.localStorage.setItem(PLAYERS_STORAGE_KEY, JSON.stringify(players));
    } catch {
      // Ignore quota errors
    }
  }, [players]);

  useEffect(() => {
    if (!hasHydratedRef.current) return;
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore quota errors
    }
  }, [history]);

  // Cleanup die roll interval
  useEffect(() => {
    return () => {
      if (dieTimerRef.current !== null) {
        window.clearInterval(dieTimerRef.current);
      }
    };
  }, []);

  // Esc key closes presentation mode
  useEffect(() => {
    if (!isPresentationMode) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsPresentationMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPresentationMode]);

  // Countdown timer tick
  useEffect(() => {
    if (!isTimerRunning) return;
    const intervalId = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsTimerRunning(false);
          setTimerFinished(true);
          if (!isMuted) playWebAudioTone('finish');
          return 0;
        }
        const next = prev - 1;
        if (!isMuted && next <= 5 && next > 0) {
          playWebAudioTone('tick');
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [isTimerRunning, isMuted]);

  const animateDieRoll = useCallback(
    (targetMode: LetterDieMode) => {
      if (dieTimerRef.current !== null) {
        window.clearInterval(dieTimerRef.current);
        dieTimerRef.current = null;
      }

      const finalLetter = rollScattergoriesLetter(targetMode, letter);
      if (prefersReducedMotion()) {
        setLetter(finalLetter);
        setIsRollingDie(false);
        return finalLetter;
      }

      const pool = targetMode === 'standard20' ? STANDARD_DIE_LETTERS : FULL_ALPHABET_LETTERS;
      setIsRollingDie(true);
      let tick = 0;
      dieTimerRef.current = window.setInterval(() => {
        tick += 1;
        if (tick >= ROLL_ANIMATION_STEPS) {
          if (dieTimerRef.current !== null) {
            window.clearInterval(dieTimerRef.current);
            dieTimerRef.current = null;
          }
          setLetter(finalLetter);
          setIsRollingDie(false);
        } else {
          setLetter(pool[randomInt(pool.length)]);
        }
      }, ROLL_STEP_MS);

      return finalLetter;
    },
    [letter]
  );

  const handleNewRound = () => {
    const currentIds = new Set(cardItems.map((item) => item.id));
    const nextCard = drawScattergoriesCard(pack, CARD_CATEGORY_COUNT, currentIds);
    setCardItems(toCardItems(nextCard));
    setEditingIndex(null);
    setRoundNumber((prev) => prev + 1);
    setIsTimerRunning(false);
    setTimerFinished(false);
    setSecondsLeft(timerPreset);
    animateDieRoll(dieMode);
  };

  const handleRollLetterOnly = () => {
    animateDieRoll(dieMode);
  };

  const handleNewListOnly = () => {
    const currentIds = new Set(cardItems.map((item) => item.id));
    const nextCard = drawScattergoriesCard(pack, CARD_CATEGORY_COUNT, currentIds);
    setCardItems(toCardItems(nextCard));
    setEditingIndex(null);
  };

  const handleSelectPack = (nextPack: ScattergoriesPackId) => {
    setPack(nextPack);
    const nextCard = drawScattergoriesCard(nextPack, CARD_CATEGORY_COUNT);
    setCardItems(toCardItems(nextCard));
    setEditingIndex(null);
  };

  const handleDieModeChange = (nextMode: LetterDieMode) => {
    setDieMode(nextMode);
    if (
      nextMode === 'standard20' &&
      (EXCLUDED_STANDARD_LETTERS as readonly string[]).includes(letter)
    ) {
      setLetter(rollScattergoriesLetter('standard20'));
    }
  };

  const handleRerollSingle = (index: number) => {
    const usedIds = new Set(cardItems.map((item) => item.id));
    const current = cardItems[index];
    const replacement = pickReplacementCategory(pack, usedIds, current.id);
    setCardItems((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...replacement, scoreState: 'unmarked' } : item
      )
    );
    if (editingIndex === index) {
      setEditingIndex(null);
    }
  };

  const handleStartEdit = (index: number) => {
    setEditingIndex(index);
    setEditingText(cardItems[index].text);
  };

  const handleSaveEdit = (index: number) => {
    const trimmed = editingText.trim();
    if (!trimmed) {
      setEditingIndex(null);
      return;
    }
    setCardItems((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, text: trimmed, isCustom: true } : item
      )
    );
    setEditingIndex(null);
  };

  const handleSetScoreState = (index: number, nextState: ItemScoreState) => {
    setCardItems((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item;
        const resolved: ItemScoreState = item.scoreState === nextState ? 'unmarked' : nextState;
        return { ...item, scoreState: resolved };
      })
    );
  };

  const handleClearScoreMarks = () => {
    setCardItems((prev) => prev.map((item) => ({ ...item, scoreState: 'unmarked' })));
  };

  const handleSelectTimerPreset = (presetSeconds: number) => {
    setTimerPreset(presetSeconds);
    setSecondsLeft(presetSeconds);
    setIsTimerRunning(false);
    setTimerFinished(false);
  };

  const handleToggleTimer = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(timerPreset);
      setTimerFinished(false);
      setIsTimerRunning(true);
      return;
    }
    setTimerFinished(false);
    setIsTimerRunning((prev) => !prev);
  };

  const handleResetTimer = () => {
    setIsTimerRunning(false);
    setTimerFinished(false);
    setSecondsLeft(timerPreset);
  };

  // Card scoring summary
  const cardStats = useMemo(() => {
    let validCount = 0;
    let alliterationCount = 0;
    let duplicateCount = 0;
    let totalPoints = 0;
    for (const item of cardItems) {
      if (item.scoreState === 'valid') {
        validCount += 1;
        totalPoints += 1;
      } else if (item.scoreState === 'alliteration') {
        alliterationCount += 1;
        totalPoints += 2;
      } else if (item.scoreState === 'duplicate') {
        duplicateCount += 1;
      }
    }
    return { validCount, alliterationCount, duplicateCount, totalPoints };
  }, [cardItems]);

  // Multiplayer scoreboard handlers
  const handleAddPlayer = () => {
    const trimmed = newPlayerName.trim();
    const fallbackName = t('defaultPlayerN', { index: players.length + 1 });
    const name = trimmed || fallbackName;
    const id = `p-${Date.now()}-${randomInt(10000)}`;
    setPlayers((prev) => [
      ...prev,
      { id, name, score: 0, alliterationBonuses: 0, roundScores: [] },
    ]);
    setNewPlayerName('');
  };

  const handleRemovePlayer = (id: string) => {
    setPlayers((prev) => prev.filter((player) => player.id !== id));
  };

  const handleAdjustPlayerScore = (id: string, delta: number, isAlliteration = false) => {
    setPlayers((prev) =>
      prev.map((player) => {
        if (player.id !== id) return player;
        const nextScore = Math.max(0, player.score + delta);
        return {
          ...player,
          score: nextScore,
          alliterationBonuses: isAlliteration
            ? player.alliterationBonuses + 1
            : player.alliterationBonuses,
        };
      })
    );
  };

  const handleAwardCardToPlayer = (id: string) => {
    if (cardStats.totalPoints <= 0) return;
    setPlayers((prev) =>
      prev.map((player) => {
        if (player.id !== id) return player;
        return {
          ...player,
          score: player.score + cardStats.totalPoints,
          alliterationBonuses: player.alliterationBonuses + cardStats.alliterationCount,
          roundScores: [...player.roundScores.slice(-9), cardStats.totalPoints],
        };
      })
    );
  };

  const handleResetScores = () => {
    setPlayers((prev) =>
      prev.map((player) => ({
        ...player,
        score: 0,
        alliterationBonuses: 0,
        roundScores: [],
      }))
    );
  };

  // Save current round to local history
  const handleSaveRound = () => {
    const playerSummary = players.map((p) => `${p.name}: ${p.score}`).join(' | ');
    const entry: SavedRound = {
      id: `round-${Date.now()}-${randomInt(10000)}`,
      roundNumber,
      letter,
      dieMode,
      pack,
      cardPoints: cardStats.totalPoints,
      categories: cardItems.map((item) => ({
        text: item.text,
        scoreState: item.scoreState,
      })),
      playerSummary,
      savedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setHistory((prev) => [entry, ...prev].slice(0, MAX_HISTORY_ROUNDS));
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleLoadHistoryRound = (entry: SavedRound) => {
    setLetter(entry.letter);
    setDieMode(entry.dieMode);
    setPack(entry.pack);
    setRoundNumber(entry.roundNumber);
    setCardItems(
      entry.categories.map((cat, idx) => ({
        id: `hist-${entry.id}-${idx}`,
        pack: entry.pack === 'all' ? 'classic' : entry.pack,
        text: cat.text,
        scoreState: cat.scoreState,
      }))
    );
    setEditingIndex(null);
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const packLabel = useCallback(
    (packId: ScattergoriesPackId): string => {
      switch (packId) {
        case 'all':
          return t('packAll');
        case 'classic':
          return t('packClassic');
        case 'classroom':
          return t('packClassroom');
        case 'party':
          return t('packParty');
        case 'popGeek':
          return t('packPopGeek');
      }
    },
    [t]
  );

  const scoreStateLabel = useCallback(
    (state: ItemScoreState): string => {
      switch (state) {
        case 'valid':
          return t('stateValid');
        case 'alliteration':
          return t('stateAlliteration');
        case 'duplicate':
          return t('stateDuplicate');
        default:
          return t('stateUnmarked');
      }
    },
    [t]
  );

  const buildPlainText = useCallback(() => {
    const header = t('txtHeader', {
      round: roundNumber,
      letter,
      pack: packLabel(pack),
      points: cardStats.totalPoints,
    });
    const lines = cardItems.map((item, idx) => {
      const pts = pointsForState(item.scoreState);
      const status = item.scoreState === 'unmarked' ? '' : ` [${scoreStateLabel(item.scoreState)}: +${pts}]`;
      return `${idx + 1}. ${item.text}${status}`;
    });
    const scoreBlock =
      players.length > 0
        ? [
            '',
            t('scoreboardHeading'),
            ...players.map((p) => `- ${p.name}: ${p.score}`),
          ]
        : [];
    return [header, '', ...lines, ...scoreBlock].join('\n');
  }, [cardItems, cardStats.totalPoints, letter, pack, packLabel, players, roundNumber, scoreStateLabel, t]);

  const buildCsv = useCallback(() => {
    const headerRow = [
      t('csvRound'),
      t('csvLetter'),
      t('csvIndex'),
      t('csvCategory'),
      t('csvStatus'),
      t('csvPoints'),
    ]
      .map(csvCell)
      .join(',');

    const itemRows = cardItems.map((item, idx) =>
      [
        String(roundNumber),
        letter,
        String(idx + 1),
        item.text,
        scoreStateLabel(item.scoreState),
        String(pointsForState(item.scoreState)),
      ]
        .map(csvCell)
        .join(',')
    );

    return [headerRow, ...itemRows].join('\n');
  }, [cardItems, letter, roundNumber, scoreStateLabel, t]);

  const timerProgressPct = timerPreset > 0 ? Math.max(0, Math.min(100, (secondsLeft / timerPreset) * 100)) : 0;
  const timerBarColor =
    secondsLeft === 0
      ? 'bg-rose-600'
      : secondsLeft <= 15
        ? 'bg-rose-500'
        : secondsLeft <= Math.floor(timerPreset * 0.35)
          ? 'bg-amber-500'
          : 'bg-emerald-500';

  const packOptions: ScattergoriesPackId[] = ['all', 'classic', 'classroom', 'party', 'popGeek'];

  const renderCategoryRows = (largeView: boolean) => (
    <ol className={largeView ? 'grid grid-cols-1 md:grid-cols-2 gap-3' : 'space-y-2'}>
      {cardItems.map((item, idx) => {
        const isEditing = !largeView && editingIndex === idx;
        const isDuplicate = item.scoreState === 'duplicate';
        const isAlliteration = item.scoreState === 'alliteration';
        const isValid = item.scoreState === 'valid';

        const rowTone = isDuplicate
          ? 'border-rose-200 bg-rose-50/60'
          : isAlliteration
            ? 'border-amber-300 bg-amber-50/70'
            : isValid
              ? 'border-emerald-200 bg-emerald-50/60'
              : 'border-neutral-200 bg-white hover:border-neutral-300';

        return (
          <li
            key={`${item.id}-${idx}`}
            className={`rounded-xl border transition-colors min-w-0 ${rowTone} ${
              largeView ? 'p-3.5 sm:p-4' : 'p-2.5 sm:p-3'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                <span
                  dir="ltr"
                  className={`inline-flex shrink-0 items-center justify-center rounded-lg font-bold tabular-nums ${
                    largeView
                      ? 'h-8 w-8 text-base bg-primary-600 text-white'
                      : 'h-7 w-7 text-xs bg-neutral-100 text-neutral-700'
                  }`}
                >
                  {idx + 1}
                </span>

                {isEditing ? (
                  <div className="flex flex-wrap items-center gap-1.5 flex-1 min-w-0">
                    <input
                      type="text"
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveEdit(idx);
                        if (e.key === 'Escape') setEditingIndex(null);
                      }}
                      dir="auto"
                      aria-label={t('editCategoryAria', { index: idx + 1 })}
                      className="flex-1 min-w-[140px] rounded-lg border border-primary-300 bg-white px-2.5 py-1 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveEdit(idx)}
                      className="rounded-lg bg-primary-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-primary-700"
                    >
                      {t('saveEditButton')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingIndex(null)}
                      className="rounded-lg border border-neutral-300 bg-white px-2 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
                    >
                      {t('cancelEditButton')}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => !largeView && handleRerollSingle(idx)}
                    title={largeView ? undefined : t('clickToRerollHint')}
                    dir="auto"
                    className={`text-start flex-1 min-w-0 break-words leading-snug ${
                      largeView
                        ? 'text-base sm:text-lg font-semibold text-neutral-900 cursor-default'
                        : 'text-sm sm:text-base font-medium text-neutral-900 hover:text-primary-700 transition-colors'
                    } ${isDuplicate ? 'line-through text-neutral-400' : ''}`}
                  >
                    {item.text}
                  </button>
                )}
              </div>

              {!largeView && !isEditing && (
                <div className="flex flex-wrap items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleSetScoreState(idx, 'valid')}
                    aria-pressed={isValid}
                    title={t('markValidTitle')}
                    dir="ltr"
                    className={`rounded-md border px-2 py-1 text-xs font-semibold transition-colors ${
                      isValid
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-neutral-200 bg-white text-neutral-600 hover:border-emerald-300 hover:text-emerald-700'
                    }`}
                  >
                    +1
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetScoreState(idx, 'alliteration')}
                    aria-pressed={isAlliteration}
                    title={t('markAlliterationTitle')}
                    dir="ltr"
                    className={`rounded-md border px-2 py-1 text-xs font-semibold transition-colors ${
                      isAlliteration
                        ? 'border-amber-500 bg-amber-500 text-white'
                        : 'border-neutral-200 bg-white text-neutral-600 hover:border-amber-300 hover:text-amber-700'
                    }`}
                  >
                    +2
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetScoreState(idx, 'duplicate')}
                    aria-pressed={isDuplicate}
                    title={t('markDuplicateTitle')}
                    dir="ltr"
                    className={`rounded-md border px-2 py-1 text-xs font-semibold transition-colors ${
                      isDuplicate
                        ? 'border-rose-600 bg-rose-600 text-white'
                        : 'border-neutral-200 bg-white text-neutral-600 hover:border-rose-300 hover:text-rose-700'
                    }`}
                  >
                    0
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRerollSingle(idx)}
                    aria-label={t('rerollItemAria', { index: idx + 1 })}
                    title={t('rerollSingleButton')}
                    className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
                  >
                    {t('rerollShort')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStartEdit(idx)}
                    aria-label={t('editCategoryAria', { index: idx + 1 })}
                    title={t('editButton')}
                    className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
                  >
                    {t('editButton')}
                  </button>
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );

  return (
    <div className="space-y-6 min-w-0">
      {/* Top Control Bar: Die Mode, Theme Packs & Quick Actions */}
      <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start min-w-0">
          {/* Left: 20-Sided Letter Die & Timer Hero */}
          <div className="lg:col-span-5 space-y-4 min-w-0">
            {/* Letter Die Card */}
            <div className="rounded-2xl border border-primary-100 bg-gradient-to-br from-primary-50/80 via-white to-primary-50/40 p-4 min-w-0">
              <div className="flex items-center justify-between gap-2 min-w-0">
                <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-primary-700">
                  {dieMode === 'standard20' ? t('dieStandardLabel') : t('dieFull26Label')}
                </span>
                <span
                  dir="ltr"
                  className="rounded-full bg-white border border-primary-200 px-2.5 py-0.5 text-xs font-semibold text-primary-700 tabular-nums"
                >
                  {t('roundBadge', { round: roundNumber })}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-4 min-w-0">
                <div
                  dir="ltr"
                  aria-live="polite"
                  className={`flex h-20 w-20 sm:h-24 sm:w-24 shrink-0 items-center justify-center rounded-2xl border-2 border-primary-500 bg-primary-600 text-5xl sm:text-6xl font-black text-white shadow-md select-none transition-transform ${
                    isRollingDie ? 'scale-105 rotate-3' : ''
                  }`}
                >
                  {letter}
                </div>
                <div className="flex-1 min-w-[140px] space-y-2">
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleDieModeChange('standard20')}
                      aria-pressed={dieMode === 'standard20'}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                        dieMode === 'standard20'
                          ? 'border-primary-600 bg-primary-600 text-white'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                      }`}
                    >
                      {t('mode20Button')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDieModeChange('full26')}
                      aria-pressed={dieMode === 'full26'}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                        dieMode === 'full26'
                          ? 'border-primary-600 bg-primary-600 text-white'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                      }`}
                    >
                      {t('mode26Button')}
                    </button>
                  </div>
                  <p dir="auto" className="text-xs text-neutral-600 break-words">
                    {dieMode === 'standard20' ? t('excludedLettersNote') : t('all26LettersNote')}
                  </p>
                  {dieMode === 'standard20' && (
                    <div dir="ltr" className="flex flex-wrap gap-1">
                      {EXCLUDED_STANDARD_LETTERS.map((excluded) => (
                        <span
                          key={excluded}
                          className="inline-flex h-5 w-5 items-center justify-center rounded bg-neutral-100 text-[11px] font-semibold text-neutral-400 line-through"
                        >
                          {excluded}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Countdown Timer Card */}
            <div className="rounded-2xl border border-neutral-200 bg-neutral-50/70 p-4 min-w-0 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
                  {t('timerLabel')}
                </span>
                <div className="flex flex-wrap gap-1" dir="ltr">
                  {TIMER_PRESETS_SECONDS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handleSelectTimerPreset(preset)}
                      aria-pressed={timerPreset === preset}
                      className={`rounded-md border px-2 py-0.5 text-xs font-semibold tabular-nums transition-colors ${
                        timerPreset === preset
                          ? 'border-primary-600 bg-primary-600 text-white'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      {preset}s
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
                <div
                  dir="ltr"
                  className={`text-3xl sm:text-4xl font-black tabular-nums tracking-tight ${
                    secondsLeft === 0
                      ? 'text-rose-600'
                      : secondsLeft <= 15
                        ? 'text-rose-500'
                        : 'text-neutral-900'
                  }`}
                >
                  {formatClock(secondsLeft)}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleToggleTimer}
                    className="btn btn-primary text-xs py-1.5 px-3"
                  >
                    {isTimerRunning ? t('timerPause') : t('timerStart')}
                  </button>
                  <button
                    type="button"
                    onClick={handleResetTimer}
                    className="btn btn-secondary text-xs py-1.5 px-3"
                  >
                    {t('timerReset')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsMuted((prev) => !prev)}
                    aria-pressed={isMuted}
                    className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
                  >
                    {isMuted ? t('soundOff') : t('soundOn')}
                  </button>
                </div>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-200">
                <div
                  className={`h-full transition-all duration-300 ${timerBarColor}`}
                  style={{ width: `${timerProgressPct}%` }}
                />
              </div>

              {timerFinished && (
                <p dir="auto" role="status" className="text-xs font-semibold text-rose-600">
                  {t('timesUpNotice')}
                </p>
              )}
            </div>
          </div>

          {/* Right: Theme Pack Selector & Primary Action Buttons */}
          <div className="lg:col-span-7 space-y-4 min-w-0">
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span dir="auto" className="text-sm font-semibold text-neutral-800">
                  {t('themePackLabel')}
                </span>
                <span dir="auto" className="text-xs text-neutral-500">
                  {t('bankSizeNote', { count: PACK_COUNTS[pack] })}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {packOptions.map((packId) => {
                  const active = pack === packId;
                  return (
                    <button
                      key={packId}
                      type="button"
                      onClick={() => handleSelectPack(packId)}
                      aria-pressed={active}
                      className={`rounded-xl border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                        active
                          ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300 hover:bg-primary-50/40'
                      }`}
                    >
                      <span dir="auto">{packLabel(packId)}</span>{' '}
                      <span
                        dir="ltr"
                        className={`text-[11px] tabular-nums ${
                          active ? 'text-primary-100' : 'text-neutral-400'
                        }`}
                      >
                        ({PACK_COUNTS[packId]})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={handleNewRound}
                className="btn btn-primary text-sm py-2.5 px-4"
              >
                {t('newRoundButton')}
              </button>
              <button
                type="button"
                onClick={handleRollLetterOnly}
                className="btn btn-secondary text-sm py-2.5 px-3.5"
              >
                {t('rollLetterButton')}
              </button>
              <button
                type="button"
                onClick={handleNewListOnly}
                className="btn btn-secondary text-sm py-2.5 px-3.5"
              >
                {t('newListButton')}
              </button>
              <button
                type="button"
                onClick={() => setIsPresentationMode(true)}
                className="btn btn-secondary text-sm py-2.5 px-3.5"
              >
                {t('presentationButton')}
              </button>
            </div>

            {/* Active Scoring Helper Bar */}
            <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 min-w-0 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span dir="auto" className="text-xs font-semibold text-neutral-700">
                  {t('scoringLegendTitle')}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    dir="ltr"
                    className="rounded-md bg-primary-600 px-2 py-0.5 text-xs font-bold text-white tabular-nums"
                  >
                    {t('roundPointsBadge', { points: cardStats.totalPoints })}
                  </span>
                  <button
                    type="button"
                    onClick={handleClearScoreMarks}
                    className="text-xs font-medium text-neutral-600 underline hover:text-neutral-900"
                  >
                    {t('clearMarksButton')}
                  </button>
                </div>
              </div>
              <p dir="auto" className="text-xs text-neutral-600 break-words">
                {t('scoringLegendHint')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main 12-Category Card Result Region */}
      <section
        aria-live="polite"
        aria-labelledby="scattergories-card-heading"
        className="card p-4 sm:p-6 bg-white min-w-0 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-4 min-w-0">
          <div className="min-w-0">
            <h2
              id="scattergories-card-heading"
              dir="auto"
              className="text-lg sm:text-xl font-bold text-neutral-900 break-words"
            >
              {t('resultsHeading', { letter, round: roundNumber })}
            </h2>
            <p dir="auto" className="mt-0.5 text-xs sm:text-sm text-neutral-500 break-words">
              {t('resultsSubheading', {
                pack: packLabel(pack),
                valid: cardStats.validCount,
                double: cardStats.alliterationCount,
                duplicates: cardStats.duplicateCount,
              })}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSaveRound}
              className="btn btn-secondary text-sm py-2 px-3.5"
            >
              {savedNotice ? t('roundSaved') : t('saveRoundButton')}
            </button>
            <ResultToolbar
              getText={buildPlainText}
              getCsv={buildCsv}
              fileName={`scattergories_round_${roundNumber}_${letter}`}
              labels={{
                copy: t('copyButton'),
                copied: t('copied'),
                exportTxt: t('exportTxt'),
                exportCsv: t('exportCsv'),
              }}
            />
          </div>
        </div>

        {renderCategoryRows(false)}
      </section>

      {/* Bottom 2-Column Utility Area: Multiplayer Scoreboard + Round History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-w-0">
        {/* Multiplayer Scoreboard */}
        <section
          aria-labelledby="scattergories-scoreboard-heading"
          className="card p-4 sm:p-6 bg-white min-w-0 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <h2
              id="scattergories-scoreboard-heading"
              dir="auto"
              className="text-lg font-bold text-neutral-900 break-words"
            >
              {t('scoreboardHeading')}
            </h2>
            <button
              type="button"
              onClick={handleResetScores}
              className="text-xs font-medium text-neutral-500 hover:text-neutral-800 underline"
            >
              {t('resetScoresButton')}
            </button>
          </div>

          <div className="flex flex-wrap gap-2 min-w-0">
            <input
              type="text"
              value={newPlayerName}
              onChange={(e) => setNewPlayerName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAddPlayer();
              }}
              placeholder={t('playerNamePlaceholder')}
              aria-label={t('playerNamePlaceholder')}
              dir="auto"
              className="flex-1 min-w-[140px] rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddPlayer}
              className="btn btn-secondary text-sm py-2 px-3.5"
            >
              {t('addPlayerButton')}
            </button>
          </div>

          {players.length === 0 ? (
            <p dir="auto" className="text-sm text-neutral-500">
              {t('emptyPlayersHint')}
            </p>
          ) : (
            <div className="space-y-2.5">
              {players.map((player) => (
                <div
                  key={player.id}
                  className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-3 min-w-0 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                    <div className="min-w-0">
                      <p dir="auto" className="font-semibold text-neutral-900 break-words">
                        {player.name}
                      </p>
                      <p dir="auto" className="text-xs text-neutral-500">
                        {t('playerBonusMeta', { bonuses: player.alliterationBonuses })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        dir="ltr"
                        className="rounded-lg bg-white border border-neutral-200 px-2.5 py-1 text-base font-black text-primary-700 tabular-nums"
                      >
                        {player.score}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemovePlayer(player.id)}
                        aria-label={t('removePlayerAria', { name: player.name })}
                        className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs text-neutral-500 hover:border-rose-300 hover:text-rose-600"
                      >
                        ×
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleAdjustPlayerScore(player.id, 1, false)}
                      dir="ltr"
                      className="rounded-md border border-emerald-200 bg-white px-2 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                    >
                      +1
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdjustPlayerScore(player.id, 2, true)}
                      title={t('markAlliterationTitle')}
                      dir="ltr"
                      className="rounded-md border border-amber-200 bg-white px-2 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-50"
                    >
                      +2 ★
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdjustPlayerScore(player.id, -1, false)}
                      dir="ltr"
                      className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs font-semibold text-neutral-600 hover:bg-neutral-100"
                    >
                      -1
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAwardCardToPlayer(player.id)}
                      disabled={cardStats.totalPoints === 0}
                      className="rounded-md border border-primary-200 bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700 hover:bg-primary-100 disabled:opacity-40"
                    >
                      {t('applyCardPointsButton', { points: cardStats.totalPoints })}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Multi-Round History */}
        <section
          aria-labelledby="scattergories-history-heading"
          className="card p-4 sm:p-6 bg-white min-w-0 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <h2
              id="scattergories-history-heading"
              dir="auto"
              className="text-lg font-bold text-neutral-900 break-words"
            >
              {t('historyHeading')}
            </h2>
            {history.length > 0 && (
              <button
                type="button"
                onClick={handleClearHistory}
                className="text-xs font-medium text-neutral-500 hover:text-neutral-800 underline"
              >
                {t('clearHistoryButton')}
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <p dir="auto" className="text-sm text-neutral-500">
              {t('emptyHistoryHint')}
            </p>
          ) : (
            <div className="space-y-2.5 max-h-[360px] overflow-y-auto pe-1">
              {history.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-3 min-w-0 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        dir="ltr"
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary-600 text-sm font-black text-white"
                      >
                        {entry.letter}
                      </span>
                      <div className="min-w-0">
                        <p dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                          {t('historyItemTitle', {
                            round: entry.roundNumber,
                            pack: packLabel(entry.pack),
                          })}
                        </p>
                        <p dir="ltr" className="text-xs text-neutral-500 tabular-nums">
                          {entry.savedAt} · +{entry.cardPoints}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleLoadHistoryRound(entry)}
                      className="rounded-lg border border-neutral-300 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
                    >
                      {t('loadRoundButton')}
                    </button>
                  </div>
                  <p dir="auto" className="text-xs text-neutral-600 line-clamp-2 break-words">
                    {entry.categories
                      .slice(0, 4)
                      .map((c) => c.text)
                      .join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Presentation / Full-Card Projection Overlay */}
      {isPresentationMode && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="scattergories-presentation-title"
          className="fixed inset-0 z-50 overflow-y-auto bg-neutral-950/90 p-3 sm:p-6"
        >
          <div className="mx-auto max-w-5xl rounded-2xl bg-white p-4 sm:p-6 shadow-2xl space-y-5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-4 min-w-0">
              <div className="flex flex-wrap items-center gap-3 min-w-0">
                <div
                  dir="ltr"
                  className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-2xl bg-primary-600 text-4xl sm:text-5xl font-black text-white shadow"
                >
                  {letter}
                </div>
                <div className="min-w-0">
                  <h2
                    id="scattergories-presentation-title"
                    dir="auto"
                    className="text-xl sm:text-2xl font-bold text-neutral-900 break-words"
                  >
                    {t('presentationHeading', { round: roundNumber, letter })}
                  </h2>
                  <p dir="auto" className="text-sm text-neutral-500">
                    {packLabel(pack)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  dir="ltr"
                  className={`rounded-xl border px-3 py-1.5 text-2xl sm:text-3xl font-black tabular-nums ${
                    secondsLeft <= 15
                      ? 'border-rose-300 bg-rose-50 text-rose-600'
                      : 'border-neutral-200 bg-neutral-50 text-neutral-900'
                  }`}
                >
                  {formatClock(secondsLeft)}
                </span>
                <button
                  type="button"
                  onClick={handleToggleTimer}
                  className="btn btn-primary text-sm py-2 px-3.5"
                >
                  {isTimerRunning ? t('timerPause') : t('timerStart')}
                </button>
                <button
                  type="button"
                  onClick={handleNewRound}
                  className="btn btn-secondary text-sm py-2 px-3.5"
                >
                  {t('newRoundButton')}
                </button>
                <button
                  type="button"
                  onClick={() => setIsPresentationMode(false)}
                  className="rounded-xl border border-neutral-300 bg-neutral-100 px-3.5 py-2 text-sm font-semibold text-neutral-800 hover:bg-neutral-200"
                >
                  {t('exitPresentationButton')}
                </button>
              </div>
            </div>

            {renderCategoryRows(true)}
          </div>
        </div>
      )}
    </div>
  );
}
