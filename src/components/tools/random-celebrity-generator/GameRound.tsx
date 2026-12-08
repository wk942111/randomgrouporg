'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { wordFontSize } from '../charades-generator/words';
import type { Person, PersonText } from './people';

/** clues：猜的人看线索；name：全队看姓名，猜的人提问 */
export type GameStyle = 'clues' | 'name';

const CLUE_COUNT = 3;

interface GameRoundProps {
  person: Person;
  text: PersonText;
  region: string;
  style: GameStyle;
  onGuessed: () => void;
  onSkip: () => void;
}

/** 进行中的一题；父组件用 key 保证换人时线索重新隐藏 */
export function GameRound({ person, text, region, style, onGuessed, onSkip }: GameRoundProps) {
  const t = useTranslations('tools.celebrityGenerator.ui');
  const [shownClues, setShownClues] = useState(1);
  const [isNameShown, setIsNameShown] = useState(style === 'name');

  const clues = [
    { label: t('clueCategory'), value: t(`categories.${person.category}`) },
    { label: t('clueRegion'), value: region },
    { label: t('clueKnown'), value: text.known },
  ];
  const visibleClues = style === 'name' ? CLUE_COUNT : shownClues;

  return (
    <div className="space-y-3">
      <div className="flex min-h-[248px] flex-col justify-center gap-3 rounded-xl border-2 border-primary-200 bg-primary-50 p-4">
        {isNameShown && (
          <p
            dir="auto"
            className="text-center font-bold leading-tight text-neutral-900 break-words"
            style={{ fontSize: style === 'name' ? wordFontSize(text.name, false) : '1.5rem' }}
          >
            {text.name}
          </p>
        )}
        <ol className="space-y-2">
          {clues.map((clue, index) => (
            <li
              key={clue.label}
              dir="auto"
              className={`rounded-lg px-3 py-2 break-words ${
                index < visibleClues
                  ? 'bg-white text-neutral-900'
                  : 'border border-dashed border-primary-200 text-neutral-400'
              }`}
            >
              {index < visibleClues ? (
                <>
                  <span className="text-sm text-neutral-500">{clue.label}</span>{' '}
                  <bdi className="font-medium">{clue.value}</bdi>
                </>
              ) : (
                t('clueHidden', { number: index + 1 })
              )}
            </li>
          ))}
        </ol>
      </div>

      <div className="flex gap-3">
        <button type="button" onClick={onSkip} className="btn btn-secondary min-w-0 flex-1 px-3 py-4">
          {t('skipButton')}
        </button>
        <button
          type="button"
          onClick={onGuessed}
          className="btn min-w-0 flex-1 bg-accent-600 px-3 py-4 text-white hover:bg-accent-700"
        >
          {t('guessedButton')}
        </button>
      </div>

      {style === 'clues' && (
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setShownClues(shownClues + 1)}
            disabled={shownClues >= CLUE_COUNT}
            className="btn btn-secondary flex-1 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t('nextClueButton')}
          </button>
          <button
            type="button"
            onClick={() => setIsNameShown(true)}
            disabled={isNameShown}
            className="btn btn-secondary flex-1 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t('showNameButton')}
          </button>
        </div>
      )}
    </div>
  );
}
