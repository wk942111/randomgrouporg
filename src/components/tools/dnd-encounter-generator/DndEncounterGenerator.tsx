'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  calculateEncounterMetrics,
  calculatePartyThresholds,
  clampPartyLevel,
  clampPartySize,
  DIFFICULTY_TIERS,
  ENCOUNTER_BIOMES,
  ENCOUNTER_STYLES,
  formatNumber,
  generateEncounter,
  MAX_PARTY_LEVEL,
  MAX_PARTY_SIZE,
  MIN_PARTY_LEVEL,
  MIN_PARTY_SIZE,
  rebalanceSingleSlot,
  rollNarrative,
  type DifficultyTier,
  type EffectiveDifficulty,
  type EncounterBiome,
  type EncounterSlot,
  type EncounterStyle,
  type GeneratedEncounter,
} from '@/utils/dndEncounter';

const STORAGE_KEY = 'dndEncounterGenerator.prefs.v1';

const DIFFICULTY_BADGE_CLASSES: Record<EffectiveDifficulty, string> = {
  trivial: 'border-neutral-200 bg-neutral-100 text-neutral-700',
  easy: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  medium: 'border-sky-200 bg-sky-50 text-sky-800',
  hard: 'border-amber-200 bg-amber-50 text-amber-800',
  deadly: 'border-rose-200 bg-rose-50 text-rose-800',
};

const QUICK_PARTY_PRESETS = [
  { key: 'tier1', size: 4, level: 1 },
  { key: 'tier2', size: 4, level: 5 },
  { key: 'tier3', size: 4, level: 10 },
  { key: 'tier4', size: 4, level: 15 },
] as const;

