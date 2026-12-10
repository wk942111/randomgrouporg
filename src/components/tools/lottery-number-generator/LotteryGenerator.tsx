'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { ResultToolbar } from '../shared/ResultToolbar';
import { copyText, csvCell } from '@/utils/download';
import {
  CUSTOM_MAX_BONUS_BALLS,
  CUSTOM_MAX_MAIN_BALLS,
  CUSTOM_MAX_VALUE,
  CUSTOM_MIN_BALLS,
  CUSTOM_MIN_VALUE,
  DEFAULT_CUSTOM_RULE,
  HISTORY_SIZE,
  MAX_TICKETS,
  MIN_TICKETS,
  PRESET_IDS,
  PRESET_RULES,
  formatBall,
  formatTicketLine,
  generateLotteryTickets,
  validateLottery,
  type BonusTone,
  type LotteryPresetId,
  type LotteryRule,
  type LotteryTicket,
  type TicketLocks,
} from './lotteryLogic';

const FILE_NAME = 'lottery_numbers';

interface DrawHistoryItem {
  id: number;
  preset: LotteryPresetId;
  tickets: LotteryTicket[];
}

function bonusBallClass(tone: BonusTone, isLocked: boolean): string {
  if (tone === 'red') {
    return isLocked
      ? 'border-red-800 bg-red-600 text-white ring-2 ring-red-400 ring-offset-2'
      : 'border-red-700 bg-gradient-to-b from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700';
  }
  return isLocked
    ? 'border-amber-700 bg-amber-500 text-white ring-2 ring-amber-400 ring-offset-2'
    : 'border-amber-600 bg-gradient-to-b from-amber-400 to-amber-500 text-white hover:from-amber-500 hover:to-amber-600';
}

function mainBallClass(isLocked: boolean): string {
  return isLocked
    ? 'border-primary-600 bg-primary-50 text-primary-900 ring-2 ring-primary-400 ring-offset-2'
    : 'border-primary-200 bg-gradient-to-b from-white to-primary-50/70 text-neutral-900 hover:border-primary-400';
}

