'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { copyText } from '@/utils/download';
import { randomInt } from '@/utils/random';
import { DieFace, type DieSize, type DieTone } from './DieFace';
import { MAX_MODIFIER, MIN_MODIFIER, formatModifier, rollDie } from './diceUtils';

const HISTORY_SIZE = 10;
const BATCH_SIZE = 10;
const ROLL_DURATION_MS = 480;
const ROLL_TICK_MS = 60;
const ROTATIONS = ['rotate-6', '-rotate-6', 'rotate-12', '-rotate-12', 'rotate-3', '-rotate-3'];
const DICE_COUNTS = [1, 2, 3, 4, 5, 6] as const;
const FACES = [1, 2, 3, 4, 5, 6] as const;

type D6Count = (typeof DICE_COUNTS)[number];

interface D6Config {
  count: D6Count;
  modifier: number;
}

interface D6Result extends D6Config {
  id: number;
  rolls: number[];
  sum: number;
  total: number;
}

interface Preview {
  count: D6Count;
  values: number[];
  rotations: string[];
}

/** Precompute exact outcome counts for sums n..6n across 1d6 through 6d6 */
function buildD6ConvolutionTable(): Record<D6Count, number[]> {
  const table = {} as Record<D6Count, number[]>;
  let current = [1]; // offset 0
  for (let n = 1; n <= 6; n += 1) {
    const next = new Array<number>(current.length + 5).fill(0);
    for (let i = 0; i < current.length; i += 1) {
      for (let f = 0; f < 6; f += 1) {
        next[i + f] += current[i];
      }
    }
    table[n as D6Count] = next;
    current = next;
  }
  return table;
}

const D6_SUM_COUNTS = buildD6ConvolutionTable();

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/** Exact P(nd6 sum >= targetSum) expressed as percentage with 2 decimals */
function tailPercentAtLeast(count: D6Count, targetSum: number): string {
  const counts = D6_SUM_COUNTS[count];
  const totalOutcomes = Math.pow(6, count);
  const startIdx = Math.max(0, Math.min(counts.length - 1, targetSum - count));
  let fav = 0;
  for (let i = startIdx; i < counts.length; i += 1) {
    fav += counts[i];
  }
  return ((fav / totalOutcomes) * 100).toFixed(2);
}

function executeD6Roll(config: D6Config, id: number): D6Result {
  const rolls = Array.from({ length: config.count }, () => rollDie(6));
  const sum = rolls.reduce((acc, v) => acc + v, 0);
  return {
    ...config,
    id,
    rolls,
    sum,
    total: sum + config.modifier,
  };
}

function dieSizeFor(count: D6Count): DieSize {
  if (count === 1) return 'lg';
  if (count <= 4) return 'md';
  return 'sm';
}

function toneForFace(value: number): DieTone {
  if (value === 6) return 'critical';
  if (value === 1) return 'fumble';
  return 'normal';
}

