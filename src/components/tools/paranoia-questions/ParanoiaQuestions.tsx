'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, csvCell, downloadText } from '@/utils/download';
import { shuffle } from '@/utils/random';
import {
  PARANOIA_TIERS,
  REVEAL_CHANCES,
  buildParanoiaPool,
  buildParanoiaShareUrl,
  buildShuffledQueue,
  decodeParanoiaShareToken,
  drawNextFromQueue,
  encodeParanoiaShareToken,
  flipRevealCoin,
  nextClockwiseTurn,
  paranoiaShareHash,
  parseCustomInputLines,
  parsePlayerInputLines,
  randomTurnPair,
  type LocalizedQuestionBank,
  type ParanoiaCard,
  type ParanoiaDeckFilter,
  type ParanoiaTier,
  type RevealChance,
} from '@/utils/paranoiaQuestions';
import { OptionToggle } from '../shared/OptionToggle';
import { useFullscreen } from '../spin-the-wheel/useFullscreen';

type RoundPhase = 'peek' | 'whisper' | 'flipped';

interface RoundRecord {
  id: number;
  asker: string;
  responder: string;
  namedAnswer: string;
  revealed: boolean;
  revealChance: RevealChance;
  questionText: string;
  tier: ParanoiaTier | 'custom';
}

const CUSTOM_STORAGE_KEY = 'paranoiaQuestions.customBank';
const PLAYERS_STORAGE_KEY = 'paranoiaQuestions.players';
const COIN_ANIMATION_MS = 520;

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function readStoredList(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      : [];
  } catch {
    return [];
  }
}

function writeStoredList(key: string, items: readonly string[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // 忽略隐私浏览或存储配额限制
  }
}

function cardTextSize(text: string, isFullscreen: boolean): string {
  const isLong = text.length > 90;
  if (isFullscreen) return isLong ? 'text-2xl sm:text-4xl' : 'text-3xl sm:text-5xl';
  return isLong ? 'text-lg sm:text-2xl' : 'text-xl sm:text-3xl';
}

