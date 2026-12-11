import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { CATEGORIES, getDifficulty, type RiddleBank } from './riddles';

interface RiddleGuideProps {
  locale: string;
}

interface StructureRow {
  type: string;
  trait: string;
  strategy: string;
  duration: string;
}

const linkClass =
  'font-medium text-primary-700 underline underline-offset-2 hover:text-primary-800';

/**
 * 专属服务端 GEO 信息增益模块：
 * 1. 谜语 4 大常见结构类型速查表（支持 320px 横向滚动）
 * 2. 精选谜语分类目录（服务端直出全部 60 条谜语，用 <details> 防剧透且完整收录）
 * 3. 相关课堂/聚会工具互链
 */
export async function RiddleGuide({ locale }: RiddleGuideProps) {
  const t = await getTranslations({ locale, namespace: 'tools.riddleGenerator.ui' });
  const tGuide = await getTranslations({ locale, namespace: 'tools.riddleGenerator.ui.guide' });
  const tTools = await getTranslations({ locale, namespace: 'tools' });

  const bank = t.raw('riddles') as RiddleBank;
  const rows = tGuide.raw('structureRows') as StructureRow[];
  const total = CATEGORIES.reduce((sum, cat) => sum + (bank[cat]?.length ?? 0), 0);

  const headCell = 'px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-3 py-2.5 align-top text-neutral-700';

  return (
    <div className="mt-8 space-y-8">
      {/* 1. 谜语 4 大结构类型速查表 */}
      <section aria-labelledby="riddle-structure-guide" className="card p-4 sm:p-6 bg-white">
        <h2
          id="riddle-structure-guide"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {tGuide('structureTitle')}
        </h2>
        <p dir="auto" className="mt-2 text-neutral-600 break-words">
          {tGuide('structureIntro')}
        </p>

        <div className="mt-5 overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full min-w-[540px] text-sm">
            <thead className="bg-neutral-50 border-b border-neutral-200">
              <tr>
                <th scope="col" className={headCell}>
                  {tGuide('colType')}
                </th>
                <th scope="col" className={headCell}>
                  {tGuide('colTrait')}
                </th>
                <th scope="col" className={headCell}>
                  {tGuide('colStrategy')}
                </th>
                <th scope="col" className={headCell}>
                  {tGuide('colDuration')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 bg-white">
              {rows.map((row) => (
                <tr key={row.type}>
                  <th
                    scope="row"
                    dir="auto"
                    className={`${cell} text-start font-semibold text-neutral-900 whitespace-nowrap`}
                  >
                    {row.type}
                  </th>
                  <td dir="auto" className={`${cell} break-words`}>
                    {row.trait}
                  </td>
                  <td dir="auto" className={`${cell} break-words`}>
                    {row.strategy}
                  </td>
                  <td dir="auto" className={`${cell} whitespace-nowrap font-medium text-primary-700`}>
                    {row.duration}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p dir="auto" className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-neutral-600">
          <span>{tGuide('relatedPrefix')}</span>
          <LocalizedLink href="/random-trivia-generator" className={linkClass}>
            {tTools('triviaGenerator.name')}
          </LocalizedLink>
          <span aria-hidden="true">·</span>
          <LocalizedLink href="/icebreaker-questions" className={linkClass}>
            {tTools('icebreakerQuestions.name')}
          </LocalizedLink>
        </p>
      </section>

      {/* 2. 精选谜语分类目录（服务端渲染，<details> 防剧透） */}
      <section aria-labelledby="riddle-catalog" className="card p-4 sm:p-6 bg-white">
        <h2
          id="riddle-catalog"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {tGuide('catalogTitle')}
        </h2>
        <p dir="auto" className="mt-2 text-neutral-600 break-words">
          {tGuide('catalogIntro', { total })}
        </p>
        <p
          dir="auto"
          className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 break-words"
        >
          {tGuide('spoilerNote')}
        </p>

        <div className="mt-6 grid gap-x-8 gap-y-10 lg:grid-cols-2">
          {CATEGORIES.map((category) => (
            <div key={category} className="min-w-0">
              <h3 className="text-lg font-semibold text-neutral-900">
                {t(`categories.${category}`)}
              </h3>
              <ol className="mt-3 list-decimal ps-7 space-y-4 text-neutral-700 marker:text-neutral-400">
                {(bank[category] ?? []).map((item, index) => (
                  <li key={index} className="break-words ps-1">
                    <p dir="auto" className="font-medium text-neutral-900">
                      {item.riddle}{' '}
                      <span className="text-xs font-normal text-neutral-500">
                        ({t(`difficulties.${getDifficulty(category, index)}`)})
                      </span>
                    </p>
                    <details className="mt-1 text-sm">
                      <summary className="inline-block cursor-pointer py-1 font-medium text-primary-600 hover:text-primary-700">
                        {tGuide('revealSummary')}
                      </summary>
                      <p dir="auto" className="mt-1 text-neutral-600">
                        <span className="font-semibold text-neutral-800">{t('hintLabel')} </span>
                        {item.hint}
                      </p>
                      <p dir="auto" className="mt-0.5 font-semibold text-neutral-900">
                        {t('answerLabel')} {item.answer}
                      </p>
                    </details>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
