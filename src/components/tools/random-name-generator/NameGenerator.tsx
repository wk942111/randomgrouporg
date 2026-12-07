'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import { NameCard } from './NameCard';
import { MAX_FAVORITES, favoriteKey, readFavorites, saveFavorites } from './favorites';
import { loadSources } from './nameData';
import {
  availableInitials,
  formatName,
  generateNames,
  hasGenderedSurnames,
  sourceForLocale,
} from './nameLogic';
import {
  SOURCE_IDS,
  type GenderChoice,
  type GeneratedName,
  type NameSource,
  type OutputMode,
  type SourceChoice,
} from './types';

const MIN_COUNT = 1;
const MAX_COUNT = 100;
const DEFAULT_COUNT = 10;
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

interface Result {
  id: number;
  names: GeneratedName[];
  /** 可用名字少于要求数量 */
  isLimited: boolean;
  /** 混合模式下有来源没加载成功 */
  isPartial: boolean;
}

const sourceIdsOf = (choice: SourceChoice) => (choice === 'mixed' ? SOURCE_IDS : [choice]);

export function NameGenerator() {
  const t = useTranslations('tools.nameGenerator.ui');
  const locale = useLocale();
  const fieldId = useId();

  const [source, setSource] = useState<SourceChoice>(() => sourceForLocale(locale));
  const [gender, setGender] = useState<GenderChoice>('any');
  const [output, setOutput] = useState<OutputMode>('full');
  const [initial, setInitial] = useState('');
  const [doubleSurname, setDoubleSurname] = useState(true);
  const [count, setCount] = useState(DEFAULT_COUNT);

  /** 当前来源已加载的数据，仅用于禁用没有名字的首字母 */
  const [loaded, setLoaded] = useState<NameSource[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<'load' | 'noMatch' | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [favorites, setFavorites] = useState<GeneratedName[]>([]);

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

  // 仅姓时只有波兰语的姓分性别，其他来源隐藏性别选项
  const showGender = output !== 'surname' || (source !== 'mixed' && hasGenderedSurnames(source));
  const effectiveGender: GenderChoice = showGender ? gender : 'any';
  const showDoubleSurname = source === 'es' && output === 'full';

  const initials = useMemo(
    () => (loaded ? availableInitials(loaded, effectiveGender, output) : null),
    [loaded, effectiveGender, output]
  );

  const cancelPending = () => {
    requestRef.current += 1;
    setIsLoading(false);
    setError(null);
  };

  /** 修改设置：取消未完成的加载并清掉旧提示 */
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

      const names = generateNames(data, {
        gender: effectiveGender,
        output,
        initial,
        count,
        doubleSurname,
        traditional: locale === 'zh-Hant',
      });
      setLoaded(data);
      setIsLoading(false);
      if (names.length === 0) {
        setError('noMatch');
        return;
      }
      setResult({
        id: requestId,
        names,
        isLimited: names.length < count,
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

  const favoriteKeys = useMemo(() => new Set(favorites.map(favoriteKey)), [favorites]);

  const updateFavorites = (next: GeneratedName[]) => {
    setFavorites(next);
    saveFavorites(next);
  };

  const toggleFavorite = (name: GeneratedName) => {
    const key = favoriteKey(name);
    updateFavorites(
      favoriteKeys.has(key)
        ? favorites.filter((item) => favoriteKey(item) !== key)
        : [name, ...favorites].slice(0, MAX_FAVORITES)
    );
  };

  const toPlainText = (names: readonly GeneratedName[]) => names.map(formatName).join('\n');

  const toCsv = (names: readonly GeneratedName[]) => {
    const header = [
      t('csvName'),
      t('csvRoman'),
      t('csvGiven'),
      t('csvSurname'),
      t('csvOrigin'),
      t('csvGender'),
    ];
    const rows = names.map((name) => [
      name.text,
      name.roman,
      name.given,
      name.surname,
      t(`origins.${name.source}`),
      name.gender ? t(`genders.${name.gender}`) : '',
    ]);
    return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
  };

  const toolbarLabels = {
    copy: t('copyButton'),
    copied: t('copied'),
    exportTxt: t('exportTxt'),
    exportCsv: t('exportCsv'),
  };

  const renderNames = (names: readonly GeneratedName[]) => (
    <ul className="grid gap-3 sm:grid-cols-2">
      {names.map((name) => {
        const isFavorite = favoriteKeys.has(favoriteKey(name));
        return (
          <NameCard
            key={favoriteKey(name)}
            name={name}
            lang={name.source === 'zh' && locale === 'zh-Hant' ? 'zh-Hant' : name.source}
            caption={[
              t(`origins.${name.source}`),
              ...(name.gender ? [t(`genders.${name.gender}`)] : []),
            ].join(' · ')}
            isFavorite={isFavorite}
            favoriteLabel={t(isFavorite ? 'removeFavorite' : 'addFavorite', { name: name.text })}
            onToggleFavorite={() => toggleFavorite(name)}
          />
        );
      })}
    </ul>
  );

  return (
    <div className="card p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置 */}
        <div className="lg:w-2/5 space-y-6 min-w-0">
          <div className="space-y-2">
            <label
              htmlFor={`${fieldId}-origin`}
              className="block text-sm font-medium text-neutral-700"
            >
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

          <OptionToggle
            label={t('outputLabel')}
            value={output}
            options={[
              { value: 'full', label: t('outputs.full') },
              { value: 'given', label: t('outputs.given') },
              { value: 'surname', label: t('outputs.surname') },
            ]}
            onChange={change(setOutput)}
          />

          {showGender && (
            <OptionToggle
              label={t('genderLabel')}
              value={gender}
              options={[
                { value: 'any', label: t('genders.any') },
                { value: 'female', label: t('genders.female') },
                { value: 'male', label: t('genders.male') },
              ]}
              onChange={change(setGender)}
            />
          )}

          {showDoubleSurname && (
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={doubleSurname}
                onChange={(event) => change(setDoubleSurname)(event.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-primary-600"
              />
              <span className="text-sm font-medium text-neutral-700">{t('doubleSurname')}</span>
            </label>
          )}

          <div className="space-y-2">
            <label
              htmlFor={`${fieldId}-initial`}
              className="block text-sm font-medium text-neutral-700"
            >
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
                <option key={letter} value={letter} disabled={initials ? !initials.has(letter) : false}>
                  {letter}
                </option>
              ))}
            </select>
            <p className="text-sm text-neutral-500">{t('initialHint')}</p>
          </div>

          <NumberStepper
            label={t('countLabel')}
            value={count}
            onChange={change(setCount)}
            min={MIN_COUNT}
            max={MAX_COUNT}
            hint={t('countHint', { max: MAX_COUNT })}
          />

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

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isLoading}
              className="btn btn-primary flex-1 sm:flex-none disabled:opacity-70"
            >
              {isLoading ? t('loading') : result ? t('regenerateButton') : t('generateButton')}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="btn btn-secondary flex-1 sm:flex-none hover:text-red-600"
            >
              {t('clearButton')}
            </button>
          </div>
        </div>

        {/* 结果 */}
        <div className="lg:w-3/5 space-y-6 min-w-0">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
              {result && (
                <ResultToolbar
                  getText={() => toPlainText(result.names)}
                  getCsv={() => toCsv(result.names)}
                  fileName="random_names"
                  labels={toolbarLabels}
                />
              )}
            </div>

            <div
              className="min-h-[300px] bg-neutral-50 rounded-lg p-4 space-y-3"
              aria-live="polite"
              aria-busy={isLoading}
            >
              {result ? (
                <>
                  {result.isLimited && (
                    <p className="text-sm text-neutral-600">
                      {t('limitedNotice', { available: result.names.length })}
                    </p>
                  )}
                  {result.isPartial && (
                    <p className="text-sm text-neutral-600">{t('partialNotice')}</p>
                  )}
                  <div key={result.id} className="animate-fade-in motion-reduce:animate-none">
                    {renderNames(result.names)}
                  </div>
                </>
              ) : (
                <div className="h-[268px] flex items-center justify-center text-center text-neutral-500 px-4">
                  {isLoading ? t('loading') : t('empty')}
                </div>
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
                  {renderNames(favorites)}
                </div>
                <ResultToolbar
                  getText={() => toPlainText(favorites)}
                  getCsv={() => toCsv(favorites)}
                  fileName="favorite_names"
                  labels={toolbarLabels}
                />
              </>
            ) : (
              <p className="text-sm text-neutral-500">{t('favoritesEmpty')}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
