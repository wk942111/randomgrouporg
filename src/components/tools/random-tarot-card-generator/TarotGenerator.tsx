'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { buildCardTexts, cardKey } from './cardText';
import { FULL_DECK, cardsOf, drawCards, type DrawnCard } from './deck';
import { TarotBack } from './TarotFace';
import { TarotCardView, prefersReducedMotion } from './TarotCardView';

/** 三张牌的牌阵有固定的位置名称；single 和 custom 没有 */
const SPREADS = ['single', 'time', 'situation', 'mind', 'custom'] as const;
type Spread = (typeof SPREADS)[number];
type DeckChoice = 'all' | 'major';

interface Draw {
  id: number;
  spread: Spread;
  cards: DrawnCard[];
  animated: boolean;
}

const MAX_COUNT = 10;
const FLIP_MS = 600;
const STAGGER_MS = 180;

/** 结果网格：单张居中放大，三张并排，其余两列；手机上都是左牌右文 */
function layoutOf(count: number) {
  if (count === 1) {
    return {
      list: 'grid max-w-xl mx-auto',
      item: 'flex-col sm:flex-row items-center text-center sm:text-start',
      card: 'w-40 sm:w-44',
    };
  }
  if (count === 3) {
    return {
      list: 'grid gap-5 sm:grid-cols-3',
      item: 'sm:flex-col sm:items-center sm:text-center',
      card: 'w-24 sm:w-32',
    };
  }
  return { list: 'grid gap-5 sm:grid-cols-2', item: '', card: 'w-20' };
}

