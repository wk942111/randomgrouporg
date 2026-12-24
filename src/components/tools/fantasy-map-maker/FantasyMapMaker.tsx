'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, downloadText } from '@/utils/download';
import {
  BIOME_LEGEND_KEYS,
  DEFAULT_FANTASY_MAP_CONFIG,
  MAP_PALETTES,
  TEMPLATE_DEFAULTS,
  buildFantasyMapSvg,
  decodeFantasyMapConfig,
  encodeFantasyMapConfig,
  fantasyMapShareHash,
  generateFantasyWorld,
  generateSeedHex,
  renderFantasyWorldToCanvas,
  type FantasyMapConfig,
  type MapTemplate,
  type MapVisualStyle,
} from '@/utils/fantasyMap';

const TEMPLATE_LIST: MapTemplate[] = [
  'continent',
  'twinContinents',
  'archipelago',
  'islandChain',
];

const STYLE_LIST: MapVisualStyle[] = ['parchment', 'terrain', 'lineart'];

export function FantasyMapMaker() {
  const t = useTranslations('tools.fantasyMapMaker.ui');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [config, setConfig] = useState<FantasyMapConfig>(DEFAULT_FANTASY_MAP_CONFIG);
  const [copiedSeed, setCopiedSeed] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  // 初始化时检查私密 URL 片段并还原分享的世界配置
  useEffect(() => {
    const token = fantasyMapShareHash.read();
    if (!token) return;
    const parsed = decodeFantasyMapConfig(token);
    if (parsed) {
      setConfig((prev) => ({ ...prev, ...parsed }));
      fantasyMapShareHash.remember(token);
    }
  }, []);

  const world = useMemo(() => generateFantasyWorld(config), [config]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderFantasyWorldToCanvas(canvas, world);
  }, [world]);

  const updateConfig = <K extends keyof FantasyMapConfig>(key: K, value: FantasyMapConfig[K]) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const handleSelectTemplate = (template: MapTemplate) => {
    const preset = TEMPLATE_DEFAULTS[template];
    setConfig((prev) => ({
      ...prev,
      template,
      seaLevel: preset.seaLevel,
      climate: preset.climate,
      moisture: preset.moisture,
      fragmentation: preset.fragmentation,
      settlementCount: preset.settlementCount,
    }));
  };

  const handleRandomizeWorld = () => {
    setConfig((prev) => ({ ...prev, seed: generateSeedHex() }));
  };

  const handleReset = () => {
    fantasyMapShareHash.forget();
    setConfig(DEFAULT_FANTASY_MAP_CONFIG);
  };

  const handleCopySeed = async () => {
    const ok = await copyText(world.seedHex);
    if (ok) {
      setCopiedSeed(true);
      setTimeout(() => setCopiedSeed(false), 1800);
    }
  };

  const handleCopyShareLink = async () => {
    if (typeof window === 'undefined') return;
    const token = encodeFantasyMapConfig(config);
    fantasyMapShareHash.remember(token);
    const shareUrl = `${window.location.origin}${window.location.pathname}#fmap=${token}`;
    const ok = await copyText(shareUrl);
    if (ok) {
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    }
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const filename = `fantasy-map-${config.template}-${world.seedHex.toLowerCase()}.png`;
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

  const handleDownloadSvg = () => {
    const svg = buildFantasyMapSvg(world);
    const filename = `fantasy-map-${config.template}-${world.seedHex.toLowerCase()}.svg`;
    downloadText(filename, svg, 'image/svg+xml');
  };

  const activePalette = MAP_PALETTES[config.style];

  return (
    <div className="space-y-6 min-w-0">
      {/* 顶部地形模板切换条 */}
      <div
        role="tablist"
        aria-label={t('templateLabel')}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 min-w-0"
      >
        {TEMPLATE_LIST.map((tmpl) => {
          const active = config.template === tmpl;
          return (
            <button
              key={tmpl}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectTemplate(tmpl)}
              className={`rounded-xl border px-3.5 py-2.5 text-start transition-all min-w-0 ${
                active
                  ? 'border-primary-500 bg-primary-50 text-primary-950 shadow-sm ring-1 ring-primary-500/30'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
              }`}
            >
              <div dir="auto" className="text-sm font-semibold break-words">
                {t(`templates.${tmpl}`)}
              </div>
              <div dir="auto" className="mt-0.5 text-xs text-neutral-600 break-words">
                {t(`templateHints.${tmpl}`)}
              </div>
            </button>
          );
        })}
      </div>

      {/* 主操作区：左侧参数面板 + 右侧 Canvas 地图预览与城邦名录 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start min-w-0">
        {/* 左侧控制面板 */}
        <div className="lg:col-span-4 space-y-5 rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 sm:p-5 min-w-0">
          {/* 地图风格（羊皮纸 / 彩色地形 / 黑白线稿） */}
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-sm font-semibold text-neutral-800 break-words">
              {t('styleLabel')}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {STYLE_LIST.map((style) => {
                const selected = config.style === style;
                return (
                  <button
                    key={style}
                    type="button"
                    onClick={() => updateConfig('style', style)}
                    className={`rounded-lg border px-2 py-2 text-xs font-semibold text-center transition-colors break-words min-w-0 ${
                      selected
                        ? 'border-primary-500 bg-primary-600 text-white'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                    }`}
                  >
                    <span dir="auto">{t(`styles.${style}`)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 32-bit 随机种子输入、复制与私密分享链接 */}
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="fantasy-map-seed"
                dir="auto"
                className="text-sm font-semibold text-neutral-800 break-words"
              >
                {t('seedLabel')}
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopySeed}
                  className="text-xs font-medium text-primary-700 hover:text-primary-800 underline underline-offset-2"
                >
                  {copiedSeed ? t('seedCopied') : t('copySeed')}
                </button>
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="text-xs font-medium text-primary-700 hover:text-primary-800 underline underline-offset-2"
                >
                  {copiedShare ? t('shareCopied') : t('copyShareLink')}
                </button>
              </div>
            </div>
            <div className="flex items-stretch gap-2 min-w-0">
              <input
                id="fantasy-map-seed"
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
                onClick={handleRandomizeWorld}
                className="shrink-0 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-neutral-800 hover:bg-neutral-100 transition-colors"
              >
                {t('randomSeedButton')}
              </button>
            </div>
          </div>

          {/* 地形与世界生成滑块 */}
          <div className="space-y-3.5 pt-1 min-w-0">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                <label htmlFor="fmap-sea-slider" dir="auto" className="font-medium text-neutral-700 break-words">
                  {t('seaLevelLabel')}
                </label>
                <span dir="ltr" className="font-mono text-xs font-semibold text-neutral-900 tabular-nums shrink-0">
                  {config.seaLevel}%
                </span>
              </div>
              <input
                id="fmap-sea-slider"
                type="range"
                min={25}
                max={75}
                value={config.seaLevel}
                onChange={(e) => updateConfig('seaLevel', Number(e.target.value))}
                className="w-full accent-primary-600"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                <label htmlFor="fmap-climate-slider" dir="auto" className="font-medium text-neutral-700 break-words">
                  {t('climateLabel')}
                </label>
                <span dir="ltr" className="font-mono text-xs font-semibold text-neutral-900 tabular-nums shrink-0">
                  {config.climate}%
                </span>
              </div>
              <input
                id="fmap-climate-slider"
                type="range"
                min={0}
                max={100}
                value={config.climate}
                onChange={(e) => updateConfig('climate', Number(e.target.value))}
                className="w-full accent-primary-600"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                <label htmlFor="fmap-moisture-slider" dir="auto" className="font-medium text-neutral-700 break-words">
                  {t('moistureLabel')}
                </label>
                <span dir="ltr" className="font-mono text-xs font-semibold text-neutral-900 tabular-nums shrink-0">
                  {config.moisture}%
                </span>
              </div>
              <input
                id="fmap-moisture-slider"
                type="range"
                min={0}
                max={100}
                value={config.moisture}
                onChange={(e) => updateConfig('moisture', Number(e.target.value))}
                className="w-full accent-primary-600"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                <label htmlFor="fmap-frag-slider" dir="auto" className="font-medium text-neutral-700 break-words">
                  {t('fragmentationLabel')}
                </label>
                <span dir="ltr" className="font-mono text-xs font-semibold text-neutral-900 tabular-nums shrink-0">
                  {config.fragmentation}%
                </span>
              </div>
              <input
                id="fmap-frag-slider"
                type="range"
                min={0}
                max={100}
                value={config.fragmentation}
                onChange={(e) => updateConfig('fragmentation', Number(e.target.value))}
                className="w-full accent-primary-600"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                <label htmlFor="fmap-cities-slider" dir="auto" className="font-medium text-neutral-700 break-words">
                  {t('settlementsLabel')}
                </label>
                <span dir="ltr" className="font-mono text-xs font-semibold text-neutral-900 tabular-nums shrink-0">
                  {config.settlementCount}
                </span>
              </div>
              <input
                id="fmap-cities-slider"
                type="range"
                min={3}
                max={18}
                value={config.settlementCount}
                onChange={(e) => updateConfig('settlementCount', Number(e.target.value))}
                className="w-full accent-primary-600"
              />
            </div>
          </div>

          {/* 政治疆界 / 河流 / 标注图层开关 */}
          <div className="space-y-2.5 pt-2 border-t border-neutral-200 min-w-0">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span dir="auto" className="text-sm font-medium text-neutral-700 break-words">
                {t('showBordersLabel')}
              </span>
              <input
                type="checkbox"
                checked={config.showBorders}
                onChange={(e) => updateConfig('showBorders', e.target.checked)}
                className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
              />
            </label>
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span dir="auto" className="text-sm font-medium text-neutral-700 break-words">
                {t('showRiversLabel')}
              </span>
              <input
                type="checkbox"
                checked={config.showRivers}
                onChange={(e) => updateConfig('showRivers', e.target.checked)}
                className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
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
                className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
              />
            </label>
          </div>

          {/* 主生成与重置按钮 */}
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={handleRandomizeWorld}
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

        {/* 右侧高清奇幻世界地图画布与图例名录 */}
        <div className="lg:col-span-8 space-y-4 min-w-0" aria-live="polite">
          {/* 标题栏与 PNG / SVG 导出按钮 */}
          <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
            <div className="min-w-0">
              <h2 dir="auto" className="text-lg font-bold text-neutral-900 break-words">
                {t('previewHeading', { world: world.worldName })}
              </h2>
              <p dir="ltr" className="text-xs text-neutral-500 font-mono tabular-nums break-all">
                {t('worldMetaSummary', {
                  seed: world.seedHex,
                  landPct: world.stats.landPct,
                  realms: world.stats.realmCount,
                  cities: world.stats.settlementCount,
                })}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadPng}
                className="rounded-lg bg-neutral-900 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-neutral-800 transition-colors"
              >
                {t('exportPngButton')}
              </button>
              <button
                type="button"
                onClick={handleDownloadSvg}
                className="rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-neutral-800 hover:bg-neutral-50 transition-colors"
              >
                {t('exportSvgButton')}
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

          {/* 生物群落图例与世界指标 */}
          <div className="rounded-xl border border-neutral-200 bg-white p-3.5 sm:p-4 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600">
              <span dir="auto" className="font-semibold text-neutral-800">
                {t('legendHeading')}
              </span>
              <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums" dir="ltr">
                <span>{t('statLand', { pct: world.stats.landPct })}</span>
                <span>{t('statRivers', { count: world.stats.riverCount })}</span>
                <span>{t('statRealms', { count: world.stats.realmCount })}</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {BIOME_LEGEND_KEYS.map((biomeKey) => (
                <span
                  key={biomeKey}
                  className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs text-neutral-700"
                >
                  <span
                    className="h-3 w-3 shrink-0 rounded-sm border border-black/20"
                    style={{ backgroundColor: activePalette.biomes[biomeKey] }}
                  />
                  <span dir="auto">{t(`biomes.${biomeKey}`)}</span>
                </span>
              ))}
            </div>
          </div>

          {/* 自动命名城邦、首都与港口地名录 */}
          {world.settlements.length > 0 && (
            <div className="rounded-xl border border-neutral-200 bg-white p-4 space-y-3 min-w-0">
              <h3 dir="auto" className="text-sm sm:text-base font-semibold text-neutral-900 break-words">
                {t('gazetteerHeading')}
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {world.settlements.map((s) => (
                  <li
                    key={s.id}
                    className="flex items-start gap-2.5 rounded-lg border border-neutral-200/80 bg-neutral-50/70 p-2.5 min-w-0"
                  >
                    <span
                      dir="auto"
                      className={`mt-0.5 shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        s.kind === 'capital'
                          ? 'bg-red-100 text-red-800'
                          : s.kind === 'port'
                            ? 'bg-sky-100 text-sky-800'
                            : 'bg-neutral-200 text-neutral-800'
                      }`}
                    >
                      {t(`settlementKinds.${s.kind}`)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span dir="ltr" className="text-xs sm:text-sm font-semibold text-neutral-900 break-words">
                          {s.name}
                        </span>
                        <span
                          dir="ltr"
                          className="rounded bg-neutral-200/80 px-1.5 py-0.5 text-[11px] font-mono font-semibold text-neutral-800 tabular-nums"
                        >
                          {s.coord}
                        </span>
                      </div>
                      <p dir="auto" className="mt-0.5 text-xs text-neutral-600 break-words">
                        <span dir="ltr" className="font-medium text-neutral-700">
                          {s.realmName}
                        </span>{' '}
                        · {t(`biomes.${s.biome}`)}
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
