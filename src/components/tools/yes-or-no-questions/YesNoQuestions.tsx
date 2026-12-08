'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { copyText } from '@/utils/download';
import { OptionToggle } from '../shared/OptionToggle';
import { useFullscreen } from '../spin-the-wheel/useFullscreen';
import {
  CATEGORIES,
  answerOf,
  buildPool,
  drawQuestion,
  yesPercent,
  type Answer,
  type Entry,
  type Filter,
  type Question,
  type QuestionBank,
  type Tally,
} from './questions';

/** 回答：自己点是/否；投票：记录举手人数；猜一猜：先猜对方的答案再揭晓 */
type Mode = 'answer' | 'vote' | 'guess';
type RoundLength = '10' | '20';

const MODES: Mode[] = ['answer', 'vote', 'guess'];
const ROUND_LENGTHS: RoundLength[] = ['10', '20'];
const FILTERS: Filter[] = ['all', ...CATEGORIES];
const ANSWERS: Answer[] = ['yes', 'no'];
const EMPTY_TALLY: Tally = { yes: 0, no: 0 };

const smallButtonClass = 'btn btn-secondary text-sm py-2 px-4';
const answerColors: Record<Answer, { button: string; bar: string; text: string }> = {
  yes: {
    button: 'bg-accent-700 hover:bg-accent-800 focus-visible:ring-accent-300',
    bar: 'bg-accent-600',
    text: 'text-accent-700',
  },
  no: {
    button: 'bg-rose-600 hover:bg-rose-700 focus-visible:ring-rose-300',
    bar: 'bg-rose-500',
    text: 'text-rose-700',
  },
};

/** 题目越长字号越小（中日韩文字按两个字符宽计算） */
function questionSizeClass(text: string, isFullscreen: boolean): string {
  const wideCount = (text.match(/[\u3000-\u9fff\uac00-\ud7af\uff00-\uffef]/g) ?? []).length;
  const isLong = text.length + wideCount > 55;
  if (isFullscreen) return isLong ? 'text-3xl sm:text-5xl' : 'text-4xl sm:text-6xl';
  return isLong ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl';
}

/** 按键对应的答案；非拉丁键盘布局（阿拉伯语、泰语等）按物理键位判断 */
function answerFromKey({ key, code }: KeyboardEvent): Answer | null {
  const letter = /^[a-z]$/i.test(key) ? key.toLowerCase() : code.replace('Key', '').toLowerCase();
  if (letter === 'y') return 'yes';
  return letter === 'n' ? 'no' : null;
}

interface CopyButtonProps {
  label: string;
  copiedLabel: string;
  getText: () => string;
}

function CopyButton({ label, copiedLabel, getText }: CopyButtonProps) {
  const [isCopied, setIsCopied] = useState(false);
  const timerRef = useRef<number>();

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handleCopy = async () => {
    setIsCopied(await copyText(getText()));
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <button type="button" onClick={handleCopy} className={smallButtonClass}>
      {isCopied ? copiedLabel : label}
    </button>
  );
}

/** 是/否比例条（仅作图示，数字另有文字） */
function TallyBar({ tally, className }: { tally: Tally; className: string }) {
  const percent = yesPercent(tally);
  const isEmpty = tally.yes + tally.no === 0;
  return (
    <div
      aria-hidden="true"
      className={`flex w-full overflow-hidden rounded-full bg-neutral-200 ${className}`}
    >
      {!isEmpty && (
        <>
          <div className={answerColors.yes.bar} style={{ width: `${percent}%` }} />
          <div className={answerColors.no.bar} style={{ width: `${100 - percent}%` }} />
        </>
      )}
    </div>
  );
}

