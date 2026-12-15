'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  drawRandomPlayers,
  drawStartingFive,
  filterNbaPlayers,
  getNbaTeamOptions,
  NBA_ERAS,
  NBA_HONORS,
  NBA_PLAYERS,
  NBA_POSITIONS,
  type LineupSlotResult,
  type NbaConference,
  type NbaEra,
  type NbaHonor,
  type NbaPlayer,
  type NbaPlayerFilters,
  type NbaPosition,
  type NbaStatus,
} from '@/utils/nbaPlayers';

type GeneratorMode = 'single' | 'lineup' | 'quiz';

interface DrawHistoryEntry {
  id: number;
  mode: GeneratorMode;
  summary: string;
  isHiddenQuiz?: boolean;
}

const DEFAULT_FILTERS: NbaPlayerFilters = {
  positions: [],
  era: 'all',
  status: 'all',
  conference: 'all',
  teamAbbr: 'all',
  honor: 'all',
};

const MAX_HISTORY = 8;
const MAX_QUIZ_CLUES = 6;
const INITIAL_QUIZ_CLUES = 3;

const POSITION_BADGE_CLASSES: Record<NbaPosition, string> = {
  PG: 'bg-sky-50 text-sky-700 border-sky-200',
  SG: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  SF: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  PF: 'bg-amber-50 text-amber-700 border-amber-200',
  C: 'bg-rose-50 text-rose-700 border-rose-200',
};

