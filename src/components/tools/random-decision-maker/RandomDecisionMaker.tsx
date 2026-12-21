'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ResultToolbar } from '../shared/ResultToolbar';
import { copyText, csvCell } from '@/utils/download';
import { parseLines, randomInt } from '@/utils/random';
import {
  buildDecisionShareUrl,
  clampCons,
  clampCustomWeight,
  clampPros,
  computeWeightedShares,
  createKnockoutBracket,
  decisionShareHash,
  decodeDecisionShare,
  encodeDecisionShare,
  flipKnockoutCoin,
  MAX_CONS,
  MAX_CUSTOM_WEIGHT,
  MAX_OPTIONS,
  MAX_PROS,
  MIN_CONS,
  MIN_OPTIONS,
  MIN_PROS,
  pickEqualOption,
  pickWeightedOption,
  resolveKnockoutMatch,
  type DecisionMode,
  type DecisionOption,
  type GutFeedback,
  type KnockoutState,
} from '@/utils/decisionMaker';

type TemplateKey = 'food' | 'weekend' | 'task' | 'team';

interface DecisionLogEntry {
  id: string;
  timestamp: string;
  mode: DecisionMode;
  winnerId: string;
  winnerLabel: string;
  detail: string;
  gutFeedback: GutFeedback;
}

interface CurrentPick {
  logId: string;
  mode: DecisionMode;
  winnerId: string;
  winnerLabel: string;
  sharePct: string;
  detail: string;
  gutFeedback: GutFeedback;
}

const STORAGE_KEY = 'randomDecisionMaker.draft.v1';
const LOG_STORAGE_KEY = 'randomDecisionMaker.log.v1';
const MAX_LOG_ITEMS = 30;
const ROLL_TICKS = 7;
const ROLL_INTERVAL_MS = 55;

const BAR_COLORS = [
  'bg-primary-600',
  'bg-emerald-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-sky-500',
  'bg-violet-500',
  'bg-teal-500',
  'bg-orange-500',
];

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${randomInt(0x7fffffff).toString(36)}`;
}

function createOption(
  label: string,
  pros = 6,
  cons = 2,
  customWeight: number | null = null,
  seq?: number
): DecisionOption {
  return {
    id: seq !== undefined ? `opt-${seq}` : makeId('opt'),
    label,
    pros: clampPros(pros),
    cons: clampCons(cons),
    customWeight: clampCustomWeight(customWeight),
    eliminated: false,
  };
}

function formatPct(share: number): string {
  return `${(share * 100).toFixed(1)}%`;
}

function formatTime(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(
    now.getSeconds()
  ).padStart(2, '0')}`;
}

