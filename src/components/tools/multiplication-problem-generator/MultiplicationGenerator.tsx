'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '@/components/tools/shared/NumberStepper';
import { OptionToggle } from '@/components/tools/shared/OptionToggle';
import { ResultToolbar } from '@/components/tools/shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  ALL_TABLES,
  DEFAULT_PROBLEM_COUNT,
  MAX_PROBLEM_COUNT,
  MIN_PROBLEM_COUNT,
  TABLE_PRESETS,
  detectActivePreset,
  formatProblemPrompt,
  formatProblemSolution,
  generateMultiplicationBatch,
  gradeMultiplicationBatch,
  type MultiplicationProblem,
  type ProblemStyle,
  type SecondRange,
  type TablePresetId,
} from '@/utils/multiplicationProblems';

type PracticeMode = 'worksheet' | 'quiz';

const DEFAULT_TABLES: number[] = [2, 3, 4, 5, 6, 7, 8, 9];

export function MultiplicationGenerator() {
  const t = useTranslations('tools.multiplicationGenerator.ui');
  const dedupeId = useId();

  const [selectedTables, setSelectedTables] = useState<number[]>(DEFAULT_TABLES);
  const [secondRange, setSecondRange] = useState<SecondRange>('12');
  const [problemStyle, setProblemStyle] = useState<ProblemStyle>('standard');
  const [count, setCount] = useState<number>(DEFAULT_PROBLEM_COUNT);
  const [avoidDuplicates, setAvoidDuplicates] = useState<boolean>(true);
  const [mode, setMode] = useState<PracticeMode>('worksheet');
  const [showAnswers, setShowAnswers] = useState<boolean>(false);

  const [problems, setProblems] = useState<MultiplicationProblem[]>([]);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [isGraded, setIsGraded] = useState<boolean>(false);
  const [minTableNotice, setMinTableNotice] = useState<boolean>(false);

  const nextIdRef = useRef<number>(1);
  const secondMax: 10 | 12 = secondRange === '10' ? 10 : 12;
  const activePreset = useMemo(() => detectActivePreset(selectedTables), [selectedTables]);
  const uniquePoolSize = selectedTables.length * secondMax;

  const generateSet = useCallback(
    (override?: {
      tables?: number[];
      secondMax?: 10 | 12;
      count?: number;
      style?: ProblemStyle;
      avoidDuplicates?: boolean;
    }) => {
      const tables = override?.tables ?? selectedTables;
      const maxSecond = override?.secondMax ?? secondMax;
      const batchCount = override?.count ?? count;
      const style = override?.style ?? problemStyle;
      const dedupe = override?.avoidDuplicates ?? avoidDuplicates;

      const batch = generateMultiplicationBatch({
        tables,
        secondMax: maxSecond,
        count: batchCount,
        style,
        avoidDuplicates: dedupe,
        startId: nextIdRef.current,
      });
      nextIdRef.current += batch.length;

      setProblems(batch);
      setUserAnswers({});
      setIsGraded(false);
    },
    [selectedTables, secondMax, count, problemStyle, avoidDuplicates]
  );

  // 客户端挂载后再生成首批题目，确保 SSR/CSR 零水合差异
  useEffect(() => {
    generateSet({
      tables: DEFAULT_TABLES,
      secondMax: 12,
      count: DEFAULT_PROBLEM_COUNT,
      style: 'standard',
      avoidDuplicates: true,
    });
    // 仅挂载时运行一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleTable = (tableNum: number) => {
    if (selectedTables.includes(tableNum)) {
      if (selectedTables.length <= 1) {
        setMinTableNotice(true);
        return;
      }
      setMinTableNotice(false);
      setSelectedTables((prev) => prev.filter((n) => n !== tableNum));
    } else {
      setMinTableNotice(false);
      setSelectedTables((prev) => [...prev, tableNum].sort((a, b) => a - b));
    }
  };

  const applyPreset = (presetId: TablePresetId) => {
    setMinTableNotice(false);
    const nextTables = [...TABLE_PRESETS[presetId]];
    setSelectedTables(nextTables);
    generateSet({ tables: nextTables });
  };

  const handleAnswerChange = (id: number, value: string) => {
    setUserAnswers((prev) => ({ ...prev, [id]: value }));
    if (isGraded) setIsGraded(false);
  };

  const handleResetQuiz = () => {
    setUserAnswers({});
    setIsGraded(false);
  };

  const gradeSummary = useMemo(() => {
    if (!isGraded || problems.length === 0) return null;
    return gradeMultiplicationBatch(problems, userAnswers);
  }, [isGraded, problems, userAnswers]);

  const tablesSummaryText = useMemo(() => selectedTables.join(', '), [selectedTables]);

  const getExportText = useCallback(() => {
    const header = t('exportHeader', {
      count: problems.length,
      tables: tablesSummaryText,
      range: `1-${secondMax}`,
    });
    const problemLines = problems.map((p, idx) => `${idx + 1}. ${formatProblemPrompt(p)}`);
    const answerLines = problems.map(
      (p, idx) => `${idx + 1}. ${p.answer}  (${formatProblemSolution(p)})`
    );
    return [header, '', ...problemLines, '', t('exportAnswerKeyHeader'), ...answerLines].join('\n');
  }, [problems, secondMax, t, tablesSummaryText]);

  const getExportCsv = useCallback(() => {
    const header = [
      csvCell(t('csvColIndex')),
      csvCell(t('csvColProblem')),
      csvCell(t('csvColAnswer')),
      csvCell(t('csvColFullEquation')),
      csvCell(t('csvColType')),
    ].join(',');

    const rows = problems.map((p, idx) => {
      const typeLabel = p.missing === 'none' ? t('styleShortStandard') : t('styleShortMissing');
      return [
        String(idx + 1),
        csvCell(formatProblemPrompt(p)),
        String(p.answer),
        csvCell(formatProblemSolution(p)),
        csvCell(typeLabel),
      ].join(',');
    });

    return [header, ...rows].join('\n');
  }, [problems, t]);

  const presetButtons: Array<{ id: TablePresetId; label: string }> = [
    { id: 'all', label: t('presets.all') },
    { id: 'starter', label: t('presets.starter') },
    { id: 'intermediate', label: t('presets.intermediate') },
    { id: 'challenge', label: t('presets.challenge') },
  ];

  return (
    <div className="space-y-6 min-w-0">
      {/* 配置面板（打印时自动隐藏） */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0 print:hidden">
        {/* 1. 乘法表选择器 (1–12) 与快捷预设 */}
        <fieldset className="space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <legend dir="auto" className="text-sm font-semibold text-neutral-800 break-words">
              {t('tablesLabel')}
            </legend>
            <span
              dir="auto"
              className="text-xs font-medium text-neutral-500 tabular-nums break-words"
            >
              {t('poolSummary', {
                tables: selectedTables.length,
                pool: uniquePoolSize,
              })}
            </span>
          </div>

          {/* 快捷预设按钮 */}
          <div className="flex flex-wrap gap-2">
            {presetButtons.map((preset) => {
              const isActive = activePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => applyPreset(preset.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors break-words ${
                    isActive
                      ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                      : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-primary-300 hover:bg-primary-50/60'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {/* 1–12 乘法表复选网格 */}
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {ALL_TABLES.map((num) => {
              const checked = selectedTables.includes(num);
              return (
                <button
                  key={num}
                  type="button"
                  aria-pressed={checked}
                  aria-label={t('tableButtonAria', { table: num })}
                  onClick={() => toggleTable(num)}
                  dir="ltr"
                  className={`rounded-lg border py-2 px-2 text-sm font-mono font-semibold tabular-nums transition-colors ${
                    checked
                      ? 'border-primary-600 bg-primary-50 text-primary-800 shadow-sm'
                      : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:bg-neutral-50'
                  }`}
                >
                  ×{num}
                </button>
              );
            })}
          </div>

          {minTableNotice && (
            <p role="alert" dir="auto" className="text-xs font-medium text-amber-700 break-words">
              {t('minTableNotice')}
            </p>
          )}
        </fieldset>

        {/* 2. 第二乘数范围 & 题型切换 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-neutral-100 min-w-0">
          <OptionToggle<SecondRange>
            label={t('secondRangeLabel')}
            value={secondRange}
            onChange={(nextRange) => {
              setSecondRange(nextRange);
              generateSet({ secondMax: nextRange === '10' ? 10 : 12 });
            }}
            options={[
              { value: '12', label: t('secondRange12') },
              { value: '10', label: t('secondRange10') },
            ]}
          />

          <OptionToggle<ProblemStyle>
            label={t('problemStyleLabel')}
            value={problemStyle}
            onChange={(nextStyle) => {
              setProblemStyle(nextStyle);
              generateSet({ style: nextStyle });
            }}
            options={[
              { value: 'standard', label: t('styles.standard') },
              { value: 'missing', label: t('styles.missing') },
              { value: 'mixed', label: t('styles.mixed') },
            ]}
          />
        </div>

        {/* 3. 题量步进器 & 避免重复题 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-neutral-100 items-start min-w-0">
          <NumberStepper
            label={t('countLabel')}
            value={count}
            onChange={setCount}
            min={MIN_PROBLEM_COUNT}
            max={MAX_PROBLEM_COUNT}
            step={5}
            hint={t('countHint')}
          />

          <div className="space-y-2 md:pt-7 min-w-0">
            <label
              htmlFor={dedupeId}
              className="inline-flex items-start gap-2.5 text-sm text-neutral-700 cursor-pointer select-none"
            >
              <input
                id={dedupeId}
                type="checkbox"
                checked={avoidDuplicates}
                onChange={(e) => setAvoidDuplicates(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
              />
              <span dir="auto" className="break-words">
                {t('avoidDuplicatesLabel')}
              </span>
            </label>
            {avoidDuplicates && count > uniquePoolSize && (
              <p dir="auto" className="text-xs text-neutral-500 break-words">
                {t('poolCycleNote', { pool: uniquePoolSize, count })}
              </p>
            )}
          </div>
        </div>

        {/* 4. 练习模式切换 & 生成主按钮 */}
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
                tables: tablesSummaryText,
                range: `1–${secondMax}`,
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
                fileName="multiplication_problems"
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

        {/* 互动答题成绩统计卡 */}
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

        {/* 题目列表网格 */}
        {problems.length === 0 ? (
          <p dir="auto" className="py-10 text-center text-sm text-neutral-500">
            {t('emptyState')}
          </p>
        ) : (
          <ol className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0 print:grid-cols-2 print:gap-2">
            {problems.map((problem, index) => {
              const rawInput = userAnswers[problem.id] ?? '';
              const status = gradeSummary?.statuses[problem.id];
              const isCorrect = isGraded && status === 'correct';
              const isWrongOrBlank = isGraded && status !== 'correct';

              const cardStyle =
                mode === 'quiz' && isGraded
                  ? isCorrect
                    ? 'border-emerald-300 bg-emerald-50/50'
                    : 'border-rose-300 bg-rose-50/50'
                  : 'border-neutral-200 bg-neutral-50/40';

              const renderWorksheetSlot = (val: number) =>
                showAnswers ? (
                  <span className="inline-block min-w-[2.5rem] rounded-md bg-primary-50 border border-primary-200 px-2 py-0.5 text-center font-mono text-base font-bold text-primary-700 tabular-nums">
                    {val}
                  </span>
                ) : (
                  <span
                    aria-hidden="true"
                    className="inline-block w-11 sm:w-12 border-b-2 border-neutral-400 text-center text-transparent select-none"
                  >
                    000
                  </span>
                );

              const renderQuizInput = () => (
                <input
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  value={rawInput}
                  onChange={(e) => handleAnswerChange(problem.id, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') setIsGraded(true);
                  }}
                  placeholder="?"
                  aria-label={t('answerInputAria', { index: index + 1 })}
                  className={`w-14 sm:w-20 rounded-lg border px-2 py-1 text-center font-mono text-base font-semibold tabular-nums outline-none transition-colors ${
                    isGraded
                      ? isCorrect
                        ? 'border-emerald-400 bg-white text-emerald-800'
                        : 'border-rose-400 bg-white text-rose-800'
                      : 'border-neutral-300 bg-white text-neutral-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-100'
                  }`}
                />
              );

              const slotNode =
                mode === 'worksheet' ? renderWorksheetSlot(problem.answer) : renderQuizInput();

              return (
                <li
                  key={problem.id}
                  className={`rounded-xl border p-3 sm:p-3.5 transition-colors min-w-0 break-inside-avoid ${cardStyle}`}
                >
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                      <span
                        dir="ltr"
                        className="text-xs font-semibold text-neutral-400 tabular-nums shrink-0 w-5 sm:w-6"
                      >
                        {index + 1}.
                      </span>
                      <div
                        dir="ltr"
                        className="flex flex-wrap items-center gap-1.5 font-mono text-base sm:text-lg font-semibold text-neutral-900 tabular-nums"
                      >
                        {problem.missing === 'left' ? (
                          <>
                            {slotNode}
                            <span>×</span>
                            <span>{problem.b}</span>
                            <span>=</span>
                            <span>{problem.product}</span>
                          </>
                        ) : problem.missing === 'right' ? (
                          <>
                            <span>{problem.a}</span>
                            <span>×</span>
                            {slotNode}
                            <span>=</span>
                            <span>{problem.product}</span>
                          </>
                        ) : (
                          <>
                            <span>{problem.a}</span>
                            <span>×</span>
                            <span>{problem.b}</span>
                            <span>=</span>
                            {slotNode}
                          </>
                        )}
                      </div>
                    </div>

                    {mode === 'quiz' && isGraded && (
                      <span
                        aria-label={isCorrect ? t('statusCorrect') : t('statusIncorrect')}
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold shrink-0 ${
                          isCorrect ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                        }`}
                      >
                        {isCorrect ? '✓' : '✗'}
                      </span>
                    )}
                  </div>

                  {mode === 'quiz' && isWrongOrBlank && (
                    <div className="mt-2 ps-7 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-rose-700">
                      <span dir="auto">{t('correctAnswerLabel')}</span>
                      <bdi dir="ltr" className="font-mono font-bold tabular-nums">
                        {problem.answer} ({formatProblemSolution(problem)})
                      </bdi>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        )}

        {/* 互动答题底部快捷提交栏 */}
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

        {/* 练习单模式展开答案后的紧凑答案卡 */}
        {mode === 'worksheet' && showAnswers && problems.length > 0 && (
          <div className="rounded-xl border border-primary-100 bg-primary-50/40 p-4 space-y-3 min-w-0 break-inside-avoid">
            <h3 dir="auto" className="text-sm font-bold text-primary-900 break-words">
              {t('answerKeyHeading')}
            </h3>
            <ol className="grid grid-cols-2 min-[380px]:grid-cols-4 sm:grid-cols-5 gap-2 text-sm">
              {problems.map((p, idx) => (
                <li
                  key={`ans-${p.id}`}
                  dir="ltr"
                  className="rounded-lg bg-white border border-primary-100 px-2.5 py-1.5 font-mono tabular-nums text-neutral-800 flex items-center justify-between gap-1"
                >
                  <span className="text-xs text-neutral-400">#{idx + 1}</span>
                  <span className="font-bold text-primary-700">{p.answer}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
