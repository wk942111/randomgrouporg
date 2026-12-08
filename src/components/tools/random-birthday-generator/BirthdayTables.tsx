import type { ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';
import {
  SIGNS,
  createMonthDayFormatter,
  formatChance,
  sharedBirthdayChance,
  signRange,
} from '@/utils/birthdays';

/** 概率表中的代表人数 */
const GROUP_SIZES = [5, 10, 15, 20, 23, 30, 40, 50, 60, 70, 100];

interface TableCardProps {
  id: string;
  title: string;
  intro: string;
  headings: string[];
  children: ReactNode;
}

function TableCard({ id, title, intro, headings, children }: TableCardProps) {
  return (
    <section aria-labelledby={id} className="card min-w-0 p-4 sm:p-6 bg-white">
      <h2 id={id} dir="auto" className="text-2xl font-bold text-neutral-900">
        {title}
      </h2>
      <p dir="auto" className="mt-2 text-neutral-600">
        {intro}
      </p>
      <div className="mt-6 overflow-x-auto rounded-lg border border-neutral-200">
        <table className="w-full text-sm text-start">
          <thead className="bg-neutral-50 text-neutral-700">
            <tr>
              {headings.map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="px-3 sm:px-4 py-3 text-start align-bottom font-semibold"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">{children}</tbody>
        </table>
      </div>
    </section>
  );
}

const ROW_HEADING = 'px-3 sm:px-4 py-2 text-start font-medium text-neutral-900';
const CELL = 'px-3 sm:px-4 py-2 text-neutral-700';

/** 星座日期表和撞生日概率表（服务端组件），数据全部由代码计算 */
export async function BirthdayTables({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.birthdayGenerator.ui' });
  const formatDay = createMonthDayFormatter(locale);

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-2 items-start">
      <TableCard
        id="zodiac-dates"
        title={t('signTableTitle')}
        intro={t('signTableIntro')}
        headings={[t('zodiacLabel'), t('signDatesColumn')]}
      >
        {SIGNS.map(({ id, symbol }) => {
          const { start, end } = signRange(id);
          return (
            <tr key={id}>
              <th scope="row" className={ROW_HEADING}>
                <span aria-hidden="true">{symbol}</span> {t(`signs.${id}`)}
              </th>
              <td className={CELL}>
                <bdi>{formatDay(start)}</bdi> – <bdi>{formatDay(end)}</bdi>
              </td>
            </tr>
          );
        })}
      </TableCard>

      <TableCard
        id="shared-birthday-chances"
        title={t('chanceTableTitle')}
        intro={t('chanceTableIntro')}
        headings={[t('peopleColumn'), t('pairsColumn'), t('chanceColumn')]}
      >
        {GROUP_SIZES.map((people) => (
          <tr key={people}>
            <th scope="row" className={`${ROW_HEADING} tabular-nums`}>
              {people}
            </th>
            <td className={`${CELL} tabular-nums`}>{(people * (people - 1)) / 2}</td>
            <td className={`${CELL} tabular-nums`}>
              <bdi dir="ltr">{formatChance(sharedBirthdayChance(people), locale)}</bdi>
            </td>
          </tr>
        ))}
      </TableCard>
    </div>
  );
}
