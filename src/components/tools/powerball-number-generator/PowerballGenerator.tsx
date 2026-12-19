'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import { randomInt, shuffle } from '@/utils/random';

const WHITE_MAX = 69;
const WHITE_PICK_COUNT = 5;
const RED_MAX = 26;
const MIN_TICKETS = 1;
const MAX_TICKETS = 20;
const QUICK_COUNTS = [1, 5, 10, 20] as const;

/**
 * 官方 Power Play 43 球分布（头奖 <= 1.5 亿美元时包含 10x）：
 * 2x (24), 3x (13), 4x (3), 5x (2), 10x (1)
 */
const POWER_PLAY_POOL: readonly number[] = [
  ...Array<number>(24).fill(2),
  ...Array<number>(13).fill(3),
  ...Array<number>(3).fill(4),
  ...Array<number>(2).fill(5),
  10,
];

const WHITE_ALL: readonly number[] = Array.from({ length: WHITE_MAX }, (_, i) => i + 1);
const RED_ALL: readonly number[] = Array.from({ length: RED_MAX }, (_, i) => i + 1);

type FilterMode = 'lock' | 'exclude';

type PrizeTierId =
  | 'tier5pb'
  | 'tier5'
  | 'tier4pb'
  | 'tier4'
  | 'tier3pb'
  | 'tier3'
  | 'tier2pb'
  | 'tier1pb'
  | 'tier0pb'
  | 'none';

interface PowerballTicket {
  id: number;
  whites: number[];
  red: number;
  powerPlay: number | null;
}

interface SimulatedDraw {
  whites: number[];
  red: number;
  powerPlay: number | null;
}

interface TicketEvaluation {
  matchedWhites: Set<number>;
  matchedRed: boolean;
  tier: PrizeTierId;
}

function drawPowerPlay(): number {
  return POWER_PLAY_POOL[randomInt(POWER_PLAY_POOL.length)];
}

function generateSingleTicket(
  lockedWhites: readonly number[],
  excludedWhites: ReadonlySet<number>,
  lockedRed: number | null,
  excludedReds: ReadonlySet<number>,
  includePowerPlay: boolean,
  id: number
): PowerballTicket {
  const lockedWhiteSet = new Set(lockedWhites);
  const availableWhites = WHITE_ALL.filter(
    (num) => !lockedWhiteSet.has(num) && !excludedWhites.has(num)
  );
  const neededWhites = WHITE_PICK_COUNT - lockedWhites.length;
  const drawnWhites =
    neededWhites > 0 ? shuffle(availableWhites).slice(0, neededWhites) : [];
  const whites = [...lockedWhites, ...drawnWhites].sort((a, b) => a - b);

  let red: number;
  if (lockedRed !== null) {
    red = lockedRed;
  } else {
    const availableReds = RED_ALL.filter((num) => !excludedReds.has(num));
    red = availableReds[randomInt(availableReds.length)];
  }

  return {
    id,
    whites,
    red,
    powerPlay: includePowerPlay ? drawPowerPlay() : null,
  };
}

function evaluateTicket(ticket: PowerballTicket, draw: SimulatedDraw): TicketEvaluation {
  const winningWhiteSet = new Set(draw.whites);
  const matchedWhites = new Set(ticket.whites.filter((n) => winningWhiteSet.has(n)));
  const matchedRed = ticket.red === draw.red;
  const wCount = matchedWhites.size;

  let tier: PrizeTierId = 'none';
  if (wCount === 5 && matchedRed) tier = 'tier5pb';
  else if (wCount === 5) tier = 'tier5';
  else if (wCount === 4 && matchedRed) tier = 'tier4pb';
  else if (wCount === 4) tier = 'tier4';
  else if (wCount === 3 && matchedRed) tier = 'tier3pb';
  else if (wCount === 3) tier = 'tier3';
  else if (wCount === 2 && matchedRed) tier = 'tier2pb';
  else if (wCount === 1 && matchedRed) tier = 'tier1pb';
  else if (matchedRed) tier = 'tier0pb';

  return { matchedWhites, matchedRed, tier };
}

