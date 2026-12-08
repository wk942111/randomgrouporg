'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { shuffleTiles, splitTiles } from './practiceText';

interface OrderPracticeProps {
  sentence: string;
}

const smallButtonClass = 'btn btn-secondary text-sm py-2 px-4 disabled:opacity-40';
const tileClass =
  'min-h-[44px] max-w-full rounded-lg border px-3 py-2 text-base font-medium break-words transition-colors sm:text-lg';

/**
 * 重排练习：点击打乱的词块排回原句。
 * 只在用户切到该模式后才渲染，所以可以直接在初始状态里洗牌；换句时由父组件用 key 重新挂载。
 */
export function OrderPractice({ sentence }: OrderPracticeProps) {
  const t = useTranslations('tools.sentenceGenerator.ui');
  const locale = useLocale();

  const [tiles] = useState(() => splitTiles(sentence, locale));
  const [bank] = useState(() => (tiles ? shuffleTiles(tiles) : []));
  const [placed, setPlaced] = useState<number[]>([]);
  const [isRevealed, setIsRevealed] = useState(false);

  if (!tiles) {
    return (
      <p dir="auto" className="text-neutral-600">
        {t('order.unavailable')}
      </p>
    );
  }

  // 按文字比较：句中相同的词可以互换
  const isRight = (id: number, position: number) => tiles[id] === tiles[position];
  const isFull = placed.length === tiles.length;
  const isSolved = isFull && placed.every(isRight);

  /** 保留开头排对的部分，再放上下一个正确的词 */
  const handleHint = () => {
    const firstWrong = placed.findIndex((id, position) => !isRight(id, position));
    const kept = firstWrong < 0 ? placed : placed.slice(0, firstWrong);
    const next = bank.find((id) => !kept.includes(id) && tiles[id] === tiles[kept.length]);
    if (next !== undefined) setPlaced([...kept, next]);
  };

  const message = isSolved
    ? isRevealed
      ? ''
      : t('order.correct')
    : isFull
      ? t('order.wrong')
      : '';

  return (
    <div className="space-y-4">
      <p dir="auto" className="text-sm text-neutral-600">
        {t('order.instruction')}
      </p>

      <div
        role="group"
        aria-label={t('order.answerLabel')}
        className={`flex min-h-[76px] flex-wrap content-start gap-2 rounded-xl border-2 p-3 ${
          isSolved ? 'border-green-500 bg-green-50' : 'border-dashed border-primary-300 bg-white'
        }`}
      >
        {placed.length === 0 && (
          <p dir="auto" className="m-auto text-center text-sm text-neutral-500">
            {t('order.empty')}
          </p>
        )}
        {placed.map((id, position) => (
          <button
            key={id}
            type="button"
            dir="auto"
            disabled={isSolved}
            onClick={() => setPlaced(placed.filter((item) => item !== id))}
            className={`${tileClass} ${
              isSolved
                ? 'border-green-300 bg-white text-green-800'
                : isFull && !isRight(id, position)
                  ? 'border-red-400 bg-red-50 text-red-700 underline decoration-2 underline-offset-4'
                  : 'border-primary-300 bg-primary-50 text-primary-800'
            }`}
          >
            {tiles[id]}
          </button>
        ))}
      </div>

      <p
        role="status"
        dir="auto"
        className={`min-h-[1.5rem] text-sm font-medium ${isSolved ? 'text-green-700' : 'text-red-700'}`}
      >
        {message}
      </p>

      {/* 用过的词块留在原位变灰，避免其余词块跳动 */}
      <div role="group" aria-label={t('order.bankLabel')} className="flex flex-wrap gap-2">
        {bank.map((id) => (
          <button
            key={id}
            type="button"
            dir="auto"
            disabled={placed.includes(id)}
            onClick={() => setPlaced([...placed, id])}
            className={`${tileClass} border-neutral-300 bg-white text-neutral-900 hover:border-primary-400 disabled:border-neutral-200 disabled:bg-neutral-100 disabled:text-neutral-300`}
          >
            {tiles[id]}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={handleHint} disabled={isSolved} className={smallButtonClass}>
          {t('order.hintButton')}
        </button>
        <button
          type="button"
          onClick={() => {
            setPlaced([]);
            setIsRevealed(false);
          }}
          disabled={placed.length === 0}
          className={smallButtonClass}
        >
          {t('order.clearButton')}
        </button>
        <button
          type="button"
          onClick={() => {
            setPlaced(tiles.map((_, index) => index));
            setIsRevealed(true);
          }}
          disabled={isSolved}
          className={smallButtonClass}
        >
          {t('order.answerButton')}
        </button>
      </div>

      <p dir="auto" className="text-sm text-neutral-500">
        {t('order.note')}
      </p>
    </div>
  );
}
