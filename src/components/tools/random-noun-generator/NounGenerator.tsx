'use client';

import { useEffect, useId, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { NounCard } from './NounCard';
import {
  BLANK,
  NOUN_TYPES,
  fitsView,
  generateNouns,
  isQuizzable,
  mainText,
  parseNouns,
  withBlanks,
  withGrammar,
  type GrammarMode,
  type GrammarRule,
  type Noun,
  type NounBank,
  type NounForm,
  type NounType,
  type ResultNoun,
} from './nouns';

const MIN_COUNT = 1;
const MAX_COUNT = 50;
const DEFAULT_COUNT = 5;

/** 随机名词生成器：按语义类型、单复数和性别/可数性/量词筛选，可隐藏语法信息做练习 */
export function NounGenerator() {
  const t = useTranslations('tools.nounGenerator.ui');
  const formId = useId();
  const grammarId = useId();

  const nouns = useMemo(
    () => parseNouns(t.raw('nouns') as NounBank, t.raw('grammar') as GrammarRule[]),
    // 文案在页面生命周期内不变
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const hasPlurals = useMemo(() => nouns.some((noun) => noun.plural), [nouns]);
  // 性别、可数性或量词选项，常见的排在前面
  const grammarLabels = useMemo(() => {
    const counts = new Map<string, number>();
    nouns.forEach(({ label }) => label && counts.set(label, (counts.get(label) ?? 0) + 1));
    return Array.from(counts.keys()).sort((a, b) => counts.get(b)! - counts.get(a)!);
  }, [nouns]);

  /** 空数组表示全部类型 */
  const [types, setTypes] = useState<NounType[]>([]);
  const [count, setCount] = useState(DEFAULT_COUNT);
  const [form, setForm] = useState<NounForm>('singular');
  const [grammar, setGrammar] = useState('');
  const [mode, setMode] = useState<GrammarMode>('show');
  const [results, setResults] = useState<ResultNoun[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const typePool = types.length === 0 ? nouns : nouns.filter((noun) => types.includes(noun.type));
  const viewPool = typePool.filter((noun) => fitsView(noun, form, mode));
  const pool = grammar ? viewPool.filter((noun) => noun.label === grammar) : viewPool;
  const availableLabels = new Set(viewPool.map((noun) => noun.label));

  // 打开页面就给出第一组词；放在挂载后生成，避免服务端与客户端内容不一致
  useEffect(() => {
    setResults(generateNouns(nouns, DEFAULT_COUNT, []));
  }, [nouns]);

  const lockedCount = results.filter((noun) => noun.locked).length;
  const areAllRevealed = results.every((noun) => noun.revealed || !isQuizzable(noun));

  // 选“全部”时点某个类型 = 只看该类型；之后可继续加选，取消到空或选满则回到“全部”
  const toggleType = (type: NounType) => {
    setNotice(null);
    setTypes((current) => {
      const next = current.includes(type)
        ? current.filter((item) => item !== type)
        : [...current, type];
      return next.length === NOUN_TYPES.length ? [] : next;
    });
  };

  // 切换到复数或练习时，把不适用的词（没有复数、没有可猜的内容）换掉，其余保持不变
  const switchView = (nextForm: NounForm, nextMode: GrammarMode) => {
    const nextPool = typePool.filter((noun) => fitsView(noun, nextForm, nextMode));
    // 例如选了“不可数”再切到复数：没有符合的词，放开这项筛选
    const nextGrammar = nextPool.some((noun) => noun.label === grammar) ? grammar : '';
    const shown = new Set(results.map((noun) => noun.text));
    const spare = generateNouns(
      nextPool.filter(
        (noun) => !shown.has(noun.text) && (!nextGrammar || noun.label === nextGrammar)
      ),
      results.length,
      []
    );
    setNotice(null);
    setForm(nextForm);
    setMode(nextMode);
    setGrammar(nextGrammar);
    setResults(
      results
        .map((noun) =>
          fitsView(noun, nextForm, nextMode) ? { ...noun, revealed: false } : spare.pop()
        )
        .filter((noun): noun is ResultNoun => noun !== undefined)
    );
  };

  const handleGenerate = () => {
    if (lockedCount >= count) {
      setResults(results.filter((noun) => noun.locked));
      setNotice(t('allLocked'));
      return;
    }
    if (pool.length === 0) {
      setNotice(t('noMatch'));
      return;
    }
    const next = generateNouns(pool, count, results);
    setResults(next);
    setNotice(
      next.length < count ? t('notEnough', { count: next.length, requested: count }) : null
    );
  };

  const updateResult = (index: number, change: (noun: ResultNoun) => ResultNoun) => {
    setNotice(null);
    setResults(results.map((noun, i) => (i === index ? change(noun) : noun)));
  };

  const handleReplace = (index: number) => {
    const shown = new Set(results.map((noun) => noun.text));
    const [replacement] = generateNouns(
      pool.filter((noun) => !shown.has(noun.text)),
      1,
      []
    );
    if (!replacement) {
      setNotice(t('replaceNone'));
      return;
    }
    updateResult(index, () => replacement);
  };

  /** 单数视图里给出复数，复数视图里给出带冠词的单数 */
  const otherForm = (noun: Noun): string | null => {
    if (!hasPlurals) return null;
    if (form === 'plural') return t('singularForm', { form: withGrammar(noun) });
    return noun.plural ? t('pluralForm', { form: noun.plural }) : t('noPlural');
  };

  // 练习模式导出成练习题：前半部分留空，后半部分是答案
  const getText = () => {
    if (mode !== 'quiz') return results.map((noun) => mainText(noun, form, mode)).join('\n');

    const question = (noun: Noun) => {
      if (form === 'plural') return `${noun.plural} – ${t('singularForm', { form: BLANK })}`;
      return `${withBlanks(noun)}${noun.plural ? ` – ${t('pluralForm', { form: BLANK })}` : ''}`;
    };
    const answer = (noun: Noun) => {
      const tag = noun.tag ? ` (${noun.tag})` : '';
      if (form === 'plural') {
        return `${noun.plural} – ${t('singularForm', { form: withGrammar(noun) })}${tag}`;
      }
      const plural = noun.plural ? ` – ${t('pluralForm', { form: noun.plural })}` : '';
      return `${withGrammar(noun)}${tag}${plural}`;
    };
    const numbered = (toLine: (noun: Noun) => string) =>
      results.map((noun, index) => `${index + 1}. ${toLine(noun)}`);
    return [...numbered(question), '', t('answersTitle'), ...numbered(answer)].join('\n');
  };

  const chipClass = (isActive: boolean) =>
    `px-3 py-1.5 text-sm rounded-full border transition-colors ${
      isActive
        ? 'bg-primary-50 border-primary-300 text-primary-700 font-medium'
        : 'bg-white border-neutral-200 text-neutral-600 hover:border-neutral-300 hover:text-neutral-900'
    }`;
  const selectClass =
    'w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-neutral-900 outline-none focus:border-primary-500';
  const linkClass = 'text-primary-600 hover:text-primary-700 underline underline-offset-2';

  return (
    <div className="card p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置 */}
        <div className="lg:w-2/5 min-w-0 space-y-5">
          <fieldset className="space-y-2">
            <legend className="block text-sm font-medium text-neutral-700">
              {t('typesLabel')}
            </legend>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={types.length === 0}
                onClick={() => {
                  setNotice(null);
                  setTypes([]);
                }}
                className={chipClass(types.length === 0)}
              >
                {t('allTypes')}
              </button>
              {NOUN_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  aria-pressed={types.includes(type)}
                  onClick={() => toggleType(type)}
                  className={chipClass(types.includes(type))}
                >
                  {t(`types.${type}`)}
                </button>
              ))}
            </div>
          </fieldset>

          <NumberStepper
            label={t('countLabel', { max: MAX_COUNT })}
            value={count}
            onChange={(value) => {
              setNotice(null);
              setCount(Math.round(value));
            }}
            min={MIN_COUNT}
            max={MAX_COUNT}
          />

          <button type="button" onClick={handleGenerate} className="btn btn-primary w-full">
            {t('generateButton')}
          </button>

          <div className={`grid gap-3 ${hasPlurals ? 'grid-cols-2' : ''}`}>
            {hasPlurals && (
              <div className="flex min-w-0 flex-col justify-end gap-2">
                <label htmlFor={formId} className="block text-sm font-medium text-neutral-700">
                  {t('formLabel')}
                </label>
                <select
                  id={formId}
                  value={form}
                  onChange={(event) => switchView(event.target.value as NounForm, mode)}
                  className={selectClass}
                >
                  <option value="singular">{t('singular')}</option>
                  <option value="plural">{t('plural')}</option>
                </select>
              </div>
            )}
            <div className="flex min-w-0 flex-col justify-end gap-2">
              <label htmlFor={grammarId} className="block text-sm font-medium text-neutral-700">
                {t('grammarLabel')}
              </label>
              <select
                id={grammarId}
                value={grammar}
                onChange={(event) => {
                  setNotice(null);
                  setGrammar(event.target.value);
                }}
                className={selectClass}
              >
                <option value="">{t('anyGrammar')}</option>
                {grammarLabels.map((label) => (
                  <option key={label} value={label} disabled={!availableLabels.has(label)}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p className="text-sm text-neutral-500">{t('poolCount', { total: pool.length })}</p>

          {notice && (
            <p
              role="alert"
              className="rounded-lg bg-primary-50 border border-primary-200 px-4 py-3 text-sm text-primary-800"
            >
              {notice}
            </p>
          )}
        </div>

        {/* 结果 */}
        <div className="lg:w-3/5 min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
            {results.length > 0 && (
              <ResultToolbar
                getText={getText}
                fileName={mode === 'quiz' ? 'noun_worksheet' : 'random_nouns'}
                labels={{ copy: t('copyButton'), copied: t('copied'), exportTxt: t('exportTxt') }}
              />
            )}
          </div>

          <OptionToggle
            label={t('modeLabel')}
            value={mode}
            options={[
              { value: 'show', label: t('modeShow') },
              { value: 'quiz', label: t('modeQuiz') },
              { value: 'plain', label: t('modePlain') },
            ]}
            onChange={(value) => switchView(form, value)}
          />

          <div
            className="min-h-[490px] sm:min-h-[320px] bg-neutral-50 rounded-lg p-4"
            aria-live="polite"
          >
            {results.length > 0 ? (
              <ol className={`grid gap-2 ${results.length > 1 ? 'sm:grid-cols-2' : ''}`}>
                {results.map((noun, index) => (
                  // 用位置作 key：替换某个词后，键盘焦点仍留在原来的按钮上
                  <li key={index} className="min-w-0">
                    <NounCard
                      noun={noun}
                      form={form}
                      mode={mode}
                      isLarge={results.length === 1}
                      typeLabel={t(`tags.${noun.type}`)}
                      otherForm={otherForm(noun)}
                      labels={{
                        copy: t('copyWord'),
                        copied: t('copied'),
                        replace: t('replaceWord'),
                        lock: noun.locked ? t('unlockWord') : t('lockWord'),
                        answer: noun.revealed ? t('hideAnswer') : t('showAnswer'),
                      }}
                      onReplace={() => handleReplace(index)}
                      onToggleLock={() =>
                        updateResult(index, (item) => ({ ...item, locked: !item.locked }))
                      }
                      onToggleAnswer={() =>
                        updateResult(index, (item) => ({ ...item, revealed: !item.revealed }))
                      }
                    />
                  </li>
                ))}
              </ol>
            ) : (
              <div className="h-[268px] flex items-center justify-center text-center text-neutral-400">
                {t('empty')}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-neutral-500">
            <p dir="auto">{mode === 'quiz' ? t('quizHint') : t('actionsHint')}</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              {mode === 'quiz' && (
                <button
                  type="button"
                  onClick={() =>
                    setResults(results.map((noun) => ({ ...noun, revealed: !areAllRevealed })))
                  }
                  className={linkClass}
                >
                  {areAllRevealed ? t('hideAll') : t('showAll')}
                </button>
              )}
              {lockedCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setNotice(null);
                    setResults(results.map((noun) => ({ ...noun, locked: false })));
                  }}
                  className={linkClass}
                >
                  {t('unlockAll')}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
