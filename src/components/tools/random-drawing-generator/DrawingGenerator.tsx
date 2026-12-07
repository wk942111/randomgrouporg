'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRoundTimer } from '../pictionary-word-generator/useRoundTimer';
import { CopyButton } from '../random-character-generator/CopyButton';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { DrawingChallenge } from './DrawingChallenge';
import { LevelPicker } from './LevelPicker';
import { MixCard } from './MixCard';
import { PracticeTimer } from './PracticeTimer';
import {
  PARTS,
  buildIdeaPool,
  drawItem,
  drawMix,
  refKey,
  type IdeaBank,
  type ItemRef,
  type Level,
  type LevelFilter,
  type Mix,
  type MixBank,
  type Part,
} from './ideas';
import { MAX_FAVORITES, loadFavorites, storeFavorites } from './storage';

type Mode = 'ideas' | 'mix';

const DEFAULT_TIMER_MS = 5 * 60 * 1000;

export function DrawingGenerator() {
  const t = useTranslations('tools.drawingGenerator.ui');
  const ideaBank = t.raw('ideas') as IdeaBank;
  const mixBank = t.raw('mix') as MixBank;

  const [mode, setMode] = useState<Mode>('ideas');
  const [level, setLevel] = useState<LevelFilter>('all');
  const [hasTwist, setHasTwist] = useState(true);

  const [idea, setIdea] = useState<ItemRef | null>(null);
  const [mix, setMix] = useState<Mix | null>(null);
  const [locks, setLocks] = useState<Part[]>([]);
  const [used, setUsed] = useState<ReadonlySet<string>>(() => new Set<string>());
  const [isReshuffled, setIsReshuffled] = useState(false);

  const [favorites, setFavorites] = useState<string[]>([]);
  const [isFavoritesFull, setIsFavoritesFull] = useState(false);

  const timer = useRoundTimer(DEFAULT_TIMER_MS);

  // 挂载后再抽第一条并读取收藏，避免与服务端渲染不一致
  useEffect(() => {
    const ideaDraw = drawItem(buildIdeaPool(ideaBank, 'all'), new Set());
    const mixDraw = drawMix(mixBank, ideaDraw.used, null, PARTS);
    setIdea(ideaDraw.item);
    setMix(mixDraw.mix);
    setUsed(mixDraw.used);
    setFavorites(loadFavorites());
    // 只在挂载时执行一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pool = useMemo(() => buildIdeaPool(ideaBank, level), [ideaBank, level]);
  const remaining = pool.filter((ref) => !used.has(refKey(ref))).length;

  const visibleParts = PARTS.filter((part) => part !== 'twist' || hasTwist);
  const openParts = visibleParts.filter((part) => !locks.includes(part));
  const isAllLocked = mode === 'mix' && openParts.length === 0;

  const mixRows = mix
    ? visibleParts.map((part) => ({ part, text: mixBank[part][mix[part].index] }))
    : [];
  const ideaText = idea ? ideaBank[idea.group as Level][idea.index] : '';
  const currentText =
    mode === 'ideas'
      ? ideaText
      : mixRows.map(({ part, text }) => t('line', { label: t(`parts.${part}`), value: text })).join('\n');
  const isSaved = favorites.includes(currentText);

  // ---------- 抽题 ----------

  const nextIdea = (filter: LevelFilter) => {
    const draw = drawItem(buildIdeaPool(ideaBank, filter), used, idea ?? undefined);
    setIdea(draw.item);
    setUsed(draw.used);
    setIsReshuffled(draw.reshuffled);
    setIsFavoritesFull(false);
    timer.reset();
  };

  const rerollParts = (parts: Part[]) => {
    const draw = drawMix(mixBank, used, mix, parts);
    setMix(draw.mix);
    setUsed(draw.used);
    setIsFavoritesFull(false);
  };

  const handleGenerate = () => {
    if (mode === 'ideas') {
      nextIdea(level);
      return;
    }
    rerollParts(openParts);
    timer.reset();
  };

  const handleLevel = (next: LevelFilter) => {
    if (next === level) return;
    setLevel(next);
    nextIdea(next);
  };

  const handleMode = (next: Mode) => {
    setMode(next);
    setIsReshuffled(false);
    setIsFavoritesFull(false);
  };

  const toggleLock = (part: Part) =>
    setLocks(locks.includes(part) ? locks.filter((locked) => locked !== part) : [...locks, part]);

  // ---------- 收藏 ----------

  const updateFavorites = (next: string[]) => {
    setFavorites(next);
    setIsFavoritesFull(false);
    storeFavorites(next);
  };

  const removeFavorite = (text: string) =>
    updateFavorites(favorites.filter((favorite) => favorite !== text));

  const toggleFavorite = () => {
    if (isSaved) removeFavorite(currentText);
    else if (favorites.length >= MAX_FAVORITES) setIsFavoritesFull(true);
    else updateFavorites([currentText, ...favorites]);
  };

  return (
    <div className="space-y-8">
      <div className="card p-6 bg-white">
        {/* 手机端顺序：设置 → 题目 → 计时；桌面端计时放在左栏下方 */}
        <div className="grid gap-x-8 gap-y-6 lg:grid-cols-5 lg:grid-rows-[auto_1fr]">
          {/* 设置 */}
          <div className="min-w-0 lg:col-span-2 space-y-4">
            <OptionToggle
              label={t('modeLabel')}
              value={mode}
              options={[
                { value: 'ideas', label: t('modes.ideas') },
                { value: 'mix', label: t('modes.mix') },
              ]}
              onChange={handleMode}
            />

            {mode === 'ideas' ? (
              <LevelPicker value={level} onChange={handleLevel} />
            ) : (
              <label className="flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasTwist}
                  onChange={(event) => setHasTwist(event.target.checked)}
                  className="h-4 w-4 rounded border-neutral-300 accent-primary-600"
                />
                <span>{t('twistToggle')}</span>
              </label>
            )}

            <button
              type="button"
              onClick={handleGenerate}
              disabled={isAllLocked}
              className="btn btn-primary w-full disabled:opacity-50"
            >
              {t('generateButton')}
            </button>
            <p className="text-sm text-neutral-500">
              {mode === 'ideas' ? t('ideasHint') : isAllLocked ? t('allLocked') : t('mixHint')}
            </p>
          </div>

          {/* 题目 */}
          <div className="min-w-0 lg:col-span-3 lg:row-span-2 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
              {mode === 'ideas' && (
                <span className="text-sm text-neutral-500">{t('remaining', { count: remaining })}</span>
              )}
            </div>

            <div
              aria-live="polite"
              className="min-h-[310px] rounded-2xl border-2 border-primary-200 bg-primary-50 p-4 sm:p-6 flex items-center justify-center"
            >
              {!idea || !mix ? (
                <p className="text-center text-neutral-500">{t('empty')}</p>
              ) : mode === 'ideas' ? (
                <div className="text-center min-w-0">
                  <span className="inline-block rounded-full bg-white px-3 py-1 text-xs font-medium text-primary-700">
                    {t(`levels.${idea.group as Level}`)}
                  </span>
                  <p
                    dir="auto"
                    className="mt-4 text-2xl sm:text-3xl font-extrabold text-neutral-900 break-words"
                  >
                    {ideaText}
                  </p>
                </div>
              ) : (
                <MixCard
                  rows={mixRows}
                  locks={locks}
                  onToggleLock={toggleLock}
                  onReroll={(part) => rerollParts([part])}
                />
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={toggleFavorite}
                disabled={!idea}
                aria-pressed={isSaved}
                className={`btn btn-secondary text-sm py-2 px-4 ${isSaved ? 'text-primary-700' : ''}`}
              >
                <span aria-hidden="true" className="me-1">
                  {isSaved ? '★' : '☆'}
                </span>
                {isSaved ? t('saved') : t('saveButton')}
              </button>
              <CopyButton
                getText={() => currentText}
                label={t('copyButton')}
                copiedLabel={t('copied')}
              />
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

          {/* 练习计时 */}
          <div className="min-w-0 lg:col-span-2">
            <PracticeTimer timer={timer} />
          </div>
        </div>
      </div>

      {/* 收藏 */}
      <section aria-labelledby="drawing-favorites" className="card p-6 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="drawing-favorites" className="text-lg font-medium text-neutral-900">
            {t('favoritesTitle')}{' '}
            <span className="text-sm font-normal text-neutral-500" dir="ltr">
              ({favorites.length}/{MAX_FAVORITES})
            </span>
          </h2>
          {favorites.length > 0 && (
            <ResultToolbar
              getText={() => favorites.join('\n\n')}
              fileName="drawing_ideas"
              labels={{ copy: t('copyAll'), copied: t('copied'), exportTxt: t('exportTxt') }}
            />
          )}
        </div>
        {favorites.length === 0 ? (
          <p className="mt-3 text-sm text-neutral-500">{t('favoritesEmpty', { max: MAX_FAVORITES })}</p>
        ) : (
          <ul className="mt-4 grid gap-3 md:grid-cols-2 items-start">
            {favorites.map((favorite) => (
              <li
                key={favorite}
                className="min-w-0 flex items-start justify-between gap-3 rounded-lg border border-neutral-200 p-3"
              >
                <p
                  dir="auto"
                  className="min-w-0 flex-1 whitespace-pre-line break-words text-sm text-neutral-800"
                >
                  {favorite}
                </p>
                <button
                  type="button"
                  onClick={() => removeFavorite(favorite)}
                  className="shrink-0 text-sm text-neutral-500 underline hover:text-primary-600"
                >
                  {t('removeFavorite')}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <DrawingChallenge />
    </div>
  );
}
