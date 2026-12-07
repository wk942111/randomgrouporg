'use client';

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { PushButton } from './PushButton';
import {
  createSoundPlayer,
  drawAnswer,
  type Answer,
  type Draw,
  type SoundKind,
  type SoundPlayer,
} from './buttonUtils';
import { useFullscreen } from './useFullscreen';

/** random：按一下随机出答案；buttons：手动按 Yes / No 两个按钮并计数 */
type Mode = 'random' | 'buttons';

const REVEAL_MS = 500;
const VERDICT_MS = 450;
const HISTORY_SIZE = 10;
const QUESTION_MAX_LENGTH = 120;

interface Entry extends Draw {
  id: number;
  question: string;
}

interface Session {
  result: Entry | null;
  counts: Record<Answer, number>;
  history: Entry[];
}

/** 抽取中的状态：revealed 为三局两胜里已经揭晓的局数 */
interface Pending {
  rounds: Answer[];
  revealed: number;
}

const EMPTY_SESSION: Session = {
  result: null,
  counts: { yes: 0, no: 0, maybe: 0 },
  history: [],
};

const ANSWER_STYLE: Record<Answer, { panel: string; text: string; badge: string; bar: string }> = {
  yes: {
    panel: 'bg-accent-50 border-accent-300',
    text: 'text-accent-700',
    badge: 'bg-accent-50 text-accent-700 border-accent-200',
    bar: 'bg-accent-500',
  },
  no: {
    panel: 'bg-red-50 border-red-300',
    text: 'text-red-700',
    badge: 'bg-red-50 text-red-700 border-red-200',
    bar: 'bg-red-500',
  },
  maybe: {
    panel: 'bg-amber-50 border-amber-300',
    text: 'text-amber-800',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    bar: 'bg-amber-400',
  },
};

const ICON_PATH: Record<Answer, string> = {
  yes: 'M5 12.5l4.5 4.5L19 7.5',
  no: 'M6.5 6.5l11 11M17.5 6.5l-11 11',
  maybe: 'M8.5 9a3.5 3.5 0 115.8 2.6c-1.3 1.1-2.3 1.8-2.3 3.4M12 19h.01',
};

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/** 按文字长度选字号，保证各语言的答案在一行内放得下 */
function answerSizeClass(text: string): string {
  if (text.length <= 4) return 'text-5xl sm:text-7xl xl:text-8xl';
  if (text.length <= 7) return 'text-4xl sm:text-6xl xl:text-7xl';
  return 'text-3xl sm:text-5xl xl:text-6xl';
}

