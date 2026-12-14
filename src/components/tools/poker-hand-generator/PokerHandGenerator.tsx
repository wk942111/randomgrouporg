'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '../shared/OptionToggle';
import { NumberStepper } from '../shared/NumberStepper';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  VARIANT_LIMITS,
  dealPokerTable,
  evaluateTable,
  formatCardsShort,
  getHoldemPocketCode,
  type HandCategory,
  type HandEvaluation,
  type PokerCard,
  type PokerSuit,
  type PokerTableDeal,
  type PokerVariant,
} from './pokerEngine';
import { PokerCardBack, PokerCardChip, PokerCardFace } from './PokerCardView';

const STORAGE_KEY_HISTORY = 'pokerHandGenerator.history.v1';
const STORAGE_KEY_VARIANT = 'pokerHandGenerator.variant.v1';
const MAX_HISTORY = 8;

interface DealHistoryItem {
  deal: PokerTableDeal;
  winnerSummary: string;
  handCategory: HandCategory | null;
  timestamp: number;
}

function isValidVariant(value: string | null): value is PokerVariant {
  return value === 'holdem' || value === 'fiveCardDraw' || value === 'omaha';
}

export function PokerHandGenerator() {
  const t = useTranslations('tools.pokerHandGenerator.ui');

  const [variant, setVariant] = useState<PokerVariant>('holdem');
  const [playerCount, setPlayerCount] = useState<number>(VARIANT_LIMITS.holdem.defaultPlayers);
  const [revealFullBoard, setRevealFullBoard] = useState<boolean>(true);
  const [deal, setDeal] = useState<PokerTableDeal | null>(null);
  const [inspectedSeat, setInspectedSeat] = useState<number | null>(null);
  const [history, setHistory] = useState<DealHistoryItem[]>([]);

  const limits = VARIANT_LIMITS[variant];

  const getSuitName = useCallback(
    (suit: PokerSuit): string => {
      switch (suit) {
        case 'spades':
          return t('suitSpades');
        case 'hearts':
          return t('suitHearts');
        case 'diamonds':
          return t('suitDiamonds');
        case 'clubs':
          return t('suitClubs');
      }
    },
    [t]
  );

  const getCardAriaLabel = useCallback(
    (card: PokerCard): string => t('cardAriaLabel', { rank: card.rank, suit: getSuitName(card.suit) }),
    [t, getSuitName]
  );

  const getVariantLabel = useCallback(
    (v: PokerVariant): string => {
      switch (v) {
        case 'holdem':
          return t('variantHoldem');
        case 'fiveCardDraw':
          return t('variantDraw');
        case 'omaha':
          return t('variantOmaha');
      }
    },
    [t]
  );

  const getCategoryName = useCallback(
    (cat: HandCategory): string => {
      switch (cat) {
        case 'royalFlush':
          return t('rankRoyalFlush');
        case 'straightFlush':
          return t('rankStraightFlush');
        case 'fourOfAKind':
          return t('rankFourOfAKind');
        case 'fullHouse':
          return t('rankFullHouse');
        case 'flush':
          return t('rankFlush');
        case 'straight':
          return t('rankStraight');
        case 'threeOfAKind':
          return t('rankThreeOfAKind');
        case 'twoPair':
          return t('rankTwoPair');
        case 'onePair':
          return t('rankOnePair');
        case 'highCard':
          return t('rankHighCard');
      }
    },
    [t]
  );

  const formatHandLabel = useCallback(
    (ev: HandEvaluation): string => {
      const base = getCategoryName(ev.category);
      const [r1, r2] = ev.detailRanks;
      switch (ev.category) {
        case 'royalFlush':
          return base;
        case 'straightFlush':
        case 'flush':
        case 'straight':
        case 'highCard':
          return `${base} (${t('detailHigh', { r1 })})`;
        case 'fourOfAKind':
          return `${base} (${t('detailQuads', { r1, r2 })})`;
        case 'fullHouse':
          return `${base} (${t('detailFullHouse', { r1, r2 })})`;
        case 'twoPair':
          return `${base} (${t('detailTwoPair', { r1, r2 })})`;
        case 'threeOfAKind':
        case 'onePair':
          return `${base} (${t('detailOf', { r1 })})`;
      }
    },
    [getCategoryName, t]
  );

  const pushHistory = useCallback((nextDeal: PokerTableDeal) => {
    const evalSummary = evaluateTable(nextDeal);
    const topWinner =
      evalSummary.winnerSeatIndices.length > 0
        ? evalSummary.players[evalSummary.winnerSeatIndices[0]]
        : null;
    const winnerSummary =
      topWinner && topWinner.evaluation
        ? formatCardsShort(topWinner.evaluation.bestFive)
        : formatCardsShort(nextDeal.players[0]?.holeCards ?? []);

    const item: DealHistoryItem = {
      deal: nextDeal,
      winnerSummary,
      handCategory: topWinner?.evaluation?.category ?? null,
      timestamp: Date.now(),
    };

    setHistory((prev) => {
      const updated = [item, ...prev].slice(0, MAX_HISTORY);
      try {
        window.localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(updated));
      } catch {
        // Ignore private mode / quota errors
      }
      return updated;
    });
  }, []);

  const performDeal = useCallback(
    (targetVariant: PokerVariant, targetPlayers: number, revealAll: boolean, record = true) => {
      const nextDeal = dealPokerTable(targetVariant, targetPlayers, revealAll);
      setDeal(nextDeal);
      setInspectedSeat(null);
      if (record) {
        pushHistory(nextDeal);
      }
    },
    [pushHistory]
  );

  // Client-only initial deal & localStorage hydration (prevents SSR mismatch)
  useEffect(() => {
    let initialVariant: PokerVariant = 'holdem';
    try {
      const savedVariant = window.localStorage.getItem(STORAGE_KEY_VARIANT);
      if (isValidVariant(savedVariant)) {
        initialVariant = savedVariant;
      }
      const savedHistory = window.localStorage.getItem(STORAGE_KEY_HISTORY);
      if (savedHistory) {
        const parsed = JSON.parse(savedHistory) as DealHistoryItem[];
        if (Array.isArray(parsed)) {
          setHistory(parsed.slice(0, MAX_HISTORY));
        }
      }
    } catch {
      // Ignore storage errors
    }
    setVariant(initialVariant);
    const defaultCount = VARIANT_LIMITS[initialVariant].defaultPlayers;
    setPlayerCount(defaultCount);
    setDeal(dealPokerTable(initialVariant, defaultCount, true));
  }, []);

  const handleVariantChange = (nextVariant: PokerVariant) => {
    setVariant(nextVariant);
    const nextLimits = VARIANT_LIMITS[nextVariant];
    const clampedCount = Math.min(nextLimits.maxPlayers, Math.max(nextLimits.minPlayers, playerCount));
    setPlayerCount(clampedCount);
    try {
      window.localStorage.setItem(STORAGE_KEY_VARIANT, nextVariant);
    } catch {
      // Ignore storage errors
    }
    performDeal(nextVariant, clampedCount, revealFullBoard, true);
  };

  const handlePlayerCountChange = (nextCount: number) => {
    const clamped = Math.min(limits.maxPlayers, Math.max(limits.minPlayers, nextCount));
    setPlayerCount(clamped);
    performDeal(variant, clamped, revealFullBoard, false);
  };

  const advanceStreet = (nextRevealedCount: number) => {
    setDeal((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        revealedBoardCount: Math.min(prev.board.length, Math.max(0, nextRevealedCount)),
      };
    });
  };

  const evaluated = useMemo(() => (deal ? evaluateTable(deal) : null), [deal]);

  const isBoardVariant = deal ? deal.variant !== 'fiveCardDraw' : variant !== 'fiveCardDraw';
  const isShowdown = deal
    ? deal.variant === 'fiveCardDraw' || deal.revealedBoardCount === deal.board.length
    : false;

  const streetLabel = useMemo(() => {
    if (!deal || deal.variant === 'fiveCardDraw') return '';
    if (deal.revealedBoardCount === 0) return t('streetPreflop');
    if (deal.revealedBoardCount === 3) return t('streetFlop');
    if (deal.revealedBoardCount === 4) return t('streetTurn');
    return t('streetRiver');
  }, [deal, t]);

  // Board card highlight set: inspected player's best 5, or winner(s)'s best 5 by default
  const boardHighlightState = useMemo(() => {
    if (!evaluated) {
      return { ids: new Set<string>(), isWinnerMode: true };
    }
    if (inspectedSeat !== null) {
      const seat = evaluated.players.find((p) => p.seatIndex === inspectedSeat);
      if (seat?.evaluation) {
        return {
          ids: new Set<string>(seat.evaluation.bestFiveIds),
          isWinnerMode: seat.isWinner,
        };
      }
    }
    return { ids: evaluated.winningCardIds, isWinnerMode: true };
  }, [evaluated, inspectedSeat]);

  const buildPlainText = useCallback((): string => {
    if (!deal || !evaluated) return '';
    const lines: string[] = [
      t('exportHeader', { variant: getVariantLabel(deal.variant), players: deal.players.length }),
    ];

    if (deal.variant !== 'fiveCardDraw') {
      const visibleBoard = deal.board.slice(0, deal.revealedBoardCount);
      lines.push(
        t('exportBoard', {
          street: streetLabel,
          cards: visibleBoard.length > 0 ? formatCardsShort(visibleBoard) : '—',
        })
      );
    }

    if (evaluated.winnerSeatIndices.length > 0) {
      const firstWinner = evaluated.players[evaluated.winnerSeatIndices[0]];
      const winnerNames = evaluated.winnerSeatIndices
        .map((idx) => t('playerLabel', { number: idx + 1 }))
        .join(', ');
      if (firstWinner?.evaluation) {
        lines.push(
          t('exportWinner', {
            winners: winnerNames,
            hand: formatHandLabel(firstWinner.evaluation),
          })
        );
      }
    }

    lines.push('');
    for (const p of evaluated.players) {
      const holeStr = formatCardsShort(p.holeCards);
      const handStr = p.evaluation ? formatHandLabel(p.evaluation) : t('preflopTag');
      const bestFiveStr = p.evaluation ? formatCardsShort(p.evaluation.bestFive) : '—';
      lines.push(
        t('exportPlayerLine', {
          number: p.seatIndex + 1,
          hole: holeStr,
          hand: handStr,
          bestFive: bestFiveStr,
        })
      );
    }

    return lines.join('\n');
  }, [deal, evaluated, formatHandLabel, getVariantLabel, streetLabel, t]);

  const buildCsv = useCallback((): string => {
    if (!deal || !evaluated) return '';
    const header = [
      t('csvSeat'),
      t('csvHole'),
      t('csvHandRank'),
      t('csvBestFive'),
      t('csvWinner'),
    ]
      .map(csvCell)
      .join(',');

    const rows = evaluated.players.map((p) =>
      [
        t('playerLabel', { number: p.seatIndex + 1 }),
        formatCardsShort(p.holeCards),
        p.evaluation ? formatHandLabel(p.evaluation) : t('preflopTag'),
        p.evaluation ? formatCardsShort(p.evaluation.bestFive) : '',
        p.isWinner ? t('csvYes') : t('csvNo'),
      ]
        .map(csvCell)
        .join(',')
    );

    return [header, ...rows].join('\n');
  }, [deal, evaluated, formatHandLabel, t]);

  const clearHistory = () => {
    setHistory([]);
    try {
      window.localStorage.removeItem(STORAGE_KEY_HISTORY);
    } catch {
      // Ignore
    }
  };

  const restoreHistoryItem = (item: DealHistoryItem) => {
    setVariant(item.deal.variant);
    setPlayerCount(item.deal.players.length);
    setDeal(item.deal);
    setInspectedSeat(null);
  };

  const dealtCardsCount = deal
    ? deal.players.reduce((sum, p) => sum + p.holeCards.length, 0) + deal.board.length
    : 0;

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 min-w-0">
        {/* Left: Controls & Local History */}
        <div className="w-full lg:w-2/5 min-w-0 space-y-5">
          <div className="space-y-2 min-w-0">
            <OptionToggle<PokerVariant>
              label={t('variantLabel')}
              value={variant}
              options={[
                { value: 'holdem', label: t('variantHoldem') },
                { value: 'fiveCardDraw', label: t('variantDraw') },
                { value: 'omaha', label: t('variantOmaha') },
              ]}
              onChange={handleVariantChange}
            />
            <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
              {variant === 'holdem'
                ? t('variantHoldemDesc')
                : variant === 'omaha'
                  ? t('variantOmahaDesc')
                  : t('variantDrawDesc')}
            </p>
          </div>

          <NumberStepper
            label={t('playersLabel')}
            value={playerCount}
            min={limits.minPlayers}
            max={limits.maxPlayers}
            onChange={handlePlayerCountChange}
            hint={t('playersHint', { min: limits.minPlayers, max: limits.maxPlayers })}
          />

          {variant !== 'fiveCardDraw' && (
            <label className="flex items-start gap-2.5 cursor-pointer rounded-lg border border-neutral-200 bg-neutral-50/70 p-3 min-w-0">
              <input
                type="checkbox"
                checked={revealFullBoard}
                onChange={(e) => setRevealFullBoard(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
              />
              <span className="min-w-0">
                <span dir="auto" className="block text-sm font-medium text-neutral-800 break-words">
                  {t('revealFullBoardLabel')}
                </span>
                <span dir="auto" className="block text-xs text-neutral-500 mt-0.5 break-words">
                  {t('revealFullBoardHint')}
                </span>
              </span>
            </label>
          )}

          {/* Primary Deal Actions */}
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => performDeal(variant, playerCount, revealFullBoard, true)}
              className="btn btn-primary flex-1 min-w-[140px] justify-center"
            >
              {t('dealButton')}
            </button>
            {variant !== 'fiveCardDraw' && (
              <button
                type="button"
                onClick={() => performDeal(variant, playerCount, false, true)}
                className="btn btn-secondary flex-1 min-w-[140px] justify-center text-sm"
              >
                {t('dealStepByStepButton')}
              </button>
            )}
          </div>

          {/* 52-card single-deck integrity badge */}
          {deal && (
            <p
              dir="auto"
              className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs text-neutral-600 break-words"
            >
              {t('deckStatus', {
                dealt: dealtCardsCount,
                remaining: deal.remainingDeckCount,
              })}
            </p>
          )}

          {/* Recent Deals History */}
          {history.length > 0 && (
            <div className="pt-4 border-t border-neutral-100 space-y-2.5 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 dir="auto" className="text-sm font-semibold text-neutral-700 break-words">
                  {t('historyHeading')}
                </h3>
                <button
                  type="button"
                  onClick={clearHistory}
                  className="text-xs font-medium text-neutral-500 hover:text-neutral-800 transition-colors shrink-0"
                >
                  {t('clearHistoryButton')}
                </button>
              </div>
              <ul className="space-y-1.5 max-h-56 overflow-y-auto pe-0.5">
                {history.map((item) => (
                  <li
                    key={item.deal.id + '-' + item.timestamp}
                    className="flex items-center justify-between gap-2 rounded-lg border border-neutral-200/80 bg-neutral-50/70 px-2.5 py-2 text-xs min-w-0"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-neutral-800">
                          {getVariantLabel(item.deal.variant)}
                        </span>
                        <span className="text-neutral-400">·</span>
                        <span className="text-neutral-600">
                          {item.handCategory ? getCategoryName(item.handCategory) : t('preflopTag')}
                        </span>
                      </div>
                      <div
                        dir="ltr"
                        className="mt-0.5 font-mono text-[11px] text-neutral-500 truncate"
                      >
                        {item.winnerSummary}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => restoreHistoryItem(item)}
                      className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs font-medium text-primary-700 hover:bg-primary-50 transition-colors shrink-0"
                    >
                      {t('restoreButton')}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right: Table Results, Community Board & Player Hands */}
        <div className="w-full lg:w-3/5 min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {t('resultsTitle')}
            </h2>
            {deal && (
              <ResultToolbar
                getText={buildPlainText}
                getCsv={buildCsv}
                fileName={`poker_${deal.variant}_hands`}
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          {!deal || !evaluated ? (
            <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-6 text-center text-sm text-neutral-500">
              {t('emptyState')}
            </div>
          ) : (
            <div aria-live="polite" className="space-y-4 min-w-0">
              {/* Winner / Status Banner */}
              {(() => {
                const winnerCount = evaluated.winnerSeatIndices.length;
                if (winnerCount === 0) {
                  return (
                    <div className="rounded-xl border border-primary-200 bg-primary-50/70 px-3.5 py-3 text-sm text-primary-900 break-words">
                      <p dir="auto" className="font-medium">
                        {t('preflopBanner')}
                      </p>
                    </div>
                  );
                }
                const topSeat = evaluated.players[evaluated.winnerSeatIndices[0]];
                const topHand = topSeat?.evaluation ? formatHandLabel(topSeat.evaluation) : '';
                if (deal.players.length === 1) {
                  return (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-3 min-w-0">
                      <p dir="auto" className="text-sm sm:text-base font-semibold text-emerald-950 break-words">
                        {t('soloBanner', { hand: topHand })}
                      </p>
                    </div>
                  );
                }
                if (winnerCount > 1) {
                  const playerList = evaluated.winnerSeatIndices
                    .map((idx) => t('playerLabel', { number: idx + 1 }))
                    .join(', ');
                  return (
                    <div className="rounded-xl border border-amber-300 bg-amber-50/90 px-3.5 py-3 min-w-0">
                      <p dir="auto" className="text-sm sm:text-base font-semibold text-amber-950 break-words">
                        {t('tieBanner', { players: playerList, hand: topHand })}
                      </p>
                    </div>
                  );
                }
                return (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/85 px-3.5 py-3 min-w-0">
                    <p dir="auto" className="text-sm sm:text-base font-semibold text-emerald-950 break-words">
                      {isShowdown
                        ? t('winnerBanner', {
                            player: evaluated.winnerSeatIndices[0] + 1,
                            hand: topHand,
                          })
                        : t('leaderBanner', {
                            player: evaluated.winnerSeatIndices[0] + 1,
                            hand: topHand,
                          })}
                    </p>
                  </div>
                );
              })()}

              {/* Community Board (Hold'em & Omaha) */}
              {isBoardVariant && (
                <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-3 sm:p-4 space-y-3 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span dir="auto" className="text-sm font-semibold text-emerald-950">
                        {t('boardHeading')}
                      </span>
                      <span className="inline-flex items-center rounded-full bg-white border border-emerald-200 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                        {streetLabel}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {deal.revealedBoardCount === 0 && (
                        <>
                          <button
                            type="button"
                            onClick={() => advanceStreet(3)}
                            className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
                          >
                            {t('dealFlopButton')}
                          </button>
                          <button
                            type="button"
                            onClick={() => advanceStreet(5)}
                            className="rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-50 transition-colors"
                          >
                            {t('revealAllButton')}
                          </button>
                        </>
                      )}
                      {deal.revealedBoardCount === 3 && (
                        <>
                          <button
                            type="button"
                            onClick={() => advanceStreet(4)}
                            className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
                          >
                            {t('dealTurnButton')}
                          </button>
                          <button
                            type="button"
                            onClick={() => advanceStreet(5)}
                            className="rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-50 transition-colors"
                          >
                            {t('revealAllButton')}
                          </button>
                        </>
                      )}
                      {deal.revealedBoardCount === 4 && (
                        <button
                          type="button"
                          onClick={() => advanceStreet(5)}
                          className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
                        >
                          {t('dealRiverButton')}
                        </button>
                      )}
                      {deal.revealedBoardCount === 5 && (
                        <button
                          type="button"
                          onClick={() => advanceStreet(0)}
                          className="rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-50 transition-colors"
                        >
                          {t('resetToPreflopButton')}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* 5 Community Card Slots (scales smoothly down to 320px with 0 overflow) */}
                  <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5 max-w-[440px] mx-auto">
                    {deal.board.map((card, idx) => {
                      const isRevealed = idx < deal.revealedBoardCount;
                      const isUsed = isRevealed && boardHighlightState.ids.has(card.id);
                      const isDimmed =
                        isRevealed &&
                        boardHighlightState.ids.size > 0 &&
                        !isUsed;
                      const slotLabel =
                        idx < 3 ? t('labelFlop') : idx === 3 ? t('labelTurn') : t('labelRiver');

                      return (
                        <div key={card.id} className="space-y-1 min-w-0">
                          {isRevealed ? (
                            <PokerCardFace
                              card={card}
                              label={getCardAriaLabel(card)}
                              winnerHighlight={isUsed && boardHighlightState.isWinnerMode}
                              highlighted={isUsed && !boardHighlightState.isWinnerMode}
                              dimmed={isDimmed}
                            />
                          ) : (
                            <PokerCardBack label={`${slotLabel} — ${t('cardBackAria')}`} />
                          )}
                          <div className="text-center text-[10px] sm:text-xs font-medium text-emerald-900/75 truncate">
                            {slotLabel}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Board shorthand chips */}
                  {deal.revealedBoardCount > 0 && (
                    <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1" dir="ltr">
                      {deal.board.slice(0, deal.revealedBoardCount).map((card) => (
                        <PokerCardChip
                          key={card.id}
                          card={card}
                          label={getCardAriaLabel(card)}
                          highlighted={boardHighlightState.ids.has(card.id)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Player Seats Grid */}
              <div
                className={`grid gap-3 min-w-0 ${
                  deal.variant === 'fiveCardDraw'
                    ? 'grid-cols-1'
                    : 'grid-cols-1 sm:grid-cols-2'
                }`}
              >
                {evaluated.players.map((player) => {
                  const bestIds = new Set(player.evaluation?.bestFiveIds ?? []);
                  const isInspected = inspectedSeat === player.seatIndex;
                  const cardBorderClass = player.isWinner
                    ? 'border-emerald-400 bg-emerald-50/45 ring-1 ring-emerald-200'
                    : isInspected
                      ? 'border-primary-400 bg-primary-50/35 ring-1 ring-primary-200'
                      : 'border-neutral-200 bg-white hover:border-neutral-300';

                  const holeGridClass =
                    deal.variant === 'holdem'
                      ? 'grid-cols-2 gap-2 max-w-[146px]'
                      : deal.variant === 'omaha'
                        ? 'grid-cols-4 gap-1.5 max-w-[276px]'
                        : 'grid-cols-5 gap-1.5 sm:gap-2 max-w-[360px]';

                  const pocketCode =
                    deal.variant === 'holdem' ? getHoldemPocketCode(player.holeCards) : '';

                  return (
                    <div
                      key={player.seatIndex}
                      role={isBoardVariant ? 'button' : undefined}
                      tabIndex={isBoardVariant ? 0 : undefined}
                      onClick={
                        isBoardVariant
                          ? () =>
                              setInspectedSeat((prev) =>
                                prev === player.seatIndex ? null : player.seatIndex
                              )
                          : undefined
                      }
                      onKeyDown={
                        isBoardVariant
                          ? (e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setInspectedSeat((prev) =>
                                  prev === player.seatIndex ? null : player.seatIndex
                                );
                              }
                            }
                          : undefined
                      }
                      className={`rounded-xl border p-3 sm:p-3.5 transition-all min-w-0 space-y-2.5 ${
                        isBoardVariant ? 'cursor-pointer' : ''
                      } ${cardBorderClass}`}
                    >
                      {/* Seat Header & Hand Rank */}
                      <div className="flex flex-wrap items-center justify-between gap-1.5 min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span dir="auto" className="text-sm font-semibold text-neutral-900">
                            {t('playerLabel', { number: player.seatIndex + 1 })}
                          </span>
                          {player.isWinner && deal.players.length > 1 && (
                            <span
                              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                evaluated.winnerSeatIndices.length > 1
                                  ? 'bg-amber-100 text-amber-900'
                                  : 'bg-emerald-600 text-white'
                              }`}
                            >
                              {evaluated.winnerSeatIndices.length > 1
                                ? t('tieBadge')
                                : isShowdown
                                  ? t('winnerBadge')
                                  : t('leaderBadge')}
                            </span>
                          )}
                        </div>

                        {player.evaluation ? (
                          <span
                            dir="auto"
                            className={`inline-flex max-w-full items-center rounded-md border px-2 py-0.5 text-xs font-semibold break-words ${
                              player.isWinner
                                ? 'border-emerald-300 bg-emerald-100/80 text-emerald-900'
                                : 'border-neutral-200 bg-neutral-100 text-neutral-800'
                            }`}
                          >
                            {formatHandLabel(player.evaluation)}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-md border border-neutral-200 bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-600">
                            <span>{t('preflopTag')}</span>
                            {pocketCode && (
                              <code dir="ltr" className="font-mono font-semibold text-neutral-800">
                                {pocketCode}
                              </code>
                            )}
                          </span>
                        )}
                      </div>

                      {/* Hole Cards */}
                      <div className={`grid ${holeGridClass}`}>
                        {player.holeCards.map((card) => {
                          const usedInBest = bestIds.has(card.id);
                          const isDimmed = Boolean(player.evaluation) && !usedInBest;
                          return (
                            <PokerCardFace
                              key={card.id}
                              card={card}
                              label={getCardAriaLabel(card)}
                              winnerHighlight={usedInBest && player.isWinner}
                              highlighted={usedInBest && !player.isWinner}
                              dimmed={isDimmed}
                            />
                          );
                        })}
                      </div>

                      {/* Shorthand & Best-5 Breakdown */}
                      <div className="space-y-1.5 pt-0.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-600">
                          <span dir="auto" className="font-medium text-neutral-500">
                            {t('holeCardsLabel')}:
                          </span>
                          <div className="inline-flex flex-wrap items-center gap-1" dir="ltr">
                            {player.holeCards.map((c) => (
                              <PokerCardChip
                                key={c.id}
                                card={c}
                                label={getCardAriaLabel(c)}
                                highlighted={bestIds.has(c.id) && player.isWinner}
                              />
                            ))}
                          </div>
                        </div>

                        {player.evaluation && deal.variant !== 'fiveCardDraw' && (
                          <div className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-600">
                            <span dir="auto" className="font-medium text-neutral-500">
                              {t('bestFiveLabel')}:
                            </span>
                            <div className="inline-flex flex-wrap items-center gap-1" dir="ltr">
                              {player.evaluation.bestFive.map((c) => (
                                <PokerCardChip
                                  key={c.id}
                                  card={c}
                                  label={getCardAriaLabel(c)}
                                  highlighted={player.isWinner}
                                />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Subtle Legend */}
              <p dir="auto" className="text-xs text-neutral-500 break-words">
                {isBoardVariant ? `${t('inspectHint')} ${t('highlightLegend')}` : t('highlightLegend')}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
