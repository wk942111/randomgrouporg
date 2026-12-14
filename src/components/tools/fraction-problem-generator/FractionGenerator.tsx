'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '@/components/tools/shared/OptionToggle';
import { ResultToolbar } from '@/components/tools/shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  ALL_OPS,
  DEFAULT_PROBLEM_COUNT,
  OP_SYMBOLS,
  PROBLEM_COUNTS,
  formatAnswerText,
  formatFractionText,
  formatProblemPrompt,
  generateFractionBatch,
  gradeFractionBatch,
  toMixedParts,
  type DifficultyPreset,
  type FractionOp,
  type FractionProblem,
  type FractionValue,
  type ProblemCount,
  type QuizFractionInput,
} from './fractionProblems';

type PracticeMode = 'worksheet' | 'quiz';

const DEFAULT_OPS: FractionOp[] = ['add', 'sub'];

/** 清晰数学排版分数视图（固定 dir="ltr"，确保阿语 RTL 下分子分母与负号顺序正确） */
function FractionView({
  frac,
  asMixed = false,
  highlight = false,
}: {
  frac: FractionValue;
  asMixed?: boolean;
  highlight?: boolean;
}) {
  const tone = highlight ? 'text-primary-700' : 'text-neutral-900';

  if (frac.num === 0) {
    return (
      <span dir="ltr" className={`inline-block font-mono text-base sm:text-lg font-bold tabular-nums ${tone}`}>
        0
      </span>
    );
  }

  if (frac.den === 1) {
    return (
      <span dir="ltr" className={`inline-block font-mono text-base sm:text-lg font-bold tabular-nums ${tone}`}>
        {frac.num}
      </span>
    );
  }

  const mixed = asMixed ? toMixedParts(frac) : null;
  if (mixed) {
    return (
      <span dir="ltr" className={`inline-flex items-center gap-1 font-mono tabular-nums align-middle ${tone}`}>
        <span className="text-base sm:text-lg font-bold">
          {mixed.sign < 0 ? '−' : ''}
          {mixed.whole}
        </span>
        <span className="inline-flex flex-col items-center leading-none">
          <span className="px-1 pb-0.5 text-xs sm:text-sm font-bold">{mixed.num}</span>
          <span className="w-full min-w-[1.1rem] border-t-2 border-current" />
          <span className="px-1 pt-0.5 text-xs sm:text-sm font-bold">{mixed.den}</span>
        </span>
      </span>
    );
  }

  const isNeg = frac.num < 0;
  const absNum = Math.abs(frac.num);

  return (
    <span dir="ltr" className={`inline-flex items-center gap-0.5 font-mono tabular-nums align-middle ${tone}`}>
      {isNeg && <span className="text-base sm:text-lg font-bold">−</span>}
      <span className="inline-flex flex-col items-center leading-none">
        <span className="px-1 pb-0.5 text-xs sm:text-sm font-bold">{absNum}</span>
        <span className="w-full min-w-[1.15rem] border-t-2 border-current" />
        <span className="px-1 pt-0.5 text-xs sm:text-sm font-bold">{frac.den}</span>
      </span>
    </span>
  );
}

