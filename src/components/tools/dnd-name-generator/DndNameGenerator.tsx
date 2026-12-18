'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { ResultToolbar } from '../shared/ResultToolbar';
import { copyText, csvCell } from '@/utils/download';
import {
  DND_RACE_IDS,
  generateDndNames,
  type DndGender,
  type DndGeneratedName,
  type DndNameStructure,
  type DndRaceOption,
  type DndSyllableLength,
} from '@/utils/dndNameEngine';

const FAVORITES_STORAGE_KEY = 'dndNameGenerator.favorites.v1';

const GENDERS: readonly DndGender[] = ['masculine', 'feminine', 'neutral'];
const STRUCTURES: readonly DndNameStructure[] = ['given', 'givenClan', 'givenTitle'];
const LENGTHS: readonly DndSyllableLength[] = ['short', 'medium', 'long'];
const QUICK_COUNTS = [1, 5, 10, 20] as const;

export function DndNameGenerator() {
  const t = useTranslations('tools.dndNameGenerator.ui');

  const [race, setRace] = useState<DndRaceOption>('elf');
  const [gender, setGender] = useState<DndGender>('neutral');
  const [structure, setStructure] = useState<DndNameStructure>('givenClan');
  const [length, setLength] = useState<DndSyllableLength>('medium');
  const [count, setCount] = useState<number>(6);
  const [activeTab, setActiveTab] = useState<'results' | 'favorites'>('results');
  const [results, setResults] = useState<DndGeneratedName[]>([]);
  const [favorites, setFavorites] = useState<DndGeneratedName[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setFavorites(parsed.slice(0, 100));
        }
      }
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
    setResults(
      generateDndNames({
        race: 'elf',
        gender: 'neutral',
        structure: 'givenClan',
        length: 'medium',
        count: 6,
      })
    );
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage quota issues
    }
  }, [favorites]);

  const favoriteSet = useMemo(
    () => new Set(favorites.map((item) => item.fullName.toLowerCase())),
    [favorites]
  );

  const handleGenerate = () => {
    const next = generateDndNames({ race, gender, structure, length, count });
    setResults(next);
    setActiveTab('results');
  };

  const toggleFavorite = (item: DndGeneratedName) => {
    const key = item.fullName.toLowerCase();
    setFavorites((prev) => {
      if (prev.some((fav) => fav.fullName.toLowerCase() === key)) {
        return prev.filter((fav) => fav.fullName.toLowerCase() !== key);
      }
      return [item, ...prev].slice(0, 100);
    });
  };

  const handleCopySingle = async (item: DndGeneratedName) => {
    const ok = await copyText(item.fullName);
    if (ok) {
      setCopiedId(item.id);
      window.setTimeout(() => {
        setCopiedId((cur) => (cur === item.id ? null : cur));
      }, 1500);
    }
  };

  const formatMeaning = (item: DndGeneratedName): string =>
    t('rootMeaningPattern', {
      first: t(`meanings.${item.meaningKeys[0]}`),
      second: t(`meanings.${item.meaningKeys[1]}`),
    });

  const activeItems = activeTab === 'results' ? results : favorites;

  const buildPlainText = () =>
    activeItems
      .map(
        (item, index) =>
          `${index + 1}. ${item.fullName} [${t(`races.${item.race}`)}] — ${item.pronunciation} (${formatMeaning(item)})`
      )
      .join('\n');

  const buildCsv = () => {
    const headers = [
      t('csvName'),
      t('csvRace'),
      t('csvGender'),
      t('csvStructure'),
      t('csvPronunciation'),
      t('csvMeaning'),
      t('csvSyllables'),
    ];
    const rows = activeItems.map((item) =>
      [
        item.fullName,
        t(`races.${item.race}`),
        t(`genders.${item.gender}`),
        t(`structures.${item.structure}`),
        item.pronunciation,
        formatMeaning(item),
        String(item.syllableCount),
      ]
        .map(csvCell)
        .join(',')
    );
    return [headers.map(csvCell).join(','), ...rows].join('\n');
  };

  const raceOptions: { value: DndRaceOption; label: string }[] = [
    { value: 'any', label: t('raceAll') },
    ...DND_RACE_IDS.map((id) => ({ value: id, label: t(`races.${id}`) })),
  ];

  const activeRaceLabel = race === 'any' ? t('raceAll') : t(`races.${race}`);

  return (
    <div className="space-y-6 min-w-0">
      {/* Control Panel */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
        {/* Race selector */}
        <div className="space-y-2 min-w-0">
          <span dir="auto" className="block text-sm font-semibold text-neutral-800 break-words">
            {t('raceLabel')}
          </span>
          <div className="flex flex-wrap gap-2">
            {raceOptions.map((option) => {
              const selected = race === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setRace(option.value)}
                  aria-pressed={selected}
                  className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors break-words ${
                    selected
                      ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300 hover:bg-primary-50/50'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Gender, Structure, Syllable Length */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 min-w-0">
          {/* Gender */}
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-sm font-semibold text-neutral-800 break-words">
              {t('genderLabel')}
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {GENDERS.map((g) => {
                const selected = gender === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    aria-pressed={selected}
                    className={`rounded-lg border px-2 py-2 text-xs sm:text-sm font-medium transition-colors break-words ${
                      selected
                        ? 'border-primary-600 bg-primary-50 text-primary-800'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    {t(`genders.${g}`)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Structure */}
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-sm font-semibold text-neutral-800 break-words">
              {t('structureLabel')}
            </span>
            <div className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-1.5">
              {STRUCTURES.map((s) => {
                const selected = structure === s;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStructure(s)}
                    aria-pressed={selected}
                    className={`rounded-lg border px-2 py-2 text-xs sm:text-sm font-medium transition-colors break-words ${
                      selected
                        ? 'border-primary-600 bg-primary-50 text-primary-800'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    {t(`structures.${s}`)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Syllable Length */}
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-sm font-semibold text-neutral-800 break-words">
              {t('lengthLabel')}
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {LENGTHS.map((l) => {
                const selected = length === l;
                return (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setLength(l)}
                    aria-pressed={selected}
                    className={`rounded-lg border px-2 py-2 text-xs sm:text-sm font-medium transition-colors break-words ${
                      selected
                        ? 'border-primary-600 bg-primary-50 text-primary-800'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    {t(`lengths.${l}`)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Batch count + Generate CTA */}
        <div className="pt-2 border-t border-neutral-100 flex flex-col sm:flex-row sm:items-end justify-between gap-4 min-w-0">
          <div className="space-y-2 min-w-0">
            <NumberStepper
              label={t('countLabel')}
              value={count}
              onChange={setCount}
              min={1}
              max={20}
              hint={t('countHint')}
            />
            <div className="flex flex-wrap gap-1.5">
              {QUICK_COUNTS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setCount(preset)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium tabular-nums transition-colors ${
                    count === preset
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-neutral-200 bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 min-w-0">
            <button
              type="button"
              onClick={handleGenerate}
              className="btn btn-primary px-5 py-2.5 text-sm sm:text-base font-semibold"
            >
              {t('generateButton', { count })}
            </button>
          </div>
        </div>
      </div>

      {/* Results & Favorites Roster Panel */}
      <div className="card p-4 sm:p-6 bg-white space-y-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3 min-w-0">
          <div className="flex flex-wrap items-center gap-2 min-w-0" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'results'}
              onClick={() => setActiveTab('results')}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                activeTab === 'results'
                  ? 'bg-primary-600 text-white'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              {t('resultsTab', { count: results.length })}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'favorites'}
              onClick={() => setActiveTab('favorites')}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                activeTab === 'favorites'
                  ? 'bg-amber-500 text-white'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              {t('favoritesTab', { count: favorites.length })}
            </button>
          </div>

          {activeItems.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <ResultToolbar
                getText={buildPlainText}
                getCsv={buildCsv}
                fileName={activeTab === 'results' ? 'dnd_names' : 'dnd_favorite_names'}
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
              {activeTab === 'favorites' && (
                <button
                  type="button"
                  onClick={() => setFavorites([])}
                  className="btn btn-secondary text-sm py-2 px-3 text-rose-600 border-rose-200 hover:bg-rose-50"
                >
                  {t('clearFavorites')}
                </button>
              )}
            </div>
          )}
        </div>

        {activeTab === 'results' && results.length > 0 && (
          <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
            {t('batchSummary', {
              count: results.length,
              race: activeRaceLabel,
              structure: t(`structures.${structure}`),
            })}
          </p>
        )}

        <div aria-live="polite" className="min-w-0">
          {activeItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50 p-6 text-center">
              <p dir="auto" className="text-sm text-neutral-600 break-words">
                {t('emptyFavorites')}
              </p>
            </div>
          ) : (
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 min-w-0">
              {activeItems.map((item) => {
                const isFav = favoriteSet.has(item.fullName.toLowerCase());
                const isCopied = copiedId === item.id;
                return (
                  <li
                    key={item.id}
                    className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-3.5 sm:p-4 flex flex-col justify-between gap-3 min-w-0 hover:border-primary-300 transition-colors"
                  >
                    <div className="space-y-2 min-w-0">
                      <div className="flex items-start justify-between gap-2 min-w-0">
                        <div className="min-w-0">
                          <div
                            dir="ltr"
                            className="text-lg sm:text-xl font-bold text-neutral-900 break-words"
                          >
                            {item.fullName}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center rounded-md bg-primary-100/80 px-2 py-0.5 text-xs font-medium text-primary-800">
                              {t(`races.${item.race}`)}
                            </span>
                            <span className="inline-flex items-center rounded-md bg-neutral-200/70 px-2 py-0.5 text-xs font-medium text-neutral-700">
                              {t('syllablesLabel', { count: item.syllableCount })}
                            </span>
                            <span
                              dir="ltr"
                              className="inline-flex items-center rounded-md bg-white border border-neutral-200 px-1.5 py-0.5 text-[11px] font-mono text-neutral-600"
                            >
                              {item.phonemePattern}
                            </span>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleCopySingle(item)}
                            className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
                          >
                            {isCopied ? t('copiedOne') : t('copyOne')}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleFavorite(item)}
                            aria-label={isFav ? t('removeFavorite') : t('saveFavorite')}
                            aria-pressed={isFav}
                            className={`rounded-lg border px-2 py-1 text-sm leading-none transition-colors ${
                              isFav
                                ? 'border-amber-300 bg-amber-50 text-amber-600'
                                : 'border-neutral-200 bg-white text-neutral-400 hover:text-amber-500'
                            }`}
                          >
                            {isFav ? '★' : '☆'}
                          </button>
                        </div>
                      </div>

                      <dl className="grid grid-cols-1 gap-1 pt-1 text-xs sm:text-sm min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2 min-w-0">
                          <dt dir="auto" className="font-medium text-neutral-500 shrink-0">
                            {t('pronunciationLabel')}:
                          </dt>
                          <dd
                            dir="ltr"
                            className="font-mono text-xs sm:text-sm text-neutral-800 break-words"
                          >
                            {item.pronunciation}
                          </dd>
                        </div>
                        <div className="flex flex-wrap items-baseline gap-x-2 min-w-0">
                          <dt dir="auto" className="font-medium text-neutral-500 shrink-0">
                            {t('meaningLabel')}:
                          </dt>
                          <dd dir="auto" className="text-neutral-700 break-words">
                            {formatMeaning(item)}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
