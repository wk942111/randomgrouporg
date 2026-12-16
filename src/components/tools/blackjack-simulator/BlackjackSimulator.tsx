'use client';

import { useState, useMemo, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '@/components/tools/shared/OptionToggle';
import { ResultToolbar } from '@/components/tools/shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  type BlackjackPayout,
  type ComparativeSimulationResult,
  type DealerRule,
  type DeckCount,
  type HandOutcome,
  type PlayingCard,
  type StrategyAction,
  type TableRules,
  SUIT_SYMBOLS,
  calculateHitBustProbability,
  createShoe,
  evaluateHand,
  formatCardShort,
  getBasicStrategyRecommendation,
  getTheoreticalHouseEdge,
  isRedSuit,
  runComparativeMonteCarlo,
  settleHandOutcome,
  shouldDealerHit,
} from '@/utils/blackjackEngine';

interface PlayerHandState {
  id: number;
  cards: PlayingCard[];
  bet: number;
  isSplit: boolean;
  isDoubled: boolean;
  status: 'active' | 'stood' | 'busted' | 'settled';
  outcome?: HandOutcome;
  netDelta?: number;
}

interface CoachFeedback {
  chosen: StrategyAction;
  recommended: StrategyAction;
  isOptimal: boolean;
  category: 'pair' | 'soft' | 'hard';
  playerTotal: number;
  dealerUp: string;
}

interface HistoryEntry {
  handNumber: number;
  playerCards: string;
  dealerCards: string;
  bet: number;
  outcome: HandOutcome;
  netDelta: number;
  creditsAfter: number;
  coachStatus: 'optimal' | 'deviated' | 'na';
}

const STARTING_CREDITS = 1000;
const MAX_HISTORY = 50;

function PlayingCardTile({ card, hidden = false, hiddenLabel }: { card?: PlayingCard; hidden?: boolean; hiddenLabel: string }) {
  if (hidden || !card) {
    return (
      <div
        aria-label={hiddenLabel}
        dir="ltr"
        className="w-12 h-16 sm:w-14 sm:h-20 rounded-lg border-2 border-primary-300 bg-primary-700 text-white shadow-sm flex items-center justify-center select-none shrink-0"
      >
        <span className="text-xs font-mono opacity-80">★</span>
      </div>
    );
  }

  const red = isRedSuit(card.suit);
  const symbol = SUIT_SYMBOLS[card.suit];

  return (
    <div
      dir="ltr"
      className={`w-12 h-16 sm:w-14 sm:h-20 rounded-lg border border-neutral-300 bg-white shadow-sm px-1.5 py-1 flex flex-col justify-between select-none shrink-0 ${
        red ? 'text-red-600' : 'text-neutral-900'
      }`}
    >
      <div className="flex items-center justify-between text-xs sm:text-sm font-bold leading-none">
        <span>{card.rank}</span>
        <span>{symbol}</span>
      </div>
      <div className="text-center text-lg sm:text-xl leading-none">{symbol}</div>
      <div className="flex items-center justify-end text-[11px] font-semibold leading-none opacity-75">
        <span>{card.rank}</span>
      </div>
    </div>
  );
}

