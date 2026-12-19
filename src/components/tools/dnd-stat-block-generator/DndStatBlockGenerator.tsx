'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, downloadText } from '@/utils/download';
import {
  ABILITY_KEYS,
  CR_TIERS,
  CREATURE_SIZES,
  CREATURE_TYPES,
  SIZE_HIT_DIE,
  SKILL_ABILITY_MAP,
  abilityModifier,
  computeActionNumbers,
  computeHitPoints,
  computePassivePerception,
  formatSigned,
  formatStatBlockJson,
  formatStatBlockMarkdown,
  generateStatBlock,
  type AbilityKey,
  type CrTier,
  type CreatureSize,
  type CreatureType,
  type GeneratedStatBlock,
} from './statBlockData';

const INITIAL_STAT_BLOCK: GeneratedStatBlock = {
  name: 'Ironveil Vanguard Captain',
  creatureType: 'humanoid',
  size: 'medium',
  alignment: 'Lawful Neutral',
  crTier: 'mid',
  crLabel: '5',
  crNumeric: 5,
  xp: 1800,
  proficiencyBonus: 3,
  armorClass: 16,
  armorNote: 'breastplate',
  hitDiceCount: 12,
  hitDieSides: 8,
  speed: '30 ft.',
  abilities: {
    str: 17,
    dex: 14,
    con: 16,
    int: 11,
    wis: 13,
    cha: 14,
  },
  savingThrows: ['str', 'con', 'wis'],
  skills: ['athletics', 'perception', 'intimidation'],
  damageResistances: ['nonmagical bludgeoning (shield stance)'],
  damageImmunities: [],
  conditionImmunities: [],
  senses: ['Darkvision 60 ft.'],
  languages: ['Common', 'Dwarvish'],
  traits: [
    {
      name: 'Tactical Discipline',
      description:
        'Has advantage on an attack roll against a creature if at least one ally is within 5 feet of the target and not incapacitated.',
    },
    {
      name: 'Parry Stance',
      description:
        'Once per round, adds its proficiency bonus to AC against one melee attack that would hit it while wielding a melee weapon.',
    },
  ],
  multiattackCount: 2,
  actions: [
    {
      id: 'primary-melee',
      name: 'Longsword',
      kind: 'melee',
      attackAbility: 'str',
      reachOrRange: 'reach 5 ft.',
      damageDiceCount: 2,
      damageDie: 8,
      damageType: 'slashing',
    },
    {
      id: 'secondary-action',
      name: 'Heavy Crossbow',
      kind: 'ranged',
      attackAbility: 'dex',
      reachOrRange: 'range 100/400 ft.',
      damageDiceCount: 2,
      damageDie: 10,
      damageType: 'piercing',
    },
  ],
  legendaryActions: [],
  spellcastingAbility: 'int',
};

