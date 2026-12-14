'use client';

import { useId, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '@/components/tools/shared/OptionToggle';
import { NumberStepper } from '@/components/tools/shared/NumberStepper';
import { ResultToolbar } from '@/components/tools/shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  ROMAN_MAX,
  ROMAN_MIN,
  ROMAN_RANGE_PRESETS,
  clampRomanValue,
  decomposeRoman,
  formatBreakdown,
  generateRomanBatch,
  parseRoman,
  toRoman,
  type GeneratedRomanItem,
  type RangePresetId,
} from './romanNumerals';

type GeneratorMode = 'generate' | 'flashcard';
type FlashcardHideField = 'arabic' | 'roman';

interface QuizAnswerState {
  input: string;
  status: 'idle' | 'correct' | 'incorrect';
}

const CONVERTER_EXAMPLES = [4, 42, 1994, 2026] as const;

export function RomanNumeralGenerator() {
  const t = useTranslations('tools.randomRomanNumeralGenerator.ui');
  const minInputId = useId();
  const maxInputId = useId();
  const uniqueCheckId = useId();
  const breakdownCheckId = useId();
  const convArabicId = useId();
  const convRomanId = useId();
  const batchCounterRef = useRef(0);

  // Generator settings
  const [mode, setMode] = useState<GeneratorMode>('generate');
  const [hideField, setHideField] = useState<FlashcardHideField>('arabic');
  const [preset, setPreset] = useState<RangePresetId>('clockChapter');
  const [minVal, setMinVal] = useState<number>(1);
  const [maxVal, setMaxVal] = useState<number>(100);
  const [minText, setMinText] = useState<string>('1');
  const [maxText, setMaxText] = useState<string>('100');
  const [count, setCount] = useState<number>(6);
  const [unique, setUnique] = useState<boolean>(true);
  const [showBreakdown, setShowBreakdown] = useState<boolean>(true);

  // Generated results & flashcard state
  const [results, setResults] = useState<GeneratedRomanItem[]>([]);
  const [revealedIds, setRevealedIds] = useState<string[]>([]);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, QuizAnswerState>>({});

  // Instant bidirectional converter state
  const [convArabic, setConvArabic] = useState<string>('1994');
  const [convRoman, setConvRoman] = useState<string>('MCMXCIV');
  const [convError, setConvError] = useState<
    null | 'arabicRange' | 'romanInvalidChars' | 'romanNonStandard' | 'romanOutOfRange'
  >(null);
  const [convActiveValue, setConvActiveValue] = useState<number | null>(1994);

  const normalizedMin = Math.min(clampRomanValue(minVal), clampRomanValue(maxVal));
  const normalizedMax = Math.max(clampRomanValue(minVal), clampRomanValue(maxVal));
  const poolSize = normalizedMax - normalizedMin + 1;
  const effectiveCount = unique ? Math.min(count, poolSize) : count;

  const converterSteps = useMemo(
    () => (convActiveValue !== null ? decomposeRoman(convActiveValue) : []),
    [convActiveValue]
  );

  const converterBreakdown = useMemo(
    () =>
      convActiveValue !== null ? formatBreakdown(convActiveValue, converterSteps) : '',
    [convActiveValue, converterSteps]
  );

  const handleSelectPreset = (nextPreset: RangePresetId) => {
    setPreset(nextPreset);
    if (nextPreset === 'custom') return;
    const found = ROMAN_RANGE_PRESETS.find((p) => p.id === nextPreset);
    if (found) {
      setMinVal(found.min);
      setMaxVal(found.max);
      setMinText(String(found.min));
      setMaxText(String(found.max));
    }
  };

  const handleMinChange = (raw: string) => {
    setPreset('custom');
    setMinText(raw);
    const parsed = Number(raw);
    if (raw.trim() !== '' && Number.isFinite(parsed)) {
      setMinVal(clampRomanValue(parsed));
    }
  };

  const handleMaxChange = (raw: string) => {
    setPreset('custom');
    setMaxText(raw);
    const parsed = Number(raw);
    if (raw.trim() !== '' && Number.isFinite(parsed)) {
      setMaxVal(clampRomanValue(parsed));
    }
  };

  const handleMinBlur = () => {
    setMinText(String(minVal));
  };

  const handleMaxBlur = () => {
    setMaxText(String(maxVal));
  };

  const handleGenerate = () => {
    batchCounterRef.current += 1;
    const batch = generateRomanBatch({
      min: normalizedMin,
      max: normalizedMax,
      count,
      unique,
      batchId: batchCounterRef.current,
    });
    setResults(batch);
    setRevealedIds([]);
    setQuizAnswers({});
  };

  const handleClear = () => {
    setResults([]);
    setRevealedIds([]);
    setQuizAnswers({});
  };

  const toggleRevealCard = (id: string) => {
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const allRevealed = results.length > 0 && revealedIds.length === results.length;

  const handleToggleRevealAll = () => {
    if (allRevealed) {
      setRevealedIds([]);
    } else {
      setRevealedIds(results.map((item) => item.id));
    }
  };

  const handleQuizInputChange = (id: string, value: string) => {
    setQuizAnswers((prev) => ({
      ...prev,
      [id]: { input: value, status: 'idle' },
    }));
  };

  const handleCheckCard = (item: GeneratedRomanItem) => {
    const raw = (quizAnswers[item.id]?.input ?? '').trim();
    if (!raw) return;

    let isCorrect = false;
    if (hideField === 'arabic') {
      const parsedNum = Number(raw);
      isCorrect = Number.isInteger(parsedNum) && parsedNum === item.value;
    } else {
      const parsedRoman = parseRoman(raw);
      isCorrect = parsedRoman.ok && parsedRoman.canonical === item.roman;
    }

    setQuizAnswers((prev) => ({
      ...prev,
      [item.id]: {
        input: raw,
        status: isCorrect ? 'correct' : 'incorrect',
      },
    }));
    setRevealedIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
  };

  const correctCount = useMemo(
    () => Object.values(quizAnswers).filter((a) => a.status === 'correct').length,
    [quizAnswers]
  );

  const checkedCount = useMemo(
    () => Object.values(quizAnswers).filter((a) => a.status !== 'idle').length,
    [quizAnswers]
  );

  // Bidirectional converter handlers
  const handleConverterArabicChange = (raw: string) => {
    setConvArabic(raw);
    const trimmed = raw.trim();
    if (!trimmed) {
      setConvRoman('');
      setConvActiveValue(null);
      setConvError(null);
      return;
    }
    if (!/^\d+$/.test(trimmed)) {
      setConvRoman('');
      setConvActiveValue(null);
      setConvError('arabicRange');
      return;
    }
    const num = Number(trimmed);
    if (!Number.isInteger(num) || num < ROMAN_MIN || num > ROMAN_MAX) {
      setConvRoman('');
      setConvActiveValue(null);
      setConvError('arabicRange');
      return;
    }
    setConvRoman(toRoman(num));
    setConvActiveValue(num);
    setConvError(null);
  };

  const handleConverterRomanChange = (raw: string) => {
    const upper = raw.toUpperCase();
    setConvRoman(upper);
    const parsed = parseRoman(upper);
    if (parsed.ok) {
      setConvArabic(String(parsed.value));
      setConvActiveValue(parsed.value);
      setConvError(null);
      return;
    }
    setConvArabic('');
    setConvActiveValue(null);
    if (parsed.reason === 'empty') {
      setConvError(null);
    } else if (parsed.reason === 'invalidChars') {
      setConvError('romanInvalidChars');
    } else if (parsed.reason === 'outOfRange') {
      setConvError('romanOutOfRange');
    } else {
      setConvError('romanNonStandard');
    }
  };

  const applyConverterExample = (num: number) => {
    setConvArabic(String(num));
    setConvRoman(toRoman(num));
    setConvActiveValue(num);
    setConvError(null);
  };

  const buildPlainText = () =>
    results
      .map((item) =>
        showBreakdown ? `${item.roman} = ${item.breakdown}` : `${item.roman} = ${item.value}`
      )
      .join('\n');

  const buildCsv = () => {
    const header = [t('csvRoman'), t('csvArabic'), t('csvBreakdown')].map(csvCell).join(',');
    const rows = results.map((item) =>
      [item.roman, String(item.value), item.breakdown].map(csvCell).join(',')
    );
    return [header, ...rows].join('\n');
  };

  const getPresetLabel = (id: RangePresetId) => t(`presets.${id}`);

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-6">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* Left column: settings */}
        <div className="lg:w-2/5 min-w-0 space-y-5">
          <OptionToggle<GeneratorMode>
            label={t('modeLabel')}
            value={mode}
            onChange={(nextMode) => {
              setMode(nextMode);
              setRevealedIds([]);
              setQuizAnswers({});
            }}
            options={[
              { value: 'generate', label: t('modeGenerate') },
              { value: 'flashcard', label: t('modeFlashcard') },
            ]}
          />

          {mode === 'flashcard' && (
            <OptionToggle<FlashcardHideField>
              label={t('hideFieldLabel')}
              value={hideField}
              onChange={(nextField) => {
                setHideField(nextField);
                setRevealedIds([]);
                setQuizAnswers({});
              }}
              options={[
                { value: 'arabic', label: t('hideArabicOption') },
                { value: 'roman', label: t('hideRomanOption') },
              ]}
            />
          )}

          {/* Range presets */}
          <fieldset className="min-w-0 space-y-2">
            <legend className="block text-sm font-medium text-neutral-700 break-words">
              {t('presetLabel')}
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {ROMAN_RANGE_PRESETS.map((item) => {
                const isActive = preset === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleSelectPreset(item.id)}
                    className={`rounded-lg border px-2.5 py-2 text-start text-xs sm:text-sm transition-colors min-w-0 ${
                      isActive
                        ? 'border-primary-500 bg-primary-50 text-primary-800 font-semibold shadow-sm'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
                    }`}
                  >
                    <span dir="auto" className="block truncate">
                      {getPresetLabel(item.id)}
                    </span>
                    <span
                      dir="ltr"
                      className="block text-[11px] font-mono text-neutral-500 tabular-nums mt-0.5"
                    >
                      {item.min}–{item.max}
                    </span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              aria-pressed={preset === 'custom'}
              onClick={() => handleSelectPreset('custom')}
              className={`w-full rounded-lg border px-3 py-1.5 text-xs sm:text-sm transition-colors ${
                preset === 'custom'
                  ? 'border-primary-500 bg-primary-50 text-primary-800 font-semibold'
                  : 'border-neutral-200 bg-neutral-50 text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {getPresetLabel('custom')}
            </button>
          </fieldset>

          {/* Min & Max custom inputs */}
          <div className="grid grid-cols-2 gap-3 min-w-0">
            <div className="min-w-0 space-y-1.5">
              <label
                htmlFor={minInputId}
                className="block text-xs font-medium text-neutral-700 break-words"
              >
                {t('minLabel')}
              </label>
              <input
                id={minInputId}
                type="number"
                inputMode="numeric"
                dir="ltr"
                min={ROMAN_MIN}
                max={ROMAN_MAX}
                value={minText}
                onChange={(e) => handleMinChange(e.target.value)}
                onBlur={handleMinBlur}
                className="input-field w-full text-sm font-mono tabular-nums"
              />
            </div>
            <div className="min-w-0 space-y-1.5">
              <label
                htmlFor={maxInputId}
                className="block text-xs font-medium text-neutral-700 break-words"
              >
                {t('maxLabel')}
              </label>
              <input
                id={maxInputId}
                type="number"
                inputMode="numeric"
                dir="ltr"
                min={ROMAN_MIN}
                max={ROMAN_MAX}
                value={maxText}
                onChange={(e) => handleMaxChange(e.target.value)}
                onBlur={handleMaxBlur}
                className="input-field w-full text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          <NumberStepper
            label={t('countLabel')}
            value={count}
            onChange={setCount}
            min={1}
            max={50}
            hint={
              unique && count > poolSize
                ? t('countCappedHint', { count: poolSize })
                : t('countHint')
            }
          />

          {/* Switches */}
          <div className="space-y-2.5 rounded-lg border border-neutral-200 bg-neutral-50/70 p-3 min-w-0">
            <label
              htmlFor={uniqueCheckId}
              className="flex items-start gap-2.5 text-sm text-neutral-800 cursor-pointer"
            >
              <input
                id={uniqueCheckId}
                type="checkbox"
                checked={unique}
                onChange={(e) => setUnique(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
              />
              <span dir="auto" className="break-words">
                {t('uniqueToggle')}
              </span>
            </label>
            <label
              htmlFor={breakdownCheckId}
              className="flex items-start gap-2.5 text-sm text-neutral-800 cursor-pointer"
            >
              <input
                id={breakdownCheckId}
                type="checkbox"
                checked={showBreakdown}
                onChange={(e) => setShowBreakdown(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
              />
              <span dir="auto" className="break-words">
                {t('breakdownToggle')}
              </span>
            </label>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={handleGenerate}
              className="btn btn-primary flex-1 min-w-[140px]"
            >
              {mode === 'flashcard'
                ? t('generateQuizButton', { count: effectiveCount })
                : t('generateButton', { count: effectiveCount })}
            </button>
            {results.length > 0 && (
              <button type="button" onClick={handleClear} className="btn btn-secondary">
                {t('clearButton')}
              </button>
            )}
          </div>
        </div>

        {/* Right column: results */}
        <div className="lg:w-3/5 min-w-0 space-y-4" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3 min-w-0">
            <div className="min-w-0">
              <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
                {mode === 'flashcard' ? t('quizResultsTitle') : t('resultsTitle')}
              </h2>
              {results.length > 0 && mode === 'flashcard' && (
                <p dir="auto" className="text-xs text-neutral-500 mt-0.5 break-words">
                  {t('revealedProgress', {
                    revealed: revealedIds.length,
                    total: results.length,
                  })}
                  {checkedCount > 0 && (
                    <span>
                      {' · '}
                      {t('scoreProgress', {
                        correct: correctCount,
                        checked: checkedCount,
                      })}
                    </span>
                  )}
                </p>
              )}
            </div>

            {results.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {mode === 'flashcard' && (
                  <button
                    type="button"
                    onClick={handleToggleRevealAll}
                    className="btn btn-secondary text-sm py-2 px-3"
                  >
                    {allRevealed ? t('hideAllButton') : t('revealAllButton')}
                  </button>
                )}
                <ResultToolbar
                  getText={buildPlainText}
                  getCsv={buildCsv}
                  fileName="random_roman_numerals"
                  labels={{
                    copy: t('copyButton'),
                    copied: t('copied'),
                    exportTxt: t('exportTxt'),
                    exportCsv: t('exportCsv'),
                  }}
                />
              </div>
            )}
          </div>

          {results.length === 0 ? (
            <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50/70 p-5 sm:p-8 text-center space-y-4">
              <div
                dir="ltr"
                className="mx-auto inline-flex flex-col items-center justify-center rounded-xl border-2 border-primary-200 bg-white px-5 py-3 shadow-sm max-w-full"
                aria-hidden="true"
              >
                <span className="font-serif text-2xl sm:text-3xl font-bold tracking-wider text-primary-700">
                  MCMXCIV
                </span>
                <span className="mt-1 text-xs font-mono font-semibold text-neutral-600 tabular-nums">
                  1994 = 1000(M) + 900(CM) + 90(XC) + 4(IV)
                </span>
              </div>
              <p dir="auto" className="text-sm text-neutral-600 max-w-md mx-auto break-words">
                {t('emptyState')}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 min-w-0">
              {results.map((item, idx) => {
                const isRevealed = mode === 'generate' || revealedIds.includes(item.id);
                const maskArabic = mode === 'flashcard' && !isRevealed && hideField === 'arabic';
                const maskRoman = mode === 'flashcard' && !isRevealed && hideField === 'roman';
                const answerState = quizAnswers[item.id] ?? { input: '', status: 'idle' };

                const cardBorder =
                  mode === 'flashcard' && answerState.status === 'correct'
                    ? 'border-emerald-300 bg-emerald-50/40'
                    : mode === 'flashcard' && answerState.status === 'incorrect'
                      ? 'border-rose-300 bg-rose-50/40'
                      : 'border-neutral-200 bg-neutral-50/40';

                return (
                  <article
                    key={item.id}
                    className={`rounded-xl border p-3.5 sm:p-4 transition-colors min-w-0 flex flex-col justify-between gap-3 ${cardBorder}`}
                  >
                    <div className="space-y-2.5 min-w-0">
                      <div className="flex items-center justify-between gap-2 text-xs text-neutral-500">
                        <span dir="ltr" className="font-mono font-semibold tabular-nums">
                          #{idx + 1}
                        </span>
                        {mode === 'flashcard' && answerState.status !== 'idle' && (
                          <span
                            dir="auto"
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              answerState.status === 'correct'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {answerState.status === 'correct'
                              ? t('statusCorrect')
                              : t('statusIncorrect')}
                          </span>
                        )}
                      </div>

                      {/* Primary Numeral Display */}
                      <div className="text-center py-1.5 space-y-1.5 min-w-0">
                        {maskRoman ? (
                          <div
                            dir="ltr"
                            className="mx-auto inline-flex min-w-[5rem] items-center justify-center rounded-lg border-2 border-dashed border-neutral-300 bg-white px-3 py-1.5 text-xl font-serif font-bold text-neutral-400"
                          >
                            ?
                          </div>
                        ) : (
                          <div
                            dir="ltr"
                            className="font-serif text-2xl sm:text-3xl font-bold tracking-wider text-primary-700 break-all leading-tight"
                          >
                            {item.roman}
                          </div>
                        )}

                        {maskArabic ? (
                          <div className="mx-auto inline-flex items-center justify-center rounded-md border border-dashed border-neutral-300 bg-white px-3 py-0.5 text-xs font-medium text-neutral-500">
                            {t('hiddenArabicPlaceholder')}
                          </div>
                        ) : (
                          <div
                            dir="ltr"
                            className="text-base font-mono font-semibold text-neutral-900 tabular-nums"
                          >
                            {item.value}
                          </div>
                        )}
                      </div>

                      {/* Step-by-step breakdown */}
                      {showBreakdown && isRevealed && (
                        <div className="rounded-lg border border-neutral-200/80 bg-white px-2.5 py-2 space-y-1.5 min-w-0">
                          <div
                            dir="ltr"
                            className="text-xs font-mono text-neutral-700 break-words leading-relaxed"
                          >
                            {item.breakdown}
                          </div>
                          <div dir="ltr" className="flex flex-wrap gap-1">
                            {item.steps.map((step, stepIdx) => (
                              <span
                                key={`${item.id}-s-${stepIdx}`}
                                className={`rounded px-1.5 py-0.5 text-[11px] font-mono tabular-nums ${
                                  step.isSubtractive
                                    ? 'bg-amber-100 text-amber-900 font-semibold'
                                    : 'bg-neutral-100 text-neutral-700'
                                }`}
                              >
                                {step.symbol}={step.value}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Flashcard input + verify / flip controls */}
                    {mode === 'flashcard' && (
                      <div className="space-y-2 pt-1 border-t border-neutral-200/70 min-w-0">
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleCheckCard(item);
                          }}
                          className="flex items-center gap-1.5 min-w-0"
                        >
                          <input
                            type="text"
                            dir="ltr"
                            inputMode={hideField === 'arabic' ? 'numeric' : 'text'}
                            value={answerState.input}
                            onChange={(e) => handleQuizInputChange(item.id, e.target.value)}
                            placeholder={
                              hideField === 'arabic'
                                ? t('inputArabicPlaceholder')
                                : t('inputRomanPlaceholder')
                            }
                            aria-label={
                              hideField === 'arabic'
                                ? t('inputArabicPlaceholder')
                                : t('inputRomanPlaceholder')
                            }
                            className="input-field min-w-0 flex-1 py-1.5 px-2.5 text-xs font-mono"
                          />
                          <button
                            type="submit"
                            className="rounded-lg bg-primary-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-primary-700 transition-colors shrink-0"
                          >
                            {t('checkAnswerButton')}
                          </button>
                        </form>
                        <button
                          type="button"
                          onClick={() => toggleRevealCard(item.id)}
                          className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-50 transition-colors"
                        >
                          {isRevealed ? t('hideAnswerButton') : t('revealAnswerButton')}
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Built-in Instant Bidirectional Converter (1–3999) */}
      <div className="border-t border-neutral-200 pt-5 min-w-0 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 min-w-0">
          <div className="min-w-0">
            <h2 dir="auto" className="text-base sm:text-lg font-semibold text-neutral-900 break-words">
              {t('converterTitle')}
            </h2>
            <p dir="auto" className="text-xs sm:text-sm text-neutral-600 break-words mt-0.5">
              {t('converterSubtitle')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span dir="auto" className="text-xs text-neutral-500">
              {t('converterTryLabel')}
            </span>
            {CONVERTER_EXAMPLES.map((exampleVal) => (
              <button
                key={exampleVal}
                type="button"
                dir="ltr"
                onClick={() => applyConverterExample(exampleVal)}
                className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-xs font-mono text-neutral-700 hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700 transition-colors tabular-nums"
              >
                {exampleVal}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-3 items-end min-w-0">
          <div className="min-w-0 space-y-1.5">
            <label
              htmlFor={convArabicId}
              className="block text-xs font-medium text-neutral-700 break-words"
            >
              {t('converterArabicLabel')}
            </label>
            <input
              id={convArabicId}
              type="text"
              inputMode="numeric"
              dir="ltr"
              value={convArabic}
              onChange={(e) => handleConverterArabicChange(e.target.value)}
              placeholder="1–3999"
              className="input-field w-full font-mono text-base tabular-nums"
            />
          </div>

          <div
            aria-hidden="true"
            className="hidden sm:flex items-center justify-center pb-2 text-lg font-semibold text-neutral-400 select-none"
          >
            ↔
          </div>

          <div className="min-w-0 space-y-1.5">
            <label
              htmlFor={convRomanId}
              className="block text-xs font-medium text-neutral-700 break-words"
            >
              {t('converterRomanLabel')}
            </label>
            <input
              id={convRomanId}
              type="text"
              dir="ltr"
              value={convRoman}
              onChange={(e) => handleConverterRomanChange(e.target.value)}
              placeholder="I–MMMCMXCIX"
              className="input-field w-full font-serif text-base tracking-wider uppercase"
            />
          </div>
        </div>

        {convError && (
          <p
            role="alert"
            dir="auto"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs sm:text-sm text-rose-800 break-words"
          >
            {convError === 'arabicRange' && t('converterErrorRange')}
            {convError === 'romanInvalidChars' && t('converterErrorInvalidChars')}
            {convError === 'romanNonStandard' && t('converterErrorNonStandard')}
            {convError === 'romanOutOfRange' && t('converterErrorOutOfRange')}
          </p>
        )}

        {!convError && converterBreakdown && (
          <div className="rounded-xl border border-primary-100 bg-primary-50/40 px-3.5 py-3 flex flex-wrap items-center justify-between gap-2 min-w-0">
            <span dir="auto" className="text-xs font-semibold text-primary-900">
              {t('converterBreakdownLabel')}
            </span>
            <code
              dir="ltr"
              className="text-xs sm:text-sm font-mono font-semibold text-primary-800 break-all"
            >
              {converterBreakdown}
            </code>
          </div>
        )}
      </div>
    </div>
  );
}
