'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import { randomInt, shuffle } from '@/utils/random';
import {
  FAMILY_BADGE_CLASSES,
  FUSION_CHALLENGE_KEYS,
  GENRE_FAMILIES,
  MUSIC_GENRES,
  ORIGIN_ERAS,
  VOCAL_TENDENCIES,
  computeFusionMeta,
  type FusionChallengeKey,
  type FusionTempoFeelKey,
  type FusionTensionKey,
  type GenreFamily,
  type MusicGenreItem,
  type OriginEra,
  type VocalTendency,
} from './musicGenresData';

type GeneratorMode = 'single' | 'fusion';
type FamilyFilter = 'all' | GenreFamily;
type EraFilter = 'all' | OriginEra;
type VocalFilter = 'all' | VocalTendency;

interface FusionResult {
  genreA: MusicGenreItem;
  genreB: MusicGenreItem;
  bpmMin: number;
  bpmMax: number;
  tempoFeel: FusionTempoFeelKey;
  tension: FusionTensionKey;
  challengeKey: FusionChallengeKey;
}

interface HistoryEntry {
  id: string;
  mode: GeneratorMode;
  genreIds: string[];
  fusionBpm?: string;
}

const FAVORITES_STORAGE_KEY = 'randomMusicGenreGenerator.favorites.v1';
const HISTORY_STORAGE_KEY = 'randomMusicGenreGenerator.history.v1';
const MAX_HISTORY = 12;

const GENRE_BY_ID: ReadonlyMap<string, MusicGenreItem> = new Map(
  MUSIC_GENRES.map((item) => [item.id, item])
);

