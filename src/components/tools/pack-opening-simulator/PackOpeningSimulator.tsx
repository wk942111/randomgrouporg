'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  buildPityCurvePoints,
  computeSessionAnalytics,
  DEFAULT_PACK_CONFIG,
  FANTASY_CARDS,
  getCurrentPullOdds,
  normalizeRates,
  PACK_PRESETS,
  RARITY_ORDER,
  simulatePulls,
  type CardGlyph,
  type CardRarity,
  type PackSimulatorConfig,
  type PityState,
  type PresetId,
  type PullRecord,
} from '@/utils/packSimulator';

const INITIAL_PITY_STATE: PityState = {
  legendaryPity: 0,
  epicPity: 0,
  totalPulls: 0,
};

const INITIAL_COUNTS: Record<CardRarity, number> = {
  legendary: 0,
  epic: 0,
  rare: 0,
  common: 0,
};

const RARITY_STYLES: Record<
  CardRarity,
  {
    cardBg: string;
    border: string;
    badge: string;
    bar: string;
    icon: string;
    text: string;
  }
> = {
  legendary: {
    cardBg: 'bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-100',
    border: 'border-amber-400',
    badge: 'bg-amber-500 text-white',
    bar: 'bg-amber-500',
    icon: 'text-amber-600',
    text: 'text-amber-900',
  },
  epic: {
    cardBg: 'bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-100',
    border: 'border-violet-400',
    badge: 'bg-violet-600 text-white',
    bar: 'bg-violet-500',
    icon: 'text-violet-600',
    text: 'text-violet-900',
  },
  rare: {
    cardBg: 'bg-gradient-to-br from-sky-50 via-blue-50 to-cyan-100',
    border: 'border-sky-300',
    badge: 'bg-sky-600 text-white',
    bar: 'bg-sky-500',
    icon: 'text-sky-600',
    text: 'text-sky-900',
  },
  common: {
    cardBg: 'bg-gradient-to-br from-neutral-50 to-slate-100',
    border: 'border-neutral-300',
    badge: 'bg-neutral-600 text-white',
    bar: 'bg-neutral-400',
    icon: 'text-neutral-500',
    text: 'text-neutral-800',
  },
};

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function formatPct(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return '—';
  return `${(value * 100).toFixed(digits)}%`;
}

function FantasyGlyphSvg({ glyph, className }: { glyph: CardGlyph; className?: string }) {
  const cls = className ?? 'w-7 h-7';
  switch (glyph) {
    case 'crown':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 18h18l-1.5-10-4.5 4-3-6-3 6-4.5-4L3 18z" />
        </svg>
      );
    case 'flame':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.5 3.5 6 6.2 6 10.5a6 6 0 11-12 0c0-2.5 1.3-4.8 3-6.5 0 2 1.2 3 2 3 0-2.5.4-5 1-7z" />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 2.8l2.8 5.8 6.4.9-4.6 4.5 1.1 6.4L12 17.4 6.3 20.4l1.1-6.4-4.6-4.5 6.4-.9L12 2.8z" />
        </svg>
      );
    case 'bolt':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 2L4.5 13.5H12L11 22l8.5-11.5H12L13 2z" />
        </svg>
      );
    case 'crystal':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 2l6 6-6 14-6-14 6-6zM6 8h12" />
        </svg>
      );
    case 'moon':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M20 14.5A8.5 8.5 0 119.5 4a6.5 6.5 0 0010.5 10.5z" />
        </svg>
      );
    case 'shield':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l7 3v5.5c0 4.5-3 7.8-7 9.5-4-1.7-7-5-7-9.5V6l7-3z" />
        </svg>
      );
    case 'sword':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M18.5 3.5L20.5 5.5 10 16l-3.5 1.5L8 14 18.5 3.5zM6 14l4 4M4 20l3-3" />
        </svg>
      );
    case 'flask':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 3h6M10 3v5.2L5.5 17a2.5 2.5 0 002.2 3.7h8.6a2.5 2.5 0 002.2-3.7L14 8.2V3" />
        </svg>
      );
    case 'leaf':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 19c2-9 7-14 15-14-1 8-6 13-15 14zm0 0l7-7" />
        </svg>
      );
    case 'helm':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13a7 7 0 0114 0v5H5v-5zm7-7v7m-4 0h8" />
        </svg>
      );
    case 'feather':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={cls} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 4.5c-5.5.5-10.5 4-13 10L4.5 19.5l5-2c6-2.5 9.5-7.5 10-13zM9.5 14.5l5-5" />
        </svg>
      );
  }
}

