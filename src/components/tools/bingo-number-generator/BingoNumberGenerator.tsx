'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { csvCell } from '@/utils/download';
import { ResultToolbar } from '../shared/ResultToolbar';
import { useFullscreen } from '../yes-or-no-button/useFullscreen';
import { BingoBoard } from './BingoBoard';
import {
  AUTO_INTERVALS,
  cancelSpeech,
  createShuffledDeck,
  formatBingoBall,
  getBingoColumn,
  getTotalBalls,
  isSpeechSynthesisSupported,
  speakBingoBall,
  type AutoInterval,
  type BingoMode,
} from './bingoLogic';

type AutoState = 'idle' | 'running' | 'paused';

/** 待确认的破坏性操作：重置或切换模式 */
type PendingConfirm = { type: 'reset' } | { type: 'switchMode'; targetMode: BingoMode };

/** 重置前的快照，供一键撤销误触 */
interface GameSnapshot {
  mode: BingoMode;
  deck: number[];
  calledCount: number;
}

const RECENT_LIMIT = 5;

export function BingoNumberGenerator() {
  const t = useTranslations('tools.bingoNumberGenerator.ui');
  const locale = useLocale();

  const [mode, setMode] = useState<BingoMode>('75');
  const [deck, setDeck] = useState<number[]>(() => createShuffledDeck('75'));
  const [calledCount, setCalledCount] = useState(0);
  const [autoState, setAutoState] = useState<AutoState>('idle');
  const [intervalSec, setIntervalSec] = useState<AutoInterval>(5);
  const [countdown, setCountdown] = useState<number>(5);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm | null>(null);
  const [undoSnapshot, setUndoSnapshot] = useState<GameSnapshot | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const voiceEnabledRef = useRef(false);
  const localeRef = useRef(locale);
  const calledCountRef = useRef(0);
  const countdownRef = useRef<number>(5);

  const { isFullscreen, isPseudo, toggle: toggleFullscreen } = useFullscreen(stageRef);

  useEffect(() => {
    setSpeechSupported(isSpeechSynthesisSupported());
    return () => {
      cancelSpeech();
    };
  }, []);

  useEffect(() => {
    voiceEnabledRef.current = voiceEnabled;
  }, [voiceEnabled]);

  useEffect(() => {
    localeRef.current = locale;
  }, [locale]);

  useEffect(() => {
    calledCountRef.current = calledCount;
  }, [calledCount]);

  useEffect(() => {
    countdownRef.current = countdown;
  }, [countdown]);

  const totalBalls = getTotalBalls(mode);
  const remainingBalls = totalBalls - calledCount;
  const isFinished = calledCount >= totalBalls;

  const calledBalls = useMemo(() => deck.slice(0, calledCount), [deck, calledCount]);
  const calledSet = useMemo(() => new Set(calledBalls), [calledBalls]);
  const latestBall = calledCount > 0 ? deck[calledCount - 1] : null;
  // 最近 5 个历史球（不含当前球，按刚抽出的倒序排列）
  const recentBalls = useMemo(() => {
    if (calledCount <= 1) return [];
    const start = Math.max(0, calledCount - 1 - RECENT_LIMIT);
    return deck.slice(start, calledCount - 1).reverse();
  }, [deck, calledCount]);

  /** 抽取下一球（避免在 state updater 中执行副作用，兼容 React StrictMode） */
  const drawNextBall = useCallback(() => {
    const limit = getTotalBalls(mode);
    const current = calledCountRef.current;
    if (current >= limit) {
      setAutoState('idle');
      return;
    }

    const nextBall = deck[current];
    const nextCount = current + 1;
    calledCountRef.current = nextCount;
    setPendingConfirm(null);
    setUndoSnapshot(null);
    setCalledCount(nextCount);

    if (voiceEnabledRef.current && nextBall !== undefined) {
      speakBingoBall(nextBall, mode, localeRef.current);
    }
    if (nextCount >= limit) {
      setAutoState('idle');
    }
  }, [deck, mode]);

  // 自动叫号倒计时器
  useEffect(() => {
    if (autoState !== 'running') return undefined;
    if (isFinished) {
      setAutoState('idle');
      return undefined;
    }

    const timer = window.setInterval(() => {
      if (countdownRef.current <= 1) {
        drawNextBall();
        countdownRef.current = intervalSec;
        setCountdown(intervalSec);
      } else {
        const next = countdownRef.current - 1;
        countdownRef.current = next;
        setCountdown(next);
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [autoState, drawNextBall, intervalSec, isFinished]);

  // 空格键快捷抽下一球（仅当焦点不在可交互控件上时）
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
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
      if (isFinished) return;
      event.preventDefault();
      drawNextBall();
      if (autoState === 'running') {
        countdownRef.current = intervalSec;
        setCountdown(intervalSec);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [autoState, drawNextBall, intervalSec, isFinished]);

  const handleManualDraw = () => {
    if (isFinished) return;
    drawNextBall();
    // 自动叫号中手动提前抽取时，重置本轮倒计时避免立刻连抽
    if (autoState === 'running') {
      countdownRef.current = intervalSec;
      setCountdown(intervalSec);
    }
  };

  const handleToggleAuto = () => {
    if (isFinished) return;
    if (autoState === 'idle') {
      drawNextBall();
      countdownRef.current = intervalSec;
      setCountdown(intervalSec);
      if (calledCountRef.current < getTotalBalls(mode)) {
        setAutoState('running');
      }
    } else if (autoState === 'running') {
      setAutoState('paused');
    } else {
      setAutoState('running');
    }
  };

  const handleStopAuto = () => {
    setAutoState('idle');
    countdownRef.current = intervalSec;
    setCountdown(intervalSec);
  };

  const handleIntervalChange = (nextInterval: AutoInterval) => {
    setIntervalSec(nextInterval);
    countdownRef.current = nextInterval;
    setCountdown(nextInterval);
  };

  const handleToggleVoice = () => {
    if (!speechSupported) return;
    setVoiceEnabled((prev) => {
      const next = !prev;
      if (!next) cancelSpeech();
      return next;
    });
  };

  /** 执行真正的重置或模式切换，保留快照用于撤销 */
  const executeReset = (targetMode: BingoMode, saveSnapshot: boolean) => {
    cancelSpeech();
    setAutoState('idle');
    countdownRef.current = intervalSec;
    setCountdown(intervalSec);
    setPendingConfirm(null);
    if (saveSnapshot && calledCount > 0) {
      setUndoSnapshot({ mode, deck, calledCount });
    } else {
      setUndoSnapshot(null);
    }
    setMode(targetMode);
    setDeck(createShuffledDeck(targetMode));
    calledCountRef.current = 0;
    setCalledCount(0);
  };

  const requestSwitchMode = (targetMode: BingoMode) => {
    if (targetMode === mode) return;
    if (calledCount === 0) {
      executeReset(targetMode, false);
      return;
    }
    setAutoState((prev) => (prev === 'running' ? 'paused' : prev));
    setPendingConfirm({ type: 'switchMode', targetMode });
  };

  const requestReset = () => {
    if (calledCount === 0) {
      executeReset(mode, false);
      return;
    }
    setAutoState((prev) => (prev === 'running' ? 'paused' : prev));
    setPendingConfirm({ type: 'reset' });
  };

  const handleConfirmPending = () => {
    if (!pendingConfirm) return;
    if (pendingConfirm.type === 'reset') {
      executeReset(mode, true);
    } else {
      executeReset(pendingConfirm.targetMode, true);
    }
  };

  const handleUndoReset = () => {
    if (!undoSnapshot) return;
    cancelSpeech();
    setAutoState('idle');
    countdownRef.current = intervalSec;
    setCountdown(intervalSec);
    setMode(undoSnapshot.mode);
    setDeck(undoSnapshot.deck);
    calledCountRef.current = undoSnapshot.calledCount;
    setCalledCount(undoSnapshot.calledCount);
    setUndoSnapshot(null);
  };

  // 复制与导出格式化
  const getExportText = () =>
    calledBalls.map((ball, idx) => `${idx + 1}. ${formatBingoBall(ball, mode)}`).join('\n');

  const getExportCsv = () => {
    if (mode === '75') {
      const header = [
        t('csvOrderHeader'),
        t('csvBallHeader'),
        t('csvLetterHeader'),
        t('csvNumberHeader'),
      ]
        .map(csvCell)
        .join(',');
      const rows = calledBalls.map((ball, idx) =>
        [
          String(idx + 1),
          formatBingoBall(ball, '75'),
          getBingoColumn(ball).letter,
          String(ball),
        ]
          .map(csvCell)
          .join(',')
      );
      return [header, ...rows].join('\n');
    }

    const header = [t('csvOrderHeader'), t('csvNumberHeader')].map(csvCell).join(',');
    const rows = calledBalls.map((ball, idx) => [String(idx + 1), String(ball)].map(csvCell).join(','));
    return [header, ...rows].join('\n');
  };

  const latestCol = latestBall !== null && mode === '75' ? getBingoColumn(latestBall) : null;
  const progressPercent = Math.round((calledCount / totalBalls) * 100);

  return (
    // 模拟全屏时取消 card 悬停位移，避免 fixed 相对卡片定位
    <div
      className="card bg-white p-4 sm:p-6"
      style={isPseudo ? { transform: 'none' } : undefined}
    >
      {/* 顶部模式切换 */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label={t('modeLabel')}
          className="inline-flex w-full flex-wrap rounded-lg border border-neutral-200 bg-neutral-50 p-1 gap-1 sm:w-auto"
        >
          {(['75', '90'] as const).map((item) => {
            const active = mode === item;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => requestSwitchMode(item)}
                className={`min-w-[7rem] flex-1 rounded-md px-3.5 py-2 text-sm transition-colors sm:flex-none ${
                  active
                    ? 'bg-white font-medium text-primary-700 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {item === '75' ? t('mode75') : t('mode90')}
              </button>
            );
          })}
        </div>

        {/* 语音播报与全屏控制 */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleVoice}
            disabled={!speechSupported}
            aria-pressed={voiceEnabled}
            className={`btn px-3.5 py-2 text-xs sm:text-sm ${
              voiceEnabled
                ? 'border border-primary-300 bg-primary-50 text-primary-700'
                : 'btn-secondary'
            } disabled:cursor-not-allowed disabled:opacity-50`}
          >
            {!speechSupported
              ? t('voiceUnsupported')
              : voiceEnabled
                ? t('voiceOn')
                : t('voiceOff')}
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="btn btn-secondary px-3.5 py-2 text-xs sm:text-sm"
          >
            {t('fullscreenButton')}
          </button>
        </div>
      </div>

      {/* 防误触内联确认条 */}
      {pendingConfirm && (
        <div
          role="alert"
          className="mb-4 flex flex-col gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm font-medium text-amber-900">
            {pendingConfirm.type === 'reset'
              ? t('confirmResetMessage', { called: calledCount })
              : t('confirmSwitchMessage', {
                  called: calledCount,
                  mode: pendingConfirm.targetMode === '75' ? t('mode75') : t('mode90'),
                })}
          </p>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleConfirmPending}
              className="btn bg-amber-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 sm:text-sm"
            >
              {t('confirmAction')}
            </button>
            <button
              type="button"
              onClick={() => setPendingConfirm(null)}
              className="btn btn-secondary px-3.5 py-1.5 text-xs sm:text-sm"
            >
              {t('cancelAction')}
            </button>
          </div>
        </div>
      )}

      {/* 重置后的撤销条 */}
      {undoSnapshot && !pendingConfirm && (
        <div
          role="status"
          className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-2.5"
        >
          <span className="text-sm text-neutral-700">{t('undoResetMessage')}</span>
          <button
            type="button"
            onClick={handleUndoReset}
            className="btn btn-secondary px-3 py-1 text-xs font-medium text-primary-700 sm:text-sm"
          >
            {t('undoResetButton')}
          </button>
        </div>
      )}

      {/* 可全屏投影的核心叫号台 */}
      <div
        ref={stageRef}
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
              ? 'mx-auto flex min-h-full max-w-6xl flex-col justify-between gap-6 p-4 sm:p-8'
              : 'space-y-6'
          }
        >
          {/* 全屏顶部栏 */}
          {isFullscreen && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-primary-50 px-3 py-1 text-sm font-semibold text-primary-700">
                  {mode === '75' ? t('mode75') : t('mode90')}
                </span>
                <span className="text-sm font-medium text-neutral-600">
                  {t('progressCalled', { called: calledCount, total: totalBalls })}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleVoice}
                  disabled={!speechSupported}
                  className={`btn px-3.5 py-2 text-sm ${
                    voiceEnabled
                      ? 'border border-primary-300 bg-primary-50 text-primary-700'
                      : 'btn-secondary'
                  }`}
                >
                  {!speechSupported
                    ? t('voiceUnsupported')
                    : voiceEnabled
                      ? t('voiceOn')
                      : t('voiceOff')}
                </button>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="btn btn-secondary px-4 py-2 text-sm"
                >
                  {t('exitFullscreenButton')}
                </button>
              </div>
            </div>
          )}

          {/* 叫号主区域：桌面端左右分栏（左操作控制 / 右大号当前球与最近 5 球） */}
          <div className="flex flex-col gap-6 lg:flex-row lg:items-stretch">
            {/* 当前球展示区（手机端排在上方便于一眼看到，桌面端在右侧放大呈现） */}
            <div
              className={`order-1 flex w-full min-w-0 flex-col items-center justify-between rounded-2xl border border-neutral-200 bg-gradient-to-b from-neutral-50 to-white p-5 text-center sm:p-6 lg:order-2 ${
                isFullscreen ? 'lg:w-7/12' : 'lg:w-3/5'
              }`}
            >
              {/* 顶部进度统计 */}
              <div className="w-full space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-neutral-600 sm:text-sm">
                  <h2 className="text-sm font-medium text-neutral-500">{t('currentBallHeading')}</h2>
                  <div className="flex flex-wrap items-center gap-3 tabular-nums">
                    <span>{t('progressCalled', { called: calledCount, total: totalBalls })}</span>
                    <span className="text-neutral-400">·</span>
                    <span>{t('progressRemaining', { remaining: remainingBalls })}</span>
                  </div>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-200">
                  <div
                    className="h-full rounded-full bg-primary-600 transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* 大号立体宾果球 */}
              <div
                aria-live="polite"
                aria-atomic="true"
                className="my-5 flex flex-col items-center justify-center"
              >
                {latestBall !== null ? (
                  <div
                    key={`${mode}-${latestBall}`}
                    dir="ltr"
                    className={`relative flex items-center justify-center rounded-full bg-gradient-to-br shadow-[0_18px_36px_-10px_rgba(15,23,42,0.38)] ring-4 motion-safe:animate-[fadeIn_180ms_ease-out] ${
                      latestCol
                        ? `${latestCol.ballBg} ${latestCol.ballRing}`
                        : 'from-primary-500 to-primary-700 ring-primary-200'
                    } ${
                      isFullscreen
                        ? 'h-52 w-52 sm:h-64 sm:w-64'
                        : 'h-40 w-40 sm:h-48 sm:w-48'
                    }`}
                  >
                    {/* 球面高光 */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-[18%] top-[10%] h-[18%] w-[32%] -rotate-24 rounded-full bg-white/35 blur-[1px]"
                    />
                    {/* 白色内圈号码窗 */}
                    <div className="flex h-[70%] w-[70%] flex-col items-center justify-center rounded-full bg-white shadow-inner">
                      {latestCol && (
                        <span
                          className={`font-black leading-none tracking-wider text-neutral-500 ${
                            isFullscreen ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
                          }`}
                        >
                          {latestCol.letter}
                        </span>
                      )}
                      <span
                        className={`font-black leading-none tracking-tight text-neutral-900 tabular-nums ${
                          isFullscreen
                            ? latestCol
                              ? 'text-6xl sm:text-7xl'
                              : 'text-7xl sm:text-8xl'
                            : latestCol
                              ? 'text-5xl sm:text-6xl'
                              : 'text-6xl sm:text-7xl'
                        }`}
                      >
                        {latestBall}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex h-40 w-40 flex-col items-center justify-center rounded-full border-2 border-dashed border-neutral-300 bg-white px-4 text-center sm:h-48 sm:w-48">
                    <span className="text-base font-semibold text-neutral-600 sm:text-lg">
                      {t('readyPrompt')}
                    </span>
                  </div>
                )}

                {latestBall === null && (
                  <p className="mt-3 max-w-sm text-xs text-neutral-500 sm:text-sm">
                    {t('readyHint')}
                  </p>
                )}

                {isFinished && (
                  <p className="mt-3 rounded-full border border-accent-200 bg-accent-50 px-3.5 py-1 text-xs font-semibold text-accent-800 sm:text-sm">
                    {t('finishedBanner', { total: totalBalls })}
                  </p>
                )}
              </div>

              {/* 最近 5 个历史球 */}
              <div className="w-full border-t border-neutral-200 pt-3">
                <p className="mb-2 text-xs font-medium text-neutral-500">{t('recentHeading')}</p>
                {recentBalls.length > 0 ? (
                  <div
                    dir="ltr"
                    className="flex flex-wrap items-center justify-center gap-2"
                  >
                    {recentBalls.map((ball) => {
                      const col = mode === '75' ? getBingoColumn(ball) : null;
                      return (
                        <span
                          key={ball}
                          className={`inline-flex h-10 min-w-[2.75rem] items-center justify-center rounded-full px-2.5 text-sm font-bold shadow-sm tabular-nums ${
                            col ? col.headerBg : 'bg-primary-600 text-white'
                          }`}
                        >
                          {formatBingoBall(ball, mode)}
                        </span>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-neutral-400">{t('recentEmpty')}</p>
                )}
              </div>
            </div>

            {/* 控制操作区（桌面端在左侧 2/5） */}
            <div
              className={`order-2 flex w-full min-w-0 flex-col justify-between gap-4 rounded-2xl border border-neutral-200 bg-neutral-50/70 p-4 sm:p-5 lg:order-1 ${
                isFullscreen ? 'lg:w-5/12' : 'lg:w-2/5'
              }`}
            >
              <div className="space-y-4">
                {/* 主抽球按钮 */}
                <button
                  type="button"
                  onClick={handleManualDraw}
                  disabled={isFinished}
                  className="btn btn-primary w-full py-3.5 text-base font-semibold disabled:cursor-not-allowed disabled:opacity-50 sm:text-lg"
                >
                  {isFinished ? t('finishedButton') : t('drawButton')}
                </button>

                {/* 自动叫号控制组 */}
                <div className="space-y-3 rounded-xl border border-neutral-200 bg-white p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium text-neutral-700">
                      {t('intervalLabel')}
                    </span>
                    {autoState === 'running' && (
                      <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-700 tabular-nums">
                        {t('autoCountdown', { seconds: countdown })}
                      </span>
                    )}
                    {autoState === 'paused' && (
                      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                        {t('autoPaused')}
                      </span>
                    )}
                  </div>

                  {/* 间隔选择 3s / 5s / 8s / 10s */}
                  <div className="grid grid-cols-4 gap-1.5">
                    {AUTO_INTERVALS.map((sec) => {
                      const active = intervalSec === sec;
                      return (
                        <button
                          key={sec}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleIntervalChange(sec)}
                          className={`rounded-lg border py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                            active
                              ? 'border-primary-600 bg-primary-50 text-primary-700'
                              : 'border-neutral-200 bg-neutral-50 text-neutral-600 hover:text-neutral-900'
                          }`}
                        >
                          {t('intervalSeconds', { seconds: sec })}
                        </button>
                      );
                    })}
                  </div>

                  {/* 自动叫号启停按钮 */}
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleToggleAuto}
                      disabled={isFinished}
                      className={`btn flex-1 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50 ${
                        autoState === 'running'
                          ? 'border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                          : 'btn-secondary'
                      }`}
                    >
                      {autoState === 'idle'
                        ? t('autoStartButton')
                        : autoState === 'running'
                          ? t('autoPauseButton')
                          : t('autoResumeButton')}
                    </button>
                    {autoState !== 'idle' && (
                      <button
                        type="button"
                        onClick={handleStopAuto}
                        className="btn btn-secondary px-3.5 py-2 text-sm"
                      >
                        {t('autoStopButton')}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* 重置按钮 */}
              <button
                type="button"
                onClick={requestReset}
                className="btn btn-secondary w-full py-2.5 text-sm"
              >
                {t('resetButton')}
              </button>
            </div>
          </div>

          {/* 全屏模式下也附带紧凑已叫总表，便于课堂/礼堂大屏直接核对 */}
          {isFullscreen && (
            <div className="border-t border-neutral-200 pt-4">
              <BingoBoard mode={mode} calledSet={calledSet} latestBall={latestBall} compact />
            </div>
          )}
        </div>
      </div>

      {/* 非全屏下的完整已叫号码总表 + 导出工具栏 + 叫号顺序 */}
      {!isFullscreen && (
        <div className="mt-6 border-t border-neutral-200 pt-6">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <h2 className="text-lg font-medium text-neutral-900">{t('boardHeading')}</h2>
              <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-500">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded bg-primary-700 ring-2 ring-neutral-900" />
                  {t('boardLegendLatest')}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded bg-primary-600" />
                  {t('boardLegendCalled')}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded border border-neutral-300 bg-neutral-100" />
                  {t('boardLegendUncalled')}
                </span>
              </div>
            </div>

            {calledCount > 0 && (
              <ResultToolbar
                getText={getExportText}
                getCsv={getExportCsv}
                fileName={`bingo_${mode}_balls`}
                labels={{
                  copy: t('copyLabel'),
                  copied: t('copiedLabel'),
                  exportTxt: t('exportTxtLabel'),
                  exportCsv: t('exportCsvLabel'),
                }}
              />
            )}
          </div>

          <BingoBoard mode={mode} calledSet={calledSet} latestBall={latestBall} />

          {/* 完整叫号顺序（方便核对中奖卡片） */}
          {calledCount > 0 && (
            <div className="mt-5 rounded-xl border border-neutral-200 bg-neutral-50/70 p-4">
              <h3 className="text-sm font-medium text-neutral-700">{t('callOrderHeading')}</h3>
              <ol
                dir="ltr"
                className="mt-2.5 flex flex-wrap gap-1.5 text-xs font-medium text-neutral-700"
              >
                {calledBalls.map((ball, idx) => (
                  <li
                    key={ball}
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 tabular-nums ${
                      ball === latestBall
                        ? 'border-primary-600 bg-primary-600 text-white'
                        : 'border-neutral-200 bg-white text-neutral-700'
                    }`}
                  >
                    <span className="opacity-60">#{idx + 1}</span>
                    <span className="font-semibold">{formatBingoBall(ball, mode)}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
