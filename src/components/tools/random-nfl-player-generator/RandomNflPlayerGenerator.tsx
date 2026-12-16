'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  createBlindRankQueue,
  DEFENSE_POSITIONS,
  drawRandomNflPlayers,
  drawStartingNflLineup,
  filterNflPlayers,
  NFL_CONFERENCES,
  NFL_ERAS,
  NFL_PLAYERS,
  NFL_POSITIONS,
  OFFENSE_POSITIONS,
  type LineupSlotResult,
  type NflConference,
  type NflEra,
  type NflHonor,
  type NflHonorFilter,
  type NflPlayer,
  type NflPlayerFilters,
  type NflPosition,
  type NflSide,
} from '@/utils/nflPlayers';

type GeneratorMode = 'single' | 'lineup' | 'blindRank';

interface BlindRankState {
  queue: NflPlayer[];
  currentIndex: number;
  rankings: (NflPlayer | null)[];
}

const DEFAULT_FILTERS: NflPlayerFilters = {
  side: 'all',
  positions: [],
  era: 'all',
  conference: 'all',
  honor: 'all',
};

const BLIND_RANK_SIZE = 10;

const POSITION_BADGE_CLASSES: Record<NflPosition, string> = {
  QB: 'bg-rose-50 text-rose-700 border-rose-200',
  RB: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  WR: 'bg-sky-50 text-sky-700 border-sky-200',
  TE: 'bg-amber-50 text-amber-700 border-amber-200',
  OL: 'bg-stone-100 text-stone-700 border-stone-300',
  DL: 'bg-orange-50 text-orange-700 border-orange-200',
  LB: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  DB: 'bg-purple-50 text-purple-700 border-purple-200',
};

