'use client';

import { useCallback, useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { FilterPanel } from './FilterPanel';
import { RandomPanel } from './RandomPanel';
import { getWordLang, loadWords, type WordEntry } from './words';

const MODES = ['random', 'filter'] as const;
type Mode = (typeof MODES)[number];

/** 5 字母单词生成器：随机抽词，或按字母筛选后查看、抽取匹配的单词 */
export function FiveLetterWordGenerator() {
  const t = useTranslations('tools.fiveLetterWord.ui');
  const lang = getWordLang(useLocale());
  const [mode, setMode] = useState<Mode>('random');
  const [words, setWords] = useState<WordEntry[] | null>(null);
  const [hasError, setHasError] = useState(false);

  const load = useCallback(() => {
    setHasError(false);
    loadWords(lang).then(setWords, () => setHasError(true));
  }, [lang]);

  useEffect(load, [load]);

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div
        role="group"
        aria-label={t('modeLabel')}
        className="mb-5 grid grid-cols-2 gap-1 rounded-lg border border-neutral-200 bg-neutral-50 p-1 sm:max-w-md"
      >
        {MODES.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={mode === item}
            onClick={() => setMode(item)}
            className={`min-w-0 rounded-md px-2 py-2 text-sm transition-colors ${
              mode === item
                ? 'bg-white font-medium text-primary-700 shadow-sm'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            {t(`modes.${item}`)}
          </button>
        ))}
      </div>

      {hasError && (
        <div
          role="alert"
          className="mb-5 flex flex-wrap items-center gap-3 rounded-lg border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-800"
        >
          <p dir="auto">{t('loadError')}</p>
          <button type="button" onClick={load} className="font-medium underline underline-offset-2">
            {t('retryButton')}
          </button>
        </div>
      )}

      {/* 两个面板都保留在页面上，切换时各自的结果和条件不丢失 */}
      <div hidden={mode !== 'random'}>
        <RandomPanel words={words} lang={lang} />
      </div>
      <div hidden={mode !== 'filter'}>
        <FilterPanel words={words} lang={lang} />
      </div>
    </div>
  );
}
