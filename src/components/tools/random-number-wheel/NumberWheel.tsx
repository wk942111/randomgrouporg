'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '../shared/OptionToggle';
import { useFullscreen } from '../spin-the-wheel/useFullscreen';
import { PALETTE, buildSlices, landingRotation, pickSlice, type WheelSlice } from '../spin-the-wheel/wheelUtils';
import { copyText } from '@/utils/download';
import { NumberWheelFace } from './NumberWheelFace';
import {
  MAX_NUMBERS,
  MIN_NUMBERS,
  NUMBER_LIMIT,
  STEPS,
  buildRange,
  toWheelOptions,
  type Step,
} from './numberWheelUtils';

const STORAGE_KEY = 'numberWheel.settings';
const QUICK_RANGES = [
  [1, 6],
  [1, 10],
  [1, 20],
  [1, 50],
  [1, 100],
] as const;

const SPEEDS = ['short', 'normal', 'long', 'skip'] as const;
type Speed = (typeof SPEEDS)[number];

/** 各速度的动画时长与圈数；时长为 0 表示不播放动画 */
const SPIN_SETTINGS: Record<Speed, { duration: number; turns: number }> = {
  short: { duration: 2000, turns: 3 },
  normal: { duration: 4000, turns: 5 },
  long: { duration: 8000, turns: 9 },
  skip: { duration: 0, turns: 0 },
};

interface Settings {
  min: string;
  max: string;
  step: Step;
  exclude: string;
  removeDrawn: boolean;
  speed: Speed;
}

const DEFAULT_SETTINGS: Settings = {
  min: '1',
  max: '10',
  step: 1,
  exclude: '',
  removeDrawn: false,
  speed: 'normal',
};

interface SpinResult {
  /** 第几次转动，清空历史后重新计数 */
  id: number;
  label: string;
  color: number;
}

