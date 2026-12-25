'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, downloadText } from '@/utils/download';
import {
  ALL_TEMPLATES,
  ARCHETYPES,
  ARCHETYPE_ORDER,
  CONCEPT_GROUPS,
  DEFAULT_SEED,
  formatLexiconCsv,
  formatLexiconMarkdown,
  generateLanguage,
  generateRandomSeed,
  translatePhrase,
  type ArchetypeId,
  type ConceptGroup,
  type SyllableTemplate,
} from './conlangEngine';

const DEFAULT_PHRASE = 'The ancient king protects the sacred forest under the moon.';

const SAMPLE_PHRASES = [
  'The ancient king protects the sacred forest under the moon.',
  'Fire and shadow awaken beneath the stone temple.',
  'Friend, speak the truth and carry the bright sword across the river.',
] as const;

export function FantasyLanguageGenerator() {
  const t = useTranslations('tools.fantasyLanguageGenerator.ui');

  const [archetype, setArchetype] = useState<ArchetypeId>('melodic');
  const [seed, setSeed] = useState<string>(DEFAULT_SEED);
  const [showCustom, setShowCustom] = useState<boolean>(false);
  const [customEnabled, setCustomEnabled] = useState<boolean>(false);
  const [customConsonants, setCustomConsonants] = useState<string>(
    ARCHETYPES.melodic.consonants.join(', ')
  );
  const [customVowels, setCustomVowels] = useState<string>(
    ARCHETYPES.melodic.vowels.join(', ')
  );
  const [activeTemplates, setActiveTemplates] = useState<SyllableTemplate[]>([
    'CV',
    'CVC',
    'V',
  ]);

  const [phraseInput, setPhraseInput] = useState<string>(DEFAULT_PHRASE);
  const [selectedGroup, setSelectedGroup] = useState<'all' | ConceptGroup>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleSelectArchetype = (next: ArchetypeId) => {
    setArchetype(next);
    const profile = ARCHETYPES[next];
    if (!customEnabled) {
      setCustomConsonants(profile.consonants.join(', '));
      setCustomVowels(profile.vowels.join(', '));
      setActiveTemplates(Array.from(new Set(profile.templates)));
    }
  };

  const handleRandomizeSeed = () => {
    setSeed(generateRandomSeed());
  };

  const handleResetArchetypeDefaults = () => {
    const profile = ARCHETYPES[archetype];
    setCustomEnabled(false);
    setCustomConsonants(profile.consonants.join(', '));
    setCustomVowels(profile.vowels.join(', '));
    setActiveTemplates(Array.from(new Set(profile.templates)));
  };

  const toggleTemplate = (tpl: SyllableTemplate) => {
    setCustomEnabled(true);
    setActiveTemplates((prev) => {
      if (prev.includes(tpl)) {
        return prev.length > 1 ? prev.filter((item) => item !== tpl) : prev;
      }
      return [...prev, tpl];
    });
  };

  const config = useMemo(
    () => ({
      archetype,
      seed,
      customEnabled,
      customConsonants,
      customVowels,
      activeTemplates,
    }),
    [archetype, seed, customEnabled, customConsonants, customVowels, activeTemplates]
  );

  const language = useMemo(() => generateLanguage(config), [config]);

  const translation = useMemo(
    () => translatePhrase(phraseInput, config, language),
    [phraseInput, config, language]
  );

  const filteredLexicon = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return language.lexicon.filter((entry) => {
      if (selectedGroup !== 'all' && entry.group !== selectedGroup) {
        return false;
      }
      if (!q) return true;
      const localizedConcept = t(`concepts.${entry.id}`).toLowerCase();
      return (
        entry.english.includes(q) ||
        entry.word.toLowerCase().includes(q) ||
        localizedConcept.includes(q)
      );
    });
  }, [language.lexicon, selectedGroup, searchQuery, t]);

  const groupNames = useMemo<Record<ConceptGroup, string>>(
    () => ({
      nature: t('groups.nature'),
      places: t('groups.places'),
      people: t('groups.people'),
      items: t('groups.items'),
      magic: t('groups.magic'),
      actions: t('groups.actions'),
    }),
    [t]
  );

  const triggerCopy = async (key: string, text: string) => {
    const ok = await copyText(text);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 1800);
    }
  };

  const buildMarkdownContent = () =>
    formatLexiconMarkdown(
      language,
      t(`archetypes.${language.archetype}.name`),
      phraseInput,
      translation,
      {
        seed: t('seedLabel'),
        archetype: t('archetypeLabel'),
        wordOrder: t('wordOrderLabel'),
        article: t('articleLabel'),
        plural: t('pluralLabel'),
        consonants: t('consonantsLabel'),
        vowels: t('vowelsLabel'),
        templates: t('templatesLabel'),
        phraseHeading: t('translatorHeading'),
        lexiconHeading: t('lexiconHeading'),
        colGroup: t('colGroup'),
        colEnglish: t('colConcept'),
        colConlang: t('colConlang'),
        colSyllables: t('colSyllables'),
        colPronunciation: t('colPronunciation'),
        groupNames,
      }
    );

  const handleExportMarkdown = () => {
    const safeName = language.autonym.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'conlang';
    downloadText(`${safeName}-${language.seed.toLowerCase()}.md`, buildMarkdownContent(), 'text/markdown');
  };

  const handleExportCsv = () => {
    const safeName = language.autonym.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'conlang';
    const csv = formatLexiconCsv(
      language,
      {
        group: t('colGroup'),
        english: t('colConcept'),
        conlang: t('colConlang'),
        syllables: t('colSyllables'),
        pronunciation: t('colPronunciation'),
      },
      groupNames
    );
    downloadText(`${safeName}-${language.seed.toLowerCase()}.csv`, csv, 'text/csv');
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* 1. 音系原型与种子控制面板 */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <h2 dir="auto" className="text-lg font-bold text-neutral-900 break-words">
              {t('setupHeading')}
            </h2>
            <p dir="auto" className="mt-1 text-sm text-neutral-600 break-words">
              {t('setupHint')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleRandomizeSeed}
              className="btn btn-primary px-4 py-2 text-sm"
            >
              {t('randomizeSeedButton')}
            </button>
          </div>
        </div>

        {/* 6 大原创音系原型卡片 */}
        <div className="space-y-2 min-w-0">
          <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
            {t('archetypeLabel')}
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 min-w-0">
            {ARCHETYPE_ORDER.map((id) => {
              const profile = ARCHETYPES[id];
              const isSelected = archetype === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectArchetype(id)}
                  aria-pressed={isSelected}
                  className={`rounded-xl border p-3 text-start transition-all min-w-0 ${
                    isSelected
                      ? 'border-primary-600 bg-primary-50/70 ring-1 ring-primary-500/40'
                      : 'border-neutral-200 bg-white hover:border-primary-300 hover:bg-neutral-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <span dir="auto" className="font-semibold text-sm text-neutral-900 break-words">
                      {t(`archetypes.${id}.name`)}
                    </span>
                    <code
                      dir="ltr"
                      className="shrink-0 rounded bg-neutral-100 px-1.5 py-0.5 text-[11px] font-mono text-neutral-700"
                    >
                      {profile.wordOrder}
                    </code>
                  </div>
                  <p dir="auto" className="mt-1 text-xs text-neutral-600 break-words">
                    {t(`archetypes.${id}.tagline`)}
                  </p>
                  <div dir="ltr" className="mt-2 flex flex-wrap gap-1.5 text-[11px] text-neutral-500 font-mono">
                    <span className="rounded bg-white/80 border border-neutral-200 px-1.5 py-0.5">
                      {profile.templateDisplay}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 种子输入 + 自定义音系展开 */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-neutral-100 min-w-0">
          <div className="md:col-span-7 min-w-0">
            <label
              htmlFor="conlang-seed-input"
              dir="auto"
              className="block text-xs font-semibold text-neutral-700 mb-1.5"
            >
              {t('seedLabel')}
            </label>
            <div className="flex flex-wrap sm:flex-nowrap gap-2 min-w-0">
              <input
                id="conlang-seed-input"
                type="text"
                dir="ltr"
                value={seed}
                onChange={(e) => setSeed(e.target.value)}
                placeholder={DEFAULT_SEED}
                maxLength={40}
                className="flex-1 min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-mono text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
              <button
                type="button"
                onClick={() => setSeed(DEFAULT_SEED)}
                className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50 shrink-0"
              >
                {t('resetSeedButton')}
              </button>
            </div>
            <p dir="auto" className="mt-1 text-xs text-neutral-500 break-words">
              {t('seedHint')}
            </p>
          </div>

          <div className="md:col-span-5 flex items-end justify-start md:justify-end min-w-0">
            <button
              type="button"
              onClick={() => setShowCustom((prev) => !prev)}
              aria-expanded={showCustom}
              className="w-full md:w-auto rounded-lg border border-primary-200 bg-primary-50/60 px-3.5 py-2 text-xs sm:text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors"
            >
              {showCustom ? t('hideCustomPhonology') : t('showCustomPhonology')}
            </button>
          </div>
        </div>

        {/* 可折叠自定义音系抽屉 */}
        {showCustom && (
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-4 space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <span dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                {t('customPanelTitle')}
              </span>
              <button
                type="button"
                onClick={handleResetArchetypeDefaults}
                className="text-xs font-medium text-primary-700 hover:underline"
              >
                {t('resetPhonologyButton')}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 min-w-0">
              <div className="min-w-0">
                <label
                  htmlFor="custom-consonants"
                  dir="auto"
                  className="block text-xs font-semibold text-neutral-700 mb-1"
                >
                  {t('consonantsLabel')}
                </label>
                <input
                  id="custom-consonants"
                  type="text"
                  dir="ltr"
                  value={customConsonants}
                  onChange={(e) => {
                    setCustomEnabled(true);
                    setCustomConsonants(e.target.value);
                  }}
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-mono text-neutral-900 focus:border-primary-500 focus:outline-none"
                />
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="custom-vowels"
                  dir="auto"
                  className="block text-xs font-semibold text-neutral-700 mb-1"
                >
                  {t('vowelsLabel')}
                </label>
                <input
                  id="custom-vowels"
                  type="text"
                  dir="ltr"
                  value={customVowels}
                  onChange={(e) => {
                    setCustomEnabled(true);
                    setCustomVowels(e.target.value);
                  }}
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-mono text-neutral-900 focus:border-primary-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5 min-w-0">
              <span dir="auto" className="block text-xs font-semibold text-neutral-700">
                {t('templatesLabel')}
              </span>
              <div className="flex flex-wrap gap-2">
                {ALL_TEMPLATES.map((tpl) => {
                  const active = activeTemplates.includes(tpl);
                  return (
                    <button
                      key={tpl}
                      type="button"
                      dir="ltr"
                      onClick={() => toggleTemplate(tpl)}
                      aria-pressed={active}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-mono font-semibold transition-colors ${
                        active
                          ? 'border-primary-600 bg-primary-600 text-white'
                          : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      {tpl}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. 语言身份档案摘要 + 导出工具栏 */}
      <div className="card p-4 sm:p-6 bg-white space-y-4 min-w-0">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 min-w-0">
          <div className="min-w-0">
            <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-primary-700">
              {t('generatedLanguageLabel')}
            </span>
            <h2
              aria-live="polite"
              className="mt-1 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-2xl sm:text-3xl font-bold text-neutral-900 break-words"
            >
              <span dir="ltr">{language.autonym}</span>
              <span dir="ltr" className="text-sm sm:text-base font-mono font-normal text-neutral-500">
                {language.autonymPronunciation}
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => triggerCopy('markdown', buildMarkdownContent())}
              className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-800 hover:bg-neutral-50"
            >
              {copiedKey === 'markdown' ? t('copied') : t('copyDictionaryButton')}
            </button>
            <button
              type="button"
              onClick={handleExportMarkdown}
              className="rounded-lg border border-primary-200 bg-primary-50 px-3 py-1.5 text-xs sm:text-sm font-medium text-primary-700 hover:bg-primary-100"
            >
              {t('exportMarkdownButton')}
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="rounded-lg border border-primary-200 bg-primary-50 px-3 py-1.5 text-xs sm:text-sm font-medium text-primary-700 hover:bg-primary-100"
            >
              {t('exportCsvButton')}
            </button>
          </div>
        </div>

        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-neutral-100 min-w-0">
          <div className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-2.5 min-w-0">
            <dt dir="auto" className="text-[11px] font-medium text-neutral-500 break-words">
              {t('wordOrderLabel')}
            </dt>
            <dd dir="ltr" className="mt-0.5 text-sm font-bold font-mono text-neutral-900">
              {language.wordOrder}
            </dd>
          </div>
          <div className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-2.5 min-w-0">
            <dt dir="auto" className="text-[11px] font-medium text-neutral-500 break-words">
              {t('articleLabel')}
            </dt>
            <dd dir="ltr" className="mt-0.5 text-sm font-bold font-mono text-neutral-900 break-all">
              {language.definiteArticle} / {language.indefiniteArticle}
            </dd>
          </div>
          <div className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-2.5 min-w-0">
            <dt dir="auto" className="text-[11px] font-medium text-neutral-500 break-words">
              {t('pluralLabel')}
            </dt>
            <dd dir="ltr" className="mt-0.5 text-sm font-bold font-mono text-neutral-900">
              {language.pluralSuffix}
            </dd>
          </div>
          <div className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-2.5 min-w-0">
            <dt dir="auto" className="text-[11px] font-medium text-neutral-500 break-words">
              {t('phonemeCountLabel')}
            </dt>
            <dd dir="ltr" className="mt-0.5 text-sm font-bold font-mono text-neutral-900 tabular-nums">
              {language.consonants.length}C · {language.vowels.length}V
            </dd>
          </div>
        </dl>
      </div>

      {/* 3. 实时短语/句子转写器 */}
      <div className="card p-4 sm:p-6 bg-white space-y-4 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 min-w-0">
          <div className="min-w-0">
            <h2 dir="auto" className="text-lg font-bold text-neutral-900 break-words">
              {t('translatorHeading')}
            </h2>
            <p dir="auto" className="mt-0.5 text-xs sm:text-sm text-neutral-600 break-words">
              {t('translatorHint')}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 shrink-0">
            {SAMPLE_PHRASES.map((sample, idx) => (
              <button
                key={sample}
                type="button"
                onClick={() => setPhraseInput(sample)}
                className="rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
              >
                {t(`samplePhrase${idx + 1}`)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 min-w-0">
          <div className="space-y-1.5 min-w-0">
            <label
              htmlFor="conlang-phrase-input"
              dir="auto"
              className="block text-xs font-semibold text-neutral-700"
            >
              {t('phraseInputLabel')}
            </label>
            <textarea
              id="conlang-phrase-input"
              rows={3}
              dir="ltr"
              value={phraseInput}
              onChange={(e) => setPhraseInput(e.target.value)}
              placeholder={t('phrasePlaceholder')}
              className="w-full rounded-xl border border-neutral-300 bg-white p-3 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            />
          </div>

          <div
            aria-live="polite"
            className="rounded-xl border border-primary-200 bg-primary-50/40 p-3.5 space-y-2.5 min-w-0"
          >
            <div className="flex items-center justify-between gap-2 min-w-0">
              <span dir="auto" className="text-xs font-semibold text-primary-800 break-words">
                {t('phraseOutputLabel')}
              </span>
              <button
                type="button"
                disabled={!translation.conlangLine}
                onClick={() => triggerCopy('phrase', translation.conlangLine)}
                className="rounded-md border border-primary-200 bg-white px-2.5 py-1 text-xs font-medium text-primary-700 hover:bg-primary-50 disabled:opacity-50"
              >
                {copiedKey === 'phrase' ? t('copied') : t('copyButton')}
              </button>
            </div>

            {translation.conlangLine ? (
              <div className="space-y-2 min-w-0">
                <p dir="ltr" className="text-base sm:text-lg font-semibold text-neutral-900 break-words">
                  {translation.conlangLine}
                </p>
                <p dir="ltr" className="text-xs font-mono text-neutral-600 break-words">
                  {translation.pronunciationLine}
                </p>
                {language.wordOrder !== 'SVO' && translation.reorderedLine && (
                  <div className="pt-2 border-t border-primary-200/70 min-w-0">
                    <span dir="auto" className="block text-[11px] font-medium text-primary-800">
                      {t('grammarOrderPreview', { order: language.wordOrder })}
                    </span>
                    <p dir="ltr" className="mt-0.5 text-xs font-mono text-neutral-800 break-words">
                      {translation.reorderedLine}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <p dir="auto" className="text-sm text-neutral-500">
                {t('phraseEmptyState')}
              </p>
            )}
          </div>
        </div>

        {/* 逐词自洽对照映射 */}
        {translation.tokens.length > 0 && (
          <div className="space-y-1.5 min-w-0">
            <span dir="auto" className="block text-xs font-semibold text-neutral-600">
              {t('glossBreakdownLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5 min-w-0">
              {translation.tokens.map((tok, idx) => (
                <span
                  key={`${tok.normalized}-${idx}`}
                  dir="ltr"
                  className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-mono ${
                    tok.fromLexicon
                      ? 'border-primary-200 bg-primary-50/70 text-primary-900'
                      : 'border-neutral-200 bg-neutral-50 text-neutral-700'
                  }`}
                >
                  <span className="text-neutral-500">{tok.source}</span>
                  <span className="text-neutral-400">→</span>
                  <span className="font-semibold">{tok.conlang}</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 4. 48 词核心 Swadesh 基础词典 */}
      <div className="card p-4 sm:p-6 bg-white space-y-4 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <h2 dir="auto" className="text-lg font-bold text-neutral-900 break-words">
              {t('lexiconHeading')}
            </h2>
            <p dir="auto" className="mt-0.5 text-xs sm:text-sm text-neutral-600 break-words">
              {t('lexiconCountSummary', {
                shown: filteredLexicon.length,
                total: language.lexicon.length,
              })}
            </p>
          </div>

          <div className="w-full sm:w-56 min-w-0">
            <input
              type="search"
              dir="auto"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('searchLexiconPlaceholder')}
              aria-label={t('searchLexiconPlaceholder')}
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none"
            />
          </div>
        </div>

        {/* 语义分组筛选按钮 */}
        <div className="flex flex-wrap gap-1.5 min-w-0">
          <button
            type="button"
            onClick={() => setSelectedGroup('all')}
            aria-pressed={selectedGroup === 'all'}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
              selectedGroup === 'all'
                ? 'border-primary-600 bg-primary-600 text-white'
                : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
            }`}
          >
            {t('groupAll', { count: language.lexicon.length })}
          </button>
          {CONCEPT_GROUPS.map((group) => {
            const active = selectedGroup === group;
            return (
              <button
                key={group}
                type="button"
                onClick={() => setSelectedGroup(group)}
                aria-pressed={active}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border-primary-600 bg-primary-600 text-white'
                    : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                {groupNames[group]}
              </button>
            );
          })}
        </div>

        {/* 响应式词典表格（320px/RTL 安全） */}
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                  {t('colConcept')}
                </th>
                <th scope="col" className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                  {t('colConlang')}
                </th>
                <th scope="col" className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                  {t('colSyllables')}
                </th>
                <th scope="col" className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                  {t('colPronunciation')}
                </th>
                <th scope="col" className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                  {t('colGroup')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filteredLexicon.map((entry) => {
                const isCopied = copiedKey === `word-${entry.id}`;
                return (
                  <tr key={entry.id} className="hover:bg-neutral-50/70">
                    <td dir="auto" className="px-2.5 sm:px-3 py-2 text-start font-medium text-neutral-900 whitespace-nowrap">
                      <span>{t(`concepts.${entry.id}`)}</span>
                      {t(`concepts.${entry.id}`).toLowerCase() !== entry.english && (
                        <span dir="ltr" className="ms-1.5 text-xs text-neutral-400">
                          ({entry.english})
                        </span>
                      )}
                    </td>
                    <td className="px-2.5 sm:px-3 py-2 text-start whitespace-nowrap">
                      <button
                        type="button"
                        dir="ltr"
                        onClick={() => triggerCopy(`word-${entry.id}`, entry.word)}
                        title={t('copyWordTooltip')}
                        className="font-semibold text-primary-700 hover:underline font-mono"
                      >
                        {entry.word}
                      </button>
                      {isCopied && (
                        <span dir="auto" className="ms-1.5 text-[11px] text-emerald-700 font-medium">
                          {t('copied')}
                        </span>
                      )}
                    </td>
                    <td dir="ltr" className="px-2.5 sm:px-3 py-2 text-start font-mono text-xs text-neutral-600 whitespace-nowrap">
                      {entry.syllables}
                    </td>
                    <td dir="ltr" className="px-2.5 sm:px-3 py-2 text-start font-mono text-xs text-neutral-600 whitespace-nowrap">
                      {entry.pronunciation}
                    </td>
                    <td dir="auto" className="px-2.5 sm:px-3 py-2 text-start text-xs text-neutral-500 whitespace-nowrap">
                      {groupNames[entry.group]}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
