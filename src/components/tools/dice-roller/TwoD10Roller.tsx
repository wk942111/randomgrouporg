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
const BATCH_SIZE = 10;
const ROLL_DURATION_MS = 520;
const ROLL_TICK_MS = 65;
const ROTATIONS = ['rotate-6', '-rotate-6', 'rotate-12', '-rotate-12', 'rotate-3', '-rotate-3'];
const SUM_VALUES = Array.from({ length: 19 }, (_, idx) => idx + 2);
const DECILES = [
  '1–10',
  '11–20',
  '21–30',
  '31–40',
  '41–50',
  '51–60',
  '61–70',
  '71–80',
  '81–90',
  '91–100',
] as const;

type TwoD10Mode = 'sum' | 'percentile';

interface TwoD10Config {
  mode: TwoD10Mode;
  modifier: number;
}

interface TwoD10Result extends TwoD10Config {
  id: number;
  /** 求和模式：两颗 1–10 点数；百分骰模式：[十位 0,10..90, 个位 0..9] */
  rolls: [number, number];
  /** 求和模式：两颗点数和 (2–20)；百分骰模式：1–100（00+0 = 100） */
  rawValue: number;
  /** 加上修正值后的最终结果（百分骰模式等于 rawValue） */
  total: number;
}

interface Preview {
  mode: TwoD10Mode;
  values: [number, number];
  rotations: [string, string];
}

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/** 精确单点组合数：2d10 总和 s ∈ [2, 20] 的组合数（共 100 种） */
function sumWays(sum: number): number {
  return Math.max(0, 10 - Math.abs(sum - 11));
}

/** 精确累计概率 P(2d10 sum >= targetSum)（1..100 整数百分比） */
function tailPercentAtLeast(targetSum: number): number {
  const clamped = Math.max(2, Math.min(20, targetSum));
  let ways = 0;
  for (let s = clamped; s <= 20; s += 1) {
    ways += sumWays(s);
  }
  return ways;
}

/** 格式化与理论期望的偏差（如 +3.00 / -2.00 / 0.00） */
function formatSignedDelta(delta: number, decimals = 0): string {
  const fixed = Math.abs(delta).toFixed(decimals);
  if (Number(fixed) === 0) return decimals > 0 ? `0.${'0'.repeat(decimals)}` : '0';
  return delta > 0 ? `+${fixed}` : `-${fixed}`;
}

/** 使用 Web Audio API 本地合成清脆骰子落桌音，无外部资源请求 */
function playRollFeedback(enabled: boolean) {
  if (!enabled) return;
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(18);
    }
  } catch {
    // 忽略不支持震动的设备
  }
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [0, 0.065].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(idx === 0 ? 520 : 680, now + offset);
      osc.frequency.exponentialRampToValueAtTime(190, now + offset + 0.055);
      gain.gain.setValueAtTime(0.08, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.065);
    });
    window.setTimeout(() => {
      ctx.close().catch(() => undefined);
    }, 240);
  } catch {
    // 忽略被浏览器策略拦截的音频播放
  }
}

function executeTwoD10Roll(config: TwoD10Config, id: number): TwoD10Result {
  if (config.mode === 'percentile') {
    const tensDigit = randomInt(10); // 0..9 -> 00, 10, ..., 90
    const onesDigit = randomInt(10); // 0..9
    const tensValue = tensDigit * 10;
    const rawValue = tensDigit === 0 && onesDigit === 0 ? 100 : tensValue + onesDigit;
    return {
      mode: 'percentile',
      modifier: 0,
      id,
      rolls: [tensValue, onesDigit],
      rawValue,
      total: rawValue,
    };
  }

  const d1 = rollDie(10);
  const d2 = rollDie(10);
  const rawValue = d1 + d2;
  return {
    mode: 'sum',
    modifier: config.modifier,
    id,
    rolls: [d1, d2],
    rawValue,
    total: rawValue + config.modifier,
  };
}

