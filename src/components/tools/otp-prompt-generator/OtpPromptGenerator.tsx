'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, csvCell, downloadText } from '@/utils/download';
import {
  OTP_DYNAMICS,
  OTP_HASH_PREFIX,
  OTP_PROMPT_MAP,
  OTP_TONES,
  PRONOUN_PRESETS,
  createShuffledDeck,
  decodeOtpSharePayload,
  drawCardsFromDeck,
  drawThreeActChain,
  encodeOtpSharePayload,
  filterOtpPrompts,
  otpPromptShareHash,
  renderOtpPrompt,
  type CharacterProfile,
  type DrawnOtpCard,
  type FavoriteOtpItem,
  type GenerationMode,
  type OtpActStage,
  type OtpDynamicId,
  type OtpToneId,
  type PronounPresetId,
  type PronounSet,
} from '@/utils/otpPrompts';

const FAVORITES_STORAGE_KEY = 'otpPromptGenerator.favorites.v1';
const DRAFT_STORAGE_KEY = 'otpPromptGenerator.draft.v1';

const BATCH_COUNTS = [1, 3, 5] as const;

const DYNAMIC_BADGE_STYLES: Record<OtpDynamicId, string> = {
  enemiesToLovers: 'bg-rose-50 text-rose-700 border-rose-200',
  childhoodFriends: 'bg-amber-50 text-amber-800 border-amber-200',
  reluctantAllies: 'bg-slate-100 text-slate-700 border-slate-200',
  sharedQuest: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  oppositesAttract: 'bg-violet-50 text-violet-700 border-violet-200',
  fakeDating: 'bg-pink-50 text-pink-700 border-pink-200',
};

const TONE_BADGE_STYLES: Record<OtpToneId, string> = {
  fluffy: 'bg-orange-50 text-orange-700 border-orange-200',
  comedy: 'bg-yellow-50 text-yellow-800 border-yellow-200',
  mystery: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  comfort: 'bg-teal-50 text-teal-700 border-teal-200',
  angst: 'bg-sky-50 text-sky-800 border-sky-200',
};

function makeDefaultProfile(name: string, preset: Exclude<PronounPresetId, 'custom'>): CharacterProfile {
  return {
    name,
    preset,
    pronouns: { ...PRONOUN_PRESETS[preset] },
  };
}

function readStoredFavorites(): FavoriteOtpItem[] {
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is FavoriteOtpItem =>
        Boolean(item && typeof item.id === 'string' && typeof item.text === 'string'),
    );
  } catch {
    return [];
  }
}

function saveStoredFavorites(items: FavoriteOtpItem[]): void {
  try {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(items.slice(0, 60)));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function readStoredDraft(): { a?: CharacterProfile; b?: CharacterProfile } | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { a?: CharacterProfile; b?: CharacterProfile };
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function saveStoredDraft(a: CharacterProfile, b: CharacterProfile): void {
  try {
    window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify({ a, b }));
  } catch {
    // Ignore storage errors
  }
}

