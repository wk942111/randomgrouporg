'use client';

import { useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import {
  DEFAULT_ECOSYSTEM,
  DEFAULT_SPECIES,
  INITIAL_LOCKED_FIELDS,
  generateEcosystem,
  generateSpecies,
  type EcosystemCommunity,
  type GenreTone,
  type LockableField,
  type LockedFieldsState,
  type SpeciesProfile,
} from '@/utils/speciesGenerator';

type ViewMode = 'single' | 'ecosystem';

const GENRE_OPTIONS: readonly GenreTone[] = [
  'any',
  'hardScifi',
  'spaceOpera',
  'highFantasy',
  'cyberMutant',
];

function LockIcon({ locked }: { locked: boolean }) {
  if (locked) {
    return (
      <svg
        className="w-4 h-4 shrink-0"
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z"
          clipRule="evenodd"
        />
      </svg>
    );
  }
  return (
    <svg
      className="w-4 h-4 shrink-0"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M14.5 1A4.5 4.5 0 0010 5.5V9H3a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-1.5V5.5a3 3 0 116 0v2.75a.75.75 0 001.5 0V5.5A4.5 4.5 0 0014.5 1z" />
    </svg>
  );
}

export function SpeciesGeneratorTool() {
  const t = useTranslations('tools.speciesGenerator.ui');

  const [mode, setMode] = useState<ViewMode>('single');
  const [genre, setGenre] = useState<GenreTone>('any');
  const [species, setSpecies] = useState<SpeciesProfile>(DEFAULT_SPECIES);
  const [ecosystem, setEcosystem] = useState<EcosystemCommunity>(DEFAULT_ECOSYSTEM);
  const [locked, setLocked] = useState<LockedFieldsState>(INITIAL_LOCKED_FIELDS);
  const [copiedType, setCopiedType] = useState<'md' | 'json' | null>(null);

  const lockedCount = Object.values(locked).filter(Boolean).length;

  const toggleLock = useCallback((field: LockableField) => {
    setLocked((prev) => ({ ...prev, [field]: !prev[field] }));
  }, []);

  const unlockAll = useCallback(() => {
    setLocked(INITIAL_LOCKED_FIELDS);
  }, []);

  const handleGenerateSingle = useCallback(() => {
    setSpecies((prev) => generateSpecies(genre, prev, locked));
  }, [genre, locked]);

  const handleGenerateEcosystem = useCallback(() => {
    setEcosystem(generateEcosystem(genre));
  }, [genre]);

  const handleGenreChange = useCallback(
    (nextGenre: GenreTone) => {
      setGenre(nextGenre);
      if (mode === 'single') {
        setSpecies((prev) => generateSpecies(nextGenre, prev, locked));
      } else {
        setEcosystem(generateEcosystem(nextGenre));
      }
    },
    [mode, locked]
  );

  const buildSingleMarkdown = useCallback(
    (s: SpeciesProfile): string => {
      return [
        `# ${s.name} (*${s.scientificName}*)`,
        '',
        `- **${t('genreLabel')}**: ${t(`genres.${s.genre}`)}`,
        `- **${t('fieldTaxonomy')}**: ${t(`taxonomies.${s.taxonomy}`)}`,
        `- **${t('fieldHabitat')}**: ${t(`habitats.${s.habitat}`)}`,
        `- **${t('fieldGravity')}**: ${s.gravityG} ${t('gravityUnit')}`,
        `- **${t('fieldAtmosphere')}**: ${t(`atmospheres.${s.atmosphere}`)}`,
        `- **${t('fieldMorphology')}**: ${t(`morphologies.${s.morphology}`)}`,
        `- **${t('fieldSense')}**: ${t(`senses.${s.sense}`)}`,
        `- **${t('fieldLifespan')}**: ${t(`lifespans.${s.lifespan}`)} (${s.lifespanRange} ${t('yearsUnit')})`,
        `- **${t('fieldSocial')}**: ${t(`socials.${s.social}`)}`,
        `- **${t('fieldTaboo')}**: ${t(`taboos.${s.taboo}`)}`,
        '',
        `## ${t('fieldAdaptation')}`,
        t(`adaptations.${s.adaptationRule}`),
      ].join('\n');
    },
    [t]
  );

  const buildEcosystemMarkdown = useCallback(
    (eco: EcosystemCommunity): string => {
      const header = [
        `# ${t('ecosystemHeader')}`,
        '',
        `- **${t('genreLabel')}**: ${t(`genres.${eco.genre}`)}`,
        `- **${t('sharedBiomeLabel')}**: ${t(`habitats.${eco.sharedHabitat}`)} (${eco.sharedGravityG} ${t('gravityUnit')} · ${t(`atmospheres.${eco.sharedAtmosphere}`)})`,
        '',
      ];

      const memberBlocks = eco.species.flatMap((s, idx) => [
        `## ${idx + 1}. ${s.name} (*${s.scientificName}*) — ${s.role ? t(`roles.${s.role}`) : ''}`,
        `- **${t('fieldTaxonomy')}**: ${t(`taxonomies.${s.taxonomy}`)}`,
        `- **${t('fieldMorphology')}**: ${t(`morphologies.${s.morphology}`)}`,
        `- **${t('fieldSense')}**: ${t(`senses.${s.sense}`)}`,
        `- **${t('fieldLifespan')}**: ${t(`lifespans.${s.lifespan}`)} (${s.lifespanRange} ${t('yearsUnit')})`,
        `- **${t('fieldSocial')}**: ${t(`socials.${s.social}`)}`,
        `- **${t('fieldTaboo')}**: ${t(`taboos.${s.taboo}`)}`,
        '',
      ]);

      const webLines = [
        `## ${t('foodWebTitle')}`,
        ...eco.interactions.map(
          (link) => `- **${link.fromName}** -> **${link.toName}**: ${t(`relations.${link.relation}`)}`
        ),
      ];

      return [...header, ...memberBlocks, ...webLines].join('\n');
    },
    [t]
  );

  const buildJsonPayload = useCallback((): string => {
    if (mode === 'single') {
      return JSON.stringify(
        {
          mode: 'single',
          name: species.name,
          scientificName: species.scientificName,
          genre: t(`genres.${species.genre}`),
          taxonomy: t(`taxonomies.${species.taxonomy}`),
          habitat: {
            biome: t(`habitats.${species.habitat}`),
            gravityG: species.gravityG,
            atmosphere: t(`atmospheres.${species.atmosphere}`),
          },
          morphology: t(`morphologies.${species.morphology}`),
          sensorySpecialization: t(`senses.${species.sense}`),
          lifespan: {
            cycle: t(`lifespans.${species.lifespan}`),
            years: species.lifespanRange,
          },
          socialStructure: t(`socials.${species.social}`),
          culturalTaboo: t(`taboos.${species.taboo}`),
          evolutionaryAdaptation: t(`adaptations.${species.adaptationRule}`),
        },
        null,
        2
      );
    }

    return JSON.stringify(
      {
        mode: 'ecosystem',
        genre: t(`genres.${ecosystem.genre}`),
        sharedEnvironment: {
          biome: t(`habitats.${ecosystem.sharedHabitat}`),
          gravityG: ecosystem.sharedGravityG,
          atmosphere: t(`atmospheres.${ecosystem.sharedAtmosphere}`),
        },
        species: ecosystem.species.map((s) => ({
          name: s.name,
          scientificName: s.scientificName,
          ecologicalRole: s.role ? t(`roles.${s.role}`) : undefined,
          taxonomy: t(`taxonomies.${s.taxonomy}`),
          morphology: t(`morphologies.${s.morphology}`),
          sensorySpecialization: t(`senses.${s.sense}`),
          lifespan: `${t(`lifespans.${s.lifespan}`)} (${s.lifespanRange})`,
          socialStructure: t(`socials.${s.social}`),
          culturalTaboo: t(`taboos.${s.taboo}`),
        })),
        ecologicalInteractions: ecosystem.interactions.map((link) => ({
          source: link.fromName,
          target: link.toName,
          relation: t(`relations.${link.relation}`),
        })),
      },
      null,
      2
    );
  }, [mode, species, ecosystem, t]);

  const copyText = useCallback(async (content: string, kind: 'md' | 'json') => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedType(kind);
      window.setTimeout(() => setCopiedType(null), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = content;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedType(kind);
      window.setTimeout(() => setCopiedType(null), 1800);
    }
  }, []);

  const downloadFile = useCallback((content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  }, []);

  const handleCopyMarkdown = useCallback(() => {
    const md =
      mode === 'single' ? buildSingleMarkdown(species) : buildEcosystemMarkdown(ecosystem);
    void copyText(md, 'md');
  }, [mode, species, ecosystem, buildSingleMarkdown, buildEcosystemMarkdown, copyText]);

  const handleDownloadMarkdown = useCallback(() => {
    const md =
      mode === 'single' ? buildSingleMarkdown(species) : buildEcosystemMarkdown(ecosystem);
    const slug =
      mode === 'single' ? species.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') : 'ecosystem-5-species';
    downloadFile(md, `${slug}.md`, 'text/markdown;charset=utf-8');
  }, [mode, species, ecosystem, buildSingleMarkdown, buildEcosystemMarkdown, downloadFile]);

  const handleCopyJson = useCallback(() => {
    void copyText(buildJsonPayload(), 'json');
  }, [buildJsonPayload, copyText]);

  const handleDownloadJson = useCallback(() => {
    const slug =
      mode === 'single' ? species.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') : 'ecosystem-5-species';
    downloadFile(buildJsonPayload(), `${slug}.json`, 'application/json;charset=utf-8');
  }, [mode, species, buildJsonPayload, downloadFile]);

  const singleFields: Array<{
    key: LockableField;
    label: string;
    value: string;
    badge?: string;
    ltrBadge?: boolean;
  }> = [
    {
      key: 'taxonomy',
      label: t('fieldTaxonomy'),
      value: t(`taxonomies.${species.taxonomy}`),
    },
    {
      key: 'habitat',
      label: t('fieldHabitat'),
      value: `${t(`habitats.${species.habitat}`)} · ${t(`atmospheres.${species.atmosphere}`)}`,
      badge: `${species.gravityG} ${t('gravityUnit')}`,
      ltrBadge: true,
    },
    {
      key: 'morphology',
      label: t('fieldMorphology'),
      value: t(`morphologies.${species.morphology}`),
    },
    {
      key: 'sense',
      label: t('fieldSense'),
      value: t(`senses.${species.sense}`),
    },
    {
      key: 'lifespan',
      label: t('fieldLifespan'),
      value: t(`lifespans.${species.lifespan}`),
      badge: `${species.lifespanRange} ${t('yearsUnit')}`,
      ltrBadge: true,
    },
    {
      key: 'social',
      label: t('fieldSocial'),
      value: t(`socials.${species.social}`),
    },
    {
      key: 'taboo',
      label: t('fieldTaboo'),
      value: t(`taboos.${species.taboo}`),
    },
  ];

  return (
    <div className="space-y-5 min-w-0">
      {/* 控制栏：模式切换 + 题材筛选 */}
      <div className="card p-4 sm:p-5 bg-white space-y-4 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1.5">
              {t('modeLabel')}
            </span>
            <div className="inline-flex flex-wrap rounded-xl bg-neutral-100 p-1 gap-1 max-w-full">
              <button
                type="button"
                onClick={() => setMode('single')}
                aria-pressed={mode === 'single'}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors break-words ${
                  mode === 'single'
                    ? 'bg-white text-primary-700 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {t('modeSingle')}
              </button>
              <button
                type="button"
                onClick={() => setMode('ecosystem')}
                aria-pressed={mode === 'ecosystem'}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors break-words ${
                  mode === 'ecosystem'
                    ? 'bg-white text-primary-700 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {t('modeEcosystem')}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            {mode === 'single' && lockedCount > 0 && (
              <button
                type="button"
                onClick={unlockAll}
                className="px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 text-xs font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
              >
                {t('unlockAll')} ({t('lockedCount', { count: lockedCount })})
              </button>
            )}
            <button
              type="button"
              onClick={mode === 'single' ? handleGenerateSingle : handleGenerateEcosystem}
              className="btn-primary px-5 py-2.5 text-sm font-semibold rounded-xl shadow-sm"
            >
              {mode === 'single' ? t('generateSingle') : t('generateEcosystem')}
            </button>
          </div>
        </div>

        {/* 题材基调筛选 */}
        <div className="pt-3 border-t border-neutral-100 min-w-0">
          <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-2">
            {t('genreLabel')}
          </span>
          <div className="flex flex-wrap gap-2">
            {GENRE_OPTIONS.map((option) => {
              const active = genre === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => handleGenreChange(option)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium border transition-colors break-words ${
                    active
                      ? 'border-primary-600 bg-primary-600 text-white'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300 hover:bg-primary-50/40'
                  }`}
                >
                  {t(`genres.${option}`)}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 结果展示区 */}
      <div aria-live="polite" className="space-y-4 min-w-0">
        {mode === 'single' ? (
          <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
            {/* 头部：物种名 + 学术二名法 + 名称锁定 */}
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-neutral-100 min-w-0">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 dir="auto" className="text-2xl sm:text-3xl font-bold text-neutral-900 break-words">
                    {species.name}
                  </h2>
                  <span className="inline-flex items-center rounded-full bg-primary-50 border border-primary-200 px-2.5 py-0.5 text-xs font-medium text-primary-700">
                    {t(`genres.${species.genre}`)}
                  </span>
                </div>
                <p dir="ltr" className="text-sm italic font-mono text-neutral-500 break-words">
                  {species.scientificName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleLock('name')}
                aria-pressed={locked.name}
                aria-label={locked.name ? t('unlockField') : t('lockField')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                  locked.name
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
                }`}
              >
                <LockIcon locked={locked.name} />
                <span>{locked.name ? t('unlockField') : t('lockField')}</span>
              </button>
            </div>

            {/* 7 大结构化生态与文化字段（每个字段可独立锁定） */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
              {singleFields.map((item) => {
                const isLocked = locked[item.key];
                return (
                  <div
                    key={item.key}
                    className={`rounded-xl border p-3.5 min-w-0 transition-colors ${
                      isLocked
                        ? 'border-primary-300 bg-primary-50/40'
                        : 'border-neutral-200 bg-neutral-50/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5 min-w-0">
                      <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500 break-words">
                        {item.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleLock(item.key)}
                        aria-pressed={isLocked}
                        aria-label={`${item.label}: ${isLocked ? t('unlockField') : t('lockField')}`}
                        className={`p-1 rounded-md transition-colors ${
                          isLocked
                            ? 'text-primary-700 bg-primary-100/80'
                            : 'text-neutral-400 hover:text-neutral-700 hover:bg-neutral-200/60'
                        }`}
                      >
                        <LockIcon locked={isLocked} />
                      </button>
                    </div>
                    <p dir="auto" className="text-sm sm:text-base font-medium text-neutral-900 break-words">
                      {item.value}
                    </p>
                    {item.badge && (
                      <span
                        dir={item.ltrBadge ? 'ltr' : 'auto'}
                        className="mt-1.5 inline-block rounded-md bg-white border border-neutral-200 px-2 py-0.5 text-xs font-mono text-neutral-700 tabular-nums"
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* 演化适应逻辑说明 */}
            <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-1.5">
              <h3 dir="auto" className="text-sm font-semibold text-primary-950 break-words">
                {t('fieldAdaptation')}
              </h3>
              <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
                {t(`adaptations.${species.adaptationRule}`)}
              </p>
            </div>
          </div>
        ) : (
          /* 5 物种共生/竞争生态群落模式 */
          <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-neutral-100 min-w-0">
              <div className="min-w-0 space-y-1">
                <h2 dir="auto" className="text-xl sm:text-2xl font-bold text-neutral-900 break-words">
                  {t('ecosystemHeader')}
                </h2>
                <p dir="auto" className="text-sm text-neutral-600 break-words">
                  <span className="font-medium text-neutral-800">{t('sharedBiomeLabel')}:</span>{' '}
                  {t(`habitats.${ecosystem.sharedHabitat}`)} ·{' '}
                  {t(`atmospheres.${ecosystem.sharedAtmosphere}`)} ·{' '}
                  <span dir="ltr" className="font-mono tabular-nums">
                    {ecosystem.sharedGravityG} {t('gravityUnit')}
                  </span>
                </p>
              </div>
              <span className="inline-flex items-center rounded-full bg-primary-50 border border-primary-200 px-3 py-1 text-xs font-medium text-primary-700">
                {t(`genres.${ecosystem.genre}`)}
              </span>
            </div>

            {/* 5 个生态位物种卡片 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 min-w-0">
              {ecosystem.species.map((member) => (
                <article
                  key={member.id}
                  className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-4 space-y-2.5 min-w-0"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 min-w-0">
                    <div className="min-w-0">
                      <h3 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                        {member.name}
                      </h3>
                      <p dir="ltr" className="text-xs italic font-mono text-neutral-500 break-words">
                        {member.scientificName}
                      </p>
                    </div>
                    {member.role && (
                      <span className="inline-flex items-center rounded-lg bg-white border border-primary-200 px-2.5 py-0.5 text-xs font-semibold text-primary-700 break-words">
                        {t(`roles.${member.role}`)}
                      </span>
                    )}
                  </div>
                  <dl className="grid grid-cols-1 gap-1.5 text-xs sm:text-sm min-w-0">
                    <div className="flex flex-wrap gap-1 min-w-0">
                      <dt className="font-semibold text-neutral-600">{t('fieldTaxonomy')}:</dt>
                      <dd dir="auto" className="text-neutral-900 break-words">
                        {t(`taxonomies.${member.taxonomy}`)}
                      </dd>
                    </div>
                    <div className="flex flex-wrap gap-1 min-w-0">
                      <dt className="font-semibold text-neutral-600">{t('fieldMorphology')}:</dt>
                      <dd dir="auto" className="text-neutral-900 break-words">
                        {t(`morphologies.${member.morphology}`)}
                      </dd>
                    </div>
                    <div className="flex flex-wrap gap-1 min-w-0">
                      <dt className="font-semibold text-neutral-600">{t('fieldSense')}:</dt>
                      <dd dir="auto" className="text-neutral-900 break-words">
                        {t(`senses.${member.sense}`)}
                      </dd>
                    </div>
                    <div className="flex flex-wrap gap-1 min-w-0">
                      <dt className="font-semibold text-neutral-600">{t('fieldSocial')}:</dt>
                      <dd dir="auto" className="text-neutral-900 break-words">
                        {t(`socials.${member.social}`)}
                      </dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>

            {/* 食物链与生态互动关系标签 */}
            <div className="rounded-xl border border-primary-100 bg-primary-50/40 p-4 space-y-2.5 min-w-0">
              <h3 dir="auto" className="text-sm font-semibold text-primary-950 break-words">
                {t('foodWebTitle')}
              </h3>
              <ul className="space-y-2 min-w-0">
                {ecosystem.interactions.map((link, idx) => (
                  <li
                    key={`${link.fromId}-${link.toId}-${idx}`}
                    className="flex flex-wrap items-center gap-2 rounded-lg bg-white border border-primary-100 px-3 py-2 text-xs sm:text-sm min-w-0"
                  >
                    <span dir="auto" className="font-semibold text-neutral-900">
                      {link.fromName}
                    </span>
                    <span dir="ltr" className="text-neutral-400 font-mono">
                      →
                    </span>
                    <span dir="auto" className="font-semibold text-neutral-900">
                      {link.toName}
                    </span>
                    <span className="ms-auto inline-flex items-center rounded-md bg-primary-50 border border-primary-200 px-2 py-0.5 text-xs font-medium text-primary-700">
                      {t(`relations.${link.relation}`)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* 导出设定卡工具栏（Markdown / JSON） */}
        <div className="card p-4 bg-white flex flex-wrap items-center justify-between gap-3 min-w-0">
          <span dir="auto" className="text-sm font-semibold text-neutral-800 break-words">
            {t('exportTitle')}
          </span>
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="px-3 py-1.5 rounded-lg border border-neutral-200 bg-neutral-50 text-xs sm:text-sm font-medium text-neutral-800 hover:bg-neutral-100 transition-colors"
            >
              {copiedType === 'md' ? t('copied') : t('copyMarkdown')}
            </button>
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="px-3 py-1.5 rounded-lg border border-neutral-200 bg-white text-xs sm:text-sm font-medium text-neutral-800 hover:bg-neutral-50 transition-colors"
            >
              {t('downloadMarkdown')}
            </button>
            <button
              type="button"
              onClick={handleCopyJson}
              className="px-3 py-1.5 rounded-lg border border-neutral-200 bg-neutral-50 text-xs sm:text-sm font-medium text-neutral-800 hover:bg-neutral-100 transition-colors"
            >
              {copiedType === 'json' ? t('copied') : t('copyJson')}
            </button>
            <button
              type="button"
              onClick={handleDownloadJson}
              className="px-3 py-1.5 rounded-lg border border-neutral-200 bg-white text-xs sm:text-sm font-medium text-neutral-800 hover:bg-neutral-50 transition-colors"
            >
              {t('downloadJson')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
