'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { CardBack, CardChip, PlayingCard, SuitIcon, suitColor } from './PlayingCard';
import {
  MAX_DECKS,
  MAX_DRAW,
  MIN_DECKS,
  SUITS,
  buildDeck,
  createPile,
  dealCards,
  deckSize,
  drawWithReplacement,
  type Card,
  type DeckSettings,
  type Suit,
} from './deckUtils';

type DrawMode = 'without' | 'with';

interface Draw {
  /** 第几次抽牌，从 1 开始 */
  number: number;
  cards: Card[];
  animated: boolean;
}

const DEFAULT_DECK: DeckSettings = { decks: 1, jokers: false, suits: [...SUITS] };
const FLIP_MS = 500;
const MAX_STAGGER_MS = 120;
const TOTAL_STAGGER_MS = 1000;
/** 放回模式可以无限抽，记录只保留最近的牌；不放回时最多 8×54=432 张，不会触发 */
const MAX_HISTORY_CARDS = 500;

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/** 相邻两张牌开始翻面的间隔，牌多时缩短，避免等待太久 */
const staggerOf = (count: number) => Math.min(MAX_STAGGER_MS, TOTAL_STAGGER_MS / count);

function trimHistory(draws: Draw[]): Draw[] {
  let total = 0;
  return draws.filter((draw) => (total += draw.cards.length) <= MAX_HISTORY_CARDS);
}

/** 牌越多尺寸越小；手机上一行可放 3–4 张 */
function cardSizeClass(count: number): string {
  if (count === 1) return 'w-40 sm:w-44';
  if (count <= 3) return 'w-[4.75rem] sm:w-32';
  if (count <= 10) return 'w-[4.75rem] sm:w-24';
  return 'w-[3.75rem] sm:w-16';
}