function clampScore(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

function sanitizeFilename(name: string): string {
  const cleaned = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'dnd-stat-block';
}

export function DndStatBlockGenerator() {
  const t = useTranslations('tools.dndStatBlockGenerator.ui');

  const [creatureType, setCreatureType] = useState<CreatureType>('humanoid');
  const [size, setSize] = useState<CreatureSize>('medium');
  const [crTier, setCrTier] = useState<CrTier>('mid');

  const [baseBlock, setBaseBlock] = useState<GeneratedStatBlock>(INITIAL_STAT_BLOCK);
  const [block, setBlock] = useState<GeneratedStatBlock>(INITIAL_STAT_BLOCK);
  const [isEditing, setIsEditing] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [copiedFormat, setCopiedFormat] = useState<'md' | 'json' | null>(null);

  const hp = useMemo(
    () => computeHitPoints(block.hitDiceCount, block.hitDieSides, block.abilities.con),
    [block.hitDiceCount, block.hitDieSides, block.abilities.con]
  );

  const passivePerception = useMemo(
    () => computePassivePerception(block.abilities, block.skills, block.proficiencyBonus),
    [block.abilities, block.skills, block.proficiencyBonus]
  );

  const spellSaveDc = useMemo(() => {
    if (!block.spellcastingAbility) return null;
    return 8 + block.proficiencyBonus + abilityModifier(block.abilities[block.spellcastingAbility]);
  }, [block.spellcastingAbility, block.proficiencyBonus, block.abilities]);

  const isModified = useMemo(() => {
    if (block.name !== baseBlock.name || block.armorClass !== baseBlock.armorClass) return true;
    return ABILITY_KEYS.some((key) => block.abilities[key] !== baseBlock.abilities[key]);
  }, [block, baseBlock]);

  const handleGenerate = () => {
    const next = generateStatBlock(creatureType, size, crTier);
    setBaseBlock(next);
    setBlock(next);
    setStatusMessage(
      t('statusGenerated', {
        name: next.name,
        cr: next.crLabel,
      })
    );
  };

  const handleResetEdits = () => {
    setBlock(baseBlock);
    setStatusMessage(t('statusReset'));
  };

  const handleAbilityChange = (key: AbilityKey, raw: string) => {
    const parsed = Number.parseInt(raw, 10);
    const nextValue = Number.isNaN(parsed) ? 10 : clampScore(parsed, 1, 30);
    setBlock((prev) => ({
      ...prev,
      abilities: {
        ...prev.abilities,
        [key]: nextValue,
      },
    }));
  };

  const handleAcChange = (raw: string) => {
    const parsed = Number.parseInt(raw, 10);
    const nextAc = Number.isNaN(parsed) ? 10 : clampScore(parsed, 1, 30);
    setBlock((prev) => ({ ...prev, armorClass: nextAc }));
  };

  const handleCopyMarkdown = async () => {
    const ok = await copyText(formatStatBlockMarkdown(block));
    if (ok) {
      setCopiedFormat('md');
      setStatusMessage(t('statusCopiedMd'));
      window.setTimeout(() => setCopiedFormat(null), 2000);
    }
  };

  const handleCopyJson = async () => {
    const ok = await copyText(formatStatBlockJson(block));
    if (ok) {
      setCopiedFormat('json');
      setStatusMessage(t('statusCopiedJson'));
      window.setTimeout(() => setCopiedFormat(null), 2000);
    }
  };

  const handleDownloadMarkdown = () => {
    downloadText(`${sanitizeFilename(block.name)}.md`, formatStatBlockMarkdown(block), 'text/markdown');
  };

  const handleDownloadJson = () => {
    downloadText(`${sanitizeFilename(block.name)}.json`, formatStatBlockJson(block), 'application/json');
  };

  const handlePrint = () => {
    window.print();
  };

  const sizeLabel = t(`sizes.${block.size}`);
  const typeLabel = t(`types.${block.creatureType}`);

  const savingThrowsText = block.savingThrows
    .map(
      (ab) =>
        `${ab.toUpperCase()} ${formatSigned(abilityModifier(block.abilities[ab]) + block.proficiencyBonus)}`
    )
    .join(', ');

  const skillsText = block.skills
    .map((sk) => {
      const ab = SKILL_ABILITY_MAP[sk];
      const bonus = abilityModifier(block.abilities[ab]) + block.proficiencyBonus;
      return `${sk.charAt(0).toUpperCase() + sk.slice(1)} ${formatSigned(bonus)}`;
    })
    .join(', ');

  return (
    <div className="space-y-6 min-w-0">
      {/* Control Panel */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0 print:hidden">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 min-w-0">
          {/* Creature Type */}
          <div className="min-w-0">
            <label
              htmlFor="statblock-type"
              dir="auto"
              className="block text-sm font-semibold text-neutral-800 mb-1.5"
            >
              {t('typeLabel')}
            </label>
            <select
              id="statblock-type"
              value={creatureType}
              onChange={(e) => setCreatureType(e.target.value as CreatureType)}
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            >
              {CREATURE_TYPES.map((typeKey) => (
                <option key={typeKey} value={typeKey}>
                  {t(`types.${typeKey}`)}
                </option>
              ))}
            </select>
          </div>

          {/* Creature Size */}
          <div className="min-w-0">
            <label
              htmlFor="statblock-size"
              dir="auto"
              className="block text-sm font-semibold text-neutral-800 mb-1.5"
            >
              {t('sizeLabel')}
            </label>
            <select
              id="statblock-size"
              value={size}
              onChange={(e) => setSize(e.target.value as CreatureSize)}
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            >
              {CREATURE_SIZES.map((sizeKey) => (
                <option key={sizeKey} value={sizeKey}>
                  {t(`sizes.${sizeKey}`)} (d{SIZE_HIT_DIE[sizeKey]})
                </option>
              ))}
            </select>
          </div>

          {/* CR Tier */}
          <div className="min-w-0">
            <label
              htmlFor="statblock-tier"
              dir="auto"
              className="block text-sm font-semibold text-neutral-800 mb-1.5"
            >
              {t('tierLabel')}
            </label>
            <select
              id="statblock-tier"
              value={crTier}
              onChange={(e) => setCrTier(e.target.value as CrTier)}
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            >
              {CR_TIERS.map((tierKey) => (
                <option key={tierKey} value={tierKey}>
                  {t(`tiers.${tierKey}`)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Action buttons row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-neutral-100">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleGenerate}
              className="btn btn-primary text-sm py-2.5 px-5"
            >
              {t('generateButton')}
            </button>
            <button
              type="button"
              onClick={() => setIsEditing((prev) => !prev)}
              className="inline-flex items-center justify-center rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2.5 text-sm font-medium text-neutral-800 hover:bg-neutral-100 transition-colors"
              aria-expanded={isEditing}
            >
              {isEditing ? t('doneEditingButton') : t('editStatsButton')}
            </button>
            {isModified && (
              <button
                type="button"
                onClick={handleResetEdits}
                className="inline-flex items-center justify-center rounded-lg border border-amber-300 bg-amber-50 px-3 py-2.5 text-sm font-medium text-amber-900 hover:bg-amber-100 transition-colors"
              >
                {t('resetEditsButton')}
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex items-center justify-center rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
            >
              {copiedFormat === 'md' ? t('copied') : t('copyMarkdown')}
            </button>
            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex items-center justify-center rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
            >
              {copiedFormat === 'json' ? t('copied') : t('copyJson')}
            </button>
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="inline-flex items-center justify-center rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
            >
              {t('exportMarkdown')}
            </button>
            <button
              type="button"
              onClick={handleDownloadJson}
              className="inline-flex items-center justify-center rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
            >
              {t('exportJson')}
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center justify-center rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
            >
              {t('printButton')}
            </button>
          </div>
        </div>

        {/* Inline Editor Drawer */}
        {isEditing && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3.5 sm:p-4 space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p dir="auto" className="text-xs sm:text-sm font-medium text-amber-950">
                {t('editHint')}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 min-w-0">
              <div className="sm:col-span-3 min-w-0">
                <label
                  htmlFor="edit-creature-name"
                  dir="auto"
                  className="block text-xs font-semibold text-neutral-700 mb-1"
                >
                  {t('editNameLabel')}
                </label>
                <input
                  id="edit-creature-name"
                  type="text"
                  dir="auto"
                  value={block.name}
                  onChange={(e) => setBlock((prev) => ({ ...prev, name: e.target.value }))}
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
              <div className="min-w-0">
                <label
                  htmlFor="edit-ac"
                  dir="auto"
                  className="block text-xs font-semibold text-neutral-700 mb-1"
                >
                  {t('editAcLabel')}
                </label>
                <input
                  id="edit-ac"
                  type="number"
                  dir="ltr"
                  min={1}
                  max={30}
                  value={block.armorClass}
                  onChange={(e) => handleAcChange(e.target.value)}
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-mono text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 min-w-0">
              {ABILITY_KEYS.map((abKey) => {
                const score = block.abilities[abKey];
                const mod = abilityModifier(score);
                return (
                  <div key={abKey} className="min-w-0">
                    <label
                      htmlFor={`edit-ability-${abKey}`}
                      dir="ltr"
                      className="flex items-center justify-between text-xs font-bold uppercase text-neutral-700 mb-1"
                    >
                      <span>{abKey}</span>
                      <span className="font-mono text-amber-800">{formatSigned(mod)}</span>
                    </label>
                    <input
                      id={`edit-ability-${abKey}`}
                      type="number"
                      dir="ltr"
                      min={1}
                      max={30}
                      value={score}
                      onChange={(e) => handleAbilityChange(abKey, e.target.value)}
                      className="w-full rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-sm font-mono text-center text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Live region for screen readers */}
      <div className="sr-only" aria-live="polite" role="status">
        {statusMessage}
      </div>

      {/* Classic Parchment 5e Stat Block Preview Card */}
      <article
        aria-label={t('cardAriaLabel')}
        className="relative overflow-hidden rounded-xl border-2 border-[#b58b4c] bg-[#fdf6e3] text-[#2b1b12] shadow-md print:shadow-none min-w-0"
      >
        {/* Top ornamental bar */}
        <div className="h-2 w-full bg-gradient-to-r from-[#7a200d] via-[#c98f3a] to-[#7a200d]" />

        <div className="p-4 sm:p-6 lg:p-7 min-w-0">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b-2 border-[#9c2b1b]">
            <div className="min-w-0 flex-1">
              <h2
                dir="auto"
                className="text-2xl sm:text-3xl font-serif font-extrabold tracking-tight text-[#7a200d] break-words"
              >
                {block.name || t('unnamedCreature')}
              </h2>
              <p dir="auto" className="mt-0.5 text-sm italic text-[#5c3c28] break-words">
                {sizeLabel} {typeLabel}, {block.alignment}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <span
                dir="ltr"
                className="inline-flex items-center rounded-md bg-[#7a200d] px-2.5 py-1 text-xs font-bold text-[#fdf6e3] tabular-nums"
              >
                CR {block.crLabel}
              </span>
              <span
                dir="ltr"
                className="inline-flex items-center rounded-md border border-[#9c2b1b]/40 bg-[#f6e8c8] px-2.5 py-1 text-xs font-semibold text-[#7a200d] tabular-nums"
              >
                PB {formatSigned(block.proficiencyBonus)}
              </span>
            </div>
          </div>

          {/* Two-column compact layout on desktop, clean single column on 320px */}
          <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-6 min-w-0">
            {/* Left Column: Core Stats, Abilities, Defenses, Traits */}
            <div className="space-y-4 min-w-0">
              {/* AC / HP / Speed */}
              <dl className="space-y-1.5 text-sm border-b-2 border-[#9c2b1b] pb-3.5">
                <div className="flex flex-wrap gap-x-1.5">
                  <dt dir="auto" className="font-bold text-[#7a200d]">
                    {t('armorClass')}
                  </dt>
                  <dd dir="ltr" className="font-semibold text-[#2b1b12] tabular-nums break-words">
                    {block.armorClass}{' '}
                    <span className="font-normal text-[#5c3c28]">({block.armorNote})</span>
                  </dd>
                </div>
                <div className="flex flex-wrap gap-x-1.5">
                  <dt dir="auto" className="font-bold text-[#7a200d]">
                    {t('hitPoints')}
                  </dt>
                  <dd dir="ltr" className="font-semibold text-[#2b1b12] tabular-nums break-words">
                    {hp.average}{' '}
                    <span className="font-normal text-[#5c3c28]">({hp.formula})</span>
                  </dd>
                </div>
                <div className="flex flex-wrap gap-x-1.5">
                  <dt dir="auto" className="font-bold text-[#7a200d]">
                    {t('speed')}
                  </dt>
                  <dd dir="ltr" className="text-[#2b1b12] break-words">
                    {block.speed}
                  </dd>
                </div>
              </dl>

              {/* Six Ability Scores */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 border-b-2 border-[#9c2b1b] pb-4 min-w-0">
                {ABILITY_KEYS.map((abKey) => {
                  const score = block.abilities[abKey];
                  const mod = abilityModifier(score);
                  return (
                    <div
                      key={abKey}
                      className="rounded-lg border border-[#d6b782] bg-[#f7ebd0] px-1.5 py-2 text-center min-w-0"
                    >
                      <div dir="ltr" className="text-[11px] font-extrabold uppercase tracking-wider text-[#7a200d]">
                        {abKey}
                      </div>
                      <div dir="ltr" className="mt-0.5 text-sm font-bold text-[#2b1b12] tabular-nums">
                        {score}
                      </div>
                      <div dir="ltr" className="text-xs font-semibold text-[#6b2e1b] tabular-nums">
                        ({formatSigned(mod)})
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Saves, Skills, Resistances, Senses, Languages, Challenge */}
              <dl className="space-y-1.5 text-sm border-b-2 border-[#9c2b1b] pb-3.5">
                {block.savingThrows.length > 0 && (
                  <div className="min-w-0 break-words">
                    <dt dir="auto" className="inline font-bold text-[#7a200d]">
                      {t('savingThrows')}{' '}
                    </dt>
                    <dd dir="ltr" className="inline tabular-nums">
                      {savingThrowsText}
                    </dd>
                  </div>
                )}
                {block.skills.length > 0 && (
                  <div className="min-w-0 break-words">
                    <dt dir="auto" className="inline font-bold text-[#7a200d]">
                      {t('skills')}{' '}
                    </dt>
                    <dd dir="ltr" className="inline tabular-nums">
                      {skillsText}
                    </dd>
                  </div>
                )}
                {block.damageResistances.length > 0 && (
                  <div className="min-w-0 break-words">
                    <dt dir="auto" className="inline font-bold text-[#7a200d]">
                      {t('damageResistances')}{' '}
                    </dt>
                    <dd dir="auto" className="inline">
                      {block.damageResistances.join(', ')}
                    </dd>
                  </div>
                )}
                {block.damageImmunities.length > 0 && (
                  <div className="min-w-0 break-words">
                    <dt dir="auto" className="inline font-bold text-[#7a200d]">
                      {t('damageImmunities')}{' '}
                    </dt>
                    <dd dir="auto" className="inline">
                      {block.damageImmunities.join(', ')}
                    </dd>
                  </div>
                )}
                {block.conditionImmunities.length > 0 && (
                  <div className="min-w-0 break-words">
                    <dt dir="auto" className="inline font-bold text-[#7a200d]">
                      {t('conditionImmunities')}{' '}
                    </dt>
                    <dd dir="auto" className="inline">
                      {block.conditionImmunities.join(', ')}
                    </dd>
                  </div>
                )}
                <div className="min-w-0 break-words">
                  <dt dir="auto" className="inline font-bold text-[#7a200d]">
                    {t('senses')}{' '}
                  </dt>
                  <dd dir="ltr" className="inline tabular-nums">
                    {[...block.senses, `passive Perception ${passivePerception}`].join(', ')}
                  </dd>
                </div>
                <div className="min-w-0 break-words">
                  <dt dir="auto" className="inline font-bold text-[#7a200d]">
                    {t('languages')}{' '}
                  </dt>
                  <dd dir="auto" className="inline">
                    {block.languages.join(', ')}
                  </dd>
                </div>
                <div className="min-w-0 break-words">
                  <dt dir="auto" className="inline font-bold text-[#7a200d]">
                    {t('challenge')}{' '}
                  </dt>
                  <dd dir="ltr" className="inline tabular-nums">
                    {block.crLabel} ({block.xp.toLocaleString('en-US')} XP)
                  </dd>
                </div>
                {spellSaveDc !== null && block.spellcastingAbility && (
                  <div className="min-w-0 break-words">
                    <dt dir="auto" className="inline font-bold text-[#7a200d]">
                      {t('spellSaveDc')}{' '}
                    </dt>
                    <dd dir="ltr" className="inline tabular-nums">
                      DC {spellSaveDc} ({block.spellcastingAbility.toUpperCase()})
                    </dd>
                  </div>
                )}
              </dl>

              {/* Traits */}
              {block.traits.length > 0 && (
                <div className="space-y-2.5 min-w-0">
                  <h3
                    dir="auto"
                    className="text-base font-serif font-bold uppercase tracking-wide text-[#7a200d] border-b border-[#9c2b1b]/50 pb-1"
                  >
                    {t('traitsHeading')}
                  </h3>
                  <ul className="space-y-2 text-sm leading-relaxed">
                    {block.traits.map((trait) => (
                      <li key={trait.name} dir="auto" className="break-words">
                        <strong className="italic font-bold text-[#2b1b12]">{trait.name}.</strong>{' '}
                        {trait.description}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Right Column: Actions & Legendary Actions */}
            <div className="space-y-5 min-w-0 lg:border-s lg:border-[#d6b782] lg:ps-6">
              {/* Actions */}
              <div className="space-y-3 min-w-0">
                <h3
                  dir="auto"
                  className="text-lg font-serif font-bold uppercase tracking-wide text-[#7a200d] border-b border-[#9c2b1b] pb-1"
                >
                  {t('actionsHeading')}
                </h3>

                {block.multiattackCount > 1 && (
                  <p dir="auto" className="text-sm leading-relaxed break-words">
                    <strong className="italic font-bold text-[#2b1b12]">
                      {t('multiattackLabel')}.
                    </strong>{' '}
                    {t('multiattackDesc', { count: block.multiattackCount })}
                  </p>
                )}

                <ul className="space-y-3 text-sm leading-relaxed">
                  {block.actions.map((action) => {
                    const calc = computeActionNumbers(
                      action,
                      block.abilities,
                      block.proficiencyBonus
                    );
                    return (
                      <li key={action.id} className="break-words">
                        <strong dir="auto" className="italic font-bold text-[#2b1b12]">
                          {action.name}.
                        </strong>{' '}
                        {action.kind === 'special' && action.saveAbility ? (
                          <span dir="auto">
                            {t('saveActionDesc', {
                              area: action.reachOrRange,
                              dc: calc.saveDc,
                              ability: action.saveAbility.toUpperCase(),
                              avg: calc.avgDamage,
                              formula: calc.damageFormula,
                              damageType: action.damageType,
                            })}
                          </span>
                        ) : (
                          <span dir="auto">
                            <em className="text-[#5c3c28]">
                              {action.kind === 'melee'
                                ? t('meleeWeaponAttack')
                                : action.kind === 'ranged'
                                  ? t('rangedWeaponAttack')
                                  : t('rangedSpellAttack')}
                              :
                            </em>{' '}
                            <span dir="ltr" className="font-semibold tabular-nums">
                              {formatSigned(calc.toHit)}
                            </span>{' '}
                            {t('toHitLabel')}, <span dir="ltr">{action.reachOrRange}</span>,{' '}
                            {t('oneTargetLabel')}.{' '}
                            <em className="text-[#5c3c28]">{t('hitLabel')}:</em>{' '}
                            <span dir="ltr" className="font-semibold tabular-nums">
                              {calc.avgDamage} ({calc.damageFormula})
                            </span>{' '}
                            {action.damageType} {t('damageWord')}
                            {action.extraNote ? `, ${action.extraNote}` : ''}.
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Legendary Actions (CR 15-20) */}
              {block.legendaryActions.length > 0 && (
                <div className="space-y-2.5 min-w-0 pt-2 border-t border-[#d6b782]">
                  <h3
                    dir="auto"
                    className="text-lg font-serif font-bold uppercase tracking-wide text-[#7a200d] border-b border-[#9c2b1b] pb-1"
                  >
                    {t('legendaryActionsHeading')}
                  </h3>
                  <p dir="auto" className="text-xs sm:text-sm text-[#5c3c28] leading-relaxed break-words">
                    {t('legendaryActionsIntro')}
                  </p>
                  <ul className="space-y-2 text-sm leading-relaxed">
                    {block.legendaryActions.map((leg) => (
                      <li key={leg.name} dir="auto" className="break-words">
                        <strong className="font-bold text-[#2b1b12]">
                          {leg.name}
                          {leg.cost > 1 ? ` (${t('legendaryCost', { cost: leg.cost })})` : ''}.
                        </strong>{' '}
                        {leg.description}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Compact SRD Formula Footer Badge */}
              <div className="rounded-lg border border-[#d6b782] bg-[#f7ebd0]/80 p-3 text-xs text-[#5c3c28] space-y-1">
                <div dir="auto" className="font-semibold text-[#7a200d]">
                  {t('formulaFooterTitle')}
                </div>
                <div dir="ltr" className="font-mono text-[11px] leading-relaxed break-words">
                  Mod = floor((Score − 10) / 2) · Hit = Mod + PB ({formatSigned(block.proficiencyBonus)}) · HP = {hp.formula} ({hp.average})
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom ornamental bar */}
        <div className="h-2 w-full bg-gradient-to-r from-[#7a200d] via-[#c98f3a] to-[#7a200d]" />
      </article>
    </div>
  );
}
