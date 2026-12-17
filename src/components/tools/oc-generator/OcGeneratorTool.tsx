'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import {
  OC_GENRES,
  COLOR_HARMONY_MODES,
  INITIAL_OC_CHARACTER,
  generateOcCharacter,
  generateHarmoniousPalette,
  getContrastTextColor,
  formatOcMarkdown,
  formatOcJson,
  type OcGenre,
  type ColorHarmonyMode,
  type OcCharacter,
  type OcLocks,
  type OcLockModule,
  type OcExportPayload,
} from '@/utils/ocGenerator';

const FAVORITES_STORAGE_KEY = 'randomgroup_oc_favorites_v1';
const MAX_FAVORITES = 24;

const DEFAULT_LOCKS: OcLocks = {
  identity: false,
  palette: false,
  appearance: false,
  personality: false,
  backstory: false,
};

type SwatchKey = 'hair' | 'eyes' | 'primaryOutfit' | 'secondaryOutfit' | 'accent';

const SWATCH_KEYS: readonly SwatchKey[] = [
  'hair',
  'eyes',
  'primaryOutfit',
  'secondaryOutfit',
  'accent',
];

function readFavorites(): OcCharacter[] {
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is OcCharacter =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as OcCharacter).id === 'string' &&
        typeof (item as OcCharacter).name === 'string' &&
        typeof (item as OcCharacter).palette === 'object' &&
        (item as OcCharacter).palette !== null,
    );
  } catch {
    return [];
  }
}