export function NbaPlayerGenerator() {
  const t = useTranslations('tools.randomNbaPlayerGenerator.ui');

  const [mode, setMode] = useState<GeneratorMode>('single');
  const [drawCount, setDrawCount] = useState<number>(1);
  const [filters, setFilters] = useState<NbaPlayerFilters>(DEFAULT_FILTERS);
  const [noRepeat, setNoRepeat] = useState<boolean>(true);
  const [drawnIds, setDrawnIds] = useState<string[]>([]);

  const [singleResult, setSingleResult] = useState<NbaPlayer[] | null>(null);
  const [lineupResult, setLineupResult] = useState<LineupSlotResult[] | null>(null);
  const [quizPlayer, setQuizPlayer] = useState<NbaPlayer | null>(null);
  const [quizRevealed, setQuizRevealed] = useState<boolean>(false);
  const [quizCluesShown, setQuizCluesShown] = useState<number>(INITIAL_QUIZ_CLUES);

  const [history, setHistory] = useState<DrawHistoryEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const historyCounterRef = useRef<number>(0);

  const teamOptions = useMemo(
    () => getNbaTeamOptions(filters.conference),
    [filters.conference]
  );

  // If conference changes and current teamAbbr is no longer in teamOptions, reset teamAbbr
  useEffect(() => {
    if (
      filters.teamAbbr !== 'all' &&
      !teamOptions.some((team) => team.abbr === filters.teamAbbr)
    ) {
      setFilters((prev) => ({ ...prev, teamAbbr: 'all' }));
    }
  }, [filters.teamAbbr, teamOptions]);

  const drawnIdSet = useMemo(() => new Set(drawnIds), [drawnIds]);

  const matchingPool = useMemo(
    () =>
      filterNbaPlayers(filters, {
        ignorePositions: mode === 'lineup',
      }),
    [filters, mode]
  );

  const availablePool = useMemo(() => {
    if (!noRepeat) return matchingPool;
    return matchingPool.filter((player) => !drawnIdSet.has(player.id));
  }, [matchingPool, noRepeat, drawnIdSet]);

  const hasActiveFilters =
    filters.positions.length > 0 ||
    filters.era !== 'all' ||
    filters.status !== 'all' ||
    filters.conference !== 'all' ||
    filters.teamAbbr !== 'all' ||
    filters.honor !== 'all';

  const getPositionName = (pos: NbaPosition) => t(`pos_${pos}`);
  const getHonorLabel = (honor: NbaHonor) => t(`honor_${honor}`);
  const getConferenceLabel = (conf: NbaConference) =>
    conf === 'East' ? t('conferenceEast') : t('conferenceWest');
  const getStatusLabel = (status: NbaStatus) =>
    status === 'active' ? t('statusActiveBadge') : t('statusLegendBadge');

  const togglePosition = (pos: NbaPosition) => {
    setFilters((prev) => {
      const exists = prev.positions.includes(pos);
      const next = exists
        ? prev.positions.filter((p) => p !== pos)
        : [...prev.positions, pos];
      return { ...prev, positions: next };
    });
    setError(null);
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setError(null);
  };

  const handleResetPool = () => {
    setDrawnIds([]);
    setError(null);
  };

  const handleClearResults = () => {
    setSingleResult(null);
    setLineupResult(null);
    setQuizPlayer(null);
    setQuizRevealed(false);
    setQuizCluesShown(INITIAL_QUIZ_CLUES);
    setError(null);
  };

  const pushHistory = (entryMode: GeneratorMode, summary: string, isHiddenQuiz = false) => {
    historyCounterRef.current += 1;
    const nextEntry: DrawHistoryEntry = {
      id: historyCounterRef.current,
      mode: entryMode,
      summary,
      isHiddenQuiz,
    };
    setHistory((prev) => [nextEntry, ...prev].slice(0, MAX_HISTORY));
  };

  const handleGenerate = () => {
    setError(null);

    if (matchingPool.length === 0) {
      setError(t('errorNoMatch'));
      return;
    }

    if (availablePool.length === 0) {
      setError(t('errorPoolExhausted'));
      return;
    }

    if (mode === 'single') {
      const picks = drawRandomPlayers(availablePool, drawCount);
      setSingleResult(picks);
      setLineupResult(null);
      setQuizPlayer(null);
      if (noRepeat) {
        setDrawnIds((prev) => [...prev, ...picks.map((p) => p.id)]);
      }
      const summary = picks.map((p) => `${p.name} (${p.position})`).join(', ');
      pushHistory('single', summary);
      return;
    }

    if (mode === 'lineup') {
      const slots = drawStartingFive(availablePool);
      const pickedPlayers = slots
        .map((slot) => slot.player)
        .filter((p): p is NbaPlayer => p !== null);

      if (pickedPlayers.length === 0) {
        setError(t('errorPoolExhausted'));
        return;
      }

      setLineupResult(slots);
      setSingleResult(null);
      setQuizPlayer(null);

      if (noRepeat) {
        setDrawnIds((prev) => [...prev, ...pickedPlayers.map((p) => p.id)]);
      }

      const filled = pickedPlayers.length;
      const summary = `${t('historyLineupLabel', { filled })} · ${pickedPlayers
        .map((p) => `${p.position}: ${p.name}`)
        .join(' | ')}`;
      pushHistory('lineup', summary);
      return;
    }

    // Quiz mode
    const [picked] = drawRandomPlayers(availablePool, 1);
    if (!picked) {
      setError(t('errorPoolExhausted'));
      return;
    }
    setQuizPlayer(picked);
    setQuizRevealed(false);
    setQuizCluesShown(INITIAL_QUIZ_CLUES);
    setSingleResult(null);
    setLineupResult(null);
    if (noRepeat) {
      setDrawnIds((prev) => [...prev, picked.id]);
    }
    pushHistory('quiz', `${t('historyQuizHidden')} (${picked.position}, ${picked.era})`, true);
  };

  const handleRevealQuiz = () => {
    setQuizRevealed((prev) => !prev);
  };

  const formatPlayerLine = (player: NbaPlayer, prefix: string): string => {
    const honorsText =
      player.honors.length > 0
        ? player.honors.map(getHonorLabel).join(', ')
        : t('noMajorHonorTag');
    return `${prefix} ${player.name} (${player.position}) — ${player.team} (${player.teamAbbr}) | ${player.era} | ${player.jersey} | ${player.height} | ${honorsText}`;
  };

  const getText = (): string => {
    if (singleResult && singleResult.length > 0) {
      return [
        t('txtHeaderSingle', { count: singleResult.length }),
        ...singleResult.map((player, idx) => formatPlayerLine(player, `${idx + 1}.`)),
      ].join('\n');
    }
    if (lineupResult && lineupResult.length > 0) {
      return [
        t('txtHeaderLineup'),
        ...lineupResult.map((slot) =>
          slot.player
            ? formatPlayerLine(slot.player, `[${slot.position}]`)
            : `[${slot.position}] ${t('slotEmpty', { position: slot.position })}`
        ),
      ].join('\n');
    }
    if (quizPlayer) {
      const honorsText =
        quizPlayer.honors.length > 0
          ? quizPlayer.honors.map(getHonorLabel).join(', ')
          : t('noMajorHonorTag');
      const lines = [
        t('txtHeaderQuiz'),
        `${t('csvPosition')}: ${quizPlayer.position} (${getPositionName(quizPlayer.position)})`,
        `${t('eraLabelShort')}: ${quizPlayer.era} (${getStatusLabel(quizPlayer.status)})`,
        `${t('conferenceLabel')}: ${getConferenceLabel(quizPlayer.conference)}`,
      ];
      if (quizCluesShown >= 4 || quizRevealed) {
        lines.push(`${t('teamLabelShort')}: ${quizPlayer.team} (${quizPlayer.teamAbbr})`);
      }
      if (quizCluesShown >= 5 || quizRevealed) {
        lines.push(`${t('heightLabel')}: ${quizPlayer.height} · ${t('debutLabel')}: ${quizPlayer.debutYear}`);
      }
      if (quizCluesShown >= 6 || quizRevealed) {
        lines.push(`${t('jerseyLabel')}: ${quizPlayer.jersey} · ${t('honorsLabel')}: ${honorsText}`);
      }
      if (quizRevealed) {
        lines.push(`${t('csvPlayer')}: ${quizPlayer.name}`);
      }
      return lines.join('\n');
    }
    return '';
  };

  const getCsv = (): string => {
    const header = [
      t('csvSlot'),
      t('csvPlayer'),
      t('csvPosition'),
      t('csvTeam'),
      t('csvConference'),
      t('csvEra'),
      t('csvStatus'),
      t('csvDebut'),
      t('csvHeight'),
      t('csvHonors'),
    ];

    const toCsvRow = (slotLabel: string, player: NbaPlayer, masked = false) => {
      const honorsText =
        player.honors.length > 0
          ? player.honors.map(getHonorLabel).join('; ')
          : t('noMajorHonorTag');
      return [
        slotLabel,
        masked ? t('quizHiddenName') : player.name,
        player.position,
        masked && quizCluesShown < 4 ? '?' : player.team,
        getConferenceLabel(player.conference),
        player.era,
        getStatusLabel(player.status),
        masked && quizCluesShown < 5 ? '?' : String(player.debutYear),
        masked && quizCluesShown < 5 ? '?' : player.height,
        masked && quizCluesShown < 6 ? '?' : honorsText,
      ]
        .map(csvCell)
        .join(',');
    };

    const rows: string[] = [];
    if (singleResult && singleResult.length > 0) {
      singleResult.forEach((player, idx) => rows.push(toCsvRow(String(idx + 1), player)));
    } else if (lineupResult && lineupResult.length > 0) {
      lineupResult.forEach((slot) => {
        if (slot.player) {
          rows.push(toCsvRow(slot.position, slot.player));
        }
      });
    } else if (quizPlayer) {
      rows.push(toCsvRow('1', quizPlayer, !quizRevealed));
    }

    if (rows.length === 0) return '';
    return [header.map(csvCell).join(','), ...rows].join('\n');
  };

  const hasResult =
    (singleResult !== null && singleResult.length > 0) ||
    (lineupResult !== null && lineupResult.length > 0) ||
    quizPlayer !== null;

  const missingLineupPositions = useMemo(() => {
    if (!lineupResult) return [];
    return lineupResult.filter((slot) => slot.player === null).map((slot) => slot.position);
  }, [lineupResult]);

  const primaryButtonLabel =
    mode === 'lineup'
      ? t('generateLineupButton')
      : mode === 'quiz'
      ? t('generateQuizButton')
      : drawCount > 1
      ? t('generateManyButton', { count: drawCount })
      : t('generateSingleButton');

  const modeHint =
    mode === 'lineup'
      ? t('modeLineupHint')
      : mode === 'quiz'
      ? t('modeQuizHint')
      : t('modeSingleHint');

  const renderPlayerCard = (player: NbaPlayer, badgeLabel?: string) => (
    <article
      key={player.id}
      className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 space-y-3 min-w-0"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 min-w-0">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            {badgeLabel && (
              <span
                dir="ltr"
                className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-bold tracking-wide ${POSITION_BADGE_CLASSES[player.position]}`}
              >
                {badgeLabel}
              </span>
            )}
            <span
              dir="ltr"
              className="inline-flex items-center rounded-md bg-neutral-200/80 px-2 py-0.5 text-xs font-semibold text-neutral-700"
            >
              {player.jersey}
            </span>
            <span
              dir="auto"
              className="inline-flex items-center rounded-md bg-primary-50 px-2 py-0.5 text-xs font-medium text-primary-700"
            >
              {getStatusLabel(player.status)}
            </span>
          </div>
          <h3 dir="auto" className="text-lg sm:text-xl font-bold text-neutral-900 break-words">
            {player.name}
          </h3>
          <p dir="auto" className="text-sm text-neutral-600 break-words">
            <span>{player.team}</span>
            <span className="mx-1.5 text-neutral-300">·</span>
            <span dir="ltr" className="font-mono text-xs text-neutral-500">
              {player.teamAbbr}
            </span>
            <span className="mx-1.5 text-neutral-300">·</span>
            <span>{getConferenceLabel(player.conference)}</span>
          </p>
        </div>

        <span
          dir="ltr"
          className="shrink-0 rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-semibold text-neutral-700 tabular-nums"
        >
          {player.era}
        </span>
      </div>

      <dl className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 text-xs min-w-0">
        <div className="rounded-lg border border-neutral-200/80 bg-white px-2.5 py-2 min-w-0">
          <dt dir="auto" className="text-neutral-500 break-words">
            {t('csvPosition')}
          </dt>
          <dd dir="auto" className="mt-0.5 font-semibold text-neutral-900 break-words">
            <span dir="ltr">{player.position}</span> · {getPositionName(player.position)}
          </dd>
        </div>
        <div className="rounded-lg border border-neutral-200/80 bg-white px-2.5 py-2 min-w-0">
          <dt dir="auto" className="text-neutral-500 break-words">
            {t('heightLabel')}
          </dt>
          <dd dir="ltr" className="mt-0.5 font-semibold text-neutral-900 tabular-nums">
            {player.height}
          </dd>
        </div>
        <div className="col-span-2 sm:col-span-1 rounded-lg border border-neutral-200/80 bg-white px-2.5 py-2 min-w-0">
          <dt dir="auto" className="text-neutral-500 break-words">
            {t('debutLabel')}
          </dt>
          <dd dir="ltr" className="mt-0.5 font-semibold text-neutral-900 tabular-nums">
            {player.debutYear}
          </dd>
        </div>
      </dl>

      <div className="flex flex-wrap items-center gap-1.5 pt-0.5 min-w-0">
        <span dir="auto" className="text-xs font-medium text-neutral-500 me-1">
          {t('honorsLabel')}:
        </span>
        {player.honors.length > 0 ? (
          player.honors.map((honor) => (
            <span
              key={honor}
              dir="auto"
              className="inline-flex items-center rounded-full border border-primary-200 bg-white px-2.5 py-0.5 text-xs font-medium text-primary-800"
            >
              {getHonorLabel(honor)}
            </span>
          ))
        ) : (
          <span
            dir="auto"
            className="inline-flex items-center rounded-full border border-neutral-200 bg-white px-2.5 py-0.5 text-xs text-neutral-600"
          >
            {t('noMajorHonorTag')}
          </span>
        )}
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
                { value: 'quiz', label: t('modeQuiz') },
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
              max={15}
              hint={t('countHint')}
            />
          )}

          {/* Filter summary header */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-neutral-100 min-w-0">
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
                  total: NBA_PLAYERS.length,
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

          {/* Position filter */}
          <fieldset className="space-y-2 min-w-0">
            <legend dir="auto" className="text-xs font-medium text-neutral-600">
              {t('positionsLabel')}
            </legend>
            {mode === 'lineup' ? (
              <p
                dir="auto"
                className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs text-neutral-600 break-words"
              >
                {t('positionsLockedHint')}
              </p>
            ) : (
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
                {NBA_POSITIONS.map((pos) => {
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
            )}
          </fieldset>

          {/* Status & Conference dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="nba-status-filter"
                dir="auto"
                className="block text-xs font-medium text-neutral-600"
              >
                {t('statusLabel')}
              </label>
              <select
                id="nba-status-filter"
                dir="auto"
                value={filters.status}
                onChange={(e) => {
                  setFilters((prev) => ({
                    ...prev,
                    status: e.target.value as NbaStatus | 'all',
                  }));
                  setError(null);
                }}
                className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-2 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
              >
                <option value="all">{t('statusAll')}</option>
                <option value="active">{t('statusActive')}</option>
                <option value="legend">{t('statusLegend')}</option>
              </select>
            </div>

            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="nba-era-filter"
                dir="auto"
                className="block text-xs font-medium text-neutral-600"
              >
                {t('eraLabel')}
              </label>
              <select
                id="nba-era-filter"
                dir="auto"
                value={filters.era}
                onChange={(e) => {
                  setFilters((prev) => ({
                    ...prev,
                    era: e.target.value as NbaEra | 'all',
                  }));
                  setError(null);
                }}
                className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-2 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
              >
                <option value="all">{t('eraAll')}</option>
                {NBA_ERAS.map((era) => (
                  <option key={era} value={era}>
                    {era}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="nba-conference-filter"
                dir="auto"
                className="block text-xs font-medium text-neutral-600"
              >
                {t('conferenceLabel')}
              </label>
              <select
                id="nba-conference-filter"
                dir="auto"
                value={filters.conference}
                onChange={(e) => {
                  setFilters((prev) => ({
                    ...prev,
                    conference: e.target.value as NbaConference | 'all',
                  }));
                  setError(null);
                }}
                className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-2 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
              >
                <option value="all">{t('conferenceAll')}</option>
                <option value="East">{t('conferenceEast')}</option>
                <option value="West">{t('conferenceWest')}</option>
              </select>
            </div>

            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="nba-honor-filter"
                dir="auto"
                className="block text-xs font-medium text-neutral-600"
              >
                {t('honorLabel')}
              </label>
              <select
                id="nba-honor-filter"
                dir="auto"
                value={filters.honor}
                onChange={(e) => {
                  setFilters((prev) => ({
                    ...prev,
                    honor: e.target.value as NbaHonor | 'all',
                  }));
                  setError(null);
                }}
                className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-2 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
              >
                <option value="all">{t('honorAll')}</option>
                {NBA_HONORS.map((honor) => (
                  <option key={honor} value={honor}>
                    {getHonorLabel(honor)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Franchise selector */}
          <div className="space-y-1.5 min-w-0">
            <label
              htmlFor="nba-team-filter"
              dir="auto"
              className="block text-xs font-medium text-neutral-600"
            >
              {t('teamLabel')}
            </label>
            <select
              id="nba-team-filter"
              dir="auto"
              value={filters.teamAbbr}
              onChange={(e) => {
                setFilters((prev) => ({ ...prev, teamAbbr: e.target.value }));
                setError(null);
              }}
              className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-2 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
            >
              <option value="all">{t('teamAll')}</option>
              {teamOptions.map((team) => (
                <option key={team.abbr} value={team.abbr}>
                  {team.name} ({team.abbr})
                </option>
              ))}
            </select>
          </div>

          {/* Without-replacement toggle */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 space-y-2 min-w-0">
            <label className="flex items-start gap-2.5 text-sm text-neutral-800 cursor-pointer">
              <input
                type="checkbox"
                checked={noRepeat}
                onChange={(e) => {
                  setNoRepeat(e.target.checked);
                  setError(null);
                }}
                className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
              />
              <span dir="auto" className="text-xs sm:text-sm font-medium break-words">
                {t('noRepeatLabel')}
              </span>
            </label>
            {noRepeat && drawnIds.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 ps-6 text-xs text-neutral-600">
                <span dir="auto" className="tabular-nums">
                  {t('drawnRemaining', { remaining: availablePool.length })}
                </span>
                <button
                  type="button"
                  onClick={handleResetPool}
                  className="font-medium text-primary-600 hover:text-primary-700 underline underline-offset-2"
                >
                  {t('resetPoolButton')}
                </button>
              </div>
            )}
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
            {hasResult && (
              <button
                type="button"
                onClick={handleClearResults}
                className="btn btn-secondary text-sm py-2.5 px-4"
              >
                {t('clearButton')}
              </button>
            )}
          </div>
        </div>

        {/* Right column: Results & draw history */}
        <div className="min-w-0 lg:w-3/5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {t('resultsTitle')}
            </h2>
            {hasResult && (
              <ResultToolbar
                getText={getText}
                getCsv={getCsv}
                fileName={
                  mode === 'lineup'
                    ? 'nba_starting_5'
                    : mode === 'quiz'
                    ? 'nba_mystery_player'
                    : 'random_nba_players'
                }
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
              <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50/70 p-6 sm:p-8 text-center">
                <p dir="auto" className="text-sm text-neutral-600 break-words">
                  {t('emptyState')}
                </p>
              </div>
            )}

            {/* Mode 1: Single / Multi-Player Draw */}
            {singleResult && singleResult.length > 0 && (
              <div className="space-y-3 min-w-0">
                {singleResult.map((player) => renderPlayerCard(player, player.position))}
              </div>
            )}

            {/* Mode 2: Position-Locked Starting 5 Lineup */}
            {lineupResult && lineupResult.length > 0 && (
              <div className="space-y-3 min-w-0">
                {missingLineupPositions.length > 0 && (
                  <p
                    role="status"
                    dir="auto"
                    className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs sm:text-sm text-amber-800 break-words"
                  >
                    {t('lineupIncompleteWarning', {
                      positions: missingLineupPositions.join(', '),
                    })}
                  </p>
                )}
                {lineupResult.map((slot) =>
                  slot.player ? (
                    renderPlayerCard(slot.player, slot.position)
                  ) : (
                    <div
                      key={slot.position}
                      className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-4 flex items-center justify-between gap-2 min-w-0"
                    >
                      <span
                        dir="ltr"
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-bold ${POSITION_BADGE_CLASSES[slot.position]}`}
                      >
                        {slot.position}
                      </span>
                      <span dir="auto" className="text-sm text-neutral-500 break-words">
                        {t('slotEmpty', { position: slot.position })}
                      </span>
                    </div>
                  )
                )}
              </div>
            )}

            {/* Mode 3: Mystery Player Quiz */}
            {quizPlayer && (
              <div className="rounded-xl border border-primary-200 bg-primary-50/40 p-4 sm:p-5 space-y-4 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                  <div className="min-w-0">
                    <p dir="auto" className="text-xs font-semibold uppercase tracking-wide text-primary-700">
                      {t('quizTitle')}
                    </p>
                    <h3 dir="auto" className="mt-1 text-xl font-bold text-neutral-900 break-words">
                      {quizRevealed ? quizPlayer.name : t('quizHiddenName')}
                    </h3>
                  </div>
                  <span
                    dir="auto"
                    className="rounded-full bg-white border border-primary-200 px-2.5 py-1 text-xs font-medium text-primary-800 tabular-nums"
                  >
                    {t('quizHintProgress', {
                      shown: quizRevealed ? MAX_QUIZ_CLUES : quizCluesShown,
                      total: MAX_QUIZ_CLUES,
                    })}
                  </span>
                </div>

                <div className="space-y-2 min-w-0">
                  <p dir="auto" className="text-xs font-semibold text-neutral-700">
                    {t('quizCluesHeading')}
                  </p>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm min-w-0">
                    <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 min-w-0">
                      <dt dir="auto" className="text-xs text-neutral-500">
                        {t('csvPosition')}
                      </dt>
                      <dd dir="auto" className="mt-0.5 font-semibold text-neutral-900 break-words">
                        <span dir="ltr">{quizPlayer.position}</span> · {getPositionName(quizPlayer.position)}
                      </dd>
                    </div>
                    <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 min-w-0">
                      <dt dir="auto" className="text-xs text-neutral-500">
                        {t('eraLabelShort')}
                      </dt>
                      <dd dir="auto" className="mt-0.5 font-semibold text-neutral-900 break-words">
                        <span dir="ltr">{quizPlayer.era}</span> · {getStatusLabel(quizPlayer.status)}
                      </dd>
                    </div>
                    <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 min-w-0">
                      <dt dir="auto" className="text-xs text-neutral-500">
                        {t('conferenceLabel')}
                      </dt>
                      <dd dir="auto" className="mt-0.5 font-semibold text-neutral-900 break-words">
                        {getConferenceLabel(quizPlayer.conference)}
                      </dd>
                    </div>

                    {(quizCluesShown >= 4 || quizRevealed) && (
                      <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 min-w-0">
                        <dt dir="auto" className="text-xs text-neutral-500">
                          {t('teamLabelShort')}
                        </dt>
                        <dd dir="auto" className="mt-0.5 font-semibold text-neutral-900 break-words">
                          {quizPlayer.team} (<span dir="ltr">{quizPlayer.teamAbbr}</span>)
                        </dd>
                      </div>
                    )}

                    {(quizCluesShown >= 5 || quizRevealed) && (
                      <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 min-w-0">
                        <dt dir="auto" className="text-xs text-neutral-500">
                          {t('heightLabel')} · {t('debutLabel')}
                        </dt>
                        <dd dir="ltr" className="mt-0.5 font-semibold text-neutral-900 tabular-nums">
                          {quizPlayer.height} · {quizPlayer.debutYear}
                        </dd>
                      </div>
                    )}

                    {(quizCluesShown >= 6 || quizRevealed) && (
                      <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 min-w-0">
                        <dt dir="auto" className="text-xs text-neutral-500">
                          {t('jerseyLabel')} · {t('honorsLabel')}
                        </dt>
                        <dd dir="auto" className="mt-0.5 font-semibold text-neutral-900 break-words">
                          <span dir="ltr">{quizPlayer.jersey}</span> ·{' '}
                          {quizPlayer.honors.length > 0
                            ? quizPlayer.honors.map(getHonorLabel).join(', ')
                            : t('noMajorHonorTag')}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {!quizRevealed && quizCluesShown < MAX_QUIZ_CLUES && (
                    <button
                      type="button"
                      onClick={() =>
                        setQuizCluesShown((prev) => Math.min(MAX_QUIZ_CLUES, prev + 1))
                      }
                      className="btn btn-secondary text-xs sm:text-sm py-2 px-3.5"
                    >
                      {t('moreClueButton')}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleRevealQuiz}
                    className="btn btn-primary text-xs sm:text-sm py-2 px-4"
                  >
                    {quizRevealed ? t('hideButton') : t('revealButton')}
                  </button>
                  <button
                    type="button"
                    onClick={handleGenerate}
                    className="btn btn-secondary text-xs sm:text-sm py-2 px-3.5"
                  >
                    {t('nextMysteryButton')}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Session draw history */}
          {history.length > 0 && (
            <div className="pt-4 border-t border-neutral-100 space-y-2.5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 dir="auto" className="text-sm font-semibold text-neutral-800">
                  {t('historyHeading', { count: history.length })}
                </h3>
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="text-xs text-neutral-500 hover:text-neutral-700 underline underline-offset-2"
                >
                  {t('clearHistoryButton')}
                </button>
              </div>
              <ol className="space-y-1.5 text-xs text-neutral-600 min-w-0">
                {history.map((item) => (
                  <li
                    key={item.id}
                    dir="auto"
                    className="rounded-lg border border-neutral-100 bg-neutral-50/70 px-3 py-2 break-words"
                  >
                    {item.summary}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
