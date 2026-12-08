'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { NumberStepper } from '@/components/tools/shared/NumberStepper';
import { OptionToggle } from '@/components/tools/shared/OptionToggle';
import { ResultToolbar } from '@/components/tools/shared/ResultToolbar';
import { IconButton } from '@/components/tools/team-name-generator/NameActions';
import { copyText } from '@/utils/download';
import { ENGLISH_BANK } from './banks/en';
import { MAX_FAVORITES, loadFavorites, storeFavorites } from './favorites';
import { STYLE_FILTERS, type StyleFilter, type WordBank } from './types';
import {
  BATCH_SIZE,
  DEFAULT_LENGTH,
  MAX_LENGTH,
  MIN_LENGTH,
  generateUsernames,
  isKeywordAllowed,
  parseKeyword,
  type LetterCase,
  type Separator,
} from './usernames';

type SeparatorOption = 'none' | 'underscore' | 'dot' | 'hyphen';
type WordSource = 'mixed' | 'local' | 'english';

const SEPARATORS: Record<SeparatorOption, Separator> = {
  none: '',
  underscore: '_',
  dot: '.',
  hyphen: '-',
};
const SEPARATOR_OPTIONS = Object.keys(SEPARATORS) as SeparatorOption[];
const LETTER_CASES: LetterCase[] = ['camel', 'lower'];
const WORD_SOURCES: WordSource[] = ['mixed', 'local', 'english'];

interface UsernameGeneratorProps {
  /** 当前语言的本地词库，由服务端传入；英语页面没有 */
  localBank?: WordBank;
}

