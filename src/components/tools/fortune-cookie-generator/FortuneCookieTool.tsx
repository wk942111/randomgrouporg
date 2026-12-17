'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  FORTUNE_CATEGORIES,
  FORTUNE_COOKIES,
  createFortuneQueue,
  decodeCustomCookie,
  encodeCustomCookie,
  filterFortunes,
  fortuneCookieHash,
  generateLuckyNumbers,
  getDailyFortune,
  getLocalDateKey,
  type CustomCookiePayload,
  type FortuneCategory,
  type FortuneFilter,
  type FortuneItem,
} from '@/utils/fortuneCookieData';

type DrawMode = 'unlimited' | 'daily';

interface OpenedCookie {
  id: string;
  text: string;
  keyword: string;
  category: FortuneCategory | 'custom';
  luckyNumbers: number[];
  sender?: string;
  dateKey?: string;
  isDaily?: boolean;
}

const FILTER_OPTIONS: readonly FortuneFilter[] = ['all', ...FORTUNE_CATEGORIES];

const CATEGORY_LABEL_KEY: Record<FortuneFilter, string> = {
  all: 'catAll',
  wisdom: 'catWisdom',
  humor: 'catHumor',
  career: 'catCareer',
  love: 'catLove',
  growth: 'catGrowth',
};

