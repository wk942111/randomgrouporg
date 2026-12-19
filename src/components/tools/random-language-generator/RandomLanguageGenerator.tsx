'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import { shuffle } from '@/utils/random';
import {
  CONTINENT_REGIONS,
  LANGUAGE_FAMILIES,
  LANGUAGES_DATA,
  SCRIPT_SYSTEMS,
  SPEAKER_TIERS,
  type ContinentRegion,
  type LanguageEntry,
  type LanguageFamily,
  type ScriptSystem,
  type SpeakerTier,
} from './languagesData';

type RegionFilter = 'all' | ContinentRegion;
type FamilyFilter = 'all' | LanguageFamily;
type ScriptFilter = 'all' | ScriptSystem;
type TierFilter = 'all' | SpeakerTier;

interface HistoryEntry {
  id: string;
  drawnIds: string[];
  poolSize: number;
}

const HISTORY_STORAGE_KEY = 'randomLanguageGenerator.history.v1';
const MAX_DRAW_COUNT = 12;
const MAX_HISTORY_ITEMS = 8;

const LANGUAGE_BY_ID = new Map<string, LanguageEntry>(
  LANGUAGES_DATA.map((entry) => [entry.id, entry])
);

const TIER_BADGE_STYLES: Record<SpeakerTier, string> = {
  global: 'border-primary-200 bg-primary-50 text-primary-700',
  regional: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  heritageClassical: 'border-amber-200 bg-amber-50 text-amber-800',
};

