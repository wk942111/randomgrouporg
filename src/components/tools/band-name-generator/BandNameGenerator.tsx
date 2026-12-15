'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '@/components/tools/shared/OptionToggle';
import { NumberStepper } from '@/components/tools/shared/NumberStepper';
import { ResultToolbar } from '@/components/tools/shared/ResultToolbar';
import { copyText, csvCell } from '@/utils/download';
import {
  CONCRETE_GENRES,
  generateBandNames,
  type BandGenre,
  type BandMood,
  type BandNameResult,
  type ConcreteBandGenre,
  type NameStructure,
  type SoundPreference,
} from '@/utils/bandName';

interface SavedBandName {
  name: string;
  genre: ConcreteBandGenre;
  structure: Exclude<NameStructure, 'any'>;
  debutAlbum: string;
  soundTag: 'alliteration' | 'rhyme' | null;
}

const STORAGE_KEY = 'bandNameGenerator.favorites';
const MAX_FAVORITES = 50;
const ALL_GENRE_OPTIONS: readonly BandGenre[] = ['any', ...CONCRETE_GENRES];

function isConcreteGenre(value: unknown): value is ConcreteBandGenre {
  return typeof value === 'string' && (CONCRETE_GENRES as readonly string[]).includes(value);
}

function isStructure(value: unknown): value is Exclude<NameStructure, 'any'> {
  return value === 'single' || value === 'two' || value === 'thePlural' || value === 'phrase';
}

function loadSavedBandNames(): SavedBandName[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const out: SavedBandName[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const rec = item as Record<string, unknown>;
      if (typeof rec.name !== 'string' || !rec.name.trim()) continue;
      const key = rec.name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        name: rec.name.trim(),
        genre: isConcreteGenre(rec.genre) ? rec.genre : 'indie',
        structure: isStructure(rec.structure) ? rec.structure : 'two',
        debutAlbum: typeof rec.debutAlbum === 'string' ? rec.debutAlbum : '',
        soundTag: rec.soundTag === 'alliteration' || rec.soundTag === 'rhyme' ? rec.soundTag : null,
      });
      if (out.length >= MAX_FAVORITES) break;
    }
    return out;
  } catch {
    return [];
  }
}

function persistSavedBandNames(items: SavedBandName[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, MAX_FAVORITES)));
  } catch {
    // Ignore private-mode or quota errors
  }
}

