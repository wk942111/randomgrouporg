'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import { countHeads, flipMany, headsProbabilities, longestRun, sumRange } from './coinExperiment';
import type { Side } from './coinUtils';

const TIMES = 10;
const TOTAL_OUTCOMES = 2 ** TIMES; // 1024
const BATCH_SETS = 100;
/** 逐枚揭示间隔（ms） */
const REVEAL_INTERVAL = 55;
const PROBABILITIES = headsProbabilities(TIMES);
const COMBINATIONS = [1, 10, 45, 120, 210, 252, 210, 120, 45, 10, 1] as const;
const EMPTY_SETS = PROBABILITIES.map(() => 0);

const BADGE_STYLE: Record<Side, string> = {
  heads: 'bg-gradient-to-br from-amber-100 via-amber-200 to-amber-300 border-amber-400 text-amber-900',
  tails: 'bg-gradient-to-br from-slate-100 via-slate-200 to-slate-300 border-slate-400 text-slate-700',
};

const STAT_STYLE: Record<Side, string> = {
  heads: 'bg-amber-100/80 border-amber-200 text-amber-950',
  tails: 'bg-slate-100 border-slate-200 text-slate-800',
};

/** 10 次页：一次抛 10 枚硬币，2×5 徽章网格高亮最长连胜，支持 100 组模拟实验与二项分布对比 */
export function TenCoinFlips() {
  const t = useTranslations('tools.coinFlip.ui');
  const locale = useLocale();
  const [sides, setSides] = useState<Side[]>([]);
  const [revealed, setRevealed] = useState(0);
  /** sets[k]：单组 10 次抛掷中正面恰好为 k 次的累计组数（k = 0..10） */
  const [sets, setSets] = useState<number[]>(EMPTY_SETS);
  const timerRef = useRef<number | null>(null);

  const stopTimer = () => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = null;
  };

  useEffect(() => stopTimer, []);

  const { percentFormat, averageFormat } = useMemo(
    () => ({
      percentFormat: new Intl.NumberFormat(locale, {
        style: 'percent',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
        numberingSystem: 'latn',
      }),
      averageFormat: new Intl.NumberFormat(locale, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
        numberingSystem: 'latn',
      }),
    }),
    [locale]
  );

  const labels: Record<Side, string> = { heads: t('sides.heads'), tails: t('sides.tails') };
  const shortLabels: Record<Side, string> = { heads: t('short.heads'), tails: t('short.tails') };
  const isFlipping = sides.length > 0 && revealed < TIMES;
  const isDone = sides.length > 0 && revealed === TIMES;

  const addSets = (headsCounts: number[]) =>
    setSets((current) => {
      const next = [...current];
      headsCounts.forEach((heads) => {
        next[heads] += 1;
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
      setRevealed(TIMES);
      addSets([countHeads(result)]);
      return;
    }

    let shown = 0;
    setRevealed(0);
    timerRef.current = window.setInterval(() => {
      shown += 1;
      setRevealed(shown);
      if (shown >= TIMES) {
        stopTimer();
        addSets([countHeads(result)]);
      }
    }, REVEAL_INTERVAL);
  };

  const handleBatch = () =>
    addSets(Array.from({ length: BATCH_SETS }, () => countHeads(flipMany(TIMES))));

  const handleReset = () => {
    stopTimer();
    setSides([]);
    setRevealed(0);
    setSets(EMPTY_SETS);
  };

  const shownSides = sides.slice(0, revealed);
  const heads = countHeads(shownSides);
  const tails = shownSides.length - heads;
  const run = isDone ? longestRun(sides) : null;
  const runText = run ? t('streakValue', { count: run.length, side: labels[run.side] }) : '—';
  const roundProb = isDone ? PROBABILITIES[heads] : null;
  const roundWays = isDone ? COMBINATIONS[heads] : null;

  const setTotal = sumRange(sets, 0, TIMES);
  const average = setTotal ? sets.reduce((sum, count, k) => sum + count * k, 0) / setTotal : 0;
  const middleBandTheory = sumRange(PROBABILITIES, 4, 6);
  const middleBandActual = setTotal ? sumRange(sets, 4, 6) / setTotal : 0;
  const maxBarScale = Math.max(
    PROBABILITIES[5],
    setTotal ? Math.max(...sets.map((count) => count / setTotal)) : 0
  );

  const getRows = () => [
    [t('tenTimes.csvFlip'), t('tenTimes.csvResult')],
    ...sides.map((side, index) => [String(index + 1), labels[side]]),
  ];
  const getText = () => getRows().map((row) => row.join('\t')).join('\n');
  const getCsv = () => getRows().map((row) => row.map(csvCell).join(',')).join('\n');

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      {/* 顶部操作与导出 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleFlip}
          disabled={isFlipping}
          className="btn btn-primary w-full sm:w-auto sm:min-w-[200px] text-base disabled:opacity-70"
        >
          {isFlipping ? t('flipping') : t('tenTimes.flipButton')}
        </button>
        {isDone && (
          <ResultToolbar
            getText={getText}
            getCsv={getCsv}
            fileName="coin_flips_10"
            labels={{
              copy: t('experiment.copyButton'),
              copied: t('experiment.copied'),
              exportTxt: t('experiment.exportTxt'),
              exportCsv: t('experiment.exportCsv'),
            }}
          />
        )}
      </div>

      {/* 2×5 硬币徽章网格 */}
      <div className="mt-6 min-w-0 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 dir="auto" className="text-lg font-medium text-neutral-900">
            {t('tenTimes.gridTitle')}
          </h2>
          <span dir="auto" className="text-xs sm:text-sm text-neutral-500">
            {sides.length > 0 ? t('tenTimes.gridHint') : t('tenTimes.empty')}
          </span>
        </div>

        <ol
          aria-label={t('tenTimes.gridTitle')}
          className="grid grid-cols-5 gap-2 sm:gap-3"
        >
          {Array.from({ length: TIMES }, (_, index) => {
            const side = shownSides[index];
            const inRun = Boolean(run && index >= run.start && index < run.start + run.length);
            return (
              <li
                key={index}
                aria-current={inRun ? 'true' : undefined}
                className={`flex min-w-0 flex-col items-center rounded-xl border p-1.5 sm:p-3 transition-all ${
                  inRun
                    ? 'border-primary-500 bg-primary-50/70 ring-2 ring-primary-500/80'
                    : 'border-neutral-200 bg-neutral-50/60'
                }`}
              >
                <span
                  dir="ltr"
                  className="text-[10px] sm:text-xs font-medium tabular-nums text-neutral-500"
                >
                  #{index + 1}
                </span>
                <span
                  title={side ? `#${index + 1} ${labels[side]}` : undefined}
                  className={`mt-1 flex aspect-square w-full max-w-[52px] sm:max-w-[64px] items-center justify-center rounded-full border-2 text-sm sm:text-xl font-bold leading-none shadow-inner ${
                    side ? BADGE_STYLE[side] : 'border-dashed border-neutral-300 bg-white text-neutral-300'
                  }`}
                >
                  {side ? shortLabels[side] : '?'}
                </span>
                <span
                  dir="auto"
                  className="mt-1 hidden sm:block max-w-full truncate text-xs font-medium text-neutral-700"
                >
                  {side ? labels[side] : '…'}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      {/* 本轮 4 项实时统计 */}
      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className={`min-w-0 rounded-xl border px-3 py-3 text-center ${STAT_STYLE.heads}`}>
          <p dir="auto" className="text-xs sm:text-sm font-medium break-words">
            {labels.heads}
          </p>
          <p dir="ltr" className="mt-1 text-2xl sm:text-3xl font-bold tabular-nums">
            {heads}
          </p>
          <p dir="ltr" className="text-xs sm:text-sm tabular-nums opacity-80">
            {shownSides.length ? percentFormat.format(heads / shownSides.length) : '—'}
          </p>
        </div>

        <div className={`min-w-0 rounded-xl border px-3 py-3 text-center ${STAT_STYLE.tails}`}>
          <p dir="auto" className="text-xs sm:text-sm font-medium break-words">
            {labels.tails}
          </p>
          <p dir="ltr" className="mt-1 text-2xl sm:text-3xl font-bold tabular-nums">
            {tails}
          </p>
          <p dir="ltr" className="text-xs sm:text-sm tabular-nums opacity-80">
            {shownSides.length ? percentFormat.format(tails / shownSides.length) : '—'}
          </p>
        </div>

        <div className="min-w-0 rounded-xl border border-neutral-200 bg-white px-3 py-3 text-center">
          <p dir="auto" className="text-xs sm:text-sm font-medium text-neutral-500 break-words">
            {t('longestStreak')}
          </p>
          <p dir="auto" className="mt-1 text-lg sm:text-xl font-bold text-neutral-900 break-words">
            {runText}
          </p>
          <p dir="auto" className="text-xs text-neutral-500 break-words">
            {run
              ? t('tenTimes.streakPosition', { from: run.start + 1, to: run.start + run.length })
              : '—'}
          </p>
        </div>

        <div className="min-w-0 rounded-xl border border-primary-100 bg-primary-50/50 px-3 py-3 text-center">
          <p dir="auto" className="text-xs sm:text-sm font-medium text-primary-800 break-words">
            {t('tenTimes.roundOddsLabel')}
          </p>
          <p dir="ltr" className="mt-1 text-xl sm:text-2xl font-bold tabular-nums text-neutral-900">
            {roundProb !== null ? percentFormat.format(roundProb) : '—'}
          </p>
          <p dir="ltr" className="text-xs tabular-nums text-neutral-600">
            {roundWays !== null ? `${roundWays}/${TOTAL_OUTCOMES}` : '—'}
          </p>
        </div>
      </div>

      {/* 读屏播报本轮最终结果 */}
      <p className="sr-only" aria-live="polite">
        {isDone &&
          `${labels.heads}: ${heads}, ${labels.tails}: ${tails}, ${t('longestStreak')}: ${runText}`}
      </p>

      {/* 多组实验累计统计 vs 二项理论分布 */}
      <div className="mt-8 space-y-4 border-t border-neutral-100 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 dir="auto" className="text-lg font-medium text-neutral-900">
            {t('tenTimes.distributionTitle')}
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleBatch}
              disabled={isFlipping}
              className="btn btn-secondary px-4 py-2 text-sm disabled:opacity-70"
            >
              {t('tenTimes.batchButton', { count: BATCH_SETS })}
            </button>
            <button type="button" onClick={handleReset} className="btn btn-secondary px-4 py-2 text-sm">
              {t('resetButton')}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-neutral-600">
          <span dir="auto" className="font-medium text-neutral-900">
            {t('tenTimes.setsTotal', { count: setTotal })}
          </span>
          <span dir="auto">
            {t('tenTimes.averageLabel')}:{' '}
            <strong dir="ltr" className="tabular-nums text-neutral-900">
              {setTotal ? averageFormat.format(average) : '—'}
            </strong>{' '}
            <span dir="ltr" className="text-neutral-500">
              ({t('experiment.theory')}: 5.00)
            </span>
          </span>
          <span dir="auto">
            {t('tenTimes.middleBandLabel')}:{' '}
            <strong dir="ltr" className="tabular-nums text-neutral-900">
              {setTotal ? percentFormat.format(middleBandActual) : '—'}
            </strong>{' '}
            <span dir="ltr" className="text-neutral-500">
              ({percentFormat.format(middleBandTheory)})
            </span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs sm:text-sm text-neutral-600">
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="h-2.5 w-5 rounded-full bg-primary-500" />
            {t('experiment.actual')}
          </span>
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="h-4 w-0.5 bg-neutral-800" />
            {t('experiment.theory')}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[340px] text-sm">
            <thead>
              <tr className="border-b border-neutral-200 text-neutral-500">
                <th scope="col" className="py-2 pe-2 text-start font-medium whitespace-nowrap">
                  {t('tenTimes.colHeads')}
                </th>
                <th scope="col" className="hidden sm:table-cell py-2 pe-2 text-start font-medium whitespace-nowrap">
                  {t('tenTimes.colWays')}
                </th>
                <th scope="col" className="py-2 pe-2 text-start font-medium whitespace-nowrap">
                  {t('experiment.theory')}
                </th>
                <th scope="col" className="py-2 text-start font-medium whitespace-nowrap">
                  {t('experiment.actual')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 tabular-nums text-neutral-900">
              {PROBABILITIES.map((theory, k) => {
                const count = sets[k];
                const actualShare = setTotal ? count / setTotal : 0;
                const isCurrent = isDone && heads === k;
                const barWidth = maxBarScale > 0 ? Math.min(100, (actualShare / maxBarScale) * 100) : 0;
                const markerPos = maxBarScale > 0 ? Math.min(100, (theory / maxBarScale) * 100) : 0;

                return (
                  <tr key={k} className={isCurrent ? 'bg-primary-50/70' : undefined}>
                    <th scope="row" className="py-2 pe-2 text-start font-semibold whitespace-nowrap">
                      <span dir="ltr">{k}</span>
                    </th>
                    <td className="hidden sm:table-cell py-2 pe-2 text-neutral-600 whitespace-nowrap">
                      <span dir="ltr">
                        {COMBINATIONS[k]}/{TOTAL_OUTCOMES}
                      </span>
                    </td>
                    <td className="py-2 pe-2 text-neutral-700 whitespace-nowrap">
                      <span dir="ltr">{percentFormat.format(theory)}</span>
                    </td>
                    <td className="py-2 w-1/2">
                      <div className="flex flex-wrap items-center gap-x-2">
                        <span dir="ltr" className="font-semibold">
                          {setTotal ? percentFormat.format(actualShare) : '—'}
                        </span>
                        {setTotal > 0 && (
                          <span dir="ltr" className="text-xs text-neutral-500">
                            {count}/{setTotal}
                          </span>
                        )}
                      </div>
                      <span
                        aria-hidden="true"
                        className="relative mt-1.5 block h-2 rounded-full bg-neutral-100"
                      >
                        <span
                          className="absolute inset-y-0 start-0 rounded-full bg-primary-500 transition-[width] duration-200"
                          style={{ width: `${barWidth}%` }}
                        />
                        <span
                          className="absolute -inset-y-0.5 w-0.5 bg-neutral-800"
                          style={{ insetInlineStart: `${markerPos}%` }}
                        />
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p dir="auto" className="rounded-lg bg-neutral-50 px-4 py-3 text-sm text-neutral-600 break-words">
          {t('tenTimes.note')}
        </p>
      </div>
    </div>
  );
}
