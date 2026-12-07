'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '../shared/OptionToggle';
import {
  createChimePlayer,
  formatTime,
  getTimerColor,
  type ChimePlayer,
} from '../classroom-timer/timerUtils';
import {
  exitNativeFullscreen,
  getFullscreenElement,
  requestNativeFullscreen,
} from '../random-name-picker/pickerUtils';
import {
  CATEGORIES,
  buildPool,
  cardKey,
  drawCard,
  wordFontSize,
  type Category,
  type WordBank,
  type WordCard,
} from './words';

type Mode = 'timed' | 'simple';
/** 回合状态：等待开始 → 进行中 → 回合小结 */
type RoundStatus = 'ready' | 'running' | 'summary';

const ROUND_SECONDS = ['30', '60', '90', '120'] as const;
type RoundSeconds = (typeof ROUND_SECONDS)[number];
const TEAM_COUNTS = ['2', '3', '4'] as const;
type TeamCount = (typeof TEAM_COUNTS)[number];
const MAX_TEAMS = 4;
const MAX_TEAM_NAME_LENGTH = 30;

const TICK_MS = 100;
const FLASH_MS = 3000;
/** 画面切换后短时间内忽略点击，避免双击或时间到的瞬间误触下一个按钮 */
const CLICK_GUARD_MS = 350;
const MUTE_STORAGE_KEY = 'charadesGenerator.muted';

