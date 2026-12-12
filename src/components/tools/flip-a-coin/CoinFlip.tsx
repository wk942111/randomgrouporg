'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { randomInt } from '@/utils/random';
import {
  BEST_OF,
  EMPTY_STATS,
  applyStats,
  flipSide,
  nextRotation,
  playSeries,
  restRotation,
  type CoinMode,
  type CoinStats,
  type Side,
} from './coinUtils';

const MIN_COUNT = 1;
const MAX_COUNT = 100;
const HISTORY_SIZE = 10;
const FLIP_MS = 1300;
const SERIES_FLIP_MS = 900;
const SERIES_PAUSE_MS = 350;

type Outcome =
  | { kind: 'flip'; sides: Side[] }
  | { kind: 'series'; bestOf: number; sides: Side[]; winner: Side; score: string };

interface HistoryEntry {
  id: number;
  outcome: Outcome;
}

interface SeriesProgress {
  bestOf: number;
  sides: Side[];
  revealed: number;
}

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

const SIDE_CHIP: Record<Side, string> = {
  heads: 'bg-amber-100 text-amber-900 border-amber-300',
  tails: 'bg-slate-100 text-slate-700 border-slate-300',
};

const FACE_STYLE: Record<Side, string> = {
  heads: 'bg-gradient-to-br from-amber-200 via-amber-300 to-amber-500 border-amber-500 text-amber-900',
  tails: 'bg-gradient-to-br from-slate-100 via-slate-200 to-slate-400 border-slate-400 text-slate-700',
};

