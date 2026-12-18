'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, downloadText } from '@/utils/download';
import {
  buildShuffledDeck,
  HEADCANON_CATEGORIES,
  HEADCANON_TONES,
  instantiateHeadcanon,
  PRONOUN_OPTIONS,
  TOTAL_TEMPLATE_COUNT,
  type CharacterInput,
  type GeneratedHeadcanon,
  type HeadcanonCategory,
  type HeadcanonTone,
  type PronounSet,
} from '@/utils/headcanonData';
import {
  buildDossierShareUrl,
  decodeDossierShareToken,
  encodeDossierShareToken,
  headcanonShareHash,
} from './shareUtils';

const BATCH_SIZES = [1, 3, 5] as const;

const CATEGORY_BADGE_STYLES: Record<HeadcanonCategory, string> = {
  habits: 'bg-sky-50 text-sky-800 border-sky-200',
  childhood: 'bg-amber-50 text-amber-800 border-amber-200',
  weaknesses: 'bg-rose-50 text-rose-800 border-rose-200',
  bonds: 'bg-pink-50 text-pink-800 border-pink-200',
  skills: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  fantasy: 'bg-violet-50 text-violet-800 border-violet-200',
};

const TONE_BADGE_STYLES: Record<HeadcanonTone, string> = {
  light: 'bg-neutral-100 text-neutral-700 border-neutral-200',
  humorous: 'bg-orange-50 text-orange-800 border-orange-200',
  angst: 'bg-slate-100 text-slate-800 border-slate-300',
  wholesome: 'bg-teal-50 text-teal-800 border-teal-200',
};

function createInitialCharacters(defaultNameA: string, defaultNameB: string): CharacterInput[] {
  return [
    { id: 'char-1', name: defaultNameA, pronouns: 'she' },
    { id: 'char-2', name: defaultNameB, pronouns: 'they' },
  ];
}

