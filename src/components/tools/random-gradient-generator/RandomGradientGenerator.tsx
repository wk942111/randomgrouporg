'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '../shared/OptionToggle';
import { copyText } from '@/utils/download';
import {
  ANGLE_PRESETS,
  GRADIENT_STYLES,
  GRADIENT_TYPES,
  INITIAL_GRADIENT,
  INITIAL_IDEAS,
  PNG_HEIGHT,
  PNG_WIDTH,
  STOP_COUNT_OPTIONS,
  buildCssCode,
  buildGradientValue,
  clampAngle,
  exportGradientPng,
  generateGradientStops,
  generateInspirationIdeas,
  getContrastInk,
  normalizeHex,
  randomAngle,
  resizeStops,
  type GradientIdea,
  type GradientStop,
  type GradientStyle,
  type GradientType,
} from './gradientUtils';

function LockIcon({ locked }: { locked: boolean }) {
  if (locked) {
    return (
      <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path
          fillRule="evenodd"
          d="M10 2a4 4 0 00-4 4v2H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-1V6a4 4 0 00-4-4zm2 6V6a2 2 0 10-4 0v2h4z"
          clipRule="evenodd"
        />
      </svg>
    );
  }
  return (
    <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path d="M10 2a4 4 0 00-4 4v2H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2H8V6a2 2 0 114 0v1a1 1 0 102 0V6a4 4 0 00-4-4z" />
    </svg>
  );
}