export function PackOpeningSimulator() {
  const t = useTranslations('tools.packOpeningSimulator.ui');

  const [activePreset, setActivePreset] = useState<PresetId | 'custom'>('standard');
  const [config, setConfig] = useState<PackSimulatorConfig>(DEFAULT_PACK_CONFIG);
  const [pityState, setPityState] = useState<PityState>(INITIAL_PITY_STATE);
  const [counts, setCounts] = useState<Record<CardRarity, number>>(INITIAL_COUNTS);
  const [collection, setCollection] = useState<Record<string, number>>({});
  const [latestBatch, setLatestBatch] = useState<PullRecord[]>([]);
  const [latestBatchSize, setLatestBatchSize] = useState<number>(0);
  const [isOpening, setIsOpening] = useState(false);
  const [revealCount, setRevealCount] = useState(0);

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
    };
  }, []);

  const nextOdds = useMemo(() => getCurrentPullOdds(config, pityState), [config, pityState]);
  const analytics = useMemo(
    () => computeSessionAnalytics(config, counts, pityState.totalPulls),
    [config, counts, pityState.totalPulls]
  );
  const curvePoints = useMemo(() => buildPityCurvePoints(config), [config]);

  const collectedUnique = useMemo(
    () => FANTASY_CARDS.filter((c) => (collection[c.id] ?? 0) > 0).length,
    [collection]
  );

  const applyPreset = (presetId: PresetId) => {
    setActivePreset(presetId);
    setConfig({ ...PACK_PRESETS[presetId], rates: { ...PACK_PRESETS[presetId].rates } });
  };

  const updateRate = (key: 'legendary' | 'epic' | 'rare', rawValue: string) => {
    const parsed = Number(rawValue);
    if (!Number.isFinite(parsed) || parsed < 0) return;
    setActivePreset('custom');
    setConfig((prev) => {
      const nextRates = normalizeRates({
        ...prev.rates,
        [key]: parsed,
      });
      return { ...prev, rates: nextRates };
    });
  };

  const updateConfig = (patch: Partial<PackSimulatorConfig>) => {
    setActivePreset('custom');
    setConfig((prev) => {
      const next = { ...prev, ...patch };
      if (next.hardPityEnabled && next.softPityStart >= next.hardPityLimit) {
        next.softPityStart = Math.max(1, next.hardPityLimit - 1);
      }
      return next;
    });
  };

  const handleOpenPacks = (count: 1 | 10 | 100) => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }

    const { records, nextState, nextCollection } = simulatePulls(
      config,
      pityState,
      collection,
      count
    );

    const delta: Record<CardRarity, number> = { legendary: 0, epic: 0, rare: 0, common: 0 };
    for (const r of records) {
      delta[r.card.rarity] += 1;
    }

    setPityState(nextState);
    setCollection(nextCollection);
    setCounts((prev) => ({
      legendary: prev.legendary + delta.legendary,
      epic: prev.epic + delta.epic,
      rare: prev.rare + delta.rare,
      common: prev.common + delta.common,
    }));

    const displayRecords =
      count === 100
        ? [
            ...records.filter((r) => r.card.rarity === 'legendary'),
            ...records.filter((r) => r.card.rarity === 'epic'),
            ...records.filter((r) => r.card.rarity === 'rare'),
          ].slice(0, 10)
        : records;

    setLatestBatch(displayRecords);
    setLatestBatchSize(count);

    if (prefersReducedMotion() || count === 100) {
      setIsOpening(false);
      setRevealCount(displayRecords.length);
      return;
    }

    setIsOpening(true);
    setRevealCount(0);
    let shown = 0;
    const stepMs = count === 1 ? 90 : 55;
    timerRef.current = window.setInterval(() => {
      shown += 1;
      setRevealCount(shown);
      if (shown >= displayRecords.length) {
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setIsOpening(false);
      }
    }, stepMs);
  };

  const handleReset = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsOpening(false);
    setRevealCount(0);
    setPityState(INITIAL_PITY_STATE);
    setCounts(INITIAL_COUNTS);
    setCollection({});
    setLatestBatch([]);
    setLatestBatchSize(0);
  };

  const rarityLabel = (rarity: CardRarity) => t(`rarity.${rarity}`);

  const buildSummaryText = () => {
    const lines = [
      t('txtSummaryHeader', {
        pulls: pityState.totalPulls,
        collected: collectedUnique,
        totalCards: FANTASY_CARDS.length,
      }),
      t('txtConfigLine', {
        leg: config.rates.legendary.toFixed(2),
        epic: config.rates.epic.toFixed(2),
        rare: config.rates.rare.toFixed(2),
        common: config.rates.common.toFixed(2),
      }),
      '',
    ];
    for (const row of analytics.rows) {
      lines.push(
        `${rarityLabel(row.rarity)}: ${row.observedCount} (${formatPct(row.observedRate)}) | Theory ${formatPct(row.effectiveRate)} | 95% CI [${formatPct(row.ciLow)}, ${formatPct(row.ciHigh)}]`
      );
    }
    return lines.join('\n');
  };

  const buildCsv = () => {
    const header = [
      t('csvRarity'),
      t('csvBaseRate'),
      t('csvEffectiveRate'),
      t('csvObservedCount'),
      t('csvObservedRate'),
      t('csvExpectedCount'),
      t('csvCiLow'),
      t('csvCiHigh'),
    ]
      .map(csvCell)
      .join(',');

    const body = analytics.rows.map((row) =>
      [
        rarityLabel(row.rarity),
        (row.baseRate * 100).toFixed(2),
        (row.effectiveRate * 100).toFixed(2),
        String(row.observedCount),
        (row.observedRate * 100).toFixed(2),
        row.expectedCount.toFixed(2),
        (row.ciLow * 100).toFixed(2),
        (row.ciHigh * 100).toFixed(2),
      ]
        .map(csvCell)
        .join(',')
    );

    return [header, ...body].join('\n');
  };

  // 构建 SVG 软/硬保底曲线路径
  const svgW = 280;
  const svgH = 96;
  const padL = 28;
  const padR = 10;
  const padT = 10;
  const padB = 20;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const maxCurvePull = curvePoints[curvePoints.length - 1]?.pull ?? 80;

  const polylinePoints = curvePoints
    .map((pt) => {
      const x = padL + ((pt.pull - 1) / Math.max(1, maxCurvePull - 1)) * plotW;
      const y = padT + (1 - pt.rate) * plotH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const currentMarkerPull = Math.min(maxCurvePull, Math.max(1, pityState.legendaryPity + 1));
  const currentMarkerX =
    padL + ((currentMarkerPull - 1) / Math.max(1, maxCurvePull - 1)) * plotW;
  const currentMarkerY = padT + (1 - nextOdds.legendary) * plotH;

  const legPityPercent = config.hardPityEnabled
    ? Math.min(100, (pityState.legendaryPity / Math.max(1, config.hardPityLimit)) * 100)
    : 0;

  return (
    <div className="space-y-6 min-w-0">
      {/* 零真钱教育娱乐声明 */}
      <div className="rounded-xl border border-primary-100 bg-primary-50/50 px-3.5 py-2.5 text-xs sm:text-sm text-primary-900 break-words">
        <span dir="auto">{t('virtualDisclaimer')}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-w-0">
        {/* 左侧配置面板 */}
        <div className="lg:col-span-5 space-y-5 min-w-0">
          {/* 预设选择 */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 space-y-3 min-w-0">
            <h2 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
              {t('presetsHeading')}
            </h2>
            <div className="flex flex-wrap gap-2">
              {(['standard', 'bernoulli', 'generous'] as const).map((presetId) => {
                const isActive = activePreset === presetId;
                return (
                  <button
                    key={presetId}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => applyPreset(presetId)}
                    className={`max-w-full break-words rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                      isActive
                        ? 'border-primary-500 bg-primary-600 text-white'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    {t(`presets.${presetId}`)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 掉率配置 */}
          <div className="rounded-xl border border-neutral-200 bg-white p-4 space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                {t('ratesHeading')}
              </h2>
              <span dir="ltr" className="text-xs font-mono text-neutral-500 tabular-nums">
                100.00%
              </span>
            </div>

            {/* 堆叠掉率条 */}
            <div className="h-3 w-full overflow-hidden rounded-full bg-neutral-200 flex" dir="ltr">
              {RARITY_ORDER.map((rarity) => (
                <div
                  key={rarity}
                  className={`${RARITY_STYLES[rarity].bar} transition-all duration-200`}
                  style={{ width: `${Math.max(0, config.rates[rarity])}%` }}
                  title={`${rarityLabel(rarity)}: ${config.rates[rarity].toFixed(2)}%`}
                />
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 min-w-0">
              {(['legendary', 'epic', 'rare'] as const).map((rarity) => (
                <label key={rarity} className="block space-y-1 min-w-0">
                  <span dir="auto" className="flex items-center gap-1.5 text-xs font-medium text-neutral-700 break-words">
                    <span className={`inline-block w-2.5 h-2.5 rounded-full shrink-0 ${RARITY_STYLES[rarity].bar}`} />
                    {rarityLabel(rarity)} (%)
                  </span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    max={100}
                    step={0.1}
                    dir="ltr"
                    value={config.rates[rarity]}
                    onChange={(e) => updateRate(rarity, e.target.value)}
                    className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-2 text-sm font-mono tabular-nums focus:border-primary-500 focus:outline-none"
                  />
                </label>
              ))}
              <div className="space-y-1 min-w-0">
                <span dir="auto" className="flex items-center gap-1.5 text-xs font-medium text-neutral-700 break-words">
                  <span className={`inline-block w-2.5 h-2.5 rounded-full shrink-0 ${RARITY_STYLES.common.bar}`} />
                  {rarityLabel('common')} (%)
                </span>
                <div
                  dir="ltr"
                  className="w-full rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-2 text-sm font-mono text-neutral-600 tabular-nums"
                >
                  {config.rates.common.toFixed(2)}
                </div>
              </div>
            </div>
            <p dir="auto" className="text-xs text-neutral-500 break-words">
              {t('commonAutoHint')}
            </p>
          </div>

          {/* 保底规则面板 */}
          <div className="rounded-xl border border-neutral-200 bg-white p-4 space-y-4 min-w-0">
            <h2 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
              {t('pityHeading')}
            </h2>

            {/* 10 连必出史诗+ */}
            <label className="flex items-start gap-2.5 cursor-pointer min-w-0">
              <input
                type="checkbox"
                checked={config.tenPullGuarantee}
                onChange={(e) => updateConfig({ tenPullGuarantee: e.target.checked })}
                className="mt-1 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
              />
              <span className="min-w-0">
                <span dir="auto" className="block text-sm font-medium text-neutral-800 break-words">
                  {t('tenPullGuaranteeLabel')}
                </span>
                <span dir="auto" className="block text-xs text-neutral-500 break-words">
                  {t('tenPullGuaranteeHint')}
                </span>
              </span>
            </label>

            {/* 硬保底开关 */}
            <div className="space-y-3 pt-2 border-t border-neutral-100">
              <label className="flex items-start gap-2.5 cursor-pointer min-w-0">
                <input
                  type="checkbox"
                  checked={config.hardPityEnabled}
                  onChange={(e) => updateConfig({ hardPityEnabled: e.target.checked })}
                  className="mt-1 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
                />
                <span className="min-w-0">
                  <span dir="auto" className="block text-sm font-medium text-neutral-800 break-words">
                    {t('hardPityLabel')}
                  </span>
                  <span dir="auto" className="block text-xs text-neutral-500 break-words">
                    {t('hardPityHint')}
                  </span>
                </span>
              </label>

              {config.hardPityEnabled && (
                <NumberStepper
                  label={t('hardPityThresholdLabel')}
                  value={config.hardPityLimit}
                  onChange={(val) => updateConfig({ hardPityLimit: val })}
                  min={10}
                  max={200}
                  step={5}
                />
              )}
            </div>

            {/* 软保底递增曲线 */}
            <div className="space-y-3 pt-2 border-t border-neutral-100">
              <label className="flex items-start gap-2.5 cursor-pointer min-w-0">
                <input
                  type="checkbox"
                  checked={config.softPityEnabled}
                  onChange={(e) => updateConfig({ softPityEnabled: e.target.checked })}
                  className="mt-1 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
                />
                <span className="min-w-0">
                  <span dir="auto" className="block text-sm font-medium text-neutral-800 break-words">
                    {t('softPityLabel')}
                  </span>
                  <span dir="auto" className="block text-xs text-neutral-500 break-words">
                    {t('softPityHint')}
                  </span>
                </span>
              </label>

              {config.softPityEnabled && (
                <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-3">
                  <NumberStepper
                    label={t('softPityStartLabel')}
                    value={config.softPityStart}
                    onChange={(val) => updateConfig({ softPityStart: val })}
                    min={5}
                    max={config.hardPityEnabled ? Math.max(5, config.hardPityLimit - 1) : 180}
                    step={1}
                  />
                  <NumberStepper
                    label={t('softPityStepLabel')}
                    value={config.softPityStep}
                    onChange={(val) => updateConfig({ softPityStep: val })}
                    min={1}
                    max={25}
                    step={1}
                  />
                </div>
              )}
            </div>

            {/* 轻量软/硬保底概率曲线预览 */}
            <div className="pt-2 border-t border-neutral-100 space-y-1.5 min-w-0">
              <div className="flex items-center justify-between gap-2 text-xs text-neutral-600">
                <span dir="auto" className="font-medium break-words">
                  {t('pityCurveTitle')}
                </span>
                <span dir="ltr" className="font-mono text-primary-700 tabular-nums">
                  {t('nextPullRateShort', { rate: formatPct(nextOdds.legendary, 1) })}
                </span>
              </div>
              <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-2 overflow-hidden" dir="ltr">
                <svg
                  viewBox={`0 0 ${svgW} ${svgH}`}
                  className="w-full h-24 block"
                  role="img"
                  aria-label={t('pityCurveAria')}
                >
                  <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#cbd5e1" strokeWidth="1" />
                  <line
                    x1={padL}
                    y1={padT + plotH}
                    x2={padL + plotW}
                    y2={padT + plotH}
                    stroke="#cbd5e1"
                    strokeWidth="1"
                  />
                  <text x={2} y={padT + 4} fontSize="8" fill="#64748b">
                    100%
                  </text>
                  <text x={10} y={padT + plotH} fontSize="8" fill="#64748b">
                    0%
                  </text>
                  <text x={padL} y={svgH - 4} fontSize="8" fill="#64748b">
                    #1
                  </text>
                  <text x={svgW - padR - 20} y={svgH - 4} fontSize="8" fill="#64748b">
                    #{maxCurvePull}
                  </text>
                  <polyline
                    fill="none"
                    stroke="#4f46e5"
                    strokeWidth="2"
                    strokeLinejoin="round"
                    points={polylinePoints}
                  />
                  <circle cx={currentMarkerX} cy={currentMarkerY} r="4" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* 右侧开包舞台、遥测、统计对比与图鉴 */}
        <div className="lg:col-span-7 space-y-5 min-w-0">
          {/* 操作按钮栏 */}
          <div className="rounded-xl border border-neutral-200 bg-white p-4 space-y-4 min-w-0">
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => handleOpenPacks(1)}
                className="btn btn-primary text-sm py-2.5 px-4 flex-1 min-w-[110px]"
              >
                {t('open1Button')}
              </button>
              <button
                type="button"
                onClick={() => handleOpenPacks(10)}
                className="btn btn-primary text-sm py-2.5 px-4 flex-1 min-w-[120px]"
              >
                {t('open10Button')}
              </button>
              <button
                type="button"
                onClick={() => handleOpenPacks(100)}
                className="btn btn-secondary text-sm py-2.5 px-4 flex-1 min-w-[120px]"
              >
                {t('open100Button')}
              </button>
              <button
                type="button"
                onClick={handleReset}
                disabled={pityState.totalPulls === 0}
                className="btn btn-secondary text-sm py-2.5 px-3.5 disabled:opacity-40"
              >
                {t('resetButton')}
              </button>
            </div>

            {/* 实时保底与概率遥测卡片 */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 min-w-0">
              <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-2.5 min-w-0">
                <div dir="auto" className="text-xs text-neutral-500 break-words">
                  {t('statTotalPulls')}
                </div>
                <div dir="ltr" className="mt-0.5 text-lg font-bold text-neutral-900 tabular-nums">
                  {pityState.totalPulls}
                </div>
              </div>

              <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-2.5 min-w-0">
                <div dir="auto" className="text-xs text-neutral-500 break-words">
                  {t('statLegPity')}
                </div>
                <div dir="ltr" className="mt-0.5 text-lg font-bold text-amber-700 tabular-nums">
                  {config.hardPityEnabled
                    ? `${pityState.legendaryPity} / ${config.hardPityLimit}`
                    : `${pityState.legendaryPity}`}
                </div>
              </div>

              <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-2.5 min-w-0">
                <div dir="auto" className="text-xs text-neutral-500 break-words">
                  {t('statNextLegRate')}
                </div>
                <div dir="ltr" className="mt-0.5 text-lg font-bold text-primary-700 tabular-nums">
                  {formatPct(nextOdds.legendary, 1)}
                </div>
              </div>

              <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-2.5 min-w-0">
                <div dir="auto" className="text-xs text-neutral-500 break-words">
                  {t('statEpicPity')}
                </div>
                <div dir="ltr" className="mt-0.5 text-lg font-bold text-violet-700 tabular-nums">
                  {config.tenPullGuarantee ? `${pityState.epicPity} / 10` : '—'}
                </div>
              </div>
            </div>

            {/* 硬保底进度条 */}
            {config.hardPityEnabled && (
              <div className="space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span dir="auto" className="text-neutral-600 break-words">
                    {nextOdds.isHardPityNext
                      ? t('pityStatusHard')
                      : nextOdds.isSoftPityNext
                        ? t('pityStatusSoft')
                        : t('pityStatusBase')}
                  </span>
                  <span dir="ltr" className="font-mono text-neutral-500 tabular-nums">
                    {legPityPercent.toFixed(0)}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-neutral-200 overflow-hidden" dir="ltr">
                  <div
                    className={`h-full transition-all duration-300 ${
                      nextOdds.isHardPityNext
                        ? 'bg-amber-500'
                        : nextOdds.isSoftPityNext
                          ? 'bg-orange-400'
                          : 'bg-primary-500'
                    }`}
                    style={{ width: `${legPityPercent}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* 卡牌展示舞台 */}
          <div
            aria-live="polite"
            className="rounded-xl border border-neutral-200 bg-white p-4 space-y-3 min-w-0"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
                {t('stageHeading')}
              </h2>
              {latestBatchSize > 0 && (
                <span dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                  {latestBatchSize === 100
                    ? t('stageBatch100Hint', { shown: latestBatch.length })
                    : t('stageBatchHint', { count: latestBatchSize })}
                </span>
              )}
            </div>

            {latestBatch.length === 0 ? (
              <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 px-4 py-8 text-center">
                <p dir="auto" className="text-sm text-neutral-600 break-words">
                  {t('emptyStage')}
                </p>
              </div>
            ) : (
              <div
                className={
                  latestBatch.length === 1
                    ? 'flex justify-center'
                    : 'grid grid-cols-2 sm:grid-cols-5 gap-2.5'
                }
              >
                {latestBatch.map((record, idx) => {
                  const style = RARITY_STYLES[record.card.rarity];
                  const isRevealed = idx < revealCount || !isOpening;
                  return (
                    <div
                      key={`${record.pullNumber}-${idx}`}
                      className={`rounded-xl border-2 p-2.5 flex flex-col justify-between gap-2 transition-all duration-300 min-w-0 ${
                        latestBatch.length === 1 ? 'w-full max-w-[220px] p-4' : ''
                      } ${
                        isRevealed
                          ? `${style.cardBg} ${style.border} opacity-100 scale-100`
                          : 'border-neutral-200 bg-neutral-100 opacity-40 scale-95'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${style.badge}`}
                        >
                          {rarityLabel(record.card.rarity)}
                        </span>
                        <span dir="ltr" className="text-[10px] font-mono text-neutral-500 tabular-nums">
                          #{record.pullNumber}
                        </span>
                      </div>

                      <div className="py-1.5 flex flex-col items-center text-center gap-1.5 min-w-0">
                        <div className={`rounded-full bg-white/80 p-2 shadow-sm ${style.icon}`}>
                          <FantasyGlyphSvg
                            glyph={record.card.glyph}
                            className={latestBatch.length === 1 ? 'w-9 h-9' : 'w-6 h-6'}
                          />
                        </div>
                        <div
                          dir="auto"
                          className={`text-xs font-semibold leading-tight break-words ${style.text}`}
                        >
                          {t(`cards.${record.card.id}`)}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-1 pt-1 border-t border-black/5">
                        <span dir="ltr" className="text-[10px] font-mono text-neutral-600 tabular-nums">
                          {record.card.code}
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {record.isNewDiscovery && (
                            <span className="rounded bg-emerald-600 px-1 py-0.5 text-[9px] font-bold text-white">
                              {t('badgeNew')}
                            </span>
                          )}
                          {record.wasHardPity && (
                            <span className="rounded bg-amber-700 px-1 py-0.5 text-[9px] font-bold text-white">
                              {t('badgeHardPity')}
                            </span>
                          )}
                          {record.wasSoftPity && (
                            <span className="rounded bg-orange-600 px-1 py-0.5 text-[9px] font-bold text-white">
                              {t('badgeSoftPity')}
                            </span>
                          )}
                          {record.wasTenPullGuarantee && (
                            <span className="rounded bg-violet-700 px-1 py-0.5 text-[9px] font-bold text-white">
                              {t('badgeTenGuarantee')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 实测出货率 vs 理论期望与 95% 置信区间 */}
          <div className="rounded-xl border border-neutral-200 bg-white p-4 space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
                {t('analyticsHeading')}
              </h2>
              {pityState.totalPulls > 0 && (
                <ResultToolbar
                  getText={buildSummaryText}
                  getCsv={buildCsv}
                  fileName="pack-opening-simulation"
                  labels={{
                    copy: t('copyButton'),
                    copied: t('copied'),
                    exportTxt: t('exportTxt'),
                    exportCsv: t('exportCsv'),
                  }}
                />
              )}
            </div>

            {/* 传说理论期望摘要 */}
            <div className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2.5 min-w-0">
              <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-2.5 min-w-0">
                <div dir="auto" className="text-xs text-amber-900/80 break-words">
                  {t('metricExpectedPulls')}
                </div>
                <div dir="ltr" className="mt-0.5 text-sm sm:text-base font-bold text-amber-950 tabular-nums">
                  {Number.isFinite(analytics.legendaryDist.expectedPulls)
                    ? `${analytics.legendaryDist.expectedPulls.toFixed(2)} (${formatPct(analytics.legendaryDist.effectiveRate)})`
                    : '—'}
                </div>
              </div>

              <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-2.5 min-w-0">
                <div dir="auto" className="text-xs text-neutral-600 break-words">
                  {t('metricStdDev')}
                </div>
                <div dir="ltr" className="mt-0.5 text-sm sm:text-base font-bold text-neutral-900 tabular-nums">
                  {Number.isFinite(analytics.legendaryDist.standardDeviation)
                    ? `±${analytics.legendaryDist.standardDeviation.toFixed(2)}`
                    : '—'}
                </div>
              </div>

              <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-2.5 min-w-0">
                <div dir="auto" className="text-xs text-neutral-600 break-words">
                  {t('metricObservedAvg')}
                </div>
                <div dir="ltr" className="mt-0.5 text-sm sm:text-base font-bold text-primary-700 tabular-nums">
                  {analytics.observedAvgPullsPerLegendary !== null
                    ? analytics.observedAvgPullsPerLegendary.toFixed(2)
                    : '—'}
                </div>
              </div>
            </div>

            {/* 四档对比表 */}
            <div className="overflow-x-auto rounded-lg border border-neutral-200">
              <table className="w-full text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 bg-neutral-50">
                    <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                      {t('colRarity')}
                    </th>
                    <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                      {t('colEffectiveTheory')}
                    </th>
                    <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                      {t('colObserved')}
                    </th>
                    <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                      {t('colExpectedCount')}
                    </th>
                    <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                      {t('colCi95')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {analytics.rows.map((row) => (
                    <tr key={row.rarity}>
                      <th scope="row" dir="auto" className="px-2.5 py-2 text-start font-semibold text-neutral-900 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          <span className={`inline-block w-2 h-2 rounded-full ${RARITY_STYLES[row.rarity].bar}`} />
                          {rarityLabel(row.rarity)}
                        </span>
                      </th>
                      <td className="px-2.5 py-2 text-start whitespace-nowrap">
                        <span dir="ltr" className="font-mono tabular-nums text-neutral-800">
                          {formatPct(row.effectiveRate)}
                        </span>
                      </td>
                      <td className="px-2.5 py-2 text-start whitespace-nowrap">
                        <span dir="ltr" className="font-mono tabular-nums font-medium text-neutral-900">
                          {row.observedCount} ({pityState.totalPulls > 0 ? formatPct(row.observedRate) : '0.00%'})
                        </span>
                      </td>
                      <td className="px-2.5 py-2 text-start whitespace-nowrap">
                        <span dir="ltr" className="font-mono tabular-nums text-neutral-600">
                          {row.expectedCount.toFixed(1)}
                        </span>
                      </td>
                      <td className="px-2.5 py-2 text-start whitespace-nowrap">
                        <span
                          dir="ltr"
                          className={`font-mono text-xs tabular-nums ${
                            pityState.totalPulls === 0
                              ? 'text-neutral-400'
                              : row.withinCi
                                ? 'text-emerald-700'
                                : 'text-amber-700'
                          }`}
                        >
                          {pityState.totalPulls > 0
                            ? `[${formatPct(row.ciLow, 1)}, ${formatPct(row.ciHigh, 1)}]`
                            : '—'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p dir="auto" className="text-xs text-neutral-500 break-words">
              {t('ciFootnote')}
            </p>
          </div>

          {/* 原创奇幻卡牌图鉴收集进度 */}
          <div className="rounded-xl border border-neutral-200 bg-white p-4 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
                {t('codexHeading')}
              </h2>
              <span dir="ltr" className="text-xs font-mono font-semibold text-primary-700 tabular-nums">
                {collectedUnique} / {FANTASY_CARDS.length} ({((collectedUnique / FANTASY_CARDS.length) * 100).toFixed(0)}%)
              </span>
            </div>

            <div className="h-2 w-full rounded-full bg-neutral-200 overflow-hidden" dir="ltr">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${(collectedUnique / FANTASY_CARDS.length) * 100}%` }}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 min-w-0">
              {FANTASY_CARDS.map((card) => {
                const owned = collection[card.id] ?? 0;
                const style = RARITY_STYLES[card.rarity];
                return (
                  <div
                    key={card.id}
                    className={`rounded-lg border p-2 flex items-center gap-2 min-w-0 ${
                      owned > 0
                        ? `${style.cardBg} ${style.border}`
                        : 'border-neutral-200 bg-neutral-50 opacity-60'
                    }`}
                  >
                    <div
                      className={`rounded-md bg-white/80 p-1.5 shrink-0 ${
                        owned > 0 ? style.icon : 'text-neutral-400'
                      }`}
                    >
                      <FantasyGlyphSvg glyph={card.glyph} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div
                        dir="auto"
                        className="text-xs font-medium text-neutral-900 truncate"
                        title={owned > 0 ? t(`cards.${card.id}`) : t('codexLocked')}
                      >
                        {owned > 0 ? t(`cards.${card.id}`) : t('codexLocked')}
                      </div>
                      <div className="flex items-center justify-between gap-1 text-[10px] font-mono text-neutral-500">
                        <span dir="ltr">{card.code}</span>
                        <span dir="ltr">{owned > 0 ? `×${owned}` : '—'}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
