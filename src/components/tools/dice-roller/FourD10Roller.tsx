'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '../shared/OptionToggle';
import { NumberStepper } from '../shared/NumberStepper';
import { copyText } from '@/utils/download';
import { randomInt } from '@/utils/random';
import { DieFace, type DieTone } from './DieFace';
import { MAX_MODIFIER, MIN_MODIFIER, formatModifier, rollDie } from './diceUtils';

const HISTORY_SIZE = 10;
const ROLL_DURATION_MS = 650;
const ROLL_TICK_MS = 65;
const ROTATIONS = ['rotate-6', '-rotate-6', 'rotate-12', '-rotate-12', 'rotate-3', '-rotate-3'];
const THRESHOLDS = [6, 7, 8, 9, 10] as const;

/**
 * Exact counts of outcomes for 4d10 sums 4..40 via (x + x^2 + ... + x^10)^4.
 * Total outcomes = 10,000.
 */
const FOUR_D10_COUNTS = [
  1, 4, 10, 20, 35, 56, 84, 120, 165, 220, 282, 348, 415, 480, 540, 592, 633, 660, 670,
  660, 633, 592, 540, 480, 415, 348, 282, 220, 165, 120, 84, 56, 35, 20, 10, 4, 1,
] as const;

const BINOMIAL_4 = [1, 4, 6, 4, 1] as const;

type FourD10Mode = 'sum' | 'pool';

interface FourD10Config {
  mode: FourD10Mode;
  modifier: number;
  threshold: number;
}

interface FourD10Result extends FourD10Config {
  id: number;
  rolls: number[];
  sum: number;
  total: number;
  maxDie: number;
  minDie: number;
  successes: number;
}

interface Preview {
  values: number[];
  rotations: string[];
}

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/** Exact P(4d10 sum >= targetSum) expressed as percentage 0.01..100.00 */
function tailPercentAtLeast(targetSum: number): string {
  const startIdx = Math.max(0, Math.min(FOUR_D10_COUNTS.length - 1, targetSum - 4));
  let fav = 0;
  for (let i = startIdx; i < FOUR_D10_COUNTS.length; i += 1) {
    fav += FOUR_D10_COUNTS[i];
  }
  return (fav / 100).toFixed(2);
}

/** Exact binomial P(X >= hits) or P(X = 0) for 4 independent d10 dice */
function poolPercent(hits: number, threshold: number): string {
  const p = (11 - threshold) / 10;
  const q = 1 - p;
  if (hits === 0) {
    return (Math.pow(q, 4) * 100).toFixed(2);
  }
  let prob = 0;
  for (let k = hits; k <= 4; k += 1) {
    prob += BINOMIAL_4[k] * Math.pow(p, k) * Math.pow(q, 4 - k);
  }
  return (prob * 100).toFixed(2);
}

function executeFourD10Roll(config: FourD10Config, id: number): FourD10Result {
  const rolls = Array.from({ length: 4 }, () => rollDie(10));
  const sum = rolls[0] + rolls[1] + rolls[2] + rolls[3];
  const maxDie = Math.max(...rolls);
  const minDie = Math.min(...rolls);
  const successes = rolls.filter((v) => v >= config.threshold).length;
  return {
    ...config,
    id,
    rolls,
    sum,
    total: sum + config.modifier,
    maxDie,
    minDie,
    successes,
  };
}

