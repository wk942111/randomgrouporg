'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { copyText } from '@/utils/download';
import {
  SOURCE_LINKS,
  TESTAMENTS,
  THEMES,
  VERSES,
  buildPool,
  drawVerse,
  getVerseOfTheDay,
  type TestamentFilter,
  type ThemeFilter,
  type VerseMeta,
  type VerseText,
} from './verses';

const FAVORITES_STORAGE_KEY = 'bibleVerse.favorites';
const TESTAMENT_OPTIONS: TestamentFilter[] = ['all', ...TESTAMENTS];

const smallButtonClass = 'btn btn-secondary text-sm py-2 px-4';
const disabledClass = 'aria-disabled:opacity-50 aria-disabled:cursor-not-allowed';

/** 一条显示记录；最后一条就是正在显示的经文，前面的供“上一条”返回 */
interface Shown {
  id: string;
  isDaily: boolean;
}

function readFavorites(): string[] {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(FAVORITES_STORAGE_KEY) ?? '[]');
    if (!Array.isArray(saved)) return [];
    return VERSES.map(({ id }) => id).filter((id) => saved.includes(id));
  } catch {
    return [];
  }
}

function writeFavorites(favorites: string[]): void {
  try {
    if (favorites.length > 0) {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } else {
      window.localStorage.removeItem(FAVORITES_STORAGE_KEY);
    }
  } catch {
    // 隐私模式等无法写入时忽略，只是下次打开不会保留
  }
}

/** 经文越长字号越小；中日韩文字信息密度高，按两倍长度算 */
function verseSizeClass(text: string): string {
  const length = Array.from(text).reduce(
    (sum, char) => sum + (/[぀-ヿ㐀-鿿가-힯]/.test(char) ? 2 : 1),
    0
  );
  if (length > 240) return 'text-base sm:text-xl';
  if (length > 120) return 'text-lg sm:text-2xl';
  return 'text-xl sm:text-3xl';
}

