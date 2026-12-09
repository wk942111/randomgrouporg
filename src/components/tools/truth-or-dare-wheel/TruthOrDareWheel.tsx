'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NameListInput } from '../shared/NameListInput';
import { OptionToggle } from '../shared/OptionToggle';
import {
  MAX_OPTIONS,
  PALETTE,
  buildSlices,
  landingRotation,
  parseOptions,
  pickSlice,
  type WheelOption,
} from '../spin-the-wheel/wheelUtils';
import { randomInt } from '@/utils/random';
import { DareWheelFace } from './DareWheelFace';
import {
  EXTRAS,
  OCCASIONS,
  OUTCOME_COLOR,
  PAIRS,
  buildOutcomes,
  buildTypeSlices,
  drawPrompt,
  parsePrompts,
  playerCandidates,
  type DeckType,
  type Extra,
  type Occasion,
  type OccasionFilter,
  type Outcome,
} from './wheelGame';

const STORAGE_KEY = 'truthOrDareWheel.custom';
const SPIN_DURATION_MS = 3200;
const SPIN_TURNS = 4;
const HISTORY_SIZE = 30;
const MIN_PLAYERS = 2;

/** 决定轮到谁：转盘抽人，或按名单顺序 */
type TurnOrder = 'spin' | 'list';

interface Turn {
  id: number;
  player: string | null;
  /** 指针停在的扇区 */
  outcome: Outcome;
  /** 题目所属题库；停在“任选”且还没选、或“免做”时为 null */
  deck: DeckType | null;
  prompt: string;
}

interface CustomPrompts {
  truths: string;
  dares: string;
  onlyMine: boolean;
}

type UsedPrompts = Record<DeckType, string[]>;

const EMPTY_CUSTOM: CustomPrompts = { truths: '', dares: '', onlyMine: false };
const EMPTY_USED: UsedPrompts = { truth: [], dare: [], all: [] };

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function readCustom(): CustomPrompts {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null');
    if (!saved || typeof saved !== 'object') return EMPTY_CUSTOM;
    const { truths, dares, onlyMine } = saved as Partial<Record<keyof CustomPrompts, unknown>>;
    return {
      truths: typeof truths === 'string' ? truths : '',
      dares: typeof dares === 'string' ? dares : '',
      onlyMine: onlyMine === true,
    };
  } catch {
    return EMPTY_CUSTOM;
  }
}

/** 保存用户自己的题目；两个框都清空时删除记录 */
function writeCustom(custom: CustomPrompts): void {
  try {
    if (custom.truths.trim() || custom.dares.trim()) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(custom));
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // 存储不可用时忽略
  }
}

