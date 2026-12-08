'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { formatTime, getTimerColor } from '../classroom-timer/timerUtils';
import { useRoundTimer } from '../pictionary-word-generator/useRoundTimer';
import { FlipCard } from './FlipCard';
import { GameRound, type GameStyle } from './GameRound';
import {
  CATEGORIES,
  drawPeople,
  filterPeople,
  type Category,
  type Era,
  type PeopleTexts,
  type Person,
} from './people';

type Mode = 'draw' | 'game';
type Count = '1' | '3' | '5' | '10';
type Seconds = '30' | '60' | '90';
type Phase = 'ready' | 'running' | 'summary';

const COUNTS: readonly Count[] = ['1', '3', '5', '10'];
const ROUND_SECONDS: readonly Seconds[] = ['30', '60', '90'];
const DEFAULT_SECONDS: Seconds = '60';

const FLIP_MS = 500;
const STAGGER_MS = 70;
/** 画面切换后短时间内忽略点击，避免双击连跳两位，或时间到的瞬间误触按钮 */
const CLICK_GUARD_MS = 350;

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

interface CelebrityGeneratorProps {
  /** 人物 id → 当地语言的国家/地区名（服务端生成） */
  regions: Record<string, string>;
}

export function CelebrityGenerator({ regions }: CelebrityGeneratorProps) {
  const t = useTranslations('tools.celebrityGenerator.ui');
  const texts = t.raw('people') as PeopleTexts;

  // 设置
  const [mode, setMode] = useState<Mode>('draw');
  const [selected, setSelected] = useState<Category[]>([...CATEGORIES]);
  const [era, setEra] = useState<Era | 'all'>('all');
  const [count, setCount] = useState<Count>('1');
  const [style, setStyle] = useState<GameStyle>('clues');
  const [seconds, setSeconds] = useState<Seconds>(DEFAULT_SECONDS);

  // 已出现过的人（两种玩法共用）
  const [used, setUsed] = useState<ReadonlySet<string>>(() => new Set<string>());
  const [isRestarted, setIsRestarted] = useState(false);

  // 抽人
  const [people, setPeople] = useState<Person[]>([]);
  const [isFaceDown, setIsFaceDown] = useState(false);
  const [isFlipping, setIsFlipping] = useState(false);
  const [isShort, setIsShort] = useState(false);

  // 我是谁
  const [phase, setPhase] = useState<Phase>('ready');
  const [current, setCurrent] = useState<Person | null>(null);
  const [guessed, setGuessed] = useState<Person[]>([]);
  const [skipped, setSkipped] = useState<Person[]>([]);
  const [isTimeUp, setIsTimeUp] = useState(false);
  const [roundScores, setRoundScores] = useState<number[]>([]);
  const timer = useRoundTimer(Number(DEFAULT_SECONDS) * 1000);

  const timeoutsRef = useRef<number[]>([]);
  const changedAtRef = useRef(0);

  const pool = useMemo(() => filterPeople(selected, era), [selected, era]);
  const remaining = useMemo(() => pool.filter((person) => !used.has(person.id)).length, [pool, used]);
  const hasPeople = pool.length > 0;
  const isAllSelected = selected.length === CATEGORIES.length;
  const isRunning = mode === 'game' && phase === 'running';

  const clearTimeouts = () => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
  };

  useEffect(() => clearTimeouts, []);

  // 时间到：进入小结
  const { status: timerStatus } = timer;
  useEffect(() => {
    if (timerStatus !== 'finished' || phase !== 'running') return;
    changedAtRef.current = Date.now();
    setPhase('summary');
    setIsTimeUp(true);
    setRoundScores((scores) => [...scores, guessed.length]);
  }, [timerStatus, phase, guessed.length]);

  const isClickTooSoon = () => Date.now() - changedAtRef.current < CLICK_GUARD_MS;

  const later = (callback: () => void, delay: number) => {
    timeoutsRef.current.push(window.setTimeout(callback, delay));
  };

  const draw = (size: number, previous: readonly Person[]): Person[] => {
    const result = drawPeople(pool, used, size, previous);
    setUsed(result.used);
    setIsRestarted(result.restarted);
    return result.people;
  };

  const handleMode = (next: Mode) => {
    if (next === mode || isFlipping) return;
    setMode(next);
    setPhase('ready');
    setIsRestarted(false);
    timer.reset();
  };

  const toggleCategory = (category: Category) => {
    // 全选时点某一类表示只看这一类；取消最后一类时恢复全选
    setSelected((previous) => {
      if (previous.length === CATEGORIES.length) return [category];
      if (!previous.includes(category)) return [...previous, category];
      const rest = previous.filter((item) => item !== category);
      return rest.length > 0 ? rest : [...CATEGORIES];
    });
    setIsRestarted(false);
    setIsShort(false);
  };

  const handleDraw = () => {
    if (isFlipping || !hasPeople) return;
    const picked = draw(Number(count), people);
    setIsShort(picked.length < Number(count));
    if (prefersReducedMotion()) {
      setPeople(picked);
      return;
    }

    // 先盖上（首次抽时牌已是背面），换人后再依次翻开
    const coverMs = people.length > 0 ? FLIP_MS : 0;
    setIsFlipping(true);
    setIsFaceDown(true);
    if (coverMs === 0) setPeople(picked);
    else later(() => setPeople(picked), coverMs);
    later(() => setIsFaceDown(false), coverMs + 80);
    later(() => setIsFlipping(false), coverMs + 80 + FLIP_MS + STAGGER_MS * (picked.length - 1));
  };

  const handleSeconds = (next: Seconds) => {
    setSeconds(next);
    timer.reset(Number(next) * 1000);
  };

  const dealNext = (previous: Person | null) => {
    setCurrent(draw(1, previous ? [previous] : [])[0] ?? null);
    changedAtRef.current = Date.now();
  };

  const startRound = () => {
    if (!hasPeople || isClickTooSoon()) return;
    setIsTimeUp(false);
    setGuessed([]);
    setSkipped([]);
    dealNext(current);
    setPhase('running');
    timer.start();
  };

  const handleOutcome = (isCorrect: boolean) => {
    if (!current || !isRunning || isClickTooSoon()) return;
    if (isCorrect) setGuessed([...guessed, current]);
    else setSkipped([...skipped, current]);
    dealNext(current);
  };

  const endRound = () => {
    if (!isRunning || isClickTooSoon()) return;
    changedAtRef.current = Date.now();
    timer.reset();
    setPhase('summary');
    setRoundScores([...roundScores, guessed.length]);
  };

  const describe = (person: Person) =>
    `${texts[person.id].name} (${t(`categories.${person.category}`)}, ${regions[person.id]}): ${texts[person.id].known}`;

  const toPlainText = () =>
    people.length === 1
      ? describe(people[0])
      : people.map((person, index) => `${index + 1}. ${describe(person)}`).join('\n');

  const chipClass = (isActive: boolean) =>
    `px-3 py-1.5 text-sm rounded-full border transition-colors disabled:cursor-not-allowed ${
      isActive
        ? 'bg-primary-600 border-primary-600 text-white'
        : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
    }`;

  const tags = (person: Person) => (
    <>
      <span className="rounded-full bg-primary-50 px-3 py-1 font-medium text-primary-700">
        {t(`categories.${person.category}`)}
      </span>
      <bdi className="rounded-full bg-neutral-100 px-3 py-1 text-neutral-600">{regions[person.id]}</bdi>
    </>
  );

  const renderDraw = () => {
    if (people.length === 0) {
      return (
        <div className="flex min-h-[288px] flex-col items-center justify-center gap-4 rounded-xl bg-gradient-to-br from-primary-600 to-primary-800 p-6 text-center text-white">
          <span className="text-6xl font-bold" aria-hidden="true">
            ?
          </span>
          <p dir="auto">{t('empty')}</p>
        </div>
      );
    }
    if (people.length === 1) {
      const [person] = people;
      return (
        <div className="grid min-h-[288px]">
          <FlipCard isFaceDown={isFaceDown}>
            <div className="flex min-h-[288px] flex-col items-center justify-center gap-4 p-6 text-center">
              <p dir="auto" className="max-w-full text-3xl font-bold text-neutral-900 break-words sm:text-4xl">
                {texts[person.id].name}
              </p>
              <div className="flex flex-wrap justify-center gap-2 text-sm">{tags(person)}</div>
              <p dir="auto" className="max-w-md text-lg text-neutral-700">
                {texts[person.id].known}
              </p>
            </div>
          </FlipCard>
        </div>
      );
    }
    return (
      <ol className="grid gap-3 sm:grid-cols-2">
        {people.map((person, index) => (
          <li key={index} className="min-w-0">
            <FlipCard isFaceDown={isFaceDown} delayMs={index * STAGGER_MS}>
              <div className="space-y-2 p-4">
                <p dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
                  {index + 1}. <bdi>{texts[person.id].name}</bdi>
                </p>
                <div className="flex flex-wrap gap-1.5 text-xs">{tags(person)}</div>
                <p dir="auto" className="text-sm text-neutral-600">
                  {texts[person.id].known}
                </p>
              </div>
            </FlipCard>
          </li>
        ))}
      </ol>
    );
  };

  const renderNameList = (title: string, list: Person[], titleClass: string) => (
    <div className="min-w-0 rounded-lg border border-neutral-200 bg-white p-4">
      <h3 dir="auto" className={`font-semibold ${titleClass}`}>
        {title}
      </h3>
      {list.length > 0 ? (
        <ul className="mt-2 space-y-1 text-neutral-800">
          {list.map((person, index) => (
            <li key={`${person.id}-${index}`} dir="auto" className="break-words">
              {texts[person.id].name}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-neutral-400">{t('emptyList')}</p>
      )}
    </div>
  );

  const renderGame = () => {
    if (phase === 'running' && current) {
      return (
        <GameRound
          key={`${current.id}-${guessed.length + skipped.length}`}
          person={current}
          text={texts[current.id]}
          region={regions[current.id]}
          style={style}
          onGuessed={() => handleOutcome(true)}
          onSkip={() => handleOutcome(false)}
        />
      );
    }
    if (phase === 'summary') {
      return (
        <div className="min-h-[288px] space-y-4 rounded-xl bg-neutral-50 p-4">
          <p dir="auto" className="text-center text-3xl font-bold text-neutral-900">
            {isTimeUp ? t('timesUp') : t('roundOver')}
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {renderNameList(t('guessedCount', { count: guessed.length }), guessed, 'text-accent-700')}
            {renderNameList(t('skippedCount', { count: skipped.length }), skipped, 'text-neutral-600')}
          </div>
          {current && (
            <p dir="auto" className="text-center text-sm text-neutral-500 break-words">
              {t('lastPerson', { name: texts[current.id].name })}
            </p>
          )}
        </div>
      );
    }
    return (
      <div className="flex min-h-[288px] flex-col items-center justify-center gap-4 rounded-xl bg-gradient-to-br from-primary-600 to-primary-800 p-6 text-center text-white">
        <span className="text-6xl font-bold" aria-hidden="true">
          ?
        </span>
        <p dir="auto" className="max-w-md">
          {style === 'clues' ? t('styleCluesHint') : t('styleNameHint')}
        </p>
      </div>
    );
  };

  const timerColor = getTimerColor(timer.remainingMs / timer.durationMs);
  const isLocked = isRunning || isFlipping;

  return (
    <div className="card p-6 bg-white">
      <div className="grid grid-cols-1 gap-x-8 gap-y-6 lg:grid-cols-5 lg:grid-rows-[auto_1fr]">
        {/* 玩法与主按钮 */}
        <div className="min-w-0 space-y-5 lg:col-span-2">
          <fieldset disabled={isLocked} className="min-w-0 space-y-5 disabled:opacity-60">
            <OptionToggle<Mode>
              label={t('modeLabel')}
              value={mode}
              options={[
                { value: 'draw', label: t('modeDraw') },
                { value: 'game', label: t('modeGame') },
              ]}
              onChange={handleMode}
            />
            {mode === 'draw' ? (
              <OptionToggle<Count>
                label={t('countLabel')}
                value={count}
                options={COUNTS.map((value) => ({ value, label: value }))}
                onChange={(next) => {
                  setCount(next);
                  setIsShort(false);
                }}
              />
            ) : (
              <OptionToggle<GameStyle>
                label={t('styleLabel')}
                value={style}
                options={[
                  { value: 'clues', label: t('styleClues') },
                  { value: 'name', label: t('styleName') },
                ]}
                onChange={setStyle}
              />
            )}
          </fieldset>

          <button
            type="button"
            onClick={mode === 'draw' ? handleDraw : isRunning ? endRound : startRound}
            disabled={!hasPeople || isFlipping}
            className={`btn w-full disabled:cursor-not-allowed disabled:opacity-60 ${
              isRunning ? 'btn-secondary' : 'btn-primary'
            }`}
          >
            {mode === 'draw'
              ? count === '1'
                ? t('drawButton')
                : t('drawManyButton')
              : isRunning
                ? t('endRoundButton')
                : t('startButton')}
          </button>
        </div>

        {/* 结果 / 游戏区 */}
        <div className="min-w-0 space-y-4 lg:col-span-3 lg:col-start-3 lg:row-span-2 lg:row-start-1">
          <div className="flex min-h-[40px] flex-wrap items-center justify-between gap-2">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900">
              {mode === 'draw'
                ? t('resultsTitle')
                : isRunning
                  ? t('guessedCount', { count: guessed.length })
                  : t('gameTitle')}
            </h2>
            {mode === 'draw' && people.length > 0 && !isFlipping && (
              <ResultToolbar
                getText={toPlainText}
                fileName="random_celebrities"
                labels={{ copy: t('copyButton'), copied: t('copied'), exportTxt: t('exportTxt') }}
              />
            )}
            {mode === 'game' && (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => timer.setSound(!timer.isSoundOn)}
                  className="btn btn-secondary px-3 py-2 text-sm"
                >
                  {timer.isSoundOn ? t('soundOn') : t('soundOff')}
                </button>
                {isRunning && (
                  <span
                    role="timer"
                    aria-label={t('timeLabel')}
                    className={`text-3xl font-bold tabular-nums ${timerColor.textClass}`}
                  >
                    {formatTime(timer.remainingMs)}
                  </span>
                )}
              </div>
            )}
          </div>

          <div aria-live="polite" aria-busy={isFlipping}>
            {mode === 'draw' ? renderDraw() : renderGame()}
          </div>

          {!isFlipping && (isRestarted || (mode === 'draw' && isShort)) && (
            <p
              role="status"
              dir="auto"
              className="rounded-lg border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-700"
            >
              {mode === 'draw' && isShort ? t('tooFew', { count: pool.length }) : t('restarted')}
            </p>
          )}

          {mode === 'game' && !isRunning && roundScores.length > 0 && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-medium text-neutral-700">{t('roundsTitle')}</h3>
                <button
                  type="button"
                  onClick={() => setRoundScores([])}
                  className="text-sm text-primary-600 underline underline-offset-2 hover:text-primary-700"
                >
                  {t('clearRounds')}
                </button>
              </div>
              <ol className="flex flex-wrap gap-2 text-sm">
                {roundScores.map((score, index) => (
                  <li key={index} dir="auto" className="rounded-lg border border-neutral-200 px-3 py-1.5">
                    {t('roundScore', { number: index + 1, count: score })}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        {/* 筛选：手机上排在结果之后 */}
        <fieldset disabled={isLocked} className="min-w-0 space-y-5 disabled:opacity-60 lg:col-span-2 lg:col-start-1">
          {mode === 'game' && (
            <OptionToggle<Seconds>
              label={t('secondsLabel')}
              value={seconds}
              options={ROUND_SECONDS.map((value) => ({
                value,
                label: t('seconds', { count: Number(value) }),
              }))}
              onChange={handleSeconds}
            />
          )}

          <div role="group" aria-labelledby="celebrity-categories" className="space-y-2">
            <p id="celebrity-categories" className="block text-sm font-medium text-neutral-700">
              {t('categoryLabel')}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={isAllSelected}
                onClick={() => {
                  setSelected([...CATEGORIES]);
                  setIsRestarted(false);
                  setIsShort(false);
                }}
                className={chipClass(isAllSelected)}
              >
                {t('all')}
              </button>
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  aria-pressed={!isAllSelected && selected.includes(category)}
                  onClick={() => toggleCategory(category)}
                  className={chipClass(!isAllSelected && selected.includes(category))}
                >
                  {t(`categories.${category}`)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <OptionToggle<Era | 'all'>
              label={t('eraLabel')}
              value={era}
              options={[
                { value: 'all', label: t('all') },
                { value: 'modern', label: t('eraModern') },
                { value: 'historical', label: t('eraHistorical') },
              ]}
              onChange={(next) => {
                setEra(next);
                setIsRestarted(false);
                setIsShort(false);
              }}
            />
            <p dir="auto" className="text-sm text-neutral-500">
              {t('eraHint')}
            </p>
          </div>

          <p role="status" dir="auto" className={`text-sm ${hasPeople ? 'text-neutral-500' : 'text-red-600'}`}>
            {hasPeople
              ? t('remaining', { count: remaining, total: pool.length })
              : t('noCategory')}
          </p>
        </fieldset>
      </div>
    </div>
  );
}