export function ParanoiaQuestions({ locale }: { locale: string }) {
  const t = useTranslations('tools.paranoiaQuestions.ui');
  const localizedBank = t.raw('questions') as LocalizedQuestionBank;

  const [mounted, setMounted] = useState(false);
  const [filter, setFilter] = useState<ParanoiaDeckFilter>('all');
  const [revealChance, setRevealChance] = useState<RevealChance>(50);
  const [privacyShield, setPrivacyShield] = useState(true);
  const [includeEnglishPack, setIncludeEnglishPack] = useState(false);

  const [players, setPlayers] = useState<string[]>([]);
  const [playerDraft, setPlayerDraft] = useState('');
  const [askerIndex, setAskerIndex] = useState(0);
  const [responderIndex, setResponderIndex] = useState(1);

  const [customQuestions, setCustomQuestions] = useState<string[]>([]);
  const [customDraft, setCustomDraft] = useState('');

  const [queue, setQueue] = useState<string[]>([]);
  const [currentCard, setCurrentCard] = useState<ParanoiaCard | null>(null);
  const [reshuffledNotice, setReshuffledNotice] = useState(false);

  const [phase, setPhase] = useState<RoundPhase>('peek');
  const [isPeeking, setIsPeeking] = useState(false);
  const [isFlipping, setIsFlipping] = useState(false);
  const [coinOutcome, setCoinOutcome] = useState<'revealed' | 'secret' | null>(null);
  const [overrideRevealed, setOverrideRevealed] = useState(false);
  const [namedAnswer, setNamedAnswer] = useState('');

  const [history, setHistory] = useState<RoundRecord[]>([]);
  const [showPlayersPanel, setShowPlayersPanel] = useState(false);
  const [showCustomPanel, setShowCustomPanel] = useState(false);
  const [showHistoryPanel, setShowHistoryPanel] = useState(false);

  const [shareCopied, setShareCopied] = useState(false);
  const [shareImportedCount, setShareImportedCount] = useState<number | null>(null);
  const [questionCopied, setQuestionCopied] = useState(false);
  const [packCopied, setPackCopied] = useState(false);

  const panelRef = useRef<HTMLDivElement>(null);
  const roundCounterRef = useRef(1);
  const timersRef = useRef<{ flip?: number; share?: number; copy?: number; pack?: number }>({});
  const { isFullscreen, isPseudo, toggle: toggleFullscreen } = useFullscreen(panelRef);

  const pool = useMemo(
    () =>
      buildParanoiaPool({
        locale,
        localizedBank,
        customQuestions,
        filter,
        includeEnglishPack,
      }),
    [locale, localizedBank, customQuestions, filter, includeEnglishPack]
  );

  const remainingInQueue = useMemo(() => {
    const validIds = new Set(pool.map((c) => c.id));
    return queue.filter((id) => validIds.has(id)).length;
  }, [pool, queue]);

  const hasPlayers = players.length >= 2;
  const activeAsker = hasPlayers ? players[askerIndex % players.length] : t('defaultAsker');
  const activeResponder = hasPlayers
    ? players[responderIndex % players.length]
    : t('defaultResponder');

  // 仅在客户端挂载后读取 privateHash / localStorage 并初始化 Fisher-Yates 队列，杜绝 SSR 水合不一致
  useEffect(() => {
    let initialCustom = readStoredList(CUSTOM_STORAGE_KEY);
    let initialPlayers = readStoredList(PLAYERS_STORAGE_KEY);

    const token = paranoiaShareHash.read();
    if (token) {
      const decoded = decodeParanoiaShareToken(token);
      if (decoded) {
        if (decoded.questions.length > 0) {
          const merged = parseCustomInputLines([...decoded.questions, ...initialCustom].join('\n'));
          initialCustom = merged;
          writeStoredList(CUSTOM_STORAGE_KEY, merged);
        }
        if (decoded.players.length >= 2) {
          initialPlayers = decoded.players;
          writeStoredList(PLAYERS_STORAGE_KEY, decoded.players);
        }
        paranoiaShareHash.remember(token);
        setShareImportedCount(decoded.questions.length + decoded.players.length);
      }
    }

    setCustomQuestions(initialCustom);
    setPlayers(initialPlayers);
    setAskerIndex(0);
    setResponderIndex(initialPlayers.length >= 2 ? 1 : 0);

    const initialPool = buildParanoiaPool({
      locale,
      localizedBank,
      customQuestions: initialCustom,
      filter: 'all',
      includeEnglishPack: false,
    });
    const firstQueue = buildShuffledQueue(initialPool);
    const firstDraw = drawNextFromQueue(initialPool, firstQueue, null);
    setCurrentCard(firstDraw.card);
    setQueue(firstDraw.nextQueue);
    setMounted(true);

    const timers = timersRef.current;
    return () => {
      window.clearTimeout(timers.flip);
      window.clearTimeout(timers.share);
      window.clearTimeout(timers.copy);
      window.clearTimeout(timers.pack);
    };
    // 仅挂载时初始化一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetRoundState = () => {
    window.clearTimeout(timersRef.current.flip);
    setIsFlipping(false);
    setPhase('peek');
    setIsPeeking(false);
    setCoinOutcome(null);
    setOverrideRevealed(false);
    setNamedAnswer('');
    setQuestionCopied(false);
  };

  const drawCardFromPool = (
    targetPool: readonly ParanoiaCard[],
    targetQueue: readonly string[],
    advanceTurn: boolean
  ) => {
    const draw = drawNextFromQueue(targetPool, targetQueue, currentCard?.id ?? null);
    setCurrentCard(draw.card);
    setQueue(draw.nextQueue);
    setReshuffledNotice(draw.reshuffled);
    resetRoundState();

    if (advanceTurn && players.length >= 2) {
      const next = nextClockwiseTurn(players.length, askerIndex);
      setAskerIndex(next.askerIndex);
      setResponderIndex(next.responderIndex);
    }
  };

  const handleFilterChange = (nextFilter: ParanoiaDeckFilter) => {
    if (nextFilter === filter) return;
    setFilter(nextFilter);
    const nextPool = buildParanoiaPool({
      locale,
      localizedBank,
      customQuestions,
      filter: nextFilter,
      includeEnglishPack,
    });
    const freshQueue = buildShuffledQueue(nextPool);
    const draw = drawNextFromQueue(nextPool, freshQueue, currentCard?.id ?? null);
    setCurrentCard(draw.card);
    setQueue(draw.nextQueue);
    setReshuffledNotice(false);
    resetRoundState();
  };

  const handleToggleEnglishPack = (checked: boolean) => {
    setIncludeEnglishPack(checked);
    const nextPool = buildParanoiaPool({
      locale,
      localizedBank,
      customQuestions,
      filter,
      includeEnglishPack: checked,
    });
    const freshQueue = buildShuffledQueue(nextPool);
    const draw = drawNextFromQueue(nextPool, freshQueue, currentCard?.id ?? null);
    setCurrentCard(draw.card);
    setQueue(draw.nextQueue);
    setReshuffledNotice(false);
    resetRoundState();
  };

  const handleReshuffle = () => {
    const freshQueue = buildShuffledQueue(pool);
    const draw = drawNextFromQueue(pool, freshQueue, currentCard?.id ?? null);
    setCurrentCard(draw.card);
    setQueue(draw.nextQueue);
    setReshuffledNotice(true);
    resetRoundState();
  };

  const handleSwapQuestion = () => {
    drawCardFromPool(pool, queue, false);
  };

  const handleNextRound = () => {
    drawCardFromPool(pool, queue, true);
  };

  const handleStartWhisper = () => {
    setIsPeeking(false);
    setPhase('whisper');
  };

  const handleFlipCoin = () => {
    if (!currentCard || isFlipping) return;
    const result = flipRevealCoin(revealChance);

    const finalize = () => {
      setIsFlipping(false);
      setPhase('flipped');
      setCoinOutcome(result.revealed ? 'revealed' : 'secret');
      setOverrideRevealed(false);
      const record: RoundRecord = {
        id: roundCounterRef.current++,
        asker: activeAsker,
        responder: activeResponder,
        namedAnswer: namedAnswer.trim(),
        revealed: result.revealed,
        revealChance,
        questionText: currentCard.text,
        tier: currentCard.tier,
      };
      setHistory((prev) => [record, ...prev].slice(0, 30));
    };

    if (prefersReducedMotion()) {
      finalize();
      return;
    }

    setIsFlipping(true);
    window.clearTimeout(timersRef.current.flip);
    timersRef.current.flip = window.setTimeout(finalize, COIN_ANIMATION_MS);
  };

  // ---------- 玩家名单管理 ----------

  const applyPlayers = (nextPlayers: string[]) => {
    setPlayers(nextPlayers);
    writeStoredList(PLAYERS_STORAGE_KEY, nextPlayers);
    setAskerIndex(0);
    setResponderIndex(nextPlayers.length >= 2 ? 1 : 0);
  };

  const handleAddPlayers = () => {
    const incoming = parsePlayerInputLines(playerDraft);
    if (incoming.length === 0) return;
    const merged = parsePlayerInputLines([...players, ...incoming].join('\n'));
    applyPlayers(merged);
    setPlayerDraft('');
  };

  const handleLoadSamplePlayers = () => {
    const sample = parsePlayerInputLines(t('samplePlayers'));
    applyPlayers(sample);
  };

  const handleShufflePlayers = () => {
    if (players.length < 2) return;
    applyPlayers(shuffle(players));
  };

  const handleRemovePlayer = (name: string) => {
    applyPlayers(players.filter((p) => p !== name));
  };

  const handleRandomPair = () => {
    if (players.length < 2) return;
    const pair = randomTurnPair(players.length);
    setAskerIndex(pair.askerIndex);
    setResponderIndex(pair.responderIndex);
  };

  // ---------- 自定义题库与 privateHash 分享 ----------

  const applyCustomQuestions = (nextList: string[]) => {
    setCustomQuestions(nextList);
    writeStoredList(CUSTOM_STORAGE_KEY, nextList);

    const nextFilter: ParanoiaDeckFilter =
      filter === 'custom' && nextList.length === 0 ? 'all' : filter;
    if (nextFilter !== filter) setFilter(nextFilter);

    const nextPool = buildParanoiaPool({
      locale,
      localizedBank,
      customQuestions: nextList,
      filter: nextFilter,
      includeEnglishPack,
    });
    const freshQueue = buildShuffledQueue(nextPool);
    setQueue(freshQueue);
    if (!currentCard && nextPool.length > 0) {
      const draw = drawNextFromQueue(nextPool, freshQueue, null);
      setCurrentCard(draw.card);
      setQueue(draw.nextQueue);
    }
  };

  const handleAddCustomQuestions = () => {
    const incoming = parseCustomInputLines(customDraft);
    if (incoming.length === 0) return;
    const merged = parseCustomInputLines([...incoming, ...customQuestions].join('\n'));
    applyCustomQuestions(merged);
    setCustomDraft('');
  };

  const handleRemoveCustomQuestion = (text: string) => {
    applyCustomQuestions(customQuestions.filter((q) => q !== text));
  };

  const handleCopyShareLink = async () => {
    const token = encodeParanoiaShareToken({
      questions: customQuestions,
      players,
    });
    if (!token) return;
    paranoiaShareHash.remember(token);
    const url = buildParanoiaShareUrl(token);
    const ok = await copyText(url);
    if (ok) {
      setShareCopied(true);
      window.clearTimeout(timersRef.current.share);
      timersRef.current.share = window.setTimeout(() => setShareCopied(false), 2200);
    }
  };

  // ---------- 复制与导出 ----------

  const isQuestionVisible =
    !privacyShield ||
    isPeeking ||
    (phase === 'flipped' && (coinOutcome === 'revealed' || overrideRevealed));

  const tierLabel = (tier: ParanoiaTier | 'custom') => {
    if (tier === 'custom') return t('tiers.custom');
    return t(`tiers.${tier}`);
  };

  const handleCopyCurrent = async () => {
    if (!currentCard || !isQuestionVisible) return;
    const ok = await copyText(currentCard.text);
    if (ok) {
      setQuestionCopied(true);
      window.clearTimeout(timersRef.current.copy);
      timersRef.current.copy = window.setTimeout(() => setQuestionCopied(false), 1800);
    }
  };

  const handleCopyPack = async () => {
    if (pool.length === 0) return;
    const lines = pool.map((card, i) => `${i + 1}. [${tierLabel(card.tier)}] ${card.text}`);
    const ok = await copyText(lines.join('\n'));
    if (ok) {
      setPackCopied(true);
      window.clearTimeout(timersRef.current.pack);
      timersRef.current.pack = window.setTimeout(() => setPackCopied(false), 1800);
    }
  };

  const handleExportTxt = () => {
    if (pool.length === 0) return;
    const lines = pool.map((card, i) => `${i + 1}. [${tierLabel(card.tier)}] ${card.text}`);
    downloadText('paranoia-questions.txt', lines.join('\n'), 'text/plain');
  };

  const handleExportCsv = () => {
    if (pool.length === 0) return;
    const header = [t('csvIndex'), t('csvTier'), t('csvQuestion')].map(csvCell).join(',');
    const rows = pool.map((card, idx) =>
      [String(idx + 1), tierLabel(card.tier), card.text].map(csvCell).join(',')
    );
    downloadText('paranoia-questions.csv', [header, ...rows].join('\n'), 'text/csv');
  };

  const tierFilters: ParanoiaDeckFilter[] = [
    'all',
    ...PARANOIA_TIERS,
    ...(customQuestions.length > 0 ? (['custom'] as const) : []),
  ];

  const chanceOptions = REVEAL_CHANCES.map((val) => ({
    value: String(val),
    label: `${val}%`,
  }));

  const canSharePrivate = customQuestions.length > 0 || players.length >= 2;

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* 左侧：游戏配置、玩家轮转与自定义题库 */}
        <div className="lg:w-2/5 space-y-5 min-w-0">
          {/* 1. 4 档氛围分级筛选 */}
          <fieldset className="space-y-2 min-w-0">
            <legend dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
              {t('tierLabel')}
            </legend>
            <div className="flex flex-wrap gap-1.5 min-w-0">
              {tierFilters.map((item) => {
                const active = filter === item;
                const label = item === 'all' ? t('tiers.all') : tierLabel(item);
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleFilterChange(item)}
                    className={`px-3 py-1.5 text-sm rounded-lg border transition-colors max-w-full break-words ${
                      active
                        ? 'border-primary-600 bg-primary-600 text-white font-medium shadow-sm'
                        : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* 2. 抛硬币揭秘概率（25% / 50% / 75%） */}
          <div className="space-y-1.5 min-w-0">
            <OptionToggle
              label={t('revealChanceLabel')}
              value={String(revealChance)}
              options={chanceOptions}
              onChange={(val) => setRevealChance(Number(val) as RevealChance)}
            />
            <p dir="auto" className="text-xs text-neutral-500 break-words">
              {t(`revealChanceHint${revealChance}`)}
            </p>
          </div>

          {/* 3. 防偷看模式与可选英文 200+ 扩展包 */}
          <div className="space-y-2.5 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 min-w-0">
            <label className="flex items-start gap-2.5 cursor-pointer min-w-0">
              <input
                type="checkbox"
                checked={privacyShield}
                onChange={(e) => {
                  setPrivacyShield(e.target.checked);
                  if (!e.target.checked) setIsPeeking(false);
                }}
                className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
              />
              <span dir="auto" className="text-sm text-neutral-700 break-words">
                {t('privacyShieldLabel')}
              </span>
            </label>

            {locale !== 'en' && (
              <label className="flex items-start gap-2.5 cursor-pointer min-w-0 pt-2 border-t border-neutral-200/70">
                <input
                  type="checkbox"
                  checked={includeEnglishPack}
                  onChange={(e) => handleToggleEnglishPack(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
                />
                <span dir="auto" className="text-sm text-neutral-700 break-words">
                  {t('includeEnglishPackLabel')}
                </span>
              </label>
            )}
          </div>

          {/* 4. 玩家名单与自动轮转折叠面板 */}
          <div className="rounded-xl border border-neutral-200 bg-white overflow-hidden min-w-0">
            <button
              type="button"
              onClick={() => setShowPlayersPanel((v) => !v)}
              aria-expanded={showPlayersPanel}
              className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-start text-sm font-medium text-neutral-800 hover:bg-neutral-50 transition-colors"
            >
              <span dir="auto" className="break-words min-w-0">
                {t('playersToggle', { count: players.length })}
              </span>
              <span aria-hidden="true" className="text-neutral-400 shrink-0">
                {showPlayersPanel ? '−' : '+'}
              </span>
            </button>
            {showPlayersPanel && (
              <div className="px-3.5 pb-3.5 pt-1 space-y-3 border-t border-neutral-100 min-w-0">
                <p dir="auto" className="text-xs text-neutral-500 break-words">
                  {t('playersHint')}
                </p>
                <textarea
                  value={playerDraft}
                  onChange={(e) => setPlayerDraft(e.target.value)}
                  rows={3}
                  dir="auto"
                  placeholder={t('playersPlaceholder')}
                  className="input-field w-full text-sm resize-y"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleAddPlayers}
                    className="btn btn-primary text-xs px-3 py-1.5"
                  >
                    {t('addPlayersButton')}
                  </button>
                  <button
                    type="button"
                    onClick={handleLoadSamplePlayers}
                    className="btn btn-secondary text-xs px-3 py-1.5"
                  >
                    {t('samplePlayersButton')}
                  </button>
                  {players.length >= 2 && (
                    <button
                      type="button"
                      onClick={handleShufflePlayers}
                      className="btn btn-secondary text-xs px-3 py-1.5"
                    >
                      {t('shufflePlayersButton')}
                    </button>
                  )}
                  {players.length > 0 && (
                    <button
                      type="button"
                      onClick={() => applyPlayers([])}
                      className="btn btn-secondary text-xs px-3 py-1.5"
                    >
                      {t('clearButton')}
                    </button>
                  )}
                </div>

                {players.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {players.map((name, idx) => {
                      const isAsker = hasPlayers && idx === askerIndex % players.length;
                      const isResponder = hasPlayers && idx === responderIndex % players.length;
                      return (
                        <span
                          key={name}
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs border max-w-full ${
                            isAsker
                              ? 'border-primary-300 bg-primary-50 text-primary-800 font-medium'
                              : isResponder
                                ? 'border-amber-300 bg-amber-50 text-amber-800 font-medium'
                                : 'border-neutral-200 bg-neutral-50 text-neutral-700'
                          }`}
                        >
                          <span dir="auto" className="truncate max-w-[140px]">
                            {name}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemovePlayer(name)}
                            aria-label={t('removePlayerAria', { name })}
                            className="text-neutral-400 hover:text-neutral-700 leading-none"
                          >
                            ×
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 5. 自定义题库与 privateHash 隐私分享折叠面板 */}
          <div className="rounded-xl border border-neutral-200 bg-white overflow-hidden min-w-0">
            <button
              type="button"
              onClick={() => setShowCustomPanel((v) => !v)}
              aria-expanded={showCustomPanel}
              className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-start text-sm font-medium text-neutral-800 hover:bg-neutral-50 transition-colors"
            >
              <span dir="auto" className="break-words min-w-0">
                {t('customToggle', { count: customQuestions.length })}
              </span>
              <span aria-hidden="true" className="text-neutral-400 shrink-0">
                {showCustomPanel ? '−' : '+'}
              </span>
            </button>
            {showCustomPanel && (
              <div className="px-3.5 pb-3.5 pt-1 space-y-3 border-t border-neutral-100 min-w-0">
                <p dir="auto" className="text-xs text-neutral-500 break-words">
                  {t('customHint')}
                </p>
                <textarea
                  value={customDraft}
                  onChange={(e) => setCustomDraft(e.target.value)}
                  rows={3}
                  dir="auto"
                  placeholder={t('customPlaceholder')}
                  className="input-field w-full text-sm resize-y"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleAddCustomQuestions}
                    className="btn btn-primary text-xs px-3 py-1.5"
                  >
                    {t('addCustomButton')}
                  </button>
                  {customQuestions.length > 0 && (
                    <button
                      type="button"
                      onClick={() => applyCustomQuestions([])}
                      className="btn btn-secondary text-xs px-3 py-1.5"
                    >
                      {t('clearButton')}
                    </button>
                  )}
                </div>

                {customQuestions.length > 0 && (
                  <ul className="space-y-1.5 max-h-40 overflow-y-auto pt-1">
                    {customQuestions.map((q) => (
                      <li
                        key={q}
                        className="flex items-start justify-between gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-xs text-neutral-700"
                      >
                        <span dir="auto" className="break-words min-w-0">
                          {q}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveCustomQuestion(q)}
                          aria-label={t('removeCustomAria')}
                          className="text-neutral-400 hover:text-neutral-700 shrink-0 px-1"
                        >
                          ×
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="pt-2 border-t border-neutral-100 space-y-1.5">
                  <button
                    type="button"
                    disabled={!canSharePrivate}
                    onClick={handleCopyShareLink}
                    className="btn btn-secondary w-full text-xs py-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {shareCopied ? t('shareLinkCopied') : t('shareLinkButton')}
                  </button>
                  <p dir="auto" className="text-[11px] text-neutral-500 break-words">
                    {t('sharePrivacyNote')}
                  </p>
                </div>
              </div>
            )}
          </div>

          {shareImportedCount !== null && (
            <div
              role="status"
              dir="auto"
              className="rounded-lg border border-primary-200 bg-primary-50 px-3 py-2 text-xs text-primary-800 break-words"
            >
              {t('shareImportedNotice', { count: shareImportedCount })}
            </div>
          )}
        </div>

        {/* 右侧：Paranoia 聚会主舞台（支持全屏卡片模式） */}
        <div
          ref={panelRef}
          className={`lg:w-3/5 flex flex-col min-w-0 ${
            isFullscreen
              ? 'bg-neutral-950 text-white p-4 sm:p-8 justify-between overflow-y-auto'
              : 'space-y-4'
          } ${isPseudo ? 'fixed inset-0 z-50 w-full h-full' : ''}`}
        >
          {/* 顶部工具栏：标题、剩余题数、重洗、全屏 */}
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <h2
                dir="auto"
                className={`text-lg font-medium break-words ${
                  isFullscreen ? 'text-white' : 'text-neutral-900'
                }`}
              >
                {t('stageTitle')}
              </h2>
              <span
                dir="ltr"
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium tabular-nums ${
                  isFullscreen
                    ? 'bg-neutral-800 text-neutral-200'
                    : 'bg-neutral-100 text-neutral-600'
                }`}
              >
                {mounted ? `${remainingInQueue} / ${pool.length}` : '—'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleReshuffle}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                  isFullscreen
                    ? 'border-neutral-700 bg-neutral-900 text-neutral-200 hover:bg-neutral-800'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                }`}
              >
                {t('reshuffleButton')}
              </button>
              <button
                type="button"
                onClick={toggleFullscreen}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                  isFullscreen
                    ? 'border-primary-400 bg-primary-600 text-white hover:bg-primary-500'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                }`}
              >
                {isFullscreen ? t('exitFullscreenButton') : t('fullscreenButton')}
              </button>
            </div>
          </div>

          {/* 玩家轮转提示条 */}
          {hasPlayers && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 min-w-0 ${
                isFullscreen
                  ? 'border-neutral-800 bg-neutral-900 text-neutral-100'
                  : 'border-primary-100 bg-primary-50/60 text-neutral-800'
              }`}
            >
              <p dir="auto" className="text-sm break-words min-w-0">
                {t('turnPrompt', { asker: activeAsker, responder: activeResponder })}
              </p>
              <button
                type="button"
                onClick={handleRandomPair}
                className={`text-xs font-medium underline underline-offset-2 shrink-0 ${
                  isFullscreen
                    ? 'text-primary-300 hover:text-primary-200'
                    : 'text-primary-700 hover:text-primary-900'
                }`}
              >
                {t('randomPairButton')}
              </button>
            </div>
          )}

          {/* 3 步流程指示器 */}
          <ol className="grid grid-cols-3 gap-1.5 text-center text-xs min-w-0">
            {(['peek', 'whisper', 'flipped'] as const).map((stepKey, idx) => {
              const isCurrent = phase === stepKey;
              return (
                <li
                  key={stepKey}
                  dir="auto"
                  className={`rounded-lg px-2 py-1.5 font-medium break-words transition-colors ${
                    isCurrent
                      ? 'bg-primary-600 text-white'
                      : isFullscreen
                        ? 'bg-neutral-900 text-neutral-400 border border-neutral-800'
                        : 'bg-neutral-100 text-neutral-600'
                  }`}
                >
                  <span dir="ltr" className="me-1 tabular-nums">
                    {idx + 1}.
                  </span>
                  {t(`step.${stepKey}`)}
                </li>
              );
            })}
          </ol>

          {reshuffledNotice && (
            <div
              role="status"
              dir="auto"
              className={`rounded-lg border px-3 py-2 text-xs break-words ${
                isFullscreen
                  ? 'border-amber-700 bg-amber-950/60 text-amber-200'
                  : 'border-amber-200 bg-amber-50 text-amber-800'
              }`}
            >
              {t('reshuffledNotice')}
            </div>
          )}

          {/* 主聚会问题卡片 */}
          <div
            aria-live="polite"
            className={`rounded-2xl border p-5 sm:p-7 flex flex-col justify-between gap-5 min-w-0 ${
              isFullscreen
                ? 'flex-1 border-neutral-800 bg-neutral-900/90 my-3'
                : 'min-h-[270px] border-neutral-200 bg-gradient-to-br from-neutral-50 via-white to-primary-50/40 shadow-sm'
            }`}
          >
            {!mounted || !currentCard ? (
              <div className="flex-1 flex items-center justify-center text-center py-10">
                <p
                  dir="auto"
                  className={`text-sm break-words ${
                    isFullscreen ? 'text-neutral-400' : 'text-neutral-500'
                  }`}
                >
                  {t('emptyState')}
                </p>
              </div>
            ) : (
              <>
                {/* 卡片顶栏：分级标签 + 复制 */}
                <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                    <span
                      dir="auto"
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        isFullscreen
                          ? 'bg-primary-500/20 text-primary-200 border border-primary-500/40'
                          : 'bg-primary-100 text-primary-800'
                      }`}
                    >
                      {tierLabel(currentCard.tier)}
                    </span>
                    <span
                      dir="ltr"
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium tabular-nums ${
                        isFullscreen
                          ? 'bg-neutral-800 text-neutral-300'
                          : 'bg-neutral-100 text-neutral-600'
                      }`}
                    >
                      {t('revealBadge', { chance: revealChance })}
                    </span>
                  </div>

                  {isQuestionVisible && (
                    <button
                      type="button"
                      onClick={handleCopyCurrent}
                      className={`text-xs font-medium px-2.5 py-1 rounded-md border transition-colors ${
                        isFullscreen
                          ? 'border-neutral-700 text-neutral-200 hover:bg-neutral-800'
                          : 'border-neutral-200 bg-white text-neutral-600 hover:text-neutral-900'
                      }`}
                    >
                      {questionCopied ? t('copied') : t('copyButton')}
                    </button>
                  )}
                </div>

                {/* 卡片核心内容区 */}
                <div className="flex-1 flex flex-col items-center justify-center text-center py-3 space-y-4 min-w-0">
                  {/* 阶段 1：防偷看遮罩或私密查看 */}
                  {phase === 'peek' && (
                    <>
                      {!isQuestionVisible ? (
                        <div className="space-y-3 max-w-md mx-auto">
                          <div
                            aria-hidden="true"
                            className={`mx-auto w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-bold ${
                              isFullscreen
                                ? 'bg-neutral-800 text-primary-300'
                                : 'bg-primary-100 text-primary-700'
                            }`}
                          >
                            ?
                          </div>
                          <p
                            dir="auto"
                            className={`text-base sm:text-lg font-semibold break-words ${
                              isFullscreen ? 'text-white' : 'text-neutral-900'
                            }`}
                          >
                            {t('shieldTitle', { asker: activeAsker })}
                          </p>
                          <p
                            dir="auto"
                            className={`text-sm break-words ${
                              isFullscreen ? 'text-neutral-300' : 'text-neutral-600'
                            }`}
                          >
                            {t('shieldSubtitle')}
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3 max-w-2xl mx-auto min-w-0">
                          {privacyShield && (
                            <p
                              dir="auto"
                              className="text-xs font-semibold uppercase tracking-wide text-amber-600"
                            >
                              {t('peekingWarning', { asker: activeAsker })}
                            </p>
                          )}
                          <p
                            dir="auto"
                            className={`font-bold leading-snug break-words ${cardTextSize(
                              currentCard.text,
                              isFullscreen
                            )} ${isFullscreen ? 'text-white' : 'text-neutral-900'}`}
                          >
                            {currentCard.text}
                          </p>
                        </div>
                      )}
                    </>
                  )}

                  {/* 阶段 2：耳语作答 + 准备抛硬币 */}
                  {phase === 'whisper' && (
                    <div className="space-y-4 max-w-lg mx-auto w-full min-w-0">
                      <div
                        className={`mx-auto w-14 h-14 rounded-full flex items-center justify-center border-2 text-base font-bold transition-transform ${
                          isFlipping ? 'animate-spin border-primary-500 text-primary-600' : ''
                        } ${
                          isFullscreen
                            ? 'border-amber-400/70 bg-amber-500/10 text-amber-300'
                            : 'border-amber-400 bg-amber-50 text-amber-700'
                        }`}
                        aria-hidden="true"
                      >
                        <span dir="ltr" className="tabular-nums">
                          {revealChance}%
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        <p
                          dir="auto"
                          className={`text-lg sm:text-xl font-bold break-words ${
                            isFullscreen ? 'text-white' : 'text-neutral-900'
                          }`}
                        >
                          {t('whisperHeadline', { responder: activeResponder })}
                        </p>
                        <p
                          dir="auto"
                          className={`text-sm break-words ${
                            isFullscreen ? 'text-neutral-300' : 'text-neutral-600'
                          }`}
                        >
                          {t('whisperSubtitle', { chance: revealChance })}
                        </p>
                      </div>

                      {/* 可选：快捷点选被点名者（计入轮次记录） */}
                      {hasPlayers && (
                        <div className="space-y-1.5 pt-1">
                          <p
                            dir="auto"
                            className={`text-xs break-words ${
                              isFullscreen ? 'text-neutral-400' : 'text-neutral-500'
                            }`}
                          >
                            {t('recordAnswerPrompt')}
                          </p>
                          <div className="flex flex-wrap justify-center gap-1.5">
                            {players.map((p) => {
                              const selected = namedAnswer === p;
                              return (
                                <button
                                  key={p}
                                  type="button"
                                  onClick={() => setNamedAnswer(selected ? '' : p)}
                                  className={`px-2.5 py-1 rounded-full text-xs border transition-colors ${
                                    selected
                                      ? 'border-primary-600 bg-primary-600 text-white font-medium'
                                      : isFullscreen
                                        ? 'border-neutral-700 bg-neutral-800 text-neutral-200 hover:bg-neutral-700'
                                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                                  }`}
                                >
                                  <span dir="auto">{p}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 阶段 3：抛硬币揭晓结果 */}
                  {phase === 'flipped' && (
                    <div className="space-y-4 max-w-2xl mx-auto w-full min-w-0">
                      <div
                        className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold ${
                          coinOutcome === 'revealed'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-amber-100 text-amber-900 border border-amber-300'
                        }`}
                      >
                        <span dir="auto">
                          {coinOutcome === 'revealed'
                            ? t('coinHeadsReveal')
                            : t('coinTailsSecret')}
                        </span>
                      </div>

                      {namedAnswer && (
                        <p
                          dir="auto"
                          className={`text-sm break-words ${
                            isFullscreen ? 'text-neutral-300' : 'text-neutral-600'
                          }`}
                        >
                          {t('namedAnswerSummary', {
                            responder: activeResponder,
                            answer: namedAnswer,
                          })}
                        </p>
                      )}

                      {coinOutcome === 'revealed' || overrideRevealed ? (
                        <p
                          dir="auto"
                          className={`font-bold leading-snug break-words ${cardTextSize(
                            currentCard.text,
                            isFullscreen
                          )} ${isFullscreen ? 'text-white' : 'text-neutral-900'}`}
                        >
                          {currentCard.text}
                        </p>
                      ) : (
                        <div className="space-y-3">
                          <p
                            dir="auto"
                            className={`text-base sm:text-lg font-medium break-words ${
                              isFullscreen ? 'text-neutral-300' : 'text-neutral-700'
                            }`}
                          >
                            {t('secretKeptMessage')}
                          </p>
                          <button
                            type="button"
                            onClick={() => setOverrideRevealed(true)}
                            className={`text-xs underline underline-offset-2 ${
                              isFullscreen
                                ? 'text-neutral-400 hover:text-neutral-200'
                                : 'text-neutral-500 hover:text-neutral-800'
                            }`}
                          >
                            {t('overrideRevealButton')}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 卡片底部主操作区 */}
                <div className="pt-3 border-t border-neutral-200/70 flex flex-wrap items-center justify-center gap-2.5 min-w-0">
                  {phase === 'peek' && !isQuestionVisible && (
                    <button
                      type="button"
                      onClick={() => setIsPeeking(true)}
                      className="btn btn-primary px-5 py-2.5 text-sm sm:text-base"
                    >
                      {t('peekButton')}
                    </button>
                  )}

                  {phase === 'peek' && isQuestionVisible && (
                    <>
                      <button
                        type="button"
                        onClick={handleStartWhisper}
                        className="btn btn-primary px-5 py-2.5 text-sm sm:text-base"
                      >
                        {privacyShield ? t('hideAndWhisperButton') : t('goToCoinFlipButton')}
                      </button>
                      <button
                        type="button"
                        onClick={handleSwapQuestion}
                        className="btn btn-secondary px-4 py-2.5 text-sm"
                      >
                        {t('swapQuestionButton')}
                      </button>
                    </>
                  )}

                  {phase === 'whisper' && (
                    <>
                      <button
                        type="button"
                        disabled={isFlipping}
                        onClick={handleFlipCoin}
                        className="btn btn-primary px-6 py-2.5 text-sm sm:text-base disabled:opacity-70"
                      >
                        {isFlipping
                          ? t('flippingLabel')
                          : t('flipCoinButton', { chance: revealChance })}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPhase('peek');
                          setIsPeeking(true);
                        }}
                        className="btn btn-secondary px-4 py-2.5 text-sm"
                      >
                        {t('peekAgainButton')}
                      </button>
                    </>
                  )}

                  {phase === 'flipped' && (
                    <button
                      type="button"
                      onClick={handleNextRound}
                      className="btn btn-primary px-6 py-2.5 text-sm sm:text-base"
                    >
                      {t('nextRoundButton')}
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          {/* 底部辅助区：轮次记录与导出（全屏时隐藏保持大屏纯净） */}
          {!isFullscreen && (
            <div className="space-y-3 min-w-0">
              {/* 题库复制与导出工具栏 */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 min-w-0">
                <p dir="auto" className="text-xs text-neutral-500 break-words">
                  {t('safetyNote', { count: pool.length })}
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleCopyPack}
                    className="btn btn-secondary text-xs px-2.5 py-1.5"
                  >
                    {packCopied ? t('copied') : t('copyPackButton')}
                  </button>
                  <button
                    type="button"
                    onClick={handleExportTxt}
                    className="btn btn-secondary text-xs px-2.5 py-1.5"
                  >
                    {t('exportTxt')}
                  </button>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="btn btn-secondary text-xs px-2.5 py-1.5"
                  >
                    {t('exportCsv')}
                  </button>
                </div>
              </div>

              {/* 轮次历史记录 */}
              {history.length > 0 && (
                <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 overflow-hidden min-w-0">
                  <button
                    type="button"
                    onClick={() => setShowHistoryPanel((v) => !v)}
                    aria-expanded={showHistoryPanel}
                    className="w-full px-3.5 py-2 flex items-center justify-between gap-2 text-start text-xs font-medium text-neutral-700 hover:bg-neutral-100/70 transition-colors"
                  >
                    <span dir="auto" className="break-words">
                      {t('historyToggle', { count: history.length })}
                    </span>
                    <span aria-hidden="true" className="text-neutral-400">
                      {showHistoryPanel ? '−' : '+'}
                    </span>
                  </button>
                  {showHistoryPanel && (
                    <ul className="divide-y divide-neutral-200/70 border-t border-neutral-200/70 max-h-56 overflow-y-auto">
                      {history.map((rec) => (
                        <li key={rec.id} className="px-3.5 py-2.5 text-xs space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span dir="auto" className="font-medium text-neutral-800 break-words">
                              #{rec.id} · {rec.asker} → {rec.responder}
                              {rec.namedAnswer ? ` (${rec.namedAnswer})` : ''}
                            </span>
                            <span
                              dir="auto"
                              className={`rounded-full px-2 py-0.5 font-medium ${
                                rec.revealed
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {rec.revealed ? t('historyRevealed') : t('historySecret')}
                            </span>
                          </div>
                          <p dir="auto" className="text-neutral-600 break-words">
                            {rec.revealed ? rec.questionText : t('historyHiddenText')}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
