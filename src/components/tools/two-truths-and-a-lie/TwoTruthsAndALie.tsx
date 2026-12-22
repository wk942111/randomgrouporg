'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  buildChallengeUrl,
  createShuffledDeckOrder,
  createShuffledRound,
  decodeRoundToken,
  encodeRoundToken,
  formatCountdown,
  PROMPT_CARD_KEYS,
  reshuffleRound,
  TIMER_PRESETS,
  TWO_TRUTHS_SCENARIOS,
  twoTruthsHash,
  type PromptCardKey,
  type ShuffledRound,
  type TimerPreset,
  type TwoTruthsScenario,
} from '@/utils/twoTruthsData';

type ActiveTab = 'creator' | 'deck';

interface ScorePlayer {
  id: string;
  name: string;
  caught: number;
  fooled: number;
}

interface DeckState {
  order: PromptCardKey[];
  pointer: number;
  cycled: boolean;
}

const SCENARIO_LABEL_KEYS: Record<TwoTruthsScenario, string> = {
  work: 'scenarioWork',
  school: 'scenarioSchool',
  friends: 'scenarioFriends',
  family: 'scenarioFamily',
};

function makeInitialDecks(): Record<TwoTruthsScenario, DeckState> {
  return {
    work: { order: [...PROMPT_CARD_KEYS], pointer: 0, cycled: false },
    school: { order: [...PROMPT_CARD_KEYS], pointer: 0, cycled: false },
    friends: { order: [...PROMPT_CARD_KEYS], pointer: 0, cycled: false },
    family: { order: [...PROMPT_CARD_KEYS], pointer: 0, cycled: false },
  };
}

