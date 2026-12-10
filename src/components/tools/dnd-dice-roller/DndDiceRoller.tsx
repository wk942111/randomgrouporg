'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText } from '@/utils/download';
import { CheckControls } from './CheckControls';
import { FALLBACK_FORMULA, PoolControls } from './PoolControls';
import { ResultDisplay } from './ResultDisplay';
import { SavedRolls } from './SavedRolls';
import { ABILITY_COUNT, rollAbilityScores, rollCheck, signed, type CheckConfig } from './d20Rules';
import { formatBreakdown, formatFormula, parseFormula, rollFormula, type Formula } from './diceFormula';
import { ROLLER_TABS, type Outcome, type OutcomeText, type RollerTab } from './outcomes';

const HISTORY_SIZE = 20;
const ROLL_DURATION_MS = 500;
const ROLL_TICK_MS = 70;

const DEFAULT_CHECK: CheckConfig = { kind: 'attack', mode: 'normal', modifier: 0, target: null };

interface HistoryEntry extends OutcomeText {
  id: number;
}

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

const toPlainText = ({ title, detail, total }: OutcomeText) => `${title} = ${total}\n${detail}`;

export function DndDiceRoller() {
  const t = useTranslations('tools.dndDiceRoller.ui');

  const [activeTab, setActiveTab] = useState<RollerTab>('pool');
  const [formulaText, setFormulaText] = useState('');
  const [check, setCheck] = useState<CheckConfig>(DEFAULT_CHECK);
  /** 每个标签页各自保留最近一次结果 */
  const [results, setResults] = useState<Partial<Record<RollerTab, Outcome>>>({});
  const [preview, setPreview] = useState<Outcome | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [rollCount, setRollCount] = useState(0);
  const [copiedKey, setCopiedKey] = useState<'result' | 'history' | null>(null);

  const timersRef = useRef<{ interval?: number; timeout?: number; copied?: number }>({});
  const panelRef = useRef<HTMLDivElement>(null);

  const parsed = useMemo(() => parseFormula(formulaText), [formulaText]);
  const isRolling = preview !== null;
  const result = results[activeTab];

  const stopTimers = () => {
    window.clearInterval(timersRef.current.interval);
    window.clearTimeout(timersRef.current.timeout);
  };

  useEffect(
    () => () => {
      stopTimers();
      window.clearTimeout(timersRef.current.copied);
    },
    []
  );

  // 手机上结果区可能在屏幕外，掷骰后滚动到可见位置；已经可见时不会移动
  useEffect(() => {
    if (rollCount === 0) return;
    panelRef.current?.scrollIntoView({
      block: 'nearest',
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }, [rollCount]);

  /** 历史记录和复制用的文本 */
  const describe = (outcome: Outcome): OutcomeText => {
    switch (outcome.tab) {
      case 'pool': {
        const { roll, isCritical, name } = outcome;
        const formula = formatFormula(roll.formula);
        const label = name && name !== formula ? `${name}: ${formula}` : formula;
        return {
          title: isCritical ? `${label} (${t('criticalTag')})` : label,
          detail: formatBreakdown(roll),
          total: roll.total,
        };
      }
      case 'check': {
        const { kind, mode, modifier, rolls, keptIndex, target, total, outcome: verdict } = outcome.roll;
        const notes = [t(`checkKinds.${kind}`), mode !== 'normal' && t(`modes.${mode}`)].filter(Boolean);
        const dice = rolls.map((value, index) => (index === keptIndex ? value : `(${value})`)).join(', ');
        const against = target === null ? '' : ` · ${t(kind === 'attack' ? 'acShort' : 'dcShort')} ${target}`;
        return {
          title: `1d20${modifier === 0 ? '' : ` ${signed(modifier)}`} (${notes.join(', ')})`,
          detail: `[${dice}]${against}${verdict ? ` · ${t(`outcomes.${verdict}`)}` : ''}`,
          total,
        };
      }
      case 'scores':
        return {
          title: `${ABILITY_COUNT} × 4d6dl1`,
          detail: outcome.scores.map(({ score, modifier }) => `${score} (${signed(modifier)})`).join(', '),
          total: outcome.scores.reduce((sum, { score }) => sum + score, 0),
        };
    }
  };

  const roll = (make: () => Outcome) => {
    if (isRolling) return;
    // 结果在动画开始前就已确定，动画只是视觉效果
    const outcome = make();
    const id = rollCount + 1;
    const finish = () => {
      stopTimers();
      setPreview(null);
      setResults((current) => ({ ...current, [outcome.tab]: outcome }));
      setHistory((current) => [{ id, ...describe(outcome) }, ...current].slice(0, HISTORY_SIZE));
    };

    setActiveTab(outcome.tab);
    setCopiedKey(null);
    setRollCount(id);
    if (prefersReducedMotion()) {
      finish();
      return;
    }
    setPreview(make());
    timersRef.current.interval = window.setInterval(() => setPreview(make()), ROLL_TICK_MS);
    timersRef.current.timeout = window.setTimeout(finish, ROLL_DURATION_MS);
  };

  const rollPool = (formula: Formula, isCritical = false, name: string | null = null) =>
    roll(() => ({ tab: 'pool', roll: rollFormula(formula), isCritical, name }));

  /** 空骰池掷一颗 d20 */
  const handlePoolRoll = () => {
    const target = formulaText.trim() === '' ? parseFormula(FALLBACK_FORMULA) : parsed;
    if (target.ok) rollPool(target.formula);
  };

  const copy = async (key: 'result' | 'history', text: string) => {
    setCopiedKey((await copyText(text)) ? key : null);
    window.clearTimeout(timersRef.current.copied);
    timersRef.current.copied = window.setTimeout(() => setCopiedKey(null), 2000);
  };

  const shown = preview?.tab === activeTab ? preview : result;
  const showsPreview = preview !== null && shown === preview;
  const textButton = 'text-sm text-neutral-500 underline underline-offset-2';

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div
        role="group"
        aria-label={t('tabsLabel')}
        className="grid grid-cols-3 gap-1 rounded-lg border border-neutral-200 bg-neutral-50 p-1 mb-4"
      >
        {ROLLER_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            aria-pressed={tab === activeTab}
            onClick={() => setActiveTab(tab)}
            className={`min-w-0 min-h-[2.5rem] px-1 py-2 text-xs sm:text-sm rounded-md transition-colors [overflow-wrap:anywhere] hyphens-auto ${
              tab === activeTab
                ? 'bg-white text-primary-700 shadow-sm font-medium'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            {t(`tabs.${tab}`)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8">
        {/* 设置 */}
        <div className="lg:col-span-2 min-w-0">
          {activeTab === 'pool' && (
            <PoolControls
              text={formulaText}
              parsed={parsed}
              isRolling={isRolling}
              onTextChange={setFormulaText}
              onRoll={handlePoolRoll}
              onCritical={(formula) => rollPool(formula, true)}
            />
          )}
          {activeTab === 'check' && (
            <CheckControls
              config={check}
              isRolling={isRolling}
              onChange={setCheck}
              onRoll={() => roll(() => ({ tab: 'check', roll: rollCheck(check) }))}
            />
          )}
          {activeTab === 'scores' && (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => roll(() => ({ tab: 'scores', scores: rollAbilityScores() }))}
                disabled={isRolling}
                className="btn btn-primary w-full disabled:opacity-60"
              >
                {isRolling ? t('rolling') : result ? t('scoresAgainButton') : t('scoresButton')}
              </button>
              <p dir="auto" className="text-sm text-neutral-600">{t('scoresHint')}</p>
            </div>
          )}
        </div>

        {/* 结果 */}
        <div className="lg:col-span-3 min-w-0 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 min-h-[2.5rem]">
            <h2 className="text-lg font-medium text-neutral-900">{t('resultTitle')}</h2>
            {result && !showsPreview && (
              <button
                type="button"
                onClick={() => copy('result', toPlainText(describe(result)))}
                className="btn btn-secondary text-sm py-2 px-4"
              >
                {copiedKey === 'result' ? t('copied') : t('copyButton')}
              </button>
            )}
          </div>
          <div
            ref={panelRef}
            className="scroll-mt-24 scroll-mb-4 min-h-[340px] min-w-0 rounded-lg bg-neutral-50 p-3 sm:p-4 flex flex-col items-center justify-center gap-4 text-center"
            aria-live="polite"
            aria-busy={isRolling}
          >
            {shown ? (
              <div className="contents" aria-hidden={showsPreview}>
                <ResultDisplay outcome={shown} isRolling={showsPreview} />
              </div>
            ) : (
              <p dir="auto" className="text-neutral-500 px-4">{t(`empty.${activeTab}`)}</p>
            )}
          </div>
        </div>

        {/* 常用掷骰 */}
        <div className="lg:col-span-2 min-w-0">
          <SavedRolls
            formula={parsed.ok ? formatFormula(parsed.formula) : null}
            isRolling={isRolling}
            onRoll={(saved) => {
              const target = parseFormula(saved.formula);
              if (!target.ok) return;
              setFormulaText(saved.formula);
              rollPool(target.formula, false, saved.name);
            }}
          />
        </div>

        {/* 历史 */}
        <section className="lg:col-span-3 min-w-0 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <h3 className="text-sm font-medium text-neutral-700">{t('historyTitle')}</h3>
            {history.length > 0 && (
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => copy('history', history.map(toPlainText).join('\n\n'))}
                  className={`${textButton} hover:text-primary-700`}
                >
                  {copiedKey === 'history' ? t('copied') : t('copyHistory')}
                </button>
                <button type="button" onClick={() => setHistory([])} className={`${textButton} hover:text-red-600`}>
                  {t('clearHistory')}
                </button>
              </div>
            )}
          </div>
          {history.length > 0 ? (
            <ol className="max-h-80 overflow-y-auto divide-y divide-neutral-100 rounded-lg border border-neutral-100">
              {history.map((entry) => (
                <li key={entry.id} className="flex items-center justify-between gap-3 px-3 py-2">
                  <div className="min-w-0 text-sm">
                    <p className="font-medium text-neutral-800 [overflow-wrap:anywhere]" dir="auto">
                      {entry.title}
                    </p>
                    <p className="text-neutral-500 [overflow-wrap:anywhere]" dir="auto">
                      {entry.detail}
                    </p>
                  </div>
                  <span className="shrink-0 text-xl font-bold tabular-nums text-neutral-900" dir="ltr">
                    {entry.total}
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-neutral-400">{t('historyEmpty', { max: HISTORY_SIZE })}</p>
          )}
        </section>
      </div>
    </div>
  );
}
