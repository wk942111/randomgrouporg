'use client';

import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import {
  DEFAULT_PEOPLE,
  MAX_PEOPLE,
  MIN_PEOPLE,
  createMonthDayFormatter,
  formatChance,
  sharedBirthdayChance,
  simulateGroup,
  type BirthdayGroup,
} from '@/utils/birthdays';
import { NumberField } from './NumberField';

interface Simulation {
  groups: BirthdayGroup[];
  /** 当前人数下已模拟的次数，以及其中出现撞生日的次数 */
  runs: number;
  matches: number;
}

/** “生日相同的概率”：理论值 + 模拟一组人的生日 */
export function SharedBirthday() {
  const t = useTranslations('tools.birthdayGenerator.ui');
  const locale = useLocale();
  const [people, setPeople] = useState(DEFAULT_PEOPLE);
  const [simulation, setSimulation] = useState<Simulation | null>(null);

  const formatDay = useMemo(() => createMonthDayFormatter(locale, 'short'), [locale]);
  const chance = sharedBirthdayChance(people);
  const shared = simulation?.groups.filter((group) => group.people > 1) ?? [];

  const handlePeople = (value: number) => {
    if (value === people) return;
    setPeople(value);
    setSimulation(null);
  };

  const handleSimulate = () => {
    const groups = simulateGroup(people);
    const hasMatch = groups.some((group) => group.people > 1);
    setSimulation((previous) => ({
      groups,
      runs: (previous?.runs ?? 0) + 1,
      matches: (previous?.matches ?? 0) + (hasMatch ? 1 : 0),
    }));
  };

  return (
    <section aria-labelledby="shared-birthday" className="card p-4 sm:p-6 bg-white mt-8">
      <h2 id="shared-birthday" dir="auto" className="text-2xl font-bold text-neutral-900">
        {t('sharedTitle')}
      </h2>
      <p dir="auto" className="mt-2 text-neutral-600">
        {t('sharedIntro')}
      </p>

      <div className="mt-6 flex flex-col lg:flex-row gap-8">
        <div className="min-w-0 lg:w-2/5 space-y-5">
          <div className="space-y-3">
            <div className="max-w-[12rem]">
              <NumberField
                label={t('peopleLabel')}
                value={people}
                min={MIN_PEOPLE}
                max={MAX_PEOPLE}
                onChange={handlePeople}
              />
            </div>
            <input
              type="range"
              min={MIN_PEOPLE}
              max={MAX_PEOPLE}
              value={people}
              aria-label={t('peopleLabel')}
              onChange={(event) => handlePeople(Number(event.target.value))}
              className="block w-full accent-primary-600"
            />
          </div>

          <div dir="auto">
            <p className="text-sm font-medium text-neutral-700">
              {t('chanceLabel')}
            </p>
            <p className="mt-1 text-4xl font-extrabold text-primary-600 tabular-nums">
              <bdi dir="ltr" suppressHydrationWarning>
                {formatChance(chance, locale)}
              </bdi>
            </p>
            <div aria-hidden="true" className="mt-3 h-2 rounded-full bg-neutral-100 overflow-hidden">
              <div className="h-full bg-primary-600" style={{ width: `${chance * 100}%` }} />
            </div>
            <p className="mt-3 text-sm text-neutral-500">
              {t('chanceNote')}
            </p>
          </div>

          <button type="button" onClick={handleSimulate} className="btn btn-primary w-full sm:w-auto">
            {t('simulateButton')}
          </button>
        </div>

        <div
          className="min-w-0 lg:w-3/5 min-h-[280px] bg-neutral-50 rounded-lg p-4 flex flex-col"
          aria-live="polite"
        >
          {simulation ? (
            <>
              <p
                dir="auto"
                className={`text-lg font-semibold ${
                  shared.length > 0 ? 'text-primary-700' : 'text-neutral-900'
                }`}
              >
                {shared.length > 0 ? t('matchFound', { count: shared.length }) : t('matchNone')}
              </p>
              <ul className="mt-4 flex flex-wrap gap-2 content-start">
                {simulation.groups.map((group) => (
                  <li
                    key={group.day}
                    dir="auto"
                    className={`rounded-md px-2.5 py-1 text-sm ${
                      group.people > 1
                        ? 'bg-primary-600 text-white font-semibold'
                        : 'bg-white text-neutral-600 border border-neutral-200'
                    }`}
                  >
                    {formatDay(group.day)}
                    {group.people > 1 && ` ×${group.people}`}
                  </li>
                ))}
              </ul>
              <p dir="auto" className="mt-auto pt-4 text-sm text-neutral-500">
                {t('tally', { runs: simulation.runs, matches: simulation.matches })}
              </p>
            </>
          ) : (
            <p
              dir="auto"
              className="flex-1 flex items-center justify-center text-center text-neutral-500"
            >
              {t('simulateEmpty')}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
