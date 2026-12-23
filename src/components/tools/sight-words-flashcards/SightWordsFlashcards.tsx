'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { randomInt } from '@/utils/random';
import {
  DOLCH_CARDS,
  DOLCH_LEVEL_IDS,
  DOLCH_WORDS_BY_LEVEL,
  FRY_CARDS,
  FRY_LEVEL_IDS,
  FRY_WORDS_BY_LEVEL,
  buildCustomCards,
  buildSightWordStudyDeck,
  getBuiltinCardsByLevels,
  parseCustomWordInput,
  type BuiltinLevelId,
  type CustomWordEntry,
  type DolchLevelId,
  type FryLevelId,
  type SightWordCard,
  type SightWordLevelId,
  type SightWordSystem,
} from '@/utils/sightWordsData';

type PaceSeconds = 2 | 3 | 5;

const PACE_OPTIONS: readonly PaceSeconds[] = [2, 3, 5];
const CUSTOM_STORAGE_KEY = 'rg_sight_words_custom_v1';

const LEVEL_BADGE_STYLES: Record<SightWordLevelId, string> = {
  dolchPrePrimer: 'bg-sky-100 text-sky-800 border-sky-200',
  dolchPrimer: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  dolchGrade1: 'bg-violet-100 text-violet-800 border-violet-200',
  dolchGrade2: 'bg-amber-100 text-amber-800 border-amber-200',
  dolchGrade3: 'bg-rose-100 text-rose-800 border-rose-200',
  fryFirst100: 'bg-sky-100 text-sky-800 border-sky-200',
  frySecond100: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  fryThird100: 'bg-teal-100 text-teal-800 border-teal-200',
  custom: 'bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200',
};

const LEVEL_CHIP_ACTIVE: Record<BuiltinLevelId, string> = {
  dolchPrePrimer: 'bg-sky-600 text-white border-sky-600',
  dolchPrimer: 'bg-emerald-600 text-white border-emerald-600',
  dolchGrade1: 'bg-violet-600 text-white border-violet-600',
  dolchGrade2: 'bg-amber-600 text-white border-amber-600',
  dolchGrade3: 'bg-rose-600 text-white border-rose-600',
  fryFirst100: 'bg-sky-600 text-white border-sky-600',
  frySecond100: 'bg-indigo-600 text-white border-indigo-600',
  fryThird100: 'bg-teal-600 text-white border-teal-600',
};

const SAMPLE_WEEKLY_WORDS: readonly CustomWordEntry[] = [
  { word: 'friend', sentence: 'A good friend shares books and smiles.' },
  { word: 'because', sentence: 'We brought umbrellas because clouds rolled in.' },
  { word: 'school', sentence: 'Our school garden has tall sunflowers.' },
  { word: 'family', sentence: 'Our family reads together every evening.' },
  { word: 'together', sentence: 'Let us read these flashcards together!' },
  { word: 'laugh', sentence: 'That silly story always makes us laugh.' },
];

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderHighlightedSentence(sentence: string, targetWord: string) {
  const clean = targetWord.trim();
  if (!clean) return sentence;
  const regex = new RegExp(`(\\b${escapeRegExp(clean)}\\b)`, 'gi');
  const parts = sentence.split(regex);
  if (parts.length <= 1) return sentence;
  return parts.map((part, idx) =>
    part.toLowerCase() === clean.toLowerCase() ? (
      <mark
        key={`hl-${idx}`}
        className="rounded bg-primary-100 px-1 py-0.5 font-bold text-primary-900"
      >
        {part}
      </mark>
    ) : (
      <span key={`txt-${idx}`}>{part}</span>
    )
  );
}

