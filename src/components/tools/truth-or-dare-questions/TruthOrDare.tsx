'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NameListInput } from '../shared/NameListInput';
import { OptionToggle } from '../shared/OptionToggle';
import { parseLines, randomInt } from '@/utils/random';
import { copyText } from '@/utils/download';
import { CATEGORIES, drawFromDeck, remainingInDeck, type Category, type Deck, type QuestionType } from './deck';

type Rotation = 'order' | 'random';
type DrawMode = QuestionType | 'random';

interface CurrentQuestion {
  type: QuestionType;
  category: Category;
  index: number;
  player: string | null;
}

/** 玩家轮换状态：key 记录名单和轮换方式，变化后从头开始 */
interface TurnState {
  key: string;
  deck: Deck;
}

const ANIMATION_MS = 320;

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export function TruthOrDare() {
  const t = useTranslations('tools.truthOrDare.ui');
  const truths = t.raw('truths') as Record<Category, string[]>;
  const dares = t.raw('dares') as Record<Category, string[]>;

  const [category, setCategory] = useState<Category>('kids');
  const [decks, setDecks] = useState<Record<string, Deck>>({});
  const [current, setCurrent] = useState<CurrentQuestion | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showPlayers, setShowPlayers] = useState(false);
  const [playersText, setPlayersText] = useState('');
  const [rotation, setRotation] = useState<Rotation>('order');
  const [isAnimating, setIsAnimating] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [drawId, setDrawId] = useState(0);
  const [isCopied, setIsCopied] = useState(false);

  const turnRef = useRef<TurnState | null>(null);
  const timersRef = useRef<{ raf?: number; timeout?: number; copied?: number }>({});

  const players = parseLines(playersText);
  const listOf = (type: QuestionType, cat: Category) => (type === 'truth' ? truths[cat] : dares[cat]) ?? [];

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      if (timers.raf !== undefined) window.cancelAnimationFrame(timers.raf);
      window.clearTimeout(timers.timeout);
      window.clearTimeout(timers.copied);
    };
  }, []);

  /** 取下一位玩家：按顺序或随机轮换（随机时每轮每人一次） */
  const nextPlayer = (): string | null => {
    if (players.length === 0) return null;
    const key = `${rotation}|${players.join('\n')}`;
    let turn = turnRef.current;
    if (!turn || turn.key !== key) turn = { key, deck: { order: [], pos: 0 } };

    let deck: Deck;
    let index: number;
    if (rotation === 'order') {
      index = turn.deck.order.length === players.length ? turn.deck.pos % players.length : 0;
      deck = { order: players.map((_, i) => i), pos: index + 1 };
    } else {
      const drawn = drawFromDeck(turn.deck.order.length ? turn.deck : undefined, players.length);
      deck = drawn.deck;
      index = drawn.index;
    }
    turnRef.current = { key, deck };
    return players[index] ?? null;
  };

  const reveal = (next: CurrentQuestion) => {
    const timers = timersRef.current;
    if (timers.raf !== undefined) window.cancelAnimationFrame(timers.raf);
    window.clearTimeout(timers.timeout);

    setCurrent(next);
    setDrawId((id) => id + 1);
    setIsCopied(false);

    if (prefersReducedMotion()) {
      setIsVisible(true);
      setIsAnimating(false);
      return;
    }

    // 先以隐藏状态挂载新卡片，下一帧再切换为可见，触发过渡动画
    setIsVisible(false);
    setIsAnimating(true);
    timers.raf = window.requestAnimationFrame(() => {
      timers.raf = window.requestAnimationFrame(() => setIsVisible(true));
    });
    timers.timeout = window.setTimeout(() => setIsAnimating(false), ANIMATION_MS);
  };

  const handleDraw = (mode: DrawMode) => {
    if (isAnimating) return;
    const type: QuestionType = mode === 'random' ? (randomInt(2) === 0 ? 'truth' : 'dare') : mode;
    const list = listOf(type, category);
    if (list.length === 0) return;

    const deckKey = `${type}-${category}`;
    const { deck, index, reshuffled } = drawFromDeck(decks[deckKey], list.length);
    setDecks((currentDecks) => ({ ...currentDecks, [deckKey]: deck }));
    setNotice(
      reshuffled ? t(type === 'truth' ? 'truthsReshuffled' : 'daresReshuffled', { count: list.length }) : null
    );
    reveal({ type, category, index, player: nextPlayer() });
  };

  const handleCategoryChange = (next: Category) => {
    setCategory(next);
    setCurrent(null);
    setNotice(null);
    setIsCopied(false);
  };

  const handleReset = () => {
    setDecks({});
    setCurrent(null);
    setNotice(null);
    setIsCopied(false);
    turnRef.current = null;
  };

  const typeLabel = (type: QuestionType) => (type === 'truth' ? t('typeTruth') : t('typeDare'));
  const questionText = current ? listOf(current.type, current.category)[current.index] ?? '' : '';

  const handleCopy = async () => {
    if (!current) return;
    const lines = [`${typeLabel(current.type)}: ${questionText}`];
    if (current.player) lines.unshift(t('turnOf', { name: current.player }));
    const ok = await copyText(lines.join('\n'));
    setIsCopied(ok);
    window.clearTimeout(timersRef.current.copied);
    timersRef.current.copied = window.setTimeout(() => setIsCopied(false), 2000);
  };

  const truthsLeft = remainingInDeck(decks[`truth-${category}`], listOf('truth', category).length);
  const daresLeft = remainingInDeck(decks[`dare-${category}`], listOf('dare', category).length);

  const bigButton =
    'btn w-full min-w-0 py-4 px-2 text-base font-semibold disabled:opacity-70 disabled:cursor-not-allowed break-words';

  return (
    <div className="card p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置 */}
        <div className="lg:w-2/5 space-y-6 min-w-0">
          <OptionToggle
            label={t('categoryLabel')}
            value={category}
            onChange={handleCategoryChange}
            options={CATEGORIES.map((value) => ({ value, label: t(`categories.${value}`) }))}
          />
          <p className="text-sm text-neutral-500">{t(`categoryHints.${category}`)}</p>

          <div className="rounded-lg border border-neutral-200">
            <button
              type="button"
              onClick={() => setShowPlayers((open) => !open)}
              aria-expanded={showPlayers}
              aria-controls="truth-or-dare-players"
              className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium text-neutral-700 hover:text-neutral-900"
            >
              <span className="min-w-0 break-words">
                {t('playersToggle')}
                {players.length > 0 && (
                  <span className="ml-2 text-neutral-500 font-normal">
                    ({t('playerCount', { count: players.length })})
                  </span>
                )}
              </span>
              <span aria-hidden="true" className={`shrink-0 transition-transform ${showPlayers ? 'rotate-180' : ''}`}>
                ▾
              </span>
            </button>
            {showPlayers && (
              <div id="truth-or-dare-players" className="space-y-4 border-t border-neutral-200 px-4 py-4">
                <NameListInput
                  label={t('playersLabel')}
                  value={playersText}
                  onChange={setPlayersText}
                  placeholder={t('playersPlaceholder')}
                  countLabel={t('playerCount', { count: players.length })}
                  minHeightClass="min-h-[140px]"
                />
                <OptionToggle
                  label={t('rotationLabel')}
                  value={rotation}
                  onChange={setRotation}
                  options={[
                    { value: 'order', label: t('rotationOrder') },
                    { value: 'random', label: t('rotationRandom') },
                  ]}
                />
                <p className="text-sm text-neutral-500">{t('playersHint')}</p>
              </div>
            )}
          </div>

          <p className="text-sm text-neutral-500">{t('safetyNote')}</p>
        </div>

        {/* 结果 */}
        <div className="lg:w-3/5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
            <div className="flex flex-wrap gap-2">
              {current && (
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={isAnimating}
                  className="btn btn-secondary text-sm py-2 px-4"
                >
                  {isCopied ? t('copied') : t('copyButton')}
                </button>
              )}
              {(current || Object.keys(decks).length > 0) && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="btn btn-secondary text-sm py-2 px-4 hover:text-red-600"
                >
                  {t('resetButton')}
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => handleDraw('truth')}
              disabled={isAnimating}
              className={`${bigButton} btn-primary`}
            >
              {t('truthButton')}
            </button>
            <button
              type="button"
              onClick={() => handleDraw('dare')}
              disabled={isAnimating}
              className={`${bigButton} bg-neutral-800 text-white hover:bg-neutral-900`}
            >
              {t('dareButton')}
            </button>
            <button
              type="button"
              onClick={() => handleDraw('random')}
              disabled={isAnimating}
              className={`${bigButton} btn-secondary col-span-2 sm:col-span-1`}
            >
              {t('randomButton')}
            </button>
          </div>

          <div
            className="min-h-[260px] bg-neutral-50 rounded-lg p-4 flex items-center justify-center"
            aria-live="polite"
            aria-busy={isAnimating}
          >
            {current ? (
              <div
                key={drawId}
                className={`w-full max-w-lg bg-white rounded-xl shadow-sm p-6 sm:p-8 text-center transition duration-300 ease-out motion-reduce:transition-none ${
                  isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-3 scale-95'
                }`}
              >
                {current.player && (
                  <p className="mb-3 text-base font-medium text-neutral-700 break-words">
                    {t('turnOf', { name: current.player })}
                  </p>
                )}
                <p
                  className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${
                    current.type === 'truth' ? 'bg-primary-50 text-primary-700' : 'bg-neutral-800 text-white'
                  }`}
                >
                  {typeLabel(current.type)}
                  <span className="sr-only"> · {t(`categories.${current.category}`)}</span>
                </p>
                <p className="mt-4 text-xl sm:text-2xl font-semibold text-neutral-900 break-words">
                  {questionText}
                </p>
              </div>
            ) : (
              <p className="text-center text-neutral-400 px-4">{t('empty')}</p>
            )}
          </div>

          {notice && (
            <p role="status" className="rounded-lg bg-primary-50 border border-primary-100 px-4 py-3 text-sm text-primary-700">
              {notice}
            </p>
          )}

          <p className="text-sm text-neutral-500">{t('remaining', { truths: truthsLeft, dares: daresLeft })}</p>
        </div>
      </div>
    </div>
  );
}
