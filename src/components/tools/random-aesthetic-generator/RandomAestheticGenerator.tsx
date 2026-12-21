'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  AESTHETICS,
  buildCssVariables,
  drawFusionAesthetic,
  drawUniqueAesthetic,
  filterAestheticsByVibe,
  formatRgb,
  getContrastTextColor,
  type AestheticFilter,
  type AestheticItem,
  type AestheticVibe,
  type FusionAesthetic,
} from '@/utils/aesthetics';

type GeneratorMode = 'single' | 'fusion';

type GeneratedCard =
  | { kind: 'single'; data: AestheticItem }
  | { kind: 'fusion'; data: FusionAesthetic };

const FILTER_OPTIONS: readonly AestheticFilter[] = [
  'all',
  'warm',
  'cool',
  'neon',
  'vintage',
  'nature',
];

const INITIAL_CARD: GeneratedCard = {
  kind: 'single',
  data: AESTHETICS[0],
};

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function RandomAestheticGenerator() {
  const t = useTranslations('tools.randomAestheticGenerator.ui');

  const [mode, setMode] = useState<GeneratorMode>('single');
  const [vibeFilter, setVibeFilter] = useState<AestheticFilter>('all');
  const [current, setCurrent] = useState<GeneratedCard>(INITIAL_CARD);
  const [history, setHistory] = useState<GeneratedCard[]>([INITIAL_CARD]);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [copiedCss, setCopiedCss] = useState(false);
  const [downloadedPng, setDownloadedPng] = useState(false);
  const [poolNotice, setPoolNotice] = useState(false);

  const seenIdsRef = useRef<Set<string>>(new Set([INITIAL_CARD.data.id]));

  const filteredCount = useMemo(
    () => filterAestheticsByVibe(vibeFilter).length,
    [vibeFilter]
  );

  const vibeLabel = useCallback(
    (vibe: AestheticFilter) => {
      const map: Record<AestheticFilter, string> = {
        all: t('vibeAll'),
        warm: t('vibeWarm'),
        cool: t('vibeCool'),
        neon: t('vibeNeon'),
        vintage: t('vibeVintage'),
        nature: t('vibeNature'),
      };
      return map[vibe];
    },
    [t]
  );

  const handleGenerate = useCallback(
    (targetMode: GeneratorMode = mode, targetVibe: AestheticFilter = vibeFilter) => {
      setCopiedHex(null);
      setCopiedCss(false);
      setDownloadedPng(false);

      if (targetMode === 'fusion') {
        const lastId = current.kind === 'fusion' ? current.data.id : undefined;
        const fusion = drawFusionAesthetic(targetVibe, lastId);
        const card: GeneratedCard = { kind: 'fusion', data: fusion };
        setCurrent(card);
        setPoolNotice(false);
        setHistory((prev) => [card, ...prev.filter((c) => c.data.id !== card.data.id)].slice(0, 8));
        return;
      }

      const { item, poolReset } = drawUniqueAesthetic(targetVibe, seenIdsRef.current);
      if (poolReset) {
        seenIdsRef.current = new Set([item.id]);
      } else {
        seenIdsRef.current.add(item.id);
      }
      setPoolNotice(poolReset);

      const card: GeneratedCard = { kind: 'single', data: item };
      setCurrent(card);
      setHistory((prev) => [card, ...prev.filter((c) => c.data.id !== card.data.id)].slice(0, 8));
    },
    [current, mode, vibeFilter]
  );

  const handleModeChange = (nextMode: GeneratorMode) => {
    setMode(nextMode);
    handleGenerate(nextMode, vibeFilter);
  };

  const handleVibeChange = (nextVibe: AestheticFilter) => {
    setVibeFilter(nextVibe);
    seenIdsRef.current = new Set();
    handleGenerate(mode, nextVibe);
  };

  const palette = current.data.palette;
  const cssCode = useMemo(
    () => buildCssVariables(palette, current.data.name),
    [palette, current.data.name]
  );

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex.toUpperCase());
      setCopiedHex(hex);
      window.setTimeout(() => {
        setCopiedHex((prev) => (prev === hex ? null : prev));
      }, 1500);
    } catch {
      // Fallback ignored when clipboard permission unavailable
    }
  };

  const handleCopyCss = async () => {
    try {
      await navigator.clipboard.writeText(cssCode);
      setCopiedCss(true);
      window.setTimeout(() => setCopiedCss(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    const width = 1200;
    const height = 675;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background card
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    // Subtle header gradient bar
    const grad = ctx.createLinearGradient(0, 0, width, 0);
    palette.forEach((hex, idx) => {
      grad.addColorStop(idx / Math.max(1, palette.length - 1), hex);
    });
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, 16);

    // Title & meta
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 42px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(current.data.name, 56, 86, width - 112);

    const subtitleText =
      current.kind === 'single'
        ? `${current.data.era}  ·  ${vibeLabel(current.data.vibe)}`
        : `${current.data.primary.era}  ×  ${current.data.secondary.era}`;
    ctx.fillStyle = '#4B5563';
    ctx.font = '500 20px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(subtitleText, 56, 122, width - 112);

    // 5 Swatches
    const swatchTop = 156;
    const swatchHeight = 290;
    const gap = 16;
    const totalSwatchWidth = width - 112;
    const swatchWidth = (totalSwatchWidth - gap * 4) / 5;

    palette.forEach((hex, idx) => {
      const x = 56 + idx * (swatchWidth + gap);
      drawRoundedRect(ctx, x, swatchTop, swatchWidth, swatchHeight, 16);
      ctx.fillStyle = hex;
      ctx.fill();

      ctx.strokeStyle = 'rgba(17, 24, 39, 0.12)';
      ctx.lineWidth = 1;
      ctx.stroke();

      const textColor = getContrastTextColor(hex);
      ctx.fillStyle = textColor;
      ctx.font = 'bold 22px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(hex.toUpperCase(), x + 16, swatchTop + swatchHeight - 46, swatchWidth - 32);

      ctx.globalAlpha = 0.85;
      ctx.font = '500 14px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(formatRgb(hex), x + 16, swatchTop + swatchHeight - 20, swatchWidth - 32);
      ctx.globalAlpha = 1;
    });

    // Metadata strips
    const infoTop = 486;
    ctx.fillStyle = '#111827';
    ctx.font = '600 17px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(`Textures: ${current.data.textures.join(' · ')}`, 56, infoTop, width - 112);

    ctx.fillStyle = '#374151';
    ctx.font = '500 17px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(`Elements: ${current.data.elements.join(' · ')}`, 56, infoTop + 34, width - 112);

    ctx.fillStyle = '#4B5563';
    ctx.font = '500 16px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(
      `Keywords: ${current.data.keywords.join(' · ')}   |   Mood: ${current.data.moodTags.join(' · ')}`,
      56,
      infoTop + 68,
      width - 112
    );

    // Footer line & branding
    ctx.strokeStyle = '#E5E7EB';
    ctx.beginPath();
    ctx.moveTo(56, height - 66);
    ctx.lineTo(width - 56, height - 66);
    ctx.stroke();

    ctx.fillStyle = '#6B7280';
    ctx.font = '500 16px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('randomgroup.org/random-aesthetic-generator', 56, height - 30);

    const link = document.createElement('a');
    const slug = current.data.id.replace(/[^a-z0-9-_]/gi, '-').toLowerCase();
    link.download = `aesthetic-${slug}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();

    setDownloadedPng(true);
    window.setTimeout(() => setDownloadedPng(false), 1800);
  };

  const gradientCss = useMemo(
    () => `linear-gradient(90deg, ${palette.join(', ')})`,
    [palette]
  );

  const vibeBadge = (vibe: AestheticVibe) => {
    const styles: Record<AestheticVibe, string> = {
      warm: 'bg-amber-50 text-amber-800 border-amber-200',
      cool: 'bg-sky-50 text-sky-800 border-sky-200',
      neon: 'bg-fuchsia-50 text-fuchsia-800 border-fuchsia-200',
      vintage: 'bg-stone-100 text-stone-800 border-stone-300',
      nature: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    };
    return styles[vibe];
  };

  return (
    <div className="space-y-5 min-w-0">
      {/* Control Panel */}
      <div className="card p-4 sm:p-6 bg-white space-y-4 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 min-w-0">
          {/* Mode Toggle */}
          <div className="space-y-1.5 min-w-0">
            <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('modeLabel')}
            </span>
            <div className="inline-flex flex-wrap gap-1.5 rounded-xl bg-neutral-100 p-1 max-w-full">
              <button
                type="button"
                onClick={() => handleModeChange('single')}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  mode === 'single'
                    ? 'bg-white text-neutral-900 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {t('modeSingle')}
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('fusion')}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  mode === 'fusion'
                    ? 'bg-white text-primary-700 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {t('modeFusion')}
              </button>
            </div>
          </div>

          {/* Pool Counter */}
          <div dir="auto" className="text-xs sm:text-sm text-neutral-600">
            {t('poolCount', { count: filteredCount, total: AESTHETICS.length })}
          </div>
        </div>

        {/* Vibe Filter Pills */}
        <div className="space-y-1.5 min-w-0">
          <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
            {t('vibeFilterLabel')}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {FILTER_OPTIONS.map((option) => {
              const active = vibeFilter === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => handleVibeChange(option)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition-colors ${
                    active
                      ? 'bg-primary-600 text-white border-primary-600 shadow-sm'
                      : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50'
                  }`}
                >
                  {vibeLabel(option)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary & Export Actions */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => handleGenerate()}
            className="btn-primary px-5 py-2.5 text-sm sm:text-base font-semibold"
          >
            {mode === 'fusion' ? t('generateFusionButton') : t('generateButton')}
          </button>

          <button
            type="button"
            onClick={handleCopyCss}
            className="px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-white text-xs sm:text-sm font-medium text-neutral-800 hover:bg-neutral-50 transition-colors"
          >
            {copiedCss ? t('cssCopied') : t('copyCssButton')}
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            className="px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-white text-xs sm:text-sm font-medium text-neutral-800 hover:bg-neutral-50 transition-colors"
          >
            {downloadedPng ? t('pngDownloaded') : t('downloadPngButton')}
          </button>
        </div>

        {poolNotice && (
          <p dir="auto" className="text-xs text-primary-700 bg-primary-50 border border-primary-100 rounded-lg px-3 py-2">
            {t('poolCycleReset')}
          </p>
        )}
      </div>

      {/* Main Aesthetic Inspiration Card */}
      <section
        aria-live="polite"
        className="card overflow-hidden bg-white min-w-0"
      >
        {/* Top 5-Color Gradient Strip */}
        <div className="h-3 w-full" style={{ background: gradientCss }} />

        <div className="p-4 sm:p-6 space-y-6 min-w-0">
          {/* Card Header */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 min-w-0">
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {current.kind === 'single' ? (
                  <>
                    <span
                      dir="auto"
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${vibeBadge(current.data.vibe)}`}
                    >
                      {vibeLabel(current.data.vibe)}
                    </span>
                    <span dir="ltr" className="text-xs font-medium text-neutral-500">
                      {current.data.era}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border border-primary-200 bg-primary-50 text-primary-700">
                      {t('fusionBadge')}
                    </span>
                    <span
                      dir="auto"
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${vibeBadge(current.data.primary.vibe)}`}
                    >
                      {current.data.primary.name}
                    </span>
                    <span className="text-xs text-neutral-400">×</span>
                    <span
                      dir="auto"
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${vibeBadge(current.data.secondary.vibe)}`}
                    >
                      {current.data.secondary.name}
                    </span>
                  </>
                )}
              </div>

              <h2
                dir="auto"
                className="text-2xl sm:text-3xl font-bold text-neutral-900 break-words"
              >
                {current.data.name}
              </h2>

              <p dir="auto" className="text-sm text-neutral-600 break-words">
                <span className="font-semibold text-neutral-800">{t('lightingLabel')}: </span>
                {current.data.lighting}
              </p>
            </div>

            {/* Mood Tags */}
            <div className="flex flex-wrap gap-1.5 sm:justify-end shrink-0">
              {current.data.moodTags.map((tag) => (
                <span
                  key={tag}
                  dir="auto"
                  className="px-2.5 py-1 rounded-lg bg-neutral-100 text-neutral-700 text-xs font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* 5-Color Interactive HEX / RGB Palette */}
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 dir="auto" className="text-sm font-semibold text-neutral-900">
                {t('paletteHeading')}
              </h3>
              <span dir="auto" className="text-xs text-neutral-500">
                {t('paletteHint')}
              </span>
            </div>

            <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-5 gap-2.5">
              {palette.map((hex, index) => {
                const textColor = getContrastTextColor(hex);
                const isCopied = copiedHex === hex;
                return (
                  <button
                    key={`${hex}-${index}`}
                    type="button"
                    onClick={() => handleCopyHex(hex)}
                    aria-label={t('copyColorAria', { hex: hex.toUpperCase() })}
                    className="group relative flex flex-col justify-between rounded-xl border border-black/10 p-3 min-h-[108px] sm:min-h-[136px] text-start transition-transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    style={{ backgroundColor: hex, color: textColor }}
                  >
                    <div className="flex items-center justify-between gap-1 w-full">
                      <span dir="ltr" className="text-[11px] font-mono opacity-75">
                        #{index + 1}
                      </span>
                      <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-black/15">
                        {isCopied ? t('copiedShort') : t('copyShort')}
                      </span>
                    </div>

                    <div className="space-y-0.5 min-w-0">
                      <div dir="ltr" className="text-sm font-bold font-mono tracking-tight break-all">
                        {hex.toUpperCase()}
                      </div>
                      <div dir="ltr" className="text-[11px] font-mono opacity-85 break-all">
                        {formatRgb(hex)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fusion Prompt Callout */}
          {current.kind === 'fusion' && (
            <div className="rounded-xl border border-primary-200 bg-primary-50/60 p-4 space-y-1.5 min-w-0">
              <h3 dir="auto" className="text-sm font-semibold text-primary-950">
                {t('fusionPromptTitle')}
              </h3>
              <p dir="auto" className="text-sm text-primary-900/90 leading-relaxed break-words">
                {t('fusionPromptBody', {
                  primary: current.data.primary.name,
                  secondary: current.data.secondary.name,
                  textureA: current.data.primary.textures[0],
                  textureB: current.data.secondary.textures[0],
                  elementA: current.data.primary.elements[0],
                  elementB: current.data.secondary.elements[0],
                })}
              </p>
            </div>
          )}

          {/* Core Materials, Fashion/Architecture Elements, Atmosphere Keywords */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 min-w-0">
            <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 space-y-2 min-w-0">
              <h3 dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                {t('texturesHeading')}
              </h3>
              <ul className="space-y-1.5 text-sm text-neutral-800">
                {current.data.textures.map((texture) => (
                  <li key={texture} dir="auto" className="flex items-start gap-2 break-words">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary-500 shrink-0" />
                    <span>{texture}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 space-y-2 min-w-0">
              <h3 dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                {t('elementsHeading')}
              </h3>
              <ul className="space-y-1.5 text-sm text-neutral-800">
                {current.data.elements.map((element) => (
                  <li key={element} dir="auto" className="flex items-start gap-2 break-words">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary-500 shrink-0" />
                    <span>{element}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 space-y-2 min-w-0">
              <h3 dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                {t('keywordsHeading')}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {current.data.keywords.map((kw) => (
                  <span
                    key={kw}
                    dir="auto"
                    className="px-2.5 py-1 rounded-full border border-neutral-200 bg-white text-xs font-medium text-neutral-700"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Exportable CSS Variables Preview */}
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 dir="auto" className="text-sm font-semibold text-neutral-900">
                {t('cssHeading')}
              </h3>
              <button
                type="button"
                onClick={handleCopyCss}
                className="text-xs font-medium text-primary-700 hover:underline"
              >
                {copiedCss ? t('cssCopied') : t('copyCssButton')}
              </button>
            </div>
            <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-neutral-900 p-3.5">
              <pre
                dir="ltr"
                className="text-xs font-mono leading-relaxed text-neutral-100 whitespace-pre"
              >
                {cssCode}
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Draws Strip */}
      {history.length > 1 && (
        <div className="card p-4 bg-white space-y-2.5 min-w-0">
          <h3 dir="auto" className="text-sm font-semibold text-neutral-900">
            {t('historyHeading')}
          </h3>
          <div className="flex flex-wrap gap-2">
            {history.map((entry) => {
              const isSelected = entry.data.id === current.data.id && entry.kind === current.kind;
              return (
                <button
                  key={`${entry.kind}-${entry.data.id}`}
                  type="button"
                  onClick={() => setCurrent(entry)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors max-w-full ${
                    isSelected
                      ? 'border-primary-500 bg-primary-50 text-primary-800'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  <span className="inline-flex items-center -space-x-1 shrink-0" aria-hidden="true">
                    {entry.data.palette.slice(0, 3).map((c, idx) => (
                      <span
                        key={`${c}-${idx}`}
                        className="h-3.5 w-3.5 rounded-full border border-white"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </span>
                  <span dir="auto" className="truncate max-w-[180px]">
                    {entry.data.name}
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
