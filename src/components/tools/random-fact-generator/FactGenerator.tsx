'use client';

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useTranslations } from 'next-intl';
import { CopyButton } from '../random-character-generator/CopyButton';
import { OptionToggle } from '../shared/OptionToggle';
import { useFullscreen } from '../spin-the-wheel/useFullscreen';
import {
  CATEGORIES,
  buildPool,
  drawFacts,
  getDailyFact,
  loadSavedKeys,
  storeSavedKeys,
  type CategoryFilter,
  type Fact,
  type FactBank,
} from './facts';

type CountOption = '1' | '3' | '5';

const COUNT_OPTIONS: CountOption[] = ['1', '3', '5'];
const FILTERS: CategoryFilter[] = ['all', ...CATEGORIES];
const smallButtonClass = 'btn btn-secondary text-sm py-2 px-4';

const factText = ({ fact, detail }: Fact) => `${fact}\n${detail}`;
const factListText = (facts: readonly Fact[]) => facts.map(factText).join('\n\n');

/** 单条大字：文字越长字号越小 */
function factSizeClass(text: string, isFullscreen: boolean): string {
  const isLong = text.length > 90;
  if (isFullscreen) return isLong ? 'text-3xl sm:text-5xl' : 'text-4xl sm:text-6xl';
  return isLong ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl';
}