export function BibleVerseGenerator() {
  const t = useTranslations('tools.bibleVerse.ui');
  const locale = useLocale();
  const verses = t.raw('verses') as Record<string, VerseText>;
  const links = SOURCE_LINKS[locale];

  // 首屏为空，挂载后再按本地日期显示今日经文，避免水合不一致
  const [history, setHistory] = useState<Shown[]>([]);
  const [theme, setTheme] = useState<ThemeFilter>('all');
  const [testament, setTestament] = useState<TestamentFilter>('all');
  const [seen, setSeen] = useState<Set<string>>(() => new Set());
  const [reshuffled, setReshuffled] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copyTimerRef = useRef<number>();

  const current: Shown | undefined = history[history.length - 1];
  const canGoBack = history.length > 1;

  // 收藏清空后，“收藏”范围自动回到“全部”
  const activeTheme: ThemeFilter = theme === 'favorites' && favorites.length === 0 ? 'all' : theme;
  const pool = useMemo(
    () => buildPool(activeTheme, testament, favorites),
    [activeTheme, testament, favorites]
  );
  const remaining = pool.filter(({ id }) => !seen.has(id)).length;
  const isOnlyOne = pool.length === 1 && pool[0].id === current?.id;
  const canDraw = pool.length > 0 && !isOnlyOne;

  const resetCopy = () => {
    window.clearTimeout(copyTimerRef.current);
    setCopyState('idle');
  };

  const show = (next: Shown) => {
    setHistory((previous) => {
      const last = previous[previous.length - 1];
      return last?.id === next.id ? [...previous.slice(0, -1), next] : [...previous, next];
    });
    resetCopy();
  };

  const showVerse = (id: string, isDaily: boolean) => {
    show({ id, isDaily });
    setReshuffled(false);
    setSeen((previous) => new Set([...Array.from(previous), id]));
  };

  const showDaily = () => showVerse(getVerseOfTheDay(new Date()).id, true);

  useEffect(() => {
    setFavorites(readFavorites());
    showDaily();
    return () => window.clearTimeout(copyTimerRef.current);
  }, []);

  // ---------- 抽取 ----------

  const drawFrom = (nextPool: VerseMeta[]) => {
    const draw = drawVerse(nextPool, seen, current?.id ?? null);
    setReshuffled(draw.reshuffled);
    if (!draw.verse) return;
    show({ id: draw.verse.id, isDaily: false });
    setSeen(draw.seen);
  };

  const handleTheme = (next: ThemeFilter) => {
    if (next === activeTheme) return;
    setTheme(next);
    drawFrom(buildPool(next, testament, favorites));
  };

  const handleTestament = (next: TestamentFilter) => {
    if (next === testament) return;
    setTestament(next);
    drawFrom(buildPool(activeTheme, next, favorites));
  };

  const goBack = () => {
    if (!canGoBack) return;
    setHistory(history.slice(0, -1));
    setReshuffled(false);
    resetCopy();
  };

  // ---------- 收藏与复制 ----------

  const toggleFavorite = (id: string) => {
    const next = favorites.includes(id)
      ? favorites.filter((item) => item !== id)
      : [...favorites, id];
    setFavorites(next);
    writeFavorites(next);
  };

  const handleCopy = async () => {
    if (!current) return;
    const { text, ref } = verses[current.id];
    const isCopied = await copyText(`${text}\n${ref} – ${t('translation')}`);
    window.clearTimeout(copyTimerRef.current);
    setCopyState(isCopied ? 'copied' : 'failed');
    copyTimerRef.current = window.setTimeout(() => setCopyState('idle'), 3000);
  };

  // ---------- 渲染 ----------

  const themeOptions: ThemeFilter[] = ['all', ...THEMES];
  if (favorites.length > 0) themeOptions.push('favorites');
  const isFavorite = current !== undefined && favorites.includes(current.id);
  const status =
    pool.length === 0
      ? t('noMatch')
      : isOnlyOne
        ? t('onlyOne')
        : reshuffled
          ? t('reshuffled')
          : '';

  const chipClass = (isActive: boolean) =>
    `px-3 py-1.5 text-sm rounded-full border transition-colors ${
      isActive
        ? 'bg-primary-600 border-primary-600 text-white'
        : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
    }`;

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div className="space-y-5">
        <div className="space-y-3">
          <fieldset className="space-y-2">
            <legend className="block text-sm font-medium text-neutral-700">{t('themeLabel')}</legend>
            <div className="flex flex-wrap gap-2">
              {themeOptions.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={value === activeTheme}
                  onClick={() => handleTheme(value)}
                  className={chipClass(value === activeTheme)}
                >
                  {t(`themes.${value}`)}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="space-y-2">
            <legend className="block text-sm font-medium text-neutral-700">
              {t('testamentLabel')}
            </legend>
            <div className="flex flex-wrap gap-2">
              {TESTAMENT_OPTIONS.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={value === testament}
                  onClick={() => handleTestament(value)}
                  className={chipClass(value === testament)}
                >
                  {t(`testaments.${value}`)}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        {/* 主按钮放在经文上方：经文长短变化时位置不会跳动；不可用时保留焦点，所以用 aria-disabled */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            aria-disabled={!canDraw}
            onClick={() => canDraw && drawFrom(pool)}
            className={`btn btn-primary w-full sm:w-auto sm:min-w-[220px] text-base ${disabledClass}`}
          >
            {t('newButton')}
          </button>
          <button
            type="button"
            onClick={showDaily}
            className="btn btn-secondary w-full sm:w-auto text-base"
          >
            {t('dailyButton')}
          </button>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="text-lg font-medium text-neutral-900">
              {current?.isDaily ? t('dailyTitle') : t('resultTitle')}
            </h2>
            <span className="text-sm text-neutral-500">{t('remaining', { count: remaining })}</span>
          </div>

          <div
            aria-live="polite"
            className="flex min-h-[400px] rounded-2xl border-2 border-primary-200 bg-primary-50 p-4 sm:min-h-[320px] sm:p-8"
          >
            {current ? (
              <figure
                key={current.id}
                className="m-auto w-full max-w-3xl space-y-4 text-center motion-safe:animate-fade-in"
              >
                <blockquote
                  dir="auto"
                  className={`break-words font-serif leading-relaxed text-neutral-900 ${verseSizeClass(verses[current.id].text)}`}
                >
                  {verses[current.id].text}
                </blockquote>
                <figcaption className="space-y-1">
                  <p dir="auto" className="text-lg font-semibold text-primary-700">
                    {verses[current.id].ref}
                  </p>
                  <p dir="auto" className="text-sm text-neutral-600">
                    {t('translation')}
                  </p>
                </figcaption>
              </figure>
            ) : (
              <p className="m-auto text-center text-neutral-500">{t('empty')}</p>
            )}
          </div>

          <p role="status" dir="auto" className={status ? 'text-sm text-primary-700' : 'sr-only'}>
            {status}
          </p>

          {current && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-disabled={!canGoBack}
                onClick={goBack}
                className={`${smallButtonClass} ${disabledClass}`}
              >
                {t('previousButton')}
              </button>
              <button
                type="button"
                onClick={() => toggleFavorite(current.id)}
                className={smallButtonClass}
              >
                <span aria-hidden="true" className={`me-1.5 ${isFavorite ? 'text-red-600' : ''}`}>
                  {isFavorite ? '♥' : '♡'}
                </span>
                {isFavorite ? t('favoriteRemove') : t('favoriteAdd')}
              </button>
              <button type="button" onClick={handleCopy} className={smallButtonClass}>
                {copyState === 'copied' ? t('copied') : t('copyButton')}
              </button>
            </div>
          )}

          {copyState === 'failed' && (
            <p role="alert" dir="auto" className="text-sm text-red-600">
              {t('copyFailed')}
            </p>
          )}
        </div>

        <details className="min-w-0 rounded-lg border border-neutral-200 bg-white">
          <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-neutral-700 hover:text-primary-700">
            {t('favoritesToggle', { count: favorites.length })}
          </summary>
          <div className="space-y-4 border-t border-neutral-200 p-4">
            {favorites.length === 0 ? (
              <p dir="auto" className="text-sm text-neutral-500">
                {t('favoritesEmpty')}
              </p>
            ) : (
              <ul className="max-h-80 space-y-3 overflow-auto">
                {VERSES.filter(({ id }) => favorites.includes(id)).map(({ id }) => (
                  <li key={id} className="space-y-1 text-sm">
                    <p dir="auto" className="break-words text-neutral-900">
                      {verses[id].text}
                    </p>
                    <p dir="auto" className="text-neutral-500">
                      {verses[id].ref}
                    </p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      <button
                        type="button"
                        onClick={() => showVerse(id, false)}
                        className="py-1 font-medium text-primary-700 hover:underline"
                      >
                        {t('favoritesShow')}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(id)}
                        className="py-1 font-medium text-neutral-600 hover:underline"
                      >
                        {t('favoritesRemove')}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <p dir="auto" className="text-sm text-neutral-500">
              {t('favoritesHint')}
            </p>
          </div>
        </details>

        {/* 译本与授权说明（葡语译本的 CC BY 署名也在这里） */}
        <div className="space-y-1 text-sm text-neutral-500">
          <p dir="auto">{t('translationNote')}</p>
          {links && (
            <p className="flex flex-wrap gap-x-4 gap-y-1">
              <a
                href={links.text}
                target="_blank"
                rel="nofollow noopener noreferrer"
                className="text-primary-700 hover:underline"
              >
                {t('sourceLink')}
              </a>
              {links.license && (
                <a
                  href={links.license}
                  target="_blank"
                  rel="nofollow noopener noreferrer license"
                  className="text-primary-700 hover:underline"
                >
                  {t('licenseLink')}
                </a>
              )}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
