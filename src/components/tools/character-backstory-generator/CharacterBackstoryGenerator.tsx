'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, downloadText } from '@/utils/download';
import {
  ARC_TONE_IDS,
  type ArcToneId,
  type BackstoryExportLabels,
  type BackstorySlotKey,
  type CharacterBackstorySheet,
  GENRE_IDS,
  type GenreId,
  INITIAL_SLOT_LOCKS,
  SLOT_ORDER,
  type SlotLockState,
  createInitialDeterministicSheet,
  formatBackstoryJson,
  formatBackstoryMarkdown,
  formatBackstoryTxt,
  generateCharacterBackstory,
  generateGenreName,
  rerollBackstorySlot,
  updateArcTone,
} from '@/utils/characterBackstoryEngine';

type DisplayView = 'cards' | 'dossier' | 'json';

const HISTORY_STORAGE_KEY = 'characterBackstoryGenerator.history.v1';
const MAX_HISTORY_ITEMS = 8;

function slugifyFilename(name: string): string {
  const cleaned = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned ? `character-backstory-${cleaned.slice(0, 32)}` : 'character-backstory-sheet';
}

export function CharacterBackstoryGenerator() {
  const t = useTranslations('tools.characterBackstoryGenerator.ui');

  const [genreSelection, setGenreSelection] = useState<GenreId | 'any'>('modern');
  const [arcToneId, setArcToneId] = useState<ArcToneId>('morallyGray');
  const [sheet, setSheet] = useState<CharacterBackstorySheet>(() =>
    createInitialDeterministicSheet()
  );
  const [locks, setLocks] = useState<SlotLockState>(INITIAL_SLOT_LOCKS);
  const [displayView, setDisplayView] = useState<DisplayView>('cards');
  const [history, setHistory] = useState<CharacterBackstorySheet[]>([]);
  const [copiedMode, setCopiedMode] = useState<'none' | 'text' | 'json'>('none');
  const [statusMessage, setStatusMessage] = useState<string>('');

  // Hydration-safe load of saved history from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(
            (item): item is CharacterBackstorySheet =>
              Boolean(item) &&
              typeof item === 'object' &&
              typeof (item as CharacterBackstorySheet).id === 'string' &&
              typeof (item as CharacterBackstorySheet).genreId === 'string' &&
              Boolean((item as CharacterBackstorySheet).slots?.origin?.text) &&
              Boolean((item as CharacterBackstorySheet).threeActArc?.actOneBaseline)
          );
          if (valid.length > 0) {
            setHistory(valid.slice(0, MAX_HISTORY_ITEMS));
          }
        }
      }
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const persistHistory = (nextHistory: CharacterBackstorySheet[]) => {
    setHistory(nextHistory);
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(nextHistory));
    } catch {
      // Ignore quota errors
    }
  };

  const pushToHistory = (entry: CharacterBackstorySheet) => {
    const deduped = history.filter((item) => item.id !== entry.id);
    persistHistory([entry, ...deduped].slice(0, MAX_HISTORY_ITEMS));
  };

  const lockedCount = useMemo(
    () => SLOT_ORDER.reduce((sum, key) => sum + (locks[key] ? 1 : 0), 0),
    [locks]
  );

  const slotTitles = useMemo<Record<BackstorySlotKey, string>>(
    () => ({
      origin: t('slotOrigin'),
      turningPoint: t('slotTurningPoint'),
      motivation: t('slotMotivation'),
      hiddenSecret: t('slotHiddenSecret'),
      keyBond: t('slotKeyBond'),
      characterFlaw: t('slotCharacterFlaw'),
    }),
    [t]
  );

  const exportLabels = useMemo<BackstoryExportLabels>(
    () => ({
      genreLabel: t('metaGenre'),
      arcToneLabel: t('metaArcTone'),
      slotTitles,
      arcTitle: t('arcHeading'),
      actOneLabel: t('actOneLabel'),
      actTwoLabel: t('actTwoLabel'),
      actThreeLabel: t('actThreeLabel'),
      footerNote: t('exportFooter'),
    }),
    [slotTitles, t]
  );

  const resolvedMeta = useMemo(
    () => ({
      genre: t(`genres.${sheet.genreId}`),
      arcTone: t(`arcTones.${sheet.arcToneId}`),
    }),
    [sheet.arcToneId, sheet.genreId, t]
  );

  const jsonPreview = useMemo(
    () => formatBackstoryJson(sheet, resolvedMeta, t('unnamedCharacter')),
    [resolvedMeta, sheet, t]
  );

  const handleSelectGenre = (nextGenre: GenreId | 'any') => {
    setGenreSelection(nextGenre);
    if (nextGenre !== 'any' && nextGenre !== sheet.genreId) {
      setLocks(INITIAL_SLOT_LOCKS);
      const next = generateCharacterBackstory(
        {
          genreSelection: nextGenre,
          arcToneId,
          customName: '',
          keepName: false,
        },
        sheet,
        INITIAL_SLOT_LOCKS
      );
      setSheet(next);
      pushToHistory(next);
      setStatusMessage(
        t('statusGenerated', {
          name: next.characterName,
          genre: t(`genres.${next.genreId}`),
        })
      );
    }
  };

  const handleSelectArcTone = (nextTone: ArcToneId) => {
    setArcToneId(nextTone);
    setSheet((prev) => updateArcTone(prev, nextTone));
  };

  const handleGenerate = (resetAllLocks = false) => {
    const activeLocks = resetAllLocks ? INITIAL_SLOT_LOCKS : locks;
    if (resetAllLocks) {
      setLocks(INITIAL_SLOT_LOCKS);
    }
    const next = generateCharacterBackstory(
      {
        genreSelection,
        arcToneId,
        customName: sheet.characterName,
        keepName: !resetAllLocks && lockedCount > 0,
      },
      sheet,
      activeLocks
    );
    setSheet(next);
    pushToHistory(next);
    setStatusMessage(
      t('statusGenerated', {
        name: next.characterName,
        genre: t(`genres.${next.genreId}`),
      })
    );
  };

  const handleRerollName = () => {
    const nextName = generateGenreName(sheet.genreId, sheet.characterName);
    setSheet((prev) => ({ ...prev, characterName: nextName }));
  };

  const handleToggleLock = (slotKey: BackstorySlotKey) => {
    setLocks((prev) => ({ ...prev, [slotKey]: !prev[slotKey] }));
  };

  const handleRerollSlot = (slotKey: BackstorySlotKey) => {
    if (locks[slotKey]) {
      setLocks((prev) => ({ ...prev, [slotKey]: false }));
    }
    const updated = rerollBackstorySlot(sheet, slotKey);
    setSheet(updated);
    setStatusMessage(t('statusSlotRerolled', { slot: slotTitles[slotKey] }));
  };

  const handleCopyText = async () => {
    const content =
      displayView === 'json'
        ? jsonPreview
        : formatBackstoryMarkdown(sheet, exportLabels, resolvedMeta, t('unnamedCharacter'));
    const ok = await copyText(content);
    if (ok) {
      setCopiedMode(displayView === 'json' ? 'json' : 'text');
      window.setTimeout(() => setCopiedMode('none'), 2000);
    }
  };

  const handleExportMd = () => {
    downloadText(
      `${slugifyFilename(sheet.characterName)}.md`,
      formatBackstoryMarkdown(sheet, exportLabels, resolvedMeta, t('unnamedCharacter')),
      'text/markdown'
    );
  };

  const handleExportJson = () => {
    downloadText(
      `${slugifyFilename(sheet.characterName)}.json`,
      jsonPreview,
      'application/json'
    );
  };

  const handleExportTxt = () => {
    downloadText(
      `${slugifyFilename(sheet.characterName)}.txt`,
      formatBackstoryTxt(sheet, exportLabels, resolvedMeta, t('unnamedCharacter')),
      'text/plain'
    );
  };

  const handleRestoreHistory = (entry: CharacterBackstorySheet) => {
    setSheet(entry);
    setGenreSelection(entry.genreId);
    setArcToneId(entry.arcToneId);
    setLocks(INITIAL_SLOT_LOCKS);
    setStatusMessage(
      t('statusRestored', {
        name: entry.characterName,
      })
    );
  };

  const handleClearHistory = () => {
    persistHistory([]);
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* 1. Controls Card */}
      <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-5">
        {/* Character Name & Genre Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
          <div className="min-w-0 space-y-1.5">
            <label
              htmlFor="cb-character-name"
              dir="auto"
              className="block text-sm font-medium text-neutral-700 break-words"
            >
              {t('characterNameLabel')}
            </label>
            <div className="flex items-center gap-2 min-w-0">
              <input
                id="cb-character-name"
                type="text"
                dir="auto"
                value={sheet.characterName}
                onChange={(e) =>
                  setSheet((prev) => ({ ...prev, characterName: e.target.value }))
                }
                placeholder={t('characterNamePlaceholder')}
                maxLength={60}
                className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
              <button
                type="button"
                onClick={handleRerollName}
                className="shrink-0 rounded-lg border border-neutral-300 bg-neutral-50 px-3 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
              >
                {t('rerollNameButton')}
              </button>
            </div>
          </div>

          <div className="min-w-0 space-y-1.5">
            <label
              htmlFor="cb-genre-select"
              dir="auto"
              className="block text-sm font-medium text-neutral-700 break-words"
            >
              {t('genreLabel')}
            </label>
            <select
              id="cb-genre-select"
              value={genreSelection}
              onChange={(e) => handleSelectGenre(e.target.value as GenreId | 'any')}
              className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            >
              <option value="any">{t('anyGenreOption')}</option>
              {GENRE_IDS.map((genre) => (
                <option key={genre} value={genre}>
                  {t(`genres.${genre}`)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick 6-Genre Pill Switcher */}
        <div className="space-y-2 min-w-0">
          <span dir="auto" className="block text-xs font-medium text-neutral-500 break-words">
            {t('quickGenresLabel')}
          </span>
          <div className="flex flex-wrap gap-2 min-w-0">
            {GENRE_IDS.map((genre) => {
              const active = sheet.genreId === genre && genreSelection !== 'any';
              return (
                <button
                  key={genre}
                  type="button"
                  onClick={() => handleSelectGenre(genre)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors break-words ${
                    active
                      ? 'border-primary-600 bg-primary-50 text-primary-800'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  {t(`genres.${genre}`)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Three-Act Arc Tension Selector */}
        <div className="space-y-2 min-w-0">
          <span dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
            {t('arcToneLabel')}
          </span>
          <div
            className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 min-w-0"
            role="radiogroup"
            aria-label={t('arcToneLabel')}
          >
            {ARC_TONE_IDS.map((tone) => {
              const active = arcToneId === tone;
              return (
                <button
                  key={tone}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => handleSelectArcTone(tone)}
                  className={`min-w-0 rounded-xl border px-3 py-2.5 text-start transition-colors ${
                    active
                      ? 'border-primary-600 bg-primary-50/80 text-primary-900 ring-1 ring-primary-600/20'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
                  }`}
                >
                  <div dir="auto" className="text-sm font-semibold break-words">
                    {t(`arcTones.${tone}`)}
                  </div>
                  <div dir="auto" className="mt-0.5 text-xs text-neutral-600 break-words">
                    {t(`arcToneHints.${tone}`)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Row */}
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
              onClick={() => setLocks(INITIAL_SLOT_LOCKS)}
              className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 hover:bg-amber-100 transition-colors"
            >
              {t('unlockAllButton', { count: lockedCount })}
            </button>
          )}
        </div>
      </div>

      {/* 2. Output Card */}
      <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-5" aria-live="polite">
        {statusMessage && (
          <p className="sr-only" role="status">
            {statusMessage}
          </p>
        )}

        {/* Header + Export Actions */}
        <div className="flex flex-col gap-4 border-b border-neutral-100 pb-4 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 min-w-0">
            <div className="min-w-0 space-y-2">
              <h2
                dir="auto"
                className="text-xl sm:text-2xl font-bold text-neutral-900 break-words"
              >
                {sheet.characterName.trim() || t('unnamedCharacter')}
              </h2>
              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                <span className="inline-flex items-center rounded-full bg-primary-50 border border-primary-200 px-2.5 py-0.5 text-xs font-semibold text-primary-800">
                  {resolvedMeta.genre}
                </span>
                <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                  {resolvedMeta.arcTone}
                </span>
                <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                  {t('constraintVerifiedBadge', { filtered: sheet.excludedConflictsAvoided })}
                </span>
              </div>
            </div>

            {/* Export Toolbar */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyText}
                className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
              >
                {copiedMode !== 'none' ? t('copied') : t('copyButton')}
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
                onClick={handleExportJson}
                className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
              >
                {t('exportJsonButton')}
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

          {/* Display View Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <div
              className="inline-flex flex-wrap rounded-lg border border-neutral-200 bg-neutral-50 p-0.5 max-w-full"
              role="tablist"
              aria-label={t('viewModeLabel')}
            >
              <button
                type="button"
                role="tab"
                aria-selected={displayView === 'cards'}
                onClick={() => setDisplayView('cards')}
                className={`rounded-md px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                  displayView === 'cards'
                    ? 'bg-white text-primary-700 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {t('viewCards')}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={displayView === 'dossier'}
                onClick={() => setDisplayView('dossier')}
                className={`rounded-md px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                  displayView === 'dossier'
                    ? 'bg-white text-primary-700 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {t('viewDossier')}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={displayView === 'json'}
                onClick={() => setDisplayView('json')}
                className={`rounded-md px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                  displayView === 'json'
                    ? 'bg-white text-primary-700 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {t('viewJson')}
              </button>
            </div>
            <span dir="auto" className="text-xs text-neutral-500 break-words">
              {t('lockTip')}
            </span>
          </div>
        </div>

        {/* Main Content Area by View */}
        {displayView === 'cards' && (
          <div className="space-y-5 min-w-0">
            {/* 6 Lockable Narrative Slots */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
              {SLOT_ORDER.map((slotKey, idx) => {
                const slot = sheet.slots[slotKey];
                const isLocked = locks[slotKey];
                return (
                  <article
                    key={slotKey}
                    className={`rounded-xl border p-4 min-w-0 space-y-2.5 transition-colors ${
                      isLocked
                        ? 'border-amber-300 bg-amber-50/40'
                        : 'border-neutral-200 bg-neutral-50/50'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          dir="ltr"
                          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-800 tabular-nums"
                        >
                          {idx + 1}
                        </span>
                        <h3
                          dir="auto"
                          className="text-sm font-bold text-neutral-900 break-words"
                        >
                          {slotTitles[slotKey]}
                        </h3>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleLock(slotKey)}
                          aria-pressed={isLocked}
                          className={`rounded-md border px-2 py-1 text-xs font-medium transition-colors ${
                            isLocked
                              ? 'border-amber-400 bg-amber-100 text-amber-900'
                              : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100'
                          }`}
                        >
                          {isLocked ? t('lockedLabel') : t('lockLabel')}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRerollSlot(slotKey)}
                          className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
                        >
                          {t('rerollSlotButton')}
                        </button>
                      </div>
                    </div>

                    <div
                      dir="auto"
                      className="text-xs font-semibold uppercase tracking-wide text-primary-700 break-words"
                    >
                      {slot.label}
                    </div>
                    <p
                      dir="auto"
                      className="text-sm leading-relaxed text-neutral-700 break-words"
                    >
                      {slot.text}
                    </p>
                  </article>
                );
              })}
            </div>

            {/* Three-Act Character Arc Summary */}
            <div className="rounded-xl border border-primary-200 bg-primary-50/40 p-4 sm:p-5 min-w-0 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <h3
                  dir="auto"
                  className="text-base font-bold text-primary-950 break-words"
                >
                  {t('arcHeading')}
                </h3>
                <span className="rounded-full bg-white border border-primary-200 px-2.5 py-0.5 text-xs font-medium text-primary-800">
                  {resolvedMeta.arcTone}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 min-w-0">
                <div className="rounded-lg border border-primary-100 bg-white p-3 min-w-0 space-y-1">
                  <div
                    dir="auto"
                    className="text-xs font-semibold text-primary-700 break-words"
                  >
                    {t('actOneLabel')}
                  </div>
                  <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
                    {sheet.threeActArc.actOneBaseline}
                  </p>
                </div>
                <div className="rounded-lg border border-primary-100 bg-white p-3 min-w-0 space-y-1">
                  <div
                    dir="auto"
                    className="text-xs font-semibold text-primary-700 break-words"
                  >
                    {t('actTwoLabel')}
                  </div>
                  <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
                    {sheet.threeActArc.actTwoCatalyst}
                  </p>
                </div>
                <div className="rounded-lg border border-primary-100 bg-white p-3 min-w-0 space-y-1">
                  <div
                    dir="auto"
                    className="text-xs font-semibold text-primary-700 break-words"
                  >
                    {t('actThreeLabel')}
                  </div>
                  <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
                    {sheet.threeActArc.actThreeTension}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {displayView === 'dossier' && (
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-4 sm:p-5 min-w-0 space-y-4">
            <p dir="auto" className="text-sm sm:text-base leading-relaxed text-neutral-800 break-words">
              {sheet.slots.origin.text} {sheet.slots.turningPoint.text}
            </p>
            <p dir="auto" className="text-sm sm:text-base leading-relaxed text-neutral-800 break-words">
              {sheet.slots.motivation.text} {sheet.slots.hiddenSecret.text}
            </p>
            <p dir="auto" className="text-sm sm:text-base leading-relaxed text-neutral-800 break-words">
              {sheet.slots.keyBond.text} {sheet.slots.characterFlaw.text}
            </p>
            <div className="border-t border-neutral-200 pt-3 space-y-1.5 min-w-0">
              <div dir="auto" className="text-xs font-bold uppercase tracking-wide text-primary-700">
                {t('arcHeading')}
              </div>
              <p dir="auto" className="text-sm text-neutral-700 break-words">
                <strong className="text-neutral-900">{t('actOneLabel')}:</strong>{' '}
                {sheet.threeActArc.actOneBaseline}
              </p>
              <p dir="auto" className="text-sm text-neutral-700 break-words">
                <strong className="text-neutral-900">{t('actTwoLabel')}:</strong>{' '}
                {sheet.threeActArc.actTwoCatalyst}
              </p>
              <p dir="auto" className="text-sm text-neutral-700 break-words">
                <strong className="text-neutral-900">{t('actThreeLabel')}:</strong>{' '}
                {sheet.threeActArc.actThreeTension}
              </p>
            </div>
          </div>
        )}

        {displayView === 'json' && (
          <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-neutral-900 p-4 min-w-0">
            <pre
              dir="ltr"
              className="text-xs leading-relaxed font-mono text-neutral-100 whitespace-pre-wrap break-words"
            >
              {jsonPreview}
            </pre>
          </div>
        )}
      </div>

      {/* 3. Recent Local History Card */}
      <div className="card p-4 sm:p-5 bg-white min-w-0 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
            {t('historyTitle')}
          </h3>
          {history.length > 0 && (
            <button
              type="button"
              onClick={handleClearHistory}
              className="text-xs font-medium text-neutral-500 hover:text-neutral-800 transition-colors"
            >
              {t('clearHistoryButton')}
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <p dir="auto" className="text-xs text-neutral-500 break-words">
            {t('historyEmpty')}
          </p>
        ) : (
          <div className="flex flex-wrap gap-2 min-w-0">
            {history.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => handleRestoreHistory(entry)}
                className="max-w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-start text-xs hover:border-primary-300 hover:bg-primary-50/50 transition-colors"
              >
                <span dir="auto" className="font-semibold text-neutral-900 break-words">
                  {entry.characterName}
                </span>
                <span className="mx-1.5 text-neutral-400">·</span>
                <span dir="auto" className="text-neutral-600 break-words">
                  {t(`genres.${entry.genreId}`)}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
