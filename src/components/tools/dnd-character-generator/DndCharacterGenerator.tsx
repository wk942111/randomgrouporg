'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { copyText, downloadText } from '@/utils/download';
import {
  ABILITY_KEYS,
  ALIGNMENTS,
  BACKGROUNDS,
  CLASSES,
  POINT_BUY_BUDGET,
  POINT_BUY_COST,
  POINT_BUY_MAX,
  POINT_BUY_MIN,
  RACES,
  abilityModifier,
  computeCharacterStats,
  createDeterministicPreviewCharacter,
  formatSigned,
  generateBaseScoresForClass,
  generateCharacterName,
  getPointBuySpent,
  pickOne,
  reassignScoresToClass,
  type AbilityKey,
  type AlignmentId,
  type BackgroundId,
  type ClassId,
  type GeneratedCharacter,
  type RaceId,
  type StatMethod,
} from './dndCharacterData';

interface LockState {
  race: boolean;
  cls: boolean;
  background: boolean;
  alignment: boolean;
  stats: boolean;
}

const LEVEL_PRESETS = [1, 3, 5, 10, 20] as const;

const STAT_METHODS: readonly StatMethod[] = ['roll4d6', 'standardArray', 'pointBuy'];

export function DndCharacterGenerator() {
  const t = useTranslations('tools.dndCharacterGenerator.ui');

  const [character, setCharacter] = useState<GeneratedCharacter>(() =>
    createDeterministicPreviewCharacter()
  );
  const [locks, setLocks] = useState<LockState>({
    race: false,
    cls: false,
    background: false,
    alignment: false,
    stats: false,
  });
  const [isCopied, setIsCopied] = useState(false);
  const [liveStatus, setLiveStatus] = useState('');

  const computed = useMemo(() => computeCharacterStats(character), [character]);
  const pointBuySpent = useMemo(
    () => getPointBuySpent(character.baseScores),
    [character.baseScores]
  );
  const pointBuyRemaining = POINT_BUY_BUDGET - pointBuySpent;

  const announce = (next: GeneratedCharacter) => {
    setLiveStatus(
      t('statusGenerated', {
        level: next.level,
        race: t(`races.${next.race}`),
        cls: t(`classes.${next.cls}`),
      })
    );
  };

  const toggleLock = (field: keyof LockState) => {
    setLocks((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleGenerateAll = () => {
    const nextRace = locks.race ? character.race : pickOne(RACES).id;
    const nextCls = locks.cls ? character.cls : pickOne(CLASSES).id;
    const nextBackground = locks.background ? character.background : pickOne(BACKGROUNDS).id;
    const nextAlignment = locks.alignment ? character.alignment : pickOne(ALIGNMENTS);
    const nextName = locks.race ? character.name : generateCharacterName(nextRace);

    const nextStatPack = locks.stats
      ? { baseScores: character.baseScores, rollDetails: character.rollDetails }
      : generateBaseScoresForClass(character.statMethod, nextCls);

    const next: GeneratedCharacter = {
      ...character,
      name: nextName,
      race: nextRace,
      cls: nextCls,
      background: nextBackground,
      alignment: nextAlignment,
      baseScores: nextStatPack.baseScores,
      rollDetails: nextStatPack.rollDetails,
    };
    setCharacter(next);
    announce(next);
  };

  const handleRerollStatsOnly = () => {
    const { baseScores, rollDetails } = generateBaseScoresForClass(
      character.statMethod,
      character.cls
    );
    const next: GeneratedCharacter = {
      ...character,
      baseScores,
      rollDetails,
    };
    setCharacter(next);
    announce(next);
  };

  const handleStatMethodChange = (method: StatMethod) => {
    const { baseScores, rollDetails } = generateBaseScoresForClass(method, character.cls);
    const next: GeneratedCharacter = {
      ...character,
      statMethod: method,
      baseScores,
      rollDetails,
    };
    setCharacter(next);
    announce(next);
  };

  const handleRaceChange = (race: RaceId) => {
    const next: GeneratedCharacter = {
      ...character,
      race,
      name: generateCharacterName(race),
    };
    setCharacter(next);
    announce(next);
  };

  const handleClassChange = (cls: ClassId) => {
    const nextStats = locks.stats
      ? { baseScores: character.baseScores, rollDetails: character.rollDetails }
      : reassignScoresToClass(character.baseScores, character.rollDetails, cls);
    const next: GeneratedCharacter = {
      ...character,
      cls,
      baseScores: nextStats.baseScores,
      rollDetails: nextStats.rollDetails,
    };
    setCharacter(next);
    announce(next);
  };

  const handleLevelChange = (level: number) => {
    const clamped = Math.min(20, Math.max(1, Math.floor(level)));
    setCharacter((prev) => ({ ...prev, level: clamped }));
  };

  const handleAdjustPointBuy = (ability: AbilityKey, delta: -1 | 1) => {
    if (character.statMethod !== 'pointBuy') return;
    const current = character.baseScores[ability];
    const target = current + delta;
    if (target < POINT_BUY_MIN || target > POINT_BUY_MAX) return;
    const costDelta = (POINT_BUY_COST[target] ?? 0) - (POINT_BUY_COST[current] ?? 0);
    if (pointBuySpent + costDelta > POINT_BUY_BUDGET) return;
    setCharacter((prev) => ({
      ...prev,
      baseScores: {
        ...prev.baseScores,
        [ability]: target,
      },
    }));
  };

  const handleResetPointBuy = () => {
    const { baseScores, rollDetails } = generateBaseScoresForClass('pointBuy', character.cls);
    setCharacter((prev) => ({
      ...prev,
      statMethod: 'pointBuy',
      baseScores,
      rollDetails,
    }));
  };

  const buildMarkdownSheet = (): string => {
    const raceLabel = t(`races.${character.race}`);
    const classLabel = t(`classes.${character.cls}`);
    const bgLabel = t(`backgrounds.${character.background}`);
    const alignLabel = t(`alignments.${character.alignment}`);
    const methodLabel =
      character.statMethod === 'roll4d6'
        ? t('methodRoll4d6')
        : character.statMethod === 'standardArray'
          ? t('methodStandardArray')
          : t('methodPointBuy');

    const lines: string[] = [
      `# ${character.name || t('characterNamePlaceholder')}`,
      `- ${t('levelPrefix', { level: character.level })} ${raceLabel} ${classLabel}`,
      `- ${t('backgroundLabel')}: ${bgLabel} | ${t('alignmentLabel')}: ${alignLabel}`,
      `- ${t('statMethodLabel')}: ${methodLabel}`,
      '',
      `## ${t('combatStatsHeading')}`,
      `- ${t('acLabel')}: ${computed.armorClass} (${t(computed.armorBasis)})`,
      `- ${t('hpLabel')}: ${computed.maxHp} (d${computed.hitDie})`,
      `- ${t('initiativeLabel')}: ${formatSigned(computed.initiative)}`,
      `- ${t('pbLabel')}: ${formatSigned(computed.proficiencyBonus)}`,
      `- ${t('speedLabel')}: ${t('speedUnit', { feet: computed.speedFeet })}`,
      `- ${t('passivePerceptionLabel')}: ${computed.passivePerception}`,
      '',
      `## ${t('abilitiesHeading')}`,
      ...ABILITY_KEYS.map((key) => {
        const base = character.baseScores[key];
        const bonus = computed.racialBonuses[key];
        const finalScore = computed.finalScores[key];
        const mod = formatSigned(computed.modifiers[key]);
        const bonusText = bonus > 0 ? ` (+${bonus})` : '';
        return `- ${t(`abilityShort.${key}`)} (${t(`abilities.${key}`)}): ${finalScore} [${mod}] — ${t('baseScoreLabel')} ${base}${bonusText}`;
      }),
      '',
      `## ${t('proficienciesHeading')}`,
      `- ${t('savingThrowsLabel')}: ${ABILITY_KEYS.filter((k) => computed.savingThrows[k].proficient)
        .map((k) => `${t(`abilityShort.${k}`)} ${formatSigned(computed.savingThrows[k].total)}`)
        .join(', ')}`,
      `- ${t('skillsLabel')}: ${computed.proficientSkills
        .map((s) => `${t(`skills.${s}`)} ${formatSigned(computed.skillBonuses[s].total)}`)
        .join(', ')}`,
    ];

    return lines.join('\n');
  };

  const buildJsonSheet = (): string => {
    const payload = {
      system: 'D&D 5e SRD',
      name: character.name || t('characterNamePlaceholder'),
      level: character.level,
      race: { id: character.race, label: t(`races.${character.race}`) },
      class: { id: character.cls, label: t(`classes.${character.cls}`), hitDie: `d${computed.hitDie}` },
      background: { id: character.background, label: t(`backgrounds.${character.background}`) },
      alignment: { id: character.alignment, label: t(`alignments.${character.alignment}`) },
      statMethod: character.statMethod,
      combat: {
        armorClass: computed.armorClass,
        armorBasis: t(computed.armorBasis),
        maxHp: computed.maxHp,
        initiative: computed.initiative,
        proficiencyBonus: computed.proficiencyBonus,
        speedFeet: computed.speedFeet,
        passivePerception: computed.passivePerception,
      },
      abilities: Object.fromEntries(
        ABILITY_KEYS.map((key) => [
          key,
          {
            base: character.baseScores[key],
            racialBonus: computed.racialBonuses[key],
            total: computed.finalScores[key],
            modifier: computed.modifiers[key],
          },
        ])
      ),
      savingThrows: computed.savingThrows,
      proficientSkills: computed.proficientSkills.map((skill) => ({
        id: skill,
        label: t(`skills.${skill}`),
        bonus: computed.skillBonuses[skill].total,
        ability: computed.skillBonuses[skill].ability,
      })),
    };
    return JSON.stringify(payload, null, 2);
  };

  const handleCopy = async () => {
    const ok = await copyText(buildMarkdownSheet());
    if (ok) {
      setIsCopied(true);
      window.setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const slugFileName = `dnd-character-lv${character.level}-${character.race}-${character.cls}`;

  const lockButtonClass = (locked: boolean) =>
    `inline-flex items-center justify-center rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors shrink-0 ${
      locked
        ? 'border-primary-500 bg-primary-50 text-primary-700'
        : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
    }`;

  const selectClass =
    'w-full min-w-0 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100';

  const methodHint =
    character.statMethod === 'roll4d6'
      ? t('methodRoll4d6Hint')
      : character.statMethod === 'standardArray'
        ? t('methodStandardArrayHint')
        : t('methodPointBuyHint');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-w-0">
      {/* 左侧控制面板 */}
      <div className="lg:col-span-5 space-y-5 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <h2 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
            {t('controlsHeading')}
          </h2>
          <button
            type="button"
            onClick={handleGenerateAll}
            className="btn btn-primary text-sm py-2 px-4"
          >
            {t('generateButton')}
          </button>
        </div>

        {/* 属性生成模式 */}
        <div className="space-y-2 min-w-0">
          <span dir="auto" className="block text-sm font-medium text-neutral-700">
            {t('statMethodLabel')}
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {STAT_METHODS.map((method) => {
              const active = character.statMethod === method;
              const label =
                method === 'roll4d6'
                  ? t('methodRoll4d6')
                  : method === 'standardArray'
                    ? t('methodStandardArray')
                    : t('methodPointBuy');
              return (
                <button
                  key={method}
                  type="button"
                  onClick={() => handleStatMethodChange(method)}
                  aria-pressed={active}
                  className={`rounded-lg border px-3 py-2 text-xs sm:text-sm font-medium transition-colors break-words ${
                    active
                      ? 'border-primary-600 bg-primary-50 text-primary-800 shadow-sm'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <p dir="auto" className="text-xs text-neutral-500 break-words">
            {methodHint}
          </p>
        </div>

        {/* 等级切换 1–20 */}
        <div className="space-y-2.5 min-w-0 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <NumberStepper
              label={t('levelLabel')}
              value={character.level}
              onChange={handleLevelChange}
              min={1}
              max={20}
              step={1}
            />
            <div className="flex flex-wrap gap-1.5">
              {LEVEL_PRESETS.map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => handleLevelChange(lv)}
                  className={`rounded-md border px-2 py-1 text-xs font-semibold tabular-nums transition-colors ${
                    character.level === lv
                      ? 'border-primary-600 bg-primary-600 text-white'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  <span dir="ltr">{t('levelPrefix', { level: lv })}</span>
                </button>
              ))}
            </div>
          </div>
          <p dir="auto" className="text-xs text-neutral-500 break-words">
            {t('levelHint')}
          </p>
        </div>

        {/* 核心身份与锁定控制 */}
        <div className="space-y-3 min-w-0">
          {/* 种族 */}
          <div className="space-y-1 min-w-0">
            <label htmlFor="dnd-race-select" className="block text-sm font-medium text-neutral-700">
              {t('raceLabel')}
            </label>
            <div className="flex items-center gap-2 min-w-0">
              <select
                id="dnd-race-select"
                value={character.race}
                onChange={(e) => handleRaceChange(e.target.value as RaceId)}
                className={selectClass}
              >
                {RACES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {t(`races.${r.id}`)}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => toggleLock('race')}
                aria-pressed={locks.race}
                aria-label={locks.race ? t('unlockAria') : t('lockAria')}
                className={lockButtonClass(locks.race)}
              >
                {locks.race ? t('lockedBadge') : t('unlockedBadge')}
              </button>
            </div>
          </div>

          {/* 职业 */}
          <div className="space-y-1 min-w-0">
            <label htmlFor="dnd-class-select" className="block text-sm font-medium text-neutral-700">
              {t('classLabel')}
            </label>
            <div className="flex items-center gap-2 min-w-0">
              <select
                id="dnd-class-select"
                value={character.cls}
                onChange={(e) => handleClassChange(e.target.value as ClassId)}
                className={selectClass}
              >
                {CLASSES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {t(`classes.${c.id}`)} (d{c.hitDie})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => toggleLock('cls')}
                aria-pressed={locks.cls}
                aria-label={locks.cls ? t('unlockAria') : t('lockAria')}
                className={lockButtonClass(locks.cls)}
              >
                {locks.cls ? t('lockedBadge') : t('unlockedBadge')}
              </button>
            </div>
          </div>

          {/* 背景 */}
          <div className="space-y-1 min-w-0">
            <label htmlFor="dnd-bg-select" className="block text-sm font-medium text-neutral-700">
              {t('backgroundLabel')}
            </label>
            <div className="flex items-center gap-2 min-w-0">
              <select
                id="dnd-bg-select"
                value={character.background}
                onChange={(e) =>
                  setCharacter((prev) => ({ ...prev, background: e.target.value as BackgroundId }))
                }
                className={selectClass}
              >
                {BACKGROUNDS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {t(`backgrounds.${b.id}`)}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => toggleLock('background')}
                aria-pressed={locks.background}
                aria-label={locks.background ? t('unlockAria') : t('lockAria')}
                className={lockButtonClass(locks.background)}
              >
                {locks.background ? t('lockedBadge') : t('unlockedBadge')}
              </button>
            </div>
          </div>

          {/* 阵营 */}
          <div className="space-y-1 min-w-0">
            <label htmlFor="dnd-align-select" className="block text-sm font-medium text-neutral-700">
              {t('alignmentLabel')}
            </label>
            <div className="flex items-center gap-2 min-w-0">
              <select
                id="dnd-align-select"
                value={character.alignment}
                onChange={(e) =>
                  setCharacter((prev) => ({ ...prev, alignment: e.target.value as AlignmentId }))
                }
                className={selectClass}
              >
                {ALIGNMENTS.map((a) => (
                  <option key={a} value={a}>
                    {t(`alignments.${a}`)}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => toggleLock('alignment')}
                aria-pressed={locks.alignment}
                aria-label={locks.alignment ? t('unlockAria') : t('lockAria')}
                className={lockButtonClass(locks.alignment)}
              >
                {locks.alignment ? t('lockedBadge') : t('unlockedBadge')}
              </button>
            </div>
          </div>

          {/* 属性锁定与重随 */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-neutral-200 bg-white p-3">
            <span dir="auto" className="text-sm font-medium text-neutral-700">
              {t('lockStatsLabel')}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleRerollStatsOnly}
                className="btn btn-secondary text-xs py-1.5 px-3"
              >
                {t('rerollStatsButton')}
              </button>
              <button
                type="button"
                onClick={() => toggleLock('stats')}
                aria-pressed={locks.stats}
                className={lockButtonClass(locks.stats)}
              >
                {locks.stats ? t('lockedBadge') : t('unlockedBadge')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 右侧角色卡面板 */}
      <div className="lg:col-span-7 space-y-5 min-w-0">
        <div aria-live="polite" className="sr-only">
          {liveStatus}
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-neutral-50/50 p-4 sm:p-5 space-y-5 min-w-0">
          {/* 角色头部与导出工具栏 */}
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-neutral-200 pb-4 min-w-0">
            <div className="space-y-2 flex-1 min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <label htmlFor="dnd-char-name" className="sr-only">
                  {t('characterNameLabel')}
                </label>
                <input
                  id="dnd-char-name"
                  type="text"
                  dir="auto"
                  value={character.name}
                  onChange={(e) => setCharacter((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder={t('characterNamePlaceholder')}
                  className="w-full min-w-0 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-base sm:text-lg font-bold text-neutral-900 outline-none focus:border-primary-500"
                />
                <button
                  type="button"
                  onClick={() =>
                    setCharacter((prev) => ({ ...prev, name: generateCharacterName(prev.race) }))
                  }
                  className="btn btn-secondary text-xs py-1.5 px-2.5 shrink-0"
                >
                  {t('rerollNameButton')}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-neutral-700">
                <span
                  dir="ltr"
                  className="rounded-md bg-primary-600 px-2 py-0.5 font-semibold text-white tabular-nums"
                >
                  {t('levelPrefix', { level: character.level })}
                </span>
                <span dir="auto" className="rounded-md bg-white border border-neutral-200 px-2 py-0.5 font-medium">
                  {t(`races.${character.race}`)}
                </span>
                <span dir="auto" className="rounded-md bg-white border border-neutral-200 px-2 py-0.5 font-medium">
                  {t(`classes.${character.cls}`)}
                </span>
                <span dir="auto" className="rounded-md bg-white border border-neutral-200 px-2 py-0.5 text-neutral-600">
                  {t(`backgrounds.${character.background}`)}
                </span>
                <span dir="auto" className="rounded-md bg-white border border-neutral-200 px-2 py-0.5 text-neutral-600">
                  {t(`alignments.${character.alignment}`)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopy}
                className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3"
              >
                {isCopied ? t('copied') : t('copyButton')}
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadText(`${slugFileName}.md`, buildMarkdownSheet(), 'text/markdown')
                }
                className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3"
              >
                {t('exportMd')}
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadText(`${slugFileName}.json`, buildJsonSheet(), 'application/json')
                }
                className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3"
              >
                {t('exportJson')}
              </button>
            </div>
          </div>

          {/* 战斗核心数值 */}
          <div className="space-y-2.5 min-w-0">
            <h3 dir="auto" className="text-sm font-semibold text-neutral-900">
              {t('combatStatsHeading')}
            </h3>
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 min-w-0">
              <div className="rounded-xl border border-neutral-200 bg-white p-3 min-w-0">
                <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                  {t('acLabel')}
                </dt>
                <dd dir="ltr" className="mt-1 text-2xl font-bold text-neutral-900 tabular-nums">
                  {computed.armorClass}
                </dd>
                <p dir="auto" className="mt-0.5 text-[11px] text-neutral-500 break-words">
                  {t(computed.armorBasis)}
                </p>
              </div>
              <div className="rounded-xl border border-neutral-200 bg-white p-3 min-w-0">
                <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                  {t('hpLabel')}
                </dt>
                <dd dir="ltr" className="mt-1 text-2xl font-bold text-emerald-700 tabular-nums">
                  {computed.maxHp}
                </dd>
                <p dir="ltr" className="mt-0.5 text-[11px] text-neutral-500 tabular-nums">
                  {character.level}d{computed.hitDie}
                </p>
              </div>
              <div className="rounded-xl border border-neutral-200 bg-white p-3 min-w-0">
                <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                  {t('initiativeLabel')}
                </dt>
                <dd dir="ltr" className="mt-1 text-2xl font-bold text-neutral-900 tabular-nums">
                  {formatSigned(computed.initiative)}
                </dd>
                <p dir="ltr" className="mt-0.5 text-[11px] text-neutral-500 tabular-nums">
                  {t('speedUnit', { feet: computed.speedFeet })}
                </p>
              </div>
              <div className="rounded-xl border border-neutral-200 bg-white p-3 min-w-0">
                <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                  {t('pbLabel')}
                </dt>
                <dd dir="ltr" className="mt-1 text-2xl font-bold text-primary-700 tabular-nums">
                  {formatSigned(computed.proficiencyBonus)}
                </dd>
                <p dir="auto" className="mt-0.5 text-[11px] text-neutral-500 break-words">
                  {t('passivePerceptionLabel')}: <span dir="ltr" className="tabular-nums">{computed.passivePerception}</span>
                </p>
              </div>
            </dl>
          </div>

          {/* 6 维属性块 */}
          <div className="space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <h3 dir="auto" className="text-sm font-semibold text-neutral-900">
                {t('abilitiesHeading')}
              </h3>
              {character.statMethod === 'pointBuy' && (
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    dir="ltr"
                    className="rounded-md border border-primary-200 bg-primary-50 px-2 py-0.5 text-xs font-semibold text-primary-800 tabular-nums"
                  >
                    {t('pointBuyRemaining', { remaining: pointBuyRemaining })}
                  </span>
                  <button
                    type="button"
                    onClick={handleResetPointBuy}
                    className="text-xs font-medium text-primary-700 hover:underline"
                  >
                    {t('pointBuyReset')}
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 min-w-0">
              {ABILITY_KEYS.map((key) => {
                const base = character.baseScores[key];
                const bonus = computed.racialBonuses[key];
                const total = computed.finalScores[key];
                const mod = abilityModifier(total);
                const detail = character.rollDetails[key];
                const canInc =
                  character.statMethod === 'pointBuy' &&
                  base < POINT_BUY_MAX &&
                  pointBuySpent + ((POINT_BUY_COST[base + 1] ?? 0) - (POINT_BUY_COST[base] ?? 0)) <=
                    POINT_BUY_BUDGET;
                const canDec = character.statMethod === 'pointBuy' && base > POINT_BUY_MIN;

                return (
                  <div
                    key={key}
                    className="rounded-xl border border-neutral-200 bg-white p-3 text-center space-y-1.5 min-w-0"
                  >
                    <div className="text-xs font-bold uppercase tracking-wide text-neutral-500">
                      <span dir="ltr">{t(`abilityShort.${key}`)}</span>
                    </div>
                    <div dir="auto" className="text-[11px] text-neutral-500 truncate">
                      {t(`abilities.${key}`)}
                    </div>
                    <div dir="ltr" className="text-2xl font-extrabold text-primary-700 tabular-nums">
                      {formatSigned(mod)}
                    </div>
                    <div
                      dir="ltr"
                      className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-bold text-neutral-900 tabular-nums"
                    >
                      <span>{total}</span>
                      {bonus > 0 && (
                        <span className="text-[11px] font-semibold text-emerald-700">
                          ({base}+{bonus})
                        </span>
                      )}
                    </div>
                    {detail && character.statMethod === 'roll4d6' && (
                      <div
                        dir="ltr"
                        className="text-[11px] text-neutral-400 tabular-nums"
                        aria-label={t('rollDetailLabel')}
                      >
                        [
                        {detail.dice.map((d, idx) => (
                          <span
                            key={idx}
                            className={
                              idx === detail.droppedIndex ? 'line-through text-rose-400' : undefined
                            }
                          >
                            {idx > 0 ? ',' : ''}
                            {d}
                          </span>
                        ))}
                        ]
                      </div>
                    )}
                    {character.statMethod === 'pointBuy' && (
                      <div className="flex items-center justify-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleAdjustPointBuy(key, -1)}
                          disabled={!canDec}
                          aria-label={`- ${t(`abilityShort.${key}`)}`}
                          className="h-6 w-6 rounded border border-neutral-200 text-xs font-bold text-neutral-700 hover:bg-neutral-50 disabled:opacity-35"
                        >
                          −
                        </button>
                        <span dir="ltr" className="text-xs font-medium text-neutral-600 tabular-nums">
                          {base}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAdjustPointBuy(key, 1)}
                          disabled={!canInc}
                          aria-label={`+ ${t(`abilityShort.${key}`)}`}
                          className="h-6 w-6 rounded border border-neutral-200 text-xs font-bold text-neutral-700 hover:bg-neutral-50 disabled:opacity-35"
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 豁免熟练与推荐技能熟练项 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
            <div className="rounded-xl border border-neutral-200 bg-white p-3.5 space-y-2 min-w-0">
              <h3 dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
                {t('savingThrowsLabel')}
              </h3>
              <ul className="grid grid-cols-2 gap-1.5 text-xs">
                {ABILITY_KEYS.map((key) => {
                  const save = computed.savingThrows[key];
                  return (
                    <li
                      key={key}
                      className={`flex items-center justify-between rounded-md px-2 py-1 ${
                        save.proficient
                          ? 'bg-primary-50 font-semibold text-primary-900'
                          : 'text-neutral-600'
                      }`}
                    >
                      <span dir="ltr" className="flex items-center gap-1.5">
                        <span
                          aria-hidden="true"
                          className={`inline-block h-2 w-2 rounded-full ${
                            save.proficient ? 'bg-primary-600' : 'border border-neutral-300'
                          }`}
                        />
                        {t(`abilityShort.${key}`)}
                      </span>
                      <span dir="ltr" className="tabular-nums">
                        {formatSigned(save.total)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="rounded-xl border border-neutral-200 bg-white p-3.5 space-y-2 min-w-0">
              <h3 dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
                {t('skillsLabel')}
              </h3>
              <ul className="space-y-1 text-xs">
                {computed.proficientSkills.map((skill) => {
                  const info = computed.skillBonuses[skill];
                  return (
                    <li
                      key={skill}
                      className="flex items-center justify-between gap-2 rounded-md bg-emerald-50/70 px-2 py-1 text-neutral-800"
                    >
                      <span dir="auto" className="font-medium break-words min-w-0">
                        {t(`skills.${skill}`)}{' '}
                        <span dir="ltr" className="text-[11px] text-neutral-500">
                          ({t(`abilityShort.${info.ability}`)})
                        </span>
                      </span>
                      <span dir="ltr" className="font-bold text-emerald-700 tabular-nums shrink-0">
                        {formatSigned(info.total)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* 种族基础特质 */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-neutral-200 pt-3 text-xs text-neutral-600 min-w-0">
            <span dir="auto">
              <strong>{t('sizeLabel')}:</strong>{' '}
              {computed.size === 'small' ? t('sizeSmall') : t('sizeMedium')}
            </span>
            <span dir="auto">
              <strong>{t('speedLabel')}:</strong>{' '}
              <span dir="ltr" className="tabular-nums">
                {t('speedUnit', { feet: computed.speedFeet })}
              </span>
            </span>
            <span dir="auto">
              <strong>{t('darkvisionLabel')}:</strong>{' '}
              <span dir="ltr" className="tabular-nums">
                {computed.darkvisionFeet > 0
                  ? t('speedUnit', { feet: computed.darkvisionFeet })
                  : t('darkvisionNone')}
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
