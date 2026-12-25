'use client';

import { useState, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, downloadText } from '@/utils/download';
import {
  ALL_ELEMENTS,
  ALL_RARITIES,
  ALL_SLOTS,
  DEFAULT_SAMPLE_ITEM,
  EMPTY_LOCKS,
  type ElementFilter,
  type ExportLabels,
  type FieldLocks,
  type GeneratedMagicItem,
  type LockableField,
  type RarityFilter,
  type RarityId,
  type SlotFilter,
  forgeMagicItemBatch,
  formatItemsAsMarkdown,
  formatItemsAsPrintableTxt,
  rerollUnlockedFields,
} from './magicItemEngine';

const RARITY_STYLES: Record<
  RarityId,
  { border: string; badge: string; dot: string }
> = {
  common: {
    border: 'border-t-neutral-400',
    badge: 'bg-neutral-100 text-neutral-800 border-neutral-200',
    dot: 'bg-neutral-400',
  },
  uncommon: {
    border: 'border-t-emerald-500',
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-500',
  },
  rare: {
    border: 'border-t-sky-500',
    badge: 'bg-sky-50 text-sky-800 border-sky-200',
    dot: 'bg-sky-500',
  },
  veryRare: {
    border: 'border-t-violet-500',
    badge: 'bg-violet-50 text-violet-800 border-violet-200',
    dot: 'bg-violet-500',
  },
  legendary: {
    border: 'border-t-amber-500',
    badge: 'bg-amber-50 text-amber-900 border-amber-200',
    dot: 'bg-amber-500',
  },
  artifact: {
    border: 'border-t-rose-600',
    badge: 'bg-rose-50 text-rose-900 border-rose-200',
    dot: 'bg-rose-600',
  },
};

function LockIcon({ locked }: { locked: boolean }) {
  if (locked) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="currentColor"
        className="w-3.5 h-3.5 shrink-0"
      >
        <path
          fillRule="evenodd"
          d="M10 2a4 4 0 00-4 4v2H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-1V6a4 4 0 00-4-4zm2 6V6a2 2 0 10-4 0v2h4z"
          clipRule="evenodd"
        />
      </svg>
    );
  }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="currentColor"
      className="w-3.5 h-3.5 shrink-0"
    >
      <path d="M10 2a4 4 0 00-4 4h2a2 2 0 114 0v2H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-1V6a4 4 0 00-4-4z" />
    </svg>
  );
}

