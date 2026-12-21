'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  boardToString,
  findBoardConflicts,
  generateSudokuPuzzle,
  getCellPeers,
  renderPrintableSudokuPngDataUrl,
  renderPrintableSudokuSvg,
  type PrintLayout,
  type SudokuDifficulty,
  type SudokuPuzzle,
  type SudokuSize,
} from '@/utils/sudokuEngine';

interface HistorySnapshot {
  values: number[];
  notes: number[];
  selectedIdx: number | null;
}

const SIZES: readonly SudokuSize[] = [9, 6, 4];
const DIFFICULTIES: readonly SudokuDifficulty[] = [
  'beginner',
  'easy',
  'medium',
  'hard',
  'expert',
];

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadDataUrl(dataUrl: string, filename: string): void {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export function SudokuGenerator() {
  const t = useTranslations('tools.sudokuGenerator.ui');

  const [size, setSize] = useState<SudokuSize>(9);
  const [difficulty, setDifficulty] = useState<SudokuDifficulty>('medium');
  const [puzzleData, setPuzzleData] = useState<SudokuPuzzle | null>(null);
  const [values, setValues] = useState<number[]>([]);
  const [notes, setNotes] = useState<number[]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [notesMode, setNotesMode] = useState(false);
  const [highlightErrors, setHighlightErrors] = useState(true);
  const [showSolution, setShowSolution] = useState(false);
  const [undoStack, setUndoStack] = useState<HistorySnapshot[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [isSolved, setIsSolved] = useState(false);
  const [copiedKey, setCopiedKey] = useState<'puzzle' | 'solution' | null>(null);
  const [printLayout, setPrintLayout] = useState<PrintLayout>('1-up');
  const [includeAnswers, setIncludeAnswers] = useState(true);
  const [statusAnnouncement, setStatusAnnouncement] = useState('');

  const createNewPuzzle = useCallback(
    (nextSize: SudokuSize, nextDiff: SudokuDifficulty, announce = true) => {
      const generated = generateSudokuPuzzle(nextSize, nextDiff);
      setPuzzleData(generated);
      setValues(generated.puzzle.slice());
      setNotes(new Array<number>(generated.size * generated.size).fill(0));
      setSelectedIdx(null);
      setShowSolution(false);
      setUndoStack([]);
      setElapsedSeconds(0);
      setHintsUsed(0);
      setIsSolved(false);
      setCopiedKey(null);
      if (announce) {
        setStatusAnnouncement(
          t('statusNewPuzzle', {
            size: `${generated.size}×${generated.size}`,
            difficulty: t(`diff_${nextDiff}`),
            clues: generated.cluesCount,
          })
        );
      }
    },
    [t]
  );

  // Generate initial puzzle on client mount so SSR stays deterministic and fast
  useEffect(() => {
    createNewPuzzle(9, 'medium', false);
  }, [createNewPuzzle]);

  // Solve timer
  useEffect(() => {
    if (!puzzleData || isSolved || showSolution) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [puzzleData, isSolved, showSolution]);

  // Detect solved state
  useEffect(() => {
    if (!puzzleData || values.length !== puzzleData.solution.length) return;
    let complete = true;
    for (let i = 0; i < values.length; i++) {
      if (values[i] !== puzzleData.solution[i]) {
        complete = false;
        break;
      }
    }
    if (complete && !isSolved) {
      setIsSolved(true);
      setStatusAnnouncement(
        t('statusSolved', { time: formatTimer(elapsedSeconds), hints: hintsUsed })
      );
    }
  }, [values, puzzleData, isSolved, elapsedSeconds, hintsUsed, t]);

  const activeBoard = useMemo(() => {
    if (!puzzleData) return [];
    return showSolution ? puzzleData.solution : values;
  }, [puzzleData, showSolution, values]);

  const conflictSet = useMemo(() => {
    if (!puzzleData || showSolution) return new Set<number>();
    return findBoardConflicts(values, puzzleData.size);
  }, [puzzleData, showSolution, values]);

  const selectedPeers = useMemo(() => {
    if (!puzzleData || selectedIdx === null) return new Set<number>();
    return getCellPeers(selectedIdx, puzzleData.size);
  }, [puzzleData, selectedIdx]);

  const selectedDigit = useMemo(() => {
    if (selectedIdx === null) return 0;
    return activeBoard[selectedIdx] ?? 0;
  }, [activeBoard, selectedIdx]);

  const digitCounts = useMemo(() => {
    const counts = new Map<number, number>();
    for (let i = 0; i < activeBoard.length; i++) {
      const v = activeBoard[i];
      if (v > 0) counts.set(v, (counts.get(v) ?? 0) + 1);
    }
    return counts;
  }, [activeBoard]);

  const filledCount = useMemo(
    () => values.reduce((acc, v) => (v > 0 ? acc + 1 : acc), 0),
    [values]
  );

  const pushUndo = useCallback(
    (curValues: number[], curNotes: number[], curSelected: number | null) => {
      setUndoStack((prev) => [
        ...prev.slice(-79),
        {
          values: curValues.slice(),
          notes: curNotes.slice(),
          selectedIdx: curSelected,
        },
      ]);
    },
    []
  );

  const applyDigit = useCallback(
    (digit: number) => {
      if (!puzzleData || selectedIdx === null || showSolution || isSolved) return;
      if (digit < 1 || digit > puzzleData.size) return;
      if (puzzleData.puzzle[selectedIdx] !== 0) return; // Given clue is immutable

      pushUndo(values, notes, selectedIdx);

      if (notesMode) {
        const nextValues = values.slice();
        const nextNotes = notes.slice();
        if (nextValues[selectedIdx] !== 0) {
          nextValues[selectedIdx] = 0;
        }
        const bit = 1 << (digit - 1);
        nextNotes[selectedIdx] ^= bit;
        setValues(nextValues);
        setNotes(nextNotes);
      } else {
        const nextValues = values.slice();
        const nextNotes = notes.slice();
        nextValues[selectedIdx] = nextValues[selectedIdx] === digit ? 0 : digit;
        nextNotes[selectedIdx] = 0;

        // Auto-clear placed digit from peers' pencil marks
        if (nextValues[selectedIdx] !== 0) {
          const bit = 1 << (digit - 1);
          const peers = getCellPeers(selectedIdx, puzzleData.size);
          peers.forEach((peerIdx) => {
            if ((nextNotes[peerIdx] & bit) !== 0) {
              nextNotes[peerIdx] ^= bit;
            }
          });
        }
        setValues(nextValues);
        setNotes(nextNotes);
      }
    },
    [puzzleData, selectedIdx, showSolution, isSolved, pushUndo, values, notes, notesMode]
  );

  const eraseSelected = useCallback(() => {
    if (!puzzleData || selectedIdx === null || showSolution || isSolved) return;
    if (puzzleData.puzzle[selectedIdx] !== 0) return;
    if (values[selectedIdx] === 0 && notes[selectedIdx] === 0) return;

    pushUndo(values, notes, selectedIdx);
    const nextValues = values.slice();
    const nextNotes = notes.slice();
    nextValues[selectedIdx] = 0;
    nextNotes[selectedIdx] = 0;
    setValues(nextValues);
    setNotes(nextNotes);
  }, [puzzleData, selectedIdx, showSolution, isSolved, values, notes, pushUndo]);

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0 || showSolution) return;
    const last = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setValues(last.values);
    setNotes(last.notes);
    setSelectedIdx(last.selectedIdx);
    setIsSolved(false);
  }, [undoStack, showSolution]);

  const handleHint = useCallback(() => {
    if (!puzzleData || showSolution || isSolved) return;

    let targetIdx: number | null = null;
    if (
      selectedIdx !== null &&
      puzzleData.puzzle[selectedIdx] === 0 &&
      values[selectedIdx] !== puzzleData.solution[selectedIdx]
    ) {
      targetIdx = selectedIdx;
    } else {
      for (let i = 0; i < values.length; i++) {
        if (puzzleData.puzzle[i] === 0 && values[i] !== puzzleData.solution[i]) {
          targetIdx = i;
          break;
        }
      }
    }

    if (targetIdx === null) return;

    pushUndo(values, notes, selectedIdx);
    const nextValues = values.slice();
    const nextNotes = notes.slice();
    const correctDigit = puzzleData.solution[targetIdx];
    nextValues[targetIdx] = correctDigit;
    nextNotes[targetIdx] = 0;

    const bit = 1 << (correctDigit - 1);
    const peers = getCellPeers(targetIdx, puzzleData.size);
    peers.forEach((peerIdx) => {
      if ((nextNotes[peerIdx] & bit) !== 0) {
        nextNotes[peerIdx] ^= bit;
      }
    });

    setValues(nextValues);
    setNotes(nextNotes);
    setSelectedIdx(targetIdx);
    setHintsUsed((prev) => prev + 1);
    const r = Math.floor(targetIdx / puzzleData.size) + 1;
    const c = (targetIdx % puzzleData.size) + 1;
    setStatusAnnouncement(t('statusHintApplied', { row: r, col: c, value: correctDigit }));
  }, [puzzleData, showSolution, isSolved, selectedIdx, values, notes, pushUndo, t]);

  const handleResetBoard = useCallback(() => {
    if (!puzzleData) return;
    pushUndo(values, notes, selectedIdx);
    setValues(puzzleData.puzzle.slice());
    setNotes(new Array<number>(puzzleData.size * puzzleData.size).fill(0));
    setShowSolution(false);
    setIsSolved(false);
    setStatusAnnouncement(t('statusReset'));
  }, [puzzleData, pushUndo, values, notes, selectedIdx, t]);

  // Global keyboard shortcuts when board is active
  useEffect(() => {
    if (!puzzleData) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
        return;
      }

      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setNotesMode((prev) => !prev);
        return;
      }

      if (selectedIdx === null) return;

      const s = puzzleData.size;
      const r = Math.floor(selectedIdx / s);
      const c = selectedIdx % s;

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIdx(((r - 1 + s) % s) * s + c);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIdx(((r + 1) % s) * s + c);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSelectedIdx(r * s + ((c - 1 + s) % s));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSelectedIdx(r * s + ((c + 1) % s));
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        e.preventDefault();
        eraseSelected();
      } else if (/^[1-9]$/.test(e.key)) {
        const digit = Number(e.key);
        if (digit <= s) {
          e.preventDefault();
          applyDigit(digit);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [puzzleData, selectedIdx, applyDigit, eraseSelected, handleUndo]);

  const handleSizeChange = (nextSize: SudokuSize) => {
    setSize(nextSize);
    createNewPuzzle(nextSize, difficulty);
  };

  const handleDifficultyChange = (nextDiff: SudokuDifficulty) => {
    setDifficulty(nextDiff);
    createNewPuzzle(size, nextDiff);
  };

  const handleCopyString = async (kind: 'puzzle' | 'solution') => {
    if (!puzzleData) return;
    const text =
      kind === 'puzzle' ? puzzleData.puzzleString : boardToString(puzzleData.solution);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(kind);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Fallback ignored if clipboard denied
    }
  };

  const buildPrintablePack = (): SudokuPuzzle[] => {
    if (!puzzleData) return [];
    if (printLayout === '1-up') return [puzzleData];
    const pack: SudokuPuzzle[] = [puzzleData];
    for (let i = 1; i < 4; i++) {
      pack.push(generateSudokuPuzzle(puzzleData.size, puzzleData.difficulty));
    }
    return pack;
  };

  const buildPrintLabels = () => ({
    sheetTitle: t('printSheetTitle'),
    answerKeyTitle: t('printAnswerKeyTitle'),
    difficultyLabel: t(`diff_${difficulty}`),
    puzzlePrefix: t('printPuzzlePrefix'),
    cluesLabel: t('printCluesLabel'),
    footerText: 'randomgroup.org/sudoku-generator',
  });

  const handleExportSvg = () => {
    if (!puzzleData) return;
    const pack = buildPrintablePack();
    const svg = renderPrintableSudokuSvg(pack, printLayout, includeAnswers, buildPrintLabels());
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    downloadBlob(
      blob,
      `sudoku-${puzzleData.size}x${puzzleData.size}-${difficulty}-${printLayout}.svg`
    );
  };

  const handleExportPng = () => {
    if (!puzzleData) return;
    const pack = buildPrintablePack();
    const dataUrl = renderPrintableSudokuPngDataUrl(
      pack,
      printLayout,
      includeAnswers,
      buildPrintLabels()
    );
    if (!dataUrl) return;
    downloadDataUrl(
      dataUrl,
      `sudoku-${puzzleData.size}x${puzzleData.size}-${difficulty}-${printLayout}.png`
    );
  };

  const totalCells = size * size;
  const gridColsClass =
    size === 9 ? 'grid-cols-9' : size === 6 ? 'grid-cols-6' : 'grid-cols-4';
  const noteGridColsClass =
    size === 9 ? 'grid-cols-3' : size === 6 ? 'grid-cols-3' : 'grid-cols-2';
  const digitsList = useMemo(() => Array.from({ length: size }, (_, i) => i + 1), [size]);

  return (
    <div className="space-y-6 min-w-0">
      {/* Controls Card */}
      <div className="card p-4 sm:p-5 bg-white space-y-4 min-w-0">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 min-w-0">
          {/* Size & Difficulty */}
          <div className="space-y-3 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                {t('gridSizeLabel')}
              </span>
              <div className="inline-flex flex-wrap gap-1.5" role="group" aria-label={t('gridSizeLabel')}>
                {SIZES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    dir="ltr"
                    onClick={() => handleSizeChange(s)}
                    className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors border ${
                      size === s
                        ? 'bg-primary-600 text-white border-primary-600 shadow-sm'
                        : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100'
                    }`}
                  >
                    {s}×{s}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                {t('difficultyLabel')}
              </span>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('difficultyLabel')}>
                {DIFFICULTIES.map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    dir="auto"
                    onClick={() => handleDifficultyChange(diff)}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors border ${
                      difficulty === diff
                        ? 'bg-primary-600 text-white border-primary-600 shadow-sm'
                        : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100'
                    }`}
                  >
                    {t(`diff_${diff}`)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Primary Generate CTA */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => createNewPuzzle(size, difficulty)}
              className="btn-primary px-4 py-2.5 text-sm font-semibold w-full sm:w-auto"
            >
              {t('newPuzzleButton')}
            </button>
          </div>
        </div>

        {/* Live Telemetry Bar */}
        <div
          aria-live="polite"
          className="pt-3 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-neutral-600 min-w-0"
        >
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 border border-primary-200/70 px-2.5 py-0.5 text-primary-800 font-medium">
              <span dir="auto">{t('cluesBadgeLabel')}:</span>
              <strong dir="ltr" className="tabular-nums">
                {puzzleData ? `${puzzleData.cluesCount}/${totalCells}` : '—'}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-2.5 py-0.5 text-neutral-700 font-medium">
              <span dir="auto">{t('progressLabel')}:</span>
              <strong dir="ltr" className="tabular-nums">
                {puzzleData ? `${filledCount}/${totalCells}` : '—'}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/70 px-2.5 py-0.5 text-emerald-800 font-medium">
              <span dir="auto">{t('uniqueBadge')}</span>
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="inline-flex items-center gap-1.5 text-neutral-700 font-medium">
              <span dir="auto">{t('timerLabel')}:</span>
              <code dir="ltr" className="font-mono font-bold text-neutral-900 tabular-nums">
                {formatTimer(elapsedSeconds)}
              </code>
            </span>
          </div>
          <span className="sr-only">{statusAnnouncement}</span>
        </div>
      </div>

      {/* Main Workspace: Interactive Board + Pad / Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start min-w-0">
        {/* Left/Center: Sudoku Board */}
        <div className="lg:col-span-7 card p-3 sm:p-5 bg-white space-y-4 min-w-0">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <h2 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
              {showSolution ? t('solutionViewHeading') : t('boardHeading')}
            </h2>
            <button
              type="button"
              onClick={() => setShowSolution((prev) => !prev)}
              disabled={!puzzleData}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors shrink-0 ${
                showSolution
                  ? 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100'
                  : 'bg-neutral-50 border-neutral-200 text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              {showSolution ? t('hideSolutionButton') : t('showSolutionButton')}
            </button>
          </div>

          {isSolved && !showSolution && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900 flex flex-wrap items-center justify-between gap-2"
            >
              <span dir="auto" className="font-semibold">
                {t('solvedBanner', { time: formatTimer(elapsedSeconds), hints: hintsUsed })}
              </span>
              <button
                type="button"
                onClick={() => createNewPuzzle(size, difficulty)}
                className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors"
              >
                {t('playAnotherButton')}
              </button>
            </div>
          )}

          {/* Responsive Square Board (always LTR so row/col/box math matches standard notation) */}
          <div
            dir="ltr"
            role="grid"
            aria-label={t('boardAriaLabel', { size: `${size}×${size}` })}
            className={`w-full max-w-[420px] mx-auto aspect-square grid ${gridColsClass} border-2 border-neutral-900 rounded-md overflow-hidden bg-white select-none`}
          >
            {puzzleData
              ? activeBoard.map((cellVal, idx) => {
                  const r = Math.floor(idx / puzzleData.size);
                  const c = idx % puzzleData.size;
                  const isGiven = puzzleData.puzzle[idx] !== 0;
                  const isSelected = selectedIdx === idx;
                  const isPeer = !isSelected && selectedPeers.has(idx);
                  const isSameNumber =
                    !isSelected && selectedDigit > 0 && cellVal === selectedDigit;
                  const isWrongEntry =
                    highlightErrors &&
                    !showSolution &&
                    !isGiven &&
                    cellVal !== 0 &&
                    (conflictSet.has(idx) || cellVal !== puzzleData.solution[idx]);
                  const isGivenConflict =
                    highlightErrors && !showSolution && isGiven && conflictSet.has(idx);

                  const borderRight =
                    c === puzzleData.size - 1
                      ? ''
                      : (c + 1) % puzzleData.boxCols === 0
                        ? 'border-r-2 border-r-neutral-900'
                        : 'border-r border-r-neutral-300';
                  const borderBottom =
                    r === puzzleData.size - 1
                      ? ''
                      : (r + 1) % puzzleData.boxRows === 0
                        ? 'border-b-2 border-b-neutral-900'
                        : 'border-b border-b-neutral-300';

                  let bgClass = isGiven ? 'bg-neutral-100/80' : 'bg-white';
                  if (isPeer) bgClass = isGiven ? 'bg-primary-50/90' : 'bg-primary-50/55';
                  if (isSameNumber) bgClass = 'bg-amber-100/80';
                  if (isWrongEntry || isGivenConflict) bgClass = 'bg-red-100';
                  if (isSelected) bgClass = 'bg-primary-100';

                  let textClass = isGiven
                    ? 'font-bold text-neutral-900'
                    : showSolution
                      ? 'font-semibold text-primary-700'
                      : 'font-semibold text-primary-700';
                  if (isWrongEntry || isGivenConflict) {
                    textClass = 'font-bold text-red-700';
                  }

                  const cellNotes = notes[idx] ?? 0;
                  const digitSizeClass =
                    size === 9
                      ? 'text-base min-[380px]:text-lg sm:text-xl'
                      : size === 6
                        ? 'text-xl sm:text-2xl'
                        : 'text-2xl sm:text-3xl';

                  return (
                    <button
                      key={idx}
                      type="button"
                      role="gridcell"
                      aria-selected={isSelected}
                      aria-label={`R${r + 1}C${c + 1}: ${cellVal || 0}`}
                      onClick={() => setSelectedIdx(idx)}
                      className={`relative flex items-center justify-center p-0 transition-colors focus:outline-none ${borderRight} ${borderBottom} ${bgClass} ${
                        isSelected ? 'ring-2 ring-inset ring-primary-600 z-10' : ''
                      }`}
                    >
                      {cellVal !== 0 ? (
                        <span className={`${digitSizeClass} leading-none tabular-nums ${textClass}`}>
                          {cellVal}
                        </span>
                      ) : cellNotes !== 0 && !showSolution ? (
                        <span
                          className={`grid ${noteGridColsClass} w-full h-full p-[1px] items-center justify-items-center`}
                        >
                          {digitsList.map((d) => {
                            const hasNote = (cellNotes & (1 << (d - 1))) !== 0;
                            return (
                              <span
                                key={d}
                                className={`text-[8px] min-[380px]:text-[9px] sm:text-[10px] leading-none font-medium tabular-nums ${
                                  hasNote
                                    ? selectedDigit === d
                                      ? 'text-primary-700 font-bold'
                                      : 'text-neutral-500'
                                    : 'opacity-0'
                                }`}
                              >
                                {d}
                              </span>
                            );
                          })}
                        </span>
                      ) : null}
                    </button>
                  );
                })
              : Array.from({ length: totalCells }, (_, idx) => (
                  <div key={idx} className="border border-neutral-200 bg-neutral-50 animate-pulse" />
                ))}
          </div>

          <p dir="auto" className="text-xs text-neutral-500 text-center break-words">
            {t('keyboardHint')}
          </p>
        </div>

        {/* Right Column: Number Pad, Assist Tools & Printable Export */}
        <div className="lg:col-span-5 space-y-4 min-w-0">
          {/* Interactive Number Pad & Assists */}
          <div className="card p-4 bg-white space-y-4 min-w-0">
            <h2 dir="auto" className="text-sm font-bold text-neutral-900">
              {t('padHeading')}
            </h2>

            {/* Digit buttons (always LTR) */}
            <div dir="ltr" className="grid grid-cols-5 gap-2">
              {digitsList.map((d) => {
                const done = (digitCounts.get(d) ?? 0) >= size;
                return (
                  <button
                    key={d}
                    type="button"
                    disabled={!puzzleData || showSolution || isSolved}
                    onClick={() => applyDigit(d)}
                    className={`h-11 rounded-xl border text-base sm:text-lg font-bold tabular-nums transition-colors flex flex-col items-center justify-center ${
                      done
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : 'bg-neutral-50 border-neutral-200 text-neutral-900 hover:bg-primary-50 hover:border-primary-300'
                    } disabled:opacity-50`}
                  >
                    <span>{d}</span>
                  </button>
                );
              })}
              <button
                type="button"
                disabled={!puzzleData || showSolution || isSolved || selectedIdx === null}
                onClick={eraseSelected}
                className="h-11 rounded-xl border border-neutral-200 bg-neutral-50 text-xs font-semibold text-neutral-700 hover:bg-red-50 hover:border-red-200 hover:text-red-700 transition-colors disabled:opacity-50 px-1"
              >
                {t('eraseButton')}
              </button>
            </div>

            {/* Assist actions */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={notesMode}
                onClick={() => setNotesMode((prev) => !prev)}
                className={`px-3 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors ${
                  notesMode
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100'
                }`}
              >
                {notesMode ? t('notesOnButton') : t('notesOffButton')}
              </button>

              <button
                type="button"
                aria-pressed={highlightErrors}
                onClick={() => setHighlightErrors((prev) => !prev)}
                className={`px-3 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors ${
                  highlightErrors
                    ? 'bg-primary-50 text-primary-800 border-primary-300'
                    : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100'
                }`}
              >
                {highlightErrors ? t('errorsOnButton') : t('errorsOffButton')}
              </button>

              <button
                type="button"
                disabled={!puzzleData || showSolution || isSolved}
                onClick={handleHint}
                className="px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 text-xs sm:text-sm font-semibold text-neutral-800 hover:bg-amber-50 hover:border-amber-300 transition-colors disabled:opacity-50"
              >
                {t('hintButton', { count: hintsUsed })}
              </button>

              <button
                type="button"
                disabled={undoStack.length === 0 || showSolution}
                onClick={handleUndo}
                className="px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 text-xs sm:text-sm font-semibold text-neutral-800 hover:bg-neutral-100 transition-colors disabled:opacity-50"
              >
                {t('undoButton')}
              </button>
            </div>

            <button
              type="button"
              disabled={!puzzleData}
              onClick={handleResetBoard}
              className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-white text-xs sm:text-sm font-medium text-neutral-600 hover:bg-neutral-50 transition-colors disabled:opacity-50"
            >
              {t('resetBoardButton')}
            </button>
          </div>

          {/* Printable A4 Export Card */}
          <div className="card p-4 bg-white space-y-3 min-w-0">
            <h2 dir="auto" className="text-sm font-bold text-neutral-900">
              {t('printExportHeading')}
            </h2>

            <div className="grid grid-cols-2 gap-2" role="group" aria-label={t('printLayoutLabel')}>
              <button
                type="button"
                onClick={() => setPrintLayout('1-up')}
                className={`px-2.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                  printLayout === '1-up'
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100'
                }`}
              >
                {t('layout1Up')}
              </button>
              <button
                type="button"
                onClick={() => setPrintLayout('4-up')}
                className={`px-2.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                  printLayout === '4-up'
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100'
                }`}
              >
                {t('layout4Up')}
              </button>
            </div>

            <label className="flex items-center gap-2 text-xs sm:text-sm text-neutral-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeAnswers}
                onChange={(e) => setIncludeAnswers(e.target.checked)}
                className="rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
              />
              <span dir="auto">{t('includeAnswersLabel')}</span>
            </label>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!puzzleData}
                onClick={handleExportPng}
                className="px-3 py-2 rounded-xl bg-neutral-900 text-white text-xs sm:text-sm font-semibold hover:bg-neutral-800 transition-colors disabled:opacity-50"
              >
                {t('downloadPngButton')}
              </button>
              <button
                type="button"
                disabled={!puzzleData}
                onClick={handleExportSvg}
                className="px-3 py-2 rounded-xl border border-neutral-300 bg-white text-neutral-900 text-xs sm:text-sm font-semibold hover:bg-neutral-50 transition-colors disabled:opacity-50"
              >
                {t('downloadSvgButton')}
              </button>
            </div>
          </div>

          {/* 81-char / 36-char / 16-char String Export */}
          <div className="card p-4 bg-white space-y-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <h2 dir="auto" className="text-sm font-bold text-neutral-900">
                {t('stringHeading', { length: totalCells })}
              </h2>
            </div>
            <div
              dir="ltr"
              className="rounded-lg border border-neutral-200 bg-neutral-50 p-2.5 font-mono text-[11px] leading-relaxed text-neutral-700 break-all select-all"
            >
              {puzzleData ? puzzleData.puzzleString : '0'.repeat(totalCells)}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!puzzleData}
                onClick={() => handleCopyString('puzzle')}
                className="px-3 py-1.5 rounded-lg border border-neutral-200 bg-neutral-50 text-xs font-semibold text-neutral-800 hover:bg-neutral-100 transition-colors"
              >
                {copiedKey === 'puzzle' ? t('copiedLabel') : t('copyPuzzleString')}
              </button>
              <button
                type="button"
                disabled={!puzzleData}
                onClick={() => handleCopyString('solution')}
                className="px-3 py-1.5 rounded-lg border border-neutral-200 bg-neutral-50 text-xs font-semibold text-neutral-800 hover:bg-neutral-100 transition-colors"
              >
                {copiedKey === 'solution' ? t('copiedLabel') : t('copySolutionString')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
