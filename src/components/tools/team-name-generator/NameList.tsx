import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { STYLES, type NameBank } from './names';

interface NameListProps {
  locale: string;
}

const POOL_ROWS = ['curated', 'combo', 'allStyles', 'keyword'] as const;
const COMPARE_ROWS = ['purpose', 'input', 'workflow'] as const;

/**
 * 服务端深度参考模块与「全部队名」列表：
 * 1. 队名风格池与组合规格表 + 起名 vs 随机分队 vs 赛程表选型对比 + Web Crypto 算法与零上传边界 + 集群互链；
 * 2. 按风格服务端直出全部 240 个现成队名，便于搜索引擎收录。
 */
export async function NameList({ locale }: NameListProps) {
  const t = await getTranslations({ locale, namespace: 'tools.teamNameGenerator.ui' });
  const tGuide = await getTranslations({ locale, namespace: 'tools.teamNameGenerator.guide' });
  const names = t.raw('names') as NameBank['names'];
  const total = STYLES.reduce((sum, style) => sum + names[style].length, 0);

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <div className="space-y-8 min-w-0">
      {/* GEO 深度参考模块 */}
      <section
        aria-labelledby="team-name-guide-heading"
        className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
      >
        <div className="min-w-0">
          <h2
            id="team-name-guide-heading"
            dir="auto"
            className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
          >
            {tGuide('title')}
          </h2>
          <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
            {tGuide('intro')}
          </p>
        </div>

        {/* 1. 队名模式与词库规模速查表 */}
        <div className="space-y-3 min-w-0">
          <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
            {tGuide('poolTableTitle')}
          </h3>
          <div className="overflow-x-auto rounded-xl border border-neutral-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50">
                  <th scope="col" className={headCell}>
                    {tGuide('colMode')}
                  </th>
                  <th scope="col" className={headCell}>
                    {tGuide('colPoolSize')}
                  </th>
                  <th scope="col" className={headCell}>
                    {tGuide('colMechanism')}
                  </th>
                  <th scope="col" className={headCell}>
                    {tGuide('colBestFor')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {POOL_ROWS.map((rowKey) => (
                  <tr key={rowKey}>
                    <th
                      scope="row"
                      dir="auto"
                      className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                    >
                      {tGuide(`poolRows.${rowKey}.mode`)}
                    </th>
                    <td dir="auto" className={`${cell} text-start font-medium text-neutral-900`}>
                      {tGuide(`poolRows.${rowKey}.size`)}
                    </td>
                    <td dir="auto" className={`${cell} text-start`}>
                      {tGuide(`poolRows.${rowKey}.mechanism`)}
                    </td>
                    <td dir="auto" className={`${cell} text-start`}>
                      {tGuide(`poolRows.${rowKey}.bestFor`)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 2. 队名生成器 vs 随机分队器 vs 赛程表选型对比 */}
        <div className="space-y-3 min-w-0">
          <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
            {tGuide('compareTableTitle')}
          </h3>
          <p dir="auto" className="text-sm text-neutral-600 break-words">
            {tGuide('compareTableIntro')}
          </p>
          <div className="overflow-x-auto rounded-xl border border-neutral-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50">
                  <th scope="col" className={headCell}>
                    {tGuide('compareColFactor')}
                  </th>
                  <th scope="col" className={headCell}>
                    {tGuide('compareColNameGen')}
                  </th>
                  <th scope="col" className={headCell}>
                    {tGuide('compareColTeamGen')}
                  </th>
                  <th scope="col" className={headCell}>
                    {tGuide('compareColBracket')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {COMPARE_ROWS.map((rowKey) => (
                  <tr key={rowKey}>
                    <th
                      scope="row"
                      dir="auto"
                      className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                    >
                      {tGuide(`compareRows.${rowKey}.label`)}
                    </th>
                    <td dir="auto" className={`${cell} text-start bg-primary-50/30`}>
                      {tGuide(`compareRows.${rowKey}.nameGen`)}
                    </td>
                    <td dir="auto" className={`${cell} text-start`}>
                      {tGuide(`compareRows.${rowKey}.teamGen`)}
                    </td>
                    <td dir="auto" className={`${cell} text-start`}>
                      {tGuide(`compareRows.${rowKey}.bracket`)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 3. 算法机制与零上传隐私边界 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
          <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2.5">
            <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
              {tGuide('algoTitle')}
            </h3>
            <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
              {tGuide('algoBody')}
            </p>
            <p
              dir="ltr"
              className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
            >
              6 &times; 40 = 240 curated &middot; 36 &times; 36 = 1,296 mixes &middot; 52 keyword patterns
            </p>
          </div>

          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-2.5">
            <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
              {tGuide('privacyTitle')}
            </h3>
            <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
              {tGuide('privacyBody')}
            </p>
            <p
              dir="ltr"
              className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
            >
              Web Crypto Fisher-Yates &middot; 2–20 teams lock &amp; reroll &middot; 50 local favorites
            </p>
          </div>
        </div>

        {/* 4. 相关工具集群互链 */}
        <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
          <span dir="auto" className="text-sm text-neutral-600 break-words">
            {tGuide('relatedToolsPrompt')}
          </span>
          <LocalizedLink href="/random-team-generator" className={linkClass}>
            {tGuide('linkTeamGenerator')}
          </LocalizedLink>
          <LocalizedLink href="/bracket-generator" className={linkClass}>
            {tGuide('linkBracket')}
          </LocalizedLink>
          <LocalizedLink href="/fantasy-football-team-name-generator" className={linkClass}>
            {tGuide('linkFantasyTeamName')}
          </LocalizedLink>
        </div>
      </section>

      {/* 原有「全部队名」服务端列表 */}
      <section aria-labelledby="team-names-all" className="card p-4 sm:p-6 bg-white min-w-0">
        <h2
          id="team-names-all"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words"
        >
          {t('listTitle')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('listIntro', { total })}
        </p>

        <div className="mt-6 grid gap-8 lg:grid-cols-2 min-w-0">
          {STYLES.map((style) => (
            <div key={style} className="min-w-0">
              <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
                {t(`listHeadings.${style}`)}
              </h3>
              <ul className="mt-3 columns-1 min-[360px]:columns-2 gap-6 text-sm text-neutral-700">
                {names[style].map((name) => (
                  <li key={name} dir="auto" className="break-inside-avoid break-words py-0.5">
                    {name}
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