export function RandomDecisionMaker() {
  const t = useTranslations('tools.randomDecisionMaker.ui');

  const templatePresets = useMemo<Record<TemplateKey, string[]>>(() => {
    const readList = (key: string): string[] => {
      const raw = t.raw(key);
      if (typeof raw === 'string') return parseLines(raw);
      return [];
    };
    return {
      food: readList('templateFoodItems'),
      weekend: readList('templateWeekendItems'),
      task: readList('templateTaskItems'),
      team: readList('templateTeamItems'),
    };
  }, [t]);

  const [mode, setMode] = useState<DecisionMode>('equal');
  const [withoutReplacement, setWithoutReplacement] = useState(false);
  const [options, setOptions] = useState<DecisionOption[]>(() => {
    const initial = templatePresets.food.length >= MIN_OPTIONS ? templatePresets.food : ['Option A', 'Option B', 'Option C'];
    return initial.slice(0, MAX_OPTIONS).map((label, idx) =>
      createOption(label, Math.min(MAX_PROS, 6 + (idx % 3)), Math.min(MAX_CONS, 1 + (idx % 3)), null, idx + 1)
    );
  });

  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const [isRolling, setIsRolling] = useState(false);
  const [rollingLabel, setRollingLabel] = useState('');
  const [currentPick, setCurrentPick] = useState<CurrentPick | null>(null);
  const [knockout, setKnockout] = useState<KnockoutState | null>(null);
  const [lastCoinNote, setLastCoinNote] = useState<string | null>(null);
  const [logs, setLogs] = useState<DecisionLogEntry[]>([]);
  const [shareCopied, setShareCopied] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const rollTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rollTimerRef.current !== null) {
        window.clearInterval(rollTimerRef.current);
      }
    };
  }, []);

  // 启动时优先从隐私 Hash 片段恢复，其次从本地 localStorage 恢复草稿
  useEffect(() => {
    const token = decisionShareHash.read();
    if (token) {
      const decoded = decodeDecisionShare(token);
      if (decoded) {
        decisionShareHash.remember(token);
        setMode(decoded.mode);
        setWithoutReplacement(decoded.withoutReplacement);
        setOptions(
          decoded.options.map((item, idx) =>
            createOption(item.label, item.pros, item.cons, item.customWeight, idx + 1)
          )
        );
        setStatusNotice(t('sharedLoadedNotice'));
        setHydrated(true);
        return;
      }
    }

    try {
      const savedDraft = window.localStorage.getItem(STORAGE_KEY);
      if (savedDraft) {
        const parsed = JSON.parse(savedDraft) as {
          mode?: DecisionMode;
          withoutReplacement?: boolean;
          options?: DecisionOption[];
        };
        if (parsed.mode === 'equal' || parsed.mode === 'weighted' || parsed.mode === 'knockout') {
          setMode(parsed.mode);
        }
        if (typeof parsed.withoutReplacement === 'boolean') {
          setWithoutReplacement(parsed.withoutReplacement);
        }
        if (Array.isArray(parsed.options) && parsed.options.length >= MIN_OPTIONS) {
          setOptions(
            parsed.options.slice(0, MAX_OPTIONS).map((item, idx) => ({
              id: typeof item.id === 'string' && item.id ? item.id : `opt-${idx + 1}`,
              label: typeof item.label === 'string' ? item.label : '',
              pros: clampPros(typeof item.pros === 'number' ? item.pros : 6),
              cons: clampCons(typeof item.cons === 'number' ? item.cons : 2),
              customWeight: clampCustomWeight(
                typeof item.customWeight === 'number' ? item.customWeight : null
              ),
              eliminated: Boolean(item.eliminated),
            }))
          );
        }
      }
      const savedLogs = window.localStorage.getItem(LOG_STORAGE_KEY);
      if (savedLogs) {
        const parsedLogs = JSON.parse(savedLogs) as DecisionLogEntry[];
        if (Array.isArray(parsedLogs)) {
          setLogs(parsedLogs.slice(0, MAX_LOG_ITEMS));
        }
      }
    } catch {
      // 忽略本地存储读取异常
    }
    setHydrated(true);
  }, [t]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ mode, withoutReplacement, options })
      );
    } catch {
      // 忽略本地存储写入异常
    }
  }, [hydrated, mode, withoutReplacement, options]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(logs.slice(0, MAX_LOG_ITEMS)));
    } catch {
      // 忽略本地存储写入异常
    }
  }, [hydrated, logs]);

  const namedOptions = useMemo(
    () => options.filter((opt) => opt.label.trim().length > 0),
    [options]
  );

  const activeOptions = useMemo(
    () => namedOptions.filter((opt) => !opt.eliminated),
    [namedOptions]
  );

  const eliminatedCount = useMemo(
    () => namedOptions.filter((opt) => opt.eliminated).length,
    [namedOptions]
  );

  const weightedDistribution = useMemo(
    () => computeWeightedShares(activeOptions),
    [activeOptions]
  );

  const shareById = useMemo(() => {
    const map = new Map<string, { weight: number; share: number }>();
    weightedDistribution.items.forEach((item) => {
      map.set(item.option.id, { weight: item.weight, share: item.share });
    });
    return map;
  }, [weightedDistribution]);

  const appendLog = (entry: DecisionLogEntry) => {
    setLogs((prev) => [entry, ...prev].slice(0, MAX_LOG_ITEMS));
  };

  const updateLogGutFeedback = (logId: string, feedback: GutFeedback) => {
    setLogs((prev) =>
      prev.map((item) => (item.id === logId ? { ...item, gutFeedback: feedback } : item))
    );
  };

  const handleLoadTemplate = (key: TemplateKey) => {
    const items = templatePresets[key];
    if (items.length < MIN_OPTIONS) return;
    decisionShareHash.forget();
    setOptions(
      items.slice(0, MAX_OPTIONS).map((label, idx) =>
        createOption(
          label,
          Math.min(MAX_PROS, 5 + ((idx * 2) % 5)),
          Math.min(MAX_CONS, 1 + (idx % 4)),
          null
        )
      )
    );
    setCurrentPick(null);
    setKnockout(null);
    setLastCoinNote(null);
    setErrorMessage(null);
    setStatusNotice(null);
  };

  const handleAddOption = () => {
    if (options.length >= MAX_OPTIONS) return;
    setOptions((prev) => [...prev, createOption('', 6, 2, null)]);
    setErrorMessage(null);
  };

  const handleRemoveOption = (id: string) => {
    if (options.length <= MIN_OPTIONS) return;
    setOptions((prev) => prev.filter((opt) => opt.id !== id));
    setKnockout(null);
  };

  const handleUpdateOption = (id: string, patch: Partial<DecisionOption>) => {
    setOptions((prev) => prev.map((opt) => (opt.id === id ? { ...opt, ...patch } : opt)));
    setErrorMessage(null);
  };

  const handleRestoreAll = () => {
    setOptions((prev) => prev.map((opt) => ({ ...opt, eliminated: false })));
    setErrorMessage(null);
    setStatusNotice(null);
  };

  const handleBulkApply = (replace: boolean) => {
    const lines = parseLines(bulkText);
    if (lines.length === 0) {
      setErrorMessage(t('errorBulkEmpty'));
      return;
    }
    const newItems = lines.map((line) => createOption(line.slice(0, 120), 6, 2, null));
    setOptions((prev) => {
      const merged = replace ? newItems : [...prev.filter((o) => o.label.trim().length > 0), ...newItems];
      const sliced = merged.slice(0, MAX_OPTIONS);
      while (sliced.length < MIN_OPTIONS) {
        sliced.push(createOption('', 6, 2, null));
      }
      return sliced;
    });
    setBulkText('');
    setBulkOpen(false);
    setKnockout(null);
    setErrorMessage(null);
  };

  const runInstantPick = (pool: DecisionOption[], targetMode: 'equal' | 'weighted') => {
    if (pool.length === 0) {
      setErrorMessage(t('errorNoActiveOptions'));
      return;
    }

    const finalize = () => {
      if (targetMode === 'equal') {
        const result = pickEqualOption(pool);
        if (!result) return;
        const sharePct = formatPct(result.share);
        const detail = t('equalPickMeta', { pool: result.poolSize, share: sharePct });
        const logId = makeId('log');
        setCurrentPick({
          logId,
          mode: 'equal',
          winnerId: result.winner.id,
          winnerLabel: result.winner.label,
          sharePct,
          detail,
          gutFeedback: 'pending',
        });
        appendLog({
          id: logId,
          timestamp: formatTime(),
          mode: 'equal',
          winnerId: result.winner.id,
          winnerLabel: result.winner.label,
          detail,
          gutFeedback: 'pending',
        });
        if (withoutReplacement) {
          setOptions((prev) =>
            prev.map((opt) => (opt.id === result.winner.id ? { ...opt, eliminated: true } : opt))
          );
        }
      } else {
        const result = pickWeightedOption(pool);
        if (!result) return;
        const sharePct = formatPct(result.share);
        const detail = t('weightedPickMeta', {
          weight: result.weight,
          total: Math.round(result.totalWeight * 100) / 100,
          share: sharePct,
        });
        const logId = makeId('log');
        setCurrentPick({
          logId,
          mode: 'weighted',
          winnerId: result.winner.id,
          winnerLabel: result.winner.label,
          sharePct,
          detail,
          gutFeedback: 'pending',
        });
        appendLog({
          id: logId,
          timestamp: formatTime(),
          mode: 'weighted',
          winnerId: result.winner.id,
          winnerLabel: result.winner.label,
          detail,
          gutFeedback: 'pending',
        });
      }
      setIsRolling(false);
      setRollingLabel('');
    };

    if (prefersReducedMotion() || pool.length === 1) {
      finalize();
      return;
    }

    if (rollTimerRef.current !== null) {
      window.clearInterval(rollTimerRef.current);
    }

    setIsRolling(true);
    let tick = 0;
    setRollingLabel(pool[0].label);
    rollTimerRef.current = window.setInterval(() => {
      tick += 1;
      if (tick >= ROLL_TICKS) {
        if (rollTimerRef.current !== null) {
          window.clearInterval(rollTimerRef.current);
          rollTimerRef.current = null;
        }
        finalize();
      } else {
        setRollingLabel(pool[tick % pool.length].label);
      }
    }, ROLL_INTERVAL_MS);
  };

  const handlePrimaryAction = () => {
    setErrorMessage(null);
    setStatusNotice(null);
    setLastCoinNote(null);

    if (mode === 'knockout') {
      if (activeOptions.length < MIN_OPTIONS) {
        setErrorMessage(t('errorMinTwoActive'));
        return;
      }
      const bracket = createKnockoutBracket(activeOptions);
      setKnockout(bracket);
      setCurrentPick(null);
      return;
    }

    if (mode === 'equal' && !withoutReplacement && activeOptions.length < MIN_OPTIONS) {
      setErrorMessage(t('errorMinTwoActive'));
      return;
    }
    if (mode === 'weighted' && activeOptions.length < MIN_OPTIONS) {
      setErrorMessage(t('errorMinTwoActive'));
      return;
    }
    if (activeOptions.length === 0) {
      setErrorMessage(t('errorAllEliminated'));
      return;
    }

    runInstantPick(activeOptions, mode);
  };

  const handleKnockoutDecide = (side: 'left' | 'right', decidedBy: 'manual' | 'coin') => {
    if (!knockout || knockout.champion) return;
    const currentMatch = knockout.currentRoundMatches[knockout.activeMatchIndex];
    if (!currentMatch || !currentMatch.right) return;

    const chosenLabel = side === 'left' ? currentMatch.left.label : currentMatch.right.label;
    setLastCoinNote(
      decidedBy === 'coin' ? t('coinDecidedNote', { winner: chosenLabel }) : null
    );

    const nextState = resolveKnockoutMatch(knockout, side, decidedBy);
    setKnockout(nextState);

    if (nextState.champion) {
      const logId = makeId('log');
      const detail = t('knockoutChampionMeta', {
        entrants: nextState.totalSeedCount,
        rounds: nextState.completedRounds.length,
      });
      setCurrentPick({
        logId,
        mode: 'knockout',
        winnerId: nextState.champion.id,
        winnerLabel: nextState.champion.label,
        sharePct: `1/${nextState.totalSeedCount}`,
        detail,
        gutFeedback: 'pending',
      });
      appendLog({
        id: logId,
        timestamp: formatTime(),
        mode: 'knockout',
        winnerId: nextState.champion.id,
        winnerLabel: nextState.champion.label,
        detail,
        gutFeedback: 'pending',
      });
    }
  };

  const handleGutAccept = () => {
    if (!currentPick) return;
    setCurrentPick({ ...currentPick, gutFeedback: 'accepted' });
    updateLogGutFeedback(currentPick.logId, 'accepted');
    setStatusNotice(t('gutAcceptedNotice', { winner: currentPick.winnerLabel }));
  };

  const handleGutEliminateAndRedraw = () => {
    if (!currentPick) return;
    const eliminatedId = currentPick.winnerId;
    const eliminatedLabel = currentPick.winnerLabel;
    updateLogGutFeedback(currentPick.logId, 'eliminated');

    const nextOptions = options.map((opt) =>
      opt.id === eliminatedId ? { ...opt, eliminated: true } : opt
    );
    setOptions(nextOptions);

    const remainingActive = nextOptions.filter(
      (opt) => opt.label.trim().length > 0 && !opt.eliminated
    );

    if (remainingActive.length === 0) {
      setCurrentPick({ ...currentPick, gutFeedback: 'eliminated' });
      setStatusNotice(t('gutNoRemainingNotice', { eliminated: eliminatedLabel }));
      return;
    }

    if (currentPick.mode === 'knockout') {
      if (remainingActive.length === 1) {
        const last = remainingActive[0];
        const logId = makeId('log');
        const detail = t('gutLastStandingMeta');
        setKnockout(null);
        setCurrentPick({
          logId,
          mode: 'knockout',
          winnerId: last.id,
          winnerLabel: last.label,
          sharePct: '100.0%',
          detail,
          gutFeedback: 'pending',
        });
        appendLog({
          id: logId,
          timestamp: formatTime(),
          mode: 'knockout',
          winnerId: last.id,
          winnerLabel: last.label,
          detail,
          gutFeedback: 'pending',
        });
        setStatusNotice(t('gutEliminatedNotice', { eliminated: eliminatedLabel }));
      } else {
        setKnockout(createKnockoutBracket(remainingActive));
        setCurrentPick(null);
        setStatusNotice(t('gutBracketRestartNotice', { eliminated: eliminatedLabel }));
      }
      return;
    }

    setStatusNotice(t('gutEliminatedNotice', { eliminated: eliminatedLabel }));
    runInstantPick(remainingActive, currentPick.mode);
  };

  const handleShareLink = async () => {
    const token = encodeDecisionShare({
      mode,
      withoutReplacement,
      options: namedOptions.map((opt) => ({
        label: opt.label,
        pros: opt.pros,
        cons: opt.cons,
        customWeight: opt.customWeight,
      })),
    });
    if (!token) {
      setErrorMessage(t('errorShareInvalid'));
      return;
    }
    const url = buildDecisionShareUrl(token);
    const ok = await copyText(url);
    if (ok) {
      setShareCopied(true);
      setStatusNotice(t('shareCopiedNotice'));
      window.setTimeout(() => setShareCopied(false), 2200);
    }
  };

  const modeLabel = (m: DecisionMode): string => {
    if (m === 'equal') return t('modeEqual');
    if (m === 'weighted') return t('modeWeighted');
    return t('modeKnockout');
  };

  const gutLabel = (g: GutFeedback): string => {
    if (g === 'accepted') return t('gutStatusAccepted');
    if (g === 'eliminated') return t('gutStatusEliminated');
    return t('gutStatusPending');
  };

  const buildExportText = (): string => {
    const lines: string[] = [];
    if (currentPick) {
      lines.push(
        `${t('exportCurrentWinner')}: ${currentPick.winnerLabel} (${modeLabel(currentPick.mode)} · ${currentPick.detail})`
      );
      lines.push('');
    }
    if (logs.length > 0) {
      lines.push(t('historyTitle'));
      logs.forEach((entry, idx) => {
        lines.push(
          `${idx + 1}. [${entry.timestamp}] ${entry.winnerLabel} — ${modeLabel(entry.mode)} (${entry.detail}) [${gutLabel(entry.gutFeedback)}]`
        );
      });
    } else {
      namedOptions.forEach((opt, idx) => {
        const share = shareById.get(opt.id);
        lines.push(
          `${idx + 1}. ${opt.label}${share ? ` (w=${share.weight}, ${formatPct(share.share)})` : ''}`
        );
      });
    }
    return lines.join('\n');
  };

  const buildExportCsv = (): string => {
    const header = [
      csvCell(t('csvStep')),
      csvCell(t('csvTime')),
      csvCell(t('csvMode')),
      csvCell(t('csvWinner')),
      csvCell(t('csvDetail')),
      csvCell(t('csvGutCheck')),
    ].join(',');
    const rows = logs.map((entry, idx) =>
      [
        csvCell(String(logs.length - idx)),
        csvCell(entry.timestamp),
        csvCell(modeLabel(entry.mode)),
        csvCell(entry.winnerLabel),
        csvCell(entry.detail),
        csvCell(gutLabel(entry.gutFeedback)),
      ].join(',')
    );
    return [header, ...rows].join('\n');
  };

  const activeMatch =
    knockout && !knockout.champion
      ? knockout.currentRoundMatches[knockout.activeMatchIndex] ?? null
      : null;

  return (
    <div className="space-y-6 min-w-0">
      {/* 模式切换栏 */}
      <div className="card p-3 sm:p-4 bg-white min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span dir="auto" className="text-sm font-semibold text-neutral-800">
            {t('modeSelectorLabel')}
          </span>
          <span dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
            {t('activeCountSummary', {
              active: activeOptions.length,
              total: namedOptions.length,
              max: MAX_OPTIONS,
            })}
          </span>
        </div>
        <div
          role="tablist"
          aria-label={t('modeSelectorLabel')}
          className="grid grid-cols-1 sm:grid-cols-3 gap-2"
        >
          {(['equal', 'weighted', 'knockout'] as const).map((tab) => {
            const selected = mode === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setMode(tab);
                  setErrorMessage(null);
                  setLastCoinNote(null);
                }}
                className={`rounded-xl border px-3 py-2.5 text-start transition-colors min-w-0 ${
                  selected
                    ? 'border-primary-500 bg-primary-50 text-primary-900 shadow-xs'
                    : 'border-neutral-200 bg-neutral-50/70 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <div dir="auto" className="text-sm font-semibold break-words">
                  {modeLabel(tab)}
                </div>
                <div dir="auto" className="mt-0.5 text-xs text-neutral-600 break-words">
                  {tab === 'equal'
                    ? t('modeEqualDesc')
                    : tab === 'weighted'
                      ? t('modeWeightedDesc')
                      : t('modeKnockoutDesc')}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 主操作布局：左侧选项配置 + 右侧结果与对决区 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-w-0">
        {/* 左侧：模板 + 候选列表 */}
        <div className="lg:col-span-7 card p-4 sm:p-5 bg-white space-y-4 min-w-0">
          {/* 快捷场景模板 */}
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                {t('templatesLabel')}
              </span>
              <button
                type="button"
                onClick={() => setBulkOpen((v) => !v)}
                className="text-xs font-medium text-primary-700 hover:text-primary-800 underline underline-offset-2"
              >
                {bulkOpen ? t('bulkPasteClose') : t('bulkPasteToggle')}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['food', t('templateFood')],
                  ['weekend', t('templateWeekend')],
                  ['task', t('templateTask')],
                  ['team', t('templateTeam')],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleLoadTemplate(key)}
                  className="rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:border-primary-300 hover:bg-primary-50/60 hover:text-primary-800 transition-colors break-words"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* 批量粘贴面板 */}
          {bulkOpen && (
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 space-y-2.5 min-w-0">
              <label htmlFor="decision-bulk-input" dir="auto" className="block text-xs font-medium text-neutral-700">
                {t('bulkPasteLabel')}
              </label>
              <textarea
                id="decision-bulk-input"
                rows={4}
                dir="auto"
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                placeholder={t('bulkPastePlaceholder')}
                className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleBulkApply(true)}
                  className="btn btn-primary text-xs py-1.5 px-3"
                >
                  {t('bulkReplaceButton')}
                </button>
                <button
                  type="button"
                  onClick={() => handleBulkApply(false)}
                  className="btn btn-secondary text-xs py-1.5 px-3"
                >
                  {t('bulkAppendButton')}
                </button>
              </div>
            </div>
          )}

          {/* 等权模式不放回开关 */}
          {mode === 'equal' && (
            <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3">
              <div className="flex items-start justify-between gap-3">
                <label
                  htmlFor="decision-without-replacement"
                  className="min-w-0 flex-1 cursor-pointer space-y-0.5"
                >
                  <span dir="auto" className="block text-sm font-medium text-neutral-800">
                    {t('withoutReplacementLabel')}
                  </span>
                  <span dir="auto" className="block text-xs text-neutral-500">
                    {t('withoutReplacementHint')}
                  </span>
                </label>
                <button
                  id="decision-without-replacement"
                  type="button"
                  role="switch"
                  aria-checked={withoutReplacement}
                  onClick={() => setWithoutReplacement((prev) => !prev)}
                  className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 ${
                    withoutReplacement ? 'bg-primary-600' : 'bg-neutral-300'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                      withoutReplacement
                        ? 'translate-x-5 rtl:-translate-x-5'
                        : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          )}

          {/* 候选方案列表 */}
          <div className="space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="auto" className="text-sm font-semibold text-neutral-800">
                {t('optionsHeading')}
              </span>
              {eliminatedCount > 0 && (
                <button
                  type="button"
                  onClick={handleRestoreAll}
                  className="text-xs font-medium text-primary-700 hover:text-primary-800 underline underline-offset-2"
                >
                  {t('restoreAllButton', { count: eliminatedCount })}
                </button>
              )}
            </div>

            <div className="space-y-2.5 max-h-[520px] overflow-y-auto pe-0.5">
              {options.map((option, index) => {
                const dist = shareById.get(option.id);
                const barColor = BAR_COLORS[index % BAR_COLORS.length];
                return (
                  <div
                    key={option.id}
                    className={`rounded-xl border p-2.5 sm:p-3 transition-colors min-w-0 ${
                      option.eliminated
                        ? 'border-neutral-200 bg-neutral-50/70 opacity-70'
                        : 'border-neutral-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        dir="ltr"
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-neutral-100 text-xs font-semibold text-neutral-600 tabular-nums"
                      >
                        {index + 1}
                      </span>
                      <input
                        type="text"
                        dir="auto"
                        aria-label={t('optionNameAria', { index: index + 1 })}
                        value={option.label}
                        onChange={(e) => handleUpdateOption(option.id, { label: e.target.value })}
                        placeholder={t('optionPlaceholder', { index: index + 1 })}
                        className={`min-w-0 flex-1 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 ${
                          option.eliminated ? 'line-through text-neutral-500' : ''
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateOption(option.id, { eliminated: !option.eliminated })
                        }
                        title={option.eliminated ? t('restoreOption') : t('eliminateOption')}
                        className={`shrink-0 rounded-lg border px-2 py-1 text-xs font-medium transition-colors ${
                          option.eliminated
                            ? 'border-primary-200 bg-primary-50 text-primary-700 hover:bg-primary-100'
                            : 'border-neutral-200 bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
                        }`}
                      >
                        {option.eliminated ? t('restoreOption') : t('eliminateOption')}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveOption(option.id)}
                        disabled={options.length <= MIN_OPTIONS}
                        aria-label={t('removeOptionAria', { index: index + 1 })}
                        className="shrink-0 rounded-lg border border-neutral-200 px-2 py-1 text-xs text-neutral-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40 disabled:pointer-events-none"
                      >
                        &times;
                      </button>
                    </div>

                    {/* 加权模式：Pros / Cons / 自定义权重与实时概率条 */}
                    {mode === 'weighted' && (
                      <div className="mt-2.5 space-y-2 border-t border-neutral-100 pt-2.5 min-w-0">
                        <div className="grid grid-cols-3 gap-2 min-w-0">
                          <label className="min-w-0 space-y-1">
                            <span dir="auto" className="block text-[11px] font-medium text-emerald-700 truncate">
                              {t('prosLabel')}
                            </span>
                            <input
                              type="number"
                              dir="ltr"
                              min={MIN_PROS}
                              max={MAX_PROS}
                              step={1}
                              disabled={option.customWeight !== null || option.eliminated}
                              value={option.pros}
                              onChange={(e) =>
                                handleUpdateOption(option.id, {
                                  pros: clampPros(Number(e.target.value)),
                                })
                              }
                              className="w-full rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs tabular-nums text-neutral-900 disabled:bg-neutral-100 disabled:text-neutral-400"
                            />
                          </label>
                          <label className="min-w-0 space-y-1">
                            <span dir="auto" className="block text-[11px] font-medium text-rose-700 truncate">
                              {t('consLabel')}
                            </span>
                            <input
                              type="number"
                              dir="ltr"
                              min={MIN_CONS}
                              max={MAX_CONS}
                              step={1}
                              disabled={option.customWeight !== null || option.eliminated}
                              value={option.cons}
                              onChange={(e) =>
                                handleUpdateOption(option.id, {
                                  cons: clampCons(Number(e.target.value)),
                                })
                              }
                              className="w-full rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs tabular-nums text-neutral-900 disabled:bg-neutral-100 disabled:text-neutral-400"
                            />
                          </label>
                          <label className="min-w-0 space-y-1">
                            <span dir="auto" className="block text-[11px] font-medium text-neutral-600 truncate">
                              {t('customWeightLabel')}
                            </span>
                            <input
                              type="number"
                              dir="ltr"
                              min={0.1}
                              max={MAX_CUSTOM_WEIGHT}
                              step={0.5}
                              disabled={option.eliminated}
                              value={option.customWeight ?? ''}
                              placeholder={t('autoWeightPlaceholder')}
                              onChange={(e) => {
                                const raw = e.target.value.trim();
                                handleUpdateOption(option.id, {
                                  customWeight: raw === '' ? null : clampCustomWeight(Number(raw)),
                                });
                              }}
                              className="w-full rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs tabular-nums text-neutral-900 disabled:bg-neutral-100"
                            />
                          </label>
                        </div>

                        {!option.eliminated && dist && (
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span dir="ltr" className="font-mono text-neutral-500 tabular-nums">
                                w = {dist.weight}
                              </span>
                              <span dir="ltr" className="font-semibold text-neutral-800 tabular-nums">
                                {formatPct(dist.share)}
                              </span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-100">
                              <div
                                className={`h-full rounded-full transition-all duration-200 ${barColor}`}
                                style={{ width: `${Math.max(2, dist.share * 100)}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={handleAddOption}
                disabled={options.length >= MAX_OPTIONS}
                className="btn btn-secondary text-sm py-2 px-3.5 disabled:opacity-50"
              >
                {t('addOptionButton')}
              </button>
              <button
                type="button"
                onClick={handleShareLink}
                className="btn btn-secondary text-sm py-2 px-3.5"
              >
                {shareCopied ? t('shareCopiedButton') : t('shareLinkButton')}
              </button>
            </div>
          </div>

          {/* 主执行按钮 */}
          <div className="pt-2 border-t border-neutral-100 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handlePrimaryAction}
              disabled={isRolling}
              className="btn btn-primary flex-1 min-w-[180px] py-2.5 text-base font-semibold disabled:opacity-60"
            >
              {isRolling
                ? t('rollingButton')
                : mode === 'equal'
                  ? t('actionEqualPick')
                  : mode === 'weighted'
                    ? t('actionWeightedPick')
                    : knockout
                      ? t('actionRestartBracket')
                      : t('actionStartBracket')}
            </button>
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
          {statusNotice && (
            <p
              dir="auto"
              className="rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-2 text-xs sm:text-sm text-primary-900 break-words"
            >
              {statusNotice}
            </p>
          )}
        </div>

        {/* 右侧：实时结果、淘汰赛擂台、直觉检测与决策日志 */}
        <div className="lg:col-span-5 space-y-5 min-w-0">
          <div
            aria-live="polite"
            className="card p-4 sm:p-5 bg-white space-y-4 min-w-0"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 dir="auto" className="text-lg font-bold text-neutral-900 break-words">
                {t('resultsHeading')}
              </h2>
              {(currentPick || logs.length > 0) && (
                <ResultToolbar
                  getText={buildExportText}
                  getCsv={logs.length > 0 ? buildExportCsv : undefined}
                  fileName="random_decision_maker"
                  labels={{
                    copy: t('copyButton'),
                    copied: t('copied'),
                    exportTxt: t('exportTxt'),
                    exportCsv: t('exportCsv'),
                  }}
                />
              )}
            </div>

            {/* 滚动动效态 */}
            {isRolling && (
              <div className="rounded-2xl border border-primary-200 bg-primary-50/60 p-6 text-center space-y-2">
                <div dir="auto" className="text-xs font-semibold uppercase tracking-wider text-primary-700">
                  {t('rollingLabel')}
                </div>
                <div dir="auto" className="text-2xl font-bold text-primary-950 break-words">
                  {rollingLabel}
                </div>
              </div>
            )}

            {/* 淘汰赛进行中擂台 */}
            {!isRolling && mode === 'knockout' && knockout && !knockout.champion && activeMatch && activeMatch.right && (
              <div className="space-y-3 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-neutral-600">
                  <span dir="auto">
                    {t('knockoutRoundProgress', {
                      round: knockout.round,
                      totalRounds: knockout.totalRounds,
                      match: knockout.activeMatchIndex + 1,
                      matches: knockout.currentRoundMatches.length,
                    })}
                  </span>
                  <span dir="ltr" className="tabular-nums text-primary-700">
                    {knockout.totalSeedCount} → 1
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => handleKnockoutDecide('left', 'manual')}
                    className="rounded-xl border-2 border-primary-200 bg-primary-50/50 p-4 text-start hover:border-primary-500 hover:bg-primary-50 transition-colors min-w-0"
                  >
                    <div dir="auto" className="text-[11px] font-semibold uppercase tracking-wide text-primary-700">
                      {t('knockoutContenderA')}
                    </div>
                    <div dir="auto" className="mt-1 text-base font-bold text-neutral-900 break-words">
                      {activeMatch.left.label}
                    </div>
                    <div dir="auto" className="mt-2 text-xs font-medium text-primary-700">
                      {t('knockoutVoteButton')}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleKnockoutDecide('right', 'manual')}
                    className="rounded-xl border-2 border-emerald-200 bg-emerald-50/50 p-4 text-start hover:border-emerald-500 hover:bg-emerald-50 transition-colors min-w-0"
                  >
                    <div dir="auto" className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
                      {t('knockoutContenderB')}
                    </div>
                    <div dir="auto" className="mt-1 text-base font-bold text-neutral-900 break-words">
                      {activeMatch.right.label}
                    </div>
                    <div dir="auto" className="mt-2 text-xs font-medium text-emerald-700">
                      {t('knockoutVoteButton')}
                    </div>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleKnockoutDecide(flipKnockoutCoin(), 'coin')}
                  className="btn btn-secondary w-full py-2 text-sm font-medium"
                >
                  {t('knockoutCoinFlipButton')}
                </button>

                {lastCoinNote && (
                  <p dir="auto" className="text-xs text-neutral-600 break-words">
                    {lastCoinNote}
                  </p>
                )}

                {/* 已完成对阵进度列表 */}
                {knockout.completedRounds.length > 0 && (
                  <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 space-y-2 min-w-0">
                    <div dir="auto" className="text-xs font-semibold text-neutral-700">
                      {t('knockoutCompletedHeading')}
                    </div>
                    <div className="space-y-1.5 text-xs text-neutral-600">
                      {knockout.completedRounds.map((matches, rIdx) => (
                        <div key={rIdx} className="space-y-1">
                          <div dir="auto" className="font-semibold text-neutral-700">
                            {t('knockoutRoundBadge', { round: rIdx + 1 })}
                          </div>
                          {matches.map((m) => (
                            <div key={m.id} dir="auto" className="break-words">
                              {m.right
                                ? `${m.left.label} vs ${m.right.label} → ${m.winner?.label ?? ''}`
                                : `${m.left.label} (${t('knockoutByeLabel')})`}
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 获胜结果大卡 + 反悔直觉检测提示 */}
            {!isRolling && currentPick && (
              <div className="space-y-3 min-w-0">
                <div className="rounded-2xl border-2 border-primary-300 bg-primary-50/70 p-5 text-center space-y-2 min-w-0">
                  <div dir="auto" className="text-xs font-semibold uppercase tracking-wider text-primary-700">
                    {currentPick.mode === 'knockout' ? t('championLabel') : t('winnerLabel')}
                  </div>
                  <div
                    dir="auto"
                    className="text-2xl sm:text-3xl font-extrabold text-neutral-950 break-words"
                  >
                    {currentPick.winnerLabel}
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-neutral-600">
                    <span className="rounded-full bg-white px-2.5 py-0.5 font-medium text-neutral-700 border border-primary-200">
                      {modeLabel(currentPick.mode)}
                    </span>
                    <span dir="ltr" className="tabular-nums font-medium text-primary-800">
                      {currentPick.detail}
                    </span>
                  </div>
                </div>

                {/* 反悔直觉检测提示（Gut-Check Prompt） */}
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-2.5 min-w-0">
                  <div dir="auto" className="text-sm font-semibold text-amber-950 break-words">
                    {t('gutCheckTitle')}
                  </div>
                  <p dir="auto" className="text-xs leading-relaxed text-amber-900/90 break-words">
                    {t('gutCheckPrompt')}
                  </p>
                  {currentPick.gutFeedback === 'pending' ? (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleGutAccept}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
                      >
                        {t('gutAcceptButton')}
                      </button>
                      <button
                        type="button"
                        onClick={handleGutEliminateAndRedraw}
                        className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 transition-colors"
                      >
                        {t('gutEliminateRedrawButton')}
                      </button>
                    </div>
                  ) : (
                    <div
                      dir="auto"
                      className={`text-xs font-semibold ${
                        currentPick.gutFeedback === 'accepted'
                          ? 'text-emerald-700'
                          : 'text-amber-800'
                      }`}
                    >
                      {gutLabel(currentPick.gutFeedback)}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 空态提示 */}
            {!isRolling && !currentPick && (!knockout || mode !== 'knockout') && (
              <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50/70 p-6 text-center">
                <p dir="auto" className="text-sm text-neutral-600 break-words">
                  {t('emptyState')}
                </p>
              </div>
            )}
          </div>

          {/* 决策日志历史 */}
          <div className="card p-4 sm:p-5 bg-white space-y-3 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h3 dir="auto" className="text-sm font-bold text-neutral-900">
                {t('historyTitle')}
              </h3>
              {logs.length > 0 && (
                <button
                  type="button"
                  onClick={() => setLogs([])}
                  className="text-xs font-medium text-neutral-500 hover:text-rose-600"
                >
                  {t('clearHistoryButton')}
                </button>
              )}
            </div>

            {logs.length === 0 ? (
              <p dir="auto" className="text-xs text-neutral-500 break-words">
                {t('historyEmpty')}
              </p>
            ) : (
              <ul className="space-y-2 max-h-64 overflow-y-auto pe-0.5">
                {logs.map((entry) => (
                  <li
                    key={entry.id}
                    className="rounded-lg border border-neutral-200 bg-neutral-50/60 px-3 py-2 text-xs space-y-1 min-w-0"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span dir="auto" className="font-semibold text-neutral-900 break-words">
                        {entry.winnerLabel}
                      </span>
                      <span dir="ltr" className="font-mono text-[11px] text-neutral-500 tabular-nums">
                        {entry.timestamp}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] text-neutral-600">
                      <span dir="auto" className="break-words">
                        {modeLabel(entry.mode)} · {entry.detail}
                      </span>
                      <span
                        dir="auto"
                        className={`rounded px-1.5 py-0.5 font-medium ${
                          entry.gutFeedback === 'accepted'
                            ? 'bg-emerald-100 text-emerald-800'
                            : entry.gutFeedback === 'eliminated'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-neutral-200 text-neutral-700'
                        }`}
                      >
                        {gutLabel(entry.gutFeedback)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
