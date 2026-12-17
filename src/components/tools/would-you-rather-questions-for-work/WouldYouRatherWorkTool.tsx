'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { shuffle, randomInt, parseLines } from '@/utils/random';
import {
  WORK_CATEGORIES,
  WORK_WYR_QUESTIONS,
  getQuestionsByCategory,
  getCategoryCounts,
  type WorkCategory,
  type WorkWyrQuestion,
} from '@/utils/wouldYouRatherWorkData';

type CategoryFilter = 'all' | WorkCategory;

const TIMER_PRESETS = [1, 2, 3, 5] as const;

const SAMPLE_ROSTER = 'Alex\nMaya\nJordan\nPriya\nLiam\nSofia';

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function escapeCsvCell(value: string): string {
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function WouldYouRatherWorkTool() {
  const t = useTranslations('tools.wouldYouRatherWork.ui');

  const categoryCounts = useMemo(() => getCategoryCounts(), []);

  // Category & non-repeating shuffled queue state
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all');
  const [queue, setQueue] = useState<WorkWyrQuestion[]>(() => [...WORK_WYR_QUESTIONS]);
  const [queueIndex, setQueueIndex] = useState(0);
  const [cycleResets, setCycleResets] = useState(0);
  const [justResetNotice, setJustResetNotice] = useState(false);

  // Live meeting poll state
  const [pollEnabled, setPollEnabled] = useState(true);
  const [votesA, setVotesA] = useState(0);
  const [votesB, setVotesB] = useState(0);

  // Random speaker spotlight state (in-memory only, zero server upload)
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [rosterText, setRosterText] = useState(SAMPLE_ROSTER);
  const [pickedSpeaker, setPickedSpeaker] = useState<string | null>(null);
  const [usedSpeakers, setUsedSpeakers] = useState<string[]>([]);

  // 1-5 minute icebreaker countdown timer state
  const [timerOpen, setTimerOpen] = useState(false);
  const [timerMinutes, setTimerMinutes] = useState<number>(2);
  const [secondsLeft, setSecondsLeft] = useState<number>(120);
  const [timerRunning, setTimerRunning] = useState(false);

  // Fullscreen presentation mode (Zoom / Teams / Slack screen sharing)
  const [presentationMode, setPresentationMode] = useState(false);

  // Batch agenda pack exporter (5 or 10 non-repeating prompts)
  const [agendaPack, setAgendaPack] = useState<WorkWyrQuestion[]>([]);
  const [copiedSingle, setCopiedSingle] = useState(false);
  const [copiedAgenda, setCopiedAgenda] = useState(false);

  const mountedRef = useRef(false);

  // Shuffle on client hydration so every session starts fresh via Web Crypto CSPRNG
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      setQueue(shuffle(WORK_WYR_QUESTIONS));
      setQueueIndex(0);
    }
  }, []);

  // Countdown interval
  useEffect(() => {
    if (!timerRunning) return;
    if (secondsLeft <= 0) {
      setTimerRunning(false);
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, secondsLeft]);

  const currentQuestion: WorkWyrQuestion =
    queue[queueIndex] ?? WORK_WYR_QUESTIONS[0];

  const totalVotes = votesA + votesB;
  const percentA = totalVotes > 0 ? Math.round((votesA / totalVotes) * 100) : 0;
  const percentB = totalVotes > 0 ? 100 - percentA : 0;

  const rosterNames = useMemo(() => {
    const raw = parseLines(rosterText);
    const seen = new Set<string>();
    const unique: string[] = [];
    for (const name of raw) {
      const key = name.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(name);
      }
    }
    return unique;
  }, [rosterText]);

  const remainingSpeakers = useMemo(
    () => rosterNames.filter((name) => !usedSpeakers.includes(name)),
    [rosterNames, usedSpeakers]
  );

  const handleCategoryChange = useCallback((cat: CategoryFilter) => {
    setSelectedCategory(cat);
    const pool = getQuestionsByCategory(cat);
    setQueue(shuffle(pool));
    setQueueIndex(0);
    setVotesA(0);
    setVotesB(0);
    setJustResetNotice(false);
  }, []);

  const handleNextQuestion = useCallback(() => {
    setVotesA(0);
    setVotesB(0);
    if (queueIndex + 1 < queue.length) {
      setQueueIndex((prev) => prev + 1);
      setJustResetNotice(false);
    } else {
      const pool = getQuestionsByCategory(selectedCategory);
      const reshuffled = shuffle(pool);
      if (reshuffled.length > 1 && reshuffled[0].id === currentQuestion.id) {
        const swapIdx = 1 + randomInt(reshuffled.length - 1);
        [reshuffled[0], reshuffled[swapIdx]] = [reshuffled[swapIdx], reshuffled[0]];
      }
      setQueue(reshuffled);
      setQueueIndex(0);
      setCycleResets((prev) => prev + 1);
      setJustResetNotice(true);
    }
  }, [queueIndex, queue.length, selectedCategory, currentQuestion.id]);

  const handleReshuffleQueue = useCallback(() => {
    const pool = getQuestionsByCategory(selectedCategory);
    setQueue(shuffle(pool));
    setQueueIndex(0);
    setVotesA(0);
    setVotesB(0);
    setJustResetNotice(true);
  }, [selectedCategory]);

  const handleResetVotes = useCallback(() => {
    setVotesA(0);
    setVotesB(0);
  }, []);

  const handlePickSpeaker = useCallback(() => {
    if (rosterNames.length === 0) {
      setPickedSpeaker(null);
      return;
    }
    let candidates = rosterNames.filter((n) => !usedSpeakers.includes(n));
    let nextUsed = [...usedSpeakers];
    if (candidates.length === 0) {
      candidates = [...rosterNames];
      nextUsed = [];
    }
    const chosen = candidates[randomInt(candidates.length)];
    setPickedSpeaker(chosen);
    setUsedSpeakers([...nextUsed, chosen]);
  }, [rosterNames, usedSpeakers]);

  const handleResetSpeakers = useCallback(() => {
    setUsedSpeakers([]);
    setPickedSpeaker(null);
  }, []);

  const handleSelectTimerMinutes = useCallback((mins: number) => {
    setTimerMinutes(mins);
    setSecondsLeft(mins * 60);
    setTimerRunning(false);
  }, []);

  const handleToggleTimer = useCallback(() => {
    if (secondsLeft === 0) {
      setSecondsLeft(timerMinutes * 60);
      setTimerRunning(true);
    } else {
      setTimerRunning((prev) => !prev);
    }
  }, [secondsLeft, timerMinutes]);

  const handleResetTimer = useCallback(() => {
    setTimerRunning(false);
    setSecondsLeft(timerMinutes * 60);
  }, [timerMinutes]);

  const handleCopyCurrent = useCallback(async () => {
    const text = `${t('wouldYouRatherLead')}\nA: ${currentQuestion.optionA}\nB: ${currentQuestion.optionB}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSingle(true);
      window.setTimeout(() => setCopiedSingle(false), 1800);
    } catch {
      // Clipboard blocked in restricted browser contexts
    }
  }, [currentQuestion, t]);

  const handleGenerateAgenda = useCallback(
    (count: 5 | 10) => {
      const pool = shuffle(getQuestionsByCategory(selectedCategory));
      setAgendaPack(pool.slice(0, Math.min(count, pool.length)));
      setCopiedAgenda(false);
    },
    [selectedCategory]
  );

  const getCategoryLabel = useCallback(
    (cat: CategoryFilter) => {
      switch (cat) {
        case 'all':
          return t('catAll');
        case 'remote':
          return t('catRemote');
        case 'standup':
          return t('catStandup');
        case 'teamBuilding':
          return t('catTeamBuilding');
        case 'leadership':
          return t('catLeadership');
        case 'officeHumor':
          return t('catOfficeHumor');
      }
    },
    [t]
  );

  const formatAgendaText = useCallback(() => {
    const header = `${t('agendaExportTitle')} (${agendaPack.length})`;
    const lines = agendaPack.map(
      (q, idx) =>
        `${idx + 1}. [${getCategoryLabel(q.category)}] ${t('wouldYouRatherLead')} ${q.optionA} OR ${q.optionB}?`
    );
    return [header, '', ...lines].join('\n');
  }, [agendaPack, getCategoryLabel, t]);

  const handleCopyAgenda = useCallback(async () => {
    if (agendaPack.length === 0) return;
    try {
      await navigator.clipboard.writeText(formatAgendaText());
      setCopiedAgenda(true);
      window.setTimeout(() => setCopiedAgenda(false), 1800);
    } catch {
      // Clipboard blocked
    }
  }, [agendaPack.length, formatAgendaText]);

  const triggerDownload = useCallback((content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, []);

  const handleDownloadTxt = useCallback(() => {
    if (agendaPack.length === 0) return;
    triggerDownload(
      formatAgendaText(),
      `work-would-you-rather-${agendaPack.length}.txt`,
      'text/plain;charset=utf-8'
    );
  }, [agendaPack.length, formatAgendaText, triggerDownload]);

  const handleDownloadCsv = useCallback(() => {
    if (agendaPack.length === 0) return;
    const header = ['Index', 'Category', 'Option A', 'Option B'].map(escapeCsvCell).join(',');
    const rows = agendaPack.map((q, idx) =>
      [String(idx + 1), getCategoryLabel(q.category), q.optionA, q.optionB]
        .map(escapeCsvCell)
        .join(',')
    );
    const csv = `\uFEFF${[header, ...rows].join('\r\n')}`;
    triggerDownload(
      csv,
      `work-would-you-rather-${agendaPack.length}.csv`,
      'text/csv;charset=utf-8'
    );
  }, [agendaPack, getCategoryLabel, triggerDownload]);

  // Keyboard shortcuts while in Fullscreen Presentation Mode
  useEffect(() => {
    if (!presentationMode) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPresentationMode(false);
      } else if (event.key === 'ArrowRight' || event.key === ' ') {
        event.preventDefault();
        handleNextQuestion();
      } else if (pollEnabled && (event.key === 'a' || event.key === 'A')) {
        setVotesA((v) => v + 1);
      } else if (pollEnabled && (event.key === 'b' || event.key === 'B')) {
        setVotesB((v) => v + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [presentationMode, handleNextQuestion, pollEnabled]);

  const timerProgress =
    timerMinutes > 0 ? Math.max(0, Math.min(100, (secondsLeft / (timerMinutes * 60)) * 100)) : 0;

  return (
    <div className="space-y-5 min-w-0">
      {/* 1. Category Filter Pills (All + 5 Workplace Scenarios) */}
      <div className="card p-4 sm:p-5 bg-white min-w-0 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <span dir="auto" className="text-sm font-semibold text-neutral-800 break-words">
            {t('categoryLabel')}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            <span dir="auto">{t('sfwBadge')}</span>
          </span>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label={t('categoryLabel')}>
          {(['all', ...WORK_CATEGORIES] as CategoryFilter[]).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                aria-pressed={active}
                className={`inline-flex max-w-full items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors break-words ${
                  active
                    ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                    : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-primary-300 hover:bg-primary-50/60'
                }`}
              >
                <span dir="auto">{getCategoryLabel(cat)}</span>
                <span
                  dir="ltr"
                  className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-neutral-200/80 text-neutral-600'
                  }`}
                >
                  {categoryCounts[cat]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Main Interactive Prompt Card & Live Poll */}
      <div
        aria-live="polite"
        className="card p-4 sm:p-6 bg-white min-w-0 space-y-5 border border-neutral-200"
      >
        {/* Top meta bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="inline-flex items-center rounded-md bg-primary-50 border border-primary-200 px-2.5 py-1 text-xs font-semibold text-primary-700">
              <span dir="auto">{getCategoryLabel(currentQuestion.category)}</span>
            </span>
            <span
              dir="ltr"
              className="text-xs font-medium text-neutral-500 tabular-nums"
              title={t('queueProgressLabel')}
            >
              {queueIndex + 1} / {queue.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyCurrent}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
            >
              <span dir="auto">{copiedSingle ? t('copied') : t('copyPrompt')}</span>
            </button>
            <button
              type="button"
              onClick={() => setPresentationMode(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-primary-200 bg-primary-50 px-2.5 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-100 transition-colors"
            >
              <span aria-hidden="true" className="inline-flex items-center">
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
                </svg>
              </span>
              <span dir="auto">{t('presentModeBtn')}</span>
            </button>
          </div>
        </div>

        {justResetNotice && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            <span dir="auto">
              {cycleResets > 0 ? t('queueResetNotice') : t('queueShuffledNotice')}
            </span>
          </div>
        )}

        {/* Prompt Lead */}
        <p
          dir="auto"
          className="text-center text-sm sm:text-base font-semibold uppercase tracking-wide text-primary-600"
        >
          {t('wouldYouRatherLead')}
        </p>

        {/* Option A vs Option B Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 min-w-0">
          {/* Option A */}
          <div className="flex flex-col justify-between rounded-2xl border-2 border-primary-200 bg-primary-50/40 p-4 sm:p-5 min-w-0 space-y-4">
            <div className="space-y-2 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-600 text-xs font-bold text-white">
                  A
                </span>
                {pollEnabled && (
                  <span
                    dir="ltr"
                    className="text-sm font-bold text-primary-700 tabular-nums"
                  >
                    {percentA}% ({votesA})
                  </span>
                )}
              </div>
              <p
                dir="auto"
                className="text-base sm:text-lg font-semibold leading-snug text-neutral-900 break-words"
              >
                {currentQuestion.optionA}
              </p>
            </div>

            {pollEnabled && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setVotesA((v) => v + 1)}
                  className="flex-1 min-w-[110px] rounded-xl bg-primary-600 px-3 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-primary-700 transition-colors"
                >
                  <span dir="auto">{t('voteA')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVotesA((v) => Math.max(0, v - 1))}
                  disabled={votesA === 0}
                  aria-label={t('undoVoteA')}
                  className="rounded-xl border border-primary-200 bg-white px-2.5 py-2 text-xs font-semibold text-primary-700 hover:bg-primary-50 disabled:opacity-40"
                >
                  <span dir="ltr">-1</span>
                </button>
              </div>
            )}
          </div>

          {/* Option B */}
          <div className="flex flex-col justify-between rounded-2xl border-2 border-indigo-200 bg-indigo-50/40 p-4 sm:p-5 min-w-0 space-y-4">
            <div className="space-y-2 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                  B
                </span>
                {pollEnabled && (
                  <span
                    dir="ltr"
                    className="text-sm font-bold text-indigo-700 tabular-nums"
                  >
                    {percentB}% ({votesB})
                  </span>
                )}
              </div>
              <p
                dir="auto"
                className="text-base sm:text-lg font-semibold leading-snug text-neutral-900 break-words"
              >
                {currentQuestion.optionB}
              </p>
            </div>

            {pollEnabled && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setVotesB((v) => v + 1)}
                  className="flex-1 min-w-[110px] rounded-xl bg-indigo-600 px-3 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
                >
                  <span dir="auto">{t('voteB')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVotesB((v) => Math.max(0, v - 1))}
                  disabled={votesB === 0}
                  aria-label={t('undoVoteB')}
                  className="rounded-xl border border-indigo-200 bg-white px-2.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 disabled:opacity-40"
                >
                  <span dir="ltr">-1</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Live Poll Ratio Bar */}
        {pollEnabled && (
          <div className="space-y-2 rounded-xl border border-neutral-200 bg-neutral-50 p-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-neutral-600">
              <span dir="auto">
                {t('pollSummary', { total: totalVotes })}
              </span>
              <button
                type="button"
                onClick={handleResetVotes}
                disabled={totalVotes === 0}
                className="text-xs font-medium text-neutral-500 hover:text-neutral-800 disabled:opacity-40 underline"
              >
                <span dir="auto">{t('resetVotes')}</span>
              </button>
            </div>
            <div
              dir="ltr"
              className="flex h-3 w-full overflow-hidden rounded-full bg-neutral-200"
              role="img"
              aria-label={`A ${percentA}%, B ${percentB}%`}
            >
              {totalVotes > 0 ? (
                <>
                  <div
                    className="bg-primary-600 transition-all duration-300"
                    style={{ width: `${percentA}%` }}
                  />
                  <div
                    className="bg-indigo-600 transition-all duration-300"
                    style={{ width: `${percentB}%` }}
                  />
                </>
              ) : (
                <div className="w-full bg-neutral-200" />
              )}
            </div>
            <div dir="ltr" className="flex items-center justify-between text-xs font-semibold tabular-nums">
              <span className="text-primary-700">A: {percentA}%</span>
              <span className="text-indigo-700">B: {percentB}%</span>
            </div>
          </div>
        )}

        {/* Primary Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleNextQuestion}
            className="btn-primary px-5 py-2.5 text-sm sm:text-base font-semibold"
          >
            <span dir="auto">{t('nextQuestionBtn')}</span>
          </button>
          <button
            type="button"
            onClick={handleReshuffleQueue}
            className="rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
          >
            <span dir="auto">{t('reshuffleBtn')}</span>
          </button>
        </div>
      </div>

      {/* 3. Facilitator Toolkit Toggles (Poll Counter, Random Speaker, 1-5 Min Timer) */}
      <div className="card p-4 sm:p-5 bg-white min-w-0 space-y-4">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span dir="auto" className="text-sm font-semibold text-neutral-800 me-1">
            {t('facilitatorToolsLabel')}
          </span>
          <button
            type="button"
            onClick={() => setPollEnabled((v) => !v)}
            aria-pressed={pollEnabled}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              pollEnabled
                ? 'border-primary-600 bg-primary-50 text-primary-700'
                : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
            }`}
          >
            <span dir="auto">{t('togglePollBtn')}</span>
          </button>
          <button
            type="button"
            onClick={() => setSpotlightOpen((v) => !v)}
            aria-pressed={spotlightOpen}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              spotlightOpen
                ? 'border-primary-600 bg-primary-50 text-primary-700'
                : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
            }`}
          >
            <span dir="auto">{t('toggleSpeakerBtn')}</span>
          </button>
          <button
            type="button"
            onClick={() => setTimerOpen((v) => !v)}
            aria-pressed={timerOpen}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              timerOpen
                ? 'border-primary-600 bg-primary-50 text-primary-700'
                : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
            }`}
          >
            <span dir="auto">{t('toggleTimerBtn')}</span>
          </button>
        </div>

        {(spotlightOpen || timerOpen) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-neutral-100 min-w-0">
            {/* Random Speaker Spotlight */}
            {spotlightOpen && (
              <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 space-y-3 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 dir="auto" className="text-sm font-semibold text-neutral-900">
                    {t('speakerTitle')}
                  </h3>
                  <span dir="ltr" className="text-xs text-neutral-500 tabular-nums">
                    {remainingSpeakers.length} / {rosterNames.length}
                  </span>
                </div>

                <label htmlFor="wyr-work-roster" className="sr-only">
                  {t('rosterLabel')}
                </label>
                <textarea
                  id="wyr-work-roster"
                  rows={4}
                  value={rosterText}
                  onChange={(e) => setRosterText(e.target.value)}
                  placeholder={t('rosterPlaceholder')}
                  dir="auto"
                  className="w-full rounded-lg border border-neutral-300 bg-white p-2.5 text-sm text-neutral-800 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
                />

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePickSpeaker}
                    disabled={rosterNames.length === 0}
                    className="rounded-lg bg-primary-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-primary-700 disabled:opacity-40"
                  >
                    <span dir="auto">{t('pickSpeakerBtn')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetSpeakers}
                    className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
                  >
                    <span dir="auto">{t('resetSpeakersBtn')}</span>
                  </button>
                </div>

                <div
                  aria-live="polite"
                  className="rounded-lg border border-primary-200 bg-white px-3 py-2.5 text-sm min-w-0"
                >
                  {pickedSpeaker ? (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span dir="auto" className="text-xs font-medium text-neutral-500">
                        {t('selectedSpeakerLabel')}
                      </span>
                      <span dir="auto" className="text-base font-bold text-primary-700 break-words">
                        {pickedSpeaker}
                      </span>
                    </div>
                  ) : (
                    <span dir="auto" className="text-xs text-neutral-500">
                      {t('speakerEmptyHint')}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* 1-5 Minute Icebreaker Countdown */}
            {timerOpen && (
              <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 space-y-3 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 dir="auto" className="text-sm font-semibold text-neutral-900">
                    {t('timerTitle')}
                  </h3>
                  <div className="flex flex-wrap gap-1">
                    {TIMER_PRESETS.map((mins) => (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => handleSelectTimerMinutes(mins)}
                        className={`rounded-md border px-2 py-0.5 text-xs font-semibold tabular-nums ${
                          timerMinutes === mins
                            ? 'border-primary-600 bg-primary-600 text-white'
                            : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
                        }`}
                      >
                        <span dir="ltr">{mins}m</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  aria-live="polite"
                  className="rounded-xl border border-neutral-200 bg-white p-4 text-center space-y-2"
                >
                  <div
                    dir="ltr"
                    className={`text-3xl sm:text-4xl font-bold tabular-nums ${
                      secondsLeft === 0 ? 'text-rose-600' : 'text-neutral-900'
                    }`}
                  >
                    {formatClock(secondsLeft)}
                  </div>
                  <div dir="ltr" className="h-2 w-full overflow-hidden rounded-full bg-neutral-200">
                    <div
                      className={`h-full transition-all duration-500 ${
                        secondsLeft <= 15 ? 'bg-rose-500' : 'bg-primary-600'
                      }`}
                      style={{ width: `${timerProgress}%` }}
                    />
                  </div>
                  {secondsLeft === 0 && (
                    <p dir="auto" className="text-xs font-semibold text-rose-600">
                      {t('timerDoneNotice')}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleTimer}
                    className="rounded-lg bg-primary-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-primary-700"
                  >
                    <span dir="auto">
                      {timerRunning ? t('timerPauseBtn') : t('timerStartBtn')}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetTimer}
                    className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
                  >
                    <span dir="auto">{t('timerResetBtn')}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 4. Batch Export Meeting Agenda Pack (5 or 10 Questions: Copy / TXT / CSV) */}
      <div className="card p-4 sm:p-5 bg-white min-w-0 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="min-w-0">
            <h3 dir="auto" className="text-sm sm:text-base font-semibold text-neutral-900 break-words">
              {t('agendaTitle')}
            </h3>
            <p dir="auto" className="text-xs text-neutral-600 break-words">
              {t('agendaSubtitle')}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleGenerateAgenda(5)}
              className="rounded-lg border border-primary-300 bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-100"
            >
              <span dir="auto">{t('generatePack5Btn')}</span>
            </button>
            <button
              type="button"
              onClick={() => handleGenerateAgenda(10)}
              className="rounded-lg border border-primary-300 bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-100"
            >
              <span dir="auto">{t('generatePack10Btn')}</span>
            </button>
          </div>
        </div>

        {agendaPack.length > 0 && (
          <div className="space-y-3 min-w-0">
            <ol className="space-y-2 rounded-xl border border-neutral-200 bg-neutral-50 p-3 sm:p-4 text-xs sm:text-sm text-neutral-800">
              {agendaPack.map((q, idx) => (
                <li key={q.id} className="flex items-start gap-2 min-w-0">
                  <span dir="ltr" className="shrink-0 font-bold text-primary-700 tabular-nums">
                    {idx + 1}.
                  </span>
                  <span dir="auto" className="break-words min-w-0">
                    <span className="font-semibold">{q.optionA}</span>
                    <span className="mx-1.5 text-neutral-400">vs.</span>
                    <span className="font-semibold">{q.optionB}</span>
                  </span>
                </li>
              ))}
            </ol>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyAgenda}
                className="rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800"
              >
                <span dir="auto">{copiedAgenda ? t('copied') : t('copyAgendaBtn')}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadTxt}
                className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
              >
                <span dir="auto">{t('exportTxtBtn')}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
              >
                <span dir="auto">{t('exportCsvBtn')}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 5. Fullscreen Presentation Mode Overlay (Zoom / Teams / Slack Ready) */}
      {presentationMode && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('presentModeBtn')}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-neutral-950 text-white p-4 sm:p-8 overflow-y-auto"
        >
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-primary-500/20 border border-primary-400/40 px-3 py-1 text-xs sm:text-sm font-semibold text-primary-200">
                <span dir="auto">{getCategoryLabel(currentQuestion.category)}</span>
              </span>
              <span dir="ltr" className="text-xs sm:text-sm text-neutral-400 tabular-nums">
                {queueIndex + 1} / {queue.length}
              </span>
              {timerOpen && (
                <span
                  dir="ltr"
                  className="rounded-full bg-neutral-800 px-3 py-1 text-xs sm:text-sm font-bold text-amber-300 tabular-nums"
                >
                  {formatClock(secondsLeft)}
                </span>
              )}
              {pickedSpeaker && (
                <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-1 text-xs sm:text-sm font-semibold text-emerald-200">
                  <span dir="auto">
                    {t('selectedSpeakerLabel')}: {pickedSpeaker}
                  </span>
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setPresentationMode(false)}
              className="rounded-lg border border-neutral-700 bg-neutral-900 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-neutral-800"
            >
              <span dir="auto">{t('exitPresentBtn')}</span>
            </button>
          </div>

          {/* Center Large Typography Prompt */}
          <div className="my-auto py-6 max-w-5xl w-full mx-auto space-y-6">
            <p
              dir="auto"
              className="text-center text-sm sm:text-lg font-semibold uppercase tracking-widest text-primary-300"
            >
              {t('wouldYouRatherLead')}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              <button
                type="button"
                onClick={() => pollEnabled && setVotesA((v) => v + 1)}
                className="text-start rounded-3xl border-2 border-primary-400/50 bg-primary-950/60 p-6 sm:p-8 hover:border-primary-300 transition-colors space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary-500 text-lg font-bold text-white">
                    A
                  </span>
                  {pollEnabled && (
                    <span dir="ltr" className="text-xl sm:text-2xl font-bold text-primary-200 tabular-nums">
                      {percentA}% ({votesA})
                    </span>
                  )}
                </div>
                <p
                  dir="auto"
                  className="text-xl sm:text-3xl font-bold leading-snug text-white break-words"
                >
                  {currentQuestion.optionA}
                </p>
              </button>

              <button
                type="button"
                onClick={() => pollEnabled && setVotesB((v) => v + 1)}
                className="text-start rounded-3xl border-2 border-indigo-400/50 bg-indigo-950/60 p-6 sm:p-8 hover:border-indigo-300 transition-colors space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-indigo-500 text-lg font-bold text-white">
                    B
                  </span>
                  {pollEnabled && (
                    <span dir="ltr" className="text-xl sm:text-2xl font-bold text-indigo-200 tabular-nums">
                      {percentB}% ({votesB})
                    </span>
                  )}
                </div>
                <p
                  dir="auto"
                  className="text-xl sm:text-3xl font-bold leading-snug text-white break-words"
                >
                  {currentQuestion.optionB}
                </p>
              </button>
            </div>

            {pollEnabled && (
              <div className="space-y-2">
                <div dir="ltr" className="flex h-4 w-full overflow-hidden rounded-full bg-neutral-800">
                  {totalVotes > 0 ? (
                    <>
                      <div
                        className="bg-primary-500 transition-all duration-300"
                        style={{ width: `${percentA}%` }}
                      />
                      <div
                        className="bg-indigo-500 transition-all duration-300"
                        style={{ width: `${percentB}%` }}
                      />
                    </>
                  ) : (
                    <div className="w-full bg-neutral-800" />
                  )}
                </div>
                <p dir="auto" className="text-center text-xs sm:text-sm text-neutral-400">
                  {t('presentShortcutHint')}
                </p>
              </div>
            )}
          </div>

          {/* Bottom Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleNextQuestion}
              className="rounded-xl bg-primary-500 px-6 py-3 text-sm sm:text-base font-bold text-white hover:bg-primary-400"
            >
              <span dir="auto">{t('nextQuestionBtn')}</span>
            </button>
            {rosterNames.length > 0 && (
              <button
                type="button"
                onClick={handlePickSpeaker}
                className="rounded-xl border border-neutral-700 bg-neutral-900 px-5 py-3 text-sm font-semibold text-white hover:bg-neutral-800"
              >
                <span dir="auto">{t('pickSpeakerBtn')}</span>
              </button>
            )}
            {pollEnabled && totalVotes > 0 && (
              <button
                type="button"
                onClick={handleResetVotes}
                className="rounded-xl border border-neutral-700 bg-neutral-900 px-4 py-3 text-sm font-medium text-neutral-300 hover:bg-neutral-800"
              >
                <span dir="auto">{t('resetVotes')}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
