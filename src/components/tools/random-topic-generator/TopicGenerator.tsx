'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { randomInt } from '@/utils/random';
import { formatTime, getTimerColor } from '../classroom-timer/timerUtils';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { useFullscreen } from '../spin-the-wheel/useFullscreen';
import { TimeSetting } from './TimeSetting';
import {
  LEVELS,
  USES,
  buildPool,
  drawTopics,
  getPhases,
  type Level,
  type Phase,
  type Topic,
  type TopicBank,
  type Use,
} from './topics';
import { usePhaseTimer } from './usePhaseTimer';

type Mode = 'one' | 'three';

const USE_FILTERS: (Use | 'all')[] = ['all', ...USES];
const LEVEL_FILTERS: (Level | 'all')[] = ['all', ...LEVELS];
const MODE_COUNT: Record<Mode, number> = { one: 1, three: 3 };
const DEFAULT_PREP_SECONDS = 60;
const DEFAULT_SPEAK_SECONDS = 120;

const smallButtonClass = 'btn btn-secondary text-sm py-2 px-4';
const smallPrimaryClass = 'btn btn-primary text-sm py-2 px-4 disabled:opacity-40';

/** 单条大字：话题越长字号越小 */
function topicSizeClass(text: string, isFullscreen: boolean): string {
  const isLong = text.length > 60;
  if (isFullscreen) return isLong ? 'text-3xl sm:text-4xl xl:text-5xl' : 'text-4xl sm:text-5xl xl:text-6xl';
  return isLong ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl';
}

/** 可折叠的次要设置 */
function SettingsPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="min-w-0 rounded-lg border border-neutral-200 bg-white">
      <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-neutral-700 hover:text-primary-700">
        {title}
      </summary>
      <div className="space-y-4 border-t border-neutral-200 p-4">{children}</div>
    </details>
  );
}

