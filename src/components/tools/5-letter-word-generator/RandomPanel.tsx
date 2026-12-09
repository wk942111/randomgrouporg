'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { shuffle } from '@/utils/random';
import { NumberStepper } from '../shared/NumberStepper';
import { ResultToolbar } from '../shared/ResultToolbar';
import { WordTiles } from './WordTiles';
import { useCopyWord } from './useCopyWord';
import { WORD_LENGTH, getWordDir, type WordEntry, type WordLang } from './words';

const MAX_COUNT = 50;
const DEFAULT_COUNT = 5;
/** 不超过这个数量时用字母格子显示 */
const MAX_TILE_ROWS = 5;

interface RandomPanelProps {
  /** 词表加载完成前为 null */
  words: WordEntry[] | null;
  lang: WordLang;
}

/** 随机模式：一次抽 1–50 个不重复的单词 */
export function RandomPanel({ words, lang }: RandomPanelProps) {
  const t = useTranslations('tools.fiveLetterWord.ui');
  const [count, setCount] = useState(DEFAULT_COUNT);
  const [results, setResults] = useState<string[]>([]);
  const { copiedWord, copyWord } = useCopyWord();

  const draw = (pool: WordEntry[], size: number) => {
    const drawn = shuffle(pool.map((word) => word.text));
    setResults((current) => {
      // 只抽一个词时，不与上一个相同
      const isRepeat = size === 1 && current.length === 1 && drawn[0] === current[0];
      return isRepeat ? [drawn[1]] : drawn.slice(0, size);
    });
  };

  // 词表加载后给出第一组词
  useEffect(() => {
    if (words) draw(words, DEFAULT_COUNT);
  }, [words]);

  const hasTiles = results.length <= MAX_TILE_ROWS;

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <div className="lg:w-2/5 min-w-0 space-y-5">
        <NumberStepper
          label={t('countLabel', { max: MAX_COUNT })}
          value={count}
          onChange={(value) => setCount(Math.round(value))}
          min={1}
          max={MAX_COUNT}
        />
        <button
          type="button"
          onClick={() => words && draw(words, count)}
          disabled={!words}
          className="btn btn-primary w-full disabled:opacity-50"
        >
          {t('generateButton')}
        </button>
        <p dir="auto" className="text-sm text-neutral-500">
          {t('randomHint')}
        </p>
      </div>

      <div className="lg:w-3/5 min-w-0 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
          {results.length > 0 && (
            <ResultToolbar
              getText={() => results.join('\n')}
              fileName="5_letter_words"
              labels={{ copy: t('copyButton'), copied: t('copied'), exportTxt: t('exportTxt') }}
            />
          )}
        </div>

        <div
          aria-live="polite"
          className="min-h-[316px] flex flex-col justify-center rounded-lg bg-neutral-50 p-2 sm:p-4"
        >
          {results.length === 0 ? (
            <div className="flex flex-col items-center gap-2">
              {Array.from({ length: DEFAULT_COUNT }, (_, index) => (
                <WordTiles key={index} letters={[]} lang={lang} />
              ))}
            </div>
          ) : (
            <ol
              lang={lang}
              dir={getWordDir(lang)}
              className={
                hasTiles
                  ? 'flex flex-col items-center'
                  : 'grid grid-cols-2 sm:grid-cols-4 gap-2 content-center'
              }
            >
              {results.map((word, index) => (
                <li key={index} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => copyWord(word)}
                    title={t('copyWord')}
                    aria-label={`${word}. ${t('copyWord')}`}
                    className={
                      hasTiles
                        ? 'flex rounded-lg p-1 hover:bg-primary-100'
                        : 'w-full rounded-md bg-white px-2 py-2 text-center text-lg text-neutral-900 shadow-sm hover:bg-primary-50'
                    }
                  >
                    {hasTiles ? (
                      <WordTiles
                        letters={Array.from(word).slice(0, WORD_LENGTH)}
                        lang={lang}
                        isLarge={results.length === 1}
                        isHighlighted={copiedWord === word}
                      />
                    ) : (
                      word
                    )}
                  </button>
                </li>
              ))}
            </ol>
          )}
        </div>

        <p dir="auto" role="status" className="text-sm text-neutral-500">
          {copiedWord ? t('copiedWord', { word: copiedWord }) : t('copyHint')}
        </p>
      </div>
    </div>
  );
}
