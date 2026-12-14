'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NameListInput } from '../shared/NameListInput';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { copyText, csvCell } from '@/utils/download';
import { parseLines } from '@/utils/random';
import {
  MAX_ENTRANTS,
  MIN_ENTRANTS,
  buildDoubleElimShareUrl,
  buildDoubleElimView,
  buildPresetTeamList,
  createDoubleElimBracket,
  decodeDoubleElimShareToken,
  doubleElimShareHash,
  encodeDoubleElimShareToken,
  getLosersRoundLabel,
  getWinnersRoundLabel,
  toggleMatchWinner,
  type DoubleElimBracket,
  type DoubleElimMatch,
  type MatchScores,
  type Picks,
  type SeedMode,
  type SlotState,
  type StandingBadge,
} from './doubleElimination';

type SectionFilter = 'all' | 'winners' | 'losers' | 'finals';

function TrophyIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      className={className}
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      className="h-3.5 w-3.5 shrink-0"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function DoubleEliminationBracket() {
  const t = useTranslations('tools.doubleEliminationBracket.ui');
  const titleId = useId();

  const [text, setText] = useState(() => t('sampleTeams'));
  const [title, setTitle] = useState('');
  const [seedMode, setSeedMode] = useState<SeedMode>('random');
  const [bracket, setBracket] = useState<DoubleElimBracket | null>(null);
  const [picks, setPicks] = useState<Picks>({});
  const [scores, setScores] = useState<MatchScores>({});
  const [sectionFilter, setSectionFilter] = useState<SectionFilter>('all');
  const [error, setError] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);
  const [sharedLoaded, setSharedLoaded] = useState(false);
  const initializedFromHash = useRef(false);

  const names = useMemo(() => parseLines(text), [text]);

  // 启动时从客户端隐私哈希还原分享的赛事配置
  useEffect(() => {
    if (initializedFromHash.current) return;
    initializedFromHash.current = true;
    const token = doubleElimShareHash.read();
    if (!token) return;
    const decoded = decodeDoubleElimShareToken(token);
    if (!decoded) return;

    doubleElimShareHash.remember(token);
    setText(decoded.players.join('\n'));
    setTitle(decoded.title);
    setSeedMode(decoded.seedMode);
    setSharedLoaded(true);
  }, []);

  const view = useMemo(
    () => (bracket ? buildDoubleElimView(bracket, picks) : null),
    [bracket, picks]
  );

  const hasPicksOrScores =
    Object.keys(picks).length > 0 ||
    Object.values(scores).some((s) => s.top.trim() !== '' || s.bottom.trim() !== '');

  const validateEntrants = (): boolean => {
    if (names.length < MIN_ENTRANTS) {
      setError(t('errorTooFew', { min: MIN_ENTRANTS }));
      return false;
    }
    if (names.length > MAX_ENTRANTS) {
      setError(t('errorTooMany', { max: MAX_ENTRANTS, count: names.length }));
      return false;
    }
    setError(null);
    return true;
  };

  const handleGenerate = () => {
    if (!validateEntrants()) return;
    const created = createDoubleElimBracket(names, seedMode);
    setBracket(created);
    setPicks({});
    setScores({});
    setSectionFilter('all');
    setSharedLoaded(false);
  };

  const handleQuickFill = (count: number) => {
    setText(buildPresetTeamList(count, (idx) => t('presetTeamName', { number: idx })));
    setError(null);
    setSharedLoaded(false);
  };

  const handleSample = () => {
    setText(t('sampleTeams'));
    setError(null);
    setSharedLoaded(false);
  };

  const handleClear = () => {
    setText('');
    setTitle('');
    setBracket(null);
    setPicks({});
    setScores({});
    setError(null);
    setSharedLoaded(false);
    doubleElimShareHash.forget();
  };

  const handleResetResults = () => {
    setPicks({});
    setScores({});
  };

  const handleShare = async () => {
    if (!validateEntrants()) return;
    const token = encodeDoubleElimShareToken({
      players: names,
      title,
      seedMode,
    });
    if (!token) return;
    doubleElimShareHash.remember(token);
    const url = buildDoubleElimShareUrl(token);
    const ok = await copyText(url);
    if (ok) {
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2200);
    }
  };

  const handlePick = (match: DoubleElimMatch, entrantIndex: number) => {
    if (!bracket || !match.isPlayable) return;
    setPicks((current) => toggleMatchWinner(bracket, current, match.id, entrantIndex));
  };

  const handleScoreChange = (
    match: DoubleElimMatch,
    side: 'top' | 'bottom',
    rawValue: string
  ) => {
    if (!bracket || !match.isPlayable) return;
    // 仅允许非负整数比分，最多 3 位
    const cleaned = rawValue.replace(/[^\d]/g, '').slice(0, 3);
    const currentScore = scores[match.id] ?? { top: '', bottom: '' };
    const nextScore = { ...currentScore, [side]: cleaned };

    setScores((prev) => ({ ...prev, [match.id]: nextScore }));

    if (
      nextScore.top !== '' &&
      nextScore.bottom !== '' &&
      match.top.kind === 'entrant' &&
      match.bottom.kind === 'entrant'
    ) {
      const topVal = Number(nextScore.top);
      const bottomVal = Number(nextScore.bottom);
      if (topVal !== bottomVal) {
        const autoWinner = topVal > bottomVal ? match.top.index : match.bottom.index;
        setPicks((prev) => {
          if (prev[match.id] === autoWinner) return prev;
          return toggleMatchWinner(bracket, { ...prev, [match.id]: -1 }, match.id, autoWinner);
        });
      }
    }
  };

  const formatWinnersRoundTitle = (roundIndex: number, roundCount: number): string => {
    const info = getWinnersRoundLabel(roundIndex, roundCount);
    if (info.key === 'wbRound') return t('wbRound', { number: info.number });
    return t(info.key);
  };

  const formatLosersRoundTitle = (roundIndex: number, roundCount: number): string => {
    const info = getLosersRoundLabel(roundIndex, roundCount);
    if (info.key === 'lbRound') return t('lbRound', { number: info.number });
    return t(info.key);
  };

  const formatSlotLabel = (slot: SlotState, includeSeed: boolean): string => {
    if (slot.kind === 'bye') return t('byeLabel');
    if (slot.kind === 'tbd') {
      return slot.sourceCode ? `${t('tbdLabel')} (${slot.sourceCode})` : t('tbdLabel');
    }
    const entrant = bracket!.entrants[slot.index];
    return includeSeed ? `#${entrant.seed} ${entrant.name}` : entrant.name;
  };

  const formatStatusLabel = (status: StandingBadge): string => {
    switch (status) {
      case 'champion':
        return t('statusChampion');
      case 'runnerUp':
        return t('statusRunnerUp');
      case 'third':
        return t('statusThird');
      case 'winners':
        return t('statusWinners');
      case 'losers':
        return t('statusLosers');
      case 'eliminated':
        return t('statusEliminated');
    }
  };

  const statusBadgeClass = (status: StandingBadge): string => {
    switch (status) {
      case 'champion':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'runnerUp':
        return 'bg-primary-100 text-primary-800 border-primary-200';
      case 'third':
        return 'bg-sky-100 text-sky-800 border-sky-200';
      case 'winners':
        return 'bg-primary-50 text-primary-700 border-primary-200';
      case 'losers':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'eliminated':
        return 'bg-neutral-100 text-neutral-500 border-neutral-200';
    }
  };

  const formatMatchLine = (match: DoubleElimMatch): string => {
    const showSeeds = bracket!.seedMode === 'seeded';
    const topTxt = formatSlotLabel(match.top, showSeeds);
    const bottomTxt = formatSlotLabel(match.bottom, showSeeds);
    const sc = scores[match.id];
    const scorePart =
      sc && sc.top !== '' && sc.bottom !== '' ? ` (${sc.top}-${sc.bottom})` : '';
    if (match.isNotNeeded) {
      return `[${match.code}] ${t('resetNotNeeded')}`;
    }
    const winnerPart =
      match.winner !== null
        ? ` -> ${t('winnerLabel')}: ${bracket!.entrants[match.winner].name}`
        : '';
    return `[${match.code}] ${topTxt} ${t('vsLabel')} ${bottomTxt}${scorePart}${winnerPart}`;
  };

  const getText = (): string => {
    if (!bracket || !view) return '';
    const lines: string[] = [];
    if (title.trim()) lines.push(title.trim());
    lines.push(
      t('summaryLine', {
        teams: bracket.entrants.length,
        completed: view.completedCount,
        total: view.playableCount,
        byes: view.byeCount,
      }),
      ''
    );

    lines.push(`=== ${t('winnersSectionTitle')} ===`);
    view.winnersRounds.forEach((matches, rIdx) => {
      lines.push(`-- ${formatWinnersRoundTitle(rIdx, bracket.winnersRoundCount)} --`);
      matches.forEach((m) => lines.push(formatMatchLine(m)));
    });

    lines.push('', `=== ${t('losersSectionTitle')} ===`);
    view.losersRounds.forEach((matches, rIdx) => {
      lines.push(`-- ${formatLosersRoundTitle(rIdx, bracket.losersRoundCount)} --`);
      matches.forEach((m) => lines.push(formatMatchLine(m)));
    });

    lines.push('', `=== ${t('finalsSectionTitle')} ===`);
    lines.push(formatMatchLine(view.grandFinal1));
    lines.push(formatMatchLine(view.grandFinal2));

    lines.push(
      '',
      `${t('championLabel')}: ${
        view.champion !== null ? bracket.entrants[view.champion].name : t('tbdLabel')
      }`
    );

    return lines.join('\n');
  };

  const getCsv = (): string => {
    if (!bracket || !view) return '';
    const header = [
      t('csvBracket'),
      t('csvRound'),
      t('csvMatch'),
      t('csvTeamA'),
      t('csvScoreA'),
      t('csvTeamB'),
      t('csvScoreB'),
      t('csvWinner'),
    ]
      .map(csvCell)
      .join(',');

    const rows: string[] = [header];
    const pushMatch = (sectionName: string, roundName: string, m: DoubleElimMatch) => {
      const sc = scores[m.id];
      const topName = formatSlotLabel(m.top, false);
      const bottomName = formatSlotLabel(m.bottom, false);
      const winnerName = m.isNotNeeded
        ? t('resetNotNeeded')
        : m.winner !== null
          ? bracket.entrants[m.winner].name
          : t('pendingLabel');
      rows.push(
        [
          sectionName,
          roundName,
          m.code,
          topName,
          sc?.top ?? '',
          bottomName,
          sc?.bottom ?? '',
          winnerName,
        ]
          .map(csvCell)
          .join(',')
      );
    };

    view.winnersRounds.forEach((matches, rIdx) => {
      const rName = formatWinnersRoundTitle(rIdx, bracket.winnersRoundCount);
      matches.forEach((m) => pushMatch(t('winnersSectionTitle'), rName, m));
    });
    view.losersRounds.forEach((matches, rIdx) => {
      const rName = formatLosersRoundTitle(rIdx, bracket.losersRoundCount);
      matches.forEach((m) => pushMatch(t('losersSectionTitle'), rName, m));
    });
    pushMatch(t('finalsSectionTitle'), t('grandFinal1Title'), view.grandFinal1);
    pushMatch(t('finalsSectionTitle'), t('grandFinal2Title'), view.grandFinal2);

    return rows.join('\n');
  };

  const renderSlotRow = (
    match: DoubleElimMatch,
    slot: SlotState,
    side: 'top' | 'bottom'
  ) => {
    const isTop = side === 'top';
    const borderClass = isTop ? '' : 'border-t border-neutral-200';
    const sc = scores[match.id]?.[side] ?? '';

    if (slot.kind === 'bye') {
      return (
        <div
          className={`flex h-9 items-center justify-between gap-2 px-2.5 text-xs italic text-neutral-400 bg-neutral-50/60 ${borderClass}`}
        >
          <span dir="auto">{t('byeLabel')}</span>
        </div>
      );
    }

    if (slot.kind === 'tbd') {
      return (
        <div
          className={`flex h-9 items-center justify-between gap-2 px-2.5 text-xs text-neutral-400 ${borderClass}`}
        >
          <span dir="auto" className="italic truncate">
            {t('tbdLabel')}
          </span>
          {slot.sourceCode && (
            <span
              dir="ltr"
              className="shrink-0 rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] font-mono text-neutral-500"
            >
              {slot.sourceCode}
            </span>
          )}
        </div>
      );
    }

    const entrant = bracket!.entrants[slot.index];
    const isWinner = match.winner === slot.index;
    const isLoser = match.winner !== null && !isWinner && !match.isBye;
    const showSeed = bracket!.seedMode === 'seeded';

    if (!match.isPlayable) {
      return (
        <div
          className={`flex h-9 items-center gap-1.5 px-2.5 text-sm ${borderClass} ${
            match.isBye ? 'font-medium text-neutral-800 bg-primary-50/30' : 'text-neutral-700'
          }`}
          title={entrant.name}
        >
          {showSeed && (
            <span
              dir="ltr"
              className="w-5 shrink-0 text-[11px] font-semibold tabular-nums text-neutral-400"
            >
              #{entrant.seed}
            </span>
          )}
          <span dir="auto" className="min-w-0 flex-1 truncate">
            {entrant.name}
          </span>
          {match.isBye && (
            <span className="shrink-0 rounded bg-primary-100 px-1.5 py-0.5 text-[10px] font-semibold text-primary-700">
              {t('autoAdvanceBadge')}
            </span>
          )}
        </div>
      );
    }

    const accentWinnerBg =
      match.section === 'losers'
        ? 'bg-amber-50 text-amber-900 font-semibold'
        : 'bg-primary-50 text-primary-800 font-semibold';

    return (
      <div
        className={`flex h-9 items-center gap-1 ${borderClass} ${
          isWinner ? accentWinnerBg : isLoser ? 'bg-white text-neutral-400' : 'bg-white'
        }`}
      >
        <button
          type="button"
          onClick={() => handlePick(match, slot.index)}
          aria-pressed={isWinner}
          aria-label={t('advanceAria', { name: entrant.name })}
          title={entrant.name}
          className={`flex h-full min-w-0 flex-1 items-center gap-1.5 ps-2.5 pe-1 text-start text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500 ${
            isWinner
              ? ''
              : isLoser
                ? 'hover:bg-neutral-50'
                : 'text-neutral-900 hover:bg-primary-50/60'
          }`}
        >
          {showSeed && (
            <span
              dir="ltr"
              className="w-5 shrink-0 text-[11px] font-semibold tabular-nums text-neutral-400"
            >
              #{entrant.seed}
            </span>
          )}
          <span
            dir="auto"
            className={`min-w-0 flex-1 truncate ${isLoser ? 'line-through' : ''}`}
          >
            {entrant.name}
          </span>
          {isWinner && <CheckIcon />}
        </button>
        <input
          type="text"
          inputMode="numeric"
          dir="ltr"
          value={sc}
          onChange={(e) => handleScoreChange(match, side, e.target.value)}
          aria-label={t('scoreAria', { name: entrant.name })}
          placeholder="–"
          className="me-1.5 h-6 w-9 shrink-0 rounded border border-neutral-200 bg-neutral-50 px-1 text-center text-xs font-mono tabular-nums text-neutral-800 placeholder:text-neutral-300 focus:border-primary-400 focus:bg-white focus:outline-none"
        />
      </div>
    );
  };

  const renderMatchCard = (match: DoubleElimMatch) => {
    const borderColor = match.isNotNeeded
      ? 'border-dashed border-neutral-300 bg-neutral-50/70'
      : match.isBye
        ? 'border-dashed border-neutral-300 bg-white'
        : match.section === 'losers'
          ? 'border-amber-200/90 bg-white shadow-sm'
          : match.section === 'finals'
            ? 'border-primary-300 bg-white shadow-sm'
            : 'border-neutral-300 bg-white shadow-sm';

    const headerBg =
      match.section === 'losers'
        ? 'bg-amber-50/80 text-amber-800 border-amber-100'
        : match.section === 'finals'
          ? 'bg-primary-50 text-primary-800 border-primary-100'
          : 'bg-neutral-50 text-neutral-600 border-neutral-200/80';

    return (
      <div className={`w-full overflow-hidden rounded-lg border ${borderColor}`}>
        <div
          className={`flex items-center justify-between gap-2 border-b px-2.5 py-1 text-[11px] font-semibold ${headerBg}`}
        >
          <span dir="ltr" className="font-mono">
            {match.code}
          </span>
          {match.isNotNeeded ? (
            <span dir="auto" className="truncate font-normal text-neutral-500">
              {t('resetNotNeededShort')}
            </span>
          ) : match.isBye ? (
            <span dir="auto" className="font-normal text-neutral-500">
              {t('byeLabel')}
            </span>
          ) : match.winner !== null ? (
            <span dir="auto" className="text-emerald-700">
              {t('decidedBadge')}
            </span>
          ) : null}
        </div>
        {match.isNotNeeded ? (
          <div className="px-3 py-4 text-center text-xs text-neutral-500" dir="auto">
            {t('resetNotNeeded')}
          </div>
        ) : (
          <>
            {renderSlotRow(match, match.top, 'top')}
            {renderSlotRow(match, match.bottom, 'bottom')}
          </>
        )}
      </div>
    );
  };

  const championName =
    bracket && view && view.champion !== null ? bracket.entrants[view.champion].name : null;
  const runnerUpName =
    bracket && view && view.runnerUp !== null ? bracket.entrants[view.runnerUp].name : null;
  const thirdPlaceName =
    bracket && view && view.thirdPlace !== null ? bracket.entrants[view.thirdPlace].name : null;

  return (
    <div className="space-y-6 min-w-0">
      {/* 1. 配置与名单录入卡片 */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
        <div className="grid gap-6 md:grid-cols-2 min-w-0">
          <div className="space-y-3 min-w-0">
            <NameListInput
              label={t('teamsLabel')}
              value={text}
              onChange={(val) => {
                setText(val);
                if (error) setError(null);
              }}
              placeholder={t('teamsPlaceholder')}
              countLabel={t('teamCount', { count: names.length })}
              minHeightClass="min-h-[210px]"
            />

            <div className="flex flex-wrap items-center gap-2">
              <span dir="auto" className="text-xs font-medium text-neutral-500">
                {t('quickFillLabel')}
              </span>
              {[4, 8, 16].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleQuickFill(preset)}
                  className="rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-700 hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700 transition-colors"
                >
                  {t('presetCountButton', { count: preset })}
                </button>
              ))}
              <button
                type="button"
                onClick={handleSample}
                className="rounded-md border border-primary-200 bg-primary-50/70 px-2.5 py-1 text-xs font-medium text-primary-700 hover:bg-primary-100/70 transition-colors"
              >
                {t('sampleButton')}
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-600 hover:border-red-200 hover:text-red-600 transition-colors"
              >
                {t('clearButton')}
              </button>
            </div>
          </div>

          <div className="space-y-5 min-w-0">
            {sharedLoaded && (
              <div
                role="status"
                dir="auto"
                className="rounded-lg border border-primary-200 bg-primary-50 px-3 py-2 text-xs sm:text-sm text-primary-800 break-words"
              >
                {t('sharedLoadedBanner')}
              </div>
            )}

            <div className="space-y-2 min-w-0">
              <label htmlFor={titleId} className="block text-sm font-medium text-neutral-700">
                {t('titleLabel')}
              </label>
              <input
                id={titleId}
                type="text"
                dir="auto"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t('titlePlaceholder')}
                maxLength={80}
                className="input-field"
              />
            </div>

            <div className="space-y-2 min-w-0">
              <OptionToggle<SeedMode>
                label={t('seedingLabel')}
                value={seedMode}
                onChange={setSeedMode}
                options={[
                  { value: 'random', label: t('seedRandom') },
                  { value: 'seeded', label: t('seedOrdered') },
                ]}
              />
              <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
                {seedMode === 'random' ? t('seedRandomHint') : t('seedOrderedHint')}
              </p>
            </div>

            {error && (
              <p
                role="alert"
                dir="auto"
                className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 break-words"
              >
                {error}
              </p>
            )}

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleGenerate}
                className="btn btn-primary flex-1 min-w-[160px]"
              >
                {bracket ? t('redrawButton') : t('generateButton')}
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="btn btn-secondary text-sm px-3.5"
              >
                {shareCopied ? t('shareCopied') : t('shareButton')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. 对阵交互与状态看板 */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0" aria-live="polite">
        <div className="flex flex-wrap items-start justify-between gap-3 min-w-0">
          <div className="space-y-1.5 min-w-0">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {bracket && title.trim() ? title.trim() : t('resultsHeading')}
            </h2>
            {bracket && view && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center rounded-full bg-primary-50 px-2.5 py-0.5 font-medium text-primary-700">
                  {t('progressPill', {
                    completed: view.completedCount,
                    total: view.playableCount,
                  })}
                </span>
                {view.byeCount > 0 && (
                  <span className="inline-flex items-center rounded-full bg-neutral-100 px-2.5 py-0.5 font-medium text-neutral-700">
                    {t('byesPill', { count: view.byeCount })}
                  </span>
                )}
                {view.bracketResetTriggered && (
                  <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 font-semibold text-amber-900">
                    {t('resetTriggeredPill')}
                  </span>
                )}
              </div>
            )}
          </div>

          {bracket && view && (
            <div className="flex flex-wrap gap-2">
              <ResultToolbar
                getText={getText}
                getCsv={getCsv}
                fileName="double_elimination_bracket"
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
              <button
                type="button"
                onClick={handleResetResults}
                disabled={!hasPicksOrScores}
                className="btn btn-secondary text-sm py-2 px-3.5 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {t('resetResultsButton')}
              </button>
            </div>
          )}
        </div>

        {!bracket || !view ? (
          <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50/80 px-4 py-12 text-center space-y-2">
            <p dir="auto" className="text-sm sm:text-base font-medium text-neutral-700">
              {t('emptyTitle')}
            </p>
            <p dir="auto" className="text-xs sm:text-sm text-neutral-500 max-w-lg mx-auto">
              {t('emptyHint')}
            </p>
          </div>
        ) : (
          <div className="space-y-6 min-w-0">
            {/* 冠亚季军领奖台横幅 */}
            {championName && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex flex-wrap items-center justify-between gap-3 min-w-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                    <TrophyIcon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p dir="auto" className="text-sm sm:text-base font-bold text-emerald-950 break-words">
                      {t('championBanner', { name: championName })}
                    </p>
                    <p dir="auto" className="text-xs sm:text-sm text-emerald-800 break-words">
                      {runnerUpName ? t('runnerUpMeta', { name: runnerUpName }) : ''}
                      {runnerUpName && thirdPlaceName ? ' · ' : ''}
                      {thirdPlaceName ? t('thirdPlaceMeta', { name: thirdPlaceName }) : ''}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 败者组冠军触发重置加赛提示 */}
            {view.bracketResetTriggered && !championName && (
              <div
                role="status"
                dir="auto"
                className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900 break-words"
              >
                {t('resetBanner')}
              </div>
            )}

            {/* 视图过滤切换（桌面和窄屏均易定位） */}
            <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
              <div className="inline-flex max-w-full flex-wrap gap-1 rounded-lg border border-neutral-200 bg-neutral-50 p-1">
                {(
                  [
                    ['all', t('tabAll')],
                    ['winners', t('tabWinners')],
                    ['losers', t('tabLosers')],
                    ['finals', t('tabFinals')],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={sectionFilter === key}
                    onClick={() => setSectionFilter(key)}
                    className={`rounded-md px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                      sectionFilter === key
                        ? 'bg-white text-primary-700 shadow-sm'
                        : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <p dir="auto" className="text-xs text-neutral-500 break-words">
                {t('interactionHint')}
              </p>
            </div>

            {/* A. 胜者组（Winners Bracket） */}
            {(sectionFilter === 'all' || sectionFilter === 'winners') && (
              <section
                aria-label={t('winnersSectionTitle')}
                className="rounded-xl border border-primary-100 bg-neutral-50/70 p-3 sm:p-4 space-y-3 min-w-0"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-primary-600" />
                    <h3 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                      {t('winnersSectionTitle')}
                    </h3>
                  </div>
                  <span dir="auto" className="text-xs text-neutral-500">
                    {t('winnersSectionHint')}
                  </span>
                </div>

                <div className="overflow-x-auto pb-2">
                  <div className="flex w-max gap-5 items-stretch">
                    {view.winnersRounds.map((matches, rIdx) => (
                      <div
                        key={`wb-r-${rIdx}`}
                        className="flex w-56 shrink-0 flex-col"
                      >
                        <h4
                          dir="auto"
                          className="mb-3 truncate text-center text-xs font-semibold uppercase tracking-wide text-primary-700"
                        >
                          {formatWinnersRoundTitle(rIdx, bracket.winnersRoundCount)}
                        </h4>
                        <div className="flex flex-1 flex-col justify-around gap-3">
                          {matches.map((match) => (
                            <div key={match.id} className="relative flex items-center">
                              {rIdx > 0 && (
                                <span
                                  aria-hidden="true"
                                  className="absolute -start-2.5 top-1/2 w-2.5 border-t-2 border-neutral-300"
                                />
                              )}
                              {renderMatchCard(match)}
                              {rIdx < view.winnersRounds.length - 1 && (
                                <span
                                  aria-hidden="true"
                                  className="absolute -end-2.5 top-1/2 w-2.5 border-t-2 border-neutral-300"
                                />
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* B. 败者组（Losers Bracket） */}
            {(sectionFilter === 'all' || sectionFilter === 'losers') && (
              <section
                aria-label={t('losersSectionTitle')}
                className="rounded-xl border border-amber-200/80 bg-amber-50/30 p-3 sm:p-4 space-y-3 min-w-0"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-500" />
                    <h3 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                      {t('losersSectionTitle')}
                    </h3>
                  </div>
                  <span dir="auto" className="text-xs text-neutral-500">
                    {t('losersSectionHint')}
                  </span>
                </div>

                <div className="overflow-x-auto pb-2">
                  <div className="flex w-max gap-5 items-stretch">
                    {view.losersRounds.map((matches, rIdx) => (
                      <div
                        key={`lb-r-${rIdx}`}
                        className="flex w-56 shrink-0 flex-col"
                      >
                        <h4
                          dir="auto"
                          className="mb-3 truncate text-center text-xs font-semibold uppercase tracking-wide text-amber-800"
                        >
                          {formatLosersRoundTitle(rIdx, bracket.losersRoundCount)}
                        </h4>
                        <div className="flex flex-1 flex-col justify-around gap-3">
                          {matches.map((match) => (
                            <div key={match.id} className="relative flex items-center">
                              {rIdx > 0 && (
                                <span
                                  aria-hidden="true"
                                  className="absolute -start-2.5 top-1/2 w-2.5 border-t-2 border-amber-300"
                                />
                              )}
                              {renderMatchCard(match)}
                              {rIdx < view.losersRounds.length - 1 && (
                                <span
                                  aria-hidden="true"
                                  className="absolute -end-2.5 top-1/2 w-2.5 border-t-2 border-amber-300"
                                />
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* C. 总决赛与败者组冠军重置加赛（Grand Finals & Bracket Reset） */}
            {(sectionFilter === 'all' || sectionFilter === 'finals') && (
              <section
                aria-label={t('finalsSectionTitle')}
                className="rounded-xl border border-primary-200 bg-primary-50/35 p-3 sm:p-4 space-y-3 min-w-0"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <TrophyIcon className="h-4 w-4 shrink-0 text-primary-600" />
                    <h3 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                      {t('finalsSectionTitle')}
                    </h3>
                  </div>
                  <span dir="auto" className="text-xs text-neutral-600">
                    {t('finalsSectionHint')}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start min-w-0">
                  <div className="space-y-2 min-w-0">
                    <h4
                      dir="auto"
                      className="text-xs font-semibold uppercase tracking-wide text-primary-700"
                    >
                      {t('grandFinal1Title')}
                    </h4>
                    {renderMatchCard(view.grandFinal1)}
                  </div>

                  <div className="space-y-2 min-w-0">
                    <h4
                      dir="auto"
                      className={`text-xs font-semibold uppercase tracking-wide ${
                        view.bracketResetTriggered ? 'text-amber-800' : 'text-neutral-500'
                      }`}
                    >
                      {t('grandFinal2Title')}
                    </h4>
                    {renderMatchCard(view.grandFinal2)}
                  </div>

                  <div className="space-y-2 min-w-0">
                    <h4
                      dir="auto"
                      className="text-xs font-semibold uppercase tracking-wide text-emerald-700"
                    >
                      {t('championLabel')}
                    </h4>
                    {championName ? (
                      <div className="rounded-lg border-2 border-emerald-600 bg-emerald-600 px-4 py-5 text-center text-white shadow-sm">
                        <TrophyIcon className="mx-auto mb-1.5 h-6 w-6" />
                        <p dir="auto" className="font-bold text-base break-words">
                          {championName}
                        </p>
                      </div>
                    ) : (
                      <div className="rounded-lg border-2 border-dashed border-neutral-300 bg-white px-4 py-5 text-center text-neutral-400">
                        <TrophyIcon className="mx-auto mb-1.5 h-6 w-6" />
                        <p dir="auto" className="text-sm italic">
                          {t('tbdLabel')}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* D. 选手淘汰状态与胜负记录表 */}
            <div className="space-y-2.5 min-w-0">
              <h3 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                {t('standingsHeading')}
              </h3>
              <div className="overflow-x-auto rounded-xl border border-neutral-200">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200 bg-neutral-50">
                      <th
                        scope="col"
                        className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                      >
                        {t('colSeed')}
                      </th>
                      <th
                        scope="col"
                        className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700"
                      >
                        {t('colTeam')}
                      </th>
                      <th
                        scope="col"
                        className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                      >
                        {t('colRecord')}
                      </th>
                      <th
                        scope="col"
                        className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                      >
                        {t('colStatus')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {view.standings.map((row) => (
                      <tr
                        key={row.entrant.index}
                        className={
                          row.status === 'champion'
                            ? 'bg-emerald-50/50'
                            : row.status === 'eliminated'
                              ? 'bg-neutral-50/40'
                              : undefined
                        }
                      >
                        <td
                          dir="ltr"
                          className="px-2.5 sm:px-3 py-2 text-start font-mono text-xs font-semibold text-neutral-500 tabular-nums whitespace-nowrap"
                        >
                          #{row.entrant.seed}
                        </td>
                        <td
                          dir="auto"
                          className={`px-2.5 sm:px-3 py-2 text-start font-medium break-words ${
                            row.status === 'eliminated'
                              ? 'text-neutral-400 line-through'
                              : 'text-neutral-900'
                          }`}
                        >
                          {row.entrant.name}
                        </td>
                        <td
                          dir="ltr"
                          className="px-2.5 sm:px-3 py-2 text-start font-mono text-xs font-semibold text-neutral-700 tabular-nums whitespace-nowrap"
                        >
                          {`${row.wins}-${row.losses}`}
                        </td>
                        <td className="px-2.5 sm:px-3 py-2 text-start whitespace-nowrap">
                          <span
                            dir="auto"
                            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${statusBadgeClass(
                              row.status
                            )}`}
                          >
                            {formatStatusLabel(row.status)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
