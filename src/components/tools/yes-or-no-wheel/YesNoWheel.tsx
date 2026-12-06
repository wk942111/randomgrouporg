'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { randomInt } from '@/utils/random';
import {
  ANSWER_STYLE,
  CENTER,
  RADIUS,
  buildSegments,
  labelLayout,
  MODE_ANSWERS,
  segmentPath,
  type Answer,
  type WheelMode,
} from './wheelUtils';

const MIN_SETS = 1;
const MAX_SETS = 4;
const DEFAULT_SETS = 3;
const SPIN_DURATION_MS = 4000;
const SPIN_TURNS = 5;
const HISTORY_SIZE = 12;
const ALL_ANSWERS: Answer[] = ['yes', 'no', 'maybe'];

interface HistoryEntry {
  id: number;
  answer: Answer;
}

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

const EMPTY_COUNTS: Record<Answer, number> = { yes: 0, no: 0, maybe: 0 };

export function YesNoWheel() {
  const t = useTranslations('tools.yesNoWheel.ui');
  const locale = useLocale();

  const [mode, setMode] = useState<WheelMode>('yesNo');
  const [sets, setSets] = useState(DEFAULT_SETS);
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState<Answer | null>(null);
  const [counts, setCounts] = useState<Record<Answer, number>>(EMPTY_COUNTS);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const timeoutRef = useRef<number>();
  const historyIdRef = useRef(0);

  useEffect(() => () => window.clearTimeout(timeoutRef.current), []);

  const segments = useMemo(() => buildSegments(mode, sets), [mode, sets]);
  const answers = MODE_ANSWERS[mode];
  const total = counts.yes + counts.no + counts.maybe;

  const percentFormat = useMemo(
    () => new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 }),
    [locale]
  );

  const label = (answer: Answer) => t(`answers.${answer}`);

  /** 先随机决定答案，再随机选一个对应扇区和扇区内的落点（避开边界） */
  const pickTarget = () => {
    const answerIndex = randomInt(answers.length);
    const setIndex = randomInt(sets);
    const segmentIndex = setIndex * answers.length + answerIndex;
    const segmentSize = 360 / segments.length;
    const offset = (15 + randomInt(71)) / 100;
    const localAngle = (segmentIndex + offset) * segmentSize;
    // 指针在顶部：转盘顺时针转 R 度后，指针指向转盘本地角度 (-R mod 360)
    const targetMod = (360 - (localAngle % 360)) % 360;
    return { answer: answers[answerIndex], targetMod };
  };

  const finish = (answer: Answer, normalizedRotation: number) => {
    window.clearTimeout(timeoutRef.current);
    setIsSpinning(false);
    // 关闭过渡后把角度归一到 0–360，视觉上没有变化
    setRotation(normalizedRotation);
    setResult(answer);
    setCounts((current) => ({ ...current, [answer]: current[answer] + 1 }));
    historyIdRef.current += 1;
    const entry = { id: historyIdRef.current, answer };
    setHistory((current) => [entry, ...current].slice(0, HISTORY_SIZE));
  };

  const handleSpin = () => {
    if (isSpinning) return;
    const { answer, targetMod } = pickTarget();

    if (prefersReducedMotion()) {
      finish(answer, targetMod);
      return;
    }

    const currentMod = ((rotation % 360) + 360) % 360;
    const delta = (targetMod - currentMod + 360) % 360;
    setResult(null);
    setIsSpinning(true);
    setRotation(rotation + SPIN_TURNS * 360 + delta);
    timeoutRef.current = window.setTimeout(() => finish(answer, targetMod), SPIN_DURATION_MS);
  };

  /** 快速回答：不转动，直接给出结果（转盘同步指向该答案） */
  const handleQuick = () => {
    if (isSpinning) return;
    const { answer, targetMod } = pickTarget();
    finish(answer, targetMod);
  };

  const handleReset = () => {
    window.clearTimeout(timeoutRef.current);
    setIsSpinning(false);
    setRotation(0);
    setResult(null);
    setCounts(EMPTY_COUNTS);
    setHistory([]);
  };

  const visibleStats = ALL_ANSWERS.filter((answer) => answers.includes(answer) || counts[answer] > 0);

  return (
    <div className="card p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8 lg:items-center">
        {/* 转盘 */}
        <div className="lg:w-1/2 flex justify-center min-w-0">
          <button
            type="button"
            onClick={handleSpin}
            disabled={isSpinning}
            aria-label={t('wheelLabel')}
            className="relative w-full max-w-[340px] aspect-square rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-300 disabled:cursor-wait"
          >
            <div
              className="absolute inset-0"
              style={{
                transform: `rotate(${rotation}deg)`,
                transition: isSpinning
                  ? `transform ${SPIN_DURATION_MS}ms cubic-bezier(0.15, 0.65, 0.1, 1)`
                  : 'none',
                willChange: 'transform',
              }}
            >
              <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-md" aria-hidden="true">
                <circle cx={CENTER} cy={CENTER} r={RADIUS + 3} className="fill-neutral-800" />
                {segments.map((answer, index) => (
                  <path
                    key={index}
                    d={segmentPath(index, segments.length)}
                    className={`${ANSWER_STYLE[answer].fill} stroke-white`}
                    strokeWidth={1.5}
                  />
                ))}
                {segments.map((answer, index) => {
                  const text = label(answer);
                  const layout = labelLayout(index, segments.length, text);
                  return (
                    <g key={`label-${index}`} transform={layout.transform}>
                      <text
                        x={layout.x}
                        y={layout.y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize={layout.fontSize}
                        fontWeight={700}
                        className={ANSWER_STYLE[answer].text}
                      >
                        {text}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
            {/* 中心轴 */}
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[14%] h-[14%] rounded-full bg-white border-4 border-neutral-800 shadow" />
            {/* 顶部指针 */}
            <svg
              viewBox="0 0 30 34"
              className="absolute left-1/2 -top-1 -translate-x-1/2 w-[10%] drop-shadow"
              aria-hidden="true"
            >
              <path d="M3 3 H27 L15 31 Z" className="fill-neutral-900 stroke-white" strokeWidth={2.5} strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        {/* 结果与操作 */}
        <div className="lg:w-1/2 space-y-5 min-w-0">
          <h2 className="text-lg font-medium text-neutral-900">{t('resultTitle')}</h2>
          <div
            className="min-h-[140px] rounded-lg bg-neutral-50 p-4 flex items-center justify-center text-center"
            aria-live="polite"
            aria-busy={isSpinning}
          >
            {isSpinning ? (
              <p className="text-xl text-neutral-500">{t('spinning')}</p>
            ) : result ? (
              <p
                className={`inline-block rounded-2xl border-2 px-6 py-4 text-4xl sm:text-6xl font-bold break-words max-w-full ${ANSWER_STYLE[result].badge}`}
              >
                {label(result)}
              </p>
            ) : (
              <p className="text-neutral-400 px-2">{t('resultEmpty')}</p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleSpin}
              disabled={isSpinning}
              className="btn btn-primary flex-1 text-base disabled:opacity-70"
            >
              {isSpinning ? t('spinning') : t('spinButton')}
            </button>
            <button
              type="button"
              onClick={handleQuick}
              disabled={isSpinning}
              className="btn btn-secondary flex-1 border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 disabled:opacity-60"
            >
              {t('quickButton')}
            </button>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-8 border-t border-neutral-100 pt-6 lg:grid-cols-2">
        {/* 设置 */}
        <div className="space-y-6">
          <h3 className="text-base font-medium text-neutral-900">{t('settingsTitle')}</h3>
          <OptionToggle<WheelMode>
            label={t('modeLabel')}
            value={mode}
            onChange={(next) => {
              if (!isSpinning) setMode(next);
            }}
            options={[
              { value: 'yesNo', label: t('modeYesNo') },
              { value: 'yesNoMaybe', label: t('modeYesNoMaybe') },
            ]}
          />
          <NumberStepper
            label={t('sectionsLabel')}
            value={sets}
            onChange={(next) => {
              if (!isSpinning) setSets(next);
            }}
            min={MIN_SETS}
            max={MAX_SETS}
            hint={t('sectionsHint', { total: segments.length })}
          />
        </div>

        {/* 统计与记录 */}
        <div className="space-y-6 min-w-0">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-medium text-neutral-900">{t('statsTitle')}</h3>
              <span className="text-sm text-neutral-500">{t('statsTotal', { count: total })}</span>
            </div>
            <ul className="space-y-2">
              {visibleStats.map((answer) => {
                const share = total ? counts[answer] / total : 0;
                return (
                  <li key={answer} className="text-sm">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-medium text-neutral-800">{label(answer)}</span>
                      <span className="text-neutral-500 tabular-nums">
                        {counts[answer]} · {percentFormat.format(share)}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-neutral-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${ANSWER_STYLE[answer].bar}`}
                        style={{ width: `${share * 100}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-medium text-neutral-700">{t('historyTitle')}</h3>
            {history.length > 0 ? (
              <ol className="flex flex-wrap gap-2">
                {history.map((entry) => (
                  <li
                    key={entry.id}
                    className={`rounded-full border px-3 py-1 text-sm font-medium ${ANSWER_STYLE[entry.answer].badge}`}
                  >
                    {label(entry.answer)}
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
            disabled={isSpinning || (total === 0 && !result)}
            className="btn btn-secondary border border-neutral-200 bg-white text-neutral-700 hover:text-red-600 hover:border-red-200 disabled:opacity-50"
          >
            {t('resetButton')}
          </button>
        </div>
      </div>
    </div>
  );
}