export function RandomGradientGenerator() {
  const t = useTranslations('tools.randomGradientGenerator.ui');

  const [type, setType] = useState<GradientType>(INITIAL_GRADIENT.type);
  const [style, setStyle] = useState<GradientStyle>('any');
  const [angle, setAngle] = useState<number>(INITIAL_GRADIENT.angle);
  const [stops, setStops] = useState<GradientStop[]>(INITIAL_GRADIENT.stops);
  const [ideas, setIdeas] = useState<GradientIdea[]>(() => [...INITIAL_IDEAS]);

  const [copiedCss, setCopiedCss] = useState(false);
  const [copiedHexIndex, setCopiedHexIndex] = useState<number | null>(null);
  const [exportedPng, setExportedPng] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const cssTimerRef = useRef<number | null>(null);
  const hexTimerRef = useRef<number | null>(null);
  const pngTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setAngle(randomAngle());
    setStops(generateGradientStops(2, 'any'));
    setIdeas(generateInspirationIdeas('linear', 2, 'any'));
  }, []);

  useEffect(
    () => () => {
      if (cssTimerRef.current !== null) window.clearTimeout(cssTimerRef.current);
      if (hexTimerRef.current !== null) window.clearTimeout(hexTimerRef.current);
      if (pngTimerRef.current !== null) window.clearTimeout(pngTimerRef.current);
    },
    []
  );

  const stopCount = stops.length as 2 | 3 | 4;

  const gradientValue = useMemo(
    () => buildGradientValue(type, angle, stops),
    [type, angle, stops]
  );

  const cssCode = useMemo(
    () => buildCssCode(type, angle, stops),
    [type, angle, stops]
  );

  const handleGenerate = useCallback(() => {
    setCopiedCss(false);
    setExportedPng(false);
    setAngle((prev) => (type === 'radial' ? prev : randomAngle()));
    setStops((prev) => generateGradientStops(prev.length, style, prev));
  }, [style, type]);

  const handleRefreshIdeas = useCallback(() => {
    setIdeas(generateInspirationIdeas(type, stopCount, style));
  }, [type, stopCount, style]);

  const handleTypeChange = (nextType: GradientType) => {
    setType(nextType);
    setIdeas(generateInspirationIdeas(nextType, stopCount, style));
  };

  const handleStyleChange = (nextStyle: GradientStyle) => {
    setStyle(nextStyle);
    setStops((prev) => generateGradientStops(prev.length, nextStyle, prev));
    setIdeas(generateInspirationIdeas(type, stopCount, nextStyle));
  };

  const handleStopCountChange = (nextCountStr: string) => {
    const nextCount = Number(nextCountStr) as 2 | 3 | 4;
    setStops((prev) => resizeStops(prev, nextCount, style));
    setIdeas(generateInspirationIdeas(type, nextCount, style));
  };

  const handleStopColorChange = (index: number, nextColor: string) => {
    const normalized = normalizeHex(nextColor);
    setStops((prev) =>
      prev.map((stop, idx) => (idx === index ? { ...stop, hex: normalized } : stop))
    );
  };

  const handleToggleLock = (index: number) => {
    setStops((prev) =>
      prev.map((stop, idx) => (idx === index ? { ...stop, locked: !stop.locked } : stop))
    );
  };

  const handleApplyIdea = (idea: GradientIdea) => {
    setType(idea.type);
    setAngle(idea.angle);
    setStops(
      idea.stops.map((stop, index) => ({
        ...stop,
        id: `stop-${index}`,
        locked: false,
      }))
    );
    setCopiedCss(false);
    setExportedPng(false);
  };

  const handleCopyCss = async () => {
    const ok = await copyText(cssCode);
    if (cssTimerRef.current !== null) window.clearTimeout(cssTimerRef.current);
    setCopiedCss(ok);
    if (ok) {
      cssTimerRef.current = window.setTimeout(() => setCopiedCss(false), 2000);
    }
  };

  const handleCopyHex = async (hex: string, index: number) => {
    const ok = await copyText(hex);
    if (hexTimerRef.current !== null) window.clearTimeout(hexTimerRef.current);
    setCopiedHexIndex(ok ? index : null);
    if (ok) {
      hexTimerRef.current = window.setTimeout(() => setCopiedHexIndex(null), 1600);
    }
  };

  const handleExportPng = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const ok = await exportGradientPng(type, angle, stops, PNG_WIDTH, PNG_HEIGHT);
      if (pngTimerRef.current !== null) window.clearTimeout(pngTimerRef.current);
      setExportedPng(ok);
      if (ok) {
        pngTimerRef.current = window.setTimeout(() => setExportedPng(false), 2200);
      }
    } finally {
      setIsExporting(false);
    }
  };

  const angleDisabled = type === 'radial';

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-6">
      <div className="grid gap-6 lg:grid-cols-5 lg:gap-8 min-w-0">
        {/* 左侧控制区 */}
        <div className="min-w-0 space-y-5 lg:col-span-2">
          <OptionToggle
            label={t('typeLabel')}
            value={type}
            options={GRADIENT_TYPES.map((item) => ({
              value: item,
              label: t(`types.${item}`),
            }))}
            onChange={handleTypeChange}
          />

          <OptionToggle
            label={t('styleLabel')}
            value={style}
            options={GRADIENT_STYLES.map((item) => ({
              value: item,
              label: t(`styles.${item}`),
            }))}
            onChange={handleStyleChange}
          />

          <OptionToggle
            label={t('stopCountLabel')}
            value={String(stopCount)}
            options={STOP_COUNT_OPTIONS.map((num) => ({
              value: String(num),
              label: t('stopCountOption', { count: num }),
            }))}
            onChange={handleStopCountChange}
          />

          {/* 角度滑块与快捷角度 */}
          <div className="space-y-2 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="gradient-angle-slider"
                dir="auto"
                className="text-sm font-medium text-neutral-700 break-words"
              >
                {t('angleLabel')}
              </label>
              <span
                dir="ltr"
                className={`rounded-md px-2 py-0.5 font-mono text-xs font-semibold tabular-nums ${
                  angleDisabled
                    ? 'bg-neutral-100 text-neutral-400'
                    : 'bg-primary-50 text-primary-700'
                }`}
              >
                {angle}°
              </span>
            </div>
            <input
              id="gradient-angle-slider"
              type="range"
              min={0}
              max={360}
              step={1}
              value={angle}
              disabled={angleDisabled}
              onChange={(e) => setAngle(clampAngle(Number(e.target.value)))}
              className="w-full accent-primary-600 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            />
            {angleDisabled ? (
              <p dir="auto" className="text-xs text-neutral-500 break-words">
                {t('angleRadialHint')}
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {ANGLE_PRESETS.map((preset) => {
                  const isActive = angle === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setAngle(preset)}
                      className={`rounded-md border px-2 py-1 font-mono text-xs tabular-nums transition-colors ${
                        isActive
                          ? 'border-primary-500 bg-primary-50 text-primary-700 font-semibold'
                          : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
                      }`}
                    >
                      <span dir="ltr">{preset}°</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 色标微调与锁定 */}
          <fieldset className="space-y-2.5 min-w-0">
            <legend dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
              {t('stopsLabel')}
            </legend>
            <div className="space-y-2">
              {stops.map((stop, index) => (
                <div
                  key={stop.id}
                  className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50/70 px-2.5 py-2 min-w-0"
                >
                  <label className="relative h-8 w-8 shrink-0 cursor-pointer overflow-hidden rounded-md border border-neutral-300 shadow-sm">
                    <span className="sr-only">{t('pickColorLabel', { number: index + 1 })}</span>
                    <input
                      type="color"
                      value={stop.hex}
                      onChange={(e) => handleStopColorChange(index, e.target.value)}
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />
                    <span
                      className="block h-full w-full"
                      style={{ backgroundColor: stop.hex }}
                      aria-hidden="true"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => void handleCopyHex(stop.hex, index)}
                    className="min-w-0 flex-1 truncate rounded px-1.5 py-1 text-start font-mono text-xs sm:text-sm font-medium text-neutral-800 hover:bg-white transition-colors"
                    title={t('copyColorHint')}
                  >
                    <span dir="ltr">
                      {copiedHexIndex === index ? t('copied') : stop.hex}
                    </span>
                  </button>

                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-xs tabular-nums text-neutral-500"
                  >
                    {stop.position}%
                  </span>

                  <button
                    type="button"
                    aria-pressed={stop.locked}
                    aria-label={
                      stop.locked
                        ? t('unlockStopLabel', { number: index + 1 })
                        : t('lockStopLabel', { number: index + 1 })
                    }
                    onClick={() => handleToggleLock(index)}
                    className={`inline-flex shrink-0 items-center justify-center rounded-md border p-1.5 transition-colors ${
                      stop.locked
                        ? 'border-primary-300 bg-primary-50 text-primary-700'
                        : 'border-neutral-200 bg-white text-neutral-500 hover:border-neutral-300 hover:text-neutral-700'
                    }`}
                  >
                    <LockIcon locked={stop.locked} />
                  </button>
                </div>
              ))}
            </div>
          </fieldset>

          <button
            type="button"
            onClick={handleGenerate}
            className="btn btn-primary w-full"
          >
            {t('generateButton')}
          </button>
        </div>

        {/* 右侧大图实时预览与 CSS 代码区 */}
        <div className="min-w-0 space-y-4 lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {t('previewTitle')}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void handleCopyCss()}
                className="btn btn-secondary px-3 py-1.5 text-xs sm:text-sm"
              >
                {copiedCss ? t('copied') : t('copyCss')}
              </button>
              <button
                type="button"
                onClick={() => void handleExportPng()}
                disabled={isExporting}
                className="btn btn-secondary px-3 py-1.5 text-xs sm:text-sm disabled:opacity-60"
              >
                {exportedPng ? t('exportedPng') : t('exportPng')}
              </button>
            </div>
          </div>

          {/* 实时大图渐变画布 */}
          <div aria-live="polite" className="space-y-3 min-w-0">
            <div
              role="img"
              aria-label={t('previewAriaLabel', {
                type: t(`types.${type}`),
                colors: stops.map((s) => s.hex).join(', '),
              })}
              className="relative aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden rounded-xl border border-neutral-200 shadow-inner"
              style={{
                backgroundColor: stops[0]?.hex ?? '#4F46E5',
                backgroundImage: gradientValue,
              }}
            >
              <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2">
                <span
                  dir="ltr"
                  className="rounded-md bg-neutral-900/70 px-2.5 py-1 font-mono text-xs font-medium text-white backdrop-blur-sm"
                >
                  {type === 'radial' ? 'radial-gradient' : `${type} · ${angle}°`}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {stops.map((stop, idx) => {
                    const ink = getContrastInk(stop.hex);
                    return (
                      <button
                        key={stop.id}
                        type="button"
                        onClick={() => void handleCopyHex(stop.hex, idx)}
                        style={{ backgroundColor: stop.hex, color: ink }}
                        className="rounded-md border border-black/15 px-2 py-0.5 font-mono text-[11px] font-semibold shadow-sm transition-transform hover:scale-105"
                      >
                        <span dir="ltr">
                          {copiedHexIndex === idx ? t('copied') : stop.hex}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* CSS background 代码块（含纯色 fallback） */}
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span dir="auto" className="text-xs font-medium uppercase tracking-wide text-neutral-500">
                  {t('cssCodeLabel')}
                </span>
                <span dir="ltr" className="font-mono text-[11px] text-neutral-500">
                  PNG {PNG_WIDTH}×{PNG_HEIGHT}
                </span>
              </div>
              <pre
                dir="ltr"
                className="w-full overflow-x-auto rounded-xl border border-neutral-800 bg-neutral-900 p-3.5 font-mono text-xs sm:text-sm leading-relaxed text-neutral-100 whitespace-pre-wrap break-all select-all"
              >
                <code>{cssCode}</code>
              </pre>
            </div>
          </div>

          <div className="space-y-1 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 text-xs text-neutral-600">
            <p dir="auto" className="font-medium text-neutral-800 break-words">
              {t('csprngBadge')}
            </p>
            <p dir="auto" className="break-words">
              {t('privacyNote')}
            </p>
          </div>
        </div>
      </div>

      {/* 6 组随机灵感候选卡片 */}
      <div className="border-t border-neutral-100 pt-5 space-y-3 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
              {t('ideasTitle')}
            </h3>
            <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
              {t('ideasSubtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={handleRefreshIdeas}
            className="btn btn-secondary px-3 py-1.5 text-xs sm:text-sm shrink-0"
          >
            {t('refreshIdeas')}
          </button>
        </div>

        <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 gap-3 min-w-0">
          {ideas.map((idea, index) => {
            const previewBg = buildGradientValue(idea.type, idea.angle, idea.stops);
            return (
              <button
                key={idea.id}
                type="button"
                onClick={() => handleApplyIdea(idea)}
                className="group flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white text-start shadow-sm transition-all hover:border-primary-300 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary-500 min-w-0"
              >
                <div
                  className="h-24 w-full transition-transform duration-200 group-hover:scale-[1.02]"
                  style={{
                    backgroundColor: idea.stops[0]?.hex ?? '#4F46E5',
                    backgroundImage: previewBg,
                  }}
                />
                <div className="flex w-full flex-col gap-1.5 p-2.5 min-w-0">
                  <div className="flex items-center justify-between gap-1.5 min-w-0">
                    <span dir="auto" className="text-xs font-medium text-neutral-700 truncate">
                      {t('ideaCardLabel', { number: index + 1 })}
                    </span>
                    <span dir="ltr" className="shrink-0 font-mono text-[11px] text-neutral-400">
                      {idea.type === 'radial' ? 'radial' : `${idea.angle}°`}
                    </span>
                  </div>
                  <div dir="ltr" className="flex flex-wrap items-center gap-1 font-mono text-[11px] text-neutral-600">
                    {idea.stops.map((s) => (
                      <span
                        key={s.id}
                        className="inline-flex items-center gap-1 rounded bg-neutral-100 px-1.5 py-0.5"
                      >
                        <span
                          className="h-2 w-2 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: s.hex }}
                          aria-hidden="true"
                        />
                        {s.hex}
                      </span>
                    ))}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
