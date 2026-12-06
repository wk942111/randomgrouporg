'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NameListInput } from '../shared/NameListInput';
import { NumberStepper } from '../shared/NumberStepper';
import { parseLines, randomInt, shuffle } from '@/utils/random';
import {
  buildSpinDelays,
  exitNativeFullscreen,
  getFullscreenElement,
  prefersReducedMotion,
  requestNativeFullscreen,
  subtractPicked,
} from './pickerUtils';

const LIST_STORAGE_KEY = 'namePicker.list';
const REMOVE_STORAGE_KEY = 'namePicker.removePicked';
const HISTORY_SIZE = 20;

interface HistoryEntry {
  id: number;
  names: string[];
}

export function NamePicker() {
  const t = useTranslations('tools.namePicker.ui');

  const [text, setText] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);
  const [count, setCount] = useState(1);
  const [removePicked, setRemovePicked] = useState(false);
  const [pickedNames, setPickedNames] = useState<string[]>([]);
  const [result, setResult] = useState<string[] | null>(null);
  const [preview, setPreview] = useState<string[] | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [isPseudoFullscreen, setIsPseudoFullscreen] = useState(false);

  const panelRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const historyIdRef = useRef(0);

  const names = parseLines(text);
  const remaining = removePicked ? subtractPicked(names, pickedNames) : names;
  const pool = remaining;
  const maxCount = Math.max(1, pool.length);
  const effectiveCount = Math.min(count, maxCount);
  const isSpinning = preview !== null;
  const shown = preview ?? result;
  const isFullscreen = isNativeFullscreen || isPseudoFullscreen;
  const isAllPicked = removePicked && names.length > 0 && remaining.length === 0;

  // 读取本地保存的名单和选项
  useEffect(() => {
    try {
      const savedList = window.localStorage.getItem(LIST_STORAGE_KEY);
      if (savedList !== null) setText(savedList);
      if (window.localStorage.getItem(REMOVE_STORAGE_KEY) === '1') setRemovePicked(true);
    } catch {
      // 存储不可用时忽略
    }
    setIsLoaded(true);
  }, []);

  // 名单变化时保存到本地
  useEffect(() => {
    if (!isLoaded) return;
    try {
      window.localStorage.setItem(LIST_STORAGE_KEY, text);
    } catch {
      // 存储不可用时忽略
    }
  }, [text, isLoaded]);

  const stopTimer = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
  };

  useEffect(() => stopTimer, []);

  const finish = (picked: string[]) => {
    stopTimer();
    setPreview(null);
    setResult(picked);
    if (removePicked) setPickedNames((current) => [...current, ...picked]);
    historyIdRef.current += 1;
    const entry = { id: historyIdRef.current, names: picked };
    setHistory((current) => [entry, ...current].slice(0, HISTORY_SIZE));
  };

  const handlePick = () => {
    if (isSpinning) return;
    if (names.length === 0) {
      setError(t('errorEmpty'));
      return;
    }
    setError(null);
    if (pool.length === 0) return;

    // 不重复：洗牌后取前 n 个
    const picked = shuffle(pool).slice(0, effectiveCount);
    if (prefersReducedMotion() || pool.length === 1) {
      finish(picked);
      return;
    }

    // 老虎机式滚动：间隔逐渐变长，最后停在结果上
    const delays = buildSpinDelays();
    const randomPreview = () => Array.from({ length: picked.length }, () => pool[randomInt(pool.length)]);
    let step = 0;
    const tick = () => {
      if (step >= delays.length) {
        finish(picked);
        return;
      }
      setPreview(randomPreview());
      timerRef.current = window.setTimeout(tick, delays[step]);
      step += 1;
    };
    tick();
  };

  const handleResetRound = () => {
    setPickedNames([]);
    setResult(null);
    setError(null);
  };

  const handleRemoveToggle = (checked: boolean) => {
    setRemovePicked(checked);
    setPickedNames([]);
    try {
      window.localStorage.setItem(REMOVE_STORAGE_KEY, checked ? '1' : '0');
    } catch {
      // 存储不可用时忽略
    }
  };

  const handleSample = () => {
    setText(t('sampleNames'));
    setPickedNames([]);
    setResult(null);
    setError(null);
  };

  const handleClear = () => {
    stopTimer();
    setPreview(null);
    setText('');
    setPickedNames([]);
    setResult(null);
    setError(null);
  };

  const toggleFullscreen = useCallback(() => {
    if (isPseudoFullscreen) {
      setIsPseudoFullscreen(false);
      return;
    }
    if (getFullscreenElement()) {
      exitNativeFullscreen();
      return;
    }
    const element = panelRef.current;
    if (!element) return;
    // 不支持 Fullscreen API（如 iPhone Safari）或被拒绝时，改为铺满浏览器窗口
    requestNativeFullscreen(element, () => setIsPseudoFullscreen(true));
  }, [isPseudoFullscreen]);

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

  // 页面内放大模式：禁止页面滚动，Esc 退出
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

  // 卸载时退出全屏
  useEffect(() => {
    const panel = panelRef.current;
    return () => {
      if (panel && getFullscreenElement() === panel) exitNativeFullscreen();
    };
  }, []);

  const pickLabel = effectiveCount > 1 ? t('pickManyButton', { count: effectiveCount }) : t('pickButton');
  const pickDisabled = isSpinning || isAllPicked;

  const panelClass = isPseudoFullscreen
    ? 'fixed inset-0 z-[100] overflow-auto p-6'
    : isNativeFullscreen
      ? 'h-full w-full overflow-auto p-6'
      : '';

  const singleNameStyle = isFullscreen ? { fontSize: 'min(12vw, 18vh)' } : undefined;
  const nameColor = isSpinning ? 'text-neutral-400' : 'text-primary-700';

  const renderDisplay = () => {
    if (shown && shown.length > 0) {
      if (shown.length === 1) {
        return (
          <div className="flex flex-col items-center justify-center text-center w-full">
            <p className="text-sm font-medium uppercase tracking-wide text-neutral-500 mb-3">
              {isSpinning ? t('spinning') : t('resultLabel')}
            </p>
            <p
              className={`font-bold leading-tight break-words max-w-full ${nameColor} ${
                isFullscreen ? '' : 'text-4xl sm:text-6xl'
              }`}
              style={singleNameStyle}
            >
              {shown[0]}
            </p>
          </div>
        );
      }
      return (
        <div className="w-full">
          <p className="text-sm font-medium uppercase tracking-wide text-neutral-500 mb-3 text-center">
            {isSpinning ? t('spinning') : t('resultLabel')}
          </p>
          <ol className={`grid gap-3 ${shown.length > 4 ? 'sm:grid-cols-2 xl:grid-cols-3' : 'sm:grid-cols-2'}`}>
            {shown.map((name, index) => (
              <li
                key={isSpinning ? index : `${index}-${name}`}
                className="bg-white rounded-lg p-4 shadow-sm flex items-center gap-3 min-w-0"
              >
                <span className="text-sm text-neutral-400 shrink-0">{index + 1}</span>
                <span
                  className={`font-semibold break-words min-w-0 ${nameColor} ${
                    isFullscreen ? 'text-3xl sm:text-5xl' : 'text-xl sm:text-2xl'
                  }`}
                >
                  {name}
                </span>
              </li>
            ))}
          </ol>
        </div>
      );
    }
    if (isAllPicked) {
      return (
        <div className="text-center space-y-4 px-4">
          <p className="text-lg font-medium text-neutral-800">{t('allPicked')}</p>
          <button type="button" onClick={handleResetRound} className="btn btn-primary">
            {t('resetButton')}
          </button>
        </div>
      );
    }
    return <p className="text-center text-neutral-400 px-4">{t('empty')}</p>;
  };

  return (
    <div className="card p-6 bg-white" style={isPseudoFullscreen ? { transform: 'none' } : undefined}>
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 名单与设置 */}
        <div className="lg:w-2/5 space-y-6">
          <div className="space-y-2">
            <NameListInput
              label={t('listLabel')}
              value={text}
              onChange={setText}
              placeholder={t('placeholder')}
              countLabel={t('lineCount', { count: names.length })}
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleSample}
                className="text-sm text-primary-600 hover:text-primary-700 underline underline-offset-2"
              >
                {t('sampleButton')}
              </button>
              <p className="text-xs text-neutral-500">{t('savedNote')}</p>
            </div>
          </div>

          <NumberStepper
            label={t('countLabel')}
            value={effectiveCount}
            onChange={(next) => {
              setCount(next);
              setError(null);
            }}
            min={1}
            max={maxCount}
            hint={t('countHint', { max: maxCount })}
          />

          <div className="space-y-1">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={removePicked}
                onChange={(event) => handleRemoveToggle(event.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-primary-600"
              />
              <span className="text-sm font-medium text-neutral-700">{t('removeLabel')}</span>
            </label>
            <p className="text-sm text-neutral-500 pl-8">{t('removeHint')}</p>
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handlePick}
              disabled={pickDisabled}
              className="btn btn-primary flex-1 sm:flex-none disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {pickLabel}
            </button>
            <button
              type="button"
              onClick={handleClear}
              disabled={isSpinning}
              className="btn btn-secondary flex-1 sm:flex-none hover:text-red-600 disabled:opacity-60"
            >
              {t('clearButton')}
            </button>
          </div>
        </div>

        {/* 结果 */}
        <div className="lg:w-3/5 space-y-4 min-w-0">
          <div
            ref={panelRef}
            className={`bg-white flex flex-col gap-4 ${panelClass} ${isFullscreen ? 'justify-center' : ''}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
              <button
                type="button"
                onClick={toggleFullscreen}
                className="btn btn-secondary text-sm py-2 px-4"
              >
                {isFullscreen ? t('exitFullscreenButton') : t('fullscreenButton')}
              </button>
            </div>

            <div
              className={`bg-neutral-50 rounded-lg p-4 flex items-center justify-center ${
                isFullscreen ? 'flex-1 min-h-[50vh]' : 'min-h-[260px]'
              }`}
              aria-live="polite"
              aria-busy={isSpinning}
            >
              {renderDisplay()}
            </div>

            {isFullscreen && (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={handlePick}
                  disabled={pickDisabled}
                  className="btn btn-primary text-lg px-10 py-4 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {pickLabel}
                </button>
              </div>
            )}

            {isAllPicked && !isSpinning && shown && (
              <p
                role="status"
                className="rounded-lg bg-primary-50 border border-primary-200 px-4 py-3 text-sm text-primary-800"
              >
                {t('allPicked')}
              </p>
            )}

            {removePicked && names.length > 0 && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium text-neutral-700">
                    {t('remainingCount', { remaining: remaining.length, total: names.length })}
                  </p>
                  {pickedNames.length > 0 && (
                    <button
                      type="button"
                      onClick={handleResetRound}
                      disabled={isSpinning}
                      className="text-sm text-primary-600 hover:text-primary-700 underline underline-offset-2 disabled:opacity-60"
                    >
                      {t('resetButton')}
                    </button>
                  )}
                </div>
                {pickedNames.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-2">
                      {t('pickedTitle', { count: pickedNames.length })}
                    </p>
                    <ul className="flex flex-wrap gap-2">
                      {pickedNames.map((name, index) => (
                        <li
                          key={`${index}-${name}`}
                          className="max-w-full break-words rounded-full bg-neutral-100 px-3 py-1 text-sm text-neutral-500 line-through decoration-neutral-400"
                        >
                          {name}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-medium text-neutral-700">{t('historyTitle')}</h3>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setHistory([]);
                    historyIdRef.current = 0;
                  }}
                  className="text-sm text-neutral-500 hover:text-red-600 underline underline-offset-2"
                >
                  {t('clearHistory')}
                </button>
              )}
            </div>
            {history.length > 0 ? (
              <ol className="divide-y divide-neutral-100 rounded-lg border border-neutral-100">
                {history.map((entry) => (
                  <li key={entry.id} className="flex gap-3 px-3 py-2 text-sm text-neutral-700">
                    <span className="text-neutral-400 shrink-0">{entry.id}.</span>
                    <span className="break-words min-w-0">{entry.names.join(', ')}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-neutral-400">{t('historyEmpty', { max: HISTORY_SIZE })}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
