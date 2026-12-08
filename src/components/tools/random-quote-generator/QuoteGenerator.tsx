'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { copyText } from '@/utils/download';
import { OptionToggle } from '../shared/OptionToggle';
import { useFullscreen } from '../spin-the-wheel/useFullscreen';
import {
  CARD_THEMES,
  downloadQuoteCard,
  drawQuoteCard,
  type CardContent,
  type CardSize,
  type CardTheme,
} from './quoteCard';
import {
  CATEGORIES,
  QUOTES,
  buildPool,
  drawQuote,
  formatSource,
  getQuoteOfTheDay,
  isOriginalLocale,
  isRtl,
  type Filter,
  type QuoteMeta,
  type QuoteText,
} from './quotes';

const FAVORITES_STORAGE_KEY = 'quoteGenerator.favorites';
const THEME_OPTIONS = Object.keys(CARD_THEMES) as CardTheme[];
const SIZE_OPTIONS: CardSize[] = ['square', 'portrait', 'landscape'];

const smallButtonClass = 'btn btn-secondary text-sm py-2 px-4';

function readFavorites(): string[] {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(FAVORITES_STORAGE_KEY) ?? '[]');
    if (!Array.isArray(saved)) return [];
    return saved.filter((id): id is string => QUOTES.some((quote) => quote.id === id));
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

/** 名言越长字号越小；中日韩文字信息密度高，按两倍长度算 */
function quoteSizeClass(text: string, isFullscreen: boolean): string {
  const length = Array.from(text).reduce(
    (sum, char) => sum + (/[぀-ヿ㐀-鿿가-힯]/.test(char) ? 2 : 1),
    0
  );
  if (length > 120) return isFullscreen ? 'text-2xl sm:text-4xl' : 'text-lg sm:text-2xl';
  if (length > 60) return isFullscreen ? 'text-3xl sm:text-5xl' : 'text-xl sm:text-3xl';
  return isFullscreen ? 'text-4xl sm:text-6xl' : 'text-2xl sm:text-4xl';
}

/** 可折叠的次要设置 */
function SettingsPanel({
  title,
  onToggle,
  children,
}: {
  title: string;
  onToggle?: (isOpen: boolean) => void;
  children: ReactNode;
}) {
  return (
    <details
      className="min-w-0 rounded-lg border border-neutral-200 bg-white"
      onToggle={(event) => onToggle?.(event.currentTarget.open)}
    >
      <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-neutral-700 hover:text-primary-700">
        {title}
      </summary>
      <div className="space-y-4 border-t border-neutral-200 p-4">{children}</div>
    </details>
  );
}