export function SightWordsFlashcards() {
  const t = useTranslations('tools.sightWordsFlashcards.ui');

  const [activeSystem, setActiveSystem] = useState<SightWordSystem>('dolch');
  const [selectedDolchLevels, setSelectedDolchLevels] = useState<DolchLevelId[]>([
    'dolchPrePrimer',
  ]);
  const [selectedFryLevels, setSelectedFryLevels] = useState<FryLevelId[]>(['fryFirst100']);

  const [customEntries, setCustomEntries] = useState<CustomWordEntry[]>([]);
  const [customInput, setCustomInput] = useState('');
  const [customFeedback, setCustomFeedback] = useState('');

  const [recognizedIds, setRecognizedIds] = useState<Set<string>>(() => new Set());
  const [reviewIds, setReviewIds] = useState<Set<string>>(() => new Set());
  const [reviewOnly, setReviewOnly] = useState(false);

  // Deterministic initial order for SSR hydration safety; shuffled on mount in useEffect.
  const [deck, setDeck] = useState<SightWordCard[]>(() =>
    getBuiltinCardsByLevels('dolch', ['dolchPrePrimer'])
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const [autoPlay, setAutoPlay] = useState(false);
  const [paceSeconds, setPaceSeconds] = useState<PaceSeconds>(3);
  const [autoFlipOnPlay, setAutoFlipOnPlay] = useState(true);
  const [autoSpeakOnPlay, setAutoSpeakOnPlay] = useState(false);

  const [boardMode, setBoardMode] = useState(false);
  const [showPrintSheet, setShowPrintSheet] = useState(false);

  const [speechSupported, setSpeechSupported] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechError, setSpeechError] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const flipTimerRef = useRef<number | null>(null);
  const nextTimerRef = useRef<number | null>(null);

  const customCards = useMemo(() => buildCustomCards(customEntries), [customEntries]);

  const activePool = useMemo(() => {
    if (activeSystem === 'dolch') {
      return getBuiltinCardsByLevels('dolch', selectedDolchLevels);
    }
    if (activeSystem === 'fry') {
      return getBuiltinCardsByLevels('fry', selectedFryLevels);
    }
    return customCards;
  }, [activeSystem, selectedDolchLevels, selectedFryLevels, customCards]);

  const recognizedInPool = useMemo(
    () => activePool.filter((card) => recognizedIds.has(card.id)).length,
    [activePool, recognizedIds]
  );

  const reviewInPool = useMemo(
    () =>
      activePool.filter((card) => !recognizedIds.has(card.id) && reviewIds.has(card.id)).length,
    [activePool, recognizedIds, reviewIds]
  );

  const currentCard: SightWordCard | undefined = deck[currentIndex];

  // Hydrate initial Web Crypto shuffle & custom classroom list safely on client mount
  useEffect(() => {
    const initialPool = getBuiltinCardsByLevels('dolch', ['dolchPrePrimer']);
    setDeck(buildSightWordStudyDeck(initialPool, new Set(), new Set(), false));

    try {
      const saved = window.localStorage.getItem(CUSTOM_STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const validEntries: CustomWordEntry[] = [];
          for (const item of parsed) {
            if (
              item &&
              typeof item === 'object' &&
              typeof (item as CustomWordEntry).word === 'string' &&
              (item as CustomWordEntry).word.trim().length > 0
            ) {
              validEntries.push({
                word: (item as CustomWordEntry).word.trim().slice(0, 48),
                sentence:
                  typeof (item as CustomWordEntry).sentence === 'string'
                    ? (item as CustomWordEntry).sentence?.trim().slice(0, 180)
                    : undefined,
              });
            }
          }
          if (validEntries.length > 0) {
            setCustomEntries(validEntries);
          }
        }
      }
    } catch {
      // Ignore localStorage access failures in private browsing or restricted iframes
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSpeechSupported(false);
    }
  }, []);

  const persistCustomEntries = useCallback((entries: CustomWordEntry[]) => {
    try {
      window.localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Ignore storage quota or private mode restrictions
    }
  }, []);

  const stopSpeech = useCallback(() => {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Ignore speech cancellation errors
    }
    setIsSpeaking(false);
  }, []);

  const speakText = useCallback((text: string, rate = 0.85) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSpeechSupported(false);
      return;
    }
    try {
      const synth = window.speechSynthesis;
      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = rate;
      utterance.pitch = 1.0;

      const voices = synth.getVoices?.() ?? [];
      const preferred =
        voices.find((v) => v.lang.toLowerCase() === 'en-us' && v.localService) ??
        voices.find((v) => v.lang.toLowerCase().startsWith('en-us')) ??
        voices.find((v) => v.lang.toLowerCase().startsWith('en'));
      if (preferred) {
        utterance.voice = preferred;
      }

      utterance.onstart = () => {
        setIsSpeaking(true);
        setSpeechError(false);
      };
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => {
        setIsSpeaking(false);
        setSpeechError(true);
      };

      synth.speak(utterance);
    } catch {
      setIsSpeaking(false);
      setSpeechError(true);
    }
  }, []);

  const rebuildDeckFromPool = useCallback(
    (
      pool: readonly SightWordCard[],
      nextRecognized: ReadonlySet<string>,
      nextReview: ReadonlySet<string>,
      nextReviewOnly: boolean
    ) => {
      const nextDeck = buildSightWordStudyDeck(pool, nextRecognized, nextReview, nextReviewOnly);
      setDeck(nextDeck);
      setCurrentIndex(0);
      setIsFlipped(false);
      return nextDeck.length;
    },
    []
  );

  const switchSystem = (nextSystem: SightWordSystem) => {
    stopSpeech();
    setAutoPlay(false);
    setReviewOnly(false);
    setActiveSystem(nextSystem);
    const nextPool =
      nextSystem === 'dolch'
        ? getBuiltinCardsByLevels('dolch', selectedDolchLevels)
        : nextSystem === 'fry'
          ? getBuiltinCardsByLevels('fry', selectedFryLevels)
          : customCards;
    const count = rebuildDeckFromPool(nextPool, recognizedIds, reviewIds, false);
    setStatusMessage(t('statusDeckShuffled', { count }));
  };

  const toggleDolchLevel = (level: DolchLevelId) => {
    setSelectedDolchLevels((prev) => {
      const exists = prev.includes(level);
      if (exists && prev.length === 1) return prev;
      const updated = exists ? prev.filter((l) => l !== level) : [...prev, level];
      const pool = getBuiltinCardsByLevels('dolch', updated);
      const count = rebuildDeckFromPool(pool, recognizedIds, reviewIds, reviewOnly);
      setStatusMessage(t('statusDeckShuffled', { count }));
      return updated;
    });
  };

  const selectAllDolch = () => {
    const all = [...DOLCH_LEVEL_IDS];
    setSelectedDolchLevels(all);
    setReviewOnly(false);
    const count = rebuildDeckFromPool(DOLCH_CARDS, recognizedIds, reviewIds, false);
    setStatusMessage(t('statusDeckShuffled', { count }));
  };

  const toggleFryLevel = (level: FryLevelId) => {
    setSelectedFryLevels((prev) => {
      const exists = prev.includes(level);
      if (exists && prev.length === 1) return prev;
      const updated = exists ? prev.filter((l) => l !== level) : [...prev, level];
      const pool = getBuiltinCardsByLevels('fry', updated);
      const count = rebuildDeckFromPool(pool, recognizedIds, reviewIds, reviewOnly);
      setStatusMessage(t('statusDeckShuffled', { count }));
      return updated;
    });
  };

  const selectAllFry = () => {
    const all = [...FRY_LEVEL_IDS];
    setSelectedFryLevels(all);
    setReviewOnly(false);
    const count = rebuildDeckFromPool(FRY_CARDS, recognizedIds, reviewIds, false);
    setStatusMessage(t('statusDeckShuffled', { count }));
  };

  const handleAddCustomWords = () => {
    const parsed = parseCustomWordInput(customInput);
    if (parsed.length === 0) {
      setCustomFeedback(t('customEmptyError'));
      return;
    }

    const merged = [...customEntries];
    const existing = new Set(merged.map((e) => e.word.toLowerCase()));
    let addedCount = 0;

    for (const entry of parsed) {
      const key = entry.word.toLowerCase();
      if (!existing.has(key)) {
        existing.add(key);
        merged.push(entry);
        addedCount += 1;
      }
    }

    setCustomEntries(merged);
    persistCustomEntries(merged);
    setCustomInput('');
    setCustomFeedback(t('customAddedStatus', { count: addedCount, total: merged.length }));

    if (activeSystem === 'custom') {
      const nextCards = buildCustomCards(merged);
      rebuildDeckFromPool(nextCards, recognizedIds, reviewIds, false);
      setReviewOnly(false);
    }
  };

  const handleLoadSampleCustom = () => {
    const merged = [...customEntries];
    const existing = new Set(merged.map((e) => e.word.toLowerCase()));
    for (const sample of SAMPLE_WEEKLY_WORDS) {
      if (!existing.has(sample.word.toLowerCase())) {
        existing.add(sample.word.toLowerCase());
        merged.push(sample);
      }
    }
    setCustomEntries(merged);
    persistCustomEntries(merged);
    setCustomFeedback(t('customSampleLoaded', { count: merged.length }));
    if (activeSystem === 'custom') {
      const nextCards = buildCustomCards(merged);
      rebuildDeckFromPool(nextCards, recognizedIds, reviewIds, false);
      setReviewOnly(false);
    }
  };

  const handleRemoveCustomWord = (wordToRemove: string) => {
    const next = customEntries.filter(
      (entry) => entry.word.toLowerCase() !== wordToRemove.toLowerCase()
    );
    setCustomEntries(next);
    persistCustomEntries(next);
    if (activeSystem === 'custom') {
      const nextCards = buildCustomCards(next);
      rebuildDeckFromPool(nextCards, recognizedIds, reviewIds, false);
    }
  };

  const handleClearCustomWords = () => {
    setCustomEntries([]);
    persistCustomEntries([]);
    setCustomFeedback('');
    if (activeSystem === 'custom') {
      setDeck([]);
      setCurrentIndex(0);
      setIsFlipped(false);
    }
  };

  const handleShuffleDeck = () => {
    stopSpeech();
    const count = rebuildDeckFromPool(activePool, recognizedIds, reviewIds, reviewOnly);
    setStatusMessage(t('statusDeckShuffled', { count }));
  };

  const handleResetProgress = () => {
    stopSpeech();
    const emptyRecognized = new Set<string>();
    const emptyReview = new Set<string>();
    setRecognizedIds(emptyRecognized);
    setReviewIds(emptyReview);
    setReviewOnly(false);
    setAutoPlay(false);
    rebuildDeckFromPool(activePool, emptyRecognized, emptyReview, false);
    setStatusMessage(t('statusProgressReset'));
  };

  const handleToggleReviewOnly = () => {
    const nextOnly = !reviewOnly;
    setReviewOnly(nextOnly);
    setAutoPlay(false);
    rebuildDeckFromPool(activePool, recognizedIds, reviewIds, nextOnly);
  };

  const handleNextCard = useCallback(() => {
    stopSpeech();
    setIsFlipped(false);
    setCurrentIndex((prev) => {
      if (deck.length === 0) return 0;
      return (prev + 1) % deck.length;
    });
  }, [deck.length, stopSpeech]);

  const handlePrevCard = useCallback(() => {
    stopSpeech();
    setIsFlipped(false);
    setCurrentIndex((prev) => {
      if (deck.length === 0) return 0;
      return (prev - 1 + deck.length) % deck.length;
    });
  }, [deck.length, stopSpeech]);

  const handleMarkRecognized = () => {
    if (!currentCard) return;
    stopSpeech();

    const cardId = currentCard.id;
    const nextRecognized = new Set(recognizedIds);
    nextRecognized.add(cardId);
    const nextReview = new Set(reviewIds);
    nextReview.delete(cardId);

    setRecognizedIds(nextRecognized);
    setReviewIds(nextReview);

    const remaining = deck.filter((c) => c.id !== cardId);
    setDeck(remaining);
    setCurrentIndex((prev) => (remaining.length === 0 ? 0 : prev % remaining.length));
    setIsFlipped(false);
    setStatusMessage(t('statusRecognized', { word: currentCard.word }));
  };

  const handleMarkNeedsReview = () => {
    if (!currentCard) return;
    stopSpeech();

    const card = currentCard;
    const nextReview = new Set(reviewIds);
    nextReview.add(card.id);
    setReviewIds(nextReview);

    // Re-insert missed sight word 2–4 cards ahead using Web Crypto randomness
    setDeck((prev) => {
      if (prev.length <= 1) return prev;
      const copy = [...prev];
      const upcomingSlots = Math.min(4, copy.length);
      const offset = upcomingSlots <= 2 ? 1 : 2 + randomInt(upcomingSlots - 1);
      const insertAt = Math.min(copy.length, currentIndex + offset + 1);
      copy.splice(insertAt, 0, card);
      return copy;
    });

    setCurrentIndex((prev) => (deck.length <= 1 ? 0 : (prev + 1) % (deck.length + 1)));
    setIsFlipped(false);
    setStatusMessage(t('statusNeedsReview', { word: card.word }));
  };

  const handleExportTxt = () => {
    if (activePool.length === 0) return;
    const lines = activePool.map((card, idx) => `${idx + 1}. ${card.word} — ${card.sentence}`);
    const content = lines.join('\n');
    try {
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `sight-words-${activeSystem}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      // Ignore download failure on restricted browsers
    }
  };

  const handlePrintCards = () => {
    setShowPrintSheet(true);
    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        try {
          window.print();
        } catch {
          // Print dialog unavailable
        }
      }, 150);
    }
  };

  // Auto-play timed metronome (2s / 3s / 5s)
  useEffect(() => {
    if (flipTimerRef.current !== null) {
      window.clearTimeout(flipTimerRef.current);
      flipTimerRef.current = null;
    }
    if (nextTimerRef.current !== null) {
      window.clearTimeout(nextTimerRef.current);
      nextTimerRef.current = null;
    }

    if (!autoPlay || !currentCard) return;

    if (autoSpeakOnPlay && speechSupported) {
      speakText(currentCard.word, 0.85);
    }

    const totalMs = paceSeconds * 1000;
    if (autoFlipOnPlay) {
      flipTimerRef.current = window.setTimeout(() => {
        setIsFlipped(true);
      }, Math.round(totalMs * 0.55));
    }

    nextTimerRef.current = window.setTimeout(() => {
      setIsFlipped(false);
      setCurrentIndex((prev) => (deck.length === 0 ? 0 : (prev + 1) % deck.length));
    }, totalMs);

    return () => {
      if (flipTimerRef.current !== null) window.clearTimeout(flipTimerRef.current);
      if (nextTimerRef.current !== null) window.clearTimeout(nextTimerRef.current);
    };
  }, [
    autoPlay,
    paceSeconds,
    autoFlipOnPlay,
    autoSpeakOnPlay,
    currentIndex,
    currentCard,
    deck.length,
    speechSupported,
    speakText,
  ]);

  // Keyboard shortcuts in Classroom Board mode
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
      ) {
        return;
      }
      if (event.key === 'Escape' && boardMode) {
        setBoardMode(false);
      } else if (event.key === ' ' && boardMode) {
        event.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (event.key === 'ArrowRight' && boardMode) {
        event.preventDefault();
        handleNextCard();
      } else if (event.key === 'ArrowLeft' && boardMode) {
        event.preventDefault();
        handlePrevCard();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [boardMode, handleNextCard, handlePrevCard]);

  useEffect(() => stopSpeech, [stopSpeech]);

  const progressPct =
    activePool.length > 0 ? Math.round((recognizedInPool / activePool.length) * 100) : 0;

  const getLevelLabel = (level: SightWordLevelId) => {
    if (level === 'custom') return t('customLevelBadge');
    return t(`levels.${level}`);
  };

  const renderCardFace = (card: SightWordCard, largeBoard: boolean) => {
    const isReview = reviewIds.has(card.id);
    const letterCount = card.word.replace(/[^a-zA-Z]/g, '').length;
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={() => setIsFlipped((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsFlipped((prev) => !prev);
          }
        }}
        aria-label={isFlipped ? t('flipToFrontAria') : t('flipToBackAria')}
        className={`relative w-full rounded-2xl border-2 transition-all cursor-pointer select-none focus:outline-none focus:ring-4 focus:ring-primary-200 ${
          isFlipped
            ? 'border-primary-300 bg-gradient-to-br from-primary-50/70 via-white to-amber-50/50'
            : 'border-neutral-200 bg-white hover:border-primary-300'
        } ${
          largeBoard
            ? 'min-h-[340px] sm:min-h-[420px] p-6 sm:p-10'
            : 'min-h-[250px] sm:min-h-[300px] p-5 sm:p-8'
        } flex flex-col justify-between shadow-sm`}
      >
        {/* Top Meta Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span
              dir="auto"
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${LEVEL_BADGE_STYLES[card.level]}`}
            >
              {getLevelLabel(card.level)}
            </span>
            {typeof card.rank === 'number' && (
              <span
                dir="ltr"
                className="inline-flex items-center rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-mono font-semibold text-neutral-700"
              >
                #{card.rank}
              </span>
            )}
            {isReview && (
              <span
                dir="auto"
                className="inline-flex items-center rounded-full bg-amber-100 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-800"
              >
                {t('reviewBadge')}
              </span>
            )}
          </div>
          <span
            dir="ltr"
            className="text-xs font-medium text-neutral-500 tabular-nums shrink-0"
          >
            {currentIndex + 1} / {deck.length}
          </span>
        </div>

        {/* Center Content: Front Word vs Back Context Sentence */}
        {!isFlipped ? (
          <div className="my-6 flex flex-col items-center justify-center text-center">
            <p
              dir="ltr"
              className={`font-extrabold tracking-wide text-neutral-900 break-words ${
                largeBoard
                  ? 'text-6xl sm:text-8xl md:text-9xl'
                  : 'text-5xl sm:text-7xl'
              }`}
            >
              {card.word}
            </p>
            <p dir="auto" className="mt-4 text-xs sm:text-sm text-neutral-500">
              {t('tapToFlipHint')}
            </p>
          </div>
        ) : (
          <div className="my-4 flex flex-col items-center justify-center text-center space-y-4">
            <p
              dir="ltr"
              className={`font-extrabold text-primary-700 break-words ${
                largeBoard ? 'text-4xl sm:text-6xl' : 'text-3xl sm:text-4xl'
              }`}
            >
              {card.word}
            </p>

            {/* Letter Tiles for Visual Orthographic Mapping */}
            <div dir="ltr" className="flex flex-wrap items-center justify-center gap-1.5">
              {Array.from(card.word).map((ch, idx) => (
                <span
                  key={`${card.id}-ch-${idx}`}
                  className={`inline-flex items-center justify-center rounded-lg border border-primary-200 bg-white font-bold text-neutral-900 shadow-sm ${
                    largeBoard
                      ? 'min-w-[2.75rem] px-3 py-1.5 text-2xl sm:text-3xl'
                      : 'min-w-[2rem] px-2 py-1 text-lg sm:text-xl'
                  }`}
                >
                  {ch}
                </span>
              ))}
            </div>

            {/* Child-Friendly Context Sentence */}
            <p
              dir="ltr"
              className={`max-w-xl rounded-xl bg-white/95 border border-neutral-200 px-4 py-3 text-neutral-800 leading-relaxed break-words ${
                largeBoard ? 'text-lg sm:text-2xl' : 'text-sm sm:text-base'
              }`}
            >
              {renderHighlightedSentence(card.sentence, card.word)}
            </p>

            <span
              dir="auto"
              className="rounded-lg bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-600"
            >
              {t('letterCountLabel', { count: letterCount })}
            </span>
          </div>
        )}

        {/* Bottom Audio Controls (stopPropagation so tapping buttons does not flip) */}
        <div
          className="flex flex-wrap items-center justify-center gap-2 pt-2"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            disabled={!speechSupported}
            onClick={() => speakText(card.word, 0.85)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary-600 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <span aria-hidden="true">🔊</span>
            <span>{isSpeaking ? t('speakingLabel') : t('speakWordButton')}</span>
          </button>

          <button
            type="button"
            disabled={!speechSupported}
            onClick={() => speakText(card.word, 0.65)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-primary-200 bg-primary-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-primary-800 hover:bg-primary-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <span aria-hidden="true">🐢</span>
            <span>{t('speakSlowButton')}</span>
          </button>

          {isFlipped && (
            <button
              type="button"
              disabled={!speechSupported}
              onClick={() => speakText(card.sentence, 0.88)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-neutral-700 hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <span aria-hidden="true">💬</span>
              <span>{t('speakSentenceButton')}</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* Scoped print CSS for clean A4 cut-out flashcards */}
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #sight-words-print-sheet,
          #sight-words-print-sheet * {
            visibility: visible !important;
          }
          #sight-words-print-sheet {
            position: absolute !important;
            inset: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 8mm !important;
            background: #ffffff !important;
            border: none !important;
            box-shadow: none !important;
          }
        }
      `}</style>

      {/* Main Interactive Card Container */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0 print:hidden">
        {/* 1. Word List System Tabs (Dolch 220 / Fry 300 / Custom Classroom List) */}
        <div className="space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 dir="auto" className="text-sm sm:text-base font-semibold text-neutral-900">
              {t('systemHeading')}
            </h2>
            {activeSystem === 'dolch' && (
              <button
                type="button"
                onClick={selectAllDolch}
                className="text-xs font-medium text-primary-700 hover:text-primary-800 underline underline-offset-2"
              >
                {t('selectAllDolch')}
              </button>
            )}
            {activeSystem === 'fry' && (
              <button
                type="button"
                onClick={selectAllFry}
                className="text-xs font-medium text-primary-700 hover:text-primary-800 underline underline-offset-2"
              >
                {t('selectAllFry')}
              </button>
            )}
          </div>

          <div
            role="tablist"
            aria-label={t('systemHeading')}
            className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeSystem === 'dolch'}
              onClick={() => switchSystem('dolch')}
              className={`rounded-xl border px-3 py-2.5 text-start transition-colors min-w-0 ${
                activeSystem === 'dolch'
                  ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                  : 'border-neutral-200 bg-neutral-50 text-neutral-800 hover:bg-neutral-100'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span dir="auto" className="text-xs sm:text-sm font-bold truncate">
                  {t('tabDolch')}
                </span>
                <span
                  dir="ltr"
                  className={`text-xs font-semibold tabular-nums shrink-0 ${
                    activeSystem === 'dolch' ? 'text-white/90' : 'text-neutral-500'
                  }`}
                >
                  220
                </span>
              </div>
              <p
                dir="auto"
                className={`mt-0.5 text-[11px] leading-snug break-words ${
                  activeSystem === 'dolch' ? 'text-white/90' : 'text-neutral-500'
                }`}
              >
                {t('tabDolchHint')}
              </p>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeSystem === 'fry'}
              onClick={() => switchSystem('fry')}
              className={`rounded-xl border px-3 py-2.5 text-start transition-colors min-w-0 ${
                activeSystem === 'fry'
                  ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                  : 'border-neutral-200 bg-neutral-50 text-neutral-800 hover:bg-neutral-100'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span dir="auto" className="text-xs sm:text-sm font-bold truncate">
                  {t('tabFry')}
                </span>
                <span
                  dir="ltr"
                  className={`text-xs font-semibold tabular-nums shrink-0 ${
                    activeSystem === 'fry' ? 'text-white/90' : 'text-neutral-500'
                  }`}
                >
                  300
                </span>
              </div>
              <p
                dir="auto"
                className={`mt-0.5 text-[11px] leading-snug break-words ${
                  activeSystem === 'fry' ? 'text-white/90' : 'text-neutral-500'
                }`}
              >
                {t('tabFryHint')}
              </p>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeSystem === 'custom'}
              onClick={() => switchSystem('custom')}
              className={`rounded-xl border px-3 py-2.5 text-start transition-colors min-w-0 ${
                activeSystem === 'custom'
                  ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                  : 'border-neutral-200 bg-neutral-50 text-neutral-800 hover:bg-neutral-100'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span dir="auto" className="text-xs sm:text-sm font-bold truncate">
                  {t('tabCustom')}
                </span>
                <span
                  dir="ltr"
                  className={`text-xs font-semibold tabular-nums shrink-0 ${
                    activeSystem === 'custom' ? 'text-white/90' : 'text-neutral-500'
                  }`}
                >
                  {customCards.length}
                </span>
              </div>
              <p
                dir="auto"
                className={`mt-0.5 text-[11px] leading-snug break-words ${
                  activeSystem === 'custom' ? 'text-white/90' : 'text-neutral-500'
                }`}
              >
                {t('tabCustomHint')}
              </p>
            </button>
          </div>

          {/* Grade / Level Sub-Selector */}
          {activeSystem === 'dolch' && (
            <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-5 gap-2">
              {DOLCH_LEVEL_IDS.map((levelId) => {
                const active = selectedDolchLevels.includes(levelId);
                return (
                  <button
                    key={levelId}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleDolchLevel(levelId)}
                    className={`rounded-xl border px-3 py-2 text-start transition-colors min-w-0 ${
                      active
                        ? LEVEL_CHIP_ACTIVE[levelId]
                        : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span dir="auto" className="text-xs sm:text-sm font-semibold truncate">
                        {t(`levels.${levelId}`)}
                      </span>
                      <span
                        dir="ltr"
                        className={`text-xs tabular-nums shrink-0 ${
                          active ? 'text-white/90' : 'text-neutral-500'
                        }`}
                      >
                        {DOLCH_WORDS_BY_LEVEL[levelId].length}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {activeSystem === 'fry' && (
            <div className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2">
              {FRY_LEVEL_IDS.map((levelId) => {
                const active = selectedFryLevels.includes(levelId);
                return (
                  <button
                    key={levelId}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleFryLevel(levelId)}
                    className={`rounded-xl border px-3 py-2 text-start transition-colors min-w-0 ${
                      active
                        ? LEVEL_CHIP_ACTIVE[levelId]
                        : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span dir="auto" className="text-xs sm:text-sm font-semibold truncate">
                        {t(`levels.${levelId}`)}
                      </span>
                      <span
                        dir="ltr"
                        className={`text-xs tabular-nums shrink-0 ${
                          active ? 'text-white/90' : 'text-neutral-500'
                        }`}
                      >
                        {FRY_WORDS_BY_LEVEL[levelId].length}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {activeSystem === 'custom' && (
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 sm:p-4 space-y-3 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="custom-sight-words-input"
                  dir="auto"
                  className="text-xs sm:text-sm font-semibold text-neutral-800"
                >
                  {t('customInputLabel')}
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleLoadSampleCustom}
                    className="rounded-lg border border-primary-200 bg-white px-2.5 py-1 text-xs font-semibold text-primary-700 hover:bg-primary-50 transition-colors"
                  >
                    {t('loadSampleCustomButton')}
                  </button>
                  {customEntries.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearCustomWords}
                      className="rounded-lg border border-neutral-300 bg-white px-2.5 py-1 text-xs font-semibold text-neutral-600 hover:bg-neutral-100 transition-colors"
                    >
                      {t('clearCustomButton')}
                    </button>
                  )}
                </div>
              </div>

              <textarea
                id="custom-sight-words-input"
                rows={3}
                dir="auto"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder={t('customInputPlaceholder')}
                className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <p dir="auto" className="text-xs text-neutral-500 break-words">
                  {t('customLocalNote')}
                </p>
                <button
                  type="button"
                  onClick={handleAddCustomWords}
                  className="rounded-xl bg-primary-600 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white hover:bg-primary-700 transition-colors"
                >
                  {t('addCustomButton')}
                </button>
              </div>

              {customFeedback && (
                <p dir="auto" className="text-xs font-medium text-primary-700">
                  {customFeedback}
                </p>
              )}

              {customEntries.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {customEntries.map((entry) => (
                    <span
                      key={entry.word.toLowerCase()}
                      dir="ltr"
                      className="inline-flex items-center gap-1.5 rounded-full border border-fuchsia-200 bg-white px-2.5 py-0.5 text-xs font-semibold text-neutral-800"
                    >
                      <span>{entry.word}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveCustomWord(entry.word)}
                        aria-label={t('removeCustomWordAria', { word: entry.word })}
                        className="text-neutral-400 hover:text-rose-600 transition-colors"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 2. Two-Pile Mastery & Review Progress Bar */}
        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 sm:p-4 space-y-2.5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <div className="flex flex-wrap items-center gap-3 min-w-0">
              <span dir="auto" className="font-semibold text-neutral-800">
                {t('progressSummary', {
                  recognized: recognizedInPool,
                  total: activePool.length,
                  pct: progressPct,
                })}
              </span>
              <span dir="auto" className="text-amber-700 font-medium">
                {t('reviewQueueSummary', { count: reviewInPool })}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {reviewInPool > 0 && (
                <button
                  type="button"
                  onClick={handleToggleReviewOnly}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                    reviewOnly
                      ? 'border-amber-600 bg-amber-600 text-white'
                      : 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                  }`}
                >
                  {reviewOnly ? t('exitReviewOnlyButton') : t('reviewOnlyButton')}
                </button>
              )}
              <button
                type="button"
                disabled={activePool.length === 0}
                onClick={handleShuffleDeck}
                className="rounded-lg border border-neutral-300 bg-white px-2.5 py-1 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 disabled:opacity-50 transition-colors"
              >
                {t('shuffleButton')}
              </button>
              <button
                type="button"
                disabled={activePool.length === 0}
                onClick={handleResetProgress}
                className="rounded-lg border border-neutral-300 bg-white px-2.5 py-1 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 disabled:opacity-50 transition-colors"
              >
                {t('resetButton')}
              </button>
            </div>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-200">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Speech Fallback Notice */}
        {(!speechSupported || speechError) && (
          <p
            dir="auto"
            className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs sm:text-sm text-amber-900 break-words"
          >
            {t('speechUnsupportedNotice')}
          </p>
        )}

        {/* 3. Active Flashcard Stage (aria-live polite) */}
        <div aria-live="polite" className="min-w-0">
          {currentCard ? (
            renderCardFace(currentCard, false)
          ) : activeSystem === 'custom' && customCards.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-neutral-300 bg-neutral-50 p-6 sm:p-8 text-center space-y-3">
              <p dir="auto" className="text-base sm:text-lg font-bold text-neutral-900">
                {t('customEmptyDeckTitle')}
              </p>
              <p dir="auto" className="text-sm text-neutral-600 max-w-md mx-auto break-words">
                {t('customEmptyDeckDesc')}
              </p>
              <button
                type="button"
                onClick={handleLoadSampleCustom}
                className="inline-flex items-center justify-center rounded-xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-colors"
              >
                {t('loadSampleCustomButton')}
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/60 p-6 sm:p-8 text-center space-y-3">
              <p dir="auto" className="text-lg sm:text-xl font-bold text-emerald-900">
                {t('allRecognizedTitle')}
              </p>
              <p dir="auto" className="text-sm text-emerald-800 max-w-md mx-auto break-words">
                {t('allRecognizedDesc')}
              </p>
              <button
                type="button"
                onClick={handleResetProgress}
                className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                {t('startNewRoundButton')}
              </button>
            </div>
          )}
          {statusMessage && (
            <p className="sr-only" role="status">
              {statusMessage}
            </p>
          )}
        </div>

        {/* 4. Two-Pile Study Controls */}
        {currentCard && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <button
              type="button"
              onClick={handlePrevCard}
              className="rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-xs sm:text-sm font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors"
            >
              {t('prevButton')}
            </button>

            <button
              type="button"
              onClick={() => setIsFlipped((prev) => !prev)}
              className="rounded-xl border border-primary-300 bg-primary-50 px-3 py-2.5 text-xs sm:text-sm font-semibold text-primary-800 hover:bg-primary-100 transition-colors"
            >
              {isFlipped ? t('showWordButton') : t('flipCardButton')}
            </button>

            <button
              type="button"
              onClick={handleMarkNeedsReview}
              className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2.5 text-xs sm:text-sm font-semibold text-amber-900 hover:bg-amber-100 transition-colors"
            >
              {t('needsReviewButton')}
            </button>

            <button
              type="button"
              onClick={handleMarkRecognized}
              className="rounded-xl bg-emerald-600 px-3 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              {t('recognizedButton')}
            </button>
          </div>
        )}

        {/* 5. Auto-Flip Metronome (2s/3s/5s), Classroom Board, Print A4 & Export TXT */}
        <div className="border-t border-neutral-200 pt-4 flex flex-col gap-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!currentCard}
                onClick={() => setAutoPlay((prev) => !prev)}
                className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50 ${
                  autoPlay
                    ? 'bg-rose-600 text-white hover:bg-rose-700'
                    : 'bg-neutral-900 text-white hover:bg-neutral-800'
                }`}
              >
                {autoPlay ? t('stopAutoPlayButton') : t('startAutoPlayButton')}
              </button>

              <div className="inline-flex items-center rounded-xl border border-neutral-200 bg-neutral-50 p-1">
                <span dir="auto" className="px-2 text-xs font-medium text-neutral-600">
                  {t('paceLabel')}
                </span>
                {PACE_OPTIONS.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setPaceSeconds(sec)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold tabular-nums transition-colors ${
                      paceSeconds === sec
                        ? 'bg-primary-600 text-white'
                        : 'text-neutral-700 hover:bg-neutral-200/70'
                    }`}
                  >
                    <span dir="ltr">{sec}s</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!currentCard}
                onClick={() => setBoardMode(true)}
                className="rounded-xl border border-primary-300 bg-primary-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-primary-800 hover:bg-primary-100 disabled:opacity-50 transition-colors"
              >
                {t('boardModeButton')}
              </button>

              <button
                type="button"
                disabled={activePool.length === 0}
                onClick={() => setShowPrintSheet((prev) => !prev)}
                className="rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-neutral-800 hover:bg-neutral-100 disabled:opacity-50 transition-colors"
              >
                {showPrintSheet ? t('hidePrintSheetButton') : t('printSheetButton')}
              </button>

              <button
                type="button"
                disabled={activePool.length === 0}
                onClick={handleExportTxt}
                className="rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-neutral-700 hover:bg-neutral-100 disabled:opacity-50 transition-colors"
              >
                {t('exportTxtButton')}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-600">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={autoFlipOnPlay}
                onChange={(e) => setAutoFlipOnPlay(e.target.checked)}
                className="rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
              />
              <span dir="auto">{t('autoFlipLabel')}</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={autoSpeakOnPlay}
                disabled={!speechSupported}
                onChange={(e) => setAutoSpeakOnPlay(e.target.checked)}
                className="rounded border-neutral-300 text-primary-600 focus:ring-primary-500 disabled:opacity-50"
              />
              <span dir="auto">{t('autoSpeakLabel')}</span>
            </label>
          </div>
        </div>
      </div>

      {/* Printable A4 Cut-Out Flashcards Sheet */}
      {showPrintSheet && activePool.length > 0 && (
        <section
          id="sight-words-print-sheet"
          aria-labelledby="sight-words-print-heading"
          className="card p-4 sm:p-6 bg-white space-y-4 min-w-0"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
            <div className="min-w-0">
              <h3
                id="sight-words-print-heading"
                dir="auto"
                className="text-base sm:text-lg font-bold text-neutral-900"
              >
                {t('printSheetTitle', { count: activePool.length })}
              </h3>
              <p dir="auto" className="text-xs sm:text-sm text-neutral-600 break-words">
                {t('printSheetSubtitle')}
              </p>
            </div>
            <button
              type="button"
              onClick={handlePrintCards}
              className="rounded-xl bg-primary-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-primary-700 transition-colors"
            >
              {t('printNowButton')}
            </button>
          </div>

          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 print:grid-cols-3 gap-3">
            {activePool.map((card) => (
              <article
                key={`print-${card.id}`}
                className="rounded-xl border-2 border-dashed border-neutral-300 p-3.5 flex flex-col justify-between gap-2 break-inside-avoid bg-white"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-500">
                  <span dir="auto" className="font-semibold">
                    {getLevelLabel(card.level)}
                  </span>
                  {typeof card.rank === 'number' && (
                    <span dir="ltr" className="font-mono font-semibold text-neutral-600">
                      #{card.rank}
                    </span>
                  )}
                </div>
                <p
                  dir="ltr"
                  className="text-center text-2xl sm:text-3xl font-extrabold text-neutral-900 py-1.5"
                >
                  {card.word}
                </p>
                <p dir="ltr" className="text-center text-xs text-neutral-700 leading-snug">
                  {card.sentence}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Distraction-Free Classroom Board Fullscreen Overlay */}
      {boardMode && currentCard && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('boardModeTitle')}
          className="fixed inset-0 z-50 flex flex-col bg-neutral-50 p-4 sm:p-8 overflow-y-auto print:hidden"
        >
          <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-between gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span dir="auto" className="text-sm sm:text-base font-bold text-neutral-900">
                  {t('boardModeTitle')}
                </span>
                <span
                  dir="auto"
                  className="rounded-full bg-white border border-neutral-200 px-3 py-0.5 text-xs font-medium text-neutral-600"
                >
                  {t('progressSummary', {
                    recognized: recognizedInPool,
                    total: activePool.length,
                    pct: progressPct,
                  })}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAutoPlay((prev) => !prev)}
                  className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                    autoPlay
                      ? 'bg-rose-600 text-white hover:bg-rose-700'
                      : 'bg-neutral-900 text-white hover:bg-neutral-800'
                  }`}
                >
                  {autoPlay ? t('stopAutoPlayButton') : t('startAutoPlayButton')}
                </button>
                <button
                  type="button"
                  onClick={() => setBoardMode(false)}
                  className="rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-neutral-800 hover:bg-neutral-100 transition-colors"
                >
                  {t('exitBoardModeButton')}
                </button>
              </div>
            </div>

            <div className="my-auto">{renderCardFace(currentCard, true)}</div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              <button
                type="button"
                onClick={handlePrevCard}
                className="rounded-xl border border-neutral-300 bg-white px-3 py-3 text-sm font-semibold text-neutral-800 hover:bg-neutral-100"
              >
                {t('prevButton')}
              </button>
              <button
                type="button"
                onClick={() => setIsFlipped((prev) => !prev)}
                className="rounded-xl border border-primary-300 bg-primary-50 px-3 py-3 text-sm font-semibold text-primary-900 hover:bg-primary-100"
              >
                {isFlipped ? t('showWordButton') : t('flipCardButton')}
              </button>
              <button
                type="button"
                onClick={handleMarkNeedsReview}
                className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-3 text-sm font-semibold text-amber-900 hover:bg-amber-100"
              >
                {t('needsReviewButton')}
              </button>
              <button
                type="button"
                onClick={handleMarkRecognized}
                className="rounded-xl bg-emerald-600 px-3 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                {t('recognizedButton')}
              </button>
              <button
                type="button"
                onClick={handleNextCard}
                className="col-span-2 sm:col-span-1 rounded-xl border border-neutral-300 bg-white px-3 py-3 text-sm font-semibold text-neutral-800 hover:bg-neutral-100"
              >
                {t('nextButton')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
