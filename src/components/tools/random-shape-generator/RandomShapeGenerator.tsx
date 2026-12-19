'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, downloadText } from '@/utils/download';
import {
  downloadSvgAsPng,
  generateArtComposition,
  generateShapeCards,
  type FillStyle,
  type GeneratedComposition,
  type GeneratedShapeCard,
  type ShapeCategoryFilter,
  type SvgPrimitive,
  type ToolMode,
} from './shapeGeometry';

const CATEGORY_OPTIONS: readonly ShapeCategoryFilter[] = [
  'all',
  'polygons2d',
  'wireframes3d',
  'organicStars',
];

const FILL_OPTIONS: readonly FillStyle[] = ['solid', 'outline', 'pastel'];
const CARD_COUNTS = [1, 2, 3, 4, 5, 6] as const;
const LAYER_COUNTS = [3, 4, 5] as const;

function renderPrimitives(primitives: readonly SvgPrimitive[], prefix: string) {
  return primitives.map((p, index) => {
    const key = `${prefix}-${index}`;
    const common = {
      fill: p.fill,
      fillOpacity: p.fillOpacity,
      stroke: p.stroke,
      strokeWidth: p.strokeWidth,
      strokeLinejoin: 'round' as const,
      strokeLinecap: 'round' as const,
      strokeDasharray: p.strokeDasharray,
    };
    if (p.kind === 'circle') {
      return <circle key={key} cx={p.cx} cy={p.cy} r={p.r} {...common} />;
    }
    if (p.kind === 'ellipse') {
      return <ellipse key={key} cx={p.cx} cy={p.cy} rx={p.rx} ry={p.ry} {...common} />;
    }
    if (p.kind === 'line') {
      return <line key={key} x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2} {...common} />;
    }
    return <path key={key} d={p.d} {...common} />;
  });
}