export function HeadcanonGenerator() {
  const t = useTranslations('tools.headcanonGenerator.ui');

  const [characters, setCharacters] = useState<CharacterInput[]>(() =>
    createInitialCharacters('Lyra', 'Rowan')
  );
  const [selectedCategories, setSelectedCategories] = useState<HeadcanonCategory[]>([
    ...HEADCANON_CATEGORIES,
  ]);
  const [selectedTone, setSelectedTone] = useState<HeadcanonTone | 'all'>('all');
  const [batchSize, setBatchSize] = useState<(typeof BATCH_SIZES)[number]>(3);

  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [deckQueue, setDeckQueue] = useState<string[]>([]);
  const [deckTotal, setDeckTotal] = useState<number>(TOTAL_TEMPLATE_COUNT);
  const [drawnCards, setDrawnCards] = useState<GeneratedHeadcanon[]>([]);
  const [lockedCards, setLockedCards] = useState<GeneratedHeadcanon[]>([]);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [dossierCopied, setDossierCopied] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [shareError, setShareError] = useState(false);
  const [sharedLoadedBanner, setSharedLoadedBanner] = useState(false);

  const serialRef = useRef(1);
  const charCounterRef = useRef(3);

  const activeCharacters = useMemo(
    () =>
      characters
        .map((c) => ({ ...c, name: c.name.trim() }))
        .filter((c) => c.name.length > 0),
    [characters]
  );

  const dismissedSet = useMemo(() => new Set(dismissedIds), [dismissedIds]);
  const lockedTemplateSet = useMemo(
    () => new Set(lockedCards.map((card) => card.templateId)),
    [lockedCards]
  );

  // 初始化卡组 + 还原 URL #hc=... 隐私分享卡片
  useEffect(() => {
    const token = headcanonShareHash.read();
    if (token) {
      const decoded = decodeDossierShareToken(token);
      if (decoded) {
        setCharacters(decoded.characters);
        setLockedCards(decoded.entries);
        setDrawnCards(decoded.entries.slice(0, 3));
        setSharedLoadedBanner(true);
        headcanonShareHash.remember(token);
        const fresh = buildShuffledDeck({
          categories: HEADCANON_CATEGORIES,
          tone: 'all',
          characterCount: decoded.characters.length,
          dismissedIds: new Set(),
        });
        setDeckQueue(fresh);
        setDeckTotal(fresh.length);
        return;
      }
      headcanonShareHash.forget();
    }

    const initialCast = createInitialCharacters('Lyra', 'Rowan');
    const initialDeck = buildShuffledDeck({
      categories: HEADCANON_CATEGORIES,
      tone: 'all',
      characterCount: initialCast.length,
      dismissedIds: new Set(),
    });
    const firstBatchIds = initialDeck.slice(0, 3);
    const remaining = initialDeck.slice(3);
    const firstBatch = firstBatchIds
      .map((id) => instantiateHeadcanon(id, initialCast, serialRef.current++))
      .filter((item): item is GeneratedHeadcanon => item !== null);

    setDeckTotal(initialDeck.length);
    setDeckQueue(remaining);
    setDrawnCards(firstBatch);
  }, []);

  const rebuildDeck = useCallback(
    (
      nextCategories: readonly HeadcanonCategory[],
      nextTone: HeadcanonTone | 'all',
      nextCharCount: number,
      nextDismissed: ReadonlySet<string>
    ) => {
      const shuffled = buildShuffledDeck({
        categories: nextCategories,
        tone: nextTone,
        characterCount: Math.max(1, nextCharCount),
        dismissedIds: nextDismissed,
      });
      setDeckQueue(shuffled);
      setDeckTotal(shuffled.length);
      return shuffled;
    },
    []
  );

  const handleToggleCategory = (cat: HeadcanonCategory) => {
    setSelectedCategories((prev) => {
      const exists = prev.includes(cat);
      const next = exists
        ? prev.length > 1
          ? prev.filter((item) => item !== cat)
          : prev
        : [...prev, cat];
      if (next !== prev) {
        rebuildDeck(next, selectedTone, activeCharacters.length, dismissedSet);
      }
      return next;
    });
  };

  const handleSelectAllCategories = () => {
    const all = [...HEADCANON_CATEGORIES];
    setSelectedCategories(all);
    rebuildDeck(all, selectedTone, activeCharacters.length, dismissedSet);
  };

  const handleToneChange = (tone: HeadcanonTone | 'all') => {
    setSelectedTone(tone);
    rebuildDeck(selectedCategories, tone, activeCharacters.length, dismissedSet);
  };

  const handleCharacterNameChange = (id: string, name: string) => {
    setCharacters((prev) => {
      const next = prev.map((item) => (item.id === id ? { ...item, name } : item));
      const prevActiveCount = prev.filter((c) => c.name.trim().length > 0).length;
      const nextActiveCount = next.filter((c) => c.name.trim().length > 0).length;
      if ((prevActiveCount < 2 && nextActiveCount >= 2) || (prevActiveCount >= 2 && nextActiveCount < 2)) {
        rebuildDeck(selectedCategories, selectedTone, Math.max(1, nextActiveCount), dismissedSet);
      }
      return next;
    });
  };

  const handlePronounChange = (id: string, pronouns: PronounSet) => {
    setCharacters((prev) => prev.map((item) => (item.id === id ? { ...item, pronouns } : item)));
  };

  const handleAddCharacter = () => {
    if (characters.length >= 4) return;
    const sampleNames = ['Lyra', 'Rowan', 'Soren', 'Mina'];
    const used = new Set(characters.map((c) => c.name.trim().toLowerCase()));
    const fallbackName =
      sampleNames.find((name) => !used.has(name.toLowerCase())) ??
      `Character ${characters.length + 1}`;
    const nextChar: CharacterInput = {
      id: `char-${charCounterRef.current++}`,
      name: fallbackName,
      pronouns: PRONOUN_OPTIONS[characters.length % PRONOUN_OPTIONS.length],
    };
    const next = [...characters, nextChar];
    setCharacters(next);
    const nextActive = next.filter((c) => c.name.trim().length > 0).length;
    if (activeCharacters.length < 2 && nextActive >= 2) {
      rebuildDeck(selectedCategories, selectedTone, nextActive, dismissedSet);
    }
  };

  const handleRemoveCharacter = (id: string) => {
    if (characters.length <= 1) return;
    const next = characters.filter((c) => c.id !== id);
    setCharacters(next);
    const nextActive = next.filter((c) => c.name.trim().length > 0).length;
    if (activeCharacters.length >= 2 && nextActive < 2) {
      rebuildDeck(selectedCategories, selectedTone, Math.max(1, nextActive), dismissedSet);
    }
  };

  const handleLoadSampleCast = () => {
    const sample: CharacterInput[] = [
      { id: `char-${charCounterRef.current++}`, name: 'Aurelia', pronouns: 'she' },
      { id: `char-${charCounterRef.current++}`, name: 'Kael', pronouns: 'he' },
      { id: `char-${charCounterRef.current++}`, name: 'Vesper', pronouns: 'they' },
    ];
    setCharacters(sample);
    const fresh = rebuildDeck(selectedCategories, selectedTone, sample.length, dismissedSet);
    const ids = fresh.slice(0, batchSize);
    setDeckQueue(fresh.slice(ids.length));
    const cards = ids
      .map((id) => instantiateHeadcanon(id, sample, serialRef.current++))
      .filter((item): item is GeneratedHeadcanon => item !== null);
    setDrawnCards(cards);
  };

  const handleDraw = () => {
    if (activeCharacters.length === 0 || deckQueue.length === 0) return;
    const takeCount = Math.min(batchSize, deckQueue.length);
    const pickedIds = deckQueue.slice(0, takeCount);
    const remaining = deckQueue.slice(takeCount);

    const cards = pickedIds
      .map((id) => instantiateHeadcanon(id, activeCharacters, serialRef.current++))
      .filter((item): item is GeneratedHeadcanon => item !== null);

    setDeckQueue(remaining);
    setDrawnCards(cards);
  };

  const handleResetDeck = () => {
    const fresh = rebuildDeck(selectedCategories, selectedTone, activeCharacters.length, dismissedSet);
    if (activeCharacters.length > 0 && fresh.length > 0) {
      const takeCount = Math.min(batchSize, fresh.length);
      const picked = fresh.slice(0, takeCount);
      setDeckQueue(fresh.slice(takeCount));
      setDrawnCards(
        picked
          .map((id) => instantiateHeadcanon(id, activeCharacters, serialRef.current++))
          .filter((item): item is GeneratedHeadcanon => item !== null)
      );
    }
  };

  const handleToggleLock = (card: GeneratedHeadcanon) => {
    setLockedCards((prev) => {
      const exists = prev.some((item) => item.templateId === card.templateId);
      if (exists) {
        return prev.filter((item) => item.templateId !== card.templateId);
      }
      return [...prev, card];
    });
  };

  const handleDismissCard = (card: GeneratedHeadcanon) => {
    const nextDismissed = new Set(dismissedIds);
    nextDismissed.add(card.templateId);
    setDismissedIds(Array.from(nextDismissed));
    setDrawnCards((prev) => prev.filter((item) => item.uid !== card.uid));
    setDeckQueue((prev) => prev.filter((id) => id !== card.templateId));
    setDeckTotal((prev) => Math.max(0, prev - 1));
    setLockedCards((prev) => prev.filter((item) => item.templateId !== card.templateId));
  };

  const handleRestoreDismissed = () => {
    setDismissedIds([]);
    rebuildDeck(selectedCategories, selectedTone, activeCharacters.length, new Set());
  };

  const handleCopyCard = async (card: GeneratedHeadcanon) => {
    const ok = await copyText(card.text);
    if (ok) {
      setCopiedId(card.uid);
      window.setTimeout(() => {
        setCopiedId((cur) => (cur === card.uid ? null : cur));
      }, 1800);
    }
  };

  const exportItems = lockedCards.length > 0 ? lockedCards : drawnCards;

  const formatDossierTxt = (): string => {
    const castLine = activeCharacters
      .map((c) => `${c.name} (${t(`pronouns.${c.pronouns}`)})`)
      .join(', ');
    const header = `${t('exportHeader')}\n${t('exportCastLabel')}: ${castLine}\n${'='.repeat(40)}\n\n`;
    const body = exportItems
      .map(
        (item, idx) =>
          `${idx + 1}. [${t(`categories.${item.category}`)} | ${t(`tones.${item.tone}`)}]\n${item.text}`
      )
      .join('\n\n');
    return `${header}${body}\n`;
  };

  const formatDossierMarkdown = (): string => {
    const castLine = activeCharacters
      .map((c) => `**${c.name}** (${t(`pronouns.${c.pronouns}`)})`)
      .join(' · ');
    const lines = [
      `# ${t('exportHeader')}`,
      '',
      `> ${t('exportCastLabel')}: ${castLine}`,
      '',
      ...exportItems.map(
        (item, idx) =>
          `${idx + 1}. **[${t(`categories.${item.category}`)} · ${t(`tones.${item.tone}`)}]** ${item.text}`
      ),
      '',
    ];
    return lines.join('\n');
  };

  const handleCopyDossier = async () => {
    if (exportItems.length === 0) return;
    const ok = await copyText(formatDossierMarkdown());
    if (ok) {
      setDossierCopied(true);
      window.setTimeout(() => setDossierCopied(false), 1800);
    }
  };

  const handleExportTxt = () => {
    if (exportItems.length === 0) return;
    downloadText('character-headcanon-dossier.txt', formatDossierTxt(), 'text/plain');
  };

  const handleExportMarkdown = () => {
    if (exportItems.length === 0) return;
    downloadText('character-headcanon-dossier.md', formatDossierMarkdown(), 'text/markdown');
  };

  const handleShareCard = async () => {
    if (activeCharacters.length === 0 || exportItems.length === 0) return;
    const token = encodeDossierShareToken({
      characters: activeCharacters,
      entries: exportItems,
    });
    if (!token) {
      setShareError(true);
      window.setTimeout(() => setShareError(false), 2600);
      return;
    }
    headcanonShareHash.remember(token);
    const shareUrl = buildDossierShareUrl(token);
    const ok = await copyText(shareUrl);
    if (ok) {
      setShareCopied(true);
      setShareError(false);
      window.setTimeout(() => setShareCopied(false), 2200);
    }
  };

  const isAllCategories = selectedCategories.length === HEADCANON_CATEGORIES.length;
  const deckExhausted = deckQueue.length === 0;

  return (
    <div className="space-y-6 min-w-0">
      {sharedLoadedBanner && (
        <div className="rounded-xl border border-primary-200 bg-primary-50 px-4 py-3 flex flex-wrap items-center justify-between gap-2 min-w-0">
          <p dir="auto" className="text-sm text-primary-900 break-words">
            {t('sharedLoadedNotice')}
          </p>
          <button
            type="button"
            onClick={() => {
              setSharedLoadedBanner(false);
              headcanonShareHash.forget();
            }}
            className="text-xs font-semibold text-primary-700 hover:text-primary-900 underline"
          >
            {t('dismissNoticeButton')}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-w-0">
        {/* 左侧配置区：1–4 角色名与代词、6 分类、4 档情绪基调、发牌控制 */}
        <div className="lg:col-span-5 card p-4 sm:p-5 bg-white min-w-0 space-y-5">
          {/* 角色列表 */}
          <div className="space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                {t('castHeading')}
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleLoadSampleCast}
                  className="rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
                >
                  {t('sampleCastButton')}
                </button>
                {characters.length < 4 && (
                  <button
                    type="button"
                    onClick={handleAddCharacter}
                    className="rounded-lg border border-primary-200 bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700 hover:bg-primary-100"
                  >
                    {t('addCharacterButton')}
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-2.5">
              {characters.map((char, idx) => (
                <div
                  key={char.id}
                  className="flex flex-wrap sm:flex-nowrap items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50/70 p-2 min-w-0"
                >
                  <input
                    type="text"
                    value={char.name}
                    maxLength={40}
                    dir="auto"
                    aria-label={t('characterNameAria', { index: idx + 1 })}
                    placeholder={t('characterNamePlaceholder', { index: idx + 1 })}
                    onChange={(e) => handleCharacterNameChange(char.id, e.target.value)}
                    className="min-w-0 flex-1 rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                  />
                  <select
                    value={char.pronouns}
                    aria-label={t('pronounAria', { index: idx + 1 })}
                    onChange={(e) => handlePronounChange(char.id, e.target.value as PronounSet)}
                    className="rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-xs font-medium text-neutral-700 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                  >
                    {PRONOUN_OPTIONS.map((p) => (
                      <option key={p} value={p}>
                        {t(`pronouns.${p}`)}
                      </option>
                    ))}
                  </select>
                  {characters.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveCharacter(char.id)}
                      aria-label={t('removeCharacterAria', { index: idx + 1 })}
                      className="rounded-md border border-neutral-200 bg-white px-2 py-1.5 text-xs font-medium text-neutral-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                    >
                      &times;
                    </button>
                  )}
                </div>
              ))}
            </div>

            {activeCharacters.length === 0 && (
              <p dir="auto" className="text-xs text-rose-600">
                {t('errorNoCharacter')}
              </p>
            )}
          </div>

          {/* 6 大脑洞分类 */}
          <div className="space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="auto" className="text-sm font-semibold text-neutral-800">
                {t('categoriesHeading')}
              </span>
              <button
                type="button"
                onClick={handleSelectAllCategories}
                disabled={isAllCategories}
                className="text-xs font-medium text-primary-700 hover:text-primary-800 disabled:opacity-40"
              >
                {t('selectAllCategories')}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {HEADCANON_CATEGORIES.map((cat) => {
                const active = selectedCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleToggleCategory(cat)}
                    aria-pressed={active}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors break-words ${
                      active
                        ? 'border-primary-600 bg-primary-600 text-white'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    {t(`categories.${cat}`)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4 档情绪基调 */}
          <div className="space-y-2.5 min-w-0">
            <span dir="auto" className="block text-sm font-semibold text-neutral-800">
              {t('toneHeading')}
            </span>
            <div className="grid grid-cols-2 min-[380px]:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleToneChange('all')}
                aria-pressed={selectedTone === 'all'}
                className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors break-words ${
                  selectedTone === 'all'
                    ? 'border-primary-600 bg-primary-50 text-primary-800'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                }`}
              >
                {t('toneAll')}
              </button>
              {HEADCANON_TONES.map((tone) => (
                <button
                  key={tone}
                  type="button"
                  onClick={() => handleToneChange(tone)}
                  aria-pressed={selectedTone === tone}
                  className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors break-words ${
                    selectedTone === tone
                      ? 'border-primary-600 bg-primary-50 text-primary-800'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  {t(`tones.${tone}`)}
                </button>
              ))}
            </div>
          </div>

          {/* 每次抽卡数量与主按钮 */}
          <div className="space-y-3 pt-1 border-t border-neutral-100 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="auto" className="text-sm font-semibold text-neutral-800">
                {t('batchSizeLabel')}
              </span>
              <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5">
                {BATCH_SIZES.map((count) => (
                  <button
                    key={count}
                    type="button"
                    dir="ltr"
                    onClick={() => setBatchSize(count)}
                    className={`rounded-md px-3 py-1 text-xs font-semibold tabular-nums ${
                      batchSize === count
                        ? 'bg-white text-primary-700 shadow-sm'
                        : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={deckExhausted ? handleResetDeck : handleDraw}
                disabled={activeCharacters.length === 0}
                className="btn btn-primary flex-1 min-w-0 text-sm disabled:opacity-50"
              >
                {deckExhausted
                  ? t('resetAndDrawButton')
                  : t('drawButton', { count: Math.min(batchSize, Math.max(1, deckQueue.length)) })}
              </button>
              <button
                type="button"
                onClick={handleResetDeck}
                className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
              >
                {t('resetDeckButton')}
              </button>
            </div>

            {/* 剩余卡数与已剔除计数 */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-neutral-50 px-3 py-2 text-xs text-neutral-600">
              <span dir="auto" className="break-words">
                {t('deckStatus', { remaining: deckQueue.length, total: deckTotal })}
              </span>
              {dismissedIds.length > 0 && (
                <button
                  type="button"
                  onClick={handleRestoreDismissed}
                  className="font-semibold text-primary-700 hover:text-primary-900 underline"
                >
                  {t('restoreDismissedButton', { count: dismissedIds.length })}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 右侧：无重复抽卡结果区 */}
        <div className="lg:col-span-7 flex flex-col gap-5 min-w-0">
          <div className="card p-4 sm:p-5 bg-white min-w-0 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                {t('resultsHeading')}
              </h2>
              <span
                dir="ltr"
                className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-semibold text-neutral-700 tabular-nums"
              >
                {deckQueue.length} / {deckTotal}
              </span>
            </div>

            {deckExhausted && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 flex flex-wrap items-center justify-between gap-3">
                <p dir="auto" className="text-sm text-amber-900 break-words">
                  {t('deckExhaustedNotice')}
                </p>
                <button
                  type="button"
                  onClick={handleResetDeck}
                  className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
                >
                  {t('resetDeckButton')}
                </button>
              </div>
            )}

            <div aria-live="polite" className="space-y-3 min-w-0">
              {drawnCards.length === 0 ? (
                <p
                  dir="auto"
                  className="rounded-xl border border-dashed border-neutral-200 p-6 text-center text-sm text-neutral-500"
                >
                  {t('emptyDrawnState')}
                </p>
              ) : (
                drawnCards.map((card) => {
                  const isLocked = lockedTemplateSet.has(card.templateId);
                  return (
                    <article
                      key={card.uid}
                      className={`rounded-xl border p-4 transition-colors min-w-0 space-y-3 ${
                        isLocked
                          ? 'border-primary-300 bg-primary-50/40'
                          : 'border-neutral-200 bg-neutral-50/50'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${CATEGORY_BADGE_STYLES[card.category]}`}
                        >
                          {t(`categories.${card.category}`)}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${TONE_BADGE_STYLES[card.tone]}`}
                        >
                          {t(`tones.${card.tone}`)}
                        </span>
                        <span
                          dir="auto"
                          className="rounded-full bg-white border border-neutral-200 px-2.5 py-0.5 text-xs text-neutral-600 break-words"
                        >
                          {card.castNames.join(' + ')}
                        </span>
                      </div>

                      <p
                        dir="auto"
                        className="text-sm sm:text-base leading-relaxed text-neutral-900 break-words"
                      >
                        {card.text}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleToggleLock(card)}
                          aria-pressed={isLocked}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                            isLocked
                              ? 'border-primary-600 bg-primary-600 text-white hover:bg-primary-700'
                              : 'border-primary-200 bg-white text-primary-700 hover:bg-primary-50'
                          }`}
                        >
                          {isLocked ? t('lockedButton') : t('lockButton')}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDismissCard(card)}
                          className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                        >
                          {t('dismissCardButton')}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyCard(card)}
                          className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
                        >
                          {copiedId === card.uid ? t('copied') : t('copyButton')}
                        </button>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </div>

          {/* 角色档案锁卡模式：汇编为统一设定卡 + 隐私 Hash 分享 + TXT/Markdown 导出 */}
          <div className="card p-4 sm:p-5 bg-white min-w-0 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                  {t('dossierHeading')}
                </h2>
                <p dir="auto" className="text-xs text-neutral-500 break-words">
                  {t('dossierSubheading', { count: lockedCards.length })}
                </p>
              </div>
              {lockedCards.length > 0 && (
                <button
                  type="button"
                  onClick={() => setLockedCards([])}
                  className="text-xs font-medium text-rose-600 hover:text-rose-800 underline"
                >
                  {t('clearDossierButton')}
                </button>
              )}
            </div>

            {lockedCards.length === 0 ? (
              <p
                dir="auto"
                className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50/50 p-4 text-xs sm:text-sm text-neutral-500 break-words"
              >
                {t('emptyDossierHint')}
              </p>
            ) : (
              <div className="rounded-xl border border-primary-100 bg-primary-50/30 p-3.5 sm:p-4 space-y-3 min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-primary-100">
                  {activeCharacters.map((c) => (
                    <span
                      key={c.id}
                      dir="auto"
                      className="rounded-md bg-white border border-primary-200 px-2 py-0.5 text-xs font-semibold text-primary-900 break-words"
                    >
                      {c.name} ({t(`pronouns.${c.pronouns}`)})
                    </span>
                  ))}
                </div>
                <ol className="space-y-2.5 min-w-0">
                  {lockedCards.map((item, idx) => (
                    <li
                      key={item.uid}
                      className="flex items-start justify-between gap-2 rounded-lg bg-white border border-neutral-200/80 p-2.5 min-w-0"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            dir="ltr"
                            className="text-xs font-bold text-primary-700 tabular-nums"
                          >
                            #{idx + 1}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${CATEGORY_BADGE_STYLES[item.category]}`}
                          >
                            {t(`categories.${item.category}`)}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${TONE_BADGE_STYLES[item.tone]}`}
                          >
                            {t(`tones.${item.tone}`)}
                          </span>
                        </div>
                        <p dir="auto" className="text-sm text-neutral-800 break-words">
                          {item.text}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleLock(item)}
                        aria-label={t('removeFromDossierAria')}
                        className="shrink-0 rounded-md px-2 py-1 text-xs font-medium text-neutral-400 hover:bg-rose-50 hover:text-rose-700"
                      >
                        &times;
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* 导出与隐私分享操作栏 */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleShareCard}
                disabled={exportItems.length === 0 || activeCharacters.length === 0}
                className="rounded-lg border border-primary-300 bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-800 hover:bg-primary-100 disabled:opacity-40"
              >
                {shareCopied ? t('shareCopied') : t('shareCardButton')}
              </button>
              <button
                type="button"
                onClick={handleCopyDossier}
                disabled={exportItems.length === 0}
                className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 disabled:opacity-40"
              >
                {dossierCopied ? t('copied') : t('copyDossierButton')}
              </button>
              <button
                type="button"
                onClick={handleExportTxt}
                disabled={exportItems.length === 0}
                className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 disabled:opacity-40"
              >
                {t('exportTxtButton')}
              </button>
              <button
                type="button"
                onClick={handleExportMarkdown}
                disabled={exportItems.length === 0}
                className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 disabled:opacity-40"
              >
                {t('exportMdButton')}
              </button>
            </div>
            {shareError && (
              <p dir="auto" className="text-xs text-rose-600">
                {t('shareTooLargeError')}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