type CopyStatus = 'idle' | 'copied' | 'failed';

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/** 读取本地保存的设置，缺失或无效的项使用默认值 */
function readSettings(): Settings {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null');
    if (typeof saved !== 'object' || saved === null) return DEFAULT_SETTINGS;
    const { min, max, step, exclude, removeDrawn, speed } = saved as Record<keyof Settings, unknown>;
    const settings: Settings = {
      min: typeof min === 'string' ? min : DEFAULT_SETTINGS.min,
      max: typeof max === 'string' ? max : DEFAULT_SETTINGS.max,
      step: STEPS.find((value) => value === step) ?? DEFAULT_SETTINGS.step,
      exclude: typeof exclude === 'string' ? exclude : DEFAULT_SETTINGS.exclude,
      removeDrawn: removeDrawn === true,
      speed: SPEEDS.find((value) => value === speed) ?? DEFAULT_SETTINGS.speed,
    };
    return buildRange(settings.min, settings.max, settings.step, settings.exclude).error
      ? DEFAULT_SETTINGS
      : settings;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/** 中央圆盘里的结果字号（viewBox 为 0 0 40 40） */
function hubFontSize(length: number): number {
  return length <= 2 ? 22 : Math.floor(56 / (length + 0.5));
}

export function NumberWheel() {
  const t = useTranslations('tools.numberWheel.ui');
  const fieldId = useId();

  // 首次渲染用默认设置，挂载后再换成本地保存的设置，避免水合不一致
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);
  const [drawn, setDrawn] = useState<string[]>([]);
  // 刚抽中并已移除的数字：先以灰色留在盘面上让指针有所指，下次转动时才消失
  const [lingering, setLingering] = useState<string | null>(null);
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState<SpinResult | null>(null);
  const [history, setHistory] = useState<SpinResult[]>([]);
  const [copyStatus, setCopyStatus] = useState<CopyStatus>('idle');

  const panelRef = useRef<HTMLDivElement>(null);
  const historyRef = useRef<HTMLOListElement>(null);
  const spinTimerRef = useRef<number>();
  const copyTimerRef = useRef<number>();
  const spinCountRef = useRef(0);
  const focusAfterSpinRef = useRef<HTMLElement | null>(null);

  const { isFullscreen, isPseudo, toggle: toggleFullscreen } = useFullscreen(panelRef);

  const { min, max, step, exclude, removeDrawn, speed } = settings;
  const range = useMemo(() => buildRange(min, max, step, exclude), [min, max, step, exclude]);
  const options = useMemo(() => toWheelOptions(range.numbers), [range]);
  const activeOptions = useMemo(
    () => options.filter((option) => !drawn.includes(option.label)),
    [options, drawn]
  );
  const shownSlices = useMemo(
    () => buildSlices(options.filter((option) => !drawn.includes(option.label) || option.label === lingering)),
    [options, drawn, lingering]
  );

  const isAllDrawn = range.error === null && activeOptions.length === 0;
  const canSpin = activeOptions.length > 0;
  const hasDrawn = activeOptions.length < options.length;

  useEffect(() => {
    setSettings(readSettings());
    setIsLoaded(true);
    return () => {
      window.clearTimeout(spinTimerRef.current);
      window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  // 只保存有效的设置，输入到一半的范围不写入
  useEffect(() => {
    if (!isLoaded || range.error) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // 存储不可用时忽略
    }
  }, [isLoaded, range.error, settings]);

  // 转动时按钮被禁用会丢失键盘焦点，结束后还回去
  useEffect(() => {
    if (isSpinning) return;
    const target = focusAfterSpinRef.current;
    focusAfterSpinRef.current = null;
    if (target && (document.activeElement === document.body || document.activeElement === null)) {
      target.focus({ preventScroll: true });
    }
  }, [isSpinning]);

  // 历史按抽取顺序排列，新号码在末尾，列表滚动到最后
  useEffect(() => {
    if (historyRef.current) historyRef.current.scrollTop = historyRef.current.scrollHeight;
  }, [history, isFullscreen]);

  /** 盘面内容变化后，指针不再对应上一次的结果 */
  const clearResult = () => {
    setLingering(null);
    setResult(null);
  };

  const changeNumbers = (next: Partial<Pick<Settings, 'min' | 'max' | 'step' | 'exclude'>>) => {
    if (isSpinning) return;
    setSettings((current) => ({ ...current, ...next }));
    clearResult();
  };

  /** 快捷范围：间隔恢复为 1，并放回已抽中的数字 */
  const applyQuickRange = (from: number, to: number) => {
    changeNumbers({ min: String(from), max: String(to), step: 1 });
    setDrawn([]);
  };

  const handleRestore = () => {
    if (drawn.length === 0) return;
    setDrawn([]);
    clearResult();
  };

  const handleRemoveToggle = (checked: boolean) => {
    setSettings((current) => ({ ...current, removeDrawn: checked }));
    if (!checked) handleRestore();
  };

  const finishSpin = (slice: WheelSlice, finalRotation: number) => {
    setIsSpinning(false);
    // 关闭过渡后把角度归一到 0–360，视觉上没有变化
    setRotation(finalRotation);
    spinCountRef.current += 1;
    const entry = { id: spinCountRef.current, label: slice.label, color: slice.color };
    setResult(entry);
    setHistory((current) => [...current, entry]);
    setCopyStatus('idle');
    if (removeDrawn) {
      setDrawn((current) => [...current, slice.label]);
      setLingering(slice.label);
    }
  };

  const handleSpin = () => {
    if (isSpinning || !canSpin) return;
    // 先用安全随机数决定结果，再计算转盘要停的角度
    const slice = pickSlice(buildSlices(activeOptions));
    const finalRotation = landingRotation(slice);
    const { duration, turns } = SPIN_SETTINGS[speed];
    setLingering(null);

    if (duration === 0 || prefersReducedMotion()) {
      finishSpin(slice, finalRotation);
      return;
    }

    const focused = document.activeElement;
    focusAfterSpinRef.current =
      focused instanceof HTMLElement && panelRef.current?.contains(focused) ? focused : null;
    setResult(null);
    setIsSpinning(true);
    setRotation(rotation + turns * 360 + ((((finalRotation - rotation) % 360) + 360) % 360));
    spinTimerRef.current = window.setTimeout(() => finishSpin(slice, finalRotation), duration + 50);
  };

  const handleCopy = async () => {
    window.clearTimeout(copyTimerRef.current);
    const isCopied = await copyText(history.map((entry) => entry.label).join(', '));
    setCopyStatus(isCopied ? 'copied' : 'failed');
    if (isCopied) copyTimerRef.current = window.setTimeout(() => setCopyStatus('idle'), 2000);
  };

  const handleClearHistory = () => {
    setHistory([]);
    setCopyStatus('idle');
    spinCountRef.current = 0;
  };

  const rangeMessage =
    range.error === 'invalid'
      ? t('errorInvalid', { limit: NUMBER_LIMIT })
      : range.error === 'order'
        ? t('errorOrder')
        : range.error === 'tooMany'
          ? t('errorTooMany', { max: MAX_NUMBERS, count: range.count })
          : range.error === 'tooFew'
            ? t('errorTooFew', { min: MIN_NUMBERS })
            : null;

  const linkClass =
    'text-sm text-primary-600 hover:text-primary-700 underline underline-offset-2 disabled:opacity-60';

  const panelClass = isPseudo
    ? 'fixed inset-0 z-[100] overflow-auto p-4 sm:p-6'
    : isFullscreen
      ? 'h-full w-full overflow-auto p-4 sm:p-6'
      : '';

  const historySection = (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h3 className="text-sm font-medium text-neutral-700">
          {t('historyTitle')}
          {history.length > 0 && <span className="font-normal text-neutral-500"> ({history.length})</span>}
        </h3>
        {history.length > 0 && (
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            <button type="button" onClick={handleCopy} className={linkClass}>
              {copyStatus === 'copied' ? t('copied') : t('copyHistory')}
            </button>
            <button
              type="button"
              onClick={handleClearHistory}
              disabled={isSpinning}
              className="text-sm text-neutral-500 hover:text-red-600 underline underline-offset-2 disabled:opacity-60"
            >
              {t('clearHistory')}
            </button>
          </div>
        )}
      </div>
      {copyStatus === 'failed' && (
        <p role="status" className="text-sm text-red-700">
          {t('copyFailed')}
        </p>
      )}
      {history.length > 0 ? (
        <ol
          ref={historyRef}
          tabIndex={0}
          aria-label={t('historyTitle')}
          className="flex max-h-40 flex-wrap gap-2 overflow-y-auto rounded-lg border border-neutral-100 bg-neutral-50 p-3"
        >
          {history.map((entry, index) => (
            <li
              key={entry.id}
              dir="ltr"
              className={`min-w-[2.5rem] rounded-md px-2 py-1 text-center font-semibold tabular-nums ${
                index === history.length - 1
                  ? PALETTE[entry.color].banner
                  : 'border border-neutral-200 bg-white text-neutral-800'
              }`}
            >
              {entry.label}
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-sm text-neutral-500">{t('historyEmpty')}</p>
      )}
    </section>
  );

  return (
    <div className="card p-4 sm:p-6 bg-white" style={isPseudo ? { transform: 'none' } : undefined}>
      <div ref={panelRef} className={`bg-white flex flex-col gap-4 ${panelClass}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-medium text-neutral-900">{t('wheelTitle')}</h2>
          <button
            type="button"
            onClick={toggleFullscreen}
            disabled={isSpinning}
            className="btn btn-secondary text-sm py-2 px-4 disabled:opacity-60"
          >
            {isFullscreen ? t('exitFullscreenButton') : t('fullscreenButton')}
          </button>
        </div>

        {/* 手机上先显示转盘；桌面端按钮、结果和设置在左，转盘在右 */}
        <div
          className={
            isFullscreen
              ? 'm-auto flex w-full flex-col items-center gap-6 landscape:flex-row landscape:gap-10'
              : 'flex flex-col gap-6 lg:flex-row-reverse lg:gap-8'
          }
        >
          <div className={isFullscreen ? 'shrink-0' : 'min-w-0 lg:w-3/5'}>
            {/* 整个盘面都可点击 */}
            <button
              type="button"
              onClick={handleSpin}
              disabled={isSpinning || !canSpin}
              aria-label={t('wheelLabel')}
              className={`relative mx-auto block aspect-square rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-300 ${
                isFullscreen
                  ? 'w-[min(88vw,55vh)] landscape:w-[min(48vw,80vh)]'
                  : 'w-full max-w-[480px]'
              } ${isSpinning ? 'cursor-wait' : canSpin ? '' : 'cursor-not-allowed'}`}
            >
              {/* 裁掉旋转时超出圆形的方角，避免手机上出现横向滚动 */}
              <span className="absolute inset-0 block overflow-hidden rounded-full shadow-md">
                <span
                  className="block h-full w-full"
                  style={{
                    transform: `rotate(${rotation}deg)`,
                    transition: isSpinning
                      ? `transform ${SPIN_SETTINGS[speed].duration}ms cubic-bezier(0.15, 0.65, 0.1, 1)`
                      : 'none',
                    willChange: isSpinning ? 'transform' : undefined,
                  }}
                >
                  <NumberWheelFace
                    slices={shownSlices}
                    winnerLabel={result?.label ?? null}
                    isWinnerRemoved={lingering !== null}
                  />
                </span>
              </span>
              {/* 中央圆盘：停下后显示抽中的数字，扇区很窄时也能看清 */}
              <span
                className={`absolute left-1/2 top-1/2 flex h-[20%] w-[20%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-neutral-800 bg-white shadow ${
                  canSpin && !isSpinning ? 'text-primary-600' : 'text-neutral-300'
                }`}
              >
                {result ? (
                  <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
                    <text
                      x={20}
                      y={20}
                      textAnchor="middle"
                      dominantBaseline="central"
                      direction="ltr"
                      fontSize={hubFontSize(result.label.length)}
                      fontWeight={800}
                      className="fill-neutral-900"
                    >
                      {result.label}
                    </text>
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    className="h-3/5 w-3/5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M20 12a8 8 0 11-2.6-5.9M20 3v5h-5" />
                  </svg>
                )}
              </span>
              {/* 右侧指针，停下时数字正好水平 */}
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

          <div className={`w-full min-w-0 space-y-4 ${isFullscreen ? 'landscape:flex-1' : 'lg:w-2/5'}`}>
            <button
              type="button"
              onClick={handleSpin}
              disabled={isSpinning || !canSpin}
              className="btn btn-primary w-full text-lg disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSpinning ? t('spinning') : t('spinButton')}
            </button>

            <div
              className={`flex items-center justify-center rounded-xl p-4 text-center transition-none ${
                isFullscreen ? 'min-h-[180px] sm:min-h-[220px]' : 'min-h-[136px]'
              } ${result ? PALETTE[result.color].banner : 'bg-neutral-50'}`}
              aria-live="polite"
              aria-atomic="true"
              aria-busy={isSpinning}
            >
              {result ? (
                <div key={result.id} className="w-full min-w-0 transition-none">
                  <p className="mb-2 text-sm font-medium transition-none">{t('resultLabel', { spin: result.id })}</p>
                  <p
                    dir="ltr"
                    className={`text-center font-bold leading-none tabular-nums transition-none ${
                      isFullscreen ? 'text-8xl sm:text-9xl' : 'text-7xl'
                    }`}
                  >
                    {result.label}
                  </p>
                </div>
              ) : (
                <p className="px-2 text-neutral-600">
                  {isSpinning ? t('spinning') : (rangeMessage ?? (isAllDrawn ? t('allDrawn') : t('resultEmpty')))}
                </p>
              )}
            </div>

            <div className="flex min-h-[1.5rem] flex-wrap items-center justify-between gap-x-4 gap-y-1">
              {range.error === null && (
                <p className="text-sm text-neutral-700">
                  {isAllDrawn && result
                    ? t('allDrawn')
                    : removeDrawn || hasDrawn
                      ? t('remainingCount', { remaining: activeOptions.length, total: options.length })
                      : t('wheelCount', { count: options.length })}
                  {range.excludedCount > 0 && ` · ${t('excludedCount', { count: range.excludedCount })}`}
                </p>
              )}
              {hasDrawn && (
                <button type="button" onClick={handleRestore} disabled={isSpinning} className={linkClass}>
                  {t('restoreButton')}
                </button>
              )}
            </div>

            {isFullscreen && historySection}

            {/* 设置：转动时整体锁定，全屏时隐藏 */}
            <fieldset disabled={isSpinning} className={isFullscreen ? 'hidden' : 'min-w-0 space-y-5'}>
              <div className="space-y-2">
                <h3 className="text-sm font-medium text-neutral-700">{t('quickRangesLabel')}</h3>
                <div className="flex flex-wrap gap-2">
                  {QUICK_RANGES.map(([from, to]) => {
                    const isActive = min === String(from) && max === String(to) && step === 1;
                    return (
                      <button
                        key={to}
                        type="button"
                        dir="ltr"
                        aria-pressed={isActive}
                        onClick={() => {
                          if (!isActive) applyQuickRange(from, to);
                        }}
                        className={`rounded-full border px-3 py-2 text-sm disabled:opacity-60 ${
                          isActive
                            ? 'border-primary-600 bg-primary-50 font-medium text-primary-700'
                            : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300 hover:text-primary-700'
                        }`}
                      >
                        {from}–{to}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <div className="grid grid-cols-3 items-end gap-3">
                  {(['min', 'max'] as const).map((field) => (
                    <div key={field} className="min-w-0 space-y-2">
                      <label
                        htmlFor={`${fieldId}-${field}`}
                        className="block break-words text-sm font-medium text-neutral-700"
                      >
                        {t(field === 'min' ? 'minLabel' : 'maxLabel')}
                      </label>
                      <input
                        id={`${fieldId}-${field}`}
                        type="number"
                        min={-NUMBER_LIMIT}
                        max={NUMBER_LIMIT}
                        step={1}
                        value={settings[field]}
                        onChange={(event) => changeNumbers({ [field]: event.target.value })}
                        aria-invalid={range.error !== null}
                        aria-describedby={rangeMessage ? `${fieldId}-error` : undefined}
                        className="input-field min-w-0 px-3"
                      />
                    </div>
                  ))}
                  <div className="min-w-0 space-y-2">
                    <label
                      htmlFor={`${fieldId}-step`}
                      className="block break-words text-sm font-medium text-neutral-700"
                    >
                      {t('stepLabel')}
                    </label>
                    <select
                      id={`${fieldId}-step`}
                      value={step}
                      onChange={(event) => {
                        const next = STEPS.find((value) => String(value) === event.target.value);
                        if (next) changeNumbers({ step: next });
                      }}
                      className="input-field min-w-0 bg-white px-3"
                    >
                      {STEPS.map((value) => (
                        <option key={value} value={value}>
                          {value}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                {rangeMessage && (
                  <p
                    id={`${fieldId}-error`}
                    className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900"
                  >
                    {rangeMessage}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={removeDrawn}
                    onChange={(event) => handleRemoveToggle(event.target.checked)}
                    className="mt-0.5 h-5 w-5 shrink-0 accent-primary-600"
                  />
                  <span className="text-sm font-medium text-neutral-700">{t('removeLabel')}</span>
                </label>
                <p className="text-sm text-neutral-500 ps-8">{t('removeHint')}</p>
              </div>

              <details className="rounded-lg border border-neutral-200">
                <summary className="cursor-pointer select-none px-4 py-3 text-sm font-medium text-neutral-700 hover:text-neutral-900">
                  {t('moreSettings')}
                </summary>
                <div className="space-y-5 px-4 pb-4 pt-1">
                  <OptionToggle
                    label={t('speedLabel')}
                    value={speed}
                    options={SPEEDS.map((value) => ({ value, label: t(`speeds.${value}`) }))}
                    onChange={(value) => setSettings((current) => ({ ...current, speed: value }))}
                  />
                  <div className="space-y-2">
                    <label
                      htmlFor={`${fieldId}-exclude`}
                      className="block text-sm font-medium text-neutral-700"
                    >
                      {t('excludeLabel')}
                    </label>
                    <input
                      id={`${fieldId}-exclude`}
                      type="text"
                      dir="ltr"
                      autoComplete="off"
                      value={exclude}
                      onChange={(event) => changeNumbers({ exclude: event.target.value })}
                      placeholder="4, 13, 20-25"
                      className="input-field"
                    />
                    <p className="text-sm text-neutral-500">{t('excludeHint')}</p>
                  </div>
                </div>
              </details>
            </fieldset>
          </div>
        </div>

        {!isFullscreen && <div className="mt-2">{historySection}</div>}
      </div>
    </div>
  );
}
