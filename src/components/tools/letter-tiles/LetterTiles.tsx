'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText } from '@/utils/download';
import {
  ALPHABET_LETTERS,
  RACK_SIZES,
  buildSpelledWord,
  computeBagDistribution,
  computeTileRatio,
  computeWordPoints,
  createShuffledBag,
  drawFromBag,
  exchangeRackTiles,
  getInitialBagSize,
  getTileDisplayLabel,
  isVowelTile,
  moveTileInList,
  shuffleTiles,
  type BagMode,
  type LetterTile,
  type RackSize,
} from '@/utils/letterTilesBag';

interface WordHistoryEntry {
  id: string;
  word: string;
  points: number;
  tileCount: number;
}

function getTileColorClasses(
  tile: LetterTile,
  phonicsColors: boolean,
  isSelected: boolean
): string {
  if (isSelected) {
    return 'border-primary-600 bg-primary-50 text-primary-900 ring-2 ring-primary-500/40 shadow-md -translate-y-0.5';
  }

  if (tile.category === 'blank') {
    return 'border-amber-400 border-dashed bg-amber-50 text-amber-900 hover:border-amber-500';
  }

  if (phonicsColors) {
    if (tile.category === 'vowelDigraph') {
      return 'border-rose-400 bg-rose-100 text-rose-900 hover:border-rose-500';
    }
    if (tile.category === 'consonantDigraph') {
      return 'border-indigo-400 bg-indigo-100 text-indigo-900 hover:border-indigo-500';
    }
    if (isVowelTile(tile)) {
      return 'border-rose-300 bg-rose-50 text-rose-800 hover:border-rose-400';
    }
    return 'border-blue-300 bg-blue-50 text-blue-900 hover:border-blue-400';
  }

  return 'border-amber-300/90 bg-gradient-to-b from-amber-50 to-orange-50/80 text-neutral-900 hover:border-amber-400';
}

