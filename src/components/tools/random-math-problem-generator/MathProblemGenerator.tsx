'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '@/components/tools/shared/NumberStepper';
import { OptionToggle } from '@/components/tools/shared/OptionToggle';
import { ResultToolbar } from '@/components/tools/shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import { randomInt } from '@/utils/random';

type Operation = 'add' | 'sub' | 'mul' | 'div';
type DifficultyPreset = 'starter' | 'basic' | 'advanced' | 'custom';
type PracticeMode = 'worksheet' | 'quiz';

interface MathProblem {
  id: number;
  a: number;
  b: number;
  op: Operation;
  answer: number;
}

const OPERATIONS: Operation[] = ['add', 'sub', 'mul', 'div'];
const OP_SYMBOLS: Record<Operation, string> = {
  add: '+',
  sub: '−',
  mul: '×',
  div: '÷',
};

const PRESET_RANGES: Record<Exclude<DifficultyPreset, 'custom'>, { min: number; max: number }> = {
  starter: { min: 1, max: 10 },
  basic: { min: 1, max: 20 },
  advanced: { min: 1, max: 100 },
};

const MIN_COUNT = 5;
const MAX_COUNT = 50;
const DEFAULT_COUNT = 20;
const CUSTOM_MIN_LIMIT = 0;
const CUSTOM_MAX_LIMIT = 1000;

/** 返回闭区间 [min, max] 内的均匀随机整数，基于 Web Crypto 拒绝采样 */
function randomInRange(min: number, max: number): number {
  if (max <= min) return min;
  return min + randomInt(max - min + 1);
}

/** 格式化数字答案，消除浮点尾差并保持简洁可读 */
function formatAnswer(value: number): string {
  if (Number.isInteger(value)) return String(value);
  return String(Number(value.toFixed(2)));
}

/** 构造单道算术题；整除模式下通过先采样除数 b 与商 q 再令 a = b × q 严格保证无余数且零循环 */
function createProblem(options: {
  id: number;
  ops: Operation[];
  preset: DifficultyPreset;
  min: number;
  max: number;
  nonNegativeSub: boolean;
  exactDivision: boolean;
}): MathProblem {
  const { id, ops, preset, nonNegativeSub, exactDivision } = options;
  const lo = Math.min(options.min, options.max);
  const hi = Math.max(options.min, options.max);
  const op = ops[randomInt(ops.length)];

  if (op === 'add') {
    const a = randomInRange(lo, hi);
    const b = randomInRange(lo, hi);
    return { id, a, b, op, answer: a + b };
  }

  if (op === 'sub') {
    const x = randomInRange(lo, hi);
    const y = randomInRange(lo, hi);
    const a = nonNegativeSub ? Math.max(x, y) : x;
    const b = nonNegativeSub ? Math.min(x, y) : y;
    return { id, a, b, op, answer: a - b };
  }

  if (op === 'mul') {
    const a = randomInRange(lo, hi);
    const b = randomInRange(lo, hi);
    return { id, a, b, op, answer: a * b };
  }

  // 除法：确保除数 b >= 1，永不除以 0
  const posHi = Math.max(1, hi);
  const posLo = Math.max(1, Math.min(lo, posHi));

  if (exactDivision) {
    let divisorLo = posLo;
    let divisorHi = posHi;
    let quotientLo = posLo;
    let quotientHi = posHi;

    if (preset === 'starter') {
      divisorLo = 1;
      divisorHi = 10;
      quotientLo = 1;
      quotientHi = 10;
    } else if (preset === 'basic') {
      divisorLo = 1;
      divisorHi = 12;
      quotientLo = 1;
      quotientHi = 20;
    } else if (preset === 'advanced') {
      divisorLo = 2;
      divisorHi = 12;
      quotientLo = 2;
      quotientHi = 25;
    } else {
      divisorHi = Math.max(posLo, Math.min(posHi, Math.max(posLo, 20)));
      quotientHi = Math.max(posLo, Math.min(posHi, Math.max(posLo, 25)));
    }

    const b = randomInRange(divisorLo, divisorHi);
    const q = randomInRange(quotientLo, quotientHi);
    const a = b * q;
    return { id, a, b, op, answer: q };
  }

  const a = randomInRange(lo, hi);
  const b = randomInRange(posLo, posHi);
  const answer = Math.round((a / b) * 100) / 100;
  return { id, a, b, op, answer };
}

