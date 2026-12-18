'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, downloadText } from '@/utils/download';
import {
  CONSTRAINT_IDS,
  IMAGERY_IDS,
  MOOD_IDS,
  POETIC_FORMS,
  STARTER_IDS,
  TIMER_PRESETS_MINUTES,
  countPoemStats,
  drawPoetryPrompt,
  formatCountdown,
  getFormMeta,
  getFormsByCategory,
  pickUniform,
  type FormCategoryFilter,
  type LockState,
  type PoeticFormId,
  type PoetryPromptSelection,
} from '@/utils/poetryPromptData';

interface SavedDraftEntry {
  id: string;
  title: string;
  body: string;
  formId: PoeticFormId;
  lines: number;
  words: number;
}

const STORAGE_KEY_PROMPT = 'poetryPromptGenerator.prompt.v1';
const STORAGE_KEY_DRAFT = 'poetryPromptGenerator.draft.v1';
const STORAGE_KEY_HISTORY = 'poetryPromptGenerator.history.v1';

const DEFAULT_PROMPT: PoetryPromptSelection = {
  formId: 'sonnet',
  imageryId: 'rainWindow',
  moodId: 'wistful',
  constraintId: 'twoTimeframes',
  starterId: 's1',
};

function isValidSelection(raw: unknown): raw is PoetryPromptSelection {
  if (!raw || typeof raw !== 'object') return false;
  const obj = raw as Record<string, unknown>;
  return (
    typeof obj.formId === 'string' &&
    POETIC_FORMS.some((f) => f.id === obj.formId) &&
    typeof obj.imageryId === 'string' &&
    IMAGERY_IDS.some((id) => id === obj.imageryId) &&
    typeof obj.moodId === 'string' &&
    MOOD_IDS.some((id) => id === obj.moodId) &&
    typeof obj.constraintId === 'string' &&
    CONSTRAINT_IDS.some((id) => id === obj.constraintId) &&
    typeof obj.starterId === 'string' &&
    STARTER_IDS.some((id) => id === obj.starterId)
  );
}