export function BlackjackSimulator() {
  const t = useTranslations('tools.blackjackSimulator.ui');

  // Rules configuration (deterministic initial state — no random calls on mount)
  const [decks, setDecks] = useState<DeckCount>(6);
  const [dealerRule, setDealerRule] = useState<DealerRule>('S17');
  const [payout, setPayout] = useState<BlackjackPayout>('3:2');
  const [betAmount, setBetAmount] = useState<number>(10);
  const [coachMode, setCoachMode] = useState<boolean>(true);

  // Practice credits & shoe state
  const [credits, setCredits] = useState<number>(STARTING_CREDITS);
  const [shoe, setShoe] = useState<PlayingCard[]>([]);
  const shoeSerialRef = useRef<number>(1);
  const handCounterRef = useRef<number>(0);

  // Active round state
  const [phase, setPhase] = useState<'idle' | 'player' | 'settled'>('idle');
  const [dealerCards, setDealerCards] = useState<PlayingCard[]>([]);
  const [playerHands, setPlayerHands] = useState<PlayerHandState[]>([]);
  const [activeHandIndex, setActiveHandIndex] = useState<number>(0);
  const [roundCoachResult, setRoundCoachResult] = useState<'optimal' | 'deviated' | 'na'>('na');
  const [lastFeedback, setLastFeedback] = useState<CoachFeedback | null>(null);

  // Session accuracy stats & hand log
  const [decisionsTotal, setDecisionsTotal] = useState<number>(0);
  const [decisionsOptimal, setDecisionsOptimal] = useState<number>(0);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  // 1,000-hand Monte Carlo simulation result
  const [simResult, setSimResult] = useState<ComparativeSimulationResult | null>(null);

  const rules: TableRules = useMemo(
    () => ({ decks, dealerRule, payout }),
    [decks, dealerRule, payout],
  );

  const edgeBreakdown = useMemo(() => getTheoreticalHouseEdge(rules), [rules]);

  const totalShoeCards = decks * 52;
  const remainingCardsCount = shoe.length > 0 ? shoe.length : totalShoeCards;

  const activeHand = phase === 'player' ? playerHands[activeHandIndex] ?? null : null;
  const dealerUpcard = dealerCards.length > 0 ? dealerCards[0] : null;

  const canDoubleActive = Boolean(
    activeHand &&
      activeHand.status === 'active' &&
      activeHand.cards.length === 2 &&
      credits >= activeHand.bet,
  );

  const canSplitActive = Boolean(
    activeHand &&
      activeHand.status === 'active' &&
      playerHands.length === 1 &&
      activeHand.cards.length === 2 &&
      activeHand.cards[0].rank === activeHand.cards[1].rank &&
      credits >= activeHand.bet,
  );

  const liveCoach = useMemo(() => {
    if (phase !== 'player' || !activeHand || !dealerUpcard) return null;
    const rec = getBasicStrategyRecommendation(activeHand.cards, dealerUpcard, rules, {
      canDouble: canDoubleActive,
      canSplit: canSplitActive,
    });
    // Include hidden hole card in unseen pool to compute honest conditional bust probability
    const unseenPool = dealerCards.length > 1 ? [...shoe, dealerCards[1]] : shoe;
    const bustProb = calculateHitBustProbability(activeHand.cards, unseenPool);
    return { rec, bustProb };
  }, [phase, activeHand, dealerUpcard, rules, canDoubleActive, canSplitActive, shoe, dealerCards]);

  const actionLabel = (action: StrategyAction): string => {
    if (action === 'hit') return t('actionHit');
    if (action === 'stand') return t('actionStand');
    if (action === 'double') return t('actionDouble');
    return t('actionSplit');
  };

  const outcomeLabel = (outcome: HandOutcome): string => {
    if (outcome === 'blackjack') return t('outcomeBlackjack');
    if (outcome === 'win') return t('outcomeWin');
    if (outcome === 'push') return t('outcomePush');
    if (outcome === 'bust') return t('outcomeBust');
    return t('outcomeLoss');
  };

  const categoryLabel = (cat: 'pair' | 'soft' | 'hard'): string => {
    if (cat === 'pair') return t('categoryPair');
    if (cat === 'soft') return t('categorySoft');
    return t('categoryHard');
  };

  const ensureShoeReady = (currentShoe: PlayingCard[], targetDecks: DeckCount): PlayingCard[] => {
    const cutPoint = Math.max(15, Math.floor(targetDecks * 52 * 0.25));
    if (currentShoe.length < cutPoint || currentShoe.length > targetDecks * 52) {
      shoeSerialRef.current += 1;
      return createShoe(targetDecks, shoeSerialRef.current);
    }
    return [...currentShoe];
  };

  const drawFromWorkingShoe = (workingShoe: PlayingCard[], targetDecks: DeckCount): PlayingCard => {
    if (workingShoe.length === 0) {
      shoeSerialRef.current += 1;
      workingShoe.push(...createShoe(targetDecks, shoeSerialRef.current));
    }
    return workingShoe.pop() as PlayingCard;
  };

  const settleAllHands = (
    finalHands: PlayerHandState[],
    initialDealerCards: PlayingCard[],
    workingShoe: PlayingCard[],
    currentCreditsBeforePayout: number,
    coachState: 'optimal' | 'deviated' | 'na',
  ) => {
    const anyLive = finalHands.some((h) => !evaluateHand(h.cards, h.isSplit).isBust);
    const dealerHand = [...initialDealerCards];

    if (anyLive) {
      let guard = 0;
      while (guard < 12 && shouldDealerHit(dealerHand, dealerRule)) {
        guard += 1;
        dealerHand.push(drawFromWorkingShoe(workingShoe, decks));
      }
    }

    let returnedCredits = 0;
    const settledHands: PlayerHandState[] = [];
    const newEntries: HistoryEntry[] = [];
    let runningCredits = currentCreditsBeforePayout;

    for (const hand of finalHands) {
      const { outcome, netDelta } = settleHandOutcome(
        hand.cards,
        dealerHand,
        hand.bet,
        payout,
        hand.isSplit,
      );
      // Bet was already deducted when placed; return bet + netDelta
      const payoutToAdd = hand.bet + netDelta;
      returnedCredits += payoutToAdd;
      runningCredits += payoutToAdd;

      settledHands.push({
        ...hand,
        status: 'settled',
        outcome,
        netDelta,
      });

      handCounterRef.current += 1;
      newEntries.push({
        handNumber: handCounterRef.current,
        playerCards: hand.cards.map(formatCardShort).join(' '),
        dealerCards: dealerHand.map(formatCardShort).join(' '),
        bet: hand.bet,
        outcome,
        netDelta,
        creditsAfter: runningCredits,
        coachStatus: coachState,
      });
    }

    setShoe(workingShoe);
    setDealerCards(dealerHand);
    setPlayerHands(settledHands);
    setCredits(currentCreditsBeforePayout + returnedCredits);
    setPhase('settled');
    setHistory((prev) => [...newEntries.reverse(), ...prev].slice(0, MAX_HISTORY));
  };

  const handleDeal = () => {
    const workingShoe = ensureShoeReady(shoe, decks);
    let currentCredits = credits;
    if (currentCredits < betAmount) {
      currentCredits = STARTING_CREDITS;
    }

    const p1 = drawFromWorkingShoe(workingShoe, decks);
    const d1 = drawFromWorkingShoe(workingShoe, decks);
    const p2 = drawFromWorkingShoe(workingShoe, decks);
    const d2 = drawFromWorkingShoe(workingShoe, decks);

    const nextCredits = currentCredits - betAmount;
    const initialDealer = [d1, d2];
    const initialHand: PlayerHandState = {
      id: 1,
      cards: [p1, p2],
      bet: betAmount,
      isSplit: false,
      isDoubled: false,
      status: 'active',
    };

    setLastFeedback(null);
    setRoundCoachResult('na');
    setActiveHandIndex(0);

    const pEval = evaluateHand([p1, p2], false);
    const dEval = evaluateHand(initialDealer, false);

    if (pEval.isBlackjack || dEval.isBlackjack) {
      settleAllHands([initialHand], initialDealer, workingShoe, nextCredits, 'na');
      return;
    }

    setShoe(workingShoe);
    setDealerCards(initialDealer);
    setPlayerHands([initialHand]);
    setCredits(nextCredits);
    setPhase('player');
  };

  const recordCoachDecision = (chosen: StrategyAction): 'optimal' | 'deviated' | 'na' => {
    if (!liveCoach || !dealerUpcard) return roundCoachResult;
    const isOptimal = chosen === liveCoach.rec.action;
    setDecisionsTotal((n) => n + 1);
    if (isOptimal) setDecisionsOptimal((n) => n + 1);
    setLastFeedback({
      chosen,
      recommended: liveCoach.rec.action,
      isOptimal,
      category: liveCoach.rec.category,
      playerTotal: liveCoach.rec.playerTotal,
      dealerUp: formatCardShort(dealerUpcard),
    });
    const nextStatus =
      roundCoachResult === 'deviated' || !isOptimal ? 'deviated' : 'optimal';
    setRoundCoachResult(nextStatus);
    return nextStatus;
  };

  const advanceOrSettle = (
    updatedHands: PlayerHandState[],
    workingShoe: PlayingCard[],
    nextCredits: number,
    coachState: 'optimal' | 'deviated' | 'na',
  ) => {
    const nextActiveIdx = updatedHands.findIndex((h, idx) => idx > activeHandIndex && h.status === 'active');
    if (nextActiveIdx !== -1) {
      setShoe(workingShoe);
      setPlayerHands(updatedHands);
      setCredits(nextCredits);
      setActiveHandIndex(nextActiveIdx);
      return;
    }

    settleAllHands(updatedHands, dealerCards, workingShoe, nextCredits, coachState);
  };

  const handleHit = () => {
    if (phase !== 'player' || !activeHand) return;
    const nextCoachState = recordCoachDecision('hit');
    const workingShoe = [...shoe];
    const drawn = drawFromWorkingShoe(workingShoe, decks);

    const nextCards = [...activeHand.cards, drawn];
    const evalNow = evaluateHand(nextCards, activeHand.isSplit);
    const nextStatus: PlayerHandState['status'] = evalNow.isBust
      ? 'busted'
      : evalNow.total === 21
        ? 'stood'
        : 'active';

    const updatedHands = playerHands.map((h, idx) =>
      idx === activeHandIndex ? { ...h, cards: nextCards, status: nextStatus } : h,
    );

    if (nextStatus === 'active') {
      setShoe(workingShoe);
      setPlayerHands(updatedHands);
    } else {
      advanceOrSettle(updatedHands, workingShoe, credits, nextCoachState);
    }
  };

  const handleStand = () => {
    if (phase !== 'player' || !activeHand) return;
    const nextCoachState = recordCoachDecision('stand');
    const updatedHands = playerHands.map((h, idx) =>
      idx === activeHandIndex ? { ...h, status: 'stood' as const } : h,
    );
    advanceOrSettle(updatedHands, [...shoe], credits, nextCoachState);
  };

  const handleDouble = () => {
    if (phase !== 'player' || !activeHand || !canDoubleActive) return;
    const nextCoachState = recordCoachDecision('double');
    const workingShoe = [...shoe];
    const drawn = drawFromWorkingShoe(workingShoe, decks);
    const nextCards = [...activeHand.cards, drawn];
    const evalNow = evaluateHand(nextCards, activeHand.isSplit);

    const nextCredits = credits - activeHand.bet;
    const updatedHands = playerHands.map((h, idx) =>
      idx === activeHandIndex
        ? {
            ...h,
            cards: nextCards,
            bet: h.bet * 2,
            isDoubled: true,
            status: evalNow.isBust ? ('busted' as const) : ('stood' as const),
          }
        : h,
    );

    advanceOrSettle(updatedHands, workingShoe, nextCredits, nextCoachState);
  };

  const handleSplit = () => {
    if (phase !== 'player' || !activeHand || !canSplitActive) return;
    const nextCoachState = recordCoachDecision('split');
    const workingShoe = [...shoe];
    const [c1, c2] = activeHand.cards;
    const draw1 = drawFromWorkingShoe(workingShoe, decks);
    const draw2 = drawFromWorkingShoe(workingShoe, decks);
    const nextCredits = credits - activeHand.bet;

    const isSplitAces = c1.rank === 'A';
    const hand1: PlayerHandState = {
      id: 1,
      cards: [c1, draw1],
      bet: activeHand.bet,
      isSplit: true,
      isDoubled: false,
      status: isSplitAces || evaluateHand([c1, draw1], true).total === 21 ? 'stood' : 'active',
    };
    const hand2: PlayerHandState = {
      id: 2,
      cards: [c2, draw2],
      bet: activeHand.bet,
      isSplit: true,
      isDoubled: false,
      status: isSplitAces || evaluateHand([c2, draw2], true).total === 21 ? 'stood' : 'active',
    };

    const splitHands = [hand1, hand2];

    if (hand1.status === 'active') {
      setShoe(workingShoe);
      setPlayerHands(splitHands);
      setCredits(nextCredits);
      setActiveHandIndex(0);
    } else if (hand2.status === 'active') {
      setShoe(workingShoe);
      setPlayerHands(splitHands);
      setCredits(nextCredits);
      setActiveHandIndex(1);
    } else {
      settleAllHands(splitHands, dealerCards, workingShoe, nextCredits, nextCoachState);
    }
  };

  const handleRuleChange = (nextDecks: DeckCount, nextDealerRule: DealerRule, nextPayout: BlackjackPayout) => {
    setDecks(nextDecks);
    setDealerRule(nextDealerRule);
    setPayout(nextPayout);
    if (nextDecks !== decks) {
      setShoe([]);
    }
  };

  const handleResetCredits = () => {
    setCredits(STARTING_CREDITS);
    setDecisionsTotal(0);
    setDecisionsOptimal(0);
    setHistory([]);
    setLastFeedback(null);
    setPhase('idle');
    setDealerCards([]);
    setPlayerHands([]);
    setShoe([]);
  };

  const handleRunMonteCarlo = () => {
    const result = runComparativeMonteCarlo(rules, 1000, betAmount);
    setSimResult(result);
  };

  const getExportText = () => {
    const lines: string[] = [
      `=== ${t('exportTitle')} ===`,
      `${t('rulesSummaryLine', { decks, rule: dealerRule, payout })}`,
      `${t('creditsLabel')}: ${credits}`,
    ];

    if (simResult) {
      lines.push('');
      lines.push(`--- ${t('simHeading')} (${simResult.handsPerStrategy}) ---`);
      lines.push(
        `${t('simStrategyBasic')}: ${t('simColWinRate')} ${simResult.basic.winRatePct}% | ${t('simColPushRate')} ${simResult.basic.pushRatePct}% | ${t('simColBustRate')} ${simResult.basic.bustRatePct}% | ${t('simColNet')} ${simResult.basic.netCredits >= 0 ? '+' : ''}${simResult.basic.netCredits} | ${t('simColObsEdge')} ${simResult.basic.observedEdgePct}%`,
      );
      lines.push(
        `${t('simStrategyMimic')}: ${t('simColWinRate')} ${simResult.mimicDealer.winRatePct}% | ${t('simColPushRate')} ${simResult.mimicDealer.pushRatePct}% | ${t('simColBustRate')} ${simResult.mimicDealer.bustRatePct}% | ${t('simColNet')} ${simResult.mimicDealer.netCredits >= 0 ? '+' : ''}${simResult.mimicDealer.netCredits} | ${t('simColObsEdge')} ${simResult.mimicDealer.observedEdgePct}%`,
      );
    }

    if (history.length > 0) {
      lines.push('');
      lines.push(`--- ${t('historyHeading')} (${history.length}) ---`);
      for (const h of history) {
        const deltaStr = h.netDelta >= 0 ? `+${h.netDelta}` : `${h.netDelta}`;
        lines.push(
          `#${h.handNumber} | ${h.playerCards} vs ${h.dealerCards} | ${outcomeLabel(h.outcome)} (${deltaStr}) | ${t('creditsLabel')}: ${h.creditsAfter}`,
        );
      }
    }

    return lines.join('\n');
  };

  const getExportCsv = () => {
    const header = [
      t('csvColHand'),
      t('csvColPlayer'),
      t('csvColDealer'),
      t('csvColBet'),
      t('csvColOutcome'),
      t('csvColDelta'),
      t('csvColCredits'),
      t('csvColCoach'),
    ]
      .map(csvCell)
      .join(',');

    const rows = history.map((h) =>
      [
        String(h.handNumber),
        h.playerCards,
        h.dealerCards,
        String(h.bet),
        outcomeLabel(h.outcome),
        String(h.netDelta),
        String(h.creditsAfter),
        h.coachStatus === 'optimal'
          ? t('coachTagOptimal')
          : h.coachStatus === 'deviated'
            ? t('coachTagDeviated')
            : '-',
      ]
        .map(csvCell)
        .join(','),
    );

    if (rows.length === 0 && simResult) {
      const simHeader = [
        t('simColStrategy'),
        t('simColHands'),
        t('simColWinRate'),
        t('simColPushRate'),
        t('simColBustRate'),
        t('simColNet'),
        t('simColObsEdge'),
        t('simColTheoEdge'),
      ]
        .map(csvCell)
        .join(',');
      const simRows = [simResult.basic, simResult.mimicDealer].map((s) =>
        [
          s.strategy === 'basic' ? t('simStrategyBasic') : t('simStrategyMimic'),
          String(s.handsPlayed),
          `${s.winRatePct}%`,
          `${s.pushRatePct}%`,
          `${s.bustRatePct}%`,
          String(s.netCredits),
          `${s.observedEdgePct}%`,
          `${s.theoreticalEdgePct}%`,
        ]
          .map(csvCell)
          .join(','),
      );
      return [simHeader, ...simRows].join('\n');
    }

    return [header, ...rows].join('\n');
  };

  const accuracyPct =
    decisionsTotal > 0 ? Math.round((decisionsOptimal / decisionsTotal) * 100) : null;

  const dealerVisibleEval =
    dealerCards.length === 0
      ? null
      : phase === 'player'
        ? evaluateHand([dealerCards[0]])
        : evaluateHand(dealerCards);

  const hasExportableData = history.length > 0 || simResult !== null;

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      {/* Educational non-gambling notice banner */}
      <div className="mb-5 rounded-lg border border-primary-100 bg-primary-50/70 px-3.5 py-2.5 text-xs sm:text-sm text-primary-900 flex flex-wrap items-center justify-between gap-2">
        <span dir="auto" className="font-medium break-words">
          {t('educationalBanner')}
        </span>
        <span dir="ltr" className="font-mono text-xs text-primary-700 font-semibold">
          {decks}D · {dealerRule} · {payout} · {t('houseEdgeShort', { edge: edgeBreakdown.houseEdgePct.toFixed(2) })}
        </span>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 min-w-0">
        {/* Left column: Table rules, coach mode, practice bankroll & actions */}
        <div className="lg:w-2/5 min-w-0 space-y-5">
          <OptionToggle
            label={t('decksLabel')}
            value={String(decks)}
            onChange={(val) => handleRuleChange(Number(val) as DeckCount, dealerRule, payout)}
            options={[
              { value: '1', label: t('deckOption', { count: 1 }) },
              { value: '2', label: t('deckOption', { count: 2 }) },
              { value: '6', label: t('deckOption', { count: 6 }) },
              { value: '8', label: t('deckOption', { count: 8 }) },
            ]}
          />

          <OptionToggle
            label={t('dealerRuleLabel')}
            value={dealerRule}
            onChange={(val) => handleRuleChange(decks, val as DealerRule, payout)}
            options={[
              { value: 'S17', label: t('dealerRuleS17') },
              { value: 'H17', label: t('dealerRuleH17') },
            ]}
          />

          <OptionToggle
            label={t('payoutLabel')}
            value={payout}
            onChange={(val) => handleRuleChange(decks, dealerRule, val as BlackjackPayout)}
            options={[
              { value: '3:2', label: t('payout32') },
              { value: '6:5', label: t('payout65') },
            ]}
          />

          <OptionToggle
            label={t('betSizeLabel')}
            value={String(betAmount)}
            onChange={(val) => setBetAmount(Number(val))}
            options={[
              { value: '10', label: '10' },
              { value: '25', label: '25' },
              { value: '50', label: '50' },
              { value: '100', label: '100' },
            ]}
          />

          {/* Coach Mode toggle */}
          <label className="flex items-start gap-2.5 rounded-lg border border-neutral-200 bg-neutral-50 p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={coachMode}
              onChange={(e) => setCoachMode(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
            />
            <span className="min-w-0">
              <span dir="auto" className="block text-sm font-medium text-neutral-900 break-words">
                {t('coachToggleLabel')}
              </span>
              <span dir="auto" className="block text-xs text-neutral-600 mt-0.5 break-words">
                {t('coachToggleHint')}
              </span>
            </span>
          </label>

          {/* Practice Credits summary */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="auto" className="text-xs font-medium text-neutral-600">
                {t('creditsLabel')}
              </span>
              <span dir="ltr" className="text-xl font-bold tabular-nums text-neutral-900">
                {credits.toLocaleString()}
              </span>
            </div>
            {accuracyPct !== null && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600 border-t border-neutral-200 pt-2">
                <span dir="auto">{t('coachAccuracyLabel')}</span>
                <span dir="ltr" className="font-mono font-semibold text-primary-700">
                  {accuracyPct}% ({decisionsOptimal}/{decisionsTotal})
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={handleResetCredits}
              className="w-full btn btn-secondary text-xs py-1.5"
            >
              {t('resetCreditsButton')}
            </button>
          </div>

          {/* Primary buttons */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleDeal}
              disabled={phase === 'player'}
              className="w-full btn btn-primary disabled:opacity-50"
            >
              {phase === 'idle' ? t('dealButton') : t('dealNextButton')}
            </button>
            <button
              type="button"
              onClick={handleRunMonteCarlo}
              className="w-full btn btn-secondary"
            >
              {t('runSimulationButton')}
            </button>
          </div>
        </div>

        {/* Right column: Interactive table, coach advice, Monte Carlo results & log */}
        <div className="lg:w-3/5 min-w-0 space-y-5" aria-live="polite">
          {/* Header & export toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {t('tableHeading')}
            </h2>
            {hasExportableData && (
              <ResultToolbar
                getText={getExportText}
                getCsv={getExportCsv}
                fileName="blackjack_simulator_log"
                labels={{
                  copy: t('copyAll'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          {/* Interactive Table Surface */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 sm:p-5 space-y-5 min-w-0">
            {/* Shoe meter */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600 border-b border-neutral-200 pb-2.5">
              <span dir="auto">{t('shoeRemainingLabel')}</span>
              <span dir="ltr" className="font-mono font-semibold text-neutral-800">
                {remainingCardsCount} / {totalShoeCards}
              </span>
            </div>

            {phase === 'idle' ? (
              <div className="py-8 text-center space-y-3">
                <div className="flex justify-center gap-2" aria-hidden="true">
                  <PlayingCardTile hidden hiddenLabel={t('hiddenCardAria')} />
                  <PlayingCardTile hidden hiddenLabel={t('hiddenCardAria')} />
                </div>
                <p dir="auto" className="text-sm text-neutral-600 max-w-md mx-auto break-words">
                  {t('emptyTablePrompt')}
                </p>
              </div>
            ) : (
              <>
                {/* Dealer Hand */}
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
                      {t('dealerHandLabel')}
                    </span>
                    {dealerVisibleEval && (
                      <span
                        dir="ltr"
                        className="inline-flex items-center rounded-full bg-neutral-200 px-2.5 py-0.5 text-xs font-mono font-semibold text-neutral-800"
                      >
                        {phase === 'player'
                          ? `${dealerVisibleEval.total} + ?`
                          : dealerVisibleEval.isBust
                            ? `${dealerVisibleEval.total} (${t('outcomeBust')})`
                            : dealerVisibleEval.isBlackjack
                              ? '21 (BJ)'
                              : `${dealerVisibleEval.total}`}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {dealerCards.map((card, idx) => (
                      <PlayingCardTile
                        key={card.id}
                        card={card}
                        hidden={phase === 'player' && idx === 1}
                        hiddenLabel={t('hiddenCardAria')}
                      />
                    ))}
                  </div>
                </div>

                {/* Player Hand(s) */}
                <div className="space-y-3 min-w-0 pt-2 border-t border-neutral-200">
                  {playerHands.map((hand, idx) => {
                    const handEval = evaluateHand(hand.cards, hand.isSplit);
                    const isCurrent = phase === 'player' && idx === activeHandIndex;
                    return (
                      <div
                        key={hand.id}
                        className={`rounded-lg p-3 space-y-2 border transition-colors ${
                          isCurrent
                            ? 'border-primary-400 bg-white shadow-sm'
                            : 'border-neutral-200 bg-white/70'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-700">
                            {playerHands.length > 1
                              ? t('playerSplitHandLabel', { index: idx + 1 })
                              : t('playerHandLabel')}
                          </span>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              dir="ltr"
                              className="inline-flex items-center rounded-full bg-neutral-100 border border-neutral-200 px-2 py-0.5 text-xs font-mono font-semibold text-neutral-800"
                            >
                              {handEval.isSoft && !handEval.isBlackjack && !handEval.isBust
                                ? `${t('softPrefix')} ${handEval.total}`
                                : `${handEval.total}`}
                            </span>
                            <span
                              dir="ltr"
                              className="inline-flex items-center rounded-full bg-primary-50 px-2 py-0.5 text-xs font-mono font-medium text-primary-700"
                            >
                              {t('betBadge', { amount: hand.bet })}
                            </span>
                            {hand.outcome && (
                              <span
                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                  hand.outcome === 'win' || hand.outcome === 'blackjack'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : hand.outcome === 'push'
                                      ? 'bg-neutral-200 text-neutral-800'
                                      : 'bg-red-100 text-red-800'
                                }`}
                              >
                                <span dir="auto">{outcomeLabel(hand.outcome)}</span>
                                {typeof hand.netDelta === 'number' && (
                                  <span dir="ltr" className="ms-1 font-mono">
                                    ({hand.netDelta >= 0 ? `+${hand.netDelta}` : hand.netDelta})
                                  </span>
                                )}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {hand.cards.map((card) => (
                            <PlayingCardTile
                              key={card.id}
                              card={card}
                              hiddenLabel={t('hiddenCardAria')}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Action controls */}
                {phase === 'player' ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleHit}
                      className="btn btn-primary py-2 text-sm"
                    >
                      {t('actionHit')}
                    </button>
                    <button
                      type="button"
                      onClick={handleStand}
                      className="btn btn-secondary py-2 text-sm"
                    >
                      {t('actionStand')}
                    </button>
                    <button
                      type="button"
                      onClick={handleDouble}
                      disabled={!canDoubleActive}
                      className="btn btn-secondary py-2 text-sm disabled:opacity-40"
                    >
                      {t('actionDouble')}
                    </button>
                    <button
                      type="button"
                      onClick={handleSplit}
                      disabled={!canSplitActive}
                      className="btn btn-secondary py-2 text-sm disabled:opacity-40"
                    >
                      {t('actionSplit')}
                    </button>
                  </div>
                ) : (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={handleDeal}
                      className="w-full btn btn-primary py-2.5 text-sm"
                    >
                      {t('dealNextButton')}
                    </button>
                  </div>
                )}
              </>
            )}

            {/* Live Basic Strategy Coach Panel */}
            {coachMode && liveCoach && (
              <div className="rounded-lg border border-primary-200 bg-primary-50/70 p-3.5 space-y-2 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span dir="auto" className="text-xs font-semibold text-primary-900">
                    {t('coachHintHeading')}
                  </span>
                  <span className="inline-flex items-center rounded-md bg-primary-700 px-2.5 py-0.5 text-xs font-bold text-white">
                    {actionLabel(liveCoach.rec.action)}
                  </span>
                </div>
                <p dir="auto" className="text-xs text-primary-900/90 leading-relaxed break-words">
                  {t('coachHintDetail', {
                    category: categoryLabel(liveCoach.rec.category),
                    total: liveCoach.rec.playerTotal,
                    dealer: dealerUpcard ? formatCardShort(dealerUpcard) : '',
                    action: actionLabel(liveCoach.rec.action),
                  })}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-primary-800 border-t border-primary-200/80 pt-2">
                  <span dir="auto">{t('bustProbabilityLabel')}</span>
                  <span dir="ltr" className="font-mono font-semibold">
                    {liveCoach.bustProb.probabilityPct.toFixed(1)}% ({liveCoach.bustProb.bustCount}/{liveCoach.bustProb.totalCards})
                  </span>
                </div>
              </div>
            )}

            {/* Last Decision Feedback */}
            {coachMode && lastFeedback && (
              <div
                className={`rounded-lg border px-3.5 py-2.5 text-xs min-w-0 ${
                  lastFeedback.isOptimal
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-amber-200 bg-amber-50 text-amber-900'
                }`}
              >
                <span dir="auto" className="font-semibold">
                  {lastFeedback.isOptimal ? t('coachFeedbackOptimal') : t('coachFeedbackDeviated')}
                </span>{' '}
                <span dir="auto" className="break-words">
                  {t('coachFeedbackSummary', {
                    chosen: actionLabel(lastFeedback.chosen),
                    recommended: actionLabel(lastFeedback.recommended),
                    total: lastFeedback.playerTotal,
                    dealer: lastFeedback.dealerUp,
                  })}
                </span>
              </div>
            )}
          </div>

          {/* 1,000-Hand Monte Carlo Comparative Panel */}
          {simResult && (
            <div className="rounded-xl border border-neutral-200 bg-white p-4 space-y-3 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
                  {t('simHeading')}
                </h3>
                <span dir="ltr" className="text-xs font-mono text-neutral-500">
                  {simResult.handsPerStrategy.toLocaleString()} × 2 · {simResult.rules.decks}D {simResult.rules.dealerRule} {simResult.rules.payout}
                </span>
              </div>
              <p dir="auto" className="text-xs text-neutral-600 leading-relaxed break-words">
                {t('simSubtitle')}
              </p>

              <div className="overflow-x-auto rounded-lg border border-neutral-200">
                <table className="w-full text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200 bg-neutral-50">
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('simColStrategy')}
                      </th>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('simColWinRate')}
                      </th>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('simColPushRate')}
                      </th>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('simColBustRate')}
                      </th>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('simColNet')}
                      </th>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('simColObsEdge')}
                      </th>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('simColTheoEdge')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {[simResult.basic, simResult.mimicDealer].map((row) => (
                      <tr key={row.strategy} className={row.strategy === 'basic' ? 'bg-primary-50/40' : undefined}>
                        <td dir="auto" className="px-2.5 py-2 font-medium text-neutral-900 whitespace-nowrap">
                          {row.strategy === 'basic' ? t('simStrategyBasic') : t('simStrategyMimic')}
                        </td>
                        <td className="px-2.5 py-2 font-mono tabular-nums whitespace-nowrap">
                          <span dir="ltr">{row.winRatePct.toFixed(1)}%</span>
                        </td>
                        <td className="px-2.5 py-2 font-mono tabular-nums whitespace-nowrap">
                          <span dir="ltr">{row.pushRatePct.toFixed(1)}%</span>
                        </td>
                        <td className="px-2.5 py-2 font-mono tabular-nums whitespace-nowrap">
                          <span dir="ltr">{row.bustRatePct.toFixed(1)}%</span>
                        </td>
                        <td
                          className={`px-2.5 py-2 font-mono font-semibold tabular-nums whitespace-nowrap ${
                            row.netCredits >= 0 ? 'text-emerald-700' : 'text-red-700'
                          }`}
                        >
                          <span dir="ltr">
                            {row.netCredits >= 0 ? `+${row.netCredits}` : row.netCredits}
                          </span>
                        </td>
                        <td className="px-2.5 py-2 font-mono tabular-nums whitespace-nowrap">
                          <span dir="ltr">{row.observedEdgePct.toFixed(2)}%</span>
                        </td>
                        <td className="px-2.5 py-2 font-mono text-neutral-600 tabular-nums whitespace-nowrap">
                          <span dir="ltr">{row.theoreticalEdgePct.toFixed(2)}%</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Recent Hands Log */}
          {history.length > 0 && (
            <div className="rounded-xl border border-neutral-200 bg-white p-4 space-y-2.5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                  {t('historyHeading')}
                </h3>
                <span dir="ltr" className="text-xs font-mono text-neutral-500">
                  {history.length}
                </span>
              </div>
              <div className="overflow-x-auto rounded-lg border border-neutral-200">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-neutral-200 bg-neutral-50">
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        #
                      </th>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('csvColPlayer')}
                      </th>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('csvColDealer')}
                      </th>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('csvColOutcome')}
                      </th>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('csvColDelta')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {history.slice(0, 8).map((entry) => (
                      <tr key={entry.handNumber}>
                        <td className="px-2.5 py-1.5 font-mono text-neutral-500 whitespace-nowrap">
                          <span dir="ltr">#{entry.handNumber}</span>
                        </td>
                        <td className="px-2.5 py-1.5 font-mono text-neutral-900 whitespace-nowrap">
                          <span dir="ltr">{entry.playerCards}</span>
                        </td>
                        <td className="px-2.5 py-1.5 font-mono text-neutral-700 whitespace-nowrap">
                          <span dir="ltr">{entry.dealerCards}</span>
                        </td>
                        <td dir="auto" className="px-2.5 py-1.5 font-medium text-neutral-800 whitespace-nowrap">
                          {outcomeLabel(entry.outcome)}
                        </td>
                        <td
                          className={`px-2.5 py-1.5 font-mono font-semibold whitespace-nowrap ${
                            entry.netDelta > 0
                              ? 'text-emerald-700'
                              : entry.netDelta < 0
                                ? 'text-red-700'
                                : 'text-neutral-600'
                          }`}
                        >
                          <span dir="ltr">
                            {entry.netDelta > 0 ? `+${entry.netDelta}` : entry.netDelta}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
