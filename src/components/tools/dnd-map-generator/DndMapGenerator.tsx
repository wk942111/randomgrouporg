'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  BATTLEMAP_SIZES,
  DEFAULT_MAP_CONFIG,
  HEXCRAWL_SIZES,
  buildMapExportJson,
  generateRandomSeed,
  renderDndMap,
  type BattlemapBiome,
  type GeneratedMapData,
  type MapConfig,
  type MapMode,
  type MapSizePreset,
} from '@/utils/dndMapEngine';
import { copyText, downloadText } from '@/utils/download';

const BIOME_LIST: BattlemapBiome[] = ['forest', 'camp', 'ruins', 'riverCrossing', 'cavernMouth'];
const SIZE_LIST: MapSizePreset[] = ['small', 'medium', 'large'];

export function DndMapGenerator() {
  const t = useTranslations('tools.dndMapGenerator.ui');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [config, setConfig] = useState<MapConfig>(DEFAULT_MAP_CONFIG);
  const [mapData, setMapData] = useState<GeneratedMapData | null>(null);
  const [copiedSeed, setCopiedSeed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const data = renderDndMap(canvas, config);
    setMapData(data);
  }, [config]);

  const updateConfig = <K extends keyof MapConfig>(key: K, value: MapConfig[K]) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const handleModeChange = (mode: MapMode) => {
    setConfig((prev) => ({ ...prev, mode }));
  };

  const handleNewRandomSeed = () => {
    setConfig((prev) => ({ ...prev, seed: generateRandomSeed() }));
  };

  const handleReset = () => {
    setConfig(DEFAULT_MAP_CONFIG);
  };

  const handleCopySeed = async () => {
    const ok = await copyText(config.seed);
    if (ok) {
      setCopiedSeed(true);
      setTimeout(() => setCopiedSeed(false), 1800);
    }
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const safeSeed = (config.seed.trim() || 'map').replace(/[^a-zA-Z0-9_-]/g, '');
    const suffix = config.mode === 'battlemap' ? config.biome : 'hexcrawl';
    const filename = `dnd-map-${suffix}-${safeSeed}.png`;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 'image/png');
  };

  const handleDownloadJson = () => {
    if (!mapData) return;
    const safeSeed = (config.seed.trim() || 'map').replace(/[^a-zA-Z0-9_-]/g, '');
    const suffix = config.mode === 'battlemap' ? config.biome : 'hexcrawl';
    downloadText(`dnd-map-${suffix}-${safeSeed}.json`, buildMapExportJson(mapData), 'application/json');
  };

  const activeSizes = config.mode === 'battlemap' ? BATTLEMAP_SIZES : HEXCRAWL_SIZES;

  return (
    <div className="space-y-6 min-w-0">
      {/* 双视角切换（战术遭遇战图 / 区域六边形探索图） */}
      <div
        role="tablist"
        aria-label={t('modeLabel')}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0"
      >
        {(['battlemap', 'hexcrawl'] as const).map((mode) => {
          const active = config.mode === mode;
          return (
            <button
              key={mode}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleModeChange(mode)}
              className={`rounded-xl border px-4 py-3 text-start transition-all min-w-0 ${
                active
                  ? 'border-primary-500 bg-primary-50 text-primary-900 shadow-sm ring-1 ring-primary-500/30'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
              }`}
            >
              <div dir="auto" className="text-sm sm:text-base font-semibold break-words">
                {mode === 'battlemap' ? t('modeBattlemap') : t('modeHexcrawl')}
              </div>
              <div dir="auto" className="mt-0.5 text-xs text-neutral-600 break-words">
                {mode === 'battlemap' ? t('modeBattlemapHint') : t('modeHexcrawlHint')}
              </div>
            </button>
          );
        })}
      </div>

      {/* 主操作区：左侧参数控制 + 右侧高清 Canvas 地图与战术地标 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start min-w-0">
        {/* 左侧控制面板 */}
        <div className="lg:col-span-4 space-y-5 rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 sm:p-5 min-w-0">
          {/* 生态地形预设（战术图模式） */}
          {config.mode === 'battlemap' ? (
            <div className="space-y-2 min-w-0">
              <label dir="auto" className="block text-sm font-semibold text-neutral-800 break-words">
                {t('biomeLabel')}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {BIOME_LIST.map((biome) => {
                  const selected = config.biome === biome;
                  return (
                    <button
                      key={biome}
                      type="button"
                      onClick={() => updateConfig('biome', biome)}
                      className={`rounded-lg border px-2.5 py-2 text-xs sm:text-sm font-medium text-start transition-colors break-words min-w-0 ${
                        selected
                          ? 'border-primary-500 bg-primary-600 text-white'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
                      }`}
                    >
                      <span dir="auto">{t(`biomes.${biome}`)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-primary-200/70 bg-primary-50/50 p-3 text-xs text-primary-900 break-words">
              <p dir="auto">{t('hexcrawlBiomeNote')}</p>
            </div>
          )}

          {/* 画布网格尺寸 */}
          <div className="space-y-2 min-w-0">
            <label dir="auto" className="block text-sm font-semibold text-neutral-800 break-words">
              {t('sizeLabel')}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {SIZE_LIST.map((preset) => {
                const dims = activeSizes[preset];
                const selected = config.size === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => updateConfig('size', preset)}
                    className={`rounded-lg border px-2 py-2 text-center transition-colors min-w-0 ${
                      selected
                        ? 'border-primary-500 bg-primary-600 text-white'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                    }`}
                  >
                    <div dir="auto" className="text-xs font-semibold truncate">
                      {t(`sizes.${preset}`)}
                    </div>
                    <div
                      dir="ltr"
                      className={`mt-0.5 text-[11px] tabular-nums ${
                        selected ? 'text-primary-100' : 'text-neutral-500'
                      }`}
                    >
                      {dims.cols}×{dims.rows}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 随机种子输入与一键重放 */}
          <div className="space-y-2 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="dnd-map-seed"
                dir="auto"
                className="text-sm font-semibold text-neutral-800 break-words"
              >
                {t('seedLabel')}
              </label>
              <button
                type="button"
                onClick={handleCopySeed}
                className="text-xs font-medium text-primary-700 hover:text-primary-800 underline underline-offset-2"
              >
                {copiedSeed ? t('seedCopied') : t('copySeed')}
              </button>
            </div>
            <div className="flex items-stretch gap-2 min-w-0">
              <input
                id="dnd-map-seed"
                type="text"
                dir="ltr"
                value={config.seed}
                maxLength={24}
                onChange={(e) => updateConfig('seed', e.target.value)}
                placeholder={t('seedPlaceholder')}
                className="flex-1 min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-mono text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
              <button
                type="button"
                onClick={handleNewRandomSeed}
                className="shrink-0 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-neutral-800 hover:bg-neutral-100 transition-colors"
              >
                {t('randomSeedButton')}
              </button>
            </div>
          </div>

          {/* 地形滑块：植被密度 / 水域水位 / 道路弯曲度 */}
          <div className="space-y-3.5 pt-1 min-w-0">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                <label htmlFor="dnd-veg-slider" dir="auto" className="font-medium text-neutral-700">
                  {t('vegetationLabel')}
                </label>
                <span dir="ltr" className="font-mono text-xs font-semibold text-neutral-900 tabular-nums">
                  {config.vegetationDensity}%
                </span>
              </div>
              <input
                id="dnd-veg-slider"
                type="range"
                min={0}
                max={100}
                value={config.vegetationDensity}
                onChange={(e) => updateConfig('vegetationDensity', Number(e.target.value))}
                className="w-full accent-primary-600"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                <label htmlFor="dnd-water-slider" dir="auto" className="font-medium text-neutral-700">
                  {t('waterLevelLabel')}
                </label>
                <span dir="ltr" className="font-mono text-xs font-semibold text-neutral-900 tabular-nums">
                  {config.waterLevel}%
                </span>
              </div>
              <input
                id="dnd-water-slider"
                type="range"
                min={0}
                max={100}
                value={config.waterLevel}
                onChange={(e) => updateConfig('waterLevel', Number(e.target.value))}
                className="w-full accent-primary-600"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                <label htmlFor="dnd-road-slider" dir="auto" className="font-medium text-neutral-700">
                  {t('roadCurvinessLabel')}
                </label>
                <span dir="ltr" className="font-mono text-xs font-semibold text-neutral-900 tabular-nums">
                  {config.roadCurviness}%
                </span>
              </div>
              <input
                id="dnd-road-slider"
                type="range"
                min={0}
                max={100}
                value={config.roadCurviness}
                onChange={(e) => updateConfig('roadCurviness', Number(e.target.value))}
                className="w-full accent-primary-600"
              />
            </div>
          </div>

          {/* 叠加层开关 */}
          <div className="space-y-2.5 pt-2 border-t border-neutral-200 min-w-0">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span dir="auto" className="text-sm font-medium text-neutral-700 break-words">
                {t('showGridLabel')}
              </span>
              <input
                type="checkbox"
                checked={config.showGrid}
                onChange={(e) => updateConfig('showGrid', e.target.checked)}
                className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
              />
            </label>
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span dir="auto" className="text-sm font-medium text-neutral-700 break-words">
                {t('showLabelsLabel')}
              </span>
              <input
                type="checkbox"
                checked={config.showLabels}
                onChange={(e) => updateConfig('showLabels', e.target.checked)}
                className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
              />
            </label>
          </div>

          {/* 主生成与重置操作 */}
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={handleNewRandomSeed}
              className="flex-1 min-w-[140px] rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 transition-colors"
            >
              {t('generateButton')}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
            >
              {t('resetButton')}
            </button>
          </div>
        </div>

        {/* 右侧画布与战术信息面板 */}
        <div className="lg:col-span-8 space-y-4 min-w-0" aria-live="polite">
          {/* 标题栏与高清 PNG / JSON 导出 */}
          <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
            <div className="min-w-0">
              <h2 dir="auto" className="text-lg font-bold text-neutral-900 break-words">
                {t('previewHeading')}
              </h2>
              {mapData && (
                <p dir="ltr" className="text-xs text-neutral-500 font-mono tabular-nums break-all">
                  {t('mapMetaSummary', {
                    cols: mapData.cols,
                    rows: mapData.rows,
                    scale: mapData.cellScale,
                    unit: mapData.cellUnit,
                    seed: config.seed || 'DRAGON24',
                  })}
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadPng}
                className="rounded-lg bg-neutral-900 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-neutral-800 transition-colors"
              >
                {t('downloadPngButton')}
              </button>
              <button
                type="button"
                onClick={handleDownloadJson}
                className="rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-neutral-800 hover:bg-neutral-50 transition-colors"
              >
                {t('exportJsonButton')}
              </button>
            </div>
          </div>

          {/* 高清地图 Canvas 视口 */}
          <div className="rounded-xl border border-neutral-300 bg-neutral-900/5 overflow-hidden shadow-sm">
            <canvas
              ref={canvasRef}
              dir="ltr"
              className="w-full h-auto block"
              aria-label={t('canvasAriaLabel')}
            />
          </div>

          {/* 地形图例与统计摘要 */}
          {mapData && (
            <div className="rounded-xl border border-neutral-200 bg-white p-3.5 sm:p-4 space-y-3 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600">
                <span dir="auto" className="font-semibold text-neutral-800">
                  {t('legendHeading')}
                </span>
                <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums" dir="ltr">
                  <span>{t('statWater', { pct: mapData.stats.waterPct })}</span>
                  <span>
                    {config.mode === 'battlemap'
                      ? t('statCover', { count: mapData.stats.coverCount })
                      : t('statLandHexes', { count: mapData.stats.coverCount })}
                  </span>
                  <span>{t('statLandmarks', { count: mapData.stats.landmarkCount })}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {mapData.legendItems.map((item) => (
                  <span
                    key={item.key}
                    className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs text-neutral-700"
                  >
                    <span
                      className="h-3 w-3 shrink-0 rounded-sm border border-black/15"
                      style={{
                        backgroundColor: item.color,
                        borderColor: item.stroke ?? 'rgba(0,0,0,0.18)',
                      }}
                    />
                    <span dir="auto">{t(`legend.${item.key}`)}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* 关键战术地标清单 */}
          {mapData && mapData.landmarks.length > 0 && (
            <div className="rounded-xl border border-neutral-200 bg-white p-4 space-y-3 min-w-0">
              <h3 dir="auto" className="text-sm sm:text-base font-semibold text-neutral-900 break-words">
                {t('landmarksHeading')}
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {mapData.landmarks.map((lm) => (
                  <li
                    key={lm.id}
                    className="flex items-start gap-2.5 rounded-lg border border-neutral-200/80 bg-neutral-50/70 p-2.5 min-w-0"
                  >
                    <span
                      dir="ltr"
                      className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-800 text-xs font-bold text-white"
                    >
                      {lm.code}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span dir="auto" className="text-xs sm:text-sm font-semibold text-neutral-900 break-words">
                          {t(`landmarks.${lm.category}`)}
                        </span>
                        <span
                          dir="ltr"
                          className="rounded bg-neutral-200/80 px-1.5 py-0.5 text-[11px] font-mono font-semibold text-neutral-800 tabular-nums"
                        >
                          {lm.coordLabel}
                        </span>
                      </div>
                      <p dir="auto" className="mt-0.5 text-xs text-neutral-600 break-words">
                        {t(`landmarkNotes.${lm.category}`)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
