'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { NumberStepper } from '@/components/tools/shared/NumberStepper';
import { OptionToggle } from '@/components/tools/shared/OptionToggle';
import { ResultToolbar } from '@/components/tools/shared/ResultToolbar';
import { copyText } from '@/utils/download';
import { IconButton, NameActions } from './NameActions';
import { MAX_FAVORITES, loadFavorites, storeFavorites } from './favorites';
import { STYLE_FILTERS, drawNames, type NameBank, type StyleFilter } from './names';

type Mode = 'ideas' | 'teams';

interface Team {
  name: string;
  isLocked: boolean;
}

const MODES: Mode[] = ['ideas', 'teams'];
const MAX_COUNT = 20;
const MAX_KEYWORD_LENGTH = 30;

export function TeamNameGenerator() {
  const t = useTranslations('tools.teamNameGenerator.ui');
  const bank: NameBank = {
    names: t.raw('names'),
    combo: t.raw('combo'),
    templates: t.raw('templates'),
  };
  const keywordId = useId();

  const [mode, setMode] = useState<Mode>('ideas');
  const [style, setStyle] = useState<StyleFilter>('any');
  const [keyword, setKeyword] = useState('');
  const [ideaCount, setIdeaCount] = useState(8);
  const [teamCount, setTeamCount] = useState(4);
  const [ideas, setIdeas] = useState<string[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isFavoritesFull, setIsFavoritesFull] = useState(false);
  const [copiedName, setCopiedName] = useState<string | null>(null);
  // 最近显示过的名字，连续点击时优先给出没见过的
  const seenRef = useRef<Set<string>>(new Set());
  const copyTimerRef = useRef<number>();

  const trimmedKeyword = keyword.trim();

  const draw = (count: number, exclude: string[] = []): string[] => {
    const names = drawNames(
      count,
      { style, keyword: trimmedKeyword },
      bank,
      seenRef.current,
      exclude
    );
    // 出现了旧名字，说明这一类已经轮完，重新开始记录
    if (names.some((name) => seenRef.current.has(name))) seenRef.current = new Set(exclude);
    names.forEach((name) => seenRef.current.add(name));
    return names;
  };

  const generateTeams = () => {
    const kept = teams.slice(0, teamCount);
    const lockedNames = kept.filter((team) => team.isLocked).map((team) => team.name);
    const newNames = draw(teamCount - lockedNames.length, lockedNames);
    setTeams(
      Array.from({ length: teamCount }, (_, index) =>
        kept[index]?.isLocked ? kept[index] : { name: newNames.shift() as string, isLocked: false }
      )
    );
  };

  // 挂载后再生成第一批名字并读取收藏，避免与服务端渲染不一致
  useEffect(() => {
    setIdeas(draw(ideaCount));
    setFavorites(loadFavorites());
    return () => window.clearTimeout(copyTimerRef.current);
    // 只在挂载时执行一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGenerate = () => {
    if (mode === 'ideas') setIdeas(draw(ideaCount));
    else generateTeams();
  };

  const handleModeChange = (next: Mode) => {
    setMode(next);
    if (next === 'teams' && teams.length === 0) generateTeams();
  };

  const toggleLock = (index: number) =>
    setTeams(teams.map((team, i) => (i === index ? { ...team, isLocked: !team.isLocked } : team)));

  const rerollTeam = (index: number) => {
    const [name] = draw(
      1,
      teams.map((team) => team.name)
    );
    setTeams(teams.map((team, i) => (i === index ? { ...team, name } : team)));
  };

  const handleCopy = async (name: string) => {
    const isSuccess = await copyText(name);
    setCopiedName(isSuccess ? name : null);
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedName(null), 2000);
  };

  const updateFavorites = (next: string[]) => {
    setFavorites(next);
    setIsFavoritesFull(false);
    storeFavorites(next);
  };

  const removeFavorite = (name: string) =>
    updateFavorites(favorites.filter((favorite) => favorite !== name));

  const toggleFavorite = (name: string) => {
    if (favorites.includes(name)) removeFavorite(name);
    else if (favorites.length >= MAX_FAVORITES) setIsFavoritesFull(true);
    else updateFavorites([name, ...favorites]);
  };

  const getActionProps = (name: string) => ({
    name,
    isCopied: copiedName === name,
    isSaved: favorites.includes(name),
    onCopy: () => handleCopy(name),
    onToggleSave: () => toggleFavorite(name),
  });

  const toolbarLabels = {
    copy: t('copyAll'),
    copied: t('copied'),
    exportTxt: t('exportTxt'),
  };
  const isTeamMode = mode === 'teams';
  const hasResults = isTeamMode ? teams.length > 0 : ideas.length > 0;
  const getResultText = () =>
    (isTeamMode
      ? teams.map(({ name }, index) => t('teamLine', { number: index + 1, name }))
      : ideas
    ).join('\n');

  return (
    <div className="space-y-8">
      <div className="card p-6 bg-white">
        {/* 设置：全部排在主按钮上方，桌面端只占两行 */}
        <div className="space-y-5">
          <fieldset className="space-y-2" disabled={trimmedKeyword !== ''}>
            <legend className="block text-sm font-medium text-neutral-700">
              {t('styleLabel')}
            </legend>
            <div className="flex flex-wrap gap-2">
              {STYLE_FILTERS.map((value) => {
                const isActive = value === style;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setStyle(value)}
                    className={`px-3 sm:px-4 py-1.5 text-sm rounded-full border transition-colors disabled:opacity-40 ${
                      isActive
                        ? 'bg-primary-600 border-primary-600 text-white'
                        : 'bg-white border-neutral-200 text-neutral-700 enabled:hover:border-primary-300'
                    }`}
                  >
                    {t(`styles.${value}`)}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="flex flex-col md:flex-row md:flex-wrap gap-x-8 gap-y-5">
            <OptionToggle
              label={t('modeLabel')}
              value={mode}
              options={MODES.map((value) => ({ value, label: t(`modes.${value}`) }))}
              onChange={handleModeChange}
            />
            {isTeamMode ? (
              <NumberStepper
                key="teams"
                label={t('teamCountLabel')}
                value={teamCount}
                onChange={(value) => setTeamCount(Math.round(value))}
                min={2}
                max={MAX_COUNT}
              />
            ) : (
              <NumberStepper
                key="ideas"
                label={t('countLabel')}
                value={ideaCount}
                onChange={(value) => setIdeaCount(Math.round(value))}
                min={1}
                max={MAX_COUNT}
              />
            )}
            <div className="space-y-2 md:flex-1 md:min-w-[240px]">
              <label htmlFor={keywordId} className="block text-sm font-medium text-neutral-700">
                {t('keywordLabel')}
              </label>
              <input
                id={keywordId}
                type="text"
                dir="auto"
                value={keyword}
                maxLength={MAX_KEYWORD_LENGTH}
                onChange={(event) => setKeyword(event.target.value)}
                onKeyDown={(event) => {
                  // 输入法选词时的回车不触发生成
                  if (event.key === 'Enter' && !event.nativeEvent.isComposing) handleGenerate();
                }}
                placeholder={t('keywordPlaceholder')}
                className="input-field"
              />
              <p className="text-xs text-neutral-500">{t('keywordHint')}</p>
            </div>
          </div>

          <button type="button" onClick={handleGenerate} className="btn btn-primary w-full">
            {t('generateButton')}
          </button>
        </div>

        {/* 结果 */}
        <div className="mt-6 border-t border-neutral-100 pt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-medium text-neutral-900">
              {isTeamMode ? t('teamsTitle') : t('resultsTitle')}
            </h2>
            {hasResults && (
              <ResultToolbar
                getText={getResultText}
                fileName={isTeamMode ? 'team_name_list' : 'team_names'}
                labels={toolbarLabels}
              />
            )}
          </div>

          <div className="min-h-[280px]" aria-live="polite">
            {!hasResults ? (
              <p className="min-h-[280px] flex items-center justify-center rounded-xl border border-dashed border-neutral-200 p-6 text-center text-neutral-400">
                {t('empty')}
              </p>
            ) : isTeamMode ? (
              <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {teams.map((team, index) => (
                  <li
                    key={index}
                    className={`min-w-0 rounded-lg border px-4 py-3 ${
                      team.isLocked ? 'border-primary-300 bg-primary-50' : 'border-neutral-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm text-neutral-500">
                        {t('teamLabel', { number: index + 1 })}
                      </span>
                      <NameActions {...getActionProps(team.name)}>
                        <IconButton
                          icon={team.isLocked ? 'lock' : 'unlock'}
                          label={t('lockTeam', { number: index + 1 })}
                          onClick={() => toggleLock(index)}
                          isPressed={team.isLocked}
                        />
                        <IconButton
                          icon="refresh"
                          label={t('rerollTeam', { number: index + 1 })}
                          onClick={() => rerollTeam(index)}
                          disabled={team.isLocked}
                        />
                      </NameActions>
                    </div>
                    <p
                      className="mt-1 text-lg font-semibold text-neutral-900 break-words"
                      dir="auto"
                    >
                      {team.name}
                    </p>
                  </li>
                ))}
              </ol>
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2">
                {ideas.map((name) => (
                  <li
                    key={name}
                    className="min-w-0 flex items-center justify-between gap-2 rounded-lg border border-neutral-200 ps-4 pe-2 py-2"
                  >
                    <span
                      className="min-w-0 flex-1 font-semibold text-neutral-900 break-words"
                      dir="auto"
                    >
                      {name}
                    </span>
                    <NameActions {...getActionProps(name)} />
                  </li>
                ))}
              </ul>
            )}
          </div>

          {isFavoritesFull && (
            <p
              role="status"
              className="rounded-lg bg-primary-50 border border-primary-200 px-4 py-3 text-sm text-primary-700"
            >
              {t('favoritesFull', { max: MAX_FAVORITES })}
            </p>
          )}
          {isTeamMode && <p className="text-sm text-neutral-500">{t('teamHint')}</p>}
          <p className="text-sm text-neutral-500">
            {t('splitText')}{' '}
            <LocalizedLink
              href="/random-team-generator"
              className="font-medium text-primary-600 hover:text-primary-700 underline"
            >
              {t('splitLink')}
            </LocalizedLink>
          </p>
        </div>
      </div>

      {/* 收藏 */}
      <section aria-labelledby="team-name-favorites" className="card p-6 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="team-name-favorites" className="text-lg font-medium text-neutral-900">
            {t('favoritesTitle')}{' '}
            <span className="text-sm font-normal text-neutral-500" dir="ltr">
              ({favorites.length}/{MAX_FAVORITES})
            </span>
          </h2>
          {favorites.length > 0 && (
            <ResultToolbar
              getText={() => favorites.join('\n')}
              fileName="saved_team_names"
              labels={toolbarLabels}
            />
          )}
        </div>

        {favorites.length === 0 ? (
          <p className="mt-3 text-sm text-neutral-500">{t('favoritesEmpty')}</p>
        ) : (
          <ul className="mt-4 flex flex-wrap gap-2">
            {favorites.map((name) => (
              <li
                key={name}
                className="max-w-full inline-flex items-center rounded-lg border border-neutral-200 ps-3"
              >
                <span className="min-w-0 text-sm text-neutral-900 break-words" dir="auto">
                  {name}
                </span>
                <IconButton
                  icon="remove"
                  label={t('removeFavorite', { name })}
                  onClick={() => removeFavorite(name)}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
