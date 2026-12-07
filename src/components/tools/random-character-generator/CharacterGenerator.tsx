'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '@/components/tools/shared/OptionToggle';
import { ResultToolbar } from '@/components/tools/shared/ResultToolbar';
import { CharacterCard } from './CharacterCard';
import { CopyButton } from './CopyButton';
import {
  AGES,
  FIELDS,
  THEMES,
  createBatch,
  createCharacter,
  fieldTexts,
  rerollField,
  type Character,
  type CharacterBank,
  type Field,
  type ThemeFilter,
} from './characters';
import { MAX_FAVORITES, loadFavorites, storeFavorites, type FavoriteCharacter } from './favorites';

type CountOption = '1' | '3' | '6';

const COUNT_OPTIONS: CountOption[] = ['1', '3', '6'];
const THEME_FILTERS: ThemeFilter[] = ['any', ...THEMES];
const CARD_SEPARATOR = '\n\n----------\n\n';

export function CharacterGenerator() {
  const t = useTranslations('tools.characterGenerator.ui');
  const bank = t.raw('bank') as CharacterBank;

  const [themeFilter, setThemeFilter] = useState<ThemeFilter>('any');
  const [count, setCount] = useState<CountOption>('1');
  const [characters, setCharacters] = useState<Character[]>([]);
  const [favorites, setFavorites] = useState<FavoriteCharacter[]>([]);
  // 收藏已满时，在被点击的那张卡片上显示提示
  const [fullCardId, setFullCardId] = useState<number | null>(null);
  const idRef = useRef(0);

  const nextId = () => {
    idRef.current += 1;
    return idRef.current;
  };

  // 挂载后再生成第一个角色并读取收藏，避免与服务端渲染不一致
  useEffect(() => {
    setCharacters(createBatch(1, 'any', bank, [], nextId));
    setFavorites(loadFavorites());
    // 只在挂载时执行一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getFieldText = (character: Character, field: Field): string => {
    if (field === 'age') {
      const age = character.values.age?.[0];
      return age === undefined ? '' : t(`ages.${AGES[age]}`);
    }
    return fieldTexts(character, field, bank).join(' · ');
  };

  const getCharacterText = (character: Character): string => {
    const lines = FIELDS.filter((field) => character.values[field]?.length).map((field) =>
      t('line', { label: t(`fields.${field}`), value: getFieldText(character, field) })
    );
    // 名字之后插入题材
    lines.splice(1, 0, t('line', { label: t('themeLabel'), value: t(`themes.${character.theme}`) }));
    return lines.join('\n');
  };

  const handleGenerate = () => {
    setCharacters(createBatch(Number(count), themeFilter, bank, characters, nextId));
  };

  const updateCharacter = (
    id: number,
    update: (character: Character, siblings: Character[]) => Character
  ) => {
    const siblings = characters.filter((other) => other.id !== id);
    setCharacters(
      characters.map((character) => (character.id === id ? update(character, siblings) : character))
    );
  };

  const toggleLock = (id: number, field: Field) =>
    updateCharacter(id, (character) => ({
      ...character,
      locks: character.locks.includes(field)
        ? character.locks.filter((locked) => locked !== field)
        : [...character.locks, field],
    }));

  const updateFavorites = (next: FavoriteCharacter[]) => {
    setFavorites(next);
    setFullCardId(null);
    storeFavorites(next);
  };

  const removeFavorite = (text: string) =>
    updateFavorites(favorites.filter((favorite) => favorite.text !== text));

  const toggleFavorite = (character: Character) => {
    const text = getCharacterText(character);
    if (favorites.some((favorite) => favorite.text === text)) {
      removeFavorite(text);
    } else if (favorites.length >= MAX_FAVORITES) {
      setFullCardId(character.id);
    } else {
      updateFavorites([{ name: getFieldText(character, 'name'), text }, ...favorites]);
    }
  };

  const toolbarLabels = {
    copy: t('copyAll'),
    copied: t('copied'),
    exportTxt: t('exportTxt'),
  };

  return (
    <div className="space-y-8">
      <div className="card p-6 bg-white">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* 设置 */}
          <div className="w-full lg:w-2/5 space-y-6">
            <fieldset className="space-y-2">
              <legend className="block text-sm font-medium text-neutral-700">{t('themeLabel')}</legend>
              <div className="flex flex-wrap gap-2">
                {THEME_FILTERS.map((value) => {
                  const isActive = value === themeFilter;
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setThemeFilter(value)}
                      className={`px-4 py-2 text-sm rounded-full border transition-colors ${
                        isActive
                          ? 'bg-primary-600 border-primary-600 text-white'
                          : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
                      }`}
                    >
                      {t(`themes.${value}`)}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <OptionToggle
              label={t('countLabel')}
              value={count}
              options={COUNT_OPTIONS.map((value) => ({ value, label: value }))}
              onChange={setCount}
            />

            <button type="button" onClick={handleGenerate} className="btn btn-primary w-full">
              {t('generateButton')}
            </button>
            <p className="text-sm text-neutral-500">{t('lockHint')}</p>
          </div>

          {/* 结果 */}
          <div className="w-full lg:w-3/5 min-w-0 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
              {characters.length > 0 && (
                <ResultToolbar
                  getText={() => characters.map(getCharacterText).join(CARD_SEPARATOR)}
                  fileName="random_characters"
                  labels={toolbarLabels}
                />
              )}
            </div>

            <div className="space-y-4" aria-live="polite">
              {characters.length === 0 ? (
                <p className="min-h-[240px] flex items-center justify-center rounded-xl border border-dashed border-neutral-200 p-6 text-center text-neutral-400">
                  {t('empty')}
                </p>
              ) : (
                characters.map((character) => {
                  const text = getCharacterText(character);
                  return (
                    <CharacterCard
                      key={character.id}
                      character={character}
                      getText={(field) => getFieldText(character, field)}
                      getCardText={() => text}
                      notice={
                        fullCardId === character.id
                          ? t('favoritesFull', { max: MAX_FAVORITES })
                          : undefined
                      }
                      isSaved={favorites.some((favorite) => favorite.text === text)}
                      onToggleSave={() => toggleFavorite(character)}
                      onToggleLock={(field) => toggleLock(character.id, field)}
                      onRerollField={(field) =>
                        updateCharacter(character.id, (current, siblings) =>
                          rerollField(current, field, bank, siblings)
                        )
                      }
                      onRerollCard={() =>
                        updateCharacter(character.id, (current, siblings) =>
                          createCharacter(current.id, themeFilter, bank, current, siblings)
                        )
                      }
                    />
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 收藏 */}
      <section aria-labelledby="character-favorites" className="card p-6 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="character-favorites" className="text-lg font-medium text-neutral-900">
            {t('favoritesTitle')}{' '}
            <span className="text-sm font-normal text-neutral-500" dir="ltr">
              ({favorites.length}/{MAX_FAVORITES})
            </span>
          </h2>
          {favorites.length > 0 && (
            <ResultToolbar
              getText={() => favorites.map((favorite) => favorite.text).join(CARD_SEPARATOR)}
              fileName="saved_characters"
              labels={toolbarLabels}
            />
          )}
        </div>

        {favorites.length === 0 ? (
          <p className="mt-3 text-sm text-neutral-500">{t('favoritesEmpty', { max: MAX_FAVORITES })}</p>
        ) : (
          <ul className="mt-4 grid gap-3 md:grid-cols-2 items-start">
            {favorites.map((favorite) => (
              <li key={favorite.text} className="min-w-0 rounded-lg border border-neutral-200 p-4">
                <details>
                  <summary className="cursor-pointer font-medium text-neutral-900 break-words">
                    <bdi>{favorite.name}</bdi>
                  </summary>
                  <p className="mt-3 whitespace-pre-line break-words text-sm text-neutral-700" dir="auto">
                    {favorite.text}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <CopyButton
                      getText={() => favorite.text}
                      label={t('copyCard')}
                      copiedLabel={t('copied')}
                    />
                    <button
                      type="button"
                      onClick={() => removeFavorite(favorite.text)}
                      className="btn btn-secondary text-sm py-2 px-4"
                    >
                      {t('removeFavorite')}
                    </button>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
