'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, downloadText } from '@/utils/download';
import { OptionToggle } from '../shared/OptionToggle';
import {
  NODE_ACT_MAP,
  PLOT_GENRES,
  PLOT_NODES,
  TOTAL_COMBINATIONS,
  generatePlot,
  resolvePlotRecord,
  toPlotRecord,
  type GenreFilter,
  type PlotNodeKey,
  type PlotRecord,
  type ResolvedPlot,
} from './plotData';

type ViewMode = 'card' | 'outline';

const HISTORY_STORAGE_KEY = 'randomPlotGenerator.history.v1';
const MAX_HISTORY = 10;

const GENRE_FILTERS: readonly GenreFilter[] = ['all', ...PLOT_GENRES];

const NODE_BADGE_COLORS: Record<PlotNodeKey, string> = {
  protagonist: 'bg-sky-50 text-sky-700 border-sky-200',
  inciting: 'bg-amber-50 text-amber-700 border-amber-200',
  conflict: 'bg-rose-50 text-rose-700 border-rose-200',
  twist: 'bg-violet-50 text-violet-700 border-violet-200',
  ending: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

function loadHistory(): ResolvedPlot[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const hydrated: ResolvedPlot[] = [];
    for (const item of parsed) {
      if (item && typeof item === 'object') {
        const resolved = resolvePlotRecord(item as PlotRecord);
        if (resolved) hydrated.push(resolved);
      }
      if (hydrated.length >= MAX_HISTORY) break;
    }
    return hydrated;
  } catch {
    return [];
  }
}

function saveHistory(items: readonly ResolvedPlot[]): void {
  try {
    const records = items.slice(0, MAX_HISTORY).map(toPlotRecord);
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // 隐私模式或存储受限时静默忽略
  }
}

