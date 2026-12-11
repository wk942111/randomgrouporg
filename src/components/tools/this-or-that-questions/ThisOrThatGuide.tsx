import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { CATEGORIES, type QuestionBank } from './questions';

interface ComparisonRow {
  dimension: string;
  thisOrThat: string;
  wouldYouRather: string;
}

interface ThisOrThatGuideProps {
  locale: string;
}

/**
 * 专属服务端 GEO 信息增益模块：
 * 1. This or That vs. Would You Rather 四维度对比表（带 overflow-x-auto 适配 320px）
 *    并互链 /would-you-rather-questions 与 /icebreaker-questions
 * 2. 全部 90 组二选一快问快答按 6 大分类折叠直出（<details>），兼顾清爽排版与完整收录
 */
export async function ThisOrThatGuide({ locale }: ThisOrThatGuideProps) {
  const t = await getTranslations({ locale, namespace: 'tools.thisOrThat' });
  const bank = t.raw('ui.questions') as QuestionBank;
  const rows = t.raw('guide.comparisonRows') as ComparisonRow[];
  const total = CATEGORIES.reduce((sum, category) => sum + (bank[category]?.length ?? 0), 0);

  return (
    <div className="mt-8 space-y-8">
      {/* This or That vs. Would You Rather 对比表 */}
      <section aria-labelledby="tot-comparison-heading" className="card p-5 sm:p-6 bg-white">
        <h2
          id="tot-comparison-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words"
        >
          {t('guide.comparisonTitle')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 leading-relaxed">
          {t('guide.comparisonIntro')}
        </p>

        <div className="mt-4 overflow-x-auto -mx-1 px-1">
          <table className="w-full min-w-[520px] border-collapse text-start text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 text-neutral-700">
                <th scope="col" className="py-2.5 px-3 font-semibold text-start whitespace-nowrap">
                  {t('guide.tableHeaders.dimension')}
                </th>
                <th scope="col" className="py-2.5 px-3 font-semibold text-start">
                  {t('guide.tableHeaders.thisOrThat')}
                </th>
                <th scope="col" className="py-2.5 px-3 font-semibold text-start">
                  {t('guide.tableHeaders.wouldYouRather')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 text-neutral-700">
              {rows.map((row) => (
                <tr key={row.dimension} className="align-top hover:bg-neutral-50/70">
                  <th
                    scope="row"
                    dir="auto"
                    className="py-3 px-3 font-semibold text-neutral-900 text-start whitespace-nowrap"
                  >
                    {row.dimension}
                  </th>
                  <td dir="auto" className="py-3 px-3 leading-relaxed">
                    {row.thisOrThat}
                  </td>
                  <td dir="auto" className="py-3 px-3 leading-relaxed">
                    {row.wouldYouRather}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 站内破冰与问答工具互链 */}
        <p
          dir="auto"
          className="mt-4 rounded-xl bg-primary-50/70 border border-primary-100 px-4 py-3 text-sm text-neutral-700 leading-relaxed"
        >
          {t('guide.crossLinkBefore')}{' '}
          <LocalizedLink
            href="/would-you-rather-questions"
            className="font-semibold text-primary-700 underline underline-offset-2 hover:text-primary-800"
          >
            {t('guide.wyrLinkLabel')}
          </LocalizedLink>
          {t('guide.crossLinkBetween')}{' '}
          <LocalizedLink
            href="/icebreaker-questions"
            className="font-semibold text-primary-700 underline underline-offset-2 hover:text-primary-800"
          >
            {t('guide.icebreakerLinkLabel')}
          </LocalizedLink>
          {t('guide.crossLinkAfter')}
        </p>
      </section>

      {/* 全部 90 组二选一快问快答按分类服务端目录（<details> 折叠分组） */}
      <section aria-labelledby="tot-directory-heading" className="card p-5 sm:p-6 bg-white">
        <h2
          id="tot-directory-heading"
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
            const pairs = bank[category] ?? [];
            return (
              <details
                key={category}
                className="rounded-xl border border-neutral-200 bg-neutral-50/50 open:bg-white"
              >
                <summary className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-base font-semibold text-neutral-900 hover:text-primary-700">
                  <span dir="auto">{t(`ui.categories.${category}`)}</span>
                  <span className="shrink-0 rounded-full bg-primary-100 px-2.5 py-0.5 text-xs font-semibold text-primary-800">
                    {t('guide.categoryCount', { count: pairs.length })}
                  </span>
                </summary>
                <ol className="grid gap-x-6 gap-y-2 border-t border-neutral-200 px-4 py-3.5 sm:grid-cols-2 lg:grid-cols-3 text-sm text-neutral-700">
                  {pairs.map((pair, index) => (
                    <li
                      key={index}
                      dir="auto"
                      className="flex items-baseline gap-2 min-w-0 py-1 border-b border-neutral-100 last:border-b-0 sm:border-b-0"
                    >
                      <span className="shrink-0 text-xs font-medium text-neutral-400 tabular-nums w-5">
                        {index + 1}.
                      </span>
                      <span className="min-w-0 break-words font-medium text-neutral-800">
                        {t('guide.pairFormat', { a: pair.optionA, b: pair.optionB })}
                      </span>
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
