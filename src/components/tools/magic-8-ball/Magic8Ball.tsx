'use client';

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { useTranslations } from 'next-intl';
import { copyText } from '@/utils/download';
import { useFullscreen } from '../yes-or-no-button/useFullscreen';
import { EightBallVisual } from './EightBallVisual';
import {
  BALL_MODES,
  drawMagicAnswer,
  type AnswerSpec,
  type AnswerTone,
  type BallMode,
} from './magic8BallData';

const SHAKE_MS = 640;
const HISTORY_LIMIT = 20;
const QUESTION_MAX_LENGTH = 140;

interface ShakeEntry {
  id: number;
  question: string;
  answer: AnswerSpec;
  mode: BallMode;
}

const TONE_STYLE: Record<AnswerTone, { panel: string; badge: string; text: string }> = {
  positive: {
    panel: 'border-accent-300 bg-accent-50',
    badge: 'border-accent-200 bg-accent-100 text-accent-800',
    text: 'text-accent-800',
  },
  neutral: {
    panel: 'border-amber-300 bg-amber-50',
    badge: 'border-amber-200 bg-amber-100 text-amber-800',
    text: 'text-amber-900',
  },
  negative: {
    panel: 'border-red-300 bg-red-50',
    badge: 'border-red-200 bg-red-100 text-red-800',
    text: 'text-red-800',
  },
};

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export function Magic8Ball() {
  const t = useTranslations('tools.magic8Ball.ui');
  const questionInputId = useId();

  const [mode, setMode] = useState<BallMode>('classic');
  const [question, setQuestion] = useState('');
  const [currentEntry, setCurrentEntry] = useState<ShakeEntry | null>(null);
  const [history, setHistory] = useState<ShakeEntry[]>([]);
  const [isShaking, setIsShaking] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const panelRef = useRef<HTMLDivElement>(null);
  const shakeButtonRef = useRef<HTMLButtonElement>(null);
  const timerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const busyRef = useRef(false);
  const nextIdRef = useRef(1);

  const { isFullscreen, isPseudo, toggle: toggleFullscreen } = useFullscreen(panelRef);

  const resolveAnswerText = useCallback(
    (spec: AnswerSpec): string =>
      spec.pool === 'party' ? t(`partyAnswers.${spec.id}`) : t(`classicAnswers.${spec.id}`),
    [t]
  );

  // 组件卸载时清理定时器
  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      busyRef.current = false;
    },
    []
  );

  const handleShake = useCallback(() => {
    if (busyRef.current) return;

    const spec = drawMagicAnswer(mode);
    const trimmedQuestion = question.trim();
    const commit = () => {
      const entry: ShakeEntry = {
        id: nextIdRef.current++,
        question: trimmedQuestion,
        answer: spec,
        mode,
      };
      busyRef.current = false;
      setIsShaking(false);
      setCurrentEntry(entry);
      setHistory((prev) => [entry, ...prev].slice(0, HISTORY_LIMIT));
    };

    if (prefersReducedMotion()) {
      commit();
      return;
    }

    busyRef.current = true;
    setIsShaking(true);
    timerRef.current = window.setTimeout(commit, SHAKE_MS);
  }, [mode, question]);

  // 空格键快捷摇一摇（当焦点不在输入元素或可点击控件上时）
  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.code !== 'Space' || event.repeat || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'BUTTON' ||
          target.tagName === 'A' ||
          target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      handleShake();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleShake]);

  const handleQuestionKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    // 输入法选词确认时不触发摇晃
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
    event.preventDefault();
    if (event.repeat) return;
    shakeButtonRef.current?.focus();
    handleShake();
  };

  const handleCopyCurrent = async () => {
    if (!currentEntry) return;
    const answerText = resolveAnswerText(currentEntry.answer);
    const toneLabel = t(`tones.${currentEntry.answer.tone}`);
    const payload = currentEntry.question
      ? `${currentEntry.question}\n${answerText} (${toneLabel})`
      : `${answerText} (${toneLabel})`;
    const ok = await copyText(payload);
    if (ok) {
      setIsCopied(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const handleClearHistory = () => {
    if (busyRef.current) return;
    setHistory([]);
    setCurrentEntry(null);
  };

  // 本次会话三类倾向计数
  const toneCounts = history.reduce<Record<AnswerTone, number>>(
    (acc, item) => {
      acc[item.answer.tone] += 1;
      return acc;
    },
    { positive: 0, neutral: 0, negative: 0 }
  );

  const visibleEntry = isShaking ? null : currentEntry;
  const visibleAnswerText = visibleEntry ? resolveAnswerText(visibleEntry.answer) : null;

  return (
    // 模拟全屏时取消 card 悬停位移，防止 fixed 子元素相对卡片定位
    <div
      className="card bg-white p-4 sm:p-6"
      style={isPseudo ? { transform: 'none' } : undefined}
    >
      {/* 模式切换 */}
      <div className="mb-5 space-y-2">
        <div
          role="group"
          aria-label={t('modeLabel')}
          className="mx-auto flex max-w-2xl flex-wrap gap-1 rounded-lg border border-neutral-200 bg-neutral-50 p-1"
        >
          {BALL_MODES.map((item) => {
            const isActive = mode === item;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  if (!busyRef.current) setMode(item);
                }}
                className={`min-w-[5.5rem] flex-1 break-words rounded-md px-3 py-2 text-sm transition-colors ${
                  isActive
                    ? 'bg-white font-medium text-primary-700 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {t(`modes.${item}`)}
              </button>
            );
          })}
        </div>
        <p className="text-center text-xs text-neutral-500 sm:text-sm">{t(`modeHints.${mode}`)}</p>
      </div>

      {/* 可全屏的主交互面板 */}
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
            isFullscreen
              ? 'mx-auto flex min-h-full max-w-4xl flex-col items-center justify-center gap-6 p-4 sm:p-8'
              : 'space-y-6'
          }
        >
          {isFullscreen && (
            <div className="flex w-full items-center justify-between gap-3">
              <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700 sm:text-sm">
                {t(`modes.${mode}`)}
              </span>
              <button
                type="button"
                onClick={toggleFullscreen}
                className="btn btn-secondary px-4 py-2 text-sm"
              >
                {t('exitFullscreenButton')}
              </button>
            </div>
          )}

          {/* 桌面端左右布局（左控制与结果 / 右 8 号球或左球右答复）；全屏时上下居中 */}
          <div
            className={`flex flex-col items-center gap-6 ${
              isFullscreen ? 'w-full' : 'lg:flex-row lg:items-stretch lg:gap-8'
            }`}
          >
            {/* 左侧（全屏上方）：神奇 8 号球交互主体 */}
            <div
              className={`flex w-full flex-col items-center justify-center rounded-2xl border border-neutral-200 bg-gradient-to-b from-neutral-50 to-neutral-100/70 px-4 py-6 sm:py-8 ${
                isFullscreen ? 'max-w-xl' : 'lg:w-5/12'
              }`}
            >
              <EightBallVisual
                answerText={visibleAnswerText}
                tone={visibleEntry?.answer.tone ?? null}
                isShaking={isShaking}
                revealKey={visibleEntry?.id ?? 0}
                onShake={handleShake}
                ariaLabel={t('ballAriaLabel')}
                isFullscreen={isFullscreen}
              />
              <button
                ref={shakeButtonRef}
                type="button"
                onClick={handleShake}
                disabled={isShaking}
                className="btn btn-primary mt-5 w-full max-w-xs py-3 text-base font-semibold disabled:opacity-70"
              >
                {isShaking ? t('shakingButton') : t('shakeButton')}
              </button>
            </div>

            {/* 右侧（全屏下方）：问题输入 + 当前答复展示面板 */}
            <div
              className={`flex w-full min-w-0 flex-col justify-between gap-4 ${
                isFullscreen ? 'max-w-xl' : 'lg:w-7/12'
              }`}
            >
              {/* 问题输入框（非全屏或全屏均可快速提问） */}
              <div className="space-y-1.5">
                <label
                  htmlFor={questionInputId}
                  className="block text-sm font-medium text-neutral-700"
                >
                  {t('questionLabel')}
                </label>
                <input
                  id={questionInputId}
                  type="text"
                  dir="auto"
                  maxLength={QUESTION_MAX_LENGTH}
                  value={question}
                  onChange={(event) => setQuestion(event.target.value)}
                  onKeyDown={handleQuestionKeyDown}
                  placeholder={t('questionPlaceholder')}
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 sm:text-base"
                />
                <p className="text-xs text-neutral-500">{t('questionHint')}</p>
              </div>

              {/* 结果展示卡 */}
              <div
                aria-live="polite"
                aria-atomic="true"
                className={`flex flex-1 flex-col items-center justify-center rounded-xl border-2 px-4 py-6 text-center transition-colors sm:px-6 ${
                  visibleEntry
                    ? TONE_STYLE[visibleEntry.answer.tone].panel
                    : 'border-neutral-200 bg-neutral-50'
                }`}
              >
                <h2 className="text-sm font-medium text-neutral-500">{t('answerHeading')}</h2>

                {visibleEntry?.question && (
                  <p
                    dir="auto"
                    className="mt-2 max-w-full break-words text-sm font-medium text-neutral-700 sm:text-base"
                  >
                    “{visibleEntry.question}”
                  </p>
                )}

                <div className="mt-3 flex min-h-[4.5rem] w-full flex-col items-center justify-center gap-3">
                  {isShaking ? (
                    <p className="text-base font-medium text-neutral-500 motion-safe:animate-pulse">
                      {t('shakingPrompt')}
                    </p>
                  ) : visibleEntry && visibleAnswerText ? (
                    <>
                      <p
                        dir="auto"
                        className={`max-w-full break-words font-extrabold leading-tight ${
                          TONE_STYLE[visibleEntry.answer.tone].text
                        } ${isFullscreen ? 'text-3xl sm:text-5xl' : 'text-2xl sm:text-4xl'}`}
                      >
                        {visibleAnswerText}
                      </p>
                      <span
                        className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-semibold sm:text-sm ${
                          TONE_STYLE[visibleEntry.answer.tone].badge
                        }`}
                      >
                        {t(`tones.${visibleEntry.answer.tone}`)}
                      </span>
                    </>
                  ) : (
                    <p className="max-w-md text-sm text-neutral-500 sm:text-base">
                      {t('emptyPrompt')}
                    </p>
                  )}
                </div>
              </div>

              {/* 工具操作栏：复制结果 / 全屏 */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleCopyCurrent}
                  disabled={!visibleEntry}
                  className="btn btn-secondary px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isCopied ? t('copiedButton') : t('copyButton')}
                </button>
                {!isFullscreen && (
                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="btn btn-secondary px-4 py-2 text-sm"
                  >
                    {t('fullscreenButton')}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 本次会话统计与最近 20 条问答历史 */}
      <div className="mt-6 border-t border-neutral-200 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-medium text-neutral-900">{t('historyTitle')}</h2>
            <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-600">
              {t('historyCount', { count: history.length, max: HISTORY_LIMIT })}
            </span>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={handleClearHistory}
              className="btn btn-secondary px-3.5 py-1.5 text-xs sm:text-sm"
            >
              {t('clearHistoryButton')}
            </button>
          )}
        </div>

        {/* 倾向统计标签 */}
        {history.length > 0 && (
          <div
            aria-label={t('statsTitle')}
            className="mt-3 flex flex-wrap items-center gap-2 text-xs sm:text-sm"
          >
            <span className="font-medium text-neutral-600">
              {t('statsTotal', { count: history.length })}
            </span>
            {(['positive', 'neutral', 'negative'] as const).map((toneKey) => (
              <span
                key={toneKey}
                className={`rounded-full border px-2.5 py-0.5 font-medium ${TONE_STYLE[toneKey].badge}`}
              >
                {t(`tones.${toneKey}`)}: {toneCounts[toneKey]}
              </span>
            ))}
          </div>
        )}

        {history.length === 0 ? (
          <p className="mt-3 text-sm text-neutral-500">
            {t('historyEmpty', { max: HISTORY_LIMIT })}
          </p>
        ) : (
          <ol className="mt-4 space-y-2">
            {history.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50/70 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <div className="min-w-0 flex-1">
                  <p
                    dir="auto"
                    className={`truncate text-xs sm:text-sm ${
                      item.question ? 'text-neutral-600' : 'italic text-neutral-400'
                    }`}
                  >
                    {item.question || t('noQuestionLabel')}
                  </p>
                  <p
                    dir="auto"
                    className="mt-0.5 break-words text-sm font-semibold text-neutral-900 sm:text-base"
                  >
                    {resolveAnswerText(item.answer)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                      TONE_STYLE[item.answer.tone].badge
                    }`}
                  >
                    {t(`tones.${item.answer.tone}`)}
                  </span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs text-neutral-500 ring-1 ring-neutral-200">
                    {t(`modes.${item.mode}`)}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
