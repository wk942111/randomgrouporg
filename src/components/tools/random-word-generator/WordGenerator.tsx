'use client';

import { useEffect, useId, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { ResultToolbar } from '../shared/ResultToolbar';
import { WordCard } from './WordCard';
import {
  WORD_TYPES,
  buildPool,
  firstLetter,
  generateWords,
  getLengthLimits,
  supportsLetterFilter,
  type ResultWord,
  type WordBank,
  type WordLength,
  type WordType,
} from './words';

const MIN_COUNT = 1;
const MAX_COUNT = 50;
const DEFAULT_COUNT = 5;

/** 随机词语生成器：词性、首字母和长度筛选，单次不重复，可锁定或单独替换某个词 */
export function WordGenerator() {
  const t = useTranslations('tools.wordGenerator.ui');
  const locale = useLocale();
  const letterId = useId();
  const lengthId = useId();
  const bank = t.raw('words') as WordBank;

  /** 空数组表示全部词性 */
  const [types, setTypes] = useState<WordType[]>([]);
  const [count, setCount] = useState(DEFAULT_COUNT);
  const [letter, setLetter] = useState('');
  const [length, setLength] = useState<WordLength | ''>('');
  const [words, setWords] = useState<ResultWord[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const hasLetterFilter = supportsLetterFilter(locale);
  const lengthLimits = getLengthLimits(locale);

  // 词库里出现过的全部首字母
  const letters = useMemo(() => {
    if (!hasLetterFilter) return [];
    const found = new Set(buildPool(bank, [], '', locale).map((word) => firstLetter(word.text, locale)));
    return Array.from(found).sort(new Intl.Collator(locale).compare);
  }, [bank, hasLetterFilter, locale]);

  const poolBeforeLetter = useMemo(
    () => buildPool(bank, types, length, locale),
    [bank, types, length, locale]
  );
  const availableLetters = useMemo(
    () => new Set(poolBeforeLetter.map((word) => firstLetter(word.text, locale))),
    [poolBeforeLetter, locale]
  );
  const pool = useMemo(
    () =>
      letter ? poolBeforeLetter.filter((word) => firstLetter(word.text, locale) === letter) : poolBeforeLetter,
    [poolBeforeLetter, letter, locale]
  );

  // 打开页面就给出第一组词；放在挂载后生成，避免服务端与客户端内容不一致
  useEffect(() => {
    setWords(generateWords(buildPool(bank, [], '', locale), DEFAULT_COUNT, []));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lockedCount = words.filter((word) => word.locked).length;

  // 选“全部”时点某个词性 = 只看该词性；之后可继续加选，取消到空或选满则回到“全部”
  const toggleType = (type: WordType) => {
    setNotice(null);
    setTypes((current) => {
      const next = current.includes(type) ? current.filter((item) => item !== type) : [...current, type];
      return next.length === WORD_TYPES.length ? [] : next;
    });
  };

  const handleGenerate = () => {
    if (lockedCount >= count) {
      setWords(words.filter((word) => word.locked));
      setNotice(t('allLocked'));
      return;
    }
    if (pool.length === 0) {
      setNotice(t('noMatch'));
      return;
    }
    const next = generateWords(pool, count, words);
    setWords(next);
    setNotice(next.length < count ? t('notEnough', { count: next.length, requested: count }) : null);
  };

  const handleReplace = (index: number) => {
    const shown = new Set(words.map((word) => word.text));
    const [replacement] = generateWords(
      pool.filter((word) => !shown.has(word.text)),
      1,
      []
    );
    if (!replacement) {
      setNotice(t('replaceNone'));
      return;
    }
    setNotice(null);
    setWords(words.map((word, i) => (i === index ? replacement : word)));
  };

  const handleToggleLock = (index: number) => {
    setNotice(null);
    setWords(words.map((word, i) => (i === index ? { ...word, locked: !word.locked } : word)));
  };

  const handleUnlockAll = () => {
    setNotice(null);
    setWords(words.map((word) => ({ ...word, locked: false })));
  };

  const chipClass = (isActive: boolean) =>
    `px-3 py-1.5 text-sm rounded-full border transition-colors ${
      isActive
        ? 'bg-primary-50 border-primary-300 text-primary-700 font-medium'
        : 'bg-white border-neutral-200 text-neutral-600 hover:border-neutral-300 hover:text-neutral-900'
    }`;
  const selectClass =
    'w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-neutral-900 outline-none focus:border-primary-500';

  return (
    <div className="card p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置 */}
        <div className="lg:w-2/5 min-w-0 space-y-5">
          <fieldset className="space-y-2">
            <legend className="block text-sm font-medium text-neutral-700">{t('typesLabel')}</legend>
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
              {WORD_TYPES.map((type) => (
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

          {(hasLetterFilter || lengthLimits) && (
            <div className="grid grid-cols-2 gap-3">
              {hasLetterFilter && (
                <div className="min-w-0 space-y-2">
                  <label htmlFor={letterId} className="block text-sm font-medium text-neutral-700">
                    {t('letterLabel')}
                  </label>
                  <select
                    id={letterId}
                    value={letter}
                    onChange={(event) => {
                      setNotice(null);
                      setLetter(event.target.value);
                    }}
                    className={selectClass}
                  >
                    <option value="">{t('anyLetter')}</option>
                    {letters.map((item) => (
                      <option key={item} value={item} disabled={!availableLetters.has(item)}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              {lengthLimits && (
                <div className="min-w-0 space-y-2">
                  <label htmlFor={lengthId} className="block text-sm font-medium text-neutral-700">
                    {t('lengthLabel')}
                  </label>
                  <select
                    id={lengthId}
                    value={length}
                    onChange={(event) => {
                      setNotice(null);
                      setLength(event.target.value as WordLength | '');
                    }}
                    className={selectClass}
                  >
                    <option value="">{t('anyLength')}</option>
                    <option value="short">{t('lengthShort', { max: lengthLimits[0] })}</option>
                    <option value="medium">
                      {t('lengthMedium', { min: lengthLimits[0] + 1, max: lengthLimits[1] })}
                    </option>
                    <option value="long">{t('lengthLong', { min: lengthLimits[1] + 1 })}</option>
                  </select>
                </div>
              )}
            </div>
          )}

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
            {words.length > 0 && (
              <ResultToolbar
                getText={() => words.map((word) => word.text).join('\n')}
                fileName="random_words"
                labels={{ copy: t('copyButton'), copied: t('copied'), exportTxt: t('exportTxt') }}
              />
            )}
          </div>

          <div className="min-h-[430px] sm:min-h-[300px] bg-neutral-50 rounded-lg p-4" aria-live="polite">
            {words.length > 0 ? (
              <ol className={`grid gap-2 ${words.length > 1 ? 'sm:grid-cols-2' : ''}`}>
                {words.map((word, index) => (
                  // 用位置作 key：替换某个词后，键盘焦点仍留在原来的按钮上
                  <li key={index} className="min-w-0">
                    <WordCard
                      word={word}
                      isLarge={words.length === 1}
                      typeLabel={t(`tags.${word.type}`)}
                      labels={{
                        copy: t('copyWord'),
                        copied: t('copied'),
                        replace: t('replaceWord'),
                        lock: word.locked ? t('unlockWord') : t('lockWord'),
                      }}
                      onReplace={() => handleReplace(index)}
                      onToggleLock={() => handleToggleLock(index)}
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
            <p>{t('actionsHint')}</p>
            {lockedCount > 0 && (
              <button
                type="button"
                onClick={handleUnlockAll}
                className="text-primary-600 hover:text-primary-700 underline underline-offset-2"
              >
                {t('unlockAll')}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