const HIDDEN_BACKFACE: CSSProperties = { backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' };

interface CoinProps {
  rotation: number;
  transition: string;
  large: boolean;
  shortLabels: Record<Side, string>;
  labels: Record<Side, string>;
}

/** 通用设计的 3D 硬币：正面在 0°，反面在 180°（绕 X 轴翻转） */
function Coin({ rotation, transition, large, shortLabels, labels }: CoinProps) {
  const face = (side: Side) => (
    <div
      className={`absolute inset-0 rounded-full border-4 shadow-inner flex flex-col items-center justify-center select-none ${FACE_STYLE[side]}`}
      style={{ ...HIDDEN_BACKFACE, transform: side === 'heads' ? 'rotateX(0deg)' : 'rotateX(180deg)' }}
    >
      <span className="absolute inset-[9%] rounded-full border-2 border-dashed border-current opacity-30" />
      <span className={large ? 'text-6xl font-bold leading-none' : 'text-xs sm:text-sm font-bold leading-none'}>
        {shortLabels[side]}
      </span>
      {large && labels[side] !== shortLabels[side] && (
        <span className="mt-2 text-sm font-semibold uppercase tracking-wider opacity-80">{labels[side]}</span>
      )}
    </div>
  );

  return (
    <div className="w-full h-full" style={{ perspective: large ? '900px' : '300px' }}>
      <div
        className="relative w-full h-full"
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${rotation}deg)`,
          transition,
          willChange: 'transform',
        }}
      >
        {face('heads')}
        {face('tails')}
      </div>
    </div>
  );
}

export interface CoinFlipProps {
  initialMode?: CoinMode;
  initialCount?: number;
}

export function CoinFlip({ initialMode = 'free', initialCount = 1 }: CoinFlipProps = {}) {
  const t = useTranslations('tools.coinFlip.ui');
  const locale = useLocale();

  const startCount = Math.min(MAX_COUNT, Math.max(MIN_COUNT, Math.round(initialCount)));
  const startCoinCount = initialMode === 'free' ? startCount : 1;

  const [mode, setMode] = useState<CoinMode>(initialMode);
  const [count, setCount] = useState(startCount);
  const [rotations, setRotations] = useState<number[]>(() =>
    Array.from({ length: startCoinCount }, () => 0)
  );
  const [isFlipping, setIsFlipping] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [series, setSeries] = useState<SeriesProgress | null>(null);
  const [stats, setStats] = useState<CoinStats>(EMPTY_STATS);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const rotationsRef = useRef<number[]>(Array.from({ length: startCoinCount }, () => 0));
  const timersRef = useRef<number[]>([]);
  const historyIdRef = useRef(0);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => clearTimers, []);

  const percentFormat = useMemo(
    () => new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 }),
    [locale]
  );

  const labels: Record<Side, string> = { heads: t('sides.heads'), tails: t('sides.tails') };
  const shortLabels: Record<Side, string> = { heads: t('short.heads'), tails: t('short.tails') };
  const coinCount = mode === 'free' ? count : 1;
  const bestOf = mode === 'free' ? 0 : BEST_OF[mode];

  const updateRotations = (next: number[]) => {
    rotationsRef.current = next;
    setRotations(next);
  };

  /** 硬币数量或模式变化时，重置硬币显示 */
  const resetCoins = (nextCount: number) => {
    clearTimers();
    setIsFlipping(false);
    setOutcome(null);
    setSeries(null);
    updateRotations(Array.from({ length: nextCount }, () => 0));
  };

  const complete = (result: Outcome) => {
    setIsFlipping(false);
    setSeries(null);
    setOutcome(result);
    setStats((current) => applyStats(current, result.sides));
    historyIdRef.current += 1;
    const entry = { id: historyIdRef.current, outcome: result };
    setHistory((current) => [entry, ...current].slice(0, HISTORY_SIZE));
  };

  const schedule = (callback: () => void, delay: number) => {
    timersRef.current.push(window.setTimeout(callback, delay));
  };

  const handleFlip = () => {
    if (isFlipping) return;
    clearTimers();
    const reduced = prefersReducedMotion();

    if (mode === 'free') {
      const sides = Array.from({ length: count }, flipSide);
      const rest = sides.map(restRotation);
      if (reduced) {
        updateRotations(rest);
        complete({ kind: 'flip', sides });
        return;
      }
      setOutcome(null);
      setIsFlipping(true);
      updateRotations(sides.map((side, index) => nextRotation(rotationsRef.current[index] ?? 0, side, 3 + randomInt(2))));
      // 动画结束后关闭过渡并把角度归一化（视觉上不变）
      schedule(() => {
        updateRotations(rest);
        complete({ kind: 'flip', sides });
      }, FLIP_MS);
      return;
    }

    const { sides, winner, score } = playSeries(bestOf);
    const result: Outcome = { kind: 'series', bestOf, sides, winner, score };
    if (reduced) {
      updateRotations([restRotation(sides[sides.length - 1])]);
      complete(result);
      return;
    }

    setOutcome(null);
    setIsFlipping(true);
    setSeries({ bestOf, sides, revealed: 0 });

    const step = (index: number) => {
      updateRotations([nextRotation(rotationsRef.current[0] ?? 0, sides[index], 3)]);
      schedule(() => {
        setSeries((current) => (current ? { ...current, revealed: index + 1 } : current));
        if (index + 1 < sides.length) {
          schedule(() => step(index + 1), SERIES_PAUSE_MS);
        } else {
          updateRotations([restRotation(sides[index])]);
          complete(result);
        }
      }, SERIES_FLIP_MS);
    };
    step(0);
  };

  const handleReset = () => {
    resetCoins(coinCount);
    setStats(EMPTY_STATS);
    setHistory([]);
  };

  const transition = isFlipping
    ? `transform ${mode === 'free' ? FLIP_MS : SERIES_FLIP_MS}ms cubic-bezier(0.25, 0.7, 0.3, 1)`
    : 'none';

  const flipLabel =
    mode !== 'free'
      ? t('startSeriesButton', { bestOf })
      : count > 1
        ? t('flipCoinsButton', { count })
        : t('flipButton');

  const total = stats.heads + stats.tails;
  const headsShare = total ? stats.heads / total : 0;
  const tailsShare = total ? stats.tails / total : 0;

  const countSides = (sides: Side[]) => {
    const heads = sides.filter((side) => side === 'heads').length;
    return { heads, tails: sides.length - heads };
  };

  const streakText = (streak: CoinStats['longest']) =>
    streak.side ? t('streakValue', { count: streak.length, side: labels[streak.side] }) : '—';

  const describeHistory = (entry: Outcome): string => {
    if (entry.kind === 'series') {
      return t('historySeries', { bestOf: entry.bestOf, winner: labels[entry.winner], score: entry.score });
    }
    if (entry.sides.length === 1) return labels[entry.sides[0]];
    return t('historyMulti', { count: entry.sides.length, ...countSides(entry.sides) });
  };

  const sideChips = (sides: Side[]) => (
    <ol className="flex flex-wrap justify-center gap-2">
      {sides.map((side, index) => (
        <li key={index} className={`rounded-full border px-3 py-1 text-sm font-medium ${SIDE_CHIP[side]}`}>
          {index + 1}. {labels[side]}
        </li>
      ))}
    </ol>
  );

  const renderResult = () => {
    if (series) {
      return (
        <div className="space-y-3">
          <p className="text-neutral-500">
            {t('seriesProgress', { current: Math.min(series.revealed + 1, series.sides.length), bestOf: series.bestOf })}
          </p>
          {series.revealed > 0 && sideChips(series.sides.slice(0, series.revealed))}
        </div>
      );
    }
    if (isFlipping) return <p className="text-xl text-neutral-500">{t('flipping')}</p>;
    if (!outcome) return <p className="text-neutral-400 px-2">{t('resultEmpty')}</p>;

    if (outcome.kind === 'series') {
      return (
        <div className="space-y-3">
          {sideChips(outcome.sides)}
          <p className="text-3xl sm:text-4xl font-bold text-neutral-900 break-words">
            {t('seriesWinner', { winner: labels[outcome.winner] })}
          </p>
          <p className="text-neutral-500">{t('seriesScore', { score: outcome.score })}</p>
        </div>
      );
    }

    if (outcome.sides.length === 1) {
      const side = outcome.sides[0];
      return (
        <p className={`inline-block rounded-2xl border-2 px-6 py-4 text-4xl sm:text-5xl font-bold break-words max-w-full ${SIDE_CHIP[side]}`}>
          {labels[side]}
        </p>
      );
    }

    const { heads, tails } = countSides(outcome.sides);
    return (
      <div className="w-full space-y-2">
        <p className="text-sm text-neutral-500">{t('multiSummary', { count: outcome.sides.length })}</p>
        <div className="grid grid-cols-2 gap-3">
          {(['heads', 'tails'] as Side[]).map((side) => (
            <div key={side} className={`rounded-xl border-2 px-3 py-3 ${SIDE_CHIP[side]}`}>
              <p className="text-sm font-medium break-words">{labels[side]}</p>
              <p className="text-4xl font-bold tabular-nums">{side === 'heads' ? heads : tails}</p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const gridClass =
    coinCount <= 4 ? 'grid-cols-2 max-w-[240px]' : coinCount <= 20 ? 'grid-cols-5 max-w-[340px]' : 'grid-cols-6 sm:grid-cols-10';

  return (
    <div className="card p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8 lg:items-center">
        {/* 硬币 */}
        <div className="lg:w-1/2 flex justify-center min-w-0">
          {coinCount === 1 ? (
            <button
              type="button"
              onClick={handleFlip}
              disabled={isFlipping}
              aria-label={t('coinLabel')}
              className="w-44 h-44 sm:w-52 sm:h-52 my-4 rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-300 disabled:cursor-wait"
            >
              <Coin
                rotation={rotations[0] ?? 0}
                transition={transition}
                large
                shortLabels={shortLabels}
                labels={labels}
              />
            </button>
          ) : (
            <div className={`grid w-full gap-2 ${gridClass}`} aria-hidden="true">
              {Array.from({ length: coinCount }, (_, index) => (
                <div key={index} className="aspect-square">
                  <Coin
                    rotation={rotations[index] ?? 0}
                    transition={transition}
                    large={false}
                    shortLabels={shortLabels}
                    labels={labels}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 结果与操作 */}
        <div className="lg:w-1/2 space-y-5 min-w-0">
          <h2 className="text-lg font-medium text-neutral-900">{t('resultTitle')}</h2>
          <div
            className="min-h-[140px] rounded-lg bg-neutral-50 p-4 flex items-center justify-center text-center"
            aria-live="polite"
            aria-busy={isFlipping}
          >
            {renderResult()}
          </div>
          <button
            type="button"
            onClick={handleFlip}
            disabled={isFlipping}
            className="btn btn-primary w-full text-base disabled:opacity-70"
          >
            {isFlipping ? t('flipping') : flipLabel}
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-8 border-t border-neutral-100 pt-6 lg:grid-cols-2">
        {/* 设置 */}
        <div className="space-y-6">
          <h3 className="text-base font-medium text-neutral-900">{t('settingsTitle')}</h3>
          <OptionToggle<CoinMode>
            label={t('modeLabel')}
            value={mode}
            onChange={(next) => {
              if (isFlipping || next === mode) return;
              setMode(next);
              resetCoins(next === 'free' ? count : 1);
            }}
            options={[
              { value: 'free', label: t('modeFree') },
              { value: 'bestOf3', label: t('modeBestOf3') },
              { value: 'bestOf5', label: t('modeBestOf5') },
            ]}
          />
          {mode === 'free' ? (
            <NumberStepper
              label={t('countLabel')}
              value={count}
              onChange={(next) => {
                if (isFlipping || next === count) return;
                setCount(next);
                resetCoins(next);
              }}
              min={MIN_COUNT}
              max={MAX_COUNT}
              hint={t('countHint', { max: MAX_COUNT })}
            />
          ) : (
            <p className="rounded-lg bg-primary-50 border border-primary-100 px-4 py-3 text-sm text-primary-800">
              {t('seriesHint', { bestOf, need: Math.ceil(bestOf / 2) })}
            </p>
          )}
        </div>

        {/* 统计与记录 */}
        <div className="space-y-6 min-w-0">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-medium text-neutral-900">{t('statsTitle')}</h3>
              <span className="text-sm text-neutral-500">{t('statsTotal', { count: total })}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {(['heads', 'tails'] as Side[]).map((side) => (
                <div key={side} className="rounded-lg border border-neutral-200 p-3 min-w-0">
                  <p className="text-sm text-neutral-500 break-words">{labels[side]}</p>
                  <p className="text-2xl font-semibold text-neutral-900 tabular-nums">
                    {stats[side]}{' '}
                    <span className="text-sm font-normal text-neutral-500">
                      {percentFormat.format(side === 'heads' ? headsShare : tailsShare)}
                    </span>
                  </p>
                </div>
              ))}
            </div>
            <div className="flex h-2 rounded-full bg-neutral-100 overflow-hidden" aria-hidden="true">
              <div className="h-full bg-amber-400" style={{ width: `${headsShare * 100}%` }} />
              <div className="h-full bg-slate-400" style={{ width: `${tailsShare * 100}%` }} />
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-neutral-500">{t('longestStreak')}</dt>
                <dd className="font-medium text-neutral-900">{streakText(stats.longest)}</dd>
              </div>
              <div>
                <dt className="text-neutral-500">{t('currentStreak')}</dt>
                <dd className="font-medium text-neutral-900">{streakText(stats.current)}</dd>
              </div>
            </dl>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-medium text-neutral-700">{t('historyTitle')}</h3>
            {history.length > 0 ? (
              <ol className="divide-y divide-neutral-100 rounded-lg border border-neutral-100">
                {history.map((entry) => (
                  <li key={entry.id} className="px-3 py-2 text-sm text-neutral-700 break-words">
                    {describeHistory(entry.outcome)}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-neutral-400">{t('historyEmpty', { max: HISTORY_SIZE })}</p>
            )}
          </div>

          <button
            type="button"
            onClick={handleReset}
            disabled={isFlipping || (total === 0 && !outcome)}
            className="btn btn-secondary border border-neutral-200 bg-white text-neutral-700 hover:text-red-600 hover:border-red-200 disabled:opacity-50"
          >
            {t('resetButton')}
          </button>
        </div>
      </div>
    </div>
  );
}