function CookieIllustration({ cracked, cracking }: { cracked: boolean; cracking: boolean }) {
  return (
    <div className="relative mx-auto flex h-28 w-44 max-w-full items-center justify-center sm:h-32 sm:w-52">
      {/* Subtle golden glow behind cookie */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-4 rounded-full bg-amber-200/50 blur-xl transition-opacity duration-300 ${
          cracked ? 'opacity-90' : 'opacity-50'
        }`}
      />

      {!cracked ? (
        <svg
          viewBox="0 0 220 140"
          className={`relative h-28 w-44 max-w-full drop-shadow-md transition-transform duration-300 sm:h-32 sm:w-52 ${
            cracking ? 'scale-105 animate-pulse' : 'group-hover:scale-105'
          }`}
          aria-hidden="true"
          fill="none"
        >
          {/* Whole golden fortune cookie */}
          <path
            d="M36 96 C22 62, 54 22, 110 24 C166 22, 198 62, 184 96 C172 118, 140 116, 118 96 C113 91, 107 91, 102 96 C80 116, 48 118, 36 96 Z"
            fill="#F5B952"
            stroke="#C77D20"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Inner folded crease */}
          <path
            d="M52 84 C68 54, 92 44, 110 66 C128 44, 152 54, 168 84"
            stroke="#C77D20"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          {/* Warm highlight */}
          <path
            d="M64 44 C82 34, 96 34, 106 40"
            stroke="#FCE19C"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M126 38 C142 36, 156 42, 165 54"
            stroke="#FCE19C"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Tiny paper corner peeking out */}
          <path
            d="M168 78 L196 68 L200 82 L173 91 Z"
            fill="#FFFFFF"
            stroke="#E5D5B7"
            strokeWidth="1.5"
          />
          <line x1="176" y1="81" x2="193" y2="75" stroke="#DC2626" strokeWidth="1.2" opacity="0.65" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 240 140"
          className="relative h-28 w-48 max-w-full drop-shadow-md transition-all duration-300 sm:h-32 sm:w-56"
          aria-hidden="true"
          fill="none"
        >
          {/* Left cracked half */}
          <g className="transition-transform duration-300 -translate-x-2">
            <path
              d="M24 96 C16 62, 46 26, 94 28 L106 54 L94 74 L106 94 C86 116, 40 118, 24 96 Z"
              fill="#F5B952"
              stroke="#C77D20"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path
              d="M46 46 C60 37, 74 36, 84 40"
              stroke="#FCE19C"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </g>

          {/* Right cracked half */}
          <g className="transition-transform duration-300 translate-x-2">
            <path
              d="M216 96 C224 62, 194 26, 146 28 L134 54 L146 74 L134 94 C154 116, 200 118, 216 96 Z"
              fill="#F5B952"
              stroke="#C77D20"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path
              d="M156 40 C168 36, 182 39, 192 48"
              stroke="#FCE19C"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </g>

          {/* Sparkles & crumbs */}
          <circle cx="114" cy="24" r="3" fill="#F59E0B" />
          <circle cx="128" cy="18" r="2.2" fill="#D97706" />
          <circle cx="120" cy="112" r="2.5" fill="#C77D20" />
          <circle cx="106" cy="108" r="2" fill="#F5B952" />
          <circle cx="136" cy="106" r="2" fill="#F5B952" />

          {/* Crisp unfurling paper slip bridge */}
          <rect
            x="88"
            y="54"
            width="64"
            height="28"
            rx="3"
            fill="#FFFFFF"
            stroke="#E5C896"
            strokeWidth="1.5"
          />
          <line x1="97" y1="64" x2="143" y2="64" stroke="#DC2626" strokeWidth="1.5" opacity="0.65" />
          <line x1="103" y1="72" x2="137" y2="72" stroke="#9CA3AF" strokeWidth="1.5" opacity="0.7" />
        </svg>
      )}
    </div>
  );
}

export function FortuneCookieTool() {
  const t = useTranslations('tools.fortuneCookieGenerator.ui');

  const [mode, setMode] = useState<DrawMode>('unlimited');
  const [category, setCategory] = useState<FortuneFilter>('all');
  const [cracking, setCracking] = useState(false);
  const [currentCookie, setCurrentCookie] = useState<OpenedCookie | null>(null);
  const [history, setHistory] = useState<OpenedCookie[]>([]);

  // Without-replacement queue stored in ref + state counters for display
  const queueRef = useRef<FortuneItem[]>([]);
  const queueCategoryRef = useRef<FortuneFilter>('all');
  const [queueRemaining, setQueueRemaining] = useState<number>(FORTUNE_COOKIES.length);
  const [queueTotal, setQueueTotal] = useState<number>(FORTUNE_COOKIES.length);

  // Incoming or previewed custom gift cookie
  const [pendingGift, setPendingGift] = useState<CustomCookiePayload | null>(null);

  // Custom fortune creator panel
  const [customOpen, setCustomOpen] = useState(false);
  const [customMessage, setCustomMessage] = useState('');
  const [customSender, setCustomSender] = useState('');
  const [customError, setCustomError] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [copiedFortune, setCopiedFortune] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const crackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const linkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Read private hash gift cookie on mount
  useEffect(() => {
    const token = fortuneCookieHash.read();
    if (token) {
      const payload = decodeCustomCookie(token);
      if (payload) {
        fortuneCookieHash.remember(token);
        setPendingGift(payload);
        setCurrentCookie(null);
      }
    }
  }, []);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (crackTimerRef.current) clearTimeout(crackTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (linkTimerRef.current) clearTimeout(linkTimerRef.current);
    };
  }, []);

  const ensureQueue = useCallback((cat: FortuneFilter) => {
    if (queueCategoryRef.current !== cat || queueRef.current.length === 0) {
      queueCategoryRef.current = cat;
      queueRef.current = createFortuneQueue(cat);
      const total = filterFortunes(cat).length;
      setQueueTotal(total);
      setQueueRemaining(queueRef.current.length);
    }
  }, []);

  const handleCategoryChange = (nextCat: FortuneFilter) => {
    setCategory(nextCat);
    const total = filterFortunes(nextCat).length;
    queueCategoryRef.current = nextCat;
    queueRef.current = createFortuneQueue(nextCat);
    setQueueTotal(total);
    setQueueRemaining(total);

    if (pendingGift) {
      return;
    }

    if (mode === 'daily' && currentCookie) {
      const dateKey = getLocalDateKey();
      const { fortune, luckyNumbers } = getDailyFortune(dateKey, nextCat);
      setCurrentCookie({
        id: `daily-${dateKey}-${nextCat}`,
        text: fortune.text,
        keyword: fortune.keyword,
        category: fortune.category,
        luckyNumbers,
        dateKey,
        isDaily: true,
      });
    }
  };

  const handleModeChange = (nextMode: DrawMode) => {
    setMode(nextMode);
    if (pendingGift) return;
    if (nextMode === 'daily') {
      const dateKey = getLocalDateKey();
      const { fortune, luckyNumbers } = getDailyFortune(dateKey, category);
      setCurrentCookie({
        id: `daily-${dateKey}-${category}`,
        text: fortune.text,
        keyword: fortune.keyword,
        category: fortune.category,
        luckyNumbers,
        dateKey,
        isDaily: true,
      });
    }
  };

  const crackCookie = () => {
    if (cracking) return;
    setCracking(true);
    setCopiedFortune(false);

    if (crackTimerRef.current) clearTimeout(crackTimerRef.current);
    crackTimerRef.current = setTimeout(() => {
      let opened: OpenedCookie;

      if (pendingGift) {
        opened = {
          id: `gift-${Date.now()}`,
          text: pendingGift.m,
          keyword: t('customGiftBadge'),
          category: 'custom',
          luckyNumbers: pendingGift.n ?? generateLuckyNumbers(),
          sender: pendingGift.f,
        };
      } else if (mode === 'daily') {
        const dateKey = getLocalDateKey();
        const { fortune, luckyNumbers } = getDailyFortune(dateKey, category);
        opened = {
          id: `daily-${dateKey}-${category}`,
          text: fortune.text,
          keyword: fortune.keyword,
          category: fortune.category,
          luckyNumbers,
          dateKey,
          isDaily: true,
        };
      } else {
        ensureQueue(category);
        const nextItem = queueRef.current.shift() ?? createFortuneQueue(category)[0];
        const total = filterFortunes(category).length;
        setQueueTotal(total);
        setQueueRemaining(queueRef.current.length);
        opened = {
          id: `draw-${nextItem.id}-${Date.now()}`,
          text: nextItem.text,
          keyword: nextItem.keyword,
          category: nextItem.category,
          luckyNumbers: generateLuckyNumbers(),
        };
      }

      setCurrentCookie(opened);
      setHistory((prev) => {
        const filtered = prev.filter((item) => item.text !== opened.text);
        return [opened, ...filtered].slice(0, 10);
      });
      setCracking(false);
    }, 280);
  };

  const handleLeaveGiftMode = () => {
    fortuneCookieHash.forget();
    setPendingGift(null);
    setCurrentCookie(null);
  };

  const formatCookiePlainText = (cookie: OpenedCookie): string => {
    const lines = [
      `"${cookie.text}"`,
      `${t('luckyNumbersLabel')}: ${cookie.luckyNumbers.join(', ')}`,
      `${t('keywordLabel')}: ${cookie.keyword}`,
    ];
    if (cookie.sender) {
      lines.push(t('customGiftFrom', { sender: cookie.sender }));
    }
    return lines.join('\n');
  };

  const handleCopyFortune = async () => {
    if (!currentCookie) return;
    try {
      await navigator.clipboard.writeText(formatCookiePlainText(currentCookie));
      setCopiedFortune(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedFortune(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  const handleExportTxt = () => {
    if (!currentCookie) return;
    const content = formatCookiePlainText(currentCookie);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'fortune-cookie.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleGenerateShareLink = () => {
    const trimmed = customMessage.trim();
    if (!trimmed) {
      setCustomError(true);
      return;
    }
    setCustomError(false);
    const payload: CustomCookiePayload = {
      m: trimmed.slice(0, 280),
      f: customSender.trim() ? customSender.trim().slice(0, 60) : undefined,
      n: generateLuckyNumbers(),
    };
    const token = encodeCustomCookie(payload);
    const url = `${window.location.origin}${window.location.pathname}#cookie=${token}`;
    setShareUrl(url);
    setCopiedLink(false);
  };

  const handlePreviewCustomCookie = () => {
    const trimmed = customMessage.trim();
    if (!trimmed) {
      setCustomError(true);
      return;
    }
    setCustomError(false);
    const payload: CustomCookiePayload = {
      m: trimmed.slice(0, 280),
      f: customSender.trim() ? customSender.trim().slice(0, 60) : undefined,
      n: generateLuckyNumbers(),
    };
    const token = encodeCustomCookie(payload);
    fortuneCookieHash.remember(token);
    setPendingGift(payload);
    setCurrentCookie(null);
  };

  const handleCopyShareLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      if (linkTimerRef.current) clearTimeout(linkTimerRef.current);
      linkTimerRef.current = setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  const getCategoryDisplay = (cat: FortuneCategory | 'custom'): string => {
    if (cat === 'custom') return t('customGiftBadge');
    return t(CATEGORY_LABEL_KEY[cat]);
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* Custom Gift Banner (when opened via #cookie= link or previewed) */}
      {pendingGift && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 min-w-0">
          <div className="min-w-0 space-y-0.5">
            <p dir="auto" className="text-sm font-semibold text-amber-950 break-words">
              {t('customGiftBanner')}
            </p>
            {pendingGift.f && (
              <p dir="auto" className="text-xs text-amber-800 break-words">
                {t('customGiftFrom', { sender: pendingGift.f })}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleLeaveGiftMode}
            className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-100 transition-colors"
          >
            {t('backToRegularButton')}
          </button>
        </div>
      )}

      {/* Mode & Theme Filter Controls */}
      {!pendingGift && (
        <div className="space-y-4 min-w-0">
          {/* Mode Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
            <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('modeLabel')}
            </span>
            <div
              role="group"
              aria-label={t('modeLabel')}
              className="inline-flex max-w-full flex-wrap rounded-xl border border-neutral-200 bg-neutral-100/80 p-1 gap-1"
            >
              <button
                type="button"
                aria-pressed={mode === 'unlimited'}
                onClick={() => handleModeChange('unlimited')}
                className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                  mode === 'unlimited'
                    ? 'bg-white text-neutral-900 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {t('modeUnlimited')}
              </button>
              <button
                type="button"
                aria-pressed={mode === 'daily'}
                onClick={() => handleModeChange('daily')}
                className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                  mode === 'daily'
                    ? 'bg-white text-neutral-900 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {t('modeDaily')}
              </button>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                {t('categoryLabel')}
              </span>
              {mode === 'unlimited' && (
                <span dir="auto" className="text-xs text-neutral-500 tabular-nums">
                  {t('queueRemaining', { remaining: queueRemaining, total: queueTotal })}
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {FILTER_OPTIONS.map((opt) => {
                const active = category === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleCategoryChange(opt)}
                    className={`rounded-full border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                      active
                        ? 'border-amber-500 bg-amber-50 text-amber-900'
                        : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:text-neutral-900'
                    }`}
                  >
                    {t(CATEGORY_LABEL_KEY[opt])}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Interactive Cookie Stage */}
      <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-b from-amber-50/70 via-orange-50/30 to-white p-4 sm:p-6 text-center space-y-5 min-w-0">
        <button
          type="button"
          onClick={crackCookie}
          disabled={cracking}
          aria-label={t('cookieAriaLabel')}
          className="group mx-auto block w-full max-w-md rounded-xl p-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 disabled:cursor-wait"
        >
          <CookieIllustration cracked={Boolean(currentCookie)} cracking={cracking} />
          {!currentCookie && (
            <span
              dir="auto"
              className="mt-2 inline-block text-sm font-medium text-amber-900/90 break-words"
            >
              {cracking ? t('cracking') : t('tapToCrack')}
            </span>
          )}
        </button>

        {/* Opened Fortune Slip (aria-live polite) */}
        <div aria-live="polite" className="min-w-0">
          {currentCookie && (
            <div className="mx-auto max-w-xl rounded-lg border-2 border-double border-red-300/90 bg-white px-4 py-5 sm:px-6 sm:py-6 shadow-sm space-y-4 min-w-0">
              {/* Top metadata badges */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="rounded-full bg-amber-100/90 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                  {getCategoryDisplay(currentCookie.category)}
                </span>
                {currentCookie.isDaily && currentCookie.dateKey && (
                  <span
                    dir="auto"
                    className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-medium text-primary-700"
                  >
                    {t('dailyBadge', { date: currentCookie.dateKey })}
                  </span>
                )}
              </div>

              {/* Fortune text */}
              <blockquote
                dir="auto"
                className="text-base sm:text-xl font-serif font-medium leading-relaxed text-neutral-900 break-words"
              >
                &ldquo;{currentCookie.text}&rdquo;
              </blockquote>

              {currentCookie.sender && (
                <p dir="auto" className="text-xs font-medium text-amber-800 break-words">
                  {t('customGiftFrom', { sender: currentCookie.sender })}
                </p>
              )}

              {/* Reverse side strip: 6 Lucky Numbers + Daily Inspiration Keyword */}
              <div className="border-t border-dashed border-neutral-200 pt-4 space-y-3 min-w-0">
                <div className="space-y-1.5">
                  <div dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                    {t('luckyNumbersLabel')}
                  </div>
                  <div dir="ltr" className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                    {currentCookie.luckyNumbers.map((num) => (
                      <span
                        key={num}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-red-200 bg-red-50/70 text-xs sm:text-sm font-bold text-red-700 tabular-nums"
                      >
                        {num}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <span dir="auto" className="text-xs text-neutral-500">
                    {t('keywordLabel')}:
                  </span>
                  <span
                    dir="auto"
                    className="rounded-md bg-neutral-100 px-2.5 py-0.5 text-xs font-semibold text-neutral-800"
                  >
                    {currentCookie.keyword}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Primary Action Bar */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={crackCookie}
            disabled={cracking}
            className="btn-primary px-5 py-2.5 text-sm sm:text-base font-semibold disabled:opacity-60"
          >
            {cracking
              ? t('cracking')
              : currentCookie
                ? t('crackAnotherButton')
                : t('crackButton')}
          </button>

          {currentCookie && (
            <>
              <button
                type="button"
                onClick={handleCopyFortune}
                className="rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
              >
                {copiedFortune ? t('copied') : t('copyButton')}
              </button>
              <button
                type="button"
                onClick={handleExportTxt}
                className="rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
              >
                {t('exportButton')}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Custom Fortune Slip Creator (Private Hash Shareable Link) */}
      <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 sm:p-5 space-y-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="min-w-0">
            <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
              {t('customToggleOpen')}
            </h3>
            <p dir="auto" className="mt-0.5 text-xs sm:text-sm text-neutral-600 break-words">
              {t('customDescription')}
            </p>
          </div>
          <button
            type="button"
            aria-expanded={customOpen}
            onClick={() => setCustomOpen((prev) => !prev)}
            className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
          >
            {customOpen ? t('customToggleClose') : t('customToggleOpen')}
          </button>
        </div>

        {customOpen && (
          <div className="space-y-4 border-t border-neutral-200 pt-4 min-w-0">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="custom-fortune-message"
                  dir="auto"
                  className="text-sm font-medium text-neutral-800"
                >
                  {t('customMessageLabel')}
                </label>
                <span dir="auto" className="text-xs text-neutral-500 tabular-nums">
                  {t('customCharCount', { used: customMessage.length, max: 280 })}
                </span>
              </div>
              <textarea
                id="custom-fortune-message"
                rows={3}
                maxLength={280}
                dir="auto"
                value={customMessage}
                onChange={(e) => {
                  setCustomMessage(e.target.value);
                  if (customError) setCustomError(false);
                }}
                placeholder={t('customMessagePlaceholder')}
                className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
              {customError && (
                <p dir="auto" className="text-xs font-medium text-red-600">
                  {t('customEmptyError')}
                </p>
              )}
            </div>

            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="custom-fortune-sender"
                dir="auto"
                className="block text-sm font-medium text-neutral-800"
              >
                {t('customSenderLabel')}
              </label>
              <input
                id="custom-fortune-sender"
                type="text"
                maxLength={60}
                dir="auto"
                value={customSender}
                onChange={(e) => setCustomSender(e.target.value)}
                placeholder={t('customSenderPlaceholder')}
                className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleGenerateShareLink}
                className="btn-primary px-4 py-2 text-sm font-semibold"
              >
                {t('generateLinkButton')}
              </button>
              <button
                type="button"
                onClick={handlePreviewCustomCookie}
                className="rounded-xl border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
              >
                {t('previewCookieButton')}
              </button>
            </div>

            {shareUrl && (
              <div className="space-y-2 rounded-xl border border-primary-200 bg-white p-3 min-w-0">
                <div dir="auto" className="text-xs font-semibold text-neutral-700">
                  {t('shareLinkLabel')}
                </div>
                <div className="flex flex-col sm:flex-row gap-2 min-w-0">
                  <input
                    type="text"
                    readOnly
                    dir="ltr"
                    value={shareUrl}
                    onFocus={(e) => e.currentTarget.select()}
                    className="w-full min-w-0 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-xs font-mono text-neutral-700 break-all"
                  />
                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className="shrink-0 rounded-lg bg-primary-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-primary-700 transition-colors"
                  >
                    {copiedLink ? t('linkCopied') : t('copyLinkButton')}
                  </button>
                </div>
              </div>
            )}

            <p dir="auto" className="text-xs text-neutral-500 break-words">
              {t('privacyNote')}
            </p>
          </div>
        )}
      </div>

      {/* Recent Session History */}
      {history.length > 0 && (
        <div className="space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 dir="auto" className="text-sm font-semibold text-neutral-800">
              {t('historyTitle', { count: history.length })}
            </h3>
            <button
              type="button"
              onClick={() => setHistory([])}
              className="text-xs font-medium text-neutral-500 hover:text-neutral-800 transition-colors"
            >
              {t('clearHistory')}
            </button>
          </div>
          <ul className="space-y-2 min-w-0">
            {history.map((item) => (
              <li
                key={item.id}
                className="rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-start space-y-1.5 min-w-0"
              >
                <p dir="auto" className="text-sm text-neutral-800 break-words">
                  &ldquo;{item.text}&rdquo;
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-500">
                  <span>{getCategoryDisplay(item.category)}</span>
                  <span dir="ltr" className="font-mono tabular-nums">
                    {item.luckyNumbers.join(' · ')}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
