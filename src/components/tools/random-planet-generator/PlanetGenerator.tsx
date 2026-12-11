'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { NumberStepper } from '@/components/tools/shared/NumberStepper';
import { OptionToggle } from '@/components/tools/shared/OptionToggle';
import { ResultToolbar } from '@/components/tools/shared/ResultToolbar';
import { copyText, csvCell } from '@/utils/download';
import { PlanetCard } from './PlanetCard';
import { PlanetSvg } from './PlanetSvg';
import {
  MAX_FAVORITES,
  loadFavorites,
  planetFavoriteKey,
  storeFavorites,
  type FavoritePlanet,
} from './favorites';
import {
  NAME_STYLES,
  PLANET_TYPE_FILTERS,
  createPlanet,
  createPlanetBatch,
  formatGravity,
  rerollPlanetField,
  type NameStyle,
  type PlanetContentBank,
  type PlanetLockField,
  type PlanetProfile,
  type PlanetTypeFilter,
} from './planetEngine';

const MIN_COUNT = 1;
const MAX_COUNT = 6;
const DEFAULT_COUNT = 1;

export function PlanetGenerator() {
  const t = useTranslations('tools.planetGenerator.ui');
  const bank = t.raw('bank') as PlanetContentBank;

  const [typeFilter, setTypeFilter] = useState<PlanetTypeFilter>('all');
  const [nameStyle, setNameStyle] = useState<NameStyle>('mixed');
  const [count, setCount] = useState<number>(DEFAULT_COUNT);

  const [planets, setPlanets] = useState<PlanetProfile[]>([]);
  const [favorites, setFavorites] = useState<FavoritePlanet[]>([]);
  const [fullCardId, setFullCardId] = useState<number | null>(null);
  const [copiedFavKey, setCopiedFavKey] = useState<string | null>(null);
  const idRef = useRef(0);

  const nextId = () => {
    idRef.current += 1;
    return idRef.current;
  };

  // 客户端挂载后再生成初始星球并加载收藏，确保 SSR/CSR 水合一致
  useEffect(() => {
    setPlanets(
      createPlanetBatch({
        count: DEFAULT_COUNT,
        typeFilter: 'all',
        nameStyle: 'mixed',
        nextId,
      })
    );
    setFavorites(loadFavorites());
    // 仅挂载时运行一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const favoriteKeys = useMemo(() => new Set(favorites.map((item) => item.key)), [favorites]);

  const getLandmark = (planet: PlanetProfile) => {
    const list = bank[planet.type]?.landmarks ?? [];
    return list[planet.landmarkIndex % Math.max(1, list.length)] ?? '';
  };

  const getEcology = (planet: PlanetProfile) => {
    const list = bank[planet.type]?.ecologies ?? [];
    return list[planet.ecologyIndex % Math.max(1, list.length)] ?? '';
  };

  const getHook = (planet: PlanetProfile) => {
    const list = bank[planet.type]?.hooks ?? [];
    return list[planet.hookIndex % Math.max(1, list.length)] ?? '';
  };

  const getMoonsText = (moons: number) =>
    moons === 0 ? t('moonsZero') : moons === 1 ? t('moonsOne') : t('moonsMany', { count: moons });

  const formatMarkdownCard = (planet: PlanetProfile): string => {
    const typeLabel = t(`types.${planet.type}`);
    const starLabel = t(`stars.${planet.star}`);
    const atmoLabel = `${t(`atmospheres.${planet.atmosphere}`)} (${t(`breathability.${planet.breathability}`)})`;
    const moonsRingLabel = `${getMoonsText(planet.moons)} · ${t(`rings.${planet.ring}`)}`;

    return [
      `## ${planet.name} — ${typeLabel}`,
      `- **${t('fields.star')}**: ${starLabel}`,
      `- **${t('fields.gravity')}**: ${formatGravity(planet.gravityG)}`,
      `- **${t('fields.atmosphere')}**: ${atmoLabel}`,
      `- **${t('fields.moonsRings')}**: ${moonsRingLabel}`,
      `- **${t('fields.landmark')}**: ${getLandmark(planet)}`,
      `- **${t('fields.ecology')}**: ${getEcology(planet)}`,
      `- **${t('fields.hook')}**: ${getHook(planet)}`,
    ].join('\n');
  };

  const toMarkdownBatch = (items: readonly PlanetProfile[]) =>
    items.map(formatMarkdownCard).join('\n\n---\n\n');

  const toCsvBatch = (items: readonly PlanetProfile[]) => {
    const header = [
      t('fields.name'),
      t('fields.type'),
      t('fields.star'),
      t('fields.gravity'),
      t('fields.atmosphere'),
      t('csvBreathability'),
      t('csvMoons'),
      t('csvRings'),
      t('fields.landmark'),
      t('fields.ecology'),
      t('fields.hook'),
    ];
    const rows = items.map((planet) => [
      planet.name,
      t(`types.${planet.type}`),
      t(`stars.${planet.star}`),
      formatGravity(planet.gravityG),
      t(`atmospheres.${planet.atmosphere}`),
      t(`breathability.${planet.breathability}`),
      String(planet.moons),
      t(`rings.${planet.ring}`),
      getLandmark(planet),
      getEcology(planet),
      getHook(planet),
    ]);
    return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
  };

  const runGenerate = (overrides?: {
    typeFilter?: PlanetTypeFilter;
    nameStyle?: NameStyle;
    count?: number;
  }) => {
    const nextType = overrides?.typeFilter ?? typeFilter;
    const nextStyle = overrides?.nameStyle ?? nameStyle;
    const nextCount = overrides?.count ?? count;

    setPlanets(
      createPlanetBatch({
        count: nextCount,
        typeFilter: nextType,
        nameStyle: nextStyle,
        nextId,
      })
    );
    setFullCardId(null);
  };

  const handleTypeChange = (next: PlanetTypeFilter) => {
    setTypeFilter(next);
    runGenerate({ typeFilter: next });
  };

  const handleNameStyleChange = (next: NameStyle) => {
    setNameStyle(next);
    runGenerate({ nameStyle: next });
  };

  const updatePlanet = (
    id: number,
    updater: (planet: PlanetProfile, siblingNames: Set<string>) => PlanetProfile
  ) => {
    const siblingNames = new Set(planets.filter((p) => p.id !== id).map((p) => p.name));
    setPlanets((prev) => prev.map((p) => (p.id === id ? updater(p, siblingNames) : p)));
  };

  const toggleLock = (id: number, field: PlanetLockField) => {
    updatePlanet(id, (planet) => ({
      ...planet,
      locks: planet.locks.includes(field)
        ? planet.locks.filter((item) => item !== field)
        : [...planet.locks, field],
    }));
  };

  const updateFavorites = (next: FavoritePlanet[]) => {
    setFavorites(next);
    setFullCardId(null);
    storeFavorites(next);
  };

  const toggleFavorite = (planet: PlanetProfile) => {
    const key = planetFavoriteKey(planet);
    if (favoriteKeys.has(key)) {
      updateFavorites(favorites.filter((item) => item.key !== key));
    } else if (favorites.length >= MAX_FAVORITES) {
      setFullCardId(planet.id);
    } else {
      updateFavorites([{ key, planet, markdown: formatMarkdownCard(planet) }, ...favorites]);
    }
  };

  const handleCopyFavorite = async (fav: FavoritePlanet) => {
    const ok = await copyText(formatMarkdownCard(fav.planet));
    if (ok) {
      setCopiedFavKey(fav.key);
      window.setTimeout(() => setCopiedFavKey((curr) => (curr === fav.key ? null : curr)), 2000);
    }
  };

  const toolbarLabels = {
    copy: t('copyAll'),
    copied: t('copied'),
    exportTxt: t('exportTxt'),
    exportCsv: t('exportCsv'),
  };

  return (
    <div className="space-y-8">
      <div className="card p-4 sm:p-6 bg-white">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* 左侧设置面板 */}
          <div className="w-full lg:w-2/5 space-y-5 min-w-0">
            <fieldset className="space-y-2">
              <legend className="block text-sm font-medium text-neutral-700">
                {t('typeFilterLabel')}
              </legend>
              <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-1.5">
                {PLANET_TYPE_FILTERS.map((item) => {
                  const isActive = item === typeFilter;
                  return (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleTypeChange(item)}
                      className={`min-w-0 px-3 py-2 text-sm text-start rounded-lg border transition-colors break-words ${
                        isActive
                          ? 'border-primary-600 bg-primary-50 text-primary-700 font-medium'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
                      }`}
                    >
                      {t(`types.${item}`)}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <OptionToggle
              label={t('nameStyleLabel')}
              value={nameStyle}
              options={NAME_STYLES.map((style) => ({
                value: style,
                label: t(`nameStyles.${style}`),
              }))}
              onChange={handleNameStyleChange}
            />

            <NumberStepper
              label={t('countLabel', { max: MAX_COUNT })}
              value={count}
              onChange={setCount}
              min={MIN_COUNT}
              max={MAX_COUNT}
              hint={t('countHint')}
            />

            <button
              type="button"
              onClick={() => runGenerate()}
              className="btn btn-primary w-full"
            >
              {count > 1 ? t('generateSystemButton') : t('generateButton')}
            </button>

            <p dir="auto" className="text-sm text-neutral-500 break-words">
              {t('lockHint')}
            </p>

            <p dir="auto" className="text-xs sm:text-sm text-neutral-500 pt-2 border-t border-neutral-100 break-words">
              {t('clusterHint')}{' '}
              <LocalizedLink
                href="/random-character-generator"
                className="text-primary-700 underline underline-offset-2"
              >
                {t('clusterCharacterLink')}
              </LocalizedLink>
              {' · '}
              <LocalizedLink
                href="/fantasy-name-generator"
                className="text-primary-700 underline underline-offset-2"
              >
                {t('clusterNameLink')}
              </LocalizedLink>
            </p>
          </div>

          {/* 右侧结果区 */}
          <div className="w-full lg:w-3/5 min-w-0 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-medium text-neutral-900">
                {planets.length > 1
                  ? t('systemResultsTitle', { count: planets.length })
                  : t('resultsTitle')}
              </h2>
              {planets.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  <ResultToolbar
                    getText={() => toMarkdownBatch(planets)}
                    getCsv={() => toCsvBatch(planets)}
                    fileName="random_planets"
                    labels={toolbarLabels}
                  />
                  <button
                    type="button"
                    onClick={() => setPlanets([])}
                    className="btn btn-secondary text-sm py-2 px-4 hover:text-red-600"
                  >
                    {t('clearButton')}
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-4" aria-live="polite">
              {planets.length === 0 ? (
                <p
                  dir="auto"
                  className="min-h-[280px] flex items-center justify-center rounded-xl border border-dashed border-neutral-200 p-6 text-center text-neutral-500"
                >
                  {t('empty')}
                </p>
              ) : (
                planets.map((planet) => {
                  const key = planetFavoriteKey(planet);
                  return (
                    <PlanetCard
                      key={planet.id}
                      planet={planet}
                      landmarkText={getLandmark(planet)}
                      ecologyText={getEcology(planet)}
                      hookText={getHook(planet)}
                      getMarkdown={() => formatMarkdownCard(planet)}
                      isSaved={favoriteKeys.has(key)}
                      notice={
                        fullCardId === planet.id
                          ? t('favoritesFull', { max: MAX_FAVORITES })
                          : undefined
                      }
                      onToggleSave={() => toggleFavorite(planet)}
                      onToggleLock={(field) => toggleLock(planet.id, field)}
                      onRerollField={(field) =>
                        updatePlanet(planet.id, (current, siblingNames) =>
                          rerollPlanetField(current, field, nameStyle, siblingNames)
                        )
                      }
                      onRerollCard={() =>
                        updatePlanet(planet.id, (current, siblingNames) =>
                          createPlanet({
                            id: current.id,
                            typeFilter,
                            nameStyle,
                            previous: current,
                            excludeNames: siblingNames,
                          })
                        )
                      }
                    />
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 本地星系收藏夹 */}
      <section aria-labelledby="planet-favorites" className="card p-4 sm:p-6 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="planet-favorites" className="text-lg font-medium text-neutral-900">
            {t('favoritesTitle')}{' '}
            <span className="text-sm font-normal text-neutral-500" dir="ltr">
              ({favorites.length}/{MAX_FAVORITES})
            </span>
          </h2>
          {favorites.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <ResultToolbar
                getText={() => toMarkdownBatch(favorites.map((item) => item.planet))}
                getCsv={() => toCsvBatch(favorites.map((item) => item.planet))}
                fileName="saved_planets"
                labels={toolbarLabels}
              />
              <button
                type="button"
                onClick={() => updateFavorites([])}
                className="text-sm text-neutral-500 hover:text-red-600 underline underline-offset-2 px-1"
              >
                {t('clearFavorites')}
              </button>
            </div>
          )}
        </div>

        {favorites.length === 0 ? (
          <p dir="auto" className="mt-3 text-sm text-neutral-500">
            {t('favoritesEmpty', { max: MAX_FAVORITES })}
          </p>
        ) : (
          <ul className="mt-4 grid gap-3 md:grid-cols-2 items-start">
            {favorites.map((fav) => {
              const typeLabel = t(`types.${fav.planet.type}`);
              const liveMarkdown = formatMarkdownCard(fav.planet);
              return (
                <li
                  key={fav.key}
                  className="min-w-0 rounded-xl border border-neutral-200 bg-neutral-50/40 p-3.5"
                >
                  <details>
                    <summary className="cursor-pointer list-none flex items-center gap-3 min-w-0">
                      <PlanetSvg
                        planet={fav.planet}
                        label={t('planetVisualLabel', { name: fav.planet.name, type: typeLabel })}
                        sizeClassName="w-12 h-12"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-neutral-900 break-words" dir="ltr">
                          <bdi dir="ltr">{fav.planet.name}</bdi>
                        </p>
                        <p dir="auto" className="text-xs text-neutral-600 break-words">
                          {typeLabel} ·{' '}
                          <bdi dir="ltr">{formatGravity(fav.planet.gravityG)}</bdi>
                        </p>
                      </div>
                    </summary>

                    <pre
                      dir="auto"
                      className="mt-3 whitespace-pre-wrap break-words rounded-lg bg-white border border-neutral-200 p-3 text-xs text-neutral-700 font-sans leading-relaxed"
                    >
                      {liveMarkdown}
                    </pre>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopyFavorite(fav)}
                        className="btn btn-secondary text-xs py-1.5 px-3"
                      >
                        {copiedFavKey === fav.key ? t('copied') : t('copyMarkdown')}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateFavorites(favorites.filter((item) => item.key !== fav.key))
                        }
                        className="btn btn-secondary text-xs py-1.5 px-3 hover:text-red-600"
                      >
                        {t('removeFavorite')}
                      </button>
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