function writeFavorites(items: OcCharacter[]): void {
  try {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(items.slice(0, MAX_FAVORITES)));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function OcGeneratorTool() {
  const t = useTranslations('tools.ocGenerator.ui');

  const [genreFilter, setGenreFilter] = useState<OcGenre | 'any'>('any');
  const [harmonyFilter, setHarmonyFilter] = useState<ColorHarmonyMode | 'any'>('any');
  const [locks, setLocks] = useState<OcLocks>(DEFAULT_LOCKS);
  const [character, setCharacter] = useState<OcCharacter>(INITIAL_OC_CHARACTER);
  const [favorites, setFavorites] = useState<OcCharacter[]>([]);
  const [copiedSwatch, setCopiedSwatch] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    setFavorites(readFavorites());
  }, []);

  const flashStatus = useCallback((message: string) => {
    setStatusMessage(message);
    window.setTimeout(() => {
      setStatusMessage((prev) => (prev === message ? null : prev));
    }, 2200);
  }, []);

  const handleGenerate = useCallback(() => {
    setCharacter((prev) =>
      generateOcCharacter({
        genreFilter,
        harmonyFilter,
        previous: prev,
        locks,
      }),
    );
  }, [genreFilter, harmonyFilter, locks]);

  const handleUnlockAndRollAll = useCallback(() => {
    setLocks(DEFAULT_LOCKS);
    setCharacter(
      generateOcCharacter({
        genreFilter,
        harmonyFilter,
        previous: null,
        locks: DEFAULT_LOCKS,
      }),
    );
  }, [genreFilter, harmonyFilter]);

  const handleRerollPaletteOnly = useCallback(() => {
    setCharacter((prev) => ({
      ...prev,
      palette: generateHarmoniousPalette(prev.genre, harmonyFilter),
    }));
  }, [harmonyFilter]);

  const toggleLock = useCallback((moduleKey: OcLockModule) => {
    setLocks((prev) => ({ ...prev, [moduleKey]: !prev[moduleKey] }));
  }, []);

  const handleCopyHex = useCallback(
    async (swatchKey: SwatchKey, hex: string) => {
      try {
        await navigator.clipboard.writeText(hex);
        setCopiedSwatch(swatchKey);
        window.setTimeout(() => {
          setCopiedSwatch((prev) => (prev === swatchKey ? null : prev));
        }, 1600);
      } catch {
        flashStatus(t('copyFailed'));
      }
    },
    [flashStatus, t],
  );

  const buildExportPayload = useCallback(
    (oc: OcCharacter): OcExportPayload => ({
      name: oc.name,
      epithet: t(`epithets.${oc.epithetKey}`),
      genre: t(`genres.${oc.genre}`),
      gender: t(`genders.${oc.genderKey}`),
      build: t(`builds.${oc.buildKey}`),
      ageBand: t(`ageBands.${oc.ageBandKey}`),
      harmonyMode: t(`harmonies.${oc.palette.mode}`),
      baseHue: oc.palette.baseHue,
      palette: {
        hair: oc.palette.hair,
        eyes: oc.palette.eyes,
        primaryOutfit: oc.palette.primaryOutfit,
        secondaryOutfit: oc.palette.secondaryOutfit,
        accent: oc.palette.accent,
      },
      hairStyle: t(`hairStyles.${oc.hairStyleKey}`),
      eyeFeature: t(`eyeFeatures.${oc.eyeFeatureKey}`),
      silhouette: t(`silhouettes.${oc.silhouetteKey}`),
      accessory: t(`accessories.${oc.accessoryKey}`),
      motif: t(`motifs.${oc.motifKey}`),
      traitPrimary: t(`traitsPrimary.${oc.traitPrimaryKey}`),
      traitContrast: t(`traitsContrast.${oc.traitContrastKey}`),
      quirk: t(`quirks.${oc.quirkKey}`),
      motivation: t(`motivations.${oc.motivationKey}`),
      backstory: t(`backstories.${oc.backstoryKey}`),
      signatureSkill: t(`skills.${oc.signatureSkillKey}`),
      relationships: oc.relationshipKeys.map((key) => t(`relationships.${key}`)),
    }),
    [t],
  );

  const getMarkdownString = useCallback(
    (oc: OcCharacter): string => {
      const payload = buildExportPayload(oc);
      return formatOcMarkdown(payload, {
        identitySection: t('moduleIdentity'),
        paletteSection: t('modulePalette'),
        appearanceSection: t('moduleAppearance'),
        personalitySection: t('modulePersonality'),
        backstorySection: t('moduleBackstory'),
        genre: t('labelGenre'),
        gender: t('labelGender'),
        build: t('labelBuild'),
        ageBand: t('labelAgeBand'),
        harmony: t('labelHarmony'),
        hair: t('swatchHair'),
        eyes: t('swatchEyes'),
        primaryOutfit: t('swatchPrimaryOutfit'),
        secondaryOutfit: t('swatchSecondaryOutfit'),
        accent: t('swatchAccent'),
        hairStyle: t('labelHairStyle'),
        eyeFeature: t('labelEyeFeature'),
        silhouette: t('labelSilhouette'),
        accessory: t('labelAccessory'),
        motif: t('labelMotif'),
        traitPrimary: t('labelTraitPrimary'),
        traitContrast: t('labelTraitContrast'),
        quirk: t('labelQuirk'),
        motivation: t('labelMotivation'),
        backstory: t('labelBackstory'),
        signatureSkill: t('labelSkill'),
        relationships: t('labelRelationships'),
      });
    },
    [buildExportPayload, t],
  );

  const handleCopyMarkdown = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(getMarkdownString(character));
      flashStatus(t('copiedMarkdown'));
    } catch {
      flashStatus(t('copyFailed'));
    }
  }, [character, flashStatus, getMarkdownString, t]);

  const handleCopyJson = useCallback(async () => {
    try {
      const payload = buildExportPayload(character);
      await navigator.clipboard.writeText(formatOcJson(payload));
      flashStatus(t('copiedJson'));
    } catch {
      flashStatus(t('copyFailed'));
    }
  }, [buildExportPayload, character, flashStatus, t]);

  const triggerDownload = useCallback((content: string, filename: string, mimeType: string) => {
    try {
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
    } catch {
      // Ignore browser download restrictions
    }
  }, []);

  const handleDownloadMarkdown = useCallback(() => {
    const slug = character.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    triggerDownload(getMarkdownString(character), `${slug}-oc-sheet.md`, 'text/markdown;charset=utf-8');
    flashStatus(t('downloadedFile'));
  }, [character, flashStatus, getMarkdownString, t, triggerDownload]);

  const handleDownloadJson = useCallback(() => {
    const slug = character.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const payload = buildExportPayload(character);
    triggerDownload(formatOcJson(payload), `${slug}-oc-sheet.json`, 'application/json;charset=utf-8');
    flashStatus(t('downloadedFile'));
  }, [buildExportPayload, character, flashStatus, t, triggerDownload]);

  const isSaved = favorites.some((item) => item.id === character.id);

  const handleToggleSaveFavorite = useCallback(() => {
    setFavorites((prev) => {
      const exists = prev.some((item) => item.id === character.id);
      const next = exists
        ? prev.filter((item) => item.id !== character.id)
        : [character, ...prev].slice(0, MAX_FAVORITES);
      writeFavorites(next);
      return next;
    });
    flashStatus(isSaved ? t('removedFavorite') : t('savedFavorite'));
  }, [character, flashStatus, isSaved, t]);

  const handleRemoveFavorite = useCallback((id: string) => {
    setFavorites((prev) => {
      const next = prev.filter((item) => item.id !== id);
      writeFavorites(next);
      return next;
    });
  }, []);

  const handleClearFavorites = useCallback(() => {
    setFavorites([]);
    writeFavorites([]);
    flashStatus(t('clearedFavorites'));
  }, [flashStatus, t]);

  const swatchLabels: Record<SwatchKey, string> = {
    hair: t('swatchHair'),
    eyes: t('swatchEyes'),
    primaryOutfit: t('swatchPrimaryOutfit'),
    secondaryOutfit: t('swatchSecondaryOutfit'),
    accent: t('swatchAccent'),
  };

  const lockButtonClass = (locked: boolean) =>
    `inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors shrink-0 ${
      locked
        ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
        : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
    }`;

  return (
    <div className="space-y-6 min-w-0">
      {/* 顶部筛选与主生成控制栏 */}
      <div className="card p-4 sm:p-5 bg-white space-y-4 min-w-0">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
          <div className="space-y-1.5 min-w-0">
            <label
              htmlFor="oc-genre-select"
              dir="auto"
              className="block text-xs font-semibold uppercase tracking-wide text-neutral-600 text-start"
            >
              {t('filterGenreLabel')}
            </label>
            <select
              id="oc-genre-select"
              value={genreFilter}
              onChange={(event) => setGenreFilter(event.target.value as OcGenre | 'any')}
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm text-neutral-900 focus:border-primary-500 focus:bg-white focus:outline-none"
            >
              <option value="any">{t('filterAnyGenre')}</option>
              {OC_GENRES.map((genreKey) => (
                <option key={genreKey} value={genreKey}>
                  {t(`genres.${genreKey}`)}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 min-w-0">
            <label
              htmlFor="oc-harmony-select"
              dir="auto"
              className="block text-xs font-semibold uppercase tracking-wide text-neutral-600 text-start"
            >
              {t('filterHarmonyLabel')}
            </label>
            <select
              id="oc-harmony-select"
              value={harmonyFilter}
              onChange={(event) =>
                setHarmonyFilter(event.target.value as ColorHarmonyMode | 'any')
              }
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm text-neutral-900 focus:border-primary-500 focus:bg-white focus:outline-none"
            >
              <option value="any">{t('filterAnyHarmony')}</option>
              {COLOR_HARMONY_MODES.map((modeKey) => (
                <option key={modeKey} value={modeKey}>
                  {t(`harmonies.${modeKey}`)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={handleGenerate}
            className="inline-flex items-center justify-center rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 transition-colors"
          >
            {t('generateBtn')}
          </button>
          <button
            type="button"
            onClick={handleUnlockAndRollAll}
            className="inline-flex items-center justify-center rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
          >
            {t('unlockAllBtn')}
          </button>
          <button
            type="button"
            onClick={handleToggleSaveFavorite}
            className={`inline-flex items-center justify-center rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors ${
              isSaved
                ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                : 'border-primary-200 bg-primary-50/70 text-primary-700 hover:bg-primary-100/70'
            }`}
          >
            {isSaved ? t('savedBtn') : t('saveFavoriteBtn')}
          </button>
        </div>
      </div>

      {/* 核心 OC 设定卡与实时色板结果区 */}
      <div aria-live="polite" className="space-y-5 min-w-0">
        {/* 身份概览卡片 + 可视化角色色带 */}
        <div className="card overflow-hidden bg-white min-w-0">
          <div className="h-3 w-full grid grid-cols-5" aria-hidden="true">
            {SWATCH_KEYS.map((key) => (
              <div key={key} style={{ backgroundColor: character.palette[key] }} />
            ))}
          </div>

          <div className="p-4 sm:p-6 space-y-4 min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-3 min-w-0">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    dir="auto"
                    className="inline-flex items-center rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-700 border border-primary-200/70"
                  >
                    {t(`genres.${character.genre}`)}
                  </span>
                  <span dir="auto" className="text-xs font-medium text-neutral-500">
                    {t(`epithets.${character.epithetKey}`)}
                  </span>
                </div>
                <h2
                  dir="auto"
                  className="text-2xl sm:text-3xl font-bold text-neutral-900 break-words text-start"
                >
                  {character.name}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => toggleLock('identity')}
                aria-pressed={locks.identity}
                className={lockButtonClass(locks.identity)}
              >
                {locks.identity ? t('lockedLabel') : t('unlockedLabel')} · {t('moduleIdentity')}
              </button>
            </div>

            <dl className="grid grid-cols-1 min-[380px]:grid-cols-3 gap-2.5 min-w-0">
              <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-3 min-w-0">
                <dt dir="auto" className="text-xs text-neutral-500 text-start">
                  {t('labelGender')}
                </dt>
                <dd dir="auto" className="mt-0.5 text-sm font-semibold text-neutral-900 text-start break-words">
                  {t(`genders.${character.genderKey}`)}
                </dd>
              </div>
              <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-3 min-w-0">
                <dt dir="auto" className="text-xs text-neutral-500 text-start">
                  {t('labelBuild')}
                </dt>
                <dd dir="auto" className="mt-0.5 text-sm font-semibold text-neutral-900 text-start break-words">
                  {t(`builds.${character.buildKey}`)}
                </dd>
              </div>
              <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-3 min-w-0">
                <dt dir="auto" className="text-xs text-neutral-500 text-start">
                  {t('labelAgeBand')}
                </dt>
                <dd dir="auto" className="mt-0.5 text-sm font-semibold text-neutral-900 text-start break-words">
                  {t(`ageBands.${character.ageBandKey}`)}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* 5 色和谐 HEX 色板卡 */}
        <div className="card p-4 sm:p-6 bg-white space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <div className="min-w-0">
              <h3 dir="auto" className="text-base font-bold text-neutral-900 text-start break-words">
                {t('modulePalette')}
              </h3>
              <p dir="auto" className="text-xs text-neutral-500 text-start break-words">
                {t(`harmonies.${character.palette.mode}`)} ·{' '}
                <span dir="ltr" className="font-mono">
                  HSL {character.palette.baseHue}°
                </span>{' '}
                · {t('clickSwatchHint')}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleRerollPaletteOnly}
                disabled={locks.palette}
                className="inline-flex items-center rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-45 transition-colors"
              >
                {t('rerollPaletteBtn')}
              </button>
              <button
                type="button"
                onClick={() => toggleLock('palette')}
                aria-pressed={locks.palette}
                className={lockButtonClass(locks.palette)}
              >
                {locks.palette ? t('lockedLabel') : t('unlockedLabel')}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 min-w-0">
            {SWATCH_KEYS.map((swatchKey) => {
              const hex = character.palette[swatchKey];
              const textColor = getContrastTextColor(hex);
              const isCopied = copiedSwatch === swatchKey;
              return (
                <button
                  key={swatchKey}
                  type="button"
                  onClick={() => handleCopyHex(swatchKey, hex)}
                  className="group rounded-xl border border-neutral-200 overflow-hidden text-start hover:border-primary-400 transition-all min-w-0"
                >
                  <div
                    className="h-16 sm:h-20 w-full flex items-end justify-between p-2"
                    style={{ backgroundColor: hex, color: textColor }}
                  >
                    <span dir="ltr" className="text-xs font-mono font-bold tracking-tight">
                      {hex}
                    </span>
                  </div>
                  <div className="bg-white px-2.5 py-2 space-y-0.5 min-w-0">
                    <div dir="auto" className="text-xs font-semibold text-neutral-800 truncate">
                      {swatchLabels[swatchKey]}
                    </div>
                    <div dir="auto" className="text-[11px] text-primary-700 font-medium truncate">
                      {isCopied ? t('copiedShort') : t('copyHexShort')}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 外貌剪影、性格反差与背景钩子 3 栏模块 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 min-w-0">
          {/* 外貌与穿搭剪影 */}
          <div className="card p-4 sm:p-5 bg-white space-y-3 min-w-0">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <h3 dir="auto" className="text-base font-bold text-neutral-900 text-start break-words">
                {t('moduleAppearance')}
              </h3>
              <button
                type="button"
                onClick={() => toggleLock('appearance')}
                aria-pressed={locks.appearance}
                className={lockButtonClass(locks.appearance)}
              >
                {locks.appearance ? t('lockedLabel') : t('unlockedLabel')}
              </button>
            </div>
            <dl className="space-y-2.5 text-sm min-w-0">
              <div className="min-w-0">
                <dt dir="auto" className="text-xs text-neutral-500 text-start">
                  {t('labelHairStyle')}
                </dt>
                <dd dir="auto" className="font-medium text-neutral-900 text-start break-words">
                  {t(`hairStyles.${character.hairStyleKey}`)}
                </dd>
              </div>
              <div className="min-w-0">
                <dt dir="auto" className="text-xs text-neutral-500 text-start">
                  {t('labelEyeFeature')}
                </dt>
                <dd dir="auto" className="font-medium text-neutral-900 text-start break-words">
                  {t(`eyeFeatures.${character.eyeFeatureKey}`)}
                </dd>
              </div>
              <div className="min-w-0">
                <dt dir="auto" className="text-xs text-neutral-500 text-start">
                  {t('labelSilhouette')}
                </dt>
                <dd dir="auto" className="font-medium text-neutral-900 text-start break-words">
                  {t(`silhouettes.${character.silhouetteKey}`)}
                </dd>
              </div>
              <div className="min-w-0">
                <dt dir="auto" className="text-xs text-neutral-500 text-start">
                  {t('labelAccessory')}
                </dt>
                <dd dir="auto" className="font-medium text-neutral-900 text-start break-words">
                  {t(`accessories.${character.accessoryKey}`)}
                </dd>
              </div>
              <div className="min-w-0">
                <dt dir="auto" className="text-xs text-neutral-500 text-start">
                  {t('labelMotif')}
                </dt>
                <dd dir="auto" className="font-medium text-neutral-900 text-start break-words">
                  {t(`motifs.${character.motifKey}`)}
                </dd>
              </div>
            </dl>
          </div>

          {/* 性格反差与动机 */}
          <div className="card p-4 sm:p-5 bg-white space-y-3 min-w-0">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <h3 dir="auto" className="text-base font-bold text-neutral-900 text-start break-words">
                {t('modulePersonality')}
              </h3>
              <button
                type="button"
                onClick={() => toggleLock('personality')}
                aria-pressed={locks.personality}
                className={lockButtonClass(locks.personality)}
              >
                {locks.personality ? t('lockedLabel') : t('unlockedLabel')}
              </button>
            </div>
            <dl className="space-y-2.5 text-sm min-w-0">
              <div className="min-w-0">
                <dt dir="auto" className="text-xs text-neutral-500 text-start">
                  {t('labelTraitPrimary')}
                </dt>
                <dd dir="auto" className="font-medium text-neutral-900 text-start break-words">
                  {t(`traitsPrimary.${character.traitPrimaryKey}`)}
                </dd>
              </div>
              <div className="min-w-0">
                <dt dir="auto" className="text-xs text-neutral-500 text-start">
                  {t('labelTraitContrast')}
                </dt>
                <dd dir="auto" className="font-medium text-neutral-900 text-start break-words">
                  {t(`traitsContrast.${character.traitContrastKey}`)}
                </dd>
              </div>
              <div className="min-w-0">
                <dt dir="auto" className="text-xs text-neutral-500 text-start">
                  {t('labelQuirk')}
                </dt>
                <dd dir="auto" className="font-medium text-neutral-900 text-start break-words">
                  {t(`quirks.${character.quirkKey}`)}
                </dd>
              </div>
              <div className="min-w-0">
                <dt dir="auto" className="text-xs text-neutral-500 text-start">
                  {t('labelMotivation')}
                </dt>
                <dd dir="auto" className="font-medium text-neutral-900 text-start break-words">
                  {t(`motivations.${character.motivationKey}`)}
                </dd>
              </div>
            </dl>
          </div>

          {/* 背景钩子、技能与人物关系标签 */}
          <div className="card p-4 sm:p-5 bg-white space-y-3 min-w-0">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <h3 dir="auto" className="text-base font-bold text-neutral-900 text-start break-words">
                {t('moduleBackstory')}
              </h3>
              <button
                type="button"
                onClick={() => toggleLock('backstory')}
                aria-pressed={locks.backstory}
                className={lockButtonClass(locks.backstory)}
              >
                {locks.backstory ? t('lockedLabel') : t('unlockedLabel')}
              </button>
            </div>
            <dl className="space-y-2.5 text-sm min-w-0">
              <div className="min-w-0">
                <dt dir="auto" className="text-xs text-neutral-500 text-start">
                  {t('labelBackstory')}
                </dt>
                <dd dir="auto" className="font-medium text-neutral-900 text-start break-words">
                  {t(`backstories.${character.backstoryKey}`)}
                </dd>
              </div>
              <div className="min-w-0">
                <dt dir="auto" className="text-xs text-neutral-500 text-start">
                  {t('labelSkill')}
                </dt>
                <dd dir="auto" className="font-medium text-neutral-900 text-start break-words">
                  {t(`skills.${character.signatureSkillKey}`)}
                </dd>
              </div>
              <div className="min-w-0 space-y-1.5">
                <dt dir="auto" className="text-xs text-neutral-500 text-start">
                  {t('labelRelationships')}
                </dt>
                <dd className="flex flex-wrap gap-1.5">
                  {character.relationshipKeys.map((relKey) => (
                    <span
                      key={relKey}
                      dir="auto"
                      className="inline-flex items-center rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-xs font-medium text-neutral-700 break-words"
                    >
                      {t(`relationships.${relKey}`)}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* 一键导出 Markdown / JSON 操作区 */}
        <div className="card p-4 sm:p-5 bg-white space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <h3 dir="auto" className="text-sm font-bold text-neutral-900 text-start">
              {t('exportTitle')}
            </h3>
            {statusMessage && (
              <span
                dir="auto"
                className="text-xs font-medium text-primary-700 bg-primary-50 border border-primary-200/70 rounded-full px-2.5 py-0.5"
              >
                {statusMessage}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2 min-w-0">
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs sm:text-sm font-medium text-neutral-800 hover:bg-neutral-100 transition-colors"
            >
              {t('copyMarkdownBtn')}
            </button>
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
            >
              {t('downloadMarkdownBtn')}
            </button>
            <button
              type="button"
              onClick={handleCopyJson}
              className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs sm:text-sm font-medium text-neutral-800 hover:bg-neutral-100 transition-colors"
            >
              {t('copyJsonBtn')}
            </button>
            <button
              type="button"
              onClick={handleDownloadJson}
              className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
            >
              {t('downloadJsonBtn')}
            </button>
          </div>
        </div>
      </div>

      {/* 本地收藏夹面板 */}
      <div className="card p-4 sm:p-5 bg-white space-y-3 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <h3 dir="auto" className="text-base font-bold text-neutral-900 text-start">
            {t('favoritesTitle', { count: favorites.length })}
          </h3>
          {favorites.length > 0 && (
            <button
              type="button"
              onClick={handleClearFavorites}
              className="text-xs font-medium text-neutral-500 hover:text-rose-600 transition-colors"
            >
              {t('clearFavoritesBtn')}
            </button>
          )}
        </div>

        {favorites.length === 0 ? (
          <p dir="auto" className="text-sm text-neutral-500 text-start break-words">
            {t('favoritesEmpty')}
          </p>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
            {favorites.map((saved) => (
              <li
                key={saved.id}
                className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-3 flex items-center justify-between gap-2 min-w-0"
              >
                <button
                  type="button"
                  onClick={() => setCharacter(saved)}
                  className="min-w-0 flex-1 text-start space-y-1"
                >
                  <div dir="auto" className="text-sm font-semibold text-neutral-900 truncate">
                    {saved.name}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span dir="auto" className="text-xs text-neutral-500 truncate">
                      {t(`genres.${saved.genre}`)}
                    </span>
                    <span className="inline-flex items-center gap-0.5 shrink-0" aria-hidden="true">
                      {SWATCH_KEYS.map((swatchKey) => (
                        <span
                          key={swatchKey}
                          className="h-3 w-3 rounded-full border border-black/10"
                          style={{ backgroundColor: saved.palette[swatchKey] }}
                        />
                      ))}
                    </span>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveFavorite(saved.id)}
                  aria-label={t('removeFavoriteAria', { name: saved.name })}
                  className="rounded-lg border border-neutral-200 bg-white px-2 py-1 text-xs text-neutral-500 hover:text-rose-600 hover:border-rose-200 shrink-0"
                >
                  {t('removeBtn')}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
