'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, downloadText } from '@/utils/download';
import {
  ALIGNMENT_IDS,
  DEFAULT_LOCKS,
  ORIGIN_IDS,
  STAT_KEYS,
  computeAverageStats,
  generateSquad,
  generateSuperhero,
  type AlignmentId,
  type LockableField,
  type LockedFields,
  type OriginId,
  type PowerStats,
  type SuperheroProfile,
  type SuperheroSquad,
} from '@/utils/superheroData';

type GeneratorMode = 'solo' | 'squad';

const SQUAD_SIZES = [3, 4, 5, 6] as const;

const ALIGNMENT_BADGE_CLASS: Record<AlignmentId, string> = {
  hero: 'border-sky-200 bg-sky-50 text-sky-800',
  antihero: 'border-amber-200 bg-amber-50 text-amber-800',
  villain: 'border-rose-200 bg-rose-50 text-rose-800',
  vigilante: 'border-slate-300 bg-slate-100 text-slate-800',
};

const STAT_BAR_COLORS: Record<(typeof STAT_KEYS)[number], string> = {
  strength: 'bg-rose-500',
  speed: 'bg-amber-500',
  intelligence: 'bg-sky-500',
  durability: 'bg-emerald-500',
  energy: 'bg-violet-500',
  combat: 'bg-indigo-600',
};

/** 6-Axis Radar SVG for balanced 1–10 power stats (dir="ltr", responsive viewBox) */
function PowerRadarChart({
  stats,
  labels,
  accentHex,
  ariaLabel,
}: {
  stats: PowerStats;
  labels: Record<(typeof STAT_KEYS)[number], string>;
  accentHex: string;
  ariaLabel: string;
}) {
  const cx = 130;
  const cy = 115;
  const maxR = 72;
  const rings = [2, 4, 6, 8, 10];

  const getPoint = (index: number, value: number) => {
    const angle = (-90 + index * 60) * (Math.PI / 180);
    const radius = (Math.max(0, Math.min(10, value)) / 10) * maxR;
    return {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    };
  };

  const dataPoints = STAT_KEYS.map((key, index) => getPoint(index, stats[key]));
  const polygonPoints = dataPoints.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ');

  return (
    <div dir="ltr" className="w-full max-w-[260px] mx-auto">
      <svg
        viewBox="0 0 260 230"
        className="w-full h-auto block"
        role="img"
        aria-label={ariaLabel}
      >
        {rings.map((ring) => {
          const pts = STAT_KEYS.map((_, i) => {
            const p = getPoint(i, ring);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          }).join(' ');
          return (
            <polygon
              key={ring}
              points={pts}
              fill={ring === 10 ? '#f8fafc' : 'none'}
              stroke="#cbd5e1"
              strokeWidth={ring === 10 ? 1.2 : 0.8}
              strokeDasharray={ring === 10 ? undefined : '2 2'}
            />
          );
        })}

        {STAT_KEYS.map((key, index) => {
          const outer = getPoint(index, 10);
          return (
            <line
              key={key}
              x1={cx}
              y1={cy}
              x2={outer.x}
              y2={outer.y}
              stroke="#cbd5e1"
              strokeWidth={0.8}
            />
          );
        })}

        <polygon
          points={polygonPoints}
          fill={accentHex}
          fillOpacity={0.22}
          stroke={accentHex}
          strokeWidth={2.2}
          strokeLinejoin="round"
        />

        {dataPoints.map((pt, index) => (
          <circle
            key={STAT_KEYS[index]}
            cx={pt.x}
            cy={pt.y}
            r={3.2}
            fill={accentHex}
            stroke="#ffffff"
            strokeWidth={1.2}
          />
        ))}

        {STAT_KEYS.map((key, index) => {
          const labelPt = getPoint(index, 12.6);
          const anchor =
            Math.abs(labelPt.x - cx) < 8
              ? 'middle'
              : labelPt.x > cx
                ? 'start'
                : 'end';
          const shortLabel = labels[key].slice(0, 6).toUpperCase();
          return (
            <text
              key={key}
              x={labelPt.x}
              y={labelPt.y + 3}
              textAnchor={anchor}
              className="fill-neutral-600 text-[9px] font-semibold"
            >
              {shortLabel} ({stats[key]})
            </text>
          );
        })}
      </svg>
    </div>
  );
}

