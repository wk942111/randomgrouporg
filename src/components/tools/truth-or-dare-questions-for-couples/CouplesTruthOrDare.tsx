'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { locales, type Locale } from '@/i18n/locales';
import { randomInt } from '@/utils/random';
import { OptionToggle } from '../shared/OptionToggle';
import { drawFromDeck, type Deck, type QuestionType } from '../truth-or-dare-questions/deck';
import { DateList } from './DateList';
import {
  MAX_SKIPS,
  NAME_MAX_LENGTH,
  ROUND_OPTIONS,
  SCENES,
  dareKey,
  dareText,
  loadSaved,
  saveData,
  type Player,
  type Prompt,
  type PromptBank,
  type Rounds,
  type Scene,
  type Turn,
} from './couplesDeck';

const ANIMATION_MS = 300;

const HEART_PATH =
  'M12 20.5C6 16 3 12.8 3 9a4.8 4.8 0 019-2.3A4.8 4.8 0 0121 9c0 3.8-3 7-9 11.5z';

/** 双向文本隔离：昵称与页面语言书写方向不同时，不打乱句子语序 */
const isolate = (text: string) => `⁨${text}⁩`;

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function Heart({ isFilled, className }: { isFilled: boolean; className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`${className} shrink-0 transition-colors motion-reduce:transition-none ${
        isFilled ? 'text-primary-600' : 'text-neutral-300'
      }`}
      fill={isFilled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={2}
      strokeLinejoin="round"
    >
      <path d={HEART_PATH} />
    </svg>
  );
}

/**
 * 情侣真心话大冒险：两人轮流抽卡，由对方念题；完成一张，两人共同得一颗心。
 * 换题不限次数，跳过每人每局有限次，不分输赢。
 */
