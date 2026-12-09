'use client';

import { useLocale, useTranslations } from 'next-intl';
import { capitalizeFirst } from '../would-you-rather-questions/questions';
import { hasChanged, type Answer, type QuestionBank } from './hardQuestions';

interface ChoiceSummaryProps {
  bank: QuestionBank;
  answers: Answer[];
  isCopied: boolean;
  onContinue: () => void;
  onRestart: () => void;
  onCopy: () => void;
}

export function verdictKey(changed: number, answered: number): 'none' | 'some' | 'often' {
  if (changed === 0) return 'none';
  return changed * 2 < answered ? 'some' : 'often';
}

/** 小结：答了几题、改了几次主意，以及让人改主意的题 */
export function ChoiceSummary({
  bank,
  answers,
  isCopied,
  onContinue,
  onRestart,
  onCopy,
}: ChoiceSummaryProps) {
  const t = useTranslations('tools.wouldYouRatherHard.ui');
  const locale = useLocale();
  const changedAnswers = answers.filter(hasChanged);

  const stats = [
    { label: t('answeredLabel'), value: answers.length },
    { label: t('changedLabel'), value: changedAnswers.length },
  ];

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-primary-50 px-4 py-5 text-center">
        <dl className="mx-auto grid max-w-lg grid-cols-2 gap-4">
          {stats.map(({ label, value }) => (
            <div key={label} className="flex min-w-0 flex-col-reverse justify-end">
              <dt className="break-words text-sm text-neutral-700">{label}</dt>
              <dd className="text-4xl font-extrabold tabular-nums text-neutral-900">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-lg text-neutral-800">
          {t(`verdicts.${verdictKey(changedAnswers.length, answers.length)}`)}
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={onContinue} className="btn btn-primary flex-1 sm:flex-none">
          {t('continueButton')}
        </button>
        <button type="button" onClick={onRestart} className="btn btn-secondary flex-1 sm:flex-none">
          {t('restartButton')}
        </button>
        <button type="button" onClick={onCopy} className="btn btn-secondary flex-1 sm:flex-none">
          {isCopied ? t('copied') : t('copySummary')}
        </button>
      </div>

      {changedAnswers.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-neutral-900">{t('changedTitle')}</h3>
          <ol className="mt-3 space-y-3">
            {changedAnswers.map(({ ref, first, final }, index) => {
              const question = bank[ref.category][ref.index];
              return (
                <li key={index} className="rounded-xl border border-neutral-200 p-3">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <div className="min-w-0 rounded-lg bg-neutral-50 px-3 py-2">
                      <p className="text-xs font-medium text-neutral-600">{t('firstPick')}</p>
                      <p className="break-words text-neutral-700">
                        {capitalizeFirst(question[first], locale)}
                      </p>
                    </div>
                    <div className="min-w-0 rounded-lg bg-primary-50 px-3 py-2">
                      <p className="text-xs font-medium text-primary-700">{t('finalPick')}</p>
                      <p className="break-words text-neutral-900">
                        {capitalizeFirst(question[final], locale)}
                      </p>
                    </div>
                  </div>
                  <p className="mt-2 break-words px-1 text-sm text-neutral-600">{question.twist}</p>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
}