export function RandomShapeGenerator() {
  const t = useTranslations('tools.randomShapeGenerator.ui');

  const [mode, setMode] = useState<ToolMode>('study');
  const [category, setCategory] = useState<ShapeCategoryFilter>('all');
  const [fillStyle, setFillStyle] = useState<FillStyle>('solid');
  const [cardCount, setCardCount] = useState<number>(3);
  const [layerCount, setLayerCount] = useState<number>(4);

  const [cards, setCards] = useState<GeneratedShapeCard[]>([]);
  const [composition, setComposition] = useState<GeneratedComposition | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [exportingId, setExportingId] = useState<string | null>(null);

  const runGenerate = useCallback(
    (
      nextMode: ToolMode,
      nextCategory: ShapeCategoryFilter,
      nextFill: FillStyle,
      nextCardCount: number,
      nextLayerCount: number
    ) => {
      if (nextMode === 'study') {
        setCards(generateShapeCards(nextCategory, nextFill, nextCardCount));
      } else {
        setComposition(generateArtComposition(nextCategory, nextFill, nextLayerCount));
      }
    },
    []
  );

  useEffect(() => {
    setCards(generateShapeCards('all', 'solid', 3));
    setComposition(generateArtComposition('all', 'solid', 4));
  }, []);

  const handleModeChange = (nextMode: ToolMode) => {
    setMode(nextMode);
    runGenerate(nextMode, category, fillStyle, cardCount, layerCount);
  };

  const handleCategoryChange = (nextCategory: ShapeCategoryFilter) => {
    setCategory(nextCategory);
    runGenerate(mode, nextCategory, fillStyle, cardCount, layerCount);
  };

  const handleFillChange = (nextFill: FillStyle) => {
    setFillStyle(nextFill);
    runGenerate(mode, category, nextFill, cardCount, layerCount);
  };

  const handleCardCountChange = (nextCount: number) => {
    setCardCount(nextCount);
    runGenerate('study', category, fillStyle, nextCount, layerCount);
  };

  const handleLayerCountChange = (nextLayers: number) => {
    setLayerCount(nextLayers);
    runGenerate('composition', category, fillStyle, cardCount, nextLayers);
  };

  const handleCopySvg = async (id: string, svgMarkup: string) => {
    const ok = await copyText(svgMarkup);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1800);
    }
  };

  const handleDownloadSvg = (filename: string, svgMarkup: string) => {
    downloadText(filename, svgMarkup, 'image/svg+xml');
  };

  const handleDownloadPng = async (
    id: string,
    filename: string,
    svgMarkup: string,
    width: number,
    height: number
  ) => {
    setExportingId(id);
    await downloadSvgAsPng(svgMarkup, filename, width, height);
    setExportingId((prev) => (prev === id ? null : prev));
  };

  const activePillClass =
    'bg-primary-600 text-white border-primary-600 shadow-sm';
  const idlePillClass =
    'bg-white text-neutral-700 border-neutral-200 hover:border-primary-300 hover:bg-primary-50/40';

  return (
    <div className="space-y-6 min-w-0">
      {/* Control Panel */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
        {/* Mode Switcher */}
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('modeLabel')}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              aria-pressed={mode === 'study'}
              onClick={() => handleModeChange('study')}
              className={`rounded-xl border p-3 text-start transition-all min-w-0 ${
                mode === 'study'
                  ? 'border-primary-600 bg-primary-50/70 ring-1 ring-primary-600'
                  : 'border-neutral-200 bg-white hover:border-primary-300'
              }`}
            >
              <div dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                {t('modeStudy')}
              </div>
              <p dir="auto" className="mt-1 text-xs text-neutral-600 break-words">
                {t('modeStudyHint')}
              </p>
            </button>
            <button
              type="button"
              aria-pressed={mode === 'composition'}
              onClick={() => handleModeChange('composition')}
              className={`rounded-xl border p-3 text-start transition-all min-w-0 ${
                mode === 'composition'
                  ? 'border-primary-600 bg-primary-50/70 ring-1 ring-primary-600'
                  : 'border-neutral-200 bg-white hover:border-primary-300'
              }`}
            >
              <div dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                {t('modeComposition')}
              </div>
              <p dir="auto" className="mt-1 text-xs text-neutral-600 break-words">
                {t('modeCompositionHint')}
              </p>
            </button>
          </div>
        </div>

        {/* Filter Row: Category + Fill Style + Count */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-2 border-t border-neutral-100 min-w-0">
          {/* Category Filter */}
          <div className="lg:col-span-5 space-y-2 min-w-0">
            <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('categoryLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={category === opt}
                  onClick={() => handleCategoryChange(opt)}
                  dir="auto"
                  className={`rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-colors break-words ${
                    category === opt ? activePillClass : idlePillClass
                  }`}
                >
                  {t(`categories.${opt}`)}
                </button>
              ))}
            </div>
          </div>

          {/* Fill Style Filter */}
          <div className="lg:col-span-4 space-y-2 min-w-0">
            <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('fillStyleLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {FILL_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={fillStyle === opt}
                  onClick={() => handleFillChange(opt)}
                  dir="auto"
                  className={`rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-colors break-words ${
                    fillStyle === opt ? activePillClass : idlePillClass
                  }`}
                >
                  {t(`fillStyles.${opt}`)}
                </button>
              ))}
            </div>
          </div>

          {/* Count Selector */}
          <div className="lg:col-span-3 space-y-2 min-w-0">
            <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {mode === 'study' ? t('cardCountLabel') : t('layerCountLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5" dir="ltr">
              {mode === 'study'
                ? CARD_COUNTS.map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={cardCount === n}
                      onClick={() => handleCardCountChange(n)}
                      className={`h-8 min-w-[2rem] rounded-lg border px-2 text-xs sm:text-sm font-semibold tabular-nums transition-colors ${
                        cardCount === n ? activePillClass : idlePillClass
                      }`}
                    >
                      {n}
                    </button>
                  ))
                : LAYER_COUNTS.map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={layerCount === n}
                      onClick={() => handleLayerCountChange(n)}
                      className={`h-8 min-w-[2.5rem] rounded-lg border px-2.5 text-xs sm:text-sm font-semibold tabular-nums transition-colors ${
                        layerCount === n ? activePillClass : idlePillClass
                      }`}
                    >
                      {n}
                    </button>
                  ))}
            </div>
          </div>
        </div>

        {/* Primary Generate CTA */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-neutral-100">
          <button
            type="button"
            onClick={() => runGenerate(mode, category, fillStyle, cardCount, layerCount)}
            className="btn btn-primary w-full sm:w-auto gap-2"
          >
            <svg
              aria-hidden="true"
              className="w-4 h-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
              <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
              <path d="M16 16h5v5" />
            </svg>
            <span dir="auto">
              {mode === 'study'
                ? t('generateCardsButton', { count: cardCount })
                : t('generateCompositionButton', { layers: layerCount })}
            </span>
          </button>
          <span dir="auto" className="text-xs text-neutral-500 break-words">
            {t('cryptoBadge')}
          </span>
        </div>
      </div>

      {/* Live Output Stage */}
      <div aria-live="polite" className="min-w-0">
        {mode === 'study' ? (
          <div
            className={`grid gap-4 min-w-0 ${
              cards.length === 1
                ? 'grid-cols-1 max-w-md mx-auto'
                : cards.length === 2
                  ? 'grid-cols-1 sm:grid-cols-2'
                  : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {cards.map((card) => {
              const shapeLabel = t(`shapes.${card.shapeKey}`);
              const categoryLabel = t(`categories.${card.category}`);
              const isCopied = copiedId === card.id;
              const isExporting = exportingId === card.id;

              return (
                <article
                  key={card.id}
                  className="card p-4 bg-white flex flex-col justify-between gap-3 min-w-0"
                >
                  {/* Header */}
                  <div className="flex items-start justify-between gap-2 min-w-0">
                    <div className="min-w-0">
                      <h3
                        dir="auto"
                        className="text-base font-bold text-neutral-900 break-words leading-snug"
                      >
                        {shapeLabel}
                      </h3>
                      <span
                        dir="auto"
                        className="inline-block mt-1 rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-600 break-words"
                      >
                        {categoryLabel}
                      </span>
                    </div>
                    <span
                      dir="ltr"
                      className="shrink-0 rounded-md border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 text-[11px] font-mono text-neutral-600 tabular-nums"
                    >
                      {card.rotationDeg}°
                    </span>
                  </div>

                  {/* Vector SVG Canvas */}
                  <div className="rounded-xl border border-neutral-100 bg-neutral-50/70 p-2 flex items-center justify-center overflow-hidden">
                    <svg
                      role="img"
                      aria-label={shapeLabel}
                      viewBox="0 0 240 240"
                      className="w-full max-w-[220px] h-auto block"
                    >
                      {renderPrimitives(card.primitives, card.id)}
                    </svg>
                  </div>

                  {/* Mathematical Metadata Grid */}
                  <dl className="grid grid-cols-2 gap-2 text-xs min-w-0">
                    <div className="rounded-lg bg-neutral-50 border border-neutral-100 p-2 min-w-0">
                      <dt dir="auto" className="text-[11px] text-neutral-500 break-words">
                        {t('metaSides')}
                      </dt>
                      <dd
                        dir="ltr"
                        className="mt-0.5 font-mono font-semibold text-neutral-900 break-words"
                      >
                        {card.sidesOrFaces}
                      </dd>
                    </div>
                    <div className="rounded-lg bg-neutral-50 border border-neutral-100 p-2 min-w-0">
                      <dt dir="auto" className="text-[11px] text-neutral-500 break-words">
                        {t('metaAngleSum')}
                      </dt>
                      <dd
                        dir="ltr"
                        className="mt-0.5 font-mono font-semibold text-neutral-900 break-words"
                      >
                        {card.angleSum}
                      </dd>
                    </div>
                    <div className="rounded-lg bg-neutral-50 border border-neutral-100 p-2 min-w-0">
                      <dt dir="auto" className="text-[11px] text-neutral-500 break-words">
                        {t('metaSymmetry')}
                      </dt>
                      <dd
                        dir="ltr"
                        className="mt-0.5 font-mono font-semibold text-neutral-900 break-words"
                      >
                        {card.symmetry}
                      </dd>
                    </div>
                    <div className="rounded-lg bg-neutral-50 border border-neutral-100 p-2 min-w-0">
                      <dt dir="auto" className="text-[11px] text-neutral-500 break-words">
                        {t('metaFormula')}
                      </dt>
                      <dd
                        dir="ltr"
                        className="mt-0.5 font-mono font-semibold text-neutral-900 break-words"
                      >
                        {card.formula}
                      </dd>
                    </div>
                  </dl>

                  {/* Export Actions */}
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-neutral-100">
                    <button
                      type="button"
                      onClick={() => handleDownloadSvg(`${card.shapeKey}.svg`, card.svgMarkup)}
                      className="flex-1 min-w-[70px] rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 hover:border-neutral-300 transition-colors"
                    >
                      {t('downloadSvg')}
                    </button>
                    <button
                      type="button"
                      disabled={isExporting}
                      onClick={() =>
                        handleDownloadPng(
                          card.id,
                          `${card.shapeKey}.png`,
                          card.svgMarkup,
                          800,
                          800
                        )
                      }
                      className="flex-1 min-w-[70px] rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 hover:border-neutral-300 transition-colors disabled:opacity-60"
                    >
                      {t('downloadPng')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopySvg(card.id, card.svgMarkup)}
                      className="flex-1 min-w-[82px] rounded-lg border border-primary-200 bg-primary-50/70 px-2.5 py-1.5 text-xs font-medium text-primary-700 hover:bg-primary-100/70 transition-colors"
                    >
                      {isCopied ? t('copied') : t('copySvg')}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          composition && (
            <div className="card p-4 sm:p-6 bg-white space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <div className="min-w-0">
                  <h3 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
                    {t('compositionHeading')}
                  </h3>
                  <p dir="auto" className="text-xs sm:text-sm text-neutral-600 break-words">
                    {t('compositionSubtitle', {
                      layers: composition.layers.length,
                      palette: t(`palettes.${composition.paletteId}`),
                    })}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleDownloadSvg(`shape-composition-${composition.paletteId}.svg`, composition.svgMarkup)
                    }
                    className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 hover:border-neutral-300 transition-colors"
                  >
                    {t('downloadSvg')}
                  </button>
                  <button
                    type="button"
                    disabled={exportingId === composition.id}
                    onClick={() =>
                      handleDownloadPng(
                        composition.id,
                        `shape-composition-${composition.paletteId}.png`,
                        composition.svgMarkup,
                        1280,
                        840
                      )
                    }
                    className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 hover:border-neutral-300 transition-colors disabled:opacity-60"
                  >
                    {t('downloadPng')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopySvg(composition.id, composition.svgMarkup)}
                    className="rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-xs sm:text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors"
                  >
                    {copiedId === composition.id ? t('copied') : t('copySvg')}
                  </button>
                </div>
              </div>

              {/* Artboard Canvas */}
              <div className="rounded-xl border border-neutral-200 overflow-hidden bg-neutral-50">
                <svg
                  role="img"
                  aria-label={t('compositionHeading')}
                  viewBox="0 0 640 420"
                  className="w-full h-auto block"
                >
                  <rect width="640" height="420" fill={composition.bg} />
                  {[80, 160, 240, 320, 400, 480, 560].map((x) => (
                    <line
                      key={`gx-${x}`}
                      x1={x}
                      y1={0}
                      x2={x}
                      y2={420}
                      stroke={composition.gridLine}
                      strokeWidth={1}
                      strokeOpacity={0.65}
                    />
                  ))}
                  {[70, 140, 210, 280, 350].map((y) => (
                    <line
                      key={`gy-${y}`}
                      x1={0}
                      y1={y}
                      x2={640}
                      y2={y}
                      stroke={composition.gridLine}
                      strokeWidth={1}
                      strokeOpacity={0.65}
                    />
                  ))}
                  {composition.layers.map((layer) => (
                    <g key={layer.id}>{renderPrimitives(layer.primitives, layer.id)}</g>
                  ))}
                </svg>
              </div>

              {/* Layer Breakdown Chips */}
              <div className="space-y-2 min-w-0">
                <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  {t('compositionLayersLabel')}
                </span>
                <div className="flex flex-wrap gap-2">
                  {composition.layers.map((layer, idx) => (
                    <div
                      key={layer.id}
                      className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-xs min-w-0 max-w-full"
                    >
                      <span
                        aria-hidden="true"
                        className="w-3 h-3 rounded-full shrink-0 border border-black/15"
                        style={{ backgroundColor: layer.color.fill }}
                      />
                      <span dir="auto" className="font-semibold text-neutral-800 break-words">
                        {t(`shapes.${layer.shapeKey}`)}
                      </span>
                      <span dir="ltr" className="font-mono text-neutral-500 tabular-nums shrink-0">
                        #{idx + 1} · {layer.rotationDeg}° · {Math.round(layer.scale * 100)}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
