'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  buildShuffledDeck,
  decodeChallenge,
  encodeChallenge,
  extractUniqueLetters,
  getTopUnguessedFrequencyLetters,
  HANGMAN_HASH_PREFIX,
  hangmanChallengeHash,
  isValidCustomWord,
  KEYBOARD_ROWS,
  normalizeCustomWord,
  pickFrequencyHintLetter,
  type HangmanEntry,
  type HangmanFilter,
  type MaxMistakes,
} from '@/utils/hangmanWords';

const STATS_STORAGE_KEY = 'rg_hangman_stats_v1';

interface HangmanStats {
  played: number;
  won: number;
  streak: number;
  bestStreak: number;
}

const DEFAULT_STATS: HangmanStats = {
  played: 0,
  won: 0,
  streak: 0,
  bestStreak: 0,
};

interface ActivePuzzle {
  word: string;
  hint: string;
  isCustom: boolean;
  category?: HangmanEntry['category'];
}

const FILTER_OPTIONS: { id: HangmanFilter; key: string }[] = [
  { id: 'all', key: 'catAll' },
  { id: 'animals', key: 'catAnimals' },
  { id: 'countries', key: 'catCountries' },
  { id: 'science', key: 'catScience' },
  { id: 'food', key: 'catFood' },
  { id: 'everyday', key: 'catEveryday' },
  { id: 'academic', key: 'catAcademic' },
];

const DIFFICULTY_OPTIONS: readonly MaxMistakes[] = [6, 8, 10];

function loadStats(): HangmanStats {
  try {
    const raw = window.localStorage.getItem(STATS_STORAGE_KEY);
    if (!raw) return DEFAULT_STATS;
    const parsed = JSON.parse(raw) as Partial<HangmanStats>;
    return {
      played: typeof parsed.played === 'number' && parsed.played >= 0 ? parsed.played : 0,
      won: typeof parsed.won === 'number' && parsed.won >= 0 ? parsed.won : 0,
      streak: typeof parsed.streak === 'number' && parsed.streak >= 0 ? parsed.streak : 0,
      bestStreak: typeof parsed.bestStreak === 'number' && parsed.bestStreak >= 0 ? parsed.bestStreak : 0,
    };
  } catch {
    return DEFAULT_STATS;
  }
}

function saveStats(stats: HangmanStats): void {
  try {
    window.localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota or private mode restrictions
  }
}

/**
 * Progressive SVG gallows + stick figure supporting 6, 8, and 10 mistake tiers.
 * Stage mapping:
 * - 6 tries: full gallows shown; 6 body parts drawn progressively (head, torso, 2 arms, 2 legs)
 * - 8 tries: base+post shown; 1 beam+rope, 2 head, 3 torso, 4-5 arms, 6-7 legs, 8 X-eyes
 * - 10 tries: 1 base, 2 post, 3 beam+brace, 4 rope, 5 head, 6 torso, 7-8 arms, 9 leg, 10 leg+X-eyes
 */
