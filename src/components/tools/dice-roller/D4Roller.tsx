'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '../shared/OptionToggle';
import { NumberStepper } from '../shared/NumberStepper';
import { copyText } from '@/utils/download';
import { randomInt } from '@/utils/random';
import type { DieTone } from './DieFace';
import { MAX_MODIFIER, MIN_MODIFIER, formatModifier, rollDie } from './diceUtils';

const HISTORY_SIZE = 10;
const ROLL_DURATION_MS = 520;
const ROLL_TICK_MS = 60;
const ROTATIONS = ['rotate-6', '-rotate-6', 'rotate-12', '-rotate-12', 'rotate-3', '-rotate-3'];
const DICE_COUNTS = [1, 2, 3, 4] as const;

type D4Count = (typeof DICE_COUNTS)[number];

interface D4Config {
  count: D4Count;
  modifier: number;
}

interface D4Result extends D4Config {
  id: number;
  rolls: number[];
  sum: number;
  total: number;
  maxDie: number;
  minDie: number;
}

interface Preview {
  values: number[];
  rotations: string[];
}

const POLY_TONE: Record<DieTone, string> = {
  normal: 'fill-white stroke-primary-500',
  rolling: 'fill-white stroke-primary-300',
  critical: 'fill-accent-50 stroke-accent-500',
  fumble: 'fill-red-50 stroke-red-500',
  dropped: 'fill-neutral-100 stroke-neutral-300',
};

const FACET_TONE: Record<DieTone, string> = {
  normal: 'stroke-primary-200',
  rolling: 'stroke-primary-100',
  critical: 'stroke-accent-200',
  fumble: 'stroke-red-200',
  dropped: 'stroke-neutral-200',
};

const TEXT_TONE: Record<DieTone, string> = {
  normal: 'fill-neutral-900',
  rolling: 'fill-neutral-400',
  critical: 'fill-accent-700',
  fumble: 'fill-red-700',
  dropped: 'fill-neutral-400',
};

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function executeD4Roll(config: D4Config, id: number): D4Result {
  const rolls = Array.from({ length: config.count }, () => rollDie(4));
  const sum = rolls.reduce((acc, value) => acc + value, 0);
  return {
    ...config,
    id,
    rolls,
    sum,
    total: sum + config.modifier,
    maxDie: Math.max(...rolls),
    minDie: Math.min(...rolls),
  };
}

function expectedValue(count: D4Count, modifier: number): string {
  return (count * 2.5 + modifier).toFixed(1);
}

function toneOfFace(value: number): DieTone {
  if (value === 4) return 'critical';
  if (value === 1) return 'fumble';
  return 'normal';
}

interface TetrahedronDieProps {
  value: number;
  size: 'lg' | 'md';
  tone: DieTone;
  rotateClass?: string;
}

/** 经典三角锥四面体 d4 SVG：主等边轮廓叠加轻盈棱线与居中点数 */
function TetrahedronDie({ value, size, tone, rotateClass = 'rotate-0' }: TetrahedronDieProps) {
  const sizeClass = size === 'lg' ? 'w-28 h-28 sm:w-32 sm:h-32' : 'w-20 h-20 sm:w-24 sm:h-24';
  return (
    <svg
      viewBox="0 0 100 100"
      className={`${sizeClass} shrink-0 transition-transform duration-75 ${rotateClass}`}
      aria-hidden="true"
    >
      <polygon
        points="50,6 95,88 5,88"
        strokeWidth="4"
        strokeLinejoin="round"
        className={POLY_TONE[tone]}
      />
      {/* 内部三角锥透视棱线，增强四面体立体感 */}
      <line x1="50" y1="6" x2="50" y2="38" strokeWidth="2" className={FACET_TONE[tone]} />
      <line x1="5" y1="88" x2="34" y2="66" strokeWidth="1.5" className={FACET_TONE[tone]} />
      <line x1="95" y1="88" x2="66" y2="66" strokeWidth="1.5" className={FACET_TONE[tone]} />
      <text
        x="50"
        y="65"
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={size === 'lg' ? 34 : 32}
        fontWeight={700}
        className={TEXT_TONE[tone]}
      >
        {value}
      </text>
    </svg>
  );
}

