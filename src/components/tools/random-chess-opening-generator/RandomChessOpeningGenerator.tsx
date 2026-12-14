'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ResultToolbar } from '@/components/tools/shared/ResultToolbar';
import { copyText, csvCell } from '@/utils/download';
import { randomInt } from '@/utils/random';
import {
  buildOpeningPgn,
  FILES,
  isWhitePiece,
  PIECE_GLYPH,
  RANKS,
  type PieceChar,
} from './chessEngine';
import {
  ECO_VOLUMES,
  FIRST_MOVE_GROUPS,
  getResolvedOpenings,
  OPENING_STYLES,
  TRAINING_SIDES,
  type ChessOpeningResolved,
  type EcoVolume,
  type FirstMoveGroup,
  type OpeningStyle,
  type TrainingSide,
} from './openings';

type EcoFilter = 'all' | EcoVolume;
type FirstMoveFilter = 'all' | FirstMoveGroup;
type StyleFilter = 'all' | OpeningStyle;
type SideFilter = 'all' | TrainingSide;

const DEFAULT_OPENING_ID = 'sicilian-najdorf';

function isLightSquare(row: number, col: number): boolean {
  return (row + col) % 2 === 0;
}

const STYLE_BADGE_CLASS: Record<OpeningStyle, string> = {
  sharp: 'border-rose-200 bg-rose-50 text-rose-800',
  positional: 'border-sky-200 bg-sky-50 text-sky-800',
  gambit: 'border-amber-200 bg-amber-50 text-amber-800',
  solid: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  classical: 'border-indigo-200 bg-indigo-50 text-indigo-800',
};

