'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import { randomInt, shuffle } from '@/utils/random';
import {
  FORMATION_QUOTAS,
  SOCCER_PLAYERS,
  countryCodeToFlag,
  type FormationKey,
  type PlayerEra,
  type PlayerGender,
  type PlayerPosition,
  type PlayerRegion,
  type SoccerPlayer,
} from './soccerPlayersData';

type ToolMode = 'draw' | 'lineup' | 'blindRank' | 'mystery';
type PositionFilter = 'all' | PlayerPosition;
type RegionFilter = 'all' | PlayerRegion;
type EraFilter = 'all' | PlayerEra;
type GenderFilter = 'all' | PlayerGender;

interface LineupResult {
  formation: FormationKey;
  gk: SoccerPlayer[];
  def: SoccerPlayer[];
  mid: SoccerPlayer[];
  fwd: SoccerPlayer[];
}

const POS_BADGE_CLASSES: Record<PlayerPosition, string> = {
  GK: 'bg-amber-100 text-amber-800 border-amber-200',
  DEF: 'bg-sky-100 text-sky-800 border-sky-200',
  MID: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  FWD: 'bg-rose-100 text-rose-800 border-rose-200',
};

const POS_PITCH_CLASSES: Record<PlayerPosition, string> = {
  GK: 'border-amber-300 bg-amber-50/95 text-amber-950',
  DEF: 'border-sky-300 bg-white/95 text-neutral-900',
  MID: 'border-emerald-300 bg-white/95 text-neutral-900',
  FWD: 'border-rose-300 bg-white/95 text-neutral-900',
};