function padBall(num: number): string {
  return num < 10 ? `0${num}` : String(num);
}

export function PowerballGenerator() {
  const t = useTranslations('tools.powerballNumberGenerator.ui');

  const [ticketCount, setTicketCount] = useState<number>(5);
  const [includePowerPlay, setIncludePowerPlay] = useState<boolean>(true);

  const [filtersOpen, setFiltersOpen] = useState<boolean>(false);
  const [filterMode, setFilterMode] = useState<FilterMode>('lock');
  const [lockedWhites, setLockedWhites] = useState<number[]>([]);
  const [excludedWhites, setExcludedWhites] = useState<number[]>([]);
  const [lockedRed, setLockedRed] = useState<number | null>(null);
  const [excludedReds, setExcludedReds] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [tickets, setTickets] = useState<PowerballTicket[]>([]);
  const [simulatedDraw, setSimulatedDraw] = useState<SimulatedDraw | null>(null);

  const lockedWhiteSet = useMemo(() => new Set(lockedWhites), [lockedWhites]);
  const excludedWhiteSet = useMemo(() => new Set(excludedWhites), [excludedWhites]);
  const excludedRedSet = useMemo(() => new Set(excludedReds), [excludedReds]);

  const remainingWhitePool = WHITE_MAX - excludedWhites.length;
  const remainingRedPool = RED_MAX - excludedReds.length;

  const evaluations = useMemo(() => {
    if (!simulatedDraw) return null;
    return tickets.map((ticket) => evaluateTicket(ticket, simulatedDraw));
  }, [tickets, simulatedDraw]);

  const winningTicketCount = useMemo(() => {
    if (!evaluations) return 0;
    return evaluations.filter((ev) => ev.tier !== 'none').length;
  }, [evaluations]);

  const toggleWhiteBall = (num: number) => {
    setError(null);
    if (filterMode === 'lock') {
      if (lockedWhiteSet.has(num)) {
        setLockedWhites((prev) => prev.filter((n) => n !== num));
        return;
      }
      if (lockedWhites.length >= WHITE_PICK_COUNT) {
        setError(t('errorMaxLockedWhite'));
        return;
      }
      if (excludedWhiteSet.has(num)) {
        setExcludedWhites((prev) => prev.filter((n) => n !== num));
      }
      setLockedWhites((prev) => [...prev, num].sort((a, b) => a - b));
    } else {
      if (excludedWhiteSet.has(num)) {
        setExcludedWhites((prev) => prev.filter((n) => n !== num));
        return;
      }
      const nextExcludedCount = excludedWhites.length + 1;
      if (WHITE_MAX - nextExcludedCount < WHITE_PICK_COUNT) {
        setError(t('errorWhitePoolTooSmall'));
        return;
      }
      if (lockedWhiteSet.has(num)) {
        setLockedWhites((prev) => prev.filter((n) => n !== num));
      }
      setExcludedWhites((prev) => [...prev, num].sort((a, b) => a - b));
    }
  };

  const toggleRedBall = (num: number) => {
    setError(null);
    if (filterMode === 'lock') {
      if (lockedRed === num) {
        setLockedRed(null);
        return;
      }
      if (excludedRedSet.has(num)) {
        setExcludedReds((prev) => prev.filter((n) => n !== num));
      }
      setLockedRed(num);
    } else {
      if (excludedRedSet.has(num)) {
        setExcludedReds((prev) => prev.filter((n) => n !== num));
        return;
      }
      if (RED_MAX - (excludedReds.length + 1) < 1) {
        setError(t('errorRedPoolTooSmall'));
        return;
      }
      if (lockedRed === num) {
        setLockedRed(null);
      }
      setExcludedReds((prev) => [...prev, num].sort((a, b) => a - b));
    }
  };

  const clearFilters = () => {
    setLockedWhites([]);
    setExcludedWhites([]);
    setLockedRed(null);
    setExcludedReds([]);
    setError(null);
  };

  const handleGenerate = () => {
    setError(null);
    const neededWhites = WHITE_PICK_COUNT - lockedWhites.length;
    const availableWhites = WHITE_MAX - excludedWhites.length - lockedWhites.length;
    if (availableWhites < neededWhites) {
      setError(t('errorWhitePoolTooSmall'));
      return;
    }
    if (lockedRed === null && RED_MAX - excludedReds.length < 1) {
      setError(t('errorRedPoolTooSmall'));
      return;
    }

    const nextTickets: PowerballTicket[] = [];
    for (let i = 1; i <= ticketCount; i++) {
      nextTickets.push(
        generateSingleTicket(
          lockedWhites,
          excludedWhiteSet,
          lockedRed,
          excludedRedSet,
          includePowerPlay,
          i
        )
      );
    }
    setTickets(nextTickets);
  };

  const handleSimulateDraw = () => {
    setError(null);
    const winningWhites = shuffle(WHITE_ALL)
      .slice(0, WHITE_PICK_COUNT)
      .sort((a, b) => a - b);
    const winningRed = RED_ALL[randomInt(RED_MAX)];
    setSimulatedDraw({
      whites: winningWhites,
      red: winningRed,
      powerPlay: includePowerPlay ? drawPowerPlay() : null,
    });
  };

  const handleResetAll = () => {
    setTickets([]);
    setSimulatedDraw(null);
    setError(null);
  };

  const formatTierLabel = (tier: PrizeTierId): string => {
    if (tier === 'none') return t('tierNone');
    return t(`tierLabels.${tier}`);
  };

  const getText = () => {
    if (tickets.length === 0) return '';
    const lines: string[] = [];
    if (simulatedDraw) {
      const pp = simulatedDraw.powerPlay ? ` | Power Play ${simulatedDraw.powerPlay}x` : '';
      lines.push(
        `${t('simDrawHeading')}: ${simulatedDraw.whites.map(padBall).join(' ')} + PB ${padBall(
          simulatedDraw.red
        )}${pp}`
      );
      lines.push('');
    }
    tickets.forEach((ticket, idx) => {
      const whiteStr = ticket.whites.map(padBall).join(' ');
      const ppStr = ticket.powerPlay ? ` · PP ${ticket.powerPlay}x` : '';
      const ev = evaluations ? evaluations[idx] : null;
      const matchStr = ev ? ` [${formatTierLabel(ev.tier)}]` : '';
      lines.push(
        `${t('ticketRowLabel', { index: ticket.id })}: ${whiteStr} + PB ${padBall(
          ticket.red
        )}${ppStr}${matchStr}`
      );
    });
    return lines.join('\n');
  };

  const getCsv = () => {
    if (tickets.length === 0) return '';
    const header = [
      t('csvLine'),
      'W1',
      'W2',
      'W3',
      'W4',
      'W5',
      t('csvPowerball'),
      t('csvPowerPlay'),
      t('csvSimulatedResult'),
    ];
    const rows = tickets.map((ticket, idx) => {
      const ev = evaluations ? evaluations[idx] : null;
      return [
        String(ticket.id),
        ...ticket.whites.map(padBall),
        padBall(ticket.red),
        ticket.powerPlay ? `${ticket.powerPlay}x` : '-',
        ev ? formatTierLabel(ev.tier) : '-',
      ]
        .map(csvCell)
        .join(',');
    });
    return [header.map(csvCell).join(','), ...rows].join('\n');
  };

  const totalFiltersActive =
    lockedWhites.length + excludedWhites.length + (lockedRed !== null ? 1 : 0) + excludedReds.length;

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-6">
      {/* 醒目娱乐与概率演示声明 */}
      <div
        role="note"
        className="rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs sm:text-sm text-amber-950 min-w-0"
      >
        <p dir="auto" className="break-words leading-relaxed">
          <span className="font-semibold">{t('disclaimerTitle')}: </span>
          {t('disclaimerBody')}
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* 左侧控制面板 */}
        <div className="min-w-0 lg:w-2/5 space-y-5">
          {/* 注数选择 + 快捷数量 */}
          <div className="space-y-2.5 min-w-0">
            <NumberStepper
              label={t('ticketCountLabel')}
              value={ticketCount}
              onChange={setTicketCount}
              min={MIN_TICKETS}
              max={MAX_TICKETS}
              hint={t('ticketCountHint')}
            />
            <div className="flex flex-wrap gap-1.5">
              {QUICK_COUNTS.map((count) => {
                const active = ticketCount === count;
                return (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setTicketCount(count)}
                    aria-pressed={active}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors tabular-nums ${
                      active
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
                    }`}
                  >
                    {t('quickCountChip', { count })}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 模拟 Power Play 倍数开关 */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 min-w-0 space-y-1.5">
            <label className="flex items-start gap-2.5 cursor-pointer min-w-0">
              <input
                type="checkbox"
                checked={includePowerPlay}
                onChange={(e) => setIncludePowerPlay(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
              />
              <span className="min-w-0 space-y-0.5">
                <span dir="auto" className="block text-sm font-medium text-neutral-900 break-words">
                  {t('powerPlayToggle')}
                </span>
                <span dir="auto" className="block text-xs text-neutral-500 break-words">
                  {t('powerPlayHint')}
                </span>
              </span>
            </label>
          </div>

          {/* 锁定 / 排除号码折叠配置 */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-3.5 min-w-0 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setFiltersOpen((open) => !open)}
                aria-expanded={filtersOpen}
                className="text-sm font-semibold text-primary-700 hover:text-primary-800 underline underline-offset-2 text-start break-words"
              >
                {filtersOpen ? t('filtersHideButton') : t('filtersToggleButton')}
              </button>
              <span dir="auto" className="text-xs font-medium text-neutral-500 tabular-nums">
                {totalFiltersActive > 0
                  ? t('filtersActiveSummary', {
                      lockedW: lockedWhites.length,
                      lockedR: lockedRed !== null ? 1 : 0,
                      excluded: excludedWhites.length + excludedReds.length,
                    })
                  : t('filtersNoneSummary')}
              </span>
            </div>

            {filtersOpen && (
              <div className="space-y-4 pt-2 border-t border-neutral-200/80 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <OptionToggle<FilterMode>
                    label={t('filterModeLabel')}
                    value={filterMode}
                    onChange={setFilterMode}
                    options={[
                      { value: 'lock', label: t('filterModeLock') },
                      { value: 'exclude', label: t('filterModeExclude') },
                    ]}
                  />
                  {totalFiltersActive > 0 && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="text-xs font-medium text-neutral-600 hover:text-red-600 underline underline-offset-2"
                    >
                      {t('clearFiltersButton')}
                    </button>
                  )}
                </div>

                {/* 白球 1–69 选择网格 */}
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                    <span dir="auto" className="font-semibold text-neutral-800">
                      {t('whitePoolLabel')}
                    </span>
                    <span dir="auto" className="text-neutral-500 tabular-nums">
                      {t('whitePoolStatus', {
                        locked: lockedWhites.length,
                        available: remainingWhitePool,
                      })}
                    </span>
                  </div>
                  <div
                    dir="ltr"
                    className="grid grid-cols-6 min-[360px]:grid-cols-7 sm:grid-cols-10 gap-1"
                  >
                    {WHITE_ALL.map((num) => {
                      const isLocked = lockedWhiteSet.has(num);
                      const isExcluded = excludedWhiteSet.has(num);
                      let cls =
                        'border-neutral-200 bg-white text-neutral-800 hover:border-primary-300 hover:bg-primary-50/50';
                      if (isLocked) {
                        cls = 'border-primary-600 bg-primary-600 text-white shadow-sm';
                      } else if (isExcluded) {
                        cls = 'border-neutral-200 bg-neutral-200/80 text-neutral-400 line-through';
                      }
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => toggleWhiteBall(num)}
                          aria-pressed={isLocked || isExcluded}
                          aria-label={t('whiteBallAria', { num })}
                          className={`h-8 min-w-0 rounded-md border text-xs font-semibold tabular-nums transition-colors ${cls}`}
                        >
                          {num}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 红球 Powerball 1–26 选择网格 */}
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                    <span dir="auto" className="font-semibold text-red-700">
                      {t('redPoolLabel')}
                    </span>
                    <span dir="auto" className="text-neutral-500 tabular-nums">
                      {t('redPoolStatus', {
                        locked: lockedRed !== null ? 1 : 0,
                        available: remainingRedPool,
                      })}
                    </span>
                  </div>
                  <div
                    dir="ltr"
                    className="grid grid-cols-6 min-[360px]:grid-cols-7 sm:grid-cols-10 gap-1"
                  >
                    {RED_ALL.map((num) => {
                      const isLocked = lockedRed === num;
                      const isExcluded = excludedRedSet.has(num);
                      let cls =
                        'border-red-200 bg-white text-red-700 hover:border-red-400 hover:bg-red-50';
                      if (isLocked) {
                        cls = 'border-red-600 bg-red-600 text-white shadow-sm';
                      } else if (isExcluded) {
                        cls = 'border-neutral-200 bg-neutral-200/80 text-neutral-400 line-through';
                      }
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => toggleRedBall(num)}
                          aria-pressed={isLocked || isExcluded}
                          aria-label={t('redBallAria', { num })}
                          className={`h-8 min-w-0 rounded-md border text-xs font-semibold tabular-nums transition-colors ${cls}`}
                        >
                          {num}
                        </button>
                      );
                    })}
                  </div>
                </div>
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

          {/* 主操作按钮组 */}
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleGenerate}
              className="btn btn-primary flex-1 min-w-[140px]"
            >
              {ticketCount > 1
                ? t('generateManyButton', { count: ticketCount })
                : t('generateSingleButton')}
            </button>
            <button
              type="button"
              onClick={handleSimulateDraw}
              className="btn btn-secondary flex-1 min-w-[130px]"
            >
              {t('simulateDrawButton')}
            </button>
          </div>

          {(tickets.length > 0 || simulatedDraw !== null) && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleResetAll}
                className="text-xs font-medium text-neutral-500 hover:text-neutral-800 underline underline-offset-2"
              >
                {t('resetButton')}
              </button>
            </div>
          )}
        </div>

        {/* 右侧结果与模拟开奖校验区 */}
        <div className="min-w-0 lg:w-3/5 space-y-4" aria-live="polite">
          {/* 模拟开奖结果横幅 */}
          {simulatedDraw && (
            <div className="rounded-xl border border-red-200 bg-gradient-to-br from-red-50/80 to-amber-50/50 p-3.5 sm:p-4 space-y-3 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <div className="min-w-0">
                  <h3 dir="auto" className="text-sm font-bold text-neutral-900 break-words">
                    {t('simDrawHeading')}
                  </h3>
                  <p dir="auto" className="text-xs text-neutral-600 break-words">
                    {tickets.length > 0
                      ? t('simDrawSummary', {
                          matched: winningTicketCount,
                          total: tickets.length,
                        })
                      : t('simDrawNoTicketsHint')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSimulatedDraw(null)}
                  className="text-xs font-medium text-neutral-600 hover:text-neutral-900 underline underline-offset-2 shrink-0"
                >
                  {t('clearSimDrawButton')}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2" dir="ltr">
                {simulatedDraw.whites.map((num) => (
                  <span
                    key={num}
                    className="inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border-2 border-neutral-300 bg-white text-sm font-extrabold text-neutral-900 shadow-sm tabular-nums"
                  >
                    {padBall(num)}
                  </span>
                ))}
                <span className="px-0.5 text-xs font-bold text-neutral-400" aria-hidden="true">
                  +
                </span>
                <span className="inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border-2 border-red-700 bg-red-600 text-sm font-extrabold text-white shadow-sm tabular-nums">
                  {padBall(simulatedDraw.red)}
                </span>
                {simulatedDraw.powerPlay !== null && (
                  <span className="ms-1 inline-flex items-center rounded-full border border-amber-300 bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900 tabular-nums">
                    PP {simulatedDraw.powerPlay}×
                  </span>
                )}
              </div>
            </div>
          )}

          {/* 生成号码列表头部与导出工具栏 */}
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <h2 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
              {t('resultsTitle')}
            </h2>
            {tickets.length > 0 && (
              <ResultToolbar
                getText={getText}
                getCsv={getCsv}
                fileName="powerball_numbers"
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          {tickets.length === 0 ? (
            <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50/70 px-4 py-10 text-center min-w-0">
              <p dir="auto" className="text-sm text-neutral-600 max-w-md mx-auto break-words">
                {t('emptyState')}
              </p>
            </div>
          ) : (
            <ol className="space-y-2.5 min-w-0">
              {tickets.map((ticket, idx) => {
                const ev = evaluations ? evaluations[idx] : null;
                const isWinner = Boolean(ev && ev.tier !== 'none');

                return (
                  <li
                    key={ticket.id}
                    className={`rounded-xl border p-3 sm:p-3.5 transition-colors min-w-0 space-y-2 ${
                      isWinner
                        ? 'border-emerald-300 bg-emerald-50/60'
                        : 'border-neutral-200 bg-neutral-50/60'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                      <span
                        dir="auto"
                        className="text-xs font-semibold text-neutral-500 tabular-nums"
                      >
                        {t('ticketRowLabel', { index: ticket.id })}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        {ticket.powerPlay !== null && (
                          <span
                            dir="ltr"
                            className="inline-flex items-center rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 tabular-nums"
                          >
                            PP {ticket.powerPlay}×
                          </span>
                        )}
                        {ev && (
                          <span
                            dir="auto"
                            className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold break-words ${
                              isWinner
                                ? 'bg-emerald-600 text-white'
                                : 'bg-neutral-200/80 text-neutral-600'
                            }`}
                          >
                            {formatTierLabel(ev.tier)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2" dir="ltr">
                      {ticket.whites.map((num) => {
                        const hit = ev?.matchedWhites.has(num) ?? false;
                        const locked = lockedWhiteSet.has(num);
                        return (
                          <span
                            key={num}
                            className={`inline-flex h-8 w-8 min-[360px]:h-9 min-[360px]:w-9 items-center justify-center rounded-full border-2 text-xs min-[360px]:text-sm font-bold tabular-nums transition-colors ${
                              hit
                                ? 'border-emerald-600 bg-emerald-500 text-white ring-2 ring-emerald-200'
                                : locked
                                  ? 'border-primary-500 bg-primary-50 text-primary-900'
                                  : 'border-neutral-300 bg-white text-neutral-900'
                            }`}
                          >
                            {padBall(num)}
                          </span>
                        );
                      })}
                      <span
                        className="px-0.5 text-xs font-bold text-neutral-400"
                        aria-hidden="true"
                      >
                        +
                      </span>
                      <span
                        className={`inline-flex h-8 w-8 min-[360px]:h-9 min-[360px]:w-9 items-center justify-center rounded-full border-2 text-xs min-[360px]:text-sm font-extrabold tabular-nums transition-colors ${
                          ev?.matchedRed
                            ? 'border-amber-400 bg-red-600 text-white ring-2 ring-amber-300 shadow-sm'
                            : 'border-red-700 bg-red-600 text-white'
                        }`}
                      >
                        {padBall(ticket.red)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}