export function RandomChessOpeningGenerator() {
  const t = useTranslations('tools.randomChessOpeningGenerator.ui');

  const allOpenings = useMemo(() => getResolvedOpenings(), []);

  const [ecoFilter, setEcoFilter] = useState<EcoFilter>('all');
  const [firstMoveFilter, setFirstMoveFilter] = useState<FirstMoveFilter>('all');
  const [styleFilter, setStyleFilter] = useState<StyleFilter>('all');
  const [sideFilter, setSideFilter] = useState<SideFilter>('all');
  const [noRepeat, setNoRepeat] = useState(true);

  const initialOpening = useMemo(
    () => allOpenings.find((op) => op.id === DEFAULT_OPENING_ID) ?? allOpenings[0],
    [allOpenings]
  );

  const [activeOpening, setActiveOpening] = useState<ChessOpeningResolved>(initialOpening);
  const [currentPly, setCurrentPly] = useState<number>(initialOpening.steps.length - 1);
  const [isFlipped, setIsFlipped] = useState(false);
  const [drawnIds, setDrawnIds] = useState<string[]>([initialOpening.id]);
  const [history, setHistory] = useState<ChessOpeningResolved[]>([initialOpening]);
  const [cycleResetNotice, setCycleResetNotice] = useState(false);
  const [fenCopied, setFenCopied] = useState(false);
  const [pgnCopied, setPgnCopied] = useState(false);

  const filteredPool = useMemo(
    () =>
      allOpenings.filter((op) => {
        if (ecoFilter !== 'all' && op.volume !== ecoFilter) return false;
        if (firstMoveFilter !== 'all' && op.firstMove !== firstMoveFilter) return false;
        if (styleFilter !== 'all' && op.style !== styleFilter) return false;
        if (sideFilter !== 'all' && op.trainingSide !== sideFilter) return false;
        return true;
      }),
    [allOpenings, ecoFilter, firstMoveFilter, styleFilter, sideFilter]
  );

  const hasActiveFilters =
    ecoFilter !== 'all' ||
    firstMoveFilter !== 'all' ||
    styleFilter !== 'all' ||
    sideFilter !== 'all';

  const drawnInPoolCount = useMemo(() => {
    const drawnSet = new Set(drawnIds);
    return filteredPool.filter((op) => drawnSet.has(op.id)).length;
  }, [filteredPool, drawnIds]);

  const maxPly = activeOpening.steps.length - 1;
  const safePly = Math.min(maxPly, Math.max(0, currentPly));
  const currentStep = activeOpening.steps[safePly] ?? activeOpening.steps[maxPly];

  const activePgn = useMemo(
    () => buildOpeningPgn(activeOpening.eco, activeOpening.name, activeOpening.moves),
    [activeOpening]
  );

  const selectOpening = (opening: ChessOpeningResolved) => {
    setActiveOpening(opening);
    setCurrentPly(opening.steps.length - 1);
    setFenCopied(false);
    setPgnCopied(false);
  };

  const handleDraw = () => {
    if (filteredPool.length === 0) return;

    let candidates = filteredPool;
    let didResetCycle = false;

    if (noRepeat) {
      const drawnSet = new Set(drawnIds);
      const remaining = filteredPool.filter((op) => !drawnSet.has(op.id));
      if (remaining.length > 0) {
        candidates = remaining;
      } else {
        // Pool exhausted: start a fresh cycle, avoiding immediate back-to-back repeat when possible
        didResetCycle = true;
        const withoutCurrent = filteredPool.filter((op) => op.id !== activeOpening.id);
        candidates = withoutCurrent.length > 0 ? withoutCurrent : filteredPool;
      }
    } else if (filteredPool.length > 1) {
      // Even with repeats allowed, avoid drawing the exact same opening twice in a row unless pool=1
      const withoutCurrent = filteredPool.filter((op) => op.id !== activeOpening.id);
      if (withoutCurrent.length > 0) candidates = withoutCurrent;
    }

    const picked = candidates[randomInt(candidates.length)];
    selectOpening(picked);
    setCycleResetNotice(didResetCycle);

    if (didResetCycle) {
      setDrawnIds([picked.id]);
    } else {
      setDrawnIds((prev) => (prev.includes(picked.id) ? prev : [...prev, picked.id]));
    }

    setHistory((prev) => {
      const next = [picked, ...prev.filter((item) => item.id !== picked.id)];
      return next.slice(0, 12);
    });
  };

  const handleResetFilters = () => {
    setEcoFilter('all');
    setFirstMoveFilter('all');
    setStyleFilter('all');
    setSideFilter('all');
    setCycleResetNotice(false);
  };

  const handleResetHistory = () => {
    setDrawnIds([activeOpening.id]);
    setHistory([activeOpening]);
    setCycleResetNotice(false);
  };

  const handleCopyFen = async () => {
    const ok = await copyText(currentStep.fen);
    if (ok) {
      setFenCopied(true);
      window.setTimeout(() => setFenCopied(false), 2000);
    }
  };

  const handleCopyPgn = async () => {
    const ok = await copyText(activePgn);
    if (ok) {
      setPgnCopied(true);
      window.setTimeout(() => setPgnCopied(false), 2000);
    }
  };

  const getPlainText = useMemo(
    () => () =>
      history
        .map(
          (op, idx) =>
            `${idx + 1}. [${op.eco}] ${op.name}\n   SAN: ${op.sanLine}\n   FEN: ${op.finalFen}`
        )
        .join('\n\n'),
    [history]
  );

  const getCsvText = useMemo(
    () => () => {
      const header = ['Order', 'ECO', 'Opening', 'Style', 'Training_Side', 'SAN', 'FEN']
        .map(csvCell)
        .join(',');
      const rows = history.map((op, idx) =>
        [
          String(idx + 1),
          op.eco,
          op.name,
          op.style,
          op.trainingSide,
          op.sanLine,
          op.finalFen,
        ]
          .map(csvCell)
          .join(',')
      );
      return [header, ...rows].join('\n');
    },
    [history]
  );

  // Pair SAN moves into full-move tuples for clean clickable move list
  const movePairs = useMemo(() => {
    const pairs: { moveNum: number; whitePly: number; whiteSan: string; blackPly?: number; blackSan?: string }[] = [];
    for (let i = 0; i < activeOpening.moves.length; i += 2) {
      pairs.push({
        moveNum: Math.floor(i / 2) + 1,
        whitePly: i + 1,
        whiteSan: activeOpening.moves[i],
        blackPly: activeOpening.moves[i + 1] ? i + 2 : undefined,
        blackSan: activeOpening.moves[i + 1],
      });
    }
    return pairs;
  }, [activeOpening]);

  const styleLabel = (style: OpeningStyle): string => {
    switch (style) {
      case 'sharp':
        return t('styleSharp');
      case 'positional':
        return t('stylePositional');
      case 'gambit':
        return t('styleGambit');
      case 'solid':
        return t('styleSolid');
      case 'classical':
        return t('styleClassical');
    }
  };

  const sideLabel = (side: TrainingSide): string => {
    switch (side) {
      case 'white':
        return t('sideWhite');
      case 'black':
        return t('sideBlack');
      case 'both':
        return t('sideBoth');
    }
  };

  const firstMoveLabel = (fm: FirstMoveGroup): string => {
    switch (fm) {
      case 'e4':
        return '1. e4';
      case 'd4':
        return '1. d4';
      case 'c4':
        return '1. c4';
      case 'Nf3':
        return '1. Nf3';
      case 'other':
        return t('firstMoveOther');
    }
  };

  const ecoVolumeLabel = (vol: EcoVolume): string => {
    switch (vol) {
      case 'A':
        return t('ecoVolA');
      case 'B':
        return t('ecoVolB');
      case 'C':
        return t('ecoVolC');
      case 'D':
        return t('ecoVolD');
      case 'E':
        return t('ecoVolE');
    }
  };

  // Board rendering order (respects Flip Board while staying strictly LTR)
  const displayRows = isFlipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  const displayCols = isFlipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];

  const checkedKingChar: PieceChar | null = currentStep.isCheck
    ? currentStep.side === 'w'
      ? 'k'
      : 'K'
    : null;

  const pillClass = (active: boolean) =>
    `rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
      active
        ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
    }`;

  return (
    <div className="max-w-5xl mx-auto space-y-6 min-w-0">
      {/* Filter & Draw Control Card */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
          {/* ECO Volume Filter */}
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-600">
              {t('filterEcoLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setEcoFilter('all')}
                aria-pressed={ecoFilter === 'all'}
                className={pillClass(ecoFilter === 'all')}
              >
                {t('filterAll')}
              </button>
              {ECO_VOLUMES.map((vol) => (
                <button
                  key={vol}
                  type="button"
                  onClick={() => setEcoFilter(vol)}
                  aria-pressed={ecoFilter === vol}
                  className={pillClass(ecoFilter === vol)}
                  title={ecoVolumeLabel(vol)}
                >
                  <span dir="ltr">{vol}</span>
                </button>
              ))}
            </div>
          </div>

          {/* First Move Filter */}
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-600">
              {t('filterFirstMoveLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setFirstMoveFilter('all')}
                aria-pressed={firstMoveFilter === 'all'}
                className={pillClass(firstMoveFilter === 'all')}
              >
                {t('filterAll')}
              </button>
              {FIRST_MOVE_GROUPS.map((fm) => (
                <button
                  key={fm}
                  type="button"
                  onClick={() => setFirstMoveFilter(fm)}
                  aria-pressed={firstMoveFilter === fm}
                  className={pillClass(firstMoveFilter === fm)}
                >
                  <span dir={fm === 'other' ? 'auto' : 'ltr'}>{firstMoveLabel(fm)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Play Style Filter */}
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-600">
              {t('filterStyleLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setStyleFilter('all')}
                aria-pressed={styleFilter === 'all'}
                className={pillClass(styleFilter === 'all')}
              >
                {t('filterAll')}
              </button>
              {OPENING_STYLES.map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => setStyleFilter(style)}
                  aria-pressed={styleFilter === style}
                  className={pillClass(styleFilter === style)}
                >
                  <span dir="auto">{styleLabel(style)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Training Side Filter */}
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-600">
              {t('filterSideLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSideFilter('all')}
                aria-pressed={sideFilter === 'all'}
                className={pillClass(sideFilter === 'all')}
              >
                {t('filterAll')}
              </button>
              {TRAINING_SIDES.map((side) => (
                <button
                  key={side}
                  type="button"
                  onClick={() => setSideFilter(side)}
                  aria-pressed={sideFilter === side}
                  className={pillClass(sideFilter === side)}
                >
                  <span dir="auto">{sideLabel(side)}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Pool status, No-Repeat toggle & Primary Draw Action */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-3 border-t border-neutral-100">
          <div className="space-y-2 min-w-0">
            <label className="inline-flex items-start gap-2.5 text-sm text-neutral-700 cursor-pointer select-none min-w-0">
              <input
                type="checkbox"
                checked={noRepeat}
                onChange={(event) => setNoRepeat(event.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
              />
              <span dir="auto" className="break-words">
                {t('noRepeatLabel')}
              </span>
            </label>
            <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
              <span dir="auto" className="font-medium text-neutral-700">
                {t('matchingPoolStatus', { count: filteredPool.length, total: allOpenings.length })}
              </span>
              {noRepeat && filteredPool.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span dir="auto">
                    {t('drawnProgress', { drawn: drawnInPoolCount, pool: filteredPool.length })}
                  </span>
                </>
              )}
              {cycleResetNotice && (
                <span
                  dir="auto"
                  className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-amber-800 font-medium"
                >
                  {t('cycleResetNotice')}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleDraw}
              disabled={filteredPool.length === 0}
              className="btn btn-primary px-5 py-2.5 text-sm sm:text-base font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {t('drawButton')}
            </button>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="btn btn-secondary px-4 py-2.5 text-sm"
              >
                {t('resetFiltersButton')}
              </button>
            )}
          </div>
        </div>

        {/* Empty filter combination banner */}
        {filteredPool.length === 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <p dir="auto" className="text-sm text-amber-900 break-words">
              {t('emptyFilterNotice')}
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="btn btn-secondary text-xs py-1.5 px-3"
            >
              {t('resetFiltersButton')}
            </button>
          </div>
        )}
      </div>

      {/* Active Opening Board & Details Card */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0" aria-live="polite">
        {/* Opening Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pb-4 border-b border-neutral-100 min-w-0">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                dir="ltr"
                className="inline-flex items-center rounded-lg bg-primary-600 px-2.5 py-1 font-mono text-sm sm:text-base font-bold text-white tabular-nums"
              >
                {activeOpening.eco}
              </span>
              <h2 dir="auto" className="text-lg sm:text-xl font-bold text-neutral-900 break-words">
                {activeOpening.name}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                dir="auto"
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-medium ${STYLE_BADGE_CLASS[activeOpening.style]}`}
              >
                {styleLabel(activeOpening.style)}
              </span>
              <span
                dir="auto"
                className="inline-flex items-center rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 font-medium text-neutral-700"
              >
                {t('sideBadge', { side: sideLabel(activeOpening.trainingSide) })}
              </span>
              <span
                dir="auto"
                className="inline-flex items-center rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-neutral-600"
              >
                {ecoVolumeLabel(activeOpening.volume)}
              </span>
            </div>
          </div>

          <ResultToolbar
            getText={getPlainText}
            getCsv={getCsvText}
            fileName={`chess_opening_${activeOpening.eco.toLowerCase()}`}
            labels={{
              copy: t('copyAll'),
              copied: t('copied'),
              exportTxt: t('exportTxt'),
              exportCsv: t('exportCsv'),
            }}
          />
        </div>

        {/* Main 2-column Board + Notation Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start min-w-0">
          {/* Left: Interactive 8x8 Board (STRICTLY LTR to preserve a-h file orientation) */}
          <div className="lg:col-span-6 space-y-3 min-w-0">
            <div dir="ltr" className="w-full max-w-[420px] mx-auto min-w-0">
              <div
                role="img"
                aria-label={t('boardAriaLabel', {
                  eco: activeOpening.eco,
                  name: activeOpening.name,
                  ply: safePly,
                  total: maxPly,
                })}
                className="grid grid-cols-8 w-full rounded-xl overflow-hidden border-2 border-amber-900/35 shadow-sm select-none"
              >
                {displayRows.map((row, visualRowIdx) =>
                  displayCols.map((col, visualColIdx) => {
                    const piece = currentStep.board[row][col];
                    const light = isLightSquare(row, col);
                    const isFrom = currentStep.from?.row === row && currentStep.from?.col === col;
                    const isTo = currentStep.to?.row === row && currentStep.to?.col === col;
                    const isCheckedKing = checkedKingChar !== null && piece === checkedKingChar;

                    let bgClass = light ? 'bg-amber-50' : 'bg-amber-200/90';
                    if (isFrom) bgClass = 'bg-amber-300/95 ring-2 ring-inset ring-amber-600/70';
                    if (isTo) bgClass = 'bg-emerald-300/90 ring-2 ring-inset ring-emerald-700/75';
                    if (isCheckedKing) bgClass = 'bg-rose-300/90 ring-2 ring-inset ring-rose-600';

                    const showRank = visualColIdx === 0;
                    const showFile = visualRowIdx === 7;
                    const coordColor = light ? 'text-amber-800/75' : 'text-amber-950/75';

                    return (
                      <div
                        key={`${row}-${col}`}
                        className={`relative aspect-square flex items-center justify-center ${bgClass}`}
                        title={`${FILES[col]}${RANKS[row]}${piece ? `: ${piece}` : ''}`}
                      >
                        {showRank && (
                          <span
                            className={`absolute top-0.5 left-0.5 text-[9px] sm:text-[10px] font-mono font-bold leading-none ${coordColor}`}
                          >
                            {RANKS[row]}
                          </span>
                        )}
                        {showFile && (
                          <span
                            className={`absolute bottom-0.5 right-0.5 text-[9px] sm:text-[10px] font-mono font-bold leading-none ${coordColor}`}
                          >
                            {FILES[col]}
                          </span>
                        )}
                        {piece && (
                          <span
                            className={`text-xl min-[360px]:text-2xl sm:text-3xl leading-none ${
                              isWhitePiece(piece)
                                ? 'text-neutral-950 drop-shadow-[0_1px_0_rgba(255,255,255,0.85)]'
                                : 'text-neutral-950'
                            }`}
                          >
                            {PIECE_GLYPH[piece]}
                          </span>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Replay Controls & Flip Board */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1" role="group" aria-label={t('replayControlsLabel')}>
                  <button
                    type="button"
                    onClick={() => setCurrentPly(0)}
                    disabled={safePly === 0}
                    aria-label={t('btnFirstMove')}
                    title={t('btnFirstMove')}
                    className="btn btn-secondary px-2.5 py-1.5 text-xs font-mono disabled:opacity-40"
                  >
                    |&lt;
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentPly((p) => Math.max(0, p - 1))}
                    disabled={safePly === 0}
                    aria-label={t('btnPrevMove')}
                    title={t('btnPrevMove')}
                    className="btn btn-secondary px-3 py-1.5 text-xs font-mono disabled:opacity-40"
                  >
                    &lt;
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentPly((p) => Math.min(maxPly, p + 1))}
                    disabled={safePly === maxPly}
                    aria-label={t('btnNextMove')}
                    title={t('btnNextMove')}
                    className="btn btn-secondary px-3 py-1.5 text-xs font-mono disabled:opacity-40"
                  >
                    &gt;
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentPly(maxPly)}
                    disabled={safePly === maxPly}
                    aria-label={t('btnLastMove')}
                    title={t('btnLastMove')}
                    className="btn btn-secondary px-2.5 py-1.5 text-xs font-mono disabled:opacity-40"
                  >
                    &gt;|
                  </button>
                </div>

                <span dir="auto" className="text-xs font-medium text-neutral-600 tabular-nums">
                  {safePly === 0
                    ? t('stepStartLabel', { total: maxPly })
                    : t('stepCounterLabel', {
                        current: safePly,
                        total: maxPly,
                        san: currentStep.san,
                      })}
                </span>

                <button
                  type="button"
                  onClick={() => setIsFlipped((prev) => !prev)}
                  className="btn btn-secondary px-3 py-1.5 text-xs"
                >
                  {isFlipped ? t('flipToWhite') : t('flipToBlack')}
                </button>
              </div>
            </div>
          </div>

          {/* Right: Clickable Move Sequence + Key Metadata + FEN/PGN Copy */}
          <div className="lg:col-span-6 space-y-4 min-w-0">
            {/* Clickable SAN Move List */}
            <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3.5 space-y-2.5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
                  {t('movesSectionLabel')}
                </span>
                <span dir="auto" className="text-xs text-neutral-500">
                  {t('movesClickHint')}
                </span>
              </div>

              <div dir="ltr" className="flex flex-wrap items-center gap-1.5 font-mono text-xs sm:text-sm">
                <button
                  type="button"
                  onClick={() => setCurrentPly(0)}
                  className={`rounded-md px-2 py-1 transition-colors cursor-pointer ${
                    safePly === 0
                      ? 'bg-primary-600 text-white font-semibold'
                      : 'bg-white border border-neutral-200 text-neutral-600 hover:bg-neutral-100'
                  }`}
                >
                  0.
                </button>
                {movePairs.map((pair) => (
                  <span
                    key={pair.moveNum}
                    className="inline-flex items-center gap-1 rounded-md bg-white border border-neutral-200/80 px-1.5 py-0.5"
                  >
                    <span className="text-neutral-400 select-none">{pair.moveNum}.</span>
                    <button
                      type="button"
                      onClick={() => setCurrentPly(pair.whitePly)}
                      className={`rounded px-1.5 py-0.5 transition-colors cursor-pointer ${
                        safePly === pair.whitePly
                          ? 'bg-primary-600 text-white font-bold'
                          : 'text-neutral-900 hover:bg-primary-50'
                      }`}
                    >
                      {pair.whiteSan}
                    </button>
                    {pair.blackSan && pair.blackPly !== undefined && (
                      <button
                        type="button"
                        onClick={() => {
                          if (pair.blackPly !== undefined) setCurrentPly(pair.blackPly);
                        }}
                        className={`rounded px-1.5 py-0.5 transition-colors cursor-pointer ${
                          safePly === pair.blackPly
                            ? 'bg-primary-600 text-white font-bold'
                            : 'text-neutral-900 hover:bg-primary-50'
                        }`}
                      >
                        {pair.blackSan}
                      </button>
                    )}
                  </span>
                ))}
              </div>
            </div>

            {/* Key Opening Metadata Grid */}
            <dl className="grid grid-cols-2 gap-2.5 text-sm">
              <div className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 min-w-0">
                <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                  {t('statEcoLabel')}
                </dt>
                <dd dir="ltr" className="mt-0.5 font-mono font-semibold text-neutral-900">
                  {activeOpening.eco} ({activeOpening.volume}00–{activeOpening.volume}99)
                </dd>
              </div>
              <div className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 min-w-0">
                <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                  {t('statFirstMoveLabel')}
                </dt>
                <dd dir="ltr" className="mt-0.5 font-mono font-semibold text-neutral-900">
                  1. {activeOpening.moves[0]}
                </dd>
              </div>
              <div className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 min-w-0">
                <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                  {t('statDepthLabel')}
                </dt>
                <dd dir="auto" className="mt-0.5 font-semibold text-neutral-900">
                  {t('statDepthValue', { plies: maxPly })}
                </dd>
              </div>
              <div className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 min-w-0">
                <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                  {t('statPerspectiveLabel')}
                </dt>
                <dd dir="auto" className="mt-0.5 font-semibold text-neutral-900">
                  {isFlipped ? t('perspectiveBlack') : t('perspectiveWhite')}
                </dd>
              </div>
            </dl>

            {/* Live FEN Copy Box */}
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 space-y-2 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
                  {t('fenBoxLabel')}
                </span>
                <button
                  type="button"
                  onClick={handleCopyFen}
                  className="btn btn-secondary text-xs py-1 px-2.5"
                >
                  {fenCopied ? t('fenCopiedButton') : t('copyFenButton')}
                </button>
              </div>
              <div dir="ltr" className="overflow-x-auto">
                <code className="block whitespace-nowrap font-mono text-xs text-neutral-800 py-0.5">
                  {currentStep.fen}
                </code>
              </div>
            </div>

            {/* PGN Copy Box */}
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 space-y-2 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
                  {t('pgnBoxLabel')}
                </span>
                <button
                  type="button"
                  onClick={handleCopyPgn}
                  className="btn btn-secondary text-xs py-1 px-2.5"
                >
                  {pgnCopied ? t('pgnCopiedButton') : t('copyPgnButton')}
                </button>
              </div>
              <div dir="ltr" className="overflow-x-auto">
                <code className="block whitespace-nowrap font-mono text-xs text-neutral-800 py-0.5">
                  {activeOpening.sanLine}
                </code>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Drawn History Card */}
      {history.length > 1 && (
        <div className="card p-4 sm:p-6 bg-white space-y-3.5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 dir="auto" className="text-base sm:text-lg font-semibold text-neutral-900 break-words">
              {t('historyTitle', { count: history.length })}
            </h2>
            <button
              type="button"
              onClick={handleResetHistory}
              className="btn btn-secondary text-xs py-1.5 px-3"
            >
              {t('clearHistoryButton')}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {history.map((op) => {
              const isSelected = op.id === activeOpening.id;
              return (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => selectOpening(op)}
                  aria-pressed={isSelected}
                  className={`flex items-center justify-between gap-2.5 rounded-lg border px-3 py-2 text-start transition-colors min-w-0 cursor-pointer ${
                    isSelected
                      ? 'border-primary-500 bg-primary-50/70 ring-1 ring-primary-500/30'
                      : 'border-neutral-200 bg-white hover:bg-neutral-50'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-xs font-bold text-neutral-800 shrink-0"
                    >
                      {op.eco}
                    </span>
                    <span dir="auto" className="text-xs sm:text-sm font-medium text-neutral-900 truncate">
                      {op.name}
                    </span>
                  </div>
                  <span
                    dir="auto"
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-medium shrink-0 ${STYLE_BADGE_CLASS[op.style]}`}
                  >
                    {styleLabel(op.style)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
