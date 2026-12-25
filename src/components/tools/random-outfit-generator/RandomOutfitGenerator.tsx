'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, csvCell, downloadText } from '@/utils/download';
import {
  COLOR_STRATEGIES,
  DAY_KEYS,
  DEFAULT_FILTERS,
  DEFAULT_LOCKS,
  DEFAULT_OUTFIT,
  OCCASION_FILTERS,
  SEASON_FILTERS,
  SLOT_KEYS,
  STYLE_FILTERS,
  analyzeColorHarmony,
  generateOutfit,
  type CapsuleDayEntry,
  type ColorStrategy,
  type DayKey,
  type LockMap,
  type OccasionFilter,
  type OutfitFilters,
  type OutfitMap,
  type SeasonFilter,
  type SlotKey,
  type StyleFilter,
} from './outfitData';

const CAPSULE_STORAGE_KEY = 'randomOutfitGenerator.capsule.v1';

function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 175;
}

export function RandomOutfitGenerator() {
  const t = useTranslations('tools.randomOutfitGenerator.ui');

  const [filters, setFilters] = useState<OutfitFilters>(DEFAULT_FILTERS);
  const [outfit, setOutfit] = useState<OutfitMap>(DEFAULT_OUTFIT);
  const [locks, setLocks] = useState<LockMap>(DEFAULT_LOCKS);
  const [selectedDay, setSelectedDay] = useState<DayKey>('mon');
  const [capsule, setCapsule] = useState<Partial<Record<DayKey, CapsuleDayEntry>>>({});
  const [copiedOutfit, setCopiedOutfit] = useState(false);
  const [copiedCapsule, setCopiedCapsule] = useState(false);
  const [savedNotice, setSavedNotice] = useState<DayKey | null>(null);
  const [generationCount, setGenerationCount] = useState(0);

  // 客户端挂载后再安全读取 localStorage，避免 SSR 水合不一致
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CAPSULE_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<Record<DayKey, CapsuleDayEntry>>;
      if (parsed && typeof parsed === 'object') {
        setCapsule(parsed);
      }
    } catch {
      // 隐私模式或存储受限时安全降级
    }
  }, []);

  const persistCapsule = (nextCapsule: Partial<Record<DayKey, CapsuleDayEntry>>) => {
    setCapsule(nextCapsule);
    try {
      window.localStorage.setItem(CAPSULE_STORAGE_KEY, JSON.stringify(nextCapsule));
    } catch {
      // 忽略写入受限
    }
  };

  const harmony = useMemo(
    () => analyzeColorHarmony(outfit, filters.colorStrategy),
    [outfit, filters.colorStrategy]
  );

  const lockedCount = useMemo(
    () => SLOT_KEYS.filter((slot) => locks[slot]).length,
    [locks]
  );

  const capsuleEntries = useMemo(
    () => DAY_KEYS.map((day) => capsule[day]).filter((e): e is CapsuleDayEntry => Boolean(e)),
    [capsule]
  );

  const handleGenerateAll = () => {
    setOutfit((prev) => generateOutfit(filters, prev, locks));
    setGenerationCount((c) => c + 1);
  };

  const handleRerollSlot = (slot: SlotKey) => {
    setOutfit((prev) => generateOutfit(filters, prev, locks, slot));
    setGenerationCount((c) => c + 1);
  };

  const handleToggleLock = (slot: SlotKey) => {
    setLocks((prev) => ({ ...prev, [slot]: !prev[slot] }));
  };

  const handleUnlockAll = () => {
    setLocks(DEFAULT_LOCKS);
  };

  const handleSaveToDay = (day: DayKey) => {
    const entry: CapsuleDayEntry = {
      day,
      outfit: { ...outfit },
      filters: { ...filters },
    };
    const next = { ...capsule, [day]: entry };
    persistCapsule(next);
    setSavedNotice(day);

    // 自动选中下一个未安排的星期，方便连续排满一周
    const nextEmpty = DAY_KEYS.find((d) => d !== day && !next[d]);
    if (nextEmpty) {
      setSelectedDay(nextEmpty);
    }

    window.setTimeout(() => {
      setSavedNotice((curr) => (curr === day ? null : curr));
    }, 1800);
  };

  const handleLoadFromDay = (entry: CapsuleDayEntry) => {
    setOutfit(entry.outfit);
    setFilters(entry.filters);
    setSelectedDay(entry.day);
  };

  const handleRemoveDay = (day: DayKey) => {
    const next = { ...capsule };
    delete next[day];
    persistCapsule(next);
  };

  const handleClearCapsule = () => {
    persistCapsule({});
    setSelectedDay('mon');
  };

  const formatOutfitLines = (targetOutfit: OutfitMap, targetFilters: OutfitFilters): string => {
    const header = t('exportOutfitHeader', {
      season: t(`seasons.${targetFilters.season}`),
      occasion: t(`occasions.${targetFilters.occasion}`),
      style: t(`styles.${targetFilters.style}`),
      strategy: t(`strategies.${targetFilters.colorStrategy}`),
    });
    const lines = SLOT_KEYS.map((slot) => {
      const p = targetOutfit[slot];
      return `${t(`slots.${slot}`)}: ${t(`colors.${p.colorId}`)} (${p.hex}) ${t(`items.${p.itemId}.name`)} — ${t(`items.${p.itemId}.detail`)}`;
    });
    return [header, ...lines].join('\n');
  };

  const handleCopyCurrent = async () => {
    const ok = await copyText(formatOutfitLines(outfit, filters));
    if (ok) {
      setCopiedOutfit(true);
      window.setTimeout(() => setCopiedOutfit(false), 1800);
    }
  };

  const buildCapsuleTxt = (): string => {
    return capsuleEntries
      .map((entry) => {
        const dayLabel = t(`days.${entry.day}`);
        return `[${dayLabel}]\n${formatOutfitLines(entry.outfit, entry.filters)}`;
      })
      .join('\n\n');
  };

  const buildCapsuleCsv = (): string => {
    const header = [
      t('csvDay'),
      t('csvSeason'),
      t('csvOccasion'),
      t('csvStrategy'),
      ...SLOT_KEYS.map((slot) => t(`slots.${slot}`)),
    ]
      .map(csvCell)
      .join(',');

    const rows = capsuleEntries.map((entry) => {
      const cells = [
        t(`days.${entry.day}`),
        t(`seasons.${entry.filters.season}`),
        t(`occasions.${entry.filters.occasion}`),
        t(`strategies.${entry.filters.colorStrategy}`),
        ...SLOT_KEYS.map((slot) => {
          const p = entry.outfit[slot];
          return `${t(`colors.${p.colorId}`)} (${p.hex}) ${t(`items.${p.itemId}.name`)}`;
        }),
      ];
      return cells.map(csvCell).join(',');
    });

    return [header, ...rows].join('\n');
  };

  const handleCopyCapsule = async () => {
    if (capsuleEntries.length === 0) return;
    const ok = await copyText(buildCapsuleTxt());
    if (ok) {
      setCopiedCapsule(true);
      window.setTimeout(() => setCopiedCapsule(false), 1800);
    }
  };

  const handleExportTxt = () => {
    if (capsuleEntries.length === 0) return;
    downloadText('7-day-capsule-wardrobe.txt', buildCapsuleTxt(), 'text/plain');
  };

  const handleExportCsv = () => {
    if (capsuleEntries.length === 0) return;
    downloadText('7-day-capsule-wardrobe.csv', buildCapsuleCsv(), 'text/csv');
  };

  const chipBase =
    'px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium border transition-colors break-words';
  const chipActive = 'bg-primary-600 text-white border-primary-600 shadow-sm';
  const chipIdle =
    'bg-white text-neutral-700 border-neutral-200 hover:border-primary-300 hover:bg-primary-50/50';

  return (
    <div className="space-y-6 min-w-0">
      {/* 1. 多维筛选面板 */}
      <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 min-w-0">
          {/* 季节 */}
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('seasonLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {SEASON_FILTERS.map((season: SeasonFilter) => (
                <button
                  key={season}
                  type="button"
                  onClick={() => setFilters((f) => ({ ...f, season }))}
                  aria-pressed={filters.season === season}
                  className={`${chipBase} ${filters.season === season ? chipActive : chipIdle}`}
                >
                  {t(`seasons.${season}`)}
                </button>
              ))}
            </div>
          </div>

          {/* 场合 */}
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('occasionLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {OCCASION_FILTERS.map((occasion: OccasionFilter) => (
                <button
                  key={occasion}
                  type="button"
                  onClick={() => setFilters((f) => ({ ...f, occasion }))}
                  aria-pressed={filters.occasion === occasion}
                  className={`${chipBase} ${filters.occasion === occasion ? chipActive : chipIdle}`}
                >
                  {t(`occasions.${occasion}`)}
                </button>
              ))}
            </div>
          </div>

          {/* 风格 */}
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('styleLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {STYLE_FILTERS.map((style: StyleFilter) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => setFilters((f) => ({ ...f, style }))}
                  aria-pressed={filters.style === style}
                  className={`${chipBase} ${filters.style === style ? chipActive : chipIdle}`}
                >
                  {t(`styles.${style}`)}
                </button>
              ))}
            </div>
          </div>

          {/* 色彩策略 */}
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('colorStrategyLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {COLOR_STRATEGIES.map((strategy: ColorStrategy) => (
                <button
                  key={strategy}
                  type="button"
                  onClick={() => setFilters((f) => ({ ...f, colorStrategy: strategy }))}
                  aria-pressed={filters.colorStrategy === strategy}
                  className={`${chipBase} ${filters.colorStrategy === strategy ? chipActive : chipIdle}`}
                >
                  {t(`strategies.${strategy}`)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 主操作栏 */}
        <div className="pt-4 border-t border-neutral-100 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleGenerateAll}
            disabled={lockedCount === SLOT_KEYS.length}
            className="btn-primary px-4 sm:px-5 py-2.5 text-sm font-semibold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {lockedCount > 0
              ? t('generateUnlockedButton', { count: SLOT_KEYS.length - lockedCount })
              : t('generateButton')}
          </button>

          <button
            type="button"
            onClick={handleCopyCurrent}
            className="px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-white text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
          >
            {copiedOutfit ? t('copied') : t('copyOutfitButton')}
          </button>

          {lockedCount > 0 && (
            <button
              type="button"
              onClick={handleUnlockAll}
              className="px-3 py-2.5 rounded-xl border border-amber-200 bg-amber-50 text-xs sm:text-sm font-medium text-amber-800 hover:bg-amber-100 transition-colors"
            >
              {t('unlockAllButton', { count: lockedCount })}
            </button>
          )}
        </div>
      </div>

      {/* 2. 5 层穿搭结果区 */}
      <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-5" aria-live="polite">
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="min-w-0">
            <h2 dir="auto" className="text-lg sm:text-xl font-bold text-neutral-900 break-words">
              {t('resultsTitle')}
            </h2>
            <p dir="auto" className="text-xs sm:text-sm text-neutral-500 mt-0.5 break-words">
              {generationCount === 0
                ? t('samplePresetHint')
                : t('generatedMeta', {
                    count: generationCount,
                    season: t(`seasons.${filters.season}`),
                    occasion: t(`occasions.${filters.occasion}`),
                  })}
            </p>
          </div>
          <span
            dir="auto"
            className="inline-flex items-center rounded-full bg-primary-50 border border-primary-200 px-3 py-1 text-xs font-semibold text-primary-700"
          >
            {t(`harmonyRatings.${harmony.ratingKey}`)}
          </span>
        </div>

        {/* 5 张单品槽位卡片 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 min-w-0">
          {SLOT_KEYS.map((slot) => {
            const piece = outfit[slot];
            const isLocked = locks[slot];
            const lightSwatch = isLightHex(piece.hex);

            return (
              <div
                key={slot}
                className={`rounded-xl border p-3.5 flex flex-col justify-between gap-3 min-w-0 transition-colors ${
                  isLocked
                    ? 'border-primary-400 bg-primary-50/35 ring-1 ring-primary-200'
                    : 'border-neutral-200 bg-neutral-50/50'
                }`}
              >
                <div className="space-y-2.5 min-w-0">
                  {/* 槽位顶栏：层名 + 锁状态 */}
                  <div className="flex items-center justify-between gap-1.5 min-w-0">
                    <span
                      dir="auto"
                      className="text-xs font-semibold uppercase tracking-wide text-neutral-500 truncate"
                    >
                      {t(`slots.${slot}`)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleLock(slot)}
                      aria-pressed={isLocked}
                      aria-label={isLocked ? t('unlockSlotAria', { slot: t(`slots.${slot}`) }) : t('lockSlotAria', { slot: t(`slots.${slot}`) })}
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium border transition-colors shrink-0 ${
                        isLocked
                          ? 'bg-primary-600 text-white border-primary-600'
                          : 'bg-white text-neutral-600 border-neutral-200 hover:border-primary-300'
                      }`}
                    >
                      <svg
                        viewBox="0 0 16 16"
                        fill="none"
                        className="w-3 h-3 shrink-0"
                        aria-hidden="true"
                      >
                        {isLocked ? (
                          <path
                            d="M4.5 7V5a3.5 3.5 0 1 1 7 0v2M3.5 7h9a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        ) : (
                          <path
                            d="M11.5 7V5a3.5 3.5 0 0 0-6.8-1.15M3.5 7h9a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        )}
                      </svg>
                      <span>{isLocked ? t('lockedLabel') : t('lockLabel')}</span>
                    </button>
                  </div>

                  {/* 色块预览条 */}
                  <div
                    className={`rounded-lg px-2.5 py-2 flex items-center justify-between gap-2 border ${
                      lightSwatch ? 'border-neutral-300' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: piece.hex }}
                  >
                    <span
                      dir="auto"
                      className={`text-xs font-semibold truncate ${
                        lightSwatch ? 'text-neutral-900' : 'text-white'
                      }`}
                    >
                      {t(`colors.${piece.colorId}`)}
                    </span>
                    <code
                      dir="ltr"
                      className={`text-[11px] font-mono shrink-0 ${
                        lightSwatch ? 'text-neutral-700' : 'text-white/90'
                      }`}
                    >
                      {piece.hex}
                    </code>
                  </div>

                  {/* 单品名与面料剪裁说明 */}
                  <div className="min-w-0">
                    <h3 dir="auto" className="text-sm font-bold text-neutral-900 break-words">
                      {t(`items.${piece.itemId}.name`)}
                    </h3>
                    <p dir="auto" className="mt-1 text-xs text-neutral-600 leading-relaxed break-words">
                      {t(`items.${piece.itemId}.detail`)}
                    </p>
                  </div>
                </div>

                {/* 底栏：风格标签 + 单槽重随 */}
                <div className="pt-2 border-t border-neutral-200/70 flex items-center justify-between gap-2">
                  <span
                    dir="auto"
                    className="inline-flex items-center rounded-md bg-white border border-neutral-200 px-2 py-0.5 text-[11px] font-medium text-neutral-600 truncate"
                  >
                    {t(`styles.${piece.primaryStyle}`)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRerollSlot(slot)}
                    disabled={isLocked}
                    className="text-xs font-medium text-primary-700 hover:text-primary-800 disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                  >
                    {t('rerollSlotButton')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* 60-30-10 色彩协调校验解析条 */}
        <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3.5 sm:p-4 space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
              {t('harmonyTitle')}
            </h3>
            <span dir="auto" className="text-xs text-neutral-600 break-words">
              {t(`harmonyTips.${harmony.ratingKey}`)}
            </span>
          </div>

          <div
            dir="ltr"
            className="h-3.5 w-full rounded-full overflow-hidden flex border border-neutral-200 bg-white"
            role="img"
            aria-label={t('harmonyBarAria')}
          >
            {harmony.segments.map((seg, idx) => (
              <div
                key={`${seg.role}-${idx}`}
                style={{ width: `${seg.percent}%`, backgroundColor: seg.hex }}
                title={`${seg.percent}% ${seg.hex}`}
              />
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 min-w-0">
            {harmony.segments.map((seg, idx) => (
              <div
                key={`legend-${seg.role}-${idx}`}
                className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-2.5 py-2 min-w-0"
              >
                <span
                  className="w-4 h-4 rounded-full border border-neutral-300 shrink-0"
                  style={{ backgroundColor: seg.hex }}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1 text-xs font-semibold text-neutral-800">
                    <span dir="auto" className="truncate">
                      {t(`harmonyRoles.${seg.role}`)}
                    </span>
                    <span dir="ltr" className="tabular-nums text-neutral-600 shrink-0">
                      {seg.percent}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-1 text-[11px] text-neutral-500">
                    <span dir="auto" className="truncate">
                      {t(`colors.${seg.colorId}`)}
                    </span>
                    <code dir="ltr" className="font-mono shrink-0">
                      {seg.hex}
                    </code>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. 一周胶囊衣橱清单（7-Day Capsule Wardrobe Planner） */}
      <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <h2 dir="auto" className="text-lg font-bold text-neutral-900 break-words">
              {t('capsuleTitle')}
            </h2>
            <p dir="auto" className="text-xs sm:text-sm text-neutral-600 mt-0.5 break-words">
              {t('capsuleSubtitle', { saved: capsuleEntries.length })}
            </p>
          </div>

          {/* 加入某天操作组 */}
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <label htmlFor="capsule-day-select" className="sr-only">
              {t('selectDayLabel')}
            </label>
            <select
              id="capsule-day-select"
              value={selectedDay}
              onChange={(e) => setSelectedDay(e.target.value as DayKey)}
              className="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-xs sm:text-sm font-medium text-neutral-800"
            >
              {DAY_KEYS.map((day) => (
                <option key={day} value={day}>
                  {t(`days.${day}`)}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => handleSaveToDay(selectedDay)}
              className="px-3.5 py-2 rounded-lg bg-primary-600 text-white text-xs sm:text-sm font-semibold hover:bg-primary-700 transition-colors"
            >
              {savedNotice === selectedDay
                ? t('savedToDayNotice', { day: t(`days.${selectedDay}`) })
                : t('addToCapsuleButton')}
            </button>
          </div>
        </div>

        {/* 7 天网格 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5 min-w-0">
          {DAY_KEYS.map((day) => {
            const entry = capsule[day];
            return (
              <div
                key={day}
                className={`rounded-xl border p-3 flex flex-col justify-between gap-2.5 min-w-0 ${
                  entry ? 'border-primary-200 bg-primary-50/30' : 'border-dashed border-neutral-200 bg-neutral-50/40'
                }`}
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span dir="auto" className="text-xs font-bold text-neutral-800">
                      {t(`days.${day}`)}
                    </span>
                    {entry && (
                      <button
                        type="button"
                        onClick={() => handleRemoveDay(day)}
                        aria-label={t('removeDayAria', { day: t(`days.${day}`) })}
                        className="text-xs text-neutral-400 hover:text-rose-600 transition-colors"
                      >
                        ×
                      </button>
                    )}
                  </div>

                  {entry ? (
                    <>
                      <div dir="ltr" className="flex items-center gap-1">
                        {SLOT_KEYS.map((slot) => (
                          <span
                            key={slot}
                            className="w-4 h-4 rounded-full border border-neutral-300 shrink-0"
                            style={{ backgroundColor: entry.outfit[slot].hex }}
                            title={t(`items.${entry.outfit[slot].itemId}.name`)}
                          />
                        ))}
                      </div>
                      <ul className="space-y-0.5 text-[11px] text-neutral-700 min-w-0">
                        {SLOT_KEYS.slice(0, 3).map((slot) => (
                          <li key={slot} dir="auto" className="truncate">
                            {t(`items.${entry.outfit[slot].itemId}.name`)}
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <p dir="auto" className="text-[11px] text-neutral-400">
                      {t('emptyDayLabel')}
                    </p>
                  )}
                </div>

                {entry ? (
                  <button
                    type="button"
                    onClick={() => handleLoadFromDay(entry)}
                    className="text-start text-[11px] font-semibold text-primary-700 hover:underline"
                  >
                    {t('loadDayButton')}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSaveToDay(day)}
                    className="text-start text-[11px] font-medium text-neutral-500 hover:text-primary-700"
                  >
                    {t('saveHereButton')}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* 导出与清空工具栏 */}
        <div className="pt-3 border-t border-neutral-100 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyCapsule}
            disabled={capsuleEntries.length === 0}
            className="px-3 py-1.5 rounded-lg border border-neutral-200 bg-white text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {copiedCapsule ? t('copied') : t('copyCapsuleButton')}
          </button>
          <button
            type="button"
            onClick={handleExportTxt}
            disabled={capsuleEntries.length === 0}
            className="px-3 py-1.5 rounded-lg border border-neutral-200 bg-white text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {t('exportTxt')}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={capsuleEntries.length === 0}
            className="px-3 py-1.5 rounded-lg border border-neutral-200 bg-white text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {t('exportCsv')}
          </button>
          {capsuleEntries.length > 0 && (
            <button
              type="button"
              onClick={handleClearCapsule}
              className="px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-xs sm:text-sm font-medium text-rose-700 hover:bg-rose-100"
            >
              {t('clearCapsuleButton')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
