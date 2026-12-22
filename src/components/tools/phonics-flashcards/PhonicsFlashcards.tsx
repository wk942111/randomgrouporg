'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { randomInt } from '@/utils/random';
import {
  PHONICS_CARDS,
  PHONICS_STAGE_IDS,
  buildWeightedStudyDeck,
  getCardsByStages,
  type PhonicsCard,
  type PhonicsStageId,
} from '@/utils/phonicsData';

type PaceSeconds = 2 | 4 | 6;

const STAGE_BADGE_STYLES: Record<PhonicsStageId, string> = {
  cvc: 'bg-sky-100 text-sky-800 border-sky-200',
  blends: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  digraphs: 'bg-violet-100 text-violet-800 border-violet-200',
  cvce: 'bg-amber-100 text-amber-800 border-amber-200',
  vowelTeams: 'bg-rose-100 text-rose-800 border-rose-200',
};

const STAGE_CHIP_ACTIVE: Record<PhonicsStageId, string> = {
  cvc: 'bg-sky-600 text-white border-sky-600',
  blends: 'bg-emerald-600 text-white border-emerald-600',
  digraphs: 'bg-violet-600 text-white border-violet-600',
  cvce: 'bg-amber-600 text-white border-amber-600',
  vowelTeams: 'bg-rose-600 text-white border-rose-600',
};

const PACE_OPTIONS: readonly PaceSeconds[] = [2, 4, 6];

