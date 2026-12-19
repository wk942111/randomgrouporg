'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, downloadText } from '@/utils/download';
import {
  type BackstoryCard,
  type BackstorySectionKey,
  type ClassId,
  type ExportLabels,
  INITIAL_LOCKS,
  type LockState,
  NARRATIVE_TONES,
  type RaceId,
  SRD_CLASSES,
  SRD_RACES,
  type ToneId,
  createInitialDeterministicBackstory,
  formatBackstoryMarkdown,
  formatBackstoryTxt,
  generateBackstory,
  generateRandomName,
  rerollSingleSection,
} from './dndBackstoryData';

type ViewMode = 'structured' | 'biography';

const HISTORY_STORAGE_KEY = 'dndBackstoryGenerator.history.v1';
const MAX_HISTORY_ITEMS = 8;

const SECTION_ORDER: readonly BackstorySectionKey[] = [
  'origin',
  'mentorOrRival',
  'incitingEvent',
  'ideal',
  'bondAndFlaw',
  'dmHooks',
];

function slugifyFilename(name: string): string {
  const cleaned = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned ? `dnd-backstory-${cleaned.slice(0, 32)}` : 'dnd-backstory-sheet';
}

export function DndBackstoryGenerator() {
  const t = useTranslations('tools.dndBackstoryGenerator.ui');

  const [classSelection, setClassSelection] = useState<ClassId | 'any'>('any');
  const [raceSelection, setRaceSelection] = useState<RaceId | 'any'>('any');
  const [toneId, setToneId] = useState<ToneId>('heroic');
  const [card, setCard] = useState<BackstoryCard>(() => createInitialDeterministicBackstory());
  const [locks, setLocks] = useState<LockState>(INITIAL_LOCKS);
  const [viewMode, setViewMode] = useState<ViewMode>('structured');
  const [history, setHistory] = useState<BackstoryCard[]>([]);
  const [copiedType, setCopiedType] = useState<'none' | 'card'>('none');
  const [statusMessage, setStatusMessage] = useState<string>('');

  // Load saved history from localStorage on client mount (hydration-safe)
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(
            (item): item is BackstoryCard =>
              Boolean(item) &&
              typeof item === 'object' &&
              typeof (item as BackstoryCard).id === 'string' &&
              typeof (item as BackstoryCard).origin === 'string' &&
              Array.isArray((item as BackstoryCard).dmHooks)
          );
          if (valid.length > 0) {
            setHistory(valid.slice(0, MAX_HISTORY_ITEMS));
          }
        }
      }
    } catch {
      // Ignore storage access errors in private browsing modes
    }
  }, []);

  const persistHistory = (nextHistory: BackstoryCard[]) => {
    setHistory(nextHistory);
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(nextHistory));
    } catch {
      // Ignore storage quota errors
    }
  };

  const pushToHistory = (entry: BackstoryCard) => {
    const deduped = history.filter((item) => item.id !== entry.id);
    persistHistory([entry, ...deduped].slice(0, MAX_HISTORY_ITEMS));
  };

  const lockedCount = useMemo(
    () => SECTION_ORDER.reduce((acc, key) => acc + (locks[key] ? 1 : 0), 0),
    [locks]
  );

  const exportLabels: ExportLabels = useMemo(
    () => ({
      raceLabel: t('metaRace'),
      classLabel: t('metaClass'),
      backgroundLabel: t('metaBackground'),
      alignmentLabel: t('metaAlignment'),
      toneLabel: t('metaTone'),
      originTitle: t('sectionOrigin'),
      mentorOrRivalTitle: t('sectionMentorOrRival'),
      incitingEventTitle: t('sectionIncitingEvent'),
      idealTitle: t('sectionIdeal'),
      bondAndFlawTitle: t('sectionBondAndFlaw'),
      bondPrefix: t('bondLabel'),
      flawPrefix: t('flawLabel'),
      dmHooksTitle: t('sectionDmHooks'),
      hookPrefix: t('hookLabel'),
      footerNote: t('exportFooter'),
    }),
    [t]
  );

  const resolvedMeta = useMemo(
    () => ({
      race: t(`races.${card.raceId}`),
      cls: t(`classes.${card.classId}`),
      background: t(`backgrounds.${card.backgroundId}`),
      alignment: t(`alignments.${card.alignmentId}`),
      tone: t(`tones.${card.toneId}`),
    }),
    [card, t]
  );

  const handleGenerate = (resetAllLocks = false) => {
    const activeLocks = resetAllLocks ? INITIAL_LOCKS : locks;
    if (resetAllLocks) {
      setLocks(INITIAL_LOCKS);
    }
    const next = generateBackstory(
      {
        classSelection,
        raceSelection,
        toneId,
        customName: card.characterName,
        keepName: !resetAllLocks && lockedCount > 0,
      },
      card,
      activeLocks
    );
    setCard(next);
    pushToHistory(next);
    setStatusMessage(
      t('statusGenerated', {
        name: next.characterName,
        race: t(`races.${next.raceId}`),
        cls: t(`classes.${next.classId}`),
      })
    );
  };

  const handleRerollName = () => {
    const nextName = generateRandomName(card.raceId);
    setCard((prev) => ({ ...prev, characterName: nextName }));
  };

  const handleToggleLock = (section: BackstorySectionKey) => {
    setLocks((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const handleRerollSection = (section: BackstorySectionKey) => {
    if (locks[section]) {
      setLocks((prev) => ({ ...prev, [section]: false }));
    }
    const updated = rerollSingleSection(card, section);
    setCard(updated);
    setStatusMessage(t('statusSectionRerolled'));
  };

  const handleCopy = async () => {
    const text = formatBackstoryTxt(card, exportLabels, resolvedMeta, t('unnamedAdventurer'));
    const ok = await copyText(text);
    if (ok) {
      setCopiedType('card');
      window.setTimeout(() => setCopiedType('none'), 2000);
    }
  };

  const handleExportMd = () => {
    downloadText(
      `${slugifyFilename(card.characterName)}.md`,
      formatBackstoryMarkdown(card, exportLabels, resolvedMeta, t('unnamedAdventurer')),
      'text/markdown'
    );
  };

  const handleExportTxt = () => {
    downloadText(
      `${slugifyFilename(card.characterName)}.txt`,
      formatBackstoryTxt(card, exportLabels, resolvedMeta, t('unnamedAdventurer')),
      'text/plain'
    );
  };

  const handleRestoreHistory = (entry: BackstoryCard) => {
    setCard(entry);
    setToneId(entry.toneId);
    setLocks(INITIAL_LOCKS);
    setStatusMessage(
      t('statusRestored', {
        name: entry.characterName,
      })
    );
  };

  const handleClearHistory = () => {
    persistHistory([]);
  };

  const getSectionTitle = (key: BackstorySectionKey): string => {
    switch (key) {
      case 'origin':
        return t('sectionOrigin');
      case 'mentorOrRival':
        return t('sectionMentorOrRival');
      case 'incitingEvent':
        return t('sectionIncitingEvent');
      case 'ideal':
        return t('sectionIdeal');
      case 'bondAndFlaw':
        return t('sectionBondAndFlaw');
      case 'dmHooks':
        return t('sectionDmHooks');
    }
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* 1. Controls Card */}
      <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 min-w-0">
          {/* Character Name */}
          <div className="min-w-0 space-y-1.5">
            <label
              htmlFor="dnd-bs-name"
              dir="auto"
              className="block text-sm font-medium text-neutral-700 break-words"
            >
              {t('characterNameLabel')}
            </label>
            <div className="flex items-center gap-2 min-w-0">
              <input
                id="dnd-bs-name"
                type="text"
                dir="auto"
                value={card.characterName}
                onChange={(e) =>
                  setCard((prev) => ({ ...prev, characterName: e.target.value }))
                }
                placeholder={t('characterNamePlaceholder')}
                maxLength={60}
                className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
              <button
                type="button"
                onClick={handleRerollName}
                className="shrink-0 rounded-lg border border-neutral-300 bg-neutral-50 px-3 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
                title={t('rerollNameButton')}
              >
                {t('rerollNameButton')}
              </button>
            </div>
          </div>

          {/* Class Selector */}
          <div className="min-w-0 space-y-1.5">
            <label
              htmlFor="dnd-bs-class"
              dir="auto"
              className="block text-sm font-medium text-neutral-700 break-words"
            >
              {t('classLabel')}
            </label>
            <select
              id="dnd-bs-class"
              value={classSelection}
              onChange={(e) => setClassSelection(e.target.value as ClassId | 'any')}
              className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            >
              <option value="any">{t('anyClassOption')}</option>
              {SRD_CLASSES.map((cls) => (
                <option key={cls} value={cls}>
                  {t(`classes.${cls}`)}
                </option>
              ))}
            </select>
          </div>

          {/* Race Selector */}
          <div className="min-w-0 space-y-1.5 sm:col-span-2 lg:col-span-1">
            <label
              htmlFor="dnd-bs-race"
              dir="auto"
              className="block text-sm font-medium text-neutral-700 break-words"
            >
              {t('raceLabel')}
            </label>
            <select
              id="dnd-bs-race"
              value={raceSelection}
              onChange={(e) => setRaceSelection(e.target.value as RaceId | 'any')}
              className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            >
              <option value="any">{t('anyRaceOption')}</option>
              {SRD_RACES.map((race) => (
                <option key={race} value={race}>
                  {t(`races.${race}`)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Narrative Tone Selector */}
        <div className="space-y-2 min-w-0">
          <span dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
            {t('toneLabel')}
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 min-w-0" role="radiogroup" aria-label={t('toneLabel')}>
            {NARRATIVE_TONES.map((tone) => {
              const active = toneId === tone;
              return (
                <button
                  key={tone}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setToneId(tone)}
                  className={`min-w-0 rounded-xl border px-3 py-2.5 text-start transition-colors ${
                    active
                      ? 'border-primary-600 bg-primary-50/80 text-primary-900 ring-1 ring-primary-600/20'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
                  }`}
                >
                  <div dir="auto" className="text-sm font-semibold break-words">
                    {t(`tones.${tone}`)}
                  </div>
                  <div dir="auto" className="mt-0.5 text-xs text-neutral-600 break-words">
                    {t(`toneHints.${tone}`)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary Action Row */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1 min-w-0">
          <button
            type="button"
            onClick={() => handleGenerate(false)}
            className="btn btn-primary text-sm py-2.5 px-5"
          >
            {lockedCount > 0
              ? t('recombineButton', { locked: lockedCount })
              : t('generateButton')}
          </button>
          <button
            type="button"
            onClick={() => handleGenerate(true)}
            className="rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
          >
            {t('freshCharacterButton')}
          </button>
          {lockedCount > 0 && (
            <button
              type="button"
              onClick={() => setLocks(INITIAL_LOCKS)}
              className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 hover:bg-amber-100 transition-colors"
            >
              {t('unlockAllButton', { count: lockedCount })}
            </button>
          )}
        </div>
      </div>

      {/* 2. Result Output Card */}
      <div
        className="card p-4 sm:p-6 bg-white min-w-0 space-y-5"
        aria-live="polite"
      >
        {statusMessage && (
          <p className="sr-only" role="status">
            {statusMessage}
          </p>
        )}

        {/* Character Summary Header + Export Toolbar */}
        <div className="flex flex-col gap-4 border-b border-neutral-100 pb-4 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 min-w-0">
            <div className="min-w-0 space-y-2">
              <h2
                dir="auto"
                className="text-xl sm:text-2xl font-bold text-neutral-900 break-words"
              >
                {card.characterName.trim() || t('unnamedAdventurer')}
              </h2>
              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                <span className="inline-flex items-center rounded-full bg-primary-50 border border-primary-200 px-2.5 py-0.5 text-xs font-semibold text-primary-800">
                  {resolvedMeta.race}
                </span>
                <span className="inline-flex items-center rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-xs font-semibold text-indigo-800">
                  {resolvedMeta.cls}
                </span>
                <span className="inline-flex items-center rounded-full bg-neutral-100 border border-neutral-200 px-2.5 py-0.5 text-xs font-medium text-neutral-700">
                  {resolvedMeta.background}
                </span>
                <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                  {resolvedMeta.alignment}
                </span>
                <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                  {resolvedMeta.tone}
                </span>
              </div>
            </div>

            {/* Export Buttons */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopy}
                className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
              >
                {copiedType === 'card' ? t('copied') : t('copyButton')}
              </button>
              <button
                type="button"
                onClick={handleExportMd}
                className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
              >
                {t('exportMdButton')}
              </button>
              <button
                type="button"
                onClick={handleExportTxt}
                className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
              >
                {t('exportTxtButton')}
              </button>
            </div>
          </div>

          {/* View Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <div
              className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5"
              role="tablist"
              aria-label={t('viewModeLabel')}
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'structured'}
                onClick={() => setViewMode('structured')}
                className={`rounded-md px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                  viewMode === 'structured'
                    ? 'bg-white text-primary-700 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {t('viewStructured')}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'biography'}
                onClick={() => setViewMode('biography')}
                className={`rounded-md px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                  viewMode === 'biography'
                    ? 'bg-white text-primary-700 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {t('viewBiography')}
              </button>
            </div>
            <span dir="auto" className="text-xs text-neutral-500 break-words">
              {t('lockTip')}
            </span>
          </div>
        </div>

        {/* 6-Part Structured View */}
        {viewMode === 'structured' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
            {SECTION_ORDER.map((sectionKey, index) => {
              const isLocked = locks[sectionKey];
              const isHooks = sectionKey === 'dmHooks';
              return (
                <article
                  key={sectionKey}
                  className={`rounded-xl border p-4 min-w-0 space-y-2.5 transition-colors ${
                    isHooks ? 'md:col-span-2' : ''
                  } ${
                    isLocked
                      ? 'border-amber-300 bg-amber-50/40'
                      : 'border-neutral-200 bg-neutral-50/50'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        dir="ltr"
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-600 text-xs font-bold text-white tabular-nums"
                      >
                        {index + 1}
                      </span>
                      <h3
                        dir="auto"
                        className="text-sm sm:text-base font-semibold text-neutral-900 break-words"
                      >
                        {getSectionTitle(sectionKey)}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-pressed={isLocked}
                        onClick={() => handleToggleLock(sectionKey)}
                        className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                          isLocked
                            ? 'border-amber-400 bg-amber-100 text-amber-900'
                            : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100'
                        }`}
                      >
                        {isLocked ? t('lockedLabel') : t('lockLabel')}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRerollSection(sectionKey)}
                        className="rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
                      >
                        {t('rerollSectionButton')}
                      </button>
                    </div>
                  </div>

                  {sectionKey === 'origin' && (
                    <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
                      {card.origin}
                    </p>
                  )}

                  {sectionKey === 'mentorOrRival' && (
                    <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
                      {card.mentorOrRival}
                    </p>
                  )}

                  {sectionKey === 'incitingEvent' && (
                    <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
                      {card.incitingEvent}
                    </p>
                  )}

                  {sectionKey === 'ideal' && (
                    <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
                      {card.ideal}
                    </p>
                  )}

                  {sectionKey === 'bondAndFlaw' && (
                    <div className="space-y-2 text-sm leading-relaxed text-neutral-700 min-w-0">
                      <p dir="auto" className="break-words">
                        <span className="font-semibold text-neutral-900">{t('bondLabel')}: </span>
                        {card.bondAndFlaw.bond}
                      </p>
                      <p dir="auto" className="break-words">
                        <span className="font-semibold text-neutral-900">{t('flawLabel')}: </span>
                        {card.bondAndFlaw.flaw}
                      </p>
                    </div>
                  )}

                  {sectionKey === 'dmHooks' && (
                    <ol className="space-y-2 text-sm leading-relaxed text-neutral-700 min-w-0">
                      {card.dmHooks.map((hook, hookIdx) => (
                        <li
                          key={hookIdx}
                          className="rounded-lg border border-primary-100 bg-white p-3 min-w-0"
                        >
                          <span className="font-semibold text-primary-800">
                            {t('hookLabel')}{' '}
                            <span dir="ltr" className="tabular-nums">
                              {hookIdx + 1}
                            </span>
                            :{' '}
                          </span>
                          <span dir="auto" className="break-words">
                            {hook}
                          </span>
                        </li>
                      ))}
                    </ol>
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          /* Cohesive Biography View */
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-4 sm:p-6 space-y-4 min-w-0">
            <p dir="auto" className="text-sm sm:text-base leading-relaxed text-neutral-800 break-words">
              <strong className="text-neutral-950">
                {card.characterName.trim() || t('unnamedAdventurer')}
              </strong>{' '}
              — {resolvedMeta.race} {resolvedMeta.cls} ({resolvedMeta.background}, {resolvedMeta.alignment}).{' '}
              {card.origin}
            </p>
            <p dir="auto" className="text-sm sm:text-base leading-relaxed text-neutral-800 break-words">
              {card.mentorOrRival} {card.incitingEvent}
            </p>
            <p dir="auto" className="text-sm sm:text-base leading-relaxed text-neutral-800 break-words">
              <span className="font-semibold text-neutral-900">{t('sectionIdeal')}: </span>
              {card.ideal}
            </p>
            <p dir="auto" className="text-sm sm:text-base leading-relaxed text-neutral-800 break-words">
              <span className="font-semibold text-neutral-900">{t('bondLabel')}: </span>
              {card.bondAndFlaw.bond}{' '}
              <span className="font-semibold text-neutral-900">{t('flawLabel')}: </span>
              {card.bondAndFlaw.flaw}
            </p>
            <div className="rounded-lg border border-primary-100 bg-white p-3.5 space-y-1.5 min-w-0">
              <h3 dir="auto" className="text-sm font-semibold text-primary-900 break-words">
                {t('sectionDmHooks')}
              </h3>
              <ul className="list-disc ps-5 space-y-1 text-sm text-neutral-700">
                <li dir="auto" className="break-words">
                  {card.dmHooks[0]}
                </li>
                <li dir="auto" className="break-words">
                  {card.dmHooks[1]}
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* 3. Recent History */}
      <div className="card p-4 sm:p-5 bg-white min-w-0 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <h3 dir="auto" className="text-sm sm:text-base font-semibold text-neutral-900 break-words">
            {t('historyTitle')}{' '}
            <span dir="ltr" className="text-xs font-normal text-neutral-500 tabular-nums">
              ({history.length}/{MAX_HISTORY_ITEMS})
            </span>
          </h3>
          {history.length > 0 && (
            <button
              type="button"
              onClick={handleClearHistory}
              className="text-xs font-medium text-neutral-500 hover:text-neutral-800 underline"
            >
              {t('clearHistoryButton')}
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
            {t('historyEmpty')}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 min-w-0">
            {history.map((item) => {
              const isCurrent = item.id === card.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleRestoreHistory(item)}
                  className={`min-w-0 rounded-lg border p-2.5 text-start transition-colors ${
                    isCurrent
                      ? 'border-primary-400 bg-primary-50/70'
                      : 'border-neutral-200 bg-neutral-50/60 hover:bg-neutral-100'
                  }`}
                >
                  <div dir="auto" className="text-sm font-semibold text-neutral-900 truncate">
                    {item.characterName}
                  </div>
                  <div dir="auto" className="mt-0.5 text-xs text-neutral-600 truncate">
                    {t(`races.${item.raceId}`)} · {t(`classes.${item.classId}`)}
                  </div>
                  <div dir="auto" className="mt-0.5 text-[11px] text-neutral-500 truncate">
                    {t(`tones.${item.toneId}`)} · {t(`alignments.${item.alignmentId}`)}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