function HangmanSvg({
  wrongCount,
  maxMistakes,
  status,
  ariaLabel,
}: {
  wrongCount: number;
  maxMistakes: MaxMistakes;
  status: 'playing' | 'won' | 'lost';
  ariaLabel: string;
}) {
  const showBase = maxMistakes !== 10 || wrongCount >= 1;
  const showPost = maxMistakes !== 10 || wrongCount >= 2;
  const showBeam =
    maxMistakes === 6 || (maxMistakes === 8 && wrongCount >= 1) || (maxMistakes === 10 && wrongCount >= 3);
  const showRope =
    maxMistakes === 6 || (maxMistakes === 8 && wrongCount >= 1) || (maxMistakes === 10 && wrongCount >= 4);

  const bodyOffset = maxMistakes === 6 ? 0 : maxMistakes === 8 ? 1 : 4;
  const showHead = wrongCount >= bodyOffset + 1;
  const showTorso = wrongCount >= bodyOffset + 2;
  const showLeftArm = wrongCount >= bodyOffset + 3;
  const showRightArm = wrongCount >= bodyOffset + 4;
  const showLeftLeg = wrongCount >= bodyOffset + 5;
  const showRightLeg = wrongCount >= bodyOffset + 6;
  const showFace = status === 'lost' || (maxMistakes === 8 && wrongCount >= 8) || (maxMistakes === 10 && wrongCount >= 10);

  const figureStroke =
    status === 'lost' ? '#dc2626' : status === 'won' ? '#059669' : '#1e293b';

  return (
    <svg
      viewBox="0 0 220 210"
      role="img"
      aria-label={ariaLabel}
      className="w-full max-w-[200px] sm:max-w-[220px] h-auto mx-auto select-none"
    >
      {/* Faint reference silhouette for 8/10 modes */}
      <g stroke="#e5e7eb" strokeWidth="4" strokeLinecap="round" fill="none">
        <line x1="24" y1="194" x2="112" y2="194" />
        <line x1="56" y1="194" x2="56" y2="22" />
        <line x1="56" y1="22" x2="148" y2="22" />
        <line x1="56" y1="52" x2="86" y2="22" />
        <line x1="148" y1="22" x2="148" y2="46" />
      </g>

      {/* Active gallows parts */}
      <g stroke="#334155" strokeWidth="5" strokeLinecap="round" fill="none">
        {showBase && <line x1="24" y1="194" x2="112" y2="194" />}
        {showPost && <line x1="56" y1="194" x2="56" y2="22" />}
        {showBeam && (
          <>
            <line x1="56" y1="22" x2="148" y2="22" />
            <line x1="56" y1="52" x2="86" y2="22" />
          </>
        )}
        {showRope && <line x1="148" y1="22" x2="148" y2="46" strokeWidth="3.5" />}
      </g>

      {/* Stick figure */}
      <g stroke={figureStroke} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
        {showHead && <circle cx="148" cy="64" r="18" />}
        {showTorso && <line x1="148" y1="82" x2="148" y2="132" />}
        {showLeftArm && <line x1="148" y1="96" x2="122" y2="118" />}
        {showRightArm && <line x1="148" y1="96" x2="174" y2="118" />}
        {showLeftLeg && <line x1="148" y1="132" x2="126" y2="168" />}
        {showRightLeg && <line x1="148" y1="132" x2="170" y2="168" />}

        {showFace && (
          <g strokeWidth="2.2">
            <line x1="140" y1="59" x2="144" y2="63" />
            <line x1="144" y1="59" x2="140" y2="63" />
            <line x1="152" y1="59" x2="156" y2="63" />
            <line x1="156" y1="59" x2="152" y2="63" />
            <path d="M 141 72 Q 148 67 155 72" />
          </g>
        )}

        {status === 'won' && showHead && (
          <g strokeWidth="2.2">
            <circle cx="142" cy="61" r="1.2" fill={figureStroke} />
            <circle cx="154" cy="61" r="1.2" fill={figureStroke} />
            <path d="M 141 69 Q 148 75 155 69" />
          </g>
        )}
      </g>
    </svg>
  );
}

