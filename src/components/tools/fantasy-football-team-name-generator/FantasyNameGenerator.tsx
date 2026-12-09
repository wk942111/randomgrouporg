'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { NameListInput } from '@/components/tools/shared/NameListInput';
import { NumberStepper } from '@/components/tools/shared/NumberStepper';
import { OptionToggle } from '@/components/tools/shared/OptionToggle';
import { ResultToolbar } from '@/components/tools/shared/ResultToolbar';
import { IconButton } from '@/components/tools/team-name-generator/NameActions';
import { copyText } from '@/utils/download';
import { parseLines } from '@/utils/random';
import { MAX_FAVORITES, loadFavorites, storeFavorites } from './favorites';
import {
  KEYWORD_KINDS,
  STYLE_FILTERS,
  countCharacters,
  drawNames,
  type KeywordKind,
  type NameBank,
  type StyleFilter,
} from './names';

type Mode = 'ideas' | 'league';

interface Team {
  name: string;
  isLocked: boolean;
}

const MODES: Mode[] = ['ideas', 'league'];
const MIN_TEAMS = 4;
const MAX_COUNT = 20;
const MAX_KEYWORD_LENGTH = 24;
const NO_LIMIT = 'none';

export function FantasyNameGenerator() {
  const t = useTranslations('tools.fantasyTeamName.ui');
  const bank: NameBank = { names: t.raw('names'), templates: t.raw('templates') };
  // 中日韩队名字数少，各语言的可选上限写在文案文件里
  const limits = t.raw('limits') as number[];
  const keywordId = useId();

  const [mode, setMode] = useState<Mode>('ideas');
  const [style, setStyle] = useState<StyleFilter>('any');
  const [limit, setLimit] = useState(NO_LIMIT);
  const [keyword, setKeyword] = useState('');
  const [keywordKind, setKeywordKind] = useState<KeywordKind>('person');
  const [ideaCount, setIdeaCount] = useState(10);
  const [teamCount, setTeamCount] = useState(10);
  const [managerText, setManagerText] = useState('');
  const [ideas, setIdeas] = useState<string[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  // 两种模式各自记录：符合条件的队名是否不够、用其他队名补过
  const [filled, setFilled] = useState<Record<Mode, boolean>>({ ideas: false, league: false });
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isFavoritesFull, setIsFavoritesFull] = useState(false);
  const [copiedName, setCopiedName] = useState<string | null>(null);
  // 最近显示过的名字，连续点击时优先给出没见过的
  const seenRef = useRef<Set<string>>(new Set());
  const copyTimerRef = useRef<number>();

  const trimmedKeyword = keyword.trim();
  const managers = parseLines(managerText).slice(0, MAX_COUNT);
  const isLeagueMode = mode === 'league';

  const draw = (count: number, exclude: string[] = []) => {
    const result = drawNames(
      count,
      {
        style,
        keyword: trimmedKeyword,
        keywordKind,
        maxLength: limit === NO_LIMIT ? null : Number(limit),
      },
      bank,
      seenRef.current,
      exclude
    );
    // 出现了旧名字，说明这一类已经轮完，重新开始记录
    if (result.names.some((name) => seenRef.current.has(name))) seenRef.current = new Set(exclude);
    result.names.forEach((name) => seenRef.current.add(name));
    return result;
  };

  const generateIdeas = () => {
    const { names, isFilled } = draw(ideaCount);
    setIdeas(names);
    setFilled((current) => ({ ...current, ideas: isFilled }));
  };

  const generateTeams = () => {
    const kept = teams.slice(0, teamCount);
    const lockedNames = kept.filter((team) => team.isLocked).map((team) => team.name);
    const { names, isFilled } = draw(teamCount - lockedNames.length, lockedNames);
    setTeams(
      Array.from({ length: teamCount }, (_, index) =>
        kept[index]?.isLocked ? kept[index] : { name: names.shift() as string, isLocked: false }
      )
    );
    setFilled((current) => ({ ...current, league: isFilled }));
  };

  // 挂载后再生成第一批名字并读取收藏，避免与服务端渲染不一致
  useEffect(() => {
    generateIdeas();
    setFavorites(loadFavorites());
    return () => window.clearTimeout(copyTimerRef.current);
    // 只在挂载时执行一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGenerate = isLeagueMode ? generateTeams : generateIdeas;

  const handleModeChange = (next: Mode) => {
    setMode(next);
    if (next === 'league' && teams.length === 0) generateTeams();
  };

  const handleManagersChange = (text: string) => {
    setManagerText(text);
    // 球队数量跟随玩家人数，之后仍可手动调整
    const count = parseLines(text).length;
    if (count > 0) setTeamCount(Math.min(MAX_COUNT, Math.max(MIN_TEAMS, count)));
  };

  const toggleLock = (index: number) =>
    setTeams(teams.map((team, i) => (i === index ? { ...team, isLocked: !team.isLocked } : team)));

  const rerollTeam = (index: number) => {
    const { names, isFilled } = draw(
      1,
      teams.map((team) => team.name)
    );
    setTeams(teams.map((team, i) => (i === index ? { ...team, name: names[0] } : team)));
    if (isFilled) setFilled((current) => ({ ...current, league: true }));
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

  const getTeamLabel = (index: number) => managers[index] ?? t('teamLabel', { number: index + 1 });

  const renderNameButtons = (name: string) => {
    const isCopied = copiedName === name;
    const isSaved = favorites.includes(name);
    return (
      <>
        <IconButton
          icon={isCopied ? 'check' : 'copy'}
          label={isCopied ? t('copied') : t('copyName', { name })}
          onClick={() => handleCopy(name)}
        />
        <IconButton
          icon="star"
          label={t('saveName', { name })}
          onClick={() => toggleFavorite(name)}
          isPressed={isSaved}
          isFilled={isSaved}
        />
      </>
    );
  };

  const renderName = (name: string) => (
    <>
      <p className="font-semibold text-neutral-900 break-words" dir="auto">
        {name}
      </p>
      <p className="text-xs text-neutral-500" dir="auto">
        {t('charCount', { count: countCharacters(name) })}
      </p>
    </>
  );

  const toolbarLabels = {
    copy: t('copyAll'),
    copied: t('copied'),
    exportTxt: t('exportTxt'),
  };
  const hasResults = isLeagueMode ? teams.length > 0 : ideas.length > 0;
  const getResultText = () =>
    (isLeagueMode
      ? teams.map(({ name }, index) => t('teamLine', { team: getTeamLabel(index), name }))
      : ideas
    ).join('\n');

  return (
    <div className="space-y-8">
      <div className="card p-6 bg-white">
        <div className="flex flex-col gap-5">
          {/* 手机端把长度限制排到主按钮之后，让主按钮更靠上 */}
          <div className="contents md:flex md:flex-wrap gap-x-8 gap-y-5">
            <OptionToggle
              label={t('modeLabel')}
              value={mode}
              options={MODES.map((value) => ({ value, label: t(`modes.${value}`) }))}
              onChange={handleModeChange}
            />
            {isLeagueMode ? (
              <NumberStepper
                key="league"
                label={t('teamCountLabel')}
                value={teamCount}
                onChange={(value) => setTeamCount(Math.round(value))}
                min={MIN_TEAMS}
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
            <div className="order-last md:order-none">
              <OptionToggle
                label={t('limitLabel')}
                value={limit}
                options={[
                  { value: NO_LIMIT, label: t('limitNone') },
                  ...limits.map((value) => ({ value: String(value), label: String(value) })),
                ]}
                onChange={setLimit}
              />
            </div>
          </div>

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

          {/* 关键词和主按钮放在同一行，桌面端首屏即可点到 */}
          <div className="space-y-2">
            <div className="flex flex-col md:flex-row md:flex-wrap md:items-end gap-x-6 gap-y-4">
              <div className="space-y-2 md:flex-1 md:min-w-[200px]">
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
              </div>
              {/* 手机端填了关键词才显示类型选择 */}
              <div className={trimmedKeyword ? '' : 'hidden md:block'}>
                <OptionToggle
                  label={t('keywordKindLabel')}
                  value={keywordKind}
                  options={KEYWORD_KINDS.map((value) => ({
                    value,
                    label: t(`keywordKinds.${value}`),
                  }))}
                  onChange={setKeywordKind}
                />
              </div>
              <button type="button" onClick={handleGenerate} className="btn btn-primary md:flex-1">
                {t('generateButton')}
              </button>
            </div>
            <p className="text-xs text-neutral-500" dir="auto">
              {t('keywordHint')}
            </p>
          </div>

          {isLeagueMode && (
            <details className="rounded-lg border border-neutral-200 px-4 py-3">
              <summary className="cursor-pointer text-sm font-medium text-neutral-700">
                {t('managersSummary')}
              </summary>
              <div className="mt-4 space-y-2">
                <NameListInput
                  label={t('managersLabel')}
                  value={managerText}
                  onChange={handleManagersChange}
                  placeholder={t('managersPlaceholder')}
                  countLabel={`${managers.length} / ${MAX_COUNT}`}
                  minHeightClass="min-h-[140px]"
                />
                <p className="text-xs text-neutral-500" dir="auto">
                  {t('managersHint', { min: MIN_TEAMS, max: MAX_COUNT })}
                </p>
              </div>
            </details>
          )}
        </div>

        {/* 结果 */}
        <div className="mt-6 border-t border-neutral-100 pt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-medium text-neutral-900">
              {isLeagueMode ? t('leagueTitle') : t('resultsTitle')}
            </h2>
            {hasResults && (
              <ResultToolbar
                getText={getResultText}
                fileName={isLeagueMode ? 'fantasy_league_teams' : 'fantasy_team_names'}
                labels={toolbarLabels}
              />
            )}
          </div>

          {filled[mode] && (
            <p
              role="status"
              dir="auto"
              className="rounded-lg bg-primary-50 border border-primary-200 px-4 py-3 text-sm text-primary-700"
            >
              {t('filledNotice')}
            </p>
          )}

          <div className="min-h-[340px]" aria-live="polite">
            {!hasResults ? (
              <p className="min-h-[340px] flex items-center justify-center rounded-xl border border-dashed border-neutral-200 p-6 text-center text-neutral-400">
                {t('empty')}
              </p>
            ) : isLeagueMode ? (
              <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {teams.map((team, index) => {
                  const teamLabel = getTeamLabel(index);
                  return (
                    <li
                      key={index}
                      className={`min-w-0 rounded-lg border ps-4 pe-2 py-2 ${
                        team.isLocked ? 'border-primary-300 bg-primary-50' : 'border-neutral-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="min-w-0 truncate text-sm text-neutral-500" dir="auto">
                          {teamLabel}
                        </span>
                        <span className="flex shrink-0">
                          <IconButton
                            icon={team.isLocked ? 'lock' : 'unlock'}
                            label={t('lockTeam', { team: teamLabel })}
                            onClick={() => toggleLock(index)}
                            isPressed={team.isLocked}
                          />
                          <IconButton
                            icon="refresh"
                            label={t('rerollTeam', { team: teamLabel })}
                            onClick={() => rerollTeam(index)}
                            disabled={team.isLocked}
                          />
                          {renderNameButtons(team.name)}
                        </span>
                      </div>
                      {renderName(team.name)}
                    </li>
                  );
                })}
              </ol>
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2">
                {ideas.map((name) => (
                  <li
                    key={name}
                    className="min-w-0 flex items-center justify-between gap-2 rounded-lg border border-neutral-200 ps-4 pe-2 py-2"
                  >
                    <div className="min-w-0 flex-1">{renderName(name)}</div>
                    <span className="flex shrink-0">{renderNameButtons(name)}</span>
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
          {isLeagueMode && <p className="text-sm text-neutral-500">{t('leagueHint')}</p>}
          <p className="text-sm text-neutral-500">
            {t('generalText')}{' '}
            <LocalizedLink
              href="/team-name-generator"
              className="font-medium text-primary-600 hover:text-primary-700 underline"
            >
              {t('generalLink')}
            </LocalizedLink>
          </p>
        </div>
      </div>

      {/* 收藏 */}
      <section aria-labelledby="fantasy-name-favorites" className="card p-6 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="fantasy-name-favorites" className="text-lg font-medium text-neutral-900">
            {t('favoritesTitle')}{' '}
            <span className="text-sm font-normal text-neutral-500" dir="ltr">
              ({favorites.length}/{MAX_FAVORITES})
            </span>
          </h2>
          {favorites.length > 0 && (
            <ResultToolbar
              getText={() => favorites.join('\n')}
              fileName="saved_fantasy_team_names"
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