export function QuoteGenerator() {
  const t = useTranslations('tools.quoteGenerator.ui');
  const locale = useLocale();
  const texts = t.raw('quotes') as Record<string, QuoteText>;
  const authors = t.raw('authors') as Record<string, string>;
  const openMark = t('quoteOpen');
  const closeMark = t('quoteClose');

  // 首屏为空，挂载后再按本地日期显示今日名言，避免水合不一致
  const [current, setCurrent] = useState<QuoteMeta | null>(null);
  const [isDaily, setIsDaily] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const [seen, setSeen] = useState<Set<string>>(() => new Set());
  const [reshuffled, setReshuffled] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);

  const [theme, setTheme] = useState<CardTheme>('cream');
  const [size, setSize] = useState<CardSize>('square');
  const [isImageOpen, setIsImageOpen] = useState(false);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [isDownloadFailed, setIsDownloadFailed] = useState(false);

  const panelRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLCanvasElement>(null);
  const copyTimerRef = useRef<number>();
  const { isFullscreen, isPseudo, toggle: toggleFullscreen } = useFullscreen(panelRef);

  // 收藏清空后，“收藏”范围自动回到“全部”
  const activeFilter: Filter = filter === 'favorites' && favorites.length === 0 ? 'all' : filter;
  const activeAuthor = activeFilter.startsWith('author:') ? activeFilter.slice('author:'.length) : '';
  const pool = useMemo(() => buildPool(activeFilter, favorites), [activeFilter, favorites]);
  const remaining = pool.filter(({ id }) => !seen.has(id)).length;
  const isOnlyOne = pool.length === 1 && pool[0].id === current?.id;

  const showDaily = () => {
    const quote = getQuoteOfTheDay(new Date());
    setCurrent(quote);
    setIsDaily(true);
    setReshuffled(false);
    setSeen((previous) => new Set([...Array.from(previous), quote.id]));
  };

  useEffect(() => {
    setFavorites(readFavorites());
    showDaily();
    return () => window.clearTimeout(copyTimerRef.current);
  }, []);

  // 作者按当前语言排序；浏览器与服务端的排序规则可能不同，所以挂载后才渲染选项
  const authorOptions = useMemo(() => {
    const counts = new Map<string, number>();
    QUOTES.forEach(({ author }) => counts.set(author, (counts.get(author) ?? 0) + 1));
    return Array.from(counts, ([id, count]) => ({ id, count, name: authors[id] })).sort((a, b) =>
      a.name.localeCompare(b.name, locale)
    );
  }, [authors, locale]);

  const sourceOf = (quote: QuoteMeta) =>
    formatSource((key, values) => t(key, values), quote, texts[quote.id].source);

  // ---------- 抽取 ----------

  const drawFrom = (nextPool: QuoteMeta[]) => {
    const draw = drawQuote(nextPool, seen, current?.id ?? null);
    if (!draw.quote) return;
    setCurrent(draw.quote);
    setIsDaily(false);
    setSeen(draw.seen);
    setReshuffled(draw.reshuffled);
  };

  const handleFilter = (next: Filter) => {
    if (next === activeFilter) return;
    setFilter(next);
    drawFrom(buildPool(next, favorites));
  };

  const showQuote = (quote: QuoteMeta) => {
    setCurrent(quote);
    setIsDaily(false);
    setReshuffled(false);
    setSeen(new Set([...Array.from(seen), quote.id]));
  };

  const toggleFavorite = (id: string) => {
    const next = favorites.includes(id)
      ? favorites.filter((item) => item !== id)
      : [...favorites, id];
    setFavorites(next);
    writeFavorites(next);
  };

  // ---------- 复制与图片 ----------

  const handleCopy = async () => {
    if (!current) return;
    const { text } = texts[current.id];
    const isCopied = await copyText(
      `${openMark}${text}${closeMark}\n— ${authors[current.author]}\n${sourceOf(current)}`
    );
    setCopyState(isCopied ? 'copied' : 'failed');
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopyState('idle'), 2000);
  };

  const currentSource = current ? sourceOf(current) : '';
  const cardContent = useMemo<CardContent | null>(
    () =>
      current && {
        text: `${openMark}${texts[current.id].text}${closeMark}`,
        author: authors[current.author],
        source: currentSource,
        locale,
        theme,
        size,
      },
    [current, openMark, closeMark, texts, authors, currentSource, locale, theme, size]
  );

  useEffect(() => {
    if (isImageOpen && previewRef.current && cardContent) {
      drawQuoteCard(previewRef.current, cardContent);
    }
  }, [isImageOpen, cardContent]);

  const handleDownload = async () => {
    if (!current || !cardContent) return;
    setIsDownloadFailed(!(await downloadQuoteCard(cardContent, `quote_${current.id}.png`)));
  };

  // ---------- 渲染 ----------

  const filters: Filter[] = ['all', ...CATEGORIES];
  if (favorites.length > 0) filters.push('favorites');
  const isFavorite = current !== null && favorites.includes(current.id);
  const panelClass = isPseudo
    ? 'fixed inset-0 z-[100] overflow-auto p-4 sm:p-8'
    : isFullscreen
      ? 'h-full w-full overflow-auto p-4 sm:p-8'
      : '';

  const chipClass = (isActive: boolean) =>
    `px-3 py-1.5 text-sm rounded-full border transition-colors ${
      isActive
        ? 'bg-primary-600 border-primary-600 text-white'
        : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
    }`;

  const newButton = (
    <button
      type="button"
      onClick={() => drawFrom(pool)}
      disabled={isOnlyOne}
      className="btn btn-primary w-full sm:w-auto sm:min-w-[220px] text-base disabled:opacity-50"
    >
      {t('newButton')}
    </button>
  );

  const renderQuote = (quote: QuoteMeta) => {
    const { text, note } = texts[quote.id];
    return (
      <figure
        key={quote.id}
        className="m-auto w-full max-w-4xl space-y-4 text-center motion-safe:animate-fade-in"
      >
        <blockquote
          dir="auto"
          className={`whitespace-pre-line break-words font-serif font-semibold leading-snug text-neutral-900 ${quoteSizeClass(text, isFullscreen)}`}
        >
          {openMark}
          {text}
          {closeMark}
        </blockquote>
        <figcaption className="space-y-1">
          <p
            dir="auto"
            className={`font-semibold text-primary-700 ${isFullscreen ? 'text-xl sm:text-3xl' : 'text-lg'}`}
          >
            {authors[quote.author]}
          </p>
          <p
            dir="auto"
            className={`text-neutral-600 ${isFullscreen ? 'text-base sm:text-xl' : 'text-sm sm:text-base'}`}
          >
            {sourceOf(quote)}
          </p>
        </figcaption>
        {note && (
          <p
            dir="auto"
            className={`text-neutral-700 ${isFullscreen ? 'text-base sm:text-xl' : 'text-sm sm:text-base'}`}
          >
            {note}
          </p>
        )}
        {!isOriginalLocale(quote.lang, locale) && (
          <p className={`text-neutral-500 ${isFullscreen ? 'text-base sm:text-lg' : 'text-sm'}`}>
            {t('originalLabel', { language: t(`languages.${quote.lang}`) })}{' '}
            <bdi lang={quote.lang} dir={isRtl(quote.lang) ? 'rtl' : 'ltr'}>
              {quote.original.replace(/\n/g, ' / ')}
            </bdi>
          </p>
        )}
      </figure>
    );
  };

  return (
    <div className="card p-4 sm:p-6 bg-white" style={isPseudo ? { transform: 'none' } : undefined}>
      <div className="space-y-5">
        <fieldset className="space-y-2">
          <legend className="block text-sm font-medium text-neutral-700">{t('categoryLabel')}</legend>
          <div className="flex flex-wrap gap-2">
            {filters.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={value === activeFilter}
                onClick={() => handleFilter(value)}
                className={chipClass(value === activeFilter)}
              >
                {t(`categories.${value}`)}
              </button>
            ))}
            {activeAuthor && (
              <button
                type="button"
                aria-pressed="true"
                onClick={() => handleFilter('all')}
                className={chipClass(true)}
              >
                <bdi>{authors[activeAuthor]}</bdi> <span aria-hidden="true">×</span>
              </button>
            )}
          </div>
        </fieldset>

        {/* 主按钮放在名言上方：名言长短变化时位置不会跳动 */}
        <div className="flex flex-wrap items-center gap-3">
          {newButton}
          <button
            type="button"
            onClick={showDaily}
            className="btn btn-secondary w-full sm:w-auto text-base"
          >
            {t('dailyButton')}
          </button>
        </div>

        {/* 名言区（可全屏） */}
        <div ref={panelRef} className={`bg-white flex flex-col gap-4 ${panelClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="text-lg font-medium text-neutral-900">
                {isDaily ? t('dailyTitle') : t('resultTitle')}
              </h2>
              <span className="text-sm text-neutral-500">{t('remaining', { count: remaining })}</span>
            </div>
            <button type="button" onClick={toggleFullscreen} className={smallButtonClass}>
              {isFullscreen ? t('exitFullscreenButton') : t('fullscreenButton')}
            </button>
          </div>

          <div
            aria-live="polite"
            className={`flex min-h-[360px] rounded-2xl border-2 border-primary-200 bg-primary-50 p-4 sm:min-h-[320px] sm:p-8 ${
              isFullscreen ? 'flex-1 shrink-0' : ''
            }`}
          >
            {current ? (
              renderQuote(current)
            ) : (
              <p className="m-auto text-center text-neutral-500">{t('empty')}</p>
            )}
          </div>

          {isFullscreen && <div>{newButton}</div>}

          {(reshuffled || isOnlyOne) && (
            <p role="status" dir="auto" className="text-sm text-primary-700">
              {isOnlyOne ? t('onlyOne') : t('reshuffled')}
            </p>
          )}
        </div>

        {current && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={isFavorite}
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
            <button type="button" onClick={handleDownload} className={smallButtonClass}>
              {t('downloadButton')}
            </button>
          </div>
        )}

        {(copyState === 'failed' || isDownloadFailed) && (
          <p role="alert" dir="auto" className="text-sm text-red-600">
            {copyState === 'failed' ? t('copyFailed') : t('downloadFailed')}
          </p>
        )}

        {/* 次要设置 */}
        <div className="grid items-start gap-3 lg:grid-cols-3">
          <SettingsPanel title={t('authorToggle')}>
            <label className="block space-y-2 text-sm font-medium text-neutral-700">
              <span>{t('authorLabel')}</span>
              <select
                value={activeAuthor}
                onChange={(event) =>
                  handleFilter(event.target.value ? `author:${event.target.value}` : 'all')
                }
                className="block w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-900"
              >
                <option value="">{t('authorAll')}</option>
                {current &&
                  authorOptions.map(({ id, name, count }) => (
                    <option key={id} value={id}>
                      {t('authorOption', { name, count })}
                    </option>
                  ))}
              </select>
            </label>
            <p dir="auto" className="text-sm text-neutral-500">
              {t('authorHint')}
            </p>
          </SettingsPanel>

          <SettingsPanel title={t('imageToggle')} onToggle={setIsImageOpen}>
            <fieldset className="space-y-2">
              <legend className="block text-sm font-medium text-neutral-700">{t('themeLabel')}</legend>
              <div className="flex flex-wrap gap-2">
                {THEME_OPTIONS.map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={value === theme}
                    aria-label={t(`themes.${value}`)}
                    title={t(`themes.${value}`)}
                    onClick={() => setTheme(value)}
                    className={`h-10 w-10 rounded-full border border-neutral-300 ${
                      value === theme ? 'ring-2 ring-primary-600 ring-offset-2' : ''
                    }`}
                    style={{
                      backgroundImage: `linear-gradient(${CARD_THEMES[value].from}, ${CARD_THEMES[value].to})`,
                    }}
                  />
                ))}
              </div>
            </fieldset>
            <OptionToggle
              label={t('sizeLabel')}
              value={size}
              options={SIZE_OPTIONS.map((value) => ({ value, label: t(`sizes.${value}`) }))}
              onChange={setSize}
            />
            <canvas
              ref={previewRef}
              role="img"
              aria-label={t('previewLabel')}
              className="h-auto w-full max-w-xs rounded-lg border border-neutral-200"
            />
            <p dir="auto" className="text-sm text-neutral-500">
              {t('imageHint')}
            </p>
          </SettingsPanel>

          <SettingsPanel title={t('favoritesToggle', { count: favorites.length })}>
            {favorites.length === 0 ? (
              <p dir="auto" className="text-sm text-neutral-500">
                {t('favoritesEmpty')}
              </p>
            ) : (
              <ul className="max-h-80 space-y-3 overflow-auto">
                {QUOTES.filter(({ id }) => favorites.includes(id)).map((quote) => (
                  <li key={quote.id} className="space-y-1 text-sm">
                    <p dir="auto" className="whitespace-pre-line break-words text-neutral-900">
                      {texts[quote.id].text}
                    </p>
                    <p dir="auto" className="text-neutral-500">
                      {authors[quote.author]}
                    </p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      <button
                        type="button"
                        onClick={() => showQuote(quote)}
                        className="py-1 font-medium text-primary-700 hover:underline"
                      >
                        {t('favoritesShow')}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(quote.id)}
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
          </SettingsPanel>
        </div>
      </div>
    </div>
  );
}
