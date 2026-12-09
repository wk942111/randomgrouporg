'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { NameListInput } from '@/components/tools/shared/NameListInput';
import { NumberStepper } from '@/components/tools/shared/NumberStepper';
import { OptionToggle } from '@/components/tools/shared/OptionToggle';
import { ResultToolbar } from '@/components/tools/shared/ResultToolbar';
import { IconButton } from '@/components/tools/team-name-generator/NameActions';
import { csvCell } from '@/utils/download';
import { parseLines } from '@/utils/random';
import { PowerCard } from './PowerCard';
import { MAX_FAVORITES, loadFavorites, storeFavorites, type FavoritePower } from './favorites';
import {
  POWER_TYPES,
  availablePowers,
  drawLimit,
  drawPowers,
  refKey,
  type DrawnPower,
  type PowerBank,
  type PowerType,
} from './powers';

type Mode = 'ideas' | 'players';

const MODES: Mode[] = ['ideas', 'players'];
const MAX_COUNT = 6;
const DEFAULT_COUNT = 3;
const CARD_SEPARATOR = '\n\n';

export function PowerGenerator() {
  const t = useTranslations('tools.powerGenerator.ui');
  const bank: PowerBank = { powers: t.raw('powers'), limits: t.raw('limits') };
  const levels = t.raw('levels') as string[];

  const [mode, setMode] = useState<Mode>('ideas');
  // 空数组表示全部类型
  const [selectedTypes, setSelectedTypes] = useState<PowerType[]>([]);
  const [count, setCount] = useState(DEFAULT_COUNT);
  const [namesText, setNamesText] = useState('');
  const [isLevelShown, setIsLevelShown] = useState(true);
  const [isLimitShown, setIsLimitShown] = useState(true);
  const [cardsByMode, setCardsByMode] = useState<Record<Mode, DrawnPower[]>>({
    ideas: [],
    players: [],
  });
  const [error, setError] = useState('');
  const [favorites, setFavorites] = useState<FavoritePower[]>([]);
  const [isFavoritesFull, setIsFavoritesFull] = useState(false);
  // 最近显示过的能力，连续点击时优先给出没见过的
  const seenRef = useRef<Set<string>>(new Set());

  const isPlayerMode = mode === 'players';
  const cards = cardsByMode[mode];
  const names = parseLines(namesText);
  const activeTypes = selectedTypes.length > 0 ? selectedTypes : POWER_TYPES;
  const canReroll = availablePowers(bank, activeTypes, cards).length > 0;

  const setCards = (next: DrawnPower[]) => setCardsByMode({ ...cardsByMode, [mode]: next });

  const draw = (amount: number, kept: DrawnPower[]): DrawnPower[] => {
    const drawn = drawPowers(amount, bank, activeTypes, kept, seenRef.current);
    const keys = drawn.map((card) => refKey(card.power));
    // 出现了旧能力，说明这些类型已经轮完，重新开始记录
    if (keys.some((key) => seenRef.current.has(key))) seenRef.current = new Set();
    keys.forEach((key) => seenRef.current.add(key));
    return drawn;
  };

  // 挂载后再生成第一批能力并读取收藏，避免与服务端渲染不一致
  useEffect(() => {
    setCardsByMode({ ideas: draw(DEFAULT_COUNT, []), players: [] });
    setFavorites(loadFavorites());
    // 只在挂载时执行一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** 每个位置上要保留的锁定卡片；按名单分配时，锁定的能力跟着名字走 */
  const getLockedSlots = (): (DrawnPower | undefined)[] => {
    if (!isPlayerMode) {
      return Array.from({ length: count }, (_, i) => (cards[i]?.isLocked ? cards[i] : undefined));
    }
    const locked = cards.filter((card) => card.isLocked);
    return names.map((name) => {
      const index = locked.findIndex((card) => card.player === name);
      return index === -1 ? undefined : locked.splice(index, 1)[0];
    });
  };

  const handleGenerate = () => {
    if (isPlayerMode && names.length === 0) {
      setError(t('needNames'));
      return;
    }
    const slots = getLockedSlots();
    const kept = slots.filter((card): card is DrawnPower => card !== undefined);
    const amount = slots.length - kept.length;
    const available = availablePowers(bank, activeTypes, kept).length;
    if (amount > available) {
      setError(t('tooManyNames', { names: names.length, powers: available + kept.length }));
      return;
    }

    const drawn = draw(amount, kept);
    setError('');
    setCards(
      slots.map((slot, index) => {
        const card = slot ?? (drawn.shift() as DrawnPower);
        return isPlayerMode ? { ...card, player: names[index] } : card;
      })
    );
  };

  const handleModeChange = (next: Mode) => {
    setMode(next);
    setError('');
  };

  const toggleType = (type: PowerType) => {
    const next = selectedTypes.includes(type)
      ? selectedTypes.filter((selected) => selected !== type)
      : [...selectedTypes, type];
    setSelectedTypes(next.length === POWER_TYPES.length ? [] : next);
    setError('');
  };

  const updateCard = (index: number, changes: Partial<DrawnPower>) =>
    setCards(cards.map((card, i) => (i === index ? { ...card, ...changes } : card)));

  const rerollCard = (index: number) => {
    const [next] = draw(1, cards);
    if (next) updateCard(index, { power: next.power, limit: next.limit, level: next.level });
  };

  const getPower = ({ power }: DrawnPower) => bank.powers[power.group][power.index];
  const getLimit = ({ limit }: DrawnPower) => bank.limits[limit.group][limit.index];
  const getLevel = ({ level }: DrawnPower) => t('levelValue', { level, name: levels[level - 1] });

  const getPowerText = (card: DrawnPower): string => {
    const { name, text } = getPower(card);
    const lines = [t('nameWithType', { name, type: t(`types.${card.power.group}`) }), text];
    if (isLevelShown) lines.push(t('line', { label: t('levelLabel'), value: getLevel(card) }));
    if (isLimitShown) lines.push(t('line', { label: t('limitLabel'), value: getLimit(card) }));
    return lines.join('\n');
  };

  /** 复制和导出用的文本：按名单分配时第一行是名字 */
  const getCardText = (card: DrawnPower): string =>
    card.player === undefined ? getPowerText(card) : `${card.player}\n${getPowerText(card)}`;

  const getPlayersCsv = (): string => {
    const header = [
      t('columns.player'),
      t('columns.power'),
      t('columns.type'),
      t('columns.description'),
      ...(isLevelShown ? [t('levelLabel')] : []),
      ...(isLimitShown ? [t('limitLabel')] : []),
    ];
    const rows = cards.map((card) => {
      const { name, text } = getPower(card);
      return [
        card.player ?? '',
        name,
        t(`types.${card.power.group}`),
        text,
        ...(isLevelShown ? [String(card.level)] : []),
        ...(isLimitShown ? [getLimit(card)] : []),
      ];
    });
    return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
  };

  const updateFavorites = (next: FavoritePower[]) => {
    setFavorites(next);
    setIsFavoritesFull(false);
    storeFavorites(next);
  };

  const removeFavorite = (text: string) =>
    updateFavorites(favorites.filter((favorite) => favorite.text !== text));

  const toggleFavorite = (card: DrawnPower) => {
    const text = getPowerText(card);
    if (favorites.some((favorite) => favorite.text === text)) removeFavorite(text);
    else if (favorites.length >= MAX_FAVORITES) setIsFavoritesFull(true);
    else updateFavorites([{ name: getPower(card).name, text }, ...favorites]);
  };

  const toolbarLabels = {
    copy: t('copyAll'),
    copied: t('copied'),
    exportTxt: t('exportTxt'),
    exportCsv: t('exportCsv'),
  };

  const extras = [
    { label: t('levelLabel'), isChecked: isLevelShown, onChange: setIsLevelShown },
    { label: t('limitLabel'), isChecked: isLimitShown, onChange: setIsLimitShown },
  ];

  const renderTypeChip = (label: string, isActive: boolean, onClick: () => void) => (
    <button
      key={label}
      type="button"
      aria-pressed={isActive}
      onClick={onClick}
      className={`px-3 sm:px-4 py-1.5 text-sm rounded-full border transition-colors ${
        isActive
          ? 'bg-primary-600 border-primary-600 text-white'
          : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="space-y-8">
      <div className="card p-6 bg-white">
        <div className="space-y-5">
          <fieldset className="space-y-2">
            <legend className="block text-sm font-medium text-neutral-700">{t('typeLabel')}</legend>
            <div className="flex flex-wrap gap-2">
              {renderTypeChip(t('types.any'), selectedTypes.length === 0, () => {
                setSelectedTypes([]);
                setError('');
              })}
              {POWER_TYPES.map((type) =>
                renderTypeChip(t(`types.${type}`), selectedTypes.includes(type), () =>
                  toggleType(type)
                )
              )}
            </div>
          </fieldset>

          <div className="flex flex-col md:flex-row md:flex-wrap gap-x-8 gap-y-5">
            <OptionToggle
              label={t('modeLabel')}
              value={mode}
              options={MODES.map((value) => ({ value, label: t(`modes.${value}`) }))}
              onChange={handleModeChange}
            />
            {isPlayerMode ? (
              <div className="space-y-2 md:flex-1 md:min-w-[260px]">
                <NameListInput
                  label={t('namesLabel')}
                  value={namesText}
                  onChange={(value) => {
                    setNamesText(value);
                    setError('');
                  }}
                  placeholder={t('namesPlaceholder')}
                  countLabel={t('namesCount', { count: names.length })}
                  minHeightClass="min-h-[96px]"
                />
                {/* 始终占位，避免输入第一个名字后主按钮跳动；用 aria-disabled 保留焦点 */}
                <button
                  type="button"
                  onClick={() => {
                    if (namesText !== '') return;
                    setNamesText(t('sampleNames'));
                    setError('');
                  }}
                  aria-disabled={namesText !== ''}
                  className="text-sm font-medium text-primary-600 hover:text-primary-700 underline aria-disabled:opacity-40 aria-disabled:cursor-default"
                >
                  {t('sampleButton')}
                </button>
              </div>
            ) : (
              <NumberStepper
                label={t('countLabel')}
                value={count}
                onChange={(value) => setCount(Math.round(value))}
                min={1}
                max={MAX_COUNT}
              />
            )}
            <fieldset className="space-y-2">
              <legend className="block text-sm font-medium text-neutral-700">
                {t('extrasLabel')}
              </legend>
              <div className="flex flex-wrap gap-x-5 gap-y-2 md:py-2">
                {extras.map(({ label, isChecked, onChange }) => (
                  <label key={label} className="inline-flex items-center gap-2 text-neutral-700">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={(event) => onChange(event.target.checked)}
                      className="h-4 w-4 accent-primary-600"
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          <div className="space-y-2">
            <button type="button" onClick={handleGenerate} className="btn btn-primary w-full">
              {isPlayerMode ? t('assignButton') : t('generateButton')}
            </button>
            {error && (
              <p role="alert" className="text-sm text-red-600" dir="auto">
                {error}
              </p>
            )}
          </div>
        </div>

        {/* 结果 */}
        <div className="mt-6 border-t border-neutral-100 pt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-medium text-neutral-900">
              {isPlayerMode ? t('playersTitle') : t('resultsTitle')}
            </h2>
            {cards.length > 0 && (
              <ResultToolbar
                getText={() => cards.map(getCardText).join(CARD_SEPARATOR)}
                getCsv={isPlayerMode ? getPlayersCsv : undefined}
                fileName={isPlayerMode ? 'superpowers_by_name' : 'random_superpowers'}
                labels={toolbarLabels}
              />
            )}
          </div>

          <div className="min-h-[300px]" aria-live="polite">
            {cards.length === 0 ? (
              <p
                className="min-h-[300px] flex items-center justify-center rounded-xl border border-dashed border-neutral-200 p-6 text-center text-neutral-500"
                dir="auto"
              >
                {isPlayerMode ? t('emptyPlayers') : t('empty')}
              </p>
            ) : (
              <ul
                className={
                  cards.length === 1
                    ? 'max-w-xl mx-auto'
                    : 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3'
                }
              >
                {cards.map((card, index) => {
                  const text = getPowerText(card);
                  return (
                    <PowerCard
                      key={`${mode}-${index}`}
                      card={card}
                      power={getPower(card)}
                      limit={isLimitShown ? getLimit(card) : undefined}
                      isLevelShown={isLevelShown}
                      text={getCardText(card)}
                      isSaved={favorites.some((favorite) => favorite.text === text)}
                      canReroll={canReroll}
                      onToggleLock={() => updateCard(index, { isLocked: !card.isLocked })}
                      onReroll={() => rerollCard(index)}
                      onRerollLimit={() =>
                        updateCard(index, {
                          limit: drawLimit(bank, card.power, cards, card.limit),
                        })
                      }
                      onToggleSave={() => toggleFavorite(card)}
                    />
                  );
                })}
              </ul>
            )}
          </div>

          {isFavoritesFull && (
            <p
              role="status"
              className="rounded-lg bg-primary-50 border border-primary-200 px-4 py-3 text-sm text-primary-700"
              dir="auto"
            >
              {t('favoritesFull', { max: MAX_FAVORITES })}
            </p>
          )}
          <p className="text-sm text-neutral-500" dir="auto">
            {t('lockHint')}
          </p>
          <p className="text-sm text-neutral-500">
            {t('characterText')}{' '}
            <LocalizedLink
              href="/random-character-generator"
              className="font-medium text-primary-600 hover:text-primary-700 underline"
            >
              {t('characterLink')}
            </LocalizedLink>
          </p>
        </div>
      </div>

      {/* 收藏 */}
      <section aria-labelledby="power-favorites" className="card p-6 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="power-favorites" className="text-lg font-medium text-neutral-900">
            {t('favoritesTitle')}{' '}
            <span className="text-sm font-normal text-neutral-500" dir="ltr">
              ({favorites.length}/{MAX_FAVORITES})
            </span>
          </h2>
          {favorites.length > 0 && (
            <ResultToolbar
              getText={() => favorites.map((favorite) => favorite.text).join(CARD_SEPARATOR)}
              fileName="saved_superpowers"
              labels={toolbarLabels}
            />
          )}
        </div>

        {favorites.length === 0 ? (
          <p className="mt-3 text-sm text-neutral-500" dir="auto">
            {t('favoritesEmpty')}
          </p>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {favorites.map((favorite) => (
              <li
                key={favorite.text}
                className="min-w-0 flex items-start gap-1 rounded-lg border border-neutral-200 ps-4 pe-1 py-2"
              >
                <p
                  className="min-w-0 flex-1 py-1 whitespace-pre-line break-words text-sm text-neutral-700"
                  dir="auto"
                >
                  {favorite.text}
                </p>
                <IconButton
                  icon="remove"
                  label={t('removeFavorite', { name: favorite.name })}
                  onClick={() => removeFavorite(favorite.text)}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
