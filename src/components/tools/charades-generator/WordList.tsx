import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { CATEGORIES, type Category, type WordBank } from './words';

interface WordListProps {
  locale: string;
}

const CATEGORY_DIFFICULTY: Record<Category, 'easy' | 'medium' | 'varied'> = {
  actions: 'easy',
  animals: 'easy',
  jobs: 'medium',
  objects: 'medium',
  sports: 'medium',
  feelings: 'varied',
  kids: 'easy',
  holiday: 'varied',
};

const MODE_ROWS = ['timer', 'teams', 'bestFor'] as const;

/**
 * 比划猜词深度参考指南与完整 240 词库列表（服务端组件）：
 * 1. 8 大主题分类词库与难度适配语义对比表
 * 2. 团队计时回合 vs 自由抽词模式选型对比表
 * 3. Web Crypto 无放回发牌与后台精准计时 + 零上传隐私边界说明
 * 4. 相关派对与课堂游戏工具集群互链
 * 5. 全部 240 个比划猜词服务端索引列表
 */
export async function WordList({ locale }: WordListProps) {
  const tUi = await getTranslations({ locale, namespace: 'tools.charadesGenerator.ui' });
  const tGuide = await getTranslations({ locale, namespace: 'tools.charadesGenerator.guide' });
  const bank = tUi.raw('words') as WordBank;
  const total = CATEGORIES.reduce((sum, category) => sum + (bank[category]?.length ?? 0), 0);

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <div className="space-y-8 min-w-0">
      {/* 深度参考与模式选型指南 */}
      <section
        aria-labelledby="charades-guide-heading"
        className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
      >
        <div className="min-w-0">
          <h2
            id="charades-guide-heading"
            dir="auto"
            className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
          >
            {tGuide('title')}
          </h2>
          <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
            {tGuide('intro')}
          </p>
        </div>

        {/* 1. 8 大主题词库分布与难度适配表 */}
        <div className="space-y-3 min-w-0">
          <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
            {tGuide('categoryTableTitle')}
          </h3>
          <div className="overflow-x-auto rounded-xl border border-neutral-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50">
                  <th scope="col" className={headCell}>
                    {tGuide('colCategory')}
                  </th>
                  <th scope="col" className={headCell}>
                    {tGuide('colCount')}
                  </th>
                  <th scope="col" className={headCell}>
                    {tGuide('colLevel')}
                  </th>
                  <th scope="col" className={headCell}>
                    {tGuide('colIdealFor')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {CATEGORIES.map((category) => (
                  <tr key={category}>
                    <th
                      scope="row"
                      dir="auto"
                      className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                    >
                      {tUi(`categories.${category}`)}
                    </th>
                    <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                      <span dir="ltr" className="tabular-nums font-medium text-neutral-800">
                        {bank[category]?.length ?? 0}
                      </span>
                    </td>
                    <td dir="auto" className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap text-neutral-700">
                      {tGuide(`levels.${CATEGORY_DIFFICULTY[category]}`)}
                    </td>
                    <td dir="auto" className={`${cell} text-start`}>
                      {tGuide(`idealFor.${category}`)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 2. 团队计时回合 vs 自由抽词选型对比 */}
        <div className="space-y-3 min-w-0">
          <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
            {tGuide('modeCompareTitle')}
          </h3>
          <div className="overflow-x-auto rounded-xl border border-neutral-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50">
                  <th scope="col" className={headCell}>
                    {tGuide('modeColFactor')}
                  </th>
                  <th scope="col" className={headCell}>
                    {tUi('modeTimed')}
                  </th>
                  <th scope="col" className={headCell}>
                    {tUi('modeSimple')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {MODE_ROWS.map((rowKey) => (
                  <tr key={rowKey}>
                    <th
                      scope="row"
                      dir="auto"
                      className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                    >
                      {tGuide(`modeRows.${rowKey}.label`)}
                    </th>
                    <td dir="auto" className={`${cell} text-start`}>
                      {tGuide(`modeRows.${rowKey}.timed`)}
                    </td>
                    <td dir="auto" className={`${cell} text-start`}>
                      {tGuide(`modeRows.${rowKey}.simple`)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 3. 无放回发牌算法与浏览器本地零上传隐私边界 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
          <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2">
            <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
              {tGuide('algoTitle')}
            </h3>
            <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
              {tGuide('algoBody')}
            </p>
          </div>

          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-2">
            <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
              {tGuide('privacyTitle')}
            </h3>
            <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
              {tGuide('privacyBody')}
            </p>
          </div>
        </div>

        {/* 4. 集群互链 */}
        <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
          <span dir="auto" className="text-sm text-neutral-600 break-words">
            {tGuide('relatedToolsPrompt')}
          </span>
          <LocalizedLink href="/pictionary-word-generator" className={linkClass}>
            {tGuide('linkPictionary')}
          </LocalizedLink>
          <LocalizedLink href="/classroom-timer" className={linkClass}>
            {tGuide('linkClassroomTimer')}
          </LocalizedLink>
          <LocalizedLink href="/random-team-generator" className={linkClass}>
            {tGuide('linkTeamGenerator')}
          </LocalizedLink>
        </div>
      </section>

      {/* 完整 240 词库索引列表 */}
      <section aria-labelledby="charades-all-words" className="card p-4 sm:p-6 bg-white min-w-0">
        <h2
          id="charades-all-words"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {tUi('allWordsTitle')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {tUi('allWordsIntro', { total })}
        </p>

        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          {CATEGORIES.map((category) => (
            <div key={category} className="min-w-0">
              <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
                {tUi(`listHeadings.${category}`)}
              </h3>
              <ul className="mt-3 columns-2 sm:columns-3 gap-4 text-sm text-neutral-700">
                {(bank[category] ?? []).map((word) => (
                  <li
                    key={word}
                    dir="auto"
                    className="break-inside-avoid break-words hyphens-auto py-0.5"
                  >
                    {word}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