export function RandomMusicGenreGenerator() {
  const t = useTranslations('tools.randomMusicGenreGenerator.ui');

  const [mode, setMode] = useState<GeneratorMode>('single');
  const [drawCount, setDrawCount] = useState<number>(3);
  const [familyFilter, setFamilyFilter] = useState<FamilyFilter>('all');
  const [eraFilter, setEraFilter] = useState<EraFilter>('all');
  const [vocalFilter, setVocalFilter] = useState<VocalFilter>('all');

  const [singleResults, setSingleResults] = useState<MusicGenreItem[]>([]);
  const [fusionResult, setFusionResult] = useState<FusionResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [activeTab, setActiveTab] = useState<'history' | 'favorites'>('history');

  useEffect(() => {
    try {
      const savedFavs = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (savedFavs) {
        const parsed = JSON.parse(savedFavs);
        if (Array.isArray(parsed)) {
          setFavoriteIds(
            parsed.filter((id): id is string => typeof id === 'string' && GENRE_BY_ID.has(id))
          );
        }
      }
      const savedHist = window.localStorage.getItem(HISTORY_STORAGE_KEY);
      if (savedHist) {
        const parsed = JSON.parse(savedHist);
        if (Array.isArray(parsed)) {
          const valid = parsed
            .filter(
              (entry): entry is HistoryEntry =>
                typeof entry === 'object' &&
                entry !== null &&
                typeof entry.id === 'string' &&
                (entry.mode === 'single' || entry.mode === 'fusion') &&
                Array.isArray(entry.genreIds) &&
                entry.genreIds.every(
                  (gid: unknown) => typeof gid === 'string' && GENRE_BY_ID.has(gid)
                )
            )
            .slice(0, MAX_HISTORY);
          setHistory(valid);
        }
      }
    } catch {
      // 忽略私密浏览或存储配额异常
    }
  }, []);

  const persistFavorites = (next: string[]) => {
    setFavoriteIds(next);
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const persistHistory = (next: HistoryEntry[]) => {
    setHistory(next);
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const filteredPool = useMemo(() => {
    return MUSIC_GENRES.filter((item) => {
      if (familyFilter !== 'all' && item.family !== familyFilter) return false;
      if (eraFilter !== 'all' && item.era !== eraFilter) return false;
      if (vocalFilter !== 'all' && item.vocalTendency !== vocalFilter) return false;
      return true;
    });
  }, [familyFilter, eraFilter, vocalFilter]);

  const favoriteItems = useMemo(() => {
    return favoriteIds
      .map((id) => GENRE_BY_ID.get(id))
      .filter((item): item is MusicGenreItem => Boolean(item));
  }, [favoriteIds]);

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const hasActiveFilter = familyFilter !== 'all' || eraFilter !== 'all' || vocalFilter !== 'all';

  const toggleFavorite = (genreId: string) => {
    if (favoriteSet.has(genreId)) {
      persistFavorites(favoriteIds.filter((id) => id !== genreId));
    } else {
      persistFavorites([genreId, ...favoriteIds]);
    }
  };

  const handleResetFilters = () => {
    setFamilyFilter('all');
    setEraFilter('all');
    setVocalFilter('all');
    setErrorMessage(null);
  };

  const handleGenerate = () => {
    setErrorMessage(null);

    if (mode === 'single') {
      if (filteredPool.length === 0) {
        setErrorMessage(t('errorEmptyPool'));
        setSingleResults([]);
        return;
      }
      const actualCount = Math.min(drawCount, filteredPool.length);
      const picked = shuffle(filteredPool).slice(0, actualCount);
      setSingleResults(picked);
      setFusionResult(null);

      const entry: HistoryEntry = {
        id: `${Date.now()}-${randomInt(100000)}`,
        mode: 'single',
        genreIds: picked.map((g) => g.id),
      };
      persistHistory([entry, ...history].slice(0, MAX_HISTORY));
    } else {
      if (filteredPool.length < 2) {
        setErrorMessage(t('errorNeedTwoForFusion'));
        setFusionResult(null);
        return;
      }
      const picked = shuffle(filteredPool).slice(0, 2);
      const genreA = picked[0];
      const genreB = picked[1];
      const meta = computeFusionMeta(genreA, genreB);
      const challengeKey = FUSION_CHALLENGE_KEYS[randomInt(FUSION_CHALLENGE_KEYS.length)];

      const nextFusion: FusionResult = {
        genreA,
        genreB,
        bpmMin: meta.bpmMin,
        bpmMax: meta.bpmMax,
        tempoFeel: meta.tempoFeel,
        tension: meta.tension,
        challengeKey,
      };
      setFusionResult(nextFusion);
      setSingleResults([]);

      const entry: HistoryEntry = {
        id: `${Date.now()}-${randomInt(100000)}`,
        mode: 'fusion',
        genreIds: [genreA.id, genreB.id],
        fusionBpm: `${meta.bpmMin}–${meta.bpmMax} BPM`,
      };
      persistHistory([entry, ...history].slice(0, MAX_HISTORY));
    }
  };

  const formatGenreInstruments = (item: MusicGenreItem) =>
    item.instruments.map((inst) => t(`instruments.${inst}`)).join(', ');

  const formatGenreMoods = (item: MusicGenreItem) =>
    item.moods.map((mood) => t(`moods.${mood}`)).join(', ');

  const getFusionChallengeText = (fusion: FusionResult) =>
    t(`challenges.${fusion.challengeKey}`, {
      genreA: fusion.genreA.name,
      genreB: fusion.genreB.name,
      bpmRange: `${fusion.bpmMin}–${fusion.bpmMax} BPM`,
      instrumentA: t(`instruments.${fusion.genreA.instruments[0]}`),
      instrumentB: t(`instruments.${fusion.genreB.instruments[0]}`),
    });

  const buildExportText = (): string => {
    if (fusionResult) {
      const bpmRange = `${fusionResult.bpmMin}–${fusionResult.bpmMax} BPM`;
      const lines = [
        `${t('fusionTitle')}: ${fusionResult.genreA.name} × ${fusionResult.genreB.name}`,
        `${t('fusionBpmLabel')}: ${bpmRange} (${t(`tempoFeels.${fusionResult.tempoFeel}`)})`,
        `${t('fusionTensionLabel')}: ${t(`tensions.${fusionResult.tension}`)}`,
        `${t('fusionChallengeLabel')}: ${getFusionChallengeText(fusionResult)}`,
        '',
        ...[fusionResult.genreA, fusionResult.genreB].map(
          (g, idx) =>
            `${idx + 1}. ${g.name} | ${t(`families.${g.family}`)} | ${g.era} | ${g.bpmMin}–${g.bpmMax} BPM | ${t(`vocals.${g.vocalTendency}`)} | ${formatGenreInstruments(g)} | ${formatGenreMoods(g)}`
        ),
      ];
      return lines.join('\n');
    }

    return singleResults
      .map(
        (g, idx) =>
          `${idx + 1}. ${g.name} | ${t(`families.${g.family}`)} | ${g.era} | ${g.bpmMin}–${g.bpmMax} BPM | ${t(`vocals.${g.vocalTendency}`)} | ${formatGenreInstruments(g)} | ${formatGenreMoods(g)}`
      )
      .join('\n');
  };

  const buildExportCsv = (): string => {
    const header = [
      t('csvMode'),
      t('csvGenre'),
      t('csvFamily'),
      t('csvEra'),
      t('csvBpm'),
      t('csvVocal'),
      t('csvInstruments'),
      t('csvMoods'),
      t('csvNotes'),
    ]
      .map(csvCell)
      .join(',');

    if (fusionResult) {
      const challengeNote = `${fusionResult.genreA.name} × ${fusionResult.genreB.name} (${fusionResult.bpmMin}-${fusionResult.bpmMax} BPM) — ${getFusionChallengeText(fusionResult)}`;
      const rows = [fusionResult.genreA, fusionResult.genreB].map((g) =>
        [
          t('modeFusion'),
          g.name,
          t(`families.${g.family}`),
          g.era,
          `${g.bpmMin}-${g.bpmMax} BPM`,
          t(`vocals.${g.vocalTendency}`),
          formatGenreInstruments(g),
          formatGenreMoods(g),
          challengeNote,
        ]
          .map(csvCell)
          .join(',')
      );
      return [header, ...rows].join('\n');
    }

    const rows = singleResults.map((g) =>
      [
        t('modeSingle'),
        g.name,
        t(`families.${g.family}`),
        g.era,
        `${g.bpmMin}-${g.bpmMax} BPM`,
        t(`vocals.${g.vocalTendency}`),
        formatGenreInstruments(g),
        formatGenreMoods(g),
        '',
      ]
        .map(csvCell)
        .join(',')
    );
    return [header, ...rows].join('\n');
  };

  const buildFavoritesText = (): string =>
    favoriteItems
      .map(
        (g, idx) =>
          `${idx + 1}. ${g.name} (${t(`families.${g.family}`)}, ${g.era}, ${g.bpmMin}–${g.bpmMax} BPM)`
      )
      .join('\n');

  const renderGenreCard = (genre: MusicGenreItem, slotLabel?: string) => {
    const isFav = favoriteSet.has(genre.id);
    return (
      <article
        key={genre.id}
        className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm min-w-0 flex flex-col justify-between gap-3"
      >
        <div className="min-w-0 space-y-2.5">
          <div className="flex items-start justify-between gap-2 min-w-0">
            <div className="min-w-0">
              {slotLabel && (
                <span className="inline-block text-[11px] font-semibold uppercase tracking-wide text-primary-700 mb-1">
                  {slotLabel}
                </span>
              )}
              <h4
                dir="auto"
                className="text-base sm:text-lg font-bold text-neutral-900 break-words leading-snug"
              >
                {genre.name}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => toggleFavorite(genre.id)}
              aria-pressed={isFav}
              aria-label={isFav ? t('unfavoriteAria', { genre: genre.name }) : t('favoriteAria', { genre: genre.name })}
              className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                isFav
                  ? 'border-amber-300 bg-amber-50 text-amber-800'
                  : 'border-neutral-200 bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
              }`}
            >
              <span aria-hidden="true">{isFav ? '★' : '☆'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span
              dir="auto"
              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${FAMILY_BADGE_CLASSES[genre.family]}`}
            >
              {t(`families.${genre.family}`)}
            </span>
            <span
              dir="ltr"
              className="inline-flex items-center rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-xs font-medium text-neutral-700 tabular-nums"
            >
              {genre.era}
            </span>
            <span
              dir="ltr"
              className="inline-flex items-center rounded-md border border-primary-200 bg-primary-50 px-2 py-0.5 text-xs font-semibold text-primary-800 tabular-nums"
            >
              {genre.bpmMin}–{genre.bpmMax} BPM
            </span>
            <span
              dir="auto"
              className="inline-flex items-center rounded-md border border-neutral-200 bg-white px-2 py-0.5 text-xs text-neutral-600"
            >
              {t(`vocals.${genre.vocalTendency}`)}
            </span>
          </div>
        </div>

        <div className="space-y-2 border-t border-neutral-100 pt-2.5 text-xs min-w-0">
          <div className="min-w-0">
            <span dir="auto" className="font-semibold text-neutral-700 me-1.5">
              {t('instrumentsLabel')}:
            </span>
            <span dir="auto" className="text-neutral-600 break-words">
              {formatGenreInstruments(genre)}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span dir="auto" className="font-semibold text-neutral-700">
              {t('moodLabel')}:
            </span>
            {genre.moods.map((mood) => (
              <span
                key={mood}
                dir="auto"
                className="rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-700"
              >
                {t(`moods.${mood}`)}
              </span>
            ))}
          </div>
        </div>
      </article>
    );
  };

  const hasResult = singleResults.length > 0 || fusionResult !== null;

  return (
    <div className="space-y-6 min-w-0">
      {/* 控制面板 */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 min-w-0">
          <OptionToggle<GeneratorMode>
            label={t('modeLabel')}
            value={mode}
            onChange={(next) => {
              setMode(next);
              setErrorMessage(null);
            }}
            options={[
              { value: 'single', label: t('modeSingle') },
              { value: 'fusion', label: t('modeFusion') },
            ]}
          />

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span
              dir="auto"
              className="inline-flex items-center rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-xs sm:text-sm font-medium text-primary-800"
            >
              {t('poolMatched', { matched: filteredPool.length, total: MUSIC_GENRES.length })}
            </span>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-600 hover:bg-neutral-50 transition-colors"
              >
                {t('resetFilters')}
              </button>
            )}
          </div>
        </div>

        <p dir="auto" className="text-xs sm:text-sm text-neutral-600 break-words">
          {mode === 'single' ? t('modeSingleHint') : t('modeFusionHint')}
        </p>

        {/* 主干流派筛选芯片 */}
        <fieldset className="space-y-2 min-w-0">
          <legend dir="auto" className="block text-sm font-medium text-neutral-700">
            {t('familyFilterLabel')}
          </legend>
          <div className="flex flex-wrap gap-1.5 min-w-0">
            <button
              type="button"
              aria-pressed={familyFilter === 'all'}
              onClick={() => setFamilyFilter('all')}
              className={`rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-colors break-words ${
                familyFilter === 'all'
                  ? 'border-primary-600 bg-primary-600 text-white'
                  : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              {t('filterAll')}
            </button>
            {GENRE_FAMILIES.map((family) => {
              const active = familyFilter === family;
              return (
                <button
                  key={family}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFamilyFilter(family)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-colors break-words ${
                    active
                      ? 'border-primary-600 bg-primary-600 text-white'
                      : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  {t(`families.${family}`)}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* 年代、人声倾向与抽取数量 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 min-w-0">
          <div className="space-y-1.5 min-w-0">
            <label htmlFor="genre-era-filter" className="block text-sm font-medium text-neutral-700">
              {t('eraFilterLabel')}
            </label>
            <select
              id="genre-era-filter"
              value={eraFilter}
              onChange={(e) => setEraFilter(e.target.value as EraFilter)}
              className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-800 outline-none focus:border-primary-500"
            >
              <option value="all">{t('eraAll')}</option>
              {ORIGIN_ERAS.map((era) => (
                <option key={era} value={era}>
                  {era}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 min-w-0">
            <label htmlFor="genre-vocal-filter" className="block text-sm font-medium text-neutral-700">
              {t('vocalFilterLabel')}
            </label>
            <select
              id="genre-vocal-filter"
              value={vocalFilter}
              onChange={(e) => setVocalFilter(e.target.value as VocalFilter)}
              className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-800 outline-none focus:border-primary-500"
            >
              <option value="all">{t('vocalAll')}</option>
              {VOCAL_TENDENCIES.map((vocal) => (
                <option key={vocal} value={vocal}>
                  {t(`vocals.${vocal}`)}
                </option>
              ))}
            </select>
          </div>

          {mode === 'single' && (
            <div className="min-w-0">
              <NumberStepper
                label={t('countLabel')}
                value={drawCount}
                onChange={setDrawCount}
                min={1}
                max={10}
                hint={
                  filteredPool.length > 0 && filteredPool.length < drawCount
                    ? t('countCappedHint', { count: filteredPool.length })
                    : t('countHint')
                }
              />
            </div>
          )}
        </div>

        {/* 主行动按钮 */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleGenerate}
            className="btn btn-primary px-5 py-2.5 text-sm sm:text-base font-semibold"
          >
            {mode === 'single'
              ? drawCount === 1
                ? t('generateSingleOneButton')
                : t('generateSingleButton', { count: Math.min(drawCount, Math.max(1, filteredPool.length)) })
              : t('generateFusionButton')}
          </button>

          {hasResult && (
            <button
              type="button"
              onClick={() => {
                setSingleResults([]);
                setFusionResult(null);
                setErrorMessage(null);
              }}
              className="btn btn-secondary px-4 py-2.5 text-sm"
            >
              {t('clearResults')}
            </button>
          )}
        </div>

        {errorMessage && (
          <p
            role="alert"
            dir="auto"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 break-words"
          >
            {errorMessage}
          </p>
        )}
      </div>

      {/* 结果展示区 */}
      <div
        aria-live="polite"
        className="card p-4 sm:p-6 bg-white space-y-5 min-w-0"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
          <h3 dir="auto" className="text-lg font-bold text-neutral-900 break-words">
            {fusionResult ? t('fusionResultsHeading') : t('resultsHeading')}
          </h3>
          {hasResult && (
            <ResultToolbar
              getText={buildExportText}
              getCsv={buildExportCsv}
              fileName={fusionResult ? 'music_genre_fusion' : 'random_music_genres'}
              labels={{
                copy: t('copyButton'),
                copied: t('copied'),
                exportTxt: t('exportTxt'),
                exportCsv: t('exportCsv'),
              }}
            />
          )}
        </div>

        {!hasResult && (
          <p
            dir="auto"
            className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50/70 p-6 text-center text-sm text-neutral-600 break-words"
          >
            {t('emptyState')}
          </p>
        )}

        {/* Single Genre 卡片网格 */}
        {singleResults.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
            {singleResults.map((genre) => renderGenreCard(genre))}
          </div>
        )}

        {/* Genre Fusion 双流派跨界融合结果 */}
        {fusionResult && (
          <div className="space-y-4 min-w-0">
            <div className="rounded-xl border border-primary-200 bg-primary-50/60 p-4 sm:p-5 space-y-3 min-w-0">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="rounded-md bg-primary-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                  {t('fusionBadge')}
                </span>
                <span
                  dir="auto"
                  className="text-base sm:text-xl font-bold text-primary-950 break-words"
                >
                  {fusionResult.genreA.name} &times; {fusionResult.genreB.name}
                </span>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                <div className="rounded-lg border border-primary-200/70 bg-white p-3 min-w-0">
                  <dt dir="auto" className="text-xs font-medium text-neutral-500">
                    {t('fusionBpmLabel')}
                  </dt>
                  <dd
                    dir="ltr"
                    className="mt-0.5 text-sm sm:text-base font-bold text-primary-700 tabular-nums"
                  >
                    {fusionResult.bpmMin}–{fusionResult.bpmMax} BPM
                  </dd>
                </div>
                <div className="rounded-lg border border-primary-200/70 bg-white p-3 min-w-0">
                  <dt dir="auto" className="text-xs font-medium text-neutral-500">
                    {t('fusionTempoFeelLabel')}
                  </dt>
                  <dd dir="auto" className="mt-0.5 text-sm font-semibold text-neutral-900 break-words">
                    {t(`tempoFeels.${fusionResult.tempoFeel}`)}
                  </dd>
                </div>
                <div className="rounded-lg border border-primary-200/70 bg-white p-3 min-w-0">
                  <dt dir="auto" className="text-xs font-medium text-neutral-500">
                    {t('fusionTensionLabel')}
                  </dt>
                  <dd dir="auto" className="mt-0.5 text-sm font-semibold text-neutral-900 break-words">
                    {t(`tensions.${fusionResult.tension}`)}
                  </dd>
                </div>
              </dl>

              <div className="rounded-lg border border-primary-200/70 bg-white p-3.5 space-y-1 min-w-0">
                <p dir="auto" className="text-xs font-semibold uppercase tracking-wide text-primary-700">
                  {t('fusionChallengeLabel')}
                </p>
                <p dir="auto" className="text-sm leading-relaxed text-neutral-800 break-words">
                  {getFusionChallengeText(fusionResult)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
              {renderGenreCard(fusionResult.genreA, t('fusionSlotA'))}
              {renderGenreCard(fusionResult.genreB, t('fusionSlotB'))}
            </div>
          </div>
        )}
      </div>

      {/* 历史记录与收藏夹 */}
      <div className="card p-4 sm:p-6 bg-white space-y-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-1 gap-1">
            <button
              type="button"
              aria-pressed={activeTab === 'history'}
              onClick={() => setActiveTab('history')}
              className={`rounded-md px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                activeTab === 'history'
                  ? 'bg-white text-primary-700 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {t('historyTab', { count: history.length })}
            </button>
            <button
              type="button"
              aria-pressed={activeTab === 'favorites'}
              onClick={() => setActiveTab('favorites')}
              className={`rounded-md px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                activeTab === 'favorites'
                  ? 'bg-white text-primary-700 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {t('favoritesTab', { count: favoriteItems.length })}
            </button>
          </div>

          {activeTab === 'history' && history.length > 0 && (
            <button
              type="button"
              onClick={() => persistHistory([])}
              className="text-xs font-medium text-neutral-500 hover:text-neutral-800"
            >
              {t('clearHistory')}
            </button>
          )}
          {activeTab === 'favorites' && favoriteItems.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <ResultToolbar
                getText={buildFavoritesText}
                fileName="favorite_music_genres"
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                }}
              />
              <button
                type="button"
                onClick={() => persistFavorites([])}
                className="text-xs font-medium text-neutral-500 hover:text-neutral-800"
              >
                {t('clearFavorites')}
              </button>
            </div>
          )}
        </div>

        {activeTab === 'history' ? (
          history.length === 0 ? (
            <p dir="auto" className="text-sm text-neutral-500">
              {t('historyEmpty')}
            </p>
          ) : (
            <ul className="divide-y divide-neutral-100">
              {history.map((entry) => {
                const items = entry.genreIds
                  .map((id) => GENRE_BY_ID.get(id))
                  .filter((item): item is MusicGenreItem => Boolean(item));
                if (items.length === 0) return null;
                return (
                  <li
                    key={entry.id}
                    className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-sm min-w-0"
                  >
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span className="rounded bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-700">
                        {entry.mode === 'fusion' ? t('modeFusion') : t('modeSingle')}
                      </span>
                      <span dir="auto" className="font-medium text-neutral-800 break-words">
                        {entry.mode === 'fusion'
                          ? items.map((g) => g.name).join(' × ')
                          : items.map((g) => g.name).join(', ')}
                      </span>
                    </div>
                    {entry.fusionBpm && (
                      <span dir="ltr" className="text-xs font-mono text-primary-700 tabular-nums">
                        {entry.fusionBpm}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )
        ) : favoriteItems.length === 0 ? (
          <p dir="auto" className="text-sm text-neutral-500">
            {t('favoritesEmpty')}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 min-w-0">
            {favoriteItems.map((genre) => renderGenreCard(genre))}
          </div>
        )}
      </div>
    </div>
  );
}
