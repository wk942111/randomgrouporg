'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { copyText, downloadText } from '@/utils/download';
import {
  ARCHETYPE_IDS,
  DEFAULT_CONTINENT_SIZE,
  DEFAULT_LOCKS,
  HERALDRY_PALETTES,
  KINGDOM_HASH_PREFIX,
  MAX_CONTINENT_SIZE,
  MAX_FAVORITES,
  MIN_CONTINENT_SIZE,
  decodeKingdomShare,
  encodeKingdomShare,
  generateContinentAtlas,
  generateKingdomProfile,
  kingdomShareHash,
  type ArchetypeFilter,
  type ArchetypeId,
  type FieldLocks,
  type GenerationMode,
  type GovernmentFilter,
  type KingdomProfile,
} from '@/utils/kingdomName';

const FAVORITES_STORAGE_KEY = 'kingdomNameGenerator.favorites.v1';

const ARCHETYPE_FILTERS: readonly ArchetypeFilter[] = ['mixed', ...ARCHETYPE_IDS];
const GOVERNMENT_FILTERS: readonly GovernmentFilter[] = [
  'any',
  'monarchy',
  'parliament',
  'theocracy',
];

function HeraldryShield({
  colorIdx,
  emblemIdx,
}: {
  colorIdx: number;
  emblemIdx: number;
}) {
  const palette = HERALDRY_PALETTES[colorIdx] ?? HERALDRY_PALETTES[0];

  const renderEmblem = () => {
    switch (emblemIdx % 6) {
      case 0:
        // Geometric wolf / northern peak
        return (
          <path
            d="M14 29 L18 16 L22 22 L26 16 L30 29 L22 25 Z"
            fill={palette.secondaryHex}
          />
        );
      case 1:
        // Desert sun & crescent
        return (
          <g fill={palette.secondaryHex}>
            <circle cx="22" cy="21" r="6" />
            <circle cx="24.5" cy="19.5" r="4.5" fill={palette.primaryHex} />
            <circle cx="26" cy="20" r="1.5" fill={palette.accentHex} />
          </g>
        );
      case 2:
        // Maritime trident
        return (
          <path
            d="M22 13 V31 M16 16 V22 Q16 25 22 25 Q28 25 28 22 V16 M14 18 L16 15 L18 18 M20 15 L22 12 L24 15 M26 18 L28 15 L30 18"
            stroke={palette.secondaryHex}
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );
      case 3:
        // Sylvan leaf & star
        return (
          <g>
            <path
              d="M22 12 C28 16 29 24 22 31 C15 24 16 16 22 12 Z"
              fill={palette.secondaryHex}
            />
            <path d="M22 15 V29" stroke={palette.primaryHex} strokeWidth="1.5" />
          </g>
        );
      case 4:
        // Industrial gear
        return (
          <g fill="none" stroke={palette.secondaryHex} strokeWidth="2.2">
            <circle cx="22" cy="22" r="6" />
            <circle cx="22" cy="22" r="2" fill={palette.accentHex} stroke="none" />
            <path d="M22 13 V16 M22 28 V31 M13 22 H16 M28 22 H31 M15.6 15.6 L17.8 17.8 M26.2 26.2 L28.4 28.4 M28.4 15.6 L26.2 17.8 M17.8 26.2 L15.6 28.4" />
          </g>
        );
      default:
        // Eastern imperial cloud & diamond
        return (
          <g fill={palette.secondaryHex}>
            <polygon points="22,12 29,22 22,32 15,22" />
            <circle cx="22" cy="22" r="3.2" fill={palette.primaryHex} />
            <circle cx="22" cy="22" r="1.4" fill={palette.accentHex} />
          </g>
        );
    }
  };

  return (
    <svg
      width="44"
      height="50"
      viewBox="0 0 44 50"
      aria-hidden="true"
      className="shrink-0 drop-shadow-xs"
    >
      <path
        d="M5 6 H39 V25 C39 36 31 43 22 47 C13 43 5 36 5 25 Z"
        fill={palette.primaryHex}
        stroke={palette.accentHex}
        strokeWidth="2.2"
      />
      <path
        d="M8 9 H36 V24.5 C36 33.5 29.5 39.5 22 43.2 C14.5 39.5 8 33.5 8 24.5 Z"
        fill="none"
        stroke={palette.secondaryHex}
        strokeOpacity="0.35"
        strokeWidth="1"
      />
      {renderEmblem()}
    </svg>
  );
}

