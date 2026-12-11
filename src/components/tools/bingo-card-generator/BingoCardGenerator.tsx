'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { csvCell } from '@/utils/download';
import { parseLines, shuffle } from '@/utils/random';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';

type CardMode = 'numbers75' | 'customWords';
type GridSize = 3 | 4 | 5;
type ViewMode = 'single' | 'all';

interface BingoCell {
  label: string;
  isFree: boolean;
}

interface GeneratedCard {
  id: number;
  size: GridSize;
  mode: CardMode;
  cells: BingoCell[];
}

const BINGO_COLUMNS = [
  { letter: 'B', start: 1, end: 15, headerClass: 'bg-sky-600 text-white' },
  { letter: 'I', start: 16, end: 30, headerClass: 'bg-indigo-600 text-white' },
  { letter: 'N', start: 31, end: 45, headerClass: 'bg-violet-600 text-white' },
  { letter: 'G', start: 46, end: 60, headerClass: 'bg-emerald-600 text-white' },
  { letter: 'O', start: 61, end: 75, headerClass: 'bg-amber-600 text-white' },
] as const;

const MAX_CARDS = 20;

function makeRange(start: number, end: number): number[] {
  const out: number[] = [];
  for (let n = start; n <= end; n++) out.push(n);
  return out;
}

function getCenterIndex(size: GridSize): number | null {
  if (size % 2 === 0) return null;
  return Math.floor((size * size) / 2);
}

function getRequiredWords(size: GridSize, freeCenter: boolean): number {
  const hasFree = size % 2 === 1 && freeCenter;
  return size * size - (hasFree ? 1 : 0);
}

function deduplicateWords(lines: string[]): string[] {
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const item of lines) {
    const key = item.toLocaleLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(item);
    }
  }
  return unique;
}

function buildInitialPreviewCard(freeLabel: string): GeneratedCard {
  const columns = [
    [4, 9, 12, 2, 15],
    [19, 24, 17, 28, 21],
    [33, 41, 38, 44, 31],
    [48, 53, 60, 46, 57],
    [62, 71, 66, 74, 68],
  ];
  const cells: BingoCell[] = [];
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 5; col++) {
      if (row === 2 && col === 2) {
        cells.push({ label: freeLabel, isFree: true });
      } else {
        cells.push({ label: String(columns[col][row]), isFree: false });
      }
    }
  }
  return { id: 1, size: 5, mode: 'numbers75', cells };
}

function build75BallCard(id: number, freeCenter: boolean, freeLabel: string): GeneratedCard {
  const columns = BINGO_COLUMNS.map((col) => shuffle(makeRange(col.start, col.end)).slice(0, 5));
  const cells: BingoCell[] = [];
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 5; col++) {
      const isCenter = row === 2 && col === 2;
      if (isCenter && freeCenter) {
        cells.push({ label: freeLabel, isFree: true });
      } else {
        cells.push({ label: String(columns[col][row]), isFree: false });
      }
    }
  }
  return { id, size: 5, mode: 'numbers75', cells };
}

function buildCustomCard(
  id: number,
  size: GridSize,
  uniqueWords: string[],
  freeCenter: boolean,
  freeLabel: string
): GeneratedCard {
  const centerIdx = size % 2 === 1 && freeCenter ? getCenterIndex(size) : null;
  const needed = size * size - (centerIdx !== null ? 1 : 0);
  const picked = shuffle(uniqueWords).slice(0, needed);
  const cells: BingoCell[] = [];
  let cursor = 0;
  for (let idx = 0; idx < size * size; idx++) {
    if (idx === centerIdx) {
      cells.push({ label: freeLabel, isFree: true });
    } else {
      cells.push({ label: picked[cursor] ?? '', isFree: false });
      cursor += 1;
    }
  }
  return { id, size, mode: 'customWords', cells };
}

function cardFingerprint(card: GeneratedCard): string {
  return card.cells.map((c) => (c.isFree ? '__FREE__' : c.label)).join('\u001f');
}

