'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { csvCell } from '@/utils/download';
import { loadSources } from '../random-name-generator/nameData';
import { sourceForLocale } from '../random-name-generator/nameLogic';
import {
  SOURCE_IDS,
  type NameSource,
  type SourceChoice,
} from '../random-name-generator/types';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { SurnameCard } from './SurnameCard';
import { MAX_FAVORITES, readFavorites, saveFavorites } from './favorites';
import { KINDS, findMeaning, sameMeaning } from './meanings';
import {
  SURNAME_FIRST,
  displaySurname,
  filterSurnames,
  initialOfSurname,
  pairWithFirstName,
  pickSurnames,
  surnameKey,
  type MeaningFilter,
  type PolishForm,
  type Surname,
} from './surnameLogic';

const MIN_COUNT = 1;
const MAX_COUNT = 50;
const DEFAULT_COUNT = 10;
const MAX_FIRST_NAME_LENGTH = 40;
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const LIST_SEPARATORS: Record<string, string> = { zh: '、', 'zh-Hant': '、', ja: '、', ar: '، ' };

/** 这些语言里语言名在句中小写，而下拉框里是首字母大写的 */
const LOWERCASE_LANGUAGE_NAMES = new Set(['es', 'fr', 'hu', 'it', 'pl', 'pt', 'sv', 'vi']);

function originInSentence(origin: string, locale: string): string {
  return LOWERCASE_LANGUAGE_NAMES.has(locale)
    ? origin.charAt(0).toLowerCase() + origin.slice(1)
    : origin;
}

interface Result {
  id: number;
  surnames: Surname[];
  /** 可用姓氏少于要求数量 */
  isLimited: boolean;
  /** 混合模式下有来源没加载成功 */
  isPartial: boolean;
}

const sourceIdsOf = (choice: SourceChoice) => (choice === 'mixed' ? SOURCE_IDS : [choice]);

