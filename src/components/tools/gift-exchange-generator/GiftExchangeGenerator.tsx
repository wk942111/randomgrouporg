'use client';

import { useId, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NameListInput } from '../shared/NameListInput';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { parseLines, shuffle } from '@/utils/random';
import { csvCell } from '@/utils/download';

type MaxStealsOption = '1' | '2' | '3' | 'unlimited';
type RevealMode = 'all' | 'step';

interface ExchangeRules {
  maxSteals: MaxStealsOption;
  lastSwap: boolean;
  noImmediateSwapBack: boolean;
}

interface DrawResult {
  order: string[];
  rules: ExchangeRules;
  key: string;
}

const MIN_PARTICIPANTS = 2;

function dedupeParticipants(rawNames: string[]): { unique: string[]; duplicateCount: number } {
  const seen = new Set<string>();
  const unique: string[] = [];
  let duplicateCount = 0;

  for (const name of rawNames) {
    const normalized = name.toLocaleLowerCase();
    if (seen.has(normalized)) {
      duplicateCount += 1;
      continue;
    }
    seen.add(normalized);
    unique.push(name);
  }

  return { unique, duplicateCount };
}

function buildSnapshotKey(names: string[], rules: ExchangeRules): string {
  return JSON.stringify([names, rules.maxSteals, rules.lastSwap, rules.noImmediateSwapBack]);
}

function computeMaxActions(count: number, rules: ExchangeRules): number | null {
  if (rules.maxSteals === 'unlimited') return null;
  const k = Number(rules.maxSteals);
  const base = count + Math.max(0, count - 1) * k;
  return rules.lastSwap ? base + 1 : base;
}