export function TruthOrDareWheel() {
  const t = useTranslations('tools.truthOrDareWheel.ui');
  const truths = t.raw('truths') as Record<Occasion, string[]>;
  const dares = t.raw('dares') as Record<Occasion, string[]>;
  const together = t.raw('together') as string[];

  const [occasion, setOccasion] = useState<OccasionFilter>('mix');
  const [extras, setExtras] = useState<Extra[]>([]);
  const [custom, setCustom] = useState<CustomPrompts>(EMPTY_CUSTOM);
  const [playersText, setPlayersText] = useState('');
  const [order, setOrder] = useState<TurnOrder>('spin');
  const [fair, setFair] = useState(true);

  // 盘面上的玩家；null 表示显示题型转盘。只在开始转动或修改名单时更换，保证停下后指针与结果一致
  const [wheelPlayers, setWheelPlayers] = useState<WheelOption[] | null>(null);
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);

  /** 第一步已经抽中、等待转题型的玩家 */
  const [picked, setPicked] = useState<string | null>(null);
  /** 本轮已经玩过的玩家（转盘抽人时用） */
  const [played, setPlayed] = useState<string[]>([]);
  /** 按名单顺序时，下一位玩家的位置 */
  const [listPos, setListPos] = useState(0);

  const [result, setResult] = useState<Turn | null>(null);
  const [history, setHistory] = useState<Turn[]>([]);
  const [used, setUsed] = useState<UsedPrompts>(EMPTY_USED);
  const [isReshuffled, setIsReshuffled] = useState(false);

  const timerRef = useRef<number>();
  const turnIdRef = useRef(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const spinButtonRef = useRef<HTMLButtonElement>(null);
  const focusAfterSpinRef = useRef<HTMLElement | null>(null);

  // 挂载后再读取本地保存的题目，避免水合不一致
  useEffect(() => {
    setCustom(readCustom());
    return () => window.clearTimeout(timerRef.current);
  }, []);

  // 转动时按钮被禁用会丢失键盘焦点，结束后还回去
  useEffect(() => {
    if (isSpinning) return;
    const target = focusAfterSpinRef.current;
    focusAfterSpinRef.current = null;
    if (target && (document.activeElement === document.body || document.activeElement === null)) {
      target.focus({ preventScroll: true });
    }
  }, [isSpinning]);

  // 同名合并为一位玩家，每人一格
  const players = useMemo(
    () => parseOptions(playersText).options.map((option) => ({ ...option, weight: 1 })),
    [playersText]
  );
  const hasPlayers = players.length >= MIN_PLAYERS;
  const isPlayerStep = hasPlayers && order === 'spin' && picked === null;
  const upcoming = !hasPlayers ? null : order === 'list' ? players[listPos % players.length].label : picked;

  const outcomes = useMemo(() => buildOutcomes(extras), [extras]);
  const slices = useMemo(
    () =>
      wheelPlayers
        ? buildSlices(wheelPlayers)
        : buildTypeSlices(outcomes, (outcome) => t(`segments.${outcome}`)),
    [wheelPlayers, outcomes, t]
  );

  const customPrompts = useMemo(
    () => ({ truth: parsePrompts(custom.truths), dare: parsePrompts(custom.dares) }),
    [custom.truths, custom.dares]
  );

  const poolOf = (deck: DeckType): string[] => {
    if (deck === 'all') return together;
    const mine = customPrompts[deck];
    if (custom.onlyMine && mine.length > 0) return mine;
    const source = deck === 'truth' ? truths : dares;
    const builtIn = occasion === 'mix' ? OCCASIONS.flatMap((id) => source[id]) : source[occasion];
    return Array.from(new Set([...mine, ...builtIn]));
  };

  const countLeft = (deck: DeckType) =>
    poolOf(deck).filter((prompt) => !used[deck].includes(prompt)).length;

  const draw = (deck: DeckType): string => {
    const drawn = drawPrompt(poolOf(deck), used[deck]);
    setUsed({ ...used, [deck]: drawn.used });
    setIsReshuffled(drawn.reshuffled);
    return drawn.prompt;
  };

  /** 把一次结果写入记录；同一回合换题时替换原来那条 */
  const record = (turn: Turn) => {
    setResult(turn);
    setHistory((current) =>
      [turn, ...current.filter((entry) => entry.id !== turn.id)].slice(0, HISTORY_SIZE)
    );
  };

  const finishPlayer = (name: string, restarted: boolean) => {
    setPicked(name);
    setPlayed((current) => [...(restarted ? [] : current.filter((label) => label !== name)), name]);
  };

  const finishType = (outcome: Outcome) => {
    turnIdRef.current += 1;
    const turn: Turn = { id: turnIdRef.current, player: upcoming, outcome, deck: null, prompt: '' };
    if (outcome === 'choice') {
      setResult(turn);
    } else if (outcome === 'pass') {
      record(turn);
    } else {
      record({ ...turn, deck: outcome, prompt: draw(outcome) });
    }
    setPicked(null);
    if (order === 'list' && hasPlayers) setListPos((listPos + 1) % players.length);
  };

  const spinTo = (finalRotation: number, finish: () => void) => {
    setResult(null);
    setIsReshuffled(false);

    const stop = () => {
      setIsSpinning(false);
      // 关闭过渡后把角度归一到 0–360，视觉上没有变化
      setRotation(finalRotation);
      finish();
    };

    if (prefersReducedMotion()) {
      stop();
      return;
    }

    const focused = document.activeElement;
    focusAfterSpinRef.current =
      focused instanceof HTMLElement && panelRef.current?.contains(focused) ? focused : null;
    setIsSpinning(true);
    setRotation(rotation + SPIN_TURNS * 360 + ((((finalRotation - rotation) % 360) + 360) % 360));
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(stop, SPIN_DURATION_MS + 50);
  };

  const handleSpin = () => {
    if (isSpinning) return;
    // 先决定结果，再计算转盘要停的角度
    if (isPlayerStep) {
      const candidates = playerCandidates(players, played, fair);
      const restarted = candidates.every((player) => played.includes(player.label));
      const slice = pickSlice(buildSlices(candidates));
      setWheelPlayers(candidates);
      spinTo(landingRotation(slice), () => finishPlayer(slice.label, restarted));
      return;
    }
    const typeSlices = buildTypeSlices(outcomes, () => '');
    const index = randomInt(outcomes.length);
    setWheelPlayers(null);
    spinTo(landingRotation(typeSlices[index]), () => finishType(outcomes[index]));
  };

  /** 停在“任选”后由玩家决定 */
  const handleChoose = (deck: 'truth' | 'dare') => {
    if (!result) return;
    record({ ...result, deck, prompt: draw(deck) });
    // 选择按钮随即消失，把焦点移到主按钮
    spinButtonRef.current?.focus({ preventScroll: true });
  };

  /** 换一题：不重新转，题型不变 */
  const handleNewPrompt = () => {
    if (!result?.deck || isSpinning) return;
    record({ ...result, prompt: draw(result.deck) });
  };

  /** 名单或轮流方式变化后，重新决定显示哪个转盘，并回到这一回合的第一步 */
  const restartTurn = (nextPlayers: WheelOption[], nextOrder: TurnOrder, nextPlayed: string[]) => {
    setPicked(null);
    setResult(null);
    setPlayed(nextPlayed);
    setWheelPlayers(
      nextPlayers.length >= MIN_PLAYERS && nextOrder === 'spin'
        ? playerCandidates(nextPlayers, nextPlayed, fair)
        : null
    );
  };

  const handlePlayersChange = (next: string) => {
    setPlayersText(next);
    const nextPlayers = parseOptions(next).options.map((option) => ({ ...option, weight: 1 }));
    const labels = new Set(nextPlayers.map((player) => player.label));
    restartTurn(nextPlayers, order, played.filter((label) => labels.has(label)));
  };

  const handleOrderChange = (next: TurnOrder) => {
    if (next === order) return;
    setOrder(next);
    restartTurn(players, next, played);
  };

  /** 玩家暂时不在：按顺序时轮到下一位，转盘抽人时回到第一步重新抽 */
  const handleSkipPlayer = () => {
    if (order === 'list') setListPos((listPos + 1) % players.length);
    else restartTurn(players, order, played);
    spinButtonRef.current?.focus({ preventScroll: true });
  };

  const handleExtraToggle = (extra: Extra, checked: boolean) => {
    setExtras(EXTRAS.filter((id) => (id === extra ? checked : extras.includes(id))));
    // 题型盘面变了，原来的结果不再与指针对应
    if (!wheelPlayers) setResult(null);
  };

  const updateCustom = (change: Partial<CustomPrompts>) => {
    const next = { ...custom, ...change };
    setCustom(next);
    writeCustom(next);
  };

  const handleReset = () => {
    turnIdRef.current = 0;
    setHistory([]);
    setUsed(EMPTY_USED);
    setIsReshuffled(false);
    setListPos(0);
    setRotation(0);
    restartTurn(players, order, []);
    spinButtonRef.current?.focus({ preventScroll: true });
  };

  const heading = isPlayerStep
    ? t('stepPlayer')
    : upcoming === null
      ? t('heading')
      : order === 'list'
        ? t('nextUp', { name: upcoming })
        : t('stepType', { name: upcoming });
  const spinLabel = isSpinning ? t('spinning') : isPlayerStep ? t('spinPlayerButton') : t('spinButton');
  const turnLabel = (turn: Turn) => t(`segments.${turn.deck ?? turn.outcome}`);
  const badgeClass = (turn: Turn) => PALETTE[OUTCOME_COLOR[turn.deck ?? turn.outcome]].banner;

  const renderResult = () => {
    if (isSpinning) return <p className="text-xl text-neutral-500">{t('spinning')}</p>;

    if (result) {
      return (
        <div key={`${result.id}-${result.prompt}`} className="w-full min-w-0 space-y-3">
          {result.player !== null && (
            <p dir="auto" className="text-base font-medium text-neutral-700 break-words">
              {t('turnOf', { name: result.player })}
            </p>
          )}
          <p
            className={`inline-block max-w-full rounded-full px-4 py-1 text-sm font-bold transition-none ${badgeClass(result)}`}
          >
            {turnLabel(result)}
          </p>
          <p
            dir="auto"
            className="max-h-60 overflow-y-auto text-xl sm:text-2xl font-semibold text-neutral-900 break-words"
          >
            {result.deck ? result.prompt : result.outcome === 'choice' ? t('choiceText') : t('passText')}
          </p>
          {result.outcome === 'choice' && !result.deck && (
            <div className="flex flex-wrap justify-center gap-3 pt-1">
              {(['truth', 'dare'] as const).map((deck) => (
                <button
                  key={deck}
                  type="button"
                  onClick={() => handleChoose(deck)}
                  className={`btn font-semibold ${PALETTE[OUTCOME_COLOR[deck]].banner}`}
                >
                  {t(`segments.${deck}`)}
                </button>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (picked !== null) {
      return (
        <div className="w-full min-w-0 space-y-2">
          <p dir="auto" className="text-2xl sm:text-3xl font-bold text-neutral-900 break-words">
            {t('playerPicked', { name: picked })}
          </p>
          <p className="text-neutral-600">{t('playerPickedHint')}</p>
        </div>
      );
    }

    return <p className="px-2 text-neutral-500">{isPlayerStep ? t('emptyPlayers') : t('empty')}</p>;
  };

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div ref={panelRef} className="flex flex-col lg:flex-row gap-6 lg:gap-8">
        {/* 转盘：整个盘面都可点击 */}
        <div className="lg:w-1/2 min-w-0 flex items-start justify-center">
          <button
            type="button"
            onClick={handleSpin}
            disabled={isSpinning}
            aria-label={spinLabel}
            className="relative block aspect-square w-full max-w-[300px] sm:max-w-[400px] rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-300 disabled:cursor-wait"
          >
            {/* 裁掉旋转时超出圆形的方角，避免手机上出现横向滚动 */}
            <span className="absolute inset-0 block overflow-hidden rounded-full shadow-md">
              <span
                className="block h-full w-full"
                style={{
                  transform: `rotate(${rotation}deg)`,
                  transition: isSpinning
                    ? `transform ${SPIN_DURATION_MS}ms cubic-bezier(0.15, 0.65, 0.1, 1)`
                    : 'none',
                  willChange: isSpinning ? 'transform' : undefined,
                }}
              >
                <DareWheelFace slices={slices} />
              </span>
            </span>
            <span className="absolute left-1/2 top-1/2 h-[15%] w-[15%] -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-neutral-800 bg-white shadow" />
            {/* 右侧指针，停下时扇区文字正好水平 */}
            <svg
              viewBox="0 0 34 30"
              className="absolute -right-[2.5%] top-1/2 w-[10%] -translate-y-1/2 drop-shadow"
              aria-hidden="true"
            >
              <path
                d="M31 3 V27 L3 15 Z"
                className="fill-neutral-900 stroke-white"
                strokeWidth={2.5}
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        {/* 主按钮在结果上方，题目长短不会让按钮移动 */}
        <div className="lg:w-1/2 min-w-0 space-y-4">
          <div className="flex min-h-[40px] flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <h2 dir="auto" className="min-w-0 text-lg font-medium text-neutral-900 break-words">
              {heading}
            </h2>
            {upcoming !== null && (
              <button
                type="button"
                onClick={handleSkipPlayer}
                disabled={isSpinning}
                className="text-sm text-primary-600 underline underline-offset-2 hover:text-primary-700 disabled:opacity-60"
              >
                {t('skipPlayer')}
              </button>
            )}
          </div>

          <button
            ref={spinButtonRef}
            type="button"
            onClick={handleSpin}
            disabled={isSpinning}
            className="btn btn-primary w-full text-lg disabled:opacity-70 disabled:cursor-wait"
          >
            {spinLabel}
          </button>

          <div
            className="flex min-h-[230px] items-center justify-center rounded-xl bg-neutral-50 p-4 text-center"
            aria-live="polite"
            aria-atomic="true"
            aria-busy={isSpinning}
          >
            {renderResult()}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleNewPrompt}
              disabled={isSpinning || !result?.deck}
              className="btn btn-secondary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {t('newPromptButton')}
            </button>
            <button
              type="button"
              onClick={handleReset}
              disabled={isSpinning || (history.length === 0 && !result && played.length === 0)}
              className="btn btn-secondary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {t('resetButton')}
            </button>
          </div>

          <div className="text-sm text-neutral-600">
            <p>{t('remaining', { truths: countLeft('truth'), dares: countLeft('dare') })}</p>
            <p role="status">{isReshuffled && t('reshuffled')}</p>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-8 border-t border-neutral-100 pt-6 lg:grid-cols-2">
        {/* 设置：转动时整体锁定 */}
        <fieldset disabled={isSpinning} className="min-w-0 space-y-6">
          <OptionToggle<OccasionFilter>
            label={t('occasionLabel')}
            value={occasion}
            onChange={setOccasion}
            options={(['mix', ...OCCASIONS] as const).map((value) => ({
              value,
              label: t(`occasions.${value}`),
            }))}
          />

          <fieldset className="space-y-3">
            <legend className="block text-sm font-medium text-neutral-700">{t('extrasLabel')}</legend>
            {EXTRAS.map((extra) => (
              <label key={extra} className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={extras.includes(extra)}
                  onChange={(event) => handleExtraToggle(extra, event.target.checked)}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-primary-600"
                />
                <span className="min-w-0 text-sm text-neutral-600">
                  <span className="font-medium text-neutral-800">{t(`segments.${extra}`)}</span>
                  {' – '}
                  {t(`extraHints.${extra}`)}
                </span>
              </label>
            ))}
            <p className="text-sm text-neutral-500">
              {t('odds', { truths: PAIRS, dares: PAIRS, extras: extras.length })}
            </p>
          </fieldset>

          <details className="rounded-lg border border-neutral-200">
            <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-neutral-700 hover:text-neutral-900">
              {t('playersToggle')}
              {players.length > 0 && (
                <span className="ms-2 font-normal text-neutral-500">
                  ({t('playerCount', { count: players.length })})
                </span>
              )}
            </summary>
            <div className="space-y-4 border-t border-neutral-200 px-4 py-4">
              <NameListInput
                label={t('playersLabel')}
                value={playersText}
                onChange={handlePlayersChange}
                placeholder={t('playersPlaceholder')}
                countLabel={t('playerCount', { count: players.length })}
                minHeightClass="min-h-[140px]"
              />
              {players.length === 1 && (
                <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
                  {t('playersMin')}
                </p>
              )}
              <OptionToggle<TurnOrder>
                label={t('orderLabel')}
                value={order}
                onChange={handleOrderChange}
                options={[
                  { value: 'spin', label: t('orderSpin') },
                  { value: 'list', label: t('orderList') },
                ]}
              />
              {order === 'spin' && (
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={fair}
                    onChange={(event) => setFair(event.target.checked)}
                    className="mt-0.5 h-5 w-5 shrink-0 accent-primary-600"
                  />
                  <span className="text-sm text-neutral-700">{t('fairLabel')}</span>
                </label>
              )}
              <p dir="auto" className="text-sm text-neutral-500">
                {t('playersHint', { max: MAX_OPTIONS })}
              </p>
            </div>
          </details>

          <details className="rounded-lg border border-neutral-200">
            <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-neutral-700 hover:text-neutral-900">
              {t('customToggle')}
              {customPrompts.truth.length + customPrompts.dare.length > 0 && (
                <span className="ms-2 font-normal text-neutral-500">
                  ({t('customCount', { count: customPrompts.truth.length + customPrompts.dare.length })})
                </span>
              )}
            </summary>
            <div className="space-y-4 border-t border-neutral-200 px-4 py-4">
              <NameListInput
                label={t('customTruthsLabel')}
                value={custom.truths}
                onChange={(next) => updateCustom({ truths: next })}
                placeholder={t('customPlaceholder')}
                countLabel={t('customCount', { count: customPrompts.truth.length })}
                minHeightClass="min-h-[120px]"
              />
              <NameListInput
                label={t('customDaresLabel')}
                value={custom.dares}
                onChange={(next) => updateCustom({ dares: next })}
                placeholder={t('customPlaceholder')}
                countLabel={t('customCount', { count: customPrompts.dare.length })}
                minHeightClass="min-h-[120px]"
              />
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={custom.onlyMine}
                  onChange={(event) => updateCustom({ onlyMine: event.target.checked })}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-primary-600"
                />
                <span className="min-w-0 text-sm text-neutral-500">
                  <span className="font-medium text-neutral-700">{t('customOnly')}</span>
                  <br />
                  {t('customOnlyHint')}
                </span>
              </label>
              <p className="text-sm text-neutral-500">{t('customHint')}</p>
            </div>
          </details>
        </fieldset>

        {/* 记录 */}
        <div className="min-w-0 space-y-2">
          <h3 className="text-base font-medium text-neutral-900">{t('historyTitle')}</h3>
          {history.length > 0 ? (
            <ol className="max-h-96 divide-y divide-neutral-100 overflow-y-auto rounded-lg border border-neutral-100">
              {history.map((entry) => (
                <li key={entry.id} className="space-y-1 px-3 py-2 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${badgeClass(entry)}`}>
                      {turnLabel(entry)}
                    </span>
                    {entry.player !== null && (
                      <span dir="auto" className="min-w-0 break-words font-medium text-neutral-800">
                        {entry.player}
                      </span>
                    )}
                  </div>
                  {entry.deck && (
                    <p dir="auto" className="break-words text-neutral-600">
                      {entry.prompt}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-neutral-500">{t('historyEmpty', { max: HISTORY_SIZE })}</p>
          )}
          <p className="pt-2 text-sm text-neutral-500">{t('safetyNote')}</p>
        </div>
      </div>
    </div>
  );
}
