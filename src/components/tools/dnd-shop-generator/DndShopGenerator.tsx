'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { copyText, csvCell, downloadText } from '@/utils/download';
import { randomInt } from '@/utils/random';
import {
  calculateItemPrice,
  formatTotalGoldValue,
  formatWeightLb,
  generateInventory,
  generateShop,
  generateShopkeeper,
  MAX_PRICE_MULTIPLIER,
  MAX_STOCK_COUNT,
  MIN_PRICE_MULTIPLIER,
  MIN_STOCK_COUNT,
  PRICE_MULTIPLIER_PRESETS,
  rollReplacementItem,
  RUMOR_COUNT,
  SETTLEMENT_CONFIGS,
  SETTLEMENT_SIZES,
  SHOP_TYPES,
  type GeneratedShop,
  type ItemRarity,
  type SettlementSize,
  type ShopType,
} from '@/utils/dndShop';

const RARITY_BADGE_CLASSES: Record<ItemRarity, string> = {
  mundane: 'border-neutral-200 bg-neutral-100 text-neutral-700',
  common: 'border-teal-200 bg-teal-50 text-teal-800',
  uncommon: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  rare: 'border-sky-200 bg-sky-50 text-sky-800',
  veryRare: 'border-violet-200 bg-violet-50 text-violet-800',
};

const STORAGE_KEY = 'dndShopGenerator.prefs.v1';

