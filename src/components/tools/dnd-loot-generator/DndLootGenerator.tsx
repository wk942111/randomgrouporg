'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { copyText, downloadText } from '@/utils/download';
import {
  computePartySplit,
  formatGp,
  formatLootReport,
  generateDndLoot,
  type CrTier,
  type LootMode,
  type LootResult,
  type MagicRarity,
} from '@/utils/dndLoot';

const CR_TIERS: readonly { id: CrTier; label: string }[] = [
  { id: 'cr0_4', label: 'CR 0–4' },
  { id: 'cr5_10', label: 'CR 5–10' },
  { id: 'cr11_16', label: 'CR 11–16' },
  { id: 'cr17_plus', label: 'CR 17+' },
];

const COIN_META: readonly {
  key: 'pp' | 'gp' | 'ep' | 'sp' | 'cp';
  code: string;
  accentClass: string;
}[] = [
  { key: 'pp', code: 'PP', accentClass: 'border-sky-200 bg-sky-50/70 text-sky-900' },
  { key: 'gp', code: 'GP', accentClass: 'border-amber-200 bg-amber-50/70 text-amber-900' },
  { key: 'ep', code: 'EP', accentClass: 'border-indigo-200 bg-indigo-50/70 text-indigo-900' },
  { key: 'sp', code: 'SP', accentClass: 'border-slate-200 bg-slate-50/80 text-slate-900' },
  { key: 'cp', code: 'CP', accentClass: 'border-orange-200 bg-orange-50/70 text-orange-900' },
];

const RARITY_BADGE_CLASSES: Record<MagicRarity, string> = {
  common: 'border-neutral-200 bg-neutral-100 text-neutral-700',
  uncommon: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  rare: 'border-sky-200 bg-sky-50 text-sky-800',
  veryRare: 'border-violet-200 bg-violet-50 text-violet-800',
  legendary: 'border-amber-300 bg-amber-50 text-amber-900',
};