function generateUniqueBatch(
  mode: CardMode,
  size: GridSize,
  count: number,
  freeCenter: boolean,
  freeLabel: string,
  uniqueWords: string[]
): GeneratedCard[] {
  const effectiveSize: GridSize = mode === 'numbers75' ? 5 : size;
  const cards: GeneratedCard[] = [];
  const fingerprints = new Set<string>();
  const maxAttempts = count * 40;
  let attempts = 0;

  while (cards.length < count && attempts < maxAttempts) {
    attempts += 1;
    const candidate =
      mode === 'numbers75'
        ? build75BallCard(cards.length + 1, freeCenter, freeLabel)
        : buildCustomCard(cards.length + 1, effectiveSize, uniqueWords, freeCenter, freeLabel);
    const fp = cardFingerprint(candidate);
    if (!fingerprints.has(fp)) {
      fingerprints.add(fp);
      cards.push(candidate);
    }
  }

  return cards;
}

function getInitialMarkedSet(card: GeneratedCard): Set<number> {
  const marked = new Set<number>();
  card.cells.forEach((cell, idx) => {
    if (cell.isFree) marked.add(idx);
  });
  return marked;
}

function detectWinningLines(size: GridSize, marked: Set<number>): { lineCount: number; winningIndices: Set<number> } {
  const winningIndices = new Set<number>();
  let lineCount = 0;

  // Rows
  for (let r = 0; r < size; r++) {
    const indices: number[] = [];
    for (let c = 0; c < size; c++) indices.push(r * size + c);
    if (indices.every((idx) => marked.has(idx))) {
      lineCount += 1;
      indices.forEach((idx) => winningIndices.add(idx));
    }
  }

  // Columns
  for (let c = 0; c < size; c++) {
    const indices: number[] = [];
    for (let r = 0; r < size; r++) indices.push(r * size + c);
    if (indices.every((idx) => marked.has(idx))) {
      lineCount += 1;
      indices.forEach((idx) => winningIndices.add(idx));
    }
  }

  // Main diagonal
  const diag1: number[] = [];
  for (let i = 0; i < size; i++) diag1.push(i * size + i);
  if (diag1.every((idx) => marked.has(idx))) {
    lineCount += 1;
    diag1.forEach((idx) => winningIndices.add(idx));
  }

  // Anti-diagonal
  const diag2: number[] = [];
  for (let i = 0; i < size; i++) diag2.push(i * size + (size - 1 - i));
  if (diag2.every((idx) => marked.has(idx))) {
    lineCount += 1;
    diag2.forEach((idx) => winningIndices.add(idx));
  }

  return { lineCount, winningIndices };
}