export function LotteryGenerator() {
  const t = useTranslations('tools.lotteryNumberGenerator.ui');
  const sortId = useId();
  const includeId = useId();
  const excludeId = useId();

  const [preset, setPreset] = useState<LotteryPresetId>('powerball');
  const [customRule, setCustomRule] = useState<LotteryRule>(DEFAULT_CUSTOM_RULE);
  const [ticketCount, setTicketCount] = useState(1);
  const [sortAsc, setSortAsc] = useState(true);
  const [includeRaw, setIncludeRaw] = useState('');
  const [excludeRaw, setExcludeRaw] = useState('');

  const [tickets, setTickets] = useState<LotteryTicket[]>([]);
  const [locks, setLocks] = useState<TicketLocks[]>([]);
  const [history, setHistory] = useState<DrawHistoryItem[]>([]);
  const [copiedRow, setCopiedRow] = useState<number | null>(null);
  const nextIdRef = useRef(1);
  const copyTimerRef = useRef<number | null>(null);

  const activeRule: LotteryRule = useMemo(() => {
    if (preset === 'custom') {
      return {
        ...customRule,
        bonusTone: customRule.bonusCount > 0 ? 'gold' : 'none',
      };
    }
    return PRESET_RULES[preset];
  }, [preset, customRule]);

  const constraints = useMemo(
    () => validateLottery(activeRule, includeRaw, excludeRaw),
    [activeRule, includeRaw, excludeRaw]
  );

  const hasError = constraints.error !== null;
  const lockedTotal = useMemo(
    () => locks.reduce((sum, item) => sum + item.main.length + item.bonus.length, 0),
    [locks]
  );

  const runDraw = (options?: {
    rule?: LotteryRule;
    presetId?: LotteryPresetId;
    count?: number;
    sort?: boolean;
    keepLocks?: boolean;
    recordHistory?: boolean;
  }) => {
    const rule = options?.rule ?? activeRule;
    const presetId = options?.presetId ?? preset;
    const count = options?.count ?? ticketCount;
    const sort = options?.sort ?? sortAsc;
    const keepLocks = options?.keepLocks ?? true;
    const recordHistory = options?.recordHistory ?? true;

    const checked = validateLottery(rule, includeRaw, excludeRaw);
    if (checked.error) {
      setTickets([]);
      return;
    }

    const nextTickets = generateLotteryTickets({
      rule,
      ticketCount: count,
      sortAsc: sort,
      include: checked.include,
      exclude: checked.exclude,
      previousTickets: keepLocks ? tickets : undefined,
      locks: keepLocks ? locks : undefined,
    });

    setCopiedRow(null);
    setTickets(nextTickets);
    if (!keepLocks) setLocks([]);

    if (recordHistory) {
      const entry: DrawHistoryItem = {
        id: nextIdRef.current++,
        preset: presetId,
        tickets: nextTickets,
      };
      setHistory((previous) => [entry, ...previous].slice(0, HISTORY_SIZE));
    }
  };

  // 首次挂载时自动生成一组示例号码（不污染历史记录，用户点击生成后开始计入历史）
  useEffect(() => {
    runDraw({ keepLocks: false, recordHistory: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(
    () => () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    },
    []
  );

  const handleSelectPreset = (nextPreset: LotteryPresetId) => {
    setPreset(nextPreset);
    setLocks([]);
    const nextRule =
      nextPreset === 'custom'
        ? { ...customRule, bonusTone: customRule.bonusCount > 0 ? ('gold' as const) : ('none' as const) }
        : PRESET_RULES[nextPreset];
    runDraw({ rule: nextRule, presetId: nextPreset, keepLocks: false, recordHistory: false });
  };

  const handleUpdateCustom = (patch: Partial<LotteryRule>) => {
    const nextCustom = { ...customRule, ...patch };
    setCustomRule(nextCustom);
    setLocks([]);
  };

  const handleTicketCountChange = (nextCount: number) => {
    const rounded = Math.round(nextCount);
    setTicketCount(rounded);
    setLocks([]);
  };

  const handleSortToggle = (checked: boolean) => {
    setSortAsc(checked);
    // 切换排序时立即对当前展示的球重排，保持交互连贯
    if (checked && tickets.length > 0) {
      setTickets((previous) =>
        previous.map((ticket) => ({
          main: [...ticket.main].sort((a, b) => a - b),
          bonus: [...ticket.bonus].sort((a, b) => a - b),
        }))
      );
    }
  };

  const toggleBallLock = (rowIndex: number, pool: 'main' | 'bonus', value: number) => {
    setLocks((previous) => {
      const next = Array.from({ length: tickets.length }, (_, index) => ({
        main: [...(previous[index]?.main ?? [])],
        bonus: [...(previous[index]?.bonus ?? [])],
      }));
      const list = next[rowIndex][pool];
      const existing = list.indexOf(value);
      if (existing >= 0) {
        list.splice(existing, 1);
      } else {
        list.push(value);
      }
      return next;
    });
  };

  const handleCopyRow = async (rowIndex: number) => {
    const ticket = tickets[rowIndex];
    if (!ticket) return;
    const ok = await copyText(formatTicketLine(ticket));
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    setCopiedRow(ok ? rowIndex : null);
    copyTimerRef.current = window.setTimeout(() => setCopiedRow(null), 2000);
  };

  const gameName = t(`presets.${preset}`);

  const getText = () =>
    tickets
      .map((ticket, index) =>
        tickets.length === 1
          ? `${gameName}: ${formatTicketLine(ticket)}`
          : `${gameName} #${index + 1}: ${formatTicketLine(ticket)}`
      )
      .join('\n');

  const getCsv = () =>
    [
      [t('csvIndex'), t('csvGame'), t('csvMain'), t('csvBonus')].map(csvCell).join(','),
      ...tickets.map((ticket, index) =>
        [
          String(index + 1),
          gameName,
          ticket.main.map(formatBall).join(' '),
          ticket.bonus.map(formatBall).join(' '),
        ]
          .map(csvCell)
          .join(',')
      ),
    ].join('\n');

  const errorMessage = (() => {
    const err = constraints.error;
    if (!err) return null;
    if (err === 'invalidMainRange') return t('errorInvalidMainRange');
    if (err === 'invalidBonusRange') return t('errorInvalidBonusRange');
    if (err === 'invalidLuckyFormat') return t('errorInvalidLuckyFormat');
    if (err === 'luckyOutOfRange') {
      return t('errorLuckyOutOfRange', { min: activeRule.mainMin, max: activeRule.mainMax });
    }
    if (err === 'excludedOutOfRange') {
      return t('errorExcludedOutOfRange', { min: activeRule.mainMin, max: activeRule.mainMax });
    }
    if (err === 'luckyOverlap') return t('errorLuckyOverlap');
    if (err === 'tooManyLucky') return t('errorTooManyLucky', { max: activeRule.mainCount });
    if (err === 'notEnoughMain') return t('errorNotEnoughMain', { count: activeRule.mainCount });
    return null;
  })();

  const ruleSummary =
    activeRule.bonusCount > 0
      ? t('ruleSummaryWithBonus', {
          mainCount: activeRule.mainCount,
          mainMin: activeRule.mainMin,
          mainMax: activeRule.mainMax,
          bonusCount: activeRule.bonusCount,
          bonusMin: activeRule.bonusMin,
          bonusMax: activeRule.bonusMax,
        })
      : t('ruleSummaryMainOnly', {
          mainCount: activeRule.mainCount,
          mainMin: activeRule.mainMin,
          mainMax: activeRule.mainMax,
        });

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div className="grid gap-6 lg:grid-cols-5 lg:gap-x-8">
        {/* 左侧设置区 */}
        <div className="min-w-0 space-y-5 lg:col-span-2">
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-neutral-700">{t('presetLabel')}</legend>
            <div className="flex flex-wrap gap-2">
              {PRESET_IDS.map((id) => {
                const isActive = preset === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleSelectPreset(id)}
                    className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                      isActive
                        ? 'border-primary-600 bg-primary-600 text-white'
                        : 'border-neutral-200 text-neutral-700 hover:border-primary-300 hover:text-primary-700'
                    }`}
                  >
                    {t(`presets.${id}`)}
                  </button>
                );
              })}
            </div>
            <p dir="auto" className="text-xs text-neutral-500">
              {ruleSummary}
            </p>
          </fieldset>

          {/* 自定义规则配置 */}
          {preset === 'custom' && (
            <div className="space-y-4 rounded-lg border border-neutral-200 bg-neutral-50/70 p-3.5">
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  {t('customMainTitle')}
                </p>
                <NumberStepper
                  label={t('customMainCountLabel')}
                  value={customRule.mainCount}
                  onChange={(mainCount) => handleUpdateCustom({ mainCount: Math.round(mainCount) })}
                  min={CUSTOM_MIN_BALLS}
                  max={CUSTOM_MAX_MAIN_BALLS}
                />
                <div className="flex flex-wrap gap-4">
                  <NumberStepper
                    label={t('customMinLabel')}
                    value={customRule.mainMin}
                    onChange={(mainMin) => handleUpdateCustom({ mainMin: Math.round(mainMin) })}
                    min={CUSTOM_MIN_VALUE}
                    max={CUSTOM_MAX_VALUE}
                  />
                  <NumberStepper
                    label={t('customMaxLabel')}
                    value={customRule.mainMax}
                    onChange={(mainMax) => handleUpdateCustom({ mainMax: Math.round(mainMax) })}
                    min={CUSTOM_MIN_VALUE}
                    max={CUSTOM_MAX_VALUE}
                  />
                </div>
              </div>

              <div className="space-y-3 border-t border-neutral-200 pt-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  {t('customBonusTitle')}
                </p>
                <NumberStepper
                  label={t('customBonusCountLabel')}
                  value={customRule.bonusCount}
                  onChange={(bonusCount) =>
                    handleUpdateCustom({ bonusCount: Math.round(bonusCount) })
                  }
                  min={0}
                  max={CUSTOM_MAX_BONUS_BALLS}
                  hint={t('customBonusHint')}
                />
                {customRule.bonusCount > 0 && (
                  <div className="flex flex-wrap gap-4">
                    <NumberStepper
                      label={t('customMinLabel')}
                      value={customRule.bonusMin}
                      onChange={(bonusMin) => handleUpdateCustom({ bonusMin: Math.round(bonusMin) })}
                      min={CUSTOM_MIN_VALUE}
                      max={CUSTOM_MAX_VALUE}
                    />
                    <NumberStepper
                      label={t('customMaxLabel')}
                      value={customRule.bonusMax}
                      onChange={(bonusMax) => handleUpdateCustom({ bonusMax: Math.round(bonusMax) })}
                      min={CUSTOM_MIN_VALUE}
                      max={CUSTOM_MAX_VALUE}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 生成组数 */}
          <NumberStepper
            label={t('ticketCountLabel', { max: MAX_TICKETS })}
            value={ticketCount}
            onChange={handleTicketCountChange}
            min={MIN_TICKETS}
            max={MAX_TICKETS}
          />

          {/* 升序排列开关 */}
          <label
            htmlFor={sortId}
            className="flex cursor-pointer items-center gap-2.5 text-sm text-neutral-700"
          >
            <input
              id={sortId}
              type="checkbox"
              checked={sortAsc}
              onChange={(event) => handleSortToggle(event.target.checked)}
              className="h-4 w-4 shrink-0 rounded border-neutral-300 accent-primary-600"
            />
            <span dir="auto">{t('sortAscLabel')}</span>
          </label>

          {/* 固定幸运号与排除号码（折叠面板，保持主界面整洁） */}
          <details className="rounded-lg border border-neutral-200 px-3.5 py-3">
            <summary className="cursor-pointer text-sm font-medium text-neutral-900 hover:text-primary-700">
              {t('luckySectionTitle')}
            </summary>
            <div className="mt-3.5 space-y-3.5">
              <div className="space-y-1">
                <label htmlFor={includeId} className="block text-sm font-medium text-neutral-700">
                  {t('includeLabel')}
                </label>
                <input
                  id={includeId}
                  type="text"
                  dir="ltr"
                  inputMode="numeric"
                  value={includeRaw}
                  placeholder="7, 14, 21"
                  autoComplete="off"
                  onChange={(event) => {
                    setIncludeRaw(event.target.value);
                    setLocks([]);
                  }}
                  className="input-field w-full rounded-lg border border-neutral-200 px-3 py-2 font-mono text-sm outline-none focus:border-primary-500"
                />
                <p dir="auto" className="text-xs text-neutral-500">
                  {t('includeHint')}
                </p>
              </div>
              <div className="space-y-1">
                <label htmlFor={excludeId} className="block text-sm font-medium text-neutral-700">
                  {t('excludeLabel')}
                </label>
                <input
                  id={excludeId}
                  type="text"
                  dir="ltr"
                  inputMode="numeric"
                  value={excludeRaw}
                  placeholder="4, 13"
                  autoComplete="off"
                  onChange={(event) => {
                    setExcludeRaw(event.target.value);
                    setLocks([]);
                  }}
                  className="input-field w-full rounded-lg border border-neutral-200 px-3 py-2 font-mono text-sm outline-none focus:border-primary-500"
                />
                <p dir="auto" className="text-xs text-neutral-500">
                  {t('excludeHint')}
                </p>
              </div>
            </div>
          </details>

          {errorMessage && (
            <p
              role="alert"
              dir="auto"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {errorMessage}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => runDraw({ keepLocks: true, recordHistory: true })}
              disabled={hasError}
              className="btn btn-primary w-full sm:w-auto disabled:opacity-50"
            >
              {lockedTotal > 0 ? t('rerollUnlockedButton') : t('generateButton')}
            </button>
            {lockedTotal > 0 && (
              <button
                type="button"
                onClick={() => setLocks([])}
                className="btn btn-secondary w-full sm:w-auto text-sm py-2 px-4"
              >
                {t('unlockAllButton', { count: lockedTotal })}
              </button>
            )}
          </div>
        </div>

        {/* 右侧结果区 */}
        <div className="min-w-0 space-y-4 lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
            {tickets.length > 0 && (
              <ResultToolbar
                getText={getText}
                getCsv={getCsv}
                fileName={FILE_NAME}
                labels={{
                  copy: tickets.length === 1 ? t('copyOne') : t('copyAll'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          <div
            className="min-h-[220px] rounded-lg bg-neutral-50 p-3 sm:p-4"
            aria-live="polite"
          >
            {tickets.length > 0 ? (
              <div className="space-y-3">
                <p dir="auto" className="text-xs text-neutral-500">
                  {t('lockTip')}
                </p>
                <ol className="space-y-3">
                  {tickets.map((ticket, rowIndex) => {
                    const rowLock = locks[rowIndex];
                    const lockedMain = new Set(rowLock?.main ?? []);
                    const lockedBonus = new Set(rowLock?.bonus ?? []);
                    return (
                      <li
                        key={rowIndex}
                        className="rounded-xl border border-neutral-200 bg-white p-3 sm:p-4 shadow-sm"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                          <span className="text-xs font-medium text-neutral-500">
                            {tickets.length > 1
                              ? t('ticketLabel', { number: rowIndex + 1 })
                              : gameName}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyRow(rowIndex)}
                            className="rounded-md px-2 py-0.5 text-xs font-medium text-primary-700 hover:bg-primary-50"
                          >
                            {copiedRow === rowIndex ? t('copied') : t('copyOne')}
                          </button>
                        </div>

                        {/* 彩球展示：阿拉伯语 RTL 下球序依然保持 LTR，避免号码视觉倒序 */}
                        <div dir="ltr" className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                          {ticket.main.map((num, ballIdx) => {
                            const isLocked = lockedMain.has(num);
                            return (
                              <button
                                key={`m-${ballIdx}-${num}`}
                                type="button"
                                aria-pressed={isLocked}
                                title={isLocked ? t('unlockBallTitle') : t('lockBallTitle')}
                                onClick={() => toggleBallLock(rowIndex, 'main', num)}
                                className={`relative inline-flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-full border-2 font-mono text-base sm:text-lg font-bold tabular-nums shadow-sm transition-transform active:scale-95 ${mainBallClass(
                                  isLocked
                                )}`}
                              >
                                {formatBall(num)}
                                {isLocked && (
                                  <span
                                    aria-hidden="true"
                                    className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary-600 text-[9px] text-white shadow"
                                  >
                                    ✓
                                  </span>
                                )}
                              </button>
                            );
                          })}

                          {ticket.bonus.length > 0 && (
                            <>
                              <span
                                aria-hidden="true"
                                className="px-0.5 text-base font-bold text-neutral-400"
                              >
                                +
                              </span>
                              {ticket.bonus.map((num, ballIdx) => {
                                const isLocked = lockedBonus.has(num);
                                return (
                                  <button
                                    key={`b-${ballIdx}-${num}`}
                                    type="button"
                                    aria-pressed={isLocked}
                                    title={isLocked ? t('unlockBallTitle') : t('lockBallTitle')}
                                    onClick={() => toggleBallLock(rowIndex, 'bonus', num)}
                                    className={`relative inline-flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-full border-2 font-mono text-base sm:text-lg font-bold tabular-nums shadow-sm transition-transform active:scale-95 ${bonusBallClass(
                                      activeRule.bonusTone,
                                      isLocked
                                    )}`}
                                  >
                                    {formatBall(num)}
                                    {isLocked && (
                                      <span
                                        aria-hidden="true"
                                        className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-neutral-900 text-[9px] text-white shadow"
                                      >
                                        ✓
                                      </span>
                                    )}
                                  </button>
                                );
                              })}
                            </>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            ) : (
              <p
                dir="auto"
                className="flex min-h-[190px] items-center justify-center text-center text-neutral-400"
              >
                {t('empty')}
              </p>
            )}
          </div>

          <p dir="auto" className="text-xs text-neutral-500">
            {t('disclaimer')}
          </p>

          {/* 当前会话最近 10 次生成历史 */}
          {history.length > 0 && (
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-medium text-neutral-700">{t('historyTitle')}</h3>
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="text-sm text-neutral-500 hover:text-red-600"
                >
                  {t('clearHistory')}
                </button>
              </div>
              <ol className="divide-y divide-neutral-100 rounded-lg border border-neutral-200 bg-white text-sm">
                {history.map((item) => (
                  <li key={item.id} className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 px-3 py-2">
                    <span className="shrink-0 text-xs font-medium text-neutral-500">
                      {t(`presets.${item.preset}`)}
                    </span>
                    <div
                      dir="ltr"
                      className="min-w-0 flex-1 space-y-0.5 font-mono text-xs sm:text-sm text-neutral-900 tabular-nums break-words"
                    >
                      {item.tickets.map((ticket, idx) => (
                        <div key={idx}>{formatTicketLine(ticket)}</div>
                      ))}
                    </div>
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
