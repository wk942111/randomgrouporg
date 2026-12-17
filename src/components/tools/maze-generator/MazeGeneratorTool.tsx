'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  DIR_E,
  DIR_N,
  DIR_S,
  DIR_W,
  MAX_MAZE_SIZE,
  MIN_MAZE_SIZE,
  type MazeAlgorithm,
  type MazeData,
  buildMazeSvgString,
  buildPolylinePoints,
  buildWallPathData,
  clampMazeSize,
  createRandomSeed,
  drawMazeToCanvas,
  generateMaze,
  normalizeSeed,
} from '@/utils/maze';

const SIZE_PRESETS = [10, 15, 25, 35] as const;
const ALGORITHMS: readonly MazeAlgorithm[] = ['dfs', 'prim', 'kruskal', 'wilson'];
const INITIAL_SEED = 'RGP15DFS';
const FOG_RADIUS_SQ = 6.25; // radius = 2.5 cells

function formatElapsed(ms: number): string {
  const totalTenths = Math.floor(ms / 100);
  const tenths = totalTenths % 10;
  const totalSeconds = Math.floor(totalTenths / 10);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60);
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return `${mm}:${ss}.${tenths}`;
}

export function MazeGeneratorTool() {
  const t = useTranslations('tools.mazeGenerator.ui');

  const [cols, setCols] = useState<number>(15);
  const [rows, setRows] = useState<number>(15);
  const [algorithm, setAlgorithm] = useState<MazeAlgorithm>('dfs');
  const [seedInput, setSeedInput] = useState<string>(INITIAL_SEED);
  const [maze, setMaze] = useState<MazeData>(() => generateMaze(15, 15, 'dfs', INITIAL_SEED));

  const [showSolution, setShowSolution] = useState<boolean>(false);
  const [playActive, setPlayActive] = useState<boolean>(false);
  const [fogEnabled, setFogEnabled] = useState<boolean>(false);
  const [playerPos, setPlayerPos] = useState<number>(0);
  const [trail, setTrail] = useState<number[]>([0]);
  const [visitedSet, setVisitedSet] = useState<Set<number>>(() => new Set([0]));
  const [steps, setSteps] = useState<number>(0);
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [solved, setSolved] = useState<boolean>(false);
  const [copiedSeed, setCopiedSeed] = useState<boolean>(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const startTimeRef = useRef<number>(0);

  const resetRunState = useCallback((nextStart: number) => {
    setPlayerPos(nextStart);
    setTrail([nextStart]);
    setVisitedSet(new Set([nextStart]));
    setSteps(0);
    setElapsedMs(0);
    setTimerRunning(false);
    setSolved(false);
    startTimeRef.current = 0;
  }, []);

  const rebuildMaze = useCallback(
    (nextCols: number, nextRows: number, nextAlgo: MazeAlgorithm, nextSeed?: string) => {
      const safeCols = clampMazeSize(nextCols);
      const safeRows = clampMazeSize(nextRows);
      const finalSeed = normalizeSeed(nextSeed ?? '') || createRandomSeed();
      const created = generateMaze(safeCols, safeRows, nextAlgo, finalSeed);
      setCols(safeCols);
      setRows(safeRows);
      setAlgorithm(nextAlgo);
      setSeedInput(created.seed);
      setMaze(created);
      resetRunState(created.start);
    },
    [resetRunState]
  );

  const handleGenerateNew = useCallback(() => {
    const freshSeed = createRandomSeed();
    rebuildMaze(cols, rows, algorithm, freshSeed);
  }, [algorithm, cols, rebuildMaze, rows]);

  const handleApplySeed = useCallback(() => {
    const clean = normalizeSeed(seedInput);
    rebuildMaze(cols, rows, algorithm, clean || createRandomSeed());
  }, [algorithm, cols, rebuildMaze, rows, seedInput]);

  const handleSelectPreset = useCallback(
    (size: number) => {
      rebuildMaze(size, size, algorithm, createRandomSeed());
    },
    [algorithm, rebuildMaze]
  );

  const handleSelectAlgorithm = useCallback(
    (nextAlgo: MazeAlgorithm) => {
      rebuildMaze(cols, rows, nextAlgo, maze.seed);
    },
    [cols, maze.seed, rebuildMaze, rows]
  );

  const movePlayer = useCallback(
    (dirBit: number) => {
      if (solved) return;
      const mask = maze.cells[playerPos];
      if ((mask & dirBit) === 0) return;

      let nextPos = playerPos;
      if (dirBit === DIR_N) nextPos = playerPos - maze.cols;
      else if (dirBit === DIR_E) nextPos = playerPos + 1;
      else if (dirBit === DIR_S) nextPos = playerPos + maze.cols;
      else if (dirBit === DIR_W) nextPos = playerPos - 1;

      if (nextPos < 0 || nextPos >= maze.cells.length) return;

      if (!playActive) setPlayActive(true);

      if (!timerRunning) {
        startTimeRef.current = Date.now() - elapsedMs;
        setTimerRunning(true);
      }

      setPlayerPos(nextPos);
      setSteps((prev) => prev + 1);
      setVisitedSet((prev) => {
        if (prev.has(nextPos)) return prev;
        const copy = new Set(prev);
        copy.add(nextPos);
        return copy;
      });
      setTrail((prev) => {
        if (prev.length >= 2 && prev[prev.length - 2] === nextPos) {
          return prev.slice(0, -1);
        }
        return [...prev, nextPos];
      });

      if (nextPos === maze.end) {
        if (startTimeRef.current > 0) {
          setElapsedMs(Date.now() - startTimeRef.current);
        }
        setTimerRunning(false);
        setSolved(true);
      }
    },
    [elapsedMs, maze.cells, maze.cols, maze.end, playActive, playerPos, solved, timerRunning]
  );

  // Live run timer
  useEffect(() => {
    if (!timerRunning || solved) return;
    const id = window.setInterval(() => {
      if (startTimeRef.current > 0) {
        setElapsedMs(Date.now() - startTimeRef.current);
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [solved, timerRunning]);

  // Keyboard navigation when Play Mode is active or stage has focus
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isEditing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isEditing) return;

      const stageFocused =
        stageRef.current !== null &&
        (document.activeElement === stageRef.current || stageRef.current.contains(document.activeElement));

      if (!playActive && !stageFocused) return;

      const key = event.key;
      if (key === 'ArrowUp' || key === 'w' || key === 'W') {
        event.preventDefault();
        movePlayer(DIR_N);
      } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
        event.preventDefault();
        movePlayer(DIR_E);
      } else if (key === 'ArrowDown' || key === 's' || key === 'S') {
        event.preventDefault();
        movePlayer(DIR_S);
      } else if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
        event.preventDefault();
        movePlayer(DIR_W);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [movePlayer, playActive]);

  const handleCopySeed = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(maze.seed);
      setCopiedSeed(true);
      window.setTimeout(() => setCopiedSeed(false), 1800);
    } catch {
      setCopiedSeed(false);
    }
  }, [maze.seed]);

  const handleDownloadSvg = useCallback(() => {
    const svg = buildMazeSvgString(maze, { showSolution, cellSize: 24, padding: 16 });
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `maze-${maze.cols}x${maze.rows}-${maze.algorithm}-${maze.seed}.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }, [maze, showSolution]);

  const handleDownloadPng = useCallback(() => {
    const canvas = document.createElement('canvas');
    drawMazeToCanvas(canvas, maze, { showSolution, cellSize: 28, padding: 20 });
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `maze-${maze.cols}x${maze.rows}-${maze.algorithm}-${maze.seed}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    }, 'image/png');
  }, [maze, showSolution]);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  // SVG rendering geometry
  const cellSize = useMemo(() => {
    const maxDim = Math.max(maze.cols, maze.rows);
    if (maxDim <= 12) return 32;
    if (maxDim <= 20) return 24;
    if (maxDim <= 30) return 18;
    return 14;
  }, [maze.cols, maze.rows]);

  const padding = 14;
  const svgWidth = maze.cols * cellSize + padding * 2;
  const svgHeight = maze.rows * cellSize + padding * 2;
  const wallStroke = Math.max(1.8, Math.round(cellSize * 0.11 * 10) / 10);

  const wallPath = useMemo(() => buildWallPathData(maze, cellSize, padding), [cellSize, maze]);

  const solutionPoints = useMemo(
    () => (showSolution ? buildPolylinePoints(maze.solutionPath, maze.cols, cellSize, padding) : ''),
    [cellSize, maze.cols, maze.solutionPath, showSolution]
  );

  const trailPoints = useMemo(
    () => (trail.length > 1 ? buildPolylinePoints(trail, maze.cols, cellSize, padding) : ''),
    [cellSize, maze.cols, trail]
  );

  const fogCells = useMemo(() => {
    if (!fogEnabled || !playActive) return [];
    const pr = Math.floor(playerPos / maze.cols);
    const pc = playerPos % maze.cols;
    const overlays: Array<{ idx: number; x: number; y: number; explored: boolean }> = [];
    const total = maze.cols * maze.rows;

    for (let idx = 0; idx < total; idx++) {
      const r = Math.floor(idx / maze.cols);
      const c = idx % maze.cols;
      const distSq = (r - pr) * (r - pr) + (c - pc) * (c - pc);
      if (distSq > FOG_RADIUS_SQ) {
        overlays.push({
          idx,
          x: padding + c * cellSize,
          y: padding + r * cellSize,
          explored: visitedSet.has(idx),
        });
      }
    }
    return overlays;
  }, [cellSize, fogEnabled, maze.cols, maze.rows, playActive, playerPos, visitedSet]);

  const playerRow = Math.floor(playerPos / maze.cols);
  const playerCol = playerPos % maze.cols;
  const optimalSteps = Math.max(0, maze.solutionPath.length - 1);

  return (
    <div className="space-y-5 min-w-0">
      {/* Controls Panel */}
      <div className="card p-4 sm:p-5 bg-white space-y-5 print:hidden min-w-0">
        {/* Size Controls & Presets */}
        <div className="space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <span dir="auto" className="text-sm font-semibold text-neutral-800">
              {t('gridSizeLabel')}
            </span>
            <div className="flex flex-wrap items-center gap-1.5" dir="ltr">
              {SIZE_PRESETS.map((size) => {
                const active = cols === size && rows === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => handleSelectPreset(size)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold border transition-colors ${
                      active
                        ? 'border-primary-600 bg-primary-600 text-white'
                        : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    {size}&times;{size}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
            <label className="block rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span dir="auto" className="text-xs font-medium text-neutral-700">
                  {t('widthLabel')}
                </span>
                <span dir="ltr" className="text-xs font-bold text-primary-700 tabular-nums">
                  {cols}
                </span>
              </div>
              <input
                type="range"
                min={MIN_MAZE_SIZE}
                max={MAX_MAZE_SIZE}
                value={cols}
                onChange={(e) => {
                  const next = clampMazeSize(Number(e.target.value));
                  setCols(next);
                  rebuildMaze(next, rows, algorithm, maze.seed);
                }}
                className="w-full accent-primary-600"
              />
            </label>

            <label className="block rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span dir="auto" className="text-xs font-medium text-neutral-700">
                  {t('heightLabel')}
                </span>
                <span dir="ltr" className="text-xs font-bold text-primary-700 tabular-nums">
                  {rows}
                </span>
              </div>
              <input
                type="range"
                min={MIN_MAZE_SIZE}
                max={MAX_MAZE_SIZE}
                value={rows}
                onChange={(e) => {
                  const next = clampMazeSize(Number(e.target.value));
                  setRows(next);
                  rebuildMaze(cols, next, algorithm, maze.seed);
                }}
                className="w-full accent-primary-600"
              />
            </label>
          </div>
        </div>

        {/* Algorithm Selector */}
        <div className="space-y-2 min-w-0">
          <span dir="auto" className="block text-sm font-semibold text-neutral-800">
            {t('algorithmLabel')}
          </span>
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-2 min-w-0">
            {ALGORITHMS.map((algo) => {
              const active = algorithm === algo;
              return (
                <button
                  key={algo}
                  type="button"
                  onClick={() => handleSelectAlgorithm(algo)}
                  aria-pressed={active}
                  className={`rounded-xl border p-2.5 text-start transition-colors min-w-0 ${
                    active
                      ? 'border-primary-600 bg-primary-50/80 text-primary-900 ring-1 ring-primary-500/30'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  <div dir="auto" className="text-sm font-semibold break-words">
                    {t(`algorithms.${algo}.name`)}
                  </div>
                  <div dir="auto" className="mt-0.5 text-xs text-neutral-500 break-words">
                    {t(`algorithms.${algo}.hint`)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Seed & Primary Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end min-w-0">
          <div className="lg:col-span-6 space-y-1.5 min-w-0">
            <label htmlFor="maze-seed-input" dir="auto" className="block text-xs font-semibold text-neutral-700">
              {t('seedLabel')}
            </label>
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 min-w-0">
              <input
                id="maze-seed-input"
                type="text"
                dir="ltr"
                maxLength={32}
                value={seedInput}
                onChange={(e) => setSeedInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleApplySeed();
                  }
                }}
                placeholder={t('seedPlaceholder')}
                className="flex-1 min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-mono text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
              <button
                type="button"
                onClick={handleApplySeed}
                className="rounded-lg border border-neutral-300 bg-neutral-50 px-3 py-2 text-xs font-semibold text-neutral-800 hover:bg-neutral-100 whitespace-nowrap"
              >
                {t('applySeed')}
              </button>
              <button
                type="button"
                onClick={handleCopySeed}
                className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 whitespace-nowrap"
              >
                {copiedSeed ? t('seedCopied') : t('copySeed')}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-wrap items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={handleGenerateNew}
              className="flex-1 sm:flex-none rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 transition-colors"
            >
              {t('generateButton')}
            </button>
            <button
              type="button"
              onClick={() => setShowSolution((prev) => !prev)}
              aria-pressed={showSolution}
              className={`rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                showSolution
                  ? 'border-red-500 bg-red-50 text-red-700'
                  : 'border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-50'
              }`}
            >
              {showSolution ? t('hideSolution') : t('showSolution')}
            </button>
            <button
              type="button"
              onClick={() => {
                setPlayActive((prev) => {
                  const next = !prev;
                  if (next && stageRef.current) {
                    stageRef.current.focus();
                  }
                  return next;
                });
              }}
              aria-pressed={playActive}
              className={`rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                playActive
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                  : 'border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-50'
              }`}
            >
              {playActive ? t('exitPlayMode') : t('enterPlayMode')}
            </button>
          </div>
        </div>

        {/* Export & Play Modifiers Toolbar */}
        <div className="pt-3 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <label className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-medium text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={fogEnabled}
                onChange={(e) => {
                  setFogEnabled(e.target.checked);
                  if (e.target.checked && !playActive) setPlayActive(true);
                }}
                className="rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
              />
              <span dir="auto">{t('fogOfWar')}</span>
            </label>
            <button
              type="button"
              onClick={() => resetRunState(maze.start)}
              className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
            >
              {t('resetRun')}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-50"
            >
              {t('downloadSvg')}
            </button>
            <button
              type="button"
              onClick={handleDownloadPng}
              className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-50"
            >
              {t('downloadPng')}
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-50"
            >
              {t('printMaze')}
            </button>
          </div>
        </div>
      </div>

      {/* Live Stats & Status Strip */}
      <div
        aria-live="polite"
        className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 min-w-0"
      >
        <div className="rounded-xl border border-neutral-200 bg-white p-3 min-w-0">
          <div dir="auto" className="text-xs text-neutral-500 break-words">
            {t('statDimensions')}
          </div>
          <div dir="ltr" className="mt-0.5 text-sm sm:text-base font-bold text-neutral-900 tabular-nums">
            {maze.cols} &times; {maze.rows}
          </div>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-3 min-w-0">
          <div dir="auto" className="text-xs text-neutral-500 break-words">
            {t('statShortestPath')}
          </div>
          <div dir="ltr" className="mt-0.5 text-sm sm:text-base font-bold text-primary-700 tabular-nums">
            {t('stepsCount', { count: optimalSteps })}
          </div>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-3 min-w-0">
          <div dir="auto" className="text-xs text-neutral-500 break-words">
            {t('statDeadEnds')}
          </div>
          <div dir="ltr" className="mt-0.5 text-sm sm:text-base font-bold text-neutral-900 tabular-nums">
            {maze.deadEnds} ({maze.deadEndRatio}%)
          </div>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-3 min-w-0">
          <div dir="auto" className="text-xs text-neutral-500 break-words">
            {t('statPlayProgress')}
          </div>
          <div dir="ltr" className="mt-0.5 text-sm sm:text-base font-bold text-emerald-700 tabular-nums">
            {formatElapsed(elapsedMs)} · {t('stepsCount', { count: steps })}
          </div>
        </div>
      </div>

      {/* Victory Banner */}
      {solved && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900 flex flex-wrap items-center justify-between gap-2 min-w-0"
        >
          <span dir="auto" className="break-words">
            {t('victoryMessage', {
              time: formatElapsed(elapsedMs),
              steps,
              optimal: optimalSteps,
            })}
          </span>
          <button
            type="button"
            onClick={handleGenerateNew}
            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            {t('playNextMaze')}
          </button>
        </div>
      )}

      {/* Maze Canvas & Touch D-Pad */}
      <div
        ref={stageRef}
        tabIndex={0}
        aria-label={t('canvasAriaLabel')}
        className="card p-3 sm:p-5 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/40 min-w-0 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500 min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500" aria-hidden="true" />
              <span dir="auto">{t('legendStart')}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-amber-500" aria-hidden="true" />
              <span dir="auto">{t('legendExit')}</span>
            </span>
            {showSolution && (
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-1.5 w-4 rounded bg-red-500" aria-hidden="true" />
                <span dir="auto">{t('legendSolution')}</span>
              </span>
            )}
          </div>
          <span dir="ltr" className="font-mono text-neutral-600">
            #{maze.seed}
          </span>
        </div>

        {/* Maze SVG (strictly NO dir attribute on <svg>) */}
        <div dir="ltr" className="w-full overflow-x-auto flex justify-center">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-full max-w-[640px] h-auto select-none block"
            role="img"
            aria-label={t('svgAriaLabel', {
              cols: maze.cols,
              rows: maze.rows,
              algorithm: t(`algorithms.${maze.algorithm}.name`),
            })}
          >
            <rect width={svgWidth} height={svgHeight} fill="#ffffff" />

            {/* Visited Trail */}
            {playActive && trailPoints && (
              <polyline
                points={trailPoints}
                fill="none"
                stroke="#3b82f6"
                strokeWidth={Math.max(2, cellSize * 0.24)}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.45"
              />
            )}

            {/* BFS Shortest Path Solution */}
            {showSolution && solutionPoints && (
              <polyline
                points={solutionPoints}
                fill="none"
                stroke="#ef4444"
                strokeWidth={Math.max(2, cellSize * 0.22)}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={`${Math.max(4, cellSize * 0.28)} ${Math.max(3, cellSize * 0.18)}`}
                opacity="0.9"
              />
            )}

            {/* Start & Exit Markers */}
            <circle
              cx={padding + cellSize * 0.5}
              cy={padding + cellSize * 0.5}
              r={Math.max(3.5, cellSize * 0.28)}
              fill="#10b981"
            />
            <circle
              cx={padding + (maze.cols - 0.5) * cellSize}
              cy={padding + (maze.rows - 0.5) * cellSize}
              r={Math.max(3.5, cellSize * 0.28)}
              fill="#f59e0b"
            />

            {/* Player Avatar */}
            {playActive && (
              <circle
                cx={padding + (playerCol + 0.5) * cellSize}
                cy={padding + (playerRow + 0.5) * cellSize}
                r={Math.max(4, cellSize * 0.32)}
                fill="#2563eb"
                stroke="#ffffff"
                strokeWidth={Math.max(1.5, cellSize * 0.09)}
              />
            )}

            {/* Maze Walls */}
            <path
              d={wallPath}
              fill="none"
              stroke="#0f172a"
              strokeWidth={wallStroke}
              strokeLinecap="square"
              strokeLinejoin="miter"
            />

            {/* Optional Fog of War Overlay */}
            {fogEnabled && playActive && (
              <g>
                {fogCells.map((cell) => (
                  <rect
                    key={cell.idx}
                    x={cell.x}
                    y={cell.y}
                    width={cellSize + 0.5}
                    height={cellSize + 0.5}
                    fill={cell.explored ? 'rgba(15, 23, 42, 0.58)' : '#0f172a'}
                  />
                ))}
              </g>
            )}
          </svg>
        </div>

        {/* Touch D-Pad & Keyboard Hint */}
        <div className="pt-3 border-t border-neutral-100 flex flex-col sm:flex-row items-center justify-between gap-3 print:hidden min-w-0">
          <p dir="auto" className="text-xs text-neutral-600 break-words text-center sm:text-start">
            {t('controlsHint')}
          </p>
          <div dir="ltr" className="grid grid-cols-3 gap-1.5 w-[138px] shrink-0">
            <div />
            <button
              type="button"
              onClick={() => movePlayer(DIR_N)}
              aria-label={t('moveUp')}
              className="h-10 rounded-lg border border-neutral-300 bg-neutral-50 text-sm font-bold text-neutral-800 hover:bg-neutral-100 active:bg-primary-100"
            >
              &#8593;
            </button>
            <div />
            <button
              type="button"
              onClick={() => movePlayer(DIR_W)}
              aria-label={t('moveLeft')}
              className="h-10 rounded-lg border border-neutral-300 bg-neutral-50 text-sm font-bold text-neutral-800 hover:bg-neutral-100 active:bg-primary-100"
            >
              &#8592;
            </button>
            <button
              type="button"
              onClick={() => movePlayer(DIR_S)}
              aria-label={t('moveDown')}
              className="h-10 rounded-lg border border-neutral-300 bg-neutral-50 text-sm font-bold text-neutral-800 hover:bg-neutral-100 active:bg-primary-100"
            >
              &#8595;
            </button>
            <button
              type="button"
              onClick={() => movePlayer(DIR_E)}
              aria-label={t('moveRight')}
              className="h-10 rounded-lg border border-neutral-300 bg-neutral-50 text-sm font-bold text-neutral-800 hover:bg-neutral-100 active:bg-primary-100"
            >
              &#8594;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
