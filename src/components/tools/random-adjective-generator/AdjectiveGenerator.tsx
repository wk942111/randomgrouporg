'use client';

import { useEffect, useId, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { copyText, csvCell, downloadText } from '@/utils/download';
import { NumberStepper } from '../shared/NumberStepper';
import { ResultToolbar } from '../shared/ResultToolbar';
import { AdjectiveCard } from './AdjectiveCard';
import {
  ADJECTIVE_CATEGORIES,
  buildAdjectivePool,
  firstLetter,
  generateAdjectives,
  getLengthLimits,
  supportsLetterFilter,
  type Adjective,
  type AdjectiveBank,
  type AdjectiveCategory,
  type ResultAdjective,
  type WordLength,
} from './adjectives';

const MIN_COUNT = 1;
const MAX_COUNT = 50;
const DEFAULT_COUNT = 5;

/** 随机形容词生成器：按语义类别、首字母与词长筛选，支持去重、锁定、收藏与多格式导出 */
export function AdjectiveGenerator() {
  const t = useTranslations('tools.adjectiveGenerator.ui');
  const locale = useLocale();
  const letterId = useId();
  const lengthId = useId();
  const uniqueId = useId();
  const bank = t.raw('adjectives') as AdjectiveBank;
  const storageKey = `rgg_favorite_adjectives_${locale}`;

  /** 空数组表示全部类别 */
  const [categories, setCategories] = useState<AdjectiveCategory[]>([]);
  const [count, setCount] = useState(DEFAULT_COUNT);
  const [letter, setLetter] = useState('');
  const [length, setLength] = useState<WordLength | ''>('');
  const [uniqueOnly, setUniqueOnly] = useState(true);
  const [results, setResults] = useState<ResultAdjective[]>([]);
  const [favorites, setFavorites] = useState<Adjective[]>([]);
  const [favoritesCopied, setFavoritesCopied] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const hasLetterFilter = supportsLetterFilter(locale);
  const lengthLimits = getLengthLimits(locale);

  // 词库中出现过的全部首字母
  const letters = useMemo(() => {
    if (!hasLetterFilter) return [];
    const found = new Set(
      buildAdjectivePool(bank, [], '', locale).map((item) => firstLetter(item.text, locale))
    );
    return Array.from(found).sort(new Intl.Collator(locale).compare);
  }, [bank, hasLetterFilter, locale]);

  const poolBeforeLetter = useMemo(
    () => buildAdjectivePool(bank, categories, length, locale),
    [bank, categories, length, locale]
  );

  const availableLetters = useMemo(
    () => new Set(poolBeforeLetter.map((item) => firstLetter(item.text, locale))),
    [poolBeforeLetter, locale]
  );

  const pool = useMemo(
    () =>
      letter
        ? poolBeforeLetter.filter((item) => firstLetter(item.text, locale) === letter)
        : poolBeforeLetter,
    [poolBeforeLetter, letter, locale]
  );

  // 挂载后生成初始结果并读取本地收藏，避免服务端与客户端渲染不一致
  useEffect(() => {
    setResults(generateAdjectives(buildAdjectivePool(bank, [], '', locale), DEFAULT_COUNT, [], true));
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(
            (item): item is Adjective =>
              Boolean(item) &&
              typeof item.text === 'string' &&
              ADJECTIVE_CATEGORIES.includes(item.category)
          );
          setFavorites(valid);
        }
      }
    } catch {
      // 忽略浏览器隐私模式或禁用存储时的异常
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persistFavorites = (next: Adjective[]) => {
    setFavorites(next);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // 忽略存储异常
    }
  };

  const favoriteTexts = useMemo(() => new Set(favorites.map((item) => item.text)), [favorites]);
  const lockedCount = results.filter((item) => item.locked).length;

  // 选“全部”时点某类 = 只看该类；之后可继续加选，取消到空或选满则回到“全部”
  const toggleCategory = (category: AdjectiveCategory) => {
    setNotice(null);
    setCategories((current) => {
      const next = current.includes(category)
        ? current.filter((item) => item !== category)
        : [...current, category];
      return next.length === ADJECTIVE_CATEGORIES.length ? [] : next;
    });
  };

  const handleGenerate = () => {
    if (lockedCount >= count) {
      setResults(results.filter((item) => item.locked));
      setNotice(t('allLocked'));
      return;
    }
    if (pool.length === 0) {
      setNotice(t('noMatch'));
      return;
    }
    const next = generateAdjectives(pool, count, results, uniqueOnly);
    setResults(next);
    setNotice(
      next.length < count ? t('notEnough', { count: next.length, requested: count }) : null
    );
  };

  const handleReplace = (index: number) => {
    const shown = new Set(results.map((item) => item.text));
    const candidates = uniqueOnly ? pool.filter((item) => !shown.has(item.text)) : pool;
    const [replacement] = generateAdjectives(candidates, 1, [], true);
    if (!replacement) {
      setNotice(t('replaceNone'));
      return;
    }
    setNotice(null);
    setResults(results.map((item, i) => (i === index ? replacement : item)));
  };

  const handleToggleLock = (index: number) => {
    setNotice(null);
    setResults(results.map((item, i) => (i === index ? { ...item, locked: !item.locked } : item)));
  };

  const handleToggleFavorite = (adjective: Adjective) => {
    if (favoriteTexts.has(adjective.text)) {
      persistFavorites(favorites.filter((item) => item.text !== adjective.text));
    } else {
      persistFavorites([...favorites, { text: adjective.text, category: adjective.category }]);
    }
  };

  const handleCopyFavorites = async () => {
    if (favorites.length === 0) return;
    if (await copyText(favorites.map((item) => item.text).join('\n'))) {
      setFavoritesCopied(true);
      window.setTimeout(() => setFavoritesCopied(false), 1800);
    }
  };

  const getText = () => results.map((item) => item.text).join('\n');

  const getCsv = () => {
    const header = [csvCell(t('csvWord')), csvCell(t('csvCategory'))].join(',');
    const rows = results.map((item) =>
      [csvCell(item.text), csvCell(t(`categories.${item.category}`))].join(',')
    );
    return [header, ...rows].join('\n');
  };

  const chipClass = (isActive: boolean) =>
    `px-3 py-1.5 text-sm rounded-full border transition-colors ${
      isActive
        ? 'bg-primary-50 border-primary-300 text-primary-700 font-medium'
        : 'bg-white border-neutral-200 text-neutral-600 hover:border-neutral-300 hover:text-neutral-900'
    }`;
  const selectClass =
    'w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-neutral-900 outline-none focus:border-primary-500';
  const linkClass = 'text-primary-600 hover:text-primary-700 underline underline-offset-2';

  return (
    <div className="card p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置 */}
        <div className="lg:w-2/5 min-w-0 space-y-5">
          <fieldset className="space-y-2">
            <legend className="block text-sm font-medium text-neutral-700">
              {t('categoriesLabel')}
            </legend>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={categories.length === 0}
                onClick={() => {
                  setNotice(null);
                  setCategories([]);
                }}
                className={chipClass(categories.length === 0)}
              >
                {t('allCategories')}
              </button>
              {ADJECTIVE_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  aria-pressed={categories.includes(category)}
                  onClick={() => toggleCategory(category)}
                  className={chipClass(categories.includes(category))}
                >
                  {t(`categories.${category}`)}
                </button>
              ))}
            </div>
          </fieldset>

          <NumberStepper
            label={t('countLabel', { max: MAX_COUNT })}
            value={count}
            onChange={(value) => {
              setNotice(null);
              setCount(Math.round(value));
            }}
            min={MIN_COUNT}
            max={MAX_COUNT}
          />

          <button type="button" onClick={handleGenerate} className="btn btn-primary w-full">
            {t('generateButton')}
          </button>

          {(hasLetterFilter || lengthLimits) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {hasLetterFilter && (
                <div className="min-w-0 space-y-2">
                  <label htmlFor={letterId} className="block text-sm font-medium text-neutral-700">
                    {t('letterLabel')}
                  </label>
                  <select
                    id={letterId}
                    value={letter}
                    onChange={(event) => {
                      setNotice(null);
                      setLetter(event.target.value);
                    }}
                    className={selectClass}
                  >
                    <option value="">{t('anyLetter')}</option>
                    {letters.map((item) => (
                      <option key={item} value={item} disabled={!availableLetters.has(item)}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              {lengthLimits && (
                <div className="min-w-0 space-y-2">
                  <label htmlFor={lengthId} className="block text-sm font-medium text-neutral-700">
                    {t('lengthLabel')}
                  </label>
                  <select
                    id={lengthId}
                    value={length}
                    onChange={(event) => {
                      setNotice(null);
                      setLength(event.target.value as WordLength | '');
                    }}
                    className={selectClass}
                  >
                    <option value="">{t('anyLength')}</option>
                    <option value="short">{t('lengthShort', { max: lengthLimits[0] })}</option>
                    <option value="medium">
                      {t('lengthMedium', { min: lengthLimits[0] + 1, max: lengthLimits[1] })}
                    </option>
                    <option value="long">{t('lengthLong', { min: lengthLimits[1] + 1 })}</option>
                  </select>
                </div>
              )}
            </div>
          )}

          <label
            htmlFor={uniqueId}
            className="flex items-center gap-2.5 text-sm text-neutral-700 cursor-pointer select-none"
          >
            <input
              id={uniqueId}
              type="checkbox"
              checked={uniqueOnly}
              onChange={(event) => {
                setNotice(null);
                setUniqueOnly(event.target.checked);
              }}
              className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
            />
            <span>{t('uniqueLabel')}</span>
          </label>

          <p className="text-sm text-neutral-500">{t('poolCount', { total: pool.length })}</p>

          {notice && (
            <p
              role="alert"
              className="rounded-lg bg-primary-50 border border-primary-200 px-4 py-3 text-sm text-primary-800"
            >
              {notice}
            </p>
          )}
        </div>

        {/* 结果 */}
        <div className="lg:w-3/5 min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
            {results.length > 0 && (
              <ResultToolbar
                getText={getText}
                getCsv={getCsv}
                fileName="random_adjectives"
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          <div
            className="min-h-[430px] sm:min-h-[300px] bg-neutral-50 rounded-lg p-4"
            aria-live="polite"
          >
            {results.length > 0 ? (
              <ol className={`grid gap-2 ${results.length > 1 ? 'sm:grid-cols-2' : ''}`}>
                {results.map((adjective, index) => (
                  // 用位置作 key：替换某个词后，键盘焦点仍留在原来的按钮上
                  <li key={index} className="min-w-0">
                    <AdjectiveCard
                      adjective={adjective}
                      isLarge={results.length === 1}
                      isFavorite={favoriteTexts.has(adjective.text)}
                      categoryLabel={t(`tags.${adjective.category}`)}
                      labels={{
                        copy: t('copyWord'),
                        copied: t('copied'),
                        favorite: favoriteTexts.has(adjective.text)
                          ? t('unfavoriteWord')
                          : t('favoriteWord'),
                        replace: t('replaceWord'),
                        lock: adjective.locked ? t('unlockWord') : t('lockWord'),
                      }}
                      onToggleFavorite={() => handleToggleFavorite(adjective)}
                      onReplace={() => handleReplace(index)}
                      onToggleLock={() => handleToggleLock(index)}
                    />
                  </li>
                ))}
              </ol>
            ) : (
              <div className="h-[268px] flex items-center justify-center text-center text-neutral-400">
                {t('empty')}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-neutral-500">
            <p dir="auto">{t('actionsHint')}</p>
            {lockedCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  setNotice(null);
                  setResults(results.map((item) => ({ ...item, locked: false })));
                }}
                className={linkClass}
              >
                {t('unlockAll')}
              </button>
            )}
          </div>

          {favorites.length > 0 && (
            <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-neutral-900">
                  {t('favoritesTitle', { count: favorites.length })}
                </h3>
                <div className="flex flex-wrap gap-3 text-xs">
                  <button type="button" onClick={handleCopyFavorites} className={linkClass}>
                    {favoritesCopied ? t('copied') : t('copyFavorites')}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadText(
                        'favorite_adjectives.txt',
                        favorites.map((item) => item.text).join('\n')
                      )
                    }
                    className={linkClass}
                  >
                    {t('exportTxt')}
                  </button>
                  <button
                    type="button"
                    onClick={() => persistFavorites([])}
                    className="text-neutral-500 hover:text-neutral-800 underline underline-offset-2"
                  >
                    {t('clearFavorites')}
                  </button>
                </div>
              </div>
              <ul className="flex flex-wrap gap-2">
                {favorites.map((item) => (
                  <li key={item.text}>
                    <button
                      type="button"
                      onClick={() => handleToggleFavorite(item)}
                      title={t('unfavoriteWord')}
                      dir="auto"
                      className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1 text-sm text-neutral-800 hover:border-neutral-300"
                    >
                      <span>{item.text}</span>
                      <span aria-hidden="true" className="text-neutral-400">
                        ×
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