export function BandNameGenerator() {
  const t = useTranslations('tools.bandNameGenerator.ui');

  const [genre, setGenre] = useState<BandGenre>('any');
  const [structure, setStructure] = useState<NameStructure>('any');
  const [sound, setSound] = useState<SoundPreference>('any');
  const [mood, setMood] = useState<BandMood>('any');
  const [seedKeyword, setSeedKeyword] = useState('');
  const [count, setCount] = useState(10);

  const [results, setResults] = useState<BandNameResult[]>([]);
  const [favorites, setFavorites] = useState<SavedBandName[]>([]);
  const [activeTab, setActiveTab] = useState<'results' | 'shortlist'>('results');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const runGeneration = useCallback(
    (opts?: {
      nextGenre?: BandGenre;
      nextStructure?: NameStructure;
      nextSound?: SoundPreference;
      nextMood?: BandMood;
      nextSeed?: string;
      nextCount?: number;
    }) => {
      const next = generateBandNames({
        genre: opts?.nextGenre ?? genre,
        structure: opts?.nextStructure ?? structure,
        sound: opts?.nextSound ?? sound,
        mood: opts?.nextMood ?? mood,
        seedKeyword: opts?.nextSeed ?? seedKeyword,
        count: opts?.nextCount ?? count,
      });
      setResults(next);
      setActiveTab('results');
    },
    [genre, structure, sound, mood, seedKeyword, count]
  );

  useEffect(() => {
    setFavorites(loadSavedBandNames());
    setResults(
      generateBandNames({
        genre: 'any',
        structure: 'any',
        sound: 'any',
        mood: 'any',
        seedKeyword: '',
        count: 10,
      })
    );
  }, []);

  const favoriteNameSet = useMemo(
    () => new Set(favorites.map((item) => item.name.toLowerCase())),
    [favorites]
  );

  const toggleFavorite = (item: SavedBandName) => {
    setFavorites((prev) => {
      const key = item.name.toLowerCase();
      const exists = prev.some((entry) => entry.name.toLowerCase() === key);
      const next = exists
        ? prev.filter((entry) => entry.name.toLowerCase() !== key)
        : [item, ...prev].slice(0, MAX_FAVORITES);
      persistSavedBandNames(next);
      return next;
    });
  };

  const clearFavorites = () => {
    setFavorites([]);
    persistSavedBandNames([]);
  };

  const handleReset = () => {
    setGenre('any');
    setStructure('any');
    setSound('any');
    setMood('any');
    setSeedKeyword('');
    setCount(10);
    runGeneration({
      nextGenre: 'any',
      nextStructure: 'any',
      nextSound: 'any',
      nextMood: 'any',
      nextSeed: '',
      nextCount: 10,
    });
  };

  const handleCopySingle = async (name: string) => {
    const ok = await copyText(name);
    if (ok) {
      setCopiedKey(name);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === name ? null : current));
      }, 1500);
    }
  };

  const activeItems: SavedBandName[] = activeTab === 'shortlist' ? favorites : results;

  const getExportText = () =>
    activeItems
      .map(
        (item, index) =>
          `${index + 1}. ${item.name} [${t(`genres.${item.genre}`)}] — ${t('debutAlbumPrefix')}: ${item.debutAlbum}`
      )
      .join('\n');

  const getExportCsv = () => {
    const header = [
      csvCell(t('csvRank')),
      csvCell(t('csvBandName')),
      csvCell(t('csvGenre')),
      csvCell(t('csvStructure')),
      csvCell(t('csvDebutAlbum')),
    ].join(',');
    const rows = activeItems.map((item, index) =>
      [
        String(index + 1),
        csvCell(item.name),
        csvCell(t(`genres.${item.genre}`)),
        csvCell(t(`structures.${item.structure}`)),
        csvCell(item.debutAlbum),
      ].join(',')
    );
    return [header, ...rows].join('\n');
  };

  const structureOptions: Array<{ value: NameStructure; label: string }> = [
    { value: 'any', label: t('structures.any') },
    { value: 'single', label: t('structures.single') },
    { value: 'two', label: t('structures.two') },
    { value: 'thePlural', label: t('structures.thePlural') },
    { value: 'phrase', label: t('structures.phrase') },
  ];

  const soundOptions: Array<{ value: SoundPreference; label: string }> = [
    { value: 'any', label: t('sounds.any') },
    { value: 'alliteration', label: t('sounds.alliteration') },
    { value: 'rhyme', label: t('sounds.rhyme') },
  ];

  const moodOptions: Array<{ value: BandMood; label: string }> = [
    { value: 'any', label: t('moods.any') },
    { value: 'dark', label: t('moods.dark') },
    { value: 'energetic', label: t('moods.energetic') },
    { value: 'dreamy', label: t('moods.dreamy') },
    { value: 'retro', label: t('moods.retro') },
  ];

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 min-w-0">
        {/* Left Controls */}
        <div className="lg:w-2/5 min-w-0 space-y-5">
          {/* Music Genre */}
          <fieldset className="min-w-0 space-y-2">
            <legend dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
              {t('genreLabel')}
            </legend>
            <div className="flex flex-wrap gap-1.5 min-w-0">
              {ALL_GENRE_OPTIONS.map((g) => {
                const isActive = genre === g;
                return (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setGenre(g)}
                    className={`max-w-full break-words rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm transition-colors ${
                      isActive
                        ? 'border-primary-500 bg-primary-50 text-primary-700 font-medium shadow-sm'
                        : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:text-neutral-900'
                    }`}
                  >
                    {t(`genres.${g}`)}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Word Count / Structure */}
          <OptionToggle
            label={t('structureLabel')}
            value={structure}
            options={structureOptions}
            onChange={setStructure}
          />

          {/* Phonetic Style */}
          <OptionToggle
            label={t('soundLabel')}
            value={sound}
            options={soundOptions}
            onChange={setSound}
          />

          {/* Mood / Atmosphere */}
          <OptionToggle
            label={t('moodLabel')}
            value={mood}
            options={moodOptions}
            onChange={setMood}
          />

          {/* Custom Theme / Seed Word */}
          <div className="min-w-0 space-y-1.5">
            <label
              htmlFor="band-seed-keyword"
              dir="auto"
              className="block text-sm font-medium text-neutral-700 break-words"
            >
              {t('seedLabel')}
            </label>
            <div className="flex items-center gap-2 min-w-0">
              <input
                id="band-seed-keyword"
                type="text"
                dir="auto"
                maxLength={28}
                value={seedKeyword}
                onChange={(event) => setSeedKeyword(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    runGeneration();
                  }
                }}
                placeholder={t('seedPlaceholder')}
                className="input-field min-w-0 flex-1 text-sm"
              />
              {seedKeyword.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() => setSeedKeyword('')}
                  className="shrink-0 rounded-lg border border-neutral-200 px-2.5 py-2 text-xs text-neutral-600 hover:bg-neutral-50"
                >
                  {t('clearSeedButton')}
                </button>
              )}
            </div>
            <p dir="auto" className="text-xs text-neutral-500 break-words">
              {t('seedHint')}
            </p>
          </div>

          {/* Batch Size */}
          <NumberStepper
            label={t('countLabel')}
            value={count}
            onChange={setCount}
            min={1}
            max={24}
            hint={t('countHint')}
          />

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => runGeneration()}
              className="btn btn-primary flex-1 min-w-[160px] max-w-full break-words"
            >
              {t('generateButton')}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="btn btn-secondary max-w-full break-words"
            >
              {t('resetButton')}
            </button>
          </div>
        </div>

        {/* Right Results & Shortlist */}
        <div className="lg:w-3/5 min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3 min-w-0">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
                {activeTab === 'results' ? t('resultsHeading') : t('shortlistHeading')}
              </h2>
              <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5 text-xs">
                <button
                  type="button"
                  aria-pressed={activeTab === 'results'}
                  onClick={() => setActiveTab('results')}
                  className={`rounded-md px-2.5 py-1 transition-colors ${
                    activeTab === 'results'
                      ? 'bg-white text-primary-700 font-medium shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {t('tabResults', { count: results.length })}
                </button>
                <button
                  type="button"
                  aria-pressed={activeTab === 'shortlist'}
                  onClick={() => setActiveTab('shortlist')}
                  className={`rounded-md px-2.5 py-1 transition-colors ${
                    activeTab === 'shortlist'
                      ? 'bg-white text-primary-700 font-medium shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {t('tabShortlist', { count: favorites.length })}
                </button>
              </div>
            </div>

            {activeItems.length > 0 && (
              <ResultToolbar
                getText={getExportText}
                getCsv={getExportCsv}
                fileName={activeTab === 'shortlist' ? 'band_name_shortlist' : 'band_names'}
                labels={{
                  copy: t('copyAll'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          {activeTab === 'shortlist' && favorites.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs text-neutral-600">
              <span dir="auto" className="break-words">
                {t('shortlistSummary', { count: favorites.length, max: MAX_FAVORITES })}
              </span>
              <button
                type="button"
                onClick={clearFavorites}
                className="font-medium text-neutral-700 underline hover:text-neutral-900"
              >
                {t('clearShortlistButton')}
              </button>
            </div>
          )}

          <div aria-live="polite" className="min-w-0">
            {activeItems.length === 0 ? (
              <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50/70 p-6 text-center text-sm text-neutral-500">
                <p dir="auto" className="break-words">
                  {activeTab === 'shortlist' ? t('shortlistEmpty') : t('emptyState')}
                </p>
              </div>
            ) : (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
                {activeItems.map((item) => {
                  const isSaved = favoriteNameSet.has(item.name.toLowerCase());
                  const isItemCopied = copiedKey === item.name;
                  return (
                    <li
                      key={`${activeTab}-${item.name}`}
                      className="rounded-xl border border-neutral-200 bg-neutral-50/50 p-3.5 hover:border-primary-200 hover:bg-white transition-colors min-w-0 flex flex-col justify-between gap-2.5"
                    >
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex items-start justify-between gap-2 min-w-0">
                          <p
                            dir="auto"
                            className="text-base font-semibold text-neutral-900 leading-snug break-words min-w-0"
                          >
                            {item.name}
                          </p>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleCopySingle(item.name)}
                              aria-label={t('copySingleAria', { name: item.name })}
                              className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs text-neutral-600 hover:border-primary-300 hover:text-primary-700 transition-colors"
                            >
                              {isItemCopied ? t('copied') : t('copySingle')}
                            </button>
                            <button
                              type="button"
                              aria-pressed={isSaved}
                              aria-label={
                                isSaved
                                  ? t('removeFavoriteAria', { name: item.name })
                                  : t('addFavoriteAria', { name: item.name })
                              }
                              onClick={() => toggleFavorite(item)}
                              className={`rounded-md border px-2 py-1 text-xs font-medium transition-colors ${
                                isSaved
                                  ? 'border-primary-300 bg-primary-50 text-primary-700'
                                  : 'border-neutral-200 bg-white text-neutral-600 hover:border-primary-300 hover:text-primary-700'
                              }`}
                            >
                              {isSaved ? t('savedLabel') : t('saveLabel')}
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                          <span className="inline-flex items-center rounded-md bg-primary-50 px-2 py-0.5 text-xs font-medium text-primary-700 break-words">
                            {t(`genres.${item.genre}`)}
                          </span>
                          <span className="inline-flex items-center rounded-md bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600 break-words">
                            {t(`structures.${item.structure}`)}
                          </span>
                          {item.soundTag && (
                            <span className="inline-flex items-center rounded-md bg-amber-50 border border-amber-200/80 px-2 py-0.5 text-xs text-amber-800 break-words">
                              {t(`sounds.${item.soundTag}`)}
                            </span>
                          )}
                        </div>
                      </div>

                      {item.debutAlbum && (
                        <p
                          dir="auto"
                          className="border-t border-neutral-200/70 pt-2 text-xs text-neutral-600 break-words"
                        >
                          <span className="font-medium text-neutral-700">
                            {t('debutAlbumPrefix')}:{' '}
                          </span>
                          <span dir="ltr" className="italic text-neutral-700">
                            {item.debutAlbum}
                          </span>
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