export function YesNoQuestions() {
  const t = useTranslations('tools.yesNoQuestions.ui');
  const locale = useLocale();
  const bank = t.raw('questions') as QuestionBank;

  const [mode, setMode] = useState<Mode>('answer');
  const [filter, setFilter] = useState<Filter>('all');
  const [roundLength, setRoundLength] = useState<RoundLength>('10');

  // 首屏为空，挂载后再随机抽第一题，避免水合不一致。
  // current 始终是还没记录的题：记录最后一题时也会先抽好下一轮的第一题。
  const [current, setCurrent] = useState<Question | null>(null);
  const [used, setUsed] = useState<Set<string>>(() => new Set());
  const [reshuffled, setReshuffled] = useState(false);

  const [entries, setEntries] = useState<Entry[]>([]);
  /** 没做满就提前看小结 */
  const [isEndedEarly, setIsEndedEarly] = useState(false);

  // 当前题的投票数、猜的答案、实际答案
  const [votes, setVotes] = useState<Tally>(EMPTY_TALLY);
  const [guess, setGuess] = useState<Answer | null>(null);
  const [actual, setActual] = useState<Answer | null>(null);

  const panelRef = useRef<HTMLDivElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const nextButtonRef = useRef<HTMLButtonElement>(null);
  const { isFullscreen, isPseudo, toggle: toggleFullscreen } = useFullscreen(panelRef);

  const pool = useMemo(() => buildPool(bank, filter), [bank, filter]);
  const remaining = pool.filter(({ key }) => !used.has(key)).length;
  const isFinished = isEndedEarly || entries.length >= Number(roundLength);
  const isLastQuestion = entries.length + 1 >= Number(roundLength);

  useEffect(() => {
    const draw = drawQuestion(buildPool(bank, 'all'), new Set(), []);
    setCurrent(draw.question);
    setUsed(draw.used);
    // 只在挂载时执行一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 一轮结束时答题按钮消失，把焦点移到小结标题，方便键盘和读屏用户
  useEffect(() => {
    if (isFinished) summaryRef.current?.focus({ preventScroll: true });
  }, [isFinished]);

  // 猜一猜揭晓后是/否按钮也会消失，焦点移到“下一题”
  useEffect(() => {
    if (actual) nextButtonRef.current?.focus({ preventScroll: true });
  }, [actual]);

  // ---------- 出题与记录 ----------

  const clearStep = () => {
    setVotes(EMPTY_TALLY);
    setGuess(null);
    setActual(null);
  };

  const showNext = (nextPool: Question[], usedKeys: ReadonlySet<string>) => {
    const recent = entries.map(({ question }) => question.key);
    if (current) recent.push(current.key);
    const draw = drawQuestion(nextPool, usedKeys, recent);
    setCurrent(draw.question);
    setUsed(draw.used);
    setReshuffled(draw.reshuffled);
    clearStep();
  };

  const record = (entry: Entry) => {
    setEntries([...entries, entry]);
    showNext(pool, used);
  };

  /** 投票和猜一猜模式下，当前题已有结果但还没记录的内容 */
  const getPendingEntry = (): Entry | null => {
    if (!current) return null;
    if (mode === 'vote' && votes.yes + votes.no > 0) return { question: current, tally: votes };
    if (mode === 'guess' && guess && actual) {
      return { question: current, tally: { ...EMPTY_TALLY, [actual]: 1 }, guess };
    }
    return null;
  };
  const pendingEntry = getPendingEntry();

  const handlePick = (answer: Answer) => {
    if (!current || isFinished) return;
    if (mode === 'answer') {
      record({ question: current, tally: { ...EMPTY_TALLY, [answer]: 1 } });
    } else if (mode === 'vote') {
      setVotes((previous) => ({ ...previous, [answer]: previous[answer] + 1 }));
    } else if (!guess) {
      setGuess(answer);
    } else if (!actual) {
      setActual(answer);
    }
  };

  const handleRemoveVote = (answer: Answer) =>
    setVotes((previous) => ({ ...previous, [answer]: Math.max(0, previous[answer] - 1) }));

  /** 回到上一题重新回答，正在显示的题放回题库 */
  const handleBack = () => {
    const last = entries[entries.length - 1];
    if (!last || !current) return;
    const nextUsed = new Set(Array.from(used));
    nextUsed.delete(current.key);
    nextUsed.add(last.question.key);
    setUsed(nextUsed);
    setCurrent(last.question);
    setEntries(entries.slice(0, -1));
    setIsEndedEarly(false);
    setReshuffled(false);
  };

  const handleSeeResults = () => {
    if (pendingEntry) record(pendingEntry);
    setIsEndedEarly(true);
  };

  const startRound = () => {
    setEntries([]);
    setIsEndedEarly(false);
    clearStep();
  };

  const handleMode = (next: Mode) => {
    if (next === mode) return;
    setMode(next);
    startRound();
  };

  const handleFilter = (next: Filter) => {
    if (next === filter) return;
    setFilter(next);
    const usedKeys = new Set(Array.from(used));
    if (isFinished) {
      // 小结页上换分类直接开始新一轮；预先抽好但没显示的题放回题库
      if (current) usedKeys.delete(current.key);
      startRound();
    }
    showNext(buildPool(bank, next), usedKeys);
  };

  // ---------- 键盘 Y / N ----------

  const pickRef = useRef(handlePick);
  useEffect(() => {
    pickRef.current = handlePick;
  });

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable || target.closest('input, textarea, select'))
      ) {
        return;
      }
      // 题目不在屏幕内（例如在看下面的列表）时不响应
      const rect = panelRef.current?.getBoundingClientRect();
      if (!rect || rect.bottom < 0 || rect.top > window.innerHeight) return;
      const answer = answerFromKey(event);
      if (answer) pickRef.current(answer);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // ---------- 文本 ----------

  const percentFormat = new Intl.NumberFormat(locale, {
    style: 'percent',
    numberingSystem: 'latn',
  });

  const shareText = (tally: Tally, answer: Answer) => {
    const total = tally.yes + tally.no;
    const yes = yesPercent(tally);
    const percent = total === 0 ? 0 : answer === 'yes' ? yes : 100 - yes;
    return percentFormat.format(percent / 100);
  };

  const resultText = (entry: Entry) => {
    if (mode === 'vote') {
      return ANSWERS.map(
        (answer) => `${t(answer)} ${entry.tally[answer]} (${shareText(entry.tally, answer)})`
      ).join(' · ');
    }
    const answer = t(answerOf(entry));
    if (mode === 'answer') return answer;
    return `${t('guessLabel', { answer: t(entry.guess ?? 'yes') })} · ${t('answerLabel', { answer })}`;
  };

  const isRight = (entry: Entry) => entry.guess === answerOf(entry);
  const totals = entries.reduce<Tally>(
    (sum, { tally }) => ({ yes: sum.yes + tally.yes, no: sum.no + tally.no }),
    EMPTY_TALLY
  );
  const scored = pendingEntry && mode === 'guess' ? [...entries, pendingEntry] : entries;
  const scoreText = t('guessScore', {
    right: scored.filter(isRight).length,
    total: scored.length,
  });

  const getSummaryText = () => {
    const headline =
      mode === 'guess'
        ? [scoreText]
        : mode === 'answer'
          ? [ANSWERS.map((answer) => `${t(answer)} ${totals[answer]}`).join(' · ')]
          : [];
    const lines = entries.map(
      (entry, index) => `${index + 1}. ${entry.question.text} – ${resultText(entry)}`
    );
    return [t(`summaryTitles.${mode}`), ...headline, '', ...lines].join('\n');
  };

  const getCategoryText = () =>
    CATEGORIES.map((category) => pool.filter((question) => question.category === category))
      .filter((questions) => questions.length > 0)
      .map((questions) =>
        [
          t(`listHeadings.${questions[0].category}`),
          ...questions.map(({ text }, index) => `${index + 1}. ${text}`),
        ].join('\n')
      )
      .join('\n\n');

  // ---------- 渲染 ----------

  const panelClass = isPseudo
    ? 'fixed inset-0 z-[100] overflow-auto p-4 sm:p-8'
    : isFullscreen
      ? 'h-full w-full overflow-auto p-4 sm:p-8'
      : '';

  const renderAnswerButtons = () => (
    <div className="grid grid-cols-2 gap-3">
      {ANSWERS.map((answer) => (
        <div key={answer} className="min-w-0 space-y-2">
          <button
            type="button"
            onClick={() => handlePick(answer)}
            disabled={!current}
            className={`w-full rounded-xl px-3 font-bold text-white focus:outline-none focus-visible:ring-4 disabled:opacity-60 ${
              answerColors[answer].button
            } ${isFullscreen ? 'py-6 text-3xl' : 'py-4 text-xl'}`}
          >
            {t(answer)}
            {mode === 'vote' && (
              <span dir="ltr" className="ms-2 font-medium opacity-90">
                +1
              </span>
            )}
          </button>
          {mode === 'vote' && (
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
              <span
                className={`font-bold tabular-nums ${answerColors[answer].text} ${
                  isFullscreen ? 'text-4xl' : 'text-2xl'
                }`}
              >
                {votes[answer]}
              </span>
              <button
                type="button"
                onClick={() => handleRemoveVote(answer)}
                disabled={votes[answer] === 0}
                aria-label={t('removeVoteLabel', { answer: t(answer) })}
                className="rounded-md border border-neutral-200 bg-white px-3 py-1 text-sm font-medium text-neutral-700 hover:border-primary-300 disabled:opacity-40"
              >
                <span dir="ltr">−1</span>
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );

  const renderVoteShare = () => (
    <div className="space-y-2">
      <TallyBar tally={votes} className={isFullscreen ? 'h-8' : 'h-4'} />
      <div
        role="status"
        className={`flex flex-wrap justify-between gap-2 font-medium ${
          isFullscreen ? 'text-2xl' : 'text-sm'
        }`}
      >
        {votes.yes + votes.no === 0 ? (
          <span className="text-neutral-500">{t('noVotes')}</span>
        ) : (
          ANSWERS.map((answer) => (
            <span key={answer} dir="auto" className={answerColors[answer].text}>
              {t(answer)} {shareText(votes, answer)}
            </span>
          ))
        )}
      </div>
    </div>
  );

  /** 猜一猜：猜 → 对方回答 → 揭晓；每步高度相同，按钮不跳动 */
  const renderGuess = () => (
    <div className="space-y-3">
      <p
        dir="auto"
        role="status"
        className={`flex min-h-[3rem] items-center justify-center text-center font-medium text-neutral-700 ${
          isFullscreen ? 'text-2xl' : 'text-base'
        }`}
      >
        {pendingEntry
          ? resultText(pendingEntry)
          : guess
            ? t('guessStepAnswer')
            : t('guessStepGuess')}
      </p>
      {pendingEntry ? (
        <p
          role="status"
          className={`flex items-center justify-center rounded-xl border-2 px-3 text-center font-bold ${
            isFullscreen ? 'min-h-[84px] text-3xl' : 'min-h-[60px] text-xl'
          } ${
            isRight(pendingEntry)
              ? 'border-accent-300 bg-accent-50 text-accent-700'
              : 'border-neutral-200 bg-neutral-50 text-neutral-700'
          }`}
        >
          {isRight(pendingEntry) ? t('guessRight') : t('guessWrong')}
        </p>
      ) : (
        renderAnswerButtons()
      )}
      <p dir="auto" className="text-center text-sm text-neutral-600">
        {scoreText}
      </p>
    </div>
  );

  const renderQuestion = () => (
    <>
      <div
        aria-live="polite"
        className={`flex min-h-[190px] rounded-2xl border-2 border-primary-200 bg-primary-50 p-4 sm:p-6 ${
          isFullscreen ? 'flex-1 shrink-0' : ''
        }`}
      >
        {current ? (
          <div className="m-auto w-full max-w-5xl space-y-3 text-center">
            <p className="text-sm font-medium text-primary-700">
              {t(`categories.${current.category}`)}
            </p>
            <p
              dir="auto"
              className={`font-bold leading-snug text-neutral-900 break-words ${questionSizeClass(current.text, isFullscreen)}`}
            >
              {current.text}
            </p>
          </div>
        ) : (
          <p className="m-auto text-center text-neutral-500">{t('empty')}</p>
        )}
      </div>

      {mode === 'guess' ? renderGuess() : renderAnswerButtons()}
      {mode === 'vote' && renderVoteShare()}

      <div className="flex flex-wrap items-center gap-2">
        {mode !== 'answer' && (
          <button
            ref={nextButtonRef}
            type="button"
            onClick={() => pendingEntry && record(pendingEntry)}
            disabled={!pendingEntry}
            className="btn btn-primary text-sm py-2 px-4 disabled:opacity-40"
          >
            {isLastQuestion ? t('resultsButton') : t('nextButton')}
          </button>
        )}
        <button
          type="button"
          onClick={() => showNext(pool, used)}
          disabled={!current || (mode === 'guess' && pendingEntry !== null)}
          className={`${smallButtonClass} disabled:opacity-40`}
        >
          {t('skipButton')}
        </button>
        {mode === 'answer' && (
          <button
            type="button"
            onClick={handleBack}
            disabled={entries.length === 0}
            className={`${smallButtonClass} disabled:opacity-40`}
          >
            {t('backButton')}
          </button>
        )}
        {current && (
          <CopyButton
            label={t('copyButton')}
            copiedLabel={t('copied')}
            getText={() => current.text}
          />
        )}
        {!(isLastQuestion && mode !== 'answer') && (
          <button
            type="button"
            onClick={handleSeeResults}
            disabled={entries.length === 0 && !pendingEntry}
            className={`${smallButtonClass} disabled:opacity-40`}
          >
            {t('resultsButton')}
          </button>
        )}
      </div>

      {reshuffled && (
        <p role="status" dir="auto" className="text-sm text-primary-700">
          {t('reshuffled')}
        </p>
      )}
    </>
  );

  const renderSummary = () => (
    <div className="space-y-4">
      {mode === 'answer' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            {ANSWERS.map((answer) => (
              <p
                key={answer}
                className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-center"
              >
                <span className="block text-sm font-medium text-neutral-600">{t(answer)}</span>
                <span
                  className={`block font-bold tabular-nums ${answerColors[answer].text} ${
                    isFullscreen ? 'text-6xl' : 'text-4xl'
                  }`}
                >
                  {totals[answer]}
                </span>
              </p>
            ))}
          </div>
          <TallyBar tally={totals} className="h-4" />
        </div>
      )}
      {mode === 'guess' && (
        <p
          dir="auto"
          className={`rounded-xl border border-accent-200 bg-accent-50 p-4 text-center font-bold text-accent-800 ${
            isFullscreen ? 'text-4xl' : 'text-2xl'
          }`}
        >
          {scoreText}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={startRound} className="btn btn-primary text-sm py-2 px-4">
          {t('newRoundButton')}
        </button>
        <CopyButton
          label={t('copyResultsButton')}
          copiedLabel={t('copied')}
          getText={getSummaryText}
        />
        {mode === 'answer' && (
          <button type="button" onClick={handleBack} className={smallButtonClass}>
            {t('backButton')}
          </button>
        )}
      </div>

      <ol className="space-y-2">
        {entries.map((entry, index) => (
          <li
            key={index}
            className="flex items-start gap-3 rounded-xl border border-neutral-200 bg-white p-3"
          >
            <span
              aria-hidden="true"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary-700"
            >
              {index + 1}
            </span>
            <div className="min-w-0 flex-1 space-y-1">
              <p dir="auto" className={`text-neutral-900 break-words ${isFullscreen ? 'text-xl' : ''}`}>
                {entry.question.text}
              </p>
              <p
                dir="auto"
                className={`text-sm font-semibold ${
                  mode === 'answer'
                    ? answerColors[answerOf(entry)].text
                    : mode === 'guess' && isRight(entry)
                      ? 'text-accent-700'
                      : 'text-neutral-600'
                }`}
              >
                {resultText(entry)}
                {mode === 'guess' && <span aria-hidden="true">{isRight(entry) ? ' ✓' : ' ✗'}</span>}
              </p>
              {mode === 'vote' && <TallyBar tally={entry.tally} className="h-2" />}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );

  return (
    <div className="card p-4 sm:p-6 bg-white" style={isPseudo ? { transform: 'none' } : undefined}>
      {/* 手机端顺序：玩法 → 题目 → 分类等设置；桌面端设置在左、题目在右 */}
      <div className="grid gap-6 lg:grid-cols-5 lg:grid-rows-[auto_1fr] lg:gap-x-8">
        <div className="min-w-0 space-y-3 lg:col-span-2">
          <OptionToggle
            label={t('modeLabel')}
            value={mode}
            options={MODES.map((value) => ({ value, label: t(`modes.${value}`) }))}
            onChange={handleMode}
          />
          <p dir="auto" className="text-sm text-neutral-500 lg:min-h-[3.75rem]">
            {t(`modeHints.${mode}`)}
          </p>
        </div>

        {/* 题目区（可全屏投影） */}
        <div className="min-w-0 lg:col-span-3 lg:col-start-3 lg:row-span-2 lg:row-start-1">
          <div ref={panelRef} className={`bg-white flex flex-col gap-4 ${panelClass}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h2
                  ref={summaryRef}
                  tabIndex={-1}
                  className="text-lg font-medium text-neutral-900 focus:outline-none"
                >
                  {isFinished
                    ? t(`summaryTitles.${mode}`)
                    : t('progress', { current: entries.length + 1, total: Number(roundLength) })}
                </h2>
                {!isFinished && (
                  <span className="text-sm text-neutral-500">
                    {t('remaining', { count: remaining })}
                  </span>
                )}
              </div>
              <button type="button" onClick={toggleFullscreen} className={smallButtonClass}>
                {isFullscreen ? t('exitFullscreenButton') : t('fullscreenButton')}
              </button>
            </div>
            {isFinished ? renderSummary() : renderQuestion()}
          </div>
        </div>

        <div className="min-w-0 space-y-5 lg:col-span-2">
          <fieldset className="space-y-2">
            <legend className="block text-sm font-medium text-neutral-700">
              {t('categoryLabel')}
            </legend>
            <div className="flex flex-wrap gap-2">
              {FILTERS.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={value === filter}
                  onClick={() => handleFilter(value)}
                  className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${
                    value === filter
                      ? 'bg-primary-600 border-primary-600 text-white'
                      : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
                  }`}
                >
                  {t(`categories.${value}`)}
                </button>
              ))}
            </div>
          </fieldset>

          <OptionToggle
            label={t('lengthLabel')}
            value={roundLength}
            options={ROUND_LENGTHS.map((value) => ({ value, label: value }))}
            onChange={setRoundLength}
          />

          <CopyButton
            label={t('copyAllButton', { count: pool.length })}
            copiedLabel={t('copied')}
            getText={getCategoryText}
          />

          <p dir="auto" className="text-sm text-neutral-500">
            {t('keyboardHint')}
          </p>
        </div>
      </div>
    </div>
  );
}
