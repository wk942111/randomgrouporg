'use client';

import { useTranslations } from 'next-intl';
import { DieFace, type DieSize, type DieTone } from '../dice-roller/DieFace';
import { DICE_SIDES, type DiceSides } from '../dice-roller/diceUtils';
import { signed, type AbilityScore, type CheckRoll } from './d20Rules';
import { formatBreakdown, formatFormula, formatTerm, totalDice } from './diceFormula';
import type { Outcome, PoolOutcome } from './outcomes';

/** 骰子再多就改用紧凑的数字方块 */
const MAX_DRAWN_DICE = 20;

const CHIP_TONE: Record<DieTone, string> = {
  normal: 'border-primary-400 bg-white text-neutral-900',
  rolling: 'border-primary-200 bg-white text-neutral-500',
  critical: 'border-accent-500 bg-accent-50 text-accent-700',
  fumble: 'border-red-500 bg-red-50 text-red-700',
  dropped: 'border-neutral-200 bg-neutral-100 text-neutral-400 line-through',
};

function NumberChip({ value, tone }: { value: number; tone: DieTone }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center min-w-[1.75rem] h-7 px-1 rounded-md border text-sm font-semibold tabular-nums ${CHIP_TONE[tone]}`}
    >
      {value}
    </span>
  );
}

function toneOf(sides: number, value: number, isKept: boolean, isRolling: boolean): DieTone {
  if (isRolling) return 'rolling';
  if (!isKept) return 'dropped';
  if (sides === 20 && value === 20) return 'critical';
  if (sides === 20 && value === 1) return 'fumble';
  return 'normal';
}

const isDrawable = (sides: number) => (DICE_SIDES as readonly string[]).includes(String(sides));

function Total({ value, isRolling }: { value: number; isRolling: boolean }) {
  const t = useTranslations('tools.dndDiceRoller.ui');
  return (
    <div>
      <p className="text-sm text-neutral-500">{t('totalLabel')}</p>
      <p
        dir="ltr"
        className={`text-6xl font-bold leading-none tabular-nums ${isRolling ? 'text-neutral-300' : 'text-neutral-900'}`}
      >
        {value}
      </p>
    </div>
  );
}

function PoolResult({ outcome, isRolling }: { outcome: PoolOutcome; isRolling: boolean }) {
  const t = useTranslations('tools.dndDiceRoller.ui');
  const { roll, isCritical, name } = outcome;
  const diceCount = totalDice(roll.formula);
  const size: DieSize = diceCount === 1 ? 'lg' : diceCount <= 6 ? 'md' : 'sm';

  return (
    <>
      <Total value={roll.total} isRolling={isRolling} />
      <div className="space-y-2 max-w-full">
        {name && (
          <p className="font-semibold text-neutral-800 break-words" dir="auto">
            {name}
          </p>
        )}
        <p className="font-mono text-sm font-medium text-neutral-600 [overflow-wrap:anywhere]" dir="ltr">
          {formatFormula(roll.formula)}
        </p>
        {isCritical && (
          <p className="inline-block rounded-full bg-accent-100 px-4 py-1 text-sm font-semibold text-accent-800">
            {t('criticalTag')}
          </p>
        )}
      </div>
      <div className="w-full max-h-72 overflow-y-auto space-y-3" dir="ltr">
        {roll.groups.map((group, groupIndex) => {
          const { sides } = group.term;
          const drawn = isDrawable(sides) && diceCount <= MAX_DRAWN_DICE;
          return (
            <div key={groupIndex} className="space-y-1">
              {roll.groups.length > 1 && (
                <p className="text-xs font-medium text-neutral-500">
                  {formatTerm(group.term)} = {group.subtotal}
                </p>
              )}
              <div className="flex flex-wrap justify-center gap-2">
                {group.rolls.map((value, index) => {
                  const tone = toneOf(sides, value, group.kept[index], isRolling);
                  return drawn ? (
                    <DieFace key={index} sides={String(sides) as DiceSides} value={value} size={size} tone={tone} />
                  ) : (
                    <NumberChip key={index} value={value} tone={tone} />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <p className="max-w-full font-mono text-xs text-neutral-500 [overflow-wrap:anywhere]" dir="ltr">
        {formatBreakdown(roll)}
      </p>
    </>
  );
}

function CheckResult({ roll, isRolling }: { roll: CheckRoll; isRolling: boolean }) {
  const t = useTranslations('tools.dndDiceRoller.ui');
  const { kind, rolls, keptIndex, natural, total, target, outcome } = roll;
  const isGood = outcome === 'criticalHit' || outcome === 'hit' || outcome === 'success';
  const isNatural = natural === 20 || natural === 1;

  return (
    <>
      <Total value={total} isRolling={isRolling} />
      <div className="flex flex-wrap justify-center gap-3" dir="ltr">
        {rolls.map((value, index) => (
          <DieFace
            key={index}
            sides="20"
            value={value}
            size={rolls.length === 1 ? 'lg' : 'md'}
            tone={toneOf(20, value, index === keptIndex, isRolling)}
          />
        ))}
      </div>
      <p className="max-w-full text-sm text-neutral-600 break-words">
        <span dir="ltr" className="font-mono">
          d20 [{rolls.map((value, index) => (index === keptIndex ? value : `(${value})`)).join(', ')}]{' '}
          {signed(roll.modifier)}
        </span>
        {roll.mode !== 'normal' && ` · ${t(`modes.${roll.mode}`)}`}
      </p>
      {/* 固定高度，避免有无提示时版面跳动 */}
      <div className={`min-h-[4.5rem] space-y-2 ${isRolling ? 'invisible' : ''}`}>
        {(outcome || isNatural) && (
          <div className="flex flex-wrap items-center justify-center gap-2 text-sm font-semibold">
            {isNatural && (
              <span
                className={`rounded-full px-4 py-1 ${
                  natural === 20 ? 'bg-accent-100 text-accent-800' : 'bg-red-100 text-red-700'
                }`}
              >
                {t(natural === 20 ? 'naturalTwenty' : 'naturalOne')}
              </span>
            )}
            {outcome && (
              <span
                className={`rounded-full px-4 py-1 ${
                  isGood ? 'bg-accent-600 text-white' : 'bg-neutral-700 text-white'
                }`}
              >
                {t(`outcomes.${outcome}`)}
              </span>
            )}
          </div>
        )}
        {target !== null && outcome !== 'criticalHit' && outcome !== 'automaticMiss' && (
          <p className="text-sm text-neutral-600 tabular-nums" dir="ltr">
            {total} {total >= target ? '≥' : '<'} {t(kind === 'attack' ? 'acShort' : 'dcShort')} {target}
          </p>
        )}
        {kind === 'check' && isNatural && <p className="text-sm text-neutral-500">{t('checkNaturalNote')}</p>}
      </div>
    </>
  );
}

function ScoresResult({ scores, isRolling }: { scores: AbilityScore[]; isRolling: boolean }) {
  const t = useTranslations('tools.dndDiceRoller.ui');
  const sum = scores.reduce((total, item) => total + item.score, 0);

  return (
    <>
      <ol className="w-full grid grid-cols-1 min-[400px]:grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
        {scores.map(({ rolls, droppedIndex, score, modifier }, index) => (
          <li key={index} className="min-w-0 rounded-lg border border-neutral-200 bg-white px-2 py-3 space-y-2" dir="ltr">
            <p className="flex items-baseline justify-center gap-2 tabular-nums">
              <span className={`text-3xl font-bold ${isRolling ? 'text-neutral-300' : 'text-neutral-900'}`}>
                {score}
              </span>
              <span className={`font-semibold ${isRolling ? 'text-neutral-300' : 'text-primary-700'}`}>
                {signed(modifier)}
              </span>
            </p>
            <div className="flex flex-wrap justify-center gap-1">
              {rolls.map((value, dieIndex) => (
                <NumberChip
                  key={dieIndex}
                  value={value}
                  tone={toneOf(6, value, dieIndex !== droppedIndex, isRolling)}
                />
              ))}
            </div>
          </li>
        ))}
      </ol>
      <p className={`font-semibold ${isRolling ? 'text-neutral-300' : 'text-neutral-800'}`}>
        {t('scoresTotal', { total: sum })}
      </p>
    </>
  );
}

/** 一次掷骰的可视化结果；翻滚动画期间用同样的结构显示随机预览 */
export function ResultDisplay({ outcome, isRolling }: { outcome: Outcome; isRolling: boolean }) {
  switch (outcome.tab) {
    case 'pool':
      return <PoolResult outcome={outcome} isRolling={isRolling} />;
    case 'check':
      return <CheckResult roll={outcome.roll} isRolling={isRolling} />;
    case 'scores':
      return <ScoresResult scores={outcome.scores} isRolling={isRolling} />;
  }
}
