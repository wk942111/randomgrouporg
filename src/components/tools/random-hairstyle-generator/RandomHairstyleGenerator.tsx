'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ResultToolbar } from '../shared/ResultToolbar';
import { copyText, csvCell } from '@/utils/download';
import {
  BANGS_STYLES,
  HAIR_ACCESSORIES,
  HAIR_COLOR_CATEGORIES,
  HAIR_COLOR_PALETTES,
  HAIR_LENGTHS,
  HAIR_STRUCTURES,
  HAIR_TEXTURE_TYPES,
  HAIR_VIBES,
  HAIRSTYLES,
  buildArtPrompt,
  filterHairstyleCuts,
  generateHairstyleLook,
  type FilterValue,
  type GeneratedHairstyleLook,
  type HairColorCategory,
  type HairLength,
  type HairStructure,
  type HairStyleVibe,
  type HairTextureSubtype,
  type HairTextureType,
  type HairstyleFilters,
  type SlotLocks,
} from '@/utils/hairstyleData';

interface SavedLookRecord {
  id: string;
  cutId: string;
  textureType: HairTextureType;
  textureSubtype: HairTextureSubtype;
  bangsId: string;
  colorId: string;
  accessoryId: string;
  createdAt: number;
}

const STORAGE_KEY = 'randomHairstyleGenerator.saved.v1';
const MAX_SAVED_LOOKS = 30;

const DEFAULT_FILTERS: HairstyleFilters = {
  length: 'all',
  texture: 'all',
  structure: 'all',
  vibe: 'all',
  colorCategory: 'all',
};

const DEFAULT_LOCKS: SlotLocks = {
  cut: false,
  bangs: false,
  color: false,
  accessory: false,
};

function hydrateSavedRecord(record: SavedLookRecord): GeneratedHairstyleLook | null {
  const cut = HAIRSTYLES.find((item) => item.id === record.cutId);
  const bangs = BANGS_STYLES.find((item) => item.id === record.bangsId);
  const color = HAIR_COLOR_PALETTES.find((item) => item.id === record.colorId);
  const accessory = HAIR_ACCESSORIES.find((item) => item.id === record.accessoryId);
  if (!cut || !bangs || !color || !accessory) return null;
  return {
    id: record.id,
    cut,
    textureType: record.textureType,
    textureSubtype: record.textureSubtype,
    bangs,
    color,
    accessory,
    relaxedFilter: false,
    createdAt: record.createdAt,
  };
}

function serializeSavedLook(look: GeneratedHairstyleLook): SavedLookRecord {
  return {
    id: look.id,
    cutId: look.cut.id,
    textureType: look.textureType,
    textureSubtype: look.textureSubtype,
    bangsId: look.bangs.id,
    colorId: look.color.id,
    accessoryId: look.accessory.id,
    createdAt: look.createdAt,
  };
}