export function LastNameGenerator() {
  const t = useTranslations('tools.lastNameGenerator.ui');
  const locale = useLocale();
  const fieldId = useId();

  const [source, setSource] = useState<SourceChoice>(() => sourceForLocale(locale));
  const [initial, setInitial] = useState('');
  const [filter, setFilter] = useState<MeaningFilter>('all');
  const [count, setCount] = useState(DEFAULT_COUNT);
  // 名字和波兰语形式只影响显示，修改后已生成的列表和收藏立即更新
  const [firstName, setFirstName] = useState('');
  const [polishForm, setPolishForm] = useState<PolishForm>('masculine');

  /** 当前来源已加载的数据，仅用于禁用没有姓氏的选项 */
  const [loaded, setLoaded] = useState<NameSource[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<'load' | 'noMatch' | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [favorites, setFavorites] = useState<Surname[]>([]);

  /** 递增的请求编号，加载期间改了设置或清空时丢弃旧请求 */
  const requestRef = useRef(0);

  useEffect(() => {
    setFavorites(readFavorites());
    return () => {
      requestRef.current += 1;
    };
  }, []);

  // 选中来源后提前加载数据；失败不提示，点击生成时会重试并给出提示
  useEffect(() => {
    let isCurrent = true;
    setLoaded(null);
    loadSources(sourceIdsOf(source))
      .then((data) => {
        if (isCurrent) setLoaded(data);
      })
      .catch(() => undefined);
    return () => {
      isCurrent = false;
    };
  }, [source]);

  const initials = useMemo(
    () => (loaded ? new Set(filterSurnames(loaded, filter).flat().map(initialOfSurname)) : null),
    [loaded, filter]
  );

  const displayOptions = { traditional: locale === 'zh-Hant', polishForm };
  const trimmedFirstName = firstName.trim().replace(/\s+/g, ' ');

  const cancelPending = () => {
    requestRef.current += 1;
    setIsLoading(false);
    setError(null);
  };

  /** 修改筛选：取消未完成的加载并清掉旧提示 */
  const change = <T,>(setter: (value: T) => void) => (value: T) => {
    cancelPending();
    setter(value);
  };

  const handleGenerate = async () => {
    const requestId = ++requestRef.current;
    const ids = sourceIdsOf(source);
    setError(null);
    setIsLoading(true);

    try {
      const data = await loadSources(ids);
      if (requestRef.current !== requestId) return;

      const surnames = pickSurnames(filterSurnames(data, filter), initial, count);
      setLoaded(data);
      setIsLoading(false);
      if (surnames.length === 0) {
        setError('noMatch');
        return;
      }
      setResult({
        id: requestId,
        surnames,
        isLimited: surnames.length < count,
        isPartial: data.length < ids.length,
      });
    } catch {
      if (requestRef.current !== requestId) return;
      setIsLoading(false);
      setError('load');
    }
  };

  const handleClear = () => {
    cancelPending();
    setResult(null);
  };

  const favoriteKeys = useMemo(() => new Set(favorites.map(surnameKey)), [favorites]);

  const updateFavorites = (next: Surname[]) => {
    setFavorites(next);
    saveFavorites(next);
  };

  const toggleFavorite = (item: Surname) => {
    const key = surnameKey(item);
    updateFavorites(
      favoriteKeys.has(key)
        ? favorites.filter((favorite) => surnameKey(favorite) !== key)
        : [item, ...favorites].slice(0, MAX_FAVORITES)
    );
  };

  const fullNameOf = (item: Surname) =>
    trimmedFirstName ? pairWithFirstName(trimmedFirstName, item, displayOptions) : '';

  /** 每行一个姓氏；填了名字时后面附上搭配 */
  const toPlainText = (items: readonly Surname[]) =>
    items
      .map((item) => {
        const surname = displaySurname(item, displayOptions);
        const label = item.roman ? `${surname} (${item.roman})` : surname;
        const fullName = fullNameOf(item);
        return fullName ? `${label} – ${fullName}` : label;
      })
      .join('\n');

  const toCsv = (items: readonly Surname[]) => {
    const header = [
      t('csvSurname'),
      t('csvRoman'),
      t('csvOrigin'),
      t('csvKind'),
      t('csvMeaning'),
      ...(trimmedFirstName ? [t('csvFullName')] : []),
    ];
    const rows = items.map((item) => {
      const meaning = findMeaning(item.source, item.text);
      return [
        displaySurname(item, displayOptions),
        item.roman,
        t(`origins.${item.source}`),
        meaning ? t(`kinds.${meaning.kind}`) : '',
        meaning ? t(`meanings.${meaning.meaning}`) : '',
        ...(trimmedFirstName ? [fullNameOf(item)] : []),
      ];
    });
    return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
  };

  const toolbarLabels = {
    copy: t('copyButton'),
    copied: t('copied'),
    exportTxt: t('exportTxt'),
    exportCsv: t('exportCsv'),
  };

  /** “Schmidt（德语）”，用双向隔离符保证阿拉伯语与拉丁字母混排时顺序正确 */
  const nameWithOrigin = (item: Surname) => {
    const name = [displaySurname(item, displayOptions), item.roman].filter(Boolean).join(' ');
    return t('nameWithOrigin', {
      name: `\u2068${name}\u2069`,
      origin: originInSentence(t(`origins.${item.source}`), locale),
    });
  };
  const listSeparator = LIST_SEPARATORS[locale] ?? ', ';

  const renderSurname = (item: Surname) => {
    const key = surnameKey(item);
    const surname = displaySurname(item, displayOptions);
    const isFavorite = favoriteKeys.has(key);
    const meaning = findMeaning(item.source, item.text);
    const related = meaning ? sameMeaning(meaning) : [];
    const notes = [
      ...(meaning?.root ? [t('rootNote', { root: meaning.root })] : []),
      ...(related.length > 0
        ? [t('sameMeaningNote', { names: related.map(nameWithOrigin).join(listSeparator) })]
        : []),
      // 指定了女性形式时姓氏本身已经是女性形式，不再重复说明
      ...(item.source === 'pl' && item.alt && polishForm === 'masculine'
        ? [t('feminineNote', { name: item.alt })]
        : []),
    ];

    return (
      <SurnameCard
        key={key}
        surname={surname}
        roman={item.roman}
        lang={item.source === 'zh' && locale === 'zh-Hant' ? 'zh-Hant' : item.source}
        fullName={fullNameOf(item)}
        caption={[
          t(`origins.${item.source}`),
          ...(meaning ? [t(`kinds.${meaning.kind}`)] : []),
        ].join(' · ')}
        meaning={meaning ? t(`meanings.${meaning.meaning}`) : undefined}
        notes={notes}
        isFavorite={isFavorite}
        favoriteLabel={t(isFavorite ? 'removeFavorite' : 'addFavorite', { name: surname })}
        onToggleFavorite={() => toggleFavorite(item)}
      />
    );
  };

  const hasPolish =
    source === 'pl' || [...(result?.surnames ?? []), ...favorites].some((item) => item.source === 'pl');
  const orderNote =
    source === 'mixed' ? 'orderMixed' : SURNAME_FIRST.has(source) ? 'orderSurnameFirst' : 'orderFirstNameFirst';

  const labelClass = 'block text-sm font-medium text-neutral-700';

  return (
    <div className="card p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置 */}
        <div className="lg:w-2/5 space-y-4 min-w-0">
          <div className="grid grid-cols-2 gap-3 items-end">
            <div className="space-y-2 min-w-0">
              <label htmlFor={`${fieldId}-origin`} className={labelClass}>
                {t('originLabel')}
              </label>
              <select
                id={`${fieldId}-origin`}
                value={source}
                onChange={(event) => change(setSource)(event.target.value as SourceChoice)}
                className="input-field bg-white"
              >
                <option value="mixed">{t('originMixed')}</option>
                {SOURCE_IDS.map((id) => (
                  <option key={id} value={id}>
                    {t(`origins.${id}`)}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2 min-w-0">
              <label htmlFor={`${fieldId}-initial`} className={labelClass}>
                {t('initialLabel')}
              </label>
              <select
                id={`${fieldId}-initial`}
                value={initial}
                onChange={(event) => change(setInitial)(event.target.value)}
                className="input-field bg-white"
              >
                <option value="">{t('initialAny')}</option>
                {LETTERS.map((letter) => (
                  <option
                    key={letter}
                    value={letter}
                    disabled={initials ? !initials.has(letter) : false}
                  >
                    {letter}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor={`${fieldId}-meaning`} className={labelClass}>
              {t('filterLabel')}
            </label>
            <select
              id={`${fieldId}-meaning`}
              value={filter}
              onChange={(event) => change(setFilter)(event.target.value as MeaningFilter)}
              className="input-field bg-white"
            >
              <option value="all">{t('filterAll')}</option>
              <option value="meaning">{t('filterMeaning')}</option>
              {KINDS.map((kind) => (
                <option key={kind} value={kind}>
                  {t('filterKind', { kind: t(`kinds.${kind}`) })}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor={`${fieldId}-first`} className={labelClass}>
              {t('firstNameLabel')}
            </label>
            <input
              id={`${fieldId}-first`}
              type="text"
              dir="auto"
              value={firstName}
              maxLength={MAX_FIRST_NAME_LENGTH}
              autoComplete="off"
              spellCheck={false}
              onChange={(event) => setFirstName(event.target.value)}
              placeholder={t('firstNamePlaceholder')}
              aria-describedby={`${fieldId}-order`}
              className="input-field bg-white"
            />
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <NumberStepper
              label={t('countLabel', { max: MAX_COUNT })}
              value={count}
              onChange={change(setCount)}
              min={MIN_COUNT}
              max={MAX_COUNT}
            />
            <button
              type="button"
              onClick={handleGenerate}
              aria-disabled={isLoading}
              className="btn btn-primary grow basis-48 aria-disabled:opacity-70"
            >
              {isLoading ? t('loading') : result ? t('regenerateButton') : t('generateButton')}
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
            >
              <p>{t(error === 'load' ? 'errorLoad' : 'errorNoMatch')}</p>
              {error === 'load' && (
                <button
                  type="button"
                  onClick={handleGenerate}
                  className="mt-2 font-medium underline underline-offset-2"
                >
                  {t('retryButton')}
                </button>
              )}
            </div>
          )}

          <p id={`${fieldId}-order`} dir="auto" className="text-sm text-neutral-600">
            {t(orderNote)}
          </p>

          {hasPolish && (
            <OptionToggle
              label={t('polishLabel')}
              value={polishForm}
              options={[
                { value: 'masculine', label: t('polishMasculine') },
                { value: 'feminine', label: t('polishFeminine') },
              ]}
              onChange={setPolishForm}
            />
          )}

          <p dir="auto" className="text-sm text-neutral-500">
            {t('initialHint')}
          </p>
          <p dir="auto" className="text-sm text-neutral-500">
            {t('fullNameHint')}{' '}
            <LocalizedLink
              href="/random-name-generator"
              className="text-primary-700 underline underline-offset-2"
            >
              {t('fullNameLink')}
            </LocalizedLink>
          </p>
        </div>

        {/* 结果 */}
        <div className="lg:w-3/5 space-y-6 min-w-0">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
              {result && (
                <div className="flex flex-wrap gap-2">
                  <ResultToolbar
                    getText={() => toPlainText(result.surnames)}
                    getCsv={() => toCsv(result.surnames)}
                    fileName="random_last_names"
                    labels={toolbarLabels}
                  />
                  <button
                    type="button"
                    onClick={handleClear}
                    className="btn btn-secondary text-sm py-2 px-4 hover:text-red-600"
                  >
                    {t('clearButton')}
                  </button>
                </div>
              )}
            </div>

            <div
              className="min-h-[340px] bg-neutral-50 rounded-lg p-3 sm:p-4 space-y-3"
              aria-live="polite"
              aria-busy={isLoading}
            >
              {result ? (
                <>
                  {result.isLimited && (
                    <p dir="auto" className="text-sm text-neutral-600">
                      {t('limitedNotice', { available: result.surnames.length })}
                    </p>
                  )}
                  {result.isPartial && (
                    <p dir="auto" className="text-sm text-neutral-600">
                      {t('partialNotice')}
                    </p>
                  )}
                  <ul
                    key={result.id}
                    className="grid gap-3 sm:grid-cols-2 animate-fade-in motion-reduce:animate-none"
                  >
                    {result.surnames.map(renderSurname)}
                  </ul>
                </>
              ) : (
                <p
                  dir="auto"
                  className="min-h-[308px] flex items-center justify-center text-center text-neutral-500 px-4"
                >
                  {isLoading ? t('loading') : t('empty')}
                </p>
              )}
            </div>
          </div>

          {/* 收藏 */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-medium text-neutral-700">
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
                <div className="max-h-96 overflow-y-auto rounded-lg bg-neutral-50 p-3">
                  <ul className="grid gap-3 sm:grid-cols-2">{favorites.map(renderSurname)}</ul>
                </div>
                <ResultToolbar
                  getText={() => toPlainText(favorites)}
                  getCsv={() => toCsv(favorites)}
                  fileName="favorite_last_names"
                  labels={toolbarLabels}
                />
              </>
            ) : (
              <p dir="auto" className="text-sm text-neutral-500">
                {t('favoritesEmpty')}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
