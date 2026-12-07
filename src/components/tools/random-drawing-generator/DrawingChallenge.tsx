'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ResultToolbar } from '../shared/ResultToolbar';
import { LevelPicker } from './LevelPicker';
import {
  CHALLENGE_DAYS,
  buildPrintHtml,
  createChallenge,
  toNumberedText,
  type IdeaBank,
  type LevelFilter,
} from './ideas';
import { loadChallenge, storeChallenge } from './storage';

/** 30 天画画挑战：一键生成 30 条不重复的题目，可复制、下载、打印，刷新后仍保留 */
export function DrawingChallenge() {
  const t = useTranslations('tools.drawingGenerator.ui');
  const bank = t.raw('ideas') as IdeaBank;

  const [level, setLevel] = useState<LevelFilter>('all');
  const [items, setItems] = useState<string[]>([]);
  const [isPopupBlocked, setIsPopupBlocked] = useState(false);

  useEffect(() => setItems(loadChallenge(CHALLENGE_DAYS)), []);

  const handleCreate = () => {
    const next = createChallenge(bank, level);
    setItems(next);
    storeChallenge(next);
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    setIsPopupBlocked(!printWindow);
    if (!printWindow) return;
    const { lang, dir } = document.documentElement;
    printWindow.document.open();
    printWindow.document.write(
      buildPrintHtml(t('challengeTitle'), items, lang || 'en', dir || 'ltr')
    );
    printWindow.document.close();
  };

  return (
    <section aria-labelledby="drawing-challenge" className="card p-6 bg-white space-y-4">
      <div>
        <h2 id="drawing-challenge" className="text-lg font-medium text-neutral-900">
          {t('challengeTitle')}
        </h2>
        <p className="mt-1 text-sm text-neutral-600">{t('challengeIntro')}</p>
      </div>

      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-end gap-4">
        <LevelPicker value={level} onChange={setLevel} />
        <button type="button" onClick={handleCreate} className="btn btn-primary">
          {t('challengeButton')}
        </button>
      </div>

      {items.length > 0 && (
        <>
          <div className="flex flex-wrap gap-2">
            <ResultToolbar
              getText={() => `${t('challengeTitle')}\n\n${toNumberedText(items)}`}
              fileName="30_day_drawing_challenge"
              labels={{ copy: t('copyAll'), copied: t('copied'), exportTxt: t('exportTxt') }}
            />
            <button
              type="button"
              onClick={handlePrint}
              className="btn btn-secondary text-sm py-2 px-4"
            >
              {t('printButton')}
            </button>
          </div>
          {isPopupBlocked && (
            <p role="alert" className="text-sm text-red-600">
              {t('popupBlocked')}
            </p>
          )}
          <ol className="grid gap-x-8 md:grid-cols-2 md:grid-rows-[repeat(15,auto)] md:grid-flow-col">
            {items.map((item, index) => (
              <li key={item} className="flex gap-3 border-b border-neutral-100 py-2 min-w-0">
                <span className="w-7 shrink-0 font-bold tabular-nums text-primary-700">
                  {index + 1}
                </span>
                <span dir="auto" className="min-w-0 flex-1 break-words text-neutral-800">
                  {item}
                </span>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}
