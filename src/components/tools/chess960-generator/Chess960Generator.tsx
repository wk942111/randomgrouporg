'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '@/components/tools/shared/NumberStepper';
import { OptionToggle } from '@/components/tools/shared/OptionToggle';
import { ResultToolbar } from '@/components/tools/shared/ResultToolbar';
import { copyText, csvCell } from '@/utils/download';
import { randomInt, shuffle } from '@/utils/random';
import {
  BLACK_PIECE_GLYPH,
  CHESS960_TOTAL,
  FILES,
  STANDARD_CHESS_SP,
  WHITE_PIECE_GLYPH,
  clampScharnaglId,
  getChess960Position,
  type Chess960Position,
} from './scharnagl';

type FenFormat = 'xfen' | 'shredder';

const MAX_BATCH_COUNT = 20;

/** Draw `count` distinct unbiased Scharnagl SP numbers in [0, 959] using Web Crypto */
function drawUniqueSpNumbers(count: number, excludeStandard: boolean): number[] {
  const safeCount = Math.min(MAX_BATCH_COUNT, Math.max(1, count));
  if (safeCount === 1) {
    if (!excludeStandard) {
      return [randomInt(CHESS960_TOTAL)];
    }
    const raw = randomInt(CHESS960_TOTAL - 1);
    return [raw >= STANDARD_CHESS_SP ? raw + 1 : raw];
  }

  // Build candidate pool and use Fisher–Yates shuffle via @/utils/random
  const pool: number[] = [];
  for (let i = 0; i < CHESS960_TOTAL; i++) {
    if (excludeStandard && i === STANDARD_CHESS_SP) continue;
    pool.push(i);
  }
  return shuffle(pool).slice(0, safeCount);
}

/** Light vs dark square check: a1 (file=0, rank=1) is dark; (file + rank) % 2 === 0 is light */
function isLightSquare(fileIndex: number, rankNumber: number): boolean {
  return (fileIndex + rankNumber) % 2 === 0;
}

