'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { countHeads, flipMany, headsProbabilities } from './coinExperiment';
import { nextRotation, restRotation, type Side } from './coinUtils';

const TIMES = 3;
const BATCH_ROUNDS = 100;
const FLIP_MS = 600;
const PROBABILITIES = headsProbabilities(TIMES);

/** 8 种等可能的结果，顺序为 正正正、正正反 … 反反反 */
const OUTCOMES: Side[][] = Array.from({ length: 2 ** TIMES }, (_, index) =>
  Array.from({ length: TIMES }, (__, flip) => ((index >> (TIMES - 1 - flip)) & 1 ? 'tails' : 'heads'))
);

const EMPTY_COUNTS = OUTCOMES.map(() => 0);

const FACE_STYLE: Record<Side, string> = {
  heads: 'bg-gradient-to-br from-amber-200 via-amber-300 to-amber-500 border-amber-500 text-amber-900',
  tails: 'bg-gradient-to-br from-slate-100 via-slate-200 to-slate-400 border-slate-400 text-slate-700',
};

const SIDE_CHIP: Record<Side, string> = {
  heads: 'bg-amber-100 text-amber-900 border-amber-300',
  tails: 'bg-slate-100 text-slate-700 border-slate-300',
};

const HIDDEN_BACKFACE: CSSProperties = { backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' };

function outcomeIndex(sides: Side[]): number {
  return sides.reduce((index, side) => index * 2 + (side === 'tails' ? 1 : 0), 0);
}

/** 3 次页：三次抛掷依次落下，对照 8 种可能的结果，并累计多轮与理论概率比较 */
export function ThreeCoinFlips() {
  const t = useTranslations('tools.coinFlip.ui');
  const locale = useLocale();
  const [sides, setSides] = useState<Side[] | null>(null);
  /** 已经抛出的硬币数（包括正在翻转的一枚） */
  const [started, setStarted] = useState(0);
  /** 已经落下的硬币数 */
  const [landed, setLanded] = useState(0);
  const [rotations, setRotations] = useState<number[]>([0, 0, 0]);
  const [counts, setCounts] = useState<number[]>(EMPTY_COUNTS);
  const timerRef = useRef<number | null>(null);

  const stopTimer = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
  };

  useEffect(() => stopTimer, []);

  const percentFormat = useMemo(
    () => new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1, numberingSystem: 'latn' }),
    [locale]
  );

  const labels: Record<Side, string> = { heads: t('sides.heads'), tails: t('sides.tails') };
  const shortLabels: Record<Side, string> = { heads: t('short.heads'), tails: t('short.tails') };
  const isFlipping = sides !== null && landed < TIMES;
  const isDone = sides !== null && landed === TIMES;
  const currentIndex = sides && isDone ? outcomeIndex(sides) : -1;

  // 单个字符直接连写（如 HTH）；多字符缩写和会连字的阿拉伯字母用短横线分开
  const joiner = shortLabels.heads.length === 1 && shortLabels.tails.length === 1 && locale !== 'ar' ? '' : '-';
  const outcomeText = (outcome: Side[]) => outcome.map((side) => shortLabels[side]).join(joiner);

  const addRounds = (rounds: Side[][]) =>
    setCounts((current) => {
      const next = [...current];
      rounds.forEach((round) => {
        next[outcomeIndex(round)] += 1;
      });
      return next;
    });

  const handleFlip = () => {
    if (isFlipping) return;
    stopTimer();
    const result = flipMany(TIMES);
    setSides(result);

    if (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setRotations(result.map(restRotation));
      setStarted(TIMES);
      setLanded(TIMES);
      addRounds([result]);
      return;
    }

    setLanded(0);
    const step = (index: number) => {
      setStarted(index + 1);
      setRotations((current) =>
        current.map((rotation, coin) => (coin === index ? nextRotation(rotation, result[index], 2) : rotation))
      );
      timerRef.current = window.setTimeout(() => {
        setLanded(index + 1);
        if (index + 1 < TIMES) step(index + 1);
        else addRounds([result]);
      }, FLIP_MS);
    };
    step(0);
  };

  const handleBatch = () => addRounds(Array.from({ length: BATCH_ROUNDS }, () => flipMany(TIMES)));

  const handleReset = () => {
    stopTimer();
    setSides(null);
    setStarted(0);
    setLanded(0);
    setCounts(EMPTY_COUNTS);
  };

  const total = counts.reduce((sum, count) => sum + count, 0);
  const countWhere = (match: (heads: number) => boolean) =>
    counts.reduce((sum, count, index) => (match(countHeads(OUTCOMES[index])) ? sum + count : sum), 0);

  const rows = [
    ...PROBABILITIES.map((probability, heads) => ({
      key: String(heads),
      label: String(heads),
      outcomes: OUTCOMES.filter((outcome) => countHeads(outcome) === heads).map(outcomeText),
      fraction: `${probability * 8}/8`,
      probability,
      count: countWhere((value) => value === heads),
    })),
    {
      key: 'atLeastOne',
      label: t('threeTimes.atLeastOne'),
      outcomes: null,
      fraction: '7/8',
      probability: 7 / 8,
      count: countWhere((value) => value > 0),
    },
    {
      key: 'allSame',
      label: t('threeTimes.allSame'),
      outcomes: [OUTCOMES[0], OUTCOMES[7]].map(outcomeText),
      fraction: '2/8',
      probability: 2 / 8,
      count: countWhere((value) => value === 0 || value === TIMES),
    },
  ];

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div className="grid gap-8 lg:grid-cols-2">
        {/* 三次抛掷 */}
        <div className="min-w-0 space-y-4">
          <h2 className="text-lg font-medium text-neutral-900">{t('resultTitle')}</h2>
          <ol className="mx-auto grid max-w-sm grid-cols-3 gap-3">
            {[0, 1, 2].map((coin) => (
              <li key={coin} className="min-w-0 text-center">
                <div
                  aria-hidden="true"
                  className="relative mx-auto h-20 w-20 rounded-full border-2 border-dashed border-neutral-300 sm:h-24 sm:w-24"
                  style={{ perspective: '500px' }}
                >
                  {coin >= started && (
                    <span className="absolute inset-0 flex items-center justify-center text-2xl font-semibold text-neutral-300">
                      ?
                    </span>
                  )}
                  <div
                    className={`absolute -inset-0.5 ${coin < started ? 'opacity-100' : 'opacity-0'}`}
                    style={{
                      transformStyle: coin < started ? 'preserve-3d' : 'flat',
                      transform: `rotateX(${rotations[coin]}deg)`,
                      transition:
                        isFlipping && coin === started - 1
                          ? `transform ${FLIP_MS}ms cubic-bezier(0.25, 0.7, 0.3, 1)`
                          : 'none',
                    }}
                  >
                    {(['heads', 'tails'] as Side[]).map((side) => (
                      <div
                        key={side}
                        className={`absolute inset-0 flex select-none items-center justify-center rounded-full border-4 text-3xl font-bold leading-none shadow-inner ${FACE_STYLE[side]}`}
                        style={{ ...HIDDEN_BACKFACE, transform: `rotateX(${restRotation(side)}deg)` }}
                      >
                        {shortLabels[side]}
                      </div>
                    ))}
                  </div>
                </div>
                <p dir="auto" className="mt-2 truncate text-sm font-medium text-neutral-700">
                  {coin + 1}. {sides && coin < landed ? labels[sides[coin]] : '…'}
                </p>
              </li>
            ))}
          </ol>

          <div
            className="flex min-h-[88px] flex-col items-center justify-center rounded-lg bg-neutral-50 p-3 text-center"
            aria-live="polite"
            aria-busy={isFlipping}
          >
            {sides && isDone ? (
              <>
                <p dir="auto" className="text-xl font-bold text-neutral-900 sm:text-2xl">
                  {sides.map((side) => labels[side]).join(' – ')}
                </p>
                <p dir="auto" className="mt-1 text-sm text-neutral-600">
                  {labels.heads}: {countHeads(sides)} · {labels.tails}: {TIMES - countHeads(sides)}
                </p>
              </>
            ) : (
              <p dir="auto" className="text-neutral-500">
                {isFlipping ? t('flipping') : t('threeTimes.empty')}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleFlip}
            disabled={isFlipping}
            className="btn btn-primary w-full text-base disabled:opacity-70"
          >
            {t('threeTimes.flipButton')}
          </button>
        </div>

        {/* 8 种可能的结果 */}
        <div className="min-w-0 space-y-4">
          <h2 className="text-lg font-medium text-neutral-900">{t('threeTimes.outcomesTitle')}</h2>
          <ul className="grid grid-cols-2 gap-2">
            {OUTCOMES.map((outcome, index) => {
              const isCurrent = index === currentIndex;
              return (
                <li
                  key={index}
                  aria-current={isCurrent ? 'true' : undefined}
                  className={`flex min-w-0 flex-wrap items-center justify-between gap-1 rounded-lg border-2 px-2 py-2 sm:px-3 ${
                    isCurrent ? 'border-primary-600 bg-primary-50' : 'border-neutral-100 bg-white'
                  }`}
                >
                  <span className="sr-only">{outcome.map((side) => labels[side]).join(' – ')}</span>
                  <span aria-hidden="true" className="flex gap-1">
                    {outcome.map((side, flip) => (
                      <span
                        key={flip}
                        className={`flex h-6 w-6 items-center justify-center rounded-full border text-[11px] font-bold sm:h-7 sm:w-7 sm:text-xs ${SIDE_CHIP[side]}`}
                      >
                        {shortLabels[side]}
                      </span>
                    ))}
                  </span>
                  <span dir="ltr" className="text-sm font-medium tabular-nums text-neutral-600">
                    ×{counts[index]}
                  </span>
                </li>
              );
            })}
          </ul>
          <p dir="auto" className="text-sm text-neutral-500">{t('threeTimes.outcomesHint')}</p>
        </div>
      </div>

      {/* 理论概率与多轮累计结果 */}
      <div className="mt-8 space-y-4 border-t border-neutral-100 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-medium text-neutral-900">{t('threeTimes.tableTitle')}</h2>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleBatch}
              disabled={isFlipping}
              className="btn btn-secondary px-4 py-2 text-sm disabled:opacity-70"
            >
              {t('threeTimes.batchButton', { count: BATCH_ROUNDS })}
            </button>
            <button type="button" onClick={handleReset} className="btn btn-secondary px-4 py-2 text-sm">
              {t('resetButton')}
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-neutral-600">
          <span dir="auto" className="font-medium text-neutral-900">{t('threeTimes.roundsTotal', { count: total })}</span>
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="h-2 w-5 rounded-full bg-primary-500" />
            {t('experiment.actual')}
          </span>
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="h-4 w-0.5 bg-neutral-800" />
            {t('experiment.theory')}
          </span>
        </div>
        <table className="w-full table-fixed text-start text-sm">
          <thead>
            <tr className="border-b border-neutral-200 text-neutral-500">
              <th scope="col" className="w-[32%] py-2 pe-2 text-start font-medium break-words sm:w-1/4">
                {t('threeTimes.colHeads')}
              </th>
              <th scope="col" className="hidden w-1/4 py-2 pe-2 text-start font-medium sm:table-cell">
                {t('threeTimes.colOutcomes')}
              </th>
              <th scope="col" className="w-[26%] py-2 pe-2 text-start font-medium break-words sm:w-1/5">
                {t('experiment.theory')}
              </th>
              <th scope="col" className="py-2 text-start font-medium break-words">
                {t('experiment.actual')}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const share = total ? row.count / total : 0;
              return (
                <tr key={row.key} className="border-b border-neutral-100 align-top">
                  <th scope="row" dir="auto" className="py-3 pe-2 text-start font-medium text-neutral-900 break-words">
                    {row.label}
                  </th>
                  <td className="hidden py-3 pe-2 text-neutral-600 sm:table-cell">
                    {row.outcomes ? (
                      <span className="flex flex-wrap gap-x-3">
                        {row.outcomes.map((outcome) => (
                          <span key={outcome} className="whitespace-nowrap">{outcome}</span>
                        ))}
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="py-3 pe-2 tabular-nums text-neutral-900">
                    <span dir="ltr" className="block font-semibold">{row.fraction}</span>
                    <span className="block text-neutral-500">{percentFormat.format(row.probability)}</span>
                  </td>
                  <td className="py-3 tabular-nums text-neutral-900">
                    <span className="flex flex-wrap gap-x-2">
                      <span className="font-semibold">{total ? percentFormat.format(share) : '—'}</span>
                      {total > 0 && <span dir="ltr" className="text-neutral-500">{row.count}/{total}</span>}
                    </span>
                    <span aria-hidden="true" className="relative mt-2 block h-2 rounded-full bg-neutral-100">
                      <span
                        className="absolute inset-y-0 start-0 rounded-full bg-primary-500"
                        style={{ width: `${share * 100}%` }}
                      />
                      <span
                        className="absolute -inset-y-1 w-0.5 bg-neutral-800"
                        style={{ insetInlineStart: `${row.probability * 100}%` }}
                      />
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
