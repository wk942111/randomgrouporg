'use client';

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '@/components/tools/shared/OptionToggle';
import { copyText } from '@/utils/download';
import {
  CATEGORIES,
  DIFFICULTIES,
  buildPool,
  drawQuestion,
  getDifficulty,
  refKey,
  type CategoryFilter,
  type DifficultyFilter,
  type Round,
  type TriviaBank,
} from './trivia';

type Mode = 'quiz' | 'host';

interface Score {
  correct: number;
  answered: number;
  streak: number;
  best: number;
}

const EMPTY_SCORE: Score = { correct: 0, answered: 0, streak: 0, best: 0 };
const CATEGORY_FILTERS: CategoryFilter[] = ['all', ...CATEGORIES];
const DIFFICULTY_FILTERS: DifficultyFilter[] = ['all', ...DIFFICULTIES];

export function TriviaGenerator() {
  const t = useTranslations('tools.triviaGenerator.ui');
  const bank = t.raw('questions') as TriviaBank;
  const letters = t.raw('optionLetters') as string[];

  const [mode, setMode] = useState<Mode>('quiz');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('all');
  // 首屏不出题，挂载后再随机，避免服务端与客户端内容不一致
  const [round, setRound] = useState<Round | null>(null);
  const [used, setUsed] = useState<ReadonlySet<string>>(new Set());
  const [reshuffled, setReshuffled] = useState(false);
  /** 玩家选中的选项（options 下标，0 为正确答案） */
  const [picked, setPicked] = useState<number | null>(null);
  /** 主持人模式下是否已揭晓答案 */
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState<Score>(EMPTY_SCORE);
  const [isCopied, setIsCopied] = useState(false);
  const copyTimerRef = useRef<number>();
  const nextButtonRef = useRef<HTMLButtonElement>(null);

  const pool = useMemo(() => buildPool(bank, category, difficulty), [bank, category, difficulty]);
  const usedInPool = pool.filter((ref) => used.has(refKey(ref))).length;
  const question = round ? bank[round.ref.category][round.ref.index] : undefined;
  const isSolved = picked !== null || revealed;

  const draw = (nextPool = pool, currentUsed = used) => {
    const result = drawQuestion(nextPool, currentUsed, round ? refKey(round.ref) : undefined);
    if (!result) return;
    setRound(result.round);
    setUsed(result.used);
    setReshuffled(result.reshuffled);
    setPicked(null);
    setRevealed(false);
    setIsCopied(false);
  };

  useEffect(() => {
    draw();
    return () => window.clearTimeout(copyTimerRef.current);
    // 只在挂载时出第一题
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilter = (nextCategory: CategoryFilter, nextDifficulty: DifficultyFilter) => {
    setCategory(nextCategory);
    setDifficulty(nextDifficulty);
    // 还没作答的题放回题库，之后仍可能出现
    const nextUsed = new Set(used);
    if (round && !isSolved) nextUsed.delete(refKey(round.ref));
    draw(buildPool(bank, nextCategory, nextDifficulty), nextUsed);
  };

  const handleMode = (nextMode: Mode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    // 答案已经露出的题不能换个模式再答，直接换下一题
    if (isSolved) draw();
  };

  const handleAnswer = (optionIndex: number) => {
    if (!round || mode !== 'quiz' || picked !== null) return;
    setPicked(optionIndex);
    const isRight = optionIndex === 0;
    setScore((prev) => {
      const streak = isRight ? prev.streak + 1 : 0;
      return {
        correct: prev.correct + (isRight ? 1 : 0),
        answered: prev.answered + 1,
        streak,
        best: Math.max(prev.best, streak),
      };
    });
  };

  // 焦点在题目区内时，可按 1–4 作答；作答后把焦点移到“下一题”，方便直接按回车继续
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.ctrlKey || event.metaKey || event.altKey || mode !== 'quiz' || !round) return;
    const position = ['1', '2', '3', '4'].indexOf(event.key);
    if (position < 0 || picked !== null) return;
    event.preventDefault();
    handleAnswer(round.order[position]);
    nextButtonRef.current?.focus();
  };

  const handleCopy = async () => {
    if (!round || !question) return;
    const lines = round.order.map((optionIndex, i) => `${letters[i]}. ${question.options[optionIndex]}`);
    const answerLetter = letters[round.order.indexOf(0)];
    const ok = await copyText(
      [
        question.question,
        ...lines,
        '',
        t('answerLine', { answer: `${answerLetter}. ${question.options[0]}` }),
        question.fact,
      ].join('\n')
    );
    setIsCopied(ok);
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setIsCopied(false), 2000);
  };

  const renderOption = (optionIndex: number, position: number) => {
    if (!question) return null;
    const isAnswer = isSolved && optionIndex === 0;
    const isWrongPick = picked === optionIndex && optionIndex !== 0;
    const stateClass = isAnswer
      ? 'border-accent-600 bg-accent-50'
      : isWrongPick
        ? 'border-red-500 bg-red-50'
        : isSolved
          ? 'border-neutral-200 bg-white text-neutral-500'
          : mode === 'quiz'
            ? 'border-neutral-200 bg-white hover:border-primary-400 hover:bg-primary-50'
            : 'border-neutral-200 bg-white';
    const badgeClass = isAnswer
      ? 'bg-accent-700 text-white'
      : isWrongPick
        ? 'bg-red-600 text-white'
        : 'bg-primary-100 text-primary-700';
    const content = (
      <>
        <span
          className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-sm font-bold ${badgeClass}`}
          aria-hidden={isAnswer || isWrongPick}
        >
          {isAnswer ? '✓' : isWrongPick ? '✗' : letters[position]}
        </span>
        <span className="min-w-0 flex-1">
          <span dir="auto" className="block font-medium break-words">
            {question.options[optionIndex]}
          </span>
          {(isAnswer || isWrongPick) && (
            <span
              className={`block text-xs font-medium ${isAnswer ? 'text-accent-800' : 'text-red-700'}`}
            >
              {isAnswer ? t('correctAnswerTag') : t('yourAnswerTag')}
            </span>
          )}
        </span>
      </>
    );
    const className = `w-full h-full min-h-[60px] rounded-xl border-2 px-3 py-2 flex items-center gap-3 text-start text-neutral-900 ${stateClass}`;

    return (
      <li key={optionIndex} className="min-w-0">
        {mode === 'quiz' ? (
          <button
            type="button"
            // 用 aria-disabled 而不是 disabled，作答后键盘焦点不会丢失
            aria-disabled={isSolved}
            onClick={() => handleAnswer(optionIndex)}
            className={`${className} focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-200 ${
              isSolved ? 'cursor-default' : 'cursor-pointer'
            }`}
          >
            {content}
          </button>
        ) : (
          <div className={className}>{content}</div>
        )}
      </li>
    );
  };

  const selectClass =
    'w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200';

  return (
    <div className="card p-6 bg-white">
      <div className="grid gap-6 lg:grid-cols-5 lg:grid-rows-[auto_1fr] lg:gap-x-8">
        {/* 设置 */}
        <div className="min-w-0 space-y-4 lg:col-span-2">
          <OptionToggle
            label={t('modeLabel')}
            value={mode}
            options={[
              { value: 'quiz', label: t('modeQuiz') },
              { value: 'host', label: t('modeHost') },
            ]}
            onChange={handleMode}
          />
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
            <label className="block min-w-0 space-y-1">
              <span className="block text-sm font-medium text-neutral-700">{t('categoryLabel')}</span>
              <select
                value={category}
                onChange={(event) => handleFilter(event.target.value as CategoryFilter, difficulty)}
                className={selectClass}
              >
                {CATEGORY_FILTERS.map((value) => (
                  <option key={value} value={value}>
                    {`${t(`categories.${value}`)} (${buildPool(bank, value, difficulty).length})`}
                  </option>
                ))}
              </select>
            </label>
            <label className="block min-w-0 space-y-1">
              <span className="block text-sm font-medium text-neutral-700">
                {t('difficultyLabel')}
              </span>
              <select
                value={difficulty}
                onChange={(event) => handleFilter(category, event.target.value as DifficultyFilter)}
                className={selectClass}
              >
                {DIFFICULTY_FILTERS.map((value) => (
                  <option key={value} value={value}>
                    {`${t(`difficulties.${value}`)} (${buildPool(bank, category, value).length})`}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {/* 题目 */}
        <div
          className="min-w-0 space-y-4 focus:outline-none lg:col-span-3 lg:row-span-2"
          tabIndex={-1}
          onKeyDown={handleKeyDown}
        >
          <div aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-medium text-neutral-900">
                {round ? t('counter', { current: usedInPool, total: pool.length }) : t('loading')}
              </h2>
              {round && (
                <div className="flex flex-wrap gap-2 text-xs font-medium">
                  <span className="rounded-full bg-primary-50 px-3 py-1 text-primary-700">
                    {t(`categories.${round.ref.category}`)}
                  </span>
                  <span className="rounded-full bg-neutral-100 px-3 py-1 text-neutral-700">
                    {t(`difficulties.${getDifficulty(round.ref)}`)}
                  </span>
                </div>
              )}
            </div>
            <p
              dir="auto"
              className="mt-2 flex min-h-[84px] items-center text-xl font-semibold text-neutral-900 break-words sm:min-h-[64px] sm:text-2xl"
            >
              {question?.question}
            </p>
          </div>

          <ul className="grid min-h-[264px] auto-rows-fr gap-2 sm:min-h-[128px] sm:grid-cols-2">
            {round?.order.map(renderOption)}
          </ul>

          <div className="flex flex-wrap gap-3">
            {mode === 'host' && (
              <button
                type="button"
                onClick={() => setRevealed(true)}
                aria-disabled={!round || revealed}
                className={`btn flex-1 sm:flex-none ${
                  revealed ? 'btn-secondary opacity-60' : 'btn-primary'
                }`}
              >
                {t('revealButton')}
              </button>
            )}
            <button
              ref={nextButtonRef}
              type="button"
              onClick={() => draw()}
              disabled={!round}
              className={`btn flex-1 sm:flex-none sm:min-w-[160px] disabled:opacity-70 ${
                mode === 'quiz' || revealed ? 'btn-primary' : 'btn-secondary'
              }`}
            >
              {t('nextButton')}
            </button>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!round}
              className="btn btn-secondary flex-1 sm:flex-none disabled:opacity-70"
            >
              {isCopied ? t('copied') : t('copyButton')}
            </button>
          </div>

          {/* 答案解释；固定最小高度，放在按钮下方，按钮位置不会跳动 */}
          <div className="min-h-[104px]" aria-live="polite">
            {question && isSolved ? (
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3">
                <p className="font-semibold text-neutral-900">
                  {picked !== null && (
                    <span className={picked === 0 ? 'text-accent-700' : 'text-red-700'}>
                      {picked === 0 ? `✓ ${t('correct')}` : `✗ ${t('incorrect')}`}{' '}
                    </span>
                  )}
                  {picked !== 0 && t('answerLine', { answer: question.options[0] })}
                </p>
                <p dir="auto" className="mt-1 text-neutral-700">
                  {question.fact}
                </p>
              </div>
            ) : (
              <p dir="auto" className="text-sm text-neutral-500">
                {mode === 'quiz' ? t('quizHint') : t('hostHint')}
              </p>
            )}
            {reshuffled && (
              <p className="mt-3 rounded-lg border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-700">
                {t('reshuffled')}
              </p>
            )}
          </div>
        </div>

        {/* 得分（主持人模式不判分，不显示） */}
        {mode === 'quiz' && (
          <section
            aria-labelledby="trivia-score"
            className="min-w-0 self-start rounded-xl border border-neutral-200 bg-neutral-50 p-4 lg:col-span-2"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 id="trivia-score" className="text-sm font-medium text-neutral-700">
                {t('scoreTitle')}
              </h3>
              <button
                type="button"
                onClick={() => setScore(EMPTY_SCORE)}
                disabled={score.answered === 0}
                className="text-sm font-medium text-primary-600 hover:text-primary-700 disabled:text-neutral-400"
              >
                {t('resetButton')}
              </button>
            </div>
            <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
              {[
                { label: t('scoreCorrect'), value: `${score.correct} / ${score.answered}` },
                { label: t('scoreStreak'), value: score.streak },
                { label: t('scoreBest'), value: score.best },
              ].map(({ label, value }) => (
                <div key={label} className="flex min-w-0 flex-col-reverse justify-end">
                  <dt className="text-xs text-neutral-600 break-words hyphens-auto">{label}</dt>
                  <dd dir="ltr" className="text-xl font-bold tabular-nums text-neutral-900">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>
    </div>
  );
}
