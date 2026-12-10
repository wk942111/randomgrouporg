'use client';

import { useEffect, useId, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { csvCell } from '@/utils/download';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { VerbCard } from './VerbCard';
import {
  BLANK,
  VERB_CATEGORIES,
  formatVerbForms,
  generateVerbs,
  hasVerbForms,
  parseVerbs,
  type ResultVerb,
  type Verb,
  type VerbBank,
  type VerbCategory,
  type VerbFormsMode,
  type VerbRegularity,
} from './verbs';

const MIN_COUNT = 1;
const MAX_COUNT = 50;
const DEFAULT_COUNT = 5;

/** 随机动词生成器：按语义类别筛选，支持去重与锁定；含词形数据的语言额外支持规则/不规则筛选及变化练习 */
export function VerbGenerator() {
  const t = useTranslations('tools.verbGenerator.ui');
  const regularityId = useId();
  const uniqueId = useId();

  const verbs = useMemo(
    () => parseVerbs(t.raw('verbs') as VerbBank),
    // 文案在页面生命周期内不变
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const hasFormsFeature = useMemo(() => verbs.some(hasVerbForms), [verbs]);
  const hasRegularityFilter = useMemo(
    () => verbs.some((item) => item.regularity === 'r') && verbs.some((item) => item.regularity === 'i'),
    [verbs]
  );

  /** 空数组表示全部类别 */
  const [categories, setCategories] = useState<VerbCategory[]>([]);
  const [count, setCount] = useState(DEFAULT_COUNT);
  const [regularity, setRegularity] = useState<VerbRegularity | ''>('');
  const [mode, setMode] = useState<VerbFormsMode>('show');
  const [uniqueOnly, setUniqueOnly] = useState(true);
  const [results, setResults] = useState<ResultVerb[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const categoryPool =
    categories.length === 0
      ? verbs
      : verbs.filter((item) => categories.includes(item.category));

  const pool = regularity
    ? categoryPool.filter((item) => item.regularity === regularity)
    : categoryPool;

  // 打开页面即给出第一组动词；放在挂载后生成，避免服务端与客户端内容不一致
  useEffect(() => {
    setResults(generateVerbs(verbs, DEFAULT_COUNT, [], true));
  }, [verbs]);

  const lockedCount = results.filter((item) => item.locked).length;
  const areAllRevealed = results.every((item) => item.revealed || !hasVerbForms(item));

  // 选“全部”时点某个类别 = 只看该类别；之后可继续加选，取消到空或选满则回到“全部”
  const toggleCategory = (category: VerbCategory) => {
    setNotice(null);
    setCategories((current) => {
      const next = current.includes(category)
        ? current.filter((item) => item !== category)
        : [...current, category];
      return next.length === VERB_CATEGORIES.length ? [] : next;
    });
  };

  const handleGenerate = () => {
    if (lockedCount >= count) {
      setResults(results.filter((item) => item.locked));
      setNotice(t('allLocked'));
      return;
    }
    if (pool.length === 0) {
      setNotice(t('noMatch'));
      return;
    }
    const next = generateVerbs(pool, count, results, uniqueOnly);
    setResults(next);
    setNotice(
      next.length < count ? t('notEnough', { count: next.length, requested: count }) : null
    );
  };

  const updateResult = (index: number, change: (verb: ResultVerb) => ResultVerb) => {
    setNotice(null);
    setResults(results.map((item, i) => (i === index ? change(item) : item)));
  };

  const handleReplace = (index: number) => {
    const shown = new Set(results.map((item) => item.text));
    const candidates = uniqueOnly ? pool.filter((item) => !shown.has(item.text)) : pool;
    const [replacement] = generateVerbs(candidates, 1, [], true);
    if (!replacement) {
      setNotice(t('replaceNone'));
      return;
    }
    updateResult(index, () => replacement);
  };

  const regularityText = (verb: Verb): string | null => {
    if (verb.regularity === 'r') return t('regular');
    if (verb.regularity === 'i') return t('irregular');
    return null;
  };

  // 练习模式导出带答案的填空练习；显示形态模式导出「原形 (过去式 / 过去分词)」
  const getText = () => {
    if (!hasFormsFeature || mode === 'plain') {
      return results.map((item) => item.text).join('\n');
    }
    if (mode === 'show') {
      return results
        .map((item) => {
          const forms = formatVerbForms(item);
          return forms ? `${item.text} (${forms})` : item.text;
        })
        .join('\n');
    }
    const numbered = (toLine: (verb: Verb) => string) =>
      results.map((item, index) => `${index + 1}. ${toLine(item)}`);
    const questions = numbered((item) => `${item.text} — ${BLANK} / ${BLANK}`);
    const answers = numbered((item) => {
      const forms = formatVerbForms(item);
      const reg = regularityText(item);
      const regTag = reg ? ` (${reg})` : '';
      return forms ? `${item.text} — ${forms}${regTag}` : item.text;
    });
    return [...questions, '', t('answersTitle'), ...answers].join('\n');
  };

  const getCsv = () => {
    if (hasFormsFeature) {
      const header = [
        csvCell(t('csvVerb')),
        csvCell(t('csvCategory')),
        csvCell(t('csvRegularity')),
        csvCell(t('csvPast')),
        csvCell(t('csvPastParticiple')),
      ].join(',');
      const rows = results.map((item) =>
        [
          csvCell(item.text),
          csvCell(t(`categories.${item.category}`)),
          csvCell(regularityText(item) ?? ''),
          csvCell(item.past ?? ''),
          csvCell(item.pastParticiple ?? ''),
        ].join(',')
      );
      return [header, ...rows].join('\n');
    }

    const header = [csvCell(t('csvVerb')), csvCell(t('csvCategory'))].join(',');
    const rows = results.map((item) =>
      [csvCell(item.text), csvCell(t(`categories.${item.category}`))].join(',')
    );
    return [header, ...rows].join('\n');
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
              {t('categoriesLabel')}
            </legend>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={categories.length === 0}
                onClick={() => {
                  setNotice(null);
                  setCategories([]);
                }}
                className={chipClass(categories.length === 0)}
              >
                {t('allCategories')}
              </button>
              {VERB_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  aria-pressed={categories.includes(category)}
                  onClick={() => toggleCategory(category)}
                  className={chipClass(categories.includes(category))}
                >
                  {t(`categories.${category}`)}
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

          {hasRegularityFilter && (
            <div className="min-w-0 space-y-2">
              <label htmlFor={regularityId} className="block text-sm font-medium text-neutral-700">
                {t('regularityLabel')}
              </label>
              <select
                id={regularityId}
                value={regularity}
                onChange={(event) => {
                  setNotice(null);
                  setRegularity(event.target.value as VerbRegularity | '');
                }}
                className={selectClass}
              >
                <option value="">{t('anyRegularity')}</option>
                <option value="r">{t('regularOnly')}</option>
                <option value="i">{t('irregularOnly')}</option>
              </select>
            </div>
          )}

          <label
            htmlFor={uniqueId}
            className="flex items-center gap-2.5 text-sm text-neutral-700 cursor-pointer select-none"
          >
            <input
              id={uniqueId}
              type="checkbox"
              checked={uniqueOnly}
              onChange={(event) => {
                setNotice(null);
                setUniqueOnly(event.target.checked);
              }}
              className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
            />
            <span>{t('uniqueLabel')}</span>
          </label>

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
                getCsv={getCsv}
                fileName={hasFormsFeature && mode === 'quiz' ? 'verb_worksheet' : 'random_verbs'}
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          {hasFormsFeature && (
            <OptionToggle
              label={t('modeLabel')}
              value={mode}
              options={[
                { value: 'show', label: t('modeShow') },
                { value: 'quiz', label: t('modeQuiz') },
                { value: 'plain', label: t('modePlain') },
              ]}
              onChange={(nextMode) => {
                setNotice(null);
                setMode(nextMode);
                setResults(results.map((item) => ({ ...item, revealed: false })));
              }}
            />
          )}

          <div
            className="min-h-[430px] sm:min-h-[300px] bg-neutral-50 rounded-lg p-4"
            aria-live="polite"
          >
            {results.length > 0 ? (
              <ol className={`grid gap-2 ${results.length > 1 ? 'sm:grid-cols-2' : ''}`}>
                {results.map((verb, index) => (
                  // 用位置作 key：替换某个词后，键盘焦点仍留在原来的按钮上
                  <li key={index} className="min-w-0">
                    <VerbCard
                      verb={verb}
                      mode={mode}
                      hasFormsFeature={hasFormsFeature}
                      isLarge={results.length === 1}
                      categoryLabel={t(`tags.${verb.category}`)}
                      regularityLabel={regularityText(verb)}
                      labels={{
                        copy: t('copyWord'),
                        copied: t('copied'),
                        replace: t('replaceWord'),
                        lock: verb.locked ? t('unlockWord') : t('lockWord'),
                        answer: verb.revealed ? t('hideAnswer') : t('showAnswer'),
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
            <p dir="auto">
              {hasFormsFeature && mode === 'quiz' ? t('quizHint') : t('actionsHint')}
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              {hasFormsFeature && mode === 'quiz' && (
                <button
                  type="button"
                  onClick={() =>
                    setResults(results.map((item) => ({ ...item, revealed: !areAllRevealed })))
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
                    setResults(results.map((item) => ({ ...item, locked: false })));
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
