'use client';

import { useId, useMemo, useRef, useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { randomInt } from '@/utils/random';
import { ResultToolbar } from '../shared/ResultToolbar';
import { LetterBoxes } from './LetterBoxes';
import { WordTiles } from './WordTiles';
import { useCopyWord } from './useCopyWord';
import {
  WORD_LENGTH,
  filterWords,
  getWordDir,
  toLetters,
  type WordEntry,
  type WordLang,
} from './words';

/** 结果很多时先显示一部分，避免每次输入都渲染上千个按钮 */
const VISIBLE_LIMIT = 120;
const EMPTY_PATTERN: string[] = Array(WORD_LENGTH).fill('');

interface FilterPanelProps {
  /** 词表加载完成前为 null */
  words: WordEntry[] | null;
  lang: WordLang;
}

/** 按字母筛选：已知位置、必须包含、不能包含，实时列出匹配并可随机抽一个 */
export function FilterPanel({ words, lang }: FilterPanelProps) {
  const t = useTranslations('tools.fiveLetterWord.ui');
  const includeId = useId();
  const excludeId = useId();
  const patternId = useId();
  const firstBoxRef = useRef<HTMLInputElement | null>(null);

  const [pattern, setPattern] = useState<string[]>(EMPTY_PATTERN);
  const [include, setInclude] = useState('');
  const [exclude, setExclude] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const [isShowingAll, setIsShowingAll] = useState(false);
  const { copiedWord, copyWord } = useCopyWord();

  const dir = getWordDir(lang);
  const matches = useMemo(
    () =>
      filterWords(
        words ?? [],
        { pattern, include: toLetters(include, lang), exclude: toLetters(exclude, lang) },
        lang
      ),
    [words, pattern, include, exclude, lang]
  );
  const visible = isShowingAll ? matches : matches.slice(0, VISIBLE_LIMIT);

  // 条件变化后，之前抽到的词可能已不符合，一并清掉
  const resetResult = () => {
    setPicked(null);
    setIsShowingAll(false);
  };

  const handlePick = (event: FormEvent) => {
    event.preventDefault();
    // 还有别的选择时，不连续抽到同一个词
    const pool = matches.length > 1 ? matches.filter((word) => word.text !== picked) : matches;
    if (pool.length > 0) setPicked(pool[randomInt(pool.length)].text);
  };

  const handleClear = () => {
    setPattern(EMPTY_PATTERN);
    setInclude('');
    setExclude('');
    resetResult();
    firstBoxRef.current?.focus();
  };

  const letterFields = [
    { id: includeId, label: t('includeLabel'), value: include, onChange: setInclude },
    { id: excludeId, label: t('excludeLabel'), value: exclude, onChange: setExclude },
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <form onSubmit={handlePick} className="lg:w-2/5 min-w-0 space-y-5">
        <div role="group" aria-labelledby={patternId} className="space-y-2">
          <p id={patternId} className="text-sm font-medium text-neutral-700">
            {t('patternLabel')}
          </p>
          <LetterBoxes
            value={pattern}
            onChange={(value) => {
              setPattern(value);
              resetResult();
            }}
            lang={lang}
            getBoxLabel={(number) => t('boxLabel', { number })}
            firstBoxRef={firstBoxRef}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          {letterFields.map((field) => (
            <div key={field.id} className="flex min-w-0 flex-col justify-end gap-2">
              <label htmlFor={field.id} className="text-sm font-medium text-neutral-700">
                {field.label}
              </label>
              <input
                id={field.id}
                type="text"
                value={field.value}
                onChange={(event) => {
                  field.onChange(event.target.value);
                  resetResult();
                }}
                lang={lang}
                dir={dir}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-lg text-neutral-900 outline-none focus:border-primary-500"
              />
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={matches.length === 0}
            className="btn btn-primary flex-1 disabled:opacity-50"
          >
            {t('pickButton')}
          </button>
          <button type="button" onClick={handleClear} className="btn btn-secondary">
            {t('clearButton')}
          </button>
        </div>

        <p dir="auto" className="text-sm text-neutral-500">
          {t('filterHint')}
        </p>
      </form>

      <div className="lg:w-3/5 min-w-0 space-y-4">
        <div
          aria-live="polite"
          className="flex min-h-[136px] flex-col items-center justify-center gap-2 rounded-lg bg-neutral-50 px-2 py-4 sm:min-h-[152px]"
        >
          <WordTiles
            letters={picked ? Array.from(picked) : pattern}
            lang={lang}
            isLarge
            isHighlighted={picked !== null}
          />
          {picked ? (
            <button
              type="button"
              lang={lang}
              dir={dir}
              onClick={() => copyWord(picked)}
              title={t('copyWord')}
              aria-label={`${picked}. ${t('copyWord')}`}
              className="rounded-md px-3 text-lg font-medium text-primary-700 hover:bg-primary-100"
            >
              {picked}
            </button>
          ) : (
            <p dir="auto" className="text-center text-sm leading-7 text-neutral-500">
              {t('pickHint')}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 aria-live="polite" className="text-lg font-medium text-neutral-900">
            {t('matchCount', { count: matches.length })}
          </h2>
          {matches.length > 0 && (
            <ResultToolbar
              getText={() => matches.map((word) => word.text).join('\n')}
              fileName="5_letter_words"
              labels={{ copy: t('copyButton'), copied: t('copied'), exportTxt: t('exportTxt') }}
            />
          )}
        </div>

        <div className="h-60 overflow-y-auto rounded-lg border border-neutral-200 p-3">
          {words && matches.length === 0 ? (
            <p dir="auto" role="status" className="py-16 text-center text-neutral-500">
              {t('noMatch')}
            </p>
          ) : (
            <>
              <ul lang={lang} dir={dir} className="flex flex-wrap gap-1">
                {visible.map(({ text }) => (
                  <li key={text}>
                    <button
                      type="button"
                      onClick={() => copyWord(text)}
                      title={t('copyWord')}
                      className={`rounded-md px-2 py-1 ${
                        text === picked
                          ? 'bg-primary-600 text-white'
                          : 'text-neutral-800 hover:bg-primary-50 hover:text-primary-700'
                      }`}
                    >
                      {text}
                    </button>
                  </li>
                ))}
              </ul>
              {matches.length > visible.length && (
                <button
                  type="button"
                  onClick={() => setIsShowingAll(true)}
                  className="mt-2 px-2 py-1 text-sm text-primary-600 underline underline-offset-2 hover:text-primary-700"
                >
                  {t('showAll', { count: matches.length })}
                </button>
              )}
            </>
          )}
        </div>

        <p dir="auto" role="status" className="text-sm text-neutral-500">
          {copiedWord ? t('copiedWord', { word: copiedWord }) : t('copyHint')}
        </p>
      </div>
    </div>
  );
}
