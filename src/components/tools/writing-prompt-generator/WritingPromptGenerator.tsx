'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { csvCell } from '@/utils/download';
import { useRoundTimer } from '../pictionary-word-generator/useRoundTimer';
import { CopyButton } from '../random-character-generator/CopyButton';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { SprintTimer } from './SprintTimer';
import { StoryMixCard } from './StoryMixCard';
import {
  GENRE_FILTERS,
  MAX_BATCH,
  MIN_BATCH,
  MIX_PARTS,
  buildPromptPool,
  drawPromptBatch,
  drawStoryMix,
  refKey,
  type Genre,
  type GenreFilter,
  type MixPart,
  type PromptBank,
  type PromptRef,
  type StoryMix,
  type StoryMixBank,
} from './prompts';
import {
  MAX_FAVORITES,
  loadFavorites,
  storeFavorites,
  type FavoriteTag,
  type SavedPrompt,
} from './storage';

type Mode = 'curated' | 'mix';

const DEFAULT_SPRINT_MS = 5 * 60 * 1000;

export function WritingPromptGenerator() {
  const t = useTranslations('tools.writingPromptGenerator.ui');
  const promptBank = t.raw('prompts') as PromptBank;
  const mixBank = t.raw('mix') as StoryMixBank;

  const [mode, setMode] = useState<Mode>('curated');
  const [genre, setGenre] = useState<GenreFilter>('all');
  const [batchCount, setBatchCount] = useState(1);

  const [curatedItems, setCuratedItems] = useState<PromptRef[]>([]);
  const [storyMix, setStoryMix] = useState<StoryMix | null>(null);
  const [locks, setLocks] = useState<MixPart[]>([]);
  const [used, setUsed] = useState<ReadonlySet<string>>(() => new Set<string>());
  const [isReshuffled, setIsReshuffled] = useState(false);

  const [favorites, setFavorites] = useState<SavedPrompt[]>([]);
  const [isFavoritesFull, setIsFavoritesFull] = useState(false);

  const timer = useRoundTimer(DEFAULT_SPRINT_MS);

  // 客户端挂载后再随机抽第一组并加载本地收藏，避免服务端与客户端水合不一致
  useEffect(() => {
    const initialCurated = drawPromptBatch(buildPromptPool(promptBank, 'all'), new Set(), 1);
    const initialMix = drawStoryMix(mixBank, initialCurated.used, null, MIX_PARTS);
    setCuratedItems(initialCurated.items);
    setStoryMix(initialMix.mix);
    setUsed(initialMix.used);
    setFavorites(loadFavorites());
    // 只在首次挂载时运行
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pool = useMemo(() => buildPromptPool(promptBank, genre), [promptBank, genre]);
  const remaining = useMemo(
    () => pool.filter((ref) => !used.has(refKey(ref))).length,
    [pool, used]
  );

  const openParts = MIX_PARTS.filter((part) => !locks.includes(part));
  const isAllLocked = mode === 'mix' && openParts.length === 0;

  const mixRows = storyMix
    ? MIX_PARTS.map((part) => ({ part, text: mixBank[part][storyMix[part].index] }))
    : [];

  const mixPlainText = mixRows
    .map(({ part, text }) => t('line', { label: t(`parts.${part}`), value: text }))
    .join('\n');

  const mixId = storyMix
    ? `mix:${MIX_PARTS.map((part) => storyMix[part].index).join('-')}`
    : '';

  const favoriteIds = useMemo(() => new Set(favorites.map((item) => item.id)), [favorites]);

  const tagLabel = (tag: FavoriteTag) =>
    tag === 'mix' ? t('modes.mix') : t(`genres.${tag}`);

  // ---------- 抽题与混搭 ----------

  const nextCurated = (nextGenre: GenreFilter, nextCount: number) => {
    const draw = drawPromptBatch(
      buildPromptPool(promptBank, nextGenre),
      used,
      nextCount,
      curatedItems
    );
    setCuratedItems(draw.items);
    setUsed(draw.used);
    setIsReshuffled(draw.reshuffled);
    setIsFavoritesFull(false);
  };

  const rerollMixParts = (parts: readonly MixPart[]) => {
    if (parts.length === 0) return;
    const draw = drawStoryMix(mixBank, used, storyMix, parts);
    setStoryMix(draw.mix);
    setUsed(draw.used);
    setIsFavoritesFull(false);
  };

  const handleGenerate = () => {
    if (mode === 'curated') {
      nextCurated(genre, batchCount);
      return;
    }
    rerollMixParts(openParts);
  };

  const handleGenreChange = (next: GenreFilter) => {
    if (next === genre) return;
    setGenre(next);
    nextCurated(next, batchCount);
  };

  const handleBatchCountChange = (next: number) => {
    setBatchCount(next);
    if (curatedItems.length > 0 && next !== curatedItems.length) {
      nextCurated(genre, next);
    }
  };

  const handleModeChange = (next: Mode) => {
    setMode(next);
    setIsReshuffled(false);
    setIsFavoritesFull(false);
  };

  const toggleLock = (part: MixPart) => {
    setLocks((prev) =>
      prev.includes(part) ? prev.filter((item) => item !== part) : [...prev, part]
    );
  };

  // ---------- 收藏 ----------

  const updateFavorites = (next: SavedPrompt[]) => {
    setFavorites(next);
    setIsFavoritesFull(false);
    storeFavorites(next);
  };

  const removeFavorite = (id: string) => {
    updateFavorites(favorites.filter((item) => item.id !== id));
  };

  const toggleFavorite = (entry: SavedPrompt) => {
    if (favoriteIds.has(entry.id)) {
      removeFavorite(entry.id);
    } else if (favorites.length >= MAX_FAVORITES) {
      setIsFavoritesFull(true);
    } else {
      updateFavorites([entry, ...favorites]);
    }
  };

  // ---------- 导出与复制 ----------

  const curatedExportText = () =>
    curatedItems
      .map((ref, index) => {
        const text = promptBank[ref.group as Genre][ref.index];
        return curatedItems.length > 1 ? `${index + 1}. ${text}` : text;
      })
      .join('\n\n');

  const curatedExportCsv = () => {
    const header = [t('csvGenre'), t('csvPrompt')];
    const rows = curatedItems.map((ref) => [
      t(`genres.${ref.group as Genre}`),
      promptBank[ref.group as Genre][ref.index],
    ]);
    return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
  };

  const mixExportCsv = () => {
    const header = MIX_PARTS.map((part) => t(`parts.${part}`));
    const row = mixRows.map((entry) => entry.text);
    return [header, row].map((r) => r.map(csvCell).join(',')).join('\n');
  };

  const favoritesExportText = () =>
    favorites.map((item, index) => `${index + 1}. [${tagLabel(item.tag)}]\n${item.text}`).join('\n\n');

  const favoritesExportCsv = () => {
    const header = [t('csvGenre'), t('csvPrompt')];
    const rows = favorites.map((item) => [tagLabel(item.tag), item.text]);
    return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
  };

  const toolbarLabels = {
    copy: t('copyAll'),
    copied: t('copied'),
    exportTxt: t('exportTxt'),
    exportCsv: t('exportCsv'),
  };

  const isMixSaved = Boolean(mixId) && favoriteIds.has(mixId);

  return (
    <div className="space-y-8">
      <div className="card p-6 bg-white">
        {/* 手机端顺序：设置 → 提示结果 → 冲刺计时；桌面端计时放左栏下方 */}
        <div className="grid gap-x-8 gap-y-6 lg:grid-cols-5 lg:grid-rows-[auto_1fr]">
          {/* 设置区 */}
          <div className="min-w-0 lg:col-span-2 space-y-5">
            <OptionToggle
              label={t('modeLabel')}
              value={mode}
              options={[
                { value: 'curated', label: t('modes.curated') },
                { value: 'mix', label: t('modes.mix') },
              ]}
              onChange={handleModeChange}
            />

            {mode === 'curated' ? (
              <>
                <fieldset className="space-y-2">
                  <legend className="block text-sm font-medium text-neutral-700">
                    {t('genreLabel')}
                  </legend>
                  <div className="flex flex-wrap gap-1.5">
                    {GENRE_FILTERS.map((item) => {
                      const isActive = item === genre;
                      return (
                        <button
                          key={item}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() => handleGenreChange(item)}
                          className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                            isActive
                              ? 'border-primary-600 bg-primary-50 text-primary-700 font-medium'
                              : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:text-neutral-900'
                          }`}
                        >
                          {t(`genres.${item}`)}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <NumberStepper
                  label={t('countLabel', { max: MAX_BATCH })}
                  value={batchCount}
                  onChange={handleBatchCountChange}
                  min={MIN_BATCH}
                  max={MAX_BATCH}
                />
              </>
            ) : (
              <div className="space-y-2">
                <p className="text-sm text-neutral-600">{t('mixDescription')}</p>
                {locks.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setLocks([])}
                    className="text-sm font-medium text-primary-700 underline underline-offset-2 hover:text-primary-800"
                  >
                    {t('unlockAll')}
                  </button>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={handleGenerate}
              disabled={isAllLocked}
              className="btn btn-primary w-full disabled:opacity-50"
            >
              {mode === 'curated' ? t('generateButton') : t('generateMixButton')}
            </button>

            <p className="text-sm text-neutral-500">
              {mode === 'curated'
                ? t('curatedHint')
                : isAllLocked
                  ? t('allLocked')
                  : t('mixHint')}
            </p>
          </div>

          {/* 结果区 */}
          <div className="min-w-0 lg:col-span-3 lg:row-span-2 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-baseline gap-2">
                <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
                {mode === 'curated' && (
                  <span className="text-sm text-neutral-500">
                    {t('remaining', { count: remaining })}
                  </span>
                )}
              </div>
              {((mode === 'curated' && curatedItems.length > 0) ||
                (mode === 'mix' && storyMix)) && (
                <ResultToolbar
                  getText={mode === 'curated' ? curatedExportText : () => mixPlainText}
                  getCsv={mode === 'curated' ? curatedExportCsv : mixExportCsv}
                  fileName={mode === 'curated' ? 'writing_prompts' : 'story_mix_prompt'}
                  labels={toolbarLabels}
                />
              )}
            </div>

            <div aria-live="polite" className="space-y-3">
              {mode === 'curated' ? (
                curatedItems.length === 0 ? (
                  <div className="min-h-[260px] rounded-2xl border-2 border-primary-200 bg-primary-50 p-6 flex items-center justify-center">
                    <p className="text-center text-neutral-500">{t('empty')}</p>
                  </div>
                ) : curatedItems.length === 1 ? (
                  (() => {
                    const ref = curatedItems[0];
                    const itemGenre = ref.group as Genre;
                    const text = promptBank[itemGenre][ref.index];
                    const id = refKey(ref);
                    const isSaved = favoriteIds.has(id);
                    return (
                      <div className="min-h-[260px] rounded-2xl border-2 border-primary-200 bg-primary-50 p-5 sm:p-7 flex flex-col justify-between gap-5">
                        <div className="space-y-4">
                          <span className="inline-block rounded-full bg-white px-3 py-1 text-xs font-semibold text-primary-700 shadow-sm">
                            {t(`genres.${itemGenre}`)}
                          </span>
                          <p
                            dir="auto"
                            className="text-xl sm:text-2xl font-bold text-neutral-900 leading-relaxed break-words"
                          >
                            {text}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => toggleFavorite({ id, tag: itemGenre, text })}
                            aria-pressed={isSaved}
                            className={`btn btn-secondary text-sm py-2 px-4 ${
                              isSaved ? 'text-primary-700' : ''
                            }`}
                          >
                            <span aria-hidden="true" className="me-1">
                              {isSaved ? '★' : '☆'}
                            </span>
                            {isSaved ? t('saved') : t('saveButton')}
                          </button>
                          <CopyButton
                            getText={() => text}
                            label={t('copyButton')}
                            copiedLabel={t('copied')}
                          />
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <ul className="space-y-3">
                    {curatedItems.map((ref, index) => {
                      const itemGenre = ref.group as Genre;
                      const text = promptBank[itemGenre][ref.index];
                      const id = refKey(ref);
                      const isSaved = favoriteIds.has(id);
                      return (
                        <li
                          key={id}
                          className="rounded-xl border border-primary-200 bg-primary-50/70 p-4 space-y-3 min-w-0"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span
                                dir="ltr"
                                className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary-600 text-xs font-bold text-white"
                              >
                                {index + 1}
                              </span>
                              <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-primary-700">
                                {t(`genres.${itemGenre}`)}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => toggleFavorite({ id, tag: itemGenre, text })}
                                aria-pressed={isSaved}
                                className={`btn btn-secondary text-xs py-1.5 px-3 ${
                                  isSaved ? 'text-primary-700' : ''
                                }`}
                              >
                                <span aria-hidden="true" className="me-1">
                                  {isSaved ? '★' : '☆'}
                                </span>
                                {isSaved ? t('saved') : t('saveButton')}
                              </button>
                              <CopyButton
                                getText={() => text}
                                label={t('copyButton')}
                                copiedLabel={t('copied')}
                              />
                            </div>
                          </div>
                          <p
                            dir="auto"
                            className="text-base sm:text-lg font-medium text-neutral-900 leading-relaxed break-words"
                          >
                            {text}
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                )
              ) : (
                <div className="min-h-[260px] rounded-2xl border-2 border-primary-200 bg-primary-50 p-5 sm:p-6 flex flex-col justify-between gap-5">
                  {storyMix ? (
                    <>
                      <StoryMixCard
                        rows={mixRows}
                        locks={locks}
                        onToggleLock={toggleLock}
                        onReroll={(part) => rerollMixParts([part])}
                      />
                      <div className="flex flex-wrap gap-2 pt-2 border-t border-primary-200/70">
                        <button
                          type="button"
                          onClick={() =>
                            toggleFavorite({ id: mixId, tag: 'mix', text: mixPlainText })
                          }
                          aria-pressed={isMixSaved}
                          className={`btn btn-secondary text-sm py-2 px-4 ${
                            isMixSaved ? 'text-primary-700' : ''
                          }`}
                        >
                          <span aria-hidden="true" className="me-1">
                            {isMixSaved ? '★' : '☆'}
                          </span>
                          {isMixSaved ? t('saved') : t('saveButton')}
                        </button>
                        <CopyButton
                          getText={() => mixPlainText}
                          label={t('copyButton')}
                          copiedLabel={t('copied')}
                        />
                      </div>
                    </>
                  ) : (
                    <p className="my-auto text-center text-neutral-500">{t('empty')}</p>
                  )}
                </div>
              )}
            </div>

            {(isReshuffled || isFavoritesFull) && (
              <p
                role="status"
                className="rounded-lg bg-primary-50 border border-primary-200 px-4 py-3 text-sm text-primary-700"
              >
                {isFavoritesFull ? t('favoritesFull', { max: MAX_FAVORITES }) : t('reshuffled')}
              </p>
            )}
          </div>

          {/* 写作冲刺倒计时 */}
          <div className="min-w-0 lg:col-span-2">
            <SprintTimer timer={timer} />
          </div>
        </div>
      </div>

      {/* 收藏夹 */}
      <section aria-labelledby="writing-prompt-favorites" className="card p-6 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="writing-prompt-favorites" className="text-lg font-medium text-neutral-900">
            {t('favoritesTitle')}{' '}
            <span className="text-sm font-normal text-neutral-500" dir="ltr">
              ({favorites.length}/{MAX_FAVORITES})
            </span>
          </h2>
          {favorites.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <ResultToolbar
                getText={favoritesExportText}
                getCsv={favoritesExportCsv}
                fileName="saved_writing_prompts"
                labels={toolbarLabels}
              />
              <button
                type="button"
                onClick={() => updateFavorites([])}
                className="btn btn-secondary text-sm py-2 px-4 hover:text-red-600"
              >
                {t('clearFavorites')}
              </button>
            </div>
          )}
        </div>

        {favorites.length === 0 ? (
          <p className="mt-3 text-sm text-neutral-500">
            {t('favoritesEmpty', { max: MAX_FAVORITES })}
          </p>
        ) : (
          <ul className="mt-4 grid gap-3 md:grid-cols-2 items-start">
            {favorites.map((item) => (
              <li
                key={item.id}
                className="min-w-0 flex flex-col gap-2 rounded-lg border border-neutral-200 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-700">
                    {tagLabel(item.tag)}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFavorite(item.id)}
                    className="shrink-0 text-sm text-neutral-500 underline hover:text-red-600"
                  >
                    {t('removeFavorite')}
                  </button>
                </div>
                <p
                  dir="auto"
                  className="min-w-0 whitespace-pre-line break-words text-sm text-neutral-800 leading-relaxed"
                >
                  {item.text}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