export function DndEncounterGenerator() {
  const t = useTranslations('tools.dndEncounterGenerator.ui');

  const [partySize, setPartySize] = useState<number>(4);
  const [partyLevel, setPartyLevel] = useState<number>(5);
  const [mixedLevelsMode, setMixedLevelsMode] = useState<boolean>(false);
  const [memberLevels, setMemberLevels] = useState<number[]>([5, 5, 5, 5]);
  const [difficulty, setDifficulty] = useState<DifficultyTier>('medium');
  const [biome, setBiome] = useState<EncounterBiome>('dungeon');
  const [style, setStyle] = useState<EncounterStyle>('balanced');
  const [encounter, setEncounter] = useState<GeneratedEncounter | null>(null);
  const [statusNotice, setStatusNotice] = useState<string>('');

  const effectiveLevels = useMemo(
    () => (mixedLevelsMode ? memberLevels : Array.from({ length: partySize }, () => partyLevel)),
    [mixedLevelsMode, memberLevels, partySize, partyLevel],
  );

  const partyThresholds = useMemo(
    () => calculatePartyThresholds(effectiveLevels),
    [effectiveLevels],
  );

  const situations = useMemo(() => t.raw('situations') as string[], [t]);
  const tactics = useMemo(() => t.raw('tactics') as string[], [t]);
  const nonCombatHooks = useMemo(() => t.raw('nonCombatHooks') as string[], [t]);
  const lootHints = useMemo(() => t.raw('lootHints') as string[], [t]);
  const biomeHazards = useMemo(
    () => t.raw('biomeHazards') as Record<EncounterBiome, string[]>,
    [t],
  );

  const persistPrefs = useCallback(
    (
      nextSize: number,
      nextLevel: number,
      nextDiff: DifficultyTier,
      nextBiome: EncounterBiome,
      nextStyle: EncounterStyle,
    ) => {
      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            partySize: nextSize,
            partyLevel: nextLevel,
            difficulty: nextDiff,
            biome: nextBiome,
            style: nextStyle,
          }),
        );
      } catch {
        // Ignore storage write errors in restricted browsing modes
      }
    },
    [],
  );

  // Restore saved preferences & generate initial encounter strictly on client
  useEffect(() => {
    let initSize = 4;
    let initLevel = 5;
    let initDiff: DifficultyTier = 'medium';
    let initBiome: EncounterBiome = 'dungeon';
    let initStyle: EncounterStyle = 'balanced';

    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<{
          partySize: number;
          partyLevel: number;
          difficulty: DifficultyTier;
          biome: EncounterBiome;
          style: EncounterStyle;
        }>;
        if (typeof parsed.partySize === 'number') initSize = clampPartySize(parsed.partySize);
        if (typeof parsed.partyLevel === 'number') initLevel = clampPartyLevel(parsed.partyLevel);
        if (parsed.difficulty && DIFFICULTY_TIERS.includes(parsed.difficulty)) {
          initDiff = parsed.difficulty;
        }
        if (parsed.biome && ENCOUNTER_BIOMES.includes(parsed.biome)) {
          initBiome = parsed.biome;
        }
        if (parsed.style && ENCOUNTER_STYLES.includes(parsed.style)) {
          initStyle = parsed.style;
        }
      }
    } catch {
      // Ignore storage read errors
    }

    const levels = Array.from({ length: initSize }, () => initLevel);
    setPartySize(initSize);
    setPartyLevel(initLevel);
    setMemberLevels(levels);
    setDifficulty(initDiff);
    setBiome(initBiome);
    setStyle(initStyle);
    setEncounter(
      generateEncounter({
        memberLevels: levels,
        difficulty: initDiff,
        biome: initBiome,
        style: initStyle,
      }),
    );
  }, []);

  const syncMetricsWithLevels = useCallback((nextLevels: number[]) => {
    setEncounter((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        metrics: calculateEncounterMetrics(prev.slots, nextLevels),
      };
    });
  }, []);

  const handlePartySizeChange = (nextRaw: number) => {
    const nextSize = clampPartySize(nextRaw);
    setPartySize(nextSize);
    const nextLevels = mixedLevelsMode
      ? Array.from({ length: nextSize }, (_, idx) => memberLevels[idx] ?? partyLevel)
      : Array.from({ length: nextSize }, () => partyLevel);
    setMemberLevels(nextLevels);
    syncMetricsWithLevels(nextLevels);
    persistPrefs(nextSize, partyLevel, difficulty, biome, style);
  };

  const handlePartyLevelChange = (nextRaw: number) => {
    const nextLevel = clampPartyLevel(nextRaw);
    setPartyLevel(nextLevel);
    const nextLevels = Array.from({ length: partySize }, () => nextLevel);
    setMemberLevels(nextLevels);
    setMixedLevelsMode(false);
    syncMetricsWithLevels(nextLevels);
    persistPrefs(partySize, nextLevel, difficulty, biome, style);
  };

  const handleMemberLevelChange = (index: number, nextRaw: number) => {
    const nextLevel = clampPartyLevel(nextRaw);
    const nextLevels = memberLevels.map((lvl, idx) => (idx === index ? nextLevel : lvl));
    setMemberLevels(nextLevels);
    syncMetricsWithLevels(nextLevels);
  };

  const handleApplyPreset = (size: number, level: number) => {
    const nextLevels = Array.from({ length: size }, () => level);
    setPartySize(size);
    setPartyLevel(level);
    setMixedLevelsMode(false);
    setMemberLevels(nextLevels);
    const nextEnc = generateEncounter({
      memberLevels: nextLevels,
      difficulty,
      biome,
      style,
    });
    setEncounter(nextEnc);
    setStatusNotice('');
    persistPrefs(size, level, difficulty, biome, style);
  };

  const handleSelectDifficulty = (nextDiff: DifficultyTier) => {
    setDifficulty(nextDiff);
    persistPrefs(partySize, partyLevel, nextDiff, biome, style);
    const locked = encounter ? encounter.slots.filter((s) => s.locked) : [];
    setEncounter(
      generateEncounter({
        memberLevels: effectiveLevels,
        difficulty: nextDiff,
        biome,
        style,
        lockedSlots: locked,
      }),
    );
    setStatusNotice('');
  };

  const handleSelectBiome = (nextBiome: EncounterBiome) => {
    setBiome(nextBiome);
    persistPrefs(partySize, partyLevel, difficulty, nextBiome, style);
    const locked = encounter ? encounter.slots.filter((s) => s.locked) : [];
    setEncounter(
      generateEncounter({
        memberLevels: effectiveLevels,
        difficulty,
        biome: nextBiome,
        style,
        lockedSlots: locked,
      }),
    );
    setStatusNotice('');
  };

  const handleSelectStyle = (nextStyle: EncounterStyle) => {
    setStyle(nextStyle);
    persistPrefs(partySize, partyLevel, difficulty, biome, nextStyle);
    const locked = encounter ? encounter.slots.filter((s) => s.locked) : [];
    setEncounter(
      generateEncounter({
        memberLevels: effectiveLevels,
        difficulty,
        biome,
        style: nextStyle,
        lockedSlots: locked,
      }),
    );
    setStatusNotice('');
  };

  const handleGenerate = () => {
    const locked = encounter ? encounter.slots.filter((s) => s.locked) : [];
    const nextEnc = generateEncounter({
      memberLevels: effectiveLevels,
      difficulty,
      biome,
      style,
      lockedSlots: locked,
    });
    setEncounter(nextEnc);
    setStatusNotice(locked.length > 0 ? t('noticeRerolledUnlocked') : t('noticeGenerated'));
  };

  const handleRerollNarrative = () => {
    setEncounter((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        narrative: rollNarrative(effectiveLevels, difficulty),
      };
    });
    setStatusNotice(t('noticeHooksRerolled'));
  };

  const handleToggleLock = (slotId: string) => {
    setEncounter((prev) => {
      if (!prev) return prev;
      const nextSlots = prev.slots.map((s) =>
        s.slotId === slotId ? { ...s, locked: !s.locked } : s,
      );
      return { ...prev, slots: nextSlots };
    });
  };

  const handleUnlockAll = () => {
    setEncounter((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        slots: prev.slots.map((s) => ({ ...s, locked: false })),
      };
    });
    setStatusNotice(t('noticeUnlockedAll'));
  };

  const handleChangeSlotCount = (slotId: string, delta: number) => {
    setEncounter((prev) => {
      if (!prev) return prev;
      const nextSlots = prev.slots.map((s) =>
        s.slotId === slotId ? { ...s, count: Math.min(15, Math.max(1, s.count + delta)) } : s,
      );
      return {
        ...prev,
        slots: nextSlots,
        metrics: calculateEncounterMetrics(nextSlots, effectiveLevels),
      };
    });
  };

  const handleRebalanceSlot = (slotId: string) => {
    setEncounter((prev) => {
      if (!prev) return prev;
      const nextSlots = rebalanceSingleSlot({
        slots: prev.slots,
        slotId,
        memberLevels: effectiveLevels,
        difficulty,
        biome,
      });
      return {
        ...prev,
        slots: nextSlots,
        metrics: calculateEncounterMetrics(nextSlots, effectiveLevels),
      };
    });
    setStatusNotice(t('noticeSlotRebalanced'));
  };

  const handleRemoveSlot = (slotId: string) => {
    setEncounter((prev) => {
      if (!prev || prev.slots.length <= 1) return prev;
      const nextSlots = prev.slots.filter((s) => s.slotId !== slotId);
      return {
        ...prev,
        slots: nextSlots,
        metrics: calculateEncounterMetrics(nextSlots, effectiveLevels),
      };
    });
  };

  const lockedCount = useMemo(
    () => (encounter ? encounter.slots.filter((s) => s.locked).length : 0),
    [encounter],
  );

  const currentHazardList = biomeHazards[biome] ?? biomeHazards.any;
  const activeSituation = encounter
    ? situations[encounter.narrative.situationIndex % situations.length]
    : '';
  const activeHazard = encounter
    ? currentHazardList[encounter.narrative.hazardIndex % currentHazardList.length]
    : '';
  const activeTactic = encounter
    ? tactics[encounter.narrative.tacticIndex % tactics.length]
    : '';
  const activeNonCombat = encounter
    ? nonCombatHooks[encounter.narrative.nonCombatIndex % nonCombatHooks.length]
    : '';
  const activeLoot = encounter
    ? lootHints[encounter.narrative.lootIndex % lootHints.length]
    : '';

  const buildReportText = useCallback((): string => {
    if (!encounter) return '';
    const partySummary = mixedLevelsMode
      ? effectiveLevels.map((lvl) => `Lv ${lvl}`).join(', ')
      : `${partySize} × Lv ${partyLevel}`;

    const lines: string[] = [
      `=== ${t('reportHeader')} ===`,
      `${t('reportParty')}: ${partySummary}`,
      `${t('reportBiome')}: ${t(`biomes.${biome}`)} | ${t('reportStyle')}: ${t(`styles.${style}`)}`,
      `${t('reportDifficulty')}: ${t(`difficulties.${encounter.metrics.difficulty}`)} (${t('reportTarget')}: ${t(`difficulties.${difficulty}`)})`,
      `${t('metricBaseXp')}: ${formatNumber(encounter.metrics.baseXp)} XP (${formatNumber(encounter.metrics.xpPerPlayer)} XP / PC)`,
      `${t('metricAdjustedXp')}: ${formatNumber(encounter.metrics.adjustedXp)} XP (${encounter.metrics.totalMonsters} × ${encounter.metrics.multiplier}x)`,
      `${t('metricDailyBudget')}: ${encounter.metrics.dailyBudgetPercent}%`,
      '',
      `--- ${t('monstersHeading')} ---`,
      ...encounter.slots.map(
        (slot) =>
          `- ${slot.count}x ${slot.monster.name} (CR ${slot.monster.cr}, AC ${slot.monster.ac}, HP ${slot.monster.hp}, ${formatNumber(slot.monster.xp)} XP each = ${formatNumber(slot.monster.xp * slot.count)} XP)`,
      ),
      '',
      `--- ${t('dmNotesHeading')} ---`,
      `${t('situationLabel')}: ${activeSituation}`,
      `${t('hazardLabel')}: ${activeHazard}`,
      `${t('tacticLabel')}: ${activeTactic}`,
      `${t('nonCombatLabel')}: ${activeNonCombat}`,
      `${t('lootLabel')}: ${activeLoot} (~${formatNumber(encounter.narrative.estimatedGold)} GP)`,
    ];

    return lines.join('\n');
  }, [
    encounter,
    mixedLevelsMode,
    effectiveLevels,
    partySize,
    partyLevel,
    biome,
    style,
    difficulty,
    activeSituation,
    activeHazard,
    activeTactic,
    activeNonCombat,
    activeLoot,
    t,
  ]);

  const buildCsvText = useCallback((): string => {
    if (!encounter) return '';
    const headers = [
      t('csvMonster'),
      t('csvCount'),
      t('csvCr'),
      t('csvType'),
      t('csvAc'),
      t('csvHp'),
      t('csvEachXp'),
      t('csvSubtotalXp'),
    ];
    const rows = encounter.slots.map((slot) =>
      [
        slot.monster.name,
        String(slot.count),
        slot.monster.cr,
        t(`monsterTypes.${slot.monster.type}`),
        String(slot.monster.ac),
        String(slot.monster.hp),
        String(slot.monster.xp),
        String(slot.monster.xp * slot.count),
      ]
        .map(csvCell)
        .join(','),
    );
    return [headers.map(csvCell).join(','), ...rows].join('\n');
  }, [encounter, t]);

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* Left: Party & Encounter Settings */}
        <div className="lg:w-2/5 min-w-0 space-y-5">
          {/* Party Size & Level */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="auto" className="text-sm font-semibold text-neutral-900">
                {t('partySectionTitle')}
              </span>
              <button
                type="button"
                onClick={() => setMixedLevelsMode((prev) => !prev)}
                className="text-xs font-medium text-primary-700 hover:text-primary-800 underline underline-offset-2"
              >
                {mixedLevelsMode ? t('useUniformLevel') : t('customizeMixedLevels')}
              </button>
            </div>

            <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-3 min-w-0">
              <NumberStepper
                label={t('partySizeLabel')}
                value={partySize}
                onChange={handlePartySizeChange}
                min={MIN_PARTY_SIZE}
                max={MAX_PARTY_SIZE}
              />
              {!mixedLevelsMode && (
                <NumberStepper
                  label={t('partyLevelLabel')}
                  value={partyLevel}
                  onChange={handlePartyLevelChange}
                  min={MIN_PARTY_LEVEL}
                  max={MAX_PARTY_LEVEL}
                />
              )}
            </div>

            {mixedLevelsMode && (
              <div className="space-y-2 pt-1 min-w-0">
                <p dir="auto" className="text-xs text-neutral-600 break-words">
                  {t('mixedLevelsHint')}
                </p>
                <div className="grid grid-cols-2 min-[420px]:grid-cols-4 gap-2 min-w-0">
                  {memberLevels.map((lvl, idx) => (
                    <label
                      key={`pc-${idx}`}
                      className="flex flex-col gap-1 rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-xs min-w-0"
                    >
                      <span dir="auto" className="text-neutral-500 truncate">
                        {t('playerShort', { index: idx + 1 })}
                      </span>
                      <select
                        value={lvl}
                        onChange={(e) => handleMemberLevelChange(idx, Number(e.target.value))}
                        className="w-full rounded border border-neutral-200 bg-neutral-50 px-1.5 py-1 text-xs font-medium text-neutral-900 outline-none focus:border-primary-500"
                        dir="ltr"
                      >
                        {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                          <option key={n} value={n}>
                            Lv {n}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Party Presets */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {QUICK_PARTY_PRESETS.map((preset) => (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => handleApplyPreset(preset.size, preset.level)}
                  className="rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:border-primary-300 hover:text-primary-700 transition-colors"
                >
                  <span dir="ltr">{`${preset.size}×Lv${preset.level}`}</span>
                </button>
              ))}
            </div>

            {/* Live Party XP Threshold Summary */}
            <div className="pt-2 border-t border-neutral-200/80 space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                <span dir="auto" className="font-medium text-neutral-600">
                  {t('partyThresholdsHeading')}
                </span>
                <span dir="ltr" className="text-neutral-500 tabular-nums">
                  {t('dailyBudgetShort', { xp: formatNumber(partyThresholds.daily) })}
                </span>
              </div>
              <div className="grid grid-cols-2 min-[380px]:grid-cols-4 gap-1.5 text-center">
                {DIFFICULTY_TIERS.map((tier) => (
                  <div
                    key={tier}
                    className={`rounded-lg border px-1.5 py-1.5 min-w-0 ${
                      difficulty === tier
                        ? DIFFICULTY_BADGE_CLASSES[tier]
                        : 'border-neutral-200 bg-white text-neutral-700'
                    }`}
                  >
                    <div dir="auto" className="text-[11px] font-medium truncate">
                      {t(`difficulties.${tier}`)}
                    </div>
                    <div dir="ltr" className="text-xs font-bold tabular-nums">
                      {formatNumber(partyThresholds[tier])}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Target Difficulty */}
          <fieldset className="min-w-0 space-y-2">
            <legend dir="auto" className="block text-sm font-medium text-neutral-700">
              {t('difficultyLabel')}
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {DIFFICULTY_TIERS.map((tier) => {
                const isActive = difficulty === tier;
                return (
                  <button
                    key={tier}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleSelectDifficulty(tier)}
                    className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors break-words ${
                      isActive
                        ? 'border-primary-500 bg-primary-50 text-primary-800 shadow-sm'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    <span dir="auto">{t(`difficulties.${tier}`)}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Biome / Environment */}
          <fieldset className="min-w-0 space-y-2">
            <legend dir="auto" className="block text-sm font-medium text-neutral-700">
              {t('biomeLabel')}
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {ENCOUNTER_BIOMES.map((b) => {
                const isActive = biome === b;
                return (
                  <button
                    key={b}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleSelectBiome(b)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-colors break-words ${
                      isActive
                        ? 'border-primary-500 bg-primary-600 text-white shadow-sm'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300 hover:text-primary-700'
                    }`}
                  >
                    <span dir="auto">{t(`biomes.${b}`)}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Encounter Style */}
          <fieldset className="min-w-0 space-y-2">
            <legend dir="auto" className="block text-sm font-medium text-neutral-700">
              {t('styleLabel')}
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {ENCOUNTER_STYLES.map((st) => {
                const isActive = style === st;
                return (
                  <button
                    key={st}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleSelectStyle(st)}
                    className={`rounded-lg border px-2.5 py-2 text-xs sm:text-sm font-medium transition-colors break-words ${
                      isActive
                        ? 'border-primary-500 bg-primary-50 text-primary-800 shadow-sm'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    <span dir="auto">{t(`styles.${st}`)}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={handleGenerate}
              className="btn btn-primary flex-1 min-w-[160px] py-2.5 px-4 text-sm font-semibold"
            >
              {lockedCount > 0 ? t('rerollUnlockedButton') : t('generateButton')}
            </button>
            <button
              type="button"
              onClick={handleRerollNarrative}
              className="btn btn-secondary py-2.5 px-3 text-sm"
            >
              {t('rerollHooksButton')}
            </button>
            {lockedCount > 0 && (
              <button
                type="button"
                onClick={handleUnlockAll}
                className="btn btn-secondary py-2.5 px-3 text-sm"
              >
                {t('unlockAllButton')}
              </button>
            )}
          </div>
        </div>

        {/* Right: Encounter Results & DM Prep Sheet */}
        <div className="lg:w-3/5 min-w-0 space-y-5" aria-live="polite">
          {/* Header + Export Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-neutral-100 min-w-0">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
                {t('resultsTitle')}
              </h2>
              {encounter && (
                <span
                  dir="auto"
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    DIFFICULTY_BADGE_CLASSES[encounter.metrics.difficulty]
                  }`}
                >
                  {t(`difficulties.${encounter.metrics.difficulty}`)}
                </span>
              )}
            </div>

            {encounter && (
              <ResultToolbar
                getText={buildReportText}
                getCsv={buildCsvText}
                fileName={`dnd_encounter_${biome}_${difficulty}`}
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          {statusNotice && (
            <p dir="auto" className="text-xs font-medium text-primary-700 bg-primary-50/70 border border-primary-100 rounded-lg px-3 py-1.5">
              {statusNotice}
            </p>
          )}

          {encounter ? (
            <div className="space-y-5 min-w-0">
              {/* Fallback Biome Note */}
              {encounter.usedFallbackBiome && (
                <p
                  dir="auto"
                  className="rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-900 break-words"
                >
                  {t('fallbackBiomeNotice')}
                </p>
              )}

              {/* XP Budget Metrics Grid */}
              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 min-w-0">
                <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 min-w-0">
                  <dt dir="auto" className="text-xs text-neutral-500 break-words">
                    {t('metricBaseXp')}
                  </dt>
                  <dd dir="ltr" className="mt-1 text-base font-bold text-neutral-900 tabular-nums">
                    {formatNumber(encounter.metrics.baseXp)} XP
                  </dd>
                  <p dir="ltr" className="text-[11px] text-neutral-500 tabular-nums">
                    {t('perPlayerXp', { xp: formatNumber(encounter.metrics.xpPerPlayer) })}
                  </p>
                </div>

                <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 min-w-0">
                  <dt dir="auto" className="text-xs text-neutral-500 break-words">
                    {t('metricMultiplier')}
                  </dt>
                  <dd dir="ltr" className="mt-1 text-base font-bold text-neutral-900 tabular-nums">
                    {encounter.metrics.multiplier}×
                  </dd>
                  <p dir="auto" className="text-[11px] text-neutral-500 break-words">
                    {t('totalMonstersLabel', { count: encounter.metrics.totalMonsters })}
                  </p>
                </div>

                <div className="rounded-xl border border-primary-200 bg-primary-50/50 p-3 min-w-0">
                  <dt dir="auto" className="text-xs text-primary-800 break-words">
                    {t('metricAdjustedXp')}
                  </dt>
                  <dd dir="ltr" className="mt-1 text-base font-bold text-primary-800 tabular-nums">
                    {formatNumber(encounter.metrics.adjustedXp)} XP
                  </dd>
                  <p dir="auto" className="text-[11px] text-primary-700 break-words">
                    {t('adjustedXpHint')}
                  </p>
                </div>

                <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 min-w-0">
                  <dt dir="auto" className="text-xs text-neutral-500 break-words">
                    {t('metricDailyBudget')}
                  </dt>
                  <dd dir="ltr" className="mt-1 text-base font-bold text-neutral-900 tabular-nums">
                    {encounter.metrics.dailyBudgetPercent}%
                  </dd>
                  <p dir="auto" className="text-[11px] text-neutral-500 break-words">
                    {t('dailyBudgetHint')}
                  </p>
                </div>
              </dl>

              {/* Monster Roster */}
              <div className="space-y-2.5 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 dir="auto" className="text-sm font-semibold text-neutral-900">
                    {t('monstersHeading')}
                  </h3>
                  <span dir="auto" className="text-xs text-neutral-500">
                    {t('rosterControlHint')}
                  </span>
                </div>

                <div className="space-y-2.5 min-w-0">
                  {encounter.slots.map((slot: EncounterSlot) => (
                    <div
                      key={slot.slotId}
                      className={`rounded-xl border p-3.5 transition-colors min-w-0 ${
                        slot.locked
                          ? 'border-primary-300 bg-primary-50/35'
                          : 'border-neutral-200 bg-white'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2 min-w-0">
                            <span
                              dir="ltr"
                              className="inline-flex items-center justify-center rounded-md bg-neutral-900 px-2 py-0.5 text-xs font-bold text-white tabular-nums"
                            >
                              {slot.count}×
                            </span>
                            <span
                              dir="ltr"
                              className="text-base font-semibold text-neutral-900 break-words"
                            >
                              {slot.monster.name}
                            </span>
                            <span
                              dir="ltr"
                              className="rounded-md border border-neutral-200 bg-neutral-100 px-1.5 py-0.5 text-xs font-semibold text-neutral-700 tabular-nums"
                            >
                              CR {slot.monster.cr}
                            </span>
                            <span
                              dir="auto"
                              className="rounded-md border border-primary-200 bg-primary-50 px-1.5 py-0.5 text-xs font-medium text-primary-800"
                            >
                              {t(`monsterRoles.${slot.monster.role}`)}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-600">
                            <span dir="ltr" className="tabular-nums font-medium">
                              AC {slot.monster.ac}
                            </span>
                            <span dir="ltr" className="tabular-nums font-medium">
                              HP {slot.monster.hp}
                            </span>
                            <span dir="auto">{t(`monsterTypes.${slot.monster.type}`)}</span>
                            <span dir="ltr" className="tabular-nums text-neutral-500">
                              {formatNumber(slot.monster.xp)} XP × {slot.count} ={' '}
                              <strong className="text-neutral-800">
                                {formatNumber(slot.monster.xp * slot.count)} XP
                              </strong>
                            </span>
                          </div>
                        </div>

                        {/* Slot Controls */}
                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          <div className="inline-flex items-center rounded-lg border border-neutral-200 bg-white">
                            <button
                              type="button"
                              onClick={() => handleChangeSlotCount(slot.slotId, -1)}
                              disabled={slot.count <= 1}
                              aria-label={t('decreaseCountAria', { monster: slot.monster.name })}
                              className="px-2 py-1 text-xs font-bold text-neutral-700 hover:bg-neutral-50 disabled:opacity-40"
                            >
                              −
                            </button>
                            <span
                              dir="ltr"
                              className="px-2 py-1 text-xs font-semibold text-neutral-900 tabular-nums border-x border-neutral-200"
                            >
                              {slot.count}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleChangeSlotCount(slot.slotId, 1)}
                              disabled={slot.count >= 15}
                              aria-label={t('increaseCountAria', { monster: slot.monster.name })}
                              className="px-2 py-1 text-xs font-bold text-neutral-700 hover:bg-neutral-50 disabled:opacity-40"
                            >
                              +
                            </button>
                          </div>

                          <button
                            type="button"
                            aria-pressed={slot.locked}
                            onClick={() => handleToggleLock(slot.slotId)}
                            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                              slot.locked
                                ? 'border-primary-500 bg-primary-600 text-white'
                                : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                            }`}
                          >
                            {slot.locked ? t('lockedLabel') : t('lockButton')}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRebalanceSlot(slot.slotId)}
                            disabled={slot.locked}
                            className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:border-primary-300 hover:text-primary-700 disabled:opacity-40 transition-colors"
                          >
                            {t('rebalanceButton')}
                          </button>

                          {encounter.slots.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveSlot(slot.slotId)}
                              aria-label={t('removeSlotAria', { monster: slot.monster.name })}
                              className="rounded-lg border border-neutral-200 bg-white px-2 py-1 text-xs font-medium text-neutral-500 hover:border-rose-300 hover:text-rose-700 transition-colors"
                            >
                              ×
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* DM Tactical & Narrative Hooks */}
              <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 space-y-3 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 dir="auto" className="text-sm font-semibold text-neutral-900">
                    {t('dmNotesHeading')}
                  </h3>
                  <button
                    type="button"
                    onClick={handleRerollNarrative}
                    className="text-xs font-medium text-primary-700 hover:text-primary-800 underline underline-offset-2"
                  >
                    {t('rerollHooksShort')}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
                  <div className="rounded-lg border border-neutral-200 bg-white p-3 space-y-1 min-w-0">
                    <div dir="auto" className="text-xs font-semibold text-primary-700">
                      {t('situationLabel')}
                    </div>
                    <p dir="auto" className="text-sm text-neutral-700 leading-relaxed break-words">
                      {activeSituation}
                    </p>
                  </div>

                  <div className="rounded-lg border border-neutral-200 bg-white p-3 space-y-1 min-w-0">
                    <div dir="auto" className="text-xs font-semibold text-amber-700">
                      {t('hazardLabel')}
                    </div>
                    <p dir="auto" className="text-sm text-neutral-700 leading-relaxed break-words">
                      {activeHazard}
                    </p>
                  </div>

                  <div className="rounded-lg border border-neutral-200 bg-white p-3 space-y-1 min-w-0">
                    <div dir="auto" className="text-xs font-semibold text-neutral-900">
                      {t('tacticLabel')}
                    </div>
                    <p dir="auto" className="text-sm text-neutral-700 leading-relaxed break-words">
                      {activeTactic}
                    </p>
                  </div>

                  <div className="rounded-lg border border-neutral-200 bg-white p-3 space-y-1 min-w-0">
                    <div dir="auto" className="text-xs font-semibold text-emerald-700">
                      {t('nonCombatLabel')}
                    </div>
                    <p dir="auto" className="text-sm text-neutral-700 leading-relaxed break-words">
                      {activeNonCombat}
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-primary-100 bg-white p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 min-w-0">
                  <div className="space-y-0.5 min-w-0">
                    <div dir="auto" className="text-xs font-semibold text-primary-800">
                      {t('lootLabel')}
                    </div>
                    <p dir="auto" className="text-sm text-neutral-700 break-words">
                      {activeLoot}
                    </p>
                  </div>
                  <span
                    dir="ltr"
                    className="inline-flex shrink-0 items-center self-start sm:self-center rounded-md bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-bold text-amber-900 tabular-nums"
                  >
                    ~{formatNumber(encounter.narrative.estimatedGold)} GP
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-neutral-200 p-8 text-center text-sm text-neutral-500">
              {t('loadingLabel')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
