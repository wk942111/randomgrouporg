'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, downloadText } from '@/utils/download';
import { parseLines } from '@/utils/random';
import {
  GRID_SIZE,
  QUARTER_KEYS,
  TOTAL_SQUARES,
  autoFillCells,
  buildSquaresCsv,
  buildSquaresShareUrl,
  createEmptyScores,
  createInitialBoardState,
  decodeSquaresShareToken,
  encodeSquaresShareToken,
  findQuarterWinners,
  getActiveAxis,
  shuffleAllQuarterAxes,
  shuffleAxisSet,
  squaresShareHash,
  type AxisMode,
  type QuarterKey,
  type SquaresBoardState,
} from '@/utils/footballSquares';

type QuarterView = QuarterKey | 'all';

const QUARTER_BADGE_STYLES: Record<QuarterKey, string> = {
  q1: 'bg-blue-600 text-white',
  q2: 'bg-emerald-600 text-white',
  q3: 'bg-amber-600 text-white',
  q4: 'bg-purple-600 text-white',
};

const QUARTER_CELL_STYLES: Record<QuarterKey, string> = {
  q1: 'border-blue-500 bg-blue-50/90 ring-2 ring-blue-300/70',
  q2: 'border-emerald-500 bg-emerald-50/90 ring-2 ring-emerald-300/70',
  q3: 'border-amber-500 bg-amber-50/90 ring-2 ring-amber-300/70',
  q4: 'border-purple-500 bg-purple-50/90 ring-2 ring-purple-300/70',
};

const ROW_INDICES = Array.from({ length: GRID_SIZE }, (_, idx) => idx);
const COL_INDICES = Array.from({ length: GRID_SIZE }, (_, idx) => idx);

