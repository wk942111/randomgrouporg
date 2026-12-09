'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import { countHeads, flipMany, headsProbabilities, longestRun, sumRange } from './coinExperiment';
import type { Side } from './coinUtils';
import { HeadsHistogram } from './HeadsHistogram';

const TIMES = 100;
const ROW_SIZE = 10;
const BATCH_SETS = 100;
/** 逐行显示结果：每 90ms 显示一行，共 10 行 */
const REVEAL_INTERVAL = 90;
const PROBABILITIES = headsProbabilities(TIMES);
const EMPTY_SETS = PROBABILITIES.map(() => 0);

const CELL_STYLE: Record<Side, string> = {
  heads: 'bg-amber-200 text-amber-900',
  tails: 'bg-slate-200 text-slate-700',
};

/** 100 次页：一次抛 100 次并按顺序显示，累计多组实验的正面次数分布 */
export function HundredCoinFlips() {
  const t = useTranslations('tools.coinFlip.ui');
  const locale = useLocale();
  const [sides, setSides] = useState<Side[]>([]);
  const [revealed, setRevealed] = useState(0);
  /** sets[k]：正面正好为 k 次的实验组数 */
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
        maximumFractionDigits: 2,
        numberingSystem: 'latn',
      }),
      averageFormat: new Intl.NumberFormat(locale, { maximumFractionDigits: 2, numberingSystem: 'latn' }),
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
      shown += ROW_SIZE;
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
  const sideCounts: Record<Side, number> = { heads, tails: shownSides.length - heads };
  const run = isDone ? longestRun(sides) : null;
  const runText = run ? t('streakValue', { count: run.length, side: labels[run.side] }) : '—';

  const setTotal = sumRange(sets, 0, TIMES);
  const average = setTotal ? sets.reduce((sum, count, k) => sum + count * k, 0) / setTotal : 0;
  const ranges = [
    { label: t('hundredTimes.rowExact'), from: 50, to: 50 },
    { label: t('hundredTimes.rowNear'), from: 45, to: 55 },
    { label: t('hundredTimes.rowWide'), from: 40, to: 60 },
  ];

  const getRows = () => [
    [t('hundredTimes.csvFlip'), t('hundredTimes.csvResult')],
    ...sides.map((side, index) => [String(index + 1), labels[side]]),
  ];
  // 复制内容用制表符分隔，粘贴到表格软件时自动分成两列
  const getText = () => getRows().map((row) => row.join('\t')).join('\n');
  const getCsv = () => getRows().map((row) => row.map(csvCell).join(',')).join('\n');

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div className="grid gap-8 lg:grid-cols-5">
        {/* 操作与本组统计 */}
        <div className="min-w-0 space-y-4 lg:col-span-2">
          <button
            type="button"
            onClick={handleFlip}
            disabled={isFlipping}
            className="btn btn-primary w-full text-base disabled:opacity-70"
          >
            {t('hundredTimes.flipButton')}
          </button>
          <h2 className="text-lg font-medium text-neutral-900">{t('resultTitle')}</h2>
          <div className="grid grid-cols-2 gap-3">
            {(['heads', 'tails'] as Side[]).map((side) => (
              <div key={side} className={`min-w-0 rounded-xl px-3 py-3 text-center ${CELL_STYLE[side]}`}>
                <p className="break-words text-sm font-medium">{labels[side]}</p>
                <p className="text-4xl font-bold tabular-nums">{sideCounts[side]}</p>
                <p className="text-sm tabular-nums">
                  {shownSides.length ? percentFormat.format(sideCounts[side] / shownSides.length) : '—'}
                </p>
              </div>
            ))}
          </div>
          <div className="min-h-[92px] rounded-xl border border-neutral-200 px-3 py-3 text-center">
            <p className="text-sm text-neutral-500">{t('longestStreak')}</p>
            <p dir="auto" className="text-2xl font-semibold text-neutral-900">{runText}</p>
            {run && (
              <p dir="auto" className="text-sm text-neutral-500">
                {t('hundredTimes.streakPosition', { from: run.start + 1, to: run.start + run.length })}
              </p>
            )}
          </div>
          <p dir="auto" className="text-sm text-neutral-500">
            {sides.length ? t('hundredTimes.gridHint') : t('hundredTimes.empty')}
          </p>
          {/* 读屏软件只朗读最终结果 */}
          <p className="sr-only" aria-live="polite">
            {isDone &&
              `${labels.heads}: ${sideCounts.heads}, ${labels.tails}: ${sideCounts.tails}, ${t('longestStreak')}: ${runText}`}
          </p>
        </div>

        {/* 10×10 结果网格 */}
        <div className="min-w-0 space-y-3 lg:col-span-3">
          <div className="flex min-h-[38px] flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">{t('hundredTimes.gridTitle')}</h2>
            {sides.length > 0 && (
              <ResultToolbar
                getText={getText}
                getCsv={getCsv}
                fileName="coin_flips_100"
                labels={{
                  copy: t('experiment.copyButton'),
                  copied: t('experiment.copied'),
                  exportTxt: t('experiment.exportTxt'),
                  exportCsv: t('experiment.exportCsv'),
                }}
              />
            )}
          </div>
          <table
            aria-label={t('hundredTimes.gridTitle')}
            className="mx-auto w-full max-w-lg table-fixed border-separate border-spacing-[3px]"
          >
            <tbody>
              {Array.from({ length: TIMES / ROW_SIZE }, (_, row) => (
                <tr key={row}>
                  <th
                    scope="row"
                    dir="ltr"
                    className="w-10 text-center text-[10px] font-normal tabular-nums text-neutral-500 sm:w-12 sm:text-xs"
                  >
                    {row * ROW_SIZE + 1}–{(row + 1) * ROW_SIZE}
                  </th>
                  {Array.from({ length: ROW_SIZE }, (__, column) => {
                    const index = row * ROW_SIZE + column;
                    const side = shownSides[index];
                    const inRun = run && index >= run.start && index < run.start + run.length;
                    return (
                      <td key={column} className="p-0">
                        <span
                          title={side ? `${index + 1}. ${labels[side]}` : undefined}
                          className={`flex aspect-square items-center justify-center rounded text-[10px] font-bold leading-none sm:text-sm ${
                            side ? CELL_STYLE[side] : 'bg-neutral-100'
                          } ${inRun ? 'ring-2 ring-primary-600' : ''}`}
                        >
                          {side ? shortLabels[side] : ''}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 多组实验的正面次数分布 */}
      <div className="mt-8 space-y-4 border-t border-neutral-100 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-medium text-neutral-900">{t('hundredTimes.distributionTitle')}</h2>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleBatch}
              disabled={isFlipping}
              className="btn btn-secondary px-4 py-2 text-sm disabled:opacity-70"
            >
              {t('hundredTimes.batchButton', { count: BATCH_SETS })}
            </button>
            <button type="button" onClick={handleReset} className="btn btn-secondary px-4 py-2 text-sm">
              {t('resetButton')}
            </button>
          </div>
        </div>
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-neutral-600">
              <span dir="auto" className="font-medium text-neutral-900">{t('hundredTimes.setsTotal', { count: setTotal })}</span>
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="h-3 w-3 bg-primary-500" />
                {t('experiment.actual')}
              </span>
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="h-0.5 w-5 bg-neutral-800" />
                {t('experiment.theory')}
              </span>
            </div>
            <HeadsHistogram
              sets={sets}
              probabilities={PROBABILITIES}
              label={t('hundredTimes.distributionTitle')}
              axisLabel={t('hundredTimes.axisLabel')}
              describeBar={(range, count) => t('hundredTimes.barTitle', { heads: range, count })}
            />
          </div>
          <div className="min-w-0 space-y-4">
            <table className="w-full table-fixed text-sm">
              <thead>
                <tr className="border-b border-neutral-200 text-neutral-500">
                  <th scope="col" className="w-2/5 py-2 pe-2 text-start font-medium break-words">
                    {t('hundredTimes.axisLabel')}
                  </th>
                  <th scope="col" className="py-2 pe-2 text-start font-medium break-words">{t('experiment.theory')}</th>
                  <th scope="col" className="py-2 text-start font-medium break-words">{t('experiment.actual')}</th>
                </tr>
              </thead>
              <tbody className="tabular-nums text-neutral-900">
                {ranges.map(({ label, from, to }) => (
                  <tr key={from} className="border-b border-neutral-100">
                    <th scope="row" dir="auto" className="py-2 pe-2 text-start font-medium break-words">{label}</th>
                    <td className="py-2 pe-2">{percentFormat.format(sumRange(PROBABILITIES, from, to))}</td>
                    <td className="py-2 font-semibold">
                      {setTotal ? percentFormat.format(sumRange(sets, from, to) / setTotal) : '—'}
                    </td>
                  </tr>
                ))}
                <tr className="border-b border-neutral-100">
                  <th scope="row" dir="auto" className="py-2 pe-2 text-start font-medium break-words">
                    {t('hundredTimes.average')}
                  </th>
                  <td className="py-2 pe-2">50</td>
                  <td className="py-2 font-semibold">{setTotal ? averageFormat.format(average) : '—'}</td>
                </tr>
              </tbody>
            </table>
            <p dir="auto" className="rounded-lg bg-neutral-50 px-4 py-3 text-sm text-neutral-600">
              {t('hundredTimes.note')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