export function TarotGenerator() {
  const t = useTranslations('tools.tarotCard.ui');
  const spreadId = useId();
  const texts = useMemo(() => buildCardTexts(t), [t]);

  const [spread, setSpread] = useState<Spread>('single');
  const [customCount, setCustomCount] = useState(5);
  const [deck, setDeck] = useState<DeckChoice>('all');
  const [allowReversed, setAllowReversed] = useState(true);
  const [draw, setDraw] = useState<Draw | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const timerRef = useRef<number>();

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handleDraw = () => {
    if (isDrawing) return;
    const count = spread === 'single' ? 1 : spread === 'custom' ? customCount : 3;
    const cards = drawCards(deck === 'major' ? cardsOf('major') : FULL_DECK, count, allowReversed);
    const animated = !prefersReducedMotion();
    setDraw((previous) => ({ id: (previous?.id ?? 0) + 1, spread, cards, animated }));
    if (!animated) return;
    setIsDrawing(true);
    timerRef.current = window.setTimeout(() => setIsDrawing(false), STAGGER_MS * (count - 1) + FLIP_MS);
  };

  /** 某个牌阵里第 index 张牌的位置名；单张没有位置名 */
  const positionOf = (kind: Spread, index: number): string => {
    if (kind === 'single') return '';
    if (kind === 'custom') return t('cardNumber', { number: index + 1 });
    return (t.raw(`positions.${kind}`) as string[])[index];
  };

  const cardLabel = ({ card, reversed }: DrawnCard) =>
    t('cardWithOrientation', {
      card: texts[cardKey(card)].name,
      orientation: t(reversed ? 'reversed' : 'upright'),
    });

  const getText = () =>
    (draw?.cards ?? [])
      .map((drawn, index) => {
        const text = texts[cardKey(drawn.card)];
        const position = positionOf(draw!.spread, index);
        const label = cardLabel(drawn);
        return [
          position ? t('positionLine', { position, card: label }) : label,
          text.keywords,
          drawn.reversed ? text.reversed : text.upright,
        ].join('\n');
      })
      .join('\n\n');

  const layout = layoutOf(draw?.cards.length ?? 1);

  return (
    <div className="card p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置：抽牌按钮放在次要设置之前，保证首屏附近可见 */}
        <div className="lg:w-2/5 space-y-5 min-w-0">
          <div className="space-y-2">
            <label htmlFor={spreadId} className="block text-sm font-medium text-neutral-700">
              {t('spreadLabel')}
            </label>
            <select
              id={spreadId}
              value={spread}
              onChange={(event) => setSpread(event.target.value as Spread)}
              className="input-field bg-white"
            >
              {SPREADS.map((item) => (
                <option key={item} value={item}>
                  {t(`spreads.${item}`)}
                </option>
              ))}
            </select>
          </div>

          {spread === 'custom' && (
            <NumberStepper
              label={t('countLabel')}
              value={customCount}
              onChange={(next) => setCustomCount(Math.round(next))}
              min={1}
              max={MAX_COUNT}
            />
          )}

          <button
            type="button"
            onClick={handleDraw}
            aria-disabled={isDrawing}
            className={`btn btn-primary w-full ${isDrawing ? 'opacity-60 cursor-not-allowed' : ''}`}
          >
            {isDrawing ? t('drawing') : t('drawButton')}
          </button>

          <OptionToggle<DeckChoice>
            label={t('deckLabel')}
            value={deck}
            onChange={setDeck}
            options={[
              { value: 'all', label: t('decks.all') },
              { value: 'major', label: t('decks.major') },
            ]}
          />

          <label className="flex items-start gap-2 text-sm text-neutral-700 cursor-pointer">
            <input
              type="checkbox"
              checked={allowReversed}
              onChange={(event) => setAllowReversed(event.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300"
            />
            <span dir="auto">{t('reversedLabel')}</span>
          </label>

          <p dir="auto" className="text-sm text-neutral-500">
            {t('disclaimer')}
          </p>
        </div>

        {/* 结果 */}
        <div className="lg:w-3/5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-h-[2.5rem]">
            <h2 className="text-lg font-medium text-neutral-900">{t('resultTitle')}</h2>
            {draw && !isDrawing && (
              <ResultToolbar
                getText={getText}
                fileName="tarot_cards"
                labels={{ copy: t('copyButton'), copied: t('copied'), exportTxt: t('exportTxt') }}
              />
            )}
          </div>

          <div
            className="min-h-[420px] rounded-lg bg-neutral-50 p-4 sm:p-5 flex flex-col justify-center"
            aria-live="polite"
            aria-busy={isDrawing}
          >
            {draw ? (
              <ol key={draw.id} className={layout.list}>
                {draw.cards.map((drawn, index) => {
                  const text = texts[cardKey(drawn.card)];
                  const position = positionOf(draw.spread, index);
                  return (
                    <li key={cardKey(drawn.card)} className={`flex gap-4 min-w-0 ${layout.item}`}>
                      <TarotCardView
                        drawn={drawn}
                        label={cardLabel(drawn)}
                        className={`shrink-0 ${layout.card}`}
                        flip={draw.animated ? { delay: STAGGER_MS * index, duration: FLIP_MS } : undefined}
                      />
                      {/* 翻牌时文字先占位，避免提前露出结果和布局跳动 */}
                      <div className={`min-w-0 flex-1 space-y-1 ${isDrawing ? 'invisible' : ''}`}>
                        {position && (
                          <p dir="auto" className="text-sm font-medium text-primary-700">
                            {position}
                          </p>
                        )}
                        <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
                          {text.name}
                        </h3>
                        <p className="text-xs font-medium text-neutral-600">
                          <span aria-hidden="true">{drawn.reversed ? '↓ ' : '↑ '}</span>
                          {t(drawn.reversed ? 'reversed' : 'upright')}
                        </p>
                        <p dir="auto" className="text-sm text-neutral-500 break-words">
                          {text.keywords}
                        </p>
                        <p dir="auto" className="text-sm text-neutral-800 break-words">
                          {drawn.reversed ? text.reversed : text.upright}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <div className="flex flex-col items-center gap-5 text-center">
                <div className="relative w-28" aria-hidden="true">
                  <div className="absolute inset-0 -rotate-6 -translate-x-3">
                    <TarotBack />
                  </div>
                  <div className="absolute inset-0 rotate-6 translate-x-3">
                    <TarotBack />
                  </div>
                  <div className="relative aspect-[5/8]">
                    <TarotBack />
                  </div>
                </div>
                <p dir="auto" className="px-2 text-neutral-500">
                  {t('empty')}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