export function DndLootGenerator() {
  const t = useTranslations('tools.dndLootGenerator.ui');

  const [mode, setMode] = useState<LootMode>('hoard');
  const [crTier, setCrTier] = useState<CrTier>('cr0_4');
  const [monsterCount, setMonsterCount] = useState<number>(3);
  const [partySize, setPartySize] = useState<number>(4);
  const [reportFormat, setReportFormat] = useState<'markdown' | 'text'>('markdown');
  const [result, setResult] = useState<LootResult | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    setResult(
      generateDndLoot({
        mode: 'hoard',
        crTier: 'cr0_4',
        monsterCount: 3,
        partySize: 4,
      }),
    );
  }, []);

  const liveSplit = useMemo(() => {
    if (!result) return null;
    return computePartySplit(result.totalValueGp, partySize);
  }, [result, partySize]);

  const handleRoll = (
    nextMode: LootMode = mode,
    nextTier: CrTier = crTier,
    nextMonsters: number = monsterCount,
    nextParty: number = partySize,
  ) => {
    setResult(
      generateDndLoot({
        mode: nextMode,
        crTier: nextTier,
        monsterCount: nextMonsters,
        partySize: nextParty,
      }),
    );
  };

  const handleReset = () => {
    setMode('hoard');
    setCrTier('cr0_4');
    setMonsterCount(3);
    setPartySize(4);
    handleRoll('hoard', 'cr0_4', 3, 4);
  };

  const getReportContent = (format: 'markdown' | 'text') => {
    if (!result || !liveSplit) return '';
    const crLabel = CR_TIERS.find((item) => item.id === result.crTier)?.label ?? 'CR 0–4';
    const partySummary =
      liveSplit.remainderCp > 0
        ? t('partySplitWithRemainder', {
            party: liveSplit.partySize,
            each: formatGp(liveSplit.eachGp),
            remainderGp: formatGp(liveSplit.remainderGp),
            remainderCp: liveSplit.remainderCp,
          })
        : t('partySplitExact', {
            party: liveSplit.partySize,
            each: formatGp(liveSplit.eachGp),
          });

    return formatLootReport(
      { ...result, partySplit: liveSplit },
      {
        title: t('reportTitle'),
        modeLabel: result.mode === 'hoard' ? t('modeHoard') : t('modeIndividual'),
        crLabel,
        monstersLabel:
          result.mode === 'individual'
            ? t('monstersMeta', { count: result.monsterCount })
            : undefined,
        coinsHeading: t('coinsHeading'),
        coinValueLabel: t('coinValueLabel'),
        valuablesHeading: t('valuablesHeading'),
        gemsLabel: t('gemsLabel'),
        artLabel: t('artLabel'),
        magicHeading: t('magicHeading'),
        noneLabel: t('noneRolled'),
        partyHeading: t('partySplitHeading'),
        partySummary,
        totalValueLabel: t('grandTotalLabel'),
        rarityLabels: {
          common: t('rarityCommon'),
          uncommon: t('rarityUncommon'),
          rare: t('rarityRare'),
          veryRare: t('rarityVeryRare'),
          legendary: t('rarityLegendary'),
        },
      },
      format,
    );
  };

  const handleCopy = async () => {
    const content = getReportContent(reportFormat);
    if (!content) return;
    setIsCopied(await copyText(content));
    window.setTimeout(() => setIsCopied(false), 2000);
  };

  const handleDownload = (format: 'markdown' | 'text') => {
    const content = getReportContent(format);
    if (!content) return;
    const ext = format === 'markdown' ? 'md' : 'txt';
    const mime = format === 'markdown' ? 'text/markdown' : 'text/plain';
    downloadText(`dnd-loot-${crTier}-${mode}.${ext}`, content, mime);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-w-0">
      {/* 左侧参数控制区 */}
      <div className="lg:col-span-5 card p-4 sm:p-6 bg-white min-w-0 space-y-5">
        <div className="space-y-2 min-w-0">
          <span dir="auto" className="block text-sm font-semibold text-neutral-800 break-words">
            {t('modeLabel')}
          </span>
          <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2" role="radiogroup" aria-label={t('modeLabel')}>
            <button
              type="button"
              role="radio"
              aria-checked={mode === 'individual'}
              onClick={() => {
                setMode('individual');
                handleRoll('individual', crTier, monsterCount, partySize);
              }}
              className={`rounded-xl border px-3 py-2.5 text-start transition-colors min-w-0 ${
                mode === 'individual'
                  ? 'border-primary-600 bg-primary-50 text-primary-900'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
              }`}
            >
              <span dir="auto" className="block text-sm font-semibold break-words">
                {t('modeIndividual')}
              </span>
              <span dir="auto" className="mt-0.5 block text-xs text-neutral-500 break-words">
                {t('modeIndividualHint')}
              </span>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={mode === 'hoard'}
              onClick={() => {
                setMode('hoard');
                handleRoll('hoard', crTier, monsterCount, partySize);
              }}
              className={`rounded-xl border px-3 py-2.5 text-start transition-colors min-w-0 ${
                mode === 'hoard'
                  ? 'border-primary-600 bg-primary-50 text-primary-900'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
              }`}
            >
              <span dir="auto" className="block text-sm font-semibold break-words">
                {t('modeHoard')}
              </span>
              <span dir="auto" className="mt-0.5 block text-xs text-neutral-500 break-words">
                {t('modeHoardHint')}
              </span>
            </button>
          </div>
        </div>

        {/* CR 档位选择 */}
        <div className="space-y-2 min-w-0">
          <span dir="auto" className="block text-sm font-semibold text-neutral-800 break-words">
            {t('crTierLabel')}
          </span>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={t('crTierLabel')}>
            {CR_TIERS.map((tier) => {
              const active = crTier === tier.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    setCrTier(tier.id);
                    handleRoll(mode, tier.id, monsterCount, partySize);
                  }}
                  className={`rounded-xl border px-3 py-2.5 text-start transition-colors min-w-0 ${
                    active
                      ? 'border-primary-600 bg-primary-50 text-primary-900'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  <span dir="ltr" className="block text-sm font-bold tabular-nums">
                    {tier.label}
                  </span>
                  <span dir="auto" className="mt-0.5 block text-xs text-neutral-500 break-words">
                    {t(`tierDesc.${tier.id}`)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 单怪批量数量与小队人数 */}
        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-4 min-w-0">
          {mode === 'individual' && (
            <NumberStepper
              label={t('monsterCountLabel')}
              value={monsterCount}
              onChange={(val) => {
                setMonsterCount(val);
                handleRoll(mode, crTier, val, partySize);
              }}
              min={1}
              max={20}
              hint={t('monsterCountHint')}
            />
          )}
          <NumberStepper
            label={t('partySizeLabel')}
            value={partySize}
            onChange={setPartySize}
            min={1}
            max={10}
            hint={t('partySizeHint')}
          />
        </div>

        {/* 操作按钮 */}
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => handleRoll()}
            className="btn btn-primary flex-1 min-w-[160px] py-2.5 px-4 text-sm font-semibold"
          >
            {mode === 'hoard' ? t('rollHoardButton') : t('rollIndividualButton')}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="btn btn-secondary py-2.5 px-4 text-sm"
          >
            {t('resetButton')}
          </button>
        </div>

        {/* 汇率速查提示 */}
        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 min-w-0">
          <p dir="auto" className="text-xs font-medium text-neutral-700 break-words">
            {t('exchangeRateLabel')}
          </p>
          <p dir="ltr" className="mt-1 text-xs font-mono text-neutral-600 tabular-nums break-words">
            1 PP = 10 GP · 1 GP = 2 EP = 10 SP = 100 CP
          </p>
        </div>
      </div>

      {/* 右侧战利品结果区 */}
      <div
        aria-live="polite"
        className="lg:col-span-7 card p-4 sm:p-6 bg-white min-w-0 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3 min-w-0">
          <div className="min-w-0">
            <h2 dir="auto" className="text-lg sm:text-xl font-bold text-neutral-900 break-words">
              {t('resultsHeading')}
            </h2>
            {result && (
              <p dir="auto" className="mt-0.5 text-xs sm:text-sm text-neutral-500 break-words">
                {result.mode === 'hoard' ? t('modeHoard') : t('modeIndividual')} ·{' '}
                <span dir="ltr" className="font-semibold text-neutral-700">
                  {CR_TIERS.find((item) => item.id === result.crTier)?.label}
                </span>
                {result.mode === 'individual' && (
                  <> · {t('monstersMeta', { count: result.monsterCount })}</>
                )}
              </p>
            )}
          </div>

          {result && (
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setReportFormat('markdown')}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    reportFormat === 'markdown'
                      ? 'bg-white text-neutral-900 shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {t('formatMarkdown')}
                </button>
                <button
                  type="button"
                  onClick={() => setReportFormat('text')}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    reportFormat === 'text'
                      ? 'bg-white text-neutral-900 shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {t('formatText')}
                </button>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3"
              >
                {isCopied ? t('copied') : t('copyReportButton')}
              </button>
              <button
                type="button"
                onClick={() => handleDownload(reportFormat)}
                className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3"
              >
                {reportFormat === 'markdown' ? t('downloadMdButton') : t('downloadTxtButton')}
              </button>
            </div>
          )}
        </div>

        {!result || !liveSplit ? (
          <p dir="auto" className="py-10 text-center text-sm text-neutral-500 break-words">
            {t('emptyState')}
          </p>
        ) : (
          <div className="space-y-5 min-w-0">
            {/* 币种结算卡片 */}
            <div className="space-y-2.5 min-w-0">
              <div className="flex flex-wrap items-baseline justify-between gap-2 min-w-0">
                <h3 dir="auto" className="text-sm font-semibold text-neutral-800 break-words">
                  {t('coinsHeading')}
                </h3>
                <span dir="auto" className="text-xs sm:text-sm font-medium text-neutral-600 break-words">
                  {t('coinValueLabel')}:{' '}
                  <strong dir="ltr" className="text-neutral-900 tabular-nums">
                    {formatGp(result.coinValueGp)} GP
                  </strong>
                </span>
              </div>

              <div className="grid grid-cols-2 min-[420px]:grid-cols-3 sm:grid-cols-5 gap-2 min-w-0">
                {COIN_META.map((coin) => (
                  <div
                    key={coin.key}
                    className={`rounded-xl border p-2.5 min-w-0 ${coin.accentClass}`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span dir="ltr" className="text-xs font-bold tracking-wide">
                        {coin.code}
                      </span>
                      <span dir="auto" className="text-[11px] opacity-80 truncate">
                        {t(`coinNames.${coin.key}`)}
                      </span>
                    </div>
                    <p dir="ltr" className="mt-1 text-base sm:text-lg font-bold tabular-nums break-all">
                      {result.coins[coin.key].toLocaleString('en-US')}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 小队总值与均分方案 */}
            <div className="rounded-xl border border-primary-200 bg-primary-50/60 p-3.5 sm:p-4 min-w-0 space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2 min-w-0">
                <h3 dir="auto" className="text-sm font-semibold text-primary-950 break-words">
                  {t('partySplitHeading')}
                </h3>
                <span dir="auto" className="text-xs sm:text-sm font-semibold text-primary-900 break-words">
                  {t('grandTotalLabel')}:{' '}
                  <span dir="ltr" className="tabular-nums">
                    {formatGp(result.totalValueGp)} GP
                  </span>
                </span>
              </div>
              <p dir="auto" className="text-sm text-primary-900 break-words">
                {liveSplit.remainderCp > 0
                  ? t('partySplitWithRemainder', {
                      party: liveSplit.partySize,
                      each: formatGp(liveSplit.eachGp),
                      remainderGp: formatGp(liveSplit.remainderGp),
                      remainderCp: liveSplit.remainderCp,
                    })
                  : t('partySplitExact', {
                      party: liveSplit.partySize,
                      each: formatGp(liveSplit.eachGp),
                    })}
              </p>
            </div>

            {/* 宝石与艺术品（宝库模式） */}
            {result.mode === 'hoard' && (
              <div className="space-y-2.5 min-w-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2 min-w-0">
                  <h3 dir="auto" className="text-sm font-semibold text-neutral-800 break-words">
                    {t('valuablesHeading')}
                  </h3>
                  <span dir="auto" className="text-xs sm:text-sm text-neutral-600 break-words">
                    <strong dir="ltr" className="text-neutral-900 tabular-nums">
                      {formatGp(result.valuablesValueGp)} GP
                    </strong>
                  </span>
                </div>

                {result.valuables.length === 0 ? (
                  <p dir="auto" className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm text-neutral-500 break-words">
                    {t('noValuables')}
                  </p>
                ) : (
                  <div className="space-y-2.5 min-w-0">
                    {result.valuables.map((batch, idx) => (
                      <div
                        key={`${batch.kind}-${batch.unitValueGp}-${idx}`}
                        className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 min-w-0 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                          <span dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                            <span dir="ltr" className="tabular-nums">
                              {batch.count} × {formatGp(batch.unitValueGp)} GP
                            </span>{' '}
                            {batch.kind === 'gem' ? t('gemsLabel') : t('artLabel')}
                          </span>
                          <span dir="ltr" className="rounded-md bg-white border border-neutral-200 px-2 py-0.5 text-xs font-mono text-neutral-700 tabular-nums">
                            {batch.diceFormula} = {formatGp(batch.totalValueGp)} GP
                          </span>
                        </div>
                        <ul className="flex flex-wrap gap-1.5">
                          {batch.items.map((name, itemIdx) => (
                            <li
                              key={`${name}-${itemIdx}`}
                              dir="ltr"
                              className="rounded-lg border border-neutral-200 bg-white px-2 py-1 text-xs text-neutral-700 break-words"
                            >
                              {name}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* SRD 魔法物品（宝库模式） */}
            {result.mode === 'hoard' && (
              <div className="space-y-2.5 min-w-0">
                <h3 dir="auto" className="text-sm font-semibold text-neutral-800 break-words">
                  {t('magicHeading')}
                </h3>
                {result.magicItems.length === 0 ? (
                  <p dir="auto" className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm text-neutral-500 break-words">
                    {t('noMagicItems')}
                  </p>
                ) : (
                  <ul className="space-y-2 min-w-0">
                    {result.magicItems.map((item, idx) => (
                      <li
                        key={`${item.name}-${idx}`}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-neutral-200 bg-white p-3 min-w-0"
                      >
                        <span dir="ltr" className="text-sm font-semibold text-neutral-900 break-words">
                          {item.name}
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            dir="auto"
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${RARITY_BADGE_CLASSES[item.rarity]}`}
                          >
                            {t(
                              item.rarity === 'common'
                                ? 'rarityCommon'
                                : item.rarity === 'uncommon'
                                  ? 'rarityUncommon'
                                  : item.rarity === 'rare'
                                    ? 'rarityRare'
                                    : item.rarity === 'veryRare'
                                      ? 'rarityVeryRare'
                                      : 'rarityLegendary',
                            )}
                          </span>
                          <span
                            dir="ltr"
                            className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-xs font-mono text-neutral-600 tabular-nums"
                          >
                            Table {item.table} · d100={item.d100Roll}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* d100 骰点透明度日志 */}
            <details className="rounded-xl border border-neutral-200 bg-neutral-50/70 min-w-0">
              <summary
                dir="auto"
                className="cursor-pointer select-none px-3.5 py-2.5 text-sm font-semibold text-neutral-800 break-words"
              >
                {t('rollLogSummary', { count: result.rollLog.length })}
              </summary>
              <div className="border-t border-neutral-200 overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-neutral-200 bg-neutral-100/70">
                      <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('logColStep')}
                      </th>
                      <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('logColDice')}
                      </th>
                      <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('logColResult')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200/70">
                    {result.rollLog.map((entry, idx) => (
                      <tr key={`${entry.step}-${idx}`}>
                        <td dir="ltr" className="px-3 py-1.5 text-start font-medium text-neutral-700 whitespace-nowrap">
                          {entry.step}
                        </td>
                        <td dir="ltr" className="px-3 py-1.5 text-start font-mono text-neutral-600 whitespace-nowrap">
                          {entry.formula}
                        </td>
                        <td dir="ltr" className="px-3 py-1.5 text-start font-mono text-neutral-900 break-words">
                          {entry.result}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </div>
        )}
      </div>
    </div>
  );
}
