'use client';

import { type ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { copyText, downloadText } from '@/utils/download';
import { randomInt } from '@/utils/random';
import {
  buildAuditCsv,
  buildAuditJson,
  drawCommentWinners,
  filterCommentEntries,
  parseCommentEntries,
  type DrawRecord,
  type ParsedCommentEntry,
} from '@/utils/youtubeComments';

const STORAGE_TEXT_KEY = 'youtubeCommentPicker.rawText.v1';
const STORAGE_DEDUPE_KEY = 'youtubeCommentPicker.dedupe.v1';
const STORAGE_KEYWORD_KEY = 'youtubeCommentPicker.keyword.v1';
const STORAGE_BLACKLIST_KEY = 'youtubeCommentPicker.blacklist.v1';
const STORAGE_WINNERS_KEY = 'youtubeCommentPicker.winnerCount.v1';
const STORAGE_BACKUPS_KEY = 'youtubeCommentPicker.backupCount.v1';

const MAX_WINNERS = 20;
const MAX_BACKUPS = 20;
const ROLL_TICKS = 9;
const ROLL_INTERVAL_MS = 75;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function formatUtcReadable(iso: string): string {
  return iso.replace('T', ' ').replace(/\.\d{3}Z$/, ' UTC');
}

export function YoutubeCommentPicker() {
  const t = useTranslations('tools.youtubeCommentPicker.ui');

  const [rawText, setRawText] = useState<string>(() => t('sampleComments'));
  const [deduplicateByAuthor, setDeduplicateByAuthor] = useState<boolean>(true);
  const [keywordFilter, setKeywordFilter] = useState<string>('');
  const [blacklistRaw, setBlacklistRaw] = useState<string>('');
  const [winnerCount, setWinnerCount] = useState<number>(1);
  const [backupCount, setBackupCount] = useState<number>(2);
  const [importedFileName, setImportedFileName] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  const [drawRecord, setDrawRecord] = useState<DrawRecord | null>(null);
  const [rollingStep, setRollingStep] = useState<number | null>(null);
  const [rollingPreview, setRollingPreview] = useState<ParsedCommentEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const rollTimerRef = useRef<number | null>(null);

  // 客户端挂载后从 localStorage 恢复草稿（严格避免 SSR 水合不一致）
  useEffect(() => {
    try {
      const savedText = window.localStorage.getItem(STORAGE_TEXT_KEY);
      if (savedText !== null) setRawText(savedText);
      const savedDedupe = window.localStorage.getItem(STORAGE_DEDUPE_KEY);
      if (savedDedupe === 'true' || savedDedupe === 'false') {
        setDeduplicateByAuthor(savedDedupe === 'true');
      }
      const savedKeyword = window.localStorage.getItem(STORAGE_KEYWORD_KEY);
      if (savedKeyword !== null) setKeywordFilter(savedKeyword);
      const savedBlacklist = window.localStorage.getItem(STORAGE_BLACKLIST_KEY);
      if (savedBlacklist !== null) setBlacklistRaw(savedBlacklist);
      const savedWinners = Number(window.localStorage.getItem(STORAGE_WINNERS_KEY));
      if (Number.isInteger(savedWinners) && savedWinners >= 1 && savedWinners <= MAX_WINNERS) {
        setWinnerCount(savedWinners);
      }
      const savedBackups = Number(window.localStorage.getItem(STORAGE_BACKUPS_KEY));
      if (Number.isInteger(savedBackups) && savedBackups >= 0 && savedBackups <= MAX_BACKUPS) {
        setBackupCount(savedBackups);
      }
    } catch {
      // 存储不可用时忽略
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      window.localStorage.setItem(STORAGE_TEXT_KEY, rawText);
      window.localStorage.setItem(STORAGE_DEDUPE_KEY, String(deduplicateByAuthor));
      window.localStorage.setItem(STORAGE_KEYWORD_KEY, keywordFilter);
      window.localStorage.setItem(STORAGE_BLACKLIST_KEY, blacklistRaw);
      window.localStorage.setItem(STORAGE_WINNERS_KEY, String(winnerCount));
      window.localStorage.setItem(STORAGE_BACKUPS_KEY, String(backupCount));
    } catch {
      // 存储不可用时忽略
    }
  }, [rawText, deduplicateByAuthor, keywordFilter, blacklistRaw, winnerCount, backupCount, isLoaded]);

  const stopRolling = () => {
    if (rollTimerRef.current !== null) {
      window.clearInterval(rollTimerRef.current);
      rollTimerRef.current = null;
    }
  };

  useEffect(() => stopRolling, []);

  const parsedEntries = useMemo(() => parseCommentEntries(rawText), [rawText]);

  const filterSummary = useMemo(
    () =>
      filterCommentEntries(parsedEntries, {
        deduplicateByAuthor,
        keywordFilter,
        blacklistRaw,
      }),
    [parsedEntries, deduplicateByAuthor, keywordFilter, blacklistRaw]
  );

  const totalRemoved =
    filterSummary.removedBlacklist + filterSummary.removedKeyword + filterSummary.removedDuplicates;

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      if (content.trim().length === 0) {
        setError(t('errorFileEmpty'));
        return;
      }
      stopRolling();
      setRollingStep(null);
      setRollingPreview(null);
      setRawText(content);
      setImportedFileName(file.name);
      setDrawRecord(null);
      setError(null);
    };
    reader.onerror = () => {
      setError(t('errorFileRead'));
    };
    reader.readAsText(file, 'utf-8');
    event.target.value = '';
  };

  const handleLoadSample = () => {
    stopRolling();
    setRollingStep(null);
    setRollingPreview(null);
    setRawText(t('sampleComments'));
    setKeywordFilter('');
    setBlacklistRaw('');
    setDeduplicateByAuthor(true);
    setImportedFileName(null);
    setDrawRecord(null);
    setError(null);
  };

  const handleClear = () => {
    stopRolling();
    setRollingStep(null);
    setRollingPreview(null);
    setRawText('');
    setKeywordFilter('');
    setBlacklistRaw('');
    setImportedFileName(null);
    setDrawRecord(null);
    setError(null);
  };

  const handleDraw = () => {
    stopRolling();
    setRollingStep(null);
    setRollingPreview(null);

    if (filterSummary.rawCount === 0) {
      setError(t('errorNoComments'));
      return;
    }
    if (filterSummary.eligibleCount === 0) {
      setError(t('errorNoEligible'));
      return;
    }
    setError(null);

    const timestampUtc = new Date().toISOString();
    const record = drawCommentWinners(
      filterSummary,
      deduplicateByAuthor,
      winnerCount,
      backupCount,
      timestampUtc
    );

    if (filterSummary.eligibleCount <= 1 || prefersReducedMotion()) {
      setDrawRecord(record);
      return;
    }

    const pool = filterSummary.eligibleEntries;
    const previewCount = record.winners.length;
    const makePreview = () =>
      Array.from({ length: previewCount }, () => pool[randomInt(pool.length)]);

    setDrawRecord(record);
    setRollingStep(3);
    setRollingPreview(makePreview());

    let tick = 0;
    rollTimerRef.current = window.setInterval(() => {
      tick += 1;
      if (tick >= ROLL_TICKS) {
        stopRolling();
        setRollingStep(null);
        setRollingPreview(null);
        return;
      }
      const countdown = tick < 3 ? 3 : tick < 6 ? 2 : 1;
      setRollingStep(countdown);
      setRollingPreview(makePreview());
    }, ROLL_INTERVAL_MS);
  };

  const buildSummaryText = () => {
    if (!drawRecord) return '';
    const lines = [
      t('summaryHeader', { drawId: drawRecord.drawId }),
      `${t('proofTimestampLabel')}: ${formatUtcReadable(drawRecord.timestampUtc)}`,
      `${t('proofSampleLabel')}: ${t('proofSampleValue', {
        raw: drawRecord.stats.rawCount,
        unique: drawRecord.stats.uniqueAuthorsRaw,
        eligible: drawRecord.stats.eligibleCount,
      })}`,
      `${t('proofRulesLabel')}: ${
        drawRecord.filters.deduplicateByAuthor ? t('proofDedupeOn') : t('proofDedupeOff')
      } | ${
        drawRecord.filters.keywordFilter
          ? t('proofKeywordTag', { keyword: drawRecord.filters.keywordFilter })
          : t('proofKeywordNone')
      } | ${t('proofBlacklistTag', { count: drawRecord.stats.removedBlacklist })}`,
      '',
      t('winnersHeading'),
      ...drawRecord.winners.map(
        (entry, idx) =>
          `#${idx + 1} ${entry.author}${entry.comment ? ` — ${entry.comment}` : ''}`
      ),
    ];

    if (drawRecord.backups.length > 0) {
      lines.push('');
      lines.push(t('backupsHeading'));
      for (let i = 0; i < drawRecord.backups.length; i++) {
        const entry = drawRecord.backups[i];
        lines.push(
          `#${i + 1} ${entry.author}${entry.comment ? ` — ${entry.comment}` : ''}`
        );
      }
    }

    return lines.join('\n');
  };

  const handleCopySummary = async () => {
    if (!drawRecord) return;
    const ok = await copyText(buildSummaryText());
    if (ok) {
      setIsCopied(true);
      window.setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const handleExportCsv = () => {
    if (!drawRecord) return;
    const csv = buildAuditCsv(drawRecord, {
      role: t('csvRole'),
      rank: t('csvRank'),
      author: t('csvAuthor'),
      comment: t('csvComment'),
      rawComments: t('csvRawComments'),
      uniqueAuthors: t('csvUniqueAuthors'),
      eligiblePool: t('csvEligiblePool'),
      deduplicated: t('csvDeduplicated'),
      keywordFilter: t('csvKeywordFilter'),
      excludedBlacklist: t('csvExcludedBlacklist'),
      timestampUtc: t('csvTimestampUtc'),
      drawId: t('csvDrawId'),
      roleWinner: t('csvRoleWinner'),
      roleBackup: t('csvRoleBackup'),
      yes: t('csvYes'),
      no: t('csvNo'),
    });
    downloadText(`youtube_comment_draw_${drawRecord.drawId.toLowerCase()}.csv`, csv, 'text/csv');
  };

  const handleExportJson = () => {
    if (!drawRecord) return;
    const json = buildAuditJson(drawRecord);
    downloadText(
      `youtube_comment_draw_${drawRecord.drawId.toLowerCase()}.json`,
      json,
      'application/json'
    );
  };

  const isRolling = rollingPreview !== null;
  const effectiveWinnersCount = Math.min(winnerCount, Math.max(1, filterSummary.eligibleCount));
  const drawButtonLabel = isRolling
    ? t('drawingLabel', { seconds: rollingStep ?? 1 })
    : effectiveWinnersCount > 1
      ? t('pickManyButton', { count: effectiveWinnersCount })
      : t('pickButton');

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* 左侧：评论导入、去重与过滤规则、获奖人数配置 */}
        <div className="min-w-0 lg:w-5/12 space-y-5">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <label
                htmlFor="yt-comments-input"
                dir="auto"
                className="text-base font-semibold text-neutral-900 break-words"
              >
                {t('inputHeading')}
              </label>
              <span
                dir="auto"
                className="text-xs font-medium text-neutral-500 tabular-nums break-words"
              >
                {t('poolBadge', {
                  eligible: filterSummary.eligibleCount,
                  raw: filterSummary.rawCount,
                })}
              </span>
            </div>

            {/* 快捷动作条：本地导入 CSV/TXT、加载示例、清空 */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.txt,text/csv,text/plain"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-primary-600 hover:text-primary-700 font-medium underline underline-offset-2"
              >
                {t('importFileButton')}
              </button>
              <button
                type="button"
                onClick={handleLoadSample}
                className="text-primary-600 hover:text-primary-700 underline underline-offset-2"
              >
                {t('sampleButton')}
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="text-neutral-500 hover:text-neutral-700 underline underline-offset-2"
              >
                {t('clearButton')}
              </button>
            </div>

            {importedFileName && (
              <p
                dir="auto"
                className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5 break-all"
              >
                {t('importedFileNotice', { fileName: importedFileName })}
              </p>
            )}

            <textarea
              id="yt-comments-input"
              dir="auto"
              rows={7}
              value={rawText}
              onChange={(e) => {
                setRawText(e.target.value);
                setImportedFileName(null);
                setError(null);
              }}
              placeholder={t('inputPlaceholder')}
              className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
            />
            <p dir="auto" className="text-xs text-neutral-500 break-words">
              {t('inputFormatHint')}
            </p>
          </div>

          {/* 实时去重前后与过滤后样本量漏斗 */}
          <dl className="grid grid-cols-2 gap-2.5 min-w-0">
            <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-2.5 min-w-0">
              <dt dir="auto" className="text-xs text-neutral-500 break-words">
                {t('statRawLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-base font-bold text-neutral-900 tabular-nums">
                {filterSummary.rawCount}
              </dd>
            </div>
            <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-2.5 min-w-0">
              <dt dir="auto" className="text-xs text-neutral-500 break-words">
                {t('statUniqueLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-base font-bold text-neutral-900 tabular-nums">
                {filterSummary.uniqueAuthorsRaw}
              </dd>
            </div>
            <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-2.5 min-w-0">
              <dt dir="auto" className="text-xs text-neutral-500 break-words">
                {t('statRemovedLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-base font-bold text-amber-700 tabular-nums">
                {totalRemoved}
              </dd>
            </div>
            <div className="rounded-xl border border-primary-200 bg-primary-50/60 p-2.5 min-w-0">
              <dt dir="auto" className="text-xs text-primary-800 font-medium break-words">
                {t('statEligibleLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-base font-bold text-primary-700 tabular-nums">
                {filterSummary.eligibleCount}
              </dd>
            </div>
          </dl>

          {/* 过滤与防刷评规则设置 */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 space-y-3.5 min-w-0">
            <label className="flex items-start gap-2.5 cursor-pointer min-w-0">
              <input
                type="checkbox"
                checked={deduplicateByAuthor}
                onChange={(e) => {
                  setDeduplicateByAuthor(e.target.checked);
                  setError(null);
                }}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="min-w-0 space-y-0.5">
                <span dir="auto" className="block text-sm font-medium text-neutral-900 break-words">
                  {t('dedupeLabel')}
                </span>
                <span dir="auto" className="block text-xs text-neutral-500 break-words">
                  {t('dedupeHint')}
                </span>
              </span>
            </label>

            <div className="space-y-1 min-w-0">
              <label
                htmlFor="yt-keyword-filter"
                dir="auto"
                className="block text-xs font-medium text-neutral-700 break-words"
              >
                {t('keywordLabel')}
              </label>
              <input
                id="yt-keyword-filter"
                type="text"
                dir="auto"
                value={keywordFilter}
                onChange={(e) => {
                  setKeywordFilter(e.target.value);
                  setError(null);
                }}
                placeholder={t('keywordPlaceholder')}
                className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
              />
            </div>

            <div className="space-y-1 min-w-0">
              <label
                htmlFor="yt-blacklist-filter"
                dir="auto"
                className="block text-xs font-medium text-neutral-700 break-words"
              >
                {t('blacklistLabel')}
              </label>
              <input
                id="yt-blacklist-filter"
                type="text"
                dir="auto"
                value={blacklistRaw}
                onChange={(e) => {
                  setBlacklistRaw(e.target.value);
                  setError(null);
                }}
                placeholder={t('blacklistPlaceholder')}
                className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
              />
            </div>
          </div>

          {/* 正选与候补人数设置 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0">
            <NumberStepper
              label={t('winnerCountLabel')}
              value={winnerCount}
              onChange={setWinnerCount}
              min={1}
              max={MAX_WINNERS}
            />
            <NumberStepper
              label={t('backupCountLabel')}
              value={backupCount}
              onChange={setBackupCount}
              min={0}
              max={MAX_BACKUPS}
            />
          </div>

          {error && (
            <p
              role="alert"
              dir="auto"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 break-words"
            >
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handleDraw}
            disabled={isRolling}
            className="btn btn-primary w-full py-3 text-base font-semibold disabled:opacity-60"
          >
            {drawButtonLabel}
          </button>
        </div>

        {/* 右侧：抽签结果、时间戳公开凭证卡片、候补名单与审计日志导出 */}
        <div className="min-w-0 lg:w-7/12 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {t('resultsTitle')}
            </h2>

            {drawRecord && !isRolling && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="btn btn-secondary text-sm py-2 px-3.5"
                >
                  {isCopied ? t('copied') : t('copyButton')}
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="btn btn-secondary text-sm py-2 px-3.5"
                >
                  {t('exportCsv')}
                </button>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="btn btn-secondary text-sm py-2 px-3.5"
                >
                  {t('exportJson')}
                </button>
              </div>
            )}
          </div>

          <div aria-live="polite" className="space-y-4 min-w-0">
            {isRolling && rollingPreview && (
              <div className="rounded-2xl border-2 border-primary-300 bg-primary-50/70 p-5 space-y-4 min-w-0">
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <span
                    dir="auto"
                    className="text-sm font-semibold text-primary-800 break-words"
                  >
                    {t('rollingHeading')}
                  </span>
                  <span
                    dir="ltr"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-600 text-sm font-bold text-white tabular-nums"
                  >
                    {rollingStep ?? 1}
                  </span>
                </div>
                <ul className="space-y-2">
                  {rollingPreview.map((item, idx) => (
                    <li
                      key={`${item.id}-${idx}`}
                      className="rounded-xl border border-primary-200 bg-white px-3.5 py-2.5 flex items-center gap-3 min-w-0"
                    >
                      <span
                        dir="ltr"
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-700 tabular-nums"
                      >
                        {idx + 1}
                      </span>
                      <span
                        dir="ltr"
                        className="font-semibold text-neutral-900 truncate"
                      >
                        {item.author}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {!isRolling && !drawRecord && (
              <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50/60 p-6 sm:p-8 text-center space-y-2 min-w-0">
                <p dir="auto" className="text-sm sm:text-base text-neutral-600 break-words">
                  {t('emptyState')}
                </p>
                <p dir="auto" className="text-xs text-neutral-500 break-words">
                  {t('emptyPrivacyNote')}
                </p>
              </div>
            )}

            {!isRolling && drawRecord && (
              <>
                {/* 可截屏的公开抽签时间戳凭证卡片 */}
                <div className="rounded-2xl border border-primary-200 bg-gradient-to-br from-primary-50/80 via-white to-neutral-50 p-4 sm:p-5 space-y-3 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                    <span
                      dir="auto"
                      className="inline-flex items-center rounded-full bg-primary-600 px-2.5 py-1 text-xs font-semibold text-white break-words"
                    >
                      {t('proofBadge')}
                    </span>
                    <span
                      dir="ltr"
                      className="rounded-md border border-primary-200 bg-white px-2 py-0.5 text-xs font-mono font-semibold text-primary-800"
                    >
                      {drawRecord.drawId}
                    </span>
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs min-w-0">
                    <div className="rounded-lg border border-neutral-200/80 bg-white p-2.5 min-w-0">
                      <dt dir="auto" className="text-neutral-500 break-words">
                        {t('proofTimestampLabel')}
                      </dt>
                      <dd
                        dir="ltr"
                        className="mt-0.5 font-mono font-semibold text-neutral-900 break-all"
                      >
                        {formatUtcReadable(drawRecord.timestampUtc)}
                      </dd>
                    </div>
                    <div className="rounded-lg border border-neutral-200/80 bg-white p-2.5 min-w-0">
                      <dt dir="auto" className="text-neutral-500 break-words">
                        {t('proofSampleLabel')}
                      </dt>
                      <dd
                        dir="auto"
                        className="mt-0.5 font-semibold text-neutral-900 tabular-nums break-words"
                      >
                        {t('proofSampleValue', {
                          raw: drawRecord.stats.rawCount,
                          unique: drawRecord.stats.uniqueAuthorsRaw,
                          eligible: drawRecord.stats.eligibleCount,
                        })}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex flex-wrap gap-1.5 text-xs min-w-0">
                    <span
                      dir="auto"
                      className="rounded-md bg-neutral-100 px-2 py-1 text-neutral-700 break-words"
                    >
                      {drawRecord.filters.deduplicateByAuthor
                        ? t('proofDedupeOn')
                        : t('proofDedupeOff')}
                    </span>
                    <span
                      dir="auto"
                      className="rounded-md bg-neutral-100 px-2 py-1 text-neutral-700 break-words"
                    >
                      {drawRecord.filters.keywordFilter
                        ? t('proofKeywordTag', { keyword: drawRecord.filters.keywordFilter })
                        : t('proofKeywordNone')}
                    </span>
                    <span
                      dir="auto"
                      className="rounded-md bg-neutral-100 px-2 py-1 text-neutral-700 break-words"
                    >
                      {t('proofBlacklistTag', { count: drawRecord.stats.removedBlacklist })}
                    </span>
                    <span
                      dir="ltr"
                      className="rounded-md bg-primary-50 border border-primary-200/70 px-2 py-1 font-mono text-primary-800"
                    >
                      Web Crypto · Fisher-Yates
                    </span>
                  </div>
                </div>

                {/* 正选中奖者名单 */}
                <div className="space-y-2.5 min-w-0">
                  <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                    {t('winnersHeading')}
                  </h3>
                  <ol className="space-y-2.5">
                    {drawRecord.winners.map((entry, idx) => (
                      <li
                        key={entry.id}
                        className="rounded-xl border border-primary-200 bg-primary-50/40 p-3.5 min-w-0 space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                          <span
                            dir="ltr"
                            className="inline-flex h-6 min-w-[1.5rem] shrink-0 items-center justify-center rounded-full bg-primary-600 px-1.5 text-xs font-bold text-white tabular-nums"
                          >
                            #{idx + 1}
                          </span>
                          <span
                            dir="ltr"
                            className="text-sm sm:text-base font-bold text-neutral-900 break-all"
                          >
                            {entry.author}
                          </span>
                        </div>
                        {entry.comment && (
                          <p
                            dir="auto"
                            className="text-sm text-neutral-700 leading-relaxed break-words"
                          >
                            {entry.comment}
                          </p>
                        )}
                      </li>
                    ))}
                  </ol>
                </div>

                {/* 顺位候补名单 */}
                {drawRecord.backups.length > 0 && (
                  <div className="space-y-2.5 min-w-0 pt-2 border-t border-neutral-100">
                    <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                      <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                        {t('backupsHeading')}
                      </h3>
                      <span dir="auto" className="text-xs text-neutral-500 break-words">
                        {t('backupsHint')}
                      </span>
                    </div>
                    <ol className="space-y-2">
                      {drawRecord.backups.map((entry, idx) => (
                        <li
                          key={entry.id}
                          className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3 min-w-0 space-y-1"
                        >
                          <div className="flex flex-wrap items-center gap-2 min-w-0">
                            <span
                              dir="ltr"
                              className="inline-flex h-5 min-w-[1.5rem] shrink-0 items-center justify-center rounded-full bg-neutral-200 px-1.5 text-xs font-semibold text-neutral-700 tabular-nums"
                            >
                              B{idx + 1}
                            </span>
                            <span
                              dir="ltr"
                              className="text-sm font-semibold text-neutral-900 break-all"
                            >
                              {entry.author}
                            </span>
                          </div>
                          {entry.comment && (
                            <p
                              dir="auto"
                              className="text-xs sm:text-sm text-neutral-600 break-words"
                            >
                              {entry.comment}
                            </p>
                          )}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
