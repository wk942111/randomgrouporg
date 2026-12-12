'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '@/components/tools/shared/OptionToggle';
import { NameListInput } from '@/components/tools/shared/NameListInput';
import { NumberStepper } from '@/components/tools/shared/NumberStepper';
import { ResultToolbar } from '@/components/tools/shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  MAX_PLAYERS,
  MIN_PLAYERS,
  ROLE_KEYS,
  buildDefaultPlayerNames,
  dealMafiaRoles,
  getRecommendedRoleCounts,
  getRoleFaction,
  getTotalRoleCount,
  parsePlayerNames,
  type GameTheme,
  type RoleAssignment,
  type RoleCounts,
  type RoleFaction,
  type RoleKey,
} from '@/utils/mafiaRoles';

type PassStage = 'hidden' | 'revealed' | 'done';

const FACTION_BADGE_STYLES: Record<RoleFaction, string> = {
  evil: 'border-rose-200 bg-rose-50 text-rose-700',
  good: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  neutral: 'border-amber-200 bg-amber-50 text-amber-800',
};

const FACTION_CARD_STYLES: Record<RoleFaction, string> = {
  evil: 'border-rose-200 bg-gradient-to-br from-rose-50 via-white to-rose-50/70',
  good: 'border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-primary-50/50',
  neutral: 'border-amber-200 bg-gradient-to-br from-amber-50 via-white to-amber-50/70',
};

const FACTION_TITLE_STYLES: Record<RoleFaction, string> = {
  evil: 'text-rose-700',
  good: 'text-emerald-700',
  neutral: 'text-amber-800',
};

