'use client';

import { useEffect, useId, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { csvCell } from '@/utils/download';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { FantasyNameCard } from './FantasyNameCard';
import { MAX_FAVORITES, loadFavorites, storeFavorites } from './favorites';
import {
  CATEGORY_FILTERS,
  GENDER_STYLES,
  generateFantasyNames,
  getAvailableInitials,
  type CategoryFilter,
  type EpithetBank,
  type FantasyNameEntry,
  type GenderStyle,
} from './nameEngine';

const MIN_COUNT = 1;
const MAX_COUNT = 20;
const DEFAULT_COUNT = 10;
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

interface BatchResult {
  id: number;
  items: FantasyNameEntry[];
}

export function FantasyNameGenerator() {
  const t = useTranslations('tools.fantasyNameGenerator.ui');
  const epithets = t.raw('epithets') as EpithetBank;
  const fieldId = useId();

  const [category, setCategory] = useState<CategoryFilter>('all');
  const [style, setStyle] = useState<GenderStyle>('any');
  const [includeEpithet, setIncludeEpithet] = useState(true);
  const [initial, setInitial] = useState('');
  const [count, setCount] = useState(DEFAULT_COUNT);

  const [result, setResult] = useState<BatchResult | null>(null);
  const [favorites, setFavorites] = useState<FantasyNameEntry[]>([]);
  const [isFavoritesFull, setIsFavoritesFull] = useState(false);

  const availableInitials = useMemo(
    () => getAvailableInitials(category, style),
    [category, style]
  );

  // 客户端挂载后再生成初始列表与读取收藏，确保水合一致
  useEffect(() => {
    const items = generateFantasyNames({
      category: 'all',
      style: 'any',
      includeEpithet: true,
      initial: '',
      count: DEFAULT_COUNT,
      epithets,
    });
    setResult({ id: 1, items });
    setFavorites(loadFavorites());
    // 只在挂载时运行一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const favoriteIds = useMemo(() => new Set(favorites.map((item) => item.id)), [favorites]);

  const formatFullLine = (entry: FantasyNameEntry) =>
    entry.epithet
      ? t('nameWithEpithet', { name: entry.baseName, epithet: entry.epithet })
      : entry.baseName;

  const runGenerate = (overrides?: {
    category?: CategoryFilter;
    style?: GenderStyle;
    includeEpithet?: boolean;
    initial?: string;
    count?: number;
  }) => {
    const nextCategory = overrides?.category ?? category;
    const nextStyle = overrides?.style ?? style;
    const nextInclude = overrides?.includeEpithet ?? includeEpithet;
    let nextInitial = overrides?.initial ?? initial;
    const nextCount = overrides?.count ?? count;

    // 切换类别或风格后若原首字母不再可用，则重置为不限
    if (nextInitial) {
      const allowed = getAvailableInitials(nextCategory, nextStyle);
      if (!allowed.has(nextInitial)) {
        nextInitial = '';
        setInitial('');
      }
    }

    const items = generateFantasyNames({
      category: nextCategory,
      style: nextStyle,
      includeEpithet: nextInclude,
      initial: nextInitial,
      count: nextCount,
      epithets,
    });
    setResult((prev) => ({ id: (prev?.id ?? 0) + 1, items }));
    setIsFavoritesFull(false);
  };

  const handleCategoryChange = (next: CategoryFilter) => {
    setCategory(next);
    runGenerate({ category: next });
  };

  const handleStyleChange = (next: GenderStyle) => {
    setStyle(next);
    runGenerate({ style: next });
  };

  const handleEpithetChange = (checked: boolean) => {
    setIncludeEpithet(checked);
    runGenerate({ includeEpithet: checked });
  };

  const handleInitialChange = (next: string) => {
    setInitial(next);
    runGenerate({ initial: next });
  };

  const updateFavorites = (next: FantasyNameEntry[]) => {
    setFavorites(next);
    setIsFavoritesFull(false);
    storeFavorites(next);
  };

  const toggleFavorite = (entry: FantasyNameEntry) => {
    if (favoriteIds.has(entry.id)) {
      updateFavorites(favorites.filter((item) => item.id !== entry.id));
    } else if (favorites.length >= MAX_FAVORITES) {
      setIsFavoritesFull(true);
    } else {
      updateFavorites([entry, ...favorites]);
    }
  };

  const toPlainText = (items: readonly FantasyNameEntry[]) =>
    items.map(formatFullLine).join('\n');

  const toCsv = (items: readonly FantasyNameEntry[]) => {
    const header = [t('csvName'), t('csvEpithet'), t('csvCategory'), t('csvStyle')];
    const rows = items.map((item) => [
      item.baseName,
      item.epithet,
      t(`categories.${item.category}`),
      item.style ? t(`styles.${item.style}`) : '—',
    ]);
    return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
  };

  const toolbarLabels = {
    copy: t('copyAll'),
    copied: t('copied'),
    exportTxt: t('exportTxt'),
    exportCsv: t('exportCsv'),
  };

  const renderCard = (item: FantasyNameEntry) => {
    const isFav = favoriteIds.has(item.id);
    const fullDisplay = formatFullLine(item);
    const caption = item.style
      ? `${t(`categories.${item.category}`)} · ${t(`styles.${item.style}`)}`
      : t(`categories.${item.category}`);

    return (
      <FantasyNameCard
        key={item.id}
        baseName={item.baseName}
        epithet={item.epithet}
        copyValue={fullDisplay}
        caption={caption}
        isFavorite={isFav}
        copyLabel={t('copyOne', { name: item.baseName })}
        copiedLabel={t('copied')}
        favoriteLabel={t(isFav ? 'removeFavorite' : 'addFavorite', { name: item.baseName })}
        onToggleFavorite={() => toggleFavorite(item)}
      />
    );
  };

  const isRealmOnly = category === 'realm';

  return (
    <div className="card p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置区 */}
        <div className="lg:w-2/5 space-y-5 min-w-0">
          <fieldset className="space-y-2">
            <legend className="block text-sm font-medium text-neutral-700">
              {t('categoryLabel')}
            </legend>
            <div className="grid grid-cols-2 gap-1.5">
              {CATEGORY_FILTERS.map((cat) => {
                const isActive = cat === category;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleCategoryChange(cat)}
                    className={`px-3 py-2 text-sm text-start rounded-lg border transition-colors break-words ${
                      isActive
                        ? 'border-primary-600 bg-primary-50 text-primary-700 font-medium'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
                    }`}
                  >
                    {t(`categories.${cat}`)}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {!isRealmOnly ? (
            <OptionToggle
              label={t('styleLabel')}
              value={style}
              options={GENDER_STYLES.map((item) => ({
                value: item,
                label: t(`styles.${item}`),
              }))}
              onChange={handleStyleChange}
            />
          ) : (
            <p dir="auto" className="text-sm text-neutral-500 rounded-lg bg-neutral-50 px-3 py-2">
              {t('realmStyleNote')}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div className="space-y-2 min-w-0">
              <label htmlFor={`${fieldId}-initial`} className="block text-sm font-medium text-neutral-700">
                {t('initialLabel')}
              </label>
              <select
                id={`${fieldId}-initial`}
                value={initial}
                onChange={(event) => handleInitialChange(event.target.value)}
                className="input-field bg-white"
              >
                <option value="">{t('initialAny')}</option>
                {LETTERS.map((letter) => (
                  <option
                    key={letter}
                    value={letter}
                    disabled={!availableInitials.has(letter)}
                  >
                    {letter}
                  </option>
                ))}
              </select>
            </div>

            <NumberStepper
              label={t('countLabel', { max: MAX_COUNT })}
              value={count}
              onChange={setCount}
              min={MIN_COUNT}
              max={MAX_COUNT}
            />
          </div>

          <label className="flex items-start gap-2.5 text-sm text-neutral-700 cursor-pointer">
            <input
              type="checkbox"
              checked={includeEpithet}
              onChange={(event) => handleEpithetChange(event.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-neutral-300 accent-primary-600 shrink-0"
            />
            <span dir="auto">{t('epithetToggle')}</span>
          </label>

          <button
            type="button"
            onClick={() => runGenerate()}
            className="btn btn-primary w-full"
          >
            {result ? t('regenerateButton') : t('generateButton')}
          </button>

          <p dir="auto" className="text-sm text-neutral-500">
            {t('realNameHint')}{' '}
            <LocalizedLink
              href="/random-name-generator"
              className="text-primary-700 underline underline-offset-2"
            >
              {t('realNameLink')}
            </LocalizedLink>
          </p>
        </div>

        {/* 结果与收藏区 */}
        <div className="lg:w-3/5 space-y-6 min-w-0">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
              {result && result.items.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  <ResultToolbar
                    getText={() => toPlainText(result.items)}
                    getCsv={() => toCsv(result.items)}
                    fileName="fantasy_names"
                    labels={toolbarLabels}
                  />
                  <button
                    type="button"
                    onClick={() => setResult(null)}
                    className="btn btn-secondary text-sm py-2 px-4 hover:text-red-600"
                  >
                    {t('clearButton')}
                  </button>
                </div>
              )}
            </div>

            <div
              className="min-h-[320px] bg-neutral-50 rounded-xl p-3 sm:p-4 space-y-3"
              aria-live="polite"
            >
              {result && result.items.length > 0 ? (
                <>
                  {result.items.length < count && (
                    <p dir="auto" className="text-sm text-neutral-600">
                      {t('limitedNotice', { available: result.items.length })}
                    </p>
                  )}
                  <ul
                    key={result.id}
                    className="grid gap-3 sm:grid-cols-2 animate-fade-in motion-reduce:animate-none"
                  >
                    {result.items.map(renderCard)}
                  </ul>
                </>
              ) : (
                <p
                  dir="auto"
                  className="min-h-[290px] flex items-center justify-center text-center text-neutral-500 px-4"
                >
                  {t('empty')}
                </p>
              )}
            </div>

            {isFavoritesFull && (
              <p
                role="status"
                className="rounded-lg bg-primary-50 border border-primary-200 px-4 py-3 text-sm text-primary-700"
              >
                {t('favoritesFull', { max: MAX_FAVORITES })}
              </p>
            )}
          </div>

          {/* 收藏区 */}
          <div className="space-y-3 pt-2 border-t border-neutral-100">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-neutral-800">
                {t('favoritesTitle', { count: favorites.length })}
              </h3>
              {favorites.length > 0 && (
                <button
                  type="button"
                  onClick={() => updateFavorites([])}
                  className="text-sm text-neutral-500 hover:text-red-600 underline underline-offset-2"
                >
                  {t('clearFavorites')}
                </button>
              )}
            </div>

            {favorites.length > 0 ? (
              <>
                <div className="max-h-96 overflow-y-auto rounded-xl bg-neutral-50 p-3">
                  <ul className="grid gap-3 sm:grid-cols-2">{favorites.map(renderCard)}</ul>
                </div>
                <ResultToolbar
                  getText={() => toPlainText(favorites)}
                  getCsv={() => toCsv(favorites)}
                  fileName="favorite_fantasy_names"
                  labels={toolbarLabels}
                />
              </>
            ) : (
              <p dir="auto" className="text-sm text-neutral-500">
                {t('favoritesEmpty', { max: MAX_FAVORITES })}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