export function MagicItemGenerator() {
  const t = useTranslations('tools.magicItemGenerator.ui');

  const [rarity, setRarity] = useState<RarityFilter>('any');
  const [slot, setSlot] = useState<SlotFilter>('any');
  const [element, setElement] = useState<ElementFilter>('any');
  const [includeCurse, setIncludeCurse] = useState<boolean>(false);
  const [batchCount, setBatchCount] = useState<number>(1);

  // 首屏使用确定性原创示例卡片，杜绝 SSR/Client 水合不匹配
  const [items, setItems] = useState<GeneratedMagicItem[]>([DEFAULT_SAMPLE_ITEM]);
  const [isSample, setIsSample] = useState<boolean>(true);
  const [locksById, setLocksById] = useState<Record<string, FieldLocks>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');

  const exportLabels: ExportLabels = useMemo(
    () => ({
      rarityLabels: {
        common: t('rarity.common'),
        uncommon: t('rarity.uncommon'),
        rare: t('rarity.rare'),
        veryRare: t('rarity.veryRare'),
        legendary: t('rarity.legendary'),
        artifact: t('rarity.artifact'),
      },
      slotLabels: {
        weapon: t('slot.weapon'),
        armor: t('slot.armor'),
        ring: t('slot.ring'),
        staffWand: t('slot.staffWand'),
        potion: t('slot.potion'),
        wondrous: t('slot.wondrous'),
      },
      elementLabels: {
        fire: t('element.fire'),
        frost: t('element.frost'),
        lightning: t('element.lightning'),
        arcane: t('element.arcane'),
        shadow: t('element.shadow'),
        radiant: t('element.radiant'),
        nature: t('element.nature'),
      },
      appearance: t('fieldAppearance'),
      passive: t('fieldPassive'),
      active: t('fieldActive'),
      attunement: t('fieldAttunement'),
      charges: t('fieldCharges'),
      quirk: t('fieldQuirk'),
      curse: t('fieldCurse'),
      originLore: t('fieldOriginLore'),
      documentTitle: t('exportDocTitle'),
    }),
    [t],
  );

  const getLocks = (id: string): FieldLocks => locksById[id] ?? EMPTY_LOCKS;

  const handleToggleLock = (id: string, field: LockableField) => {
    setLocksById((prev) => {
      const current = prev[id] ?? { ...EMPTY_LOCKS };
      return {
        ...prev,
        [id]: {
          ...current,
          [field]: !current[field],
        },
      };
    });
  };

  const handleForge = () => {
    const forged = forgeMagicItemBatch(
      { rarity, slot, element, includeCurse },
      batchCount,
    );
    setItems(forged);
    setIsSample(false);
    setLocksById({});
    setCopiedId(null);
    setStatusMessage(t('statusForged', { count: forged.length }));
  };

  const handleRerollCard = (targetId: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== targetId) return item;
        const locks = getLocks(targetId);
        return rerollUnlockedFields(item, locks, includeCurse);
      }),
    );
    setIsSample(false);
    setStatusMessage(t('statusRerolled'));
  };

  const handleResetSample = () => {
    setRarity('any');
    setSlot('any');
    setElement('any');
    setIncludeCurse(false);
    setBatchCount(1);
    setItems([DEFAULT_SAMPLE_ITEM]);
    setIsSample(true);
    setLocksById({});
    setCopiedId(null);
    setStatusMessage(t('statusReset'));
  };

  const handleCopyAllMarkdown = async () => {
    const md = formatItemsAsMarkdown(items, exportLabels);
    const ok = await copyText(md);
    if (ok) {
      setCopiedId('ALL');
      setTimeout(() => setCopiedId((curr) => (curr === 'ALL' ? null : curr)), 2000);
    }
  };

  const handleCopySingle = async (item: GeneratedMagicItem) => {
    const md = formatItemsAsMarkdown([item], exportLabels);
    const ok = await copyText(md);
    if (ok) {
      setCopiedId(item.id);
      setTimeout(() => setCopiedId((curr) => (curr === item.id ? null : curr)), 2000);
    }
  };

  const handleExportMarkdown = () => {
    const md = formatItemsAsMarkdown(items, exportLabels);
    downloadText('magic-items.md', md, 'text/markdown');
  };

  const handleExportTxt = () => {
    const txt = formatItemsAsPrintableTxt(items, exportLabels);
    downloadText('magic-items-cards.txt', txt, 'text/plain');
  };

  const pillBase =
    'px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer break-words';
  const pillActive = 'bg-primary-600 text-white border-primary-600 shadow-sm';
  const pillIdle =
    'bg-white text-neutral-700 border-neutral-200 hover:border-primary-300 hover:bg-primary-50/50';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-w-0">
      {/* 左侧控制面板 */}
      <div className="lg:col-span-4 min-w-0">
        <div className="card p-4 sm:p-5 bg-white space-y-5 min-w-0">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <h2
              dir="auto"
              className="text-base font-bold text-neutral-900 break-words"
            >
              {t('controlsTitle')}
            </h2>
            <button
              type="button"
              onClick={handleResetSample}
              className="text-xs font-medium text-neutral-500 hover:text-primary-600 transition-colors shrink-0"
            >
              {t('resetButton')}
            </button>
          </div>

          {/* 1. 稀有度筛选 */}
          <fieldset className="space-y-2 min-w-0">
            <legend
              dir="auto"
              className="text-xs font-semibold uppercase tracking-wide text-neutral-500"
            >
              {t('rarityLabel')}
            </legend>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                aria-pressed={rarity === 'any'}
                onClick={() => setRarity('any')}
                className={`${pillBase} ${rarity === 'any' ? pillActive : pillIdle}`}
              >
                {t('anyOption')}
              </button>
              {ALL_RARITIES.map((r) => (
                <button
                  key={r}
                  type="button"
                  aria-pressed={rarity === r}
                  onClick={() => setRarity(r)}
                  className={`${pillBase} inline-flex items-center gap-1.5 ${
                    rarity === r ? pillActive : pillIdle
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      rarity === r ? 'bg-white' : RARITY_STYLES[r].dot
                    }`}
                  />
                  <span>{t(`rarity.${r}`)}</span>
                </button>
              ))}
            </div>
          </fieldset>

          {/* 2. 装备部位筛选 */}
          <fieldset className="space-y-2 min-w-0">
            <legend
              dir="auto"
              className="text-xs font-semibold uppercase tracking-wide text-neutral-500"
            >
              {t('slotLabel')}
            </legend>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                aria-pressed={slot === 'any'}
                onClick={() => setSlot('any')}
                className={`${pillBase} ${slot === 'any' ? pillActive : pillIdle}`}
              >
                {t('anyOption')}
              </button>
              {ALL_SLOTS.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={slot === s}
                  onClick={() => setSlot(s)}
                  className={`${pillBase} ${slot === s ? pillActive : pillIdle}`}
                >
                  {t(`slot.${s}`)}
                </button>
              ))}
            </div>
          </fieldset>

          {/* 3. 元素/学派筛选 */}
          <fieldset className="space-y-2 min-w-0">
            <legend
              dir="auto"
              className="text-xs font-semibold uppercase tracking-wide text-neutral-500"
            >
              {t('elementLabel')}
            </legend>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                aria-pressed={element === 'any'}
                onClick={() => setElement('any')}
                className={`${pillBase} ${element === 'any' ? pillActive : pillIdle}`}
              >
                {t('anyOption')}
              </button>
              {ALL_ELEMENTS.map((el) => (
                <button
                  key={el}
                  type="button"
                  aria-pressed={element === el}
                  onClick={() => setElement(el)}
                  className={`${pillBase} ${element === el ? pillActive : pillIdle}`}
                >
                  {t(`element.${el}`)}
                </button>
              ))}
            </div>
          </fieldset>

          {/* 4. 隐藏诅咒开关 */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 flex items-center justify-between gap-3 min-w-0">
            <div className="min-w-0">
              <p dir="auto" className="text-sm font-semibold text-neutral-800 break-words">
                {t('includeCurseLabel')}
              </p>
              <p dir="auto" className="text-xs text-neutral-500 break-words">
                {t('includeCurseHint')}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={includeCurse}
              aria-label={t('includeCurseLabel')}
              onClick={() => setIncludeCurse((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                includeCurse ? 'bg-rose-600' : 'bg-neutral-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                  includeCurse ? 'translate-x-6 rtl:-translate-x-6' : 'translate-x-1 rtl:-translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* 5. 批量数量（1–8） */}
          <div className="space-y-2 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="magic-item-batch-count"
                dir="auto"
                className="text-xs font-semibold uppercase tracking-wide text-neutral-500"
              >
                {t('batchCountLabel')}
              </label>
              <span
                dir="ltr"
                className="text-xs font-bold text-primary-700 bg-primary-50 px-2 py-0.5 rounded-md tabular-nums"
              >
                {batchCount} / 8
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={batchCount === n}
                  onClick={() => setBatchCount(n)}
                  dir="ltr"
                  className={`min-w-[2rem] px-2 py-1.5 rounded-lg text-xs font-semibold border tabular-nums transition-colors ${
                    batchCount === n ? pillActive : pillIdle
                  }`}
                >
                  {n}
                </button>
              ))}
              <input
                id="magic-item-batch-count"
                type="number"
                min={1}
                max={8}
                value={batchCount}
                onChange={(e) => {
                  const val = Number.parseInt(e.target.value, 10);
                  if (!Number.isNaN(val)) {
                    setBatchCount(Math.max(1, Math.min(8, val)));
                  }
                }}
                dir="ltr"
                aria-label={t('batchCountLabel')}
                className="w-14 px-2 py-1.5 rounded-lg border border-neutral-200 text-xs font-semibold text-neutral-800 text-center tabular-nums focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          {/* 主生成按钮 */}
          <button
            type="button"
            onClick={handleForge}
            className="w-full py-3 px-4 rounded-xl bg-primary-600 hover:bg-primary-700 active:scale-[0.99] text-white font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="w-4 h-4 shrink-0"
            >
              <path d="M10 2l1.8 4.6L16.5 8l-3.7 3.2 1.1 4.8L10 13.5 6.1 16l1.1-4.8L3.5 8l4.7-1.4L10 2z" />
            </svg>
            <span dir="auto">
              {batchCount === 1
                ? t('forgeSingleButton')
                : t('forgeBatchButton', { count: batchCount })}
            </span>
          </button>
        </div>
      </div>

      {/* 右侧魔法物品卡片结果区 */}
      <div className="lg:col-span-8 min-w-0">
        <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
          {/* 结果区标题与批量导出工具条 */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-100 min-w-0">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <h2
                dir="auto"
                className="text-lg sm:text-xl font-bold text-neutral-900 break-words"
              >
                {t('resultsTitle')}
              </h2>
              <span
                dir="auto"
                className="inline-flex items-center rounded-full bg-primary-50 border border-primary-200 px-2.5 py-0.5 text-xs font-semibold text-primary-700"
              >
                {isSample
                  ? t('sampleBadge')
                  : t('resultsCountBadge', { count: items.length })}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={handleCopyAllMarkdown}
                className="px-3 py-1.5 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-medium text-neutral-700 transition-colors"
              >
                {copiedId === 'ALL' ? t('copiedLabel') : t('copyMarkdownButton')}
              </button>
              <button
                type="button"
                onClick={handleExportMarkdown}
                className="px-3 py-1.5 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-medium text-neutral-700 transition-colors"
              >
                {t('exportMdButton')}
              </button>
              <button
                type="button"
                onClick={handleExportTxt}
                className="px-3 py-1.5 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-medium text-neutral-700 transition-colors"
              >
                {t('exportTxtButton')}
              </button>
            </div>
          </div>

          <p className="sr-only" aria-live="polite">
            {statusMessage}
          </p>

          <p dir="auto" className="text-xs text-neutral-500 break-words">
            {t('lockHint')}
          </p>

          {/* 魔法物品设定卡列表 */}
          <div className="space-y-5 min-w-0" aria-live="polite">
            {items.map((item, index) => {
              const style = RARITY_STYLES[item.rarity];
              const locks = getLocks(item.id);
              const lockedCount = (
                ['appearance', 'enchantments', 'quirk', 'originLore', 'curse'] as const
              ).filter((k) => locks[k]).length;

              return (
                <article
                  key={item.id}
                  className={`rounded-2xl border border-neutral-200 border-t-4 ${style.border} bg-neutral-50/40 p-4 sm:p-5 space-y-4 min-w-0 shadow-sm`}
                >
                  {/* 卡片头部：名称 + 稀有度/部位/元素徽章 + 单卡操作 */}
                  <div className="flex flex-wrap items-start justify-between gap-3 min-w-0">
                    <div className="space-y-2 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {items.length > 1 && (
                          <span
                            dir="ltr"
                            className="inline-flex items-center justify-center rounded-md bg-neutral-200/80 px-1.5 py-0.5 text-xs font-bold text-neutral-700 tabular-nums"
                          >
                            #{index + 1}
                          </span>
                        )}
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style.badge}`}
                        >
                          <span
                            aria-hidden="true"
                            className={`w-1.5 h-1.5 rounded-full ${style.dot}`}
                          />
                          {t(`rarity.${item.rarity}`)}
                        </span>
                        <span className="inline-flex items-center rounded-full border border-neutral-200 bg-white px-2.5 py-0.5 text-xs font-medium text-neutral-700">
                          {t(`slot.${item.slot}`)}
                        </span>
                        <span className="inline-flex items-center rounded-full border border-neutral-200 bg-white px-2.5 py-0.5 text-xs font-medium text-neutral-700">
                          {t(`element.${item.element}`)}
                        </span>
                        <span
                          dir="ltr"
                          className="inline-flex items-center rounded-full bg-neutral-900 text-white px-2.5 py-0.5 text-xs font-mono font-semibold"
                        >
                          {item.powerBadge}
                        </span>
                      </div>

                      <h3
                        dir="auto"
                        className="text-lg sm:text-xl font-bold text-neutral-900 break-words leading-snug"
                      >
                        {item.name}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleRerollCard(item.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-50 hover:bg-primary-100 text-primary-700 border border-primary-200 text-xs font-semibold transition-colors"
                      >
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                          className="w-3.5 h-3.5 shrink-0"
                        >
                          <path
                            fillRule="evenodd"
                            d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z"
                            clipRule="evenodd"
                          />
                        </svg>
                        <span>
                          {lockedCount > 0
                            ? t('rerollUnlockedCountButton', { locked: lockedCount })
                            : t('rerollUnlockedButton')}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopySingle(item)}
                        className="px-2.5 py-1.5 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-medium text-neutral-700 transition-colors"
                      >
                        {copiedId === item.id ? t('copiedLabel') : t('copySingleButton')}
                      </button>
                    </div>
                  </div>

                  {/* 1. 外观与材质（可锁定） */}
                  <div className="rounded-xl border border-neutral-200/80 bg-white p-3.5 space-y-1.5 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        dir="auto"
                        className="text-xs font-semibold uppercase tracking-wide text-neutral-500"
                      >
                        {t('fieldAppearance')}
                      </span>
                      <button
                        type="button"
                        aria-pressed={locks.appearance}
                        onClick={() => handleToggleLock(item.id, 'appearance')}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium transition-colors ${
                          locks.appearance
                            ? 'bg-amber-100 text-amber-900 border border-amber-300'
                            : 'text-neutral-500 hover:bg-neutral-100'
                        }`}
                      >
                        <LockIcon locked={locks.appearance} />
                        <span>{locks.appearance ? t('lockedLabel') : t('lockLabel')}</span>
                      </button>
                    </div>
                    <p dir="auto" className="text-sm text-neutral-700 leading-relaxed break-words">
                      {item.appearance}
                    </p>
                  </div>

                  {/* 2. 核心被动与主动附魔（可锁定） */}
                  <div className="rounded-xl border border-primary-100 bg-primary-50/40 p-3.5 space-y-3 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        dir="auto"
                        className="text-xs font-semibold uppercase tracking-wide text-primary-800"
                      >
                        {t('fieldEnchantments')}
                      </span>
                      <button
                        type="button"
                        aria-pressed={locks.enchantments}
                        onClick={() => handleToggleLock(item.id, 'enchantments')}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium transition-colors ${
                          locks.enchantments
                            ? 'bg-amber-100 text-amber-900 border border-amber-300'
                            : 'text-primary-700 hover:bg-primary-100/70'
                        }`}
                      >
                        <LockIcon locked={locks.enchantments} />
                        <span>{locks.enchantments ? t('lockedLabel') : t('lockLabel')}</span>
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      <div className="min-w-0">
                        <span
                          dir="auto"
                          className="inline-block text-xs font-semibold text-primary-900 mb-0.5"
                        >
                          {t('fieldPassive')}
                        </span>
                        <p dir="auto" className="text-sm text-neutral-800 leading-relaxed break-words">
                          {item.passiveEffect}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-primary-100 min-w-0">
                        <span
                          dir="auto"
                          className="inline-block text-xs font-semibold text-primary-900 mb-0.5"
                        >
                          {t('fieldActive')}
                        </span>
                        <p dir="auto" className="text-sm text-neutral-800 leading-relaxed break-words">
                          {item.activeEffect}
                        </p>
                      </div>
                    </div>

                    {/* 同调与充能限制 */}
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-primary-100">
                      <div className="rounded-lg bg-white/90 border border-primary-100 px-3 py-2 min-w-0">
                        <dt dir="auto" className="text-[11px] font-semibold uppercase text-neutral-500">
                          {t('fieldAttunement')}
                        </dt>
                        <dd dir="auto" className="mt-0.5 text-xs font-medium text-neutral-800 break-words">
                          {item.attunement}
                        </dd>
                      </div>
                      <div className="rounded-lg bg-white/90 border border-primary-100 px-3 py-2 min-w-0">
                        <dt dir="auto" className="text-[11px] font-semibold uppercase text-neutral-500">
                          {t('fieldCharges')}
                        </dt>
                        <dd dir="auto" className="mt-0.5 text-xs font-medium text-neutral-800 break-words">
                          {item.charges}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* 3. 怪癖与起源传说（两栏可分别锁定） */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 min-w-0">
                    <div className="rounded-xl border border-neutral-200/80 bg-white p-3.5 space-y-1.5 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          dir="auto"
                          className="text-xs font-semibold uppercase tracking-wide text-neutral-500"
                        >
                          {t('fieldQuirk')}
                        </span>
                        <button
                          type="button"
                          aria-pressed={locks.quirk}
                          onClick={() => handleToggleLock(item.id, 'quirk')}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium transition-colors ${
                            locks.quirk
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : 'text-neutral-500 hover:bg-neutral-100'
                          }`}
                        >
                          <LockIcon locked={locks.quirk} />
                          <span>{locks.quirk ? t('lockedLabel') : t('lockLabel')}</span>
                        </button>
                      </div>
                      <p dir="auto" className="text-sm text-neutral-700 leading-relaxed break-words">
                        {item.quirk}
                      </p>
                    </div>

                    <div className="rounded-xl border border-neutral-200/80 bg-white p-3.5 space-y-1.5 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          dir="auto"
                          className="text-xs font-semibold uppercase tracking-wide text-neutral-500"
                        >
                          {t('fieldOriginLore')}
                        </span>
                        <button
                          type="button"
                          aria-pressed={locks.originLore}
                          onClick={() => handleToggleLock(item.id, 'originLore')}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium transition-colors ${
                            locks.originLore
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : 'text-neutral-500 hover:bg-neutral-100'
                          }`}
                        >
                          <LockIcon locked={locks.originLore} />
                          <span>{locks.originLore ? t('lockedLabel') : t('lockLabel')}</span>
                        </button>
                      </div>
                      <p dir="auto" className="text-sm text-neutral-700 leading-relaxed break-words">
                        {item.originLore}
                      </p>
                    </div>
                  </div>

                  {/* 4. 可选隐藏诅咒（开启诅咒时渲染，支持独立锁定） */}
                  {item.curse && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5 space-y-1.5 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          dir="auto"
                          className="text-xs font-semibold uppercase tracking-wide text-rose-800"
                        >
                          {t('fieldCurse')}
                        </span>
                        <button
                          type="button"
                          aria-pressed={locks.curse}
                          onClick={() => handleToggleLock(item.id, 'curse')}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium transition-colors ${
                            locks.curse
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : 'text-rose-700 hover:bg-rose-100'
                          }`}
                        >
                          <LockIcon locked={locks.curse} />
                          <span>{locks.curse ? t('lockedLabel') : t('lockLabel')}</span>
                        </button>
                      </div>
                      <p dir="auto" className="text-sm text-rose-950 leading-relaxed break-words">
                        {item.curse}
                      </p>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