export function CharadesGenerator() {
  const t = useTranslations('tools.charadesGenerator.ui');
  const bank = t.raw('words') as WordBank;

  // 设置
  const [mode, setMode] = useState<Mode>('timed');
  const [selected, setSelected] = useState<Category[]>([...CATEGORIES]);
  const [roundSeconds, setRoundSeconds] = useState<RoundSeconds>('60');
  const [teamCount, setTeamCount] = useState<TeamCount>('2');
  const [teamNames, setTeamNames] = useState<string[]>(() => Array(MAX_TEAMS).fill(''));
  const [isMuted, setIsMuted] = useState(false);

  // 牌堆
  const [used, setUsed] = useState<ReadonlySet<string>>(() => new Set<string>());
  const [current, setCurrent] = useState<WordCard | null>(null);
  const [isReshuffled, setIsReshuffled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);

  // 回合与计分
  const [status, setStatus] = useState<RoundStatus>('ready');
  const [currentTeam, setCurrentTeam] = useState(0);
  const [scores, setScores] = useState<number[]>(() => Array(MAX_TEAMS).fill(0));
  const [guessed, setGuessed] = useState<WordCard[]>([]);
  const [skipped, setSkipped] = useState<WordCard[]>([]);
  const [remainingMs, setRemainingMs] = useState(0);
  const [endedByTimer, setEndedByTimer] = useState(false);
  const [isFlashing, setIsFlashing] = useState(false);

  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [isPseudoFullscreen, setIsPseudoFullscreen] = useState(false);
  const isFullscreen = isNativeFullscreen || isPseudoFullscreen;

  const panelRef = useRef<HTMLDivElement>(null);
  const endAtRef = useRef<number | null>(null);
  const chimeRef = useRef<ChimePlayer | null>(null);
  const mutedRef = useRef(false);
  const flashTimeoutRef = useRef<number>();
  const changedAtRef = useRef(0);

  const pool = useMemo(() => buildPool(bank, selected), [bank, selected]);
  const remainingWords = useMemo(
    () => pool.filter((card) => !used.has(cardKey(card))).length,
    [pool, used]
  );

  const isRunning = mode === 'timed' && status === 'running';
  const activeTeams = Number(teamCount);
  const isAllSelected = selected.length === CATEGORIES.length;
  const hasWords = pool.length > 0;

  const wordOf = (card: WordCard) => bank[card.category]?.[card.index] ?? '';
  const teamLabel = (index: number) =>
    teamNames[index].trim() || t('defaultTeam', { number: index + 1 });

  const isClickTooSoon = () => Date.now() - changedAtRef.current < CLICK_GUARD_MS;

  // 读取提示音偏好
  useEffect(() => {
    try {
      if (window.localStorage.getItem(MUTE_STORAGE_KEY) === '1') {
        mutedRef.current = true;
        setIsMuted(true);
      }
    } catch {
      // 存储不可用时忽略
    }
  }, []);

  const stopFlash = useCallback(() => {
    window.clearTimeout(flashTimeoutRef.current);
    setIsFlashing(false);
  }, []);

  /** 结束回合；用 endAtRef 保证只结束一次 */
  const finishRound = useCallback((byTimer: boolean) => {
    if (endAtRef.current === null) return;
    endAtRef.current = null;
    changedAtRef.current = Date.now();
    setStatus('summary');
    setEndedByTimer(byTimer);
    const chime = chimeRef.current;
    if (!byTimer) {
      chime?.cancel();
      return;
    }
    setRemainingMs(0);
    // 提示音通常已按音频时钟预排；未能预排时补播
    if (chime && !chime.consumeScheduled() && !mutedRef.current) chime.playNow();
    setIsFlashing(true);
    window.clearTimeout(flashTimeoutRef.current);
    flashTimeoutRef.current = window.setTimeout(() => setIsFlashing(false), FLASH_MS);
  }, []);

  // 按结束时间戳计算剩余时间，切到后台也不会走慢
  useEffect(() => {
    if (status !== 'running') return undefined;
    const tick = () => {
      if (endAtRef.current === null) return;
      const left = endAtRef.current - Date.now();
      if (left <= 0) finishRound(true);
      else setRemainingMs(left);
    };
    const intervalId = window.setInterval(tick, TICK_MS);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [status, finishRound]);

  // 监听原生全屏状态
  useEffect(() => {
    const handleChange = () => {
      setIsNativeFullscreen(panelRef.current !== null && getFullscreenElement() === panelRef.current);
    };
    document.addEventListener('fullscreenchange', handleChange);
    document.addEventListener('webkitfullscreenchange', handleChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleChange);
      document.removeEventListener('webkitfullscreenchange', handleChange);
    };
  }, []);

  // 模拟全屏：禁止页面滚动，Esc 退出
  useEffect(() => {
    if (!isPseudoFullscreen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsPseudoFullscreen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isPseudoFullscreen]);

  // 卸载时清理
  useEffect(() => {
    const panel = panelRef.current;
    return () => {
      window.clearTimeout(flashTimeoutRef.current);
      if (panel && getFullscreenElement() === panel) exitNativeFullscreen();
      chimeRef.current?.dispose();
      chimeRef.current = null;
    };
  }, []);

  const toggleFullscreen = () => {
    if (isPseudoFullscreen) {
      setIsPseudoFullscreen(false);
    } else if (getFullscreenElement()) {
      exitNativeFullscreen();
    } else if (panelRef.current) {
      // 不支持 Fullscreen API（如 iPhone Safari）或被拒绝时，改为铺满浏览器窗口
      requestNativeFullscreen(panelRef.current, () => setIsPseudoFullscreen(true));
    }
  };

  const toggleMute = () => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setIsMuted(next);
    chimeRef.current?.setMuted(next);
    try {
      window.localStorage.setItem(MUTE_STORAGE_KEY, next ? '1' : '0');
    } catch {
      // 存储不可用时忽略
    }
  };

  /** 发下一个词，返回是否成功 */
  const dealWord = (): boolean => {
    const result = drawCard(pool, used, current);
    if (!result) return false;
    setCurrent(result.card);
    setUsed(result.used);
    setIsReshuffled(result.reshuffled);
    changedAtRef.current = Date.now();
    return true;
  };

  const handleMode = (next: Mode) => {
    if (next === mode) return;
    stopFlash();
    setMode(next);
    setStatus('ready');
    setCurrent(null);
    setIsHidden(false);
    setIsReshuffled(false);
  };

  const toggleCategory = (category: Category) => {
    setSelected((previous) =>
      previous.includes(category)
        ? previous.filter((item) => item !== category)
        : [...previous, category]
    );
    setIsReshuffled(false);
  };

  const toggleAll = () => {
    setSelected(isAllSelected ? [] : [...CATEGORIES]);
    setIsReshuffled(false);
  };

  const handleTeamCount = (next: TeamCount) => {
    setTeamCount(next);
    if (currentTeam >= Number(next)) {
      setCurrentTeam(0);
      setStatus('ready');
    }
  };

  const startRound = () => {
    if (isClickTooSoon() || !dealWord()) return;
    const durationMs = Number(roundSeconds) * 1000;
    stopFlash();
    setGuessed([]);
    setSkipped([]);
    setIsHidden(false);
    setRemainingMs(durationMs);
    endAtRef.current = Date.now() + durationMs;
    setStatus('running');
    if (!chimeRef.current) chimeRef.current = createChimePlayer(mutedRef.current);
    chimeRef.current?.stopAll();
    chimeRef.current?.unlock();
    chimeRef.current?.schedule(durationMs / 1000);
  };

  const handleOutcome = (isCorrect: boolean) => {
    if (!current || endAtRef.current === null || isClickTooSoon()) return;
    // 时间已到但定时器还没来得及触发：不再计分
    if (Date.now() >= endAtRef.current) {
      finishRound(true);
      return;
    }
    if (isCorrect) {
      setGuessed([...guessed, current]);
      setScores(scores.map((score, index) => (index === currentTeam ? score + 1 : score)));
    } else {
      setSkipped([...skipped, current]);
    }
    setIsHidden(false);
    dealWord();
  };

  const nextTeam = (currentTeam + 1) % activeTeams;

  const handleNextTeam = () => {
    if (isClickTooSoon()) return;
    stopFlash();
    chimeRef.current?.stopAll();
    changedAtRef.current = Date.now();
    setCurrentTeam(nextTeam);
    setIsReshuffled(false);
    setStatus('ready');
  };

  const handleResetScores = () => {
    setScores(Array(MAX_TEAMS).fill(0));
    setCurrentTeam(0);
    setStatus('ready');
    stopFlash();
  };

  const chipClass = (isActive: boolean) =>
    `px-3 py-1.5 text-sm rounded-full border transition-colors disabled:cursor-not-allowed ${
      isActive
        ? 'bg-primary-600 border-primary-600 text-white'
        : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
    }`;
  const bigButton = isFullscreen ? 'text-lg sm:text-xl px-8 py-4' : '';

  /** 词语卡：点按隐藏 / 显示 */
  const renderWord = (card: WordCard) => (
    <button
      type="button"
      onClick={() => setIsHidden(!isHidden)}
      className={`w-full min-w-0 flex-1 rounded-2xl border-2 p-4 sm:p-6 flex flex-col items-center justify-center gap-4 text-center focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-200 ${
        isHidden ? 'border-neutral-300 bg-neutral-200' : 'border-primary-200 bg-primary-50'
      }`}
    >
      {isHidden ? (
        <span className="text-2xl sm:text-3xl font-semibold text-neutral-600">{t('hiddenTitle')}</span>
      ) : (
        <>
          <span className="rounded-full bg-white px-3 py-1 text-sm font-medium text-primary-700">
            {t(`categories.${card.category}`)}
          </span>
          <span
            dir="auto"
            className="max-w-full font-bold leading-tight text-neutral-900 break-words hyphens-auto"
            style={{ fontSize: wordFontSize(wordOf(card), isFullscreen) }}
          >
            {wordOf(card)}
          </span>
        </>
      )}
      <span className="text-sm text-neutral-500">{isHidden ? t('showHint') : t('hideHint')}</span>
    </button>
  );

  const renderResultList = (title: string, cards: WordCard[], isCorrect: boolean) => (
    <div className="min-w-0 rounded-lg border border-neutral-200 bg-white p-4">
      <h3 className={`font-semibold ${isCorrect ? 'text-accent-700' : 'text-neutral-600'}`}>{title}</h3>
      {cards.length > 0 ? (
        <ul className="mt-2 space-y-1 text-neutral-800">
          {cards.map((card, index) => (
            <li key={`${cardKey(card)}-${index}`} dir="auto" className="break-words">
              {wordOf(card)}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-neutral-400">{t('emptyList')}</p>
      )}
    </div>
  );

  const renderSummary = () => (
    <div className="w-full flex-1 flex flex-col gap-4">
      <div className="text-center">
        <p className={`text-3xl sm:text-4xl font-bold ${endedByTimer ? 'text-red-600' : 'text-neutral-900'}`}>
          {endedByTimer ? t('timesUp') : t('roundOver')}
        </p>
        <p className="mt-2 text-lg text-neutral-700 break-words">
          {t('roundScore', { team: teamLabel(currentTeam), count: guessed.length })}
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {renderResultList(t('guessedList', { count: guessed.length }), guessed, true)}
        {renderResultList(t('skippedList', { count: skipped.length }), skipped, false)}
      </div>
      {current && (
        <p className="text-center text-sm text-neutral-500 break-words">
          {t('lastWord', { word: wordOf(current) })}
        </p>
      )}
    </div>
  );

  const renderDisplay = () => {
    if (mode === 'simple') {
      return current ? (
        renderWord(current)
      ) : (
        <p className="m-auto text-center text-neutral-500">{t('simpleEmpty')}</p>
      );
    }
    if (status === 'running' && current) return renderWord(current);
    if (status === 'summary') return renderSummary();
    return (
      <div className="m-auto min-w-0 max-w-full text-center space-y-3">
        <p className="text-2xl sm:text-4xl font-bold text-neutral-900 break-words">
          {t('readyTeam', { team: teamLabel(currentTeam) })}
        </p>
        <p className="text-neutral-600 max-w-md mx-auto">{t('readyHint')}</p>
      </div>
    );
  };

  const renderControls = () => {
    if (mode === 'simple') {
      return (
        <button
          type="button"
          onClick={() => dealWord()}
          disabled={!hasWords}
          className={`btn btn-primary w-full sm:w-auto sm:min-w-[200px] disabled:opacity-60 disabled:cursor-not-allowed ${bigButton}`}
        >
          {current ? t('nextButton') : t('drawButton')}
        </button>
      );
    }
    if (status === 'running') {
      return (
        <>
          <button
            key="skip"
            type="button"
            onClick={() => handleOutcome(false)}
            className={`btn btn-secondary flex-1 py-4 text-base ${bigButton}`}
          >
            {t('skipButton')}
          </button>
          <button
            key="guessed"
            type="button"
            onClick={() => handleOutcome(true)}
            className={`btn flex-1 py-4 text-base text-white bg-accent-600 hover:bg-accent-700 ${bigButton}`}
          >
            {t('guessedButton')}
          </button>
        </>
      );
    }
    if (status === 'summary') {
      return (
        <button
          type="button"
          onClick={handleNextTeam}
          className={`btn btn-primary w-full sm:w-auto sm:min-w-[200px] min-w-0 ${bigButton}`}
        >
          <span className="min-w-0 break-words">{t('nextTeamButton', { team: teamLabel(nextTeam) })}</span>
        </button>
      );
    }
    return (
      <button
        type="button"
        onClick={startRound}
        disabled={!hasWords}
        className={`btn btn-primary w-full sm:w-auto sm:min-w-[200px] disabled:opacity-60 disabled:cursor-not-allowed ${bigButton}`}
      >
        {t('startButton')}
      </button>
    );
  };

  const panelClass = isPseudoFullscreen
    ? 'fixed inset-0 z-[100] overflow-auto p-4 sm:p-6'
    : isNativeFullscreen
      ? 'h-full w-full overflow-auto p-4 sm:p-6'
      : 'rounded-xl';

  const timerFraction = remainingMs / (Number(roundSeconds) * 1000);
  const timerColor = getTimerColor(timerFraction);

  return (
    <div className="card p-6 bg-white" style={isPseudoFullscreen ? { transform: 'none' } : undefined}>
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置：回合进行中锁定 */}
        <fieldset disabled={isRunning} className="lg:w-2/5 min-w-0 space-y-6 disabled:opacity-60">
          <div className="space-y-2">
            <OptionToggle<Mode>
              label={t('modeLabel')}
              value={mode}
              options={[
                { value: 'timed', label: t('modeTimed') },
                { value: 'simple', label: t('modeSimple') },
              ]}
              onChange={handleMode}
            />
            <p className="text-sm text-neutral-500">
              {mode === 'timed' ? t('modeTimedHint') : t('modeSimpleHint')}
            </p>
          </div>

          <div role="group" aria-labelledby="charades-categories" className="space-y-2">
            <p id="charades-categories" className="block text-sm font-medium text-neutral-700">
              {t('categoryLabel')}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={isAllSelected}
                onClick={toggleAll}
                className={chipClass(isAllSelected)}
              >
                {t('allCategories')}
              </button>
              {CATEGORIES.map((category) => {
                const isActive = selected.includes(category);
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => toggleCategory(category)}
                    className={chipClass(isActive)}
                  >
                    {t(`categories.${category}`)}
                  </button>
                );
              })}
            </div>
            <p role="status" className={`text-sm ${hasWords ? 'text-neutral-500' : 'text-red-600'}`}>
              {hasWords ? t('remaining', { count: remainingWords }) : t('noCategory')}
            </p>
          </div>

          {mode === 'timed' && (
            <>
              <OptionToggle<RoundSeconds>
                label={t('roundLengthLabel')}
                value={roundSeconds}
                options={ROUND_SECONDS.map((value) => ({
                  value,
                  label: t('seconds', { count: Number(value) }),
                }))}
                onChange={setRoundSeconds}
              />
              <OptionToggle<TeamCount>
                label={t('teamCountLabel')}
                value={teamCount}
                options={TEAM_COUNTS.map((value) => ({ value, label: value }))}
                onChange={handleTeamCount}
              />
              <div role="group" aria-labelledby="charades-team-names" className="space-y-2">
                <p id="charades-team-names" className="block text-sm font-medium text-neutral-700">
                  {t('teamNamesLabel')}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {teamNames.slice(0, activeTeams).map((name, index) => (
                    <input
                      key={index}
                      type="text"
                      dir="auto"
                      value={name}
                      maxLength={MAX_TEAM_NAME_LENGTH}
                      placeholder={t('defaultTeam', { number: index + 1 })}
                      aria-label={t('defaultTeam', { number: index + 1 })}
                      onChange={(event) => {
                        const { value } = event.target;
                        setTeamNames((previous) =>
                          previous.map((item, itemIndex) => (itemIndex === index ? value : item))
                        );
                      }}
                      className="input-field w-full min-w-0"
                    />
                  ))}
                </div>
              </div>
            </>
          )}
        </fieldset>

        {/* 游戏区 */}
        <div className="lg:w-3/5 min-w-0">
          <div ref={panelRef} className={`relative bg-white flex flex-col gap-4 ${panelClass}`}>
            {isFlashing && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 rounded-xl bg-red-500/20 animate-pulse motion-reduce:animate-none"
              />
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
              <div className="flex flex-wrap gap-2">
                {mode === 'timed' && (
                  <button type="button" onClick={toggleMute} className="btn btn-secondary text-sm py-2 px-3">
                    {isMuted ? t('soundOff') : t('soundOn')}
                  </button>
                )}
                <button type="button" onClick={toggleFullscreen} className="btn btn-secondary text-sm py-2 px-3">
                  {isFullscreen ? t('exitFullscreenButton') : t('fullscreenButton')}
                </button>
              </div>
            </div>

            {isRunning && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <span className="min-w-0 break-words font-medium text-neutral-700">
                    {teamLabel(currentTeam)} · {t('guessedList', { count: guessed.length })}
                  </span>
                  <span
                    role="timer"
                    aria-label={t('timeLabel')}
                    className={`shrink-0 font-bold tabular-nums ${timerColor.textClass} ${
                      isFullscreen ? 'text-5xl sm:text-6xl' : 'text-4xl'
                    }`}
                  >
                    {formatTime(remainingMs)}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-neutral-100" aria-hidden="true">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${timerFraction * 100}%`, backgroundColor: timerColor.stroke }}
                  />
                </div>
              </div>
            )}

            <div
              aria-live="polite"
              className={`flex flex-col ${
                isRunning || (mode === 'simple' && current) ? '' : 'rounded-lg bg-neutral-50 p-4'
              } ${isFullscreen ? 'flex-1 min-h-[40vh]' : 'min-h-[260px]'}`}
            >
              {renderDisplay()}
            </div>

            {isReshuffled && (
              <p
                role="status"
                className="rounded-lg bg-primary-50 border border-primary-200 px-4 py-3 text-sm text-primary-700"
              >
                {t('reshuffled', { count: pool.length })}
              </p>
            )}

            <div className="flex flex-wrap justify-center gap-3">{renderControls()}</div>

            {isRunning && (
              <button
                type="button"
                onClick={() => finishRound(false)}
                className="self-center text-sm text-neutral-500 underline underline-offset-2 hover:text-neutral-700"
              >
                {t('endRoundButton')}
              </button>
            )}

            {/* 计分板 */}
            {mode === 'timed' && !isRunning && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-medium text-neutral-700">{t('scoreboardTitle')}</h3>
                  <button
                    type="button"
                    onClick={handleResetScores}
                    className="text-sm text-primary-600 hover:text-primary-700 underline underline-offset-2"
                  >
                    {t('resetScores')}
                  </button>
                </div>
                <ul className={`grid grid-cols-2 gap-2 ${activeTeams === 4 ? 'sm:grid-cols-4' : activeTeams === 3 ? 'sm:grid-cols-3' : ''}`}>
                  {scores.slice(0, activeTeams).map((score, index) => (
                    <li
                      key={index}
                      aria-current={index === currentTeam ? 'true' : undefined}
                      className={`min-w-0 rounded-lg border px-3 py-2 text-center ${
                        index === currentTeam
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-neutral-200 bg-white'
                      }`}
                    >
                      <span className="block truncate text-sm text-neutral-600">{teamLabel(index)}</span>
                      <span className="block text-2xl font-bold tabular-nums text-neutral-900">{score}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