export function RandomHairstyleGenerator() {
  const t = useTranslations('tools.randomHairstyleGenerator.ui');

  const [filters, setFilters] = useState<HairstyleFilters>(DEFAULT_FILTERS);
  const [locks, setLocks] = useState<SlotLocks>(DEFAULT_LOCKS);
  const [currentLook, setCurrentLook] = useState<GeneratedHairstyleLook | null>(null);
  const [savedLooks, setSavedLooks] = useState<GeneratedHairstyleLook[]>([]);
  const [promptMode, setPromptMode] = useState<'brief' | 'tags'>('brief');
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [saveNotice, setSaveNotice] = useState(false);

  // 初始化生成首套造型并加载本地收藏对比清单
  useEffect(() => {
    setCurrentLook(generateHairstyleLook(DEFAULT_FILTERS, DEFAULT_LOCKS, null));
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          const restored = parsed
            .map((entry) => hydrateSavedRecord(entry as SavedLookRecord))
            .filter((entry): entry is GeneratedHairstyleLook => entry !== null)
            .slice(0, MAX_SAVED_LOOKS);
          setSavedLooks(restored);
        }
      }
    } catch {
      // 忽略无效本地缓存
    }
  }, []);

  const persistSaved = (next: GeneratedHairstyleLook[]) => {
    setSavedLooks(next);
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(next.map(serializeSavedLook))
      );
    } catch {
      // 忽略存储配额受限
    }
  };

  const matchedCutCount = useMemo(() => filterHairstyleCuts(filters).length, [filters]);
  const lockedCount = useMemo(
    () => Object.values(locks).filter(Boolean).length,
    [locks]
  );

  const handleGenerateAll = () => {
    setCurrentLook((prev) => generateHairstyleLook(filters, DEFAULT_LOCKS, prev));
  };

  const handleRerollUnlocked = () => {
    setCurrentLook((prev) => generateHairstyleLook(filters, locks, prev));
  };

  const handleRerollSlot = (slot: keyof SlotLocks) => {
    setCurrentLook((prev) => generateHairstyleLook(filters, locks, prev, slot));
  };

  const toggleLock = (slot: keyof SlotLocks) => {
    setLocks((prev) => ({ ...prev, [slot]: !prev[slot] }));
  };

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS);
    setLocks(DEFAULT_LOCKS);
    setCurrentLook(generateHairstyleLook(DEFAULT_FILTERS, DEFAULT_LOCKS, null));
  };

  const updateFilter = <K extends keyof HairstyleFilters>(
    key: K,
    value: HairstyleFilters[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleCopyPrompt = async () => {
    if (!currentLook) return;
    const ok = await copyText(buildArtPrompt(currentLook, promptMode));
    if (ok) {
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 1800);
    }
  };

  const handleCopyHex = async (hex: string) => {
    const ok = await copyText(hex);
    if (ok) {
      setCopiedHex(hex);
      window.setTimeout(() => setCopiedHex(null), 1500);
    }
  };

  const handleSaveLook = () => {
    if (!currentLook) return;
    const isDuplicate = savedLooks.some(
      (item) =>
        item.cut.id === currentLook.cut.id &&
        item.textureSubtype === currentLook.textureSubtype &&
        item.bangs.id === currentLook.bangs.id &&
        item.color.id === currentLook.color.id &&
        item.accessory.id === currentLook.accessory.id
    );
    if (!isDuplicate) {
      const next = [currentLook, ...savedLooks].slice(0, MAX_SAVED_LOOKS);
      persistSaved(next);
    }
    setSaveNotice(true);
    window.setTimeout(() => setSaveNotice(false), 1800);
  };

  const handleRemoveSaved = (id: string) => {
    persistSaved(savedLooks.filter((item) => item.id !== id));
  };

  const handleClearSaved = () => {
    persistSaved([]);
  };

  const handleLoadSaved = (look: GeneratedHairstyleLook) => {
    setCurrentLook({ ...look, relaxedFilter: false });
  };

  const promptText = useMemo(
    () => (currentLook ? buildArtPrompt(currentLook, promptMode) : ''),
    [currentLook, promptMode]
  );

  const exportList = useMemo(() => {
    if (savedLooks.length > 0) return savedLooks;
    return currentLook ? [currentLook] : [];
  }, [savedLooks, currentLook]);

  const getExportText = () => {
    return exportList
      .map((look, index) => `#${index + 1}\n${buildArtPrompt(look, 'brief')}`)
      .join('\n\n---\n\n');
  };

  const getExportCsv = () => {
    const header = [
      t('csvIndex'),
      t('csvHairstyle'),
      t('csvLength'),
      t('csvTexture'),
      t('csvStructure'),
      t('csvBangs'),
      t('csvColorPalette'),
      t('csvHexCodes'),
      t('csvAccessory'),
      t('csvPrompt'),
    ]
      .map(csvCell)
      .join(',');

    const rows = exportList.map((look, index) =>
      [
        String(index + 1),
        look.cut.name,
        t(`lengths.${look.cut.length}`),
        `${look.textureSubtype} (${t(`textures.${look.textureType}`)})`,
        t(`structures.${look.cut.structure}`),
        look.bangs.name,
        look.color.name,
        look.color.swatches.join(' '),
        look.accessory.name,
        buildArtPrompt(look, 'tags'),
      ]
        .map(csvCell)
        .join(',')
    );

    return [header, ...rows].join('\n');
  };

  const filterChipClass = (active: boolean) =>
    `max-w-full break-words rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
      active
        ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
        : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300 hover:text-primary-700'
    }`;

  const renderFilterRow = <T extends string>(
    label: string,
    currentValue: FilterValue<T>,
    options: readonly T[],
    getOptionLabel: (value: T) => string,
    onSelect: (value: FilterValue<T>) => void
  ) => (
    <fieldset className="min-w-0 space-y-2">
      <legend dir="auto" className="text-xs sm:text-sm font-semibold text-neutral-700 break-words">
        {label}
      </legend>
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          aria-pressed={currentValue === 'all'}
          onClick={() => onSelect('all')}
          className={filterChipClass(currentValue === 'all')}
        >
          {t('filterAll')}
        </button>
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            aria-pressed={currentValue === opt}
            onClick={() => onSelect(opt)}
            className={filterChipClass(currentValue === opt)}
          >
            {getOptionLabel(opt)}
          </button>
        ))}
      </div>
    </fieldset>
  );

  return (
    <div className="space-y-6 min-w-0">
      {/* 筛选控制面板 */}
      <section className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3 min-w-0">
          <div className="min-w-0">
            <h2 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
              {t('filtersHeading')}
            </h2>
            <p dir="auto" aria-live="polite" className="text-xs sm:text-sm text-neutral-600 break-words mt-0.5">
              {t('poolSummary', { matched: matchedCutCount, total: HAIRSTYLES.length })}
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3 max-w-full break-words"
          >
            {t('resetButton')}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 min-w-0">
          {renderFilterRow<HairLength>(
            t('filterLengthLabel'),
            filters.length,
            HAIR_LENGTHS,
            (val) => t(`lengths.${val}`),
            (val) => updateFilter('length', val)
          )}
          {renderFilterRow<HairTextureType>(
            t('filterTextureLabel'),
            filters.texture,
            HAIR_TEXTURE_TYPES,
            (val) => t(`textures.${val}`),
            (val) => updateFilter('texture', val)
          )}
          {renderFilterRow<HairStructure>(
            t('filterStructureLabel'),
            filters.structure,
            HAIR_STRUCTURES,
            (val) => t(`structures.${val}`),
            (val) => updateFilter('structure', val)
          )}
          {renderFilterRow<HairStyleVibe>(
            t('filterVibeLabel'),
            filters.vibe,
            HAIR_VIBES,
            (val) => t(`vibes.${val}`),
            (val) => updateFilter('vibe', val)
          )}
        </div>

        <div className="pt-1 border-t border-neutral-100 min-w-0">
          {renderFilterRow<HairColorCategory>(
            t('filterColorLabel'),
            filters.colorCategory,
            HAIR_COLOR_CATEGORIES,
            (val) => t(`colorCategories.${val}`),
            (val) => updateFilter('colorCategory', val)
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={handleRerollUnlocked}
            className="btn btn-primary text-sm sm:text-base py-2.5 px-5 max-w-full break-words"
          >
            {lockedCount > 0
              ? t('rerollUnlockedButton', { locked: lockedCount })
              : t('generateButton')}
          </button>
          {lockedCount > 0 && (
            <button
              type="button"
              onClick={handleGenerateAll}
              className="btn btn-secondary text-sm py-2.5 px-4 max-w-full break-words"
            >
              {t('rerollAllButton')}
            </button>
          )}
          <button
            type="button"
            onClick={handleSaveLook}
            disabled={!currentLook}
            className="btn btn-secondary text-sm py-2.5 px-4 max-w-full break-words"
          >
            {saveNotice ? t('savedFeedback') : t('saveLookButton')}
          </button>
        </div>
      </section>

      {/* 当前随机组合 4 槽锁定工作台 */}
      <section
        aria-live="polite"
        className="card p-4 sm:p-6 bg-white space-y-5 min-w-0"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <h2 dir="auto" className="text-lg sm:text-xl font-bold text-neutral-900 break-words">
              {t('resultHeading')}
            </h2>
            <p dir="auto" className="text-xs sm:text-sm text-neutral-600 break-words mt-0.5">
              {t('lockHint')}
            </p>
          </div>
          {currentLook && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                dir="ltr"
                className="rounded-full bg-primary-50 border border-primary-200 px-2.5 py-0.5 text-xs font-mono font-semibold text-primary-700"
              >
                {currentLook.textureSubtype}
              </span>
              <span
                dir="auto"
                className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-700"
              >
                {t(`lengths.${currentLook.cut.length}`)}
              </span>
              <span
                dir="auto"
                className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-700"
              >
                {t(`structures.${currentLook.cut.structure}`)}
              </span>
            </div>
          )}
        </div>

        {currentLook?.relaxedFilter && (
          <div
            role="status"
            dir="auto"
            className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs sm:text-sm text-amber-900 break-words"
          >
            {t('relaxedFilterNotice')}
          </div>
        )}

        {currentLook && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
            {/* Slot 1: Hairstyle Cut */}
            <article
              className={`rounded-xl border p-4 space-y-3 min-w-0 transition-colors ${
                locks.cut
                  ? 'border-primary-400 bg-primary-50/40'
                  : 'border-neutral-200 bg-neutral-50/50'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-primary-700">
                  {t('slotCutLabel')}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    aria-pressed={locks.cut}
                    onClick={() => toggleLock('cut')}
                    className={`rounded-md border px-2 py-1 text-xs font-medium transition-colors ${
                      locks.cut
                        ? 'border-primary-600 bg-primary-600 text-white'
                        : 'border-neutral-300 bg-white text-neutral-700 hover:border-primary-400'
                    }`}
                  >
                    {locks.cut ? t('lockedLabel') : t('lockLabel')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRerollSlot('cut')}
                    className="rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs font-medium text-neutral-700 hover:border-primary-400"
                  >
                    {t('rerollSlotButton')}
                  </button>
                </div>
              </div>
              <div className="space-y-1.5 min-w-0">
                <h3 dir="ltr" className="text-lg font-bold text-neutral-900 break-words">
                  {currentLook.cut.name}
                </h3>
                <p dir="ltr" className="text-xs sm:text-sm text-neutral-600 break-words">
                  {currentLook.cut.silhouetteNote}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <span
                    dir="ltr"
                    className="rounded bg-white border border-neutral-200 px-2 py-0.5 text-xs font-mono text-neutral-700"
                  >
                    {currentLook.textureSubtype} &middot; {t(`textures.${currentLook.textureType}`)}
                  </span>
                  {currentLook.cut.vibes.map((v) => (
                    <span
                      key={v}
                      dir="auto"
                      className="rounded bg-white border border-neutral-200 px-2 py-0.5 text-xs text-neutral-600"
                    >
                      {t(`vibes.${v}`)}
                    </span>
                  ))}
                </div>
              </div>
            </article>

            {/* Slot 2: Bangs & Parting */}
            <article
              className={`rounded-xl border p-4 space-y-3 min-w-0 transition-colors ${
                locks.bangs
                  ? 'border-primary-400 bg-primary-50/40'
                  : 'border-neutral-200 bg-neutral-50/50'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-primary-700">
                  {t('slotBangsLabel')}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    aria-pressed={locks.bangs}
                    onClick={() => toggleLock('bangs')}
                    className={`rounded-md border px-2 py-1 text-xs font-medium transition-colors ${
                      locks.bangs
                        ? 'border-primary-600 bg-primary-600 text-white'
                        : 'border-neutral-300 bg-white text-neutral-700 hover:border-primary-400'
                    }`}
                  >
                    {locks.bangs ? t('lockedLabel') : t('lockLabel')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRerollSlot('bangs')}
                    className="rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs font-medium text-neutral-700 hover:border-primary-400"
                  >
                    {t('rerollSlotButton')}
                  </button>
                </div>
              </div>
              <div className="space-y-1.5 min-w-0">
                <h3 dir="ltr" className="text-lg font-bold text-neutral-900 break-words">
                  {currentLook.bangs.name}
                </h3>
                <p dir="ltr" className="text-xs sm:text-sm text-neutral-600 break-words">
                  {currentLook.bangs.note}
                </p>
              </div>
            </article>

            {/* Slot 3: Color Palette with HEX swatches */}
            <article
              className={`rounded-xl border p-4 space-y-3 min-w-0 transition-colors ${
                locks.color
                  ? 'border-primary-400 bg-primary-50/40'
                  : 'border-neutral-200 bg-neutral-50/50'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-primary-700">
                  {t('slotColorLabel')}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    aria-pressed={locks.color}
                    onClick={() => toggleLock('color')}
                    className={`rounded-md border px-2 py-1 text-xs font-medium transition-colors ${
                      locks.color
                        ? 'border-primary-600 bg-primary-600 text-white'
                        : 'border-neutral-300 bg-white text-neutral-700 hover:border-primary-400'
                    }`}
                  >
                    {locks.color ? t('lockedLabel') : t('lockLabel')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRerollSlot('color')}
                    className="rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs font-medium text-neutral-700 hover:border-primary-400"
                  >
                    {t('rerollSlotButton')}
                  </button>
                </div>
              </div>
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 dir="ltr" className="text-lg font-bold text-neutral-900 break-words">
                    {currentLook.color.name}
                  </h3>
                  <span
                    dir="auto"
                    className="rounded-full bg-white border border-neutral-200 px-2 py-0.5 text-xs font-medium text-neutral-600"
                  >
                    {t(`colorCategories.${currentLook.color.category}`)}
                  </span>
                </div>
                <p dir="ltr" className="text-xs sm:text-sm text-neutral-600 break-words">
                  {currentLook.color.finish}
                </p>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {currentLook.color.swatches.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => handleCopyHex(hex)}
                      title={t('copyHexTitle', { hex })}
                      className="group rounded-lg border border-neutral-200 bg-white p-1.5 text-start transition-colors hover:border-primary-400 min-w-0"
                    >
                      <span
                        className="block h-8 w-full rounded-md border border-black/10"
                        style={{ backgroundColor: hex }}
                      />
                      <span
                        dir="ltr"
                        className="mt-1 block truncate text-center font-mono text-xs font-semibold text-neutral-700 group-hover:text-primary-700"
                      >
                        {copiedHex === hex ? t('copiedShort') : hex}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </article>

            {/* Slot 4: Accessory & Accent */}
            <article
              className={`rounded-xl border p-4 space-y-3 min-w-0 transition-colors ${
                locks.accessory
                  ? 'border-primary-400 bg-primary-50/40'
                  : 'border-neutral-200 bg-neutral-50/50'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-primary-700">
                  {t('slotAccessoryLabel')}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    aria-pressed={locks.accessory}
                    onClick={() => toggleLock('accessory')}
                    className={`rounded-md border px-2 py-1 text-xs font-medium transition-colors ${
                      locks.accessory
                        ? 'border-primary-600 bg-primary-600 text-white'
                        : 'border-neutral-300 bg-white text-neutral-700 hover:border-primary-400'
                    }`}
                  >
                    {locks.accessory ? t('lockedLabel') : t('lockLabel')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRerollSlot('accessory')}
                    className="rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs font-medium text-neutral-700 hover:border-primary-400"
                  >
                    {t('rerollSlotButton')}
                  </button>
                </div>
              </div>
              <div className="space-y-1.5 min-w-0">
                <h3 dir="ltr" className="text-lg font-bold text-neutral-900 break-words">
                  {currentLook.accessory.name}
                </h3>
                <p dir="ltr" className="text-xs sm:text-sm text-neutral-600 break-words">
                  {currentLook.accessory.note}
                </p>
              </div>
            </article>
          </div>
        )}

        {/* 完整造型提示词栏（适配 OC / 插画立绘 / 模拟人生捏人 / 发型参考） */}
        {currentLook && (
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="auto" className="text-sm font-semibold text-neutral-800 break-words">
                {t('promptHeading')}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  aria-pressed={promptMode === 'brief'}
                  onClick={() => setPromptMode('brief')}
                  className={filterChipClass(promptMode === 'brief')}
                >
                  {t('promptModeBrief')}
                </button>
                <button
                  type="button"
                  aria-pressed={promptMode === 'tags'}
                  onClick={() => setPromptMode('tags')}
                  className={filterChipClass(promptMode === 'tags')}
                >
                  {t('promptModeTags')}
                </button>
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className="btn btn-primary text-xs sm:text-sm py-1.5 px-3"
                >
                  {copiedPrompt ? t('copied') : t('copyPromptButton')}
                </button>
              </div>
            </div>
            <pre
              dir="ltr"
              className="whitespace-pre-wrap break-words rounded-lg border border-neutral-200 bg-white p-3 text-xs sm:text-sm font-mono text-neutral-800"
            >
              {promptText}
            </pre>
          </div>
        )}
      </section>

      {/* 收藏对比清单与 TXT/CSV 导出 */}
      <section className="card p-4 sm:p-6 bg-white space-y-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <h2 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
              {t('savedHeading', { count: savedLooks.length })}
            </h2>
            <p dir="auto" className="text-xs sm:text-sm text-neutral-600 break-words">
              {t('savedHint')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ResultToolbar
              getText={getExportText}
              getCsv={getExportCsv}
              fileName="random_hairstyles"
              labels={{
                copy: t('copyAllButton'),
                copied: t('copied'),
                exportTxt: t('exportTxt'),
                exportCsv: t('exportCsv'),
              }}
            />
            {savedLooks.length > 0 && (
              <button
                type="button"
                onClick={handleClearSaved}
                className="btn btn-secondary text-sm py-2 px-3"
              >
                {t('clearSavedButton')}
              </button>
            )}
          </div>
        </div>

        {savedLooks.length === 0 ? (
          <p
            dir="auto"
            className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50/70 p-4 text-sm text-neutral-600 break-words"
          >
            {t('savedEmptyState')}
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-neutral-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50">
                  <th scope="col" className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                    {t('csvHairstyle')}
                  </th>
                  <th scope="col" className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                    {t('csvTexture')}
                  </th>
                  <th scope="col" className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                    {t('csvBangs')}
                  </th>
                  <th scope="col" className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                    {t('csvColorPalette')}
                  </th>
                  <th scope="col" className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                    {t('csvAccessory')}
                  </th>
                  <th scope="col" className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                    {t('savedActionsCol')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {savedLooks.map((look) => (
                  <tr key={look.id} className="hover:bg-neutral-50/70">
                    <th scope="row" dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words">
                      {look.cut.name}
                    </th>
                    <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                      <span dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800">
                        {look.textureSubtype}
                      </span>
                    </td>
                    <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start text-neutral-700 break-words">
                      {look.bangs.name}
                    </td>
                    <td className="px-2.5 sm:px-3 py-2.5 text-start">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="inline-flex shrink-0 items-center -space-x-1">
                          {look.color.swatches.map((hex) => (
                            <span
                              key={hex}
                              className="inline-block h-4 w-4 rounded-full border border-white ring-1 ring-black/15"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </span>
                        <span dir="ltr" className="text-xs text-neutral-700 break-words">
                          {look.color.name}
                        </span>
                      </div>
                    </td>
                    <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start text-neutral-700 break-words">
                      {look.accessory.name}
                    </td>
                    <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleLoadSaved(look)}
                          className="rounded border border-primary-200 bg-primary-50 px-2 py-1 text-xs font-medium text-primary-700 hover:bg-primary-100"
                        >
                          {t('loadSavedButton')}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveSaved(look.id)}
                          className="rounded border border-neutral-200 bg-white px-2 py-1 text-xs font-medium text-neutral-600 hover:text-rose-600 hover:border-rose-200"
                        >
                          {t('removeSavedButton')}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
