'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { formatTime, getTimerColor } from '../classroom-timer/timerUtils';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { useRoundTimer } from './useRoundTimer';
import {
  LEVEL_FILTERS,
  buildPool,
  buildPrintHtml,
  dealWords,
  levelsOf,
  refKey,
  sectionsToText,
  type LevelFilter,
  type WordBank,
  type WordRef,
  type WordSection,
} from './words';

type CountOption = '1' | '3' | '5';
type DisplayMode = 'hidden' | 'shown';
type TimerOption = '0' | '30' | '60' | '90' | '120';
type TeamIndex = 0 | 1;

const COUNT_OPTIONS: CountOption[] = ['1', '3', '5'];
const TIMER_OPTIONS: TimerOption[] = ['0', '30', '60', '90', '120'];
const TEAM_INDEXES: TeamIndex[] = [0, 1];
const DEFAULT_SECONDS = 60;
const MAX_TEAM_NAME_LENGTH = 24;

export function PictionaryWords() {
  const t = useTranslations('tools.pictionaryWords.ui');
  const bank = t.raw('words') as WordBank;

  const [filter, setFilter] = useState<LevelFilter>('easy');
  const [count, setCount] = useState<CountOption>('1');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('hidden');

  const [words, setWords] = useState<WordRef[]>([]);
  const [used, setUsed] = useState<Set<string>>(() => new Set());
  const [reshuffled, setReshuffled] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const [chosenKey, setChosenKey] = useState<string | null>(null);

  const [teamNames, setTeamNames] = useState<[string, string]>(['', '']);
  const [scores, setScores] = useState<[number, number]>([0, 0]);
  const [currentTeam, setCurrentTeam] = useState<TeamIndex>(0);
  const [error, setError] = useState<string | null>(null);

  const timer = useRoundTimer(DEFAULT_SECONDS * 1000);

  const pool = useMemo(() => buildPool(bank, filter), [bank, filter]);
  const remaining = pool.reduce((sum, ref) => sum + (used.has(refKey(ref)) ? 0 : 1), 0);

  const hasWords = words.length > 0;
  const isTimerOn = timer.durationMs > 0;
  const isTimeUp = timer.status === 'finished';
  const areWordsVisible = displayMode === 'shown' || isRevealed;

  const defaultTeamName = (team: TeamIndex) => t('teamDefault', { number: team + 1 });
  const teamName = (team: TeamIndex) => teamNames[team].trim() || defaultTeamName(team);

  // ---------- 发词 ----------

  const clearWords = () => {
    setWords([]);
    setIsRevealed(false);
    setChosenKey(null);
    setReshuffled(false);
    timer.reset();
  };

  const dealNext = () => {
    const deal = dealWords(pool, used, Number(count), words);
    setWords(deal.words);
    setUsed(deal.used);
    setReshuffled(deal.reshuffled);
    setIsRevealed(false);
    setChosenKey(null);
    timer.reset();
  };

  const handleFilter = (next: LevelFilter) => {
    if (next === filter) return;
    setFilter(next);
    clearWords();
  };

  const handleCount = (next: CountOption) => {
    if (next === count) return;
    setCount(next);
    clearWords();
  };

  // ---------- 计分与换队 ----------

  const addScore = (team: TeamIndex, delta: number) =>
    setScores((previous) => {
      const next: [number, number] = [previous[0], previous[1]];
      next[team] = Math.max(0, next[team] + delta);
      return next;
    });

  const endTurn = () => {
    setCurrentTeam(currentTeam === 0 ? 1 : 0);
    dealNext();
  };

  const handleGuessed = () => {
    addScore(currentTeam, 1);
    endTurn();
  };

  const handleResetScores = () => {
    setScores([0, 0]);
    setCurrentTeam(0);
  };

  const handleTeamName = (team: TeamIndex, value: string) =>
    setTeamNames((previous) => {
      const next: [string, string] = [previous[0], previous[1]];
      next[team] = value;
      return next;
    });

  // ---------- 计时 ----------

  const handleStart = () => {
    // 开始计时后自动盖住词，避免其他人看到屏幕
    setIsRevealed(false);
    timer.start();
  };

  // ---------- 导出 ----------

  const getSections = (): WordSection[] =>
    levelsOf(filter).map((level) => ({ title: t(`listHeadings.${level}`), words: bank[level] }));

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      setError(t('popupBlocked'));
      return;
    }
    setError(null);
    printWindow.document.open();
    printWindow.document.write(
      buildPrintHtml(
        getSections(),
        document.documentElement.lang || 'en',
        document.documentElement.dir || 'ltr'
      )
    );
    printWindow.document.close();
  };

  // ---------- 渲染 ----------

  const fraction = isTimerOn ? Math.min(1, Math.max(0, timer.remainingMs / timer.durationMs)) : 0;
  const timerColor = getTimerColor(isTimeUp ? 0 : fraction);

  const renderWordCard = () => {
    if (!hasWords) {
      return <p className="text-center text-neutral-500">{t('empty')}</p>;
    }

    if (!areWordsVisible) {
      return (
        <button
          type="button"
          onClick={() => setIsRevealed(true)}
          className="w-full self-stretch rounded-xl flex flex-col items-center justify-center gap-2 text-center focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-200"
        >
          <span className="text-5xl font-extrabold text-primary-300" aria-hidden="true">
            ?
          </span>
          <span className="text-xl font-semibold text-primary-700">
            {words.length > 1 ? t('tapToRevealMany') : t('tapToReveal')}
          </span>
          <span className="text-sm text-neutral-500">{t('drawerOnly')}</span>
        </button>
      );
    }

    return (
      <div className="w-full space-y-4 text-center">
        {words.length === 1 ? (
          <p
            dir="auto"
            className="text-3xl sm:text-4xl font-extrabold text-neutral-900 break-words hyphens-auto"
          >
            {bank[words[0].level][words[0].index]}
          </p>
        ) : (
          <>
            <p className="text-sm text-neutral-500">{t('pickHint')}</p>
            <ul className="space-y-2">
              {words.map((ref) => {
                const key = refKey(ref);
                const isChosen = key === chosenKey;
                return (
                  <li key={key}>
                    <button
                      type="button"
                      dir="auto"
                      aria-pressed={isChosen}
                      onClick={() => setChosenKey(isChosen ? null : key)}
                      className={`w-full rounded-xl border-2 px-4 py-3 text-lg sm:text-xl font-semibold break-words transition-colors ${
                        isChosen
                          ? 'border-primary-600 bg-primary-600 text-white'
                          : chosenKey !== null
                            ? 'border-neutral-200 bg-white text-neutral-400'
                            : 'border-neutral-200 bg-white text-neutral-900 hover:border-primary-300'
                      }`}
                    >
                      {bank[ref.level][ref.index]}
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}
        {displayMode === 'hidden' && (
          <button
            type="button"
            onClick={() => setIsRevealed(false)}
            className="btn btn-secondary text-sm py-2 px-4"
          >
            {t('hideButton')}
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="card p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置 */}
        <div className="lg:w-2/5 space-y-6 min-w-0">
          <fieldset className="space-y-2">
            <legend className="block text-sm font-medium text-neutral-700">{t('levelLabel')}</legend>
            <div className="flex flex-wrap gap-2">
              {LEVEL_FILTERS.map((value) => {
                const isActive = value === filter;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleFilter(value)}
                    className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${
                      isActive
                        ? 'bg-primary-600 border-primary-600 text-white'
                        : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
                    }`}
                  >
                    {t(`levels.${value}`)}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <OptionToggle
            label={t('countLabel')}
            value={count}
            options={COUNT_OPTIONS.map((value) => ({ value, label: value }))}
            onChange={handleCount}
          />

          <OptionToggle
            label={t('displayLabel')}
            value={displayMode}
            options={[
              { value: 'hidden', label: t('displayHidden') },
              { value: 'shown', label: t('displayShown') },
            ]}
            onChange={(next) => {
              setDisplayMode(next);
              setIsRevealed(false);
            }}
          />

          <div className="space-y-3">
            <OptionToggle
              label={t('timerLabel')}
              value={String(timer.durationMs / 1000) as TimerOption}
              options={TIMER_OPTIONS.map((value) => ({
                value,
                label: value === '0' ? t('timerOff') : t('timerSeconds', { count: Number(value) }),
              }))}
              onChange={(next) => timer.reset(Number(next) * 1000)}
            />
            {isTimerOn && (
              <label className="flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={timer.isSoundOn}
                  onChange={(event) => timer.setSound(event.target.checked)}
                  className="h-4 w-4 rounded border-neutral-300 accent-primary-600"
                />
                <span>{t('soundLabel')}</span>
              </label>
            )}
          </div>
        </div>

        {/* 出词与计时 */}
        <div className="lg:w-3/5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
            <span className="text-sm text-neutral-500">{t('remaining', { count: remaining })}</span>
          </div>

          <p className="text-sm font-medium text-primary-700 break-words">
            {t('turnOf', { team: teamName(currentTeam) })}
          </p>

          <div
            aria-live="polite"
            className={`min-h-[200px] rounded-2xl border-2 p-4 sm:p-6 flex items-center justify-center ${
              isTimeUp
                ? 'border-red-500 bg-red-50'
                : hasWords
                  ? 'border-primary-200 bg-primary-50'
                  : 'border-dashed border-neutral-200 bg-neutral-50'
            }`}
          >
            {renderWordCard()}
          </div>

          {reshuffled && (
            <p
              role="status"
              className="rounded-lg bg-primary-50 border border-primary-200 px-4 py-3 text-sm text-primary-700"
            >
              {t('reshuffled')}
            </p>
          )}

          {isTimerOn && (
            <div
              className={`rounded-xl border p-4 space-y-3 ${
                isTimeUp ? 'border-red-500 bg-red-50' : 'border-neutral-200 bg-white'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <span
                    role="timer"
                    aria-label={t('timeLeftLabel')}
                    dir="ltr"
                    className={`text-4xl font-bold tabular-nums ${timerColor.textClass}`}
                  >
                    {formatTime(timer.remainingMs)}
                  </span>
                  <span
                    role="status"
                    className="text-lg font-bold text-red-600 motion-safe:animate-pulse"
                  >
                    {isTimeUp ? t('timesUp') : ''}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {timer.status === 'running' ? (
                    <button
                      type="button"
                      onClick={timer.pause}
                      className="btn btn-secondary text-sm py-2 px-4"
                    >
                      {t('pauseButton')}
                    </button>
                  ) : (
                    !isTimeUp && (
                      <button
                        type="button"
                        onClick={handleStart}
                        disabled={!hasWords}
                        className="btn btn-primary text-sm py-2 px-4 disabled:opacity-50"
                      >
                        {timer.status === 'paused' ? t('resumeButton') : t('startTimerButton')}
                      </button>
                    )
                  )}
                  {timer.status !== 'idle' && (
                    <button
                      type="button"
                      onClick={() => timer.reset()}
                      className="btn btn-secondary text-sm py-2 px-4"
                    >
                      {t('resetTimerButton')}
                    </button>
                  )}
                </div>
              </div>
              <div className="h-2 rounded-full bg-neutral-100 overflow-hidden" aria-hidden="true">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${fraction * 100}%`, backgroundColor: timerColor.stroke }}
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            {hasWords && (
              <>
                <button
                  type="button"
                  onClick={handleGuessed}
                  className="btn btn-primary flex-1 whitespace-nowrap"
                >
                  {t('guessedButton')}
                </button>
                <button
                  type="button"
                  onClick={endTurn}
                  className="btn btn-secondary flex-1 whitespace-nowrap"
                >
                  {t('skipButton')}
                </button>
              </>
            )}
            <button
              type="button"
              onClick={dealNext}
              className={`btn flex-1 whitespace-nowrap ${hasWords ? 'btn-secondary' : 'btn-primary'}`}
            >
              {t('nextButton')}
            </button>
          </div>
          {hasWords && <p className="text-sm text-neutral-500">{t('buttonsHint')}</p>}

          {/* 计分板 */}
          <div className="space-y-3 border-t border-neutral-200 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-medium text-neutral-900">{t('scoreTitle')}</h3>
              <button
                type="button"
                onClick={handleResetScores}
                className="text-sm text-neutral-500 underline hover:text-primary-600"
              >
                {t('resetScoresButton')}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {TEAM_INDEXES.map((team) => {
                const isCurrent = team === currentTeam;
                return (
                  <div
                    key={team}
                    className={`min-w-0 rounded-xl border-2 p-2 sm:p-3 space-y-2 text-center ${
                      isCurrent ? 'border-primary-600 bg-primary-50' : 'border-neutral-200 bg-white'
                    }`}
                  >
                    <input
                      type="text"
                      dir="auto"
                      value={teamNames[team]}
                      maxLength={MAX_TEAM_NAME_LENGTH}
                      placeholder={defaultTeamName(team)}
                      aria-label={t('teamNameLabel', { number: team + 1 })}
                      onChange={(event) => handleTeamName(team, event.target.value)}
                      className="w-full min-w-0 rounded-md border border-neutral-200 bg-white px-2 py-1.5 text-center text-sm font-medium text-neutral-900 placeholder:text-neutral-500 outline-none focus:border-primary-500"
                    />
                    <div className="flex items-center justify-center gap-1 sm:gap-2">
                      <button
                        type="button"
                        onClick={() => addScore(team, -1)}
                        disabled={scores[team] === 0}
                        aria-label={t('removePoint', { team: teamName(team) })}
                        className="h-9 w-9 shrink-0 rounded-full border border-neutral-200 bg-white text-lg text-neutral-700 hover:border-primary-300 disabled:opacity-40"
                      >
                        −
                      </button>
                      <span
                        aria-live="polite"
                        className="min-w-[2ch] text-3xl font-bold tabular-nums text-neutral-900"
                      >
                        {scores[team]}
                      </span>
                      <button
                        type="button"
                        onClick={() => addScore(team, 1)}
                        aria-label={t('addPoint', { team: teamName(team) })}
                        className="h-9 w-9 shrink-0 rounded-full border border-neutral-200 bg-white text-lg text-neutral-700 hover:border-primary-300"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 整组词：复制、下载、打印 */}
      <div className="mt-8 border-t border-neutral-200 pt-6 space-y-3">
        <h3 className="font-medium text-neutral-900">{t('exportTitle')}</h3>
        <p className="text-sm text-neutral-500">
          {t('exportHint', { level: t(`levels.${filter}`), count: pool.length })}
        </p>
        <div className="flex flex-wrap gap-2">
          <ResultToolbar
            getText={() => sectionsToText(getSections())}
            fileName={`drawing_words_${filter}`}
            labels={{ copy: t('copyButton'), copied: t('copied'), exportTxt: t('exportTxt') }}
          />
          <button
            type="button"
            onClick={handlePrint}
            className="btn btn-secondary text-sm py-2 px-4"
          >
            {t('printButton')}
          </button>
        </div>
        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