export function CardGenerator() {
  const t = useTranslations('tools.cardGenerator.ui');

  const [deck, setDeck] = useState<DeckSettings>(DEFAULT_DECK);
  const [mode, setMode] = useState<DrawMode>('without');
  const [count, setCount] = useState(1);
  // 洗好的牌堆；null 表示还没洗过（首次抽牌时再洗，避免服务端渲染时产生随机结果）
  const [pile, setPile] = useState<Card[] | null>(null);
  // 抽牌记录，最新的在最前
  const [draws, setDraws] = useState<Draw[]>([]);
  const [totalDrawn, setTotalDrawn] = useState(0);
  const [isDrawing, setIsDrawing] = useState(false);
  const timerRef = useRef<number>();

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const total = deckSize(deck);
  const remaining = mode === 'with' ? total : pile?.length ?? total;
  const isDeckEmpty = remaining === 0;
  const maxCount = mode === 'with' ? MAX_DRAW : Math.max(1, Math.min(MAX_DRAW, remaining));
  const drawCount = Math.min(count, maxCount);
  const current: Draw | undefined = draws[0];
  // 翻牌动画期间，记录里先不显示本次的牌
  const history = isDrawing ? draws.slice(1) : draws;

  /** 所有牌放回牌堆重新洗牌，并清空记录 */
  const reshuffle = (nextDeck: DeckSettings = deck) => {
    setPile(createPile(nextDeck));
    setDraws([]);
    setTotalDrawn(0);
  };

  const updateDeck = (patch: Partial<DeckSettings>) => {
    const next = { ...deck, ...patch };
    setDeck(next);
    reshuffle(next);
  };

  const toggleSuit = (suit: Suit) => {
    const suits = SUITS.filter((item) => (item === suit) !== deck.suits.includes(item));
    if (suits.length > 0) updateDeck({ suits });
  };

  const handleDraw = () => {
    if (isDrawing || isDeckEmpty) return;
    let cards: Card[];
    if (mode === 'with') {
      cards = drawWithReplacement(buildDeck(deck), drawCount);
    } else {
      const dealt = dealCards(pile ?? createPile(deck), drawCount);
      cards = dealt.cards;
      setPile(dealt.rest);
    }

    const animated = !prefersReducedMotion();
    setDraws((previous) => trimHistory([{ number: (previous[0]?.number ?? 0) + 1, cards, animated }, ...previous]));
    setTotalDrawn((previous) => previous + cards.length);
    if (!animated) return;
    setIsDrawing(true);
    timerRef.current = window.setTimeout(
      () => setIsDrawing(false),
      staggerOf(cards.length) * (cards.length - 1) + FLIP_MS
    );
  };

  const cardName = (card: Card): string =>
    card.kind === 'joker'
      ? t(`jokers.${card.color}`)
      : t('cardName', { suit: t(`suitsInName.${card.suit}`), rank: t(`ranks.${card.rank}`) });

  const deckStatus =
    mode === 'with' ? t('fullDeck', { total }) : t('cardsLeft', { remaining, total });

  const getText = () =>
    [
      ...[...history]
        .reverse()
        .map((draw) =>
          t('historyLine', { number: draw.number, cards: draw.cards.map(cardName).join(t('separator')) })
        ),
      '',
      deckStatus,
    ].join('\n');

  const historyCards = history.reduce((sum, draw) => sum + draw.cards.length, 0);
  const shownTotal = isDrawing ? totalDrawn - (current?.cards.length ?? 0) : totalDrawn;

  return (
    <div className="card p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置：翻牌期间整体禁用 */}
        <fieldset disabled={isDrawing} className="lg:w-2/5 space-y-6 min-w-0">
          <NumberStepper
            label={t('countLabel')}
            value={drawCount}
            onChange={(next) => setCount(Math.round(next))}
            min={1}
            max={maxCount}
            hint={t('countHint', { max: maxCount })}
          />

          <div className="space-y-2">
            <OptionToggle<DrawMode>
              label={t('modeLabel')}
              value={mode}
              onChange={(next) => {
                if (next === mode) return;
                setMode(next);
                reshuffle();
              }}
              options={[
                { value: 'without', label: t('modes.without') },
                { value: 'with', label: t('modes.with') },
              ]}
            />
            <p className="text-sm text-neutral-500">{t(`modeHints.${mode}`)}</p>
          </div>

          <NumberStepper
            label={t('decksLabel')}
            value={deck.decks}
            onChange={(next) => {
              const decks = Math.round(next);
              if (decks !== deck.decks) updateDeck({ decks });
            }}
            min={MIN_DECKS}
            max={MAX_DECKS}
            hint={t('decksHint', { max: MAX_DECKS })}
          />

          <div className="space-y-2">
            <p id="card-suits-label" className="text-sm font-medium text-neutral-700">
              {t('suitsLabel')}
            </p>
            <div role="group" aria-labelledby="card-suits-label" className="flex flex-wrap gap-2">
              {SUITS.map((suit) => {
                const isActive = deck.suits.includes(suit);
                return (
                  <button
                    key={suit}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => toggleSuit(suit)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-primary-50 border-primary-300 text-neutral-900'
                        : 'bg-white border-neutral-200 text-neutral-500 hover:border-primary-300'
                    }`}
                  >
                    <span className={isActive ? '' : 'opacity-40'} style={{ color: suitColor(suit) }}>
                      <SuitIcon suit={suit} />
                    </span>
                    {t(`suits.${suit}`)}
                  </button>
                );
              })}
            </div>
            <p className="text-sm text-neutral-500">{t('suitsHint')}</p>
          </div>

          <label className="flex items-start gap-2 text-sm text-neutral-700 cursor-pointer">
            <input
              type="checkbox"
              checked={deck.jokers}
              onChange={(event) => updateDeck({ jokers: event.target.checked })}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300"
            />
            {t('jokersLabel')}
          </label>

          <div className="space-y-3">
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleDraw}
                disabled={isDeckEmpty}
                className="btn btn-primary flex-1 sm:flex-none disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isDrawing ? t('drawing') : t('drawButton')}
              </button>
              <button
                type="button"
                onClick={() => reshuffle()}
                className={`btn flex-1 sm:flex-none ${
                  isDeckEmpty && !isDrawing
                    ? 'btn-primary'
                    : 'btn-secondary border border-neutral-200 text-neutral-700 hover:border-primary-300'
                }`}
              >
                {t('reshuffleButton')}
              </button>
            </div>
            <p className="text-sm text-neutral-500">{t('settingsHint')}</p>
          </div>
        </fieldset>

        {/* 结果 */}
        <div className="lg:w-3/5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">{t('resultTitle')}</h2>
            <span className="text-sm font-medium text-neutral-600 tabular-nums">{deckStatus}</span>
          </div>
          {mode === 'without' && (
            <div className="h-1.5 rounded-full bg-neutral-100 overflow-hidden" aria-hidden="true">
              <div className="h-full rounded-full bg-primary-500" style={{ width: `${(remaining / total) * 100}%` }} />
            </div>
          )}

          <div
            className="min-h-[320px] rounded-lg bg-neutral-50 p-3 sm:p-4 flex flex-col items-center justify-center gap-4 text-center"
            aria-live="polite"
            aria-busy={isDrawing}
          >
            {current ? (
              <>
                <div key={current.number} className="flex flex-wrap justify-center gap-2">
                  {current.cards.map((card, index) => (
                    <PlayingCard
                      key={index}
                      card={card}
                      label={cardName(card)}
                      className={cardSizeClass(current.cards.length)}
                      flip={
                        current.animated
                          ? { delay: staggerOf(current.cards.length) * index, duration: FLIP_MS }
                          : undefined
                      }
                    />
                  ))}
                </div>
                {/* 预留高度，避免翻牌结束时跳动；单张时牌名已由牌面的可访问名称读出 */}
                <p
                  className={`min-h-[1.75rem] text-lg font-semibold text-neutral-900 break-words ${isDrawing ? 'invisible' : ''}`}
                  aria-hidden={current.cards.length === 1}
                >
                  {current.cards.length === 1
                    ? cardName(current.cards[0])
                    : t('drawnSummary', { count: current.cards.length })}
                </p>
                {isDeckEmpty && !isDrawing && (
                  <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                    {t('deckEmpty')}
                  </p>
                )}
              </>
            ) : (
              <>
                <div className="relative w-28 sm:w-32 mr-3 mb-3" aria-hidden="true">
                  <div className="absolute inset-0 translate-x-3 translate-y-3">
                    <CardBack />
                  </div>
                  <div className="absolute inset-0 translate-x-1.5 translate-y-1.5">
                    <CardBack />
                  </div>
                  <div className="relative aspect-[5/7]">
                    <CardBack />
                  </div>
                </div>
                <p className="px-2 text-neutral-500">{pile ? t('shuffled') : t('empty')}</p>
              </>
            )}
          </div>

          {/* 已抽记录 */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-medium text-neutral-900">
                {t('historyTitle')}
                {history.length > 0 && (
                  <span className="ms-2 text-sm font-normal text-neutral-500 tabular-nums">
                    {t('historyTotal', { count: shownTotal })}
                  </span>
                )}
              </h3>
              {history.length > 0 && (
                <ResultToolbar
                  getText={getText}
                  fileName="random_cards"
                  labels={{ copy: t('copyButton'), copied: t('copied'), exportTxt: t('exportTxt') }}
                />
              )}
            </div>
            {history.length > 0 ? (
              <>
                <ol
                  className="max-h-72 overflow-y-auto divide-y divide-neutral-100 rounded-lg border border-neutral-100"
                  tabIndex={0}
                  aria-label={t('historyTitle')}
                >
                  {history.map((draw) => (
                    <li key={draw.number} className="px-3 py-2 space-y-1.5">
                      <p className="text-xs text-neutral-500">{t('historyDraw', { number: draw.number })}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {draw.cards.map((card, index) => (
                          <CardChip key={index} card={card} label={cardName(card)} />
                        ))}
                      </div>
                    </li>
                  ))}
                </ol>
                {historyCards < shownTotal && (
                  <p className="text-sm text-neutral-500">{t('historyLimit', { max: MAX_HISTORY_CARDS })}</p>
                )}
              </>
            ) : (
              <p className="text-sm text-neutral-400">{t('historyEmpty')}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