export function UsernameGenerator({ localBank }: UsernameGeneratorProps) {
  const t = useTranslations('tools.usernameGenerator.ui');
  const locale = useLocale();
  const keywordId = useId();

  const [style, setStyle] = useState<StyleFilter>('any');
  const [keywordInput, setKeywordInput] = useState('');
  const [maxLength, setMaxLength] = useState(DEFAULT_LENGTH);
  const [separator, setSeparator] = useState<SeparatorOption>('none');
  const [letterCase, setLetterCase] = useState<LetterCase>('camel');
  const [hasNumber, setHasNumber] = useState(false);
  const [wordSource, setWordSource] = useState<WordSource>('mixed');
  // null 表示还没有生成过；空数组表示当前条件下生成不出来
  const [names, setNames] = useState<string[] | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isFavoritesFull, setIsFavoritesFull] = useState(false);
  const [copiedName, setCopiedName] = useState<string | null>(null);
  // 最近显示过的用户名，连续点击时优先给出没见过的
  const seenRef = useRef<Set<string>>(new Set());
  const copyTimerRef = useRef<number>();

  const keyword = parseKeyword(keywordInput, locale);
  const isKeywordEmpty = keywordInput.trim() === '';
  const isKeywordUnreadable = !isKeywordEmpty && keyword.length === 0;
  const isKeywordBlocked = !isKeywordAllowed(keyword);
  const hasKeywordError = isKeywordUnreadable || isKeywordBlocked;

  const handleGenerate = () => {
    if (hasKeywordError) return;
    const banks = [
      ...(localBank && wordSource === 'local' ? [] : [ENGLISH_BANK]),
      ...(localBank && wordSource !== 'english' ? [localBank] : []),
    ];
    const result = generateUsernames(
      { style, keyword, maxLength, separator: SEPARATORS[separator], letterCase, hasNumber },
      banks,
      seenRef.current
    );
    // 出现了旧名字，说明当前条件下的新名字已经用完，重新开始记录
    if (result.some((name) => seenRef.current.has(name))) seenRef.current = new Set();
    result.forEach((name) => seenRef.current.add(name));
    setNames(result);
  };

  // 挂载后再生成第一批并读取收藏，避免与服务端渲染不一致
  useEffect(() => {
    handleGenerate();
    setFavorites(loadFavorites());
    return () => window.clearTimeout(copyTimerRef.current);
    // 只在挂载时执行一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCopy = async (name: string) => {
    const isSuccess = await copyText(name);
    setCopiedName(isSuccess ? name : null);
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedName(null), 2000);
  };

  const updateFavorites = (next: string[]) => {
    setFavorites(next);
    setIsFavoritesFull(false);
    storeFavorites(next);
  };

  const removeFavorite = (name: string) =>
    updateFavorites(favorites.filter((favorite) => favorite !== name));

  const toggleFavorite = (name: string) => {
    if (favorites.includes(name)) removeFavorite(name);
    else if (favorites.length >= MAX_FAVORITES) setIsFavoritesFull(true);
    else updateFavorites([name, ...favorites]);
  };

  const renderCopyButton = (name: string) => (
    <IconButton
      icon={copiedName === name ? 'check' : 'copy'}
      label={copiedName === name ? t('copied') : t('copyName', { name })}
      onClick={() => handleCopy(name)}
    />
  );

  const getKeywordHint = () => {
    if (isKeywordUnreadable) return t('keywordUnreadable');
    if (isKeywordBlocked) return t('keywordBlocked');
    if (isKeywordEmpty && style === 'professional') return t('professionalHint');
    return t('keywordHint');
  };

  const toolbarLabels = {
    copy: t('copyAll'),
    copied: t('copied'),
    exportTxt: t('exportTxt'),
  };

  return (
    <div className="space-y-8">
      <div className="card p-6 bg-white">
        {/* 风格、关键词和主按钮；次要设置收进 details */}
        <div className="space-y-5">
          <fieldset className="space-y-2">
            <legend className="block text-sm font-medium text-neutral-700">
              {t('styleLabel')}
            </legend>
            <div className="flex flex-wrap gap-2">
              {STYLE_FILTERS.map((value) => {
                const isActive = value === style;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setStyle(value)}
                    className={`px-3 sm:px-4 py-1.5 text-sm rounded-full border transition-colors ${
                      isActive
                        ? 'bg-primary-600 border-primary-600 text-white'
                        : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
                    }`}
                  >
                    {t(`styles.${value}`)}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="space-y-2">
            <label htmlFor={keywordId} className="block text-sm font-medium text-neutral-700">
              {t('keywordLabel')}
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                id={keywordId}
                type="text"
                dir="auto"
                value={keywordInput}
                maxLength={MAX_LENGTH}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                aria-invalid={hasKeywordError}
                aria-describedby={`${keywordId}-hint`}
                onChange={(event) => setKeywordInput(event.target.value)}
                onKeyDown={(event) => {
                  // 输入法选词时的回车不触发生成
                  if (event.key === 'Enter' && !event.nativeEvent.isComposing) handleGenerate();
                }}
                placeholder={t('keywordPlaceholder')}
                className="input-field min-w-0 sm:flex-1"
              />
              <button
                type="button"
                onClick={handleGenerate}
                disabled={hasKeywordError}
                className="btn btn-primary sm:w-2/5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {t('generateButton')}
              </button>
            </div>
            <p
              id={`${keywordId}-hint`}
              dir="auto"
              role={hasKeywordError ? 'alert' : undefined}
              className={`text-sm ${hasKeywordError ? 'text-red-600' : 'text-neutral-500'}`}
            >
              {getKeywordHint()}
            </p>
          </div>

          <details className="rounded-lg border border-neutral-200">
            <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-neutral-700">
              {t('optionsTitle')}
            </summary>
            <div className="flex flex-col md:flex-row md:flex-wrap gap-x-8 gap-y-5 px-4 pb-4 pt-1">
              <NumberStepper
                label={t('maxLengthLabel')}
                value={maxLength}
                onChange={(value) => setMaxLength(Math.round(value))}
                min={MIN_LENGTH}
                max={MAX_LENGTH}
              />
              <OptionToggle
                label={t('separatorLabel')}
                value={separator}
                options={SEPARATOR_OPTIONS.map((value) => ({
                  value,
                  label: t(`separators.${value}`),
                }))}
                onChange={setSeparator}
              />
              <OptionToggle
                label={t('caseLabel')}
                value={letterCase}
                options={LETTER_CASES.map((value) => ({ value, label: t(`cases.${value}`) }))}
                onChange={setLetterCase}
              />
              {localBank && (
                <OptionToggle
                  label={t('wordsLabel')}
                  value={wordSource}
                  options={WORD_SOURCES.map((value) => ({ value, label: t(`words.${value}`) }))}
                  onChange={setWordSource}
                />
              )}
              <label className="flex items-center gap-2 text-sm text-neutral-700 md:self-end md:py-3">
                <input
                  type="checkbox"
                  checked={hasNumber}
                  onChange={(event) => setHasNumber(event.target.checked)}
                  className="h-4 w-4 shrink-0 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                />
                {t('numberLabel')}
              </label>
            </div>
          </details>
        </div>

        {/* 结果 */}
        <div className="mt-6 border-t border-neutral-100 pt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
            {names && names.length > 0 && (
              <ResultToolbar
                getText={() => names.join('\n')}
                fileName="usernames"
                labels={toolbarLabels}
              />
            )}
          </div>

          <div className="min-h-[320px] space-y-4" aria-live="polite">
            {names && names.length > 0 && names.length < BATCH_SIZE && (
              <p
                dir="auto"
                className="rounded-lg bg-primary-50 border border-primary-200 px-4 py-3 text-sm text-primary-700"
              >
                {t('limitedNotice', { count: names.length, total: BATCH_SIZE })}
              </p>
            )}
            {!names || names.length === 0 ? (
              <p
                dir="auto"
                className="min-h-[320px] flex items-center justify-center rounded-xl border border-dashed border-neutral-200 p-6 text-center text-neutral-500"
              >
                {names ? t('noneNotice') : t('empty')}
              </p>
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {names.map((name) => {
                  const isSaved = favorites.includes(name);
                  return (
                    <li
                      key={name}
                      className="min-w-0 flex items-center justify-between gap-2 rounded-lg border border-neutral-200 ps-4 pe-2 py-2"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-neutral-900 break-all">
                          <bdi dir="ltr">{name}</bdi>
                        </p>
                        <p className="text-xs text-neutral-500" dir="auto">
                          {t('characterCount', { count: name.length })}
                        </p>
                      </div>
                      <span className="flex shrink-0">
                        {renderCopyButton(name)}
                        <IconButton
                          icon="star"
                          label={t('saveName', { name })}
                          onClick={() => toggleFavorite(name)}
                          isPressed={isSaved}
                          isFilled={isSaved}
                        />
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {isFavoritesFull && (
            <p
              role="status"
              dir="auto"
              className="rounded-lg bg-primary-50 border border-primary-200 px-4 py-3 text-sm text-primary-700"
            >
              {t('favoritesFull', { max: MAX_FAVORITES })}
            </p>
          )}
          <p className="text-sm text-neutral-500" dir="auto">
            {t('availabilityNote')}
          </p>
        </div>
      </div>

      {/* 收藏 */}
      <section aria-labelledby="username-favorites" className="card p-6 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="username-favorites" className="text-lg font-medium text-neutral-900">
            {t('favoritesTitle')}{' '}
            <span className="text-sm font-normal text-neutral-500" dir="ltr">
              ({favorites.length}/{MAX_FAVORITES})
            </span>
          </h2>
          {favorites.length > 0 && (
            <ResultToolbar
              getText={() => favorites.join('\n')}
              fileName="saved_usernames"
              labels={toolbarLabels}
            />
          )}
        </div>

        {favorites.length === 0 ? (
          <p className="mt-3 text-sm text-neutral-500" dir="auto">
            {t('favoritesEmpty')}
          </p>
        ) : (
          <ul className="mt-4 flex flex-wrap gap-2">
            {favorites.map((name) => (
              <li
                key={name}
                className="max-w-full inline-flex items-center rounded-lg border border-neutral-200 ps-3"
              >
                <span className="min-w-0 text-sm text-neutral-900 break-all">
                  <bdi dir="ltr">{name}</bdi>
                </span>
                {renderCopyButton(name)}
                <IconButton
                  icon="remove"
                  label={t('removeFavorite', { name })}
                  onClick={() => removeFavorite(name)}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
