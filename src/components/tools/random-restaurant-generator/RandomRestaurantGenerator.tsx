'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  ALL_BUDGETS,
  ALL_CUISINES,
  ALL_DIETARY,
  ALL_STYLES,
  EMPTY_FILTERS,
  MAX_CUSTOM_SPOTS,
  advanceBracketDuel,
  buildFilteredPool,
  buildRestaurantShareUrl,
  buildWheelCandidates,
  createBracketDuel,
  createVetoSession,
  decodeRestaurantShare,
  encodeRestaurantShare,
  getCurrentMatchup,
  parseCustomSpotLines,
  pickUniformRestaurant,
  restaurantShareHash,
  toggleVetoCandidate,
  type BracketState,
  type BudgetTier,
  type CuisineId,
  type CustomSpotInput,
  type DecisionMode,
  type DietaryTag,
  type DiningStyle,
  type PoolSource,
  type RestaurantFilters,
  type RestaurantSpot,
  type VetoState,
} from '@/utils/restaurantGenerator';
import { randomInt } from '@/utils/random';

const STORAGE_CUSTOM_KEY = 'rg_random_restaurant_custom_v1';
const STORAGE_HISTORY_KEY = 'rg_random_restaurant_history_v1';

const WHEEL_COLORS = [
  '#2563eb',
  '#0d9488',
  '#d97706',
  '#dc2626',
  '#7c3aed',
  '#059669',
  '#db2777',
  '#4f46e5',
  '#ea580c',
  '#0284c7',
  '#65a30d',
  '#9333ea',
];

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