export function LetterTiles() {
  const t = useTranslations('tools.letterTiles.ui');

  const [mode, setMode] = useState<BagMode>('weighted100');
  const [rackSize, setRackSize] = useState<RackSize>(7);
  const [phonicsColors, setPhonicsColors] = useState<boolean>(false);

  const [bag, setBag] = useState<LetterTile[]>([]);
  const [rack, setRack] = useState<LetterTile[]>([]);
  const [tray, setTray] = useState<LetterTile[]>([]);
  const [wordHistory, setWordHistory] = useState<WordHistoryEntry[]>([]);

  const [swapMode, setSwapMode] = useState<boolean>(false);
  const [selectedSwapIds, setSelectedSwapIds] = useState<Set<string>>(() => new Set());
  const [selectedTrayTileId, setSelectedTrayTileId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [showDistribution, setShowDistribution] = useState<boolean>(true);

  const initSession = useCallback((nextMode: BagMode, nextRackSize: RackSize) => {
    const freshBag = createShuffledBag(nextMode);
    const { drawn, remaining } = drawFromBag(freshBag, nextRackSize);
    setBag(remaining);
    setRack(drawn);
    setTray([]);
    setWordHistory([]);
    setSwapMode(false);
    setSelectedSwapIds(new Set());
    setSelectedTrayTileId(null);
    setStatusMessage('');
  }, []);

  useEffect(() => {
    initSession('weighted100', 7);
  }, [initSession]);

  const handleModeChange = (nextMode: BagMode) => {
    setMode(nextMode);
    setPhonicsColors(nextMode === 'phonics');
    initSession(nextMode, rackSize);
  };

  const handleRackSizeChange = (nextSize: RackSize) => {
    setRackSize(nextSize);
    const activeCount = rack.length + tray.length;
    if (nextSize > activeCount && bag.length > 0) {
      const needed = nextSize - activeCount;
      const { drawn, remaining } = drawFromBag(bag, needed);
      setBag(remaining);
      setRack((prev) => [...prev, ...drawn]);
      setStatusMessage(t('statusRefilled', { count: drawn.length }));
    } else if (nextSize < rack.length) {
      const returned = rack.slice(nextSize).map((tile) => ({
        ...tile,
        assignedLetter: undefined,
      }));
      setRack(rack.slice(0, nextSize));
      setBag((prev) => shuffleTiles([...prev, ...returned]));
      setSelectedSwapIds(new Set());
      setStatusMessage('');
    }
  };

  const handleRackTileClick = (tile: LetterTile) => {
    if (swapMode) {
      setSelectedSwapIds((prev) => {
        const next = new Set(prev);
        if (next.has(tile.id)) {
          next.delete(tile.id);
        } else {
          next.add(tile.id);
        }
        return next;
      });
      return;
    }

    setRack((prev) => prev.filter((item) => item.id !== tile.id));
    setTray((prev) => [...prev, tile]);
    setSelectedTrayTileId(tile.id);
    setStatusMessage('');
  };

  const handleTrayTileClick = (tile: LetterTile) => {
    if (selectedTrayTileId === tile.id) {
      setSelectedTrayTileId(null);
    } else {
      setSelectedTrayTileId(tile.id);
    }
  };

  const handleReturnTileToRack = (tileId: string) => {
    const target = tray.find((item) => item.id === tileId);
    if (!target) return;
    setTray((prev) => prev.filter((item) => item.id !== tileId));
    setRack((prev) => [...prev, target]);
    if (selectedTrayTileId === tileId) {
      setSelectedTrayTileId(null);
    }
  };

  const handleMoveSelectedTrayTile = (direction: -1 | 1) => {
    if (!selectedTrayTileId) return;
    setTray((prev) => moveTileInList(prev, selectedTrayTileId, direction));
  };

  const handleAssignBlankLetter = (tileId: string, letter: string) => {
    setTray((prev) =>
      prev.map((tile) => (tile.id === tileId ? { ...tile, assignedLetter: letter } : tile))
    );
  };

  const handleReturnAllToRack = () => {
    if (tray.length === 0) return;
    setRack((prev) => [...prev, ...tray]);
    setTray([]);
    setSelectedTrayTileId(null);
  };

  const handleShuffleRack = () => {
    if (rack.length <= 1) return;
    setRack((prev) => shuffleTiles(prev));
    setStatusMessage(t('statusShuffled'));
  };

  const handleToggleSwapMode = () => {
    setSwapMode((prev) => {
      if (prev) {
        setSelectedSwapIds(new Set());
      }
      return !prev;
    });
  };

  const handleConfirmSwap = () => {
    if (selectedSwapIds.size === 0) return;
    if (bag.length < selectedSwapIds.size) {
      setStatusMessage(t('errorNotEnoughToSwap', { remaining: bag.length }));
      return;
    }
    const { nextBag, nextRack, swappedCount } = exchangeRackTiles(bag, rack, selectedSwapIds);
    setBag(nextBag);
    setRack(nextRack);
    setSelectedSwapIds(new Set());
    setSwapMode(false);
    setStatusMessage(t('statusSwapped', { count: swappedCount }));
  };

  const handlePlayWordAndRefill = () => {
    if (tray.length === 0) return;
    const word = buildSpelledWord(tray);
    const points = computeWordPoints(tray);
    const playedCount = tray.length;

    const needed = Math.max(0, rackSize - rack.length);
    const { drawn, remaining } = drawFromBag(bag, needed);

    setWordHistory((prev) => [
      {
        id: `${Date.now()}-${prev.length}`,
        word,
        points,
        tileCount: playedCount,
      },
      ...prev.slice(0, 11),
    ]);
    setTray([]);
    setSelectedTrayTileId(null);
    setBag(remaining);
    setRack((prev) => [...prev, ...drawn]);
    setStatusMessage(t('statusWordPlayed', { word, drawn: drawn.length }));
  };

  const handleDrawFreshRack = () => {
    const needed = Math.max(0, rackSize - (rack.length + tray.length));
    if (needed > 0 && bag.length > 0) {
      const { drawn, remaining } = drawFromBag(bag, needed);
      setBag(remaining);
      setRack((prev) => [...prev, ...drawn]);
      setStatusMessage(t('statusRefilled', { count: drawn.length }));
      return;
    }
    if (bag.length === 0) {
      setStatusMessage(t('statusBagEmpty'));
      return;
    }
    const { drawn, remaining } = drawFromBag(bag, rackSize);
    setBag(remaining);
    setRack(drawn);
    setTray([]);
    setSelectedSwapIds(new Set());
    setSelectedTrayTileId(null);
    setSwapMode(false);
    setStatusMessage(t('statusNewRackDrawn', { count: drawn.length }));
  };

  const handleResetBag = () => {
    initSession(mode, rackSize);
    setStatusMessage(t('statusBagReset'));
  };

  const spelledWord = useMemo(() => buildSpelledWord(tray), [tray]);
  const trayPoints = useMemo(() => computeWordPoints(tray), [tray]);

  const handleCopyWord = async () => {
    const textToCopy = spelledWord || rack.map((tile) => getTileDisplayLabel(tile)).join('');
    if (!textToCopy) return;
    const ok = await copyText(textToCopy);
    if (ok) {
      setIsCopied(true);
      window.setTimeout(() => setIsCopied(false), 1800);
    }
  };

  const initialBagSize = useMemo(() => getInitialBagSize(mode), [mode]);
  const activeTiles = useMemo(() => [...tray, ...rack], [tray, rack]);
  const handRatio = useMemo(() => computeTileRatio(activeTiles), [activeTiles]);
  const bagRatio = useMemo(() => computeTileRatio(bag), [bag]);
  const distribution = useMemo(() => computeBagDistribution(mode, bag), [mode, bag]);

  const selectedTrayTile = useMemo(
    () => tray.find((tile) => tile.id === selectedTrayTileId) ?? null,
    [tray, selectedTrayTileId]
  );
  const selectedTrayIndex = useMemo(
    () => (selectedTrayTileId ? tray.findIndex((tile) => tile.id === selectedTrayTileId) : -1),
    [tray, selectedTrayTileId]
  );

  const showPoints = mode === 'weighted100';

  return (
    <div className="space-y-6 min-w-0">
      {/* Control Bar: Bag Mode, Rack Size, Phonics Color Coding */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-w-0">
        {/* Bag Mode */}
        <div className="lg:col-span-6 space-y-2 min-w-0">
          <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
            {t('bagModeLabel')}
          </span>
          <div className="flex flex-wrap gap-2">
            {(['weighted100', 'uniform26', 'phonics'] as const).map((bagOption) => {
              const active = mode === bagOption;
              const labelKey =
                bagOption === 'weighted100'
                  ? 'modeWeighted100'
                  : bagOption === 'uniform26'
                    ? 'modeUniform26'
                    : 'modePhonics';
              return (
                <button
                  key={bagOption}
                  type="button"
                  onClick={() => handleModeChange(bagOption)}
                  className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors break-words ${
                    active
                      ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  {t(labelKey)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Rack Size */}
        <div className="lg:col-span-3 space-y-2 min-w-0">
          <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
            {t('rackSizeLabel')}
          </span>
          <div className="flex flex-wrap gap-2">
            {RACK_SIZES.map((size) => {
              const active = rackSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => handleRackSizeChange(size)}
                  dir="ltr"
                  className={`min-w-[44px] px-3 py-2 rounded-lg text-sm font-semibold border tabular-nums transition-colors ${
                    active
                      ? 'border-primary-600 bg-primary-50 text-primary-700'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>

        {/* Phonics Color Coding Toggle */}
        <div className="lg:col-span-3 space-y-2 min-w-0">
          <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
            {t('phonicsColorLabel')}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={phonicsColors}
            onClick={() => setPhonicsColors((prev) => !prev)}
            className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-xs sm:text-sm font-medium transition-colors ${
              phonicsColors
                ? 'border-rose-300 bg-rose-50/70 text-rose-900'
                : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
            }`}
          >
            <span dir="auto" className="truncate">
              {phonicsColors ? t('phonicsColorOn') : t('phonicsColorOff')}
            </span>
            <span className="inline-flex items-center gap-1 shrink-0" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            </span>
          </button>
        </div>
      </div>

      {/* Live Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 min-w-0">
        <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3 min-w-0">
          <div dir="auto" className="text-xs font-medium text-neutral-500">
            {t('bagRemainingLabel')}
          </div>
          <div dir="ltr" className="mt-1 text-lg font-bold text-neutral-900 tabular-nums">
            {bag.length} / {initialBagSize}
          </div>
          <div dir="auto" className="mt-0.5 text-xs text-neutral-500">
            {t('bagRatioSummary', {
              vowels: bagRatio.vowels,
              consonants: bagRatio.consonants,
              vowelPct: bagRatio.vowelPct.toFixed(0),
            })}
          </div>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3 min-w-0">
          <div dir="auto" className="text-xs font-medium text-neutral-500">
            {t('handRatioLabel')}
          </div>
          <div dir="ltr" className="mt-1 text-lg font-bold text-neutral-900 tabular-nums">
            {handRatio.vowels}V : {handRatio.consonants}C
            {handRatio.blanks > 0 ? ` · ${handRatio.blanks}?` : ''}
          </div>
          <div dir="auto" className="mt-0.5 text-xs text-neutral-500">
            {t('handRatioPct', {
              vowelPct: handRatio.vowelPct.toFixed(0),
              consonantPct: handRatio.consonantPct.toFixed(0),
            })}
          </div>
        </div>

        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-3 min-w-0">
          <div dir="auto" className="text-xs font-medium text-primary-700">
            {t('currentWordLabel')}
          </div>
          <div dir="ltr" className="mt-1 text-lg font-bold text-primary-950 tracking-wider break-all min-h-[28px]">
            {spelledWord || '—'}
          </div>
          <div dir="auto" className="mt-0.5 text-xs text-primary-800/80">
            {showPoints
              ? t('wordPointsSummary', { letters: tray.length, points: trayPoints })
              : t('wordLettersSummary', { letters: tray.length })}
          </div>
        </div>
      </div>

      {/* Word Building Tray (aria-live) */}
      <div
        aria-live="polite"
        className="rounded-2xl border-2 border-dashed border-primary-200 bg-primary-50/30 p-3 sm:p-4 space-y-3 min-w-0"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="min-w-0">
            <h3 dir="auto" className="text-sm sm:text-base font-semibold text-neutral-900">
              {t('wordTrayTitle')}
            </h3>
            <p dir="auto" className="text-xs text-neutral-500">
              {t('wordTrayHint')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyWord}
              disabled={tray.length === 0 && rack.length === 0}
              className="px-3 py-1.5 rounded-lg text-xs font-medium border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
            >
              {isCopied ? t('copied') : t('copyWordButton')}
            </button>
            <button
              type="button"
              onClick={handleReturnAllToRack}
              disabled={tray.length === 0}
              className="px-3 py-1.5 rounded-lg text-xs font-medium border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
            >
              {t('returnAllButton')}
            </button>
            <button
              type="button"
              onClick={handlePlayWordAndRefill}
              disabled={tray.length === 0}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-50"
            >
              {t('playWordButton')}
            </button>
          </div>
        </div>

        {/* Tray Tiles */}
        <div
          dir="ltr"
          className="min-h-[76px] rounded-xl border border-primary-100 bg-white/90 p-2.5 sm:p-3 flex flex-wrap items-center gap-2"
        >
          {tray.length === 0 ? (
            <span dir="auto" className="w-full text-center text-xs sm:text-sm text-neutral-400 py-3">
              {t('trayEmptyPlaceholder')}
            </span>
          ) : (
            tray.map((tile) => {
              const isSelected = selectedTrayTileId === tile.id;
              const displayLabel = getTileDisplayLabel(tile);
              const isDigraph = displayLabel.length > 1;
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => handleTrayTileClick(tile)}
                  onDoubleClick={() => handleReturnTileToRack(tile.id)}
                  aria-pressed={isSelected}
                  className={`relative min-w-[46px] sm:min-w-[54px] h-[52px] sm:h-[58px] px-2 rounded-xl border-2 font-bold flex items-center justify-center shadow-sm transition-all select-none ${getTileColorClasses(
                    tile,
                    phonicsColors,
                    isSelected
                  )}`}
                >
                  <span className={isDigraph ? 'text-lg sm:text-xl lowercase' : 'text-xl sm:text-2xl'}>
                    {displayLabel}
                  </span>
                  {showPoints && (
                    <span className="absolute bottom-1 end-1.5 text-[10px] font-semibold opacity-75 tabular-nums">
                      {tile.points}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Selected Tray Tile Controls (Left / Right / Return / Blank Letter Picker) */}
        {selectedTrayTile && (
          <div className="rounded-xl border border-primary-200 bg-white p-2.5 sm:p-3 space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="auto" className="text-xs font-medium text-neutral-700">
                {t('selectedTileLabel', { tile: getTileDisplayLabel(selectedTrayTile) })}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleMoveSelectedTrayTile(-1)}
                  disabled={selectedTrayIndex <= 0}
                  className="px-2.5 py-1 rounded-lg border border-neutral-200 bg-neutral-50 text-xs font-medium text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
                >
                  {t('moveLeftButton')}
                </button>
                <button
                  type="button"
                  onClick={() => handleMoveSelectedTrayTile(1)}
                  disabled={selectedTrayIndex < 0 || selectedTrayIndex >= tray.length - 1}
                  className="px-2.5 py-1 rounded-lg border border-neutral-200 bg-neutral-50 text-xs font-medium text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
                >
                  {t('moveRightButton')}
                </button>
                <button
                  type="button"
                  onClick={() => handleReturnTileToRack(selectedTrayTile.id)}
                  className="px-2.5 py-1 rounded-lg border border-rose-200 bg-rose-50 text-xs font-medium text-rose-700 hover:bg-rose-100"
                >
                  {t('returnTileButton')}
                </button>
              </div>
            </div>

            {selectedTrayTile.category === 'blank' && (
              <div className="space-y-1.5 pt-1 border-t border-neutral-100">
                <span dir="auto" className="block text-xs font-medium text-amber-800">
                  {t('assignBlankPrompt')}
                </span>
                <div dir="ltr" className="flex flex-wrap gap-1">
                  {ALPHABET_LETTERS.map((letter) => (
                    <button
                      key={letter}
                      type="button"
                      onClick={() => handleAssignBlankLetter(selectedTrayTile.id, letter)}
                      className={`w-7 h-7 rounded text-xs font-bold border transition-colors ${
                        selectedTrayTile.assignedLetter === letter
                          ? 'border-amber-600 bg-amber-500 text-white'
                          : 'border-amber-200 bg-amber-50/70 text-amber-900 hover:bg-amber-100'
                      }`}
                    >
                      {letter}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Player Tile Rack */}
      <div className="rounded-2xl border border-neutral-200 bg-neutral-50/90 p-3 sm:p-4 space-y-3 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="min-w-0">
            <h3 dir="auto" className="text-sm sm:text-base font-semibold text-neutral-900">
              {t('rackTitle', { count: rack.length })}
            </h3>
            <p dir="auto" className="text-xs text-neutral-500">
              {swapMode ? t('rackSwapModeHint') : t('rackHint')}
            </p>
          </div>
          {phonicsColors && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-rose-800 font-medium">
                <span className="w-2 h-2 rounded-full bg-rose-500" aria-hidden="true" />
                {t('legendVowel')}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-blue-800 font-medium">
                <span className="w-2 h-2 rounded-full bg-blue-500" aria-hidden="true" />
                {t('legendConsonant')}
              </span>
              {mode === 'phonics' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2 py-0.5 text-indigo-800 font-medium">
                  <span className="w-2 h-2 rounded-full bg-indigo-500" aria-hidden="true" />
                  {t('legendDigraph')}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Rack Tiles */}
        <div
          dir="ltr"
          className="min-h-[82px] rounded-xl border border-amber-200/80 bg-amber-100/40 p-2.5 sm:p-3 flex flex-wrap items-center justify-center gap-2"
        >
          {rack.length === 0 ? (
            <span dir="auto" className="text-xs sm:text-sm text-neutral-500 py-3">
              {t('rackEmptyPlaceholder')}
            </span>
          ) : (
            rack.map((tile) => {
              const isSelectedForSwap = swapMode && selectedSwapIds.has(tile.id);
              const displayLabel = getTileDisplayLabel(tile);
              const isDigraph = displayLabel.length > 1;
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => handleRackTileClick(tile)}
                  aria-pressed={swapMode ? isSelectedForSwap : undefined}
                  className={`relative min-w-[48px] sm:min-w-[56px] h-[56px] sm:h-[62px] px-2 rounded-xl border-2 font-bold flex items-center justify-center shadow-sm transition-all select-none ${getTileColorClasses(
                    tile,
                    phonicsColors,
                    isSelectedForSwap
                  )}`}
                >
                  <span className={isDigraph ? 'text-lg sm:text-xl lowercase' : 'text-2xl'}>
                    {displayLabel}
                  </span>
                  {showPoints && (
                    <span className="absolute bottom-1 end-1.5 text-[10px] font-semibold opacity-75 tabular-nums">
                      {tile.points}
                    </span>
                  )}
                  {isSelectedForSwap && (
                    <span
                      aria-hidden="true"
                      className="absolute -top-1.5 -end-1.5 w-5 h-5 rounded-full bg-primary-600 text-white text-[11px] flex items-center justify-center shadow"
                    >
                      ✓
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleDrawFreshRack}
            className="btn btn-primary text-xs sm:text-sm py-2 px-4"
          >
            {t('drawNewRackButton')}
          </button>
          <button
            type="button"
            onClick={handleShuffleRack}
            disabled={rack.length <= 1}
            className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 disabled:opacity-50"
          >
            {t('shuffleRackButton')}
          </button>
          <button
            type="button"
            onClick={handleToggleSwapMode}
            disabled={rack.length === 0 || bag.length === 0}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors disabled:opacity-50 ${
              swapMode
                ? 'border-primary-600 bg-primary-50 text-primary-700'
                : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
            }`}
          >
            {swapMode ? t('cancelSwapButton') : t('selectSwapButton')}
          </button>
          {swapMode && (
            <button
              type="button"
              onClick={handleConfirmSwap}
              disabled={selectedSwapIds.size === 0 || bag.length < selectedSwapIds.size}
              className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {t('confirmSwapButton', { count: selectedSwapIds.size })}
            </button>
          )}
          <button
            type="button"
            onClick={handleResetBag}
            className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100"
          >
            {t('resetBagButton')}
          </button>
        </div>

        {statusMessage && (
          <p dir="auto" className="text-xs font-medium text-primary-700 pt-1">
            {statusMessage}
          </p>
        )}
      </div>

      {/* Played Words Log */}
      {wordHistory.length > 0 && (
        <div className="rounded-xl border border-neutral-200 bg-white p-3 sm:p-4 space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 dir="auto" className="text-sm font-semibold text-neutral-900">
              {t('historyTitle')}
            </h3>
            <button
              type="button"
              onClick={() => setWordHistory([])}
              className="text-xs font-medium text-neutral-500 hover:text-neutral-800"
            >
              {t('clearHistoryButton')}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {wordHistory.map((entry) => (
              <span
                key={entry.id}
                dir="ltr"
                className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-semibold text-neutral-800"
              >
                <span className="tracking-wide">{entry.word}</span>
                {showPoints && (
                  <span className="rounded bg-primary-100 px-1.5 py-0.5 text-[10px] text-primary-700 tabular-nums">
                    {entry.points}
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Remaining Bag Distribution Grid */}
      <div className="rounded-xl border border-neutral-200 bg-white p-3 sm:p-4 space-y-3 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 dir="auto" className="text-sm font-semibold text-neutral-900">
              {t('distributionTitle')}
            </h3>
            <p dir="auto" className="text-xs text-neutral-500">
              {t('distributionHint', { remaining: bag.length, total: initialBagSize })}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowDistribution((prev) => !prev)}
            className="px-2.5 py-1 rounded-lg border border-neutral-200 text-xs font-medium text-neutral-600 hover:bg-neutral-50"
          >
            {showDistribution ? t('hideDistribution') : t('showDistribution')}
          </button>
        </div>

        {showDistribution && (
          <div
            dir="ltr"
            className="grid grid-cols-4 min-[420px]:grid-cols-6 sm:grid-cols-9 gap-1.5"
          >
            {distribution.map((entry) => {
              const depleted = entry.remainingCount === 0;
              const isVowel = entry.category === 'vowel' || entry.category === 'vowelDigraph';
              const isBlank = entry.category === 'blank';
              return (
                <div
                  key={entry.key}
                  className={`rounded-lg border px-1.5 py-1.5 text-center transition-opacity ${
                    depleted
                      ? 'border-neutral-100 bg-neutral-50 text-neutral-300 opacity-60'
                      : isBlank
                        ? 'border-amber-200 bg-amber-50/70 text-amber-900'
                        : phonicsColors && isVowel
                          ? 'border-rose-200 bg-rose-50/70 text-rose-900'
                          : phonicsColors
                            ? 'border-blue-200 bg-blue-50/70 text-blue-900'
                            : 'border-neutral-200 bg-neutral-50/70 text-neutral-800'
                  }`}
                >
                  <div className="text-xs sm:text-sm font-bold leading-tight">
                    {entry.key === '_' ? '?' : entry.label}
                  </div>
                  <div className="text-[11px] font-semibold tabular-nums leading-tight mt-0.5">
                    {entry.remainingCount}/{entry.initialCount}
                  </div>
                  <div className="text-[10px] opacity-75 tabular-nums leading-tight">
                    {entry.nextDrawProbability.toFixed(1)}%
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