/** 4d10 专属交互掷骰器：支持求和模式（4–40 + 修正值）、成功池计数（≥6..10）、高低骰高亮、尾概率与会话均值 */
export function FourD10Roller() {
  const t = useTranslations('tools.diceRoller.4d10.ui');

  const [mode, setMode] = useState<FourD10Mode>('sum');
  const [modifier, setModifier] = useState(0);
  const [threshold, setThreshold] = useState(8);
  const [result, setResult] = useState<FourD10Result | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [history, setHistory] = useState<FourD10Result[]>([]);
  const [sessionCount, setSessionCount] = useState(0);
  const [sessionSumTotal, setSessionSumTotal] = useState(0);
  const [sessionBest, setSessionBest] = useState(0);
  const [isCopied, setIsCopied] = useState(false);

  const timersRef = useRef<{ interval?: number; timeout?: number; copied?: number }>({});
  const rollIdRef = useRef(0);

  const isRolling = preview !== null;

  const stopTimers = () => {
    window.clearInterval(timersRef.current.interval);
    window.clearTimeout(timersRef.current.timeout);
    timersRef.current.interval = undefined;
    timersRef.current.timeout = undefined;
  };

  useEffect(
    () => () => {
      stopTimers();
      window.clearTimeout(timersRef.current.copied);
    },
    []
  );

  const finish = (roll: FourD10Result) => {
    stopTimers();
    setPreview(null);
    setResult(roll);
    setHistory((current) => [roll, ...current].slice(0, HISTORY_SIZE));
    setSessionCount((c) => c + 1);
    setSessionSumTotal((s) => s + roll.sum);
    setSessionBest((b) => Math.max(b, roll.sum));
  };

  const triggerRoll = (config: FourD10Config) => {
    if (isRolling) return;
    setIsCopied(false);
    rollIdRef.current += 1;
    const outcome = executeFourD10Roll(config, rollIdRef.current);

    if (prefersReducedMotion()) {
      finish(outcome);
      return;
    }

    const randomPreview = (): Preview => ({
      values: Array.from({ length: 4 }, () => rollDie(10)),
      rotations: Array.from({ length: 4 }, () => ROTATIONS[randomInt(ROTATIONS.length)]),
    });
    setPreview(randomPreview());
    timersRef.current.interval = window.setInterval(() => setPreview(randomPreview()), ROLL_TICK_MS);
    timersRef.current.timeout = window.setTimeout(() => finish(outcome), ROLL_DURATION_MS);
  };

  const handleRoll = () => triggerRoll({ mode, modifier, threshold });

  const applyPreset = (nextMode: FourD10Mode, nextMod: number, nextThreshold: number) => {
    if (isRolling) return;
    setMode(nextMode);
    setModifier(nextMod);
    setThreshold(nextThreshold);
    triggerRoll({ mode: nextMode, modifier: nextMod, threshold: nextThreshold });
  };

  const handleReset = () => {
    stopTimers();
    setPreview(null);
    setResult(null);
    setHistory([]);
    setSessionCount(0);
    setSessionSumTotal(0);
    setSessionBest(0);
    setIsCopied(false);
    setMode('sum');
    setModifier(0);
    setThreshold(8);
  };

  const summaryOf = (roll: FourD10Result): string => {
    if (roll.mode === 'pool') {
      return `4d10 (≥${roll.threshold}) = ${t('historyHits', { hits: roll.successes })}`;
    }
    return `4d10${formatModifier(roll.modifier)} = ${roll.total}`;
  };

  const handleCopy = async () => {
    if (!result) return;
    const text = `${summaryOf(result)}\n${t('copyRolls', { rolls: result.rolls.join(', ') })}`;
    setIsCopied(await copyText(text));
    window.clearTimeout(timersRef.current.copied);
    timersRef.current.copied = window.setTimeout(() => setIsCopied(false), 2000);
  };

  const toneOf = (roll: FourD10Result, value: number): DieTone => {
    if (roll.mode === 'pool') {
      if (value >= roll.threshold) return 'critical';
      if (value === 1) return 'fumble';
      return 'normal';
    }
    if (roll.maxDie === roll.minDie) return 'normal';
    if (value === roll.maxDie) return 'critical';
    if (value === roll.minDie) return 'fumble';
    return 'normal';
  };

  const modeOptions: { value: FourD10Mode; label: string }[] = [
    { value: 'sum', label: t('modes.sum') },
    { value: 'pool', label: t('modes.pool') },
  ];

  const presets: { key: string; label: string; mode: FourD10Mode; modifier: number; threshold: number }[] = [
    { key: 'sum', label: t('presetSum'), mode: 'sum', modifier: 0, threshold: 8 },
    { key: 'plus5', label: t('presetSpellPlus5'), mode: 'sum', modifier: 5, threshold: 8 },
    { key: 'pool7', label: t('presetPool7'), mode: 'pool', modifier: 0, threshold: 7 },
    { key: 'pool8', label: t('presetPool8'), mode: 'pool', modifier: 0, threshold: 8 },
  ];

  const sessionMean = sessionCount > 0 ? (sessionSumTotal / sessionCount).toFixed(2) : null;

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置区 */}
        <div className="lg:w-2/5 space-y-6 min-w-0">
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleRoll}
              disabled={isRolling}
              className="btn btn-primary flex-1 sm:flex-none disabled:opacity-70"
            >
              {isRolling ? t('rolling') : result ? t('rollAgainButton') : t('rollButton')}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="btn btn-secondary flex-1 sm:flex-none hover:text-red-600"
            >
              {t('resetButton')}
            </button>
          </div>

          <div className="space-y-2">
            <p dir="auto" className="block text-sm font-medium text-neutral-700">
              {t('presetsLabel')}
            </p>
            <div className="flex flex-wrap gap-2">
              {presets.map((preset) => {
                const isActive =
                  mode === preset.mode &&
                  (preset.mode === 'sum' ? modifier === preset.modifier : threshold === preset.threshold);
                return (
                  <button
                    key={preset.key}
                    type="button"
                    onClick={() => applyPreset(preset.mode, preset.modifier, preset.threshold)}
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

          <OptionToggle label={t('modeLabel')} value={mode} options={modeOptions} onChange={setMode} />

          {mode === 'sum' ? (
            <NumberStepper
              label={t('modifierLabel')}
              value={modifier}
              onChange={setModifier}
              min={MIN_MODIFIER}
              max={MAX_MODIFIER}
              hint={t('modifierHint')}
            />
          ) : (
            <div className="space-y-2">
              <p dir="auto" className="block text-sm font-medium text-neutral-700">
                {t('thresholdLabel')}
              </p>
              <div className="flex flex-wrap gap-2" dir="ltr">
                {THRESHOLDS.map((value) => {
                  const isSelected = threshold === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setThreshold(value)}
                      className={`px-3 py-1.5 text-sm rounded-lg border font-semibold tabular-nums transition-colors ${
                        isSelected
                          ? 'bg-primary-600 border-primary-600 text-white'
                          : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
                      }`}
                    >
                      {value === 10 ? '= 10' : `≥ ${value}`}
                    </button>
                  );
                })}
              </div>
              <p dir="auto" className="text-sm text-neutral-500">
                {t('thresholdHint')}
              </p>
            </div>
          )}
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

          <div
            className="min-h-[300px] bg-neutral-50 rounded-lg p-4 flex flex-col items-center justify-center gap-5 text-center"
            aria-live="polite"
            aria-busy={isRolling}
          >
            {preview ? (
              <>
                <div className="flex flex-wrap justify-center gap-3" aria-hidden="true">
                  {preview.values.map((value, index) => (
                    <DieFace
                      key={index}
                      sides="10"
                      value={value}
                      size="md"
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
                      sides="10"
                      value={value}
                      size="md"
                      tone={toneOf(result, value)}
                    />
                  ))}
                </div>

                <div className="space-y-1">
                  <p className="text-sm font-medium text-neutral-500 tabular-nums" dir="ltr">
                    {result.mode === 'pool'
                      ? `4d10 · ≥ ${result.threshold}`
                      : `4d10${formatModifier(result.modifier)}`}
                  </p>
                  <p dir="auto" className="text-sm text-neutral-500">
                    {result.mode === 'pool' ? t('successesLabel') : t('totalLabel')}
                  </p>
                  <p
                    className="text-6xl font-bold text-neutral-900 leading-none tabular-nums"
                    dir="ltr"
                  >
                    {result.mode === 'pool' ? result.successes : result.total}
                  </p>
                </div>

                <p
                  dir="auto"
                  className="rounded-full bg-primary-50 border border-primary-200 px-3.5 py-1 text-xs sm:text-sm font-medium text-primary-800 tabular-nums"
                >
                  {result.mode === 'pool'
                    ? result.successes === 0
                      ? t('poolZeroOdds', {
                          threshold: result.threshold,
                          pct: poolPercent(0, result.threshold),
                        })
                      : t('poolOdds', {
                          threshold: result.threshold,
                          hits: result.successes,
                          pct: poolPercent(result.successes, result.threshold),
                        })
                    : t('tailOdds', {
                        sum: result.sum,
                        pct: tailPercentAtLeast(result.sum),
                      })}
                </p>

                <div className="space-y-1 text-sm text-neutral-600 break-words max-w-full">
                  <p dir="auto">
                    {t('diceSum', { rolls: result.rolls.join(' + '), sum: result.sum })}
                  </p>
                  <p dir="auto" className="text-xs text-neutral-500">
                    {t('highLowLine', { max: result.maxDie, min: result.minDie })}
                  </p>
                  {result.mode === 'sum' && result.modifier !== 0 && (
                    <p dir="auto">{t('modifierLine', { modifier: formatModifier(result.modifier) })}</p>
                  )}
                </div>
              </>
            ) : (
              <p dir="auto" className="text-neutral-400 px-4">
                {t('empty')}
              </p>
            )}
          </div>

          {sessionMean !== null && (
            <div className="rounded-lg border border-neutral-200 bg-neutral-50/80 px-3.5 py-2.5 text-xs sm:text-sm text-neutral-700 tabular-nums">
              <p dir="auto">
                {t('sessionStats', {
                  count: sessionCount,
                  mean: sessionMean,
                  best: sessionBest,
                })}
              </p>
            </div>
          )}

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
              <ol className="divide-y divide-neutral-100 rounded-lg border border-neutral-100">
                {history.map((entry) => (
                  <li
                    key={entry.id}
                    className="px-3 py-2 text-sm flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1"
                  >
                    <span dir="auto" className="font-medium text-neutral-800 tabular-nums">
                      {summaryOf(entry)}
                    </span>
                    <span dir="ltr" className="text-neutral-500 tabular-nums break-all">
                      {entry.rolls.join(', ')}
                    </span>
                  </li>
                ))}
              </ol>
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