/** 百分骰十面骰面（支持显示 00..90 与 0..9），与 DieFace d10 视觉保持一致 */
function PercentileDieFace({
  label,
  tone = 'normal',
  rotateClass = 'rotate-0',
}: {
  label: string;
  tone?: DieTone;
  rotateClass?: string;
}) {
  const shapeTone: Record<DieTone, string> = {
    normal: 'fill-white stroke-primary-500',
    rolling: 'fill-white stroke-primary-300',
    critical: 'fill-accent-50 stroke-accent-500',
    fumble: 'fill-red-50 stroke-red-500',
    dropped: 'fill-neutral-100 stroke-neutral-300',
  };
  const textTone: Record<DieTone, string> = {
    normal: 'fill-neutral-900',
    rolling: 'fill-neutral-500',
    critical: 'fill-accent-700',
    fumble: 'fill-red-700',
    dropped: 'fill-neutral-400',
  };

  return (
    <svg viewBox="0 0 100 100" className={`w-20 h-20 shrink-0 ${rotateClass}`} aria-hidden="true">
      <polygon
        points="50,3 95,42 50,97 5,42"
        strokeWidth="4"
        strokeLinejoin="round"
        className={shapeTone[tone]}
      />
      <text
        x="50"
        y="48"
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={label.length >= 2 ? 30 : 34}
        fontWeight={700}
        className={textTone[tone]}
      >
        {label}
      </text>
    </svg>
  );
}