export function RandomNflPlayerGenerator() {
  const t = useTranslations('tools.randomNflPlayerGenerator.ui');

  const [mode, setMode] = useState<GeneratorMode>('single');
  const [drawCount, setDrawCount] = useState<number>(1);
  const [lineupSide, setLineupSide] = useState<NflSide>('offense');
  const [filters, setFilters] = useState<NflPlayerFilters>(DEFAULT_FILTERS);

  const [singleResult, setSingleResult] = useState<NflPlayer[] | null>(null);
  const [lockedSingleIndices, setLockedSingleIndices] = useState<number[]>([]);

  const [lineupResult, setLineupResult] = useState<LineupSlotResult[] | null>(null);
  const [lockedSlotKeys, setLockedSlotKeys] = useState<string[]>([]);

  const [blindRank, setBlindRank] = useState<BlindRankState | null>(null);
  const [error, setError] = useState<string | null>(null);

  const matchingPool = useMemo(() => {
    if (mode === 'lineup') {
      return filterNflPlayers(filters, { forceSide: lineupSide });
    }
    return filterNflPlayers(filters);
  }, [filters, mode, lineupSide]);

  const visiblePositions = useMemo(() => {
    if (filters.side === 'offense') return OFFENSE_POSITIONS;
    if (filters.side === 'defense') return DEFENSE_POSITIONS;
    return NFL_POSITIONS;
  }, [filters.side]);

  const hasActiveFilters =
    filters.side !== 'all' ||
    filters.positions.length > 0 ||
    filters.era !== 'all' ||
    filters.conference !== 'all' ||
    filters.honor !== 'all';

  const getPositionName = (pos: NflPosition) => t(`pos_${pos}`);
  const getSideLabel = (side: NflSide) => (side === 'offense' ? t('sideOffense') : t('sideDefense'));
  const getHonorLabel = (honor: NflHonor) => t(`honor_${honor}`);
  const getStatusLabel = (status: NflPlayer['status']) =>
    status === 'active' ? t('statusActive') : t('statusLegend');

  const handleSideChange = (nextSide: NflSide | 'all') => {
    setFilters((prev) => {
      const allowed =
        nextSide === 'offense'
          ? OFFENSE_POSITIONS
          : nextSide === 'defense'
          ? DEFENSE_POSITIONS
          : NFL_POSITIONS;
      return {
        ...prev,
        side: nextSide,
        positions: prev.positions.filter((pos) => allowed.includes(pos)),
      };
    });
    setError(null);
  };

  const togglePosition = (pos: NflPosition) => {
    setFilters((prev) => {
      const exists = prev.positions.includes(pos);
      const nextPositions = exists
        ? prev.positions.filter((item) => item !== pos)
        : [...prev.positions, pos];
      return { ...prev, positions: nextPositions };
    });
    setError(null);
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setError(null);
  };

  const handleUnlockAll = () => {
    if (mode === 'single') {
      setLockedSingleIndices([]);
    } else if (mode === 'lineup') {
      setLockedSlotKeys([]);
    }
  };

  const handleClearResults = () => {
    setSingleResult(null);
    setLockedSingleIndices([]);
    setLineupResult(null);
    setLockedSlotKeys([]);
    setBlindRank(null);
    setError(null);
  };

  const toggleSingleLock = (index: number) => {
    setLockedSingleIndices((prev) =>
      prev.includes(index) ? prev.filter((item) => item !== index) : [...prev, index]
    );
  };

  const toggleSlotLock = (slotKey: string) => {
    setLockedSlotKeys((prev) =>
      prev.includes(slotKey) ? prev.filter((item) => item !== slotKey) : [...prev, slotKey]
    );
  };

  const handleGenerate = () => {
    setError(null);

    if (matchingPool.length === 0) {
      setError(t('errorNoMatch'));
      return;
    }

    if (mode === 'single') {
      const lockedMap = new Map<number, NflPlayer>();
      if (singleResult) {
        lockedSingleIndices.forEach((idx) => {
          const existing = singleResult[idx];
          if (existing && idx < drawCount) {
            lockedMap.set(idx, existing);
          }
        });
      }
      const nextPlayers = drawRandomNflPlayers(matchingPool, drawCount, lockedMap);
      setSingleResult(nextPlayers);
      setLockedSingleIndices((prev) => prev.filter((idx) => idx < nextPlayers.length));
      setLineupResult(null);
      setBlindRank(null);
      return;
    }

    if (mode === 'lineup') {
      const lockedMap = new Map<string, NflPlayer>();
      if (lineupResult) {
        for (const slot of lineupResult) {
          if (slot.player && lockedSlotKeys.includes(slot.slotKey)) {
            lockedMap.set(slot.slotKey, slot.player);
          }
        }
      }
      const slots = drawStartingNflLineup(matchingPool, lineupSide, lockedMap);
      setLineupResult(slots);
      setLockedSlotKeys((prev) =>
        prev.filter((key) => slots.some((slot) => slot.slotKey === key && slot.player !== null))
      );
      setSingleResult(null);
      setBlindRank(null);
      return;
    }

    // Blind Rank 1-10 mode
    if (matchingPool.length < BLIND_RANK_SIZE) {
      setError(t('errorBlindRankPool', { count: matchingPool.length }));
      return;
    }
    const queue = createBlindRankQueue(matchingPool, BLIND_RANK_SIZE);
    setBlindRank({
      queue,
      currentIndex: 0,
      rankings: Array.from({ length: BLIND_RANK_SIZE }, () => null),
    });
    setSingleResult(null);
    setLineupResult(null);
  };

  const handlePlaceBlindRank = (rankIndex: number) => {
    if (!blindRank) return;
    if (blindRank.currentIndex >= blindRank.queue.length) return;
    if (blindRank.rankings[rankIndex] !== null) return;

    const currentPlayer = blindRank.queue[blindRank.currentIndex];
    const nextRankings = [...blindRank.rankings];
    nextRankings[rankIndex] = currentPlayer;

    setBlindRank({
      queue: blindRank.queue,
      currentIndex: blindRank.currentIndex + 1,
      rankings: nextRankings,
    });
  };

  const formatHonors = (player: NflPlayer): string => {
    const labels: string[] = [];
    if (player.superBowl) labels.push(t('honor_superBowl'));
    player.honors.forEach((honor) => {
      if (honor !== 'superBowl') {
        labels.push(getHonorLabel(honor));
      }
    });
    return labels.length > 0 ? labels.join(', ') : getStatusLabel(player.status);
  };

  const formatPlayerLine = (prefix: string, player: NflPlayer): string =>
    `${prefix} ${player.name} (${player.position}) — ${player.team} (${player.teamAbbr}) | ${player.era} | ${player.conference} | ${formatHonors(player)}`;

  const getText = (): string => {
    if (singleResult && singleResult.length > 0) {
      return [
        t('txtHeaderSingle', { count: singleResult.length }),
        ...singleResult.map((player, idx) => formatPlayerLine(`${idx + 1}.`, player)),
      ].join('\n');
    }
    if (lineupResult && lineupResult.length > 0) {
      const header =
        lineupSide === 'offense' ? t('txtHeaderOffenseLineup') : t('txtHeaderDefenseLineup');
      return [
        header,
        ...lineupResult.map((slot) =>
          slot.player
            ? formatPlayerLine(`[${slot.label}]`, slot.player)
            : `[${slot.label}] ${t('slotEmpty', { position: slot.position })}`
        ),
      ].join('\n');
    }
    if (blindRank) {
      return [
        t('txtHeaderBlindRank'),
        ...blindRank.rankings.map((player, idx) =>
          player
            ? formatPlayerLine(`#${idx + 1}`, player)
            : `#${idx + 1} — ${t('blindSlotEmpty')}`
        ),
      ].join('\n');
    }
    return '';
  };

  const getCsv = (): string => {
    const header = [
      t('csvSlot'),
      t('csvPlayer'),
      t('csvPosition'),
      t('csvSide'),
      t('csvTeam'),
      t('csvConference'),
      t('csvEra'),
      t('csvHonors'),
    ];
    const toRow = (slotLabel: string, player: NflPlayer) =>
      [
        slotLabel,
        player.name,
        player.position,
        getSideLabel(player.side),
        `${player.team} (${player.teamAbbr})`,
        player.conference,
        player.era,
        formatHonors(player),
      ]
        .map(csvCell)
        .join(',');

    const rows: string[] = [];
    if (singleResult && singleResult.length > 0) {
      singleResult.forEach((player, idx) => rows.push(toRow(String(idx + 1), player)));
    } else if (lineupResult && lineupResult.length > 0) {
      lineupResult.forEach((slot) => {
        if (slot.player) rows.push(toRow(slot.label, slot.player));
      });
    } else if (blindRank) {
      blindRank.rankings.forEach((player, idx) => {
        if (player) rows.push(toRow(`#${idx + 1}`, player));
      });
    }
    if (rows.length === 0) return '';
    return [header.map(csvCell).join(','), ...rows].join('\n');
  };

  const hasResult =
    (singleResult !== null && singleResult.length > 0) ||
    (lineupResult !== null && lineupResult.length > 0) ||
    blindRank !== null;

  const missingLineupCount = useMemo(() => {
    if (!lineupResult) return 0;
    return lineupResult.filter((slot) => slot.player === null).length;
  }, [lineupResult]);

  const activeLockCount =
    mode === 'single'
      ? lockedSingleIndices.length
      : mode === 'lineup'
      ? lockedSlotKeys.length
      : 0;

  const primaryButtonLabel =
    mode === 'lineup'
      ? activeLockCount > 0
        ? t('rerollUnlockedButton')
        : lineupSide === 'offense'
        ? t('generateOffenseLineupButton')
        : t('generateDefenseLineupButton')
      : mode === 'blindRank'
      ? blindRank
        ? t('restartBlindRankButton')
        : t('startBlindRankButton')
      : activeLockCount > 0 && singleResult
      ? t('rerollUnlockedButton')
      : drawCount > 1
      ? t('generateManyButton', { count: drawCount })
      : t('generateSingleButton');

  const modeHint =
    mode === 'lineup'
      ? t('modeLineupHint')
      : mode === 'blindRank'
      ? t('modeBlindRankHint')
      : t('modeSingleHint');

  const currentBlindPlayer =
    blindRank && blindRank.currentIndex < blindRank.queue.length
      ? blindRank.queue[blindRank.currentIndex]
      : null;

  const blindRankComplete =
    blindRank !== null && blindRank.currentIndex >= blindRank.queue.length;

  const renderPlayerCard = (
    player: NflPlayer,
    options?: {
      slotBadge?: string;
      locked?: boolean;
      onToggleLock?: () => void;
    }
  ) => (
    <article
      key={`${options?.slotBadge ?? 'card'}-${player.id}`}
      className={`rounded-xl border p-3.5 sm:p-4 space-y-2.5 min-w-0 transition-colors ${
        options?.locked
          ? 'border-primary-400 bg-primary-50/40'
          : 'border-neutral-200 bg-neutral-50/70'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2 min-w-0">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {options?.slotBadge && (
              <span
                dir="ltr"
                className="inline-flex items-center rounded-md bg-neutral-900 px-2 py-0.5 text-xs font-bold text-white"
              >
                {options.slotBadge}
              </span>
            )}
            <span
              dir="ltr"
              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-bold tracking-wide ${POSITION_BADGE_CLASSES[player.position]}`}
            >
              {player.position}
            </span>
            <span
              dir="ltr"
              className="inline-flex items-center rounded-md border border-neutral-200 bg-white px-2 py-0.5 text-xs font-semibold text-neutral-700 tabular-nums"
            >
              {player.era}
            </span>
            <span
              dir="ltr"
              className="inline-flex items-center rounded-md bg-neutral-200/80 px-2 py-0.5 text-xs font-semibold text-neutral-700"
            >
              {player.conference}
            </span>
          </div>
          <h3 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
            {player.name}
          </h3>
          <p dir="auto" className="text-xs sm:text-sm text-neutral-600 break-words">
            <span>{player.team}</span>
            <span className="mx-1.5 text-neutral-300">·</span>
            <span dir="ltr" className="font-mono text-xs text-neutral-500">
              {player.teamAbbr}
            </span>
            <span className="mx-1.5 text-neutral-300">·</span>
            <span>{getPositionName(player.position)}</span>
          </p>
        </div>

        {options?.onToggleLock && (
          <button
            type="button"
            aria-pressed={Boolean(options.locked)}
            onClick={options.onToggleLock}
            className={`shrink-0 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
              options.locked
                ? 'border-primary-500 bg-primary-600 text-white'
                : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            {options.locked ? t('lockedLabel') : t('lockLabel')}
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
        <span
          dir="auto"
          className="inline-flex items-center rounded-full border border-neutral-200 bg-white px-2.5 py-0.5 text-xs font-medium text-neutral-700"
        >
          {getStatusLabel(player.status)}
        </span>
        {player.honors.map((honor) => (
          <span
            key={honor}
            dir="auto"
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
              honor === 'superBowl'
                ? 'border-amber-300 bg-amber-50 text-amber-800'
                : 'border-primary-200 bg-white text-primary-800'
            }`}
          >
            {getHonorLabel(honor)}
          </span>
        ))}
      </div>
    </article>
  );

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* Left column: Mode & multi-dimensional filters */}
        <div className="min-w-0 lg:w-2/5 space-y-5">
          <div className="space-y-2 min-w-0">
            <OptionToggle
              label={t('modeLabel')}
              value={mode}
              onChange={(nextMode) => {
                setMode(nextMode);
                setError(null);
              }}
              options={[
                { value: 'single', label: t('modeSingle') },
                { value: 'lineup', label: t('modeLineup') },
                { value: 'blindRank', label: t('modeBlindRank') },
              ]}
            />
            <p dir="auto" className="text-xs text-neutral-500 break-words">
              {modeHint}
            </p>
          </div>

          {mode === 'single' && (
            <NumberStepper
              label={t('countLabel')}
              value={drawCount}
              onChange={(val) => {
                setDrawCount(val);
                setError(null);
              }}
              min={1}
              max={12}
              hint={t('countHint')}
            />
          )}

          {mode === 'lineup' && (
            <OptionToggle
              label={t('lineupSideLabel')}
              value={lineupSide}
              onChange={(nextSide) => {
                setLineupSide(nextSide);
                setLineupResult(null);
                setLockedSlotKeys([]);
                setError(null);
              }}
              options={[
                { value: 'offense', label: t('lineupOffenseOption') },
                { value: 'defense', label: t('lineupDefenseOption') },
              ]}
            />
          )}

          {/* Filter summary header */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-neutral-100 min-w-0">
            <span dir="auto" className="text-sm font-semibold text-neutral-900">
              {t('filtersHeading')}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <span
                dir="auto"
                className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-medium text-primary-700 tabular-nums"
              >
                {t('poolSummary', {
                  matching: matchingPool.length,
                  total: NFL_PLAYERS.length,
                })}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-xs font-medium text-primary-600 hover:text-primary-700 underline underline-offset-2"
                >
                  {t('resetFiltersButton')}
                </button>
              )}
            </div>
          </div>

          {/* Side & Positions filter */}
          {mode === 'lineup' ? (
            <p
              dir="auto"
              className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs text-neutral-600 break-words"
            >
              {t('positionsLockedHint')}
            </p>
          ) : (
            <div className="space-y-3 min-w-0">
              <OptionToggle
                label={t('sideFilterLabel')}
                value={filters.side}
                onChange={handleSideChange}
                options={[
                  { value: 'all', label: t('sideAll') },
                  { value: 'offense', label: t('sideOffense') },
                  { value: 'defense', label: t('sideDefense') },
                ]}
              />

              <fieldset className="space-y-2 min-w-0">
                <legend dir="auto" className="text-xs font-medium text-neutral-600">
                  {t('positionsLabel')}
                </legend>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    aria-pressed={filters.positions.length === 0}
                    onClick={() => {
                      setFilters((prev) => ({ ...prev, positions: [] }));
                      setError(null);
                    }}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      filters.positions.length === 0
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
                    }`}
                  >
                    {t('allPositions')}
                  </button>
                  {visiblePositions.map((pos) => {
                    const selected = filters.positions.includes(pos);
                    return (
                      <button
                        key={pos}
                        type="button"
                        dir="ltr"
                        aria-pressed={selected}
                        onClick={() => togglePosition(pos)}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                          selected
                            ? 'border-primary-500 bg-primary-600 text-white'
                            : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                        }`}
                      >
                        {pos}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </div>
          )}

          {/* Era, Conference & Honors dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="nfl-era-filter"
                dir="auto"
                className="block text-xs font-medium text-neutral-600"
              >
                {t('eraLabel')}
              </label>
              <select
                id="nfl-era-filter"
                dir="auto"
                value={filters.era}
                onChange={(e) => {
                  setFilters((prev) => ({
                    ...prev,
                    era: e.target.value as NflEra | 'all',
                  }));
                  setError(null);
                }}
                className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-2 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
              >
                <option value="all">{t('eraAll')}</option>
                {NFL_ERAS.map((era) => (
                  <option key={era} value={era}>
                    {era}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="nfl-conference-filter"
                dir="auto"
                className="block text-xs font-medium text-neutral-600"
              >
                {t('conferenceLabel')}
              </label>
              <select
                id="nfl-conference-filter"
                dir="auto"
                value={filters.conference}
                onChange={(e) => {
                  setFilters((prev) => ({
                    ...prev,
                    conference: e.target.value as NflConference | 'all',
                  }));
                  setError(null);
                }}
                className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-2 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
              >
                <option value="all">{t('conferenceAll')}</option>
                {NFL_CONFERENCES.map((conf) => (
                  <option key={conf} value={conf}>
                    {conf}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5 min-w-0">
            <label
              htmlFor="nfl-honor-filter"
              dir="auto"
              className="block text-xs font-medium text-neutral-600"
            >
              {t('honorLabel')}
            </label>
            <select
              id="nfl-honor-filter"
              dir="auto"
              value={filters.honor}
              onChange={(e) => {
                setFilters((prev) => ({
                  ...prev,
                  honor: e.target.value as NflHonorFilter,
                }));
                setError(null);
              }}
              className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-2 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
            >
              <option value="all">{t('honorAll')}</option>
              <option value="superBowl">{t('honor_superBowl')}</option>
              <option value="hof">{t('honor_hof')}</option>
              <option value="mvp">{t('honor_mvp')}</option>
              <option value="allPro">{t('honor_allPro')}</option>
              <option value="active">{t('statusActive')}</option>
              <option value="legend">{t('statusLegend')}</option>
            </select>
          </div>

          {error && (
            <p
              role="alert"
              dir="auto"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs sm:text-sm text-red-700 break-words"
            >
              {error}
            </p>
          )}

          {/* Action buttons */}
          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleGenerate}
              className="btn btn-primary flex-1 min-w-[160px] text-sm py-2.5 px-4"
            >
              {primaryButtonLabel}
            </button>
            {activeLockCount > 0 && (
              <button
                type="button"
                onClick={handleUnlockAll}
                className="btn btn-secondary text-sm py-2.5 px-3"
              >
                {t('unlockAllButton', { count: activeLockCount })}
              </button>
            )}
            {hasResult && (
              <button
                type="button"
                onClick={handleClearResults}
                className="btn btn-secondary text-sm py-2.5 px-3"
              >
                {t('clearButton')}
              </button>
            )}
          </div>
        </div>

        {/* Right column: Results */}
        <div className="min-w-0 lg:w-3/5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {t('resultsTitle')}
            </h2>
            {hasResult && (
              <ResultToolbar
                getText={getText}
                getCsv={getCsv}
                fileName="random_nfl_players"
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          <div aria-live="polite" className="space-y-4 min-w-0">
            {!hasResult && (
              <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50/60 p-6 sm:p-8 text-center">
                <p dir="auto" className="text-sm text-neutral-500 break-words">
                  {t('emptyState')}
                </p>
              </div>
            )}

            {/* Single / Batch Results */}
            {singleResult && singleResult.length > 0 && (
              <div className="space-y-3 min-w-0">
                <p dir="auto" className="text-xs text-neutral-500 break-words">
                  {t('lockTip')}
                </p>
                <div className="grid grid-cols-1 gap-3 min-w-0">
                  {singleResult.map((player, index) =>
                    renderPlayerCard(player, {
                      slotBadge: `#${index + 1}`,
                      locked: lockedSingleIndices.includes(index),
                      onToggleLock: () => toggleSingleLock(index),
                    })
                  )}
                </div>
              </div>
            )}

            {/* 11-Player Starting Lineup Results */}
            {lineupResult && lineupResult.length > 0 && (
              <div className="space-y-3 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    dir="auto"
                    className="text-xs font-semibold uppercase tracking-wide text-primary-700"
                  >
                    {lineupSide === 'offense'
                      ? t('offenseFormationBadge')
                      : t('defenseFormationBadge')}
                  </span>
                  <span dir="auto" className="text-xs text-neutral-500">
                    {t('lockTip')}
                  </span>
                </div>

                {missingLineupCount > 0 && (
                  <p
                    dir="auto"
                    className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 break-words"
                  >
                    {t('lineupIncompleteHint', { missing: missingLineupCount })}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
                  {lineupResult.map((slot) =>
                    slot.player ? (
                      renderPlayerCard(slot.player, {
                        slotBadge: slot.label,
                        locked: lockedSlotKeys.includes(slot.slotKey),
                        onToggleLock: () => toggleSlotLock(slot.slotKey),
                      })
                    ) : (
                      <div
                        key={slot.slotKey}
                        className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50 p-4 flex items-center justify-between gap-2 min-w-0"
                      >
                        <span
                          dir="ltr"
                          className="rounded-md bg-neutral-200 px-2 py-0.5 text-xs font-bold text-neutral-700"
                        >
                          {slot.label}
                        </span>
                        <span dir="auto" className="text-xs text-neutral-500 break-words">
                          {t('slotEmpty', { position: slot.position })}
                        </span>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}

            {/* Blind Rank 1-10 Challenge */}
            {blindRank && (
              <div className="space-y-4 min-w-0">
                {currentBlindPlayer ? (
                  <div className="rounded-xl border-2 border-primary-300 bg-primary-50/40 p-4 space-y-3 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        dir="auto"
                        className="text-xs font-semibold uppercase tracking-wide text-primary-700"
                      >
                        {t('blindRankProgress', {
                          current: blindRank.currentIndex + 1,
                          total: BLIND_RANK_SIZE,
                        })}
                      </span>
                      <span dir="auto" className="text-xs text-neutral-600">
                        {t('blindRankInstruction')}
                      </span>
                    </div>
                    {renderPlayerCard(currentBlindPlayer)}
                  </div>
                ) : (
                  blindRankComplete && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-sm font-medium text-emerald-800">
                      <p dir="auto" className="break-words">
                        {t('blindRankCompleteBanner')}
                      </p>
                    </div>
                  )
                )}

                <ol className="space-y-2 min-w-0">
                  {blindRank.rankings.map((placedPlayer, idx) => {
                    const rankNumber = idx + 1;
                    const canPlace = placedPlayer === null && currentBlindPlayer !== null;
                    return (
                      <li key={rankNumber} className="min-w-0">
                        {placedPlayer ? (
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-neutral-200 bg-neutral-50/80 px-3 py-2.5 min-w-0">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                dir="ltr"
                                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary-600 text-xs font-bold text-white tabular-nums"
                              >
                                {rankNumber}
                              </span>
                              <div className="min-w-0">
                                <p
                                  dir="auto"
                                  className="text-sm font-semibold text-neutral-900 break-words"
                                >
                                  {placedPlayer.name}
                                </p>
                                <p dir="auto" className="text-xs text-neutral-500 break-words">
                                  <span dir="ltr" className="font-semibold text-neutral-700">
                                    {placedPlayer.position}
                                  </span>
                                  <span className="mx-1.5">·</span>
                                  <span>{placedPlayer.team}</span>
                                  <span className="mx-1.5">·</span>
                                  <span dir="ltr">{placedPlayer.era}</span>
                                </p>
                              </div>
                            </div>
                            <span
                              dir="ltr"
                              className="shrink-0 rounded-md bg-white border border-neutral-200 px-2 py-0.5 text-xs font-mono text-neutral-600"
                            >
                              {placedPlayer.teamAbbr}
                            </span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={!canPlace}
                            onClick={() => handlePlaceBlindRank(idx)}
                            className="w-full flex items-center justify-between gap-2 rounded-xl border border-dashed border-neutral-300 bg-white px-3 py-2.5 text-start transition-colors hover:border-primary-400 hover:bg-primary-50/40 disabled:opacity-50"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                dir="ltr"
                                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-xs font-bold text-neutral-700 tabular-nums"
                              >
                                {rankNumber}
                              </span>
                              <span dir="auto" className="text-xs sm:text-sm text-neutral-500">
                                {t('blindSlotPlacePrompt', { rank: rankNumber })}
                              </span>
                            </div>
                            <span
                              dir="auto"
                              className="shrink-0 text-xs font-medium text-primary-600"
                            >
                              {t('placeHereLabel')}
                            </span>
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