export function PoetryPromptGenerator() {
  const t = useTranslations('tools.poetryPromptGenerator.ui');

  const [categoryFilter, setCategoryFilter] = useState<FormCategoryFilter>('all');
  const [prompt, setPrompt] = useState<PoetryPromptSelection>(DEFAULT_PROMPT);
  const [locks, setLocks] = useState<LockState>({
    form: false,
    imagery: false,
    constraint: false,
  });

  // 专注计时器状态（5 / 10 / 15 分钟）
  const [timerPresetMin, setTimerPresetMin] = useState<number>(10);
  const [secondsLeft, setSecondsLeft] = useState<number>(10 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [timerFinished, setTimerFinished] = useState<boolean>(false);

  // 诗歌草稿暂存区
  const [draftTitle, setDraftTitle] = useState<string>('');
  const [draftBody, setDraftBody] = useState<string>('');
  const [savedDrafts, setSavedDrafts] = useState<SavedDraftEntry[]>([]);

  const [copiedPrompt, setCopiedPrompt] = useState<boolean>(false);
  const [copiedDraft, setCopiedDraft] = useState<boolean>(false);
  const [justSaved, setJustSaved] = useState<boolean>(false);
  const [hydrated, setHydrated] = useState<boolean>(false);
  const draftCounterRef = useRef<number>(1);

  // 初始化时从 localStorage 恢复提示与草稿（安全包 try/catch）
  useEffect(() => {
    try {
      const savedPromptRaw = window.localStorage.getItem(STORAGE_KEY_PROMPT);
      if (savedPromptRaw) {
        const parsed = JSON.parse(savedPromptRaw) as {
          prompt?: unknown;
          locks?: Partial<LockState>;
          categoryFilter?: unknown;
        };
        if (isValidSelection(parsed.prompt)) {
          setPrompt(parsed.prompt);
        } else {
          setPrompt(drawPoetryPrompt(null, { form: false, imagery: false, constraint: false }, 'all'));
        }
        if (parsed.locks && typeof parsed.locks === 'object') {
          setLocks({
            form: Boolean(parsed.locks.form),
            imagery: Boolean(parsed.locks.imagery),
            constraint: Boolean(parsed.locks.constraint),
          });
        }
        if (
          parsed.categoryFilter === 'all' ||
          parsed.categoryFilter === 'metered' ||
          parsed.categoryFilter === 'open'
        ) {
          setCategoryFilter(parsed.categoryFilter);
        }
      } else {
        setPrompt(drawPoetryPrompt(null, { form: false, imagery: false, constraint: false }, 'all'));
      }

      const savedDraftRaw = window.localStorage.getItem(STORAGE_KEY_DRAFT);
      if (savedDraftRaw) {
        const parsedDraft = JSON.parse(savedDraftRaw) as { title?: unknown; body?: unknown };
        if (typeof parsedDraft.title === 'string') setDraftTitle(parsedDraft.title);
        if (typeof parsedDraft.body === 'string') setDraftBody(parsedDraft.body);
      }

      const savedHistoryRaw = window.localStorage.getItem(STORAGE_KEY_HISTORY);
      if (savedHistoryRaw) {
        const parsedHistory = JSON.parse(savedHistoryRaw) as unknown;
        if (Array.isArray(parsedHistory)) {
          const validEntries: SavedDraftEntry[] = [];
          for (const item of parsedHistory) {
            if (
              item &&
              typeof item === 'object' &&
              typeof (item as SavedDraftEntry).id === 'string' &&
              typeof (item as SavedDraftEntry).body === 'string' &&
              typeof (item as SavedDraftEntry).formId === 'string' &&
              POETIC_FORMS.some((f) => f.id === (item as SavedDraftEntry).formId)
            ) {
              const entry = item as SavedDraftEntry;
              validEntries.push({
                id: entry.id,
                title: typeof entry.title === 'string' ? entry.title : '',
                body: entry.body,
                formId: entry.formId,
                lines: typeof entry.lines === 'number' ? entry.lines : countPoemStats(entry.body).lines,
                words: typeof entry.words === 'number' ? entry.words : countPoemStats(entry.body).words,
              });
            }
          }
          setSavedDrafts(validEntries.slice(0, 8));
        }
      }
    } catch {
      // localStorage 不可用时静默回退到内存状态
    }
    setHydrated(true);
  }, []);

  // 持久化当前提示、锁定状态与草稿
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY_PROMPT,
        JSON.stringify({ prompt, locks, categoryFilter })
      );
    } catch {
      // 忽略配额或隐私模式异常
    }
  }, [prompt, locks, categoryFilter, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY_DRAFT,
        JSON.stringify({ title: draftTitle, body: draftBody })
      );
    } catch {
      // 忽略异常
    }
  }, [draftTitle, draftBody, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(savedDrafts));
    } catch {
      // 忽略异常
    }
  }, [savedDrafts, hydrated]);

  // 专注计时器节拍
  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setTimerFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  const formMeta = useMemo(() => getFormMeta(prompt.formId), [prompt.formId]);
  const draftStats = useMemo(() => countPoemStats(draftBody), [draftBody]);
  const filteredForms = useMemo(() => getFormsByCategory(categoryFilter), [categoryFilter]);

  const allLocked = locks.form && locks.imagery && locks.constraint;
  const anyLocked = locks.form || locks.imagery || locks.constraint;

  const handleGenerateAll = () => {
    if (allLocked) return;
    setPrompt((prev) => drawPoetryPrompt(prev, locks, categoryFilter));
  };

  const handleRerollForm = () => {
    const ids = filteredForms.map((f) => f.id);
    setPrompt((prev) => ({
      ...prev,
      formId: pickUniform(ids, prev.formId),
    }));
  };

  const handleRerollImagery = () => {
    setPrompt((prev) => ({
      ...prev,
      imageryId: pickUniform(IMAGERY_IDS, prev.imageryId),
      moodId: pickUniform(MOOD_IDS, prev.moodId),
    }));
  };

  const handleRerollConstraint = () => {
    setPrompt((prev) => ({
      ...prev,
      constraintId: pickUniform(CONSTRAINT_IDS, prev.constraintId),
      starterId: pickUniform(STARTER_IDS, prev.starterId),
    }));
  };

  const toggleLock = (column: keyof LockState) => {
    setLocks((prev) => ({ ...prev, [column]: !prev[column] }));
  };

  const handleUnlockAll = () => {
    setLocks({ form: false, imagery: false, constraint: false });
  };

  const handleSelectSpecificForm = (formId: PoeticFormId) => {
    setPrompt((prev) => ({ ...prev, formId }));
  };

  const handleCategoryChange = (nextFilter: FormCategoryFilter) => {
    setCategoryFilter(nextFilter);
    const allowed = getFormsByCategory(nextFilter);
    if (!locks.form && !allowed.some((f) => f.id === prompt.formId)) {
      setPrompt((prev) => ({
        ...prev,
        formId: pickUniform(allowed.map((f) => f.id)),
      }));
    }
  };

  const handleSelectTimerPreset = (minutes: number) => {
    setTimerRunning(false);
    setTimerFinished(false);
    setTimerPresetMin(minutes);
    setSecondsLeft(minutes * 60);
  };

  const handleToggleTimer = () => {
    if (secondsLeft <= 0) {
      setSecondsLeft(timerPresetMin * 60);
      setTimerFinished(false);
      setTimerRunning(true);
      return;
    }
    setTimerFinished(false);
    setTimerRunning((running) => !running);
  };

  const handleResetTimer = () => {
    setTimerRunning(false);
    setTimerFinished(false);
    setSecondsLeft(timerPresetMin * 60);
  };

  const starterLineText = t(`starters.${prompt.starterId}`);

  const handleInsertStarter = () => {
    setDraftBody((prev) => {
      if (!prev.trim()) return `${starterLineText}\n`;
      if (prev.startsWith(starterLineText)) return prev;
      return `${starterLineText}\n${prev}`;
    });
  };

  const buildPlainText = (includeDraft: boolean): string => {
    const formName = t(`forms.${prompt.formId}.name`);
    const formStructure = t(`forms.${prompt.formId}.structure`);
    const formMeterNote = t(`forms.${prompt.formId}.meterNote`);
    const imageryAnchor = t(`imagery.${prompt.imageryId}.anchor`);
    const sensoryWords = t(`imagery.${prompt.imageryId}.sensoryWords`);
    const moodName = t(`moods.${prompt.moodId}`);
    const constraintTitle = t(`constraints.${prompt.constraintId}.title`);
    const constraintRule = t(`constraints.${prompt.constraintId}.rule`);

    const lines = [
      `${t('exportPromptHeading')}`,
      `${t('pillarFormLabel')}: ${formName} (${formMeta.patternCode} · ${formMeta.lineSpecCode})`,
      `  ${formStructure} — ${formMeterNote}`,
      `${t('pillarImageryLabel')}: ${imageryAnchor} (${t('moodTagLabel')}: ${moodName})`,
      `  ${t('sensoryWordsLabel')}: ${sensoryWords}`,
      `${t('pillarConstraintLabel')}: ${constraintTitle}`,
      `  ${constraintRule}`,
      `${t('starterLineLabel')}: "${starterLineText}"`,
    ];

    if (includeDraft && (draftTitle.trim() || draftBody.trim())) {
      lines.push('');
      lines.push('---');
      lines.push(draftTitle.trim() || t('untitledDraft'));
      lines.push('');
      lines.push(draftBody.trim());
    }

    return lines.join('\n');
  };

  const buildMarkdown = (): string => {
    const formName = t(`forms.${prompt.formId}.name`);
    const formStructure = t(`forms.${prompt.formId}.structure`);
    const formMeterNote = t(`forms.${prompt.formId}.meterNote`);
    const imageryAnchor = t(`imagery.${prompt.imageryId}.anchor`);
    const sensoryWords = t(`imagery.${prompt.imageryId}.sensoryWords`);
    const moodName = t(`moods.${prompt.moodId}`);
    const constraintTitle = t(`constraints.${prompt.constraintId}.title`);
    const constraintRule = t(`constraints.${prompt.constraintId}.rule`);

    const heading = draftTitle.trim() || t('untitledDraft');
    const sections = [
      `# ${heading}`,
      '',
      `## ${t('exportPromptHeading')}`,
      `- **${t('pillarFormLabel')}**: ${formName} (\`${formMeta.patternCode}\` · ${formMeta.lineSpecCode}) — ${formStructure}. ${formMeterNote}`,
      `- **${t('pillarImageryLabel')}**: ${imageryAnchor} · **${t('moodTagLabel')}**: ${moodName}`,
      `- **${t('sensoryWordsLabel')}**: ${sensoryWords}`,
      `- **${t('pillarConstraintLabel')}**: ${constraintTitle} — ${constraintRule}`,
      `- **${t('starterLineLabel')}**: > ${starterLineText}`,
    ];

    if (draftBody.trim()) {
      sections.push('');
      sections.push(`## ${t('draftHeading')}`);
      sections.push('');
      sections.push(draftBody.trim());
    }

    return `${sections.join('\n')}\n`;
  };

  const handleCopyPrompt = async () => {
    const ok = await copyText(buildPlainText(false));
    if (ok) {
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 1800);
    }
  };

  const handleCopyDraft = async () => {
    const ok = await copyText(buildPlainText(true));
    if (ok) {
      setCopiedDraft(true);
      window.setTimeout(() => setCopiedDraft(false), 1800);
    }
  };

  const handleSaveSnapshot = () => {
    if (!draftBody.trim()) return;
    const stats = countPoemStats(draftBody);
    draftCounterRef.current += 1;
    const entry: SavedDraftEntry = {
      id: `poem-${Date.now()}-${draftCounterRef.current}`,
      title: draftTitle.trim() || t('untitledDraft'),
      body: draftBody,
      formId: prompt.formId,
      lines: stats.lines,
      words: stats.words,
    };
    setSavedDrafts((prev) => [entry, ...prev].slice(0, 8));
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1800);
  };

  const handleLoadSnapshot = (entry: SavedDraftEntry) => {
    setDraftTitle(entry.title === t('untitledDraft') ? '' : entry.title);
    setDraftBody(entry.body);
    setPrompt((prev) => ({ ...prev, formId: entry.formId }));
  };

  const handleRemoveSnapshot = (id: string) => {
    setSavedDrafts((prev) => prev.filter((item) => item.id !== id));
  };

  const timerProgressPct =
    timerPresetMin > 0
      ? Math.min(100, Math.max(0, (secondsLeft / (timerPresetMin * 60)) * 100))
      : 0;

  const sensoryWordList = t(`imagery.${prompt.imageryId}.sensoryWords`)
    .split(/[、,，]/)
    .map((word) => word.trim())
    .filter(Boolean);

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* 左侧控制栏：筛选诗体类型、手动选诗体、专注计时器与草稿历史 */}
        <div className="min-w-0 lg:w-2/5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <h2 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
              {t('controlsHeading')}
            </h2>
            {anyLocked && (
              <button
                type="button"
                onClick={handleUnlockAll}
                className="text-xs font-medium text-primary-600 hover:text-primary-700 underline underline-offset-2"
              >
                {t('unlockAllButton')}
              </button>
            )}
          </div>

          {/* 诗体类别筛选 */}
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
              {t('categoryFilterLabel')}
            </span>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-neutral-100 p-1 min-w-0">
              {(['all', 'metered', 'open'] as const).map((filterKey) => {
                const active = categoryFilter === filterKey;
                return (
                  <button
                    key={filterKey}
                    type="button"
                    onClick={() => handleCategoryChange(filterKey)}
                    aria-pressed={active}
                    className={`rounded-lg px-2 py-1.5 text-xs font-medium transition-colors break-words ${
                      active
                        ? 'bg-white text-primary-700 shadow-sm'
                        : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                  >
                    {t(`categoryFilters.${filterKey}`)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 诗体快捷选择器 */}
          <div className="space-y-2 min-w-0">
            <label
              htmlFor="poetry-form-select"
              dir="auto"
              className="block text-sm font-medium text-neutral-700 break-words"
            >
              {t('formPickerLabel')}
            </label>
            <select
              id="poetry-form-select"
              dir="auto"
              value={prompt.formId}
              onChange={(e) => handleSelectSpecificForm(e.target.value as PoeticFormId)}
              className="input-field w-full text-sm"
            >
              {POETIC_FORMS.map((form) => (
                <option key={form.id} value={form.id}>
                  {t(`forms.${form.id}.name`)} ({form.patternCode})
                </option>
              ))}
            </select>
          </div>

          {/* 主生成按钮 */}
          <div className="space-y-2 min-w-0">
            <button
              type="button"
              onClick={handleGenerateAll}
              disabled={allLocked}
              className="btn btn-primary w-full py-3 text-sm sm:text-base font-semibold disabled:opacity-50"
            >
              {t('generateButton')}
            </button>
            {allLocked && (
              <p dir="auto" className="text-xs text-amber-700 break-words">
                {t('allLockedHint')}
              </p>
            )}
          </div>

          {/* 课堂/写作工坊专注计时器 */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3.5 sm:p-4 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <span dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                {t('timerHeading')}
              </span>
              <span
                dir="ltr"
                className={`font-mono text-lg font-bold tabular-nums ${
                  timerFinished
                    ? 'text-emerald-700'
                    : timerRunning
                      ? 'text-primary-700'
                      : 'text-neutral-900'
                }`}
              >
                {formatCountdown(secondsLeft)}
              </span>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
              <div
                className={`h-full transition-all duration-300 ${
                  timerFinished ? 'bg-emerald-500' : 'bg-primary-600'
                }`}
                style={{ width: `${timerProgressPct}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              {TIMER_PRESETS_MINUTES.map((min) => {
                const isSelected = timerPresetMin === min;
                return (
                  <button
                    key={min}
                    type="button"
                    onClick={() => handleSelectTimerPreset(min)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                      isSelected
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    {t('timerPresetMinutes', { minutes: min })}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleToggleTimer}
                className="btn btn-primary text-xs py-1.5 px-3.5"
              >
                {timerRunning ? t('timerPause') : t('timerStart')}
              </button>
              <button
                type="button"
                onClick={handleResetTimer}
                className="btn btn-secondary text-xs py-1.5 px-3.5"
              >
                {t('timerReset')}
              </button>
            </div>

            {timerFinished && (
              <p
                role="status"
                dir="auto"
                className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-800 break-words"
              >
                {t('timerDoneNotice')}
              </p>
            )}
          </div>

          {/* 本地已存草稿快照 */}
          <div className="rounded-xl border border-neutral-200 bg-white p-3.5 space-y-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <span dir="auto" className="text-xs font-semibold text-neutral-700 break-words">
                {t('savedDraftsHeading', { count: savedDrafts.length })}
              </span>
            </div>
            {savedDrafts.length === 0 ? (
              <p dir="auto" className="text-xs text-neutral-500 break-words">
                {t('savedDraftsEmpty')}
              </p>
            ) : (
              <ul className="space-y-2 max-h-48 overflow-y-auto">
                {savedDrafts.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-neutral-100 bg-neutral-50 px-2.5 py-2 min-w-0"
                  >
                    <div className="min-w-0 flex-1">
                      <p dir="auto" className="truncate text-xs font-semibold text-neutral-900">
                        {entry.title}
                      </p>
                      <p dir="auto" className="text-[11px] text-neutral-500 break-words">
                        {t(`forms.${entry.formId}.name`)} ·{' '}
                        <span dir="ltr" className="tabular-nums">
                          {t('draftStatsCompact', { lines: entry.lines, words: entry.words })}
                        </span>
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleLoadSnapshot(entry)}
                        className="rounded border border-primary-200 bg-white px-2 py-1 text-[11px] font-medium text-primary-700 hover:bg-primary-50"
                      >
                        {t('loadDraftButton')}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveSnapshot(entry.id)}
                        aria-label={t('deleteDraftAria')}
                        className="rounded p-1 text-neutral-400 hover:bg-neutral-200/70 hover:text-red-600"
                      >
                        <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                          <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                        </svg>
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* 右侧结果区：三维锁定灵感卡 + 诗歌草稿暂存与导出工作台 */}
        <div className="min-w-0 lg:w-3/5 space-y-5">
          {/* 顶部工具栏 */}
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {t('resultsTitle')}
            </h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopyPrompt}
                className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3"
              >
                {copiedPrompt ? t('copied') : t('copyPromptButton')}
              </button>
              <button
                type="button"
                onClick={() => downloadText('poetry-prompt-draft.txt', buildPlainText(true))}
                className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3"
              >
                {t('exportTxt')}
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadText('poetry-prompt-draft.md', buildMarkdown(), 'text/markdown')
                }
                className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3"
              >
                {t('exportMd')}
              </button>
            </div>
          </div>

          {/* 三维灵感卡片区（支持三栏独立 Lock & Reroll） */}
          <div aria-live="polite" className="space-y-3 min-w-0">
            {/* 维度 1：诗体格律与韵脚方案 */}
            <div
              className={`rounded-xl border p-3.5 sm:p-4 transition-colors min-w-0 ${
                locks.form
                  ? 'border-primary-300 bg-primary-50/40'
                  : 'border-neutral-200 bg-neutral-50/60'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <span
                  dir="auto"
                  className="text-xs font-semibold uppercase tracking-wide text-primary-700"
                >
                  {t('pillarFormLabel')}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleLock('form')}
                    aria-pressed={locks.form}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                      locks.form
                        ? 'border-primary-500 bg-primary-600 text-white'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    {locks.form ? t('lockedLabel') : t('lockLabel')}
                  </button>
                  <button
                    type="button"
                    onClick={handleRerollForm}
                    disabled={locks.form}
                    className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
                  >
                    {t('rerollLabel')}
                  </button>
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-2 min-w-0">
                <h3 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
                  {t(`forms.${prompt.formId}.name`)}
                </h3>
                <div className="flex flex-wrap items-center gap-1.5">
                  <code
                    dir="ltr"
                    className="rounded-md border border-primary-200 bg-white px-2 py-0.5 text-xs font-mono font-semibold text-primary-800"
                  >
                    {formMeta.patternCode}
                  </code>
                  <span
                    dir="ltr"
                    className="rounded-md bg-neutral-200/80 px-2 py-0.5 text-xs font-medium text-neutral-700"
                  >
                    {formMeta.lineSpecCode}
                  </span>
                </div>
              </div>
              <p dir="auto" className="mt-1.5 text-sm text-neutral-700 break-words">
                {t(`forms.${prompt.formId}.structure`)}
              </p>
              <p dir="auto" className="mt-1 text-xs text-neutral-500 break-words">
                {t(`forms.${prompt.formId}.meterNote`)}
              </p>
            </div>

            {/* 维度 2：核心感官意象与情绪基调 */}
            <div
              className={`rounded-xl border p-3.5 sm:p-4 transition-colors min-w-0 ${
                locks.imagery
                  ? 'border-primary-300 bg-primary-50/40'
                  : 'border-neutral-200 bg-neutral-50/60'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <span
                  dir="auto"
                  className="text-xs font-semibold uppercase tracking-wide text-primary-700"
                >
                  {t('pillarImageryLabel')}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleLock('imagery')}
                    aria-pressed={locks.imagery}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                      locks.imagery
                        ? 'border-primary-500 bg-primary-600 text-white'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    {locks.imagery ? t('lockedLabel') : t('lockLabel')}
                  </button>
                  <button
                    type="button"
                    onClick={handleRerollImagery}
                    disabled={locks.imagery}
                    className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
                  >
                    {t('rerollLabel')}
                  </button>
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-2 min-w-0">
                <h3 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                  {t(`imagery.${prompt.imageryId}.anchor`)}
                </h3>
                <span
                  dir="auto"
                  className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800"
                >
                  {t('moodTagLabel')}: {t(`moods.${prompt.moodId}`)}
                </span>
              </div>
              <p dir="auto" className="mt-1.5 text-sm text-neutral-700 break-words">
                {t(`imagery.${prompt.imageryId}.scene`)}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5 min-w-0">
                <span dir="auto" className="text-xs font-medium text-neutral-500">
                  {t('sensoryWordsLabel')}:
                </span>
                {sensoryWordList.map((word) => (
                  <span
                    key={word}
                    dir="auto"
                    className="rounded-md border border-neutral-200 bg-white px-2 py-0.5 text-xs font-medium text-neutral-800"
                  >
                    {word}
                  </span>
                ))}
              </div>
            </div>

            {/* 维度 3：创作约束与首句起兴 */}
            <div
              className={`rounded-xl border p-3.5 sm:p-4 transition-colors min-w-0 ${
                locks.constraint
                  ? 'border-primary-300 bg-primary-50/40'
                  : 'border-neutral-200 bg-neutral-50/60'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <span
                  dir="auto"
                  className="text-xs font-semibold uppercase tracking-wide text-primary-700"
                >
                  {t('pillarConstraintLabel')}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleLock('constraint')}
                    aria-pressed={locks.constraint}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                      locks.constraint
                        ? 'border-primary-500 bg-primary-600 text-white'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    {locks.constraint ? t('lockedLabel') : t('lockLabel')}
                  </button>
                  <button
                    type="button"
                    onClick={handleRerollConstraint}
                    disabled={locks.constraint}
                    className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
                  >
                    {t('rerollLabel')}
                  </button>
                </div>
              </div>

              <h3 dir="auto" className="mt-2.5 text-base font-bold text-neutral-900 break-words">
                {t(`constraints.${prompt.constraintId}.title`)}
              </h3>
              <p dir="auto" className="mt-1 text-sm text-neutral-700 break-words">
                {t(`constraints.${prompt.constraintId}.rule`)}
              </p>

              <div className="mt-3 rounded-lg border border-neutral-200 bg-white p-3 space-y-2 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span dir="auto" className="text-xs font-semibold text-neutral-500">
                    {t('starterLineLabel')}
                  </span>
                  <button
                    type="button"
                    onClick={handleInsertStarter}
                    className="text-xs font-medium text-primary-600 hover:text-primary-700 underline underline-offset-2"
                  >
                    {t('insertStarterButton')}
                  </button>
                </div>
                <p dir="auto" className="text-sm italic text-neutral-800 break-words">
                  “{starterLineText}”
                </p>
              </div>
            </div>
          </div>

          {/* 诗歌草稿暂存区 */}
          <div className="rounded-xl border border-neutral-200 bg-white p-4 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                {t('draftHeading')}
              </h3>
              <div
                dir="ltr"
                className="flex flex-wrap items-center gap-2 text-xs font-medium text-neutral-500 tabular-nums"
              >
                <span>{t('linesCount', { count: draftStats.lines })}</span>
                <span>·</span>
                <span>{t('wordsCount', { count: draftStats.words })}</span>
              </div>
            </div>

            <input
              type="text"
              dir="auto"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              placeholder={t('draftTitlePlaceholder')}
              aria-label={t('draftTitlePlaceholder')}
              className="input-field w-full text-sm font-medium"
            />

            <textarea
              dir="auto"
              rows={7}
              value={draftBody}
              onChange={(e) => setDraftBody(e.target.value)}
              placeholder={t('draftBodyPlaceholder')}
              aria-label={t('draftHeading')}
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50/40 px-3.5 py-2.5 text-sm leading-relaxed text-neutral-900 outline-none focus:border-primary-500 focus:bg-white focus:ring-2 focus:ring-primary-200"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 min-w-0">
              <span dir="auto" className="text-xs text-neutral-500 break-words">
                {t('draftAutoSaveHint')}
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleSaveSnapshot}
                  disabled={!draftBody.trim()}
                  className="btn btn-primary text-xs py-1.5 px-3 disabled:opacity-40"
                >
                  {justSaved ? t('savedSnapshotLabel') : t('saveSnapshotButton')}
                </button>
                <button
                  type="button"
                  onClick={handleCopyDraft}
                  className="btn btn-secondary text-xs py-1.5 px-3"
                >
                  {copiedDraft ? t('copied') : t('copyAllButton')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraftTitle('');
                    setDraftBody('');
                  }}
                  disabled={!draftTitle && !draftBody}
                  className="btn btn-secondary text-xs py-1.5 px-3 disabled:opacity-40"
                >
                  {t('clearDraftButton')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
