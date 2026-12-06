'use client';

import { useId, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NameListInput } from '../shared/NameListInput';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { parseLines } from '@/utils/random';
import { csvCell } from '@/utils/download';
import {
  MAX_TEAMS,
  MIN_TEAMS,
  TEAM_COLORS,
  generateTeams,
  teamColor,
  teamLetter,
  type Team,
  type TeamNaming,
} from '@/utils/teamGenerator';

export function TeamGenerator() {
  const t = useTranslations('tools.teamGenerator.ui');
  const captainId = useId();
  const [namesText, setNamesText] = useState('');
  const [teamCount, setTeamCount] = useState(2);
  const [naming, setNaming] = useState<TeamNaming>('numbers');
  const [customText, setCustomText] = useState('');
  const [pickCaptain, setPickCaptain] = useState(false);
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const names = parseLines(namesText);
  const customNames = parseLines(customText);

  /** 队名随当前命名方式实时计算，切换命名方式不需要重新分队 */
  const teamName = (index: number): string => {
    if (naming === 'letters') return t('teamLetter', { letter: teamLetter(index) });
    if (naming === 'colors') {
      const color = t(`colors.${teamColor(index).key}`);
      const round = Math.floor(index / TEAM_COLORS.length);
      return round === 0
        ? t('teamColor', { color })
        : t('teamColorRepeat', { color, number: round + 1 });
    }
    if (naming === 'custom' && customNames[index]) return customNames[index];
    return t('teamNumber', { number: index + 1 });
  };

  const sizeHint = (() => {
    if (names.length === 0 || names.length < teamCount) {
      return t('teamCountHint', { min: MIN_TEAMS, max: MAX_TEAMS });
    }
    const min = Math.floor(names.length / teamCount);
    const max = Math.ceil(names.length / teamCount);
    return min === max ? t('sizeHintEven', { size: min }) : t('sizeHintUneven', { min, max });
  })();

  const handleGenerate = () => {
    if (names.length < 2) {
      setError(t('errorNotEnough'));
      setTeams(null);
      return;
    }
    if (teamCount > names.length) {
      setError(t('errorTooManyTeams', { names: names.length, teams: teamCount }));
      setTeams(null);
      return;
    }
    setError(null);
    setTeams(generateTeams(names, teamCount, pickCaptain));
  };

  const handleClear = () => {
    setNamesText('');
    setCustomText('');
    setTeams(null);
    setError(null);
  };

  const handleSample = () => {
    setNamesText(t('sampleNames'));
    setError(null);
  };

  const memberLabel = (team: Team, memberIndex: number) => {
    const name = team.members[memberIndex];
    return team.hasCaptain && memberIndex === 0 ? `${name} (${t('captain')})` : name;
  };

  const toPlainText = (): string => {
    if (!teams) return '';
    return teams
      .map((team, index) => {
        const header = `${teamName(index)} (${t('memberCount', { count: team.members.length })})`;
        const members = team.members.map((_, memberIndex) => `- ${memberLabel(team, memberIndex)}`);
        return [header, ...members].join('\n');
      })
      .join('\n\n');
  };

  const toCsv = (): string => {
    if (!teams) return '';
    const header = teams.map((_, index) => csvCell(teamName(index))).join(',');
    const rowCount = Math.max(...teams.map((team) => team.members.length));
    const rows = Array.from({ length: rowCount }, (_, rowIndex) =>
      teams
        .map((team) => (rowIndex < team.members.length ? csvCell(memberLabel(team, rowIndex)) : ''))
        .join(',')
    );
    return [header, ...rows].join('\n');
  };

  return (
    <div className="card p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 输入与设置 */}
        <div className="lg:w-2/5 space-y-6">
          <div className="space-y-2">
            <NameListInput
              label={t('namesLabel')}
              value={namesText}
              onChange={setNamesText}
              placeholder={t('placeholder')}
              countLabel={t('lineCount', { count: names.length })}
            />
            <button
              type="button"
              onClick={handleSample}
              className="text-sm text-primary-600 hover:text-primary-700 underline underline-offset-2"
            >
              {t('sampleButton')}
            </button>
          </div>

          <NumberStepper
            label={t('teamCountLabel')}
            value={teamCount}
            onChange={setTeamCount}
            min={MIN_TEAMS}
            max={MAX_TEAMS}
            hint={sizeHint}
          />

          <OptionToggle
            label={t('namingLabel')}
            value={naming}
            onChange={setNaming}
            options={[
              { value: 'numbers', label: t('namingNumbers') },
              { value: 'letters', label: t('namingLetters') },
              { value: 'colors', label: t('namingColors') },
              { value: 'custom', label: t('namingCustom') },
            ]}
          />

          {naming === 'custom' && (
            <div className="space-y-2">
              <NameListInput
                label={t('customLabel')}
                value={customText}
                onChange={setCustomText}
                placeholder={t('customPlaceholder')}
                countLabel={t('customCount', { count: customNames.length })}
                minHeightClass="min-h-[120px]"
              />
              <p className="text-sm text-neutral-500">{t('customHint')}</p>
            </div>
          )}

          <label htmlFor={captainId} className="flex items-start gap-3 cursor-pointer">
            <input
              id={captainId}
              type="checkbox"
              checked={pickCaptain}
              onChange={(event) => setPickCaptain(event.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
            />
            <span>
              <span className="block text-sm font-medium text-neutral-700">{t('captainLabel')}</span>
              <span className="block text-sm text-neutral-500">{t('captainHint')}</span>
            </span>
          </label>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={handleGenerate} className="btn btn-primary flex-1 sm:flex-none">
              {teams ? t('reshuffleButton') : t('generateButton')}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="btn btn-secondary flex-1 sm:flex-none hover:text-red-600"
            >
              {t('clearButton')}
            </button>
          </div>
        </div>

        {/* 结果 */}
        <div className="lg:w-3/5 space-y-4" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
            {teams && (
              <ResultToolbar
                getText={toPlainText}
                getCsv={toCsv}
                fileName="random_teams"
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          <div className="min-h-[300px] bg-neutral-50 rounded-lg p-4">
            {teams ? (
              <div className="space-y-3">
                <p className="text-sm text-neutral-500">
                  {t('resultSummary', {
                    people: teams.reduce((sum, team) => sum + team.members.length, 0),
                    teams: teams.length,
                  })}
                </p>
                <ol className="grid gap-3 sm:grid-cols-2">
                  {teams.map((team, index) => (
                    <li key={`${index}-${team.members.join('|')}`} className="bg-white rounded-lg p-4 shadow-sm min-w-0">
                      <div className="flex items-center gap-2 mb-3">
                        <span
                          aria-hidden="true"
                          className="h-3 w-3 shrink-0 rounded-full"
                          style={{ backgroundColor: teamColor(index).hex }}
                        />
                        <h3 className="font-semibold text-neutral-900 break-words min-w-0 flex-1">
                          {teamName(index)}
                        </h3>
                        <span className="shrink-0 text-xs text-neutral-500">
                          {t('memberCount', { count: team.members.length })}
                        </span>
                      </div>
                      <ul className="space-y-1">
                        {team.members.map((member, memberIndex) => (
                          <li
                            key={`${memberIndex}-${member}`}
                            className="flex flex-wrap items-center gap-2 text-neutral-800 break-words"
                          >
                            <span className="min-w-0 break-words">{member}</span>
                            {team.hasCaptain && memberIndex === 0 && (
                              <span className="rounded-full bg-primary-100 px-2 py-0.5 text-xs font-medium text-primary-700">
                                {t('captain')}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ol>
              </div>
            ) : (
              <div className="h-[268px] flex items-center justify-center text-center text-neutral-400">
                {t('empty')}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