export function YesNoButton() {
  const t = useTranslations('tools.yesNoButton.ui');
  const locale = useLocale();

  const [mode, setMode] = useState<Mode>('random');
  const [sessions, setSessions] = useState<Record<Mode, Session>>({
    random: EMPTY_SESSION,
    buttons: EMPTY_SESSION,
  });
  const [question, setQuestion] = useState('');
  const [withMaybe, setWithMaybe] = useState(false);
  const [bestOfThree, setBestOfThree] = useState(false);
  const [isSoundOn, setIsSoundOn] = useState(false);
  const [pending, setPending] = useState<Pending | null>(null);

  const panelRef = useRef<HTMLDivElement>(null);
  const bigButtonRef = useRef<HTMLButtonElement>(null);
  const timeoutRef = useRef<number>();
  const isBusyRef = useRef(false);
  const entryIdRef = useRef(0);
  const soundRef = useRef<SoundPlayer | null>(null);
  const soundOnRef = useRef(false);

  const { isFullscreen, isPseudo, toggle: toggleFullscreen } = useFullscreen(panelRef);

  useEffect(
    () => () => {
      window.clearTimeout(timeoutRef.current);
      isBusyRef.current = false;
      soundRef.current?.dispose();
      soundRef.current = null;
    },
    []
  );

  const percentFormat = useMemo(
    () => new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 }),
    [locale]
  );

  const { result, counts, history } = sessions[mode];
  const total = counts.yes + counts.no + counts.maybe;
  const isPending = pending !== null;
  const shownQuestion = question.trim();
  const label = (answer: Answer) => t(`answers.${answer}`);

  const playSound = (kind: SoundKind) => {
    if (!soundOnRef.current) return;
    if (!soundRef.current) soundRef.current = createSoundPlayer();
    soundRef.current?.play(kind);
  };

  const record = (target: Mode, draw: Draw) => {
    entryIdRef.current += 1;
    const entry: Entry = { ...draw, id: entryIdRef.current, question: shownQuestion };
    setSessions((current) => {
      const session = current[target];
      return {
        ...current,
        [target]: {
          result: entry,
          counts: { ...session.counts, [entry.answer]: session.counts[entry.answer] + 1 },
          history: [entry, ...session.history].slice(0, HISTORY_SIZE),
        },
      };
    });
    playSound(entry.answer);
  };

  /** 清除当前显示的答案（问题或设置变化后，旧答案不再对应），统计和历史保留 */
  const clearResults = () => {
    setSessions((current) => ({
      random: { ...current.random, result: null },
      buttons: { ...current.buttons, result: null },
    }));
  };

  const handlePress = () => {
    if (isBusyRef.current) return;
    const draw = drawAnswer(withMaybe, bestOfThree);

    if (prefersReducedMotion()) {
      record('random', draw);
      return;
    }

    playSound('press');
    isBusyRef.current = true;
    setPending({ rounds: draw.rounds, revealed: 0 });

    const finish = () => {
      isBusyRef.current = false;
      setPending(null);
      record('random', draw);
    };
    // 三局两胜：逐局揭晓，最后停顿一下再给出最终答案
    const reveal = (count: number) => {
      setPending({ rounds: draw.rounds, revealed: count });
      timeoutRef.current =
        count < draw.rounds.length
          ? window.setTimeout(() => reveal(count + 1), REVEAL_MS)
          : window.setTimeout(finish, VERDICT_MS);
    };
    timeoutRef.current = window.setTimeout(
      draw.rounds.length > 0 ? () => reveal(1) : finish,
      REVEAL_MS
    );
  };

  const handleVote = (answer: Answer) => record('buttons', { answer, rounds: [] });

  const handleQuestionKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    // 输入法选词时的回车不触发
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
    event.preventDefault();
    if (event.repeat) return;
    if (mode === 'random') {
      // 焦点移到大按钮：手机键盘收起，之后可以直接按空格再来一次
      bigButtonRef.current?.focus();
      handlePress();
    } else {
      event.currentTarget.blur();
    }
  };

  const toggleSound = () => {
    const next = !soundOnRef.current;
    soundOnRef.current = next;
    setIsSoundOn(next);
    if (next) playSound('press');
  };

  const handleReset = () => {
    if (isBusyRef.current) return;
    setSessions((current) => ({ ...current, [mode]: EMPTY_SESSION }));
  };

  const shownRounds = pending ? pending.rounds.slice(0, pending.revealed) : result?.rounds ?? [];
  const showRounds = mode === 'random' && bestOfThree;
  const statAnswers: Answer[] =
    mode === 'random' && (withMaybe || counts.maybe > 0) ? ['yes', 'no', 'maybe'] : ['yes', 'no'];
  const visibleResult = isPending ? null : result;
  const pressText = t('pressButton');

  const modes: { value: Mode; label: string }[] = [
    { value: 'random', label: t('modeRandom') },
    { value: 'buttons', label: t('modeButtons') },
  ];

  return (
    // 模拟全屏时取消卡片的悬停位移，否则 fixed 会相对卡片定位
    <div
      className="card bg-white p-4 sm:p-6"
      style={isPseudo ? { transform: 'none' } : undefined}
    >
      <div
        role="group"
        aria-label={t('modeLabel')}
        className="mx-auto mb-4 grid max-w-xl grid-cols-2 gap-1 rounded-lg border border-neutral-200 bg-neutral-50 p-1"
      >
        {modes.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={mode === item.value}
            onClick={() => {
              if (!isBusyRef.current) setMode(item.value);
            }}
            className={`min-w-0 break-words rounded-md px-2 py-2 text-sm transition-colors ${
              mode === item.value
                ? 'bg-white font-medium text-primary-700 shadow-sm'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* 可全屏的主面板：答案显示屏 + 按钮 */}
      <div
        ref={panelRef}
        className={`bg-white ${
          isPseudo
            ? 'fixed inset-0 z-[100] overflow-auto'
            : isFullscreen
              ? 'h-full w-full overflow-auto'
              : ''
        }`}
      >
        <div
          className={
            isFullscreen ? 'flex min-h-full flex-col justify-center gap-6 p-4 sm:p-8' : 'space-y-4'
          }
        >
          <div
            className={`flex flex-col items-center ${
              isFullscreen ? 'gap-8' : 'gap-5 lg:flex-row-reverse lg:items-stretch lg:gap-8'
            }`}
          >
            {/* 答案显示屏：固定最小高度，按下前后按钮位置不变 */}
            <div
              className={`flex w-full min-w-0 flex-col items-center rounded-xl border-2 px-3 py-3 text-center transition-colors sm:px-6 ${
                visibleResult
                  ? ANSWER_STYLE[visibleResult.answer].panel
                  : 'border-neutral-200 bg-neutral-50'
              } ${isFullscreen ? '' : 'lg:w-1/2'}`}
            >
              <h2 className="text-sm font-medium text-neutral-500">
                {mode === 'random' ? t('answerHeading') : t('pressedHeading')}
              </h2>
              {shownQuestion && (
                <p
                  dir="auto"
                  className={`mt-1 w-full break-words font-medium text-neutral-900 ${
                    isFullscreen ? 'text-2xl sm:text-4xl' : 'text-base sm:text-xl'
                  }`}
                >
                  {shownQuestion}
                </p>
              )}
              <div
                aria-live="polite"
                aria-atomic="true"
                className={`flex w-full flex-1 items-center justify-center ${
                  isFullscreen ? 'min-h-[26vh]' : 'min-h-[4.5rem] sm:min-h-[7rem]'
                }`}
              >
                {isPending ? (
                  <span
                    aria-hidden="true"
                    className="animate-pulse text-5xl font-bold leading-none tracking-widest text-neutral-400"
                  >
                    •••
                  </span>
                ) : visibleResult ? (
                  <p
                    key={visibleResult.id}
                    className={`flex max-w-full items-center justify-center gap-[0.2em] whitespace-nowrap font-extrabold uppercase leading-tight motion-safe:animate-[fadeIn_150ms_ease-out] ${
                      ANSWER_STYLE[visibleResult.answer].text
                    } ${isFullscreen ? '' : answerSizeClass(label(visibleResult.answer))}`}
                    style={
                      isFullscreen
                        ? {
                            fontSize: `min(${Math.floor(
                              90 / (label(visibleResult.answer).length + 2)
                            )}vw, 20vh)`,
                          }
                        : undefined
                    }
                  >
                    <AnswerIcon answer={visibleResult.answer} />
                    <span>{label(visibleResult.answer)}</span>
                  </p>
                ) : (
                  <p className={`text-neutral-500 ${isFullscreen ? 'text-xl sm:text-2xl' : ''}`}>
                    {mode === 'random' ? t('emptyRandom') : t('emptyButtons')}
                  </p>
                )}
              </div>
              {showRounds && (
                <ol
                  aria-label={t('roundsLabel')}
                  className="flex min-h-[1.75rem] flex-wrap items-center justify-center gap-1.5"
                >
                  {Array.from({ length: Math.max(3, shownRounds.length) }, (_, index) => {
                    const round = shownRounds[index];
                    return round ? (
                      <li
                        key={index}
                        className={`rounded-full border px-2 py-0.5 text-xs font-medium sm:text-sm ${ANSWER_STYLE[round].badge}`}
                      >
                        {label(round)}
                      </li>
                    ) : (
                      <li
                        key={index}
                        aria-hidden="true"
                        className="h-6 w-10 rounded-full border border-dashed border-neutral-300"
                      />
                    );
                  })}
                </ol>
              )}
            </div>

            {/* 按钮 */}
            <div
              className={`flex w-full items-center justify-center pt-3 ${
                isFullscreen ? '' : 'lg:w-1/2'
              }`}
            >
              {mode === 'random' ? (
                <PushButton
                  ref={bigButtonRef}
                  tone="primary"
                  onPress={handlePress}
                  isDown={isPending}
                  ariaLabel={t('pressLabel')}
                  className={isFullscreen ? '' : 'w-44 sm:w-60'}
                  style={isFullscreen ? { width: 'min(60vw, 42vh)' } : undefined}
                >
                  <span
                    className={`max-w-full break-words ${
                      isFullscreen
                        ? 'text-2xl sm:text-4xl'
                        : pressText.length <= 6
                          ? 'text-2xl sm:text-4xl'
                          : 'text-xl sm:text-3xl'
                    }`}
                  >
                    {pressText}
                  </span>
                </PushButton>
              ) : (
                <div className={`flex w-full justify-center ${isFullscreen ? 'gap-[6vw]' : 'gap-4 sm:gap-8'}`}>
                  {(['yes', 'no'] as const).map((answer) => (
                    <div
                      key={answer}
                      className={`flex min-w-0 flex-col items-center gap-2 ${
                        isFullscreen ? '' : 'w-1/2 max-w-[13rem]'
                      }`}
                    >
                      <PushButton
                        tone={answer}
                        onPress={() => handleVote(answer)}
                        className={isFullscreen ? '' : 'w-full'}
                        style={isFullscreen ? { width: 'min(40vw, 40vh)' } : undefined}
                      >
                        <span
                          className={`flex flex-col items-center uppercase ${
                            isFullscreen ? 'text-3xl sm:text-5xl' : 'text-2xl sm:text-4xl'
                          }`}
                        >
                          <AnswerIcon answer={answer} />
                          {label(answer)}
                        </span>
                      </PushButton>
                      <span
                        className={`font-bold tabular-nums ${ANSWER_STYLE[answer].text} ${
                          isFullscreen ? 'text-4xl sm:text-5xl' : 'text-2xl'
                        }`}
                      >
                        {counts[answer]}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={toggleSound}
              className="btn btn-secondary gap-2 px-3 py-2 text-sm"
            >
              <SoundIcon on={isSoundOn} />
              <span>{isSoundOn ? t('soundOn') : t('soundOff')}</span>
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="btn btn-secondary gap-2 px-3 py-2 text-sm"
            >
              <FullscreenIcon exit={isFullscreen} />
              <span>{isFullscreen ? t('exitFullscreenButton') : t('fullscreenButton')}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-8 border-t border-neutral-100 pt-6 lg:grid-cols-2">
        {/* 问题与选项 */}
        <div className="min-w-0 space-y-5">
          <div className="space-y-2">
            <label
              htmlFor="yes-no-button-question"
              className="block text-sm font-medium text-neutral-700"
            >
              {t('questionLabel')}
            </label>
            <input
              id="yes-no-button-question"
              type="text"
              dir="auto"
              value={question}
              readOnly={isPending}
              maxLength={QUESTION_MAX_LENGTH}
              autoComplete="off"
              enterKeyHint="go"
              placeholder={t('questionPlaceholder')}
              aria-describedby="yes-no-button-question-hint"
              onChange={(event) => {
                setQuestion(event.target.value);
                clearResults();
              }}
              onKeyDown={handleQuestionKeyDown}
              className="input-field"
            />
            <p id="yes-no-button-question-hint" className="text-sm text-neutral-500">
              {t('questionHint')}
            </p>
          </div>

          {mode === 'random' ? (
            <div className="space-y-3">
              <CheckOption
                label={t('maybeLabel')}
                checked={withMaybe}
                disabled={isPending}
                onChange={(next) => {
                  setWithMaybe(next);
                  clearResults();
                }}
              />
              <CheckOption
                label={t('bestOfThreeLabel')}
                hint={t('bestOfThreeHint')}
                checked={bestOfThree}
                disabled={isPending}
                onChange={(next) => {
                  setBestOfThree(next);
                  clearResults();
                }}
              />
            </div>
          ) : (
            <p className="text-sm text-neutral-600">{t('buttonsHint')}</p>
          )}
        </div>

        {/* 统计与历史 */}
        <div className="min-w-0 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-medium text-neutral-900">{t('statsTitle')}</h3>
              <span className="text-sm text-neutral-500">{t('statsTotal', { count: total })}</span>
            </div>
            <ul className="space-y-2">
              {statAnswers.map((answer) => {
                const share = total ? counts[answer] / total : 0;
                return (
                  <li key={answer} className="text-sm">
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <span className="font-medium text-neutral-800">{label(answer)}</span>
                      <span className="tabular-nums text-neutral-500">
                        {counts[answer]} · {percentFormat.format(share)}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-neutral-100">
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
                    className={`flex min-w-0 flex-wrap items-center gap-2 text-sm ${
                      entry.question || entry.rounds.length > 0 ? 'w-full' : ''
                    }`}
                  >
                    <span
                      className={`shrink-0 rounded-full border px-3 py-1 font-medium ${ANSWER_STYLE[entry.answer].badge}`}
                    >
                      {label(entry.answer)}
                    </span>
                    {entry.question && (
                      <span dir="auto" className="min-w-0 break-words text-neutral-700">
                        {entry.question}
                      </span>
                    )}
                    {entry.rounds.length > 0 && (
                      <span className="text-xs text-neutral-500">
                        ({entry.rounds.map(label).join(' · ')})
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-neutral-500">{t('historyEmpty', { max: HISTORY_SIZE })}</p>
            )}
          </div>

          <button
            type="button"
            onClick={handleReset}
            disabled={isPending || total === 0}
            className="btn btn-secondary hover:border-red-200 hover:text-red-600 disabled:opacity-50"
          >
            {t('resetButton')}
          </button>
        </div>
      </div>
    </div>
  );
}

interface CheckOptionProps {
  label: string;
  hint?: string;
  checked: boolean;
  disabled: boolean;
  onChange: (checked: boolean) => void;
}

function CheckOption({ label, hint, checked, disabled, onChange }: CheckOptionProps) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-sm text-neutral-700">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 h-5 w-5 shrink-0 accent-primary-600"
      />
      <span className="min-w-0">
        <span className="font-medium">{label}</span>
        {hint && <span className="mt-0.5 block text-neutral-500">{hint}</span>}
      </span>
    </label>
  );
}

function AnswerIcon({ answer }: { answer: Answer }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-[0.9em] w-[0.9em] shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={ICON_PATH[answer]} />
    </svg>
  );
}

function SoundIcon({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M11 5 6 9H3v6h3l5 4V5z" strokeLinejoin="round" />
      <path
        d={on ? 'M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13' : 'm16 9 5 6m0-6-5 6'}
        strokeLinecap="round"
      />
    </svg>
  );
}

function FullscreenIcon({ exit }: { exit: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path
        d={exit ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
