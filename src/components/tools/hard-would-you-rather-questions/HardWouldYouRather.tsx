'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { locales, type Locale } from '@/i18n/locales';
import { copyText } from '@/utils/download';
import { OptionToggle } from '../shared/OptionToggle';
import { capitalizeFirst } from '../would-you-rather-questions/questions';
import { toSentenceArgs } from '../would-you-rather-questions-for-kids/kidsQuestions';
import { ChoiceSummary, verdictKey } from './ChoiceSummary';
import {
  CATEGORY_FILTERS,
  buildPool,
  drawQuestion,
  hasChanged,
  refKey,
  type Answer,
  type CategoryFilter,
  type Choice,
  type QuestionBank,
  type QuestionRef,
} from './hardQuestions';

/** 思考时间（秒），0 表示不计时 */
const TIMER_OPTIONS = [0, 15, 30, 60];

const OPTION_LETTER: Record<Choice, string> = { a: 'A', b: 'B' };

const otherChoice = (choice: Choice): Choice => (choice === 'a' ? 'b' : 'a');

export function HardWouldYouRather() {
  const t = useTranslations('tools.wouldYouRatherHard.ui');
  const locale = useLocale();
  const bank = t.raw('questions') as QuestionBank;

  const [screen, setScreen] = useState<'play' | 'summary'>('play');
  const [filter, setFilter] = useState<CategoryFilter>('all');
  // 服务端与首次水合时固定显示第一题，挂载后再随机抽题
  const [current, setCurrent] = useState<QuestionRef>({ category: 'life', index: 0 });
  const [seen, setSeen] = useState<string[]>([]);
  /** 第几次出题，用来重启倒计时 */
  const [turn, setTurn] = useState(0);
  const [isRestarted, setIsRestarted] = useState(false);

  /** 看追问之前的选择；选了之后才显示追问 */
  const [first, setFirst] = useState<Choice | null>(null);
  const [final, setFinal] = useState<Choice | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);

  const [timerSeconds, setTimerSeconds] = useState(0);
  const [remaining, setRemaining] = useState(0);

  const [isCopied, setIsCopied] = useState(false);
  const copyTimerRef = useRef<number>();

  // 切换到小结或回到题目后把焦点移到标题，键盘和读屏用户不会丢失位置
  const [focusRequest, setFocusRequest] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const question = bank[current.category][current.index];
  const pool = buildPool(bank, filter);
  const isPicked = first !== null;
  const isTiming = screen === 'play' && timerSeconds > 0 && !isPicked;
  const isTimeUp = isTiming && remaining === 0;

  // ---------- 出题 ----------

  const showQuestion = (nextFilter: CategoryFilter, nextSeen: string[]) => {
    const drawn = drawQuestion(buildPool(bank, nextFilter), nextSeen, current);
    setCurrent(drawn.ref);
    setSeen(drawn.seen);
    setIsRestarted(drawn.isRestarted);
    setFirst(null);
    setFinal(null);
    setRemaining(timerSeconds);
    setTurn((value) => value + 1);
    clearCopied();
    return drawn;
  };

  useEffect(() => {
    showQuestion('all', []);
    // 只在挂载时执行一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** 记下当前题的选择（没选就不计入），再出下一题 */
  const advance = (nextFilter: CategoryFilter) => {
    const nextAnswers = first && final ? [...answers, { ref: current, first, final }] : answers;
    setAnswers(nextAnswers);
    return { drawn: showQuestion(nextFilter, seen), nextAnswers };
  };

  const goToScreen = (next: 'play' | 'summary') => {
    clearCopied();
    setScreen(next);
    setFocusRequest((value) => value + 1);
  };

  const handleNext = () => {
    const { drawn, nextAnswers } = advance(filter);
    // 这个分类的题全部出现过：先看小结，继续玩时再从头出题
    if (drawn.isRestarted && nextAnswers.length > 0) goToScreen('summary');
  };

  const handleFilter = (next: CategoryFilter) => {
    if (next === filter) return;
    setFilter(next);
    advance(next);
  };

  const handleSummary = () => {
    if (isPicked) advance(filter);
    goToScreen('summary');
  };

  const handleRestart = () => {
    setAnswers([]);
    showQuestion(filter, []);
    goToScreen('play');
  };

  // ---------- 选择 ----------

  const handlePick = (choice: Choice) => {
    if (!isPicked) setFirst(choice);
    setFinal(choice);
  };

  // ---------- 倒计时 ----------

  const handleTimer = (seconds: number) => {
    setTimerSeconds(seconds);
    setRemaining(seconds);
  };

  useEffect(() => {
    if (!isTiming) return undefined;
    const deadline = Date.now() + timerSeconds * 1000;
    setRemaining(timerSeconds);
    const timer = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) window.clearInterval(timer);
    }, 200);
    return () => window.clearInterval(timer);
  }, [isTiming, timerSeconds, turn]);

  useEffect(() => {
    if (focusRequest > 0) headingRef.current?.focus();
  }, [focusRequest]);

  // ---------- 复制 ----------

  useEffect(() => () => window.clearTimeout(copyTimerRef.current), []);

  function clearCopied() {
    window.clearTimeout(copyTimerRef.current);
    setIsCopied(false);
  }

  const copy = async (text: string) => {
    const ok = await copyText(text);
    setIsCopied(ok);
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setIsCopied(false), 2000);
  };

  const questionText = (ref: QuestionRef) => {
    const item = bank[ref.category][ref.index];
    return `${t('copyFormat', toSentenceArgs(item, locale))}\n${t('twistLabel')} ${item.twist}`;
  };

  const summaryText = () => {
    const changed = answers.filter(hasChanged);
    return [
      `${t('answeredLabel')}: ${answers.length}`,
      `${t('changedLabel')}: ${changed.length}`,
      t(`verdicts.${verdictKey(changed.length, answers.length)}`),
      ...changed.map(({ ref, first: firstChoice, final: finalChoice }) => {
        const item = bank[ref.category][ref.index];
        return [
          '',
          questionText(ref),
          `- ${t('firstPick')}: ${item[firstChoice]}`,
          `- ${t('finalPick')}: ${item[finalChoice]}`,
        ].join('\n');
      }),
    ].join('\n');
  };

  // ---------- 渲染 ----------

  const badgeFor = (option: Choice): string | null => {
    if (!isPicked) return null;
    if (first === final) return option === final ? t('yourPick') : null;
    return option === final ? t('finalPick') : t('firstPick');
  };

  const renderOption = (option: Choice) => {
    const isChosen = final === option;
    const badge = badgeFor(option);
    return (
      <button
        type="button"
        aria-pressed={isChosen}
        onClick={() => handlePick(option)}
        className={`flex min-h-[112px] w-full min-w-0 flex-1 flex-col gap-2 rounded-2xl border-2 p-4 text-start transition motion-reduce:transition-none focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-200 md:min-h-[176px] ${
          isChosen
            ? 'border-primary-600 bg-primary-50 shadow-md'
            : `border-neutral-200 bg-white hover:border-primary-300 hover:shadow-sm ${
                isPicked ? 'opacity-70 hover:opacity-100' : ''
              }`
        }`}
      >
        <span className="flex min-h-[2rem] w-full flex-wrap items-center gap-2">
          <span
            aria-hidden="true"
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
              isChosen ? 'bg-primary-600 text-white' : 'bg-primary-100 text-primary-700'
            }`}
          >
            {OPTION_LETTER[option]}
          </span>
          {badge && (
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                isChosen ? 'bg-primary-600 text-white' : 'bg-neutral-200 text-neutral-700'
              }`}
            >
              {badge}
            </span>
          )}
        </span>
        <span className="flex w-full min-w-0 flex-1 items-center text-lg font-semibold leading-snug text-neutral-900">
          <span className="min-w-0 break-words hyphens-auto">
            {capitalizeFirst(question[option], locale)}
          </span>
        </span>
      </button>
    );
  };

  /** 追问面板：选之前显示提示，选之后显示这道题的追问 */
  const renderTwist = () => (
    <div
      aria-live="polite"
      className={`flex min-h-[148px] flex-col items-center justify-center gap-2 rounded-2xl px-4 py-4 text-center lg:w-[30%] lg:shrink-0 ${
        isPicked ? 'bg-primary-50' : 'border-2 border-dashed border-neutral-200'
      }`}
    >
      {first && final ? (
        <>
          <p className="text-sm font-medium text-primary-700">{t('twistLabel')}</p>
          <p className="w-full break-words text-lg font-semibold leading-snug text-neutral-900">
            {question.twist}
          </p>
          <button
            type="button"
            onClick={() => setFinal(otherChoice(final))}
            className="btn btn-secondary px-4 py-2"
          >
            {first === final ? t('switchButton') : t('switchBackButton')}
          </button>
        </>
      ) : (
        <p className={isTimeUp ? 'font-semibold text-primary-700' : 'text-sm text-neutral-600'}>
          {isTimeUp ? t('timeUp') : t('twistHint')}
        </p>
      )}
    </div>
  );

  const canSummarize = answers.length > 0 || isPicked;
  const changedCount = answers.filter(hasChanged).length + (first !== final ? 1 : 0);
  const questionNumber = Math.max(1, pool.filter((ref) => seen.includes(refKey(ref))).length);

  return (
    <div dir={locales[locale as Locale].dir} className="card p-4 sm:p-6 bg-white">
      {screen === 'summary' ? (
        <div className="space-y-4">
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="scroll-mt-28 text-xl font-bold text-neutral-900 focus:outline-none"
          >
            {t('summaryTitle')}
          </h2>
          <ChoiceSummary
            bank={bank}
            answers={answers}
            isCopied={isCopied}
            onContinue={() => goToScreen('play')}
            onRestart={handleRestart}
            onCopy={() => copy(summaryText())}
          />
        </div>
      ) : (
        <div className="space-y-4">
          {/* 分类筛选 */}
          <div role="group" aria-label={t('categoryLabel')} className="flex flex-wrap gap-2">
            {CATEGORY_FILTERS.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={value === filter}
                onClick={() => handleFilter(value)}
                className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                  value === filter
                    ? 'border-primary-600 bg-primary-600 text-white'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300'
                }`}
              >
                {t(`categories.${value}`)}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="scroll-mt-28 text-lg font-medium text-neutral-900 focus:outline-none"
            >
              {t('prompt')}
            </h2>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-neutral-500">
              {isTiming && (
                <span
                  role="timer"
                  className={`rounded-full px-3 py-0.5 font-semibold tabular-nums ${
                    remaining <= 5 ? 'bg-primary-600 text-white' : 'bg-primary-50 text-primary-700'
                  }`}
                >
                  {t('timerSeconds', { seconds: remaining })}
                </span>
              )}
              <span>{t('counter', { current: questionNumber, total: pool.length })}</span>
            </div>
          </div>

          {/* 两个选项与追问：桌面端并排，手机端追问在选项下方 */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-stretch">
            <div
              aria-live="polite"
              className="flex min-w-0 flex-1 flex-col items-stretch gap-2 md:flex-row md:gap-3"
            >
              {renderOption('a')}
              <div className="flex shrink-0 items-center justify-center">
                <span className="flex h-9 min-w-[2.25rem] items-center justify-center whitespace-nowrap rounded-full bg-neutral-900 px-2.5 text-xs font-bold text-white">
                  {t('or')}
                </span>
              </div>
              {renderOption('b')}
            </div>
            {renderTwist()}
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleNext}
              className="btn btn-primary flex-1 sm:min-w-[200px] sm:flex-none"
            >
              {t('nextButton')}
            </button>
            <button
              type="button"
              onClick={() => copy(questionText(current))}
              className="btn btn-secondary flex-1 sm:flex-none"
            >
              {isCopied ? t('copied') : t('copyButton')}
            </button>
            <button
              type="button"
              onClick={handleSummary}
              disabled={!canSummarize}
              className="btn btn-secondary flex-1 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
            >
              {t('summaryButton')}
            </button>
          </div>

          {isRestarted && (
            <p
              role="status"
              className="rounded-lg border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-700"
            >
              {t('reshuffled')}
            </p>
          )}

          <div className="flex flex-wrap items-end justify-between gap-4 border-t border-neutral-200 pt-4">
            <OptionToggle
              label={t('timerLabel')}
              value={String(timerSeconds)}
              options={TIMER_OPTIONS.map((seconds) => ({
                value: String(seconds),
                label: seconds === 0 ? t('timerOff') : t('timerSeconds', { seconds }),
              }))}
              onChange={(value) => handleTimer(Number(value))}
            />
            <p className="text-sm text-neutral-600">
              {t('runningStats', {
                answered: answers.length + (isPicked ? 1 : 0),
                changed: changedCount,
              })}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
