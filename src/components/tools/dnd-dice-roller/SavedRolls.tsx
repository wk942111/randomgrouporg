'use client';

import { useEffect, useId, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  MAX_ROLL_NAME_LENGTH,
  MAX_SAVED_ROLLS,
  loadSavedRolls,
  storeSavedRolls,
  type SavedRoll,
} from './rollStorage';

interface SavedRollsProps {
  /** 当前可保存的公式；骰池为空或公式有误时为 null */
  formula: string | null;
  isRolling: boolean;
  onRoll: (roll: SavedRoll) => void;
}

/** 常用掷骰：名称 + 公式，保存在浏览器本地，一键掷骰 */
export function SavedRolls({ formula, isRolling, onRoll }: SavedRollsProps) {
  const t = useTranslations('tools.dndDiceRoller.ui');
  const nameId = useId();
  const [rolls, setRolls] = useState<SavedRoll[]>([]);
  const [name, setName] = useState('');

  useEffect(() => setRolls(loadSavedRolls()), []);

  const update = (next: SavedRoll[]) => {
    setRolls(next);
    storeSavedRolls(next);
  };

  const finalName = name.trim() || formula || '';
  const isFull = rolls.length >= MAX_SAVED_ROLLS && !rolls.some((roll) => roll.name === finalName);

  const handleSave = () => {
    if (!formula || isFull) return;
    const entry = { name: finalName, formula };
    const exists = rolls.some((roll) => roll.name === finalName);
    update(exists ? rolls.map((roll) => (roll.name === finalName ? entry : roll)) : [...rolls, entry]);
    setName('');
  };

  return (
    <section className="space-y-3">
      <h3 className="text-sm font-medium text-neutral-700">{t('savedTitle')}</h3>
      {rolls.length > 0 && (
        <ul className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2">
          {rolls.map((roll) => (
            <li key={roll.name} className="flex min-w-0 rounded-lg border border-neutral-200 bg-white overflow-hidden">
              <button
                type="button"
                onClick={() => onRoll(roll)}
                disabled={isRolling}
                aria-label={t('rollSaved', { name: roll.name })}
                className="flex-1 min-w-0 px-3 py-2 text-start hover:bg-primary-50 disabled:opacity-60"
              >
                <span className="block truncate text-sm font-semibold text-neutral-800" dir="auto">
                  {roll.name}
                </span>
                <span className="block truncate font-mono text-xs text-neutral-500" dir="ltr">
                  {roll.formula}
                </span>
              </button>
              <button
                type="button"
                onClick={() => update(rolls.filter((item) => item.name !== roll.name))}
                aria-label={t('deleteSaved', { name: roll.name })}
                className="w-9 shrink-0 text-lg text-neutral-400 hover:text-red-600"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <form
        className="flex flex-wrap gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          handleSave();
        }}
      >
        <label htmlFor={nameId} className="sr-only">
          {t('nameLabel')}
        </label>
        <input
          id={nameId}
          type="text"
          dir="auto"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={MAX_ROLL_NAME_LENGTH}
          placeholder={t('namePlaceholder')}
          autoComplete="off"
          className="input-field flex-1 min-w-[8rem] py-2 px-3"
        />
        <button
          type="submit"
          disabled={!formula || isFull}
          className="btn btn-secondary shrink-0 text-sm py-2 px-4 disabled:opacity-50"
        >
          {t('saveButton')}
        </button>
      </form>
      <p className="text-sm text-neutral-500">
        {isFull ? t('savedFull', { max: MAX_SAVED_ROLLS }) : t('savedHint', { max: MAX_SAVED_ROLLS })}
      </p>
    </section>
  );
}