export function FractionGenerator() {
  const t = useTranslations('tools.fractionProblemGenerator.ui');
  const nonNegId = useId();
  const simplifyId = useId();

  const [selectedOps, setSelectedOps] = useState<FractionOp[]>(DEFAULT_OPS);
  const [difficulty, setDifficulty] = useState<DifficultyPreset>('like');
  const [nonNegativeSub, setNonNegativeSub] = useState<boolean>(true);
  const [autoSimplify, setAutoSimplify] = useState<boolean>(true);
  const [count, setCount] = useState<ProblemCount>(DEFAULT_PROBLEM_COUNT);
  const [mode, setMode] = useState<PracticeMode>('worksheet');
  const [showAnswers, setShowAnswers] = useState<boolean>(false);

  const [problems, setProblems] = useState<FractionProblem[]>([]);
  const [expandedSteps, setExpandedSteps] = useState<Record<number, boolean>>({});
  const [userAnswers, setUserAnswers] = useState<Record<number, QuizFractionInput>>({});
  const [isGraded, setIsGraded] = useState<boolean>(false);
  const [minOpNotice, setMinOpNotice] = useState<boolean>(false);

  const nextIdRef = useRef<number>(1);
  const isAllMixed = selectedOps.length === ALL_OPS.length;

  const generateSet = useCallback(
    (override?: {
      ops?: FractionOp[];
      difficulty?: DifficultyPreset;
      nonNegativeSub?: boolean;
      count?: ProblemCount;
    }) => {
      const ops = override?.ops ?? selectedOps;
      const diff = override?.difficulty ?? difficulty;
      const nonNeg = override?.nonNegativeSub ?? nonNegativeSub;
      const batchCount = override?.count ?? count;

      const batch = generateFractionBatch({
        ops,
        difficulty: diff,
        nonNegativeSub: nonNeg,
        count: batchCount,
        startId: nextIdRef.current,
      });
      nextIdRef.current += batch.length;

      setProblems(batch);
      setExpandedSteps({});
      setUserAnswers({});
      setIsGraded(false);
    },
    [selectedOps, difficulty, nonNegativeSub, count]
  );

  // 客户端挂载后再生成首批题目，保证 SSR/CSR 零水合差异
  useEffect(() => {
    generateSet({
      ops: DEFAULT_OPS,
      difficulty: 'like',
      nonNegativeSub: true,
      count: DEFAULT_PROBLEM_COUNT,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleOp = (op: FractionOp) => {
    if (selectedOps.includes(op)) {
      if (selectedOps.length <= 1) {
        setMinOpNotice(true);
        return;
      }
      setMinOpNotice(false);
      const next = selectedOps.filter((item) => item !== op);
      setSelectedOps(next);
      generateSet({ ops: next });
    } else {
      setMinOpNotice(false);
      const next = ALL_OPS.filter((item) => selectedOps.includes(item) || item === op);
      setSelectedOps(next);
      generateSet({ ops: next });
    }
  };

  const selectMixedAll = () => {
    setMinOpNotice(false);
    const next: FractionOp[] = [...ALL_OPS];
    setSelectedOps(next);
    generateSet({ ops: next });
  };

  const toggleStepHint = (id: number) => {
    setExpandedSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleQuizInputChange = (id: number, field: 'num' | 'den', value: string) => {
    setUserAnswers((prev) => {
      const cur = prev[id] ?? { num: '', den: '' };
      return { ...prev, [id]: { ...cur, [field]: value } };
    });
    if (isGraded) setIsGraded(false);
  };

  const handleResetQuiz = () => {
    setUserAnswers({});
    setIsGraded(false);
  };

  const gradeSummary = useMemo(() => {
    if (!isGraded || problems.length === 0) return null;
    return gradeFractionBatch(problems, userAnswers);
  }, [isGraded, problems, userAnswers]);

  const opsSummaryText = useMemo(
    () => selectedOps.map((op) => OP_SYMBOLS[op]).join(' '),
    [selectedOps]
  );

  const difficultyLabel = useMemo(() => t(`difficulties.${difficulty}`), [difficulty, t]);

  const buildStepLines = useCallback(
    (p: FractionProblem): string[] => {
      const steps: string[] = [];
      const leftImp = `${p.left.num}/${p.left.den}`;
      const rightImp = `${p.right.num}/${p.right.den}`;
      const sym = OP_SYMBOLS[p.op];

      if (p.leftAsMixed || p.rightAsMixed) {
        steps.push(
          t('stepConvertMixed', {
            expr: `${leftImp} ${sym} ${rightImp}`,
          })
        );
      }

      if (p.op === 'add' || p.op === 'sub') {
        const lcmVal = p.commonDenominator ?? p.left.den;
        const lNum = p.leftScaledNum ?? p.left.num;
        const rNum = p.rightScaledNum ?? p.right.num;
        if (p.left.den !== p.right.den) {
          steps.push(
            t('stepCommonDen', {
              lcm: lcmVal,
              expr: `${lNum}/${lcmVal} ${sym} ${rNum}/${lcmVal}`,
            })
          );
        }
        steps.push(
          t('stepCombineNum', {
            expr: `${lNum} ${sym} ${rNum} = ${p.rawResult.num} -> ${p.rawResult.num}/${p.rawResult.den}`,
          })
        );
      } else if (p.op === 'mul') {
        steps.push(
          t('stepMultiplyAcross', {
            expr: `(${p.left.num} × ${p.right.num}) / (${p.left.den} × ${p.right.den}) = ${p.rawResult.num}/${p.rawResult.den}`,
          })
        );
      } else {
        steps.push(
          t('stepFlipMultiply', {
            expr: `${leftImp} × ${p.right.den}/${p.right.num} = ${p.rawResult.num}/${p.rawResult.den}`,
          })
        );
      }

      const simpStr = formatFractionText(p.simplified, false);
      if (p.rawResult.num === 0) {
        steps.push(t('stepAlreadyReduced', { result: '0' }));
      } else if (p.gcdUsed > 1) {
        steps.push(
          t('stepSimplifyGcd', {
            gcd: p.gcdUsed,
            raw: `${p.rawResult.num}/${p.rawResult.den}`,
            result: simpStr,
          })
        );
      } else {
        steps.push(t('stepAlreadyReduced', { result: simpStr }));
      }

      if (p.mixedParts) {
        steps.push(
          t('stepToMixed', {
            improper: simpStr,
            mixed: formatFractionText(p.simplified, true),
          })
        );
      }

      return steps;
    },
    [t]
  );

  const getExportText = useCallback(() => {
    const header = t('exportHeader', {
      count: problems.length,
      ops: opsSummaryText,
      difficulty: difficultyLabel,
    });
    const problemLines = problems.map((p, idx) => `${idx + 1}. ${formatProblemPrompt(p)}`);
    const answerLines = problems.map(
      (p, idx) => `${idx + 1}. ${formatAnswerText(p, autoSimplify)}`
    );
    return [header, '', ...problemLines, '', t('exportAnswerKeyHeader'), ...answerLines].join('\n');
  }, [problems, opsSummaryText, difficultyLabel, autoSimplify, t]);

  const getExportCsv = useCallback(() => {
    const header = [
      csvCell(t('csvColIndex')),
      csvCell(t('csvColProblem')),
      csvCell(t('csvColOperation')),
      csvCell(t('csvColSimplified')),
      csvCell(t('csvColMixed')),
    ].join(',');

    const rows = problems.map((p, idx) => {
      const simplifiedStr = formatFractionText(p.simplified, false);
      const mixedStr = p.mixedParts ? formatFractionText(p.simplified, true) : simplifiedStr;
      return [
        String(idx + 1),
        csvCell(formatProblemPrompt(p)),
        csvCell(t(`ops.${p.op}`)),
        csvCell(simplifiedStr),
        csvCell(mixedStr),
      ].join(',');
    });

    return [header, ...rows].join('\n');
  }, [problems, t]);

  return (
    <div className="space-y-6 min-w-0">
      {/* 配置面板（打印时隐藏） */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0 print:hidden">
        {/* 1. 运算类型多选 + 混合运算快捷切换 */}
        <fieldset className="space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <legend dir="auto" className="text-sm font-semibold text-neutral-800 break-words">
              {t('opsLabel')}
            </legend>
            <button
              type="button"
              aria-pressed={isAllMixed}
              onClick={selectMixedAll}
              className={`rounded-lg border px-3 py-1 text-xs font-medium transition-colors ${
                isAllMixed
                  ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                  : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-primary-300 hover:bg-primary-50/60'
              }`}
            >
              {t('opsMixedButton')}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {ALL_OPS.map((op) => {
              const checked = selectedOps.includes(op);
              return (
                <button
                  key={op}
                  type="button"
                  aria-pressed={checked}
                  onClick={() => toggleOp(op)}
                  className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors flex items-center justify-center gap-1.5 min-w-0 ${
                    checked
                      ? 'border-primary-600 bg-primary-50 text-primary-800 shadow-sm'
                      : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:bg-neutral-50'
                  }`}
                >
                  <span dir="ltr" className="font-mono text-base font-bold shrink-0">
                    {OP_SYMBOLS[op]}
                  </span>
                  <span dir="auto" className="truncate">
                    {t(`ops.${op}`)}
                  </span>
                </button>
              );
            })}
          </div>

          {minOpNotice && (
            <p role="alert" dir="auto" className="text-xs font-medium text-amber-700 break-words">
              {t('minOpNotice')}
            </p>
          )}
        </fieldset>

        {/* 2. 分母难度预设 & 题目数量 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-3 border-t border-neutral-100 min-w-0">
          <OptionToggle<DifficultyPreset>
            label={t('difficultyLabel')}
            value={difficulty}
            onChange={(nextDiff) => {
              setDifficulty(nextDiff);
              generateSet({ difficulty: nextDiff });
            }}
            options={[
              { value: 'like', label: t('difficulties.like') },
              { value: 'unlike', label: t('difficulties.unlike') },
              { value: 'advanced', label: t('difficulties.advanced') },
            ]}
          />

          <fieldset className="min-w-0 space-y-2">
            <legend dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
              {t('countLabel')}
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {PROBLEM_COUNTS.map((num) => {
                const isActive = count === num;
                return (
                  <button
                    key={num}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      setCount(num);
                      generateSet({ count: num });
                    }}
                    dir="ltr"
                    className={`rounded-lg border px-3 py-2 text-sm font-mono font-semibold tabular-nums transition-colors ${
                      isActive
                        ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                        : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-primary-300'
                    }`}
                  >
                    {num}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        {/* 3. 开关选项：非负减法 & 自动最简分数与带分数 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-neutral-100 min-w-0">
          <label
            htmlFor={nonNegId}
            className="inline-flex items-start gap-2.5 text-sm text-neutral-700 cursor-pointer select-none min-w-0"
          >
            <input
              id={nonNegId}
              type="checkbox"
              checked={nonNegativeSub}
              onChange={(e) => {
                const checked = e.target.checked;
                setNonNegativeSub(checked);
                generateSet({ nonNegativeSub: checked });
              }}
              className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
            />
            <span dir="auto" className="break-words">
              {t('nonNegativeSubLabel')}
            </span>
          </label>

          <label
            htmlFor={simplifyId}
            className="inline-flex items-start gap-2.5 text-sm text-neutral-700 cursor-pointer select-none min-w-0"
          >
            <input
              id={simplifyId}
              type="checkbox"
              checked={autoSimplify}
              onChange={(e) => setAutoSimplify(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
            />
            <span dir="auto" className="break-words">
              {t('autoSimplifyLabel')}
            </span>
          </label>
        </div>

        {/* 4. 练习模式切换 & 主生成按钮 */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-3 border-t border-neutral-100 min-w-0">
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
            onClick={() => generateSet()}
            className="btn btn-primary w-full sm:w-auto px-6 py-2.5 text-base font-semibold shrink-0"
          >
            {t('generateButton')}
          </button>
        </div>
      </div>

      {/* 结果与作答区 */}
      <div
        aria-live="polite"
        className="card p-4 sm:p-6 bg-white space-y-5 min-w-0 print:border-0 print:shadow-none print:p-0"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {mode === 'worksheet'
                ? t('worksheetHeading', { count: problems.length })
                : t('quizHeading', { count: problems.length })}
            </h2>
            <p dir="auto" className="mt-0.5 text-xs sm:text-sm text-neutral-500 break-words">
              {t('activeConfigBadge', {
                ops: opsSummaryText,
                difficulty: difficultyLabel,
              })}
            </p>
          </div>

          {problems.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 print:hidden">
              {mode === 'worksheet' ? (
                <>
                  <button
                    type="button"
                    onClick={() => setShowAnswers((prev) => !prev)}
                    className={`btn text-sm py-2 px-4 ${
                      showAnswers ? 'btn-primary' : 'btn-secondary'
                    }`}
                  >
                    {showAnswers ? t('hideAnswersButton') : t('showAnswersButton')}
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="btn btn-secondary text-sm py-2 px-4"
                  >
                    {t('printButton')}
                  </button>
                </>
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
                    {t('resetButton')}
                  </button>
                </>
              )}

              <ResultToolbar
                getText={getExportText}
                getCsv={getExportCsv}
                fileName="fraction_problems"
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

        {/* 在线答题模式输入提示 */}
        {mode === 'quiz' && problems.length > 0 && (
          <p dir="auto" className="text-xs text-neutral-500 break-words print:hidden">
            {t('quizInputHint')}
          </p>
        )}

        {/* 在线答题成绩统计卡 */}
        {mode === 'quiz' && gradeSummary && (
          <div
            role="status"
            className={`rounded-xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
              gradeSummary.accuracy >= 80
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : gradeSummary.accuracy >= 50
                  ? 'border-amber-200 bg-amber-50 text-amber-900'
                  : 'border-rose-200 bg-rose-50 text-rose-900'
            }`}
          >
            <div className="min-w-0">
              <p dir="auto" className="text-sm font-semibold break-words">
                {t('scoreSummary', {
                  correct: gradeSummary.correct,
                  total: gradeSummary.total,
                  accuracy: gradeSummary.accuracy,
                })}
              </p>
              <p dir="auto" className="text-xs opacity-85 mt-0.5 break-words">
                {t('scoreBreakdown', {
                  incorrect: gradeSummary.incorrect,
                  unanswered: gradeSummary.unanswered,
                })}
              </p>
            </div>
            <span
              dir="ltr"
              className="inline-flex items-center rounded-lg bg-white/85 px-3 py-1.5 text-lg font-extrabold tabular-nums shadow-sm"
            >
              {gradeSummary.accuracy}%
            </span>
          </div>
        )}

        {/* 题目卡片网格 */}
        {problems.length === 0 ? (
          <p dir="auto" className="py-10 text-center text-sm text-neutral-500">
            {t('emptyState')}
          </p>
        ) : (
          <ol className="grid grid-cols-1 md:grid-cols-2 gap-3 min-w-0 print:grid-cols-2 print:gap-2">
            {problems.map((problem, index) => {
              const input = userAnswers[problem.id] ?? { num: '', den: '' };
              const status = gradeSummary?.statuses[problem.id];
              const isCorrect = isGraded && (status === 'correct' || status === 'equivalent');
              const isEquivalentNotReduced = isGraded && status === 'equivalent';
              const isWrongOrBlank = isGraded && !isCorrect;
              const isStepOpen = Boolean(expandedSteps[problem.id]);

              const cardStyle =
                mode === 'quiz' && isGraded
                  ? isCorrect
                    ? 'border-emerald-300 bg-emerald-50/50'
                    : 'border-rose-300 bg-rose-50/50'
                  : 'border-neutral-200 bg-neutral-50/40';

              const answerFrac = autoSimplify ? problem.simplified : problem.rawResult;

              return (
                <li
                  key={problem.id}
                  className={`rounded-xl border p-3 sm:p-4 transition-colors min-w-0 break-inside-avoid space-y-2.5 ${cardStyle}`}
                >
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        dir="ltr"
                        className="text-xs font-semibold text-neutral-400 tabular-nums shrink-0 w-5"
                      >
                        {index + 1}.
                      </span>

                      {/* 数学表达式（始终 LTR） */}
                      <div
                        dir="ltr"
                        className="flex flex-wrap items-center gap-2 sm:gap-2.5 min-w-0"
                      >
                        <FractionView frac={problem.left} asMixed={problem.leftAsMixed} />
                        <span className="font-mono text-base sm:text-lg font-bold text-primary-700">
                          {OP_SYMBOLS[problem.op]}
                        </span>
                        <FractionView frac={problem.right} asMixed={problem.rightAsMixed} />
                        <span className="font-mono text-base sm:text-lg font-bold text-neutral-500">
                          =
                        </span>

                        {mode === 'worksheet' ? (
                          showAnswers ? (
                            <div className="inline-flex flex-wrap items-center gap-1.5 rounded-lg bg-primary-50 border border-primary-200 px-2.5 py-1">
                              <FractionView frac={answerFrac} highlight />
                              {autoSimplify && problem.mixedParts && (
                                <>
                                  <span className="font-mono text-xs text-primary-500 font-bold">
                                    =
                                  </span>
                                  <FractionView frac={problem.simplified} asMixed highlight />
                                </>
                              )}
                            </div>
                          ) : (
                            <span
                              aria-hidden="true"
                              className="inline-block w-12 sm:w-14 border-b-2 border-neutral-400 text-center text-transparent select-none"
                            >
                              0/0
                            </span>
                          )
                        ) : (
                          <div className="inline-flex flex-col items-center gap-1">
                            <input
                              type="text"
                              inputMode="numeric"
                              dir="ltr"
                              value={input.num}
                              onChange={(e) =>
                                handleQuizInputChange(problem.id, 'num', e.target.value)
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') setIsGraded(true);
                              }}
                              placeholder={t('numPlaceholder')}
                              aria-label={t('numInputAria', { index: index + 1 })}
                              className={`w-12 sm:w-14 rounded border px-1.5 py-0.5 text-center font-mono text-sm font-semibold tabular-nums outline-none transition-colors ${
                                isGraded
                                  ? isCorrect
                                    ? 'border-emerald-400 bg-white text-emerald-800'
                                    : 'border-rose-400 bg-white text-rose-800'
                                  : 'border-neutral-300 bg-white text-neutral-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-100'
                              }`}
                            />
                            <span className="w-12 sm:w-14 border-t-2 border-neutral-700" />
                            <input
                              type="text"
                              inputMode="numeric"
                              dir="ltr"
                              value={input.den}
                              onChange={(e) =>
                                handleQuizInputChange(problem.id, 'den', e.target.value)
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') setIsGraded(true);
                              }}
                              placeholder={t('denPlaceholder')}
                              aria-label={t('denInputAria', { index: index + 1 })}
                              className={`w-12 sm:w-14 rounded border px-1.5 py-0.5 text-center font-mono text-sm font-semibold tabular-nums outline-none transition-colors ${
                                isGraded
                                  ? isCorrect
                                    ? 'border-emerald-400 bg-white text-emerald-800'
                                    : 'border-rose-400 bg-white text-rose-800'
                                  : 'border-neutral-300 bg-white text-neutral-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-100'
                              }`}
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 右侧操作：练习卷逐题分步提示按钮 / 答题状态徽章 */}
                    {mode === 'worksheet' ? (
                      <button
                        type="button"
                        aria-expanded={isStepOpen}
                        onClick={() => toggleStepHint(problem.id)}
                        className="shrink-0 rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-600 hover:border-primary-300 hover:text-primary-700 transition-colors print:hidden"
                      >
                        {isStepOpen ? t('hideStepsButton') : t('showStepsButton')}
                      </button>
                    ) : (
                      isGraded && (
                        <span
                          aria-label={isCorrect ? t('statusCorrect') : t('statusIncorrect')}
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold shrink-0 ${
                            isCorrect ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                          }`}
                        >
                          {isCorrect ? '✓' : '✗'}
                        </span>
                      )
                    )}
                  </div>

                  {/* 练习卷模式：逐题分步化简提示面板 */}
                  {mode === 'worksheet' && isStepOpen && (
                    <div className="ms-6 rounded-lg border border-primary-100 bg-primary-50/50 p-2.5 space-y-1 text-xs text-neutral-700 print:hidden">
                      {buildStepLines(problem).map((line, sIdx) => (
                        <p key={sIdx} dir="auto" className="break-words leading-relaxed">
                          <span dir="ltr" className="font-mono font-semibold text-primary-700 me-1">
                            {sIdx + 1}.
                          </span>
                          {line}
                        </p>
                      ))}
                    </div>
                  )}

                  {/* 在线答题模式：等价分数最简提示 */}
                  {mode === 'quiz' && isEquivalentNotReduced && (
                    <div className="ps-7 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-emerald-700">
                      <span dir="auto">{t('equivalentNote')}</span>
                      <bdi dir="ltr" className="font-mono font-bold tabular-nums">
                        {formatAnswerText(problem, true)}
                      </bdi>
                    </div>
                  )}

                  {/* 在线答题模式：错题/未答参考答案 */}
                  {mode === 'quiz' && isWrongOrBlank && (
                    <div className="ps-7 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-rose-700">
                      <span dir="auto">{t('correctAnswerLabel')}</span>
                      <bdi dir="ltr" className="font-mono font-bold tabular-nums">
                        {formatAnswerText(problem, true)}
                      </bdi>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        )}

        {/* 在线答题模式底部快捷判分栏 */}
        {mode === 'quiz' && problems.length > 0 && (
          <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-neutral-100 print:hidden">
            <button
              type="button"
              onClick={handleResetQuiz}
              className="btn btn-secondary text-sm py-2 px-4"
            >
              {t('resetButton')}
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

        {/* 练习卷模式展开答案后的紧凑参考答案卡 */}
        {mode === 'worksheet' && showAnswers && problems.length > 0 && (
          <div className="rounded-xl border border-primary-100 bg-primary-50/40 p-4 space-y-3 min-w-0 break-inside-avoid">
            <h3 dir="auto" className="text-sm font-bold text-primary-900 break-words">
              {t('answerKeyHeading')}
            </h3>
            <ol className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 text-xs sm:text-sm">
              {problems.map((p, idx) => (
                <li
                  key={`ans-${p.id}`}
                  dir="ltr"
                  className="rounded-lg bg-white border border-primary-100 px-2.5 py-1.5 font-mono tabular-nums text-neutral-800 flex items-center justify-between gap-1.5 min-w-0"
                >
                  <span className="text-xs text-neutral-400 shrink-0">#{idx + 1}</span>
                  <span className="font-bold text-primary-700 truncate">
                    {formatAnswerText(p, autoSimplify)}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
