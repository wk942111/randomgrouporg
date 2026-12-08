'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { capitalizeFirst } from '../would-you-rather-questions/questions';
import {
  isMatch,
  otherPlayer,
  type Answer,
  type Choice,
  type Mode,
  type Player,
  type QuestionBank,
} from './couplesQuestions';

/** 先展示的不同答案数量，其余点按钮展开 */
const PREVIEW_COUNT = 5;

interface RoundResultProps {
  bank: QuestionBank;
  mode: Mode;
  answers: Answer[];
  /** 显示用的昵称（已做双向文本隔离） */
  names: [string, string];
  isCopied: boolean;
  onCopy: () => void;
  onAgain: () => void;
  onSettings: () => void;
}

function verdictKey(score: number, total: number): 'all' | 'most' | 'half' | 'few' {
  if (score === total) return 'all';
  if (score / total >= 0.7) return 'most';
  if (score / total >= 0.4) return 'half';
  return 'few';
}

/** 一轮结束：默契分、评语，以及答案不同、适合接着聊的题 */
export function RoundResult({
  bank,
  mode,
  answers,
  names,
  isCopied,
  onCopy,
  onAgain,
  onSettings,
}: RoundResultProps) {
  const t = useTranslations('tools.wouldYouRatherCouples.ui');
  const locale = useLocale();
  const [isExpanded, setIsExpanded] = useState(false);

  const isGuess = mode === 'guess';
  const score = answers.filter(isMatch).length;
  const differences = answers.filter((answer) => !isMatch(answer));
  const visible = isExpanded ? differences : differences.slice(0, PREVIEW_COUNT);

  const renderPick = (answer: Answer, player: Player) => {
    const isStarter = player === answer.starter;
    const choice: Choice = isStarter ? answer.first : answer.second;
    const label = !isGuess
      ? names[player]
      : t(isStarter ? 'badgePick' : 'badgeGuess', { name: names[player] });
    return (
      <div key={player} className="min-w-0 rounded-lg bg-neutral-50 px-3 py-2">
        <p className="break-words text-xs font-medium text-primary-700">{label}</p>
        <p className="break-words hyphens-auto text-neutral-900">
          {capitalizeFirst(bank[answer.ref.category][answer.ref.index][choice], locale)}
        </p>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-primary-50 px-4 py-6 text-center">
        <p className="text-sm font-medium text-primary-700">
          {isGuess ? t('scoreTitle.guess') : t('scoreTitle.secret')}
        </p>
        <p dir="ltr" className="mt-1 text-5xl font-extrabold tabular-nums text-neutral-900">
          {score}
          <span className="text-3xl text-neutral-500"> / {answers.length}</span>
        </p>
        <p className="mt-3 text-lg text-neutral-800">
          {t(`verdicts.${isGuess ? 'guess' : 'secret'}.${verdictKey(score, answers.length)}`)}
        </p>
        {isGuess && (
          <ul className="mt-3 space-y-1 text-sm text-neutral-600">
            {([0, 1] as const).map((player) => {
              // 某人猜的题，就是另一人先选的题
              const guessed = answers.filter((answer) => answer.starter === otherPlayer(player));
              if (guessed.length === 0) return null;
              return (
                <li key={player} className="break-words">
                  {t('guesserScore', {
                    name: names[player],
                    score: guessed.filter(isMatch).length,
                    total: guessed.length,
                  })}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={onAgain} className="btn btn-primary flex-1 sm:flex-none">
          {t('againButton')}
        </button>
        <button type="button" onClick={onSettings} className="btn btn-secondary flex-1 sm:flex-none">
          {t('settingsButton')}
        </button>
        <button type="button" onClick={onCopy} className="btn btn-secondary flex-1 sm:flex-none">
          {isCopied ? t('copied') : t('copyResults')}
        </button>
      </div>

      {differences.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-neutral-900">{t('diffTitle')}</h3>
          <p className="mt-1 text-sm text-neutral-600">
            {isGuess ? t('diffIntro.guess') : t('diffIntro.secret')}
          </p>
          <ol className="mt-3 space-y-3">
            {visible.map((answer, index) => (
              <li
                key={index}
                className="grid gap-2 rounded-xl border border-neutral-200 p-3 sm:grid-cols-2"
              >
                {renderPick(answer, 0)}
                {renderPick(answer, 1)}
              </li>
            ))}
          </ol>
          {visible.length < differences.length && (
            <button
              type="button"
              onClick={() => setIsExpanded(true)}
              className="mt-3 text-sm text-primary-600 underline underline-offset-2 hover:text-primary-700"
            >
              {t('showAll', { count: differences.length })}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
