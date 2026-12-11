import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { CATEGORIES, type QuestionBank } from './deck';

interface VariantRow {
  variant: string;
  groupSize: string;
  props: string;
  pace: string;
  scoring: string;
}

interface MostLikelyToGuideProps {
  locale: string;
}

/**
 * 专属服务端 GEO 信息增益模块：
 * 1. 不同人数与场合的「谁最有可能」玩法变体对照表（带 overflow-x-auto 适配 320px）
 * 2. 互链 /never-have-i-ever-questions 与 /truth-or-dare-questions
 * 3. 全部 80 条精选问题按 5 大场景折叠目录（<details>），服务端直出便于收录与直接朗读
 */
export async function MostLikelyToGuide({ locale }: MostLikelyToGuideProps) {
  const t = await getTranslations({ locale, namespace: 'tools.mostLikelyTo' });
  const bank = t.raw('ui.questions') as QuestionBank;
  const variants = t.raw('guide.variants') as VariantRow[];
  const total = CATEGORIES.reduce((sum, category) => sum + (bank[category]?.length ?? 0), 0);

  return (
    <div className="mt-8 space-y-8">
      {/* 不同人数与场合的玩法变体对照表 */}
      <section aria-labelledby="most-likely-to-variants-heading" className="card p-5 sm:p-6 bg-white">
        <h2
          id="most-likely-to-variants-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words"
        >
          {t('guide.variantsTitle')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 leading-relaxed">
          {t('guide.variantsIntro')}
        </p>

        <div className="mt-4 overflow-x-auto -mx-1 px-1">
          <table className="w-full min-w-[580px] border-collapse text-start text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 text-neutral-700">
                <th scope="col" className="py-2.5 px-3 font-semibold text-start">
                  {t('guide.tableHeaders.variant')}
                </th>
                <th scope="col" className="py-2.5 px-3 font-semibold text-start whitespace-nowrap">
                  {t('guide.tableHeaders.groupSize')}
                </th>
                <th scope="col" className="py-2.5 px-3 font-semibold text-start">
                  {t('guide.tableHeaders.props')}
                </th>
                <th scope="col" className="py-2.5 px-3 font-semibold text-start whitespace-nowrap">
                  {t('guide.tableHeaders.pace')}
                </th>
                <th scope="col" className="py-2.5 px-3 font-semibold text-start">
                  {t('guide.tableHeaders.scoring')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 text-neutral-700">
              {variants.map((row) => (
                <tr key={row.variant} className="align-top hover:bg-neutral-50/70">
                  <th
                    scope="row"
                    dir="auto"
                    className="py-3 px-3 font-semibold text-neutral-900 text-start"
                  >
                    {row.variant}
                  </th>
                  <td
                    dir="auto"
                    className="py-3 px-3 whitespace-nowrap font-medium text-primary-700"
                  >
                    {row.groupSize}
                  </td>
                  <td dir="auto" className="py-3 px-3 leading-relaxed">
                    {row.props}
                  </td>
                  <td dir="auto" className="py-3 px-3 whitespace-nowrap">
                    {row.pace}
                  </td>
                  <td dir="auto" className="py-3 px-3 leading-relaxed">
                    {row.scoring}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 站内聚会游戏工具互链 */}
        <p
          dir="auto"
          className="mt-4 rounded-xl bg-primary-50/70 border border-primary-100 px-4 py-3 text-sm text-neutral-700 leading-relaxed"
        >
          {t('guide.crossLinkBefore')}{' '}
          <LocalizedLink
            href="/never-have-i-ever-questions"
            className="font-semibold text-primary-700 underline underline-offset-2 hover:text-primary-800"
          >
            {t('guide.neverHaveIEverLinkLabel')}
          </LocalizedLink>
          {t('guide.crossLinkBetween')}{' '}
          <LocalizedLink
            href="/truth-or-dare-questions"
            className="font-semibold text-primary-700 underline underline-offset-2 hover:text-primary-800"
          >
            {t('guide.truthOrDareLinkLabel')}
          </LocalizedLink>
          {t('guide.crossLinkAfter')}
        </p>
      </section>

      {/* 全部 80 条精选问题按分类服务端目录（<details> 折叠分组） */}
      <section aria-labelledby="most-likely-to-directory-heading" className="card p-5 sm:p-6 bg-white">
        <h2
          id="most-likely-to-directory-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words"
        >
          {t('guide.directoryTitle', { total })}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 leading-relaxed">
          {t('guide.directoryIntro', { total })}
        </p>

        <div className="mt-5 space-y-3">
          {CATEGORIES.map((category) => {
            const entries = bank[category] ?? [];
            return (
              <details
                key={category}
                className="rounded-xl border border-neutral-200 bg-neutral-50/50 open:bg-white"
              >
                <summary className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-base font-semibold text-neutral-900 hover:text-primary-700">
                  <span dir="auto">{t(`ui.categories.${category}`)}</span>
                  <span className="shrink-0 rounded-full bg-primary-100 px-2.5 py-0.5 text-xs font-semibold text-primary-800">
                    {t('guide.categoryCount', { count: entries.length })}
                  </span>
                </summary>
                <ol className="divide-y divide-neutral-200 border-t border-neutral-200 px-4 py-2">
                  {entries.map((question, index) => (
                    <li
                      key={index}
                      dir="auto"
                      className="py-2.5 text-sm sm:text-base text-neutral-800 break-words"
                    >
                      <span className="font-semibold text-neutral-400 me-2 tabular-nums">
                        {index + 1}.
                      </span>
                      {question}
                    </li>
                  ))}
                </ol>
              </details>
            );
          })}
        </div>
      </section>
    </div>
  );
}