/** 2d10 专属交互掷骰器：支持求和（2–20 + 修正值）与百分骰 d100（1–100）切换、期望 11 偏差、历史频次直方图、连掷 10 次与声音/动效开关 */
export function TwoD10Roller() {
  const t = useTranslations('tools.diceRoller.2d10.ui');

  const [mode, setMode] = useState<TwoD10Mode>('sum');
  const [modifier, setModifier] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [motionEnabled, setMotionEnabled] = useState(true);

  const [result, setResult] = useState<TwoD10Result | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [history, setHistory] = useState<TwoD10Result[]>([]);

  // 分模式会话频次统计，支持完整直方图与理论期望偏差追踪
  const [sumCounts, setSumCounts] = useState<number[]>(() => Array(19).fill(0));
  const [sumRollsCount, setSumRollsCount] = useState(0);
  const [sumRollsTotal, setSumRollsTotal] = useState(0);

  const [pctDecileCounts, setPctDecileCounts] = useState<number[]>(() => Array(10).fill(0));
  const [pctRollsCount, setPctRollsCount] = useState(0);
  const [pctRollsTotal, setPctRollsTotal] = useState(0);

  const [lastBatchSummary, setLastBatchSummary] = useState<string | null>(null);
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

  const recordRolls = (batch: TwoD10Result[]) => {
    if (batch.length === 0) return;
    const latest = batch[batch.length - 1];
    setResult(latest);
    setHistory((current) => [...[...batch].reverse(), ...current].slice(0, HISTORY_SIZE));

    const sumBatch = batch.filter((r) => r.mode === 'sum');
    if (sumBatch.length > 0) {
      setSumCounts((prev) => {
        const next = [...prev];
        sumBatch.forEach((r) => {
          const idx = r.rawValue - 2;
          if (idx >= 0 && idx < next.length) next[idx] += 1;
        });
        return next;
      });
      setSumRollsCount((c) => c + sumBatch.length);
      setSumRollsTotal((s) => s + sumBatch.reduce((acc, r) => acc + r.rawValue, 0));
    }

    const pctBatch = batch.filter((r) => r.mode === 'percentile');
    if (pctBatch.length > 0) {
      setPctDecileCounts((prev) => {
        const next = [...prev];
        pctBatch.forEach((r) => {
          const idx = Math.min(9, Math.floor((r.rawValue - 1) / 10));
          next[idx] += 1;
        });
        return next;
      });
      setPctRollsCount((c) => c + pctBatch.length);
      setPctRollsTotal((s) => s + pctBatch.reduce((acc, r) => acc + r.rawValue, 0));
    }
  };

  const finishSingle = (roll: TwoD10Result) => {
    stopTimers();
    setPreview(null);
    setLastBatchSummary(null);
    recordRolls([roll]);
    playRollFeedback(soundEnabled);
  };

  const triggerRoll = (config: TwoD10Config) => {
    if (isRolling) return;
    setIsCopied(false);
    rollIdRef.current += 1;
    const outcome = executeTwoD10Roll(config, rollIdRef.current);

    if (!motionEnabled || prefersReducedMotion()) {
      finishSingle(outcome);
      return;
    }

    const randomPreview = (): Preview => ({
      mode: config.mode,
      values:
        config.mode === 'percentile'
          ? [randomInt(10) * 10, randomInt(10)]
          : [rollDie(10), rollDie(10)],
      rotations: [
        ROTATIONS[randomInt(ROTATIONS.length)],
        ROTATIONS[randomInt(ROTATIONS.length)],
      ],
    });

    setPreview(randomPreview());
    timersRef.current.interval = window.setInterval(
      () => setPreview(randomPreview()),
      ROLL_TICK_MS
    );
    timersRef.current.timeout = window.setTimeout(() => finishSingle(outcome), ROLL_DURATION_MS);
  };

  const handleRoll = () => triggerRoll({ mode, modifier });

  const handleRollTen = () => {
    if (isRolling) return;
    setIsCopied(false);
    const config: TwoD10Config = { mode, modifier };
    const batch: TwoD10Result[] = Array.from({ length: BATCH_SIZE }, () => {
      rollIdRef.current += 1;
      return executeTwoD10Roll(config, rollIdRef.current);
    });
    recordRolls(batch);
    playRollFeedback(soundEnabled);

    const avg = (batch.reduce((acc, item) => acc + item.rawValue, 0) / batch.length).toFixed(2);
    const minVal = Math.min(...batch.map((item) => item.total));
    const maxVal = Math.max(...batch.map((item) => item.total));
    setLastBatchSummary(t('batchSummary', { count: BATCH_SIZE, mean: avg, min: minVal, max: maxVal }));
  };

  const applyPreset = (nextMode: TwoD10Mode, nextMod: number) => {
    if (isRolling) return;
    setMode(nextMode);
    setModifier(nextMod);
    triggerRoll({ mode: nextMode, modifier: nextMod });
  };

  const handleReset = () => {
    stopTimers();
    setPreview(null);
    setResult(null);
    setHistory([]);
    setSumCounts(Array(19).fill(0));
    setSumRollsCount(0);
    setSumRollsTotal(0);
    setPctDecileCounts(Array(10).fill(0));
    setPctRollsCount(0);
    setPctRollsTotal(0);
    setLastBatchSummary(null);
    setIsCopied(false);
    setMode('sum');
    setModifier(0);
  };

  const formatTens = (val: number) => String(val).padStart(2, '0');

  const summaryOf = (roll: TwoD10Result): string => {
    if (roll.mode === 'percentile') {
      return `d100 (${formatTens(roll.rolls[0])} + ${roll.rolls[1]}) = ${roll.total}`;
    }
    return `2d10${formatModifier(roll.modifier)} = ${roll.total}`;
  };

  const handleCopy = async () => {
    if (!result) return;
    const detail =
      result.mode === 'percentile'
        ? t('copyPercentile', {
            tens: formatTens(result.rolls[0]),
            ones: result.rolls[1],
            total: result.total,
          })
        : t('copySum', {
            d1: result.rolls[0],
            d2: result.rolls[1],
            sum: result.rawValue,
            delta: formatSignedDelta(result.rawValue - 11),
          });
    const text = `${summaryOf(result)}\n${detail}`;
    setIsCopied(await copyText(text));
    window.clearTimeout(timersRef.current.copied);
    timersRef.current.copied = window.setTimeout(() => setIsCopied(false), 2000);
  };

  const toneOf = (roll: TwoD10Result, value: number): DieTone => {
    if (roll.mode === 'percentile') {
      if (roll.total === 1 || roll.total === 100) return roll.total === 100 ? 'critical' : 'fumble';
      return 'normal';
    }
    if (roll.rawValue === 20) return 'critical';
    if (roll.rawValue === 2) return 'fumble';
    if (value === 10) return 'critical';
    if (value === 1) return 'fumble';
    return 'normal';
  };

  const modeOptions: { value: TwoD10Mode; label: string }[] = [
    { value: 'sum', label: t('modes.sum') },
    { value: 'percentile', label: t('modes.percentile') },
  ];

  const presets: { key: string; label: string; mode: TwoD10Mode; modifier: number }[] = [
    { key: 'sum', label: t('presetSum'), mode: 'sum', modifier: 0 },
    { key: 'plus3', label: t('presetPlus3'), mode: 'sum', modifier: 3 },
    { key: 'plus5', label: t('presetPlus5'), mode: 'sum', modifier: 5 },
    { key: 'd100', label: t('presetPercentile'), mode: 'percentile', modifier: 0 },
  ];

  const activeHistogramMode: TwoD10Mode = result ? result.mode : mode;
  const maxSumCount = Math.max(1, ...sumCounts);
  const maxPctCount = Math.max(1, ...pctDecileCounts);
  const sumSessionMean = sumRollsCount > 0 ? sumRollsTotal / sumRollsCount : null;
  const pctSessionMean = pctRollsCount > 0 ? pctRollsTotal / pctRollsCount : null;

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 左侧控制区 */}
        <div className="lg:w-2/5 space-y-5 min-w-0">
          <div className="flex flex-wrap gap-2.5">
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
              onClick={handleRollTen}
              disabled={isRolling}
              className="btn btn-secondary flex-1 sm:flex-none disabled:opacity-70"
            >
              {t('rollTenButton')}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="btn btn-secondary hover:text-red-600"
            >
              {t('resetButton')}
            </button>
          </div>

          {/* 快捷预设 */}
          <div className="space-y-2">
            <p dir="auto" className="block text-sm font-medium text-neutral-700">
              {t('presetsLabel')}
            </p>
            <div className="flex flex-wrap gap-2">
              {presets.map((preset) => {
                const isActive =
                  mode === preset.mode && (preset.mode === 'percentile' || modifier === preset.modifier);
                return (
                  <button
                    key={preset.key}
                    type="button"
                    onClick={() => applyPreset(preset.mode, preset.modifier)}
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

          {/* 求和 / 百分骰切换 */}
          <OptionToggle label={t('modeLabel')} value={mode} options={modeOptions} onChange={setMode} />

          {/* 修正值仅在求和模式启用 */}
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
            <div className="rounded-lg border border-primary-100 bg-primary-50/50 px-3.5 py-2.5 text-xs sm:text-sm text-neutral-700">
              <p dir="auto">{t('percentileRuleHint')}</p>
            </div>
          )}

          {/* 声音与动效开关 */}
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              role="switch"
              aria-checked={soundEnabled}
              onClick={() => setSoundEnabled((v) => !v)}
              className={`px-3 py-1.5 text-xs sm:text-sm rounded-lg border font-medium transition-colors ${
                soundEnabled
                  ? 'bg-primary-50 border-primary-300 text-primary-700'
                  : 'bg-white border-neutral-200 text-neutral-600 hover:border-neutral-300'
              }`}
            >
              {soundEnabled ? t('soundOn') : t('soundOff')}
            </button>
            <button
              type="button"
              role="switch"
              aria-checked={motionEnabled}
              onClick={() => setMotionEnabled((v) => !v)}
              className={`px-3 py-1.5 text-xs sm:text-sm rounded-lg border font-medium transition-colors ${
                motionEnabled
                  ? 'bg-primary-50 border-primary-300 text-primary-700'
                  : 'bg-white border-neutral-200 text-neutral-600 hover:border-neutral-300'
              }`}
            >
              {motionEnabled ? t('motionOn') : t('motionOff')}
            </button>
          </div>
        </div>

        {/* 右侧结果、期望偏差与会话频次直方图 */}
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
            className="min-h-[290px] bg-neutral-50 rounded-lg p-4 flex flex-col items-center justify-center gap-4 text-center"
            aria-live="polite"
            aria-busy={isRolling}
          >
            {preview ? (
              <>
                <div className="flex flex-wrap justify-center gap-4" aria-hidden="true">
                  {preview.mode === 'percentile' ? (
                    <>
                      <PercentileDieFace
                        label={formatTens(preview.values[0])}
                        tone="rolling"
                        rotateClass={preview.rotations[0]}
                      />
                      <PercentileDieFace
                        label={String(preview.values[1])}
                        tone="rolling"
                        rotateClass={preview.rotations[1]}
                      />
                    </>
                  ) : (
                    preview.values.map((value, index) => (
                      <DieFace
                        key={index}
                        sides="10"
                        value={value}
                        size="md"
                        tone="rolling"
                        rotateClass={preview.rotations[index]}
                      />
                    ))
                  )}
                </div>
                <p dir="auto" className="text-sm text-neutral-500">
                  {t('rolling')}
                </p>
              </>
            ) : result ? (
              <>
                {result.mode === 'percentile' ? (
                  <div className="flex flex-wrap justify-center gap-5">
                    <div className="flex flex-col items-center gap-1">
                      <PercentileDieFace
                        label={formatTens(result.rolls[0])}
                        tone={toneOf(result, result.rolls[0])}
                      />
                      <span dir="auto" className="text-xs text-neutral-500">
                        {t('tensDieLabel')}
                      </span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <PercentileDieFace
                        label={String(result.rolls[1])}
                        tone={toneOf(result, result.rolls[1])}
                      />
                      <span dir="auto" className="text-xs text-neutral-500">
                        {t('onesDieLabel')}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap justify-center gap-4">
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
                )}

                <div className="space-y-1">
                  <p className="text-sm font-medium text-neutral-500 tabular-nums" dir="ltr">
                    {result.mode === 'percentile'
                      ? `d100 · ${formatTens(result.rolls[0])} + ${result.rolls[1]}`
                      : `2d10${formatModifier(result.modifier)}`}
                  </p>
                  <p dir="auto" className="text-sm text-neutral-500">
                    {result.mode === 'percentile' ? t('percentileLabel') : t('totalLabel')}
                  </p>
                  <p
                    className="text-6xl font-bold text-neutral-900 leading-none tabular-nums"
                    dir="ltr"
                  >
                    {result.total}
                  </p>
                </div>

                {/* 精确概率与期望 11 偏差徽章 */}
                <div className="flex flex-wrap justify-center gap-2">
                  {result.mode === 'sum' ? (
                    <>
                      <span
                        dir="auto"
                        className="rounded-full bg-primary-50 border border-primary-200 px-3 py-1 text-xs sm:text-sm font-medium text-primary-800 tabular-nums"
                      >
                        {t('deviationBadge', {
                          delta: formatSignedDelta(result.rawValue - 11),
                        })}
                      </span>
                      <span
                        dir="auto"
                        className="rounded-full bg-white border border-neutral-200 px-3 py-1 text-xs sm:text-sm font-medium text-neutral-700 tabular-nums"
                      >
                        {t('sumOddsBadge', {
                          sum: result.rawValue,
                          exact: sumWays(result.rawValue),
                          cum: tailPercentAtLeast(result.rawValue),
                        })}
                      </span>
                    </>
                  ) : (
                    <span
                      dir="auto"
                      className="rounded-full bg-primary-50 border border-primary-200 px-3.5 py-1 text-xs sm:text-sm font-medium text-primary-800 tabular-nums"
                    >
                      {t('percentileOddsBadge', {
                        value: result.total,
                        delta: formatSignedDelta(result.total - 50.5, 1),
                      })}
                    </span>
                  )}
                </div>

                {/* 明细行 */}
                <div className="space-y-1 text-sm text-neutral-600 break-words max-w-full">
                  {result.mode === 'sum' ? (
                    <>
                      <p dir="auto">
                        {t('diceSum', {
                          d1: result.rolls[0],
                          d2: result.rolls[1],
                          sum: result.rawValue,
                        })}
                      </p>
                      {result.modifier !== 0 && (
                        <p dir="auto">{t('modifierLine', { modifier: formatModifier(result.modifier) })}</p>
                      )}
                    </>
                  ) : (
                    <p dir="auto">
                      {result.rolls[0] === 0 && result.rolls[1] === 0
                        ? t('percentileDoubleZero')
                        : t('percentileBreakdown', {
                            tens: formatTens(result.rolls[0]),
                            ones: result.rolls[1],
                            total: result.total,
                          })}
                    </p>
                  )}
                  {lastBatchSummary && (
                    <p dir="auto" className="text-xs font-medium text-primary-700">
                      {lastBatchSummary}
                    </p>
                  )}
                </div>
              </>
            ) : (
              <p dir="auto" className="text-neutral-400 px-4">
                {t('empty')}
              </p>
            )}
          </div>

          {/* 会话频次分布直方图 + 理论期望偏差 */}
          <div className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 dir="auto" className="text-sm font-medium text-neutral-800">
                {activeHistogramMode === 'sum' ? t('histogramSumTitle') : t('histogramPctTitle')}
              </h3>
              <span dir="auto" className="text-xs text-neutral-600 tabular-nums">
                {activeHistogramMode === 'sum'
                  ? sumSessionMean !== null
                    ? t('sessionSumStats', {
                        count: sumRollsCount,
                        mean: sumSessionMean.toFixed(2),
                        delta: formatSignedDelta(sumSessionMean - 11, 2),
                      })
                    : t('sessionEmptySum')
                  : pctSessionMean !== null
                    ? t('sessionPctStats', {
                        count: pctRollsCount,
                        mean: pctSessionMean.toFixed(2),
                        delta: formatSignedDelta(pctSessionMean - 50.5, 2),
                      })
                    : t('sessionEmptyPct')}
              </span>
            </div>

            {activeHistogramMode === 'sum' ? (
              <div dir="ltr" className="space-y-1">
                <div
                  className="grid gap-0.5 items-end h-20 pt-2"
                  style={{ gridTemplateColumns: 'repeat(19, minmax(0, 1fr))' }}
                  role="img"
                  aria-label={t('histogramSumTitle')}
                >
                  {SUM_VALUES.map((sumVal, idx) => {
                    const count = sumCounts[idx];
                    const heightPct = sumRollsCount > 0 ? Math.round((count / maxSumCount) * 100) : 0;
                    const theoryPct = sumWays(sumVal) * 10; // 11 -> 100%, 2 -> 10%
                    const isLatest = result?.mode === 'sum' && result.rawValue === sumVal;
                    return (
                      <div
                        key={sumVal}
                        className="relative h-full flex flex-col justify-end items-center"
                        title={`${sumVal}: ${count} (${sumWays(sumVal)}%)`}
                      >
                        {/* 理论三角分布浅灰轮廓 */}
                        <div
                          className="absolute inset-x-0 bottom-0 rounded-t bg-neutral-200/70"
                          style={{ height: `${theoryPct}%` }}
                        />
                        {/* 实际会话频次柱 */}
                        {count > 0 && (
                          <div
                            className={`relative z-10 w-full rounded-t transition-all ${
                              isLatest
                                ? 'bg-accent-500'
                                : sumVal === 11
                                  ? 'bg-primary-600'
                                  : 'bg-primary-400'
                            }`}
                            style={{ height: `${Math.max(12, heightPct)}%` }}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
                <div className="flex justify-between text-[11px] text-neutral-500 tabular-nums px-0.5">
                  <span>2</span>
                  <span>6</span>
                  <span className="font-semibold text-primary-700">11</span>
                  <span>16</span>
                  <span>20</span>
                </div>
              </div>
            ) : (
              <div dir="ltr" className="space-y-1">
                <div
                  className="grid grid-cols-10 gap-1 items-end h-20 pt-2"
                  role="img"
                  aria-label={t('histogramPctTitle')}
                >
                  {DECILES.map((bucket, idx) => {
                    const count = pctDecileCounts[idx];
                    const heightPct = pctRollsCount > 0 ? Math.round((count / maxPctCount) * 100) : 0;
                    const isLatest =
                      result?.mode === 'percentile' &&
                      Math.min(9, Math.floor((result.rawValue - 1) / 10)) === idx;
                    return (
                      <div
                        key={bucket}
                        className="relative h-full flex flex-col justify-end items-center"
                        title={`${bucket}: ${count}`}
                      >
                        <div className="absolute inset-x-0 bottom-0 h-1/2 rounded-t bg-neutral-200/50" />
                        {count > 0 && (
                          <div
                            className={`relative z-10 w-full rounded-t transition-all ${
                              isLatest ? 'bg-accent-500' : 'bg-primary-500'
                            }`}
                            style={{ height: `${Math.max(14, heightPct)}%` }}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
                <div className="flex justify-between text-[11px] text-neutral-500 tabular-nums px-0.5">
                  <span>1</span>
                  <span>25</span>
                  <span>50</span>
                  <span>75</span>
                  <span>100</span>
                </div>
              </div>
            )}
          </div>

          {/* 最近掷骰历史 */}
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
                    <span dir="ltr" className="font-medium text-neutral-800 tabular-nums">
                      {summaryOf(entry)}
                    </span>
                    <span dir="ltr" className="text-neutral-500 tabular-nums">
                      {entry.mode === 'percentile'
                        ? `${formatTens(entry.rolls[0])} + ${entry.rolls[1]}`
                        : `${entry.rolls[0]} + ${entry.rolls[1]} (${formatSignedDelta(entry.rawValue - 11)})`}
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
