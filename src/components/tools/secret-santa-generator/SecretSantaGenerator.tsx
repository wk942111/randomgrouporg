'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NameListInput } from '../shared/NameListInput';
import { ResultToolbar } from '../shared/ResultToolbar';
import { parseLines } from '@/utils/random';
import { copyText, csvCell } from '@/utils/download';
import { RevealCard } from './RevealCard';
import {
  REVEAL_HASH_PREFIX,
  decodeReveal,
  dedupeNames,
  drawSecretSanta,
  encodeReveal,
  isRuleActive,
  revealHash,
  type Assignment,
  type ExclusionRule,
  type RevealPayload,
} from './secretSanta';

const MIN_PARTICIPANTS = 3;
const SETUP_STORAGE_KEY = 'secretSanta.setup';
const BUDGET_MAX_LENGTH = 40;
const NOTES_MAX_LENGTH = 300;

// 服务端没有 useLayoutEffect，用 useEffect 代替，避免警告
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

type RevealState = { mode: 'organizer' } | { mode: 'reveal'; payload: RevealPayload | null };

interface SavedSetup {
  names?: string;
  rules?: ExclusionRule[];
  budget?: string;
  date?: string;
  notes?: string;
}

interface DrawSnapshot {
  assignments: Assignment[];
  /** 抽签时的名单与规则，用于判断结果是否已过期 */
  key: string;
  baseUrl: string;
}

/** 读取揭晓链接携带的信息，并记在历史记录中以便刷新后还原 */
function readReveal(): RevealState {
  const token = revealHash.read();
  if (token === null) return { mode: 'organizer' };
  revealHash.remember(token);
  return { mode: 'reveal', payload: decodeReveal(token) };
}

function snapshotKey(names: string[], rules: ExclusionRule[]): string {
  const activeRules = rules
    .filter((rule) => isRuleActive(rule, names))
    .map((rule) => `${rule.from}>${rule.to}>${rule.both ? 1 : 0}`);
  return JSON.stringify([names, activeRules]);
}

