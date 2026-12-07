'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { randomInt, shuffle } from '@/utils/random';
import { csvCell } from '@/utils/download';
import { StateFacts } from './StateFacts';
import { TileMap } from './TileMap';
import {
  DC_CODE,
  PLACES,
  REGIONS,
  REGION_COUNTS,
  type Region,
  type StateTexts,
  type UsState,
} from './states';

const MIN_COUNT = 1;
const MAX_COUNT = 50;
const HISTORY_SIZE = 10;
const ROLL_DURATION_MS = 900;
const ROLL_TICK_MS = 75;

/** facts：直接显示全部资料；capital：看州名猜首府；state：看首府猜州名 */
type Mode = 'facts' | 'capital' | 'state';

interface HistoryEntry {
  id: number;
  states: UsState[];
}

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

const codesOf = (states: UsState[]) => new Set(states.map((state) => state.code));

export function StateGenerator() {
  const t = useTranslations('tools.stateGenerator.ui');
  const texts = t.raw('states') as StateTexts;

  // 设置
  const [regions, setRegions] = useState<Region[]>([...REGIONS]);
  const [includeDc, setIncludeDc] = useState(false);
  const [count, setCount] = useState(1);
  const [excludeDrawn, setExcludeDrawn] = useState(false);
  const [mode, setMode] = useState<Mode>('facts');

  // 结果
  const [result, setResult] = useState<UsState[] | null>(null);
  const [preview, setPreview] = useState<UsState[] | null>(null);
  const [drawn, setDrawn] = useState<ReadonlySet<string>>(() => new Set<string>());
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(() => new Set<string>());
  const [inspected, setInspected] = useState<UsState | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  const timersRef = useRef<{ interval?: number; timeout?: number }>({});
  const historyIdRef = useRef(0);

  const isRolling = preview !== null;
  const shown = preview ?? result;

  // 华盛顿特区没有首府，测验模式下不参与抽取
  const pool = useMemo(
    () =>
      PLACES.filter(
        (place) =>
          regions.includes(place.region) &&
          (place.code !== DC_CODE || (includeDc && mode === 'facts'))
      ),
    [regions, includeDc, mode]
  );
  const available = useMemo(() => pool.filter((state) => !drawn.has(state.code)), [pool, drawn]);

  // 测验模式下还没揭晓答案的州
  const unanswered = useMemo(
    () =>
      mode === 'facts'
        ? new Set<string>()
        : codesOf(
            (result ?? []).filter((state) => state.code !== DC_CODE && !revealed.has(state.code))
          ),
    [mode, result, revealed]
  );
  // “猜州名”时，未揭晓的州不能在地图和历史里露出答案
  const isNameHidden = (code: string) => mode === 'state' && unanswered.has(code);

  const poolCodes = useMemo(() => codesOf(pool), [pool]);
  const highlighted = codesOf((shown ?? []).filter((state) => isRolling || !isNameHidden(state.code)));
  const drawnOnMap = new Set(Array.from(drawn).filter((code) => !isNameHidden(code)));

  const stopTimers = () => {
    window.clearInterval(timersRef.current.interval);
    window.clearTimeout(timersRef.current.timeout);
    timersRef.current = {};
  };

  useEffect(() => stopTimers, []);

  const nameOf = (state: UsState) => texts[state.code].name;
  const capitalOf = (state: UsState) => texts[state.code].capital ?? '';
  const regionOf = (state: UsState) => t(`regions.${state.region}`);

  const toggleRegion = (region: Region) => {
    setError(null);
    setRegions((current) =>
      current.includes(region)
        ? current.filter((item) => item !== region)
        : REGIONS.filter((item) => item === region || current.includes(item))
    );
  };

  const handleModeChange = (next: Mode) => {
    setMode(next);
    setRevealed(new Set());
    setError(null);
  };

  const handleExcludeToggle = (checked: boolean) => {
    setExcludeDrawn(checked);
    // 打开时把当前结果也算作已抽中
    setDrawn(checked && result ? codesOf(result) : new Set());
    setError(null);
  };

  const resetDrawn = () => {
    setDrawn(new Set());
    setError(null);
  };

  const finish = (picked: UsState[]) => {
    stopTimers();
    setPreview(null);
    setResult(picked);
    setRevealed(new Set());
    if (excludeDrawn) {
      setDrawn((current) => new Set([...Array.from(current), ...picked.map((state) => state.code)]));
    }
    historyIdRef.current += 1;
    const entry = { id: historyIdRef.current, states: picked };
    setHistory((current) => [entry, ...current].slice(0, HISTORY_SIZE));
  };

  const handleGenerate = () => {
    if (isRolling) return;
    if (pool.length === 0) {
      setError(t('errorNoRegion'));
      return;
    }
    if (available.length === 0) {
      setError(t('errorNoneLeft'));
      return;
    }
    if (count > available.length) {
      setError(t('errorTooMany', { available: available.length }));
      return;
    }
    setError(null);
    setInspected(null);

    // 不重复：洗牌后取前 count 个
    const picked = shuffle(available).slice(0, count);
    if (prefersReducedMotion()) {
      finish(picked);
      return;
    }

    const randomPreview = () =>
      count === 1 ? [available[randomInt(available.length)]] : shuffle(available).slice(0, count);
    setPreview(randomPreview());
    timersRef.current.interval = window.setInterval(() => setPreview(randomPreview()), ROLL_TICK_MS);
    timersRef.current.timeout = window.setTimeout(() => finish(picked), ROLL_DURATION_MS);
  };

  const handleClear = () => {
    stopTimers();
    setPreview(null);
    setResult(null);
    setRevealed(new Set());
    setInspected(null);
    setError(null);
  };

  const toggleReveal = (code: string) => {
    setRevealed((current) => {
      const next = new Set(current);
      if (!next.delete(code)) next.add(code);
      return next;
    });
  };

  const describe = (state: UsState) => {
    const capital = capitalOf(state);
    const details = [capital && `${t('capitalLabel')}: ${capital}`, regionOf(state)].filter(Boolean);
    return `${nameOf(state)} (${state.code}) – ${details.join(', ')}`;
  };

  const toPlainText = (): string => {
    if (!result) return '';
    if (result.length === 1) return describe(result[0]);
    return result.map((state, index) => `${index + 1}. ${describe(state)}`).join('\n');
  };

  const toCsv = (): string => {
    if (!result) return '';
    const header = [
      t('stateLabel'),
      t('codeLabel'),
      t('capitalLabel'),
      t('largestCityLabel'),
      t('regionLabel'),
      t('csvYear'),
      t('csvOrder'),
      t('nicknameLabel'),
    ];
    const rows = result.map((state) => [
      nameOf(state),
      state.code,
      capitalOf(state),
      texts[state.code].largestCity ?? '',
      regionOf(state),
      String(state.year ?? ''),
      String(state.order ?? ''),
      texts[state.code].nickname,
    ]);
    return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
  };

  const isAllSelected = regions.length === REGIONS.length;
  const questionText = mode === 'state' ? t('questionState') : t('questionCapital');
  const single = shown?.length === 1 ? shown[0] : null;
  const cardMotion = `transition duration-300 motion-reduce:transition-none ${
    isRolling ? 'scale-95 opacity-70' : 'scale-100 opacity-100'
  }`;

  const chipClass = (isActive: boolean) =>
    `px-3 py-1.5 text-sm rounded-full border transition-colors ${
      isActive
        ? 'bg-primary-50 border-primary-300 text-primary-700 font-medium'
        : 'bg-white border-neutral-200 text-neutral-500 hover:border-primary-300'
    }`;

  const renderRevealButton = (state: UsState, className = '') =>
    mode !== 'facts' &&
    !isRolling &&
    state.code !== DC_CODE && (
      <button
        type="button"
        onClick={() => toggleReveal(state.code)}
        className={`btn btn-secondary text-sm ${className}`}
      >
        {unanswered.has(state.code) ? t('revealButton') : t('hideButton')}
      </button>
    );

  const renderSingle = (state: UsState) => {
    const isQuestion = !isRolling && unanswered.has(state.code);
    // 动画期间与提问时，“猜州名”模式只显示首府
    const showsCapital = mode === 'state' && state.code !== DC_CODE && (isRolling || isQuestion);
    return (
      <div className="min-h-[328px] flex items-center justify-center">
        <div className={`w-full bg-white rounded-xl shadow-sm p-5 text-center ${cardMotion}`}>
          {!showsCapital && (
            <p className="mb-2 inline-block rounded-full bg-primary-50 px-3 py-1 text-sm font-semibold text-primary-700">
              {state.code}
            </p>
          )}
          <p dir="auto" className="text-3xl font-semibold text-neutral-900 break-words">
            {showsCapital ? capitalOf(state) : nameOf(state)}
          </p>
          {!showsCapital && nameOf(state) !== state.english && (
            <p lang="en" dir="ltr" className="mt-1 text-sm text-neutral-500">
              {state.english}
            </p>
          )}
          {isQuestion && <p className="mt-3 text-neutral-600">{questionText}</p>}
          {!isRolling && !isQuestion && (
            <StateFacts state={state} text={texts[state.code]} className="mt-4" />
          )}
          {renderRevealButton(state, 'mt-4 py-2 px-4')}
        </div>
      </div>
    );
  };

  const renderList = (states: UsState[]) => (
    // 抽很多个时在框内滚动，避免地图被推得太远
    <div tabIndex={0} role="group" aria-label={t('resultsTitle')} className="max-h-[328px] overflow-y-auto">
      <ol className="space-y-2">
        {states.map((state, index) => {
          const isQuestion = !isRolling && unanswered.has(state.code);
          const showsCapital = mode === 'state' && state.code !== DC_CODE && (isRolling || isQuestion);
          const details = [capitalOf(state), regionOf(state)].filter(Boolean).join(' · ');
          return (
            <li
              key={isRolling ? index : state.code}
              className={`bg-white rounded-lg px-3 py-2 shadow-sm flex items-center gap-3 ${cardMotion}`}
            >
              <span className="w-6 shrink-0 text-xs text-neutral-400">{index + 1}.</span>
              <div className="min-w-0 flex-1">
                <p dir="auto" className="font-medium text-neutral-900 break-words text-start">
                  {showsCapital ? capitalOf(state) : `${nameOf(state)} (${state.code})`}
                </p>
                <p dir="auto" className="text-xs text-neutral-500 break-words text-start">
                  {isQuestion || (isRolling && mode !== 'facts') ? questionText : details}
                </p>
              </div>
              {renderRevealButton(state, 'shrink-0 py-1.5 px-3')}
            </li>
          );
        })}
      </ol>
    </div>
  );

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div className="grid gap-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
        {/* 设置 */}
        <div className="min-w-0 lg:col-span-5 xl:col-span-4 space-y-5">
          <fieldset className="space-y-2">
            <legend className="block text-sm font-medium text-neutral-700">{t('regionsLabel')}</legend>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={isAllSelected}
                onClick={() => {
                  setError(null);
                  setRegions([...REGIONS]);
                }}
                className={
                  isAllSelected
                    ? 'px-3 py-1.5 text-sm rounded-full border transition-colors bg-primary-600 border-primary-600 text-white'
                    : chipClass(false)
                }
              >
                {t('allRegions')}
              </button>
              {REGIONS.map((region) => (
                <button
                  key={region}
                  type="button"
                  aria-pressed={regions.includes(region)}
                  onClick={() => toggleRegion(region)}
                  className={chipClass(regions.includes(region))}
                >
                  {t(`regions.${region}`)}{' '}
                  <span className="text-xs opacity-70">({REGION_COUNTS[region]})</span>
                </button>
              ))}
            </div>
          </fieldset>

          <NumberStepper
            label={t('countLabel')}
            value={count}
            onChange={(next) => {
              setCount(Math.round(next));
              setError(null);
            }}
            min={MIN_COUNT}
            max={MAX_COUNT}
          />

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isRolling}
              className="btn btn-primary flex-1 sm:flex-none disabled:opacity-70"
            >
              {result ? t('regenerateButton') : t('generateButton')}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="btn btn-secondary flex-1 sm:flex-none hover:text-red-600"
            >
              {t('clearButton')}
            </button>
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="space-y-3">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={excludeDrawn}
                disabled={isRolling}
                onChange={(event) => handleExcludeToggle(event.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-primary-600"
              />
              <span className="text-sm font-medium text-neutral-700">{t('excludeLabel')}</span>
            </label>
            <div>
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeDc}
                  onChange={(event) => {
                    setIncludeDc(event.target.checked);
                    setError(null);
                  }}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-primary-600"
                />
                <span className="text-sm font-medium text-neutral-700">{t('includeDcLabel')}</span>
              </label>
              {includeDc && <p className="mt-1 ps-8 text-sm text-neutral-500">{t('includeDcHint')}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-neutral-500">
              <span>{t('poolCount', { count: available.length })}</span>
              {drawn.size > 0 && (
                <button
                  type="button"
                  onClick={resetDrawn}
                  disabled={isRolling}
                  className="text-primary-700 hover:text-primary-800 underline underline-offset-2"
                >
                  {t('resetDrawnButton')}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 结果与地图 */}
        <div className="min-w-0 lg:col-span-7 xl:col-span-8 lg:row-span-2 space-y-5">
          <OptionToggle
            label={t('modeLabel')}
            value={mode}
            options={[
              { value: 'facts', label: t('modeFacts') },
              { value: 'capital', label: t('modeCapital') },
              { value: 'state', label: t('modeState') },
            ]}
            onChange={handleModeChange}
          />

          <div className="grid gap-6 xl:grid-cols-2">
            <div className="min-w-0 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
                {unanswered.size > 1 && !isRolling && (
                  <button
                    type="button"
                    onClick={() => setRevealed(codesOf(result ?? []))}
                    className="text-sm text-primary-700 hover:text-primary-800 underline underline-offset-2"
                  >
                    {t('revealAllButton')}
                  </button>
                )}
              </div>
              <div
                className="min-h-[360px] bg-neutral-50 rounded-lg p-4"
                aria-live="polite"
                aria-busy={isRolling}
              >
                {single && renderSingle(single)}
                {shown && !single && renderList(shown)}
                {!shown && (
                  <div className="h-[328px] flex items-center justify-center text-center text-neutral-500 px-4">
                    {t('empty')}
                  </div>
                )}
              </div>
              {result && !isRolling && (
                <ResultToolbar
                  getText={toPlainText}
                  getCsv={toCsv}
                  fileName="random_us_states"
                  labels={{
                    copy: t('copyButton'),
                    copied: t('copied'),
                    exportTxt: t('exportTxt'),
                    exportCsv: t('exportCsv'),
                  }}
                />
              )}
            </div>

            <div className="min-w-0 space-y-3">
              <h3 className="text-lg font-medium text-neutral-900">{t('mapTitle')}</h3>
              <TileMap
                texts={texts}
                activeCodes={poolCodes}
                highlighted={highlighted}
                drawn={drawnOnMap}
                inspected={inspected?.code ?? null}
                onInspect={(code) =>
                  setInspected((current) =>
                    current?.code === code
                      ? null
                      : PLACES.find((place) => place.code === code) ?? null
                  )
                }
              />
              <div className="min-h-[60px]" aria-live="polite">
                {inspected ? (
                  <div className="rounded-lg border border-neutral-200 p-4">
                    <p className="mb-2 font-semibold text-neutral-900">
                      {nameOf(inspected)} ({inspected.code})
                    </p>
                    <StateFacts state={inspected} text={texts[inspected.code]} />
                  </div>
                ) : (
                  <p dir="auto" className="text-sm text-neutral-500">{t('mapHint')}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 历史 */}
        <div className="min-w-0 lg:col-span-5 xl:col-span-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-medium text-neutral-700">{t('historyTitle')}</h3>
            {history.length > 0 && (
              <button
                type="button"
                onClick={() => setHistory([])}
                className="text-sm text-neutral-500 hover:text-red-600 underline underline-offset-2"
              >
                {t('clearHistory')}
              </button>
            )}
          </div>
          {history.length > 0 ? (
            <ol className="divide-y divide-neutral-100 rounded-lg border border-neutral-100">
              {history.map((entry) => (
                <li key={entry.id} className="px-3 py-2 text-sm text-neutral-700">
                  <span dir="auto" className="line-clamp-3 break-words">
                    {entry.states
                      .map((state) => (isNameHidden(state.code) ? capitalOf(state) : nameOf(state)))
                      .join(', ')}
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-neutral-500">{t('historyEmpty', { max: HISTORY_SIZE })}</p>
          )}
        </div>
      </div>
    </div>
  );
}