export function BingoCardGenerator() {
  const t = useTranslations('tools.bingoCardGenerator.ui');
  const sampleWords = t.raw('sampleWords') as string[];
  const freeLabel = t('freeSpaceText');

  const [mode, setMode] = useState<CardMode>('numbers75');
  const [gridSize, setGridSize] = useState<GridSize>(5);
  const [cardCount, setCardCount] = useState<number>(1);
  const [freeCenter, setFreeCenter] = useState<boolean>(true);
  const [customTitle, setCustomTitle] = useState<string>('');
  const [wordsText, setWordsText] = useState<string>(() => sampleWords.join('\n'));
  const [viewMode, setViewMode] = useState<ViewMode>('single');
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const [cards, setCards] = useState<GeneratedCard[]>(() => [buildInitialPreviewCard(freeLabel)]);
  const [markedMap, setMarkedMap] = useState<Record<number, number[]>>(() => ({
    1: [12],
  }));

  useEffect(() => {
    const initialBatch = generateUniqueBatch('numbers75', 5, 1, true, freeLabel, []);
    setCards(initialBatch);
    if (initialBatch[0]) {
      setMarkedMap({ [initialBatch[0].id]: Array.from(getInitialMarkedSet(initialBatch[0])) });
    }
  }, [freeLabel]);

  const uniqueWords = useMemo(() => deduplicateWords(parseLines(wordsText)), [wordsText]);
  const effectiveSize: GridSize = mode === 'numbers75' ? 5 : gridSize;
  const freeSupported = effectiveSize % 2 === 1;
  const requiredWords = getRequiredWords(effectiveSize, freeCenter);
  const missingWords = mode === 'customWords' ? Math.max(0, requiredWords - uniqueWords.length) : 0;

  const commitBatch = (nextCards: GeneratedCard[]) => {
    setCards(nextCards);
    setActiveIndex(0);
    const nextMarked: Record<number, number[]> = {};
    for (const card of nextCards) {
      nextMarked[card.id] = Array.from(getInitialMarkedSet(card));
    }
    setMarkedMap(nextMarked);
  };

  const handleGenerate = () => {
    if (mode === 'customWords' && missingWords > 0) return;
    const nextCards = generateUniqueBatch(
      mode,
      effectiveSize,
      cardCount,
      freeSupported && freeCenter,
      freeLabel,
      uniqueWords
    );
    commitBatch(nextCards);
  };

  const handleModeChange = (nextMode: CardMode) => {
    setMode(nextMode);
    if (nextMode === 'numbers75') {
      const nextCards = generateUniqueBatch('numbers75', 5, cardCount, freeCenter, freeLabel, []);
      commitBatch(nextCards);
    } else {
      const nextRequired = getRequiredWords(gridSize, freeCenter);
      if (uniqueWords.length >= nextRequired) {
        const nextCards = generateUniqueBatch(
          'customWords',
          gridSize,
          cardCount,
          gridSize % 2 === 1 && freeCenter,
          freeLabel,
          uniqueWords
        );
        commitBatch(nextCards);
      }
    }
  };

  const handleGridSizeChange = (value: string) => {
    const nextSize = Number(value) as GridSize;
    setGridSize(nextSize);
    const nextFree = nextSize % 2 === 1 && freeCenter;
    const nextRequired = getRequiredWords(nextSize, nextFree);
    if (mode === 'customWords' && uniqueWords.length >= nextRequired) {
      const nextCards = generateUniqueBatch(
        'customWords',
        nextSize,
        cardCount,
        nextFree,
        freeLabel,
        uniqueWords
      );
      commitBatch(nextCards);
    }
  };

  const handleToggleFreeCenter = () => {
    const nextFree = !freeCenter;
    setFreeCenter(nextFree);
    if (!freeSupported) return;
    if (mode === 'numbers75') {
      const nextCards = generateUniqueBatch('numbers75', 5, cardCount, nextFree, freeLabel, []);
      commitBatch(nextCards);
    } else if (uniqueWords.length >= getRequiredWords(gridSize, nextFree)) {
      const nextCards = generateUniqueBatch(
        'customWords',
        gridSize,
        cardCount,
        nextFree,
        freeLabel,
        uniqueWords
      );
      commitBatch(nextCards);
    }
  };

  const handleLoadSample = () => {
    const nextText = sampleWords.join('\n');
    setWordsText(nextText);
    const nextUnique = deduplicateWords(sampleWords);
    const nextFree = effectiveSize % 2 === 1 && freeCenter;
    if (nextUnique.length >= getRequiredWords(effectiveSize, nextFree)) {
      const nextCards = generateUniqueBatch(
        'customWords',
        effectiveSize,
        cardCount,
        nextFree,
        freeLabel,
        nextUnique
      );
      commitBatch(nextCards);
    }
  };

  const toggleCell = (card: GeneratedCard, cellIndex: number) => {
    if (card.cells[cellIndex]?.isFree) return;
    setMarkedMap((prev) => {
      const current = new Set(prev[card.id] ?? Array.from(getInitialMarkedSet(card)));
      if (current.has(cellIndex)) {
        current.delete(cellIndex);
      } else {
        current.add(cellIndex);
      }
      return { ...prev, [card.id]: Array.from(current) };
    });
  };

  const clearCardMarks = (card: GeneratedCard) => {
    setMarkedMap((prev) => ({
      ...prev,
      [card.id]: Array.from(getInitialMarkedSet(card)),
    }));
  };

  const clearAllMarks = () => {
    const next: Record<number, number[]> = {};
    for (const card of cards) {
      next[card.id] = Array.from(getInitialMarkedSet(card));
    }
    setMarkedMap(next);
  };

  const resolvedTitle =
    customTitle.trim() || (mode === 'numbers75' ? t('defaultTitle75') : t('defaultTitleCustom'));

  const getExportText = () => {
    return cards
      .map((card) => {
        const headerLine = `${resolvedTitle} — ${t('cardBadge', { number: card.id, total: cards.length })}`;
        const lines: string[] = [headerLine];
        if (card.mode === 'numbers75') {
          lines.push(BINGO_COLUMNS.map((c) => c.letter.padStart(2, ' ')).join('\t'));
        }
        for (let r = 0; r < card.size; r++) {
          const rowCells = card.cells.slice(r * card.size, (r + 1) * card.size).map((c) => c.label);
          lines.push(rowCells.join('\t'));
        }
        return lines.join('\n');
      })
      .join('\n\n');
  };

  const getExportCsv = () => {
    if (cards.length === 0) return '';
    const size = cards[0].size;
    const is75 = cards[0].mode === 'numbers75';
    const colHeaders = is75
      ? BINGO_COLUMNS.map((c) => c.letter)
      : Array.from({ length: size }, (_, idx) => t('csvColHeader', { index: idx + 1 }));
    const header = [t('csvCardHeader'), t('csvRowHeader'), ...colHeaders].map(csvCell).join(',');
    const rows: string[] = [header];

    for (const card of cards) {
      for (let r = 0; r < card.size; r++) {
        const rowValues = card.cells.slice(r * card.size, (r + 1) * card.size).map((c) => c.label);
        rows.push([String(card.id), String(r + 1), ...rowValues].map(csvCell).join(','));
      }
    }
    return rows.join('\n');
  };

  const safeActiveIndex = Math.min(activeIndex, Math.max(0, cards.length - 1));
  const visibleCards = viewMode === 'all' ? cards : cards[safeActiveIndex] ? [cards[safeActiveIndex]] : [];

  const renderCard = (card: GeneratedCard, compact: boolean) => {
    const markedSet = new Set(markedMap[card.id] ?? Array.from(getInitialMarkedSet(card)));
    const { lineCount, winningIndices } = detectWinningLines(card.size, markedSet);
    const totalCells = card.size * card.size;
    const is75 = card.mode === 'numbers75';

    const gridColsClass =
      card.size === 3 ? 'grid-cols-3' : card.size === 4 ? 'grid-cols-4' : 'grid-cols-5';

    const cellTextClass = is75
      ? compact
        ? 'text-sm sm:text-base font-bold tabular-nums'
        : 'text-base sm:text-xl font-bold tabular-nums'
      : card.size === 5
        ? compact
          ? 'text-[10px] sm:text-xs font-medium leading-tight'
          : 'text-[11px] sm:text-sm font-medium leading-tight'
        : card.size === 4
          ? 'text-xs sm:text-sm font-medium leading-snug'
          : 'text-xs sm:text-base font-medium leading-snug';

    return (
      <article
        key={card.id}
        className="rounded-2xl border border-neutral-200 bg-white p-3 sm:p-4 shadow-sm min-w-0"
      >
        {/* 卡片顶部栏：标题、编号与 BINGO 徽章 */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="min-w-0">
            <h3 dir="auto" className="text-sm sm:text-base font-bold text-neutral-900 break-words">
              {resolvedTitle}
            </h3>
            <p className="text-xs text-neutral-500 tabular-nums">
              {t('cardBadge', { number: card.id, total: cards.length })} ·{' '}
              {t('markedCount', { marked: markedSet.size, total: totalCells })}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {lineCount > 0 && (
              <span
                role="status"
                aria-live="polite"
                className="inline-flex items-center rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800"
              >
                {t('bingoBanner', { lines: lineCount })}
              </span>
            )}
            <button
              type="button"
              onClick={() => clearCardMarks(card)}
              className="btn btn-secondary px-2.5 py-1 text-xs"
            >
              {t('clearCardMarks')}
            </button>
          </div>
        </div>

        {/* 网格安全壳：确保 320px/375px 零横向溢出 */}
        <div className="overflow-x-auto">
          <div
            dir={is75 ? 'ltr' : undefined}
            className={is75 ? 'min-w-[260px]' : card.size === 5 ? 'min-w-[260px]' : 'min-w-[220px]'}
          >
            {/* 75 球标准 B-I-N-G-O 列头 */}
            {is75 && (
              <div className="grid grid-cols-5 gap-1 sm:gap-1.5 mb-1.5">
                {BINGO_COLUMNS.map((col) => (
                  <div
                    key={col.letter}
                    className={`rounded-lg py-1.5 sm:py-2 text-center text-sm sm:text-lg font-black tracking-wider ${col.headerClass}`}
                  >
                    {col.letter}
                  </div>
                ))}
              </div>
            )}

            {/* 宾果格子主体 */}
            <div className={`grid ${gridColsClass} gap-1 sm:gap-1.5`}>
              {card.cells.map((cell, idx) => {
                const isMarked = markedSet.has(idx);
                const isWinning = winningIndices.has(idx);

                const stateClass = isWinning
                  ? 'border-emerald-500 bg-emerald-600 text-white ring-2 ring-emerald-200'
                  : cell.isFree
                    ? 'border-amber-300 bg-amber-50 text-amber-900'
                    : isMarked
                      ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                      : 'border-neutral-200 bg-neutral-50/70 text-neutral-900 hover:border-primary-300 hover:bg-primary-50/50';

                return (
                  <button
                    key={idx}
                    type="button"
                    aria-pressed={isMarked}
                    onClick={() => toggleCell(card, idx)}
                    className={`relative flex aspect-square min-w-0 flex-col items-center justify-center rounded-lg border p-1 sm:p-1.5 text-center transition-colors select-none ${stateClass}`}
                  >
                    <span
                      dir={is75 && !cell.isFree ? 'ltr' : 'auto'}
                      className={`w-full break-words hyphens-auto ${cellTextClass}`}
                    >
                      {cell.label}
                    </span>
                    {cell.isFree && (
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 text-[10px] leading-none ${
                          isWinning ? 'text-emerald-100' : 'text-amber-600'
                        }`}
                      >
                        ★
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="card bg-white p-4 sm:p-6 space-y-6 min-w-0">
      {/* 配置区 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-w-0">
        {/* 左侧控制项 */}
        <div className="lg:col-span-7 space-y-4 min-w-0">
          <OptionToggle<CardMode>
            label={t('modeLabel')}
            value={mode}
            onChange={handleModeChange}
            options={[
              { value: 'numbers75', label: t('modeNumbers75') },
              { value: 'customWords', label: t('modeCustomWords') },
            ]}
          />

          <div className="flex flex-wrap items-start gap-4 sm:gap-6 min-w-0">
            {mode === 'customWords' && (
              <OptionToggle<string>
                label={t('gridSizeLabel')}
                value={String(gridSize)}
                onChange={handleGridSizeChange}
                options={[
                  { value: '3', label: t('grid3x3') },
                  { value: '4', label: t('grid4x4') },
                  { value: '5', label: t('grid5x5') },
                ]}
              />
            )}

            <NumberStepper
              label={t('cardCountLabel')}
              value={cardCount}
              onChange={setCardCount}
              min={1}
              max={MAX_CARDS}
              hint={t('cardCountHint')}
            />
          </div>

          {/* 中心 FREE 格开关与卡片标题 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0">
            <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 min-w-0">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-neutral-800 break-words">
                  {t('freeCenterLabel')}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={freeSupported && freeCenter}
                  disabled={!freeSupported}
                  onClick={handleToggleFreeCenter}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-40 ${
                    freeSupported && freeCenter ? 'bg-primary-600' : 'bg-neutral-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                      freeSupported && freeCenter
                        ? 'translate-x-6 rtl:-translate-x-6'
                        : 'translate-x-1 rtl:-translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <p className="mt-1.5 text-xs text-neutral-500 break-words">
                {!freeSupported
                  ? t('freeCenterDisabledHint')
                  : freeCenter
                    ? t('freeCenterOn')
                    : t('freeCenterOff')}
              </p>
            </div>

            <div className="min-w-0 space-y-1.5">
              <label
                htmlFor="bingo-card-title"
                className="block text-sm font-medium text-neutral-700 break-words"
              >
                {t('cardTitleLabel')}
              </label>
              <input
                id="bingo-card-title"
                type="text"
                dir="auto"
                maxLength={60}
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder={t('cardTitlePlaceholder')}
                className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              />
            </div>
          </div>
        </div>

        {/* 右侧：自定义词表输入框或生成快捷区 */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4 min-w-0">
          {mode === 'customWords' ? (
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="bingo-custom-words"
                  className="text-sm font-medium text-neutral-700 break-words"
                >
                  {t('wordsInputLabel')}
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleLoadSample}
                    className="btn btn-secondary px-2.5 py-1 text-xs"
                  >
                    {t('loadSampleButton')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setWordsText('')}
                    className="btn btn-secondary px-2.5 py-1 text-xs"
                  >
                    {t('clearWordsButton')}
                  </button>
                </div>
              </div>
              <textarea
                id="bingo-custom-words"
                rows={6}
                dir="auto"
                value={wordsText}
                onChange={(e) => setWordsText(e.target.value)}
                placeholder={t('wordsInputPlaceholder', { min: requiredWords })}
                className="w-full rounded-xl border border-neutral-200 bg-neutral-50/50 p-3 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:bg-white focus:ring-2 focus:ring-primary-100"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span
                  className={
                    missingWords > 0 ? 'font-medium text-rose-700' : 'text-neutral-500'
                  }
                >
                  {t('wordsCountStatus', { count: uniqueWords.length, min: requiredWords })}
                </span>
              </div>
              {missingWords > 0 && (
                <p
                  role="alert"
                  className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800"
                >
                  {t('wordsShortageError', { missing: missingWords, size: effectiveSize })}
                </p>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 text-sm text-primary-900 min-w-0">
              <p dir="auto" className="leading-relaxed break-words">
                {t('tapToMarkHint')}
              </p>
              <div dir="ltr" className="mt-3 grid grid-cols-5 gap-1.5 text-center text-xs font-semibold">
                {BINGO_COLUMNS.map((col) => (
                  <div
                    key={col.letter}
                    className="rounded-md border border-white/80 bg-white px-1 py-1.5 text-neutral-700 tabular-nums"
                  >
                    <div className="font-black text-neutral-900">{col.letter}</div>
                    <div className="text-[11px] text-neutral-500">
                      {col.start}–{col.end}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleGenerate}
            disabled={missingWords > 0}
            className="btn btn-primary w-full py-3 text-base font-semibold disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t('generateButton')}
          </button>
        </div>
      </div>

      {/* 结果工具栏 & 视图切换 */}
      {cards.length > 0 && (
        <div className="border-t border-neutral-200 pt-5 space-y-4 min-w-0">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between min-w-0">
            <div className="flex flex-wrap items-center gap-3 min-w-0">
              {cards.length > 1 && (
                <OptionToggle<ViewMode>
                  label={t('viewModeLabel')}
                  value={viewMode}
                  onChange={setViewMode}
                  options={[
                    { value: 'single', label: t('viewSingle') },
                    { value: 'all', label: t('viewAll', { count: cards.length }) },
                  ]}
                />
              )}
              {cards.length > 1 && viewMode === 'all' && (
                <button
                  type="button"
                  onClick={clearAllMarks}
                  className="btn btn-secondary self-end px-3 py-2 text-xs sm:text-sm"
                >
                  {t('clearAllMarks')}
                </button>
              )}
            </div>

            <ResultToolbar
              getText={getExportText}
              getCsv={getExportCsv}
              fileName={mode === 'numbers75' ? 'bingo_cards_75' : `bingo_cards_${effectiveSize}x${effectiveSize}`}
              labels={{
                copy: t('copyLabel'),
                copied: t('copiedLabel'),
                exportTxt: t('exportTxtLabel'),
                exportCsv: t('exportCsvLabel'),
              }}
            />
          </div>

          {/* 单张模式分页导航 */}
          {cards.length > 1 && viewMode === 'single' && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-neutral-200 bg-neutral-50/70 px-3 py-2">
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
                disabled={safeActiveIndex === 0}
                className="btn btn-secondary px-3 py-1.5 text-xs sm:text-sm disabled:opacity-40"
              >
                {t('prevCard')}
              </button>
              <div className="flex flex-wrap items-center justify-center gap-1">
                {cards.map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-current={idx === safeActiveIndex ? 'page' : undefined}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-7 min-w-[1.75rem] rounded-md px-1.5 text-xs font-semibold tabular-nums transition-colors ${
                      idx === safeActiveIndex
                        ? 'bg-primary-600 text-white'
                        : 'bg-white text-neutral-600 border border-neutral-200 hover:border-primary-300'
                    }`}
                  >
                    {c.id}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => Math.min(cards.length - 1, prev + 1))}
                disabled={safeActiveIndex >= cards.length - 1}
                className="btn btn-secondary px-3 py-1.5 text-xs sm:text-sm disabled:opacity-40"
              >
                {t('nextCard')}
              </button>
            </div>
          )}

          {/* 卡片展示区 */}
          {viewMode === 'single' ? (
            <div className="mx-auto max-w-lg min-w-0">
              {visibleCards.map((card) => renderCard(card, false))}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 min-w-0">
              {visibleCards.map((card) => renderCard(card, true))}
            </div>
          )}

          {mode === 'customWords' && (
            <p dir="auto" className="text-center text-xs text-neutral-500 break-words">
              {t('tapToMarkHint')}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
