'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '../shared/OptionToggle';
import { NumberStepper } from '../shared/NumberStepper';
import { copyText } from '@/utils/download';
import { randomInt } from '@/utils/random';
import { DieFace, type DieSize, type DieTone } from './DieFace';
import {
  DICE_SIDES,
  MAX_DICE,
  MAX_MODIFIER,
  MIN_DICE,
  MIN_MODIFIER,
  PRESETS,
  ROLL_MODES,
  formatModifier,
  notation,
  rollDice,
  rollDie,
  type DiceSides,
  type RollConfig,
  type RollMode,
  type RollResult,
} from './diceUtils';

const HISTORY_SIZE = 10;
const ROLL_DURATION_MS = 700;
const ROLL_TICK_MS = 70;
/** 翻滚时随机使用的轻微旋转 */
const ROTATIONS = ['rotate-6', '-rotate-6', 'rotate-12', '-rotate-12', 'rotate-3', '-rotate-3'];

const DEFAULT_CONFIG: RollConfig = { sides: '6', count: 1, modifier: 0, mode: 'normal' };

interface Preview {
  sides: DiceSides;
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

interface DiceRollerProps {
  /** 默认选中的骰子种类，用于 d20 等子页面 */
  initialSides?: DiceSides;
  /** 默认选中的骰子数量，用于 2-dice 等子页面 */
  initialCount?: number;
  /** 把掷骰按钮放在设置上方（设置项较多的子页面使用） */
  actionsFirst?: boolean;
}

export function DiceRoller({
  initialSides = DEFAULT_CONFIG.sides,
  initialCount = DEFAULT_CONFIG.count,
  actionsFirst = false,
}: DiceRollerProps) {
  const t = useTranslations('tools.diceRoller.ui');
  const safeInitialCount = Math.min(MAX_DICE, Math.max(MIN_DICE, Math.trunc(initialCount)));

  const [sides, setSides] = useState<DiceSides>(initialSides);
  const [count, setCount] = useState(safeInitialCount);
  const [modifier, setModifier] = useState(DEFAULT_CONFIG.modifier);
  const [mode, setMode] = useState<RollMode>(DEFAULT_CONFIG.mode);
  const [result, setResult] = useState<RollResult | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [history, setHistory] = useState<RollResult[]>([]);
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

  const modeLabel = (value: RollMode) => t(`modes.${value}`);

  /** 历史与复制使用的一行摘要，如 “2d6+3 = 11” */
  const summaryOf = (roll: RollResult) => {
    const base = notation(roll.count, roll.sides, roll.modifier);
    const suffix = roll.mode === 'normal' ? '' : ` (${modeLabel(roll.mode)})`;
    return `${base}${suffix} = ${roll.total}`;
  };

  const finish = (roll: RollResult) => {
    stopTimers();
    setPreview(null);
    setResult(roll);
    setHistory((current) => [roll, ...current].slice(0, HISTORY_SIZE));
  };

  const roll = (config: RollConfig) => {
    if (isRolling) return;
    setIsCopied(false);
    rollIdRef.current += 1;
    // 结果在动画开始前就已确定，动画只是视觉效果
    const outcome = rollDice(config, rollIdRef.current);
    if (prefersReducedMotion()) {
      finish(outcome);
      return;
    }

    const sideCount = Number(config.sides);
    const diceShown = outcome.rolls.length;
    const randomPreview = (): Preview => ({
      sides: config.sides,
      values: Array.from({ length: diceShown }, () => rollDie(sideCount)),
      rotations: Array.from({ length: diceShown }, () => ROTATIONS[randomInt(ROTATIONS.length)]),
    });
    setPreview(randomPreview());
    timersRef.current.interval = window.setInterval(() => setPreview(randomPreview()), ROLL_TICK_MS);
    timersRef.current.timeout = window.setTimeout(() => finish(outcome), ROLL_DURATION_MS);
  };

  const handleRoll = () => roll({ sides, count, modifier, mode });

  const handlePreset = (presetCount: number, presetSides: DiceSides) => {
    if (isRolling) return;
    setSides(presetSides);
    setCount(presetCount);
    setMode('normal');
    roll({ sides: presetSides, count: presetCount, modifier, mode: 'normal' });
  };

  const handleReset = () => {
    stopTimers();
    setPreview(null);
    setResult(null);
    setHistory([]);
    setIsCopied(false);
    setSides(initialSides);
    setCount(safeInitialCount);
    setModifier(DEFAULT_CONFIG.modifier);
    setMode(DEFAULT_CONFIG.mode);
  };

  const handleCopy = async () => {
    if (!result) return;
    const text = `${summaryOf(result)}\n${t('copyRolls', { rolls: result.rolls.join(', ') })}`;
    setIsCopied(await copyText(text));
    window.clearTimeout(timersRef.current.copied);
    timersRef.current.copied = window.setTimeout(() => setIsCopied(false), 2000);
  };

  /** 结果中每颗骰子的配色：自然 20 / 自然 1 高亮，优势/劣势中被舍弃的一颗变淡 */
  const toneOf = (roll: RollResult, index: number): DieTone => {
    if (roll.keptIndex !== null && index !== roll.keptIndex) return 'dropped';
    if (roll.sides === '20') {
      const value = roll.rolls[index];
      if (value === 20) return 'critical';
      if (value === 1) return 'fumble';
    }
    return 'normal';
  };

  const diceCountShown = preview ? preview.values.length : result?.rolls.length ?? 0;
  const dieSize: DieSize = diceCountShown === 1 ? 'lg' : diceCountShown <= 4 ? 'md' : 'sm';

  // 单颗 d20（含优势/劣势）才提示自然 20 / 自然 1
  const keptValue =
    result && result.sides === '20' && (result.count === 1 || result.keptIndex !== null)
      ? result.rolls[result.keptIndex ?? 0]
      : null;

  const sideOptions = DICE_SIDES.map((value) => ({ value, label: `d${value}` }));
  const modeOptions = ROLL_MODES.map((value) => ({ value, label: modeLabel(value) }));

  const actions = (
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
  );

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置 */}
        <div className="lg:w-2/5 space-y-6 min-w-0">
          {actionsFirst && actions}