/** d6 标准六面骰专属交互掷骰器：支持开箱即掷 1d6、即时切换 1–6 颗 d6 联动对比、Space 快捷键、批量连掷、单点 1–6 占比统计与连掷历史走势 */
export function D6Roller() {
  const t = useTranslations('tools.diceRoller.d6.ui');

  const [count, setCount] = useState<D6Count>(1);
  const [modifier, setModifier] = useState(0);
  const [result, setResult] = useState<D6Result | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [history, setHistory] = useState<D6Result[]>([]);
  const [faceCounts, setFaceCounts] = useState<number[]>([0, 0, 0, 0, 0, 0]);
  const [totalRolls, setTotalRolls] = useState(0);
  const [isCopied, setIsCopied] = useState(false);

  const timersRef = useRef<{ interval?: number; timeout?: number; copied?: number }>({});
  const rollIdRef = useRef(0);
  const isRolling = preview !== null;

  const stopTimers = useCallback(() => {
    window.clearInterval(timersRef.current.interval);
    window.clearTimeout(timersRef.current.timeout);
    timersRef.current.interval = undefined;
    timersRef.current.timeout = undefined;
  }, []);

  useEffect(
    () => () => {
      stopTimers();
      window.clearTimeout(timersRef.current.copied);
    },
    [stopTimers]
  );

  const recordRolls = useCallback((outcomes: D6Result[]) => {
    if (outcomes.length === 0) return;
    const latest = outcomes[outcomes.length - 1];
    setResult(latest);
    setHistory((current) => [...outcomes.slice().reverse(), ...current].slice(0, HISTORY_SIZE));
    setTotalRolls((c) => c + outcomes.length);
    setFaceCounts((prev) => {
      const next = [...prev];
      for (const roll of outcomes) {
        for (const face of roll.rolls) {
          if (face >= 1 && face <= 6) {
            next[face - 1] += 1;
          }
        }
      }
      return next;
    });
  }, []);

  const finishSingle = useCallback(
    (outcome: D6Result) => {
      stopTimers();
      setPreview(null);
      recordRolls([outcome]);
    },
    [recordRolls, stopTimers]
  );

  const triggerRoll = useCallback(
    (config: D6Config) => {
      if (isRolling) return;
      setIsCopied(false);
      rollIdRef.current += 1;
      const outcome = executeD6Roll(config, rollIdRef.current);

      if (prefersReducedMotion()) {
        finishSingle(outcome);
        return;
      }

      const randomPreview = (): Preview => ({
        count: config.count,
        values: Array.from({ length: config.count }, () => rollDie(6)),
        rotations: Array.from({ length: config.count }, () => ROTATIONS[randomInt(ROTATIONS.length)]),
      });

      setPreview(randomPreview());
      timersRef.current.interval = window.setInterval(() => setPreview(randomPreview()), ROLL_TICK_MS);
      timersRef.current.timeout = window.setTimeout(() => finishSingle(outcome), ROLL_DURATION_MS);
    },
    [finishSingle, isRolling]
  );

  const handleRoll = useCallback(() => {
    triggerRoll({ count, modifier });
  }, [count, modifier, triggerRoll]);

  const handleBatchRoll = () => {
    if (isRolling) return;
    setIsCopied(false);
    const outcomes: D6Result[] = [];
    for (let i = 0; i < BATCH_SIZE; i += 1) {
      rollIdRef.current += 1;
      outcomes.push(executeD6Roll({ count, modifier }, rollIdRef.current));
    }
    recordRolls(outcomes);
  };

  const applyPreset = (nextCount: D6Count, nextModifier: number) => {
    if (isRolling) return;
    setCount(nextCount);
    setModifier(nextModifier);
    triggerRoll({ count: nextCount, modifier: nextModifier });
  };

  const handleReset = () => {
    stopTimers();
    setPreview(null);
    setResult(null);
    setHistory([]);
    setFaceCounts([0, 0, 0, 0, 0, 0]);
    setTotalRolls(0);
    setIsCopied(false);
    setCount(1);
    setModifier(0);
  };

  // Spacebar shortcut for rapid rolling while avoiding input/button hijacking
  const handleRollRef = useRef(handleRoll);
  handleRollRef.current = handleRoll;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || event.repeat || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          tag === 'BUTTON' ||
          tag === 'A' ||
          target.isContentEditable
        ) {
          return;
        }
      }
      event.preventDefault();
      handleRollRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const summaryOf = (roll: D6Result): string =>
    `${roll.count}d6${formatModifier(roll.modifier)} = ${roll.total}`;

  const handleCopy = async () => {
    if (!result) return;
    const detail =
      result.count > 1 || result.modifier !== 0
        ? `\n${t('copyRolls', { rolls: result.rolls.join(', ') })}`
        : '';
    const text = `${summaryOf(result)}${detail}`;
    setIsCopied(await copyText(text));
    window.clearTimeout(timersRef.current.copied);
    timersRef.current.copied = window.setTimeout(() => setIsCopied(false), 2000);
  };

  const totalDiceRolled = faceCounts.reduce((acc, c) => acc + c, 0);
  const totalFacePoints = faceCounts.reduce((acc, c, idx) => acc + c * (idx + 1), 0);
  const empiricalDieMean = totalDiceRolled > 0 ? (totalFacePoints / totalDiceRolled).toFixed(2) : null;
  const maxFaceCount = Math.max(1, ...faceCounts);

  const presets: { key: string; label: string; count: D6Count; modifier: number }[] = [
    { key: '1d6', label: t('preset1d6'), count: 1, modifier: 0 },
    { key: '2d6', label: t('preset2d6'), count: 2, modifier: 0 },
    { key: '3d6', label: t('preset3d6'), count: 3, modifier: 0 },
    { key: '1d6plus3', label: t('presetDamage'), count: 1, modifier: 3 },
  ];

  const activeOutcomes = Math.pow(6, count).toLocaleString('en-US');
  const activeMean = (3.5 * count).toFixed(1);

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置区 */}
        <div className="lg:w-2/5 space-y-6 min-w-0">
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleRoll}
                disabled={isRolling}
                className="btn btn-primary flex-1 sm:flex-none disabled:opacity-70"
              >
                {isRolling
                  ? t('rolling')
                  : result
                    ? t('rollAgainButton', { count })
                    : t('rollButton', { count })}
              </button>
              <button
                type="button"
                onClick={handleBatchRoll}
                disabled={isRolling}
                className="btn btn-secondary flex-1 sm:flex-none disabled:opacity-70"
              >
                {t('batchRollButton', { batch: BATCH_SIZE })}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="btn btn-secondary flex-1 sm:flex-none hover:text-red-600"
              >
                {t('resetButton')}
              </button>
            </div>
            <p dir="auto" className="text-xs text-neutral-500">
              {t('shortcutHint')}
            </p>
          </div>

          {/* 1d6 – 6d6 即时联动对比切换 */}
          <div className="space-y-2">
            <p dir="auto" className="block text-sm font-medium text-neutral-700">
              {t('diceCountLabel')}
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-3 gap-2" dir="ltr">
              {DICE_COUNTS.map((n) => {
                const isSelected = count === n;
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setCount(n)}
                    disabled={isRolling}
                    className={`px-2.5 py-2 text-sm rounded-lg border font-semibold tabular-nums transition-colors disabled:opacity-60 ${
                      isSelected
                        ? 'bg-primary-600 border-primary-600 text-white'
                        : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
                    }`}
                  >
                    {n}d6
                  </button>
                );
              })}
            </div>
            <p dir="auto" className="text-xs text-neutral-500 tabular-nums">
              {t('specPreview', {
                count,
                min: count,
                max: count * 6,
                mean: activeMean,
                outcomes: activeOutcomes,
              })}
            </p>
          </div>

          {/* 场景快捷预设 */}
          <div className="space-y-2">
            <p dir="auto" className="block text-sm font-medium text-neutral-700">
              {t('presetsLabel')}
            </p>
            <div className="flex flex-wrap gap-2">
              {presets.map((preset) => {
                const isActive = count === preset.count && modifier === preset.modifier;
                return (
                  <button
                    key={preset.key}
                    type="button"
                    onClick={() => applyPreset(preset.count, preset.modifier)}
                    disabled={isRolling}
                    className={`px-3 py-1.5 text-sm rounded-full border font-medium transition-colors disabled:opacity-60 ${
                      isActive
                        ? 'bg-primary-50 border-primary-300 text-primary-700'
                        : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <NumberStepper
            label={t('modifierLabel')}
            value={modifier}
            onChange={setModifier}
            min={MIN_MODIFIER}
            max={MAX_MODIFIER}
            hint={t('modifierHint')}
          />
        </div>

        {/* 结果区 */}
        <div className="lg:w-3/5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900">
              {t('resultsTitle')}
            </h2>
            {result && !isRolling && (
              <button type="button" onClick={handleCopy} className="btn btn-secondary text-sm py-2 px-4">
                {isCopied ? t('copied') : t('copyButton')}
              </button>
            )}
          </div>

          {/* 点阵骰面主舞台 */}
          <div
            className="min-h-[260px] bg-neutral-50 rounded-lg p-4 flex flex-col items-center justify-center gap-4 text-center"
            aria-live="polite"
            aria-busy={isRolling}
          >
            {preview ? (
              <>
                <div className="flex flex-wrap justify-center gap-3" aria-hidden="true">
                  {preview.values.map((value, index) => (
                    <DieFace
                      key={index}
                      sides="6"
                      value={value}
                      size={dieSizeFor(preview.count)}
                      tone="rolling"
                      rotateClass={preview.rotations[index]}
                    />
                  ))}
                </div>
                <p dir="auto" className="text-sm text-neutral-500">
                  {t('rolling')}
                </p>
              </>
            ) : result ? (
              <>
                <div className="flex flex-wrap justify-center gap-3">
                  {result.rolls.map((value, index) => (
                    <DieFace
                      key={`${result.id}-${index}`}
                      sides="6"
                      value={value}
                      size={dieSizeFor(result.count)}
                      tone={toneForFace(value)}
                    />
                  ))}
                </div>

                <div className="space-y-1">
                  <p className="text-sm font-medium text-neutral-500 tabular-nums" dir="ltr">
                    {`${result.count}d6${formatModifier(result.modifier)}`}
                  </p>
                  <p dir="auto" className="text-sm text-neutral-500">
                    {result.count === 1 && result.modifier === 0 ? t('faceLabel') : t('totalLabel')}
                  </p>
                  <p
                    className="text-6xl font-bold text-neutral-900 leading-none tabular-nums"
                    dir="ltr"
                  >
                    {result.total}
                  </p>
                </div>

                <p
                  dir="auto"
                  className="rounded-full bg-primary-50 border border-primary-200 px-3.5 py-1 text-xs sm:text-sm font-medium text-primary-800 tabular-nums"
                >
                  {result.count === 1
                    ? t('singleFaceOdds', {
                        face: result.sum,
                        tailPct: tailPercentAtLeast(1, result.sum),
                      })
                    : t('multiTailOdds', {
                        count: result.count,
                        sum: result.sum,
                        pct: tailPercentAtLeast(result.count, result.sum),
                      })}
                </p>

                {(result.count > 1 || result.modifier !== 0) && (
                  <div className="space-y-1 text-sm text-neutral-600 break-words max-w-full">
                    {result.count > 1 && (
                      <p dir="auto">
                        {t('diceSum', { rolls: result.rolls.join(' + '), sum: result.sum })}
                      </p>
                    )}
                    {result.modifier !== 0 && (
                      <p dir="auto">{t('modifierLine', { modifier: formatModifier(result.modifier) })}</p>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-col items-center gap-4 py-2">
                <div className="opacity-85">
                  <DieFace sides="6" value={6} size="lg" tone="normal" />
                </div>
                <p dir="auto" className="text-neutral-500 text-sm px-2 max-w-md">
                  {t('empty')}
                </p>
              </div>
            )}
          </div>

          {/* 1–6 单点出现占比统计（含理论 16.67% 参照） */}
          <div className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-3 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 dir="auto" className="text-sm font-medium text-neutral-800">
                {t('distributionTitle')}
              </h3>
              <span dir="auto" className="text-xs text-neutral-500 tabular-nums">
                {empiricalDieMean !== null
                  ? t('sessionSummary', {
                      rolls: totalRolls,
                      dice: totalDiceRolled,
                      mean: empiricalDieMean,
                    })
                  : t('distributionTheory')}
              </span>
            </div>

            <div className="space-y-1.5">
              {FACES.map((face) => {
                const faceCount = faceCounts[face - 1];
                const share = totalDiceRolled > 0 ? (faceCount / totalDiceRolled) * 100 : 0;
                const barWidth = totalDiceRolled > 0 ? Math.max(4, Math.round((faceCount / maxFaceCount) * 100)) : 0;
                return (
                  <div key={face} className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
                    <span
                      dir="ltr"
                      className="w-6 shrink-0 text-center font-semibold text-neutral-700 tabular-nums rounded bg-white border border-neutral-200 py-0.5"
                    >
                      {face}
                    </span>
                    <div className="flex-1 min-w-0 h-2.5 rounded-full bg-neutral-200/80 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary-500 transition-all duration-300"
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                    <span dir="ltr" className="w-20 sm:w-24 shrink-0 text-end text-neutral-600 tabular-nums">
                      {faceCount} ({share.toFixed(1)}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 连掷历史走势与记录 */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 dir="auto" className="text-sm font-medium text-neutral-700">
                {t('historyTitle')}
              </h3>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="text-sm text-neutral-500 hover:text-red-600 underline underline-offset-2"
                >
                  {t('clearHistory')}
                </button>
              )}
            </div>

            {history.length > 0 ? (
              <>
                <div className="flex flex-wrap gap-1.5" dir="ltr" aria-label={t('trendLabel')}>
                  {history.map((entry, idx) => (
                    <span
                      key={entry.id}
                      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold tabular-nums ${
                        idx === 0
                          ? 'bg-primary-50 border-primary-300 text-primary-700'
                          : 'bg-white border-neutral-200 text-neutral-700'
                      }`}
                    >
                      {entry.total}
                    </span>
                  ))}
                </div>
                <ol className="divide-y divide-neutral-100 rounded-lg border border-neutral-100">
                  {history.map((entry) => (
                    <li
                      key={entry.id}
                      className="px-3 py-2 text-sm flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1"
                    >
                      <span dir="ltr" className="font-medium text-neutral-800 tabular-nums">
                        {summaryOf(entry)}
                      </span>
                      <span dir="ltr" className="text-neutral-500 tabular-nums break-all">
                        {entry.rolls.join(', ')}
                      </span>
                    </li>
                  ))}
                </ol>
              </>
            ) : (
              <p dir="auto" className="text-sm text-neutral-400">
                {t('historyEmpty', { max: HISTORY_SIZE })}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