/** d4 专属四面骰掷骰器：三角锥视觉、Space 快捷键连掷、1d4–4d4 + 修正值、D&D 预设、会话频次统计与战报复制 */
export function D4Roller() {
  const t = useTranslations('tools.diceRoller.d4.ui');

  const [count, setCount] = useState<D4Count>(1);
  const [modifier, setModifier] = useState(0);
  const [result, setResult] = useState<D4Result | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [history, setHistory] = useState<D4Result[]>([]);
  const [sessionRolls, setSessionRolls] = useState(0);
  const [sessionTotalSum, setSessionTotalSum] = useState(0);
  const [faceCounts, setFaceCounts] = useState<[number, number, number, number]>([0, 0, 0, 0]);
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

  const finish = useCallback(
    (roll: D4Result) => {
      stopTimers();
      setPreview(null);
      setResult(roll);
      setHistory((current) => [roll, ...current].slice(0, HISTORY_SIZE));
      setSessionRolls((n) => n + 1);
      setSessionTotalSum((s) => s + roll.total);
      setFaceCounts((prev) => {
        const next: [number, number, number, number] = [prev[0], prev[1], prev[2], prev[3]];
        for (const v of roll.rolls) {
          if (v >= 1 && v <= 4) next[v - 1] += 1;
        }
        return next;
      });
    },
    [stopTimers]
  );

  const triggerRoll = useCallback(
    (config: D4Config) => {
      if (timersRef.current.timeout !== undefined) return;
      setIsCopied(false);
      rollIdRef.current += 1;
      const outcome = executeD4Roll(config, rollIdRef.current);

      if (prefersReducedMotion()) {
        finish(outcome);
        return;
      }

      const randomPreview = (): Preview => ({
        values: Array.from({ length: config.count }, () => rollDie(4)),
        rotations: Array.from({ length: config.count }, () => ROTATIONS[randomInt(ROTATIONS.length)]),
      });
      setPreview(randomPreview());
      timersRef.current.interval = window.setInterval(
        () => setPreview(randomPreview()),
        ROLL_TICK_MS
      );
      timersRef.current.timeout = window.setTimeout(() => finish(outcome), ROLL_DURATION_MS);
    },
    [finish]
  );

  const handleRoll = useCallback(() => {
    triggerRoll({ count, modifier });
  }, [count, modifier, triggerRoll]);

  // 空格键快捷连掷（避开输入框与聚焦按钮，避免重复触发或页面滚动）
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || event.repeat || event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'BUTTON' ||
          target.tagName === 'A' ||
          target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      handleRoll();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleRoll]);

  const applyPreset = (nextCount: D4Count, nextModifier: number) => {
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
    setSessionRolls(0);
    setSessionTotalSum(0);
    setFaceCounts([0, 0, 0, 0]);
    setIsCopied(false);
    setCount(1);
    setModifier(0);
  };

  const formulaOf = (roll: D4Config): string => `${roll.count}d4${formatModifier(roll.modifier)}`;

  const summaryOf = (roll: D4Result): string => `${formulaOf(roll)} = ${roll.total}`;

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

  const countOptions: { value: string; label: string }[] = DICE_COUNTS.map((n) => ({
    value: String(n),
    label: `${n}d4`,
  }));

  const presets: { key: string; label: string; count: D4Count; modifier: number }[] = [
    { key: 'dagger', label: t('presetDagger'), count: 1, modifier: 0 },
    { key: 'healing', label: t('presetHealing'), count: 2, modifier: 2 },
    { key: 'missile', label: t('presetMissile'), count: 3, modifier: 3 },
    { key: 'greater', label: t('presetGreaterHealing'), count: 4, modifier: 4 },
  ];

  const totalDiceRolled = faceCounts[0] + faceCounts[1] + faceCounts[2] + faceCounts[3];
  const sessionMean = sessionRolls > 0 ? (sessionTotalSum / sessionRolls).toFixed(2) : null;
  const activeFormula = formulaOf({ count, modifier });

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置区 */}
        <div className="lg:w-2/5 space-y-6 min-w-0">
          <div className="space-y-2">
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
            <p dir="auto" className="text-xs text-neutral-500">
              {t('shortcutHint')}
            </p>
          </div>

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
                    className={`px-3 py-1.5 text-xs sm:text-sm rounded-full border font-medium transition-colors disabled:opacity-60 ${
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

          <OptionToggle
            label={t('countLabel')}
            value={String(count)}
            options={countOptions}
            onChange={(value) => setCount(Number(value) as D4Count)}
          />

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

          <div
            className="min-h-[290px] bg-neutral-50 rounded-lg p-4 flex flex-col items-center justify-center gap-4 text-center"
            aria-live="polite"
            aria-busy={isRolling}
          >
            {preview ? (
              <>
                <div className="flex flex-wrap justify-center gap-3" aria-hidden="true">
                  {preview.values.map((value, index) => (
                    <TetrahedronDie
                      key={index}
                      value={value}
                      size={preview.values.length === 1 ? 'lg' : 'md'}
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
                <button
                  type="button"
                  onClick={handleRoll}
                  aria-label={t('rollAgainButton')}
                  className="flex flex-wrap justify-center gap-3 rounded-xl p-1.5 transition-transform active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                >
                  {result.rolls.map((value, index) => (
                    <TetrahedronDie
                      key={`${result.id}-${index}`}
                      value={value}
                      size={result.count === 1 ? 'lg' : 'md'}
                      tone={toneOfFace(value)}
                    />
                  ))}
                </button>

                <div className="space-y-1">
                  <p className="text-sm font-medium text-neutral-500 tabular-nums" dir="ltr">
                    {formulaOf(result)}
                  </p>
                  <p dir="auto" className="text-sm text-neutral-500">
                    {t('totalLabel')}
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
                  {t('expectedBadge', {
                    formula: formulaOf(result),
                    expected: expectedValue(result.count, result.modifier),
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
                      <p dir="auto">
                        {t('modifierLine', { modifier: formatModifier(result.modifier) })}
                      </p>
                    )}
                  </div>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={handleRoll}
                className="flex flex-col items-center gap-3 rounded-xl p-3 text-center transition-transform hover:scale-[1.02] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
              >
                <TetrahedronDie value={4} size="lg" tone="normal" />
                <p dir="auto" className="text-sm text-neutral-500 max-w-xs">
                  {t('empty', { formula: activeFormula })}
                </p>
              </button>
            )}
          </div>

          {sessionMean !== null && (
            <div className="rounded-lg border border-neutral-200 bg-neutral-50/80 p-3 space-y-3 text-xs sm:text-sm text-neutral-700 tabular-nums">
              <p dir="auto" className="font-medium text-neutral-800">
                {t('sessionStats', {
                  count: sessionRolls,
                  sum: sessionTotalSum,
                  mean: sessionMean,
                })}
              </p>
              <div className="space-y-1.5">
                <p dir="auto" className="text-xs text-neutral-500">
                  {t('frequencyTitle', { dice: totalDiceRolled })}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" dir="ltr">
                  {[1, 2, 3, 4].map((face, idx) => {
                    const hits = faceCounts[idx];
                    const pct = totalDiceRolled > 0 ? Math.round((hits / totalDiceRolled) * 100) : 0;
                    return (
                      <div
                        key={face}
                        className="min-w-0 rounded-md border border-neutral-200 bg-white px-2.5 py-1.5"
                      >
                        <div className="flex items-center justify-between gap-1 text-xs">
                          <span className="font-semibold text-neutral-900">#{face}</span>
                          <span className="text-neutral-600">
                            {hits} ({pct}%)
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 w-full rounded-full bg-neutral-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-primary-500 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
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
                    <span dir="ltr" className="font-medium text-neutral-800 tabular-nums">
                      {summaryOf(entry)}
                    </span>
                    <span dir="ltr" className="text-neutral-500 tabular-nums break-all">
                      [{entry.rolls.join(', ')}]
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