export function GiftExchangeGenerator() {
  const t = useTranslations('tools.giftExchange.ui');
  const lastSwapId = useId();
  const swapBackId = useId();

  const [text, setText] = useState('');
  const [maxSteals, setMaxSteals] = useState<MaxStealsOption>('3');
  const [lastSwap, setLastSwap] = useState(true);
  const [noImmediateSwapBack, setNoImmediateSwapBack] = useState(true);
  const [revealMode, setRevealMode] = useState<RevealMode>('all');

  const [result, setResult] = useState<DrawResult | null>(null);
  const [revealedCount, setRevealedCount] = useState(0);
  const [completedTurns, setCompletedTurns] = useState<Record<number, boolean>>({});
  const [finalSwapDone, setFinalSwapDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parsedLines = parseLines(text);
  const { unique: participants, duplicateCount } = dedupeParticipants(parsedLines);
  const activeRules: ExchangeRules = { maxSteals, lastSwap, noImmediateSwapBack };
  const currentKey = buildSnapshotKey(participants, activeRules);
  const isStale = result !== null && result.key !== currentKey;

  const stealOptions: { value: MaxStealsOption; label: string }[] = [
    { value: '1', label: t('stealOption1') },
    { value: '2', label: t('stealOption2') },
    { value: '3', label: t('stealOption3') },
    { value: 'unlimited', label: t('stealOptionUnlimited') },
  ];

  const revealOptions: { value: RevealMode; label: string }[] = [
    { value: 'all', label: t('revealModeAll') },
    { value: 'step', label: t('revealModeStep') },
  ];

  const handleLoadSample = () => {
    const sample = t('sampleNames');
    setText(sample);
    setError(null);
  };

  const handleClear = () => {
    setText('');
    setResult(null);
    setRevealedCount(0);
    setCompletedTurns({});
    setFinalSwapDone(false);
    setError(null);
  };

  const handleGenerate = () => {
    if (participants.length < MIN_PARTICIPANTS) {
      setError(t('errorMinParticipants', { min: MIN_PARTICIPANTS }));
      return;
    }

    const order = shuffle(participants);
    const nextRules: ExchangeRules = { maxSteals, lastSwap, noImmediateSwapBack };

    setResult({
      order,
      rules: nextRules,
      key: buildSnapshotKey(participants, nextRules),
    });
    setRevealedCount(revealMode === 'step' ? 1 : order.length);
    setCompletedTurns({});
    setFinalSwapDone(false);
    setError(null);
  };

  const handleRevealNext = () => {
    if (!result) return;
    setRevealedCount((prev) => Math.min(result.order.length, prev + 1));
  };

  const handleRevealAll = () => {
    if (!result) return;
    setRevealedCount(result.order.length);
  };

  const handleHideAll = () => {
    if (!result) return;
    setRevealedCount(0);
  };

  const handleToggleTurn = (index: number) => {
    setCompletedTurns((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const handleResetProgress = () => {
    setCompletedTurns({});
    setFinalSwapDone(false);
  };

  const formatStealLabel = (val: MaxStealsOption) => {
    switch (val) {
      case '1':
        return t('stealOption1');
      case '2':
        return t('stealOption2');
      case '3':
        return t('stealOption3');
      default:
        return t('stealOptionUnlimited');
    }
  };

  const getExportText = (): string => {
    if (!result) return '';
    const maxActions = computeMaxActions(result.order.length, result.rules);
    const lines: string[] = [
      t('exportTitle'),
      `${t('summaryPlayers')}: ${result.order.length}`,
      `${t('summaryMaxSteals')}: ${formatStealLabel(result.rules.maxSteals)}`,
      `${t('summaryLastSwap')}: ${result.rules.lastSwap ? t('ruleEnabled') : t('ruleDisabled')}`,
      `${t('summarySwapBack')}: ${result.rules.noImmediateSwapBack ? t('ruleEnabled') : t('ruleDisabled')}`,
      `${t('summaryMaxActions')}: ${maxActions !== null ? t('maxActionsValue', { count: maxActions }) : t('maxActionsUnlimited')}`,
      '',
      ...result.order.map((name, idx) => `#${idx + 1}  ${name}`),
    ];

    if (result.rules.lastSwap && result.order.length > 0) {
      lines.push('');
      lines.push(t('finalSwapExportLine', { name: result.order[0] }));
    }

    return lines.join('\n');
  };

  const getExportCsv = (): string => {
    if (!result) return '';
    const header = [
      csvCell(t('csvColTurn')),
      csvCell(t('csvColParticipant')),
      csvCell(t('csvColStatus')),
    ].join(',');

    const rows = result.order.map((name, idx) =>
      [
        csvCell(String(idx + 1)),
        csvCell(name),
        csvCell(completedTurns[idx] ? t('statusDone') : t('statusPending')),
      ].join(',')
    );

    if (result.rules.lastSwap && result.order.length > 0) {
      rows.push(
        [
          csvCell(t('finalSwapShort')),
          csvCell(result.order[0]),
          csvCell(finalSwapDone ? t('statusDone') : t('statusPending')),
        ].join(',')
      );
    }

    return [header, ...rows].join('\n');
  };

  const totalSteps = result ? result.order.length + (result.rules.lastSwap ? 1 : 0) : 0;
  const completedCount = result
    ? result.order.reduce((acc, _, idx) => acc + (completedTurns[idx] ? 1 : 0), 0) +
      (result.rules.lastSwap && finalSwapDone ? 1 : 0)
    : 0;
  const progressPct = totalSteps > 0 ? Math.round((completedCount / totalSteps) * 100) : 0;
  const maxActions = result ? computeMaxActions(result.order.length, result.rules) : null;
  const allRevealed = result !== null && revealedCount >= result.order.length;

  return (
    <div className="space-y-6 min-w-0">
      {/* 参与者输入区 */}
      <div className="space-y-3 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span dir="auto" className="text-xs sm:text-sm text-neutral-500">
            {t('inputHint')}
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleLoadSample}
              className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3"
            >
              {t('loadSample')}
            </button>
            {text.trim().length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3"
              >
                {t('clearList')}
              </button>
            )}
          </div>
        </div>

        <NameListInput
          label={t('participantsLabel')}
          value={text}
          onChange={(val) => {
            setText(val);
            if (error) setError(null);
          }}
          placeholder={t('participantsPlaceholder')}
          countLabel={t('participantCount', { count: participants.length })}
          minHeightClass="min-h-[180px]"
        />

        {duplicateCount > 0 && (
          <p dir="auto" className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            {t('duplicatesRemoved', { count: duplicateCount })}
          </p>
        )}
      </div>

      {/* 规则配置面板 */}
      <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 space-y-5 min-w-0">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
          <OptionToggle
            label={t('maxStealsLabel')}
            value={maxSteals}
            options={stealOptions}
            onChange={setMaxSteals}
          />
          <OptionToggle
            label={t('revealModeLabel')}
            value={revealMode}
            options={revealOptions}
            onChange={setRevealMode}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
          <label
            htmlFor={lastSwapId}
            className="flex items-start gap-3 rounded-lg border border-neutral-200 bg-white p-3 cursor-pointer hover:border-primary-300 transition-colors min-w-0"
          >
            <input
              id={lastSwapId}
              type="checkbox"
              checked={lastSwap}
              onChange={(e) => setLastSwap(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
            />
            <span className="min-w-0 space-y-0.5">
              <span dir="auto" className="block text-sm font-medium text-neutral-900 break-words">
                {t('lastSwapLabel')}
              </span>
              <span dir="auto" className="block text-xs text-neutral-500 break-words">
                {t('lastSwapHelp')}
              </span>
            </span>
          </label>

          <label
            htmlFor={swapBackId}
            className="flex items-start gap-3 rounded-lg border border-neutral-200 bg-white p-3 cursor-pointer hover:border-primary-300 transition-colors min-w-0"
          >
            <input
              id={swapBackId}
              type="checkbox"
              checked={noImmediateSwapBack}
              onChange={(e) => setNoImmediateSwapBack(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
            />
            <span className="min-w-0 space-y-0.5">
              <span dir="auto" className="block text-sm font-medium text-neutral-900 break-words">
                {t('noSwapBackLabel')}
              </span>
              <span dir="auto" className="block text-xs text-neutral-500 break-words">
                {t('noSwapBackHelp')}
              </span>
            </span>
          </label>
        </div>
      </div>

      {/* 主操作按钮 */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleGenerate}
          className="btn btn-primary w-full sm:w-auto px-6 py-2.5 text-sm sm:text-base font-medium"
        >
          {result ? t('reshuffleButton') : t('generateButton')}
        </button>
        {isStale && (
          <span dir="auto" className="text-xs sm:text-sm text-amber-700">
            {t('staleWarning')}
          </span>
        )}
      </div>

      {error && (
        <p
          role="alert"
          dir="auto"
          className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3"
        >
          {error}
        </p>
      )}

      {/* 结果区 */}
      {result && (
        <div
          aria-live="polite"
          className="space-y-5 pt-4 border-t border-neutral-200 min-w-0"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-medium text-neutral-900" dir="auto">
              {t('resultHeading', { count: result.order.length })}
            </h2>
            <ResultToolbar
              getText={getExportText}
              getCsv={getExportCsv}
              fileName="gift_exchange_order"
              labels={{
                copy: t('copy'),
                copied: t('copied'),
                exportTxt: t('exportTxt'),
                exportCsv: t('exportCsv'),
              }}
            />
          </div>

          {/* 生效规则摘要卡片 */}
          <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0">
            <p dir="auto" className="text-xs font-semibold uppercase tracking-wide text-primary-800">
              {t('rulesSummaryTitle')}
            </p>
            <dl className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
              <div className="rounded-lg bg-white border border-primary-100 px-3 py-2 min-w-0">
                <dt dir="auto" className="text-xs text-neutral-500">
                  {t('summaryMaxSteals')}
                </dt>
                <dd dir="auto" className="mt-0.5 font-semibold text-neutral-900 tabular-nums">
                  {formatStealLabel(result.rules.maxSteals)}
                </dd>
              </div>
              <div className="rounded-lg bg-white border border-primary-100 px-3 py-2 min-w-0">
                <dt dir="auto" className="text-xs text-neutral-500">
                  {t('summaryLastSwap')}
                </dt>
                <dd dir="auto" className="mt-0.5 font-semibold text-neutral-900">
                  {result.rules.lastSwap ? t('ruleEnabled') : t('ruleDisabled')}
                </dd>
              </div>
              <div className="rounded-lg bg-white border border-primary-100 px-3 py-2 min-w-0">
                <dt dir="auto" className="text-xs text-neutral-500">
                  {t('summarySwapBack')}
                </dt>
                <dd dir="auto" className="mt-0.5 font-semibold text-neutral-900">
                  {result.rules.noImmediateSwapBack ? t('ruleEnabled') : t('ruleDisabled')}
                </dd>
              </div>
              <div className="rounded-lg bg-white border border-primary-100 px-3 py-2 min-w-0">
                <dt dir="auto" className="text-xs text-neutral-500">
                  {t('summaryMaxActions')}
                </dt>
                <dd dir="auto" className="mt-0.5 font-semibold text-neutral-900 tabular-nums">
                  {maxActions !== null ? (
                    <bdi dir="ltr">{t('maxActionsValue', { count: maxActions })}</bdi>
                  ) : (
                    t('maxActionsUnlimited')
                  )}
                </dd>
              </div>
            </dl>
          </div>

          {/* 翻牌揭示 & 实时进度控制条 */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {!allRevealed ? (
                <>
                  <button
                    type="button"
                    onClick={handleRevealNext}
                    className="btn btn-primary text-xs sm:text-sm py-1.5 px-3.5"
                  >
                    {t('revealNext', { next: revealedCount + 1, total: result.order.length })}
                  </button>
                  <button
                    type="button"
                    onClick={handleRevealAll}
                    className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3.5"
                  >
                    {t('revealAll')}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleHideAll}
                  className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3.5"
                >
                  {t('hideAll')}
                </button>
              )}
              {completedCount > 0 && (
                <button
                  type="button"
                  onClick={handleResetProgress}
                  className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3.5"
                >
                  {t('resetProgress')}
                </button>
              )}
            </div>

            <div className="flex items-center gap-3 text-xs sm:text-sm text-neutral-700 min-w-0">
              <span dir="auto" className="font-medium tabular-nums">
                {t('progressLabel', { done: completedCount, total: totalSteps })}
              </span>
              <div
                className="w-24 sm:w-32 h-2 rounded-full bg-neutral-200 overflow-hidden shrink-0"
                aria-hidden="true"
              >
                <div
                  className="h-full bg-primary-600 transition-all duration-200"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* 顺位列表 */}
          <ol className="space-y-2.5 min-w-0">
            {result.order.map((name, idx) => {
              const isRevealed = idx < revealedCount;
              const isDone = Boolean(completedTurns[idx]);
              const isFirst = idx === 0;

              if (!isRevealed) {
                const isNextToReveal = idx === revealedCount;
                return (
                  <li key={`${idx}-hidden`} className="min-w-0">
                    <button
                      type="button"
                      onClick={() => setRevealedCount((prev) => Math.max(prev, idx + 1))}
                      className={`w-full flex items-center justify-between gap-3 rounded-xl border border-dashed px-4 py-3 text-start transition-colors min-w-0 ${
                        isNextToReveal
                          ? 'border-primary-300 bg-primary-50/40 hover:bg-primary-50'
                          : 'border-neutral-300 bg-neutral-50 hover:bg-neutral-100'
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span
                          dir="ltr"
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-200 text-xs font-bold text-neutral-700 tabular-nums"
                        >
                          #{idx + 1}
                        </span>
                        <span dir="auto" className="text-sm text-neutral-500 break-words">
                          {t('hiddenSlotLabel')}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs font-medium text-primary-700">
                        {t('tapToReveal')}
                      </span>
                    </button>
                  </li>
                );
              }

              return (
                <li
                  key={`${idx}-${name}`}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors min-w-0 ${
                    isDone
                      ? 'border-emerald-200 bg-emerald-50/60'
                      : 'border-neutral-200 bg-white'
                  }`}
                >
                  <label className="flex items-center gap-3 flex-1 cursor-pointer min-w-0">
                    <input
                      type="checkbox"
                      checked={isDone}
                      onChange={() => handleToggleTurn(idx)}
                      className="h-4 w-4 shrink-0 rounded border-neutral-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span
                      dir="ltr"
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums ${
                        isDone
                          ? 'bg-emerald-600 text-white'
                          : 'bg-primary-100 text-primary-800'
                      }`}
                    >
                      #{idx + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        dir="auto"
                        className={`block text-sm sm:text-base font-medium break-words ${
                          isDone ? 'line-through text-neutral-500' : 'text-neutral-900'
                        }`}
                      >
                        {name}
                      </span>
                      {isFirst && (
                        <span dir="auto" className="block text-xs text-primary-700 break-words">
                          {result.rules.lastSwap
                            ? t('firstPlayerLastSwapNote')
                            : t('firstPlayerStandardNote')}
                        </span>
                      )}
                    </span>
                  </label>
                  <span
                    dir="auto"
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                      isDone
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-neutral-100 text-neutral-600'
                    }`}
                  >
                    {isDone ? t('statusDone') : t('statusPending')}
                  </span>
                </li>
              );
            })}

            {/* 首轮 1 号最后反偷专属加赛行 */}
            {result.rules.lastSwap && result.order.length > 0 && (
              <li
                className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors min-w-0 ${
                  finalSwapDone
                    ? 'border-emerald-200 bg-emerald-50/60'
                    : 'border-amber-200 bg-amber-50/50'
                }`}
              >
                <label className="flex items-center gap-3 flex-1 cursor-pointer min-w-0">
                  <input
                    type="checkbox"
                    checked={finalSwapDone}
                    onChange={() => setFinalSwapDone((prev) => !prev)}
                    disabled={!allRevealed}
                    className="h-4 w-4 shrink-0 rounded border-neutral-300 text-emerald-600 focus:ring-emerald-500 disabled:opacity-40"
                  />
                  <span
                    dir="auto"
                    className="inline-flex shrink-0 items-center justify-center rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900"
                  >
                    {t('finalSwapBadge')}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      dir="auto"
                      className={`block text-sm sm:text-base font-medium break-words ${
                        finalSwapDone ? 'line-through text-neutral-500' : 'text-neutral-900'
                      }`}
                    >
                      {allRevealed ? result.order[0] : t('hiddenSlotLabel')}
                    </span>
                    <span dir="auto" className="block text-xs text-amber-800 break-words">
                      {t('finalSwapDesc')}
                    </span>
                  </span>
                </label>
                <span
                  dir="auto"
                  className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                    finalSwapDone
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {finalSwapDone ? t('statusDone') : t('statusPending')}
                </span>
              </li>
            )}
          </ol>
        </div>
      )}
    </div>
  );
}