export function MafiaRoleGenerator() {
  const t = useTranslations('tools.mafiaRoleGenerator.ui');

  const [theme, setTheme] = useState<GameTheme>('mafia');
  const [quickCount, setQuickCount] = useState<number>(8);
  const [playersInput, setPlayersInput] = useState<string>(() => t('samplePlayers'));
  const [roleCounts, setRoleCounts] = useState<RoleCounts>(() => getRecommendedRoleCounts(8));

  const [assignments, setAssignments] = useState<RoleAssignment[]>([]);
  const [dealtTheme, setDealtTheme] = useState<GameTheme>('mafia');
  const [passIndex, setPassIndex] = useState<number>(0);
  const [passStage, setPassStage] = useState<PassStage>('hidden');
  const [moderatorOpen, setModeratorOpen] = useState<boolean>(false);

  const players = useMemo(() => parsePlayerNames(playersInput), [playersInput]);
  const playerCount = players.length;
  const totalRoles = useMemo(() => getTotalRoleCount(roleCounts), [roleCounts]);
  const roleDiff = playerCount - totalRoles;

  const isPlayerCountValid = playerCount >= MIN_PLAYERS && playerCount <= MAX_PLAYERS;
  const isVillainValid = roleCounts.villain >= 1;
  const isBalanced = isPlayerCountValid && roleDiff === 0 && isVillainValid;

  const getRoleName = (role: RoleKey, targetTheme: GameTheme) =>
    t(`roles.${targetTheme}.${role}.name`);
  const getRoleDesc = (role: RoleKey, targetTheme: GameTheme) =>
    t(`roles.${targetTheme}.${role}.desc`);
  const getFactionLabel = (faction: RoleFaction, targetTheme: GameTheme) =>
    t(`factions.${targetTheme}.${faction}`);

  const handleGenerateNumberedPlayers = () => {
    const names = buildDefaultPlayerNames(quickCount, (index) =>
      t('defaultPlayerName', { index }),
    );
    setPlayersInput(names.join('\n'));
    setRoleCounts(getRecommendedRoleCounts(names.length));
  };

  const handleLoadSample = () => {
    const sample = t('samplePlayers');
    const parsed = parsePlayerNames(sample);
    setPlayersInput(sample);
    const targetCount = Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, parsed.length || 8));
    setQuickCount(targetCount);
    setRoleCounts(getRecommendedRoleCounts(targetCount));
  };

  const handleAutoBalance = () => {
    const target = isPlayerCountValid ? playerCount : quickCount;
    setRoleCounts(getRecommendedRoleCounts(target));
  };

  const handleAdjustRole = (key: RoleKey, delta: number) => {
    setRoleCounts((prev) => {
      const min = key === 'villain' ? 1 : 0;
      const nextVal = Math.min(MAX_PLAYERS, Math.max(min, prev[key] + delta));
      return { ...prev, [key]: nextVal };
    });
  };

  const handleDeal = () => {
    if (!isBalanced) return;
    const dealt = dealMafiaRoles(players, roleCounts, theme);
    setAssignments(dealt);
    setDealtTheme(theme);
    setPassIndex(0);
    setPassStage('hidden');
    setModeratorOpen(false);
  };

  const handleReset = () => {
    setAssignments([]);
    setPassIndex(0);
    setPassStage('hidden');
    setModeratorOpen(false);
  };

  const handleHideAndNext = () => {
    if (passIndex + 1 < assignments.length) {
      setPassIndex((prev) => prev + 1);
      setPassStage('hidden');
    } else {
      setPassStage('done');
    }
  };

  const handleRestartPass = () => {
    setPassIndex(0);
    setPassStage('hidden');
  };

  const currentAssignment = assignments[passIndex];

  const factionCounts = useMemo(() => {
    let evil = 0;
    let special = 0;
    let villagers = 0;
    for (const item of assignments) {
      if (item.role === 'villain') evil++;
      else if (item.role === 'villager') villagers++;
      else special++;
    }
    return { evil, special, villagers };
  }, [assignments]);

  const buildPlainText = () => {
    const themeName = dealtTheme === 'mafia' ? t('themeMafia') : t('themeWerewolf');
    const header = t('txtHeader', { theme: themeName, count: assignments.length });
    const rows = assignments.map(
      (item) =>
        `${item.index}. ${item.player} — ${getRoleName(item.role, dealtTheme)} (${getFactionLabel(item.faction, dealtTheme)})`,
    );
    return [header, ...rows].join('\n');
  };

  const buildCsv = () => {
    const headers = [t('csvIndex'), t('csvPlayer'), t('csvRole'), t('csvFaction')]
      .map(csvCell)
      .join(',');
    const rows = assignments.map((item) =>
      [
        String(item.index),
        item.player,
        getRoleName(item.role, dealtTheme),
        getFactionLabel(item.faction, dealtTheme),
      ]
        .map(csvCell)
        .join(','),
    );
    return [headers, ...rows].join('\n');
  };

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 min-w-0">
        {/* Left Settings Panel */}
        <div className="lg:col-span-5 space-y-5 min-w-0">
          <OptionToggle<GameTheme>
            label={t('themeLabel')}
            value={theme}
            onChange={setTheme}
            options={[
              { value: 'mafia', label: t('themeMafia') },
              { value: 'werewolf', label: t('themeWerewolf') },
            ]}
          />

          {/* Quick player count generator */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 space-y-3 min-w-0">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <NumberStepper
                label={t('quickCountLabel')}
                value={quickCount}
                onChange={setQuickCount}
                min={MIN_PLAYERS}
                max={MAX_PLAYERS}
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleGenerateNumberedPlayers}
                  className="btn btn-secondary text-sm py-2 px-3"
                >
                  {t('generatePlayersButton')}
                </button>
                <button
                  type="button"
                  onClick={handleLoadSample}
                  className="btn btn-secondary text-sm py-2 px-3"
                >
                  {t('loadSampleButton')}
                </button>
              </div>
            </div>
          </div>

          <NameListInput
            label={t('playersLabel')}
            value={playersInput}
            onChange={setPlayersInput}
            placeholder={t('playersPlaceholder')}
            countLabel={t('playersCountBadge', { count: playerCount })}
            minHeightClass="min-h-[168px]"
          />

          {!isPlayerCountValid && (
            <p
              role="alert"
              dir="auto"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 break-words"
            >
              {t('errorPlayerRange', { min: MIN_PLAYERS, max: MAX_PLAYERS, count: playerCount })}
            </p>
          )}

          {/* Role distribution */}
          <div className="space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="auto" className="text-sm font-medium text-neutral-800 break-words">
                {t('rolePoolHeading')}
              </span>
              <button
                type="button"
                onClick={handleAutoBalance}
                className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3"
              >
                {t('autoBalanceButton')}
              </button>
            </div>

            {/* Balance meter */}
            <div
              className={`rounded-lg border px-3 py-2 text-xs sm:text-sm break-words ${
                isBalanced
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-amber-200 bg-amber-50 text-amber-900'
              }`}
            >
              <span dir="auto">
                {isBalanced
                  ? t('balanceMatched', { roles: totalRoles, players: playerCount })
                  : roleDiff > 0
                    ? t('balanceNeedMore', {
                        roles: totalRoles,
                        players: playerCount,
                        diff: roleDiff,
                      })
                    : t('balanceTooMany', {
                        roles: totalRoles,
                        players: playerCount,
                        diff: Math.abs(roleDiff),
                      })}
              </span>
            </div>

            <div className="space-y-2">
              {ROLE_KEYS.map((roleKey) => {
                const faction = getRoleFaction(roleKey, theme);
                const count = roleCounts[roleKey];
                const minVal = roleKey === 'villain' ? 1 : 0;
                return (
                  <div
                    key={roleKey}
                    className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white px-3 py-2.5 min-w-0"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <span
                          dir="auto"
                          className="text-sm font-semibold text-neutral-900 break-words"
                        >
                          {getRoleName(roleKey, theme)}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${FACTION_BADGE_STYLES[faction]}`}
                        >
                          {getFactionLabel(faction, theme)}
                        </span>
                      </div>
                      <p dir="auto" className="mt-0.5 text-xs text-neutral-500 break-words">
                        {getRoleDesc(roleKey, theme)}
                      </p>
                    </div>

                    <div className="inline-flex shrink-0 items-center rounded-lg border border-neutral-200 bg-neutral-50">
                      <button
                        type="button"
                        onClick={() => handleAdjustRole(roleKey, -1)}
                        disabled={count <= minVal}
                        aria-label={t('decreaseRoleAria', { role: getRoleName(roleKey, theme) })}
                        className="px-2.5 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
                      >
                        −
                      </button>
                      <span
                        dir="ltr"
                        className="w-8 text-center text-sm font-semibold text-neutral-900 tabular-nums"
                      >
                        {count}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAdjustRole(roleKey, 1)}
                        disabled={count >= MAX_PLAYERS}
                        aria-label={t('increaseRoleAria', { role: getRoleName(roleKey, theme) })}
                        className="px-2.5 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Primary actions */}
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={handleDeal}
              disabled={!isBalanced}
              className="btn btn-primary flex-1 min-w-[160px] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {assignments.length > 0 ? t('redealButton') : t('dealButton')}
            </button>
            {assignments.length > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="btn btn-secondary"
              >
                {t('clearButton')}
              </button>
            )}
          </div>
        </div>

        {/* Right Results Panel */}
        <div className="lg:col-span-7 min-w-0 space-y-5" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-neutral-100">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {t('resultsTitle')}
            </h2>
            {assignments.length > 0 && (
              <span
                dir="auto"
                className="inline-flex items-center rounded-full bg-primary-50 px-3 py-1 text-xs font-medium text-primary-700"
              >
                {dealtTheme === 'mafia' ? t('themeMafia') : t('themeWerewolf')} ·{' '}
                {t('playersCountBadge', { count: assignments.length })}
              </span>
            )}
          </div>

          {assignments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-neutral-200 bg-neutral-50/70 p-8 text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-50 text-primary-600">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.8}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.8}
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
              </div>
              <p dir="auto" className="text-sm text-neutral-600 max-w-md mx-auto break-words">
                {t('emptyState')}
              </p>
            </div>
          ) : (
            <div className="space-y-5 min-w-0">
              {/* Mode 1: Anti-Peek Pass-and-Play */}
              <div className="rounded-2xl border border-neutral-200 bg-neutral-50/50 p-4 sm:p-5 space-y-4 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                    {t('passModeHeading')}
                  </span>
                  {passStage !== 'done' && (
                    <span dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                      {t('passProgress', { current: passIndex + 1, total: assignments.length })}
                    </span>
                  )}
                </div>

                {/* Progress bar */}
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
                  <div
                    className="h-full rounded-full bg-primary-600 transition-all duration-300"
                    style={{
                      width: `${
                        passStage === 'done'
                          ? 100
                          : Math.round(((passIndex + (passStage === 'revealed' ? 1 : 0)) / assignments.length) * 100)
                      }%`,
                    }}
                  />
                </div>

                {passStage === 'hidden' && currentAssignment && (
                  <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 text-center space-y-4 shadow-sm">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 text-neutral-700">
                      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.8}
                          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                        />
                      </svg>
                    </div>
                    <div className="space-y-1.5">
                      <p dir="auto" className="text-xs uppercase tracking-wider font-semibold text-neutral-500">
                        {t('passPrivacyBadge')}
                      </p>
                      <h3 dir="auto" className="text-xl sm:text-2xl font-bold text-neutral-900 break-words">
                        {t('passToPlayer', { player: currentAssignment.player })}
                      </h3>
                      <p dir="auto" className="text-sm text-neutral-600 break-words">
                        {t('passMaskHint')}
                      </p>
                    </div>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => setPassStage('revealed')}
                        className="btn btn-primary w-full sm:w-auto px-6 py-3"
                      >
                        {t('revealRoleButton')}
                      </button>
                    </div>
                  </div>
                )}

                {passStage === 'revealed' && currentAssignment && (
                  <div
                    className={`rounded-2xl border-2 p-6 sm:p-8 text-center space-y-4 shadow-sm ${FACTION_CARD_STYLES[currentAssignment.faction]}`}
                  >
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <span
                        dir="auto"
                        className="inline-flex items-center rounded-full bg-white/90 border border-neutral-200 px-3 py-1 text-xs font-medium text-neutral-700"
                      >
                        {currentAssignment.player}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${FACTION_BADGE_STYLES[currentAssignment.faction]}`}
                      >
                        {getFactionLabel(currentAssignment.faction, dealtTheme)}
                      </span>
                    </div>

                    <div className="space-y-2 py-2">
                      <p dir="auto" className="text-xs font-medium uppercase tracking-wider text-neutral-500">
                        {t('yourSecretRoleLabel')}
                      </p>
                      <h3
                        dir="auto"
                        className={`text-3xl sm:text-4xl font-extrabold break-words ${FACTION_TITLE_STYLES[currentAssignment.faction]}`}
                      >
                        {getRoleName(currentAssignment.role, dealtTheme)}
                      </h3>
                      <p
                        dir="auto"
                        className="text-sm sm:text-base text-neutral-700 max-w-md mx-auto leading-relaxed break-words"
                      >
                        {getRoleDesc(currentAssignment.role, dealtTheme)}
                      </p>
                    </div>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={handleHideAndNext}
                        className="btn btn-primary w-full sm:w-auto px-6 py-3"
                      >
                        {passIndex + 1 < assignments.length
                          ? t('hideAndNextButton')
                          : t('hideAndFinishButton')}
                      </button>
                    </div>
                  </div>
                )}

                {passStage === 'done' && (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 text-center space-y-4">
                    <h3 dir="auto" className="text-lg sm:text-xl font-bold text-emerald-950 break-words">
                      {t('allDoneHeading')}
                    </h3>
                    <p dir="auto" className="text-sm text-emerald-900/90 break-words">
                      {t('allDoneHint', { count: assignments.length })}
                    </p>
                    <div className="flex flex-wrap justify-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={handleRestartPass}
                        className="btn btn-secondary text-sm py-2 px-4"
                      >
                        {t('restartPassButton')}
                      </button>
                      <button
                        type="button"
                        onClick={handleDeal}
                        className="btn btn-primary text-sm py-2 px-4"
                      >
                        {t('redealButton')}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Mode 2: Moderator View (Collapsed by default) */}
              <div className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5 space-y-4 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
                      {t('moderatorHeading')}
                    </h3>
                    <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
                      {t('moderatorSpoilerHint')}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-expanded={moderatorOpen}
                    onClick={() => setModeratorOpen((prev) => !prev)}
                    className="btn btn-secondary text-sm py-2 px-4 shrink-0"
                  >
                    {moderatorOpen ? t('moderatorCollapseButton') : t('moderatorExpandButton')}
                  </button>
                </div>

                {moderatorOpen && (
                  <div className="space-y-4 pt-2 border-t border-neutral-100 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-2 text-xs font-medium">
                        <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-rose-700">
                          {t('summaryEvil', { count: factionCounts.evil })}
                        </span>
                        <span className="rounded-full border border-primary-200 bg-primary-50 px-2.5 py-1 text-primary-700">
                          {t('summarySpecial', { count: factionCounts.special })}
                        </span>
                        <span className="rounded-full border border-neutral-200 bg-neutral-100 px-2.5 py-1 text-neutral-700">
                          {t('summaryVillagers', { count: factionCounts.villagers })}
                        </span>
                      </div>
                      <ResultToolbar
                        getText={buildPlainText}
                        getCsv={buildCsv}
                        fileName={`${dealtTheme}_roles`}
                        labels={{
                          copy: t('copyButton'),
                          copied: t('copied'),
                          exportTxt: t('exportTxt'),
                          exportCsv: t('exportCsv'),
                        }}
                      />
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-neutral-200">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-neutral-200 bg-neutral-50">
                            <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                              #
                            </th>
                            <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700">
                              {t('csvPlayer')}
                            </th>
                            <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700">
                              {t('csvRole')}
                            </th>
                            <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700">
                              {t('csvFaction')}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                          {assignments.map((item) => (
                            <tr key={`${item.index}-${item.player}`}>
                              <td dir="ltr" className="px-3 py-2 text-start text-neutral-500 tabular-nums whitespace-nowrap">
                                {item.index}
                              </td>
                              <td dir="auto" className="px-3 py-2 text-start font-medium text-neutral-900 break-words">
                                {item.player}
                              </td>
                              <td dir="auto" className="px-3 py-2 text-start font-semibold text-neutral-800 break-words">
                                {getRoleName(item.role, dealtTheme)}
                              </td>
                              <td className="px-3 py-2 text-start whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${FACTION_BADGE_STYLES[item.faction]}`}
                                >
                                  {getFactionLabel(item.faction, dealtTheme)}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