export function OtpPromptGenerator() {
  const t = useTranslations('tools.otpPromptGenerator.ui');

  const [charA, setCharA] = useState<CharacterProfile>(() => makeDefaultProfile('Alex', 'they'));
  const [charB, setCharB] = useState<CharacterProfile>(() => makeDefaultProfile('Jordan', 'she'));
  const [selectedDynamics, setSelectedDynamics] = useState<OtpDynamicId[]>([...OTP_DYNAMICS]);
  const [selectedTones, setSelectedTones] = useState<OtpToneId[]>([...OTP_TONES]);
  const [mode, setMode] = useState<GenerationMode>('cards');
  const [batchCount, setBatchCount] = useState<number>(1);
  const [randomSwap, setRandomSwap] = useState<boolean>(false);

  const [deck, setDeck] = useState<string[]>([]);
  const [drawnCards, setDrawnCards] = useState<DrawnOtpCard[]>([]);
  const [favorites, setFavorites] = useState<FavoriteOtpItem[]>([]);
  const [showFavorites, setShowFavorites] = useState<boolean>(false);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [hydrated, setHydrated] = useState<boolean>(false);

  const filteredPool = useMemo(
    () => filterOtpPrompts(selectedDynamics, selectedTones),
    [selectedDynamics, selectedTones],
  );

  const poolIdSet = useMemo(() => new Set(filteredPool.map((p) => p.id)), [filteredPool]);

  const unseenCount = useMemo(
    () => deck.filter((id) => poolIdSet.has(id)).length,
    [deck, poolIdSet],
  );

  const renderedCards = useMemo(() => {
    const fallbackA = t('defaultNameA');
    const fallbackB = t('defaultNameB');
    return drawnCards
      .map((card) => {
        const tpl = OTP_PROMPT_MAP.get(card.promptId);
        if (!tpl) return null;
        const text = renderOtpPrompt(tpl.template, charA, charB, card.swapped, fallbackA, fallbackB);
        return { ...card, text };
      })
      .filter((item): item is DrawnOtpCard & { text: string } => Boolean(item));
  }, [drawnCards, charA, charB, t]);

  useEffect(() => {
    setFavorites(readStoredFavorites());

    const token = otpPromptShareHash.read();
    if (token) {
      const payload = decodeOtpSharePayload(token);
      if (payload) {
        setCharA(payload.a);
        setCharB(payload.b);
        setSelectedDynamics(payload.dynamics);
        setSelectedTones(payload.tones);
        setMode(payload.mode);
        setDrawnCards(payload.cards);
        const restoredPool = filterOtpPrompts(payload.dynamics, payload.tones);
        const usedIds = new Set(payload.cards.map((c) => c.promptId));
        setDeck(createShuffledDeck(restoredPool.filter((p) => !usedIds.has(p.id))));
        otpPromptShareHash.remember(token);
        setHydrated(true);
        return;
      }
    }

    const draft = readStoredDraft();
    if (draft?.a && draft?.b) {
      setCharA(draft.a);
      setCharB(draft.b);
    }

    const initialPool = filterOtpPrompts(OTP_DYNAMICS, OTP_TONES);
    const { cards, nextDeck } = drawCardsFromDeck(initialPool, createShuffledDeck(initialPool), 1, false);
    setDrawnCards(cards);
    setDeck(nextDeck);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveStoredDraft(charA, charB);
  }, [charA, charB, hydrated]);

  const triggerCopied = (key: string) => {
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 2000);
  };

  const updateCharacterPreset = (
    setter: React.Dispatch<React.SetStateAction<CharacterProfile>>,
    preset: PronounPresetId,
  ) => {
    setter((prev) => ({
      ...prev,
      preset,
      pronouns: preset === 'custom' ? { ...prev.pronouns } : { ...PRONOUN_PRESETS[preset] },
    }));
  };

  const updateCustomPronoun = (
    setter: React.Dispatch<React.SetStateAction<CharacterProfile>>,
    field: keyof PronounSet,
    value: string | boolean,
  ) => {
    setter((prev) => ({
      ...prev,
      preset: 'custom',
      pronouns: {
        ...prev.pronouns,
        [field]: value,
      },
    }));
  };

  const handleSwapCharacters = () => {
    setCharA(charB);
    setCharB(charA);
    setStatusMessage(t('swappedNotice'));
  };

  const toggleDynamic = (id: OtpDynamicId) => {
    setSelectedDynamics((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const toggleTone = (id: OtpToneId) => {
    setSelectedTones((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const handleGenerate = () => {
    if (filteredPool.length === 0) return;
    otpPromptShareHash.forget();
    setStatusMessage('');

    if (mode === 'threeAct') {
      const { cards, nextDeck } = drawThreeActChain(filteredPool, deck, randomSwap);
      setDrawnCards(cards);
      setDeck(nextDeck);
    } else {
      const { cards, nextDeck } = drawCardsFromDeck(filteredPool, deck, batchCount, randomSwap);
      setDrawnCards(cards);
      setDeck(nextDeck);
    }
  };

  const handleResetDeck = () => {
    setDeck(createShuffledDeck(filteredPool));
    setStatusMessage(t('deckResetNotice'));
  };

  const handleFlipSingleCard = (index: number) => {
    setDrawnCards((prev) =>
      prev.map((card, i) => (i === index ? { ...card, swapped: !card.swapped } : card)),
    );
  };

  const getDynamicLabel = (id: OtpDynamicId): string => t(`dynamics.${id}`);
  const getToneLabel = (id: OtpToneId): string => t(`tones.${id}`);
  const getStageLabel = (stage: OtpActStage): string => t(`stages.${stage}`);

  const buildPlainText = (items: ReadonlyArray<{ dynamic: OtpDynamicId; tone: OtpToneId; stage: OtpActStage; text: string }>, isThreeAct: boolean): string => {
    return items
      .map((item, idx) => {
        const prefix = isThreeAct ? `[${getStageLabel(item.stage)}] ` : `${idx + 1}. `;
        return `${prefix}${item.text} (${getDynamicLabel(item.dynamic)} · ${getToneLabel(item.tone)})`;
      })
      .join('\n\n');
  };

  const buildMarkdown = (items: ReadonlyArray<{ dynamic: OtpDynamicId; tone: OtpToneId; stage: OtpActStage; text: string }>, isThreeAct: boolean): string => {
    const nameA = charA.name.trim() || t('defaultNameA');
    const nameB = charB.name.trim() || t('defaultNameB');
    const header = isThreeAct
      ? `### ${t('modeThreeAct')} — ${nameA} × ${nameB}`
      : `### ${t('resultsTitle')} — ${nameA} × ${nameB}`;
    const lines = items.map((item, idx) => {
      const label = isThreeAct
        ? `**${getStageLabel(item.stage)}**`
        : `**#${idx + 1}**`;
      return `- ${label} _(${getDynamicLabel(item.dynamic)} / ${getToneLabel(item.tone)})_: ${item.text}`;
    });
    return `${header}\n\n${lines.join('\n')}`;
  };

  const buildCsv = (items: ReadonlyArray<{ dynamic: OtpDynamicId; tone: OtpToneId; stage: OtpActStage; text: string }>): string => {
    const header = [
      csvCell(t('csvIndex')),
      csvCell(t('csvStage')),
      csvCell(t('csvDynamic')),
      csvCell(t('csvTone')),
      csvCell(t('csvPrompt')),
    ].join(',');
    const rows = items.map((item, idx) =>
      [
        csvCell(String(idx + 1)),
        csvCell(getStageLabel(item.stage)),
        csvCell(getDynamicLabel(item.dynamic)),
        csvCell(getToneLabel(item.tone)),
        csvCell(item.text),
      ].join(','),
    );
    return [header, ...rows].join('\n');
  };

  const handleCopyPlain = async () => {
    if (renderedCards.length === 0) return;
    if (await copyText(buildPlainText(renderedCards, mode === 'threeAct'))) {
      triggerCopied('plain');
    }
  };

  const handleCopyMarkdown = async () => {
    if (renderedCards.length === 0) return;
    if (await copyText(buildMarkdown(renderedCards, mode === 'threeAct'))) {
      triggerCopied('markdown');
    }
  };

  const handleExportTxt = () => {
    if (renderedCards.length === 0) return;
    downloadText('otp_prompts.txt', buildPlainText(renderedCards, mode === 'threeAct'));
  };

  const handleExportCsv = () => {
    if (renderedCards.length === 0) return;
    downloadText('otp_prompts.csv', buildCsv(renderedCards), 'text/csv');
  };

  const handleShareLink = async () => {
    if (drawnCards.length === 0) return;
    const token = encodeOtpSharePayload({
      v: 1,
      a: charA,
      b: charB,
      dynamics: selectedDynamics,
      tones: selectedTones,
      mode,
      cards: drawnCards,
    });
    otpPromptShareHash.remember(token);
    const shareUrl = `${window.location.origin}${window.location.pathname}${window.location.search}${OTP_HASH_PREFIX}${token}`;
    if (await copyText(shareUrl)) {
      triggerCopied('share');
      setStatusMessage(t('shareCopiedNotice'));
    }
  };

  const isCardFavorited = (card: DrawnOtpCard & { text: string }): boolean =>
    favorites.some((fav) => fav.promptId === card.promptId && fav.text === card.text);

  const handleToggleFavorite = (card: DrawnOtpCard & { text: string }) => {
    const exists = favorites.find((fav) => fav.promptId === card.promptId && fav.text === card.text);
    let next: FavoriteOtpItem[];
    if (exists) {
      next = favorites.filter((fav) => fav.id !== exists.id);
    } else {
      const nameA = charA.name.trim() || t('defaultNameA');
      const nameB = charB.name.trim() || t('defaultNameB');
      const newFav: FavoriteOtpItem = {
        id: `${card.promptId}-${Date.now()}`,
        promptId: card.promptId,
        dynamic: card.dynamic,
        tone: card.tone,
        stage: card.stage,
        swapped: card.swapped,
        text: card.text,
        charAName: nameA,
        charBName: nameB,
        savedAt: Date.now(),
      };
      next = [newFav, ...favorites].slice(0, 60);
    }
    setFavorites(next);
    saveStoredFavorites(next);
  };

  const handleRemoveFavorite = (id: string) => {
    const next = favorites.filter((fav) => fav.id !== id);
    setFavorites(next);
    saveStoredFavorites(next);
  };

  const handleClearFavorites = () => {
    setFavorites([]);
    saveStoredFavorites([]);
  };

  const renderPronounEditor = (
    slotLabel: string,
    profile: CharacterProfile,
    setter: React.Dispatch<React.SetStateAction<CharacterProfile>>,
    placeholder: string,
    idPrefix: string,
  ) => (
    <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 space-y-3 min-w-0">
      <div className="space-y-1.5 min-w-0">
        <label
          htmlFor={`${idPrefix}-name`}
          dir="auto"
          className="block text-xs font-semibold uppercase tracking-wide text-neutral-600"
        >
          {slotLabel}
        </label>
        <input
          id={`${idPrefix}-name`}
          type="text"
          dir="auto"
          maxLength={40}
          value={profile.name}
          onChange={(e) => setter((prev) => ({ ...prev, name: e.target.value }))}
          placeholder={placeholder}
          className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
        />
      </div>

      <div className="space-y-1.5 min-w-0">
        <span dir="auto" className="block text-xs font-medium text-neutral-600">
          {t('pronounsLabel')}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {(['they', 'she', 'he', 'custom'] as const).map((presetKey) => {
            const active = profile.preset === presetKey;
            return (
              <button
                key={presetKey}
                type="button"
                onClick={() => updateCharacterPreset(setter, presetKey)}
                aria-pressed={active}
                dir={presetKey === 'custom' ? 'auto' : 'ltr'}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border-primary-600 bg-primary-600 text-white'
                    : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                {t(`pronounPresets.${presetKey}`)}
              </button>
            );
          })}
        </div>
      </div>

      {profile.preset === 'custom' && (
        <div className="pt-2 border-t border-neutral-200 space-y-2.5 min-w-0">
          <div className="grid grid-cols-2 gap-2 min-w-0">
            <div className="min-w-0">
              <label htmlFor={`${idPrefix}-sub`} dir="auto" className="block text-[11px] text-neutral-600 mb-0.5">
                {t('customSubject')}
              </label>
              <input
                id={`${idPrefix}-sub`}
                type="text"
                dir="ltr"
                maxLength={16}
                value={profile.pronouns.subject}
                onChange={(e) => updateCustomPronoun(setter, 'subject', e.target.value)}
                placeholder="xe"
                className="w-full rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs text-neutral-900"
              />
            </div>
            <div className="min-w-0">
              <label htmlFor={`${idPrefix}-obj`} dir="auto" className="block text-[11px] text-neutral-600 mb-0.5">
                {t('customObject')}
              </label>
              <input
                id={`${idPrefix}-obj`}
                type="text"
                dir="ltr"
                maxLength={16}
                value={profile.pronouns.object}
                onChange={(e) => updateCustomPronoun(setter, 'object', e.target.value)}
                placeholder="xem"
                className="w-full rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs text-neutral-900"
              />
            </div>
            <div className="min-w-0">
              <label htmlFor={`${idPrefix}-pos`} dir="auto" className="block text-[11px] text-neutral-600 mb-0.5">
                {t('customPossessive')}
              </label>
              <input
                id={`${idPrefix}-pos`}
                type="text"
                dir="ltr"
                maxLength={16}
                value={profile.pronouns.possessive}
                onChange={(e) => updateCustomPronoun(setter, 'possessive', e.target.value)}
                placeholder="xyr"
                className="w-full rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs text-neutral-900"
              />
            </div>
            <div className="min-w-0">
              <label htmlFor={`${idPrefix}-ref`} dir="auto" className="block text-[11px] text-neutral-600 mb-0.5">
                {t('customReflexive')}
              </label>
              <input
                id={`${idPrefix}-ref`}
                type="text"
                dir="ltr"
                maxLength={20}
                value={profile.pronouns.reflexive}
                onChange={(e) => updateCustomPronoun(setter, 'reflexive', e.target.value)}
                placeholder="xemself"
                className="w-full rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs text-neutral-900"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs text-neutral-700 cursor-pointer">
            <input
              type="checkbox"
              checked={profile.pronouns.pluralVerb}
              onChange={(e) => updateCustomPronoun(setter, 'pluralVerb', e.target.checked)}
              className="rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
            />
            <span dir="auto">{t('customPluralVerb')}</span>
          </label>
        </div>
      )}
    </div>
  );

  const activeNameA = charA.name.trim() || t('defaultNameA');
  const activeNameB = charB.name.trim() || t('defaultNameB');

  return (
    <div className="space-y-6 min-w-0">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-w-0">
        {/* Left Controls Panel */}
        <div className="lg:col-span-5 card p-4 sm:p-5 bg-white space-y-5 min-w-0">
          {/* Pair Inputs + Swap */}
          <div className="space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <h2 dir="auto" className="text-base font-bold text-neutral-900">
                {t('charactersHeading')}
              </h2>
              <button
                type="button"
                onClick={handleSwapCharacters}
                className="inline-flex items-center gap-1.5 rounded-lg border border-primary-200 bg-primary-50 px-2.5 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-100 transition-colors"
              >
                <span aria-hidden="true">⇄</span>
                <span dir="auto">{t('swapButton')}</span>
              </button>
            </div>

            <div className="space-y-3 min-w-0">
              {renderPronounEditor(t('personALabel'), charA, setCharA, t('defaultNameA'), 'otp-char-a')}
              {renderPronounEditor(t('personBLabel'), charB, setCharB, t('defaultNameB'), 'otp-char-b')}
            </div>

            <label className="flex items-start gap-2 text-xs text-neutral-700 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={randomSwap}
                onChange={(e) => setRandomSwap(e.target.checked)}
                className="mt-0.5 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
              />
              <span dir="auto">{t('randomSwapLabel')}</span>
            </label>
          </div>

          {/* Dynamics Filter */}
          <div className="space-y-2 min-w-0 pt-3 border-t border-neutral-100">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
                {t('dynamicsLabel')}
              </span>
              <button
                type="button"
                onClick={() => setSelectedDynamics([...OTP_DYNAMICS])}
                className="text-xs font-medium text-primary-600 hover:text-primary-700"
              >
                {t('selectAll')}
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {OTP_DYNAMICS.map((id) => {
                const active = selectedDynamics.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleDynamic(id)}
                    aria-pressed={active}
                    dir="auto"
                    className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'border-primary-600 bg-primary-600 text-white'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    {getDynamicLabel(id)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tones Filter */}
          <div className="space-y-2 min-w-0 pt-3 border-t border-neutral-100">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
                {t('tonesLabel')}
              </span>
              <button
                type="button"
                onClick={() => setSelectedTones([...OTP_TONES])}
                className="text-xs font-medium text-primary-600 hover:text-primary-700"
              >
                {t('selectAll')}
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {OTP_TONES.map((id) => {
                const active = selectedTones.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleTone(id)}
                    aria-pressed={active}
                    dir="auto"
                    className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'border-primary-600 bg-primary-600 text-white'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    {getToneLabel(id)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mode & Count */}
          <div className="space-y-3 min-w-0 pt-3 border-t border-neutral-100">
            <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-600">
              {t('modeLabel')}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode('cards')}
                aria-pressed={mode === 'cards'}
                dir="auto"
                className={`rounded-lg border px-3 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                  mode === 'cards'
                    ? 'border-primary-600 bg-primary-50 text-primary-700'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                }`}
              >
                {t('modeCards')}
              </button>
              <button
                type="button"
                onClick={() => setMode('threeAct')}
                aria-pressed={mode === 'threeAct'}
                dir="auto"
                className={`rounded-lg border px-3 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                  mode === 'threeAct'
                    ? 'border-primary-600 bg-primary-50 text-primary-700'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                }`}
              >
                {t('modeThreeAct')}
              </button>
            </div>

            {mode === 'cards' ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span dir="auto" className="text-xs text-neutral-600">
                  {t('batchCountLabel')}
                </span>
                <div className="flex gap-1.5">
                  {BATCH_COUNTS.map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setBatchCount(count)}
                      aria-pressed={batchCount === count}
                      dir="ltr"
                      className={`rounded-lg border px-3 py-1 text-xs font-semibold tabular-nums transition-colors ${
                        batchCount === count
                          ? 'border-primary-600 bg-primary-600 text-white'
                          : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50'
                      }`}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p dir="auto" className="text-xs text-neutral-600">
                {t('threeActHint')}
              </p>
            )}
          </div>

          {/* Primary CTA & Pool Meter */}
          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={handleGenerate}
              className="btn btn-primary w-full py-3 text-sm sm:text-base font-semibold"
            >
              {mode === 'threeAct'
                ? t('generateThreeActButton')
                : batchCount === 1
                  ? t('generateOneButton')
                  : t('generateManyButton', { count: batchCount })}
            </button>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500">
              <span dir="auto">
                {t('poolStatus', { matching: filteredPool.length, remaining: unseenCount })}
              </span>
              <button
                type="button"
                onClick={handleResetDeck}
                className="font-medium text-neutral-600 hover:text-primary-700 underline underline-offset-2"
              >
                {t('resetDeckButton')}
              </button>
            </div>
          </div>
        </div>

        {/* Right Results Panel */}
        <div className="lg:col-span-7 flex flex-col gap-4 min-w-0">
          <div className="card p-4 sm:p-6 bg-white space-y-4 min-w-0" aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-neutral-100 min-w-0">
              <div className="min-w-0">
                <h2 dir="auto" className="text-lg font-bold text-neutral-900 break-words">
                  {mode === 'threeAct' ? t('threeActResultsTitle') : t('resultsTitle')}
                </h2>
                <p dir="auto" className="text-xs text-neutral-500 mt-0.5 break-words">
                  {t('activePairLabel', { a: activeNameA, b: activeNameB })}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowFavorites((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 transition-colors"
              >
                <span aria-hidden="true">★</span>
                <span dir="auto">{t('favoritesToggle', { count: favorites.length })}</span>
              </button>
            </div>

            {statusMessage && (
              <p
                dir="auto"
                className="rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-2 text-xs font-medium text-primary-800"
              >
                {statusMessage}
              </p>
            )}

            {renderedCards.length === 0 ? (
              <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50/60 p-6 text-center">
                <p dir="auto" className="text-sm text-neutral-600">
                  {t('emptyState')}
                </p>
              </div>
            ) : (
              <div className="space-y-3.5 min-w-0">
                {renderedCards.map((card, index) => {
                  const fav = isCardFavorited(card);
                  const cardCopyKey = `card-${index}`;
                  const leadPair = card.swapped
                    ? `${activeNameB} → ${activeNameA}`
                    : `${activeNameA} → ${activeNameB}`;
                  return (
                    <article
                      key={`${card.promptId}-${index}`}
                      className="rounded-xl border border-neutral-200 bg-neutral-50/50 p-4 space-y-3 min-w-0"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                          {mode === 'threeAct' && (
                            <span
                              dir="auto"
                              className="inline-flex items-center rounded-md bg-primary-600 px-2 py-0.5 text-xs font-bold text-white"
                            >
                              {getStageLabel(card.stage)}
                            </span>
                          )}
                          <span
                            dir="auto"
                            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${DYNAMIC_BADGE_STYLES[card.dynamic]}`}
                          >
                            {getDynamicLabel(card.dynamic)}
                          </span>
                          <span
                            dir="auto"
                            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${TONE_BADGE_STYLES[card.tone]}`}
                          >
                            {getToneLabel(card.tone)}
                          </span>
                        </div>
                        <span
                          dir="auto"
                          className="text-[11px] font-medium text-neutral-500 break-words"
                        >
                          {leadPair}
                        </span>
                      </div>

                      <p
                        dir="auto"
                        className="text-base sm:text-[17px] leading-relaxed font-medium text-neutral-900 break-words"
                      >
                        {card.text}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleToggleFavorite(card)}
                          aria-pressed={fav}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                            fav
                              ? 'border-amber-300 bg-amber-50 text-amber-800'
                              : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                          }`}
                        >
                          <span aria-hidden="true">{fav ? '★' : '☆'}</span>
                          <span dir="auto">{fav ? t('savedFavorite') : t('saveFavorite')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleFlipSingleCard(index)}
                          className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
                        >
                          <span aria-hidden="true">⇄</span>
                          <span dir="auto">{t('flipRoleButton')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (await copyText(card.text)) {
                              triggerCopied(cardCopyKey);
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
                        >
                          <span dir="auto">{copiedKey === cardCopyKey ? t('copied') : t('copySingle')}</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Action Toolbar */}
            {renderedCards.length > 0 && (
              <div className="pt-3 border-t border-neutral-100 flex flex-wrap gap-2 min-w-0">
                <button
                  type="button"
                  onClick={handleCopyPlain}
                  className="btn btn-secondary text-xs sm:text-sm py-2 px-3"
                >
                  {copiedKey === 'plain' ? t('copied') : t('copyPlain')}
                </button>
                <button
                  type="button"
                  onClick={handleCopyMarkdown}
                  className="btn btn-secondary text-xs sm:text-sm py-2 px-3"
                >
                  {copiedKey === 'markdown' ? t('copied') : t('copyMarkdown')}
                </button>
                <button
                  type="button"
                  onClick={handleExportTxt}
                  className="btn btn-secondary text-xs sm:text-sm py-2 px-3"
                >
                  {t('exportTxt')}
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="btn btn-secondary text-xs sm:text-sm py-2 px-3"
                >
                  {t('exportCsv')}
                </button>
                <button
                  type="button"
                  onClick={handleShareLink}
                  className="btn btn-secondary text-xs sm:text-sm py-2 px-3"
                >
                  {copiedKey === 'share' ? t('copied') : t('shareLink')}
                </button>
              </div>
            )}
          </div>

          {/* Local Favorites Panel */}
          {showFavorites && (
            <div className="card p-4 sm:p-5 bg-white space-y-3 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-neutral-100">
                <h2 dir="auto" className="text-base font-bold text-neutral-900">
                  {t('favoritesHeading', { count: favorites.length })}
                </h2>
                {favorites.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        if (await copyText(buildMarkdown(favorites, false))) {
                          triggerCopied('fav-md');
                        }
                      }}
                      className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
                    >
                      {copiedKey === 'fav-md' ? t('copied') : t('copyFavoritesMarkdown')}
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadText('otp_favorites.csv', buildCsv(favorites), 'text/csv')}
                      className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
                    >
                      {t('exportCsv')}
                    </button>
                    <button
                      type="button"
                      onClick={handleClearFavorites}
                      className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                    >
                      {t('clearFavorites')}
                    </button>
                  </div>
                )}
              </div>

              {favorites.length === 0 ? (
                <p dir="auto" className="text-sm text-neutral-500">
                  {t('favoritesEmpty')}
                </p>
              ) : (
                <ul className="space-y-2.5 min-w-0">
                  {favorites.map((fav) => (
                    <li
                      key={fav.id}
                      className="rounded-lg border border-neutral-200 bg-neutral-50/60 p-3 space-y-2 min-w-0"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            dir="auto"
                            className={`rounded border px-1.5 py-0.5 text-[11px] font-medium ${DYNAMIC_BADGE_STYLES[fav.dynamic]}`}
                          >
                            {getDynamicLabel(fav.dynamic)}
                          </span>
                          <span
                            dir="auto"
                            className={`rounded border px-1.5 py-0.5 text-[11px] font-medium ${TONE_BADGE_STYLES[fav.tone]}`}
                          >
                            {getToneLabel(fav.tone)}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveFavorite(fav.id)}
                          className="text-xs font-medium text-neutral-500 hover:text-rose-600"
                        >
                          {t('removeFavorite')}
                        </button>
                      </div>
                      <p dir="auto" className="text-sm text-neutral-800 leading-relaxed break-words">
                        {fav.text}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
