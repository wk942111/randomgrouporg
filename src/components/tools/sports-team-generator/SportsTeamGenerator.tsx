'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { ResultToolbar } from '../shared/ResultToolbar';
import { randomInt, shuffle } from '@/utils/random';
import { csvCell } from '@/utils/download';
import {
  LEAGUES,
  badgeTextColor,
  filterTeams,
  teamFullName,
  type League,
  type SportsTeam,
} from '@/utils/sportsTeams';

const TOOL_IDS: Record<League, string> = {
  nfl: 'nflTeamGenerator',
  nba: 'nbaTeamGenerator',
  mlb: 'mlbTeamGenerator',
};

const HISTORY_LIMIT = 10;
const SPIN_DURATION_MS = 900;
const SPIN_TICK_MS = 80;

interface HistoryEntry {
  id: number;
  teams: SportsTeam[];
}

interface SportsTeamGeneratorProps {
  league: League;
}

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/** 多选筛选按钮组，“全部”表示不限（空数组） */
function FilterChips({
  label,
  allLabel,
  options,
  selected,
  onChange,
}: {
  label: string;
  allLabel: string;
  options: { value: string; label: string }[];
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  const chipClass = (isActive: boolean) =>
    `px-3 py-1.5 text-sm rounded-full border transition-colors ${
      isActive
        ? 'bg-primary-600 border-primary-600 text-white'
        : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300 hover:text-primary-700'
    }`;

  const toggle = (value: string) => {
    const next = selected.includes(value)
      ? selected.filter((item) => item !== value)
      : [...selected, value];
    // 全部选中等同于不限
    onChange(next.length === options.length ? [] : next);
  };

  return (
    <fieldset className="space-y-2">
      <legend className="block text-sm font-medium text-neutral-700">{label}</legend>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={selected.length === 0}
          onClick={() => onChange([])}
          className={chipClass(selected.length === 0)}
        >
          {allLabel}
        </button>
        {options.map((option) => {
          const isActive = selected.includes(option.value);
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => toggle(option.value)}
              className={chipClass(isActive)}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function TeamBadge({ team, size = 'lg' }: { team: SportsTeam; size?: 'lg' | 'sm' }) {
  const sizeClass =
    size === 'lg' ? 'w-14 h-14 text-base rounded-xl' : 'min-w-[2.5rem] h-7 px-1.5 text-xs rounded-md';
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center font-bold tracking-wide ${sizeClass}`}
      style={{ backgroundColor: team.color, color: badgeTextColor(team.color) }}
    >
      {team.abbr}
    </span>
  );
}

export function SportsTeamGenerator({ league }: SportsTeamGeneratorProps) {
  const t = useTranslations(`tools.${TOOL_IDS[league]}.ui`);
  const data = LEAGUES[league];

  const [conferences, setConferences] = useState<string[]>([]);
  const [divisions, setDivisions] = useState<string[]>([]);
  const [count, setCount] = useState(1);
  const [noRepeat, setNoRepeat] = useState(false);
  const [usedIds, setUsedIds] = useState<string[]>([]);
  const [result, setResult] = useState<SportsTeam[] | null>(null);
  const [spinTeams, setSpinTeams] = useState<SportsTeam[] | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  const timersRef = useRef<{ interval?: number; timeout?: number }>({});
  const historyIdRef = useRef(0);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      window.clearInterval(timers.interval);
      window.clearTimeout(timers.timeout);
    };
  }, []);

  const conferenceLabel = (value: string) => t(`conferences.${value}`);
  const divisionLabel = (value: string) => t(`divisions.${value}`);
  const teamMeta = (team: SportsTeam) =>
    t('teamMeta', {
      conference: conferenceLabel(team.conference),
      division: divisionLabel(team.division),
    });

  // 选了会议（联盟）后，只显示其中存在的分区（NBA 的分区名不跨会议）
  const availableDivisions = useMemo(
    () =>
      data.divisions.filter((division) =>
        data.teams.some(
          (team) =>
            team.division === division &&
            (conferences.length === 0 || conferences.includes(team.conference))
        )
      ),
    [data, conferences]
  );

  const pool = useMemo(
    () => filterTeams(data.teams, conferences, divisions),
    [data, conferences, divisions]
  );
  const available = useMemo(
    () => (noRepeat ? pool.filter((team) => !usedIds.includes(team.id)) : pool),
    [pool, noRepeat, usedIds]
  );

  const maxCount = Math.max(1, available.length);
  const effectiveCount = Math.min(count, maxCount);
  const isSpinning = spinTeams !== null;

  const handleConferencesChange = (next: string[]) => {
    setConferences(next);
    // 去掉在新会议筛选下不存在的分区
    setDivisions((current) =>
      current.filter((division) =>
        data.teams.some(
          (team) =>
            team.division === division && (next.length === 0 || next.includes(team.conference))
        )
      )
    );
    setError(null);
  };

  const handleDivisionsChange = (next: string[]) => {
    setDivisions(next.length === availableDivisions.length ? [] : next);
    setError(null);
  };

  const finish = (picks: SportsTeam[]) => {
    setSpinTeams(null);
    setResult(picks);
    historyIdRef.current += 1;
    const entry: HistoryEntry = { id: historyIdRef.current, teams: picks };
    setHistory((current) => [entry, ...current].slice(0, HISTORY_LIMIT));
    if (noRepeat) {
      setUsedIds((current) => [...current, ...picks.map((team) => team.id)]);
    }
  };

  const handleGenerate = () => {
    if (isSpinning) return;
    if (pool.length === 0) {
      setError(t('errorNoTeams'));
      return;
    }
    if (available.length === 0) {
      setError(t('errorAllPicked'));
      return;
    }
    setError(null);

    const picks = shuffle(available).slice(0, effectiveCount);
    if (prefersReducedMotion()) {
      finish(picks);
      return;
    }

    const randomFrame = () =>
      Array.from({ length: picks.length }, () => available[randomInt(available.length)]);
    setSpinTeams(randomFrame());
    timersRef.current.interval = window.setInterval(() => setSpinTeams(randomFrame()), SPIN_TICK_MS);
    timersRef.current.timeout = window.setTimeout(() => {
      window.clearInterval(timersRef.current.interval);
      finish(picks);
    }, SPIN_DURATION_MS);
  };

  const handleResetPool = () => {
    setUsedIds([]);
    setError(null);
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const toPlainText = (teams: SportsTeam[]) =>
    teams
      .map((team, index) => `${index + 1}. ${teamFullName(team)} (${team.abbr}) — ${teamMeta(team)}`)
      .join('\n');

  const toCsv = (teams: SportsTeam[]) => {
    const header = ['#', t('csvTeam'), t('csvAbbr'), t('conferenceLabel'), t('divisionLabel')];
    const rows = teams.map((team, index) => [
      String(index + 1),
      teamFullName(team),
      team.abbr,
      conferenceLabel(team.conference),
      divisionLabel(team.division),
    ]);
    return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
  };

  const shownTeams = spinTeams ?? result;

  return (
    <div className="card p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置 */}
        <div className="lg:w-2/5 space-y-6">
          <FilterChips
            label={t('conferenceLabel')}
            allLabel={t('all')}
            options={data.conferences.map((value) => ({ value, label: conferenceLabel(value) }))}
            selected={conferences}
            onChange={handleConferencesChange}
          />

          <FilterChips
            label={t('divisionLabel')}
            allLabel={t('all')}
            options={availableDivisions.map((value) => ({ value, label: divisionLabel(value) }))}
            selected={divisions}
            onChange={handleDivisionsChange}
          />

          <p className="text-sm text-neutral-500">{t('poolCount', { count: pool.length })}</p>

          <NumberStepper
            label={t('countLabel')}
            value={effectiveCount}
            onChange={setCount}
            min={1}
            max={maxCount}
          />

          <div className="space-y-2">
            <label className="flex items-start gap-2 text-sm text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={noRepeat}
                onChange={(event) => {
                  setNoRepeat(event.target.checked);
                  setUsedIds([]);
                  setError(null);
                }}
                className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
              />
              <span>{t('noRepeatLabel')}</span>
            </label>
            {noRepeat && (
              <div className="flex flex-wrap items-center gap-3 pl-6 text-sm text-neutral-500">
                <span>{t('remaining', { count: available.length })}</span>
                {usedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={handleResetPool}
                    className="text-primary-600 hover:text-primary-700 underline underline-offset-2"
                  >
                    {t('resetButton')}
                  </button>
                )}
              </div>
            )}
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handleGenerate}
            disabled={isSpinning}
            className="btn btn-primary w-full sm:w-auto disabled:opacity-70"
          >
            {isSpinning ? t('spinning') : result ? t('againButton') : t('generateButton')}
          </button>
        </div>

        {/* 结果 */}
        <div className="lg:w-3/5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
            {result && !isSpinning && (
              <ResultToolbar
                getText={() => toPlainText(result)}
                getCsv={() => toCsv(result)}
                fileName={`random_${league}_teams`}
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          <div className="min-h-[260px] bg-neutral-50 rounded-lg p-4" aria-live="polite" aria-busy={isSpinning}>
            {shownTeams ? (
              <ol className={`grid gap-3 ${shownTeams.length > 1 ? 'sm:grid-cols-2' : ''}`}>
                {shownTeams.map((team, index) => (
                  <li
                    key={isSpinning ? `spin-${index}` : `${team.id}-${index}`}
                    className={`bg-white rounded-xl p-4 shadow-sm flex items-center gap-4 min-w-0 ${
                      isSpinning ? 'opacity-70' : 'motion-safe:animate-fade-in'
                    } ${shownTeams.length === 1 ? 'sm:p-6' : ''}`}
                  >
                    <TeamBadge team={team} />
                    <div className="min-w-0">
                      {shownTeams.length > 1 && (
                        <p className="text-xs font-semibold uppercase tracking-wide text-primary-600">
                          #{index + 1}
                        </p>
                      )}
                      <p
                        className={`font-semibold text-neutral-900 break-words ${
                          shownTeams.length === 1 ? 'text-2xl' : 'text-lg'
                        }`}
                      >
                        {teamFullName(team)}
                      </p>
                      <p className="text-sm text-neutral-500">{teamMeta(team)}</p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="h-[228px] flex items-center justify-center text-center text-neutral-400">
                {t('empty')}
              </div>
            )}
          </div>

          {history.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-medium text-neutral-700">{t('historyTitle')}</h3>
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="text-sm text-neutral-500 hover:text-red-600"
                >
                  {t('clearHistory')}
                </button>
              </div>
              <ol className="space-y-2">
                {history.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex flex-wrap items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2"
                  >
                    {entry.teams.map((team) => (
                      <span
                        key={team.id}
                        title={teamFullName(team)}
                        className="inline-flex items-center gap-1.5 text-sm text-neutral-700"
                      >
                        <TeamBadge team={team} size="sm" />
                        <span className={entry.teams.length === 1 ? '' : 'sr-only'}>{teamFullName(team)}</span>
                      </span>
                    ))}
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
