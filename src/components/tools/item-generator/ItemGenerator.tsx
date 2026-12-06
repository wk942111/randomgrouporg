'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { ResultToolbar } from '../shared/ResultToolbar';
import { randomInt, shuffle } from '@/utils/random';
import type { GeneratorItem } from './types';

const MIN_COUNT = 1;
const MAX_COUNT = 20;
const HISTORY_LIMIT = 10;
const ROLL_DURATION_MS = 600;
const ROLL_TICK_MS = 80;

interface ItemGeneratorProps {
  /** 文案命名空间所属的工具 id，读取 tools.<toolId>.ui */
  toolId: string;
  items: readonly GeneratorItem[];
  categories: readonly string[];
  /** 导出文件名（不含扩展名） */
  fileName: string;
}

interface Draw {
  key: number;
  items: GeneratorItem[];
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** 通用的“随机抽取若干条目”生成器：数量、分类筛选、单次不重复、历史记录 */
export function ItemGenerator({ toolId, items, categories, fileName }: ItemGeneratorProps) {
  const t = useTranslations(`tools.${toolId}.ui`);
  const [count, setCount] = useState(1);
  const [selected, setSelected] = useState<string[]>(() => [...categories]);
  const [result, setResult] = useState<Draw | null>(null);
  const [rolling, setRolling] = useState<GeneratorItem[] | null>(null);
  const [history, setHistory] = useState<Draw[]>([]);
  const [error, setError] = useState<string | null>(null);
  const timers = useRef<number[]>([]);
  const drawCounter = useRef(0);

  const pool = useMemo(
    () => items.filter((item) => selected.includes(item.category)),
    [items, selected]
  );

  const clearTimers = () => {
    timers.current.forEach((id) => {
      window.clearTimeout(id);
      window.clearInterval(id);
    });
    timers.current = [];
  };

  useEffect(() => clearTimers, []);

  const itemName = (item: GeneratorItem) => t(`items.${item.id}`);
  const isAllSelected = selected.length === categories.length;

  const toggleCategory = (category: string) => {
    setError(null);
    setSelected((current) =>
      current.includes(category)
        ? current.filter((value) => value !== category)
        : categories.filter((value) => value === category || current.includes(value))
    );
  };

  const toggleAll = () => {
    setError(null);
    setSelected(isAllSelected ? [] : [...categories]);
  };

  const finishDraw = (picked: GeneratorItem[]) => {
    drawCounter.current += 1;
    const draw: Draw = { key: drawCounter.current, items: picked };
    setRolling(null);
    setResult(draw);
    setHistory((current) => [draw, ...current].slice(0, HISTORY_LIMIT));
  };

  const handleGenerate = () => {
    if (pool.length === 0) {
      setError(t('errorNoCategory'));
      return;
    }
    setError(null);
    clearTimers();

    // 单次抽取内不重复：洗牌后取前 n 个
    const picked = shuffle(pool).slice(0, count);

    if (prefersReducedMotion()) {
      finishDraw(picked);
      return;
    }

    const randomFrame = () => picked.map(() => pool[randomInt(pool.length)]);
    setRolling(randomFrame());
    timers.current.push(window.setInterval(() => setRolling(randomFrame()), ROLL_TICK_MS));
    timers.current.push(
      window.setTimeout(() => {
        clearTimers();
        finishDraw(picked);
      }, ROLL_DURATION_MS)
    );
  };

  const handleClearHistory = () => setHistory([]);

  const toPlainText = (draw: Draw) =>
    draw.items.map((item) => `${item.emoji} ${itemName(item)}`).join('\n');

  const shown = rolling ?? result?.items ?? null;
  const isSingle = shown?.length === 1;
  const notEnough = count > pool.length && pool.length > 0;

  const chipClass = (isActive: boolean) =>
    `px-3 py-1.5 text-sm rounded-full border transition-colors ${
      isActive
        ? 'bg-primary-50 border-primary-300 text-primary-700 font-medium'
        : 'bg-white border-neutral-200 text-neutral-600 hover:border-neutral-300 hover:text-neutral-900'
    }`;

  return (
    <div className="card p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置 */}
        <div className="lg:w-2/5 space-y-6">
          <NumberStepper
            label={t('countLabel')}
            value={count}
            onChange={setCount}
            min={MIN_COUNT}
            max={MAX_COUNT}
            hint={t('countHint', { max: MAX_COUNT })}
          />

          <fieldset className="space-y-2">
            <legend className="block text-sm font-medium text-neutral-700">{t('categoriesLabel')}</legend>
            <div className="flex flex-wrap gap-2">
              <button type="button" aria-pressed={isAllSelected} onClick={toggleAll} className={chipClass(isAllSelected)}>
                {t('allCategories')}
              </button>
              {categories.map((category) => {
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
            <p className="text-sm text-neutral-500">{t('poolCount', { count: pool.length })}</p>
          </fieldset>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}
          {!error && notEnough && (
            <p className="rounded-lg bg-primary-50 border border-primary-200 px-4 py-3 text-sm text-primary-800">
              {t('notEnough', { count: pool.length })}
            </p>
          )}

          <button
            type="button"
            onClick={handleGenerate}
            disabled={rolling !== null}
            className="btn btn-primary w-full sm:w-auto disabled:opacity-70"
          >
            {result ? t('againButton') : t('generateButton')}
          </button>
        </div>

        {/* 结果 */}
        <div className="lg:w-3/5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
            {result && !rolling && (
              <ResultToolbar
                getText={() => toPlainText(result)}
                fileName={fileName}
                labels={{ copy: t('copyButton'), copied: t('copied'), exportTxt: t('exportTxt') }}
              />
            )}
          </div>

          <div className="min-h-[300px] bg-neutral-50 rounded-lg p-4" aria-live="polite" aria-busy={rolling !== null}>
            {shown ? (
              isSingle ? (
                <div
                  key={rolling ? 'rolling' : result?.key}
                  className={`h-[268px] flex flex-col items-center justify-center text-center bg-white rounded-xl shadow-sm ${
                    rolling ? 'opacity-60' : 'motion-safe:animate-slide-up'
                  }`}
                >
                  <span className="text-8xl leading-none mb-4" aria-hidden="true">
                    {shown[0].emoji}
                  </span>
                  {rolling ? (
                    <span className="text-lg text-neutral-400">{t('rolling')}</span>
                  ) : (
                    <>
                      <span className="text-3xl font-semibold text-neutral-900 break-words px-4">{itemName(shown[0])}</span>
                      <span className="mt-2 text-sm text-neutral-500">{t(`categories.${shown[0].category}`)}</span>
                    </>
                  )}
                </div>
              ) : (
                <ol className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {shown.map((item, index) => (
                    <li
                      key={rolling ? `rolling-${index}` : `${result?.key}-${item.id}`}
                      style={rolling ? undefined : { animationDelay: `${index * 40}ms`, animationFillMode: 'both' }}
                      className={`bg-white rounded-lg p-4 shadow-sm flex flex-col items-center text-center ${
                        rolling ? 'opacity-60' : 'motion-safe:animate-slide-up'
                      }`}
                    >
                      <span className="text-5xl leading-none mb-2" aria-hidden="true">
                        {item.emoji}
                      </span>
                      {rolling ? (
                        <span className="text-sm text-neutral-400">…</span>
                      ) : (
                        <>
                          <span className="font-medium text-neutral-900 break-words">{itemName(item)}</span>
                          <span className="text-xs text-neutral-500">{t(`categories.${item.category}`)}</span>
                        </>
                      )}
                    </li>
                  ))}
                </ol>
              )
            ) : (
              <div className="h-[268px] flex items-center justify-center text-center text-neutral-400">{t('empty')}</div>
            )}
          </div>

          {history.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-medium text-neutral-700">{t('historyTitle')}</h3>
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="text-sm text-neutral-500 hover:text-red-600 underline underline-offset-2"
                >
                  {t('clearHistory')}
                </button>
              </div>
              <ol className="divide-y divide-neutral-100 rounded-lg border border-neutral-200 bg-white text-sm">
                {history.map((draw) => (
                  <li key={draw.key} className="px-3 py-2 text-neutral-700 break-words">
                    {draw.items.map((item) => `${item.emoji} ${itemName(item)}`).join(', ')}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