export function TwoTruthsAndALie() {
  const t = useTranslations('tools.twoTruthsAndALie.ui');

  // Workspace tab: Shuffle & Hide Creator vs. Icebreaker Prompt Deck
  const [activeTab, setActiveTab] = useState<ActiveTab>('creator');

  // Creator inputs
  const [author, setAuthor] = useState('');
  const [truth1, setTruth1] = useState('');
  const [truth2, setTruth2] = useState('');
  const [lie, setLie] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Active shuffled round & guessing state
  const [activeRound, setActiveRound] = useState<ShuffledRound | null>(null);
  const [isSharedChallenge, setIsSharedChallenge] = useState(false);
  const [selectedGuess, setSelectedGuess] = useState<0 | 1 | 2 | null>(null);
  const [votes, setVotes] = useState<[number, number, number]>([0, 0, 0]);
  const [revealed, setRevealed] = useState(false);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copyTimerRef = useRef<number | null>(null);

  // Prompt Deck state (without-replacement per scenario)
  const [scenario, setScenario] = useState<TwoTruthsScenario>('work');
  const [decks, setDecks] = useState<Record<TwoTruthsScenario, DeckState>>(makeInitialDecks);

  // Multi-player round timer (30s / 60s / 90s / 120s)
  const [timerPreset, setTimerPreset] = useState<TimerPreset>(60);
  const [secondsLeft, setSecondsLeft] = useState<number>(60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Dual-dimension party scoreboard (caught lies + fooled the group)
  const [players, setPlayers] = useState<ScorePlayer[]>(() => [
    { id: 'p-1', name: t('defaultPlayer1'), caught: 0, fooled: 0 },
    { id: 'p-2', name: t('defaultPlayer2'), caught: 0, fooled: 0 },
  ]);
  const [newPlayerName, setNewPlayerName] = useState('');
  const nextPlayerIdRef = useRef(3);

  // Initialize shuffled prompt deck orders on client & check privateHash shared link
  useEffect(() => {
    setDecks({
      work: { order: createShuffledDeckOrder(), pointer: 0, cycled: false },
      school: { order: createShuffledDeckOrder(), pointer: 0, cycled: false },
      friends: { order: createShuffledDeckOrder(), pointer: 0, cycled: false },
      family: { order: createShuffledDeckOrder(), pointer: 0, cycled: false },
    });

    const loadSharedToken = () => {
      const token = twoTruthsHash.read();
      if (!token) return;
      const decoded = decodeRoundToken(token);
      if (!decoded) return;
      twoTruthsHash.remember(token);
      setActiveRound(decoded);
      setIsSharedChallenge(true);
      setSelectedGuess(null);
      setVotes([0, 0, 0]);
      setRevealed(false);
      setActiveTab('creator');
    };

    loadSharedToken();
    window.addEventListener('hashchange', loadSharedToken);
    return () => {
      window.removeEventListener('hashchange', loadSharedToken);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  // Countdown tick effect
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const currentDeck = decks[scenario];
  const currentCardKey = currentDeck.order[currentDeck.pointer] ?? 'c1';

  const topScore = useMemo(() => {
    let best = 0;
    for (const player of players) {
      const total = player.caught + player.fooled;
      if (total > best) best = total;
    }
    return best;
  }, [players]);

  const handleLoadSample = () => {
    setAuthor(t('sampleAuthor'));
    setTruth1(t('sampleTruth1'));
    setTruth2(t('sampleTruth2'));
    setLie(t('sampleLie'));
    setFormError(null);
  };

  const handleClearForm = () => {
    setAuthor('');
    setTruth1('');
    setTruth2('');
    setLie('');
    setFormError(null);
  };

  const handleShuffleAndHide = () => {
    const round = createShuffledRound({ author, truth1, truth2, lie });
    if (!round) {
      setFormError(t('errorMissingStatements'));
      return;
    }
    setFormError(null);
    setActiveRound(round);
    setIsSharedChallenge(false);
    setSelectedGuess(null);
    setVotes([0, 0, 0]);
    setRevealed(false);
    setCopyStatus('idle');
    twoTruthsHash.forget();
  };

  const handleReshuffle = () => {
    if (!activeRound) return;
    setActiveRound(reshuffleRound(activeRound));
    setSelectedGuess(null);
    setVotes([0, 0, 0]);
    setRevealed(false);
    setCopyStatus('idle');
  };

  const handleExitRoundToEdit = () => {
    if (isSharedChallenge) {
      twoTruthsHash.forget();
      setIsSharedChallenge(false);
    }
    setActiveRound(null);
    setSelectedGuess(null);
    setVotes([0, 0, 0]);
    setRevealed(false);
    setCopyStatus('idle');
  };

  const handleAdjustVote = (index: 0 | 1 | 2, delta: number) => {
    setVotes((prev) => {
      const next: [number, number, number] = [prev[0], prev[1], prev[2]];
      next[index] = Math.max(0, next[index] + delta);
      return next;
    });
  };

  const handleCopyChallengeLink = async () => {
    if (!activeRound) return;
    const token = encodeRoundToken(activeRound);
    if (!token) {
      setCopyStatus('failed');
      return;
    }
    const url = buildChallengeUrl(token);
    try {
      await navigator.clipboard.writeText(url);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('failed');
    }
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopyStatus('idle'), 2400);
  };

  const handleDrawNextPrompt = () => {
    setDecks((prev) => {
      const cur = prev[scenario];
      if (cur.pointer + 1 < cur.order.length) {
        return {
          ...prev,
          [scenario]: {
            ...cur,
            pointer: cur.pointer + 1,
            cycled: false,
          },
        };
      }
      const lastKey = cur.order[cur.pointer];
      return {
        ...prev,
        [scenario]: {
          order: createShuffledDeckOrder(lastKey),
          pointer: 0,
          cycled: true,
        },
      };
    });
  };

  const handleResetDeck = () => {
    setDecks((prev) => ({
      ...prev,
      [scenario]: {
        order: createShuffledDeckOrder(),
        pointer: 0,
        cycled: false,
      },
    }));
  };

  const handleUseDeckExample = () => {
    setTruth1(t(`decks.${scenario}.${currentCardKey}.exampleTruth1`));
    setTruth2(t(`decks.${scenario}.${currentCardKey}.exampleTruth2`));
    setLie(t(`decks.${scenario}.${currentCardKey}.exampleLie`));
    setFormError(null);
    if (isSharedChallenge) {
      twoTruthsHash.forget();
      setIsSharedChallenge(false);
    }
    setActiveRound(null);
    setRevealed(false);
    setActiveTab('creator');
  };

  const handleSelectTimerPreset = (preset: TimerPreset) => {
    setTimerRunning(false);
    setTimerPreset(preset);
    setSecondsLeft(preset);
  };

  const handleToggleTimer = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(timerPreset);
      setTimerRunning(true);
      return;
    }
    setTimerRunning((prev) => !prev);
  };

  const handleResetTimer = () => {
    setTimerRunning(false);
    setSecondsLeft(timerPreset);
  };

  const handleAddPlayer = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = newPlayerName.trim();
    if (!trimmed) return;
    const id = `p-${nextPlayerIdRef.current++}`;
    setPlayers((prev) => [...prev, { id, name: trimmed.slice(0, 32), caught: 0, fooled: 0 }]);
    setNewPlayerName('');
  };

  const handleUpdateScore = (id: string, field: 'caught' | 'fooled', delta: number) => {
    setPlayers((prev) =>
      prev.map((player) =>
        player.id === id
          ? { ...player, [field]: Math.max(0, player[field] + delta) }
          : player
      )
    );
  };

  const handleRemovePlayer = (id: string) => {
    setPlayers((prev) => prev.filter((player) => player.id !== id));
  };

  const handleResetScores = () => {
    setPlayers((prev) => prev.map((player) => ({ ...player, caught: 0, fooled: 0 })));
  };

  const timerProgressPct =
    timerPreset > 0 ? Math.min(100, Math.max(0, (secondsLeft / timerPreset) * 100)) : 0;

  return (
    <div className="space-y-6 min-w-0">
      {/* Main Interactive Studio Card */}
      <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-5">
        {/* Mode Switcher Tabs */}
        <div
          role="tablist"
          className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2 rounded-xl bg-neutral-100 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'creator'}
            onClick={() => setActiveTab('creator')}
            className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors break-words ${
              activeTab === 'creator'
                ? 'bg-white text-primary-700 shadow-sm'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            {t('tabCreator')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'deck'}
            onClick={() => setActiveTab('deck')}
            className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors break-words ${
              activeTab === 'deck'
                ? 'bg-white text-primary-700 shadow-sm'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            {t('tabDeck')}
          </button>
        </div>

        {/* TAB 1: Shuffle & Hide Creator / Live & Remote Guessing Stage */}
        {activeTab === 'creator' && (
          <div className="space-y-5 min-w-0">
            {activeRound ? (
              <div className="space-y-4 min-w-0">
                {isSharedChallenge && (
                  <div className="rounded-xl border border-primary-200 bg-primary-50/70 p-3.5 flex flex-wrap items-center justify-between gap-3 min-w-0">
                    <p dir="auto" className="text-sm font-medium text-primary-900 break-words">
                      {activeRound.author
                        ? t('sharedBannerNamed', { author: activeRound.author })
                        : t('sharedBannerAnon')}
                    </p>
                    <button
                      type="button"
                      onClick={handleExitRoundToEdit}
                      className="rounded-lg border border-primary-300 bg-white px-3 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-50 transition-colors"
                    >
                      {t('createOwnButton')}
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-start justify-between gap-2 min-w-0">
                  <div className="min-w-0">
                    <h2 dir="auto" className="text-lg font-bold text-neutral-900 break-words">
                      {activeRound.author
                        ? `${activeRound.author} — ${t('guessHeading')}`
                        : t('guessHeading')}
                    </h2>
                    <p dir="auto" className="mt-1 text-sm text-neutral-600 break-words">
                      {t('guessSubtitle')}
                    </p>
                  </div>
                  <span
                    dir="auto"
                    className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-600 break-words"
                  >
                    {t('shuffleNote')}
                  </span>
                </div>

                {/* 3 Shuffled Statement Cards */}
                <div className="space-y-3 min-w-0">
                  {([0, 1, 2] as const).map((idx) => {
                    const isLie = revealed && activeRound.lieIndex === idx;
                    const isTruth = revealed && activeRound.lieIndex !== idx;
                    const isSelected = selectedGuess === idx;

                    let cardTone =
                      'border-neutral-200 bg-white hover:border-primary-300 hover:bg-primary-50/30';
                    if (isLie) {
                      cardTone = 'border-rose-400 bg-rose-50/80 ring-1 ring-rose-300';
                    } else if (isTruth) {
                      cardTone = 'border-emerald-300 bg-emerald-50/60';
                    } else if (isSelected) {
                      cardTone = 'border-primary-500 bg-primary-50/60 ring-1 ring-primary-400';
                    }

                    return (
                      <div
                        key={idx}
                        className={`rounded-xl border p-3.5 sm:p-4 transition-colors min-w-0 ${cardTone}`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2 min-w-0">
                          <button
                            type="button"
                            disabled={revealed}
                            onClick={() => setSelectedGuess(idx)}
                            className="flex-1 min-w-0 text-start focus:outline-none disabled:cursor-default"
                          >
                            <div className="flex flex-wrap items-center gap-2 mb-1.5">
                              <span
                                dir="ltr"
                                className="inline-flex items-center rounded-md bg-neutral-900 px-2 py-0.5 text-xs font-bold text-white tabular-nums"
                              >
                                #{idx + 1}
                              </span>
                              <span className="text-xs font-medium text-neutral-500">
                                {t('statementNumber', { index: idx + 1 })}
                              </span>
                              {isSelected && !revealed && (
                                <span className="rounded-full bg-primary-600 px-2 py-0.5 text-xs font-semibold text-white">
                                  {t('yourGuessBadge')}
                                </span>
                              )}
                              {isLie && (
                                <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-bold text-white">
                                  {t('badgeLie')}
                                </span>
                              )}
                              {isTruth && (
                                <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white">
                                  {t('badgeTruth')}
                                </span>
                              )}
                            </div>
                            <p
                              dir="auto"
                              className="text-base font-medium text-neutral-900 break-words leading-relaxed"
                            >
                              {activeRound.statements[idx]}
                            </p>
                          </button>

                          {/* Live Room Vote Counter */}
                          <div className="flex items-center gap-1.5 shrink-0 pt-1">
                            <button
                              type="button"
                              aria-label={t('removeVoteAria', { index: idx + 1 })}
                              onClick={() => handleAdjustVote(idx, -1)}
                              className="h-7 w-7 rounded-md border border-neutral-300 bg-white text-sm font-bold text-neutral-700 hover:bg-neutral-100"
                            >
                              −
                            </button>
                            <span
                              dir="ltr"
                              className="min-w-[3.5rem] text-center text-xs font-semibold text-neutral-700 tabular-nums"
                            >
                              {t('votesLabel', { count: votes[idx] })}
                            </span>
                            <button
                              type="button"
                              aria-label={t('addVoteAria', { index: idx + 1 })}
                              onClick={() => handleAdjustVote(idx, 1)}
                              className="h-7 w-7 rounded-md border border-neutral-300 bg-white text-sm font-bold text-neutral-700 hover:bg-neutral-100"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Live Reveal Announcement */}
                <div aria-live="polite" className="min-w-0">
                  {revealed && (
                    <div
                      className={`rounded-xl border p-3.5 text-sm font-semibold break-words ${
                        selectedGuess === activeRound.lieIndex
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                          : selectedGuess !== null
                            ? 'border-rose-300 bg-rose-50 text-rose-900'
                            : 'border-amber-300 bg-amber-50 text-amber-950'
                      }`}
                      dir="auto"
                    >
                      {selectedGuess === activeRound.lieIndex
                        ? t('resultCaught', { index: activeRound.lieIndex + 1 })
                        : selectedGuess !== null
                          ? t('resultFooled', { index: activeRound.lieIndex + 1 })
                          : t('resultRevealed', { index: activeRound.lieIndex + 1 })}
                    </div>
                  )}
                </div>

                {/* Action Bar */}
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  {!revealed && (
                    <button
                      type="button"
                      onClick={() => setRevealed(true)}
                      className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-colors"
                    >
                      {t('revealButton')}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleCopyChallengeLink}
                    className="rounded-lg border border-primary-300 bg-primary-50 px-3.5 py-2 text-sm font-semibold text-primary-800 hover:bg-primary-100 transition-colors"
                  >
                    {copyStatus === 'copied'
                      ? t('linkCopied')
                      : copyStatus === 'failed'
                        ? t('linkCopyFailed')
                        : t('copyLinkButton')}
                  </button>
                  {!isSharedChallenge && (
                    <button
                      type="button"
                      onClick={handleReshuffle}
                      className="rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
                    >
                      {t('reshuffleButton')}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleExitRoundToEdit}
                    className="rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
                  >
                    {t('editStatementsButton')}
                  </button>
                </div>
              </div>
            ) : (
              /* Statement Entry Form */
              <div className="space-y-4 min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-2 min-w-0">
                  <div className="min-w-0">
                    <h2 dir="auto" className="text-lg font-bold text-neutral-900 break-words">
                      {t('creatorHeading')}
                    </h2>
                    <p dir="auto" className="mt-1 text-sm text-neutral-600 break-words">
                      {t('creatorSubtitle')}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleLoadSample}
                      className="rounded-lg border border-neutral-300 bg-neutral-50 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 transition-colors"
                    >
                      {t('loadSampleButton')}
                    </button>
                    <button
                      type="button"
                      onClick={handleClearForm}
                      className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-600 hover:bg-neutral-50 transition-colors"
                    >
                      {t('clearFormButton')}
                    </button>
                  </div>
                </div>

                <div className="space-y-3 min-w-0">
                  <div>
                    <label
                      htmlFor="ttal-author"
                      className="block text-sm font-medium text-neutral-700 mb-1"
                    >
                      {t('authorLabel')}
                    </label>
                    <input
                      id="ttal-author"
                      type="text"
                      dir="auto"
                      maxLength={60}
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      placeholder={t('authorPlaceholder')}
                      className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="ttal-truth1"
                      className="block text-sm font-semibold text-emerald-800 mb-1"
                    >
                      {t('truth1Label')}
                    </label>
                    <textarea
                      id="ttal-truth1"
                      rows={2}
                      dir="auto"
                      maxLength={240}
                      value={truth1}
                      onChange={(e) => {
                        setTruth1(e.target.value);
                        setFormError(null);
                      }}
                      placeholder={t('truth1Placeholder')}
                      className="w-full rounded-lg border border-emerald-300 bg-emerald-50/30 px-3 py-2 text-sm text-neutral-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="ttal-truth2"
                      className="block text-sm font-semibold text-emerald-800 mb-1"
                    >
                      {t('truth2Label')}
                    </label>
                    <textarea
                      id="ttal-truth2"
                      rows={2}
                      dir="auto"
                      maxLength={240}
                      value={truth2}
                      onChange={(e) => {
                        setTruth2(e.target.value);
                        setFormError(null);
                      }}
                      placeholder={t('truth2Placeholder')}
                      className="w-full rounded-lg border border-emerald-300 bg-emerald-50/30 px-3 py-2 text-sm text-neutral-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="ttal-lie"
                      className="block text-sm font-semibold text-rose-800 mb-1"
                    >
                      {t('lieLabel')}
                    </label>
                    <textarea
                      id="ttal-lie"
                      rows={2}
                      dir="auto"
                      maxLength={240}
                      value={lie}
                      onChange={(e) => {
                        setLie(e.target.value);
                        setFormError(null);
                      }}
                      placeholder={t('liePlaceholder')}
                      className="w-full rounded-lg border border-rose-300 bg-rose-50/30 px-3 py-2 text-sm text-neutral-900 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200"
                    />
                  </div>
                </div>

                {formError && (
                  <p role="alert" dir="auto" className="text-sm font-medium text-rose-700">
                    {formError}
                  </p>
                )}

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={handleShuffleAndHide}
                    className="w-full sm:w-auto rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 transition-colors"
                  >
                    {t('shuffleHideButton')}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: 4-Scenario Without-Replacement Prompt Deck */}
        {activeTab === 'deck' && (
          <div className="space-y-4 min-w-0">
            <div className="min-w-0">
              <h2 dir="auto" className="text-lg font-bold text-neutral-900 break-words">
                {t('deckHeading')}
              </h2>
              <p dir="auto" className="mt-1 text-sm text-neutral-600 break-words">
                {t('deckSubtitle')}
              </p>
            </div>

            {/* Scenario Pills */}
            <div className="flex flex-wrap gap-2">
              {TWO_TRUTHS_SCENARIOS.map((item) => {
                const active = scenario === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setScenario(item)}
                    className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors ${
                      active
                        ? 'bg-primary-600 text-white'
                        : 'border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    {t(SCENARIO_LABEL_KEYS[item])}
                  </button>
                );
              })}
            </div>

            {/* Drawn Prompt Card */}
            <div
              aria-live="polite"
              className="rounded-xl border border-primary-200 bg-gradient-to-br from-primary-50/60 to-white p-4 sm:p-5 space-y-4 min-w-0"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-primary-100 px-2.5 py-0.5 text-xs font-semibold text-primary-800">
                  {t(SCENARIO_LABEL_KEYS[scenario])}
                </span>
                <span dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                  {t('cardCounter', {
                    current: currentDeck.pointer + 1,
                    total: currentDeck.order.length,
                  })}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 min-w-0">
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3 min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">
                    {t('truthIdeaLabel')}
                  </p>
                  <p dir="auto" className="mt-1 text-sm text-neutral-800 break-words">
                    {t(`decks.${scenario}.${currentCardKey}.truth`)}
                  </p>
                </div>
                <div className="rounded-lg border border-rose-200 bg-rose-50/50 p-3 min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wide text-rose-800">
                    {t('lieTwistLabel')}
                  </p>
                  <p dir="auto" className="mt-1 text-sm text-neutral-800 break-words">
                    {t(`decks.${scenario}.${currentCardKey}.lie`)}
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-neutral-200 bg-white p-3.5 space-y-1.5 min-w-0">
                <p className="text-xs font-bold uppercase tracking-wide text-neutral-500">
                  {t('exampleSetLabel')}
                </p>
                <ul className="space-y-1 text-sm text-neutral-800">
                  <li dir="auto" className="break-words">
                    <span className="font-semibold text-emerald-700">✓ </span>
                    {t(`decks.${scenario}.${currentCardKey}.exampleTruth1`)}
                  </li>
                  <li dir="auto" className="break-words">
                    <span className="font-semibold text-emerald-700">✓ </span>
                    {t(`decks.${scenario}.${currentCardKey}.exampleTruth2`)}
                  </li>
                  <li dir="auto" className="break-words">
                    <span className="font-semibold text-rose-700">✕ </span>
                    {t(`decks.${scenario}.${currentCardKey}.exampleLie`)}
                  </li>
                </ul>
              </div>

              {currentDeck.cycled && (
                <p dir="auto" className="text-xs font-medium text-primary-700">
                  {t('deckCycleNote')}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleDrawNextPrompt}
                  className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-colors"
                >
                  {t('drawPromptButton')}
                </button>
                <button
                  type="button"
                  onClick={handleUseDeckExample}
                  className="rounded-lg border border-primary-300 bg-white px-3.5 py-2 text-sm font-semibold text-primary-700 hover:bg-primary-50 transition-colors"
                >
                  {t('useExampleButton')}
                </button>
                <button
                  type="button"
                  onClick={handleResetDeck}
                  className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
                >
                  {t('resetDeckButton')}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Host Toolkit: Round Timer + Dual-Dimension Party Scoreboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-w-0">
        {/* Round Timer */}
        <section
          aria-labelledby="ttal-timer-heading"
          className="card p-4 sm:p-5 bg-white lg:col-span-5 min-w-0 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 id="ttal-timer-heading" dir="auto" className="text-base font-bold text-neutral-900">
              {t('timerHeading')}
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {TIMER_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  aria-label={t('timerPresetAria', { seconds: preset })}
                  onClick={() => handleSelectTimerPreset(preset)}
                  dir="ltr"
                  className={`rounded-md px-2 py-1 text-xs font-semibold tabular-nums transition-colors ${
                    timerPreset === preset
                      ? 'bg-primary-600 text-white'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  {preset}s
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-center space-y-3">
            <div
              dir="ltr"
              className={`text-4xl sm:text-5xl font-extrabold tracking-tight tabular-nums ${
                secondsLeft === 0 ? 'text-rose-600' : 'text-neutral-900'
              }`}
            >
              {formatCountdown(secondsLeft)}
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-200">
              <div
                className={`h-full transition-all duration-300 ${
                  secondsLeft <= 10 ? 'bg-rose-500' : 'bg-primary-600'
                }`}
                style={{ width: `${timerProgressPct}%` }}
              />
            </div>
            <div aria-live="polite" className="min-h-[1.25rem]">
              {secondsLeft === 0 && (
                <p dir="auto" className="text-xs font-semibold text-rose-700">
                  {t('timerDone')}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleTimer}
              className="flex-1 rounded-lg bg-primary-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-colors"
            >
              {timerRunning ? t('timerPause') : t('timerStart')}
            </button>
            <button
              type="button"
              onClick={handleResetTimer}
              className="rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
            >
              {t('timerReset')}
            </button>
          </div>
        </section>

        {/* Dual-Dimension Party Scoreboard */}
        <section
          aria-labelledby="ttal-scoreboard-heading"
          className="card p-4 sm:p-5 bg-white lg:col-span-7 min-w-0 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3
              id="ttal-scoreboard-heading"
              dir="auto"
              className="text-base font-bold text-neutral-900"
            >
              {t('scoreboardHeading')}
            </h3>
            {players.length > 0 && (
              <button
                type="button"
                onClick={handleResetScores}
                className="rounded-md border border-neutral-200 px-2.5 py-1 text-xs font-medium text-neutral-600 hover:bg-neutral-50"
              >
                {t('resetScoresButton')}
              </button>
            )}
          </div>

          {/* Add Player Form */}
          <form onSubmit={handleAddPlayer} className="flex flex-wrap gap-2 min-w-0">
            <input
              type="text"
              dir="auto"
              maxLength={32}
              value={newPlayerName}
              onChange={(e) => setNewPlayerName(e.target.value)}
              placeholder={t('playerNamePlaceholder')}
              className="flex-1 min-w-[140px] rounded-lg border border-neutral-300 px-3 py-1.5 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
            />
            <button
              type="submit"
              className="rounded-lg bg-neutral-900 px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-neutral-800 transition-colors"
            >
              {t('addPlayerButton')}
            </button>
          </form>

          {/* Players List (320px-safe responsive cards) */}
          {players.length === 0 ? (
            <p dir="auto" className="text-sm text-neutral-500 py-3">
              {t('emptyScoreboard')}
            </p>
          ) : (
            <div className="space-y-2.5 min-w-0">
              {players.map((player) => {
                const total = player.caught + player.fooled;
                const isLeader = topScore > 0 && total === topScore;
                return (
                  <div
                    key={player.id}
                    className={`rounded-xl border p-3 min-w-0 space-y-2 ${
                      isLeader
                        ? 'border-amber-300 bg-amber-50/50'
                        : 'border-neutral-200 bg-neutral-50/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <span
                          dir="auto"
                          className="text-sm font-bold text-neutral-900 break-words"
                        >
                          {player.name}
                        </span>
                        {isLeader && (
                          <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[11px] font-bold text-white">
                            {t('leaderBadge')}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-medium text-neutral-500">
                          {t('colTotal')}:
                        </span>
                        <span
                          dir="ltr"
                          className="rounded-md bg-primary-600 px-2 py-0.5 text-xs font-bold text-white tabular-nums"
                        >
                          {total}
                        </span>
                        <button
                          type="button"
                          aria-label={t('removePlayerAria', { name: player.name })}
                          onClick={() => handleRemovePlayer(player.id)}
                          className="h-6 w-6 rounded text-xs font-bold text-neutral-400 hover:bg-neutral-200 hover:text-neutral-700"
                        >
                          ×
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2">
                      {/* Caught Lies Dimension */}
                      <div className="flex items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 min-w-0">
                        <span dir="auto" className="text-xs font-medium text-neutral-600 truncate">
                          {t('colCaught')}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            aria-label={t('decCaughtAria', { name: player.name })}
                            onClick={() => handleUpdateScore(player.id, 'caught', -1)}
                            className="h-6 w-6 rounded border border-neutral-200 text-xs font-bold text-neutral-700 hover:bg-neutral-100"
                          >
                            −
                          </button>
                          <span
                            dir="ltr"
                            className="w-6 text-center text-xs font-bold text-neutral-900 tabular-nums"
                          >
                            {player.caught}
                          </span>
                          <button
                            type="button"
                            aria-label={t('incCaughtAria', { name: player.name })}
                            onClick={() => handleUpdateScore(player.id, 'caught', 1)}
                            className="h-6 w-6 rounded border border-neutral-200 text-xs font-bold text-neutral-700 hover:bg-neutral-100"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Fooled Group Dimension */}
                      <div className="flex items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 min-w-0">
                        <span dir="auto" className="text-xs font-medium text-neutral-600 truncate">
                          {t('colFooled')}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            aria-label={t('decFooledAria', { name: player.name })}
                            onClick={() => handleUpdateScore(player.id, 'fooled', -1)}
                            className="h-6 w-6 rounded border border-neutral-200 text-xs font-bold text-neutral-700 hover:bg-neutral-100"
                          >
                            −
                          </button>
                          <span
                            dir="ltr"
                            className="w-6 text-center text-xs font-bold text-neutral-900 tabular-nums"
                          >
                            {player.fooled}
                          </span>
                          <button
                            type="button"
                            aria-label={t('incFooledAria', { name: player.name })}
                            onClick={() => handleUpdateScore(player.id, 'fooled', 1)}
                            className="h-6 w-6 rounded border border-neutral-200 text-xs font-bold text-neutral-700 hover:bg-neutral-100"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