export function SuperheroGenerator() {
  const t = useTranslations('tools.superheroGenerator.ui');

  const [mode, setMode] = useState<GeneratorMode>('solo');
  const [alignmentFilter, setAlignmentFilter] = useState<AlignmentId | 'any'>('any');
  const [originFilter, setOriginFilter] = useState<OriginId | 'any'>('any');
  const [squadSize, setSquadSize] = useState<number>(4);
  const [locks, setLocks] = useState<LockedFields>(DEFAULT_LOCKS);

  const [hero, setHero] = useState<SuperheroProfile | null>(null);
  const [squad, setSquad] = useState<SuperheroSquad | null>(null);

  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Generate initial dossier on mount (client-only Web Crypto avoids SSR hydration mismatch)
  useEffect(() => {
    setHero(generateSuperhero());
    setSquad(generateSquad(4));
  }, []);

  const statLabels: Record<(typeof STAT_KEYS)[number], string> = {
    strength: t('stats.strength'),
    speed: t('stats.speed'),
    intelligence: t('stats.intelligence'),
    durability: t('stats.durability'),
    energy: t('stats.energy'),
    combat: t('stats.combat'),
  };

  const lockLabels: Record<LockableField, string> = {
    alignment: t('locks.alignment'),
    origin: t('locks.origin'),
    codename: t('locks.codename'),
    powers: t('locks.powers'),
    weakness: t('locks.weakness'),
    stats: t('locks.stats'),
    palette: t('locks.palette'),
    nemesis: t('locks.nemesis'),
  };

  const toggleLock = (field: LockableField) => {
    setLocks((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const unlockAll = () => {
    setLocks(DEFAULT_LOCKS);
  };

  const lockedCount = Object.values(locks).filter(Boolean).length;

  const handleGenerateSolo = useCallback(() => {
    setHero((prev) =>
      generateSuperhero({
        alignmentFilter,
        originFilter,
        previous: prev,
        locks,
      })
    );
  }, [alignmentFilter, originFilter, locks]);

  const handleGenerateSquad = useCallback(() => {
    setSquad(generateSquad(squadSize, alignmentFilter, originFilter));
  }, [squadSize, alignmentFilter, originFilter]);

  const handleRerollMember = (memberIndex: number) => {
    setSquad((prev) => {
      if (!prev) return prev;
      const target = prev.members[memberIndex];
      if (!target) return prev;
      const used = new Set(prev.members.map((m) => m.codename));
      const updated = generateSuperhero({
        alignmentFilter,
        originFilter,
        squadRole: target.squadRole,
        usedCodenames: used,
      });
      const nextMembers = prev.members.map((m, idx) => (idx === memberIndex ? updated : m));
      return {
        ...prev,
        members: nextMembers,
        averageStats: computeAverageStats(nextMembers),
      };
    });
  };

  const formatHeroMarkdown = (profile: SuperheroProfile): string => {
    const roleLine = profile.squadRole
      ? `- **${t('fieldRole')}:** ${t(`roles.${profile.squadRole}`)}\n`
      : '';
    return [
      `## ${profile.codename} — ${profile.epithet}`,
      `- **${t('fieldCivilian')}:** ${profile.civilianName}`,
      `- **${t('fieldAlignment')}:** ${t(`alignments.${profile.alignment}`)}`,
      `- **${t('fieldOrigin')}:** ${t(`origins.${profile.origin}`)}`,
      roleLine.trimEnd(),
      `- **${t('fieldPrimaryPower')}:** ${profile.primaryPower}`,
      `- **${t('fieldSecondaryPower')}:** ${profile.secondaryPower}`,
      `- **${t('fieldWeakness')}:** ${profile.weakness}`,
      `- **${t('fieldSuitPalette')}:** ${profile.suitPalette.name} (${profile.suitPalette.primaryHex} / ${profile.suitPalette.secondaryHex})`,
      `- **${t('fieldPowerStats')} (${profile.totalPower}/60):** ${STAT_KEYS.map((k) => `${statLabels[k]} ${profile.stats[k]}/10`).join(' | ')}`,
      `- **${t('fieldNemesis')}:** ${profile.nemesis.name} (${profile.nemesis.archetype}) — ${profile.nemesis.hook}`,
    ]
      .filter(Boolean)
      .join('\n');
  };

  const formatHeroText = (profile: SuperheroProfile): string => {
    const lines = [
      `${profile.codename} (${profile.epithet})`,
      `${t('fieldCivilian')}: ${profile.civilianName}`,
      `${t('fieldAlignment')}: ${t(`alignments.${profile.alignment}`)}`,
      `${t('fieldOrigin')}: ${t(`origins.${profile.origin}`)}`,
    ];
    if (profile.squadRole) {
      lines.push(`${t('fieldRole')}: ${t(`roles.${profile.squadRole}`)}`);
    }
    lines.push(
      `${t('fieldPrimaryPower')}: ${profile.primaryPower}`,
      `${t('fieldSecondaryPower')}: ${profile.secondaryPower}`,
      `${t('fieldWeakness')}: ${profile.weakness}`,
      `${t('fieldSuitPalette')}: ${profile.suitPalette.name} (${profile.suitPalette.primaryHex}, ${profile.suitPalette.secondaryHex})`,
      `${t('fieldPowerStats')} (${profile.totalPower}/60): ${STAT_KEYS.map((k) => `${statLabels[k]} ${profile.stats[k]}/10`).join(', ')}`,
      `${t('fieldNemesis')}: ${profile.nemesis.name} (${profile.nemesis.archetype}) — ${profile.nemesis.hook}`
    );
    return lines.join('\n');
  };

  const buildCurrentMarkdown = (): string => {
    if (mode === 'solo' && hero) {
      return `# ${t('exportSoloHeading')}\n\n${formatHeroMarkdown(hero)}\n`;
    }
    if (mode === 'squad' && squad) {
      const header = `# ${squad.name}\n> ${squad.motto}\n\n`;
      const body = squad.members.map((m) => formatHeroMarkdown(m)).join('\n\n');
      return `${header}${body}\n`;
    }
    return '';
  };

  const buildCurrentText = (): string => {
    if (mode === 'solo' && hero) {
      return `${formatHeroText(hero)}\n`;
    }
    if (mode === 'squad' && squad) {
      const header = `${squad.name}\n${squad.motto}\n${'='.repeat(40)}\n\n`;
      const body = squad.members.map((m) => formatHeroText(m)).join('\n\n---\n\n');
      return `${header}${body}\n`;
    }
    return '';
  };

  const handleCopy = async (key: string, content: string) => {
    const ok = await copyText(content);
    if (ok) {
      setCopiedId(key);
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === key ? null : curr));
      }, 1800);
    }
  };

  const handleExportMarkdown = () => {
    const slug = mode === 'solo' ? 'superhero-dossier' : 'superhero-squad';
    downloadText(`${slug}.md`, buildCurrentMarkdown(), 'text/markdown');
  };

  const handleExportTxt = () => {
    const slug = mode === 'solo' ? 'superhero-dossier' : 'superhero-squad';
    downloadText(`${slug}.txt`, buildCurrentText(), 'text/plain');
  };

  const renderLockButton = (field: LockableField) => {
    const isLocked = locks[field];
    return (
      <button
        type="button"
        onClick={() => toggleLock(field)}
        aria-pressed={isLocked}
        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium transition-colors ${
          isLocked
            ? 'border-primary-300 bg-primary-50 text-primary-700'
            : 'border-neutral-200 bg-white text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700'
        }`}
      >
        <span aria-hidden="true">{isLocked ? '🔒' : '🔓'}</span>
        <span dir="auto">{isLocked ? t('lockedState') : t('unlockedState')}</span>
      </button>
    );
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* Control Bar */}
      <div className="card p-4 sm:p-5 bg-white space-y-4 min-w-0">
        {/* Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
          <div
            role="tablist"
            aria-label={t('modeAriaLabel')}
            className="inline-flex flex-wrap rounded-xl border border-neutral-200 bg-neutral-50 p-1 gap-1 max-w-full"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'solo'}
              onClick={() => setMode('solo')}
              className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                mode === 'solo'
                  ? 'bg-white text-primary-700 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <span dir="auto">{t('modeSolo')}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'squad'}
              onClick={() => setMode('squad')}
              className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                mode === 'squad'
                  ? 'bg-white text-primary-700 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <span dir="auto">{t('modeSquad')}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => handleCopy('main', buildCurrentText())}
              className="btn btn-secondary text-xs sm:text-sm py-2 px-3"
            >
              <span dir="auto">{copiedId === 'main' ? t('copied') : t('copyButton')}</span>
            </button>
            <button
              type="button"
              onClick={handleExportMarkdown}
              className="btn btn-secondary text-xs sm:text-sm py-2 px-3"
            >
              <span dir="auto">{t('exportMdButton')}</span>
            </button>
            <button
              type="button"
              onClick={handleExportTxt}
              className="btn btn-secondary text-xs sm:text-sm py-2 px-3"
            >
              <span dir="auto">{t('exportTxtButton')}</span>
            </button>
          </div>
        </div>

        {/* Filters & Generate Action */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end min-w-0">
          <div className="min-w-0">
            <label
              htmlFor="sh-alignment-filter"
              dir="auto"
              className="block text-xs font-semibold text-neutral-600 mb-1"
            >
              {t('filterAlignment')}
            </label>
            <select
              id="sh-alignment-filter"
              value={alignmentFilter}
              onChange={(e) => setAlignmentFilter(e.target.value as AlignmentId | 'any')}
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-800 focus:border-primary-500 focus:outline-none"
            >
              <option value="any">{t('filterAny')}</option>
              {ALIGNMENT_IDS.map((id) => (
                <option key={id} value={id}>
                  {t(`alignments.${id}`)}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0">
            <label
              htmlFor="sh-origin-filter"
              dir="auto"
              className="block text-xs font-semibold text-neutral-600 mb-1"
            >
              {t('filterOrigin')}
            </label>
            <select
              id="sh-origin-filter"
              value={originFilter}
              onChange={(e) => setOriginFilter(e.target.value as OriginId | 'any')}
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-800 focus:border-primary-500 focus:outline-none"
            >
              <option value="any">{t('filterAny')}</option>
              {ORIGIN_IDS.map((id) => (
                <option key={id} value={id}>
                  {t(`origins.${id}`)}
                </option>
              ))}
            </select>
          </div>

          {mode === 'squad' ? (
            <div className="min-w-0">
              <span dir="auto" className="block text-xs font-semibold text-neutral-600 mb-1">
                {t('squadSizeLabel')}
              </span>
              <div className="grid grid-cols-4 gap-1.5" dir="ltr">
                {SQUAD_SIZES.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => {
                      setSquadSize(n);
                      setSquad(generateSquad(n, alignmentFilter, originFilter));
                    }}
                    className={`rounded-lg border py-2 text-sm font-semibold tabular-nums transition-colors ${
                      squadSize === n
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="min-w-0 flex items-center justify-between rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2">
              <span dir="auto" className="text-xs text-neutral-600 break-words">
                {t('lockedCountLabel', { count: lockedCount })}
              </span>
              {lockedCount > 0 && (
                <button
                  type="button"
                  onClick={unlockAll}
                  className="text-xs font-semibold text-primary-700 hover:underline ms-2 shrink-0"
                >
                  {t('unlockAllButton')}
                </button>
              )}
            </div>
          )}

          <div className="min-w-0">
            <button
              type="button"
              onClick={mode === 'solo' ? handleGenerateSolo : handleGenerateSquad}
              className="btn btn-primary w-full py-2.5 text-sm font-semibold"
            >
              <span dir="auto">
                {mode === 'solo' ? t('generateHeroButton') : t('generateSquadButton')}
              </span>
            </button>
          </div>
        </div>

        {/* Quick Lock Pills in Solo Mode */}
        {mode === 'solo' && (
          <div className="pt-2 border-t border-neutral-100 flex flex-wrap items-center gap-1.5 min-w-0">
            <span dir="auto" className="text-xs font-medium text-neutral-500 me-1">
              {t('quickLockPrompt')}
            </span>
            {(Object.keys(DEFAULT_LOCKS) as LockableField[]).map((field) => {
              const active = locks[field];
              return (
                <button
                  key={field}
                  type="button"
                  onClick={() => toggleLock(field)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'border-primary-300 bg-primary-50 text-primary-700'
                      : 'border-neutral-200 bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
                  }`}
                >
                  <span aria-hidden="true">{active ? '🔒' : '🔓'}</span>
                  <span dir="auto">{lockLabels[field]}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Results Region */}
      <div aria-live="polite" className="min-w-0">
        {mode === 'solo' && hero && (
          <article className="card overflow-hidden bg-white border border-neutral-200 min-w-0">
            {/* Costume Color Banner */}
            <div
              className="p-4 sm:p-6 text-white relative"
              style={{
                background: `linear-gradient(135deg, ${hero.suitPalette.primaryHex} 0%, ${hero.suitPalette.primaryHex} 68%, ${hero.suitPalette.secondaryHex} 100%)`,
              }}
            >
              <div className="flex flex-wrap items-start justify-between gap-3 min-w-0">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      dir="auto"
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${ALIGNMENT_BADGE_CLASS[hero.alignment]}`}
                    >
                      {t(`alignments.${hero.alignment}`)}
                    </span>
                    <span
                      dir="auto"
                      className="inline-flex items-center rounded-full bg-black/30 backdrop-blur-sm px-2.5 py-0.5 text-xs font-medium text-white"
                    >
                      {t(`origins.${hero.origin}`)}
                    </span>
                  </div>
                  <h2 dir="auto" className="text-2xl sm:text-3xl font-extrabold tracking-tight break-words">
                    {hero.codename}
                  </h2>
                  <p dir="auto" className="text-sm text-white/90 break-words">
                    {hero.epithet} · <span className="font-semibold">{hero.civilianName}</span>
                  </p>
                </div>

                <div className="rounded-xl bg-black/30 backdrop-blur-sm px-3.5 py-2 text-center shrink-0" dir="ltr">
                  <div className="text-[11px] uppercase tracking-wider text-white/80 font-semibold">
                    {t('powerScoreBadge')}
                  </div>
                  <div className="text-xl font-extrabold tabular-nums">
                    {hero.totalPower}
                    <span className="text-xs font-medium text-white/75"> / 60</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Dossier Grid */}
            <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 min-w-0">
              {/* Left Column: Powers, Weakness, Nemesis */}
              <div className="lg:col-span-7 space-y-4 min-w-0">
                {/* Powers Card */}
                <div className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-4 space-y-3 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 dir="auto" className="text-sm font-bold uppercase tracking-wide text-neutral-800">
                      {t('sectionPowers')}
                    </h3>
                    {renderLockButton('powers')}
                  </div>
                  <div className="space-y-2.5">
                    <div className="rounded-lg border border-primary-100 bg-white p-3 min-w-0">
                      <div dir="auto" className="text-xs font-semibold text-primary-700 mb-0.5">
                        {t('fieldPrimaryPower')}
                      </div>
                      <p dir="auto" className="text-sm text-neutral-800 break-words">
                        {hero.primaryPower}
                      </p>
                    </div>
                    <div className="rounded-lg border border-neutral-200 bg-white p-3 min-w-0">
                      <div dir="auto" className="text-xs font-semibold text-neutral-600 mb-0.5">
                        {t('fieldSecondaryPower')}
                      </div>
                      <p dir="auto" className="text-sm text-neutral-700 break-words">
                        {hero.secondaryPower}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Weakness Card */}
                <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4 space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 dir="auto" className="text-sm font-bold uppercase tracking-wide text-rose-900">
                      {t('fieldWeakness')}
                    </h3>
                    {renderLockButton('weakness')}
                  </div>
                  <p dir="auto" className="text-sm text-rose-950/90 leading-relaxed break-words">
                    {hero.weakness}
                  </p>
                </div>

                {/* Nemesis & Story Hook Card */}
                <div className="rounded-xl border border-neutral-200 bg-white p-4 space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 dir="auto" className="text-sm font-bold uppercase tracking-wide text-neutral-800">
                      {t('fieldNemesis')}
                    </h3>
                    {renderLockButton('nemesis')}
                  </div>
                  <div className="flex flex-wrap items-baseline gap-2 min-w-0">
                    <span dir="auto" className="text-base font-bold text-neutral-900 break-words">
                      {hero.nemesis.name}
                    </span>
                    <span dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                      · {hero.nemesis.archetype}
                    </span>
                  </div>
                  <p dir="auto" className="text-sm text-neutral-700 leading-relaxed break-words">
                    {hero.nemesis.hook}
                  </p>
                </div>
              </div>

              {/* Right Column: 6-Stat Radar + Bars + Suit Palette */}
              <div className="lg:col-span-5 space-y-4 min-w-0">
                {/* 6-Dimensional Power Stats */}
                <div className="rounded-xl border border-neutral-200 bg-white p-4 space-y-3 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 dir="auto" className="text-sm font-bold uppercase tracking-wide text-neutral-800">
                      {t('fieldPowerStats')}
                    </h3>
                    {renderLockButton('stats')}
                  </div>

                  <PowerRadarChart
                    stats={hero.stats}
                    labels={statLabels}
                    accentHex={hero.suitPalette.primaryHex}
                    ariaLabel={t('radarAriaLabel', { name: hero.codename })}
                  />

                  <div className="space-y-2 pt-1">
                    {STAT_KEYS.map((key) => {
                      const val = hero.stats[key];
                      return (
                        <div key={key} className="space-y-1 min-w-0">
                          <div className="flex items-center justify-between text-xs gap-2">
                            <span dir="auto" className="font-medium text-neutral-700">
                              {statLabels[key]}
                            </span>
                            <span dir="ltr" className="font-bold text-neutral-900 tabular-nums">
                              {val} / 10
                            </span>
                          </div>
                          <div
                            dir="ltr"
                            className="h-2 w-full rounded-full bg-neutral-100 overflow-hidden"
                          >
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${STAT_BAR_COLORS[key]}`}
                              style={{ width: `${val * 10}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Suit Dual-Color HEX Palette */}
                <div className="rounded-xl border border-neutral-200 bg-white p-4 space-y-3 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 dir="auto" className="text-sm font-bold uppercase tracking-wide text-neutral-800">
                      {t('fieldSuitPalette')}
                    </h3>
                    {renderLockButton('palette')}
                  </div>
                  <p dir="auto" className="text-xs font-medium text-neutral-600">
                    {hero.suitPalette.name}
                  </p>
                  <div className="grid grid-cols-2 gap-2.5 min-w-0">
                    {[
                      { label: t('palettePrimary'), hex: hero.suitPalette.primaryHex, key: 'hex-primary' },
                      { label: t('paletteSecondary'), hex: hero.suitPalette.secondaryHex, key: 'hex-secondary' },
                    ].map((swatch) => (
                      <button
                        key={swatch.key}
                        type="button"
                        onClick={() => handleCopy(swatch.key, swatch.hex)}
                        className="flex items-center gap-2.5 rounded-lg border border-neutral-200 p-2 text-start hover:bg-neutral-50 transition-colors min-w-0"
                      >
                        <span
                          className="h-8 w-8 rounded-md border border-black/10 shrink-0"
                          style={{ backgroundColor: swatch.hex }}
                          aria-hidden="true"
                        />
                        <span className="min-w-0">
                          <span dir="auto" className="block text-[11px] text-neutral-500 truncate">
                            {swatch.label}
                          </span>
                          <code dir="ltr" className="block text-xs font-mono font-bold text-neutral-900">
                            {copiedId === swatch.key ? t('copied') : swatch.hex}
                          </code>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </article>
        )}

        {mode === 'squad' && squad && (
          <div className="space-y-5 min-w-0">
            {/* Squad Banner & Average Synergy */}
            <div className="card p-4 sm:p-5 bg-white space-y-4 min-w-0">
              <div className="flex flex-wrap items-start justify-between gap-3 min-w-0">
                <div className="min-w-0">
                  <span
                    dir="auto"
                    className="inline-flex items-center rounded-full bg-primary-50 border border-primary-200 px-2.5 py-0.5 text-xs font-semibold text-primary-700"
                  >
                    {t('squadRosterBadge', { count: squad.members.length })}
                  </span>
                  <h2 dir="auto" className="mt-1.5 text-xl sm:text-2xl font-extrabold text-neutral-900 break-words">
                    {squad.name}
                  </h2>
                  <p dir="auto" className="text-sm text-neutral-600 italic break-words">
                    “{squad.motto}”
                  </p>
                </div>
              </div>

              {/* Team Average 6-Stat Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-2 border-t border-neutral-100">
                {STAT_KEYS.map((key) => (
                  <div
                    key={key}
                    className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 min-w-0"
                  >
                    <div dir="auto" className="text-[11px] font-medium text-neutral-500 truncate">
                      {statLabels[key]}
                    </div>
                    <div dir="ltr" className="text-sm font-bold text-neutral-900 tabular-nums">
                      {squad.averageStats[key].toFixed(1)}
                      <span className="text-xs font-normal text-neutral-500"> / 10</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Squad Member Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
              {squad.members.map((member, index) => (
                <article
                  key={member.id}
                  className="card overflow-hidden bg-white border border-neutral-200 flex flex-col min-w-0"
                >
                  <div
                    className="px-4 py-3 text-white flex flex-wrap items-center justify-between gap-2"
                    style={{
                      background: `linear-gradient(125deg, ${member.suitPalette.primaryHex} 0%, ${member.suitPalette.primaryHex} 72%, ${member.suitPalette.secondaryHex} 100%)`,
                    }}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        {member.squadRole && (
                          <span
                            dir="auto"
                            className="inline-flex items-center rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-bold text-neutral-900"
                          >
                            {t(`roles.${member.squadRole}`)}
                          </span>
                        )}
                        <span
                          dir="auto"
                          className="inline-flex items-center rounded-full bg-black/30 px-2 py-0.5 text-[11px] font-medium text-white"
                        >
                          {t(`origins.${member.origin}`)}
                        </span>
                      </div>
                      <h3 dir="auto" className="text-lg font-extrabold leading-tight break-words">
                        {member.codename}
                      </h3>
                      <p dir="auto" className="text-xs text-white/85 break-words">
                        {member.civilianName} · {t(`alignments.${member.alignment}`)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRerollMember(index)}
                      className="rounded-lg bg-black/30 hover:bg-black/45 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors shrink-0"
                    >
                      <span dir="auto">{t('rerollMemberButton')}</span>
                    </button>
                  </div>

                  <div className="p-4 space-y-3 flex-1 min-w-0">
                    <div className="space-y-1.5 text-xs sm:text-sm min-w-0">
                      <p dir="auto" className="text-neutral-800 break-words">
                        <span className="font-semibold text-primary-700">{t('fieldPrimaryPower')}: </span>
                        {member.primaryPower}
                      </p>
                      <p dir="auto" className="text-neutral-700 break-words">
                        <span className="font-semibold text-neutral-700">{t('fieldSecondaryPower')}: </span>
                        {member.secondaryPower}
                      </p>
                      <p dir="auto" className="text-rose-800 break-words">
                        <span className="font-semibold">{t('fieldWeakness')}: </span>
                        {member.weakness}
                      </p>
                    </div>

                    {/* Compact 6-Stat Mini Bars */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-neutral-100">
                      {STAT_KEYS.map((key) => (
                        <div key={key} className="space-y-0.5 min-w-0">
                          <div className="flex items-center justify-between text-[11px]">
                            <span dir="auto" className="text-neutral-600 truncate">
                              {statLabels[key]}
                            </span>
                            <span dir="ltr" className="font-bold text-neutral-900 tabular-nums">
                              {member.stats[key]}
                            </span>
                          </div>
                          <div dir="ltr" className="h-1.5 rounded-full bg-neutral-100 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${STAT_BAR_COLORS[key]}`}
                              style={{ width: `${member.stats[key] * 10}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Suit HEX Swatches + Nemesis */}
                    <div className="pt-2 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-1.5" dir="ltr">
                        <span
                          className="h-4 w-4 rounded border border-black/15"
                          style={{ backgroundColor: member.suitPalette.primaryHex }}
                          aria-hidden="true"
                        />
                        <code className="font-mono text-neutral-700">{member.suitPalette.primaryHex}</code>
                        <span
                          className="h-4 w-4 rounded border border-black/15 ms-1"
                          style={{ backgroundColor: member.suitPalette.secondaryHex }}
                          aria-hidden="true"
                        />
                        <code className="font-mono text-neutral-700">{member.suitPalette.secondaryHex}</code>
                      </div>
                      <span dir="ltr" className="font-bold text-neutral-700 tabular-nums">
                        {member.totalPower} / 60
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