export function PhonicsFlashcards() {
  const t = useTranslations('tools.phonicsFlashcards.ui');

  const [selectedStages, setSelectedStages] = useState<PhonicsStageId[]>([
    'cvc',
    'blends',
    'digraphs',
    'cvce',
    'vowelTeams',
  ]);
  const [masteredIds, setMasteredIds] = useState<Set<string>>(() => new Set());
  const [practiceAgainIds, setPracticeAgainIds] = useState<Set<string>>(() => new Set());
  const [practiceOnly, setPracticeOnly] = useState(false);

  // Start with deterministic deck order for SSR hydration safety, then shuffle on mount.
  const [deck, setDeck] = useState<PhonicsCard[]>(() => [...PHONICS_CARDS]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const [autoPlay, setAutoPlay] = useState(false);
  const [paceSeconds, setPaceSeconds] = useState<PaceSeconds>(4);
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

  const stagePool = useMemo(() => getCardsByStages(selectedStages), [selectedStages]);

  const stageCounts = useMemo(() => {
    const counts: Record<PhonicsStageId, number> = {
      cvc: 0,
      blends: 0,
      digraphs: 0,
      cvce: 0,
      vowelTeams: 0,
    };
    for (const card of PHONICS_CARDS) {
      counts[card.stage] += 1;
    }
    return counts;
  }, []);

  const masteredInPool = useMemo(
    () => stagePool.filter((card) => masteredIds.has(card.id)).length,
    [stagePool, masteredIds]
  );

  const practiceInPool = useMemo(
    () =>
      stagePool.filter((card) => !masteredIds.has(card.id) && practiceAgainIds.has(card.id)).length,
    [stagePool, masteredIds, practiceAgainIds]
  );

  const currentCard: PhonicsCard | undefined = deck[currentIndex];

  useEffect(() => {
    setDeck(buildWeightedStudyDeck(PHONICS_CARDS, new Set(), new Set(), false));
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSpeechSupported(false);
    }
  }, []);

  const stopSpeech = useCallback(() => {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Ignore speech cancellation errors on restricted environments
    }
    setIsSpeaking(false);
  }, []);

  const speakText = useCallback(
    (text: string, rate = 0.85) => {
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
    },
    []
  );

  const rebuildDeck = useCallback(
    (
      nextStages: readonly PhonicsStageId[],
      nextMastered: ReadonlySet<string>,
      nextPractice: ReadonlySet<string>,
      nextPracticeOnly: boolean
    ) => {
      const pool = getCardsByStages(nextStages);
      const nextDeck = buildWeightedStudyDeck(pool, nextMastered, nextPractice, nextPracticeOnly);
      setDeck(nextDeck);
      setCurrentIndex(0);
      setIsFlipped(false);
    },
    []
  );

  const toggleStage = (stage: PhonicsStageId) => {
    setSelectedStages((prev) => {
      const exists = prev.includes(stage);
      if (exists && prev.length === 1) {
        return prev;
      }
      const updated = exists ? prev.filter((s) => s !== stage) : [...prev, stage];
      rebuildDeck(updated, masteredIds, practiceAgainIds, practiceOnly);
      setStatusMessage(t('statusDeckShuffled', { count: getCardsByStages(updated).length }));
      return updated;
    });
  };

  const selectAllStages = () => {
    const all = [...PHONICS_STAGE_IDS];
    setSelectedStages(all);
    setPracticeOnly(false);
    rebuildDeck(all, masteredIds, practiceAgainIds, false);
    setStatusMessage(t('statusDeckShuffled', { count: PHONICS_CARDS.length }));
  };

  const handleShuffleDeck = () => {
    stopSpeech();
    rebuildDeck(selectedStages, masteredIds, practiceAgainIds, practiceOnly);
    setStatusMessage(t('statusDeckShuffled', { count: deck.length }));
  };

  const handleResetProgress = () => {
    stopSpeech();
    const emptyMastered = new Set<string>();
    const emptyPractice = new Set<string>();
    setMasteredIds(emptyMastered);
    setPracticeAgainIds(emptyPractice);
    setPracticeOnly(false);
    setAutoPlay(false);
    rebuildDeck(selectedStages, emptyMastered, emptyPractice, false);
    setStatusMessage(t('statusProgressReset'));
  };

  const handleTogglePracticeOnly = () => {
    const nextOnly = !practiceOnly;
    setPracticeOnly(nextOnly);
    setAutoPlay(false);
    rebuildDeck(selectedStages, masteredIds, practiceAgainIds, nextOnly);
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

  const handleMarkMastered = () => {
    if (!currentCard) return;
    stopSpeech();

    const cardId = currentCard.id;
    const nextMastered = new Set(masteredIds);
    nextMastered.add(cardId);
    const nextPractice = new Set(practiceAgainIds);
    nextPractice.delete(cardId);

    setMasteredIds(nextMastered);
    setPracticeAgainIds(nextPractice);

    const remaining = deck.filter((c) => c.id !== cardId);
    setDeck(remaining);
    setCurrentIndex((prev) => (remaining.length === 0 ? 0 : prev % remaining.length));
    setIsFlipped(false);
    setStatusMessage(t('statusMastered', { word: currentCard.word }));
  };

  const handleMarkPracticeAgain = () => {
    if (!currentCard) return;
    stopSpeech();

    const card = currentCard;
    const nextPractice = new Set(practiceAgainIds);
    nextPractice.add(card.id);
    setPracticeAgainIds(nextPractice);

    // Re-insert the missed card 2–4 cards ahead so learners revisit it soon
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
    setStatusMessage(t('statusPracticeAgain', { word: card.word }));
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

  // Auto-play pacing timer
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
      }, Math.round(totalMs * 0.52));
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

  // Keyboard shortcuts for classroom presenter flow
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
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

  // Cleanup speech on unmount
  useEffect(() => stopSpeech, [stopSpeech]);

  const progressPct =
    stagePool.length > 0 ? Math.round((masteredInPool / stagePool.length) * 100) : 0;

  const renderCardFace = (card: PhonicsCard, largeBoard: boolean) => {
    const isPractice = practiceAgainIds.has(card.id);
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
        } ${largeBoard ? 'min-h-[340px] sm:min-h-[420px] p-6 sm:p-10' : 'min-h-[260px] sm:min-h-[310px] p-5 sm:p-8'} flex flex-col justify-between shadow-sm`}
      >
        {/* Top Meta Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span
              dir="auto"
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STAGE_BADGE_STYLES[card.stage]}`}
            >
              {t(`stages.${card.stage}.short`)}
            </span>
            <span
              dir="ltr"
              className="inline-flex items-center rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-mono font-semibold text-neutral-700"
            >
              {card.pattern}
            </span>
            {isPractice && (
              <span
                dir="auto"
                className="inline-flex items-center rounded-full bg-amber-100 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-800"
              >
                {t('retryBadge')}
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

        {/* Center Content: Front vs Back */}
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
            {/* Phoneme Segment Highlight Tiles */}
            <div dir="ltr" className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              {card.segments.map((seg, idx) => {
                const isFocus = card.focusIndices.includes(idx);
                return (
                  <span
                    key={`${card.id}-seg-${idx}`}
                    className={`inline-flex items-center justify-center rounded-xl border-2 font-bold ${
                      largeBoard
                        ? 'min-w-[3.5rem] px-4 py-2.5 text-3xl sm:text-5xl'
                        : 'min-w-[2.75rem] px-3 py-1.5 text-2xl sm:text-4xl'
                    } ${
                      isFocus
                        ? 'border-primary-500 bg-primary-100 text-primary-900 shadow-sm'
                        : 'border-neutral-200 bg-white text-neutral-800'
                    }`}
                  >
                    {seg}
                  </span>
                );
              })}
            </div>

            {/* IPA / Sound Cue & Syllable Count */}
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-neutral-600">
              <span
                dir="ltr"
                className="rounded-lg bg-neutral-100 px-2.5 py-1 font-mono text-neutral-800"
              >
                {card.phonemes}
              </span>
              <span dir="auto" className="rounded-lg bg-white border border-neutral-200 px-2.5 py-1">
                {t('syllableCount', { count: card.syllables })}
              </span>
            </div>

            {/* Child-Friendly Example Sentence */}
            <p
              dir="ltr"
              className={`max-w-xl rounded-xl bg-white/90 border border-neutral-200 px-4 py-2.5 text-neutral-800 leading-relaxed break-words ${
                largeBoard ? 'text-lg sm:text-2xl' : 'text-sm sm:text-base'
              }`}
            >
              {card.sentence}
            </p>
          </div>
        )}

        {/* Bottom Audio Actions inside Card (stopPropagation so buttons don't flip card) */}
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
            onClick={() => speakText(card.cueText, 0.72)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-primary-200 bg-primary-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-primary-800 hover:bg-primary-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <span aria-hidden="true">🐢</span>
            <span>{t('speakSoundsButton')}</span>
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
      {/* Scoped print CSS so A4 cut-out flashcards print cleanly */}
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #phonics-print-sheet,
          #phonics-print-sheet * {
            visibility: visible !important;
          }
          #phonics-print-sheet {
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
        {/* Stage Filter Selector */}
        <div className="space-y-2.5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 dir="auto" className="text-sm sm:text-base font-semibold text-neutral-900">
              {t('stagesHeading')}
            </h2>
            <button
              type="button"
              onClick={selectAllStages}
              className="text-xs font-medium text-primary-700 hover:text-primary-800 underline underline-offset-2"
            >
              {t('selectAllStages')}
            </button>
          </div>

          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-5 gap-2">
            {PHONICS_STAGE_IDS.map((stageId) => {
              const active = selectedStages.includes(stageId);
              return (
                <button
                  key={stageId}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleStage(stageId)}
                  className={`rounded-xl border px-3 py-2 text-start transition-colors min-w-0 ${
                    active
                      ? STAGE_CHIP_ACTIVE[stageId]
                      : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span dir="auto" className="text-xs sm:text-sm font-semibold truncate">
                      {t(`stages.${stageId}.short`)}
                    </span>
                    <span
                      dir="ltr"
                      className={`text-xs tabular-nums shrink-0 ${
                        active ? 'text-white/90' : 'text-neutral-500'
                      }`}
                    >
                      {stageCounts[stageId]}
                    </span>
                  </div>
                  <p
                    dir="auto"
                    className={`mt-0.5 text-[11px] leading-snug break-words ${
                      active ? 'text-white/90' : 'text-neutral-500'
                    }`}
                  >
                    {t(`stages.${stageId}.hint`)}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Progress & Queue Stats Bar */}
        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 sm:p-4 space-y-2.5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <div className="flex flex-wrap items-center gap-3 min-w-0">
              <span dir="auto" className="font-semibold text-neutral-800">
                {t('progressSummary', {
                  mastered: masteredInPool,
                  total: stagePool.length,
                  pct: progressPct,
                })}
              </span>
              <span dir="auto" className="text-amber-700 font-medium">
                {t('retryQueueSummary', { count: practiceInPool })}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {practiceInPool > 0 && (
                <button
                  type="button"
                  onClick={handleTogglePracticeOnly}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                    practiceOnly
                      ? 'border-amber-600 bg-amber-600 text-white'
                      : 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                  }`}
                >
                  {practiceOnly ? t('exitRetryOnlyButton') : t('retryOnlyButton')}
                </button>
              )}
              <button
                type="button"
                onClick={handleShuffleDeck}
                className="rounded-lg border border-neutral-300 bg-white px-2.5 py-1 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 transition-colors"
              >
                {t('shuffleButton')}
              </button>
              <button
                type="button"
                onClick={handleResetProgress}
                className="rounded-lg border border-neutral-300 bg-white px-2.5 py-1 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 transition-colors"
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

        {/* Active Flashcard Display (aria-live polite) */}
        <div aria-live="polite" className="min-w-0">
          {currentCard ? (
            renderCardFace(currentCard, false)
          ) : (
            <div className="rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/60 p-6 sm:p-8 text-center space-y-3">
              <p dir="auto" className="text-lg sm:text-xl font-bold text-emerald-900">
                {t('allMasteredTitle')}
              </p>
              <p dir="auto" className="text-sm text-emerald-800 max-w-md mx-auto break-words">
                {t('allMasteredDesc')}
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

        {/* Primary Study Action Controls */}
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
              {isFlipped ? t('showFrontButton') : t('flipCardButton')}
            </button>

            <button
              type="button"
              onClick={handleMarkPracticeAgain}
              className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2.5 text-xs sm:text-sm font-semibold text-amber-900 hover:bg-amber-100 transition-colors"
            >
              {t('practiceAgainButton')}
            </button>

            <button
              type="button"
              onClick={handleMarkMastered}
              className="rounded-xl bg-emerald-600 px-3 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              {t('masteredButton')}
            </button>
          </div>
        )}

        {/* Auto-Play, Classroom Board & A4 Printable Sheet Toolbar */}
        <div className="border-t border-neutral-200 pt-4 flex flex-col gap-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Auto-Play & Pace */}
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

            {/* Classroom Board + Print A4 Cutouts */}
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
                onClick={() => setShowPrintSheet((prev) => !prev)}
                className="rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-neutral-800 hover:bg-neutral-100 transition-colors"
              >
                {showPrintSheet ? t('hidePrintSheetButton') : t('printSheetButton')}
              </button>
            </div>
          </div>

          {/* Auto-play subtle toggles */}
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

      {/* Printable A4 Cut-Out Flashcards Grid */}
      {showPrintSheet && (
        <section
          id="phonics-print-sheet"
          aria-labelledby="phonics-print-heading"
          className="card p-4 sm:p-6 bg-white space-y-4 min-w-0"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
            <div className="min-w-0">
              <h3 id="phonics-print-heading" dir="auto" className="text-base sm:text-lg font-bold text-neutral-900">
                {t('printSheetTitle', { count: stagePool.length })}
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
            {stagePool.map((card) => (
              <article
                key={`print-${card.id}`}
                className="rounded-xl border-2 border-dashed border-neutral-300 p-3.5 flex flex-col justify-between gap-2 break-inside-avoid bg-white"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-500">
                  <span dir="auto" className="font-semibold">
                    {t(`stages.${card.stage}.short`)}
                  </span>
                  <span dir="ltr" className="font-mono font-semibold text-neutral-700">
                    {card.pattern}
                  </span>
                </div>
                <p dir="ltr" className="text-center text-2xl sm:text-3xl font-extrabold text-neutral-900 py-1">
                  {card.word}
                </p>
                <div dir="ltr" className="flex flex-wrap items-center justify-center gap-1">
                  {card.segments.map((seg, idx) => (
                    <span
                      key={`p-${card.id}-${idx}`}
                      className={`rounded border px-1.5 py-0.5 text-xs font-bold ${
                        card.focusIndices.includes(idx)
                          ? 'border-primary-500 bg-primary-50 text-primary-900'
                          : 'border-neutral-200 text-neutral-700'
                      }`}
                    >
                      {seg}
                    </span>
                  ))}
                </div>
                <p dir="ltr" className="text-center text-[11px] font-mono text-neutral-500">
                  {card.phonemes}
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
                <span dir="auto" className="rounded-full bg-white border border-neutral-200 px-3 py-0.5 text-xs font-medium text-neutral-600">
                  {t('progressSummary', {
                    mastered: masteredInPool,
                    total: stagePool.length,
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
                {isFlipped ? t('showFrontButton') : t('flipCardButton')}
              </button>
              <button
                type="button"
                onClick={handleMarkPracticeAgain}
                className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-3 text-sm font-semibold text-amber-900 hover:bg-amber-100"
              >
                {t('practiceAgainButton')}
              </button>
              <button
                type="button"
                onClick={handleMarkMastered}
                className="rounded-xl bg-emerald-600 px-3 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                {t('masteredButton')}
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