export function FootballSquaresGenerator() {
  const t = useTranslations('tools.footballSquaresGenerator.ui');

  const defaultHomeTeam = t('defaultHomeTeam');
  const defaultAwayTeam = t('defaultAwayTeam');

  const [board, setBoard] = useState<SquaresBoardState>(() =>
    createInitialBoardState(defaultHomeTeam, defaultAwayTeam)
  );
  const [participantsText, setParticipantsText] = useState<string>('');
  const [activeClaimant, setActiveClaimant] = useState<string>('');
  const [quarterView, setQuarterView] = useState<QuarterView>('q1');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [shareFeedback, setShareFeedback] = useState<'idle' | 'copied' | 'error'>('idle');

  // 水合后读取隐私 Hash 分享链接（已由页面内联脚本在统计脚本前从地址栏剥离）
  useEffect(() => {
    const token = squaresShareHash.read();
    if (!token) return;
    const decoded = decodeSquaresShareToken(token);
    if (!decoded) return;
    squaresShareHash.remember(token);
    setBoard(decoded);
    const uniqueNames = Array.from(
      new Set(decoded.cells.map((cell) => cell.trim()).filter((cell) => cell.length > 0))
    );
    if (uniqueNames.length > 0) {
      setParticipantsText(uniqueNames.join('\n'));
      setActiveClaimant(uniqueNames[0]);
    }
    setStatusMessage(t('statusSharedLoaded'));
  }, [t]);

  const participants = useMemo(() => {
    const lines = parseLines(participantsText);
    return Array.from(new Set(lines)).slice(0, TOTAL_SQUARES);
  }, [participantsText]);

  const filledCount = useMemo(
    () => board.cells.reduce((acc, cell) => (cell.trim().length > 0 ? acc + 1 : acc), 0),
    [board.cells]
  );

  const winners = useMemo(() => findQuarterWinners(board), [board]);

  const winnersByCell = useMemo(() => {
    const map = new Map<number, QuarterKey[]>();
    for (const item of winners) {
      const existing = map.get(item.index) ?? [];
      existing.push(item.quarter);
      map.set(item.index, existing);
    }
    return map;
  }, [winners]);

  const quarterLabels: Record<QuarterKey, string> = {
    q1: t('quarterQ1'),
    q2: t('quarterQ2'),
    q3: t('quarterQ3'),
    q4: t('quarterQ4'),
  };

  const effectiveQuarter: QuarterKey = quarterView === 'all' ? 'q1' : quarterView;
  const displayAxis = getActiveAxis(board, effectiveQuarter);
  const showAllQuartersHeader = board.mode === 'perQuarter' && quarterView === 'all';

  const handleModeChange = (nextMode: AxisMode) => {
    setBoard((prev) => ({ ...prev, mode: nextMode }));
    if (nextMode === 'single' && quarterView === 'all') {
      setQuarterView('q1');
    }
  };

  const handleShuffleNumbers = () => {
    setBoard((prev) => ({
      ...prev,
      numbersDrawn: true,
      singleAxis: shuffleAxisSet(),
      quarterAxes: shuffleAllQuarterAxes(),
    }));
    setStatusMessage(
      board.mode === 'single' ? t('statusShuffledSingle') : t('statusShuffledPerQuarter')
    );
  };

  const handleAutoFill = () => {
    if (participants.length === 0) {
      setStatusMessage(t('errorNoParticipants'));
      return;
    }
    const nextCells = autoFillCells(participants);
    setBoard((prev) => ({ ...prev, cells: nextCells }));
    if (!activeClaimant.trim() && participants[0]) {
      setActiveClaimant(participants[0]);
    }
    setStatusMessage(t('statusAutoFilled', { count: participants.length }));
  };

  const handleClearSquares = () => {
    setBoard((prev) => ({
      ...prev,
      cells: Array.from({ length: TOTAL_SQUARES }, () => ''),
    }));
    setStatusMessage(t('statusClearedSquares'));
  };

  const handleLoadSample = () => {
    const sampleRoster = t('sampleParticipants');
    const sampleNames = parseLines(sampleRoster);
    const nextCells = autoFillCells(sampleNames);
    setParticipantsText(sampleNames.join('\n'));
    setActiveClaimant(sampleNames[0] ?? '');
    setBoard((prev) => ({
      ...prev,
      homeTeam: defaultHomeTeam,
      awayTeam: defaultAwayTeam,
      numbersDrawn: true,
      singleAxis: shuffleAxisSet(),
      quarterAxes: shuffleAllQuarterAxes(),
      cells: nextCells,
      scores: {
        q1: { home: '14', away: '7' },
        q2: { home: '21', away: '17' },
        q3: { home: '', away: '' },
        q4: { home: '', away: '' },
      },
    }));
    setStatusMessage(t('statusSampleLoaded'));
  };

  const handleResetAll = () => {
    squaresShareHash.forget();
    setBoard(createInitialBoardState(defaultHomeTeam, defaultAwayTeam));
    setParticipantsText('');
    setActiveClaimant('');
    setQuarterView('q1');
    setShareFeedback('idle');
    setStatusMessage(t('statusReset'));
  };

  const handleCellClick = (index: number) => {
    const claimant = activeClaimant.trim().slice(0, 32);
    setBoard((prev) => {
      const nextCells = [...prev.cells];
      const current = nextCells[index]?.trim() ?? '';
      if (!claimant) {
        nextCells[index] = '';
      } else if (current === claimant) {
        nextCells[index] = '';
      } else {
        nextCells[index] = claimant;
      }
      return { ...prev, cells: nextCells };
    });
  };

  const handleScoreChange = (quarter: QuarterKey, side: 'home' | 'away', rawValue: string) => {
    const digitsOnly = rawValue.replace(/\D/g, '').slice(0, 3);
    setBoard((prev) => ({
      ...prev,
      scores: {
        ...prev.scores,
        [quarter]: {
          ...prev.scores[quarter],
          [side]: digitsOnly,
        },
      },
    }));
  };

  const handleClearScores = () => {
    setBoard((prev) => ({ ...prev, scores: createEmptyScores() }));
  };

  const handleExportCsv = () => {
    const csv = buildSquaresCsv(board, effectiveQuarter, {
      homeTeam: board.homeTeam.trim() || defaultHomeTeam,
      awayTeam: board.awayTeam.trim() || defaultAwayTeam,
      quarterLabel: t('csvQuarter'),
      quarterNames: quarterLabels,
      unassigned: t('unassignedCell'),
      scoreSummaryHeading: t('csvScoreSummary'),
      winnerColumn: t('csvWinner'),
      scoreColumn: t('csvScore'),
      digitsColumn: t('csvDigits'),
    });
    downloadText('football-squares-grid.csv', csv, 'text/csv');
    setStatusMessage(t('statusCsvExported'));
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const handleCopyShareLink = async () => {
    const token = encodeSquaresShareToken(board);
    if (!token) {
      setShareFeedback('error');
      setStatusMessage(t('shareErrorTooLarge'));
      return;
    }
    squaresShareHash.remember(token);
    const url = buildSquaresShareUrl(token);
    const copied = await copyText(url);
    if (copied) {
      setShareFeedback('copied');
      setStatusMessage(t('statusShareCopied'));
      window.setTimeout(() => setShareFeedback('idle'), 2500);
    } else {
      setShareFeedback('error');
      setStatusMessage(t('shareErrorCopy'));
    }
  };

  const resolvedHomeTeam = board.homeTeam.trim() || defaultHomeTeam;
  const resolvedAwayTeam = board.awayTeam.trim() || defaultAwayTeam;

  return (
    <div className="space-y-6 min-w-0">
      {/* 1. 顶部配置与观赛规则卡片（打印时隐藏） */}
      <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-5 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <h2 dir="auto" className="text-lg font-bold text-neutral-900 break-words">
              {t('setupHeading')}
            </h2>
            <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words mt-0.5">
              {t('partyFriendlyNote')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleLoadSample}
              className="rounded-lg border border-primary-200 bg-primary-50 px-3 py-1.5 text-xs sm:text-sm font-medium text-primary-700 hover:bg-primary-100 transition-colors"
            >
              {t('loadSampleButton')}
            </button>
            <button
              type="button"
              onClick={handleResetAll}
              className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-600 hover:bg-neutral-50 transition-colors"
            >
              {t('resetAllButton')}
            </button>
          </div>
        </div>

        {/* 主客队与规则选择 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
          <div className="space-y-3 min-w-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
              <div className="min-w-0">
                <label
                  htmlFor="fs-home-team"
                  dir="auto"
                  className="block text-xs font-semibold text-neutral-700 mb-1 break-words"
                >
                  {t('homeTeamLabel')}
                </label>
                <input
                  id="fs-home-team"
                  type="text"
                  dir="auto"
                  maxLength={40}
                  value={board.homeTeam}
                  onChange={(e) => setBoard((prev) => ({ ...prev, homeTeam: e.target.value }))}
                  placeholder={defaultHomeTeam}
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
                />
              </div>
              <div className="min-w-0">
                <label
                  htmlFor="fs-away-team"
                  dir="auto"
                  className="block text-xs font-semibold text-neutral-700 mb-1 break-words"
                >
                  {t('awayTeamLabel')}
                </label>
                <input
                  id="fs-away-team"
                  type="text"
                  dir="auto"
                  maxLength={40}
                  value={board.awayTeam}
                  onChange={(e) => setBoard((prev) => ({ ...prev, awayTeam: e.target.value }))}
                  placeholder={defaultAwayTeam}
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
                />
              </div>
            </div>

            <div className="space-y-1.5 min-w-0">
              <span dir="auto" className="block text-xs font-semibold text-neutral-700 break-words">
                {t('modeLabel')}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleModeChange('single')}
                  aria-pressed={board.mode === 'single'}
                  className={`rounded-lg border px-3 py-2 text-start text-xs sm:text-sm font-medium transition-colors break-words ${
                    board.mode === 'single'
                      ? 'border-primary-500 bg-primary-50 text-primary-800'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  <span dir="auto" className="block font-semibold">
                    {t('modeSingle')}
                  </span>
                  <span dir="auto" className="block text-xs text-neutral-500 mt-0.5">
                    {t('modeSingleHint')}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleModeChange('perQuarter')}
                  aria-pressed={board.mode === 'perQuarter'}
                  className={`rounded-lg border px-3 py-2 text-start text-xs sm:text-sm font-medium transition-colors break-words ${
                    board.mode === 'perQuarter'
                      ? 'border-primary-500 bg-primary-50 text-primary-800'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  <span dir="auto" className="block font-semibold">
                    {t('modePerQuarter')}
                  </span>
                  <span dir="auto" className="block text-xs text-neutral-500 mt-0.5">
                    {t('modePerQuarterHint')}
                  </span>
                </button>
              </div>
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleShuffleNumbers}
                className="btn btn-primary w-full sm:w-auto px-4 py-2.5 text-sm font-semibold"
              >
                {board.numbersDrawn ? t('reshuffleNumbersButton') : t('drawNumbersButton')}
              </button>
              <span
                dir="auto"
                className="text-xs text-neutral-500 break-words"
              >
                {board.numbersDrawn ? t('numbersReadyHint') : t('numbersPendingHint')}
              </span>
            </div>
          </div>

          {/* 参与者名单与批量均分 */}
          <div className="space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="fs-participants"
                dir="auto"
                className="text-xs font-semibold text-neutral-700 break-words"
              >
                {t('participantsLabel')}
              </label>
              <span dir="auto" className="text-xs text-neutral-500 tabular-nums">
                {t('participantsCount', { count: participants.length })}
              </span>
            </div>
            <textarea
              id="fs-participants"
              dir="auto"
              rows={4}
              value={participantsText}
              onChange={(e) => setParticipantsText(e.target.value)}
              placeholder={t('participantsPlaceholder')}
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 resize-y"
            />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleAutoFill}
                className="rounded-lg bg-neutral-900 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-neutral-800 transition-colors"
              >
                {t('autoAssignButton')}
              </button>
              <button
                type="button"
                onClick={handleClearSquares}
                className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
              >
                {t('clearSquaresButton')}
              </button>
              <span dir="auto" className="text-xs font-medium text-neutral-600 tabular-nums">
                {t('filledSummary', { filled: filledCount, total: TOTAL_SQUARES })}
              </span>
            </div>
          </div>
        </div>

        {/* 手点认领控制栏 */}
        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 min-w-0 space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 min-w-0">
            <label
              htmlFor="fs-claimant"
              dir="auto"
              className="text-xs font-semibold text-neutral-700 shrink-0"
            >
              {t('claimantLabel')}
            </label>
            <input
              id="fs-claimant"
              type="text"
              dir="auto"
              maxLength={32}
              value={activeClaimant}
              onChange={(e) => setActiveClaimant(e.target.value)}
              placeholder={t('claimantPlaceholder')}
              className="w-full sm:max-w-xs rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
            />
            <span dir="auto" className="text-xs text-neutral-500 break-words">
              {t('claimantHint')}
            </span>
          </div>
          {participants.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {participants.slice(0, 16).map((name) => {
                const isSelected = activeClaimant.trim() === name;
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setActiveClaimant(isSelected ? '' : name)}
                    className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors break-words max-w-full ${
                      isSelected
                        ? 'bg-primary-600 text-white'
                        : 'border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    <span dir="auto">{name}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 2. 四节比分输入与实时中奖格定位卡片（打印时隐藏输入框，仅保留下方摘要） */}
      <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-4 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="min-w-0">
            <h2 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
              {t('scoresHeading')}
            </h2>
            <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
              {t('scoresHint')}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClearScores}
            className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-600 hover:bg-neutral-50 transition-colors"
          >
            {t('clearScoresButton')}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 min-w-0">
          {QUARTER_KEYS.map((q) => (
            <div
              key={q}
              className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 min-w-0 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-bold ${QUARTER_BADGE_STYLES[q]}`}
                >
                  {quarterLabels[q]}
                </span>
                {board.mode === 'perQuarter' && (
                  <button
                    type="button"
                    onClick={() => setQuarterView(q)}
                    className="text-xs font-medium text-primary-600 hover:text-primary-700"
                  >
                    {t('viewQuarterButton')}
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="min-w-0">
                  <label
                    htmlFor={`fs-score-${q}-home`}
                    dir="auto"
                    className="block text-[11px] font-medium text-neutral-600 truncate mb-1"
                  >
                    {resolvedHomeTeam}
                  </label>
                  <input
                    id={`fs-score-${q}-home`}
                    type="text"
                    inputMode="numeric"
                    dir="ltr"
                    value={board.scores[q].home}
                    onChange={(e) => handleScoreChange(q, 'home', e.target.value)}
                    placeholder="0"
                    className="w-full rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-sm font-semibold tabular-nums text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
                  />
                </div>
                <div className="min-w-0">
                  <label
                    htmlFor={`fs-score-${q}-away`}
                    dir="auto"
                    className="block text-[11px] font-medium text-neutral-600 truncate mb-1"
                  >
                    {resolvedAwayTeam}
                  </label>
                  <input
                    id={`fs-score-${q}-away`}
                    type="text"
                    inputMode="numeric"
                    dir="ltr"
                    value={board.scores[q].away}
                    onChange={(e) => handleScoreChange(q, 'away', e.target.value)}
                    placeholder="0"
                    className="w-full rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-sm font-semibold tabular-nums text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 实时中奖播报（无障碍 aria-live） */}
        <div aria-live="polite" className="space-y-2 min-w-0">
          {winners.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {winners.map((item) => (
                <div
                  key={item.quarter}
                  className={`rounded-lg border p-2.5 min-w-0 ${QUARTER_CELL_STYLES[item.quarter]}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-bold ${QUARTER_BADGE_STYLES[item.quarter]}`}
                    >
                      {quarterLabels[item.quarter]}
                    </span>
                    <span dir="ltr" className="text-xs font-mono font-semibold text-neutral-700 tabular-nums">
                      {board.scores[item.quarter].home}-{board.scores[item.quarter].away} ({item.homeDigit}, {item.awayDigit})
                    </span>
                  </div>
                  <p dir="auto" className="mt-1.5 text-sm font-bold text-neutral-900 truncate">
                    {item.owner.trim() || t('unassignedCell')}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p dir="auto" className="text-xs text-neutral-500 break-words">
              {board.numbersDrawn ? t('noWinnersYet') : t('drawBeforeScoringHint')}
            </p>
          )}
        </div>
      </div>

      {/* 3. 核心 10x10 观赛方格网格（支持打印，且严格内部 overflow-x-auto 防 320px 溢出） */}
      <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-4 print:border-neutral-400 print:shadow-none">
        <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <h2 dir="auto" className="text-lg font-bold text-neutral-900 break-words">
              {t('gridHeading')}
            </h2>
            <p dir="auto" className="text-xs sm:text-sm text-neutral-600 break-words">
              {t('gridSubheading', {
                home: resolvedHomeTeam,
                away: resolvedAwayTeam,
              })}
            </p>
          </div>

          {/* 导出 / 打印 / 分享工具栏 */}
          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="rounded-lg border border-primary-200 bg-primary-50 px-3 py-1.5 text-xs sm:text-sm font-medium text-primary-700 hover:bg-primary-100 transition-colors"
            >
              {shareFeedback === 'copied' ? t('shareCopiedButton') : t('shareButton')}
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
            >
              {t('exportCsvButton')}
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
            >
              {t('printButton')}
            </button>
          </div>
        </div>

        {/* 四节独立数字模式视角切换 */}
        {board.mode === 'perQuarter' && (
          <div className="flex flex-wrap items-center gap-1.5 print:hidden">
            <span dir="auto" className="text-xs font-semibold text-neutral-600 me-1">
              {t('quarterViewLabel')}
            </span>
            {QUARTER_KEYS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setQuarterView(q)}
                aria-pressed={quarterView === q}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                  quarterView === q
                    ? QUARTER_BADGE_STYLES[q]
                    : 'border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                }`}
              >
                {quarterLabels[q]}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setQuarterView('all')}
              aria-pressed={quarterView === 'all'}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                quarterView === 'all'
                  ? 'bg-neutral-900 text-white'
                  : 'border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
              }`}
            >
              {t('quarterViewAll')}
            </button>
          </div>
        )}

        {/* 状态反馈提示 */}
        <div aria-live="polite" className="min-h-[1.25rem] print:hidden">
          {statusMessage && (
            <p dir="auto" className="text-xs font-medium text-primary-700 break-words">
              {statusMessage}
            </p>
          )}
        </div>

        {/* 10x10 网格严格包裹在 overflow-x-auto 内，320px 屏下 0px 整页横向溢出 */}
        <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white">
          <div className="min-w-[660px] p-2 sm:p-3">
            {/* 顶部主队横幅 */}
            <div className="mb-2 flex items-center justify-center rounded-lg bg-primary-600 px-3 py-1.5 text-center text-xs sm:text-sm font-bold text-white">
              <span dir="auto" className="truncate">
                {resolvedHomeTeam} ({t('homeAxisTag')})
              </span>
            </div>

            <table className="w-full border-collapse table-fixed text-xs">
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="w-[82px] border border-neutral-200 bg-neutral-100 p-1.5 text-start align-middle"
                  >
                    <span dir="auto" className="block text-[11px] font-bold text-neutral-800 leading-tight break-words">
                      {resolvedAwayTeam}
                    </span>
                    <span dir="auto" className="block text-[10px] text-neutral-500 mt-0.5">
                      {board.mode === 'single'
                        ? t('modeSingleShort')
                        : showAllQuartersHeader
                          ? t('quarterViewAllShort')
                          : quarterLabels[effectiveQuarter]}
                    </span>
                  </th>
                  {COL_INDICES.map((col) => (
                    <th
                      key={col}
                      scope="col"
                      className="border border-neutral-200 bg-primary-50/70 p-1 text-center align-middle"
                    >
                      {!board.numbersDrawn ? (
                        <span dir="ltr" className="text-sm font-bold text-neutral-400">
                          ?
                        </span>
                      ) : showAllQuartersHeader ? (
                        <div className="grid grid-cols-2 gap-0.5" dir="ltr">
                          {QUARTER_KEYS.map((q) => (
                            <span
                              key={q}
                              className={`rounded px-0.5 py-0.5 text-[10px] font-bold tabular-nums ${QUARTER_BADGE_STYLES[q]}`}
                            >
                              {board.quarterAxes[q].top[col]}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span
                          dir="ltr"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-white text-sm font-extrabold text-primary-800 shadow-sm tabular-nums border border-primary-100"
                        >
                          {displayAxis.top[col]}
                        </span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROW_INDICES.map((row) => (
                  <tr key={row}>
                    <th
                      scope="row"
                      className="border border-neutral-200 bg-neutral-50 p-1 text-center align-middle"
                    >
                      {!board.numbersDrawn ? (
                        <span dir="ltr" className="text-sm font-bold text-neutral-400">
                          ?
                        </span>
                      ) : showAllQuartersHeader ? (
                        <div className="grid grid-cols-2 gap-0.5" dir="ltr">
                          {QUARTER_KEYS.map((q) => (
                            <span
                              key={q}
                              className={`rounded px-0.5 py-0.5 text-[10px] font-bold tabular-nums ${QUARTER_BADGE_STYLES[q]}`}
                            >
                              {board.quarterAxes[q].left[row]}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span
                          dir="ltr"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-white text-sm font-extrabold text-neutral-900 shadow-sm tabular-nums border border-neutral-200"
                        >
                          {displayAxis.left[row]}
                        </span>
                      )}
                    </th>

                    {COL_INDICES.map((col) => {
                      const index = row * GRID_SIZE + col;
                      const owner = board.cells[index] ?? '';
                      const cellWinners = winnersByCell.get(index) ?? [];
                      const visibleWinners =
                        board.mode === 'perQuarter' && quarterView !== 'all'
                          ? cellWinners.filter((q) => q === quarterView)
                          : cellWinners;
                      const primaryWinQuarter = visibleWinners[0];
                      const cellHighlight = primaryWinQuarter
                        ? QUARTER_CELL_STYLES[primaryWinQuarter]
                        : owner.trim()
                          ? 'border-neutral-200 bg-white hover:bg-primary-50/40'
                          : 'border-neutral-200 bg-neutral-50/40 hover:bg-primary-50/40';

                      return (
                        <td
                          key={col}
                          className={`border p-0 align-top transition-colors ${cellHighlight}`}
                        >
                          <button
                            type="button"
                            onClick={() => handleCellClick(index)}
                            aria-label={t('cellAria', {
                              square: index + 1,
                              owner: owner.trim() || t('unassignedCell'),
                            })}
                            className="flex h-14 w-full flex-col items-center justify-between p-1 text-center focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500"
                          >
                            <div className="flex w-full items-center justify-between gap-0.5">
                              <span
                                dir="ltr"
                                className="text-[9px] font-medium text-neutral-400 tabular-nums"
                              >
                                {index + 1}
                              </span>
                              {visibleWinners.length > 0 && (
                                <span className="flex flex-wrap justify-end gap-0.5">
                                  {visibleWinners.map((q) => (
                                    <span
                                      key={q}
                                      className={`rounded px-1 py-px text-[9px] font-bold leading-none ${QUARTER_BADGE_STYLES[q]}`}
                                    >
                                      {quarterLabels[q]}
                                    </span>
                                  ))}
                                </span>
                              )}
                            </div>
                            <span
                              dir="auto"
                              className={`w-full text-[11px] leading-tight break-words line-clamp-2 ${
                                owner.trim()
                                  ? 'font-semibold text-neutral-900'
                                  : 'text-neutral-300'
                              }`}
                            >
                              {owner.trim() || '—'}
                            </span>
                            <span className="h-1" aria-hidden="true" />
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