export function FactGenerator() {
  const t = useTranslations('tools.factGenerator.ui');
  const bank = t.raw('facts') as FactBank;
  const allFacts = useMemo(() => buildPool(bank, 'all'), [bank]);

  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [count, setCount] = useState<CountOption>('1');
  // 每抽一次记一组，用于上一条 / 下一条；首屏为空，挂载后再抽，避免水合不一致
  const [history, setHistory] = useState<Fact[][]>([]);
  const [position, setPosition] = useState(0);
  const [used, setUsed] = useState<ReadonlySet<string>>(new Set());
  const [reshuffled, setReshuffled] = useState(false);

  const [dailyFact, setDailyFact] = useState<Fact | null>(null);
  const [savedKeys, setSavedKeys] = useState<string[]>([]);
  const [isClearing, setIsClearing] = useState(false);

  const panelRef = useRef<HTMLDivElement>(null);
  const { isFullscreen, isPseudo, toggle: toggleFullscreen } = useFullscreen(panelRef);

  const pool = useMemo(() => buildPool(bank, filter), [bank, filter]);
  const seen = pool.filter(({ key }) => used.has(key)).length;
  const shown = history[position] ?? [];
  const savedFacts = savedKeys.flatMap((key) => allFacts.find((fact) => fact.key === key) ?? []);
  const generateLabel = count === '1' ? t('generateOne') : t('generateMany');

  useEffect(() => {
    const draw = drawFacts(allFacts, new Set(), 1, []);
    setHistory([draw.facts]);
    setUsed(draw.used);
    setDailyFact(getDailyFact(allFacts, new Date()));
    setSavedKeys(loadSavedKeys(allFacts));
    // 只在挂载时执行一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- 抽取与翻页 ----------

  const generate = (nextFilter = filter, nextCount = count) => {
    const draw = drawFacts(buildPool(bank, nextFilter), used, Number(nextCount), shown);
    setHistory([...history, draw.facts]);
    setPosition(history.length);
    setUsed(draw.used);
    setReshuffled(draw.reshuffled);
  };

  const handleFilter = (next: CategoryFilter) => {
    if (next === filter) return;
    setFilter(next);
    generate(next, count);
  };

  const handleCount = (next: CountOption) => {
    if (next === count) return;
    setCount(next);
    generate(filter, next);
  };

  const showPrevious = () => {
    if (position === 0) return;
    setPosition(position - 1);
    setReshuffled(false);
  };

  /** 翻到后面看过的一组；已是最后一组时抽新的 */
  const showNext = () => {
    if (position >= history.length - 1) {
      generate();
      return;
    }
    setPosition(position + 1);
    setReshuffled(false);
  };

  // 焦点在结果区（包括全屏）时可用左右方向键翻页，从右到左的页面方向相反
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const isRtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    if ((event.key === 'ArrowRight') !== isRtl) showNext();
    else showPrevious();
  };

  const handleFullscreen = () => {
    toggleFullscreen();
    // 让方向键在全屏后立即可用
    panelRef.current?.focus({ preventScroll: true });
  };

  // ---------- 收藏 ----------

  const updateSaved = (keys: string[]) => {
    setSavedKeys(keys);
    storeSavedKeys(keys);
    setIsClearing(false);
  };

  const toggleSaved = (key: string) =>
    updateSaved(
      savedKeys.includes(key) ? savedKeys.filter((item) => item !== key) : [key, ...savedKeys]
    );

  // ---------- 渲染 ----------

  const renderActions = (fact: Fact) => {
    const isSaved = savedKeys.includes(fact.key);
    return (
      <>
        <button
          type="button"
          aria-pressed={isSaved}
          onClick={() => toggleSaved(fact.key)}
          className={`${smallButtonClass} gap-1.5`}
        >
          <span aria-hidden="true" className={isSaved ? 'text-primary-600' : 'text-neutral-400'}>
            {isSaved ? '★' : '☆'}
          </span>
          {isSaved ? t('saved') : t('saveButton')}
        </button>
        <CopyButton
          key={fact.key}
          getText={() => factText(fact)}
          label={t('copyButton')}
          copiedLabel={t('copied')}
        />
      </>
    );
  };

  const renderSingle = (fact: Fact) => (
    <div className="m-auto w-full max-w-5xl space-y-4 text-center">
      <p className={`font-medium text-primary-700 ${isFullscreen ? 'text-lg' : 'text-sm'}`}>
        {t(`categories.${fact.category}`)}
      </p>
      <p
        dir="auto"
        className={`font-bold leading-snug text-neutral-900 break-words ${factSizeClass(fact.fact, isFullscreen)}`}
      >
        {fact.fact}
      </p>
      <p
        dir="auto"
        className={`text-neutral-700 break-words ${isFullscreen ? 'text-xl sm:text-3xl' : 'text-base sm:text-lg'}`}
      >
        {fact.detail}
      </p>
      <div className="flex flex-wrap justify-center gap-2">{renderActions(fact)}</div>
    </div>
  );

  const renderList = () => (
    <ol className="w-full space-y-3">
      {shown.map((fact) => (
        <li
          key={fact.key}
          className="min-w-0 space-y-2 rounded-xl border border-primary-100 bg-white p-4"
        >
          <p className="text-xs font-medium text-primary-700">{t(`categories.${fact.category}`)}</p>
          <p
            dir="auto"
            className={`font-semibold text-neutral-900 break-words ${isFullscreen ? 'text-xl sm:text-3xl' : 'text-lg'}`}
          >
            {fact.fact}
          </p>
          <p
            dir="auto"
            className={`text-neutral-700 break-words ${isFullscreen ? 'text-base sm:text-xl' : 'text-sm sm:text-base'}`}
          >
            {fact.detail}
          </p>
          <div className="flex flex-wrap gap-2">{renderActions(fact)}</div>
        </li>
      ))}
    </ol>
  );

  const panelClass = isPseudo
    ? 'fixed inset-0 z-[100] overflow-auto p-4 sm:p-8'
    : isFullscreen
      ? 'h-full w-full overflow-auto p-4 sm:p-8'
      : '';

  return (
    <div className="card p-4 sm:p-6 bg-white" style={isPseudo ? { transform: 'none' } : undefined}>
      <div className="grid gap-6 lg:grid-cols-5 lg:grid-rows-[auto_1fr] lg:gap-x-8">
        {/* 设置与主按钮：放在结果之前，条数变化时按钮位置不动 */}
        <div className="min-w-0 space-y-4 lg:col-span-2">
          <fieldset className="space-y-2">
            <legend className="block text-sm font-medium text-neutral-700">
              {t('categoryLabel')}
            </legend>
            <div className="flex flex-wrap gap-2">
              {FILTERS.map((value) => {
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
                    {t(`categories.${value}`)}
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
          <button type="button" onClick={() => generate()} className="btn btn-primary w-full text-base">
            {generateLabel}
          </button>
        </div>

        {/* 结果区（可全屏投影） */}
        <div
          ref={panelRef}
          tabIndex={-1}
          onKeyDown={handleKeyDown}
          className={`flex min-w-0 flex-col gap-4 bg-white focus:outline-none lg:col-span-3 lg:row-span-2 ${panelClass}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="text-lg font-medium text-neutral-900">{t('resultTitle')}</h2>
              <span className="text-sm text-neutral-500">
                {t('progress', { seen, total: pool.length })}
              </span>
            </div>
            <button type="button" onClick={handleFullscreen} className={smallButtonClass}>
              {isFullscreen ? t('exitFullscreenButton') : t('fullscreenButton')}
            </button>
          </div>

          <div
            aria-live="polite"
            className={`flex min-h-[340px] rounded-2xl border-2 border-primary-200 bg-primary-50 p-4 sm:min-h-[300px] sm:p-6 ${
              isFullscreen ? 'flex-1 shrink-0' : ''
            }`}
          >
            {shown.length === 0 ? (
              <p className="m-auto text-center text-neutral-500">{t('empty')}</p>
            ) : shown.length === 1 ? (
              renderSingle(shown[0])
            ) : (
              renderList()
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={showPrevious}
              // 用 aria-disabled 而不是 disabled，翻到第一条时键盘焦点不会丢失
              aria-disabled={position === 0}
              className={`${smallButtonClass} ${position === 0 ? 'cursor-default opacity-50' : ''}`}
            >
              {t('previousButton')}
            </button>
            <button type="button" onClick={showNext} className={smallButtonClass}>
              {t('nextButton')}
            </button>
            {shown.length > 1 && (
              <CopyButton
                key={position}
                getText={() => factListText(shown)}
                label={t('copyAllButton')}
                copiedLabel={t('copied')}
              />
            )}
            {isFullscreen && (
              <button
                type="button"
                onClick={() => generate()}
                className="btn btn-primary text-sm py-2 px-4"
              >
                {generateLabel}
              </button>
            )}
          </div>

          {reshuffled && (
            <p role="status" dir="auto" className="text-sm text-primary-700">
              {t('reshuffled')}
            </p>
          )}
        </div>

        {/* 今日冷知识：按本地日期固定，挂载后计算 */}
        <section
          aria-labelledby="fact-generator-daily"
          className="min-h-[200px] min-w-0 self-start rounded-xl border border-amber-200 bg-amber-50 p-4 lg:col-span-2"
        >
          <h3 id="fact-generator-daily" className="text-sm font-semibold text-amber-900">
            {t('dailyTitle')}
          </h3>
          {dailyFact && (
            <div className="mt-2 space-y-2">
              <p dir="auto" className="font-semibold text-neutral-900 break-words">
                {dailyFact.fact}
              </p>
              <p dir="auto" className="text-sm text-neutral-700 break-words">
                {dailyFact.detail}
              </p>
              <div className="flex flex-wrap gap-2">{renderActions(dailyFact)}</div>
            </div>
          )}
        </section>
      </div>

      {/* 收藏 */}
      <section
        aria-labelledby="fact-generator-saved"
        className="mt-6 border-t border-neutral-200 pt-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="fact-generator-saved" className="text-lg font-medium text-neutral-900">
            {t('savedTitle')}{' '}
            <span className="text-sm font-normal text-neutral-500">({savedFacts.length})</span>
          </h2>
          {savedFacts.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <CopyButton
                getText={() => factListText(savedFacts)}
                label={t('copyAllButton')}
                copiedLabel={t('copied')}
              />
              {isClearing ? (
                <>
                  <button
                    type="button"
                    onClick={() => updateSaved([])}
                    className="btn text-sm py-2 px-4 bg-red-600 text-white hover:bg-red-700"
                  >
                    {t('clearConfirm')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsClearing(false)}
                    className={smallButtonClass}
                  >
                    {t('cancelButton')}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsClearing(true)}
                  className={smallButtonClass}
                >
                  {t('clearButton')}
                </button>
              )}
            </div>
          )}
        </div>
        {savedFacts.length === 0 ? (
          <p dir="auto" className="mt-2 text-sm text-neutral-500">
            {t('savedEmpty')}
          </p>
        ) : (
          <ul className="mt-4 grid gap-3 lg:grid-cols-2">
            {savedFacts.map((fact) => (
              <li
                key={fact.key}
                className="flex min-w-0 flex-col items-start gap-2 rounded-lg border border-neutral-200 p-4"
              >
                <p dir="auto" className="w-full font-medium text-neutral-900 break-words">
                  {fact.fact}
                </p>
                <p dir="auto" className="w-full text-sm text-neutral-700 break-words">
                  {fact.detail}
                </p>
                <button
                  type="button"
                  onClick={() => toggleSaved(fact.key)}
                  className="text-sm font-medium text-primary-600 hover:text-primary-700"
                >
                  {t('removeButton')}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