          <div className="space-y-2">
            <p className="block text-sm font-medium text-neutral-700">{t('presetsLabel')}</p>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((preset) => {
                const label = `${preset.count}d${preset.sides}`;
                const isActive = sides === preset.sides && count === preset.count;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => handlePreset(preset.count, preset.sides)}
                    disabled={isRolling}
                    aria-label={t('presetAria', { dice: label })}
                    className={`px-3 py-1.5 text-sm rounded-full border font-medium transition-colors disabled:opacity-60 ${
                      isActive
                        ? 'bg-primary-50 border-primary-300 text-primary-700'
                        : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <OptionToggle label={t('diceTypeLabel')} value={sides} options={sideOptions} onChange={setSides} />

          <NumberStepper
            label={t('countLabel')}
            value={count}
            onChange={setCount}
            min={MIN_DICE}
            max={MAX_DICE}
            hint={t('countHint', { max: MAX_DICE })}
          />

          <NumberStepper
            label={t('modifierLabel')}
            value={modifier}
            onChange={setModifier}
            min={MIN_MODIFIER}
            max={MAX_MODIFIER}
            hint={t('modifierHint')}
          />

          {sides === '20' &&
            (count === 1 ? (
              <div className="space-y-2">
                <OptionToggle label={t('modeLabel')} value={mode} options={modeOptions} onChange={setMode} />
                <p className="text-sm text-neutral-500">{t('modeHint')}</p>
              </div>
            ) : (
              <p className="text-sm text-neutral-500">{t('modeUnavailable')}</p>
            ))}

          {!actionsFirst && actions}
        </div>

        {/* 结果 */}
        <div className="lg:w-3/5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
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
                      sides={preview.sides}
                      value={value}
                      size={dieSize}
                      tone="rolling"
                      rotateClass={preview.rotations[index]}
                    />
                  ))}
                </div>
                <p className="text-sm text-neutral-500">{t('rolling')}</p>
              </>
            ) : result ? (
              <>
                <div className="flex flex-wrap justify-center gap-3">
                  {result.rolls.map((value, index) => (
                    <DieFace
                      key={`${result.id}-${index}`}
                      sides={result.sides}
                      value={value}
                      size={dieSize}
                      tone={toneOf(result, index)}
                    />
                  ))}
                </div>

                <div className="space-y-1">
                  <p className="text-sm font-medium text-neutral-500">
                    {notation(result.count, result.sides, result.modifier)}
                    {result.mode !== 'normal' && ` · ${modeLabel(result.mode)}`}
                  </p>
                  <p className="text-sm text-neutral-500">{t('totalLabel')}</p>
                  <p className="text-6xl font-bold text-neutral-900 leading-none tabular-nums">{result.total}</p>
                </div>

                {keptValue === 20 && (
                  <p className="rounded-full bg-accent-100 px-4 py-1 text-sm font-semibold text-accent-800">
                    {t('naturalTwenty')}
                  </p>
                )}
                {keptValue === 1 && (
                  <p className="rounded-full bg-red-100 px-4 py-1 text-sm font-semibold text-red-700">
                    {t('naturalOne')}
                  </p>
                )}

                <div className="space-y-1 text-sm text-neutral-600 break-words max-w-full">
                  {result.keptIndex !== null ? (
                    <p>
                      {t('advantageDetail', {
                        first: result.rolls[0],
                        second: result.rolls[1],
                        kept: result.sum,
                      })}
                    </p>
                  ) : result.rolls.length > 1 ? (
                    <p>{t('diceSum', { rolls: result.rolls.join(' + '), sum: result.sum })}</p>
                  ) : (
                    <p>{t('singleRoll', { value: result.sum })}</p>
                  )}
                  {result.modifier !== 0 && (
                    <p>{t('modifierLine', { modifier: formatModifier(result.modifier) })}</p>
                  )}
                </div>
              </>
            ) : (
              <p className="text-neutral-400 px-4">{t('empty')}</p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-medium text-neutral-700">{t('historyTitle')}</h3>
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
                    <span className="font-medium text-neutral-800">{summaryOf(entry)}</span>
                    <span className="text-neutral-500 break-all">{entry.rolls.join(', ')}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-neutral-400">{t('historyEmpty', { max: HISTORY_SIZE })}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