export function RandomLanguageGenerator() {
  const t = useTranslations('tools.randomLanguageGenerator.ui');

  const [regionFilter, setRegionFilter] = useState<RegionFilter>('all');
  const [familyFilter, setFamilyFilter] = useState<FamilyFilter>('all');
  const [scriptFilter, setScriptFilter] = useState<ScriptFilter>('all');
  const [tierFilter, setTierFilter] = useState<TierFilter>('all');
  const [drawCount, setDrawCount] = useState<number>(3);

  const [results, setResults] = useState<LanguageEntry[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [historyLoaded, setHistoryLoaded] = useState(false);

  // 仅从本地 localStorage 恢复近期抽选历史
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Array<{
          id?: unknown;
          drawnIds?: unknown;
          poolSize?: unknown;
        }>;
        if (Array.isArray(parsed)) {
          const valid: HistoryEntry[] = parsed
            .filter(
              (item): item is HistoryEntry =>
                typeof item.id === 'string' &&
                Array.isArray(item.drawnIds) &&
                item.drawnIds.every((x) => typeof x === 'string' && LANGUAGE_BY_ID.has(x)) &&
                typeof item.poolSize === 'number'
            )
            .slice(0, MAX_HISTORY_ITEMS);
          setHistory(valid);
        }
      }
    } catch {
      // 存储不可用时安全忽略
    }
    setHistoryLoaded(true);
  }, []);

  useEffect(() => {
    if (!historyLoaded) return;
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // 存储不可用时安全忽略
    }
  }, [history, historyLoaded]);

  const filteredPool = useMemo(() => {
    return LANGUAGES_DATA.filter((lang) => {
      if (regionFilter !== 'all' && lang.region !== regionFilter) return false;
      if (familyFilter !== 'all' && lang.family !== familyFilter) return false;
      if (scriptFilter !== 'all' && lang.script !== scriptFilter) return false;
      if (tierFilter !== 'all' && lang.tier !== tierFilter) return false;
      return true;
    });
  }, [regionFilter, familyFilter, scriptFilter, tierFilter]);

  const hasActiveFilter =
    regionFilter !== 'all' ||
    familyFilter !== 'all' ||
    scriptFilter !== 'all' ||
    tierFilter !== 'all';

  const effectiveDrawCount =
    filteredPool.length > 0 ? Math.min(drawCount, filteredPool.length) : 0;
  const isCapped = filteredPool.length > 0 && drawCount > filteredPool.length;

  const handleResetFilters = () => {
    setRegionFilter('all');
    setFamilyFilter('all');
    setScriptFilter('all');
    setTierFilter('all');
  };

  const handleGenerate = () => {
    if (filteredPool.length === 0) return;
    const count = Math.min(drawCount, filteredPool.length);
    const drawn = shuffle(filteredPool).slice(0, count);
    setResults(drawn);

    const nextEntry: HistoryEntry = {
      id: `${Date.now()}-${drawn[0]?.isoCode ?? 'x'}`,
      drawnIds: drawn.map((item) => item.id),
      poolSize: filteredPool.length,
    };
    setHistory((prev) => [nextEntry, ...prev].slice(0, MAX_HISTORY_ITEMS));
  };

  const handleRestoreHistory = (entry: HistoryEntry) => {
    const restored = entry.drawnIds
      .map((id) => LANGUAGE_BY_ID.get(id))
      .filter((item): item is LanguageEntry => Boolean(item));
    if (restored.length > 0) {
      setResults(restored);
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const getRegionLabel = (region: ContinentRegion) => t(`regions.${region}`);
  const getFamilyLabel = (family: LanguageFamily) => t(`families.${family}`);
  const getScriptLabel = (script: ScriptSystem) => t(`scripts.${script}`);
  const getTierLabel = (tier: SpeakerTier) => t(`tiers.${tier}`);

  const getText = () => {
    if (results.length === 0) return '';
    return results
      .map((lang, idx) => {
        const translitPart =
          lang.greetingTranslit && lang.greetingTranslit !== lang.greetingNative
            ? ` (${lang.greetingTranslit})`
            : '';
        return [
          `${idx + 1}. ${lang.name} — ${lang.endonym} [ISO: ${lang.isoCode}]`,
          `   ${t('metaFamily')}: ${getFamilyLabel(lang.family)} | ${t('metaScript')}: ${getScriptLabel(lang.script)} | ${t('metaRegion')}: ${getRegionLabel(lang.region)} (${lang.regionDetail}) | ${t('metaTier')}: ${getTierLabel(lang.tier)}`,
          `   ${t('greetingLabel')}: ${lang.greetingNative}${translitPart} — "${lang.greetingMeaning}"`,
          `   ${t('traitLabel')}: ${lang.linguisticTrait}`,
        ].join('\n');
      })
      .join('\n\n');
  };

  const getCsv = () => {
    if (results.length === 0) return '';
    const header = [
      t('csvLanguage'),
      t('csvEndonym'),
      t('csvIso'),
      t('csvFamily'),
      t('csvScript'),
      t('csvRegion'),
      t('csvRegionDetail'),
      t('csvTier'),
      t('csvGreeting'),
      t('csvTranslit'),
      t('csvMeaning'),
      t('csvTrait'),
    ];
    const rows = results.map((lang) =>
      [
        lang.name,
        lang.endonym,
        lang.isoCode,
        getFamilyLabel(lang.family),
        getScriptLabel(lang.script),
        getRegionLabel(lang.region),
        lang.regionDetail,
        getTierLabel(lang.tier),
        lang.greetingNative,
        lang.greetingTranslit,
        lang.greetingMeaning,
        lang.linguisticTrait,
      ]
        .map(csvCell)
        .join(',')
    );
    return [header.map(csvCell).join(','), ...rows].join('\n');
  };

  const selectClass =
    'w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200 min-w-0';

  const generateButtonLabel =
    effectiveDrawCount > 1
      ? t('generateManyButton', { count: effectiveDrawCount })
      : t('generateButton');

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* 左侧：多维筛选与抽取控制 */}
        <div className="min-w-0 lg:w-2/5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <h2 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
              {t('filtersHeading')}
            </h2>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-medium text-primary-600 hover:text-primary-700 underline underline-offset-2"
              >
                {t('resetFiltersButton')}
              </button>
            )}
          </div>

          {/* 命中池数量实时反馈 */}
          <div
            className={`rounded-xl border px-3.5 py-2.5 text-sm min-w-0 ${
              filteredPool.length > 0
                ? 'border-primary-200 bg-primary-50/60 text-primary-900'
                : 'border-amber-200 bg-amber-50 text-amber-900'
            }`}
          >
            <p dir="auto" className="font-medium break-words tabular-nums">
              {t('poolSummary', {
                matched: filteredPool.length,
                total: LANGUAGES_DATA.length,
              })}
            </p>
          </div>

          {/* 4 维筛选下拉 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5 min-w-0">
            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="lang-filter-region"
                dir="auto"
                className="block text-sm font-medium text-neutral-700 break-words"
              >
                {t('regionFilterLabel')}
              </label>
              <select
                id="lang-filter-region"
                dir="auto"
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value as RegionFilter)}
                className={selectClass}
              >
                <option value="all">{t('allRegionsOption')}</option>
                {CONTINENT_REGIONS.map((region) => (
                  <option key={region} value={region}>
                    {getRegionLabel(region)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="lang-filter-family"
                dir="auto"
                className="block text-sm font-medium text-neutral-700 break-words"
              >
                {t('familyFilterLabel')}
              </label>
              <select
                id="lang-filter-family"
                dir="auto"
                value={familyFilter}
                onChange={(e) => setFamilyFilter(e.target.value as FamilyFilter)}
                className={selectClass}
              >
                <option value="all">{t('allFamiliesOption')}</option>
                {LANGUAGE_FAMILIES.map((family) => (
                  <option key={family} value={family}>
                    {getFamilyLabel(family)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="lang-filter-script"
                dir="auto"
                className="block text-sm font-medium text-neutral-700 break-words"
              >
                {t('scriptFilterLabel')}
              </label>
              <select
                id="lang-filter-script"
                dir="auto"
                value={scriptFilter}
                onChange={(e) => setScriptFilter(e.target.value as ScriptFilter)}
                className={selectClass}
              >
                <option value="all">{t('allScriptsOption')}</option>
                {SCRIPT_SYSTEMS.map((script) => (
                  <option key={script} value={script}>
                    {getScriptLabel(script)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="lang-filter-tier"
                dir="auto"
                className="block text-sm font-medium text-neutral-700 break-words"
              >
                {t('tierFilterLabel')}
              </label>
              <select
                id="lang-filter-tier"
                dir="auto"
                value={tierFilter}
                onChange={(e) => setTierFilter(e.target.value as TierFilter)}
                className={selectClass}
              >
                <option value="all">{t('allTiersOption')}</option>
                {SPEAKER_TIERS.map((tier) => (
                  <option key={tier} value={tier}>
                    {getTierLabel(tier)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 抽取数量步进器 */}
          <NumberStepper
            label={t('drawCountLabel')}
            value={drawCount}
            onChange={setDrawCount}
            min={1}
            max={MAX_DRAW_COUNT}
            hint={
              isCapped
                ? t('drawCountCappedHint', { count: filteredPool.length })
                : t('drawCountHint')
            }
          />

          {/* 主操作按钮 */}
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={filteredPool.length === 0}
              className="btn btn-primary flex-1 min-w-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {generateButtonLabel}
            </button>
          </div>

          {filteredPool.length === 0 && (
            <p role="alert" dir="auto" className="text-sm text-amber-800 break-words">
              {t('emptyPoolWarning')}
            </p>
          )}
        </div>

        {/* 右侧：结果展示区 + 历史记录 */}
        <div className="min-w-0 lg:w-3/5 flex flex-col space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
            <h2 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
              {t('resultsTitle')}
            </h2>
            {results.length > 0 && (
              <ResultToolbar
                getText={getText}
                getCsv={getCsv}
                fileName="random_languages"
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          <div aria-live="polite" className="min-w-0 space-y-3.5">
            {results.length === 0 ? (
              <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50/70 p-6 sm:p-8 text-center space-y-2 min-w-0">
                <p dir="auto" className="text-sm sm:text-base font-medium text-neutral-700 break-words">
                  {t('emptyStateTitle')}
                </p>
                <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
                  {t('emptyStateHint', { total: LANGUAGES_DATA.length })}
                </p>
              </div>
            ) : (
              <ul className="space-y-3.5 min-w-0">
                {results.map((lang, index) => {
                  const showTranslit =
                    Boolean(lang.greetingTranslit) &&
                    lang.greetingTranslit !== lang.greetingNative;

                  return (
                    <li
                      key={lang.id}
                      className="rounded-xl border border-neutral-200 bg-neutral-50/50 p-3.5 sm:p-4 space-y-3 min-w-0"
                    >
                      {/* 顶栏：序号、语言名、母语自称、ISO 代码与规模标签 */}
                      <div className="flex flex-wrap items-start justify-between gap-2 min-w-0">
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 min-w-0">
                            <span
                              dir="ltr"
                              className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-primary-600 px-1.5 text-xs font-bold text-white tabular-nums"
                            >
                              {index + 1}
                            </span>
                            <h3
                              dir="auto"
                              className="text-base sm:text-lg font-bold text-neutral-900 break-words"
                            >
                              {lang.name}
                            </h3>
                            <span
                              dir="auto"
                              className="text-sm sm:text-base font-medium text-primary-700 break-words"
                            >
                              {lang.endonym}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          <span
                            dir="ltr"
                            className="inline-flex items-center rounded-md border border-neutral-200 bg-white px-2 py-0.5 text-xs font-mono font-semibold text-neutral-700"
                          >
                            ISO {lang.isoCode}
                          </span>
                          <span
                            dir="auto"
                            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${TIER_BADGE_STYLES[lang.tier]}`}
                          >
                            {getTierLabel(lang.tier)}
                          </span>
                        </div>
                      </div>

                      {/* 元数据网格：语系 / 文字系统 / 分布大洲与地区 */}
                      <dl className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs min-w-0">
                        <div className="rounded-lg border border-neutral-200/80 bg-white px-2.5 py-2 min-w-0">
                          <dt dir="auto" className="text-neutral-500 font-medium">
                            {t('metaFamily')}
                          </dt>
                          <dd dir="auto" className="mt-0.5 font-semibold text-neutral-800 break-words">
                            {getFamilyLabel(lang.family)}
                          </dd>
                        </div>
                        <div className="rounded-lg border border-neutral-200/80 bg-white px-2.5 py-2 min-w-0">
                          <dt dir="auto" className="text-neutral-500 font-medium">
                            {t('metaScript')}
                          </dt>
                          <dd dir="auto" className="mt-0.5 font-semibold text-neutral-800 break-words">
                            {getScriptLabel(lang.script)}
                          </dd>
                        </div>
                        <div className="rounded-lg border border-neutral-200/80 bg-white px-2.5 py-2 min-w-0">
                          <dt dir="auto" className="text-neutral-500 font-medium">
                            {t('metaRegion')}
                          </dt>
                          <dd dir="auto" className="mt-0.5 font-semibold text-neutral-800 break-words">
                            {getRegionLabel(lang.region)} ·{' '}
                            <span className="font-normal text-neutral-600">{lang.regionDetail}</span>
                          </dd>
                        </div>
                      </dl>

                      {/* 问候语 + 语言学特色 */}
                      <div className="rounded-lg border border-primary-100 bg-primary-50/40 px-3 py-2.5 space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-sm min-w-0">
                          <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-primary-700">
                            {t('greetingLabel')}:
                          </span>
                          <span dir="auto" className="font-bold text-neutral-900 break-words">
                            {lang.greetingNative}
                          </span>
                          {showTranslit && (
                            <span dir="ltr" className="text-xs font-mono text-neutral-600 break-words">
                              ({lang.greetingTranslit})
                            </span>
                          )}
                          <span dir="auto" className="text-xs text-neutral-600 break-words">
                            — {lang.greetingMeaning}
                          </span>
                        </div>
                        <p dir="auto" className="text-xs sm:text-sm text-neutral-700 leading-relaxed break-words">
                          <span className="font-semibold text-neutral-800">{t('traitLabel')}: </span>
                          {lang.linguisticTrait}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* 历史抽取记录 */}
          {history.length > 0 && (
            <div className="pt-4 border-t border-neutral-100 space-y-2.5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <h3 dir="auto" className="text-sm font-semibold text-neutral-800 break-words">
                  {t('historyHeading')}
                </h3>
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="text-xs font-medium text-neutral-500 hover:text-red-600 underline underline-offset-2"
                >
                  {t('clearHistoryButton')}
                </button>
              </div>
              <div className="flex flex-wrap gap-2 min-w-0">
                {history.map((entry, idx) => {
                  const previewNames = entry.drawnIds
                    .map((id) => LANGUAGE_BY_ID.get(id)?.name)
                    .filter((name): name is string => Boolean(name));
                  const labelText =
                    previewNames.length > 2
                      ? `${previewNames.slice(0, 2).join(', ')} +${previewNames.length - 2}`
                      : previewNames.join(', ');

                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => handleRestoreHistory(entry)}
                      className="max-w-full rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-start text-xs text-neutral-700 hover:border-primary-300 hover:bg-primary-50/60 transition-colors break-words"
                    >
                      <span dir="ltr" className="font-mono text-neutral-400 me-1.5">
                        #{history.length - idx}
                      </span>
                      <span dir="auto" className="font-medium text-neutral-800">
                        {labelText}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