export function TopicGenerator() {
  const t = useTranslations('tools.topicGenerator.ui');
  const bank = t.raw('topics') as TopicBank;

  const [use, setUse] = useState<Use | 'all'>('all');
  const [level, setLevel] = useState<Level | 'all'>('all');
  const [mode, setMode] = useState<Mode>('one');
  // 首屏为空，挂载后再随机抽第一条，避免水合不一致
  const [topics, setTopics] = useState<Topic[]>([]);
  const [chosenKey, setChosenKey] = useState<string | null>(null);
  const [used, setUsed] = useState<Set<string>>(() => new Set());
  const [reshuffled, setReshuffled] = useState(false);
  const [areTipsOpen, setAreTipsOpen] = useState(false);

  // 辩论双方：proIndex 为抽到正方的一队，null 表示还没抽
  const [teamNames, setTeamNames] = useState<[string, string]>(['', '']);
  const [proIndex, setProIndex] = useState<0 | 1 | null>(null);

  const [prepSeconds, setPrepSeconds] = useState(DEFAULT_PREP_SECONDS);
  const [speakSeconds, setSpeakSeconds] = useState(DEFAULT_SPEAK_SECONDS);
  // 当前计时阶段；null 表示还没开始
  const [phase, setPhase] = useState<Phase | null>(null);
  const timer = usePhaseTimer();

  const panelRef = useRef<HTMLDivElement>(null);
  const { isFullscreen, isPseudo, toggle: toggleFullscreen } = useFullscreen(panelRef);

  const pool = useMemo(() => buildPool(bank, use, level), [bank, use, level]);
  const remaining = pool.filter(({ key }) => !used.has(key)).length;
  const current = topics.length === 1 ? topics[0] : topics.find(({ key }) => key === chosenKey);

  // 挂载后抽第一条
  useEffect(() => {
    const draw = drawTopics(buildPool(bank, 'all', 'all'), new Set(), 1, []);
    setTopics(draw.topics);
    setUsed(draw.used);
    // 只在挂载时执行一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- 抽话题 ----------

  const resetTimer = () => {
    timer.reset();
    setPhase(null);
  };

  /** 换话题后，提示、正反方和计时都回到初始状态 */
  const resetRound = () => {
    setAreTipsOpen(false);
    setProIndex(null);
    resetTimer();
  };

  const draw = (nextPool: Topic[], nextMode: Mode) => {
    const result = drawTopics(nextPool, used, MODE_COUNT[nextMode], topics);
    setTopics(result.topics);
    setUsed(result.used);
    setReshuffled(result.reshuffled);
    setChosenKey(null);
    resetRound();
  };

  const handleUse = (next: Use | 'all') => {
    if (next === use) return;
    setUse(next);
    draw(buildPool(bank, next, level), mode);
  };

  const handleLevel = (next: Level | 'all') => {
    if (next === level) return;
    setLevel(next);
    draw(buildPool(bank, use, next), mode);
  };

  const handleMode = (next: Mode) => {
    if (next === mode) return;
    setMode(next);
    draw(pool, next);
  };

  const handleChoose = (key: string | null) => {
    setChosenKey(key);
    resetRound();
  };

  // ---------- 正反方 ----------

  const teamName = (index: 0 | 1) =>
    teamNames[index].trim() || t('teamDefault', { number: index + 1 });
  const sides =
    proIndex === null
      ? null
      : { pro: teamName(proIndex), con: teamName(proIndex === 0 ? 1 : 0) };

  // ---------- 计时 ----------

  const phases = current ? getPhases(current.use, prepSeconds) : [];
  const shownPhase = phase ?? phases[0];
  const nextPhase = phase === null ? phases[0] : phases[phases.indexOf(phase) + 1];
  const phaseMs = (item: Phase) => (item === 'prep' ? prepSeconds : speakSeconds) * 1000;

  const handleStartPhase = (next: Phase) => {
    setPhase(next);
    timer.start(phaseMs(next));
  };

  // ---------- 复制 ----------

  const getText = () => {
    if (!current) return topics.map(({ topic }, index) => `${index + 1}. ${topic}`).join('\n');
    const lines = [current.topic];
    if (sides && current.use === 'debate') {
      lines.push(
        t('sideLine', { side: t('sides.pro'), name: sides.pro }),
        t('sideLine', { side: t('sides.con'), name: sides.con })
      );
    }
    if (areTipsOpen) {
      lines.push(
        '',
        ...current.tips.map((tip, index) =>
          current.use === 'debate'
            ? t('sideLine', { side: t(index === 0 ? 'sides.pro' : 'sides.con'), name: tip })
            : `- ${tip}`
        )
      );
    }
    return lines.join('\n');
  };

  // ---------- 渲染 ----------

  const drawLabel = mode === 'one' ? t('drawOne') : t('drawThree');
  const panelClass = isPseudo
    ? 'fixed inset-0 z-[100] overflow-auto p-4 sm:p-8'
    : isFullscreen
      ? 'h-full w-full overflow-auto p-4 sm:p-8'
      : '';

  const renderTag = (topic: Topic) => (
    <p dir="auto" className="text-sm font-medium text-primary-700">
      {t(`uses.${topic.use}`)} · {t(`levels.${topic.level}`)}
    </p>
  );

  const renderCurrent = (topic: Topic) => (
    <div className="m-auto w-full max-w-4xl space-y-4 text-center">
      {renderTag(topic)}
      <p
        dir="auto"
        className={`font-bold leading-snug text-neutral-900 break-words ${topicSizeClass(topic.topic, isFullscreen)}`}
      >
        {topic.topic}
      </p>

      {sides && topic.use === 'debate' && (
        <div className="grid gap-2 sm:grid-cols-2">
          {(['pro', 'con'] as const).map((side) => (
            <div
              key={side}
              className={`min-w-0 rounded-xl border-2 bg-white px-3 py-2 ${
                side === 'pro' ? 'border-green-500' : 'border-amber-500'
              }`}
            >
              <p className="text-sm font-medium text-neutral-600">{t(`sides.${side}`)}</p>
              <p
                dir="auto"
                className={`font-bold text-neutral-900 break-words ${isFullscreen ? 'text-2xl sm:text-3xl' : 'text-lg'}`}
              >
                {sides[side]}
              </p>
            </div>
          ))}
        </div>
      )}

      {areTipsOpen && (
        <ul
          className={`mx-auto max-w-2xl space-y-2 text-start text-neutral-700 ${
            isFullscreen ? 'text-lg sm:text-2xl' : 'text-base'
          }`}
        >
          {topic.tips.map((tip, index) => (
            <li key={index} dir="auto" className="rounded-lg bg-white px-4 py-2 break-words">
              {topic.use === 'debate' && (
                <span className="block text-sm font-semibold text-primary-700">
                  {t(index === 0 ? 'sides.pro' : 'sides.con')}
                </span>
              )}
              {tip}
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  const renderOptions = () => (
    <ol className="w-full space-y-3">
      {topics.map((topic, index) => (
        <li
          key={topic.key}
          className="flex flex-wrap items-center gap-3 rounded-xl border border-primary-100 bg-white p-3 sm:flex-nowrap sm:p-4"
        >
          <div className="min-w-0 basis-full space-y-1 sm:flex-1 sm:basis-0">
            {renderTag(topic)}
            <p
              dir="auto"
              className={`font-semibold text-neutral-900 break-words ${
                isFullscreen ? 'text-xl sm:text-3xl' : 'text-base sm:text-lg'
              }`}
            >
              {topic.topic}
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleChoose(topic.key)}
            aria-label={t('chooseLabel', { number: index + 1 })}
            className={`${smallButtonClass} shrink-0`}
          >
            {t('chooseButton')}
          </button>
        </li>
      ))}
    </ol>
  );

  const renderTimer = (active: Phase) => {
    const isIdle = timer.status === 'idle';
    const isTimeUp = timer.status === 'finished';
    const shownMs = isIdle ? phaseMs(active) : timer.remainingMs;
    const fraction = isIdle ? 1 : timer.remainingMs / timer.durationMs;
    const speaker = sides && (active === 'pro' || active === 'con') ? sides[active] : null;

    return (
      <div
        className={`flex min-w-0 flex-col items-center justify-center gap-3 rounded-2xl border-2 p-4 text-center lg:col-span-2 ${
          isTimeUp ? 'border-red-500 bg-red-50' : 'border-neutral-200 bg-white'
        }`}
      >
        <div className="max-w-full">
          <p className="text-base font-semibold text-neutral-700">{t(`phases.${active}`)}</p>
          {speaker && (
            <p dir="auto" className="text-sm text-neutral-600 break-words">
              {speaker}
            </p>
          )}
        </div>
        <p
          role="timer"
          aria-label={t('timeLeftLabel')}
          dir="ltr"
          className={`font-bold leading-none tabular-nums ${
            isFullscreen ? 'text-7xl xl:text-9xl' : 'text-6xl xl:text-7xl'
          } ${getTimerColor(fraction).textClass}`}
        >
          {formatTime(shownMs)}
        </p>
        <p role="status" className="min-h-[1.75rem] text-lg font-bold text-red-600">
          {isTimeUp ? t('timesUp') : ''}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {timer.status === 'running' && (
            <button type="button" onClick={timer.pause} className={smallPrimaryClass}>
              {t('pauseButton')}
            </button>
          )}
          {timer.status === 'paused' && (
            <button type="button" onClick={timer.resume} className={smallPrimaryClass}>
              {t('resumeButton')}
            </button>
          )}
          {nextPhase && (
            <button
              type="button"
              onClick={() => handleStartPhase(nextPhase)}
              disabled={phaseMs(nextPhase) === 0}
              className={
                isIdle || isTimeUp ? smallPrimaryClass : `${smallButtonClass} disabled:opacity-40`
              }
            >
              {t('startPhaseButton', { phase: t(`phases.${nextPhase}`) })}
            </button>
          )}
          {!isIdle && (
            <button type="button" onClick={resetTimer} className={smallButtonClass}>
              {t('resetButton')}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="card p-4 sm:p-6 bg-white" style={isPseudo ? { transform: 'none' } : undefined}>
      <div className="space-y-5">
        <fieldset className="space-y-2">
          <legend className="block text-sm font-medium text-neutral-700">{t('useLabel')}</legend>
          <div className="flex flex-wrap gap-2">
            {USE_FILTERS.map((value) => {
              const isActive = value === use;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleUse(value)}
                  className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${
                    isActive
                      ? 'bg-primary-600 border-primary-600 text-white'
                      : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
                  }`}
                >
                  {t(`uses.${value}`)}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* 主按钮放在结果上方：内容变化时位置不会跳动 */}
        <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
          <OptionToggle
            label={t('levelLabel')}
            value={level}
            options={LEVEL_FILTERS.map((value) => ({ value, label: t(`levels.${value}`) }))}
            onChange={handleLevel}
          />
          <OptionToggle
            label={t('modeLabel')}
            value={mode}
            options={[
              { value: 'one', label: t('modes.one') },
              { value: 'three', label: t('modes.three') },
            ]}
            onChange={handleMode}
          />
          <button
            type="button"
            onClick={() => draw(pool, mode)}
            className="btn btn-primary w-full sm:w-auto sm:min-w-[200px] text-base"
          >
            {drawLabel}
          </button>
        </div>

        {/* 话题与计时区（可全屏投影） */}
        <div ref={panelRef} className={`bg-white flex flex-col gap-4 ${panelClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="text-lg font-medium text-neutral-900">
                {mode === 'three' && !current ? t('optionsTitle') : t('resultTitle')}
              </h2>
              <span dir="auto" className="text-sm text-neutral-500">
                {t('remaining', { count: remaining })}
              </span>
            </div>
            <button type="button" onClick={toggleFullscreen} className={smallButtonClass}>
              {isFullscreen ? t('exitFullscreenButton') : t('fullscreenButton')}
            </button>
          </div>

          <div
            className={`grid gap-4 lg:grid-cols-5 ${isFullscreen ? 'flex-1 shrink-0' : ''}`}
          >
            <div
              aria-live="polite"
              className={`flex min-h-[280px] min-w-0 rounded-2xl border-2 border-primary-200 bg-primary-50 p-4 sm:p-6 ${
                shownPhase ? 'lg:col-span-3' : 'lg:col-span-5'
              }`}
            >
              {topics.length === 0 ? (
                <p className="m-auto text-center text-neutral-500">{t('empty')}</p>
              ) : current ? (
                renderCurrent(current)
              ) : (
                renderOptions()
              )}
            </div>
            {shownPhase && renderTimer(shownPhase)}
          </div>

          {reshuffled && (
            <p role="status" dir="auto" className="text-sm text-primary-700">
              {t('reshuffled')}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {isFullscreen && (
              <button type="button" onClick={() => draw(pool, mode)} className={smallPrimaryClass}>
                {drawLabel}
              </button>
            )}
            {current && (
              <button
                type="button"
                aria-expanded={areTipsOpen}
                onClick={() => setAreTipsOpen(!areTipsOpen)}
                className={smallButtonClass}
              >
                {areTipsOpen ? t('hideTips') : t('showTips')}
              </button>
            )}
            {current?.use === 'debate' && (
              <button
                type="button"
                onClick={() => setProIndex(randomInt(2) === 0 ? 0 : 1)}
                className={smallButtonClass}
              >
                {t('assignButton')}
              </button>
            )}
            {current && topics.length > 1 && (
              <button type="button" onClick={() => handleChoose(null)} className={smallButtonClass}>
                {t('backButton')}
              </button>
            )}
            {topics.length > 0 && (
              <ResultToolbar
                getText={getText}
                fileName="random_topics"
                labels={{ copy: t('copyButton'), copied: t('copied'), exportTxt: t('exportTxt') }}
              />
            )}
          </div>
        </div>

        {/* 次要设置 */}
        <div className="grid items-start gap-3 lg:grid-cols-2">
          <SettingsPanel title={t('timerToggle')}>
            <TimeSetting
              label={t('prepLabel')}
              value={prepSeconds}
              onChange={setPrepSeconds}
              allowNone
            />
            <TimeSetting label={t('speakLabel')} value={speakSeconds} onChange={setSpeakSeconds} />
            {speakSeconds === 0 && (
              <p role="alert" className="text-sm text-red-600">
                {t('speakZero')}
              </p>
            )}
            <label className="flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={timer.isSoundOn}
                onChange={(event) => timer.setSound(event.target.checked)}
                className="h-4 w-4 rounded border-neutral-300 accent-primary-600"
              />
              <span>{t('soundLabel')}</span>
            </label>
            <p dir="auto" className="text-sm text-neutral-500">
              {t('timerHint')}
            </p>
          </SettingsPanel>

          <SettingsPanel title={t('teamsToggle')}>
            <div className="grid gap-4 sm:grid-cols-2">
              {([0, 1] as const).map((index) => (
                <label key={index} className="block min-w-0 space-y-2">
                  <span className="block text-sm font-medium text-neutral-700">
                    {t('teamLabel', { number: index + 1 })}
                  </span>
                  <input
                    type="text"
                    dir="auto"
                    maxLength={40}
                    value={teamNames[index]}
                    placeholder={t('teamDefault', { number: index + 1 })}
                    onChange={(event) => {
                      const next: [string, string] = [...teamNames];
                      next[index] = event.target.value;
                      setTeamNames(next);
                    }}
                    className="input-field"
                  />
                </label>
              ))}
            </div>
            <p dir="auto" className="text-sm text-neutral-500">
              {t('teamsHint')}
            </p>
          </SettingsPanel>
        </div>
      </div>
    </div>
  );
}