function normalizeGuess(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function RandomSoccerPlayer() {
  const t = useTranslations('tools.randomSoccerPlayer.ui');

  // Mode & filters
  const [mode, setMode] = useState<ToolMode>('draw');
  const [positionFilter, setPositionFilter] = useState<PositionFilter>('all');
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('all');
  const [eraFilter, setEraFilter] = useState<EraFilter>('all');
  const [genderFilter, setGenderFilter] = useState<GenderFilter>('all');

  // Mode 1: Single/Multi Draw
  const [drawCount, setDrawCount] = useState<number>(1);
  const [noRepeat, setNoRepeat] = useState<boolean>(true);
  const [drawnIds, setDrawnIds] = useState<string[]>([]);
  const [drawResults, setDrawResults] = useState<SoccerPlayer[]>([]);
  const [drawNotice, setDrawNotice] = useState<string | null>(null);

  // Mode 2: Starting XI Formation Builder
  const [formation, setFormation] = useState<FormationKey>('4-3-3');
  const [lineup, setLineup] = useState<LineupResult | null>(null);
  const [lineupError, setLineupError] = useState<string | null>(null);

  // Mode 3: 5-Slot Blind Rank Challenge
  const [blindDeck, setBlindDeck] = useState<SoccerPlayer[]>([]);
  const [blindIndex, setBlindIndex] = useState<number>(0);
  const [blindSlots, setBlindSlots] = useState<(SoccerPlayer | null)[]>([
    null,
    null,
    null,
    null,
    null,
  ]);
  const [blindError, setBlindError] = useState<string | null>(null);

  // Mode 4: Mystery Player Clue Quiz
  const [mysteryPlayer, setMysteryPlayer] = useState<SoccerPlayer | null>(null);
  const [cluesShown, setCluesShown] = useState<number>(1);
  const [mysteryRevealed, setMysteryRevealed] = useState<boolean>(false);
  const [mysteryGuess, setMysteryGuess] = useState<string>('');
  const [mysteryFeedback, setMysteryFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [mysterySeenIds, setMysterySeenIds] = useState<string[]>([]);
  const [mysterySolvedCount, setMysterySolvedCount] = useState<number>(0);

  // Pool filtered by Region / Era / Gender (used for Lineup where formation controls positions)
  const baseFilteredPool = useMemo(() => {
    return SOCCER_PLAYERS.filter((p) => {
      if (regionFilter !== 'all' && p.region !== regionFilter) return false;
      if (eraFilter !== 'all' && p.era !== eraFilter) return false;
      if (genderFilter !== 'all' && p.gender !== genderFilter) return false;
      return true;
    });
  }, [regionFilter, eraFilter, genderFilter]);

  // Full filtered pool including Position filter
  const filteredPool = useMemo(() => {
    if (positionFilter === 'all') return baseFilteredPool;
    return baseFilteredPool.filter((p) => p.position === positionFilter);
  }, [baseFilteredPool, positionFilter]);

  const drawnIdSet = useMemo(() => new Set(drawnIds), [drawnIds]);

  const remainingPool = useMemo(() => {
    if (!noRepeat) return filteredPool;
    return filteredPool.filter((p) => !drawnIdSet.has(p.id));
  }, [filteredPool, noRepeat, drawnIdSet]);

  const positionCounts = useMemo(() => {
    const counts: Record<PlayerPosition, number> = { GK: 0, DEF: 0, MID: 0, FWD: 0 };
    for (const p of baseFilteredPool) counts[p.position] += 1;
    return counts;
  }, [baseFilteredPool]);

  const getRegionLabel = (region: PlayerRegion) => {
    const map: Record<PlayerRegion, string> = {
      europe: t('regionEurope'),
      southAmerica: t('regionSouthAmerica'),
      northAmerica: t('regionNorthAmerica'),
      africa: t('regionAfrica'),
      asiaOceania: t('regionAsiaOceania'),
    };
    return map[region];
  };

  const getPositionLabel = (pos: PlayerPosition) => {
    const map: Record<PlayerPosition, string> = {
      GK: t('posGK'),
      DEF: t('posDEF'),
      MID: t('posMID'),
      FWD: t('posFWD'),
    };
    return map[pos];
  };

  const getEraLabel = (era: PlayerEra) => (era === 'active' ? t('eraActive') : t('eraLegend'));
  const getGenderLabel = (gender: PlayerGender) =>
    gender === 'men' ? t('genderMen') : t('genderWomen');

  const resetAllFilters = () => {
    setPositionFilter('all');
    setRegionFilter('all');
    setEraFilter('all');
    setGenderFilter('all');
    setDrawNotice(null);
    setLineupError(null);
    setBlindError(null);
  };

  // ==================== MODE 1 HANDLERS ====================
  const handleDrawPlayers = () => {
    setDrawNotice(null);
    if (filteredPool.length === 0) {
      setDrawResults([]);
      setDrawNotice(t('errorEmptyPool'));
      return;
    }

    let sourcePool = remainingPool;
    let nextDrawnIds = [...drawnIds];

    if (noRepeat && sourcePool.length === 0) {
      // Automatically inform user that pool is exhausted
      setDrawNotice(t('poolExhaustedNotice'));
      return;
    }

    const safeCount = Math.min(drawCount, sourcePool.length);
    const shuffled = shuffle(sourcePool);
    const picked = shuffled.slice(0, safeCount);

    setDrawResults(picked);
    if (noRepeat) {
      nextDrawnIds = [...nextDrawnIds, ...picked.map((p) => p.id)];
      setDrawnIds(nextDrawnIds);
    }
    if (safeCount < drawCount) {
      setDrawNotice(t('partialDrawNotice', { picked: safeCount, requested: drawCount }));
    }
  };

  const handleResetDrawPool = () => {
    setDrawnIds([]);
    setDrawNotice(null);
  };

  // ==================== MODE 2 HANDLERS ====================
  const handleBuildLineup = (targetFormation: FormationKey = formation) => {
    setLineupError(null);
    const quotas = FORMATION_QUOTAS[targetFormation];
    const byPos: Record<PlayerPosition, SoccerPlayer[]> = {
      GK: [],
      DEF: [],
      MID: [],
      FWD: [],
    };
    for (const p of baseFilteredPool) {
      byPos[p.position].push(p);
    }

    const missing: string[] = [];
    (['GK', 'DEF', 'MID', 'FWD'] as PlayerPosition[]).forEach((pos) => {
      if (byPos[pos].length < quotas[pos]) {
        missing.push(`${pos} (${byPos[pos].length}/${quotas[pos]})`);
      }
    });

    if (missing.length > 0) {
      setLineup(null);
      setLineupError(t('errorInsufficientFormation', { missing: missing.join(', ') }));
      return;
    }

    setLineup({
      formation: targetFormation,
      gk: shuffle(byPos.GK).slice(0, quotas.GK),
      def: shuffle(byPos.DEF).slice(0, quotas.DEF),
      mid: shuffle(byPos.MID).slice(0, quotas.MID),
      fwd: shuffle(byPos.FWD).slice(0, quotas.FWD),
    });
  };

  const handleRerollSlot = (pos: PlayerPosition, index: number) => {
    if (!lineup) return;
    const usedIds = new Set(
      [...lineup.gk, ...lineup.def, ...lineup.mid, ...lineup.fwd].map((p) => p.id),
    );
    const candidates = baseFilteredPool.filter((p) => p.position === pos && !usedIds.has(p.id));
    if (candidates.length === 0) return;

    const replacement = candidates[randomInt(candidates.length)];
    const keyMap: Record<PlayerPosition, 'gk' | 'def' | 'mid' | 'fwd'> = {
      GK: 'gk',
      DEF: 'def',
      MID: 'mid',
      FWD: 'fwd',
    };
    const prop = keyMap[pos];
    const updatedRow = [...lineup[prop]];
    updatedRow[index] = replacement;
    setLineup({ ...lineup, [prop]: updatedRow });
  };

  // ==================== MODE 3 HANDLERS ====================
  const handleStartBlindRank = () => {
    setBlindError(null);
    if (filteredPool.length < 5) {
      setBlindDeck([]);
      setBlindSlots([null, null, null, null, null]);
      setBlindError(t('errorNeedFivePlayers', { count: filteredPool.length }));
      return;
    }
    const picked = shuffle(filteredPool).slice(0, 5);
    setBlindDeck(picked);
    setBlindIndex(0);
    setBlindSlots([null, null, null, null, null]);
  };

  const handlePlaceBlindRank = (slotIndex: number) => {
    if (blindSlots[slotIndex] !== null) return;
    const current = blindDeck[blindIndex];
    if (!current) return;
    const nextSlots = [...blindSlots];
    nextSlots[slotIndex] = current;
    setBlindSlots(nextSlots);
    setBlindIndex((prev) => prev + 1);
  };

  const blindCompleted = blindDeck.length === 5 && blindSlots.every((slot) => slot !== null);
  const currentBlindPlayer = !blindCompleted && blindDeck.length === 5 ? blindDeck[blindIndex] : null;

  // ==================== MODE 4 HANDLERS ====================
  const handleStartMystery = () => {
    if (filteredPool.length === 0) {
      setMysteryPlayer(null);
      return;
    }
    const seenSet = new Set(mysterySeenIds);
    let candidates = filteredPool.filter((p) => !seenSet.has(p.id));
    let nextSeen = [...mysterySeenIds];
    if (candidates.length === 0) {
      candidates = filteredPool;
      nextSeen = [];
    }
    const chosen = candidates[randomInt(candidates.length)];
    setMysteryPlayer(chosen);
    setCluesShown(1);
    setMysteryRevealed(false);
    setMysteryGuess('');
    setMysteryFeedback(null);
    setMysterySeenIds([...nextSeen, chosen.id]);
  };

  const handleCheckMysteryGuess = () => {
    if (!mysteryPlayer || mysteryRevealed) return;
    const guessNorm = normalizeGuess(mysteryGuess);
    if (!guessNorm) return;
    const nameNorm = normalizeGuess(mysteryPlayer.name);
    const tokens = nameNorm.split(' ').filter((token) => token.length >= 3);
    const isMatch =
      guessNorm === nameNorm ||
      (guessNorm.length >= 4 && nameNorm.includes(guessNorm)) ||
      tokens.some((token) => token === guessNorm);

    if (isMatch) {
      setMysteryFeedback('correct');
      setMysteryRevealed(true);
      setCluesShown(4);
      setMysterySolvedCount((c) => c + 1);
    } else {
      setMysteryFeedback('wrong');
    }
  };

  // ==================== EXPORT HELPERS ====================
  const getDrawText = () =>
    drawResults
      .map(
        (p, idx) =>
          `${idx + 1}. ${p.name} [${p.position}] — ${p.country} (${getEraLabel(p.era)}, ${getGenderLabel(p.gender)}) · ${p.club} · ${p.honors}`,
      )
      .join('\n');

  const getDrawCsv = () => {
    const header = [
      t('csvIndex'),
      t('csvPlayer'),
      t('csvPosition'),
      t('csvCountry'),
      t('csvEra'),
      t('csvGender'),
      t('csvClub'),
      t('csvHonors'),
    ]
      .map(csvCell)
      .join(',');
    const rows = drawResults.map((p, idx) =>
      [
        String(idx + 1),
        p.name,
        p.position,
        p.country,
        getEraLabel(p.era),
        getGenderLabel(p.gender),
        p.club,
        p.honors,
      ]
        .map(csvCell)
        .join(','),
    );
    return [header, ...rows].join('\n');
  };

  const lineupFlat = useMemo(() => {
    if (!lineup) return [];
    return [...lineup.gk, ...lineup.def, ...lineup.mid, ...lineup.fwd];
  }, [lineup]);

  const getLineupText = () => {
    if (!lineup) return '';
    const lines = [
      `${t('lineupExportHeader', { formation: lineup.formation })}`,
      ...lineupFlat.map(
        (p, idx) => `${idx + 1}. [${p.position}] ${p.name} — ${p.country} · ${p.club}`,
      ),
    ];
    return lines.join('\n');
  };

  const getLineupCsv = () => {
    if (!lineup) return '';
    const header = [
      t('csvIndex'),
      t('csvPosition'),
      t('csvPlayer'),
      t('csvCountry'),
      t('csvEra'),
      t('csvGender'),
      t('csvClub'),
      t('csvHonors'),
    ]
      .map(csvCell)
      .join(',');
    const rows = lineupFlat.map((p, idx) =>
      [
        String(idx + 1),
        p.position,
        p.name,
        p.country,
        getEraLabel(p.era),
        getGenderLabel(p.gender),
        p.club,
        p.honors,
      ]
        .map(csvCell)
        .join(','),
    );
    return [header, ...rows].join('\n');
  };

  const getBlindRankText = () =>
    blindSlots
      .map((p, idx) =>
        p ? `#${idx + 1} ${p.name} [${p.position}] — ${p.country} · ${p.club}` : `#${idx + 1} —`,
      )
      .join('\n');

  const getBlindRankCsv = () => {
    const header = [t('csvRank'), t('csvPlayer'), t('csvPosition'), t('csvCountry'), t('csvClub')]
      .map(csvCell)
      .join(',');
    const rows = blindSlots.map((p, idx) =>
      [String(idx + 1), p?.name ?? '', p?.position ?? '', p?.country ?? '', p?.club ?? '']
        .map(csvCell)
        .join(','),
    );
    return [header, ...rows].join('\n');
  };

  const selectClass =
    'w-full min-w-0 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-800 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100';

  return (
    <div className="space-y-6 min-w-0">
      {/* Mode Switcher */}
      <div className="min-w-0">
        <OptionToggle<ToolMode>
          label={t('modeLabel')}
          value={mode}
          onChange={(next) => {
            setMode(next);
            setDrawNotice(null);
            setLineupError(null);
            setBlindError(null);
          }}
          options={[
            { value: 'draw', label: t('modeDraw') },
            { value: 'lineup', label: t('modeLineup') },
            { value: 'blindRank', label: t('modeBlindRank') },
            { value: 'mystery', label: t('modeMystery') },
          ]}
        />
      </div>

      {/* Shared Filters Panel */}
      <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 space-y-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div dir="auto" className="text-sm font-semibold text-neutral-800 break-words">
            {t('filtersTitle')}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              dir="auto"
              className="rounded-full bg-white border border-neutral-200 px-2.5 py-0.5 text-xs font-medium text-neutral-700"
            >
              {mode === 'lineup'
                ? t('eligiblePoolCount', { count: baseFilteredPool.length })
                : t('eligiblePoolCount', { count: filteredPool.length })}
            </span>
            {(positionFilter !== 'all' ||
              regionFilter !== 'all' ||
              eraFilter !== 'all' ||
              genderFilter !== 'all') && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-xs font-medium text-primary-700 hover:underline"
              >
                {t('resetFilters')}
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 min-w-0">
          {/* Position Filter (disabled/informational in Lineup mode since formation dictates quotas) */}
          <div className="min-w-0 space-y-1">
            <label htmlFor="soccer-pos-filter" className="block text-xs font-medium text-neutral-600">
              {t('filterPosition')}
            </label>
            <select
              id="soccer-pos-filter"
              value={mode === 'lineup' ? 'all' : positionFilter}
              disabled={mode === 'lineup'}
              onChange={(e) => setPositionFilter(e.target.value as PositionFilter)}
              className={`${selectClass} disabled:bg-neutral-100 disabled:text-neutral-500`}
            >
              <option value="all">{t('filterAllPositions')}</option>
              <option value="GK">{t('posGK')}</option>
              <option value="DEF">{t('posDEF')}</option>
              <option value="MID">{t('posMID')}</option>
              <option value="FWD">{t('posFWD')}</option>
            </select>
          </div>

          {/* Region Filter */}
          <div className="min-w-0 space-y-1">
            <label htmlFor="soccer-region-filter" className="block text-xs font-medium text-neutral-600">
              {t('filterRegion')}
            </label>
            <select
              id="soccer-region-filter"
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value as RegionFilter)}
              className={selectClass}
            >
              <option value="all">{t('filterAllRegions')}</option>
              <option value="europe">{t('regionEurope')}</option>
              <option value="southAmerica">{t('regionSouthAmerica')}</option>
              <option value="northAmerica">{t('regionNorthAmerica')}</option>
              <option value="africa">{t('regionAfrica')}</option>
              <option value="asiaOceania">{t('regionAsiaOceania')}</option>
            </select>
          </div>

          {/* Era Filter */}
          <div className="min-w-0 space-y-1">
            <label htmlFor="soccer-era-filter" className="block text-xs font-medium text-neutral-600">
              {t('filterEra')}
            </label>
            <select
              id="soccer-era-filter"
              value={eraFilter}
              onChange={(e) => setEraFilter(e.target.value as EraFilter)}
              className={selectClass}
            >
              <option value="all">{t('filterAllEras')}</option>
              <option value="active">{t('eraActive')}</option>
              <option value="legend">{t('eraLegend')}</option>
            </select>
          </div>

          {/* Gender Filter */}
          <div className="min-w-0 space-y-1">
            <label htmlFor="soccer-gender-filter" className="block text-xs font-medium text-neutral-600">
              {t('filterGender')}
            </label>
            <select
              id="soccer-gender-filter"
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value as GenderFilter)}
              className={selectClass}
            >
              <option value="all">{t('filterAllGenders')}</option>
              <option value="men">{t('genderMen')}</option>
              <option value="women">{t('genderWomen')}</option>
            </select>
          </div>
        </div>
      </div>

      {/* ==================== MODE 1: SINGLE / MULTI DRAW ==================== */}
      {mode === 'draw' && (
        <div className="space-y-5 min-w-0">
          <div className="flex flex-wrap items-end justify-between gap-4 min-w-0">
            <div className="flex flex-wrap items-end gap-4 min-w-0">
              <NumberStepper
                label={t('drawCountLabel')}
                value={drawCount}
                onChange={setDrawCount}
                min={1}
                max={11}
              />
              <div className="flex flex-wrap gap-1.5 pb-1">
                {[1, 3, 5, 11].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setDrawCount(preset)}
                    className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      drawCount === preset
                        ? 'border-primary-600 bg-primary-50 text-primary-700'
                        : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
                    }`}
                  >
                    <span dir="ltr">{preset}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 min-w-0">
              <label className="inline-flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={noRepeat}
                  onChange={(e) => setNoRepeat(e.target.checked)}
                  className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                />
                <span dir="auto">{t('noRepeatLabel')}</span>
              </label>
              {noRepeat && drawnIds.length > 0 && (
                <button
                  type="button"
                  onClick={handleResetDrawPool}
                  className="btn btn-secondary text-xs py-1.5 px-3"
                >
                  {t('resetPoolButton', { remaining: remainingPool.length })}
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleDrawPlayers}
              className="btn btn-primary px-6 py-2.5 text-sm sm:text-base font-semibold"
            >
              {drawCount === 1
                ? t('drawOneButton')
                : t('drawManyButton', { count: drawCount })}
            </button>
            {noRepeat && (
              <span dir="auto" className="text-xs text-neutral-500">
                {t('remainingInPool', {
                  remaining: remainingPool.length,
                  total: filteredPool.length,
                })}
              </span>
            )}
          </div>

          {drawNotice && (
            <div
              role="status"
              dir="auto"
              className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900 break-words"
            >
              {drawNotice}
            </div>
          )}

          {/* Results Area */}
          <div aria-live="polite" className="space-y-4 min-w-0">
            {drawResults.length === 0 ? (
              <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50/50 p-6 text-center">
                <p dir="auto" className="text-sm text-neutral-500 break-words">
                  {t('emptyDrawState')}
                </p>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                  <div dir="auto" className="text-sm font-semibold text-neutral-800">
                    {t('drawResultsHeading', { count: drawResults.length })}
                  </div>
                  <ResultToolbar
                    getText={getDrawText}
                    getCsv={getDrawCsv}
                    fileName="random_soccer_players"
                    labels={{
                      copy: t('copyButton'),
                      copied: t('copied'),
                      exportTxt: t('exportTxt'),
                      exportCsv: t('exportCsv'),
                    }}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
                  {drawResults.map((player, idx) => (
                    <article
                      key={`${player.id}-${idx}`}
                      className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm min-w-0 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2 min-w-0">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-lg shrink-0" aria-hidden="true">
                              {countryCodeToFlag(player.countryCode)}
                            </span>
                            <h3
                              dir="auto"
                              className="text-base sm:text-lg font-bold text-neutral-900 break-words"
                            >
                              {player.name}
                            </h3>
                          </div>
                          <p dir="auto" className="mt-0.5 text-xs text-neutral-500 break-words">
                            {player.country} · {getRegionLabel(player.region)}
                          </p>
                        </div>
                        <span
                          dir="ltr"
                          className={`shrink-0 rounded-md border px-2 py-0.5 text-xs font-bold ${POS_BADGE_CLASSES[player.position]}`}
                        >
                          {player.position}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-700">
                          {getEraLabel(player.era)}
                        </span>
                        <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-700">
                          {getGenderLabel(player.gender)}
                        </span>
                        <span
                          dir="auto"
                          className="rounded-full bg-primary-50 px-2 py-0.5 text-xs font-medium text-primary-700 break-words"
                        >
                          {player.club}
                        </span>
                      </div>

                      <p dir="auto" className="text-xs text-neutral-600 leading-relaxed break-words">
                        <span className="font-semibold text-neutral-700">{t('honorsLabel')}: </span>
                        {player.honors}
                      </p>
                    </article>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ==================== MODE 2: STARTING XI FORMATION BUILDER ==================== */}
      {mode === 'lineup' && (
        <div className="space-y-5 min-w-0">
          <div className="flex flex-wrap items-end justify-between gap-4 min-w-0">
            <OptionToggle<FormationKey>
              label={t('formationLabel')}
              value={formation}
              onChange={(next) => {
                setFormation(next);
                if (lineup) handleBuildLineup(next);
              }}
              options={[
                { value: '4-3-3', label: '4-3-3' },
                { value: '4-4-2', label: '4-4-2' },
                { value: '3-5-2', label: '3-5-2' },
              ]}
            />
            <button
              type="button"
              onClick={() => handleBuildLineup(formation)}
              className="btn btn-primary px-6 py-2.5 text-sm sm:text-base font-semibold"
            >
              {t('buildLineupButton', { formation })}
            </button>
          </div>

          {/* Position Quota Availability Badges */}
          <div className="flex flex-wrap gap-2 text-xs text-neutral-600" dir="ltr">
            {(['GK', 'DEF', 'MID', 'FWD'] as PlayerPosition[]).map((pos) => {
              const need = FORMATION_QUOTAS[formation][pos];
              const have = positionCounts[pos];
              const ok = have >= need;
              return (
                <span
                  key={pos}
                  className={`rounded-md border px-2 py-1 font-mono ${
                    ok
                      ? 'border-neutral-200 bg-white text-neutral-700'
                      : 'border-rose-200 bg-rose-50 text-rose-700 font-semibold'
                  }`}
                >
                  {pos}: {have}/{need}
                </span>
              );
            })}
          </div>

          {lineupError && (
            <div
              role="alert"
              dir="auto"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-900 break-words flex flex-wrap items-center justify-between gap-2"
            >
              <span>{lineupError}</span>
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-xs font-semibold text-rose-800 underline"
              >
                {t('resetFilters')}
              </button>
            </div>
          )}

          <div aria-live="polite" className="space-y-4 min-w-0">
            {!lineup ? (
              <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50/50 p-6 text-center">
                <p dir="auto" className="text-sm text-neutral-500 break-words">
                  {t('emptyLineupState')}
                </p>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                  <div dir="auto" className="text-sm font-semibold text-neutral-800">
                    {t('lineupResultTitle', { formation: lineup.formation })}
                  </div>
                  <ResultToolbar
                    getText={getLineupText}
                    getCsv={getLineupCsv}
                    fileName={`random_soccer_xi_${lineup.formation}`}
                    labels={{
                      copy: t('copyButton'),
                      copied: t('copied'),
                      exportTxt: t('exportTxt'),
                      exportCsv: t('exportCsv'),
                    }}
                  />
                </div>

                {/* Visual Tactical Pitch (always LTR, zero overflow at 320px) */}
                <div
                  dir="ltr"
                  className="relative overflow-hidden rounded-2xl border-2 border-emerald-700 bg-gradient-to-b from-emerald-700 via-emerald-600 to-emerald-700 p-3 sm:p-5 text-white shadow-inner space-y-3 sm:space-y-4"
                >
                  <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-emerald-100/90 border-b border-white/20 pb-2">
                    <span>XI · {lineup.formation}</span>
                    <span>{t('pitchClickHint')}</span>
                  </div>

                  {(
                    [
                      { pos: 'FWD' as PlayerPosition, players: lineup.fwd },
                      { pos: 'MID' as PlayerPosition, players: lineup.mid },
                      { pos: 'DEF' as PlayerPosition, players: lineup.def },
                      { pos: 'GK' as PlayerPosition, players: lineup.gk },
                    ] as const
                  ).map((line) => (
                    <div
                      key={line.pos}
                      className="flex flex-wrap items-stretch justify-center gap-1.5 sm:gap-2.5"
                    >
                      {line.players.map((player, idx) => (
                        <button
                          key={`${player.id}-${idx}`}
                          type="button"
                          onClick={() => handleRerollSlot(line.pos, idx)}
                          title={t('rerollSlotTitle', { name: player.name })}
                          className={`group flex flex-col items-center justify-center rounded-xl border px-2 py-2 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-md min-w-[78px] max-w-[132px] flex-1 basis-[82px] sm:basis-[110px] ${POS_PITCH_CLASSES[line.pos]}`}
                        >
                          <span className="text-[10px] font-bold uppercase tracking-wide opacity-75">
                            {line.pos} {countryCodeToFlag(player.countryCode)}
                          </span>
                          <span className="mt-0.5 text-xs font-bold leading-tight break-words w-full">
                            {player.name}
                          </span>
                          <span className="mt-0.5 text-[10px] text-neutral-500 truncate w-full">
                            {player.country}
                          </span>
                        </button>
                      ))}
                    </div>
                  ))}
                </div>

                {/* Full XI Roster Table */}
                <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-neutral-200 bg-neutral-50">
                        <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                          {t('csvPosition')}
                        </th>
                        <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                          {t('csvPlayer')}
                        </th>
                        <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                          {t('csvCountry')}
                        </th>
                        <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                          {t('csvClub')}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {lineupFlat.map((player) => (
                        <tr key={player.id}>
                          <td className="px-3 py-2 text-start whitespace-nowrap">
                            <span
                              dir="ltr"
                              className={`inline-block rounded border px-1.5 py-0.5 text-xs font-bold ${POS_BADGE_CLASSES[player.position]}`}
                            >
                              {player.position}
                            </span>
                          </td>
                          <td dir="auto" className="px-3 py-2 text-start font-medium text-neutral-900 break-words">
                            {player.name}
                          </td>
                          <td dir="auto" className="px-3 py-2 text-start text-neutral-700 whitespace-nowrap">
                            {countryCodeToFlag(player.countryCode)} {player.country}
                          </td>
                          <td dir="auto" className="px-3 py-2 text-start text-neutral-600 break-words">
                            {player.club}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ==================== MODE 3: 5-SLOT BLIND RANK CHALLENGE ==================== */}
      {mode === 'blindRank' && (
        <div className="space-y-5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
            <p dir="auto" className="text-sm text-neutral-600 break-words">
              {t('blindRankInstructions')}
            </p>
            <button
              type="button"
              onClick={handleStartBlindRank}
              className="btn btn-primary px-5 py-2.5 text-sm font-semibold"
            >
              {blindDeck.length === 0 ? t('startBlindRankButton') : t('restartBlindRankButton')}
            </button>
          </div>

          {blindError && (
            <div
              role="alert"
              dir="auto"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-900 break-words"
            >
              {blindError}
            </div>
          )}

          <div aria-live="polite" className="space-y-4 min-w-0">
            {blindDeck.length === 0 ? (
              <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50/50 p-6 text-center">
                <p dir="auto" className="text-sm text-neutral-500 break-words">
                  {t('emptyBlindRankState')}
                </p>
              </div>
            ) : (
              <>
                {currentBlindPlayer && (
                  <div className="rounded-xl border-2 border-primary-300 bg-primary-50/60 p-4 sm:p-5 space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-primary-700">
                        {t('blindRankTurnLabel', { step: blindIndex + 1, total: 5 })}
                      </span>
                      <span
                        dir="ltr"
                        className={`rounded-md border px-2 py-0.5 text-xs font-bold ${POS_BADGE_CLASSES[currentBlindPlayer.position]}`}
                      >
                        {currentBlindPlayer.position}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-2xl shrink-0" aria-hidden="true">
                        {countryCodeToFlag(currentBlindPlayer.countryCode)}
                      </span>
                      <div className="min-w-0">
                        <div dir="auto" className="text-xl font-bold text-neutral-900 break-words">
                          {currentBlindPlayer.name}
                        </div>
                        <div dir="auto" className="text-xs text-neutral-600 break-words">
                          {currentBlindPlayer.country} · {currentBlindPlayer.club} ·{' '}
                          {getEraLabel(currentBlindPlayer.era)}
                        </div>
                      </div>
                    </div>
                    <p dir="auto" className="text-xs text-primary-900/80 break-words">
                      {t('blindRankPickSlotPrompt')}
                    </p>
                  </div>
                )}

                {blindCompleted && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                    <span dir="auto" className="text-sm font-semibold text-emerald-900">
                      {t('blindRankCompleteBanner')}
                    </span>
                    <ResultToolbar
                      getText={getBlindRankText}
                      getCsv={getBlindRankCsv}
                      fileName="soccer_blind_rank_top5"
                      labels={{
                        copy: t('copyButton'),
                        copied: t('copied'),
                        exportTxt: t('exportTxt'),
                        exportCsv: t('exportCsv'),
                      }}
                    />
                  </div>
                )}

                <div className="space-y-2 min-w-0">
                  {blindSlots.map((slotPlayer, idx) => {
                    const isOpen = slotPlayer === null && currentBlindPlayer !== null;
                    return (
                      <div
                        key={idx}
                        className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 transition-colors min-w-0 ${
                          slotPlayer
                            ? 'border-neutral-200 bg-white'
                            : 'border-dashed border-neutral-300 bg-neutral-50/60'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <span
                            dir="ltr"
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-neutral-900 text-sm font-bold text-white"
                          >
                            #{idx + 1}
                          </span>
                          {slotPlayer ? (
                            <div className="min-w-0">
                              <div dir="auto" className="font-bold text-neutral-900 break-words">
                                {countryCodeToFlag(slotPlayer.countryCode)} {slotPlayer.name}
                              </div>
                              <div dir="auto" className="text-xs text-neutral-500 break-words">
                                {slotPlayer.position} · {slotPlayer.country} · {slotPlayer.club}
                              </div>
                            </div>
                          ) : (
                            <span dir="auto" className="text-sm text-neutral-400">
                              {t('blindSlotEmpty')}
                            </span>
                          )}
                        </div>

                        {isOpen && (
                          <button
                            type="button"
                            onClick={() => handlePlaceBlindRank(idx)}
                            className="btn btn-secondary text-xs py-1.5 px-3 shrink-0"
                          >
                            {t('lockRankButton', { rank: idx + 1 })}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ==================== MODE 4: MYSTERY PLAYER CLUE QUIZ ==================== */}
      {mode === 'mystery' && (
        <div className="space-y-5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleStartMystery}
                className="btn btn-primary px-5 py-2.5 text-sm font-semibold"
              >
                {mysteryPlayer ? t('nextMysteryButton') : t('startMysteryButton')}
              </button>
              {mysteryPlayer && !mysteryRevealed && cluesShown < 4 && (
                <button
                  type="button"
                  onClick={() => setCluesShown((c) => Math.min(4, c + 1))}
                  className="btn btn-secondary px-4 py-2.5 text-sm font-medium"
                >
                  {t('revealNextClueButton', { step: cluesShown + 1, total: 4 })}
                </button>
              )}
              {mysteryPlayer && !mysteryRevealed && (
                <button
                  type="button"
                  onClick={() => {
                    setCluesShown(4);
                    setMysteryRevealed(true);
                  }}
                  className="btn btn-secondary px-4 py-2.5 text-sm font-medium"
                >
                  {t('revealAnswerButton')}
                </button>
              )}
            </div>
            <span
              dir="auto"
              className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-medium text-neutral-700"
            >
              {t('mysteryScoreLabel', { count: mysterySolvedCount })}
            </span>
          </div>

          <div aria-live="polite" className="space-y-4 min-w-0">
            {!mysteryPlayer ? (
              <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50/50 p-6 text-center">
                <p dir="auto" className="text-sm text-neutral-500 break-words">
                  {t('emptyMysteryState')}
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-5 space-y-4 min-w-0">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
                  {/* Clue 1: Region & Nationality */}
                  <div className="rounded-lg border border-primary-100 bg-primary-50/40 p-3 min-w-0">
                    <div dir="auto" className="text-xs font-semibold text-primary-700">
                      {t('clue1Label')}
                    </div>
                    <div dir="auto" className="mt-1 text-sm font-bold text-neutral-900 break-words">
                      {countryCodeToFlag(mysteryPlayer.countryCode)} {mysteryPlayer.country} (
                      {getRegionLabel(mysteryPlayer.region)})
                    </div>
                  </div>

                  {/* Clue 2: Position & Division */}
                  <div
                    className={`rounded-lg border p-3 min-w-0 ${
                      cluesShown >= 2
                        ? 'border-primary-100 bg-primary-50/40'
                        : 'border-dashed border-neutral-200 bg-neutral-50'
                    }`}
                  >
                    <div dir="auto" className="text-xs font-semibold text-neutral-600">
                      {t('clue2Label')}
                    </div>
                    <div dir="auto" className="mt-1 text-sm font-bold text-neutral-900 break-words">
                      {cluesShown >= 2
                        ? `${getPositionLabel(mysteryPlayer.position)} (${mysteryPlayer.position}) · ${getGenderLabel(mysteryPlayer.gender)}`
                        : t('clueLocked')}
                    </div>
                  </div>

                  {/* Clue 3: Era & Representative Club */}
                  <div
                    className={`rounded-lg border p-3 min-w-0 ${
                      cluesShown >= 3
                        ? 'border-primary-100 bg-primary-50/40'
                        : 'border-dashed border-neutral-200 bg-neutral-50'
                    }`}
                  >
                    <div dir="auto" className="text-xs font-semibold text-neutral-600">
                      {t('clue3Label')}
                    </div>
                    <div dir="auto" className="mt-1 text-sm font-bold text-neutral-900 break-words">
                      {cluesShown >= 3
                        ? `${getEraLabel(mysteryPlayer.era)} · ${mysteryPlayer.club}`
                        : t('clueLocked')}
                    </div>
                  </div>

                  {/* Clue 4: Career Honors */}
                  <div
                    className={`rounded-lg border p-3 min-w-0 ${
                      cluesShown >= 4
                        ? 'border-primary-100 bg-primary-50/40'
                        : 'border-dashed border-neutral-200 bg-neutral-50'
                    }`}
                  >
                    <div dir="auto" className="text-xs font-semibold text-neutral-600">
                      {t('clue4Label')}
                    </div>
                    <div dir="auto" className="mt-1 text-sm font-bold text-neutral-900 break-words">
                      {cluesShown >= 4 ? mysteryPlayer.honors : t('clueLocked')}
                    </div>
                  </div>
                </div>

                {/* Guess Form */}
                {!mysteryRevealed && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleCheckMysteryGuess();
                    }}
                    className="flex flex-wrap gap-2 pt-1 min-w-0"
                  >
                    <input
                      type="text"
                      value={mysteryGuess}
                      onChange={(e) => {
                        setMysteryGuess(e.target.value);
                        setMysteryFeedback(null);
                      }}
                      placeholder={t('guessPlaceholder')}
                      aria-label={t('guessPlaceholder')}
                      className="flex-1 min-w-[180px] rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
                    />
                    <button
                      type="submit"
                      className="btn btn-primary px-4 py-2 text-sm font-medium shrink-0"
                    >
                      {t('checkGuessButton')}
                    </button>
                  </form>
                )}

                {mysteryFeedback === 'wrong' && !mysteryRevealed && (
                  <p dir="auto" className="text-xs font-medium text-rose-600">
                    {t('guessWrongMessage')}
                  </p>
                )}

                {mysteryRevealed && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-1.5">
                    <div dir="auto" className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                      {mysteryFeedback === 'correct'
                        ? t('guessCorrectBanner')
                        : t('mysteryAnswerBanner')}
                    </div>
                    <div dir="auto" className="text-xl font-bold text-emerald-950 break-words">
                      {countryCodeToFlag(mysteryPlayer.countryCode)} {mysteryPlayer.name}
                    </div>
                    <p dir="auto" className="text-xs text-emerald-900/90 break-words">
                      {mysteryPlayer.position} · {mysteryPlayer.country} · {mysteryPlayer.club} ·{' '}
                      {mysteryPlayer.honors}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
