'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { cardKey } from '../random-tarot-card-generator/cardText';
import { FULL_DECK, drawCards, type DrawnCard } from '../random-tarot-card-generator/deck';
import { TarotBack } from '../random-tarot-card-generator/TarotFace';
import { TarotCardView, prefersReducedMotion } from '../random-tarot-card-generator/TarotCardView';
import { ANSWER_CLASS, answerOf, type Answer } from './answers';

interface YesNoTarotProps {
  /** 牌名与逆位含义由服务端从 tools.tarotCard 文案取出，避免维护两份翻译；键为 cardKey */
  cards: Record<string, { name: string; reversed: string }>;
}

/** idle 未洗牌 → shuffling 洗牌动画 → picking 等待选牌 → flipping 翻牌动画 → revealed 显示答案 */
type Phase = 'idle' | 'shuffling' | 'picking' | 'flipping' | 'revealed';

interface Reading {
  id: number;
  question: string;
  drawn: DrawnCard;
  answer: Answer;
}

const SPREAD_SIZE = 7;
const MAX_HISTORY = 10;
const MAX_QUESTION_LENGTH = 200;
const SHUFFLE_MS = 1000;
const FLIP_MS = 700;

export function YesNoTarot({ cards }: YesNoTarotProps) {
  const t = useTranslations('tools.yesNoTarot.ui');
  const questionId = useId();

  const [question, setQuestion] = useState('');
  const [allowReversed, setAllowReversed] = useState(true);
  const [phase, setPhase] = useState<Phase>('idle');
  // 洗牌后扣在桌上的牌，点哪张就翻哪张
  const [spread, setSpread] = useState<DrawnCard[]>([]);
  // 最近记录，最新的在最前；只保存在内存里，离开页面即清空
  const [readings, setReadings] = useState<Reading[]>([]);
  const [current, setCurrent] = useState<Reading | null>(null);
  const timerRef = useRef<number>();
  const nextIdRef = useRef(1);
  const mainButtonRef = useRef<HTMLButtonElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  // 洗牌动画：所有牌收拢到中间再散开
  useLayoutEffect(() => {
    const table = tableRef.current;
    if (phase !== 'shuffling' || !table) return;
    const box = table.getBoundingClientRect();
    const animations = Array.from(table.children).map((child, index) => {
      const rect = child.getBoundingClientRect();
      const x = box.left + box.width / 2 - (rect.left + rect.width / 2);
      const y = box.top + box.height / 2 - (rect.top + rect.height / 2);
      const gathered = `translate(${x}px, ${y}px) rotate(${(index - 3) * 5}deg)`;
      return child.animate?.(
        [
          { transform: gathered },
          { transform: `translate(${x + (index % 2 ? 40 : -40)}px, ${y}px) rotate(${(3 - index) * 5}deg)` },
          { transform: gathered },
          { transform: 'none' },
        ],
        { duration: SHUFFLE_MS, easing: 'ease-in-out' }
      );
    });
    return () => animations.forEach((animation) => animation?.cancel());
  }, [phase]);

  const isBusy = phase === 'shuffling' || phase === 'flipping';

  const handleShuffle = () => {
    if (isBusy) return;
    setSpread(drawCards(FULL_DECK, SPREAD_SIZE, allowReversed));
    setCurrent(null);
    if (prefersReducedMotion()) {
      setPhase('picking');
      return;
    }
    setPhase('shuffling');
    timerRef.current = window.setTimeout(() => setPhase('picking'), SHUFFLE_MS);
  };

  const handlePick = (drawn: DrawnCard) => {
    if (phase !== 'picking') return;
    const reading: Reading = {
      id: nextIdRef.current++,
      question: question.trim(),
      drawn,
      answer: answerOf(drawn.card, drawn.reversed),
    };
    const finish = () => {
      setPhase('revealed');
      setReadings((previous) => [reading, ...previous].slice(0, MAX_HISTORY));
    };
    setCurrent(reading);
    // 被点的牌按钮会从页面移除，把焦点交给“再问一次”，键盘用户不会丢失位置
    mainButtonRef.current?.focus({ preventScroll: true });
    if (prefersReducedMotion()) {
      finish();
      return;
    }
    setPhase('flipping');
    timerRef.current = window.setTimeout(finish, FLIP_MS);
  };

  const cardLabel = ({ card, reversed }: DrawnCard) =>
    t('cardWithOrientation', {
      card: cards[cardKey(card)].name,
      orientation: t(reversed ? 'reversed' : 'upright'),
    });

  const reasonOf = ({ card, reversed }: DrawnCard): string =>
    reversed ? cards[cardKey(card)].reversed : (t.raw(`reasons.${card.group}`) as string[])[card.index];

  return (
    <div className="card p-6 bg-white">
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="space-y-2">
          <label htmlFor={questionId} className="block text-sm font-medium text-neutral-700">
            {t('questionLabel')}
          </label>
          <input
            id={questionId}
            type="text"
            dir="auto"
            autoComplete="off"
            value={question}
            maxLength={MAX_QUESTION_LENGTH}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder={t('questionPlaceholder')}
            className="input-field"
          />
          <p dir="auto" className="text-sm text-neutral-500">
            {t('questionHint')}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-x-6 gap-y-3">
          <button
            ref={mainButtonRef}
            type="button"
            onClick={handleShuffle}
            aria-disabled={isBusy}
            className={`btn btn-primary shrink-0 ${isBusy ? 'opacity-60 cursor-not-allowed' : ''}`}
          >
            {phase === 'shuffling' ? t('shuffling') : current ? t('againButton') : t('shuffleButton')}
          </button>
          <label className="flex items-start gap-2 text-sm text-neutral-700 cursor-pointer">
            <input
              type="checkbox"
              checked={allowReversed}
              onChange={(event) => setAllowReversed(event.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300"
            />
            <span dir="auto">{t('reversedLabel')}</span>
          </label>
        </div>

        {/* 牌桌 */}
        <div
          className="min-h-[420px] sm:min-h-[360px] overflow-hidden rounded-lg bg-neutral-50 p-4 flex flex-col items-center justify-center gap-5"
          aria-live="polite"
          aria-busy={isBusy}
        >
          {current ? (
            <div key={current.id} className="flex flex-col sm:flex-row items-center gap-5 sm:gap-8 w-full max-w-2xl">
              <TarotCardView
                drawn={current.drawn}
                label={cardLabel(current.drawn)}
                className="w-32 sm:w-44 shrink-0"
                flip={phase === 'flipping' ? { delay: 0, duration: FLIP_MS } : undefined}
              />
              <div
                className={`min-w-0 w-full flex-1 space-y-3 text-center sm:text-start ${
                  phase === 'revealed' ? '' : 'invisible'
                }`}
              >
                {current.question && (
                  <p dir="auto" className="text-sm italic text-neutral-600 break-words">
                    {current.question}
                  </p>
                )}
                <p
                  className={`inline-block rounded-lg border px-5 py-2 text-3xl font-extrabold ${ANSWER_CLASS[current.answer]}`}
                >
                  {t(`answers.${current.answer}`)}
                </p>
                <h2 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
                  {cardLabel(current.drawn)}
                </h2>
                <p dir="auto" className="text-neutral-800 break-words">
                  {reasonOf(current.drawn)}
                </p>
                {current.drawn.reversed && (
                  <p dir="auto" className="text-sm text-neutral-500">
                    {t('reversedNote', { answer: t(`answers.${answerOf(current.drawn.card, false)}`) })}
                  </p>
                )}
              </div>
            </div>
          ) : phase === 'idle' ? (
            <>
              <div className="relative w-28" aria-hidden="true">
                <div className="absolute inset-0 translate-x-2 translate-y-2">
                  <TarotBack />
                </div>
                <div className="relative aspect-[5/8]">
                  <TarotBack />
                </div>
              </div>
              <p dir="auto" className="text-center text-neutral-500">
                {t('empty')}
              </p>
            </>
          ) : (
            <>
              <div ref={tableRef} className="flex flex-wrap justify-center gap-2 sm:gap-3">
                {spread.map((drawn, index) => (
                  <button
                    key={cardKey(drawn.card)}
                    type="button"
                    aria-label={t('faceDownCard', { number: index + 1 })}
                    aria-disabled={phase !== 'picking'}
                    onClick={() => handlePick(drawn)}
                    className="w-[3.75rem] sm:w-20 aspect-[5/8] rounded-lg hover:-translate-y-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
                  >
                    <TarotBack />
                  </button>
                ))}
              </div>
              <p dir="auto" className={`text-center font-medium text-neutral-800 ${phase === 'picking' ? '' : 'invisible'}`}>
                {t('pickHint')}
              </p>
            </>
          )}
        </div>

        <p dir="auto" className="text-sm text-neutral-500">
          {t('disclaimer')}
        </p>

        {/* 最近记录 */}
        {readings.length > 0 && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-medium text-neutral-900">{t('historyTitle')}</h3>
              <button
                type="button"
                onClick={() => {
                  setReadings([]);
                  // “清空”按钮随记录一起消失，焦点交给主按钮
                  mainButtonRef.current?.focus({ preventScroll: true });
                }}
                className="btn btn-secondary text-sm py-2 px-4"
              >
                {t('historyClear')}
              </button>
            </div>
            <ul className="divide-y divide-neutral-100 rounded-lg border border-neutral-100">
              {readings.map((reading) => (
                <li key={reading.id} className="flex items-start gap-3 px-3 py-2 text-sm">
                  <span
                    className={`shrink-0 rounded border px-2 py-0.5 font-semibold ${ANSWER_CLASS[reading.answer]}`}
                  >
                    {t(`answers.${reading.answer}`)}
                  </span>
                  <span className="min-w-0 break-words">
                    <span dir="auto" className="block text-neutral-800">
                      {cardLabel(reading.drawn)}
                    </span>
                    {reading.question && (
                      <span dir="auto" className="block text-neutral-500">
                        {reading.question}
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
