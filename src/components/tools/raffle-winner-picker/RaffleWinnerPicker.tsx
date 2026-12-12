'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import { randomInt } from '@/utils/random';
import {
  drawFromParticipants,
  drawFromTicketRange,
  formatDrawTimestamp,
  formatTicketCode,
  getTicketRangeInfo,
  MAX_HISTORY_RECORDS,
  MAX_PRIZE_TIERS,
  MAX_TICKET_RANGE_SIZE,
  MAX_WINNERS_PER_TIER,
  parseParticipantLines,
  type DrawnTierResult,
  type EntryRule,
  type PoolMode,
  type PrizeTier,
  type RaffleHistoryRecord,
  type RaffleWinner,
  type TicketRangeConfig,
} from '@/utils/raffleDraw';

const STORAGE_KEY_CONFIG = 'raffleWinnerPicker.config.v1';
const STORAGE_KEY_HISTORY = 'raffleWinnerPicker.history.v1';

const ROLL_TICKS = 6;
const ROLL_INTERVAL_MS = 55;

interface SavedConfig {
  poolMode?: PoolMode;
  entriesText?: string;
  entryRule?: EntryRule;
  ticketStart?: number;
  ticketEnd?: number;
  ticketPrefix?: string;
  ticketPad?: number;
  tiers?: Array<{ name?: unknown; count?: unknown }>;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.trunc(value)));
}