/** 解析用户输入数字，兼容全角/逗号小数点与 Unicode 负号 */
function parseUserNumber(raw: string): number | null {
  const cleaned = raw.trim().replace(/−/g, '-').replace(/,/g, '.');
  if (!cleaned || !/^-?\d+(\.\d+)?$/.test(cleaned)) return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

function isAnswerCorrect(problem: MathProblem, rawInput: string): boolean {
  const parsed = parseUserNumber(rawInput);
  if (parsed === null) return false;
  if (Number.isInteger(problem.answer)) {
    return parsed === problem.answer;
  }
  return Math.abs(parsed - problem.answer) <= 0.01;
}

export function MathProblemGenerator() {
  const t = useTranslations('tools.mathProblemGenerator.ui');
  const nonNegId = useId();
  const exactDivId = useId();

  const [selectedOps, setSelectedOps] = useState<Operation[]>(['add', 'sub']);
  const [preset, setPreset] = useState<DifficultyPreset>('basic');
  const [customMin, setCustomMin] = useState<number>(1);
  const [customMax, setCustomMax] = useState<number>(50);
  const [count, setCount] = useState<number>(DEFAULT_COUNT);
  const [nonNegativeSub, setNonNegativeSub] = useState<boolean>(true);
  const [exactDivision, setExactDivision] = useState<boolean>(true);
  const [mode, setMode] = useState<PracticeMode>('worksheet');
  const [showAnswers, setShowAnswers] = useState<boolean>(false);

  const [problems, setProblems] = useState<MathProblem[]>([]);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [isGraded, setIsGraded] = useState<boolean>(false);
  const [minOpNotice, setMinOpNotice] = useState<boolean>(false);

  const nextIdRef = useRef(0);

  const activeRange = useMemo(() => {
    if (preset === 'custom') {
      return {
        min: Math.min(customMin, customMax),
        max: Math.max(customMin, customMax),
      };
    }
    return PRESET_RANGES[preset];
  }, [preset, customMin, customMax]);

  const generateBatch = useCallback(
    (override?: {
      ops?: Operation[];
      preset?: DifficultyPreset;
      min?: number;
      max?: number;
      count?: number;
      nonNegativeSub?: boolean;
      exactDivision?: boolean;
    }) => {
      const ops = override?.ops ?? selectedOps;
      const safeOps: Operation[] = ops.length > 0 ? ops : ['add'];
      const effectivePreset = override?.preset ?? preset;
      const min = override?.min ?? activeRange.min;
      const max = override?.max ?? activeRange.max;
      const total = override?.count ?? count;
      const nonNeg = override?.nonNegativeSub ?? nonNegativeSub;
      const exactDiv = override?.exactDivision ?? exactDivision;

      const batch: MathProblem[] = Array.from({ length: total }, () => {
        nextIdRef.current += 1;
        return createProblem({
          id: nextIdRef.current,
          ops: safeOps,
          preset: effectivePreset,
          min,
          max,
          nonNegativeSub: nonNeg,
          exactDivision: exactDiv,
        });
      });

      setProblems(batch);
      setUserAnswers({});
      setIsGraded(false);
    },
    [selectedOps, preset, activeRange.min, activeRange.max, count, nonNegativeSub, exactDivision]
  );

  // 客户端挂载后再生成首批算术题，避免 SSR/CSR 水合不一致
  useEffect(() => {
    generateBatch({
      ops: ['add', 'sub'],
      preset: 'basic',
      min: PRESET_RANGES.basic.min,
      max: PRESET_RANGES.basic.max,
      count: DEFAULT_COUNT,
      nonNegativeSub: true,
      exactDivision: true,
    });
    // 仅挂载时运行一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleOperation = (op: Operation) => {
    if (selectedOps.includes(op)) {
      if (selectedOps.length <= 1) {
        setMinOpNotice(true);
        return;
      }
      setMinOpNotice(false);
      setSelectedOps((prev) => prev.filter((item) => item !== op));
    } else {
      setMinOpNotice(false);
      setSelectedOps((prev) => [...prev, op]);
    }
  };

  const handlePresetChange = (nextPreset: DifficultyPreset) => {
    setPreset(nextPreset);
    if (nextPreset !== 'custom') {
      const nextRange = PRESET_RANGES[nextPreset];
      setCustomMin(nextRange.min);
      setCustomMax(nextRange.max);
    }
  };

  const handleAnswerChange = (problemId: number, value: string) => {
    setUserAnswers((prev) => ({ ...prev, [problemId]: value }));
    if (isGraded) setIsGraded(false);
  };

  const handleResetQuiz = () => {
    setUserAnswers({});
    setIsGraded(false);
  };

  const quizStats = useMemo(() => {
    if (!isGraded || problems.length === 0) return null;
    let correct = 0;
    let unanswered = 0;
    for (const p of problems) {
      const val = (userAnswers[p.id] ?? '').trim();
      if (!val) {
        unanswered += 1;
      } else if (isAnswerCorrect(p, val)) {
        correct += 1;
      }
    }
    const incorrect = problems.length - correct - unanswered;
    const accuracy = Math.round((correct / problems.length) * 100);
    return { correct, incorrect, unanswered, total: problems.length, accuracy };
  }, [isGraded, problems, userAnswers]);

  const getExportText = () => {
    const header = t('exportWorksheetHeader', {
      count: problems.length,
      min: activeRange.min,
      max: activeRange.max,
    });
    const problemLines = problems.map(
      (p, idx) => `${idx + 1}. ${p.a} ${OP_SYMBOLS[p.op]} ${p.b} = ____`
    );
    const answerHeader = t('exportAnswerKeyHeader');
    const answerLines = problems.map((p, idx) => `${idx + 1}. ${formatAnswer(p.answer)}`);
    return [header, '', ...problemLines, '', answerHeader, ...answerLines].join('\n');
  };

  const getExportCsv = () => {
    const headers = [t('csvIndex'), t('csvProblem'), t('csvAnswer')].map(csvCell).join(',');
    const rows = problems.map((p, idx) =>
      [
        String(idx + 1),
        `${p.a} ${OP_SYMBOLS[p.op]} ${p.b}`,
        formatAnswer(p.answer),
      ]
        .map(csvCell)
        .join(',')
    );
    return [headers, ...rows].join('\n');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 min-w-0">
      {/* 配置主卡片 */}
      <div className="card p-4 sm:p-6 bg-white space-y-6 min-w-0">
        {/* 1. 运算类型多选 */}
        <fieldset className="min-w-0 space-y-2.5">
          <legend className="block text-sm font-medium text-neutral-700 break-words">
            {t('operationsLabel')}
          </legend>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {OPERATIONS.map((op) => {
              const active = selectedOps.includes(op);
              return (
                <button
                  key={op}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleOperation(op)}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors min-w-0 ${
                    active
                      ? 'border-primary-600 bg-primary-50 text-primary-700 shadow-sm'
                      : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                  }`}
                >
                  <span
                    dir="ltr"
                    aria-hidden="true"
                    className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-base font-bold ${
                      active ? 'bg-primary-600 text-white' : 'bg-neutral-100 text-neutral-600'
                    }`}
                  >
                    {OP_SYMBOLS[op]}
                  </span>
                  <span className="truncate">{t(`ops.${op}`)}</span>
                </button>
              );
            })}
          </div>
          {minOpNotice && (
            <p role="status" className="text-xs text-amber-700 break-words">
              {t('minOneOpHint')}
            </p>
          )}
        </fieldset>

        {/* 2. 难度预设与自定义数值范围 */}
        <div className="space-y-4 min-w-0">
          <OptionToggle<DifficultyPreset>
            label={t('difficultyLabel')}
            value={preset}
            onChange={handlePresetChange}
            options={[
              { value: 'starter', label: t('presets.starter') },
              { value: 'basic', label: t('presets.basic') },
              { value: 'advanced', label: t('presets.advanced') },
              { value: 'custom', label: t('presets.custom') },
            ]}
          />

          {preset === 'custom' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0">
              <NumberStepper
                label={t('customMinLabel')}
                value={customMin}
                onChange={setCustomMin}
                min={CUSTOM_MIN_LIMIT}
                max={CUSTOM_MAX_LIMIT}
              />
              <NumberStepper
                label={t('customMaxLabel')}
                value={customMax}
                onChange={setCustomMax}
                min={CUSTOM_MIN_LIMIT}
                max={CUSTOM_MAX_LIMIT}
              />
            </div>
          )}
        </div>

        {/* 3. 题量 + 减法非负 / 除法整除开关 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start min-w-0">
          <NumberStepper
            label={t('countLabel', { min: MIN_COUNT, max: MAX_COUNT })}
            value={count}
            onChange={setCount}
            min={MIN_COUNT}
            max={MAX_COUNT}
            hint={t('countHint')}
          />

          <div className="space-y-3 min-w-0">
            <p className="text-sm font-medium text-neutral-700 break-words">{t('rulesLabel')}</p>
            <label
              htmlFor={nonNegId}
              className="flex items-start gap-3 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 cursor-pointer hover:bg-neutral-50"
            >
              <input
                id={nonNegId}
                type="checkbox"
                checked={nonNegativeSub}
                onChange={(e) => setNonNegativeSub(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
              />
              <span className="min-w-0 text-sm">
                <span className="block font-medium text-neutral-800 break-words">
                  {t('nonNegativeSubLabel')}
                </span>
                <span className="block text-xs text-neutral-500 break-words">
                  {t('nonNegativeSubHint')}
                </span>
              </span>
            </label>

            <label
              htmlFor={exactDivId}
              className="flex items-start gap-3 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 cursor-pointer hover:bg-neutral-50"
            >
              <input
                id={exactDivId}
                type="checkbox"
                checked={exactDivision}
                onChange={(e) => setExactDivision(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
              />
              <span className="min-w-0 text-sm">
                <span className="block font-medium text-neutral-800 break-words">
                  {t('exactDivisionLabel')}
                </span>
                <span className="block text-xs text-neutral-500 break-words">
                  {exactDivision ? t('exactDivisionHint') : t('decimalDivisionHint')}
                </span>
              </span>
            </label>
          </div>
        </div>

        {/* 4. 练习模式切换 + 生成按钮 */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-2 border-t border-neutral-100 min-w-0">
          <OptionToggle<PracticeMode>
            label={t('modeLabel')}
            value={mode}
            onChange={(nextMode) => {
              setMode(nextMode);
              setIsGraded(false);
            }}
            options={[
              { value: 'worksheet', label: t('modes.worksheet') },
              { value: 'quiz', label: t('modes.quiz') },
            ]}
          />

          <button
            type="button"
            onClick={() => generateBatch()}
            className="btn btn-primary w-full sm:w-auto px-6 py-2.5 text-base font-semibold shrink-0"
          >
            {t('generateButton')}
          </button>
        </div>
      </div>

      {/* 结果与作答卡片 */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <h2 dir="auto" className="text-lg sm:text-xl font-bold text-neutral-900 break-words">
              {mode === 'worksheet'
                ? t('worksheetTitle', { count: problems.length })
                : t('quizTitle', { count: problems.length })}
            </h2>
            <p dir="auto" className="mt-0.5 text-xs sm:text-sm text-neutral-500 break-words">
              {t('activeRangeBadge', { min: activeRange.min, max: activeRange.max })}
            </p>
          </div>

          {problems.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {mode === 'worksheet' ? (
                <button
                  type="button"
                  onClick={() => setShowAnswers((prev) => !prev)}
                  className={`btn text-sm py-2 px-4 ${
                    showAnswers ? 'btn-primary' : 'btn-secondary'
                  }`}
                >
                  {showAnswers ? t('hideAnswersButton') : t('showAnswersButton')}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setIsGraded(true)}
                    className="btn btn-primary text-sm py-2 px-4"
                  >
                    {t('gradeButton')}
                  </button>
                  <button
                    type="button"
                    onClick={handleResetQuiz}
                    className="btn btn-secondary text-sm py-2 px-4"
                  >
                    {t('resetAnswersButton')}
                  </button>
                </>
              )}

              <ResultToolbar
                getText={getExportText}
                getCsv={getExportCsv}
                fileName="math_problems"
                labels={{
                  copy: t('copyButton'),
                  copied: t('copiedButton'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            </div>
          )}
        </div>

        {/* 在线自测成绩统计栏 */}
        {mode === 'quiz' && quizStats && (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
              quizStats.accuracy >= 80
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : quizStats.accuracy >= 50
                  ? 'border-amber-200 bg-amber-50 text-amber-900'
                  : 'border-rose-200 bg-rose-50 text-rose-900'
            }`}
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold break-words">
                {t('scoreSummary', {
                  correct: quizStats.correct,
                  total: quizStats.total,
                  accuracy: quizStats.accuracy,
                })}
              </p>
              <p className="text-xs opacity-85 mt-0.5 break-words">
                {t('scoreBreakdown', {
                  incorrect: quizStats.incorrect,
                  unanswered: quizStats.unanswered,
                })}
              </p>
            </div>
            <span
              dir="ltr"
              className="inline-flex items-center rounded-lg bg-white/80 px-3 py-1.5 text-lg font-extrabold tabular-nums shadow-sm"
            >
              {quizStats.accuracy}%
            </span>
          </div>
        )}

        {/* 题目网格 */}
        {problems.length === 0 ? (
          <p className="py-10 text-center text-sm text-neutral-500">{t('emptyState')}</p>
        ) : (
          <ol className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
            {problems.map((problem, index) => {
              const rawInput = userAnswers[problem.id] ?? '';
              const trimmed = rawInput.trim();
              const isCorrect = isGraded && trimmed.length > 0 && isAnswerCorrect(problem, rawInput);
              const isWrongOrBlank = isGraded && !isCorrect;
              const answerText = formatAnswer(problem.answer);

              const cardStyle =
                mode === 'quiz' && isGraded
                  ? isCorrect
                    ? 'border-emerald-300 bg-emerald-50/50'
                    : 'border-rose-300 bg-rose-50/50'
                  : 'border-neutral-200 bg-neutral-50/40';

              return (
                <li
                  key={problem.id}
                  className={`rounded-xl border p-3.5 transition-colors min-w-0 ${cardStyle}`}
                >
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        dir="ltr"
                        className="text-xs font-semibold text-neutral-400 tabular-nums shrink-0 w-6"
                      >
                        {index + 1}.
                      </span>
                      <span
                        dir="ltr"
                        className="font-mono text-base sm:text-lg font-semibold text-neutral-900 tabular-nums whitespace-nowrap"
                      >
                        {problem.a} {OP_SYMBOLS[problem.op]} {problem.b} =
                      </span>
                    </div>

                    {mode === 'worksheet' ? (
                      <div className="shrink-0">
                        {showAnswers ? (
                          <span
                            dir="ltr"
                            className="inline-block min-w-[3.25rem] rounded-lg bg-primary-50 border border-primary-200 px-2.5 py-1 text-center font-mono text-base font-bold text-primary-700 tabular-nums"
                          >
                            {answerText}
                          </span>
                        ) : (
                          <span
                            dir="ltr"
                            aria-hidden="true"
                            className="inline-block w-14 border-b-2 border-neutral-300 pb-0.5 text-center text-neutral-300 select-none"
                          >
                            &nbsp;
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          type="text"
                          inputMode="decimal"
                          dir="ltr"
                          value={rawInput}
                          onChange={(e) => handleAnswerChange(problem.id, e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') setIsGraded(true);
                          }}
                          placeholder="?"
                          aria-label={t('answerInputLabel', { index: index + 1 })}
                          className={`w-20 sm:w-24 rounded-lg border px-2.5 py-1.5 text-center font-mono text-base font-semibold tabular-nums outline-none transition-colors ${
                            isGraded
                              ? isCorrect
                                ? 'border-emerald-400 bg-white text-emerald-800'
                                : 'border-rose-400 bg-white text-rose-800'
                              : 'border-neutral-300 bg-white text-neutral-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-100'
                          }`}
                        />
                        {isGraded && (
                          <span
                            aria-label={isCorrect ? t('statusCorrect') : t('statusIncorrect')}
                            className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold shrink-0 ${
                              isCorrect
                                ? 'bg-emerald-600 text-white'
                                : 'bg-rose-600 text-white'
                            }`}
                          >
                            {isCorrect ? '✓' : '✗'}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {mode === 'quiz' && isWrongOrBlank && (
                    <div className="mt-2 ps-8 flex items-center gap-1.5 text-xs font-medium text-rose-700">
                      <span>{t('correctAnswerLabel')}</span>
                      <bdi dir="ltr" className="font-mono font-bold tabular-nums">
                        {answerText}
                      </bdi>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        )}

        {/* 在线自测底部快捷批改按钮（题多时无需回滚顶部） */}
        {mode === 'quiz' && problems.length > 0 && (
          <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-neutral-100">
            <button
              type="button"
              onClick={handleResetQuiz}
              className="btn btn-secondary text-sm py-2 px-4"
            >
              {t('resetAnswersButton')}
            </button>
            <button
              type="button"
              onClick={() => setIsGraded(true)}
              className="btn btn-primary text-sm py-2 px-5"
            >
              {t('gradeButton')}
            </button>
          </div>
        )}

        {/* 练习模式打开答案后的紧凑答案卡速览 */}
        {mode === 'worksheet' && showAnswers && problems.length > 0 && (
          <div className="rounded-xl border border-primary-100 bg-primary-50/40 p-4 space-y-3 min-w-0">
            <h3 dir="auto" className="text-sm font-bold text-primary-900 break-words">
              {t('answerKeyHeading')}
            </h3>
            <ol className="grid grid-cols-2 min-[380px]:grid-cols-4 sm:grid-cols-5 gap-2 text-sm">
              {problems.map((p, idx) => (
                <li
                  key={`key-${p.id}`}
                  dir="ltr"
                  className="rounded-lg bg-white border border-primary-100 px-2.5 py-1.5 font-mono tabular-nums text-neutral-800 flex items-center justify-between gap-1"
                >
                  <span className="text-xs text-neutral-400">#{idx + 1}</span>
                  <span className="font-bold text-primary-700">{formatAnswer(p.answer)}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