export function HangmanGameOnline() {
  const t = useTranslations('tools.hangmanGameOnline.ui');

  const [activeTab, setActiveTab] = useState<'play' | 'custom'>('play');
  const [filter, setFilter] = useState<HangmanFilter>('all');
  const [maxMistakes, setMaxMistakes] = useState<MaxMistakes>(6);

  // Shuffled non-replacement deck state
  const deckRef = useRef<HangmanEntry[]>([]);
  const [deckIndex, setDeckIndex] = useState<number>(0);
  const [deckTotal, setDeckTotal] = useState<number>(0);

  // Active puzzle state
  const [puzzle, setPuzzle] = useState<ActivePuzzle>({
    word: 'PENGUIN',
    hint: 'Flightless bird suited for icy waters',
    isCustom: false,
    category: 'animals',
  });
  const [guessedLetters, setGuessedLetters] = useState<Set<string>>(() => new Set());
  const [penaltySteps, setPenaltySteps] = useState<number>(0);
  const [showClue, setShowClue] = useState<boolean>(false);
  const [hintCostsTry, setHintCostsTry] = useState<boolean>(true);
  const [stats, setStats] = useState<HangmanStats>(DEFAULT_STATS);

  // Guard to ensure each completed puzzle only updates stats once
  const roundRecordedRef = useRef<boolean>(false);

  // Custom challenge builder state
  const [customWordInput, setCustomWordInput] = useState<string>('');
  const [customHintInput, setCustomHintInput] = useState<string>('');
  const [customTries, setCustomTries] = useState<MaxMistakes>(6);
  const [customError, setCustomError] = useState<boolean>(false);
  const [generatedLink, setGeneratedLink] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const drawNextFromDeck = useCallback(
    (nextFilter: HangmanFilter, forceRebuild = false) => {
      let deck = deckRef.current;
      let nextIdx = deckIndex + 1;

      if (forceRebuild || deck.length === 0 || nextIdx >= deck.length) {
        deck = buildShuffledDeck(nextFilter);
        deckRef.current = deck;
        nextIdx = 0;
      }

      const chosen = deck[nextIdx];
      setDeckIndex(nextIdx);
      setDeckTotal(deck.length);
      setPuzzle({
        word: chosen.word,
        hint: chosen.hint,
        isCustom: false,
        category: chosen.category,
      });
      setGuessedLetters(new Set());
      setPenaltySteps(0);
      setShowClue(false);
      roundRecordedRef.current = false;
    },
    [deckIndex]
  );

  // On mount: load local stats + check URL #challenge= via privateHash
  useEffect(() => {
    setStats(loadStats());
    const token = hangmanChallengeHash.read();
    if (token) {
      const decoded = decodeChallenge(token);
      if (decoded) {
        hangmanChallengeHash.remember(token);
        const deck = buildShuffledDeck('all');
        deckRef.current = deck;
        setDeckIndex(0);
        setDeckTotal(deck.length);
        setMaxMistakes(decoded.m ?? 6);
        setPuzzle({
          word: decoded.w,
          hint: decoded.h ?? '',
          isCustom: true,
        });
        setGuessedLetters(new Set());
        setPenaltySteps(0);
        setShowClue(Boolean(decoded.h));
        roundRecordedRef.current = false;
        return;
      }
    }

    const initialDeck = buildShuffledDeck('all');
    deckRef.current = initialDeck;
    setDeckIndex(0);
    setDeckTotal(initialDeck.length);
    const first = initialDeck[0];
    setPuzzle({
      word: first.word,
      hint: first.hint,
      isCustom: false,
      category: first.category,
    });
  }, []);

  const uniqueTargetLetters = useMemo(() => extractUniqueLetters(puzzle.word), [puzzle.word]);
  const targetLetterSet = useMemo(() => new Set(uniqueTargetLetters), [uniqueTargetLetters]);

  const wrongLettersCount = useMemo(() => {
    let count = 0;
    guessedLetters.forEach((letter) => {
      if (!targetLetterSet.has(letter)) count += 1;
    });
    return count;
  }, [guessedLetters, targetLetterSet]);

  const totalMistakes = Math.min(maxMistakes, wrongLettersCount + penaltySteps);
  const remainingTries = Math.max(0, maxMistakes - totalMistakes);

  const isWon = useMemo(
    () => uniqueTargetLetters.length > 0 && uniqueTargetLetters.every((l) => guessedLetters.has(l)),
    [uniqueTargetLetters, guessedLetters]
  );

  const isLost = !isWon && totalMistakes >= maxMistakes;
  const gameStatus: 'playing' | 'won' | 'lost' = isWon ? 'won' : isLost ? 'lost' : 'playing';

  // Record win/loss once per puzzle
  useEffect(() => {
    if (gameStatus === 'playing' || roundRecordedRef.current) return;
    roundRecordedRef.current = true;

    setStats((prev) => {
      const nextStreak = gameStatus === 'won' ? prev.streak + 1 : 0;
      const next: HangmanStats = {
        played: prev.played + 1,
        won: prev.won + (gameStatus === 'won' ? 1 : 0),
        streak: nextStreak,
        bestStreak: Math.max(prev.bestStreak, nextStreak),
      };
      saveStats(next);
      return next;
    });
  }, [gameStatus]);

  const handleGuessLetter = useCallback(
    (letter: string) => {
      if (gameStatus !== 'playing') return;
      const upper = letter.toUpperCase();
      if (upper < 'A' || upper > 'Z') return;
      setGuessedLetters((prev) => {
        if (prev.has(upper)) return prev;
        const next = new Set(prev);
        next.add(upper);
        return next;
      });
    },
    [gameStatus]
  );

  // Physical keyboard listener (disabled when typing in form inputs or on custom tab)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (activeTab !== 'play' || gameStatus !== 'playing') return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (/^[a-zA-Z]$/.test(event.key)) {
        event.preventDefault();
        handleGuessLetter(event.key.toUpperCase());
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, gameStatus, handleGuessLetter]);

  const handleCategoryChange = (nextFilter: HangmanFilter) => {
    setFilter(nextFilter);
    hangmanChallengeHash.forget();
    drawNextFromDeck(nextFilter, true);
  };

  const handleDifficultyChange = (nextMax: MaxMistakes) => {
    setMaxMistakes(nextMax);
    if (!puzzle.isCustom) {
      setGuessedLetters(new Set());
      setPenaltySteps(0);
      roundRecordedRef.current = false;
    }
  };

  const handleNewWord = () => {
    if (puzzle.isCustom) {
      hangmanChallengeHash.forget();
    }
    drawNextFromDeck(filter, false);
  };

  const canUseFrequencyHint =
    gameStatus === 'playing' && (!hintCostsTry || remainingTries > 1);

  const handleFrequencyHint = () => {
    if (!canUseFrequencyHint) return;
    const hintLetter = pickFrequencyHintLetter(puzzle.word, guessedLetters);
    if (!hintLetter) return;

    setGuessedLetters((prev) => {
      const next = new Set(prev);
      next.add(hintLetter);
      return next;
    });
    if (hintCostsTry) {
      setPenaltySteps((prev) => prev + 1);
    }
  };

  const handleResetStats = () => {
    setStats(DEFAULT_STATS);
    saveStats(DEFAULT_STATS);
  };

  const handleGenerateCustom = () => {
    if (!isValidCustomWord(customWordInput)) {
      setCustomError(true);
      setGeneratedLink('');
      return;
    }
    setCustomError(false);
    const token = encodeChallenge({
      w: customWordInput,
      h: customHintInput,
      m: customTries,
    });
    const base = `${window.location.origin}${window.location.pathname}`;
    setGeneratedLink(`${base}${HANGMAN_HASH_PREFIX}${token}`);
    setCopiedLink(false);
  };

  const handlePreviewCustom = () => {
    if (!isValidCustomWord(customWordInput)) {
      setCustomError(true);
      return;
    }
    setCustomError(false);
    const normalized = normalizeCustomWord(customWordInput);
    const token = encodeChallenge({
      w: normalized,
      h: customHintInput,
      m: customTries,
    });
    hangmanChallengeHash.remember(token);
    setMaxMistakes(customTries);
    setPuzzle({
      word: normalized,
      hint: customHintInput.trim().slice(0, 80),
      isCustom: true,
    });
    setGuessedLetters(new Set());
    setPenaltySteps(0);
    setShowClue(Boolean(customHintInput.trim()));
    roundRecordedRef.current = false;
    setActiveTab('play');
  };

  const handleCopyCustomLink = async () => {
    if (!generatedLink) return;
    try {
      await navigator.clipboard.writeText(generatedLink);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Fallback ignored if clipboard permission denied
    }
  };

  const topUnguessed = useMemo(
    () => getTopUnguessedFrequencyLetters(guessedLetters, 4),
    [guessedLetters]
  );

  const winRatePct = stats.played > 0 ? Math.round((stats.won / stats.played) * 100) : 0;

  const wordTokens = useMemo(() => puzzle.word.split(' '), [puzzle.word]);

  return (
    <div className="space-y-5 min-w-0">
      {/* Mode Switch Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-neutral-200 pb-3 min-w-0">
        <button
          type="button"
          onClick={() => setActiveTab('play')}
          className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
            activeTab === 'play'
              ? 'bg-primary-600 text-white shadow-sm'
              : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
          }`}
        >
          {t('tabPlay')}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('custom')}
          className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
            activeTab === 'custom'
              ? 'bg-primary-600 text-white shadow-sm'
              : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
          }`}
        >
          {t('tabCustom')}
        </button>
      </div>

      {activeTab === 'play' ? (
        <div className="space-y-5 min-w-0">
          {/* Custom Challenge Banner */}
          {puzzle.isCustom && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary-200 bg-primary-50 px-3.5 py-2.5 min-w-0">
              <span dir="auto" className="text-sm font-semibold text-primary-900 break-words">
                {t('customBannerTitle')}
              </span>
              <button
                type="button"
                onClick={handleNewWord}
                className="text-xs font-semibold text-primary-700 underline underline-offset-2 hover:text-primary-900"
              >
                {t('customBannerExit')}
              </button>
            </div>
          )}

          {/* Controls: Category + Difficulty */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
            <div className="min-w-0">
              <label
                htmlFor="hangman-category"
                dir="auto"
                className="block text-xs font-semibold text-neutral-600 mb-1.5"
              >
                {t('categoryLabel')}
              </label>
              <select
                id="hangman-category"
                value={filter}
                onChange={(e) => handleCategoryChange(e.target.value as HangmanFilter)}
                className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              >
                {FILTER_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {t(opt.key)}
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-0">
              <span
                dir="auto"
                className="block text-xs font-semibold text-neutral-600 mb-1.5"
              >
                {t('difficultyLabel')}
              </span>
              <div className="grid grid-cols-3 gap-1.5" role="group" aria-label={t('difficultyLabel')}>
                {DIFFICULTY_OPTIONS.map((tries) => (
                  <button
                    key={tries}
                    type="button"
                    onClick={() => handleDifficultyChange(tries)}
                    className={`rounded-lg border px-2 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                      maxMistakes === tries
                        ? 'border-primary-600 bg-primary-50 text-primary-700'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    {t('triesOption', { count: tries })}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Main Game Arena */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center rounded-2xl border border-neutral-200 bg-neutral-50/70 p-4 sm:p-5 min-w-0">
            {/* Left: SVG Gallows & Tries Counter */}
            <div className="md:col-span-5 flex flex-col items-center justify-center gap-3 min-w-0">
              <HangmanSvg
                wrongCount={totalMistakes}
                maxMistakes={maxMistakes}
                status={gameStatus}
                ariaLabel={t('svgAriaLabel', { wrong: totalMistakes, max: maxMistakes })}
              />
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1 font-medium text-neutral-700">
                  <span dir="auto">{t('remainingLabel')}:</span>
                  <strong
                    dir="ltr"
                    className={`tabular-nums ${
                      remainingTries <= 1
                        ? 'text-red-600'
                        : remainingTries <= 2
                          ? 'text-amber-600'
                          : 'text-primary-700'
                    }`}
                  >
                    {t('remainingValue', { left: remainingTries, max: maxMistakes })}
                  </strong>
                </span>
                {!puzzle.isCustom && deckTotal > 0 && (
                  <span
                    dir="auto"
                    className="rounded-full bg-neutral-200/70 px-2.5 py-1 text-xs text-neutral-600 tabular-nums"
                  >
                    {t('deckProgress', { used: deckIndex + 1, total: deckTotal })}
                  </span>
                )}
              </div>
            </div>

            {/* Right: Word Slots, Status, Clues & Actions */}
            <div className="md:col-span-7 flex flex-col gap-4 min-w-0">
              {/* Secret Word Display */}
              <div
                dir="ltr"
                className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3 py-3 px-2 rounded-xl bg-white border border-neutral-200 min-h-[76px]"
              >
                {wordTokens.map((token, tokenIdx) => (
                  <div key={`${token}-${tokenIdx}`} className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5">
                    {token.split('').map((ch, chIdx) => {
                      const isLetter = ch >= 'A' && ch <= 'Z';
                      const revealed = !isLetter || guessedLetters.has(ch) || gameStatus === 'lost';
                      const missedReveal = isLetter && gameStatus === 'lost' && !guessedLetters.has(ch);

                      if (!isLetter) {
                        return (
                          <span
                            key={`${tokenIdx}-${chIdx}`}
                            className="inline-flex items-center justify-center w-4 sm:w-5 text-lg sm:text-2xl font-bold text-neutral-500"
                          >
                            {ch}
                          </span>
                        );
                      }

                      return (
                        <span
                          key={`${tokenIdx}-${chIdx}`}
                          className={`inline-flex items-center justify-center w-7 h-9 sm:w-9 sm:h-11 rounded-md border-b-2 text-lg sm:text-2xl font-bold font-mono tracking-wide transition-colors ${
                            missedReveal
                              ? 'border-red-500 bg-red-50 text-red-600'
                              : revealed
                                ? 'border-primary-600 bg-primary-50/50 text-neutral-900'
                                : 'border-neutral-400 bg-neutral-50 text-transparent'
                          }`}
                        >
                          {revealed ? ch : '_'}
                        </span>
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* Status Banner (aria-live) */}
              <div
                aria-live="polite"
                dir="auto"
                className={`rounded-xl px-3.5 py-2.5 text-sm font-medium break-words ${
                  gameStatus === 'won'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : gameStatus === 'lost'
                      ? 'bg-red-50 text-red-800 border border-red-200'
                      : 'bg-white text-neutral-700 border border-neutral-200'
                }`}
              >
                {gameStatus === 'won'
                  ? t('statusWon', { word: puzzle.word })
                  : gameStatus === 'lost'
                    ? t('statusLost', { word: puzzle.word })
                    : t('statusPlaying')}
              </div>

              {/* Clue Box */}
              {showClue && (
                <div
                  dir="auto"
                  className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-950 break-words"
                >
                  <strong className="me-1.5">{t('cluePrefix')}</strong>
                  <span dir="ltr">{puzzle.hint || t('noClueText')}</span>
                </div>
              )}

              {/* Frequency Hint & Utility Controls */}
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => setShowClue((v) => !v)}
                  className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
                >
                  {showClue ? t('clueToggleHide') : t('clueToggleShow')}
                </button>

                <button
                  type="button"
                  onClick={handleFrequencyHint}
                  disabled={!canUseFrequencyHint}
                  title={
                    !canUseFrequencyHint && gameStatus === 'playing'
                      ? t('hintDisabledLastTry')
                      : undefined
                  }
                  className="rounded-lg border border-primary-300 bg-primary-50 px-3 py-1.5 text-xs sm:text-sm font-semibold text-primary-700 hover:bg-primary-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {t('hintButton')}
                </button>

                <label className="inline-flex items-center gap-1.5 text-xs text-neutral-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={hintCostsTry}
                    onChange={(e) => setHintCostsTry(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span dir="auto">{t('hintCostToggle')}</span>
                </label>

                <button
                  type="button"
                  onClick={handleNewWord}
                  className="ms-auto rounded-lg bg-primary-600 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white hover:bg-primary-700 transition-colors shadow-sm"
                >
                  {gameStatus === 'playing' ? t('newWordButton') : t('playAgainButton')}
                </button>
              </div>

              {/* Corpus Frequency Strip */}
              {gameStatus === 'playing' && topUnguessed.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-600">
                  <span dir="auto">{t('topFreqLabel')}</span>
                  <div dir="ltr" className="inline-flex items-center gap-1">
                    {topUnguessed.map((letter) => (
                      <button
                        key={letter}
                        type="button"
                        onClick={() => handleGuessLetter(letter)}
                        className="rounded border border-neutral-200 bg-white px-2 py-0.5 font-mono text-xs font-semibold text-neutral-800 hover:border-primary-400 hover:text-primary-700 transition-colors"
                      >
                        {letter}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Virtual A-Z Keyboard */}
          <div className="space-y-2 min-w-0">
            <div dir="ltr" className="flex flex-col items-center gap-1.5 sm:gap-2">
              {KEYBOARD_ROWS.map((row, rowIdx) => (
                <div
                  key={rowIdx}
                  className="flex flex-wrap justify-center gap-1 sm:gap-1.5 w-full"
                >
                  {row.map((letter) => {
                    const isGuessed = guessedLetters.has(letter);
                    const isHit = isGuessed && targetLetterSet.has(letter);
                    const isMiss = isGuessed && !targetLetterSet.has(letter);

                    return (
                      <button
                        key={letter}
                        type="button"
                        disabled={isGuessed || gameStatus !== 'playing'}
                        onClick={() => handleGuessLetter(letter)}
                        className={`w-[27px] h-9 min-[375px]:w-8 sm:w-10 sm:h-10 rounded-lg text-xs sm:text-sm font-bold font-mono transition-colors ${
                          isHit
                            ? 'bg-emerald-600 text-white border border-emerald-700'
                            : isMiss
                              ? 'bg-neutral-200 text-neutral-400 border border-neutral-200 line-through'
                              : 'bg-white text-neutral-800 border border-neutral-300 hover:border-primary-500 hover:bg-primary-50 active:scale-95 disabled:opacity-50'
                        }`}
                      >
                        {letter}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
            <p dir="auto" className="text-center text-xs text-neutral-500">
              {t('keyboardHint')}
            </p>
          </div>

          {/* Session Stats */}
          <div className="rounded-xl border border-neutral-200 bg-white p-3.5 sm:p-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 dir="auto" className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                {t('statsHeading')}
              </h3>
              <button
                type="button"
                onClick={handleResetStats}
                className="text-xs font-medium text-neutral-500 hover:text-neutral-800 underline underline-offset-2"
              >
                {t('resetStatsButton')}
              </button>
            </div>
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              <div className="rounded-lg bg-neutral-50 border border-neutral-100 p-2">
                <dt dir="auto" className="text-xs text-neutral-500">{t('statPlayed')}</dt>
                <dd dir="ltr" className="mt-0.5 text-lg font-bold text-neutral-900 tabular-nums">
                  {stats.played}
                </dd>
              </div>
              <div className="rounded-lg bg-neutral-50 border border-neutral-100 p-2">
                <dt dir="auto" className="text-xs text-neutral-500">{t('statWinRate')}</dt>
                <dd dir="ltr" className="mt-0.5 text-lg font-bold text-emerald-700 tabular-nums">
                  {winRatePct}%
                </dd>
              </div>
              <div className="rounded-lg bg-neutral-50 border border-neutral-100 p-2">
                <dt dir="auto" className="text-xs text-neutral-500">{t('statStreak')}</dt>
                <dd dir="ltr" className="mt-0.5 text-lg font-bold text-primary-700 tabular-nums">
                  {stats.streak}
                </dd>
              </div>
              <div className="rounded-lg bg-neutral-50 border border-neutral-100 p-2">
                <dt dir="auto" className="text-xs text-neutral-500">{t('statBest')}</dt>
                <dd dir="ltr" className="mt-0.5 text-lg font-bold text-neutral-900 tabular-nums">
                  {stats.bestStreak}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      ) : (
        /* Custom Challenge Builder Tab */
        <div className="space-y-4 rounded-2xl border border-neutral-200 bg-neutral-50/70 p-4 sm:p-5 min-w-0">
          <div className="min-w-0">
            <h3 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
              {t('customHeading')}
            </h3>
            <p dir="auto" className="mt-1 text-sm text-neutral-600 break-words">
              {t('customIntro')}
            </p>
          </div>

          <div className="space-y-3 min-w-0">
            <div className="min-w-0">
              <label
                htmlFor="custom-hangman-word"
                dir="auto"
                className="block text-xs font-semibold text-neutral-700 mb-1"
              >
                {t('customWordLabel')}
              </label>
              <input
                id="custom-hangman-word"
                type="text"
                dir="ltr"
                maxLength={36}
                value={customWordInput}
                onChange={(e) => {
                  setCustomWordInput(e.target.value);
                  setCustomError(false);
                }}
                placeholder={t('customWordPlaceholder')}
                className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-mono uppercase text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>

            <div className="min-w-0">
              <label
                htmlFor="custom-hangman-hint"
                dir="auto"
                className="block text-xs font-semibold text-neutral-700 mb-1"
              >
                {t('customHintLabel')}
              </label>
              <input
                id="custom-hangman-hint"
                type="text"
                dir="auto"
                maxLength={80}
                value={customHintInput}
                onChange={(e) => setCustomHintInput(e.target.value)}
                placeholder={t('customHintPlaceholder')}
                className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>

            <div className="min-w-0">
              <span dir="auto" className="block text-xs font-semibold text-neutral-700 mb-1.5">
                {t('customTriesLabel')}
              </span>
              <div className="grid grid-cols-3 gap-2 max-w-xs">
                {DIFFICULTY_OPTIONS.map((tries) => (
                  <button
                    key={tries}
                    type="button"
                    onClick={() => setCustomTries(tries)}
                    className={`rounded-lg border px-2.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                      customTries === tries
                        ? 'border-primary-600 bg-primary-50 text-primary-700'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    {t('triesOption', { count: tries })}
                  </button>
                ))}
              </div>
            </div>

            {customError && (
              <p dir="auto" role="alert" className="text-xs sm:text-sm font-medium text-red-600">
                {t('customErrorInvalid')}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleGenerateCustom}
                className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-colors shadow-sm"
              >
                {t('customCreateButton')}
              </button>
              <button
                type="button"
                onClick={handlePreviewCustom}
                className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-semibold text-neutral-700 hover:bg-neutral-100 transition-colors"
              >
                {t('customPreviewButton')}
              </button>
            </div>
          </div>

          {generatedLink && (
            <div className="space-y-2 rounded-xl border border-primary-200 bg-white p-3.5 min-w-0">
              <label
                htmlFor="custom-share-url"
                dir="auto"
                className="block text-xs font-semibold text-primary-900"
              >
                {t('customLinkLabel')}
              </label>
              <div className="flex flex-col sm:flex-row gap-2 min-w-0">
                <input
                  id="custom-share-url"
                  type="text"
                  dir="ltr"
                  readOnly
                  value={generatedLink}
                  onFocus={(e) => e.currentTarget.select()}
                  className="flex-1 min-w-0 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs font-mono text-neutral-700"
                />
                <button
                  type="button"
                  onClick={handleCopyCustomLink}
                  className="rounded-lg bg-primary-600 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-primary-700 transition-colors whitespace-nowrap"
                >
                  {copiedLink ? t('customCopied') : t('customCopyButton')}
                </button>
              </div>
            </div>
          )}

          <p dir="auto" className="text-xs text-neutral-500 break-words">
            {t('customPrivacyNote')}
          </p>
        </div>
      )}
    </div>
  );
}