export function RaffleWinnerPicker() {
  const t = useTranslations('tools.raffleWinnerPicker.ui');
  const idCounterRef = useRef(0);
  const nextId = (prefix: string) => {
    idCounterRef.current += 1;
    return `${prefix}-${idCounterRef.current}`;
  };

  const buildDefaultTiers = (): PrizeTier[] => [
    { id: nextId('tier'), name: t('defaultTier1'), count: 1 },
    { id: nextId('tier'), name: t('defaultTier2'), count: 2 },
    { id: nextId('tier'), name: t('defaultTier3'), count: 3 },
  ];

  const [poolMode, setPoolMode] = useState<PoolMode>('entries');
  const [entriesText, setEntriesText] = useState<string>(() => t('sampleEntries'));
  const [entryRule, setEntryRule] = useState<EntryRule>('uniquePerson');

  const [ticketStartText, setTicketStartText] = useState<string>('1');
  const [ticketEndText, setTicketEndText] = useState<string>('500');
  const [ticketPrefix, setTicketPrefix] = useState<string>('#');
  const [ticketPad, setTicketPad] = useState<number>(3);

  const [tiers, setTiers] = useState<PrizeTier[]>(() => buildDefaultTiers());
  const [isLoaded, setIsLoaded] = useState(false);

  // 当前开奖会话状态（按档位 ID 存储已揭晓结果，支持逐档揭晓和一键全部开奖）
  const [drawnByTierId, setDrawnByTierId] = useState<Record<string, DrawnTierResult>>({});
  const [rollingTierId, setRollingTierId] = useState<string | null>(null);
  const [rollingPreview, setRollingPreview] = useState<string[]>([]);
  const [sessionUpdatedAt, setSessionUpdatedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [history, setHistory] = useState<RaffleHistoryRecord[]>([]);
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null);

  const rollTimerRef = useRef<number | null>(null);

  const stopRolling = () => {
    if (rollTimerRef.current !== null) {
      window.clearInterval(rollTimerRef.current);
      rollTimerRef.current = null;
    }
    setRollingTierId(null);
    setRollingPreview([]);
  };

  useEffect(() => stopRolling, []);

  // 读取本地持久化配置与历史记录
  useEffect(() => {
    try {
      const rawCfg = window.localStorage.getItem(STORAGE_KEY_CONFIG);
      if (rawCfg) {
        const cfg = JSON.parse(rawCfg) as SavedConfig;
        if (cfg.poolMode === 'entries' || cfg.poolMode === 'tickets') {
          setPoolMode(cfg.poolMode);
        }
        if (typeof cfg.entriesText === 'string') {
          setEntriesText(cfg.entriesText);
        }
        if (cfg.entryRule === 'uniquePerson' || cfg.entryRule === 'perTicket') {
          setEntryRule(cfg.entryRule);
        }
        if (typeof cfg.ticketStart === 'number' && Number.isInteger(cfg.ticketStart)) {
          setTicketStartText(String(cfg.ticketStart));
        }
        if (typeof cfg.ticketEnd === 'number' && Number.isInteger(cfg.ticketEnd)) {
          setTicketEndText(String(cfg.ticketEnd));
        }
        if (typeof cfg.ticketPrefix === 'string') {
          setTicketPrefix(cfg.ticketPrefix.slice(0, 12));
        }
        if (typeof cfg.ticketPad === 'number' && Number.isInteger(cfg.ticketPad)) {
          setTicketPad(clampInt(cfg.ticketPad, 0, 8));
        }
        if (Array.isArray(cfg.tiers) && cfg.tiers.length > 0) {
          const hydrated: PrizeTier[] = cfg.tiers.slice(0, MAX_PRIZE_TIERS).map((item, i) => ({
            id: nextId('tier'),
            name: typeof item.name === 'string' ? item.name : t('tierPlaceholder', { index: i + 1 }),
            count: clampInt(
              typeof item.count === 'number' ? item.count : 1,
              1,
              MAX_WINNERS_PER_TIER
            ),
          }));
          setTiers(hydrated);
        }
      }
      const rawHistory = window.localStorage.getItem(STORAGE_KEY_HISTORY);
      if (rawHistory) {
        const parsedHistory = JSON.parse(rawHistory) as RaffleHistoryRecord[];
        if (Array.isArray(parsedHistory)) {
          setHistory(parsedHistory.slice(0, MAX_HISTORY_RECORDS));
        }
      }
    } catch {
      // 存储不可用时忽略
    }
    setIsLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ticketStart = useMemo(() => {
    const trimmed = ticketStartText.trim();
    if (!/^-?\d+$/.test(trimmed)) return Number.NaN;
    return Number.parseInt(trimmed, 10);
  }, [ticketStartText]);

  const ticketEnd = useMemo(() => {
    const trimmed = ticketEndText.trim();
    if (!/^-?\d+$/.test(trimmed)) return Number.NaN;
    return Number.parseInt(trimmed, 10);
  }, [ticketEndText]);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      const payload: SavedConfig = {
        poolMode,
        entriesText,
        entryRule,
        ticketStart: Number.isInteger(ticketStart) ? ticketStart : 1,
        ticketEnd: Number.isInteger(ticketEnd) ? ticketEnd : 500,
        ticketPrefix,
        ticketPad,
        tiers: tiers.map(({ name, count }) => ({ name, count })),
      };
      window.localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(payload));
    } catch {
      // 存储不可用时忽略
    }
  }, [poolMode, entriesText, entryRule, ticketStart, ticketEnd, ticketPrefix, ticketPad, tiers, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history));
    } catch {
      // 存储不可用时忽略
    }
  }, [history, isLoaded]);

  const parsedEntries = useMemo(() => parseParticipantLines(entriesText), [entriesText]);

  const ticketRangeConfig: TicketRangeConfig = useMemo(
    () => ({
      start: ticketStart,
      end: ticketEnd,
      prefix: ticketPrefix,
      padLength: ticketPad,
    }),
    [ticketStart, ticketEnd, ticketPrefix, ticketPad]
  );

  const ticketRangeInfo = useMemo(
    () => getTicketRangeInfo(ticketRangeConfig),
    [ticketRangeConfig]
  );

  // 已揭晓档位与已消耗的参与者/票号集合
  const { excludedKeys, excludedTickets, revealedTierCount, totalRevealedWinners } = useMemo(() => {
    const keys = new Set<string>();
    const nums = new Set<number>();
    let revealedCount = 0;
    let winnersTotal = 0;
    for (const tier of tiers) {
      const drawn = drawnByTierId[tier.id];
      if (!drawn) continue;
      revealedCount += 1;
      winnersTotal += drawn.winners.length;
      for (const w of drawn.winners) {
        if (w.participantKey) keys.add(w.participantKey);
        nums.add(w.ticketNumber);
      }
    }
    return {
      excludedKeys: keys,
      excludedTickets: nums,
      revealedTierCount: revealedCount,
      totalRevealedWinners: winnersTotal,
    };
  }, [tiers, drawnByTierId]);

  const totalPoolCapacity = useMemo(() => {
    if (poolMode === 'entries') {
      return entryRule === 'uniquePerson'
        ? parsedEntries.totalParticipants
        : parsedEntries.totalTickets;
    }
    return ticketRangeInfo.valid ? ticketRangeInfo.totalTickets : 0;
  }, [poolMode, entryRule, parsedEntries, ticketRangeInfo]);

  const remainingCapacity = useMemo(() => {
    if (poolMode === 'entries') {
      return entryRule === 'uniquePerson'
        ? Math.max(0, parsedEntries.totalParticipants - excludedKeys.size)
        : Math.max(0, parsedEntries.totalTickets - excludedTickets.size);
    }
    return ticketRangeInfo.valid
      ? Math.max(0, ticketRangeInfo.totalTickets - excludedTickets.size)
      : 0;
  }, [poolMode, entryRule, parsedEntries, ticketRangeInfo, excludedKeys.size, excludedTickets.size]);

  const totalRequestedWinners = useMemo(
    () => tiers.reduce((sum, tier) => sum + tier.count, 0),
    [tiers]
  );

  // 按“从末等奖到一等奖”找出下一个尚未揭晓的档位
  const nextUnrevealedTier = useMemo(() => {
    for (let i = tiers.length - 1; i >= 0; i--) {
      if (!drawnByTierId[tiers[i].id]) {
        return tiers[i];
      }
    }
    return null;
  }, [tiers, drawnByTierId]);

  const allTiersRevealed = tiers.length > 0 && revealedTierCount === tiers.length;
  const hasAnyRevealed = revealedTierCount > 0;

  const invalidateSession = () => {
    stopRolling();
    setDrawnByTierId({});
    setSessionUpdatedAt(null);
    setError(null);
  };

  const validatePoolBeforeDraw = (): string | null => {
    if (tiers.length === 0 || totalRequestedWinners <= 0) {
      return t('errorNoTiers');
    }
    if (poolMode === 'entries') {
      if (parsedEntries.totalParticipants === 0 || parsedEntries.totalTickets === 0) {
        return t('errorEmptyEntries');
      }
    } else {
      if (ticketRangeInfo.reversed) return t('errorRangeReversed');
      if (ticketRangeInfo.tooLarge) {
        return t('errorRangeTooLarge', { max: MAX_TICKET_RANGE_SIZE.toLocaleString() });
      }
      if (!ticketRangeInfo.valid) return t('errorRangeInvalid');
    }
    return null;
  };

  const getTierDisplayName = (tier: PrizeTier, index: number) => {
    const trimmed = tier.name.trim();
    return trimmed || t('tierPlaceholder', { index: index + 1 });
  };

  const drawForSingleTier = (
    tier: PrizeTier,
    tierIndex: number,
    usedKeys: Set<string>,
    usedTickets: Set<number>,
    timestamp: string
  ): DrawnTierResult => {
    const winners: RaffleWinner[] =
      poolMode === 'entries'
        ? drawFromParticipants(parsedEntries, tier.count, entryRule, usedKeys, usedTickets)
        : drawFromTicketRange(ticketRangeConfig, tier.count, usedTickets);

    for (const w of winners) {
      if (w.participantKey) usedKeys.add(w.participantKey);
      usedTickets.add(w.ticketNumber);
    }

    return {
      tierId: tier.id,
      tierName: getTierDisplayName(tier, tierIndex),
      requestedCount: tier.count,
      winners,
      drawnAt: timestamp,
    };
  };

  const archiveCompletedDraw = (completedMap: Record<string, DrawnTierResult>, drawnAt: string) => {
    const orderedTiers: DrawnTierResult[] = tiers
      .map((tier) => completedMap[tier.id])
      .filter((item): item is DrawnTierResult => Boolean(item));

    const totalWinners = orderedTiers.reduce((acc, item) => acc + item.winners.length, 0);
    if (totalWinners === 0) return;

    const record: RaffleHistoryRecord = {
      id: `${Date.now()}-${randomInt(100000)}`,
      drawnAt,
      poolMode,
      entryRule,
      poolSummaryCount:
        poolMode === 'entries' ? parsedEntries.totalParticipants : ticketRangeInfo.totalTickets,
      poolTotalTickets:
        poolMode === 'entries' ? parsedEntries.totalTickets : ticketRangeInfo.totalTickets,
      totalWinners,
      tiers: orderedTiers,
    };

    setHistory((prev) => [record, ...prev].slice(0, MAX_HISTORY_RECORDS));
  };

  const buildRollingSamples = (count: number): string[] => {
    const sampleCount = Math.min(count, 6);
    const previews: string[] = [];
    if (poolMode === 'entries' && parsedEntries.participants.length > 0) {
      for (let i = 0; i < sampleCount; i++) {
        const p = parsedEntries.participants[randomInt(parsedEntries.participants.length)];
        previews.push(p.name);
      }
      return previews;
    }
    if (poolMode === 'tickets' && ticketRangeInfo.valid) {
      for (let i = 0; i < sampleCount; i++) {
        const num = ticketRangeConfig.start + randomInt(ticketRangeInfo.totalTickets);
        previews.push(formatTicketCode(num, ticketRangeConfig.prefix, ticketRangeConfig.padLength));
      }
      return previews;
    }
    return [];
  };

  const runWithRollAnimation = (targetTierId: string, sampleCount: number, onFinish: () => void) => {
    if (prefersReducedMotion() || totalPoolCapacity <= 1 || sampleCount <= 0) {
      onFinish();
      return;
    }
    stopRolling();
    setRollingTierId(targetTierId);
    setRollingPreview(buildRollingSamples(sampleCount));
    let tick = 0;
    rollTimerRef.current = window.setInterval(() => {
      tick += 1;
      if (tick >= ROLL_TICKS) {
        stopRolling();
        onFinish();
        return;
      }
      setRollingPreview(buildRollingSamples(sampleCount));
    }, ROLL_INTERVAL_MS);
  };

  /** 一键全部开奖：若正处于逐档揭晓中途，则抽完剩余档位；否则重置奖池并一次性抽出全部档位 */
  const handleDrawAll = () => {
    stopRolling();
    const validationErr = validatePoolBeforeDraw();
    if (validationErr) {
      setError(validationErr);
      return;
    }

    const isMidSession = hasAnyRevealed && !allTiersRevealed;
    const baseDrawn: Record<string, DrawnTierResult> = isMidSession ? { ...drawnByTierId } : {};
    const usedKeys = isMidSession ? new Set(excludedKeys) : new Set<string>();
    const usedTickets = isMidSession ? new Set(excludedTickets) : new Set<number>();

    const availableNow =
      poolMode === 'entries'
        ? entryRule === 'uniquePerson'
          ? parsedEntries.totalParticipants - usedKeys.size
          : parsedEntries.totalTickets - usedTickets.size
        : ticketRangeInfo.totalTickets - usedTickets.size;

    if (availableNow <= 0) {
      setError(t('errorPoolExhausted'));
      return;
    }
    setError(null);

    const nowIso = new Date().toISOString();
    // 从末等奖向一等奖顺序无放回抽签（数学分布完全等价，逻辑与逐档揭晓一致）
    for (let i = tiers.length - 1; i >= 0; i--) {
      const tier = tiers[i];
      if (baseDrawn[tier.id]) continue;
      baseDrawn[tier.id] = drawForSingleTier(tier, i, usedKeys, usedTickets, nowIso);
    }

    const topTier = tiers[0];
    runWithRollAnimation(topTier.id, topTier.count, () => {
      setDrawnByTierId(baseDrawn);
      setSessionUpdatedAt(nowIso);
      archiveCompletedDraw(baseDrawn, nowIso);
    });
  };

  /** 逐档揭晓：从末等奖到一等奖依次开奖制造悬念 */
  const handleRevealNextTier = () => {
    stopRolling();
    const validationErr = validatePoolBeforeDraw();
    if (validationErr) {
      setError(validationErr);
      return;
    }

    // 若上一轮已全部揭晓完毕，自动开启新一轮逐档揭晓
    const startFresh = allTiersRevealed;
    const baseDrawn: Record<string, DrawnTierResult> = startFresh ? {} : { ...drawnByTierId };
    const usedKeys = startFresh ? new Set<string>() : new Set(excludedKeys);
    const usedTickets = startFresh ? new Set<number>() : new Set(excludedTickets);

    let targetIndex = -1;
    for (let i = tiers.length - 1; i >= 0; i--) {
      if (!baseDrawn[tiers[i].id]) {
        targetIndex = i;
        break;
      }
    }
    if (targetIndex === -1) return;

    const availableNow =
      poolMode === 'entries'
        ? entryRule === 'uniquePerson'
          ? parsedEntries.totalParticipants - usedKeys.size
          : parsedEntries.totalTickets - usedTickets.size
        : ticketRangeInfo.totalTickets - usedTickets.size;

    if (availableNow <= 0) {
      setError(t('errorPoolExhausted'));
      return;
    }
    setError(null);

    const targetTier = tiers[targetIndex];
    const nowIso = new Date().toISOString();
    const drawnTier = drawForSingleTier(targetTier, targetIndex, usedKeys, usedTickets, nowIso);
    const nextDrawnMap: Record<string, DrawnTierResult> = {
      ...baseDrawn,
      [targetTier.id]: drawnTier,
    };

    const completesAll = tiers.every((tier) => Boolean(nextDrawnMap[tier.id]));

    if (startFresh) {
      setDrawnByTierId({});
    }

    runWithRollAnimation(targetTier.id, targetTier.count, () => {
      setDrawnByTierId(nextDrawnMap);
      setSessionUpdatedAt(nowIso);
      if (completesAll) {
        archiveCompletedDraw(nextDrawnMap, nowIso);
      }
    });
  };

  const handleResetPool = () => {
    invalidateSession();
  };

  const handlePoolModeChange = (nextMode: PoolMode) => {
    if (nextMode === poolMode) return;
    setPoolMode(nextMode);
    invalidateSession();
  };

  const handleAddTier = () => {
    if (tiers.length >= MAX_PRIZE_TIERS) return;
    const nextIndex = tiers.length + 1;
    setTiers((prev) => [
      ...prev,
      { id: nextId('tier'), name: t('tierPlaceholder', { index: nextIndex }), count: 1 },
    ]);
    invalidateSession();
  };

  const handleRemoveTier = (tierId: string) => {
    if (tiers.length <= 1) return;
    setTiers((prev) => prev.filter((item) => item.id !== tierId));
    invalidateSession();
  };

  const handleTierNameChange = (tierId: string, name: string) => {
    setTiers((prev) => prev.map((item) => (item.id === tierId ? { ...item, name } : item)));
    setDrawnByTierId((prev) => {
      const existing = prev[tierId];
      if (!existing) return prev;
      return {
        ...prev,
        [tierId]: { ...existing, tierName: name.trim() || existing.tierName },
      };
    });
  };

  const handleTierCountChange = (tierId: string, nextCount: number) => {
    const safe = clampInt(nextCount, 1, MAX_WINNERS_PER_TIER);
    setTiers((prev) => prev.map((item) => (item.id === tierId ? { ...item, count: safe } : item)));
    invalidateSession();
  };

  const handleLoadSampleEntries = () => {
    setEntriesText(t('sampleEntries'));
    invalidateSession();
  };

  const handleClearEntries = () => {
    setEntriesText('');
    invalidateSession();
  };

  const handleClearHistory = () => {
    setHistory([]);
    setExpandedHistoryId(null);
  };

  // 构建公示 TXT 导出文本
  const getText = (): string => {
    if (!hasAnyRevealed) return '';
    const modeLabel = poolMode === 'entries' ? t('modeEntries') : t('modeTickets');
    const ruleLabel =
      poolMode === 'entries'
        ? entryRule === 'uniquePerson'
          ? t('ruleUniquePersonShort')
          : t('rulePerTicketShort')
        : t('ruleTicketRangeShort');
    const poolSummary =
      poolMode === 'entries'
        ? t('entriesStatsSummary', {
            participants: parsedEntries.totalParticipants,
            tickets: parsedEntries.totalTickets,
          })
        : t('ticketsRangeSummary', {
            start: formatTicketCode(ticketRangeConfig.start, ticketPrefix, ticketPad),
            end: formatTicketCode(ticketRangeConfig.end, ticketPrefix, ticketPad),
            total: ticketRangeInfo.totalTickets,
          });

    const lines: string[] = [
      t('exportHeaderTitle'),
      `${t('exportTimestampLabel')}: ${sessionUpdatedAt ? formatDrawTimestamp(sessionUpdatedAt) : ''}`,
      `${t('exportModeLabel')}: ${modeLabel} (${ruleLabel})`,
      `${t('exportPoolLabel')}: ${poolSummary}`,
      '',
    ];

    tiers.forEach((tier, idx) => {
      const drawn = drawnByTierId[tier.id];
      if (!drawn) return;
      lines.push(
        `[${idx + 1}] ${drawn.tierName} (${drawn.winners.length}/${drawn.requestedCount}) — ${formatDrawTimestamp(drawn.drawnAt)}`
      );
      if (drawn.winners.length === 0) {
        lines.push(`  - ${t('noRemainingPoolWinner')}`);
      } else {
        for (const w of drawn.winners) {
          if (poolMode === 'entries') {
            lines.push(
              `  ${w.rankInTier}. ${w.label} (${t('winnerTicketMeta', {
                ticket: w.ticketCode,
                tickets: w.participantTickets ?? 1,
              })})`
            );
          } else {
            lines.push(`  ${w.rankInTier}. ${w.ticketCode}`);
          }
        }
      }
      lines.push('');
    });

    return lines.join('\n').trim();
  };

  // 构建公示 CSV 导出内容
  const getCsv = (): string => {
    if (!hasAnyRevealed) return '';
    const header = [
      t('csvTier'),
      t('csvRank'),
      t('csvWinner'),
      t('csvTicketCode'),
      t('csvTicketsHeld'),
      t('csvDrawnAt'),
    ];
    const rows: string[] = [];

    tiers.forEach((tier) => {
      const drawn = drawnByTierId[tier.id];
      if (!drawn) return;
      const ts = formatDrawTimestamp(drawn.drawnAt);
      for (const w of drawn.winners) {
        rows.push(
          [
            csvCell(drawn.tierName),
            String(w.rankInTier),
            csvCell(w.label),
            csvCell(w.ticketCode),
            String(w.participantTickets ?? 1),
            csvCell(ts),
          ].join(',')
        );
      }
    });

    return [header.map(csvCell).join(','), ...rows].join('\n');
  };

  const revealButtonLabel =
    hasAnyRevealed && !allTiersRevealed && nextUnrevealedTier
      ? t('revealNextButton', {
          tier: getTierDisplayName(
            nextUnrevealedTier,
            tiers.findIndex((item) => item.id === nextUnrevealedTier.id)
          ),
        })
      : t('revealStepByStepButton');

  const drawAllButtonLabel =
    hasAnyRevealed && !allTiersRevealed ? t('drawRemainingAllButton') : t('drawAllButton');

  const capacityInsufficient =
    totalPoolCapacity > 0 && !hasAnyRevealed && totalRequestedWinners > totalPoolCapacity;

  const isRolling = rollingTierId !== null;

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* 左侧：奖池与多档奖项配置 */}
        <div className="min-w-0 lg:w-2/5 space-y-5">
          {/* 1. 奖池模式切换 */}
          <OptionToggle<PoolMode>
            label={t('poolModeLabel')}
            value={poolMode}
            onChange={handlePoolModeChange}
            options={[
              { value: 'entries', label: t('modeEntries') },
              { value: 'tickets', label: t('modeTickets') },
            ]}
          />

          {/* 2A. 参与者名单模式 */}
          {poolMode === 'entries' ? (
            <div className="space-y-3 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <label
                  htmlFor="raffle-entries-input"
                  dir="auto"
                  className="text-sm font-medium text-neutral-800 break-words"
                >
                  {t('entriesLabel')}
                </label>
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={handleLoadSampleEntries}
                    className="text-primary-600 hover:text-primary-700 font-medium underline underline-offset-2"
                  >
                    {t('sampleButton')}
                  </button>
                  <button
                    type="button"
                    onClick={handleClearEntries}
                    className="text-neutral-500 hover:text-neutral-800 underline underline-offset-2"
                  >
                    {t('clearEntriesButton')}
                  </button>
                </div>
              </div>

              <textarea
                id="raffle-entries-input"
                dir="auto"
                rows={7}
                value={entriesText}
                onChange={(e) => {
                  setEntriesText(e.target.value);
                  invalidateSession();
                }}
                placeholder={t('entriesPlaceholder')}
                className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
              />

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs text-neutral-700 min-w-0">
                <span dir="auto" className="font-medium tabular-nums break-words">
                  {t('entriesStatsSummary', {
                    participants: parsedEntries.totalParticipants,
                    tickets: parsedEntries.totalTickets,
                  })}
                </span>
                <span dir="auto" className="text-neutral-500 break-words">
                  {t('entriesFormatHint')}
                </span>
              </div>

              {/* 同一人最多中奖一次（按人去重）勾选框 */}
              <label className="flex items-start gap-2.5 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 cursor-pointer min-w-0">
                <input
                  type="checkbox"
                  checked={entryRule === 'uniquePerson'}
                  onChange={(e) => {
                    setEntryRule(e.target.checked ? 'uniquePerson' : 'perTicket');
                    invalidateSession();
                  }}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="min-w-0 space-y-0.5">
                  <span dir="auto" className="block text-sm font-medium text-neutral-900 break-words">
                    {t('uniquePersonLabel')}
                  </span>
                  <span dir="auto" className="block text-xs text-neutral-500 break-words">
                    {entryRule === 'uniquePerson'
                      ? t('uniquePersonOnHint')
                      : t('uniquePersonOffHint')}
                  </span>
                </span>
              </label>
            </div>
          ) : (
            /* 2B. 连续票号区间模式 */
            <div className="space-y-3.5 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 min-w-0">
              <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-3 min-w-0">
                <div className="min-w-0 space-y-1.5">
                  <label
                    htmlFor="raffle-ticket-start"
                    dir="auto"
                    className="block text-xs font-medium text-neutral-700 break-words"
                  >
                    {t('ticketStartLabel')}
                  </label>
                  <input
                    id="raffle-ticket-start"
                    type="number"
                    inputMode="numeric"
                    dir="ltr"
                    value={ticketStartText}
                    onChange={(e) => {
                      setTicketStartText(e.target.value);
                      invalidateSession();
                    }}
                    className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm font-medium text-neutral-900 tabular-nums outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                  />
                </div>
                <div className="min-w-0 space-y-1.5">
                  <label
                    htmlFor="raffle-ticket-end"
                    dir="auto"
                    className="block text-xs font-medium text-neutral-700 break-words"
                  >
                    {t('ticketEndLabel')}
                  </label>
                  <input
                    id="raffle-ticket-end"
                    type="number"
                    inputMode="numeric"
                    dir="ltr"
                    value={ticketEndText}
                    onChange={(e) => {
                      setTicketEndText(e.target.value);
                      invalidateSession();
                    }}
                    className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm font-medium text-neutral-900 tabular-nums outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-3 min-w-0">
                <div className="min-w-0 space-y-1.5">
                  <label
                    htmlFor="raffle-ticket-prefix"
                    dir="auto"
                    className="block text-xs font-medium text-neutral-700 break-words"
                  >
                    {t('ticketPrefixLabel')}
                  </label>
                  <input
                    id="raffle-ticket-prefix"
                    type="text"
                    dir="ltr"
                    maxLength={12}
                    value={ticketPrefix}
                    onChange={(e) => {
                      setTicketPrefix(e.target.value);
                      invalidateSession();
                    }}
                    placeholder="# / TKT-"
                    className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                  />
                </div>
                <div className="min-w-0 space-y-1.5">
                  <label
                    htmlFor="raffle-ticket-pad"
                    dir="auto"
                    className="block text-xs font-medium text-neutral-700 break-words"
                  >
                    {t('ticketPadLabel')}
                  </label>
                  <div className="inline-flex w-full items-center justify-between rounded-lg border border-neutral-200 bg-white">
                    <button
                      type="button"
                      onClick={() => {
                        setTicketPad((p) => clampInt(p - 1, 0, 8));
                        invalidateSession();
                      }}
                      disabled={ticketPad <= 0}
                      aria-label="−"
                      className="px-3 py-2 text-sm text-neutral-600 hover:bg-neutral-50 disabled:opacity-40"
                    >
                      −
                    </button>
                    <span
                      id="raffle-ticket-pad"
                      dir="ltr"
                      className="text-sm font-medium text-neutral-900 tabular-nums"
                    >
                      {ticketPad}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setTicketPad((p) => clampInt(p + 1, 0, 8));
                        invalidateSession();
                      }}
                      disabled={ticketPad >= 8}
                      aria-label="+"
                      className="px-3 py-2 text-sm text-neutral-600 hover:bg-neutral-50 disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {ticketRangeInfo.valid ? (
                <p
                  dir="auto"
                  className="rounded-lg border border-primary-200/70 bg-primary-50/60 px-3 py-2 text-xs font-medium text-primary-900 break-words"
                >
                  {t('ticketsRangeSummary', {
                    start: formatTicketCode(ticketRangeConfig.start, ticketPrefix, ticketPad),
                    end: formatTicketCode(ticketRangeConfig.end, ticketPrefix, ticketPad),
                    total: ticketRangeInfo.totalTickets,
                  })}
                </p>
              ) : (
                <p role="alert" dir="auto" className="text-xs font-medium text-red-700 break-words">
                  {ticketRangeInfo.reversed
                    ? t('errorRangeReversed')
                    : ticketRangeInfo.tooLarge
                      ? t('errorRangeTooLarge', { max: MAX_TICKET_RANGE_SIZE.toLocaleString() })
                      : t('errorRangeInvalid')}
                </p>
              )}
            </div>
          )}

          {/* 3. 多档奖项配置 */}
          <div className="space-y-3 pt-1 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <h2 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                {t('tiersHeading')}
              </h2>
              <span dir="auto" className="text-xs font-medium text-neutral-500 tabular-nums break-words">
                {t('tiersSummary', {
                  tiers: tiers.length,
                  winners: totalRequestedWinners,
                })}
              </span>
            </div>

            <div className="space-y-2 max-h-[300px] overflow-y-auto pe-0.5 min-w-0">
              {tiers.map((tier, index) => (
                <div
                  key={tier.id}
                  className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-2.5 space-y-2 min-w-0"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      dir="ltr"
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums ${
                        index === 0
                          ? 'bg-amber-100 text-amber-800 border border-amber-300'
                          : index === 1
                            ? 'bg-slate-100 text-slate-700 border border-slate-300'
                            : index === 2
                              ? 'bg-orange-100 text-orange-800 border border-orange-200'
                              : 'bg-primary-50 text-primary-700 border border-primary-200'
                      }`}
                    >
                      {index + 1}
                    </span>
                    <input
                      type="text"
                      dir="auto"
                      value={tier.name}
                      onChange={(e) => handleTierNameChange(tier.id, e.target.value)}
                      placeholder={t('tierPlaceholder', { index: index + 1 })}
                      aria-label={t('tierNameAria', { index: index + 1 })}
                      className="min-w-0 flex-1 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveTier(tier.id)}
                      disabled={tiers.length <= 1}
                      aria-label={t('removeTierAria', { index: index + 1 })}
                      className="shrink-0 rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-200/70 hover:text-red-600 disabled:opacity-30 transition-colors"
                    >
                      <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                      </svg>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 ps-8 min-w-0">
                    <span dir="auto" className="text-xs text-neutral-500 break-words">
                      {t('tierWinnersLabel')}
                    </span>
                    <div className="inline-flex items-center rounded-lg border border-neutral-200 bg-white">
                      <button
                        type="button"
                        onClick={() => handleTierCountChange(tier.id, tier.count - 1)}
                        disabled={tier.count <= 1}
                        aria-label="−"
                        className="px-2.5 py-1 text-xs font-medium text-neutral-600 hover:bg-neutral-50 disabled:opacity-40"
                      >
                        −
                      </button>
                      <input
                        type="number"
                        inputMode="numeric"
                        dir="ltr"
                        min={1}
                        max={MAX_WINNERS_PER_TIER}
                        value={tier.count}
                        onChange={(e) => {
                          const parsed = Number.parseInt(e.target.value, 10);
                          if (Number.isFinite(parsed)) {
                            handleTierCountChange(tier.id, parsed);
                          }
                        }}
                        aria-label={t('tierWinnersAria', { index: index + 1 })}
                        className="w-14 border-x border-neutral-200 py-1 text-center text-xs font-semibold text-neutral-900 tabular-nums outline-none focus:bg-primary-50"
                      />
                      <button
                        type="button"
                        onClick={() => handleTierCountChange(tier.id, tier.count + 1)}
                        disabled={tier.count >= MAX_WINNERS_PER_TIER}
                        aria-label="+"
                        className="px-2.5 py-1 text-xs font-medium text-neutral-600 hover:bg-neutral-50 disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {tiers.length < MAX_PRIZE_TIERS && (
              <button
                type="button"
                onClick={handleAddTier}
                className="w-full rounded-xl border border-dashed border-neutral-300 py-2 text-xs font-medium text-neutral-600 hover:border-primary-400 hover:text-primary-700 transition-colors"
              >
                {t('addTierButton')}
              </button>
            )}

            {capacityInsufficient && (
              <p
                role="status"
                dir="auto"
                className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 break-words"
              >
                {t('warningCapacityShort', {
                  needed: totalRequestedWinners,
                  available: totalPoolCapacity,
                })}
              </p>
            )}
          </div>

          {/* 错误提示 */}
          {error && (
            <p
              role="alert"
              dir="auto"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 break-words"
            >
              {error}
            </p>
          )}

          {/* 4. 主操作按钮组 */}
          <div className="space-y-2.5 pt-1 min-w-0">
            <button
              type="button"
              onClick={handleDrawAll}
              disabled={isRolling}
              className="btn btn-primary w-full justify-center py-2.5 text-sm font-semibold disabled:opacity-60"
            >
              {drawAllButtonLabel}
            </button>
            <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2.5 min-w-0">
              <button
                type="button"
                onClick={handleRevealNextTier}
                disabled={isRolling}
                className="btn btn-secondary w-full justify-center py-2 text-sm font-medium disabled:opacity-60 break-words"
              >
                {revealButtonLabel}
              </button>
              <button
                type="button"
                onClick={handleResetPool}
                disabled={!hasAnyRevealed && !isRolling}
                className="btn btn-secondary w-full justify-center py-2 text-sm text-neutral-600 disabled:opacity-45"
              >
                {t('resetPoolButton')}
              </button>
            </div>
          </div>
        </div>

        {/* 右侧：开奖公示结果区与历史记录 */}
        <div className="min-w-0 lg:w-3/5 flex flex-col space-y-5" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {t('resultsTitle')}
            </h2>
            {hasAnyRevealed && !isRolling && (
              <ResultToolbar
                getText={getText}
                getCsv={getCsv}
                fileName="raffle_winners"
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          {/* 当前开奖状态摘要条 */}
          {hasAnyRevealed && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary-100 bg-primary-50/50 px-3.5 py-2.5 text-xs text-primary-950 min-w-0">
              <span dir="auto" className="font-medium break-words">
                {t('sessionStatusSummary', {
                  revealed: revealedTierCount,
                  totalTiers: tiers.length,
                  winners: totalRevealedWinners,
                  remaining: remainingCapacity,
                })}
              </span>
              {sessionUpdatedAt && (
                <span dir="ltr" className="font-mono text-primary-800/80 tabular-nums">
                  {formatDrawTimestamp(sessionUpdatedAt)}
                </span>
              )}
            </div>
          )}

          {/* 档位揭晓卡片列表 */}
          {!hasAnyRevealed && !isRolling ? (
            <div className="flex-1 flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-200 bg-neutral-50/60 p-6 sm:p-10 text-center space-y-3 min-w-0">
              <p dir="auto" className="max-w-md text-sm text-neutral-600 leading-relaxed break-words">
                {t('emptyState')}
              </p>
              <p dir="auto" className="text-xs text-neutral-500 break-words">
                {t('emptyStateSubhint')}
              </p>
            </div>
          ) : (
            <div className="space-y-3.5 min-w-0">
              {tiers.map((tier, index) => {
                const drawn = drawnByTierId[tier.id];
                const isCurrentlyRolling = rollingTierId === tier.id;
                const isNextToReveal = nextUnrevealedTier?.id === tier.id;
                const displayName = getTierDisplayName(tier, index);
                const isTopTier = index === 0;

                return (
                  <div
                    key={tier.id}
                    className={`rounded-2xl border p-4 transition-all min-w-0 ${
                      drawn
                        ? isTopTier
                          ? 'border-amber-300 bg-amber-50/40 shadow-sm'
                          : 'border-neutral-200 bg-white shadow-sm'
                        : isCurrentlyRolling
                          ? 'border-primary-400 bg-primary-50/40'
                          : isNextToReveal
                            ? 'border-dashed border-primary-300 bg-primary-50/20'
                            : 'border-dashed border-neutral-200 bg-neutral-50/50'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-neutral-100 min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          dir="ltr"
                          className={`inline-flex h-6 min-w-[1.5rem] items-center justify-center rounded-full px-1.5 text-xs font-bold tabular-nums ${
                            isTopTier
                              ? 'bg-amber-200 text-amber-950'
                              : index === 1
                                ? 'bg-slate-200 text-slate-800'
                                : index === 2
                                  ? 'bg-orange-200 text-orange-950'
                                  : 'bg-primary-100 text-primary-800'
                          }`}
                        >
                          #{index + 1}
                        </span>
                        <h3
                          dir="auto"
                          className="text-base font-semibold text-neutral-900 break-words"
                        >
                          {displayName}
                        </h3>
                        <span
                          dir="auto"
                          className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-600 tabular-nums"
                        >
                          {t('tierSlotBadge', { count: tier.count })}
                        </span>
                      </div>

                      {drawn ? (
                        <span
                          dir="ltr"
                          className="text-xs font-mono text-neutral-500 tabular-nums"
                        >
                          {formatDrawTimestamp(drawn.drawnAt)}
                        </span>
                      ) : (
                        <span
                          dir="auto"
                          className={`text-xs font-medium ${
                            isCurrentlyRolling
                              ? 'text-primary-700'
                              : isNextToReveal
                                ? 'text-primary-600'
                                : 'text-neutral-400'
                          }`}
                        >
                          {isCurrentlyRolling
                            ? t('rollingLabel')
                            : isNextToReveal
                              ? t('nextUpBadge')
                              : t('pendingBadge')}
                        </span>
                      )}
                    </div>

                    {isCurrentlyRolling ? (
                      <div className="mt-3 flex flex-wrap gap-2 min-w-0">
                        {rollingPreview.map((item, idx) => (
                          <span
                            key={`${item}-${idx}`}
                            dir="auto"
                            className="inline-flex items-center rounded-xl border border-primary-200 bg-white px-3 py-1.5 text-sm font-semibold text-primary-700 animate-pulse break-words"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    ) : drawn ? (
                      drawn.winners.length === 0 ? (
                        <p dir="auto" className="mt-3 text-sm text-neutral-500 break-words">
                          {t('noRemainingPoolWinner')}
                        </p>
                      ) : (
                        <ol className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 min-w-0">
                          {drawn.winners.map((winner) => (
                            <li
                              key={`${drawn.tierId}-${winner.ticketNumber}-${winner.rankInTier}`}
                              className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 min-w-0 ${
                                isTopTier
                                  ? 'border-amber-200 bg-white'
                                  : 'border-neutral-200/80 bg-neutral-50/70'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span
                                  dir="ltr"
                                  className="text-xs font-semibold text-neutral-400 tabular-nums shrink-0"
                                >
                                  {winner.rankInTier}.
                                </span>
                                <span
                                  dir="auto"
                                  className={`font-semibold text-neutral-900 break-words min-w-0 ${
                                    isTopTier ? 'text-base' : 'text-sm'
                                  }`}
                                >
                                  {winner.label}
                                </span>
                              </div>
                              {poolMode === 'entries' && (
                                <span
                                  dir="ltr"
                                  className="shrink-0 rounded-md bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-600 tabular-nums"
                                >
                                  {winner.ticketCode}
                                </span>
                              )}
                            </li>
                          ))}
                        </ol>
                      )
                    ) : (
                      <p dir="auto" className="mt-3 text-xs text-neutral-500 break-words">
                        {isNextToReveal ? t('pendingNextHint') : t('pendingTierHint')}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* 历史开奖记录区 */}
          {history.length > 0 && (
            <div className="pt-4 border-t border-neutral-100 space-y-3 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <h3 dir="auto" className="text-sm font-semibold text-neutral-800 break-words">
                  {t('historyHeading', { count: history.length })}
                </h3>
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="text-xs text-neutral-500 hover:text-red-600 underline underline-offset-2"
                >
                  {t('clearHistoryButton')}
                </button>
              </div>

              <div className="space-y-2 min-w-0">
                {history.map((record) => {
                  const isOpen = expandedHistoryId === record.id;
                  return (
                    <div
                      key={record.id}
                      className="rounded-xl border border-neutral-200 bg-neutral-50/60 overflow-hidden min-w-0"
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedHistoryId(isOpen ? null : record.id)}
                        aria-expanded={isOpen}
                        className="w-full flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-start hover:bg-neutral-100/70 transition-colors min-w-0"
                      >
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                          <span
                            dir="ltr"
                            className="text-xs font-mono font-medium text-neutral-700 tabular-nums"
                          >
                            {formatDrawTimestamp(record.drawnAt)}
                          </span>
                          <span
                            dir="auto"
                            className="rounded-md bg-white border border-neutral-200 px-1.5 py-0.5 text-xs text-neutral-600"
                          >
                            {record.poolMode === 'entries' ? t('modeEntries') : t('modeTickets')}
                          </span>
                          <span
                            dir="auto"
                            className="text-xs text-neutral-600 tabular-nums break-words"
                          >
                            {t('historyRecordMeta', {
                              winners: record.totalWinners,
                              tickets: record.poolTotalTickets,
                            })}
                          </span>
                        </div>
                        <span className="text-xs font-medium text-primary-600 shrink-0">
                          {isOpen ? t('historyHide') : t('historyView')}
                        </span>
                      </button>

                      {isOpen && (
                        <div className="border-t border-neutral-200 bg-white px-3 py-2.5 space-y-2 min-w-0">
                          {record.tiers.map((tier) => (
                            <div key={tier.tierId} className="text-xs space-y-1 min-w-0">
                              <p dir="auto" className="font-semibold text-neutral-800 break-words">
                                {tier.tierName}
                              </p>
                              <p dir="auto" className="text-neutral-600 break-words">
                                {tier.winners.length > 0
                                  ? tier.winners
                                      .map((w) =>
                                        record.poolMode === 'entries'
                                          ? `${w.label} (${w.ticketCode})`
                                          : w.ticketCode
                                      )
                                      .join(', ')
                                  : t('noRemainingPoolWinner')}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