interface ResolvedKingdom {
  profile: KingdomProfile;
  fullName: string;
  archetypeLabel: string;
  governmentLabel: string;
  governmentTitle: string;
  terrain: string;
  heraldryColor: string;
  heraldryEmblem: string;
  heraldryText: string;
  motto: string;
  lore: string;
  relation: string;
}

export function KingdomNameGenerator() {
  const t = useTranslations('tools.kingdomNameGenerator.ui');

  const [mode, setMode] = useState<GenerationMode>('single');
  const [archetypeFilter, setArchetypeFilter] = useState<ArchetypeFilter>('mixed');
  const [governmentFilter, setGovernmentFilter] = useState<GovernmentFilter>('any');
  const [continentCount, setContinentCount] = useState<number>(DEFAULT_CONTINENT_SIZE);
  const [locks, setLocks] = useState<FieldLocks>(DEFAULT_LOCKS);

  const [kingdoms, setKingdoms] = useState<KingdomProfile[]>([]);
  const [favorites, setFavorites] = useState<KingdomProfile[]>([]);
  const [copiedFlag, setCopiedFlag] = useState(false);
  const [sharedFlag, setSharedFlag] = useState(false);
  const [loadedFromShare, setLoadedFromShare] = useState(false);

  // 初始化：优先从隐私 Hash 还原，否则生成默认单国档案；同步读取本地收藏
  useEffect(() => {
    try {
      const rawFav = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (rawFav) {
        const parsed = JSON.parse(rawFav) as unknown;
        if (Array.isArray(parsed)) {
          setFavorites(parsed.slice(0, MAX_FAVORITES) as KingdomProfile[]);
        }
      }
    } catch {
      // 忽略本地存储读取异常
    }

    const token = kingdomShareHash.read();
    if (token) {
      const restored = decodeKingdomShare(token);
      if (restored) {
        setMode(restored.mode);
        setArchetypeFilter(restored.archetypeFilter);
        setGovernmentFilter(restored.governmentFilter);
        if (restored.mode === 'continent') {
          setContinentCount(
            Math.min(MAX_CONTINENT_SIZE, Math.max(MIN_CONTINENT_SIZE, restored.kingdoms.length)),
          );
        }
        setKingdoms(restored.kingdoms);
        setLoadedFromShare(true);
        kingdomShareHash.remember(token);
        return;
      }
    }

    setKingdoms([generateKingdomProfile('mixed', 'any')]);
  }, []);

  const persistFavorites = useCallback((next: KingdomProfile[]) => {
    setFavorites(next);
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // 忽略隐私模式或配额异常
    }
  }, []);

  const fullNamePatterns = useMemo(
    () => (t.raw('fullNamePatterns') as string[]) ?? ['{title} of {name}'],
    [t],
  );
  const heraldryColors = useMemo(() => (t.raw('heraldryColors') as string[]) ?? [], [t]);
  const heraldryEmblems = useMemo(() => (t.raw('heraldryEmblems') as string[]) ?? [], [t]);
  const mottos = useMemo(() => (t.raw('mottos') as string[]) ?? [], [t]);
  const lores = useMemo(() => (t.raw('lores') as string[]) ?? [], [t]);
  const relations = useMemo(() => (t.raw('relations') as string[]) ?? [], [t]);

  const resolveKingdom = useCallback(
    (profile: KingdomProfile): ResolvedKingdom => {
      const archetypeLabel = t(`archetypes.${profile.archetype}`);
      const governmentLabel = t(`governments.${profile.government}`);
      const governmentTitle = t(`titles.${profile.archetype}.${profile.government}`);
      const pattern = fullNamePatterns[profile.titleVariant % fullNamePatterns.length] ?? '{title} of {name}';
      const fullName = pattern
        .replace(/\{title\}/g, governmentTitle)
        .replace(/\{name\}/g, profile.shortName);

      const terrainList = (t.raw(`terrains.${profile.archetype}`) as string[]) ?? [];
      const terrain = terrainList[profile.terrainIdx % Math.max(1, terrainList.length)] ?? '';

      const heraldryColor =
        heraldryColors[profile.heraldryColorIdx % Math.max(1, heraldryColors.length)] ?? '';
      const heraldryEmblem =
        heraldryEmblems[profile.heraldryEmblemIdx % Math.max(1, heraldryEmblems.length)] ?? '';
      const heraldryText = `${heraldryColor} · ${heraldryEmblem}`;

      const motto = mottos[profile.mottoIdx % Math.max(1, mottos.length)] ?? '';
      const rawLore = lores[profile.loreIdx % Math.max(1, lores.length)] ?? '';
      const lore = rawLore
        .replace(/\{name\}/g, profile.shortName)
        .replace(/\{capital\}/g, profile.capitalName);

      const relation = relations[profile.relationIdx % Math.max(1, relations.length)] ?? '';

      return {
        profile,
        fullName,
        archetypeLabel,
        governmentLabel,
        governmentTitle,
        terrain,
        heraldryColor,
        heraldryEmblem,
        heraldryText,
        motto,
        lore,
        relation,
      };
    },
    [t, fullNamePatterns, heraldryColors, heraldryEmblems, mottos, lores, relations],
  );

  const resolvedKingdoms = useMemo(
    () => kingdoms.map((item) => resolveKingdom(item)),
    [kingdoms, resolveKingdom],
  );

  const resolvedFavorites = useMemo(
    () => favorites.map((item) => resolveKingdom(item)),
    [favorites, resolveKingdom],
  );

  const favoriteKeys = useMemo(
    () => new Set(favorites.map((item) => `${item.shortName.toLowerCase()}::${item.capitalName.toLowerCase()}`)),
    [favorites],
  );

  const lockedCount = useMemo(
    () => Object.values(locks).filter(Boolean).length,
    [locks],
  );

  const handleGenerate = () => {
    setLoadedFromShare(false);
    kingdomShareHash.forget();
    if (mode === 'single') {
      const prev = kingdoms.length === 1 ? kingdoms[0] : null;
      const next = generateKingdomProfile(archetypeFilter, governmentFilter, {
        previous: prev,
        locks,
      });
      setKingdoms([next]);
    } else {
      const atlas = generateContinentAtlas(continentCount, archetypeFilter, governmentFilter);
      setKingdoms(atlas);
    }
  };

  const handleModeChange = (nextMode: GenerationMode) => {
    setMode(nextMode);
    setLoadedFromShare(false);
    kingdomShareHash.forget();
    if (nextMode === 'single') {
      setLocks(DEFAULT_LOCKS);
      setKingdoms([generateKingdomProfile(archetypeFilter, governmentFilter)]);
    } else {
      setKingdoms(generateContinentAtlas(continentCount, archetypeFilter, governmentFilter));
    }
  };

  const handleArchetypeChange = (nextArch: ArchetypeFilter) => {
    setArchetypeFilter(nextArch);
    if (mode === 'single' && nextArch !== 'mixed') {
      setLocks(DEFAULT_LOCKS);
    }
  };

  const toggleLock = (field: keyof FieldLocks) => {
    setLocks((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const toggleFavorite = (profile: KingdomProfile) => {
    const key = `${profile.shortName.toLowerCase()}::${profile.capitalName.toLowerCase()}`;
    if (favoriteKeys.has(key)) {
      persistFavorites(
        favorites.filter(
          (item) => `${item.shortName.toLowerCase()}::${item.capitalName.toLowerCase()}` !== key,
        ),
      );
    } else {
      persistFavorites([profile, ...favorites].slice(0, MAX_FAVORITES));
    }
  };

  const formatPlainText = (items: ResolvedKingdom[]): string =>
    items
      .map((item, idx) => {
        const prefix = items.length > 1 ? `${idx + 1}. ` : '';
        const lines = [
          `${prefix}${item.fullName} (${item.profile.shortName})`,
          `  - ${t('fieldArchetype')}: ${item.archetypeLabel}`,
          `  - ${t('fieldGovernment')}: ${item.governmentLabel} (${item.governmentTitle})`,
          `  - ${t('fieldCapital')}: ${item.profile.capitalName}`,
          `  - ${t('fieldTerrain')}: ${item.terrain}`,
          `  - ${t('fieldHeraldry')}: ${item.heraldryText}`,
          `  - ${t('fieldMotto')}: "${item.motto}"`,
          `  - ${t('fieldLore')}: ${item.lore}`,
        ];
        if (items.length > 1) {
          lines.push(`  - ${t('fieldRelation')}: ${item.relation}`);
        }
        return lines.join('\n');
      })
      .join('\n\n');

  const formatMarkdown = (items: ResolvedKingdom[], heading: string): string => {
    const header = `# ${heading}\n\n`;
    const body = items
      .map((item, idx) => {
        const titleLine =
          items.length > 1
            ? `## ${idx + 1}. ${item.fullName}`
            : `## ${item.fullName}`;
        const rows = [
          titleLine,
          '',
          `- **${t('fieldShortName')}**: ${item.profile.shortName}`,
          `- **${t('fieldArchetype')}**: ${item.archetypeLabel}`,
          `- **${t('fieldGovernment')}**: ${item.governmentLabel} (${item.governmentTitle})`,
          `- **${t('fieldCapital')}**: ${item.profile.capitalName}`,
          `- **${t('fieldTerrain')}**: ${item.terrain}`,
          `- **${t('fieldHeraldry')}**: ${item.heraldryText}`,
          `- **${t('fieldMotto')}**: *${item.motto}*`,
          `- **${t('fieldLore')}**: ${item.lore}`,
        ];
        if (items.length > 1) {
          rows.push(`- **${t('fieldRelation')}**: ${item.relation}`);
        }
        return rows.join('\n');
      })
      .join('\n\n');
    return `${header}${body}\n`;
  };

  const formatJson = (items: ResolvedKingdom[]): string =>
    JSON.stringify(
      items.map((item) => ({
        fullName: item.fullName,
        shortName: item.profile.shortName,
        archetype: item.archetypeLabel,
        archetypeId: item.profile.archetype,
        government: item.governmentLabel,
        governmentTitle: item.governmentTitle,
        capital: item.profile.capitalName,
        terrain: item.terrain,
        heraldry: {
          colors: item.heraldryColor,
          emblem: item.heraldryEmblem,
          palette: HERALDRY_PALETTES[item.profile.heraldryColorIdx] ?? HERALDRY_PALETTES[0],
        },
        motto: item.motto,
        foundingLore: item.lore,
        ...(items.length > 1 ? { regionalRole: item.relation } : {}),
      })),
      null,
      2,
    ) + '\n';

  const handleCopy = async () => {
    if (resolvedKingdoms.length === 0) return;
    const ok = await copyText(formatPlainText(resolvedKingdoms));
    if (ok) {
      setCopiedFlag(true);
      window.setTimeout(() => setCopiedFlag(false), 1800);
    }
  };

  const handleShare = async () => {
    if (kingdoms.length === 0) return;
    const token = encodeKingdomShare({
      v: 1,
      mode,
      archetypeFilter,
      governmentFilter,
      kingdoms,
    });
    kingdomShareHash.remember(token);
    const shareUrl = `${window.location.origin}${window.location.pathname}${KINGDOM_HASH_PREFIX}${token}`;
    const ok = await copyText(shareUrl);
    if (ok) {
      setSharedFlag(true);
      window.setTimeout(() => setSharedFlag(false), 2000);
    }
  };

  const handleExport = (
    format: 'md' | 'json' | 'txt',
    items: ResolvedKingdom[],
    filenameBase: string,
    heading: string,
  ) => {
    if (items.length === 0) return;
    if (format === 'md') {
      downloadText(`${filenameBase}.md`, formatMarkdown(items, heading), 'text/markdown');
    } else if (format === 'json') {
      downloadText(`${filenameBase}.json`, formatJson(items), 'application/json');
    } else {
      downloadText(`${filenameBase}.txt`, formatPlainText(items) + '\n', 'text/plain');
    }
  };

  const renderLockButton = (field: keyof FieldLocks, fieldLabel: string) => {
    const isLocked = locks[field];
    return (
      <button
        type="button"
        onClick={() => toggleLock(field)}
        aria-pressed={isLocked}
        aria-label={
          isLocked
            ? t('unlockFieldAria', { field: fieldLabel })
            : t('lockFieldAria', { field: fieldLabel })
        }
        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium transition-colors shrink-0 ${
          isLocked
            ? 'border-primary-300 bg-primary-50 text-primary-700'
            : 'border-neutral-200 bg-white text-neutral-500 hover:border-neutral-300 hover:text-neutral-800'
        }`}
      >
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {isLocked ? (
            <>
              <rect x="5" y="11" width="14" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </>
          ) : (
            <>
              <rect x="5" y="11" width="14" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 7.5-1.9" />
            </>
          )}
        </svg>
        {isLocked ? <span>{t('lockedBadge')}</span> : null}
      </button>
    );
  };

  const activeSingle = mode === 'single' ? resolvedKingdoms[0] ?? null : null;

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* 左侧控制面板 */}
        <div className="w-full lg:w-2/5 min-w-0 space-y-5">
          <OptionToggle
            label={t('modeLabel')}
            value={mode}
            onChange={handleModeChange}
            options={[
              { value: 'single', label: t('modeSingle') },
              { value: 'continent', label: t('modeContinent') },
            ]}
          />

          {/* 文化与地形原型筛选 */}
          <fieldset className="min-w-0 space-y-2">
            <legend dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
              {t('archetypeLabel')}
            </legend>
            <div className="grid grid-cols-1 min-[340px]:grid-cols-2 gap-2">
              {ARCHETYPE_FILTERS.map((item) => {
                const isActive = archetypeFilter === item;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleArchetypeChange(item)}
                    dir="auto"
                    className={`rounded-lg border px-3 py-2 text-start text-sm transition-colors break-words ${
                      isActive
                        ? 'border-primary-500 bg-primary-50 text-primary-800 font-medium shadow-xs'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
                    }`}
                  >
                    {t(`archetypes.${item}`)}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* 政体类型筛选 */}
          <OptionToggle
            label={t('governmentLabel')}
            value={governmentFilter}
            onChange={setGovernmentFilter}
            options={GOVERNMENT_FILTERS.map((gov) => ({
              value: gov,
              label: t(`governments.${gov}`),
            }))}
          />

          {/* 大陆势力图谱邻国数量 */}
          {mode === 'continent' && (
            <NumberStepper
              label={t('continentCountLabel')}
              value={continentCount}
              onChange={setContinentCount}
              min={MIN_CONTINENT_SIZE}
              max={MAX_CONTINENT_SIZE}
              hint={t('continentCountHint')}
            />
          )}

          {/* 主生成按钮 */}
          <div className="pt-1 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleGenerate}
              className="btn btn-primary flex-1 min-w-[180px]"
            >
              {mode === 'continent'
                ? t('generateContinentButton', { count: continentCount })
                : lockedCount > 0
                  ? t('rerollUnlockedButton')
                  : t('generateSingleButton')}
            </button>
            {mode === 'single' && lockedCount > 0 && (
              <button
                type="button"
                onClick={() => setLocks(DEFAULT_LOCKS)}
                className="btn btn-secondary text-sm"
              >
                {t('unlockAllButton')}
              </button>
            )}
          </div>

          {mode === 'single' && lockedCount > 0 && (
            <p dir="auto" className="text-xs text-primary-700 bg-primary-50/70 border border-primary-100 rounded-lg px-3 py-2 break-words">
              {t('lockedSummary', { count: lockedCount })}
            </p>
          )}
        </div>

        {/* 右侧结果展示区 */}
        <div className="w-full lg:w-3/5 min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-neutral-100 min-w-0">
            <h2
              dir="auto"
              className="text-lg font-medium text-neutral-900 break-words"
            >
              {mode === 'continent'
                ? t('resultsContinentTitle', { count: resolvedKingdoms.length })
                : t('resultsSingleTitle')}
            </h2>

            {resolvedKingdoms.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="btn btn-secondary !px-2.5 !py-1.5 text-xs"
                >
                  {copiedFlag ? t('copied') : t('copyButton')}
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="btn btn-secondary !px-2.5 !py-1.5 text-xs"
                >
                  {sharedFlag ? t('shareCopied') : t('shareButton')}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleExport(
                      'md',
                      resolvedKingdoms,
                      mode === 'continent' ? 'continent-kingdoms-atlas' : 'kingdom-profile',
                      mode === 'continent' ? t('atlasExportTitle') : t('profileExportTitle'),
                    )
                  }
                  className="btn btn-secondary !px-2.5 !py-1.5 text-xs"
                >
                  {t('exportMd')}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleExport(
                      'json',
                      resolvedKingdoms,
                      mode === 'continent' ? 'continent-kingdoms-atlas' : 'kingdom-profile',
                      mode === 'continent' ? t('atlasExportTitle') : t('profileExportTitle'),
                    )
                  }
                  className="btn btn-secondary !px-2.5 !py-1.5 text-xs"
                >
                  {t('exportJson')}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleExport(
                      'txt',
                      resolvedKingdoms,
                      mode === 'continent' ? 'continent-kingdoms-atlas' : 'kingdom-profile',
                      mode === 'continent' ? t('atlasExportTitle') : t('profileExportTitle'),
                    )
                  }
                  className="btn btn-secondary !px-2.5 !py-1.5 text-xs"
                >
                  {t('exportTxt')}
                </button>
              </div>
            )}
          </div>

          {loadedFromShare && (
            <p
              dir="auto"
              className="rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-2 text-xs text-primary-800 break-words"
            >
              {t('sharedLoadedBanner')}
            </p>
          )}

          <div aria-live="polite" className="min-w-0 space-y-4">
            {resolvedKingdoms.length === 0 ? (
              <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50 p-6 text-center text-sm text-neutral-500">
                {t('emptyState')}
              </div>
            ) : activeSingle ? (
              /* 单国深度档案卡片（支持单项锁定重随） */
              <article className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-4 sm:p-5 space-y-4 min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-neutral-200/80 min-w-0">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <HeraldryShield
                      colorIdx={activeSingle.profile.heraldryColorIdx}
                      emblemIdx={activeSingle.profile.heraldryEmblemIdx}
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-block rounded-full bg-primary-100 px-2.5 py-0.5 text-xs font-medium text-primary-800">
                          {activeSingle.archetypeLabel}
                        </span>
                        {renderLockButton('name', t('fieldFullName'))}
                      </div>
                      <h3
                        dir="auto"
                        className="text-xl sm:text-2xl font-bold text-neutral-900 break-words"
                      >
                        {activeSingle.fullName}
                      </h3>
                      <p className="text-sm text-neutral-600 break-words">
                        <span>{t('fieldShortName')}: </span>
                        <span dir="ltr" className="font-semibold text-neutral-900">
                          {activeSingle.profile.shortName}
                        </span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleFavorite(activeSingle.profile)}
                    aria-pressed={favoriteKeys.has(
                      `${activeSingle.profile.shortName.toLowerCase()}::${activeSingle.profile.capitalName.toLowerCase()}`,
                    )}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors shrink-0 ${
                      favoriteKeys.has(
                        `${activeSingle.profile.shortName.toLowerCase()}::${activeSingle.profile.capitalName.toLowerCase()}`,
                      )
                        ? 'border-amber-300 bg-amber-50 text-amber-800'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    {favoriteKeys.has(
                      `${activeSingle.profile.shortName.toLowerCase()}::${activeSingle.profile.capitalName.toLowerCase()}`,
                    )
                      ? `★ ${t('favoritedButton')}`
                      : `☆ ${t('favoriteButton')}`}
                  </button>
                </div>

                {/* 核心档案字段网格 */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
                  <div className="rounded-lg border border-neutral-200/80 bg-white p-3 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-neutral-500">
                        {t('fieldGovernment')}
                      </span>
                      {renderLockButton('government', t('fieldGovernment'))}
                    </div>
                    <p dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                      {activeSingle.governmentTitle}
                    </p>
                    <p dir="auto" className="text-xs text-neutral-500 break-words">
                      {activeSingle.governmentLabel}
                    </p>
                  </div>

                  <div className="rounded-lg border border-neutral-200/80 bg-white p-3 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-neutral-500">
                        {t('fieldCapital')}
                      </span>
                      {renderLockButton('capital', t('fieldCapital'))}
                    </div>
                    <p dir="ltr" className="text-sm font-semibold text-neutral-900 break-words text-start">
                      {activeSingle.profile.capitalName}
                    </p>
                  </div>

                  <div className="rounded-lg border border-neutral-200/80 bg-white p-3 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-neutral-500">
                        {t('fieldTerrain')}
                      </span>
                      {renderLockButton('terrain', t('fieldTerrain'))}
                    </div>
                    <p dir="auto" className="text-sm text-neutral-800 break-words">
                      {activeSingle.terrain}
                    </p>
                  </div>

                  <div className="rounded-lg border border-neutral-200/80 bg-white p-3 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-neutral-500">
                        {t('fieldHeraldry')}
                      </span>
                      {renderLockButton('heraldry', t('fieldHeraldry'))}
                    </div>
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="inline-block h-3.5 w-3.5 rounded-full border border-neutral-300 shrink-0"
                        style={{
                          backgroundColor:
                            (HERALDRY_PALETTES[activeSingle.profile.heraldryColorIdx] ??
                              HERALDRY_PALETTES[0]).primaryHex,
                        }}
                      />
                      <span
                        className="inline-block h-3.5 w-3.5 rounded-full border border-neutral-300 shrink-0"
                        style={{
                          backgroundColor:
                            (HERALDRY_PALETTES[activeSingle.profile.heraldryColorIdx] ??
                              HERALDRY_PALETTES[0]).secondaryHex,
                        }}
                      />
                      <p dir="auto" className="text-sm text-neutral-800 break-words">
                        {activeSingle.heraldryText}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 治国格言与建国背景 */}
                <div className="rounded-lg border border-primary-100 bg-white p-3.5 min-w-0 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-neutral-500">
                      {t('fieldMotto')} &amp; {t('fieldLore')}
                    </span>
                    {renderLockButton('lore', t('fieldLore'))}
                  </div>
                  <blockquote
                    dir="auto"
                    className="border-s-2 border-primary-400 ps-3 text-sm italic font-medium text-primary-950 break-words"
                  >
                    “{activeSingle.motto}”
                  </blockquote>
                  <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
                    {activeSingle.lore}
                  </p>
                </div>
              </article>
            ) : (
              /* 大陆势力图谱卡片网格（6–12 个邻国） */
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
                {resolvedKingdoms.map((item, idx) => {
                  const isFav = favoriteKeys.has(
                    `${item.profile.shortName.toLowerCase()}::${item.profile.capitalName.toLowerCase()}`,
                  );
                  return (
                    <article
                      key={item.profile.id}
                      className="rounded-xl border border-neutral-200 bg-neutral-50/50 p-3.5 space-y-2.5 min-w-0"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <HeraldryShield
                          colorIdx={item.profile.heraldryColorIdx}
                          emblemIdx={item.profile.heraldryEmblemIdx}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1.5">
                            <span
                              dir="ltr"
                              className="text-xs font-mono text-neutral-400 tabular-nums"
                            >
                              #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleFavorite(item.profile)}
                              aria-pressed={isFav}
                              aria-label={isFav ? t('favoritedButton') : t('favoriteButton')}
                              className={`text-sm leading-none px-1.5 py-0.5 rounded ${
                                isFav
                                  ? 'text-amber-600'
                                  : 'text-neutral-400 hover:text-neutral-700'
                              }`}
                            >
                              {isFav ? '★' : '☆'}
                            </button>
                          </div>
                          <h3
                            dir="auto"
                            className="text-sm font-bold text-neutral-900 break-words"
                          >
                            {item.fullName}
                          </h3>
                          <div className="mt-1 flex flex-wrap gap-1">
                            <span className="rounded bg-primary-50 px-1.5 py-0.5 text-[11px] font-medium text-primary-700">
                              {item.archetypeLabel}
                            </span>
                            <span className="rounded bg-neutral-200/70 px-1.5 py-0.5 text-[11px] text-neutral-700">
                              {item.relation}
                            </span>
                          </div>
                        </div>
                      </div>

                      <dl className="grid grid-cols-2 gap-x-2 gap-y-1 text-xs border-t border-neutral-200/70 pt-2 min-w-0">
                        <div className="min-w-0">
                          <dt className="text-neutral-400">{t('fieldCapital')}</dt>
                          <dd dir="ltr" className="font-medium text-neutral-800 break-words text-start">
                            {item.profile.capitalName}
                          </dd>
                        </div>
                        <div className="min-w-0">
                          <dt className="text-neutral-400">{t('fieldGovernment')}</dt>
                          <dd dir="auto" className="font-medium text-neutral-800 break-words">
                            {item.governmentLabel}
                          </dd>
                        </div>
                      </dl>

                      <p dir="auto" className="text-xs text-neutral-600 leading-relaxed break-words">
                        {item.lore}
                      </p>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* 收藏夹 */}
          <div className="pt-4 border-t border-neutral-100 space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <h3 dir="auto" className="text-sm font-semibold text-neutral-800 break-words">
                {t('favoritesHeading', { count: resolvedFavorites.length })}
              </h3>
              {resolvedFavorites.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      handleExport(
                        'md',
                        resolvedFavorites,
                        'favorite-kingdoms',
                        t('atlasExportTitle'),
                      )
                    }
                    className="text-xs text-primary-700 hover:underline px-1.5 py-0.5"
                  >
                    {t('exportFavoritesMd')}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleExport(
                        'json',
                        resolvedFavorites,
                        'favorite-kingdoms',
                        t('atlasExportTitle'),
                      )
                    }
                    className="text-xs text-primary-700 hover:underline px-1.5 py-0.5"
                  >
                    {t('exportFavoritesJson')}
                  </button>
                  <button
                    type="button"
                    onClick={() => persistFavorites([])}
                    className="text-xs text-neutral-500 hover:text-neutral-800 px-1.5 py-0.5"
                  >
                    {t('clearFavoritesButton')}
                  </button>
                </div>
              )}
            </div>

            {resolvedFavorites.length === 0 ? (
              <p dir="auto" className="text-xs text-neutral-500 break-words">
                {t('favoritesEmpty')}
              </p>
            ) : (
              <ul className="flex flex-wrap gap-2 min-w-0">
                {resolvedFavorites.map((fav) => (
                  <li
                    key={`${fav.profile.shortName}-${fav.profile.capitalName}`}
                    className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs text-neutral-800"
                  >
                    <span dir="auto" className="font-medium break-words">
                      {fav.fullName}
                    </span>
                    <span className="text-neutral-400">·</span>
                    <span dir="ltr" className="text-neutral-600">
                      {fav.profile.capitalName}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(fav.profile)}
                      aria-label={t('removeFavoriteAria', { name: fav.fullName })}
                      className="ms-1 text-neutral-400 hover:text-neutral-700"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