export function CouplesTruthOrDare() {
  const t = useTranslations('tools.truthOrDareCouples.ui');
  const locale = useLocale();
  const truths = t.raw('truths') as PromptBank;
  const dares = t.raw('dares') as PromptBank;
  const closings = t.raw('closings') as string[];

  const [scene, setScene] = useState<Scene>('dateNight');
  const [names, setNames] = useState<[string, string]>(['', '']);
  const [rounds, setRounds] = useState<Rounds>(5);
  const [dateList, setDateList] = useState<string[]>([]);

  const [turns, setTurns] = useState<Turn[]>([]);
  const [starter, setStarter] = useState<Player>(0);
  const [current, setCurrent] = useState<Prompt | null>(null);
  const [isEnded, setIsEnded] = useState(false);
  const [closing, setClosing] = useState(0);
  const [decks, setDecks] = useState<Record<string, Deck>>({});
  const [isReshuffled, setIsReshuffled] = useState(false);

  const [drawId, setDrawId] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);
  const timersRef = useRef<{ raf?: number; timeout?: number }>({});

  // 按钮组切换后把焦点移到标题，键盘和读屏用户不会丢失位置
  const [focusRequest, setFocusRequest] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const requestFocus = () => setFocusRequest((value) => value + 1);

  useEffect(() => {
    const saved = loadSaved();
    setNames(saved.names);
    setDateList(saved.dateList);
  }, []);

  useEffect(() => {
    if (focusRequest > 0) headingRef.current?.focus({ preventScroll: true });
  }, [focusRequest]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      if (timers.raf !== undefined) window.cancelAnimationFrame(timers.raf);
      window.clearTimeout(timers.timeout);
    };
  }, []);

  const total = rounds * 2;
  const isFinished = isEnded || turns.length >= total;
  const player = ((turns.length + starter) % 2) as Player;
  const playerName =
    names[player].trim() || t(player === 0 ? 'defaultNames.first' : 'defaultNames.second');
  const doneTurns = turns.filter((turn) => turn.isDone);
  const truthCount = doneTurns.filter((turn) => turn.type === 'truth').length;
  const skipsLeft =
    MAX_SKIPS - turns.filter((turn) => turn.player === player && !turn.isDone).length;

  // ---------- 设置与约会清单 ----------

  const handleNameChange = (target: Player, name: string) => {
    const next: [string, string] = target === 0 ? [name, names[1]] : [names[0], name];
    setNames(next);
    saveData({ names: next, dateList });
  };

  const updateDateList = (next: string[]) => {
    setDateList(next);
    saveData({ names, dateList: next });
  };

  /** 换场景时收起没做完的卡片，不算跳过，仍由同一人抽 */
  const handleSceneChange = (next: Scene) => {
    setScene(next);
    setCurrent(null);
    setIsReshuffled(false);
  };

  // ---------- 抽卡与结算 ----------

  const draw = (type: QuestionType) => {
    if (isAnimating) return;
    const deckKey = `${type}-${scene}`;
    const list = (type === 'truth' ? truths : dares)[scene];
    const { deck, index, reshuffled } = drawFromDeck(decks[deckKey], list.length);
    setDecks({ ...decks, [deckKey]: deck });
    setIsReshuffled(reshuffled);
    setCurrent({ scene, type, index });
    setDrawId(drawId + 1);

    if (prefersReducedMotion()) return;
    // 先以隐藏状态挂载新卡片，下一帧再切换为可见，触发过渡动画
    const timers = timersRef.current;
    setIsVisible(false);
    setIsAnimating(true);
    timers.raf = window.requestAnimationFrame(() => {
      timers.raf = window.requestAnimationFrame(() => setIsVisible(true));
    });
    timers.timeout = window.setTimeout(() => {
      setIsVisible(true);
      setIsAnimating(false);
    }, ANIMATION_MS);
  };

  const handlePick = (mode: QuestionType | 'random') => {
    if (isAnimating) return;
    draw(mode === 'random' ? (randomInt(2) === 0 ? 'truth' : 'dare') : mode);
    requestFocus();
  };

  const finishTurn = (isDone: boolean) => {
    if (!current || isAnimating) return;
    setTurns([...turns, { player, type: current.type, isDone }]);
    setCurrent(null);
    setIsReshuffled(false);
    setClosing(randomInt(closings.length));
    requestFocus();
  };

  const handleEnd = () => {
    setCurrent(null);
    setIsReshuffled(false);
    // 一次都没完成或跳过时直接回到开局，不显示空的小结
    setIsEnded(turns.length > 0);
    setClosing(randomInt(closings.length));
    requestFocus();
  };

  /** 再来一局：换另一个人先开始，已抽过的卡继续避开 */
  const handleAgain = () => {
    setTurns([]);
    setStarter(starter === 0 ? 1 : 0);
    setCurrent(null);
    setIsEnded(false);
    requestFocus();
  };

  // ---------- 渲染 ----------

  const bigButton = 'btn w-full min-w-0 py-4 px-2 text-base font-semibold break-words';
  const currentKey = current?.type === 'dare' ? dareKey(current.scene, current.index) : null;
  const isSaved = currentKey !== null && dateList.includes(currentKey);

  const renderCard = () => {
    if (isFinished) {
      return (
        <div className="text-center">
          <Heart isFilled className="mx-auto h-10 w-10" />
          <p className="mt-2 text-sm font-medium text-primary-700">{t('resultHearts')}</p>
          <p className="text-4xl font-extrabold tabular-nums text-neutral-900">{doneTurns.length}</p>
          <p dir="auto" className="mt-1 text-sm text-neutral-600">
            {t('resultStats', { truths: truthCount, dares: doneTurns.length - truthCount })}
          </p>
          <p dir="auto" className="mx-auto mt-3 max-w-md text-lg text-neutral-800">
            {closings[closing]}
          </p>
        </div>
      );
    }
    if (!current) {
      return (
        <div className="text-center">
          <p className="text-2xl font-semibold text-neutral-900">{t('choosePrompt')}</p>
          <p dir="auto" className="mx-auto mt-2 max-w-md text-neutral-600">
            {t('chooseHint')}
          </p>
        </div>
      );
    }
    return (
      <div
        key={drawId}
        className={`w-full text-center transition duration-300 ease-out motion-reduce:transition-none ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
        }`}
      >
        <p
          className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${
            current.type === 'truth' ? 'bg-primary-100 text-primary-700' : 'bg-neutral-800 text-white'
          }`}
        >
          {current.type === 'truth' ? t('truthButton') : t('dareButton')}
        </p>
        <p
          dir="auto"
          className="mx-auto mt-3 max-w-lg text-xl sm:text-2xl font-semibold text-neutral-900 break-words"
        >
          {(current.type === 'truth' ? truths : dares)[current.scene][current.index]}
        </p>
      </div>
    );
  };

  const renderButtons = () => {
    if (isFinished) {
      return (
        <button type="button" onClick={handleAgain} className={`${bigButton} btn-primary col-span-2 sm:col-span-3`}>
          {t('againButton')}
        </button>
      );
    }
    if (!current) {
      return (
        <>
          <button type="button" onClick={() => handlePick('truth')} className={`${bigButton} btn-primary`}>
            {t('truthButton')}
          </button>
          <button
            type="button"
            onClick={() => handlePick('dare')}
            className={`${bigButton} bg-neutral-800 text-white hover:bg-neutral-900`}
          >
            {t('dareButton')}
          </button>
          <button
            type="button"
            onClick={() => handlePick('random')}
            className={`${bigButton} btn-secondary col-span-2 sm:col-span-1`}
          >
            {t('randomButton')}
          </button>
        </>
      );
    }
    // 动画期间用 aria-disabled 拦截点击，避免误触连击，也不会让「换题」按钮丢失焦点
    const busyClass = isAnimating ? 'opacity-70 cursor-not-allowed' : '';
    return (
      <>
        <button
          type="button"
          aria-disabled={isAnimating}
          onClick={() => finishTurn(true)}
          className={`${bigButton} btn-primary col-span-2 sm:col-span-1 ${busyClass}`}
        >
          {t('doneButton')}
        </button>
        <button
          type="button"
          aria-disabled={isAnimating}
          onClick={() => draw(current.type)}
          className={`${bigButton} btn-secondary ${busyClass}`}
        >
          {t('swapButton')}
        </button>
        <button
          type="button"
          aria-disabled={isAnimating}
          disabled={skipsLeft <= 0}
          onClick={() => finishTurn(false)}
          className={`${bigButton} btn-secondary disabled:opacity-50 disabled:cursor-not-allowed ${busyClass}`}
        >
          {t('skipButton', { count: skipsLeft })}
        </button>
      </>
    );
  };

  return (
    <div dir={locales[locale as Locale].dir} className="card p-4 sm:p-6 bg-white">
      {/* 手机端顺序：场景 → 游戏 → 其他设置；桌面端场景和设置在左，游戏在右 */}
      <div className="grid gap-6 lg:grid-cols-5 lg:grid-rows-[auto_1fr] lg:gap-x-8">
        <fieldset className="min-w-0 space-y-2 lg:col-span-2">
          <legend className="block text-sm font-medium text-neutral-700">{t('sceneLabel')}</legend>
          <div className="grid grid-cols-2 gap-2">
            {SCENES.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={value === scene}
                onClick={() => handleSceneChange(value)}
                className={`min-w-0 break-words rounded-lg border px-3 py-2.5 text-sm transition-colors ${
                  value === scene
                    ? 'border-primary-600 bg-primary-50 font-medium text-primary-700'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300'
                }`}
              >
                {t(`scenes.${value}`)}
              </button>
            ))}
          </div>
          <p dir="auto" className="text-sm text-neutral-500">
            {t(`sceneHints.${scene}`)}
          </p>
        </fieldset>

        <div className="min-w-0 space-y-3 lg:col-span-3 lg:row-span-2">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="min-w-0 break-words text-xl font-bold text-neutral-900 focus:outline-none"
            >
              {isFinished ? t('resultTitle') : t('turnOf', { name: isolate(playerName) })}
            </h2>
            {!isFinished && (
              <span className="text-sm text-neutral-500">
                {t('roundCounter', { current: Math.floor(turns.length / 2) + 1, total: rounds })}
              </span>
            )}
          </div>

          {!isFinished && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span aria-live="polite" className="text-sm font-medium text-primary-700">
                {t('heartsLabel', { count: doneTurns.length, total })}
              </span>
              <span aria-hidden="true" className="flex flex-wrap gap-1">
                {Array.from({ length: total }, (_, index) => (
                  <Heart key={index} isFilled={index < doneTurns.length} className="h-4 w-4" />
                ))}
              </span>
            </div>
          )}

          <div className="flex min-h-[250px] flex-col rounded-xl bg-neutral-50 p-4 sm:min-h-[210px]">
            <div
              aria-live="polite"
              aria-busy={isAnimating}
              className="flex flex-1 items-center justify-center"
            >
              {renderCard()}
            </div>
            {!isFinished && currentKey && (
              <div className="mt-3 text-center">
                <button
                  type="button"
                  aria-pressed={isSaved}
                  onClick={() =>
                    updateDateList(
                      isSaved
                        ? dateList.filter((key) => key !== currentKey)
                        : [...dateList, currentKey]
                    )
                  }
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-600 hover:text-primary-700"
                >
                  <Heart isFilled={isSaved} className="h-4 w-4" />
                  {isSaved ? t('savedButton') : t('saveButton')}
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">{renderButtons()}</div>

          {isReshuffled && (
            <p
              role="status"
              dir="auto"
              className="rounded-lg border border-primary-100 bg-primary-50 px-4 py-3 text-sm text-primary-700"
            >
              {t('reshuffled')}
            </p>
          )}

          {!isFinished && (
            <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 text-sm">
              <p dir="auto" className="min-w-[12rem] flex-1 text-neutral-500">
                {t('comfortNote', { count: MAX_SKIPS })}
              </p>
              {(turns.length > 0 || current) && (
                <button
                  type="button"
                  onClick={handleEnd}
                  className="text-neutral-600 underline underline-offset-2 hover:text-primary-600"
                >
                  {t('endButton')}
                </button>
              )}
            </div>
          )}
        </div>

        <div className="min-w-0 space-y-5 lg:col-span-2">
          <fieldset className="min-w-0 space-y-2">
            <legend className="block text-sm font-medium text-neutral-700">{t('namesLabel')}</legend>
            <div className="grid grid-cols-2 gap-3">
              {([0, 1] as const).map((value) => {
                const label = t(value === 0 ? 'defaultNames.first' : 'defaultNames.second');
                return (
                  <input
                    key={value}
                    type="text"
                    dir="auto"
                    value={names[value]}
                    maxLength={NAME_MAX_LENGTH}
                    autoComplete="off"
                    aria-label={label}
                    placeholder={label}
                    onChange={(event) => handleNameChange(value, event.target.value)}
                    className="input-field min-w-0"
                  />
                );
              })}
            </div>
          </fieldset>

          <div className="space-y-1">
            <OptionToggle
              label={t('roundsLabel')}
              value={String(rounds)}
              options={ROUND_OPTIONS.map((value) => ({ value: String(value), label: String(value) }))}
              onChange={(value) => setRounds(value === '10' ? 10 : 5)}
            />
            <p dir="auto" className="text-sm text-neutral-500">
              {t('roundsHint')}
            </p>
          </div>

          <DateList
            items={dateList.flatMap((key) => {
              const text = dareText(dares, key);
              return text ? [{ key, text }] : [];
            })}
            onRemove={(key) => updateDateList(dateList.filter((item) => item !== key))}
          />
        </div>
      </div>
    </div>
  );
}