export function RandomPlotGenerator() {
  const t = useTranslations('tools.randomPlotGenerator.ui');

  const [genreFilter, setGenreFilter] = useState<GenreFilter>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('card');
  const [plot, setPlot] = useState<ResolvedPlot | null>(null);
  const [lockedNodes, setLockedNodes] = useState<PlotNodeKey[]>([]);
  const [history, setHistory] = useState<ResolvedPlot[]>([]);
  const [isCopied, setIsCopied] = useState(false);

  // 客户端挂载后再初始化首条剧情并读取本地历史，避免水合不一致
  useEffect(() => {
    const saved = loadHistory();
    if (saved.length > 0) {
      setHistory(saved);
      setPlot(saved[0]);
    } else {
      const initial = generatePlot({
        genreFilter: 'all',
        current: null,
        lockedNodes: [],
      });
      setPlot(initial);
      setHistory([initial]);
      saveHistory([initial]);
    }
  }, []);

  const pushHistory = (next: ResolvedPlot) => {
    setHistory((prev) => {
      const updated = [next, ...prev.filter((item) => item.id !== next.id)].slice(0, MAX_HISTORY);
      saveHistory(updated);
      return updated;
    });
  };

  const allLocked = lockedNodes.length === PLOT_NODES.length;

  const handleGenerate = () => {
    if (allLocked) return;
    const next = generatePlot({
      genreFilter,
      current: plot,
      lockedNodes,
    });
    setPlot(next);
    pushHistory(next);
  };

  const handleGenreSelect = (nextGenre: GenreFilter) => {
    setGenreFilter(nextGenre);
    // 切换具体题材时清除跨题材锁定，立刻生成对应新题材骨架
    const nextLocks = nextGenre === 'all' || (plot && plot.genre === nextGenre) ? lockedNodes : [];
    if (nextLocks.length !== lockedNodes.length) {
      setLockedNodes(nextLocks);
    }
    const next = generatePlot({
      genreFilter: nextGenre,
      current: plot,
      lockedNodes: nextLocks,
    });
    setPlot(next);
    pushHistory(next);
  };

  const toggleLock = (node: PlotNodeKey) => {
    setLockedNodes((prev) =>
      prev.includes(node) ? prev.filter((item) => item !== node) : [...prev, node]
    );
  };

  const handleRerollNode = (node: PlotNodeKey) => {
    if (!plot) return;
    const next = generatePlot({
      genreFilter: plot.genre,
      current: plot,
      lockedNodes,
      rerollOnly: node,
    });
    setPlot(next);
    pushHistory(next);
  };

  const handleRestoreHistory = (entry: ResolvedPlot) => {
    setPlot(entry);
    setLockedNodes([]);
    setGenreFilter(entry.genre);
  };

  const handleClearHistory = () => {
    setHistory([]);
    saveHistory([]);
  };

  const buildMarkdown = (target: ResolvedPlot): string => {
    const genreName = t(`genres.${target.genre}`);
    const conflictName = t(`conflicts.${target.conflictArchetype}`);
    return [
      `# ${t('exportTitle', { genre: genreName })}`,
      '',
      `- **${t('metaGenreLabel')}:** ${genreName}`,
      `- **${t('metaConflictLabel')}:** ${conflictName}`,
      '',
      `## ${t('act1Title')}`,
      `- **${t('nodes.protagonist.label')}:** ${target.nodes.protagonist.text}`,
      `- **${t('nodes.inciting.label')}:** ${target.nodes.inciting.text}`,
      `- **${t('act1BridgeLabel')}:** ${t('act1BridgePrompt')}`,
      '',
      `## ${t('act2Title')}`,
      `- **${t('nodes.conflict.label')}:** ${target.nodes.conflict.text}`,
      `- **${t('nodes.twist.label')}:** ${target.nodes.twist.text}`,
      `- **${t('act2BridgeLabel')}:** ${t('act2BridgePrompt')}`,
      '',
      `## ${t('act3Title')}`,
      `- **${t('act3BridgeLabel')}:** ${t('act3BridgePrompt')}`,
      `- **${t('nodes.ending.label')}:** ${target.nodes.ending.text}`,
    ].join('\n');
  };

  const buildPlainText = (target: ResolvedPlot): string => {
    const genreName = t(`genres.${target.genre}`);
    const conflictName = t(`conflicts.${target.conflictArchetype}`);
    return [
      t('exportTitle', { genre: genreName }),
      `${t('metaGenreLabel')}: ${genreName} | ${t('metaConflictLabel')}: ${conflictName}`,
      '',
      `[${t('act1Title')}]`,
      `${t('nodes.protagonist.label')}: ${target.nodes.protagonist.text}`,
      `${t('nodes.inciting.label')}: ${target.nodes.inciting.text}`,
      `${t('act1BridgeLabel')}: ${t('act1BridgePrompt')}`,
      '',
      `[${t('act2Title')}]`,
      `${t('nodes.conflict.label')}: ${target.nodes.conflict.text}`,
      `${t('nodes.twist.label')}: ${target.nodes.twist.text}`,
      `${t('act2BridgeLabel')}: ${t('act2BridgePrompt')}`,
      '',
      `[${t('act3Title')}]`,
      `${t('act3BridgeLabel')}: ${t('act3BridgePrompt')}`,
      `${t('nodes.ending.label')}: ${target.nodes.ending.text}`,
    ].join('\n');
  };

  const handleCopy = async () => {
    if (!plot) return;
    const content = viewMode === 'outline' ? buildMarkdown(plot) : buildPlainText(plot);
    const ok = await copyText(content);
    setIsCopied(ok);
    window.setTimeout(() => setIsCopied(false), 2000);
  };

  const handleExportMd = () => {
    if (!plot) return;
    downloadText(`plot_outline_${plot.genre}.md`, buildMarkdown(plot), 'text/markdown');
  };

  const handleExportTxt = () => {
    if (!plot) return;
    downloadText(`plot_outline_${plot.genre}.txt`, buildPlainText(plot), 'text/plain');
  };

  const renderNodeControls = (node: PlotNodeKey) => {
    const isLocked = lockedNodes.includes(node);
    return (
      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => toggleLock(node)}
          aria-pressed={isLocked}
          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
            isLocked
              ? 'border-primary-600 bg-primary-600 text-white'
              : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:text-neutral-900'
          }`}
        >
          <span aria-hidden="true">{isLocked ? '🔒' : '🔓'}</span>
          <span>{isLocked ? t('lockedButton') : t('lockButton')}</span>
        </button>
        <button
          type="button"
          onClick={() => handleRerollNode(node)}
          disabled={isLocked}
          className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:border-primary-300 hover:text-primary-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <span aria-hidden="true">↻</span>
          <span>{t('rerollNodeButton')}</span>
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-6 min-w-0">
      <div className="card p-4 sm:p-6 bg-white min-w-0">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
          {/* 左侧：题材筛选、视图切换与生成控制 */}
          <div className="min-w-0 lg:w-2/5 space-y-5">
            <fieldset className="min-w-0 space-y-2.5">
              <legend dir="auto" className="block text-sm font-semibold text-neutral-800 break-words">
                {t('genreLabel')}
              </legend>
              <div className="flex flex-wrap gap-1.5">
                {GENRE_FILTERS.map((item) => {
                  const active = item === genreFilter;
                  return (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleGenreSelect(item)}
                      className={`max-w-full break-words rounded-lg border px-3 py-1.5 text-sm transition-colors ${
                        active
                          ? 'border-primary-600 bg-primary-50 text-primary-700 font-semibold shadow-sm'
                          : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:text-neutral-900'
                      }`}
                    >
                      {t(`genres.${item}`)}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <OptionToggle
              label={t('viewModeLabel')}
              value={viewMode}
              options={[
                { value: 'card', label: t('viewCard') },
                { value: 'outline', label: t('viewOutline') },
              ]}
              onChange={setViewMode}
            />

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={handleGenerate}
                disabled={allLocked}
                className="btn btn-primary w-full disabled:opacity-50"
              >
                {lockedNodes.length > 0
                  ? t('rerollUnlockedButton', { count: PLOT_NODES.length - lockedNodes.length })
                  : t('generateButton')}
              </button>

              {lockedNodes.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-2 text-xs text-primary-800">
                  <span dir="auto" className="break-words">
                    {allLocked
                      ? t('allLockedNotice')
                      : t('lockedCountStatus', { count: lockedNodes.length })}
                  </span>
                  <button
                    type="button"
                    onClick={() => setLockedNodes([])}
                    className="font-semibold text-primary-700 underline underline-offset-2 hover:text-primary-900"
                  >
                    {t('unlockAllButton')}
                  </button>
                </div>
              )}

              <p dir="auto" className="text-xs leading-relaxed text-neutral-500 break-words">
                {t('poolHint', {
                  combinations: TOTAL_COMBINATIONS.toLocaleString('en-US'),
                })}
              </p>
            </div>
          </div>

          {/* 右侧：故事卡片 / 三幕剧大纲输出区 */}
          <div className="min-w-0 lg:w-3/5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <h2 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
                  {t('resultsHeading')}
                </h2>
                {plot && (
                  <span className="inline-flex items-center rounded-full border border-primary-200 bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-700">
                    {t(`genres.${plot.genre}`)}
                  </span>
                )}
                {plot && (
                  <span className="inline-flex items-center rounded-full border border-neutral-200 bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-700">
                    {t(`conflicts.${plot.conflictArchetype}`)}
                  </span>
                )}
              </div>

              {plot && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3"
                  >
                    {isCopied ? t('copied') : t('copyButton')}
                  </button>
                  <button
                    type="button"
                    onClick={handleExportMd}
                    className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3"
                  >
                    {t('exportMd')}
                  </button>
                  <button
                    type="button"
                    onClick={handleExportTxt}
                    className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3"
                  >
                    {t('exportTxt')}
                  </button>
                </div>
              )}
            </div>

            <div aria-live="polite" className="min-w-0">
              {!plot ? (
                <div className="min-h-[260px] rounded-2xl border-2 border-dashed border-neutral-200 bg-neutral-50 p-6 flex items-center justify-center">
                  <p dir="auto" className="text-center text-sm text-neutral-500 break-words">
                    {t('emptyState')}
                  </p>
                </div>
              ) : viewMode === 'card' ? (
                <div className="space-y-3 min-w-0">
                  {PLOT_NODES.map((node) => {
                    const isLocked = lockedNodes.includes(node);
                    const actNum = NODE_ACT_MAP[node];
                    return (
                      <article
                        key={node}
                        className={`rounded-xl border p-3.5 sm:p-4 transition-colors min-w-0 ${
                          isLocked
                            ? 'border-primary-400 bg-primary-50/40'
                            : 'border-neutral-200 bg-neutral-50/60'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2 mb-2 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 min-w-0">
                            <span
                              dir="ltr"
                              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${NODE_BADGE_COLORS[node]}`}
                            >
                              {t(`actBadge${actNum}`)}
                            </span>
                            <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                              {t(`nodes.${node}.label`)}
                            </h3>
                          </div>
                          {renderNodeControls(node)}
                        </div>
                        <p
                          dir="auto"
                          className="text-sm sm:text-base leading-relaxed text-neutral-800 break-words"
                        >
                          {plot.nodes[node].text}
                        </p>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-4 min-w-0">
                  {/* 第一幕 */}
                  <section className="rounded-xl border border-sky-200 bg-sky-50/30 p-4 space-y-3 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-200/70 pb-2">
                      <h3 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                        {t('act1Title')}
                      </h3>
                      <span dir="auto" className="text-xs font-medium text-sky-700">
                        {t('act1Subtitle')}
                      </span>
                    </div>
                    {(['protagonist', 'inciting'] as const).map((node) => (
                      <div key={node} className="rounded-lg border border-white/80 bg-white p-3 space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                            {t(`nodes.${node}.label`)}
                          </span>
                          {renderNodeControls(node)}
                        </div>
                        <p dir="auto" className="text-sm text-neutral-800 leading-relaxed break-words">
                          {plot.nodes[node].text}
                        </p>
                      </div>
                    ))}
                    <div className="rounded-lg bg-sky-100/60 px-3 py-2 text-xs text-sky-900 min-w-0">
                      <span dir="auto" className="font-semibold">
                        {t('act1BridgeLabel')}:{' '}
                      </span>
                      <span dir="auto" className="break-words">
                        {t('act1BridgePrompt')}
                      </span>
                    </div>
                  </section>

                  {/* 第二幕 */}
                  <section className="rounded-xl border border-violet-200 bg-violet-50/30 p-4 space-y-3 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-violet-200/70 pb-2">
                      <h3 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                        {t('act2Title')}
                      </h3>
                      <span dir="auto" className="text-xs font-medium text-violet-700">
                        {t('act2Subtitle')}
                      </span>
                    </div>
                    {(['conflict', 'twist'] as const).map((node) => (
                      <div key={node} className="rounded-lg border border-white/80 bg-white p-3 space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                            {t(`nodes.${node}.label`)}
                          </span>
                          {renderNodeControls(node)}
                        </div>
                        <p dir="auto" className="text-sm text-neutral-800 leading-relaxed break-words">
                          {plot.nodes[node].text}
                        </p>
                      </div>
                    ))}
                    <div className="rounded-lg bg-violet-100/60 px-3 py-2 text-xs text-violet-900 min-w-0">
                      <span dir="auto" className="font-semibold">
                        {t('act2BridgeLabel')}:{' '}
                      </span>
                      <span dir="auto" className="break-words">
                        {t('act2BridgePrompt')}
                      </span>
                    </div>
                  </section>

                  {/* 第三幕 */}
                  <section className="rounded-xl border border-emerald-200 bg-emerald-50/30 p-4 space-y-3 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200/70 pb-2">
                      <h3 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                        {t('act3Title')}
                      </h3>
                      <span dir="auto" className="text-xs font-medium text-emerald-700">
                        {t('act3Subtitle')}
                      </span>
                    </div>
                    <div className="rounded-lg bg-emerald-100/60 px-3 py-2 text-xs text-emerald-900 min-w-0">
                      <span dir="auto" className="font-semibold">
                        {t('act3BridgeLabel')}:{' '}
                      </span>
                      <span dir="auto" className="break-words">
                        {t('act3BridgePrompt')}
                      </span>
                    </div>
                    <div className="rounded-lg border border-white/80 bg-white p-3 space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                          {t('nodes.ending.label')}
                        </span>
                        {renderNodeControls('ending')}
                      </div>
                      <p dir="auto" className="text-sm text-neutral-800 leading-relaxed break-words">
                        {plot.nodes.ending.text}
                      </p>
                    </div>
                  </section>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 最近生成历史 */}
      <section aria-labelledby="plot-history-heading" className="card p-4 sm:p-6 bg-white min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 id="plot-history-heading" dir="auto" className="text-base font-semibold text-neutral-900">
            {t('historyHeading')}{' '}
            <span dir="ltr" className="text-sm font-normal text-neutral-500 tabular-nums">
              ({history.length}/{MAX_HISTORY})
            </span>
          </h2>
          {history.length > 0 && (
            <button
              type="button"
              onClick={handleClearHistory}
              className="text-xs sm:text-sm text-neutral-500 underline underline-offset-2 hover:text-red-600"
            >
              {t('clearHistoryButton')}
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <p dir="auto" className="text-sm text-neutral-500 break-words">
            {t('historyEmpty')}
          </p>
        ) : (
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 min-w-0">
            {history.map((item) => {
              const isCurrent = plot?.id === item.id;
              return (
                <li
                  key={item.id}
                  className={`rounded-xl border p-3 flex flex-col justify-between gap-2 min-w-0 transition-colors ${
                    isCurrent
                      ? 'border-primary-300 bg-primary-50/40'
                      : 'border-neutral-200 bg-neutral-50/50'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                      <span className="rounded-full bg-white border border-neutral-200 px-2 py-0.5 text-xs font-medium text-primary-700">
                        {t(`genres.${item.genre}`)}
                      </span>
                      <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600">
                        {t(`conflicts.${item.conflictArchetype}`)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRestoreHistory(item)}
                      disabled={isCurrent}
                      className="text-xs font-medium text-primary-700 underline underline-offset-2 hover:text-primary-900 disabled:no-underline disabled:text-neutral-400"
                    >
                      {isCurrent ? t('historyActiveBadge') : t('historyLoadButton')}
                    </button>
                  </div>
                  <p dir="auto" className="text-xs sm:text-sm text-neutral-700 line-clamp-2 break-words">
                    {item.nodes.protagonist.text}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