export function Chess960Generator() {
  const t = useTranslations('tools.chess960Generator.ui');

  const [batchCount, setBatchCount] = useState(1);
  const [excludeStandard, setExcludeStandard] = useState(false);
  const [fenFormat, setFenFormat] = useState<FenFormat>('xfen');
  const [positions, setPositions] = useState<Chess960Position[]>(() => [
    getChess960Position(STANDARD_CHESS_SP),
  ]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [fenCopied, setFenCopied] = useState(false);

  const activePosition = positions[activeIndex] ?? positions[0];

  const handleGenerate = () => {
    const ids = drawUniqueSpNumbers(batchCount, excludeStandard);
    setPositions(ids.map((id) => getChess960Position(id)));
    setActiveIndex(0);
    setFenCopied(false);
  };

  const handleLookupSp = (nextValue: number) => {
    const id = clampScharnaglId(nextValue);
    const decoded = getChess960Position(id);
    setPositions([decoded]);
    setActiveIndex(0);
    setFenCopied(false);
  };

  const handleJumpStandard = () => {
    setPositions([getChess960Position(STANDARD_CHESS_SP)]);
    setActiveIndex(0);
    setFenCopied(false);
  };

  const activeFen = fenFormat === 'xfen' ? activePosition.xfen : activePosition.shredderFen;

  const handleCopyFen = async () => {
    const ok = await copyText(activeFen);
    if (ok) {
      setFenCopied(true);
      window.setTimeout(() => setFenCopied(false), 2000);
    }
  };

  const getPlainText = useMemo(
    () => () =>
      positions
        .map((pos, idx) => {
          const fen = fenFormat === 'xfen' ? pos.xfen : pos.shredderFen;
          const prefix = positions.length > 1 ? `${t('roundLabel', { round: idx + 1 })} | ` : '';
          return `${prefix}SP #${pos.id} | ${pos.backRank} | ${fen}`;
        })
        .join('\n'),
    [positions, fenFormat, t]
  );

  const getCsvText = useMemo(
    () => () => {
      const header = ['Round', 'SP_Number', 'Back_Rank', 'Shredder_Castling', 'X_FEN', 'Shredder_FEN']
        .map(csvCell)
        .join(',');
      const rows = positions.map((pos, idx) =>
        [
          String(idx + 1),
          String(pos.id),
          pos.backRank,
          pos.castlingShredder,
          pos.xfen,
          pos.shredderFen,
        ]
          .map(csvCell)
          .join(',')
      );
      return [header, ...rows].join('\n');
    },
    [positions]
  );

  const fenOptions: { value: FenFormat; label: string }[] = [
    { value: 'xfen', label: t('fenFormatXfen') },
    { value: 'shredder', label: t('fenFormatShredder') },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6 min-w-0">
      {/* Control card */}
      <div className="card p-4 sm:p-6 bg-white space-y-6 min-w-0">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-end">
          <NumberStepper
            label={t('spLookupLabel')}
            value={activePosition.id}
            onChange={handleLookupSp}
            min={0}
            max={CHESS960_TOTAL - 1}
            hint={t('spLookupHint')}
          />
          <NumberStepper
            label={t('batchCountLabel')}
            value={batchCount}
            onChange={setBatchCount}
            min={1}
            max={MAX_BATCH_COUNT}
            hint={t('batchCountHint')}
          />
          <OptionToggle
            label={t('fenFormatLabel')}
            value={fenFormat}
            options={fenOptions}
            onChange={setFenFormat}
          />
        </div>

        {/* Exclude standard #518 toggle + primary action row */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2 border-t border-neutral-100">
          <label className="inline-flex items-start gap-2.5 text-sm text-neutral-700 cursor-pointer select-none min-w-0">
            <input
              type="checkbox"
              checked={excludeStandard}
              onChange={(event) => setExcludeStandard(event.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
            />
            <span dir="auto" className="break-words">
              {t('excludeStandardLabel')}
            </span>
          </label>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleGenerate}
              className="btn btn-primary px-5 py-2.5 text-sm sm:text-base font-semibold"
            >
              {batchCount > 1
                ? t('generateBatchButton', { count: batchCount })
                : t('generateSingleButton')}
            </button>
            <button
              type="button"
              onClick={handleJumpStandard}
              className="btn btn-secondary px-4 py-2.5 text-sm"
            >
              {t('standardPresetButton')}
            </button>
          </div>
        </div>
      </div>

      {/* Active position board preview card */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
        {/* Position header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-neutral-100 min-w-0">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <span
              dir="ltr"
              className="inline-flex items-center rounded-lg bg-primary-600 px-3 py-1 text-base sm:text-lg font-bold text-white tabular-nums"
            >
              SP #{activePosition.id}
            </span>
            <code
              dir="ltr"
              className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1 font-mono text-base sm:text-lg font-bold tracking-[0.18em] text-neutral-900"
            >
              {activePosition.backRank}
            </code>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border ${
                activePosition.isStandard
                  ? 'border-amber-200 bg-amber-50 text-amber-800'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800'
              }`}
            >
              {activePosition.isStandard ? t('badgeStandard') : t('badgeVariant')}
            </span>
          </div>

          <ResultToolbar
            getText={getPlainText}
            getCsv={getCsvText}
            fileName={
              positions.length > 1
                ? `chess960_batch_${positions.length}`
                : `chess960_sp_${activePosition.id}`
            }
            labels={{
              copy: t('copyAll'),
              copied: t('copied'),
              exportTxt: t('exportTxt'),
              exportCsv: t('exportCsv'),
            }}
          />
        </div>

        {/* 8-column two-tone Chess960 board preview (strictly LTR to preserve a–h orientation) */}
        <div dir="ltr" className="w-full max-w-[460px] mx-auto min-w-0">
          {/* Top file labels a–h */}
          <div className="grid grid-cols-[1.25rem_repeat(8,minmax(0,1fr))] items-center mb-1 text-[11px] sm:text-xs font-mono font-semibold text-neutral-500 select-none">
            <span aria-hidden="true" />
            {FILES.map((file) => (
              <span key={`top-${file}`} className="text-center">
                {file}
              </span>
            ))}
          </div>

          <div
            role="img"
            aria-label={t('boardAriaLabel', {
              id: activePosition.id,
              rank: activePosition.backRank,
            })}
            className="rounded-xl overflow-hidden border-2 border-amber-900/30 shadow-sm bg-amber-900/10"
          >
            {/* Rank 8: Black back rank */}
            <div className="grid grid-cols-[1.25rem_repeat(8,minmax(0,1fr))]">
              <div className="flex items-center justify-center bg-neutral-100 text-[11px] font-mono font-semibold text-neutral-500 border-r border-neutral-200">
                8
              </div>
              {activePosition.pieces.map((piece, fileIdx) => {
                const light = isLightSquare(fileIdx, 8);
                return (
                  <div
                    key={`r8-${FILES[fileIdx]}`}
                    className={`aspect-square flex items-center justify-center text-xl min-[360px]:text-2xl sm:text-3xl leading-none select-none ${
                      light ? 'bg-amber-50' : 'bg-amber-200/85'
                    } text-neutral-950`}
                    title={`${FILES[fileIdx]}8: ${piece.toLowerCase()}`}
                  >
                    {BLACK_PIECE_GLYPH[piece]}
                  </div>
                );
              })}
            </div>

            {/* Rank 7: Black pawns */}
            <div className="grid grid-cols-[1.25rem_repeat(8,minmax(0,1fr))]">
              <div className="flex items-center justify-center bg-neutral-100 text-[11px] font-mono font-semibold text-neutral-500 border-r border-neutral-200">
                7
              </div>
              {FILES.map((file, fileIdx) => {
                const light = isLightSquare(fileIdx, 7);
                return (
                  <div
                    key={`r7-${file}`}
                    className={`aspect-square flex items-center justify-center text-lg min-[360px]:text-xl sm:text-2xl leading-none select-none ${
                      light ? 'bg-amber-50' : 'bg-amber-200/85'
                    } text-neutral-900`}
                  >
                    {BLACK_PIECE_GLYPH.P}
                  </div>
                );
              })}
            </div>

            {/* Middle ranks 6–3 compact divider */}
            <div className="flex items-center justify-center gap-2 py-1.5 px-2 bg-neutral-100/90 border-y border-dashed border-neutral-300 text-[11px] sm:text-xs text-neutral-500">
              <span className="font-mono">6–3</span>
              <span>·</span>
              <span dir="auto" className="truncate">
                {t('emptyMiddleRanks')}
              </span>
            </div>

            {/* Rank 2: White pawns */}
            <div className="grid grid-cols-[1.25rem_repeat(8,minmax(0,1fr))]">
              <div className="flex items-center justify-center bg-neutral-100 text-[11px] font-mono font-semibold text-neutral-500 border-r border-neutral-200">
                2
              </div>
              {FILES.map((file, fileIdx) => {
                const light = isLightSquare(fileIdx, 2);
                return (
                  <div
                    key={`r2-${file}`}
                    className={`aspect-square flex items-center justify-center text-lg min-[360px]:text-xl sm:text-2xl leading-none select-none ${
                      light ? 'bg-amber-50' : 'bg-amber-200/85'
                    } text-neutral-900`}
                  >
                    {WHITE_PIECE_GLYPH.P}
                  </div>
                );
              })}
            </div>

            {/* Rank 1: White back rank */}
            <div className="grid grid-cols-[1.25rem_repeat(8,minmax(0,1fr))]">
              <div className="flex items-center justify-center bg-neutral-100 text-[11px] font-mono font-semibold text-neutral-500 border-r border-neutral-200">
                1
              </div>
              {activePosition.pieces.map((piece, fileIdx) => {
                const light = isLightSquare(fileIdx, 1);
                return (
                  <div
                    key={`r1-${FILES[fileIdx]}`}
                    className={`aspect-square flex items-center justify-center text-xl min-[360px]:text-2xl sm:text-3xl leading-none select-none ${
                      light ? 'bg-amber-50' : 'bg-amber-200/85'
                    } text-neutral-950`}
                    title={`${FILES[fileIdx]}1: ${piece}`}
                  >
                    {WHITE_PIECE_GLYPH[piece]}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom file labels a–h */}
          <div className="grid grid-cols-[1.25rem_repeat(8,minmax(0,1fr))] items-center mt-1 text-[11px] sm:text-xs font-mono font-semibold text-neutral-500 select-none">
            <span aria-hidden="true" />
            {FILES.map((file) => (
              <span key={`bot-${file}`} className="text-center">
                {file}
              </span>
            ))}
          </div>
        </div>

        {/* Key piece coordinates summary */}
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
          <div className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2.5 min-w-0">
            <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
              {t('statKingLabel')}
            </dt>
            <dd dir="ltr" className="mt-0.5 font-mono font-semibold text-neutral-900">
              {activePosition.kingFile}1 / {activePosition.kingFile}8
            </dd>
          </div>
          <div className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2.5 min-w-0">
            <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
              {t('statRooksLabel')}
            </dt>
            <dd dir="ltr" className="mt-0.5 font-mono font-semibold text-neutral-900">
              {activePosition.queensideRookFile}1 · {activePosition.kingsideRookFile}1
            </dd>
          </div>
          <div className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2.5 min-w-0">
            <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
              {t('statBishopsLabel')}
            </dt>
            <dd dir="ltr" className="mt-0.5 font-mono font-semibold text-neutral-900">
              {activePosition.lightBishopFile}1 · {activePosition.darkBishopFile}1
            </dd>
          </div>
          <div className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2.5 min-w-0">
            <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
              {t('statCastlingLabel')}
            </dt>
            <dd dir="ltr" className="mt-0.5 font-mono font-semibold text-neutral-900">
              {activePosition.castlingShredder}
            </dd>
          </div>
        </dl>

        {/* FEN string box with one-click copy */}
        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 sm:p-4 space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
              {fenFormat === 'xfen' ? t('fenFormatXfen') : t('fenFormatShredder')}
            </span>
            <button
              type="button"
              onClick={handleCopyFen}
              className="btn btn-secondary text-xs py-1.5 px-3"
            >
              {fenCopied ? t('fenCopiedButton') : t('copyFenButton')}
            </button>
          </div>
          <div dir="ltr" className="overflow-x-auto">
            <code className="block whitespace-nowrap font-mono text-xs sm:text-sm text-neutral-800 py-0.5">
              {activeFen}
            </code>
          </div>
        </div>
      </div>

      {/* Multi-round batch list (when generating 2–20 unique positions) */}
      {positions.length > 1 && (
        <div className="card p-4 sm:p-6 bg-white space-y-4 min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 dir="auto" className="text-base sm:text-lg font-semibold text-neutral-900 break-words">
              {t('batchListTitle', { count: positions.length })}
            </h2>
            <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
              {t('batchListHint')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {positions.map((pos, index) => {
              const isSelected = index === activeIndex;
              return (
                <button
                  key={`${pos.id}-${index}`}
                  type="button"
                  onClick={() => {
                    setActiveIndex(index);
                    setFenCopied(false);
                  }}
                  aria-pressed={isSelected}
                  className={`flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-start transition-colors min-w-0 ${
                    isSelected
                      ? 'border-primary-500 bg-primary-50/70 ring-1 ring-primary-500/30'
                      : 'border-neutral-200 bg-white hover:bg-neutral-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-xs font-semibold text-neutral-500 tabular-nums shrink-0">
                      {t('roundLabel', { round: index + 1 })}
                    </span>
                    <span
                      dir="ltr"
                      className="rounded bg-neutral-100 px-2 py-0.5 font-mono text-xs font-bold text-neutral-800 tabular-nums shrink-0"
                    >
                      #{pos.id}
                    </span>
                  </div>
                  <code
                    dir="ltr"
                    className="font-mono text-sm font-semibold tracking-widest text-neutral-900 truncate"
                  >
                    {pos.backRank}
                  </code>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