export function DndShopGenerator() {
  const t = useTranslations('tools.dndShopGenerator.ui');

  const [shopType, setShopType] = useState<ShopType>('blacksmith');
  const [settlement, setSettlement] = useState<SettlementSize>('town');
  const [itemCount, setItemCount] = useState<number>(SETTLEMENT_CONFIGS.town.defaultStock);
  const [priceMultiplier, setPriceMultiplier] = useState<number>(1.0);
  const [shop, setShop] = useState<GeneratedShop | null>(null);
  const [copiedFormat, setCopiedFormat] = useState<'md' | null>(null);
  const [statusNotice, setStatusNotice] = useState<string>('');

  const races = useMemo(() => t.raw('races') as string[], [t]);
  const demeanors = useMemo(() => t.raw('demeanors') as string[], [t]);
  const quirks = useMemo(() => t.raw('quirks') as string[], [t]);
  const rumors = useMemo(() => t.raw('rumors') as string[], [t]);

  // Restore preferences and generate initial shop strictly on client to avoid hydration mismatch
  useEffect(() => {
    let initialShopType: ShopType = 'blacksmith';
    let initialSettlement: SettlementSize = 'town';
    let initialCount = SETTLEMENT_CONFIGS.town.defaultStock;
    let initialMultiplier = 1.0;

    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<{
          shopType: ShopType;
          settlement: SettlementSize;
          itemCount: number;
          priceMultiplier: number;
        }>;
        if (parsed.shopType && SHOP_TYPES.includes(parsed.shopType)) {
          initialShopType = parsed.shopType;
        }
        if (parsed.settlement && SETTLEMENT_SIZES.includes(parsed.settlement)) {
          initialSettlement = parsed.settlement;
        }
        if (
          typeof parsed.itemCount === 'number' &&
          parsed.itemCount >= MIN_STOCK_COUNT &&
          parsed.itemCount <= MAX_STOCK_COUNT
        ) {
          initialCount = Math.round(parsed.itemCount);
        }
        if (
          typeof parsed.priceMultiplier === 'number' &&
          parsed.priceMultiplier >= MIN_PRICE_MULTIPLIER &&
          parsed.priceMultiplier <= MAX_PRICE_MULTIPLIER
        ) {
          initialMultiplier = Math.round(parsed.priceMultiplier * 100) / 100;
        }
      }
    } catch {
      // Ignore storage access errors in private browsing
    }

    setShopType(initialShopType);
    setSettlement(initialSettlement);
    setItemCount(initialCount);
    setPriceMultiplier(initialMultiplier);
    setShop(generateShop(initialShopType, initialSettlement, initialCount));
  }, []);

  const persistPrefs = useCallback(
    (nextShopType: ShopType, nextSettlement: SettlementSize, nextCount: number, nextMult: number) => {
      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            shopType: nextShopType,
            settlement: nextSettlement,
            itemCount: nextCount,
            priceMultiplier: nextMult,
          }),
        );
      } catch {
        // Ignore storage write errors
      }
    },
    [],
  );

  const handleSelectShopType = (nextType: ShopType) => {
    setShopType(nextType);
    setShop(generateShop(nextType, settlement, itemCount));
    setStatusNotice('');
    persistPrefs(nextType, settlement, itemCount, priceMultiplier);
  };

  const handleSelectSettlement = (nextSettlement: SettlementSize) => {
    const nextDefaultCount = SETTLEMENT_CONFIGS[nextSettlement].defaultStock;
    setSettlement(nextSettlement);
    setItemCount(nextDefaultCount);
    setShop(generateShop(shopType, nextSettlement, nextDefaultCount));
    setStatusNotice('');
    persistPrefs(shopType, nextSettlement, nextDefaultCount, priceMultiplier);
  };

  const handleItemCountChange = (nextCount: number) => {
    const clamped = Math.max(MIN_STOCK_COUNT, Math.min(MAX_STOCK_COUNT, nextCount));
    setItemCount(clamped);
    persistPrefs(shopType, settlement, clamped, priceMultiplier);
  };

  const handleMultiplierChange = (nextValue: number) => {
    const clamped = Math.max(
      MIN_PRICE_MULTIPLIER,
      Math.min(MAX_PRICE_MULTIPLIER, Math.round(nextValue * 100) / 100),
    );
    setPriceMultiplier(clamped);
    persistPrefs(shopType, settlement, itemCount, clamped);
  };

  const handleGenerateShop = () => {
    setShop(generateShop(shopType, settlement, itemCount));
    setStatusNotice('');
  };

  const handleRandomShop = () => {
    const pickedType = SHOP_TYPES[randomInt(SHOP_TYPES.length)];
    setShopType(pickedType);
    setShop(generateShop(pickedType, settlement, itemCount));
    setStatusNotice('');
    persistPrefs(pickedType, settlement, itemCount, priceMultiplier);
  };

  const handleRestockAll = () => {
    if (!shop) return;
    setShop({
      ...shop,
      inventory: generateInventory(shop.shopType, shop.settlement, itemCount),
    });
    setStatusNotice('');
  };

  const handleRerollNpc = () => {
    if (!shop) return;
    setShop({
      ...shop,
      shopkeeper: generateShopkeeper(shop.settlement),
    });
  };

  const handleRerollRumor = () => {
    if (!shop) return;
    let nextIdx = randomInt(RUMOR_COUNT);
    if (RUMOR_COUNT > 1 && nextIdx === shop.rumorIndex) {
      nextIdx = (nextIdx + 1) % RUMOR_COUNT;
    }
    setShop({
      ...shop,
      rumorIndex: nextIdx,
    });
  };

  const handleRefreshSingleItem = (uid: string) => {
    if (!shop) return;
    const replacement = rollReplacementItem(shop.shopType, shop.settlement, shop.inventory, uid);
    if (!replacement) {
      setStatusNotice(t('noMoreUniqueItems'));
      return;
    }
    setStatusNotice('');
    setShop({
      ...shop,
      inventory: shop.inventory.map((entry) => (entry.uid === uid ? replacement : entry)),
    });
  };

  const pricedRows = useMemo(() => {
    if (!shop) return [];
    return shop.inventory.map((entry) => ({
      entry,
      price: calculateItemPrice(entry.item.baseCp, entry.localVariance, priceMultiplier),
    }));
  }, [shop, priceMultiplier]);

  const totalInventoryValueCp = useMemo(
    () => pricedRows.reduce((sum, row) => sum + row.price.totalCp * row.entry.quantity, 0),
    [pricedRows],
  );

  const multiplierLabel = `${priceMultiplier.toFixed(2)}×`;
  const activeSettlementCfg = SETTLEMENT_CONFIGS[settlement];

  const getMultiplierToneLabel = (mult: number): string => {
    if (mult <= 0.8) return t('priceToneDiscount');
    if (mult < 0.96) return t('priceToneFriendly');
    if (mult <= 1.05) return t('priceToneStandard');
    if (mult <= 1.3) return t('priceToneScarce');
    return t('priceToneWartime');
  };

  const buildMarkdownExport = useCallback((): string => {
    if (!shop) return '';
    const shopTypeLabel = t(`shopTypes.${shop.shopType}`);
    const settlementLabel = t(`settlements.${shop.settlement}`);
    const race = races[shop.shopkeeper.raceIndex % races.length] ?? '';
    const demeanor = demeanors[shop.shopkeeper.demeanorIndex % demeanors.length] ?? '';
    const quirk = quirks[shop.shopkeeper.quirkIndex % quirks.length] ?? '';
    const rumor = rumors[shop.rumorIndex % rumors.length] ?? '';

    const lines: string[] = [
      `# ${shop.shopName}`,
      '',
      `- **${t('shopTypeLabel')}:** ${shopTypeLabel}`,
      `- **${t('settlementLabel')}:** ${settlementLabel}`,
      `- **${t('priceMultiplierLabel')}:** ${multiplierLabel} (${getMultiplierToneLabel(priceMultiplier)})`,
      `- **${t('shopkeeperLabel')}:** ${shop.shopkeeper.name} (${race}, ${demeanor})`,
      `- **${t('goldReserveLabel')}:** ${shop.shopkeeper.goldReserveGp.toLocaleString('en-US')} GP`,
      `- **${t('quirkLabel')}:** ${quirk}`,
      `- **${t('rumorLabel')}:** ${rumor}`,
      '',
      `## ${t('inventoryHeading')}`,
      '',
      `| ${t('colItem')} | ${t('colCategory')} | ${t('colRarity')} | ${t('colQty')} | ${t('colWeight')} | ${t('colPrice')} |`,
      '| --- | --- | --- | --- | --- | --- |',
      ...pricedRows.map(({ entry, price }) => {
        const cat = t(`categories.${entry.item.category}`);
        const rar = t(`rarities.${entry.item.rarity}`);
        const tag = entry.item.srdTag ? ` (${entry.item.srdTag})` : '';
        return `| ${entry.item.name}${tag} | ${cat} | ${rar} | ×${entry.quantity} | ${formatWeightLb(entry.item.weightLb)} | ${price.formatted} |`;
      }),
    ];
    return lines.join('\n');
  }, [shop, t, races, demeanors, quirks, rumors, multiplierLabel, priceMultiplier, pricedRows]);

  const buildTextExport = useCallback((): string => {
    if (!shop) return '';
    const shopTypeLabel = t(`shopTypes.${shop.shopType}`);
    const settlementLabel = t(`settlements.${shop.settlement}`);
    const race = races[shop.shopkeeper.raceIndex % races.length] ?? '';
    const demeanor = demeanors[shop.shopkeeper.demeanorIndex % demeanors.length] ?? '';
    const quirk = quirks[shop.shopkeeper.quirkIndex % quirks.length] ?? '';
    const rumor = rumors[shop.rumorIndex % rumors.length] ?? '';

    const lines: string[] = [
      `${shop.shopName} — ${shopTypeLabel} (${settlementLabel})`,
      `${t('priceMultiplierLabel')}: ${multiplierLabel}`,
      `${t('shopkeeperLabel')}: ${shop.shopkeeper.name} (${race}, ${demeanor}) · ${t('goldReserveLabel')}: ${shop.shopkeeper.goldReserveGp.toLocaleString('en-US')} GP`,
      `${t('quirkLabel')}: ${quirk}`,
      `${t('rumorLabel')}: ${rumor}`,
      '',
      `${t('inventoryHeading')} (${pricedRows.length}):`,
      ...pricedRows.map(({ entry, price }, idx) => {
        const rar = t(`rarities.${entry.item.rarity}`);
        const tag = entry.item.srdTag ? ` [${entry.item.srdTag}]` : '';
        return `${idx + 1}. ${entry.item.name}${tag} — ${rar} — ×${entry.quantity} — ${formatWeightLb(entry.item.weightLb)} — ${price.formatted}`;
      }),
    ];
    return lines.join('\n');
  }, [shop, t, races, demeanors, quirks, rumors, multiplierLabel, pricedRows]);

  const buildCsvExport = useCallback((): string => {
    if (!shop) return '';
    const header = [
      t('colItem'),
      t('colCategory'),
      t('colRarity'),
      t('colQty'),
      t('colWeight'),
      t('colPrice'),
      t('csvNotes'),
    ]
      .map(csvCell)
      .join(',');

    const rows = pricedRows.map(({ entry, price }) =>
      [
        entry.item.name,
        t(`categories.${entry.item.category}`),
        t(`rarities.${entry.item.rarity}`),
        String(entry.quantity),
        formatWeightLb(entry.item.weightLb),
        price.formatted,
        entry.item.srdTag ?? '',
      ]
        .map(csvCell)
        .join(','),
    );
    return [header, ...rows].join('\n');
  }, [shop, t, pricedRows]);

  const handleCopyMarkdown = async () => {
    const ok = await copyText(buildMarkdownExport());
    if (ok) {
      setCopiedFormat('md');
      window.setTimeout(() => setCopiedFormat(null), 2000);
    }
  };

  const fileSlug = shop
    ? shop.shopName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'dnd-shop'
    : 'dnd-shop';

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* 左侧：商店类型、聚落规模、库存数与物价倍率控制面板 */}
        <div className="lg:w-2/5 min-w-0 space-y-5">
          {/* 1. 商店类型（8 类） */}
          <fieldset className="min-w-0 space-y-2">
            <legend dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
              {t('shopTypeLabel')}
            </legend>
            <div className="grid grid-cols-1 min-[340px]:grid-cols-2 gap-2">
              {SHOP_TYPES.map((type) => {
                const active = shopType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectShopType(type)}
                    className={`min-w-0 rounded-lg border px-3 py-2 text-start text-sm transition-colors break-words ${
                      active
                        ? 'border-primary-500 bg-primary-50 text-primary-800 font-semibold shadow-sm'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
                    }`}
                  >
                    <span dir="auto" className="block truncate">
                      {t(`shopTypes.${type}`)}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* 2. 聚落规模 / 经济等级（4 档） */}
          <fieldset className="min-w-0 space-y-2">
            <legend dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
              {t('settlementLabel')}
            </legend>
            <div className="grid grid-cols-1 min-[340px]:grid-cols-2 gap-2">
              {SETTLEMENT_SIZES.map((size) => {
                const active = settlement === size;
                const cfg = SETTLEMENT_CONFIGS[size];
                return (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectSettlement(size)}
                    className={`min-w-0 rounded-lg border px-3 py-2 text-start transition-colors break-words ${
                      active
                        ? 'border-primary-500 bg-primary-50 text-primary-800 shadow-sm'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
                    }`}
                  >
                    <span dir="auto" className="block text-sm font-medium break-words">
                      {t(`settlements.${size}`)}
                    </span>
                    <span dir="ltr" className="mt-0.5 block text-xs text-neutral-500 tabular-nums">
                      {cfg.recommendedRange[0]}–{cfg.recommendedRange[1]} · ≤{cfg.goldCapGp.toLocaleString('en-US')} GP
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* 3. 库存商品数（8–20） */}
          <div className="min-w-0">
            <NumberStepper
              label={t('stockCountLabel')}
              value={itemCount}
              min={MIN_STOCK_COUNT}
              max={MAX_STOCK_COUNT}
              onChange={handleItemCountChange}
              hint={t('stockCountHint', {
                min: activeSettlementCfg.recommendedRange[0],
                max: activeSettlementCfg.recommendedRange[1],
              })}
            />
          </div>

          {/* 4. 物价浮动系数（0.70x–1.50x 实时重算） */}
          <div className="min-w-0 space-y-2.5 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <label
                htmlFor="dnd-shop-price-multiplier"
                dir="auto"
                className="text-sm font-medium text-neutral-700 break-words"
              >
                {t('priceMultiplierLabel')}
              </label>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-primary-200 bg-white px-2 py-0.5 text-xs font-semibold text-primary-700">
                <span dir="ltr" className="tabular-nums">
                  {multiplierLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span dir="auto">{getMultiplierToneLabel(priceMultiplier)}</span>
              </span>
            </div>

            <input
              id="dnd-shop-price-multiplier"
              type="range"
              min={MIN_PRICE_MULTIPLIER}
              max={MAX_PRICE_MULTIPLIER}
              step={0.05}
              value={priceMultiplier}
              onChange={(e) => handleMultiplierChange(Number(e.target.value))}
              className="w-full accent-primary-600 cursor-pointer"
            />

            <div className="flex flex-wrap gap-1.5">
              {PRICE_MULTIPLIER_PRESETS.map((preset) => {
                const isSelected = Math.abs(priceMultiplier - preset) < 0.005;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleMultiplierChange(preset)}
                    dir="ltr"
                    className={`rounded-md border px-2 py-1 text-xs font-medium tabular-nums transition-colors ${
                      isSelected
                        ? 'border-primary-500 bg-primary-600 text-white'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    {preset.toFixed(preset === 1 ? 1 : preset * 100 % 10 === 0 ? 1 : 2)}×
                  </button>
                );
              })}
            </div>
            <p dir="auto" className="text-xs text-neutral-500 break-words">
              {t('priceMultiplierHint')}
            </p>
          </div>

          {/* 5. 生成与进货主操作区 */}
          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={handleGenerateShop}
              className="btn btn-primary w-full py-2.5 text-sm font-semibold"
            >
              {t('generateButton')}
            </button>
            <div className="grid grid-cols-1 min-[340px]:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleRestockAll}
                className="btn btn-secondary w-full py-2 text-sm"
              >
                {t('restockButton')}
              </button>
              <button
                type="button"
                onClick={handleRandomShop}
                className="btn btn-secondary w-full py-2 text-sm"
              >
                {t('randomShopButton')}
              </button>
            </div>
          </div>
        </div>

        {/* 右侧：生成结果（店主档案、店内传闻、实时库存价目表与导出工具栏） */}
        <div className="lg:w-3/5 min-w-0 space-y-4" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {t('resultsTitle')}
            </h2>

            {shop && (
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={handleCopyMarkdown}
                  className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3"
                >
                  {copiedFormat === 'md' ? t('copied') : t('copyMarkdown')}
                </button>
                <button
                  type="button"
                  onClick={() => downloadText(`${fileSlug}.md`, buildMarkdownExport(), 'text/markdown')}
                  className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3"
                >
                  {t('exportMd')}
                </button>
                <button
                  type="button"
                  onClick={() => downloadText(`${fileSlug}.txt`, buildTextExport(), 'text/plain')}
                  className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3"
                >
                  {t('exportTxt')}
                </button>
                <button
                  type="button"
                  onClick={() => downloadText(`${fileSlug}.csv`, buildCsvExport(), 'text/csv')}
                  className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3"
                >
                  {t('exportCsv')}
                </button>
              </div>
            )}
          </div>

          {!shop ? (
            <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50 p-6 text-center text-sm text-neutral-500">
              {t('loadingState')}
            </div>
          ) : (
            <div className="space-y-4 min-w-0">
              {/* 店铺与店主档案卡片 */}
              <div className="rounded-xl border border-primary-100 bg-primary-50/40 p-4 space-y-3 min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-2 min-w-0">
                  <div className="min-w-0">
                    <h3 dir="auto" className="text-lg sm:text-xl font-bold text-neutral-900 break-words">
                      {shop.shopName}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center rounded-full border border-primary-200 bg-white px-2.5 py-0.5 text-xs font-medium text-primary-800">
                        {t(`shopTypes.${shop.shopType}`)}
                      </span>
                      <span className="inline-flex items-center rounded-full border border-neutral-200 bg-white px-2.5 py-0.5 text-xs font-medium text-neutral-700">
                        {t(`settlements.${shop.settlement}`)}
                      </span>
                      <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-900">
                        <span dir="auto">{t('maxRarityBadge')}:</span>&nbsp;
                        <span>{t(`rarities.${SETTLEMENT_CONFIGS[shop.settlement].maxRarity}`)}</span>
                      </span>
                    </div>
                  </div>
                  <div className="rounded-lg border border-primary-200/80 bg-white px-3 py-1.5 text-start">
                    <div dir="auto" className="text-[11px] font-medium text-neutral-500">
                      {t('goldReserveLabel')}
                    </div>
                    <div dir="ltr" className="text-sm font-bold text-amber-700 tabular-nums">
                      {shop.shopkeeper.goldReserveGp.toLocaleString('en-US')} GP
                    </div>
                  </div>
                </div>

                {/* 店主 NPC 信息 */}
                <div className="rounded-lg border border-neutral-200/80 bg-white p-3 space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                    <div className="min-w-0">
                      <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                        {t('shopkeeperLabel')}
                      </span>
                      <p dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                        {shop.shopkeeper.name}{' '}
                        <span className="font-normal text-neutral-600">
                          · {races[shop.shopkeeper.raceIndex % races.length]} ·{' '}
                          {demeanors[shop.shopkeeper.demeanorIndex % demeanors.length]}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleRerollNpc}
                      className="rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
                    >
                      {t('rerollNpcButton')}
                    </button>
                  </div>
                  <p dir="auto" className="text-xs sm:text-sm text-neutral-700 break-words">
                    <span className="font-medium text-neutral-900">{t('quirkLabel')}: </span>
                    {quirks[shop.shopkeeper.quirkIndex % quirks.length]}
                  </p>
                </div>

                {/* 店内传闻钩子 */}
                <div className="rounded-lg border border-amber-200/70 bg-amber-50/60 p-3 flex flex-wrap items-start justify-between gap-2 min-w-0">
                  <p dir="auto" className="flex-1 min-w-0 text-xs sm:text-sm text-amber-950 break-words">
                    <span className="font-semibold">{t('rumorLabel')}: </span>
                    {rumors[shop.rumorIndex % rumors.length]}
                  </p>
                  <button
                    type="button"
                    onClick={handleRerollRumor}
                    className="shrink-0 rounded-md border border-amber-300 bg-white px-2.5 py-1 text-xs font-medium text-amber-900 hover:bg-amber-100/70 transition-colors"
                  >
                    {t('rerollRumorButton')}
                  </button>
                </div>
              </div>

              {/* 货架库存摘要条 */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-neutral-600 min-w-0">
                <span dir="auto" className="font-medium text-neutral-800 break-words">
                  {t('inventorySummary', {
                    count: pricedRows.length,
                    multiplier: multiplierLabel,
                  })}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span dir="auto">{t('totalStockValueLabel')}:</span>
                  <strong dir="ltr" className="font-semibold text-neutral-900 tabular-nums">
                    {formatTotalGoldValue(totalInventoryValueCp)}
                  </strong>
                </span>
              </div>

              {statusNotice && (
                <p
                  role="status"
                  dir="auto"
                  className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 break-words"
                >
                  {statusNotice}
                </p>
              )}

              {/* 商品库存价目表（含单项刷新，overflow-x-auto 防 320px 溢出） */}
              <div className="overflow-x-auto rounded-xl border border-neutral-200">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200 bg-neutral-50 text-xs text-neutral-600">
                      <th scope="col" className="px-3 py-2.5 text-start font-semibold whitespace-nowrap">
                        {t('colItem')}
                      </th>
                      <th scope="col" className="px-2.5 py-2.5 text-start font-semibold whitespace-nowrap">
                        {t('colRarity')}
                      </th>
                      <th scope="col" className="px-2.5 py-2.5 text-start font-semibold whitespace-nowrap">
                        {t('colQty')}
                      </th>
                      <th scope="col" className="px-2.5 py-2.5 text-start font-semibold whitespace-nowrap">
                        {t('colWeight')}
                      </th>
                      <th scope="col" className="px-2.5 py-2.5 text-start font-semibold whitespace-nowrap">
                        {t('colPrice')}
                      </th>
                      <th scope="col" className="px-2.5 py-2.5 text-start font-semibold whitespace-nowrap">
                        {t('colAction')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {pricedRows.map(({ entry, price }) => (
                      <tr key={entry.uid} className="hover:bg-neutral-50/70 transition-colors">
                        <td className="px-3 py-2.5 align-top min-w-[155px]">
                          <div dir="auto" className="font-medium text-neutral-900 break-words">
                            {entry.item.name}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-neutral-500">
                            <span dir="auto">{t(`categories.${entry.item.category}`)}</span>
                            {entry.item.srdTag && (
                              <span dir="ltr" className="font-mono text-[11px] text-neutral-500">
                                · {entry.item.srdTag}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-2.5 py-2.5 align-top whitespace-nowrap">
                          <span
                            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${RARITY_BADGE_CLASSES[entry.item.rarity]}`}
                          >
                            {t(`rarities.${entry.item.rarity}`)}
                          </span>
                        </td>
                        <td
                          dir="ltr"
                          className="px-2.5 py-2.5 align-top text-start text-neutral-700 whitespace-nowrap tabular-nums"
                        >
                          ×{entry.quantity}
                        </td>
                        <td
                          dir="ltr"
                          className="px-2.5 py-2.5 align-top text-start text-neutral-600 whitespace-nowrap tabular-nums"
                        >
                          {formatWeightLb(entry.item.weightLb)}
                        </td>
                        <td
                          dir="ltr"
                          className="px-2.5 py-2.5 align-top text-start font-semibold text-neutral-900 whitespace-nowrap tabular-nums"
                        >
                          {price.formatted}
                        </td>
                        <td className="px-2.5 py-2.5 align-top whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleRefreshSingleItem(entry.uid)}
                            aria-label={t('refreshItemAria', { item: entry.item.name })}
                            className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs font-medium text-neutral-700 hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700 transition-colors"
                          >
                            {t('refreshItemButton')}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