export function SecretSantaGenerator() {
  const t = useTranslations('tools.secretSanta.ui');
  const fieldId = useId();

  const [revealState, setRevealState] = useState<RevealState>({ mode: 'organizer' });
  const [text, setText] = useState('');
  const [rules, setRules] = useState<ExclusionRule[]>([]);
  const [ruleFrom, setRuleFrom] = useState('');
  const [ruleTo, setRuleTo] = useState('');
  const [ruleBoth, setRuleBoth] = useState(true);
  const [budget, setBudget] = useState('');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [draw, setDraw] = useState<DrawSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<number | 'all' | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const ruleIdRef = useRef(0);
  const copiedTimerRef = useRef<number | null>(null);

  const { unique: names, duplicates } = dedupeNames(parseLines(text));
  const currentKey = snapshotKey(names, rules);
  const isStale = draw !== null && draw.key !== currentKey;

  // 挂载时（绘制前）检查是否通过揭晓链接打开；打开后再粘贴链接、前进后退时同样处理
  useIsomorphicLayoutEffect(() => {
    const updateReveal = () => setRevealState(readReveal());
    updateReveal();
    window.addEventListener('hashchange', updateReveal);
    window.addEventListener('popstate', updateReveal);
    return () => {
      window.removeEventListener('hashchange', updateReveal);
      window.removeEventListener('popstate', updateReveal);
    };
  }, []);

  // 读取本地保存的设置（不保存抽签结果）
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SETUP_STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as SavedSetup;
        if (typeof saved.names === 'string') setText(saved.names);
        if (Array.isArray(saved.rules)) {
          const validRules = saved.rules.filter(
            (rule) => rule && typeof rule.from === 'string' && typeof rule.to === 'string'
          );
          validRules.forEach((rule) => {
            ruleIdRef.current = Math.max(ruleIdRef.current, Number(rule.id) || 0);
          });
          setRules(validRules.map((rule) => ({ ...rule, both: Boolean(rule.both) })));
        }
        if (typeof saved.budget === 'string') setBudget(saved.budget);
        if (typeof saved.date === 'string') setDate(saved.date);
        if (typeof saved.notes === 'string') setNotes(saved.notes);
      }
    } catch {
      // 存储不可用或内容损坏时忽略
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      const setup: SavedSetup = { names: text, rules, budget, date, notes };
      window.localStorage.setItem(SETUP_STORAGE_KEY, JSON.stringify(setup));
    } catch {
      // 存储不可用时忽略
    }
  }, [text, rules, budget, date, notes, isLoaded]);

  useEffect(
    () => () => {
      if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
    },
    []
  );

  const handleOrganize = () => {
    revealHash.forget();
    setRevealState({ mode: 'organizer' });
    window.scrollTo({ top: 0 });
  };

  if (revealState.mode === 'reveal') {
    return <RevealCard payload={revealState.payload} onOrganize={handleOrganize} />;
  }

  // 名单改动后，下拉框里已不存在的名字视为未选择
  const fromValue = names.includes(ruleFrom) ? ruleFrom : '';
  const toValue = names.includes(ruleTo) && ruleTo !== fromValue ? ruleTo : '';
  const ruleExists = rules.some(
    (rule) =>
      (rule.from === fromValue && rule.to === toValue) ||
      (rule.both && rule.from === toValue && rule.to === fromValue)
  );
  const canAddRule = fromValue !== '' && toValue !== '' && !ruleExists;

  const handleAddRule = () => {
    if (!canAddRule) return;
    ruleIdRef.current += 1;
    setRules((current) => [...current, { id: ruleIdRef.current, from: fromValue, to: toValue, both: ruleBoth }]);
    setRuleTo('');
    setError(null);
  };

  const handleRemoveRule = (id: number) => {
    setRules((current) => current.filter((rule) => rule.id !== id));
    setError(null);
  };

  const handleDraw = () => {
    setCopied(null);
    if (names.length < MIN_PARTICIPANTS) {
      setError(t('errorNotEnough', { min: MIN_PARTICIPANTS }));
      setDraw(null);
      return;
    }
    const result = drawSecretSanta(names, rules);
    if (!result.ok) {
      setDraw(null);
      if (result.reason === 'noOptions') setError(t('errorNoOptions', { name: result.name }));
      else if (result.reason === 'noGiver') setError(t('errorNoGiver', { name: result.name }));
      else setError(t('errorImpossible'));
      return;
    }
    setError(null);
    setDraw({
      assignments: result.assignments,
      key: currentKey,
      baseUrl: `${window.location.origin}${window.location.pathname}`,
    });
  };

  const handleSample = () => {
    setText(t('sampleNames'));
    setError(null);
  };

  const handleClear = () => {
    setText('');
    setRules([]);
    setRuleFrom('');
    setRuleTo('');
    setBudget('');
    setDate('');
    setNotes('');
    setDraw(null);
    setError(null);
    setCopied(null);
  };

  const linkFor = (assignment: Assignment): string => {
    if (!draw) return '';
    const hash = encodeReveal({
      g: assignment.giver,
      r: assignment.receiver,
      b: budget.trim() || undefined,
      d: date || undefined,
      n: notes.trim() || undefined,
    });
    return `${draw.baseUrl}${REVEAL_HASH_PREFIX}${hash}`;
  };

  const markCopied = (target: number | 'all') => {
    setCopied(target);
    if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
    copiedTimerRef.current = window.setTimeout(() => setCopied(null), 2000);
  };

  const handleCopyLink = async (index: number) => {
    if (!draw) return;
    if (await copyText(linkFor(draw.assignments[index]))) markCopied(index);
  };

  const handleCopyAll = async () => {
    if (!draw) return;
    const lines = draw.assignments.map((assignment) => `${assignment.giver}: ${linkFor(assignment)}`);
    if (await copyText(lines.join('\n'))) markCopied('all');
  };

  const pairingsText = (): string =>
    draw ? draw.assignments.map(({ giver, receiver }) => `${giver} → ${receiver}`).join('\n') : '';

  const pairingsCsv = (): string => {
    if (!draw) return '';
    const header = [t('tableGiver'), t('tableReceiver')].map(csvCell).join(',');
    const rows = draw.assignments.map(({ giver, receiver }) => [giver, receiver].map(csvCell).join(','));
    return [header, ...rows].join('\n');
  };

  const ruleLabel = (rule: ExclusionRule) =>
    rule.both
      ? t('ruleTextBoth', { from: rule.from, to: rule.to })
      : t('ruleText', { from: rule.from, to: rule.to });

  const selectClass = 'input-field py-2 text-sm bg-white min-w-0';

  return (
    <div className="card p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 参与者与设置 */}
        <div className="lg:w-2/5 space-y-6 min-w-0">
          <div className="space-y-2">
            <NameListInput
              label={t('participantsLabel')}
              value={text}
              onChange={setText}
              placeholder={t('placeholder')}
              countLabel={t('lineCount', { count: names.length })}
              minHeightClass="min-h-[180px]"
            />
            <button
              type="button"
              onClick={handleSample}
              className="text-sm text-primary-600 hover:text-primary-700 underline underline-offset-2"
            >
              {t('sampleButton')}
            </button>
            {duplicates.length > 0 && (
              <p className="text-sm text-amber-700 break-words">
                {t('duplicatesNote', { names: duplicates.join(', ') })}
              </p>
            )}
          </div>

          {/* 排除规则 */}
          <fieldset className="space-y-3">
            <legend className="block text-sm font-medium text-neutral-700">{t('exclusionsTitle')}</legend>
            <p className="text-sm text-neutral-500">{t('exclusionsHint')}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1 min-w-0">
                <label htmlFor={`${fieldId}-from`} className="block text-xs text-neutral-500">
                  {t('ruleFromLabel')}
                </label>
                <select
                  id={`${fieldId}-from`}
                  value={fromValue}
                  onChange={(event) => setRuleFrom(event.target.value)}
                  className={selectClass}
                >
                  <option value="">{t('selectPlaceholder')}</option>
                  {names.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1 min-w-0">
                <label htmlFor={`${fieldId}-to`} className="block text-xs text-neutral-500">
                  {t('ruleToLabel')}
                </label>
                <select
                  id={`${fieldId}-to`}
                  value={toValue}
                  onChange={(event) => setRuleTo(event.target.value)}
                  className={selectClass}
                >
                  <option value="">{t('selectPlaceholder')}</option>
                  {names
                    .filter((name) => name !== fromValue)
                    .map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                </select>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={ruleBoth}
                  onChange={(event) => setRuleBoth(event.target.checked)}
                  className="h-4 w-4 accent-primary-600"
                />
                {t('ruleBothLabel')}
              </label>
              <button
                type="button"
                onClick={handleAddRule}
                disabled={!canAddRule}
                className="btn btn-secondary text-sm py-2 px-4 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {t('addRuleButton')}
              </button>
            </div>
            {names.length < 2 && <p className="text-xs text-neutral-400">{t('rulesNeedNames')}</p>}
            {rules.length > 0 && (
              <ul className="space-y-2">
                {rules.map((rule) => {
                  const active = isRuleActive(rule, names);
                  return (
                    <li
                      key={rule.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2"
                    >
                      <span className={`text-sm break-words min-w-0 ${active ? 'text-neutral-800' : 'text-neutral-400 line-through'}`}>
                        {ruleLabel(rule)}
                        {!active && <span className="ml-2 text-xs no-underline">({t('ruleInactive')})</span>}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveRule(rule.id)}
                        aria-label={`${t('removeRule')}: ${ruleLabel(rule)}`}
                        className="shrink-0 text-sm text-neutral-500 hover:text-red-600 underline underline-offset-2"
                      >
                        {t('removeRule')}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </fieldset>

          {/* 可选信息 */}
          <fieldset className="space-y-3">
            <legend className="block text-sm font-medium text-neutral-700">{t('detailsTitle')}</legend>
            <p className="text-sm text-neutral-500">{t('detailsHint')}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1 min-w-0">
                <label htmlFor={`${fieldId}-budget`} className="block text-xs text-neutral-500">
                  {t('budgetLabel')}
                </label>
                <input
                  id={`${fieldId}-budget`}
                  type="text"
                  value={budget}
                  maxLength={BUDGET_MAX_LENGTH}
                  onChange={(event) => setBudget(event.target.value)}
                  placeholder={t('budgetPlaceholder')}
                  className="input-field py-2 text-sm"
                />
              </div>
              <div className="space-y-1 min-w-0">
                <label htmlFor={`${fieldId}-date`} className="block text-xs text-neutral-500">
                  {t('dateLabel')}
                </label>
                <input
                  id={`${fieldId}-date`}
                  type="date"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  className="input-field py-2 text-sm min-w-0"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label htmlFor={`${fieldId}-notes`} className="block text-xs text-neutral-500">
                {t('notesLabel')}
              </label>
              <textarea
                id={`${fieldId}-notes`}
                value={notes}
                maxLength={NOTES_MAX_LENGTH}
                onChange={(event) => setNotes(event.target.value)}
                placeholder={t('notesPlaceholder')}
                className="input-field min-h-[80px] text-sm resize-y"
              />
            </div>
          </fieldset>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 break-words">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={handleDraw} className="btn btn-primary flex-1 sm:flex-none">
              {draw ? t('redrawButton') : t('drawButton')}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="btn btn-secondary flex-1 sm:flex-none hover:text-red-600"
            >
              {t('clearButton')}
            </button>
          </div>
        </div>

        {/* 结果 */}
        <div className="lg:w-3/5 space-y-4 min-w-0" aria-live="polite">
          <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>

          {draw ? (
            <div className="space-y-4">
              {isStale && (
                <p className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800">
                  {t('staleNote')}
                </p>
              )}

              <div className="rounded-lg bg-neutral-50 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-medium text-neutral-900">{t('linksTitle')}</h3>
                  <button type="button" onClick={handleCopyAll} className="btn btn-primary text-sm py-2 px-4">
                    {copied === 'all' ? t('copiedAll') : t('copyAll')}
                  </button>
                </div>
                <p className="text-sm text-neutral-600">{t('linksHint')}</p>
                <ul className="space-y-2">
                  {draw.assignments.map((assignment, index) => (
                    <li
                      key={assignment.giver}
                      className="flex flex-col sm:flex-row sm:items-center gap-2 rounded-lg bg-white p-3 shadow-sm min-w-0"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-neutral-900 break-words">{assignment.giver}</p>
                        <p className="truncate font-mono text-xs text-neutral-400" aria-hidden="true">
                          {linkFor(assignment)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyLink(index)}
                        aria-label={t('copyLinkFor', { name: assignment.giver })}
                        className="btn btn-secondary text-sm py-2 px-4 shrink-0"
                      >
                        {copied === index ? t('copied') : t('copyLink')}
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-amber-700">{t('linksWarning')}</p>
              </div>

              <details className="rounded-lg border border-neutral-200 group">
                <summary className="cursor-pointer select-none px-4 py-3 text-sm font-medium text-neutral-700 hover:text-neutral-900">
                  {t('spoilerSummary')}
                </summary>
                <div className="border-t border-neutral-200 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm text-neutral-500">{t('spoilerHint')}</p>
                    <ResultToolbar
                      getText={pairingsText}
                      getCsv={pairingsCsv}
                      fileName="secret_santa"
                      labels={{
                        copy: t('copyButton'),
                        copied: t('copied'),
                        exportTxt: t('exportTxt'),
                        exportCsv: t('exportCsv'),
                      }}
                    />
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full table-fixed text-sm">
                      <thead>
                        <tr className="text-start text-xs uppercase tracking-wide text-neutral-500">
                          <th scope="col" className="py-2 pe-2 text-start font-semibold">
                            {t('tableGiver')}
                          </th>
                          <th scope="col" className="w-8" aria-hidden="true" />
                          <th scope="col" className="py-2 ps-2 text-start font-semibold">
                            {t('tableReceiver')}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {draw.assignments.map(({ giver, receiver }) => (
                          <tr key={giver}>
                            <td dir="auto" className="py-2 pe-2 text-start text-neutral-900 break-words">
                              {giver}
                            </td>
                            <td className="text-center text-neutral-400" aria-hidden="true">
                              <span className="inline-block rtl:rotate-180">→</span>
                            </td>
                            <td dir="auto" className="py-2 ps-2 text-start text-neutral-900 break-words">
                              {receiver}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </details>

              <p className="text-xs text-neutral-500">{t('redrawWarning')}</p>
            </div>
          ) : (
            <div className="min-h-[300px] bg-neutral-50 rounded-lg p-4 flex items-center justify-center">
              <p className="text-center text-neutral-400 px-4">{t('empty', { min: MIN_PARTICIPANTS })}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