function describeSlice(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number
): string {
  const start = polarToCartesian(cx, cy, radius, endAngle);
  const end = polarToCartesian(cx, cy, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y} Z`;
}

export function RandomRestaurantGenerator() {
  const t = useTranslations('tools.randomRestaurantGenerator.ui');

  const [mode, setMode] = useState<DecisionMode>('wheel');
  const [source, setSource] = useState<PoolSource>('all');
  const [filters, setFilters] = useState<RestaurantFilters>(EMPTY_FILTERS);
  const [customSpots, setCustomSpots] = useState<CustomSpotInput[]>([]);
  const [excludeHistory, setExcludeHistory] = useState(true);
  const [historyIds, setHistoryIds] = useState<string[]>([]);
  const [historyRecords, setHistoryRecords] = useState<Array<{ id: string; label: string }>>([]);

  // Custom restaurant form state
  const [showCustomPanel, setShowCustomPanel] = useState(false);
  const [newSpotName, setNewSpotName] = useState('');
  const [newSpotCuisine, setNewSpotCuisine] = useState<CuisineId>('italian');
  const [newSpotBudget, setNewSpotBudget] = useState<BudgetTier>('$$');
  const [bulkText, setBulkText] = useState('');
  const [showBulkAdd, setShowBulkAdd] = useState(false);

  // Wheel mode state
  const [wheelSpots, setWheelSpots] = useState<RestaurantSpot[]>([]);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedSpot, setSelectedSpot] = useState<RestaurantSpot | null>(null);
  const spinTimerRef = useRef<number | null>(null);

  // Bracket duel state
  const [bracketState, setBracketState] = useState<BracketState | null>(null);

  // 5-2-1 Veto state
  const [vetoState, setVetoState] = useState<VetoState | null>(null);

  // Feedback / sharing state
  const [copiedResult, setCopiedResult] = useState(false);
  const [shareStatus, setShareStatus] = useState<'idle' | 'copied' | 'restored' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const getSpotName = useCallback(
    (spot: RestaurantSpot): string => {
      if (spot.spotKey) {
        return t(`spots.${spot.spotKey}`);
      }
      return spot.customName ?? '';
    },
    [t]
  );

  // Restore shared privacy hash or localStorage custom list on mount
  useEffect(() => {
    const token = restaurantShareHash.read();
    if (token) {
      const decoded = decodeRestaurantShare(token);
      if (decoded) {
        restaurantShareHash.remember(token);
        setMode(decoded.mode);
        setSource(decoded.source);
        setExcludeHistory(decoded.excludeHistory);
        setFilters(decoded.filters);
        setCustomSpots(decoded.customSpots);
        if (decoded.customSpots.length > 0) {
          setShowCustomPanel(true);
        }
        setShareStatus('restored');
        return;
      }
    }

    try {
      const savedCustom = window.localStorage.getItem(STORAGE_CUSTOM_KEY);
      if (savedCustom) {
        const parsed = JSON.parse(savedCustom) as CustomSpotInput[];
        if (Array.isArray(parsed)) {
          setCustomSpots(parsed.slice(0, MAX_CUSTOM_SPOTS));
        }
      }
      const savedHistory = window.localStorage.getItem(STORAGE_HISTORY_KEY);
      if (savedHistory) {
        const parsedHistory = JSON.parse(savedHistory) as Array<{ id: string; label: string }>;
        if (Array.isArray(parsedHistory)) {
          setHistoryRecords(parsedHistory.slice(0, 20));
          setHistoryIds(parsedHistory.slice(0, 20).map((item) => item.id));
        }
      }
    } catch {
      // Ignore storage access errors in private browsing
    }
  }, []);

  // Persist custom spots to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CUSTOM_KEY, JSON.stringify(customSpots));
    } catch {
      // Ignore quota/storage errors
    }
  }, [customSpots]);

  // Persist history to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(historyRecords));
    } catch {
      // Ignore quota/storage errors
    }
  }, [historyRecords]);

  useEffect(() => {
    return () => {
      if (spinTimerRef.current !== null) {
        window.clearTimeout(spinTimerRef.current);
      }
    };
  }, []);

  const { matchedBeforeHistory, activePool } = useMemo(
    () =>
      buildFilteredPool({
        source,
        customSpots,
        filters,
        excludeHistory,
        historyIds,
      }),
    [source, customSpots, filters, excludeHistory, historyIds]
  );

  // Keep wheel slices synced with active pool when not spinning
  useEffect(() => {
    if (!isSpinning) {
      setWheelSpots(buildWheelCandidates(activePool));
    }
  }, [activePool, isSpinning]);

  const recordPick = useCallback(
    (spot: RestaurantSpot) => {
      const label = getSpotName(spot);
      setSelectedSpot(spot);
      setHistoryRecords((prev) => {
        const filtered = prev.filter((item) => item.id !== spot.id);
        return [{ id: spot.id, label }, ...filtered].slice(0, 20);
      });
      setHistoryIds((prev) => {
        const filtered = prev.filter((id) => id !== spot.id);
        return [spot.id, ...filtered].slice(0, 20);
      });
    },
    [getSpotName]
  );

  const toggleFilter = <K extends keyof RestaurantFilters>(
    key: K,
    value: RestaurantFilters[K][number]
  ) => {
    setErrorMessage(null);
    setFilters((prev) => {
      const current = prev[key] as Array<RestaurantFilters[K][number]>;
      const exists = current.includes(value);
      return {
        ...prev,
        [key]: exists ? current.filter((item) => item !== value) : [...current, value],
      };
    });
  };

  const resetFilters = () => {
    setFilters(EMPTY_FILTERS);
    setErrorMessage(null);
  };

  const handleAddCustomSpot = () => {
    const clean = newSpotName.trim().slice(0, 80);
    if (!clean) {
      setErrorMessage(t('errorEmptySpot'));
      return;
    }
    if (customSpots.length >= MAX_CUSTOM_SPOTS) {
      setErrorMessage(t('errorMaxSpots', { max: MAX_CUSTOM_SPOTS }));
      return;
    }
    const created: CustomSpotInput = {
      id: `custom_${Date.now().toString(36)}_${randomInt(99999).toString(36)}`,
      name: clean,
      cuisine: newSpotCuisine,
      budget: newSpotBudget,
      styles: ['dineIn', 'takeout'],
      dietary: [],
    };
    setCustomSpots((prev) => [created, ...prev]);
    setNewSpotName('');
    setErrorMessage(null);
  };

  const handleBulkImport = () => {
    const imported = parseCustomSpotLines(bulkText, newSpotCuisine, newSpotBudget);
    if (imported.length === 0) {
      setErrorMessage(t('errorEmptySpot'));
      return;
    }
    setCustomSpots((prev) => [...imported, ...prev].slice(0, MAX_CUSTOM_SPOTS));
    setBulkText('');
    setShowBulkAdd(false);
    setErrorMessage(null);
  };

  const handleRemoveCustomSpot = (id: string) => {
    setCustomSpots((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearHistory = () => {
    setHistoryIds([]);
    setHistoryRecords([]);
  };

  // Mode 1: Spin Wheel
  const handleSpinWheel = () => {
    if (isSpinning) return;
    if (activePool.length === 0) {
      setErrorMessage(t('errorNoMatches'));
      return;
    }
    setErrorMessage(null);
    const slices = buildWheelCandidates(activePool);
    setWheelSpots(slices);
    const winnerIndex = randomInt(slices.length);
    const winner = slices[winnerIndex];
    const sliceAngle = 360 / slices.length;
    // Center of winnerIndex slice should land at 0 deg (top pointer)
    const targetCenter = winnerIndex * sliceAngle + sliceAngle / 2;
    const desiredMod = (360 - targetCenter + 360) % 360;
    const extraSpins = 4 * 360;
    const nextRotation =
      wheelRotation - (wheelRotation % 360) + extraSpins + desiredMod;

    setIsSpinning(true);
    setWheelRotation(nextRotation);
    spinTimerRef.current = window.setTimeout(() => {
      setIsSpinning(false);
      recordPick(winner);
    }, 1400);
  };

  const handleInstantPick = () => {
    if (isSpinning) return;
    if (activePool.length === 0) {
      setErrorMessage(t('errorNoMatches'));
      return;
    }
    setErrorMessage(null);
    const winner = pickUniformRestaurant(activePool);
    if (winner) {
      recordPick(winner);
    }
  };

  // Mode 2: Bracket Duel
  const handleStartBracket = () => {
    if (activePool.length < 2) {
      setErrorMessage(t('errorNeedTwoForDuel'));
      return;
    }
    setErrorMessage(null);
    const created = createBracketDuel(activePool, 8);
    setBracketState(created);
  };

  const handlePickBracketWinner = (winner: RestaurantSpot) => {
    if (!bracketState) return;
    const next = advanceBracketDuel(bracketState, winner);
    setBracketState(next);
    if (next.champion) {
      recordPick(next.champion);
    }
  };

  const handleRandomBracketTiebreaker = () => {
    if (!bracketState) return;
    const pair = getCurrentMatchup(bracketState);
    if (!pair) return;
    const chosen = pair[randomInt(2)];
    handlePickBracketWinner(chosen);
  };

  // Mode 3: 5-2-1 Veto Mode
  const handleStartVeto = () => {
    if (activePool.length < 2) {
      setErrorMessage(t('errorNeedTwoForVeto'));
      return;
    }
    setErrorMessage(null);
    setVetoState(createVetoSession(activePool));
  };

  const handleToggleVeto = (spotId: string) => {
    if (!vetoState) return;
    setVetoState(toggleVetoCandidate(vetoState, spotId));
  };

  const handleAutoVetoStep = () => {
    if (!vetoState || vetoState.winner) return;
    const alive = vetoState.candidates.filter((c) => !vetoState.vetoedIds.includes(c.id));
    if (alive.length <= 2) return;
    const toDrop = alive[randomInt(alive.length)];
    setVetoState(toggleVetoCandidate(vetoState, toDrop.id));
  };

  const handleFinalizeVeto = (winner: RestaurantSpot) => {
    if (!vetoState) return;
    setVetoState({ ...vetoState, winner });
    recordPick(winner);
  };

  const handleRandomVetoFinal = () => {
    if (!vetoState || vetoState.winner) return;
    const alive = vetoState.candidates.filter((c) => !vetoState.vetoedIds.includes(c.id));
    if (alive.length === 0) return;
    const winner = alive[randomInt(alive.length)];
    handleFinalizeVeto(winner);
  };

  // Copy result & Privacy Hash Share Link
  const handleCopyResult = async () => {
    if (!selectedSpot) return;
    const text = `${getSpotName(selectedSpot)} (${t(`cuisines.${selectedSpot.cuisine}`)} · ${selectedSpot.budget})`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedResult(true);
      window.setTimeout(() => setCopiedResult(false), 1800);
    } catch {
      setCopiedResult(false);
    }
  };

  const handleCopyShareLink = async () => {
    const token = encodeRestaurantShare({
      mode,
      source,
      excludeHistory,
      filters,
      customSpots,
    });
    if (!token) {
      setShareStatus('error');
      return;
    }
    restaurantShareHash.remember(token);
    const url = buildRestaurantShareUrl(token);
    try {
      await navigator.clipboard.writeText(url);
      setShareStatus('copied');
      window.setTimeout(() => setShareStatus('idle'), 2400);
    } catch {
      setShareStatus('error');
    }
  };

  const activeFilterCount =
    filters.cuisines.length +
    filters.budgets.length +
    filters.styles.length +
    filters.dietary.length;

  const currentMatchup = bracketState ? getCurrentMatchup(bracketState) : null;
  const vetoAlive = vetoState
    ? vetoState.candidates.filter((c) => !vetoState.vetoedIds.includes(c.id))
    : [];

  return (
    <div className="space-y-6 min-w-0">
      {/* Top Bar: Decision Modes + Pool Source + Privacy Share */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between min-w-0">
        <div
          role="tablist"
          aria-label={t('modeTabsAria')}
          className="inline-flex flex-wrap gap-1.5 rounded-xl bg-neutral-100 p-1 min-w-0"
        >
          {(['wheel', 'bracket', 'veto'] as const).map((tab) => {
            const active = mode === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setMode(tab);
                  setErrorMessage(null);
                  if (tab === 'bracket' && !bracketState && activePool.length >= 2) {
                    setBracketState(createBracketDuel(activePool, 8));
                  }
                  if (tab === 'veto' && !vetoState && activePool.length >= 2) {
                    setVetoState(createVetoSession(activePool));
                  }
                }}
                className={`rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-white text-primary-700 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {t(`modes.${tab}`)}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <div className="inline-flex rounded-lg border border-neutral-200 bg-white p-0.5 text-xs">
            {(['all', 'builtin', 'custom'] as const).map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => {
                  setSource(src);
                  setErrorMessage(null);
                }}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                  source === src
                    ? 'bg-primary-600 text-white'
                    : 'text-neutral-600 hover:bg-neutral-100'
                }`}
              >
                {t(`sources.${src}`)}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopyShareLink}
            className="inline-flex items-center gap-1.5 rounded-lg border border-primary-200 bg-primary-50 px-3 py-1.5 text-xs sm:text-sm font-medium text-primary-700 hover:bg-primary-100 transition-colors"
          >
            {shareStatus === 'copied' ? t('shareCopied') : t('shareButton')}
          </button>
        </div>
      </div>

      {shareStatus === 'restored' && (
        <div
          dir="auto"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs sm:text-sm text-emerald-800"
        >
          {t('shareRestoredBanner')}
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          dir="auto"
          className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs sm:text-sm text-red-700"
        >
          {errorMessage}
        </div>
      )}

      {/* Main 2-column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-w-0">
        {/* Left Column: Filters & Custom Local Restaurants */}
        <div className="lg:col-span-5 space-y-5 min-w-0">
          {/* Candidate Summary & Exclude History */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="auto" className="text-sm font-semibold text-neutral-900">
                {t('poolCount', { active: activePool.length, total: matchedBeforeHistory.length })}
              </span>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-medium text-primary-700 hover:underline"
                >
                  {t('resetFilters')}
                </button>
              )}
            </div>

            <label className="flex items-center gap-2 text-xs sm:text-sm text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={excludeHistory}
                onChange={(e) => setExcludeHistory(e.target.checked)}
                className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
              />
              <span dir="auto">{t('excludeHistoryLabel')}</span>
            </label>
          </div>

          {/* Budget & Dining Style & Dietary */}
          <div className="space-y-4 rounded-xl border border-neutral-200 bg-white p-4 min-w-0">
            {/* Budget */}
            <div className="space-y-2">
              <div dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                {t('budgetLabel')}
              </div>
              <div className="flex flex-wrap gap-2">
                {ALL_BUDGETS.map((tier) => {
                  const selected = filters.budgets.includes(tier);
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => toggleFilter('budgets', tier)}
                      className={`rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors ${
                        selected
                          ? 'border-primary-600 bg-primary-600 text-white'
                          : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      <span dir="ltr">{tier}</span>
                      <span className="ms-1.5 font-normal opacity-90">
                        {t(`budgets.${tier === '$' ? 'low' : tier === '$$' ? 'mid' : 'high'}`)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dining Style */}
            <div className="space-y-2">
              <div dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                {t('styleLabel')}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ALL_STYLES.map((st) => {
                  const selected = filters.styles.includes(st);
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => toggleFilter('styles', st)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                        selected
                          ? 'border-primary-600 bg-primary-50 text-primary-800'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                      }`}
                    >
                      {t(`styles.${st}`)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dietary Restrictions */}
            <div className="space-y-2">
              <div dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                {t('dietaryLabel')}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ALL_DIETARY.map((tag) => {
                  const selected = filters.dietary.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleFilter('dietary', tag)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                        selected
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                      }`}
                    >
                      {t(`dietary.${tag}`)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 16 Cuisines */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  {t('cuisineLabel')}
                </span>
                {filters.cuisines.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setFilters((prev) => ({ ...prev, cuisines: [] }))}
                    className="text-xs text-primary-700 hover:underline"
                  >
                    {t('allCuisinesButton')}
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ALL_CUISINES.map((cuisine) => {
                  const selected = filters.cuisines.includes(cuisine);
                  return (
                    <button
                      key={cuisine}
                      type="button"
                      onClick={() => toggleFilter('cuisines', cuisine)}
                      className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                        selected
                          ? 'border-primary-600 bg-primary-600 text-white'
                          : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      {t(`cuisines.${cuisine}`)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Custom Local Restaurants Drawer */}
          <div className="rounded-xl border border-neutral-200 bg-white p-4 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setShowCustomPanel((v) => !v)}
                className="text-start text-sm font-semibold text-neutral-900 hover:text-primary-700"
              >
                {t('customSpotsHeading', { count: customSpots.length })}
              </button>
              <button
                type="button"
                onClick={() => setShowCustomPanel((v) => !v)}
                className="text-xs font-medium text-primary-700 hover:underline"
              >
                {showCustomPanel ? t('hideCustomButton') : t('addCustomToggle')}
              </button>
            </div>

            {showCustomPanel && (
              <div className="space-y-3 pt-1">
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={newSpotName}
                    onChange={(e) => setNewSpotName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustomSpot();
                      }
                    }}
                    placeholder={t('customNamePlaceholder')}
                    dir="auto"
                    className="flex-1 min-w-0 rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomSpot}
                    className="rounded-lg bg-primary-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-colors shrink-0"
                  >
                    {t('addSpotButton')}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <select
                    aria-label={t('cuisineLabel')}
                    value={newSpotCuisine}
                    onChange={(e) => setNewSpotCuisine(e.target.value as CuisineId)}
                    className="rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs text-neutral-700"
                  >
                    {ALL_CUISINES.map((c) => (
                      <option key={c} value={c}>
                        {t(`cuisines.${c}`)}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label={t('budgetLabel')}
                    value={newSpotBudget}
                    onChange={(e) => setNewSpotBudget(e.target.value as BudgetTier)}
                    className="rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs text-neutral-700"
                  >
                    {ALL_BUDGETS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setShowBulkAdd((v) => !v)}
                    className="text-xs font-medium text-neutral-600 hover:text-primary-700 underline"
                  >
                    {showBulkAdd ? t('bulkCloseButton') : t('bulkToggleButton')}
                  </button>
                  {customSpots.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setCustomSpots([])}
                      className="text-xs text-red-600 hover:underline"
                    >
                      {t('clearCustomButton')}
                    </button>
                  )}
                </div>

                {showBulkAdd && (
                  <div className="space-y-2">
                    <textarea
                      rows={3}
                      value={bulkText}
                      onChange={(e) => setBulkText(e.target.value)}
                      placeholder={t('bulkPlaceholder')}
                      dir="auto"
                      className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-xs focus:border-primary-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleBulkImport}
                      className="rounded-lg border border-primary-300 bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-100"
                    >
                      {t('bulkImportButton')}
                    </button>
                  </div>
                )}

                {customSpots.length > 0 && (
                  <ul className="max-h-40 overflow-y-auto divide-y divide-neutral-100 rounded-lg border border-neutral-200">
                    {customSpots.map((spot) => (
                      <li
                        key={spot.id}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 text-xs"
                      >
                        <div className="min-w-0 truncate">
                          <span dir="auto" className="font-medium text-neutral-900">
                            {spot.name}
                          </span>
                          <span className="ms-1.5 text-neutral-500">
                            {t(`cuisines.${spot.cuisine}`)} · <span dir="ltr">{spot.budget}</span>
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveCustomSpot(spot.id)}
                          aria-label={t('removeSpotAria', { name: spot.name })}
                          className="text-neutral-400 hover:text-red-600 px-1"
                        >
                          &times;
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Interactive Decision Stage & Winner */}
        <div className="lg:col-span-7 space-y-5 min-w-0">
          {/* STAGE 1: WHEEL PICK */}
          {mode === 'wheel' && (
            <div className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-6 space-y-5 min-w-0">
              <div className="flex flex-col items-center gap-4">
                <div className="relative w-full max-w-[260px] sm:max-w-[300px] aspect-square flex items-center justify-center">
                  {/* Top Pointer */}
                  <div
                    aria-hidden="true"
                    className="absolute -top-1.5 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 z-10 w-0 h-0 border-x-[10px] border-x-transparent border-t-[16px] border-t-neutral-900 drop-shadow"
                  />
                  {wheelSpots.length > 0 ? (
                    <svg
                      viewBox="0 0 320 320"
                      className="w-full h-full rounded-full shadow-md"
                      style={{
                        transform: `rotate(${wheelRotation}deg)`,
                        transition: isSpinning
                          ? 'transform 1.4s cubic-bezier(0.17, 0.89, 0.24, 1)'
                          : 'none',
                      }}
                    >
                      {wheelSpots.length === 1 ? (
                        <circle cx="160" cy="160" r="154" fill={WHEEL_COLORS[0]} />
                      ) : (
                        wheelSpots.map((spot, idx) => {
                          const sliceAngle = 360 / wheelSpots.length;
                          const start = idx * sliceAngle;
                          const end = start + sliceAngle;
                          const mid = start + sliceAngle / 2;
                          const labelPos = polarToCartesian(160, 160, 102, mid);
                          const label = getSpotName(spot);
                          const shortLabel =
                            label.length > 13 ? `${label.slice(0, 12)}…` : label;
                          return (
                            <g key={spot.id}>
                              <path
                                d={describeSlice(160, 160, 154, start, end)}
                                fill={WHEEL_COLORS[idx % WHEEL_COLORS.length]}
                                stroke="#ffffff"
                                strokeWidth="2"
                              />
                              <text
                                x={labelPos.x}
                                y={labelPos.y}
                                fill="#ffffff"
                                fontSize="11"
                                fontWeight="600"
                                textAnchor="middle"
                                dominantBaseline="middle"
                                transform={`rotate(${mid - 90}, ${labelPos.x}, ${labelPos.y})`}
                              >
                                {shortLabel}
                              </text>
                            </g>
                          );
                        })
                      )}
                      <circle cx="160" cy="160" r="22" fill="#ffffff" stroke="#e5e5e5" strokeWidth="3" />
                    </svg>
                  ) : (
                    <div className="w-full h-full rounded-full border-2 border-dashed border-neutral-300 bg-neutral-50 flex items-center justify-center p-6 text-center text-sm text-neutral-500">
                      {t('emptyWheel')}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap justify-center gap-2.5 w-full">
                  <button
                    type="button"
                    onClick={handleSpinWheel}
                    disabled={isSpinning || activePool.length === 0}
                    className="rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 disabled:opacity-50 transition-colors"
                  >
                    {isSpinning ? t('spinningButton') : t('spinButton')}
                  </button>
                  <button
                    type="button"
                    onClick={handleInstantPick}
                    disabled={isSpinning || activePool.length === 0}
                    className="rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-800 hover:bg-neutral-50 disabled:opacity-50 transition-colors"
                  >
                    {t('instantPickButton')}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 2: BRACKET DUEL */}
          {mode === 'bracket' && (
            <div className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-6 space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 dir="auto" className="text-base font-bold text-neutral-900">
                  {t('bracketHeading')}
                </h3>
                <button
                  type="button"
                  onClick={handleStartBracket}
                  className="rounded-lg border border-primary-200 bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-100"
                >
                  {bracketState ? t('bracketRestartButton') : t('bracketStartButton')}
                </button>
              </div>

              {!bracketState ? (
                <div className="rounded-xl border border-dashed border-neutral-300 p-6 text-center space-y-3">
                  <p dir="auto" className="text-sm text-neutral-600">
                    {t('bracketEmptyHint')}
                  </p>
                  <button
                    type="button"
                    onClick={handleStartBracket}
                    className="rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
                  >
                    {t('bracketStartButton')}
                  </button>
                </div>
              ) : bracketState.champion ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5 text-center space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                    {t('bracketChampionBadge')}
                  </div>
                  <div dir="auto" className="text-xl font-bold text-neutral-900 break-words">
                    {getSpotName(bracketState.champion)}
                  </div>
                  <div className="text-xs text-neutral-600">
                    {t(`cuisines.${bracketState.champion.cuisine}`)} ·{' '}
                    <span dir="ltr">{bracketState.champion.budget}</span>
                  </div>
                </div>
              ) : currentMatchup ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-neutral-500">
                    <span>
                      {t('bracketRoundProgress', {
                        round: bracketState.round,
                        remaining: bracketState.currentRound.length,
                      })}
                    </span>
                    <button
                      type="button"
                      onClick={handleRandomBracketTiebreaker}
                      className="text-primary-700 hover:underline font-semibold"
                    >
                      {t('bracketTiebreakerButton')}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {currentMatchup.map((contender) => (
                      <button
                        key={contender.id}
                        type="button"
                        onClick={() => handlePickBracketWinner(contender)}
                        className="rounded-xl border-2 border-neutral-200 bg-neutral-50/60 p-4 text-start hover:border-primary-500 hover:bg-primary-50/40 transition-colors space-y-2 min-w-0"
                      >
                        <div dir="auto" className="text-base font-bold text-neutral-900 break-words">
                          {getSpotName(contender)}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-600">
                          <span className="rounded bg-white px-2 py-0.5 border border-neutral-200">
                            {t(`cuisines.${contender.cuisine}`)}
                          </span>
                          <span
                            dir="ltr"
                            className="rounded bg-white px-2 py-0.5 border border-neutral-200 font-semibold"
                          >
                            {contender.budget}
                          </span>
                        </div>
                        <div className="text-xs font-semibold text-primary-700 pt-1">
                          {t('bracketChooseThis')}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {/* STAGE 3: 5-2-1 VETO MODE */}
          {mode === 'veto' && (
            <div className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-6 space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 dir="auto" className="text-base font-bold text-neutral-900">
                  {t('vetoHeading')}
                </h3>
                <button
                  type="button"
                  onClick={handleStartVeto}
                  className="rounded-lg border border-primary-200 bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-100"
                >
                  {vetoState ? t('vetoRedealButton') : t('vetoStartButton')}
                </button>
              </div>

              {!vetoState ? (
                <div className="rounded-xl border border-dashed border-neutral-300 p-6 text-center space-y-3">
                  <p dir="auto" className="text-sm text-neutral-600">
                    {t('vetoEmptyHint')}
                  </p>
                  <button
                    type="button"
                    onClick={handleStartVeto}
                    className="rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
                  >
                    {t('vetoStartButton')}
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-neutral-50 px-3.5 py-2.5 text-xs sm:text-sm text-neutral-700">
                    <span dir="auto" className="font-medium">
                      {vetoState.winner
                        ? t('vetoPhaseDone')
                        : vetoAlive.length > 2
                          ? t('vetoPhaseTrim', { remaining: vetoAlive.length })
                          : t('vetoPhaseFinal')}
                    </span>
                    {!vetoState.winner && vetoAlive.length > 2 && (
                      <button
                        type="button"
                        onClick={handleAutoVetoStep}
                        className="text-xs font-semibold text-primary-700 hover:underline"
                      >
                        {t('vetoAutoDropButton')}
                      </button>
                    )}
                    {!vetoState.winner && vetoAlive.length <= 2 && (
                      <button
                        type="button"
                        onClick={handleRandomVetoFinal}
                        className="text-xs font-semibold text-primary-700 hover:underline"
                      >
                        {t('vetoRandomFinalButton')}
                      </button>
                    )}
                  </div>

                  <div className="space-y-2">
                    {vetoState.candidates.map((spot) => {
                      const vetoed = vetoState.vetoedIds.includes(spot.id);
                      const isWinner = vetoState.winner?.id === spot.id;
                      const inFinalTwo = !vetoed && vetoAlive.length <= 2 && !vetoState.winner;

                      return (
                        <div
                          key={spot.id}
                          className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 transition-colors ${
                            isWinner
                              ? 'border-emerald-500 bg-emerald-50'
                              : vetoed
                                ? 'border-neutral-200 bg-neutral-50 opacity-55'
                                : 'border-neutral-200 bg-white'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div
                              dir="auto"
                              className={`text-sm font-semibold break-words ${
                                vetoed ? 'line-through text-neutral-500' : 'text-neutral-900'
                              }`}
                            >
                              {getSpotName(spot)}
                            </div>
                            <div className="text-xs text-neutral-500">
                              {t(`cuisines.${spot.cuisine}`)} · <span dir="ltr">{spot.budget}</span>
                            </div>
                          </div>

                          {!vetoState.winner && (
                            <div className="flex items-center gap-2 shrink-0">
                              {inFinalTwo ? (
                                <button
                                  type="button"
                                  onClick={() => handleFinalizeVeto(spot)}
                                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                                >
                                  {t('vetoSelectFinalButton')}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleToggleVeto(spot.id)}
                                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                                    vetoed
                                      ? 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
                                      : 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                                  }`}
                                >
                                  {vetoed ? t('vetoUndoButton') : t('vetoButton')}
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* LIVE RESULT CARD */}
          <div
            aria-live="polite"
            className="rounded-2xl border border-primary-200 bg-primary-50/40 p-4 sm:p-5 space-y-3 min-w-0"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-primary-700">
                {t('resultLabel')}
              </span>
              {selectedSpot && (
                <button
                  type="button"
                  onClick={handleCopyResult}
                  className="rounded-lg border border-primary-200 bg-white px-2.5 py-1 text-xs font-medium text-primary-700 hover:bg-primary-50"
                >
                  {copiedResult ? t('copiedButton') : t('copyButton')}
                </button>
              )}
            </div>

            {selectedSpot ? (
              <div className="space-y-2.5 min-w-0">
                <div dir="auto" className="text-xl sm:text-2xl font-bold text-neutral-900 break-words">
                  {getSpotName(selectedSpot)}
                </div>
                <div className="flex flex-wrap gap-1.5 text-xs">
                  <span className="rounded-full bg-white border border-primary-200 px-2.5 py-0.5 font-medium text-primary-800">
                    {t(`cuisines.${selectedSpot.cuisine}`)}
                  </span>
                  <span
                    dir="ltr"
                    className="rounded-full bg-white border border-neutral-200 px-2.5 py-0.5 font-semibold text-neutral-800"
                  >
                    {selectedSpot.budget}
                  </span>
                  {selectedSpot.styles.map((st) => (
                    <span
                      key={st}
                      className="rounded-full bg-white border border-neutral-200 px-2.5 py-0.5 text-neutral-700"
                    >
                      {t(`styles.${st}`)}
                    </span>
                  ))}
                  {selectedSpot.dietary.map((d) => (
                    <span
                      key={d}
                      className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-emerald-800"
                    >
                      {t(`dietary.${d}`)}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <p dir="auto" className="text-sm text-neutral-600">
                {t('emptyResultHint')}
              </p>
            )}
          </div>

          {/* RECENT PICKS HISTORY */}
          {historyRecords.length > 0 && (
            <div className="rounded-xl border border-neutral-200 bg-white p-4 space-y-2.5 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  {t('historyHeading', { count: historyRecords.length })}
                </span>
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="text-xs font-medium text-neutral-500 hover:text-red-600"
                >
                  {t('clearHistoryButton')}
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {historyRecords.slice(0, 8).map((item) => (
                  <span
                    key={item.id}
                    dir="auto"
                    className="rounded-lg bg-neutral-100 px-2.5 py-1 text-xs text-neutral-700 break-words"
                  >
                    {item.label}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
